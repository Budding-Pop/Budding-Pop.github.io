const crop=[
 ['carrot','胡萝卜',12,3,9],['berry','草莓',20,5,15],['corn','玉米',30,7,22],['pumpkin','南瓜',40,10,31],['flower','向日葵',50,14,43],['mochi','芽团子',60,20,65]
];
const positions=[[130,156],[107,167],[151,168],[128,179]];
const fresh=()=>({day:1,cash:128,seeds:[8,5,3,0,0,0],bag:[0,0,0,0,0,0],stats:[0,0,0,0,0,0],belt:[0,1,2],plots:[{n:2,at:0},{n:0,at:1},null,{n:5,at:0}],delivered:false,rain:false,magic:3,sound:true,visit:0,total:0,bonus:0});
let state=fresh()
let action='basket',hover=-1,activePage='',lastTip='',timer,ac,fx=[],cast=-1,castAt=0,first=true;

function notice(msg){$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,2050)}
const I=k=>'<i data-icon="'+k+'"></i>';
function note(freq,len=.22,delay=0){
 if(!state.sound)return;
 try{ac??=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
 let o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+delay;o.type='sine';o.frequency.value=freq;v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(.1,t+.01);v.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+len+.01)}catch{}
}
function chime(n=1){[523,659,784,1047].slice(0,n).forEach((v,j)=>note(v,.28,j*.08))}
function goal(){let i=(state.day-1)%6;return [i,[2,2,2,1,1,1][i],[35,48,65,55,70,108][i]]}
function progress(p){return p&&p.at?Math.min(1,(Date.now()-p.at)/(crop[p.n][2]*1000)):0}
function left(p){return Math.ceil((1-progress(p))*crop[p.n][2])}
const ready=p=>progress(p)>=1;
function drawUI(){
 $('cafe').classList.toggle('available',recipes.some((_,i)=>dishInfo(i).can));
 if(palZone)palZone.hidden=!kitchen().pal;
 $('coins').textContent=state.cash;$('day').textContent='第 '+state.day+' 天';$('weather').textContent=state.rain?'小雨':'晴天';$('date').querySelector('i').dataset.icon=state.rain?'drop':'sun';
 $('sound').querySelector('i').dataset.icon=state.sound?'sound':'mute';
 $('sound').setAttribute('aria-pressed',state.sound);
 let [i,count,price]=goal(),q=state.delivered?count:Math.min(state.bag[i],count);
 $('want').innerHTML=I(crop[i][0])+crop[i][1]+'<b>'+q+'/'+count+'</b>';
 $('order').classList.toggle('ready',q===count);
 $('order').querySelector('strong').textContent=state.delivered?'委托完成':q===count?'交付委托':'今日委托';
 $('meter').firstElementChild.style.width=(q*100/count)+'%';
 $('reward').innerHTML=state.delivered?'已领取':q===count?'点击交付':('奖励 '+I('coin')+'+'+price);
 let tools=state.belt.concat(['water','basket','wand']);
 $('belt').innerHTML=tools.map((n,i)=>{
 const [k,name]=crop[n]||[n,{water:'浇水',basket:'收获',wand:'星星魔杖'}[n]],num=i<3?state.seeds[n]:n==='wand'?state.magic:null;
 return (i===3?'<span class="divider"></span>':'')+'<button class="slot '+(n===action?'active':'')+'" aria-label="'+name+'" aria-pressed="'+(n===action)+'" data-slot="'+i+'">'+I(k)+(num===null?'':'<b>'+num+'</b>')+'</button>'}).join('');
 document.querySelectorAll('.slot').forEach((el,i)=>{el.onclick=()=>select(tools[i]);el.onpointerenter=e=>{if(e.pointerType==='mouse')hint(tools[i])};el.onpointerleave=()=>hint(action)});
 icons();hint(action);refreshPlots()
}
function markerOffset(i,p){
 if(i===3)return [p?.n===5?15:12,10];
 return ready(p)?[7,19]:[1,p?.n===5?20:16];
}
function refreshPlots(){positions.forEach((pos,i)=>{
 const p=state.plots[i],d=$('zone'+i);if(!d)return;
 let label=!p?'空地':crop[p.n][1]+' · '+(ready(p)?'可收获':p.at?left(p)+' 秒后成熟':'待浇水');
 const marker=$('marker'+i),[dx,dy]=markerOffset(i,p);
 marker.hidden=!p||!!p.at&&!ready(p);
 marker.style.left=(pos[0]+dx)*100/256+'%';marker.style.top=(pos[1]-dy)*100/256+'%';
 d.setAttribute('aria-label','田地 '+(i+1)+' · '+label);
})}
function hint(n){
 let p=state.plots[hover],m='';
 if(hover>=0){
  m=p?crop[p.n][1]+' · '+(ready(p)?'点击收获':!p.at?'点击浇水':left(p)+' 秒后成熟'):(typeof n==='number'?crop[n][1]+' · 点击播种':'空地 · 先选一颗种子');
  if(n==='wand'&&p&&!ready(p))m='星星魔杖 · 让它立刻成熟'
 }else if(typeof n==='number')m=crop[n][1]+(state.seeds[n]?' · 点击空地播种':' · 种子用完了，去商店补充');
 else if(n==='water')m='浇水壶 · 点击有水滴的幼苗';
 else if(n==='wand')m='星星魔杖 · 点击作物立即催熟';
 else if(state.plots.some(ready))m='收获篮 · 点击成熟的作物';
 else if(state.plots.some(v=>v&&!v.at))m='点击水滴，给幼苗浇水';
 else if(state.plots.includes(null))m='选择种子，种进空地';
 else m='作物生长中 · 可用魔杖催熟';
 if(lastTip!==m){lastTip=m;$('tip').textContent=m}
}
function select(n){
 if(typeof n==='number'&&!state.seeds[n]){openPage('shop');return}
 action=n;note(570);drawUI()
}
function commit(){store();drawUI()}
function effect(i,col){
 const [x,y]=positions[i];cast=i;castAt=T;
 for(let j=0;j<14;j++)fx.push({x,y:y-3,u:Math.random()*35-17,v:Math.random()*20+5,t:T,k:col})
}
function plant(i,n){
 if(!state.seeds[n]){openPage('shop');return}
 const watered=state.rain||kitchen().love>=15;
 state.seeds[n]--;state.plots[i]={n,at:watered?Date.now():0};
 chime(2);effect(i,'#ceff5c');notice(watered?(state.rain?'雨水已经浇好了！':'已自动浇水 · '+crop[n][1]):'种下了'+crop[n][1]+'，再点一次浇水');commit()
}
function use(i){
 let p=state.plots[i];
 if(!p){
  if(typeof action==='number')plant(i,action);else{pending=i;openPage('seeds')}return
 }
 const n=p.n,name=crop[n][1];
 if(ready(p)){
  state.bag[n]++;state.stats[n]++;state.total++;state.plots[i]=null;chime(4);effect(i,'#fff379');
  let message=name+' +1  ·  已放入背包';
  if(!state.delivered&&goal()[0]===n&&goal()[1]===state.bag[n])message='委托所需的'+name+'收齐啦！';
  if(state.total%5===0){state.magic++;message+='　魔法 +1'}
  if(n===5&&!kitchen().pal)message='收获芽团子！去食堂的「伙伴」页邀请它吧';
  if(kitchen().love>=8){
   const k=kitchenSave();k.returns=(k.returns+1)%3;
   if(k.returns===0){state.seeds[n]++;message+=' · 种子 +1'}
  }
  notice(message)
 }else if(action==='wand'){
  if(state.magic<1){notice('魔法用完了，明天再来吧');return}
  state.magic--;p.at=1;effect(i,'#fff26a');chime(3);notice(name+'成熟啦，点击收获')
 }else if(!p.at){
  p.at=Date.now();note(490);note(760,.25,.1);effect(i,'#72efff');notice(name+'喝饱水了，'+left(p)+' 秒后成熟')
 }else notice(name+'还需 '+left(p)+' 秒 · 可以用魔杖催熟');
 commit()
}
let pending=-1;
function addZone(x,y,i,label,fn){
 let b=document.createElement('button');b.style.left=x*100/256+'%';b.style.top=y*100/256+'%';b.setAttribute('aria-label',label);
 if(i>=0){b.id='zone'+i;b.onpointerenter=()=>{hover=i;hint(action)};b.onpointerleave=()=>{hover=-1;hint(action)};b.onfocus=()=>{if(b.matches(':focus-visible'))hover=i};b.onblur=()=>hover=-1}
 else b.className='friend';
 b.onclick=fn;$('zones').append(b);return b
}
const palZone=addZone(167,96,-1,'芽团子 · 全岛催熟',usePal);
palZone.hidden=true;
addZone(180,135,-1,'猫头鹰的委托',()=>openPage('order'));
addZone(95,133,-1,'魔法团子',()=>{select('wand');notice('每收获 5 次，魔杖就能多用一次')});
addZone(140,60,-1,'树屋礼物',()=>{
 if(state.visit===state.day){notice('小团子睡着了，明天再来吧');return}
 state.visit=state.day;let n=(state.day+2)%6;state.seeds[n]+=2;notice('树屋礼物 · '+crop[n][1]+'种子 +2');chime(3);commit()
});
positions.forEach(([x,y],i)=>addZone(x,y-2,i,'田地',()=>use(i)));
positions.forEach(([x,y],i)=>{
 let hit=document.createElement('span');hit.id='marker'+i;hit.className='marker';hit.onclick=()=>use(i);hit.onpointerenter=()=>{hover=i;hint(action)};hit.onpointerleave=()=>{hover=-1;hint(action)};$('zones').append(hit)
});
const labels={kitchen:'树屋食堂',pal:'树屋食堂',perks:'树屋食堂',cook:'掌握火候',shop:'种子商店',bag:'我的背包',book:'农场图鉴',seeds:'选一颗种子',order:'猫头鹰的委托',sleep:'结束今天',help:'农场手册'};
function btn(txt,fn,cls='',disabled=false){
 let a=document.createElement('button');a.className='action '+cls;a.innerHTML=txt;a.disabled=disabled;a.onclick=fn;return a
}
function closePage(){activePage='';$('shade').hidden=true;hover=-1;hint(action)}
function openPage(page,quiet=false){
 $('toast').hidden=true;let body=$('content'),old=quiet?body.scrollTop:0;activePage=page;$('shade').hidden=false;$('heading').textContent=labels[page];body.innerHTML='';
 if(!quiet)note(610,.13);
 function para(t){let p=document.createElement('p');p.innerHTML=t;body.append(p)}
 function row(i,txt,...buttons){let el=document.createElement('div');el.className='row';el.innerHTML=I(crop[i][0])+'<div>'+crop[i][1]+'<small>'+txt+'</small></div>';el.append(...buttons);body.append(el)}
 function update(){commit();openPage(page,true)}
 function full(txt,fn,disabled=false){body.append(btn(txt,fn,'full green',disabled))}
 const [g,q,r]=goal();
 if(['kitchen','cook','pal','perks'].includes(page)){
  kitchenView(page,body)
 }else if(page==='shop'){
  para('持有 '+I('coin')+' '+state.cash+'　·　购买后可直接播种');
  crop.forEach(([k,name,sec,price,val],i)=>row(i,sec+' 秒成熟 · 售价 '+val+'<br>种子 × '+state.seeds[i],btn(I('coin')+price,()=>{
   state.cash-=price;state.seeds[i]++;equip(i);chime(2);update()
  },'',state.cash<price)));
  full('去播种',closePage);
  if(state.cash<3){body.append(btn('领取救急种子',()=>{if(!state.seeds.some(Boolean)&&!state.bag.some(Boolean)&&!state.plots.some(Boolean)){state.seeds[0]=3;update()}else notice('还有种子或收成可以使用')},'full'))}
 }else if(page==='bag'||page==='seeds'){
  para(page==='bag'?'点「装备」把种子放进工具栏。出售会消耗 1 份收成。':'选择后会直接种在这块田里。');
  crop.forEach(([k,name,sec,price,val],i)=>{
   const sell=btn('卖 '+val,()=>{state.cash+=val;state.bag[i]--;chime(2);update()},'mini',!state.bag[i]);
   row(i,'种子 '+state.seeds[i]+' · 收成 '+state.bag[i],...(page==='bag'?[sell]:[]),btn(page==='bag'?'装备':'播种',()=>{equip(i);closePage();if(page==='seeds')plant(pending,i);else{chime(2);commit()}},'mini green',!state.seeds[i]))
  });
  if(page==='bag'){
   if(!kitchen().pal&&state.bag[5])full('邀请芽团子当伙伴',()=>openPage('pal'));
   full('去树屋食堂',()=>openPage('kitchen'))
  }
  full('去种子商店',()=>openPage('shop'))
 }else if(page==='order'){
  para('第 '+state.day+' 天 · 今天想请你送来 '+q+' 份'+crop[g][1]+'。');
  row(g,state.delivered?'已交付':'背包里有 '+state.bag[g]+' 份');
  para('交付奖励 '+I('coin')+' '+r+' 金币<br><small>交付会从背包扣除对应收成。每天更新一次。</small>');
  full(state.delivered?'今天的委托已完成':'交付 '+q+' 份'+crop[g][1],()=>{state.bag[g]-=q;state.cash+=r;state.delivered=true;chime(4);closePage();notice('委托完成 · 金币 +'+r);commit()},state.delivered||state.bag[g]<q);
  if(!state.delivered&&state.bag[g]<q)body.append(btn(state.seeds[g]?'装备所需种子':'购买所需种子',()=>{if(state.seeds[g]){equip(g);closePage();commit()}else openPage('shop')},'full'))
 }else if(page==='book'){
  let found=state.stats.filter(Boolean).length;
  para('已收集 '+found+' / 6 种　·　累计收获 '+state.total+' 次');
  crop.forEach(([k,name,sec,price,val],i)=>{row(i,'成长 '+sec+' 秒 · 收获 '+state.stats[i]+' 次');if(!state.stats[i])body.lastChild.firstChild.style.filter='grayscale(1) opacity(.55)'});
  full(state.bonus?'彩虹农场主 · 已领取':('集齐六种领奖 '+I('coin')+' 100'),()=>{state.cash+=100;state.bonus=1;chime(4);update()},found<6||!!state.bonus)
 }else if(page==='sleep'){
  para('进入第 '+(state.day+1)+' 天，已浇水的作物会立即成熟。未收获的作物会留在田里。');
  para('委托、招牌菜、伙伴次数和树屋礼物将刷新，魔杖补至至少 '+(kitchen().love>=3?4:3)+' 次。');
  if(!state.delivered&&state.bag[g]>=q)para('今天的委托还可以交付哦。');
  full('睡到明天',()=>{state.day++;state.delivered=false;state.rain=state.day%3===0;state.magic=Math.max(kitchen().love>=3?4:3,state.magic);if(state.kitchen)state.kitchen.used=0;state.plots.forEach(p=>{if(p){if(p.at)p.at=1;else if(state.rain)p.at=Date.now()}});closePage();chime(4);notice('第 '+state.day+' 天 · '+(state.rain?'下雨啦，免浇水':'早安，团子！'));commit()})
 }else{
  para('点空地选种子，再点水滴浇水。长出作物后点一下就能收获。');
  para('点工具栏可连续播种。魔杖能立刻催熟，每收获 5 次增加 1 次魔法。');
  para('背包可以卖出收成，委托给的金币更多。每天记得去点树屋里的小团子。');
  para('芽团子先长出小芽，成熟才现身。收获后去食堂邀请它当伙伴，点树冠右侧的伙伴可以催熟全岛。');
  para('食堂里用两份收成做菜。指针进入绿区时出锅有额外奖励，攒好感能解锁自动浇水。');
  para('按 1～6 选择工具，Esc 关闭窗口。'+'点击左上角的存档按钮可导出或导入备份。换设备、换浏览器或清理网站数据前，请先导出存档。');
  para('<small>原画与角色 · 腿丽丝 / 长草颜团子<br>使用你提供的动图制作的非官方小游戏</small>');
  full('回到农场',closePage)
 }
 icons();body.scrollTop=old;if(!quiet)$('close').focus({preventScroll:true})
}
function equip(n){if(!state.belt.includes(n)){let k=state.belt.indexOf(action);state.belt[k<0?2:k]=n}action=n}
$('close').onclick=closePage;$('shade').onclick=e=>{if(e.target===$('shade'))closePage()};
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>openPage(b.dataset.page));
for(let id of ['order','sleep','help','plus'])$(id).onclick=()=>openPage(id==='plus'?'shop':id);
$('sound').onclick=()=>{state.sound=!state.sound;note(660);commit()};
addEventListener('keydown',e=>{if(e.key==='Escape')closePage();if(!activePage&&/^[1-6]$/.test(e.key))select([...state.belt,'water','basket','wand'][Number(e.key)-1])});
boot();setInterval(()=>{hint(action);refreshPlots()},500);
function ground(x,y,wet,pick){
 for(let j=-11;j<=11;j++){
 let r=22-2*Math.abs(j);
 box(x-r,y+j,r*2+1,1,pick?'#ffffac':j>0?'#99521a':'#ffd474');
 if(r>2)box(x-r+2,y+j,r*2-3,1,wet?'#aa6033':'#df923d')
 }
 for(let i=0;i<13;i++){
 let u=i*31%29-14,v=(i*7)%11-5;
 if(Math.abs(u)+Math.abs(v)*2<20)box(x+u,y+v,i%3===0?2:1,1,i%3===0?wet?'#cc8142':'#ffb64e':wet?'#7b3d24':'#ae5a20')
 }
 if(pick)for(let j=-11;j<=11;j++){let r=22-2*Math.abs(j);box(x-r,y+j,2,1,white);box(x+r,y+j,2,1,white)}
}
// Hand-pixelled bark, raised roots, contour, grass and the edge of the tilled bed.
const bark={D:'#674530',M:'#754f2c',H:'#966c35',K:'#000000',G:'#dad421',S:'#dba94f',L:'#afb90f'};
const rootRows=[
 [127,'HMDMMD'],
 [127,'HMDMMM'],
 [127,'HMDDMM'],
 [127,'HMDDDM'],
 [127,'MDDDDM'],
 [122,'MHHHHMDDDDMMHHHHMM'],
 [121,'MHHHHMMDDDDDMHHHHHMM'],
 [120,'HHHHHMMDKKDDDMMHHHHHM'],
 [120,'HHHMMDDKGGKKDDMMHHHHM'],
 [119,'HHHMMDDKGLGGGKKDMMHHHHM'],
 [118,'HHMMDDKGGGSSSGGKKDMMHHHM'],
 [116,'MMDDKKGGSSSSSSSSGGKKDDMHHM'],
 [115,'KKKKGGSSSSSSSSSSSSGGKKKKKK'],
 [114,'GGSSSSSSSSSSSSSSSSSSSSSSGGG'],
 [112,'GGSSSSSSSSSSSSSSSSSSSSSSSSGG'],
 [111,'GSSSSSSSSSSSSSSSSSSSSSSSSSSS'],
 [110,'SSSSSSSSSSSSSSSSSSSSSSSSSSSSS']
];
function plots(f){
 rootRows.forEach(([x,row],j)=>{for(let i=0;i<row.length;i++)dot(x+i,139+j,bark[row[i]])});
 box(96,155,17,7,'#dad421');box(96,155,7,3,'#ffefc8');box(95,156,1,3,dark);
 box(103,154,4,2,'#ffefc8');box(103,156,3,1,dark);box(102,157,2,1,dark);box(97,158,6,1,dark);
 positions.forEach(([x,y],i)=>ground(x,y,state.plots[i]?.at>1,hover===i));
 // Keep a clean bark edge and a narrow band of lawn between root and soil.
 for(const [y,l,r] of [[143,129,131],[144,127,133],[145,125,135],[146,123,137],[147,121,139],[148,119,141],[149,118,143],[150,117,144]]){
  box(l,y,2,1,'#231709');box(r-1,y,2,1,'#231709');
  const width=r-l-3;
  if(width>0)box(l+2,y,width,1,y<146?'#98a719':'#dad421');
  if(y>=145){
   const d=2*(y-145);
   box(130-d,y,2*d+1,1,'#ffd474');
   if(y>145)box(132-d,y,2*d-3,1,state.plots[0]?.at>1?'#aa6033':'#df923d');
  }
 }
 // The little visitor in front of the fence overlaps the left corner.
 C.drawImage(atlas,73,256*f+155,20,16,73,155,20,16);
 for(let i=0;i<4;i++){
  let [x,y]=positions[i],p=state.plots[i];let b=Math.round(sin(T*3+i));
  if(!p){if(hover===i||typeof action==='number'){gleam(x,y,2,cream)}continue}
  const [dx,dy]=markerOffset(i,p);let prog=progress(p);ellipse(x,y+1,7,2,p.at>1?'#894627':'#ae601f');
  if(ready(p)){
   if(p.n===5)icon(f===7||f===9?'mochiSquint':'mochi',x,y-6);
   else icon(crop[p.n][0],x,y-7);
   icon('check',x+dx,y-dy+b)
  }else{
   if(p.n===5){
    const stage=prog<.25?0:prog<.7?1:2;
    const height=[1,4,7][stage];
    box(x-1,y-height,3,height+1,'#000000');box(x,y-height,1,height,'#97a206');
    icon(['shoot','twin','crown'][stage],x,y-height-[2,2,3][stage]);
    if(stage===2){gleam(x+7,y-11+b,1,'#fff495');if(f%8<4)dot(x-6,y-8,white)}
   }else{
    const height=prog>.55?7:prog>.22?4:2;
    box(x-1,y-height,3,height+1,dark);box(x,y-height,1,height,'#81a60d');
    icon('leaf',x,y-height-3);
   }
   if(!p.at)icon('drop',x+dx,y-dy+b);
   else{box(x-7,y+3,15,3,edge);box(x-6,y+4,13,1,'#fff1bf');box(x-6,y+4,rnd(13*prog),1,'#8ed744')}
  }
 }
}
function frame(now){
 T=now*.001;updateStove(now);drawSky();C.clearRect(0,0,256,256);C.imageSmoothingEnabled=false;
 if(loaded){
  let f=Math.floor(now/130)%16;C.drawImage(atlas,0,f*256,256,256,0,0,256,256);
  plots(f);
  if(state.kitchen?.pal){
   const rest=state.kitchen.used>=palLimit(),y=96+(rest?1:rnd(sin(T*3)));
   ellipse(167,104,8,2,'#9caa0a');
   icon(rest||f===7||f===9?'mochiSquint':'mochi',167,y);
   if(!rest)icon('heart',176,86+rnd(sin(T*3)));
   else{box(176,86,4,1,white);line(179,86,176,89,white);box(176,89,4,1,white)}
  }
  if(state.bonus)icon('star',137,37);
  if(cast>=0&&T-castAt<.42){
   const [x,y]=positions[cast];for(let j=0;j<5;j++){let u=clamp((T-castAt)*3-j*.07,0,1);gleam(116+(x-116)*u,136+(y-136)*u-9*sin(u*3.14),j===0?2:1,'#fffbc8')}
  }
  fx=fx.filter(v=>T-v.t<.8);for(let a of fx){let dt=T-a.t;gleam(a.x+a.u*dt,a.y-2*a.v*dt+29*dt*dt,dt<.4?1:0,a.k)}
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
