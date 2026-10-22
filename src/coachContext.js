// Compattazione dello storico: nessun dato di Andrea viene unito a Patti.
const cleanText=(s,n=120)=>String(s||'').slice(0,n);
export function buildCoachContext(history,planId){
 const sessions=(Array.isArray(history)?history:[]).filter(h=>h&&Array.isArray(h.results)&&!Number.isNaN(Date.parse(h.date||''))).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
 const cutoff=Date.now()-90*86400000;
 const scoped=sessions.filter(h=>Date.parse(h.date)>=cutoff);
 const recent=scoped.slice(0,12).map(h=>({
  id:cleanText(h.id,60),date:h.date,planId:h.planId||'A',rpe:Number(h.rpe)||null,
  durationMinutes:Number.isFinite(Number(h.durationSeconds))&&h.durationSeconds!=null?Math.round(Number(h.durationSeconds)/60):null,
  note:cleanText(h.note,180),
  results:h.results.slice(0,20).map(r=>({
    name:cleanText(r.name,80),sets:Array.isArray(r.sets)?r.sets.slice(0,5).map(x=>cleanText(x,12)):[],
    difficulty:!Number.isNaN(Number(r.difficulty))&&Number(r.difficulty)>=1&&Number(r.difficulty)<=10?Number(r.difficulty):null
  }))
 }));
 const series=new Map();const weekly=new Map();
 for(const h of scoped){
  const week=new Date(h.date).toISOString().slice(0,10);
  const weekStart=new Date(h.date); const weekday=(weekStart.getUTCDay()+6)%7;
  weekStart.setUTCDate(weekStart.getUTCDate()-weekday);
  const wk=weekStart.toISOString().slice(0,10);
  const sets=h.results.reduce((sum,r)=>sum+(Array.isArray(r.sets)?r.sets.filter(x=>x!==''&&x!=null).length:0),0);
  const w=weekly.get(wk)||{week:wk,sessions:0,completedSets:0,reportedRpeSum:0,rpeCount:0};
  w.sessions++;w.completedSets+=sets;if(Number(h.rpe)>=1&&Number(h.rpe)<=10){w.reportedRpeSum+=Number(h.rpe);w.rpeCount++}weekly.set(wk,w);
  for(const r of h.results){
   const label=(h.planId||'A')+' · '+cleanText(r.name,80);
   const rows=series.get(label)||[];
   const reps=(Array.isArray(r.sets)?r.sets:[]).map(Number).filter(n=>Number.isFinite(n)&&n>0);
   rows.push({date:h.date.slice(0,10),completedSets:reps.length,values:reps.slice(0,5),difficulty:Number(r.difficulty)>=1&&Number(r.difficulty)<=10?Number(r.difficulty):null});
   series.set(label,rows);
  }
 }
 const trends=[...series].filter(([label])=>label.startsWith(planId+' · ')).slice(0,30).map(([exercise,rows])=>({exercise,samples:rows.length,latest:rows.slice(0,5),oldest:rows.at(-1)}));
 const workload=[...weekly.values()].sort((a,b)=>b.week.localeCompare(a.week)).slice(0,12).map(w=>({week:w.week,sessions:w.sessions,completedSets:w.completedSets,meanRpe:w.rpeCount?Math.round(w.reportedRpeSum/w.rpeCount*10)/10:null}));
 return {windowDays:90,allTimeSessions:sessions.length,planId,recent,exerciseTrends:trends,weeklyLoad:workload};
}
