'use strict'
const $=id=>document.getElementById(id),rnd=Math.round,sin=Math.sin,cos=Math.cos,clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),C=$('scene').getContext('2d'),S=$('sky').getContext('2d');
const edge='#522b1b',cream='#fff2ce',gold='#ffbe39',dark='#231716',white='#fffdf0';
let ctx=C,T=0;
function box(x,y,w,h,k){ctx.fillStyle=k;ctx.fillRect(rnd(x),rnd(y),w,h)}
function dot(x,y,k){box(x,y,1,1,k)}
function ellipse(x,y,w,h,k){for(let i=-h;i<=h;i++){let r=rnd(w*Math.sqrt(1-i*i/h/h));box(x-r,y+i,2*r+1,1,k)}}
function gleam(x,y,r,k){box(x-r,y,2*r+1,1,k);box(x,y-r,1,r*2+1,k);if(r>2)box(x-1,y-1,3,3,k)}
function line(x,y,X,Y,k,s=1){let n=Math.max(Math.abs(x-X),Math.abs(y-Y),1);for(let i=0;i<=n;i++)box(x+(X-x)*i/n,y+(Y-y)*i/n,s,s,k)}
const colors={K:'#000000',G:'#97a206',W:'#ffefc8',P:'#f2ad6a',x:edge,k:dark,w:white,c:cream,y:'#ffe35c',o:gold,b:'#bd672d',r:'#f05536',t:'#ac3527',h:'#ff9262',g:'#75b836',l:'#bbdc44',d:'#387633',a:'#83ddee',u:'#3585af',p:'#eb95b7',v:'#9b64bb',m:'#674590',s:'#d38a47',z:'#964427'};
const defs={
bud:['..........xxxx','..xxx....xlllx','.xlllx..xlllgx','.xlgglxxlgggx.','..xgggxxggxx..','...xxxxgxx....','......xgx.....','......xxx.....'],
leaf:['.........xxx','..xxx...xllx','.xlllx.xlgx.','.xggglxggx..','..xxggdgx...','....xgdx....','.....xx.....'],
carrot:['..........xx...', '......xx.xlgx..','.....xlgxxggxxx','.....xlggggxllx','......xgddgggx.','.....xxxxdgxx..','....xhyrrxx....','...xhoooorx....','...xrorooorx...','..xhoooorrx....','..xooorrrx.....','.xoororrx......','.xooorrx.......','xhorxxx........','xrrx...........','xxx............'],
berry:['......xx......','...xxxgx.xxx..','..xlggglglgx..','...xxggggxx...','..xtggxxggtx..','.xrxxrrrrxxrx.','xrhwrhrrrrrrrx','xrhyrrryrryrtx','xrhrhrrrrrrrtx','.xrryrrrryrtx.','.xrrrrryrrrtx.','..xtryrrrrtx..','...xtrrrrtx...','....xtyrtx....','.....xxxx.....'],
corn:['......xxx.....','.....xcyyx....','....xoyoyyx...','...xycyyyox...','...xcyoyyyx...','..xyyyyoyox...','..xcyoyyyox.xx','.xlyyyoyox.xgx','.xglyoyoxxxlgx','.xgglyoxxllgx.','xlgdgxxllggx..','xglggggddxx...','.xggddxxx.....','.xgdxx........','..xx..........'],
pumpkin:['.......xx.....','......xgx.....','.....xdx......','..xxxxgxxxxx..','.xhooxrrxooox.','xhooxyoorxooox','xyooxhoorxoobx','xoorxooorxoorx','xoorxoorbxorb x'.replace(' ',''),'.xrrxorrbxrbx.','..xxbxxxxbxx..'],
flower:['......xx......','..xx.xy yx.xx..'.replace(' ',''),'.xyyxyyyyxyyx.','.xyyooooooyyx.','..xoozxxzoox..','xyooxbsbbxooyx','xyyoxssbsxoyyx','.xyooxbbxooyx.','..xyooooooyx..','.xyyxyyyyxyyx.','..xx.xyyx.xx..','.....xggx..xx.','..xxx.xgxxxgx.','..xlgxxggggx..','...xxgggxxx...','.....xxgx.....'],
// Original front bud, mapped at native resolution. Dots are transparent,
// including the notch between the leaves and the two lower corners.
mochi:[
 '.....KK...KK.....',
 '....KGGK.KGGK....',
 '....KGGGKGGGK....',
 '.....KKKKKKK.....',
 '...KKWWWWWWWKK...',
 '..KWWWWWWWWWWWK..',
 '.KWWWWWWWWWWWWWK.',
 'KWWWWWWWWWWWWWWWK',
 'KWWWWKWKWKWKWWWWK',
 'KWWPPKWWKWWKPPWWK',
 'KWWPPWWWWWWWPPWWK',
 'KWWWWWWWWWWWWWWWK',
 '.KWWWWWWWWWWWWWK.',
 '..KWWWWWWWWWWWK..',
 '...KKKKKKKKKKK...'
],
drop:['....x....','...xax...','..xawax..','..xwaax..','.xwaaaax.','xawaaaaux','xaaaaaaux','xuaaaauux','.xuuu uux.'.replace(' ',''),'..xxxxx..'],
check:['.........xx','........xlx','.......xlgx','..xx..xlgx.','.xlxxxlgx..','xglgxlgx...','.xglggx....','..xggx.....','...xx......'],
water:['...........xxxx.....','..........xuooux....','...........xxxx.....','........xxxxuuxxxx..','..xx...xwaaaaaaaaux.','.xawx..xxxxxxxxxxuxx','xawaux.xwaaaaaauxxax','xxauxxxxwaaaaaauxxax','.xxaaaaawaaawaauxxux','...xuaaaaawyyyauxux.','....xuauaaayyaa xx x.'.replaceAll(' ',''),'.....xuuuaaaaauux...','......xuuuuuuuux....','.......xxxxxxxx.....'],
basket:['......xxxxx......','.....xsooo sx.....'.replace(' ',''),'....xsxxxxx sx....'.replace(' ',''),'...xsx..xx.xsx...','...xsx.xgx.xsx...','..xxsxxggxxx sxx..'.replace(' ',''),'.xrrxrxrrxxgglgx.','.xhr rxroorxgggdx.'.replace(' ',''),'xxxxxxxxxxxxxxxxx','xyooyoooyoooyoobx','.xxxxxxxxxxxxxxx.','.xsobooobooobsbx.','..xbsbsbsbsbsbx..','..xsoooobooosbx..','...xbsbsbsbsbx...','....xxxxxxxxx....'],
shop:['...xxxxxxxxxxx...','..xooooooooooox..','..xxxxxxxxxxxxx..','..xrrwwrrrwwrrx..','.xhrw wrrrwwrrrx.'.replace(' ',''),'.xrrwwwrrrwwwrrx.','xrrrwwwrrrwwwrrrx','xttrccctttccctttx','.xxxxxxxxxxxxxxx.','..xcyyyyyyyyycx..','..xcxxxxcyyyycx..','..xcxb bx cxxx xcx..'.replaceAll(' ',''),'..xcxb ox cxwa xcx..'.replaceAll(' ',''),'..xcxbbxcxau xcx..'.replace(' ',''),'..xoxbbxoxxxxox..','.xxxxxxxxxxxxxxx.'],
bag:['.....xxxxx.....','....xbccc bx....'.replace(' ',''),'...xxxxxxxxx...','..xsooooooosx..','.xsooyyyoooobx.','.xsooooooooobx.','.xbbbbbbbbbbbx.','xxssxxxxxxxssxx','xboxsooooosxobx','xboxxxyyyxxxobx','xbsxsxyoyxsxsbx','xbsxsbxxxb sxsbx'.replace(' ',''),'xbsxssssssbxsbx','.xxbbbbbbbbbxx.','...xxxxxxxxx...'],
book:['..xxxxxxxxxxxx.','.xycccccccccbbx','xwxxxxxxxxxxxxx','xgxggggggggggdx','xgxglggggggggdx','xgxggggggyyygdx','xgxgggggycyggdx','xgxgyygyyygggdx','xgxggyycyggggdx','xgxggggygggggdx','xgxggggggggggdx','xdxxxxxxxxxxxxx','xxwccccccccccbx','xccccccrrrrcccx','.xxxxxxxxxxxxx.'],
coin:['....xxxxx....','..xxyyyyyxx..','.xyyoooooyyx.','.xyoyyyy ooyx.'.replace(' ',''),'xyoyowyooyobx','xyoyowy ooyobx'.replace(' ',''),'xyoyowy ooyobx'.replace(' ',''),'xyoyowyooyobx','xy ooyyyyo yobx'.replaceAll(' ',''),'.xyooooooobx.','.xbyyyyyyb bx.'.replace(' ',''),'..xxbbbb bxx..'.replace(' ',''),'....xxxxx....'],
sun:['......x......','..x...o...x..','...o.xxx.o...','....xyyyx....','...xywyyyx...','..xywyyyyox..','xo xyyyyyyoxox'.replace(' ',''),'..xyyyyyyox..','...xoyyyox...','....xooox....','...o.xxx.o...','..x...o...x..','......x......'],
moon:['....xxx.....','...xyx......','..xyyx......','.xyyyx...y..','xyyyyx..yyy.','xyyyyox..y..','xyyyyyox...x','xoyyyyyxxxx x'.replace(' ',''),'.xoyyyyyyyx.','..xooyyyox..','...xxxxxx...'],
sound:['.....xx......','....xox..x...','...xyox...x..','xxxxyox.x..x.','xoyyyox..x.x.','xoyyyox..x.x.','xoyyyox..x.x.','xxxxyox.x..x.','...xyox...x..','....xox..x...','.....xx......'],
mute:['.....xx......','....xox......','...xyox......','xxxxyox.x...x','xoyyyox..x.x.','xoyyyox...x..','xoyyyox..x.x.','xxxxyox.x...x','...xyox......','....xox......','.....xx......'],
help:['..xxxxx..','.xxxxxxx.','xxx...xxx','xxx...xxx','.....xxx.','....xxx..','...xxx...','...xxx...','.........','...xxx...','...xxx...'],
star:['......x......','.....xyx.....','....xyyyx....','....xyyyx....','xxxxywwyyxxxx','xyyywyyyyyyyx','.xoyyyyyyyox.','..xoyyyyyox..','...xyyyyyx...','..xyyoooyyx..','..xyox.xoyx..','..xxx...xxx..'],
wand:['............x....','...........xyx...','...........xwx...','........xxxwwwxxx','........xwwwwwyxx','.........xwwyyx..','..........xwyx...','.........xxxyx...','........xax.xx...','.......xax.......','......xax........','.....xax.........','....xax..........','...xax...........','..xax............','.xax.............','..x..............']};
// The two squint frames in the supplied animation shorten the eyes.
defs.mochiSquint=defs.mochi.slice();
defs.mochiSquint[8]='KWWWWWWKWKWWWWWWK';
function icon(name,x,y){const img=defs[name];let w=Math.max(...img.map(r=>r.length));img.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(colors[r[i]])dot(x-(w>>1)+i,y-(img.length>>1)+j,colors[r[i]])})}
const cache={};
function icons(){let old=ctx;document.querySelectorAll('i[data-icon]').forEach(el=>{const key=el.dataset.icon;if(!cache[key]){const b=document.createElement("canvas");b.width=b.height=key==="mochi"?21:20;ctx=b.getContext('2d');icon(key,10,10);cache[key]=b.toDataURL()}el.style.backgroundImage='url('+cache[key]+')'});ctx=old}
let seed=4;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function rand(n){return Math.floor(random()*n)}
const bg=document.createElement('canvas'),atlas=document.createElement('canvas'),source=new Image();
let spark=[],W,H,loaded=false;
function cloud(x,y,w,h,cols){
 let humps=[[.01,.18,.18],[.2,.23,.46],[.31,.195,.66],[.46,.17,.84],[.56,.18,1],[.72,.18,.68],[.83,.19,.46],[.95,.14,.26]];
 for(let [offset,color] of [[0,cols[0]],[2,cols[1]],[6,cols[2]]]){
 for(let [cx,r,hh] of humps){
 let a=rnd(r*w),b=rnd(hh*h),mid=rnd(x+cx*w);
 for(let j=0;j<b;j+=2){let len=2*rnd(a*Math.sqrt(1-j*j/b/b)/2);box(mid-len,y-j+offset,len*2,2,color)}
 }box(x-w*.13,y+offset,w*1.21,3,color)}
}
function background(){
seed=634;W=bg.width=$('sky').width=rnd(innerWidth/Math.max(1.55,innerHeight/295));H=bg.height=$('sky').height=rnd(innerHeight/Math.max(1.55,innerHeight/295));
ctx=bg.getContext('2d');let grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#66bfef');grad.addColorStop(.52,'#98def9');grad.addColorStop(.91,'#fff6db');box(0,0,W,H,grad);
for(let i=0;i<14;i++){let x=rand(W),y=rand(H*.6)+25;box(x,y,rand(35)+4,1,'#f7ffff55');box(x+12,y-3,rand(18)+6,1,'#f7ffff36')}
let radius=Math.min(W*.505,H*.94),cy=H*.218+radius*.65,dx=W/2,th=Math.max(5,rnd(radius*.043));
for(let [i,col] of ['#ff9192','#ffba66','#fff090','#aff19d','#81d8f4','#c6a8f8'].entries()){
 let r=radius-i*th;
 box(dx-r,cy,th+1,Math.max(0,H-cy),col);box(dx+r-th,cy,th+1,Math.max(0,H-cy),col);
 for(let x=-rnd(radius);x<=radius;x+=2){
 let s=1-x*x/(r*r),t=1-x*x/((r-th)*(r-th));
 if(s<0)continue;let y=cy-.65*r*Math.sqrt(s),end=t<0?cy:cy-.65*(r-th)*Math.sqrt(t);
 box(dx+x,y,2,Math.ceil(end-y)+1,col)
 }}
const high=['#fffce9','#fff7e1','#ffdfbc'],mist=['#f7fcf6','#e1f8fe','#c0e9fa'];
cloud(W*.06,H*.25,Math.min(63,W*.16),13,mist);cloud(W*.72,H*.19,Math.min(51,W*.19),10,mist);
cloud(-38,H*.52,W*.17+58,29,high);cloud(W*.84,H*.47,W*.22,22,high);
for(let i=0;i<52;i++){let x=rand(W),y=rnd(H*.67)+rand(H*.23);if(i%4===0)gleam(x,y,2,'#fffca4');else box(x,y,1,1,white)}
for(let j=0;j<2;j++){
 let y=rnd(H*(.79+.17*j)),w=98+j*29;box(0,y,W,H-y,j?'#ffdfbc':'#c0e9fa');
 for(let x=-w*.25;x<W;x+=w*.88)cloud(x,y+rand(4),w,rand(23)+12+(Math.abs(x-W*.5)/W*28),j?high:mist);
}
for(let x=-40;x<W;x+=88)cloud(x,H+16,96,28,['#fff9e4','#fff0d7','#ffedcf']);
spark=Array.from({length:Math.max(38,W*.13)},()=>[rand(W),rand(H*.78)+10,random()*6,rand(5)]);
ctx=C
}
function drawSky(){
ctx=S;S.drawImage(bg,0,0);for(let [x,y,t,z] of spark){let f=sin(T*1.85+t);if(f>-.45)gleam(x,y,Math.max(0,rnd((f+.7)*z*.41)),z===4?'#fff998':'#fffff6')}
if(state.rain)for(let i=0;i<68;i++){let x=(i*67+W-T*19%W)%W,y=(i*31+T*95)%H;box(x,y,1,4,'#ffffff99')}
ctx=C
}
function prepare(){
atlas.width=256;atlas.height=4096;let a=atlas.getContext('2d');a.drawImage(source,0,0);let pixels=a.getImageData(0,0,256,4096),p=pixels.data;
const air=new Set('ffeed4 b1d9f3 ffd9cc ffe99f 73c3eb f08b94 fca85e ffcda9 e8ec7b 83d5ee 7dc3e5 e8b9fe 8ad6e8 eab8fe ffe7bd cee9f4 bde5ff'.split(' ').map(h=>parseInt(h,16)));
for(let i=0;i<p.length;i+=4){
 let x=(i>>2)%256,y=(i>>10)%256,k=p[i]*65536+p[i+1]*256+p[i+2];
 if(air.has(k)||y<14||y<21&&x<110||y>238||x<44||x>211||y>133&&(x<54||x>201)||y>184&&(x<58||x>198))p[i+3]=0
}
// The old rainbow crossed the tree edge. Rebuild that silhouette independently
// of the moving star and retain the pale rim of the original star.
const outline=[187,188,188,189,189,189,189,189,188,188,187,186,185,185,184,184,185,186,187];
for(let f=0;f<16;f++){
 const raw=(x,y)=>4*((f*256+y)*256+x);
 // The source cloud cropped the very top of the tree as well.
 for(const [y,x1,x2] of [[10,140,147],[11,138,149],[12,136,150],[13,135,152],[14,134,153]]){
  for(let x=x1;x<=x2;x++){
   const rim=y===10||x===x1||x===x2||p[raw(x,y-1)+3]===0;
   p.set(rim?[26,33,10,255]:[234,233,20,255],raw(x,y))
  }
 }
 const isStar=(x,y)=>{let i=raw(x,y);return p[i]===247&&p[i+1]===255&&p[i+2]===131};
 for(let y=46;y<=73;y++)for(let x=171;x<=190;x++){
  const i=raw(x,y),end=y>=65?188:outline[y-46];
  if(p[i]===255&&p[i+1]===231&&p[i+2]===189&&
      (isStar(x-1,y)||isStar(x+1,y)||isStar(x,y-1)||isStar(x,y+1))){
    p[i+3]=255;continue;
  }
  if(end===undefined||x>end||p[i+3])continue;
  const k=x===end?[26,33,10]:x>=end-2&&y>=52?[200,199,20]:[234,233,20];
  p.set([...k,255],i)
 }
}
a.putImageData(pixels,0,0);loaded=true
}
source.onload=prepare;source.src='world.png';
background();addEventListener('resize',background);

// Tiny stove, recipe illustrations and native-scale seedling stages.
Object.assign(defs,{
 heart:['.xxx...xxx.','xrrrx.xrrrx','xrhrrxrrrrx','xrwrrrrrrrx','xrrrrrrrrtx','.xrrrrrrtx.','..xrrrrtx..','...xrrtx...','....xtx....','.....x.....'],
 kitchen:['.....c...w......','....c...w.......','.....c...w......','......xxxx......','....xxooooxx....','..xxhhrrrrrrxx..','.xhhhhrrrrrrrtx.','.xxxxxxxxxxxxxx.','xxccccccccccccxx','xrxrrrrrrrrrrxrx','xxxrhrrrrrrrtxxx','..xrhrrrrrrrtx..','..xrhrrrrrrrtx..','...xrrrrrrrtx...','....xxxxxxxx....'],
 soup:['.....s...s.....','....s...s......','.....s...s.....','...xxxxxxxxx...','.xxwyygooywwxx.','xwoyyoyyrgyyywx','xwyyyyoroyoyywx','.xwwwwwwwwwwwx.','.xuuuaaaaauuux.','..xuawwwwwaux..','...xuaaaaaux...','....xxxxxxx....'],
 jam:['..xxxxxxxxx..','..xryryryrx..','..xxxxxxxxx..','...xcccccx...','..xrrrrrrrx..','.xrhrrrrrrtx.','.xrwwwwwcctx.','.xrwggggwctx.','.xrwrrrwwctx.','.xwwrrrwwccx.','.xwwwrwwwwcx.','.xrrrrrrrrtx.','.xrrrrrrrttx.','..xxxxxxxxx..'],
 stew:['......s....s.....','.....s....s......','...xxxxxxxxxxx...','..xgooyybgrrrrx..','.xggooyrrrrgbbyx.','xxsssssssssssssxx','xrxrrrrrrrrrrrxrx','xxxrhrrrrrrrrtxxx','..xrhrrrrrrrrtx..','...xrrrrrrrrtx...','....xxxxxxxxx....'],
 cookie:['....xxxxxxx....','..xxoyyooyyxx..','.xyyboyyyboyox.','.xoyyyboyyyoyx.','xyobyoyyoybbyox','xyyyyyobyyyyyox','xoybyyyoyyboybx','xbyyoyboyyyybbx','.xbbyoyyyoybbx.','..xxbbbbbbbxx..','....xxxxxxx....'],
 pie:['........gg.....','......xgrrx....','.....xwrhrx....','....xwwrrrx....','...xwwwwwwwx...','..xyooyoyooox..','.xooooyyyyyyox.','xyyyyyyyyyyyyox','xbbbbbbbbbbbbbx','xrrrrrrrrrrrrtx','xoooooooooooobx','.xxxxxxxxxxxxx.'],
 sundae:['......ggx.....','....xrgrrx....','...xwrhrrx....','..xwwwrrwwx...','.xypwwwwwpyx..','.xwwwppwwwwx..','xcccccccccccx.','xawaaaaaawaux.','.xawaaaaawux..','..xawaaaaux...','...xxaaaxx....','.....xax......','....xxaxx.....','...xxxxxxx....'],
 shoot:['....KKK','KK.KllK','KgKlgK.','.KgKK..','..KK...'],
 twin:['........KKK','..KKK..KllK','.KllgKKlgGK','.KgglgKgGK.','..KKggGKK..','....KKK....'],
 crown:['.........KKKK..','..KKKK..KlllGK.','.KlllgKKllgggK.','KllggggKggGGK..','KGGgggggGKKK...','.KKKGGgKK......','....KKgK.......','.....KgK.......']
});
