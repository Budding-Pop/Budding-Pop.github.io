// Save v2 farms are upgraded lazily, only after the first kitchen action.
const recipes=[
 ['田园玉米汤','soup',0,2,'玉米粒在汤里蹦了一下！'],
 ['草莓果酱','jam',1,1,'留一勺，明早抹面包。'],
 ['南瓜炖菜','stew',0,3,'连碗底的胡萝卜也吃光啦。'],
 ['葵籽脆饼','cookie',2,4,'咔嚓！树梢上的猫头鹰也听见了。'],
 ['莓莓南瓜派','pie',1,3,'南瓜软绵绵，草莓酸溜溜。'],
 ['花田圣代','sundae',1,4,'头顶的小芽也凉快起来了！']
];
const milestones=[[3,'每天魔法补至 4 次'],[8,'每收获 3 次，返还当次种子 1 颗'],[15,'播种时自动浇水'],[24,'伙伴每天可催熟 2 次']];
function kitchen(){
 return state.kitchen||{love:0,counts:[0,0,0,0,0,0],special:0,pal:false,used:0,returns:0}
}
function kitchenSave(){return state.kitchen??=kitchen()}
function favorite(){return (state.day-1)%recipes.length}
function dishInfo(i){
 const [, ,a,b]=recipes[i],special=favorite()===i&&kitchen().special!==state.day;
 const ingredients=a===b?[[a,2]]:[[a,1],[b,1]];
 return {special,ingredients,can:ingredients.every(([id,num])=>state.bag[id]>=num),
  pay:crop[a][4]+crop[b][4]+12+(special?15:0),hearts:special?2:1}
}
function plate(i,perfect){
 const d=dishInfo(i);
 if(!d.can)return null;
 const k=kitchenSave(),old=k.love;
 for(const [id,num] of d.ingredients)state.bag[id]-=num;
 const coins=d.pay+(perfect?10:0),hearts=d.hearts+(perfect?1:0);
 state.cash+=coins;k.love+=hearts;k.counts[i]++;
 if(d.special)k.special=state.day;
 if(old<3&&k.love>=3)state.magic++;
 return {coins,hearts,unlocked:milestones.filter(([v])=>v>old&&v<=k.love)}
}
function palLimit(){return kitchen().love>=24?2:1}
function invitePal(){
 if(!state.bag[5]||kitchen().pal)return false;
 state.bag[5]--;kitchenSave().pal=true;return true
}
function palMagic(){
 const k=kitchen();
 if(!k.pal||k.used>=palLimit())return [];
 const targets=[];
 state.plots.forEach((p,i)=>{if(p&&!ready(p)){p.at=1;targets.push(i)}});
 if(targets.length)k.used++;
 return targets
}
function usePal(){
 const targets=palMagic();
 if(!targets.length){notice(kitchen().used>=palLimit()?'团子睡着了，明天再来吧':'等田里有幼苗再来吧');return}
 closePage();targets.forEach(i=>effect(i,'#fff282'));chime(4);commit();notice('芽团子让 '+targets.length+' 株作物成熟啦！')
}
let stove=null;
function updateStove(now){
 if(activePage!=='cook'||!stove)return;
 let phase=((now-stove.start)/1500)%2;
 stove.heat=1-Math.abs(phase-1);
 stove.pointer.style.left=(stove.heat*100)+'%';
}
function kitchenView(page,body){
 const k=kitchen();
 function block(cls,html){
  const node=document.createElement('div');node.className=cls;node.innerHTML=html;
  body.append(node);return node
 }
 function button(node,title,fn,cls='',disabled=false){const el=btn(title,fn,cls,disabled);node.append(el);return el}
 function tabs(){
  const t=block('kTabs','');
  for(const [id,text] of [['kitchen','菜谱'],['pal','伙伴'],['perks','好感奖励']]){
   const tab=document.createElement('button');tab.textContent=text;
   tab.className=id===page?'selected':'';tab.onclick=()=>openPage(id);t.append(tab)
  }
 }
 function ingredients(d){
  return d.ingredients.map(([id,num])=>'<span class="'+(state.bag[id]<num?'short':'')+'">'+I(crop[id][0])+crop[id][1]+' '+state.bag[id]+'/'+num+'</span>').join(' ')
 }
 if(page==='cook'){
  const i=stove.index,[name,art]=recipes[i],d=dishInfo(i);
  block('cookTop',I(art)+'<b>'+name+'</b><div class="needs">'+ingredients(d)+'</div>');
  block('heatInfo','指针进入绿色区时出锅<br><small>精准出锅额外获得 10 金币和 1 点好感</small>');
  const rail=block('rail','<div></div><span></span>');
  stove.pointer=rail.querySelector('span');stove.start=performance.now();stove.heat=0;
  function finish(){
   if(activePage!=='cook'||stove?.index!==i)return;
   const perfect=stove.heat>=.38&&stove.heat<=.62;
   const result=plate(i,perfect);stove=null;
   if(!result){openPage('kitchen');return}
   commit();chime(perfect?4:2);
   activePage='served';$('heading').textContent=perfect?'火候刚刚好！':'开饭啦！';body.innerHTML='';
   block('cookTop served',I('mochi')+I(art)+'<b>'+name+'</b><small>'+recipes[i][4]+'</small>');
   block('kPayout',I('coin')+' +'+result.coins+'　'+I('heart')+' +'+result.hearts);
   for(const [,text] of result.unlocked)block('kUnlock','新奖励 · '+text);
   button(body,'再做一道',()=>openPage('kitchen'),'full green');
   button(body,'回到农场',closePage,'full');icons()
  }
  button(body,'出锅　'+I('coin')+' '+d.pay+'　'+I('heart')+' '+d.hearts,finish,'full green');
  button(body,'返回菜谱 · 不消耗食材',()=>openPage('kitchen'),'full');return
 }
 tabs();
 if(page==='kitchen'){
  const f=favorite(),got=k.counts.filter(Boolean).length;
  block('kSummary',I('heart')+k.love+'　菜谱 '+got+'/6 <span>'+(k.special===state.day?'今日招牌已完成':'招牌首份 +15 金币、+1 好感')+'</span>');
  for(const i of [f,...recipes.map((_,i)=>i).filter(i=>i!==f)]){
   const [name,art]=recipes[i],d=dishInfo(i);
   const row=block('dish'+(d.special?' special':''),I(art)+'<div><b>'+name+'</b>'+(d.special?'<em>招牌</em>':k.counts[i]?'<small class="times"> ×'+k.counts[i]+'</small>':'')+'<div class="needs">'+ingredients(d)+'</div></div>');
   const start=()=>{if(!dishInfo(i).can)return;stove={index:i};openPage('cook')};
   button(row,'开火<small>'+I('coin')+'+'+d.pay+'</small>',start,'make'+(d.can?' green':''),!d.can)
  }
  block('kFoot','食材显示持有量 / 需要量。出锅才消耗食材，金币是保底收益。');
  button(body,'去种子商店',()=>openPage('shop'),'full')
 }else if(page==='pal'){
  block('cookTop palCard',I('mochi')+'<b>'+(k.pal?'树梢上的芽团子':'邀请芽团子住进农场')+'</b><small>每天帮你催熟全岛的幼苗，未浇水的也可以。</small>');
  if(!k.pal){
   block('kFoot','在田里种下芽团子，等它从土里冒出来后收获。邀请会从背包中取出 1 只，伙伴会一直留下来。');
   button(body,'邀请入驻　'+I('mochi')+' '+state.bag[5]+'/1',()=>{
    if(invitePal()){commit();chime(4);openPage('pal');notice('树冠右边多了一只新朋友！')}
   },'full green',!state.bag[5]);
   button(body,state.seeds[5]?'装备芽团子种子':'去买种子',()=>{if(!state.seeds[5])return openPage('shop');equip(5);commit();closePage()},'full')
  }else{
   block('kFoot','点击树冠右边的伙伴也能发动魔法。进入下一天后恢复次数。');
   button(body,'全岛催熟　剩余 '+(palLimit()-k.used)+'/'+palLimit(),usePal,'full green',k.used>=palLimit()||!state.plots.some(p=>p&&!ready(p)))
  }
 }else{
  const next=milestones.find(([n])=>k.love<n);
  block('kSummary',I('heart')+' 好感 '+k.love+'<span>'+(next?'再攒 '+(next[0]-k.love)+' 点解锁下一项':'全部解锁')+'</span>');
  block('kFoot','每道菜增加 1 点好感。招牌菜每天首次出锅、精准火候各加 1 点。奖励自动生效。');
  milestones.forEach(([n,t])=>block('kPerk'+(k.love>=n?' on':''),I(k.love>=n?'check':'heart')+'<b>'+n+'</b><span>'+t+'</span>'));
  if(k.love>=8)block('kFoot','再收获 '+(3-k.returns)+' 次就能返还种子。')
 }
}
