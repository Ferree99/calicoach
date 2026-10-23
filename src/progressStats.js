const DAY=86400000;
export function dayKey(raw){
 if(typeof raw!=='string')return null;
 const match=/^(\d{4})-(\d\d)-(\d\d)/.exec(raw);
 if(!match)return null;
 const [_,y,m,d]=match;
 const check=new Date(Date.UTC(+y,+m-1,+d));
 return check.getUTCFullYear()===+y&&check.getUTCMonth()===+m-1&&check.getUTCDate()===+d?y+'-'+m+'-'+d:null;
}
export function sessionsOf(history){
 return (Array.isArray(history)?history:[]).filter(h=>h&&dayKey(h.date)&&Array.isArray(h.results)).slice().sort((a,b)=>dayKey(b.date).localeCompare(dayKey(a.date))||String(b.id||'').localeCompare(String(a.id||'')));
}
export function isSeconds(row){
 return /(?:^|\s)(?:s|sec|secondi)(?:\b|\/)/i.test(row?.target||'')||/handstand|hold|plank|hollow/i.test(row?.name||'');
}
export function setValues(row){
 return (Array.isArray(row?.sets)?row.sets:[]).map(v=>typeof v==='number'?v:Number(String(v).replace(',','.'))).filter(v=>Number.isFinite(v)&&v>0);
}
export function metrics(history){
 const all=sessionsOf(history),dates=new Set(all.map(s=>dayKey(s.date)));
 const now=new Date(),today=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
 const since=new Date(now.getFullYear(),now.getMonth(),now.getDate()-6),weekStart=since.getFullYear()+'-'+String(since.getMonth()+1).padStart(2,'0')+'-'+String(since.getDate()).padStart(2,'0');
 const timed=all.filter(s=>Number.isFinite(s.durationSeconds)&&s.durationSeconds>0);
 const durations=timed.map(s=>s.durationSeconds/60);
 const allSets=all.reduce((a,h)=>a+h.results.reduce((b,r)=>b+setValues(r).length,0),0);
 let streak=0;const start=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 if(!dates.has(today))start.setDate(start.getDate()-1);
 for(let i=0;i<2000;i++){const key=start.getFullYear()+'-'+String(start.getMonth()+1).padStart(2,'0')+'-'+String(start.getDate()).padStart(2,'0');if(!dates.has(key))break;streak++;start.setDate(start.getDate()-1)}
 return {total:all.length,days:dates.size,week:all.filter(h=>dayKey(h.date)>=weekStart&&dayKey(h.date)<=today).length,sets:allSets,minutes:durations.length?Math.round(durations.reduce((a,b)=>a+b,0)/durations.length):null,streak};
}
export function exerciseCatalog(history){
 const groups=new Map();
 for(const h of sessionsOf(history)){
  for(const r of h.results){
   if(!r?.name)continue;
   const unit=isSeconds(r)?'secondi':'ripetizioni';
   const key=String(r.name).trim().toLocaleLowerCase('it')+'|'+unit;
   const item=groups.get(key)||{key,name:r.name,unit,points:[],max:0,bestTotal:0};
   const vals=setValues(r);if(!vals.length){groups.set(key,item);continue}
   const total=vals.reduce((a,b)=>a+b,0),peak=Math.max(...vals);
   item.points.push({day:dayKey(h.date),peak,total,sets:vals.length,planId:h.planId||'A',difficulty:Number(r.difficulty)>=1&&Number(r.difficulty)<=10?Number(r.difficulty):null});
   item.max=Math.max(item.max,peak);item.bestTotal=Math.max(item.bestTotal,total);groups.set(key,item);
  }
 }
 return [...groups.values()].filter(g=>g.points.length).map(g=>({...g,points:g.points.sort((a,b)=>a.day.localeCompare(b.day))})).sort((a,b)=>a.name.localeCompare(b.name,'it'));
}
export function monthlyDays(year,month){const first=new Date(year,month,1).getDay();const start=(first+6)%7;const count=new Date(year,month+1,0).getDate();return [...Array(start).fill(null),...Array.from({length:count},(_,i)=>i+1)];}
export function seriesSessions(sessions,day){return sessions.filter(h=>dayKey(h.date)===day)}
