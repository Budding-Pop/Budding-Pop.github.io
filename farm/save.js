// Standalone edition. Store only game state. Old JSON exports remain portable.
const saveButton=$('sync');
const slot='rainbow-bud-farm:pages:v1',rollback=slot+':before-import';
const legacy='rainbow-bud-farm-release';
let snapshot=null,saveTime=0,issue='',pendingWrite=false;
function summary(s){return '第 '+s.day+' 天 · '+s.cash+' 金币 · 收获 '+s.total+' 次'}
function cleanFarm(data){
 const s=validFarm(data)?data:data?.farm;
 if(!validFarm(s))throw Error('Invalid farm');
 // Do not copy unknown fields, account identifiers or server metadata.
 const farm={};
 for(const key of Object.keys(fresh()))farm[key]=s[key];
 farm.plots=s.plots.map(p=>p&&({n:p.n,at:p.at}));
 if(s.kitchen){
  const {love,counts,special,pal,used,returns}=s.kitchen;
  farm.kitchen={love,counts,special,pal,used,returns}
 }
 return farm
}
function decodeFarm(raw){return cleanFarm(JSON.parse(raw.replace(/^\uFEFF/,'')))}
function statusUI(text,mode=''){
 saveButton.textContent=text;saveButton.dataset.mode=mode
}
function failSave(reason){
 issue=reason;
 statusUI(reason==='conflict'?'存档有变化':reason==='invalid'?'存档异常':'未保存 · 导出','warn');
 return false
}
function saveLocal(next,replace=false){
 if(issue==='invalid'&&!replace)return false;
 try{
  const current=localStorage.getItem(slot);
  if(current!==snapshot)return failSave('conflict');
  const at=Date.now(),raw=JSON.stringify({at,farm:cleanFarm(next)});
  if(replace&&current!==null){
   localStorage.setItem(rollback,current);
   if(localStorage.getItem(rollback)!==current)throw Error();
  }
  localStorage.setItem(slot,raw);
  if(localStorage.getItem(slot)!==raw)return failSave('conflict');
  snapshot=raw;saveTime=at;issue='';pendingWrite=false;
  statusUI('本地已保存');return true
 }catch{return failSave('blocked')}
}
function store(){pendingWrite=true;return saveLocal(state)}
function useRecord(raw){
 const record=JSON.parse(raw);
 const saved=cleanFarm(record);
 state=saved;snapshot=raw;issue='';pendingWrite=false;
 saveTime=Number.isSafeInteger(record.at)?record.at:0;
 statusUI('本地已保存')
}
function boot(){
 try{
  snapshot=localStorage.getItem(slot);
  if(snapshot!==null){
   try{useRecord(snapshot)}catch{failSave('invalid')}
  }else{
   const old=localStorage.getItem(legacy);
   if(old!==null){
    try{state=decodeFarm(old);if(store())notice('已迁移本机旧存档，原记录已保留')}
    catch{statusUI('请检查旧档','warn')}
   }else statusUI('本地存档 · 导入')
  }
 }catch{failSave('blocked')}
 drawUI();
 if(issue==='invalid')showSaves()
}
function downloadSave(raw,name){
 const a=document.createElement('a');
 const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
 a.href=url;a.download=name+'.json';document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function exportFarm(){
 downloadSave(JSON.stringify(cleanFarm(state),null,2),'彩虹农场-第'+state.day+'天-'+Date.now())
}
function showSaves(){
 const body=$('content');activePage='saves';$('shade').hidden=false;
 $('heading').textContent='农场存档';body.textContent='';
 function msg(text){const p=document.createElement('p');p.textContent=text;body.append(p)}
 function option(label,fn,green=false){body.append(btn(label,fn,green?'full green':'full'))}
 function confirmBackup(next,label){
  body.textContent='';
  msg('当前　'+summary(state));msg(label+'　'+summary(next));
  msg('确认后将替换本机进度。建议先导出当前农场。');
  option('先导出当前存档',exportFarm);
  option('确认恢复备份',()=>{
   if(!saveLocal(next,true)){
    showSaves();notice('导入未完成，当前进度已保留');return
   }
   state=next;action='basket';fx=[];cast=-1;closePage();drawUI();notice('已恢复第 '+state.day+' 天的农场')
  },true);
  option('取消',showSaves)
 }
 msg('当前　'+summary(state));
 if(issue==='conflict'){
  msg('其他页面更新或移除了存档。当前页面已暂停写入，请先导出想保留的进度。');
  option('读取本机最新存档',()=>{
   try{
    const raw=localStorage.getItem(slot);
    if(raw===null){notice('本机已无存档，可先导出再刷新');return}
    useRecord(raw);action='basket';fx=[];cast=-1;closePage();drawUI()
   }catch{notice('无法读取，请先导出当前存档')}
  });
 }else if(issue==='invalid'){
  msg('本机存档无法识别，已暂停自动覆盖。请先导出原始文件，再导入一份可用备份。');
  option('导出异常存档原件',()=>downloadSave(snapshot,'彩虹农场-待检查-'+Date.now()))
 }else if(issue==='blocked'){
  msg('浏览器无法保存进度。请导出备份，并检查网站存储权限或剩余空间。');
  option('重试保存',()=>{store();showSaves()})
 }else{
  msg(saveTime?'本机保存于 '+new Date(saveTime).toLocaleString('zh-CN',{hour12:false}):'首次操作后自动保存。可直接导入原版导出的 JSON 存档。');
 }
 option('导出备份',exportFarm,true);
 if(issue!=='conflict'){
  const input=document.createElement('input');
  input.type='file';input.accept='.json,application/json';input.hidden=true;body.append(input);
  input.onchange=async()=>{
   const file=input.files[0];if(!file)return;
   input.value='';
   try{
    if(file.size>65536)throw Error();
    const next=decodeFarm(await file.text());
    if(input.isConnected&&activePage==='saves')confirmBackup(next,'备份')
   }catch{notice('存档格式有误，未修改进度')}
  };
  option('导入存档',()=>input.click());
  try{
   const prior=localStorage.getItem(rollback);
   if(prior!==null){
    try{const prev=decodeFarm(prior);option('恢复导入前的存档',()=>confirmBackup(prev,'上次'))}
    catch{option('导出导入前的原件',()=>downloadSave(prior,'彩虹农场-原件-'+Date.now()))}
   }
   const old=localStorage.getItem(legacy);
   if(old!==null)option('导出旧版本机原件',()=>downloadSave(old,'彩虹农场-旧版-'+Date.now()))
  }catch{}
 }
 msg('只保存在此浏览器。更换设备、清理网站数据或退出隐私模式前，请导出备份。');
 body.scrollTop=0;$('close').focus({preventScroll:true})
}
saveButton.onclick=showSaves;
function detectChanges(){
 try{
  if(localStorage.getItem(slot)!==snapshot){
   failSave('conflict');
   if(activePage==='saves')showSaves()
  }else if(pendingWrite&&issue==='blocked')store()
 }catch{failSave('blocked')}
}
addEventListener('storage',e=>{if(e.key===slot||e.key===null)detectChanges()});
addEventListener('pageshow',e=>{if(e.persisted)detectChanges()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)detectChanges()});
addEventListener('beforeunload',e=>{if(pendingWrite){e.preventDefault();e.returnValue=''}});
