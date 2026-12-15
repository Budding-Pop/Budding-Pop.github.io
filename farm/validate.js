function validFarm(s){
 const count=n=>Number.isSafeInteger(n)&&n>=0,plant=n=>count(n)&&n<6;
 return !!s&&validKitchen(s.kitchen,s.day)&&count(s.day)&&s.day>=1&&['cash','magic','total','visit'].every(k=>count(s[k]))&&[0,1].includes(s.bonus)&&
 ['delivered','rain','sound'].every(k=>typeof s[k]==='boolean')&&
 ['bag','seeds','stats'].every(k=>Array.isArray(s[k])&&s[k].length===6&&s[k].every(count))&&
 Array.isArray(s.belt)&&s.belt.length===3&&new Set(s.belt).size===3&&s.belt.every(plant)&&
 Array.isArray(s.plots)&&s.plots.length===4&&s.plots.every(p=>p===null||(p&&plant(p.n)&&count(p.at)))
}

function validKitchen(k,day){
 if(k===undefined)return true;
 const nat=n=>Number.isSafeInteger(n)&&n>=0;
 return !!k&&nat(k.love)&&Array.isArray(k.counts)&&k.counts.length===6&&k.counts.every(nat)&&
 nat(k.special)&&k.special<=day&&typeof k.pal==='boolean'&&nat(k.used)&&k.used<=(k.love>=24?2:1)&&nat(k.returns)&&k.returns<3
}
