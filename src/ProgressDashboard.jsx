import React,{useMemo,useState} from 'react';
import{CalendarDays,ChevronLeft,ChevronRight,Trophy,TrendingUp,Activity,Clock3}from'lucide-react';
import{dayKey,sessionsOf,metrics,exerciseCatalog,monthlyDays,seriesSessions}from './progressStats.js';
const dateLabel=day=>new Date(day+'T12:00:00').toLocaleDateString('it-IT',{day:'numeric',month:'short',year:'numeric'});
const fullDay=day=>new Date(day+'T12:00:00').toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'});
const num=n=>Number.isInteger(n)?String(n):n.toLocaleString('it-IT',{maximumFractionDigits:1});
function MiniLine({points,unit}){
 if(!points.length)return null;
 const w=340,h=164,p=25;
 const values=points.map(p=>p.peak),low=Math.min(...values),high=Math.max(...values),span=high-low||1;
 const coords=points.map((point,i)=>({x:points.length===1?w/2:p+(w-2*p)*i/(points.length-1),y:h-p-((point.peak-low)/span)*(h-2*p),...point}));
 const path=coords.map((c,i)=>(i?'L':'M')+c.x.toFixed(1)+' '+c.y.toFixed(1)).join(' ');
 return <div className="progress-chart"><svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Andamento del miglior risultato per serie in ${unit} negli ultimi ${points.length} allenamenti`}>
   {[0,0.5,1].map((t,i)=><line key={i} x1={p} y1={p+(h-2*p)*t} x2={w-p} y2={p+(h-2*p)*t} stroke="#344158" strokeDasharray="3 5"/>)}
   {points.length>1&&<path d={path} stroke="#a3e635" strokeWidth="3" fill="none" strokeLinejoin="round" strokeLinecap="round"/>}
   {coords.map((c,i)=><circle key={i} cx={c.x} cy={c.y} r="4" fill="#a3e635"><title>{dateLabel(c.day)} · {num(c.peak)} {unit}</title></circle>)}
   <text x={p} y={14} fill="#b0bed0" fontSize="10">{num(high)} {unit}</text>
   <text x={p} y={h-5} fill="#8191a6" fontSize="10">{dateLabel(points[0].day)}</text>
   <text x={w-p} y={h-5} textAnchor="end" fill="#8191a6" fontSize="10">{dateLabel(points[points.length-1].day)}</text>
 </svg></div>;
}
function Calendar({sessions}){
 const today=new Date();const [offset,setOffset]=useState(0),[selected,setSelected]=useState(null);
 const view=new Date(today.getFullYear(),today.getMonth()+offset,1);
 const year=view.getFullYear(),month=view.getMonth();
 const days=monthlyDays(year,month),map=new Map();
 for(const s of sessions){const key=dayKey(s.date);map.set(key,(map.get(key)||[]).concat(s))}
 const selectedSessions=selected?seriesSessions(sessions,selected):[];
 const label=view.toLocaleDateString('it-IT',{month:'long',year:'numeric'});
 return <section className="panel"><div className="progress-head"><h3><CalendarDays size={18}/> Calendario allenamenti</h3><div className="cal-arrows"><button onClick={()=>{setOffset(o=>o-1);setSelected(null)}} aria-label="Mese precedente"><ChevronLeft size={18}/></button><button onClick={()=>{setOffset(o=>o+1);setSelected(null)}} aria-label="Mese successivo" disabled={offset>=0}><ChevronRight size={18}/></button></div></div>
 <div className="cal-month">{label}</div><div className="cal-grid">
 {['L','M','M','G','V','S','D'].map((label,i)=><span className="cal-weekday" key={i}>{label}</span>)}
 {days.map((day,i)=>{if(!day)return <span key={'blank'+i}/>;const key=year+'-'+String(month+1).padStart(2,'0')+'-'+String(day).padStart(2,'0');const count=map.get(key)?.length||0;const isToday=key===dayKey(new Date().toISOString().slice(0,10));return <button key={key} className={'cal-day '+(count?'trained ':'')+(selected===key?'selected ':'')+(isToday?'today':'')} onClick={()=>setSelected(selected===key?null:key)} aria-label={day+' '+label+(count?', '+count+' allenamenti':'')} aria-pressed={selected===key}>{day}{count>0&&<span className="cal-dot"/>}</button>})}
 </div>
 <p className="progress-hint">Tocca un giorno per vedere gli allenamenti. Il punto verde indica una sessione registrata.</p>
 {selected&&<div className="cal-detail"><strong>{fullDay(selected)}</strong>{selectedSessions.length?selectedSessions.map((s,i)=><div key={s.id||i} className="cal-session">Scheda {s.planId||'A'} · {s.results?.length||0} esercizi · fatica {s.rpe||'—'}/10{s.durationSeconds>0?' · '+Math.round(s.durationSeconds/60)+' min':''}</div>):<p>Nessun allenamento registrato.</p>}</div>}
 </section>;
}
export default function ProgressDashboard({history,profile}){
 const sessions=useMemo(()=>sessionsOf(history),[history]);
 const summary=useMemo(()=>metrics(sessions),[sessions]);
 const exercises=useMemo(()=>exerciseCatalog(sessions),[sessions]);
 const [selected,setSelected]=useState('');
 const chosen=exercises.find(e=>e.key===selected)||exercises[0];
 const points=chosen?.points.slice(-12)||[];
 const assessed=points.filter(p=>p.difficulty!=null);
 const avgEffort=assessed.length?(assessed.reduce((sum,p)=>sum+p.difficulty,0)/assessed.length).toFixed(1):null;
 return <div className="progress-dashboard">
 <div className="progress-intro"><strong>Progressi di {profile}</strong><p>Tutti i risultati derivano dagli allenamenti salvati nello storico di questo profilo.</p></div>
 <div className="progress-kpis">
 {[[Activity,'Allenamenti',summary.total],[CalendarDays,'Ultimi 7 giorni',summary.week],[TrendingUp,'Serie completate',summary.sets],[Clock3,'Durata media',summary.minutes!=null?summary.minutes+' min':'—']].map(([Icon,label,value])=><div className="progress-kpi" key={label}><Icon size={17}/><strong>{value}</strong><span>{label}</span></div>)}
 </div>
 {!sessions.length?<section className="panel"><h3>Inizia a registrare i tuoi progressi</h3><p>Termina un allenamento oppure importa una sessione dallo storico: qui appariranno calendario, grafici e record personali.</p></section>:<>
 <section className="panel progress-chart-panel"><div className="progress-head"><h3><TrendingUp size={18}/> Evoluzione esercizi</h3></div>
 <label className="progress-select">Scegli esercizio<select value={chosen?.key||''} onChange={e=>setSelected(e.target.value)}>{exercises.map(e=><option value={e.key} key={e.key}>{e.name} · {e.unit}</option>)}</select></label>
 {chosen&&<><div className="progress-feature"><div><span>Record per serie</span><strong>{num(chosen.max)} <small>{chosen.unit==='secondi'?'s':'rep'}</small></strong></div><div><span>Miglior totale sessione</span><strong>{num(chosen.bestTotal)} <small>{chosen.unit==='secondi'?'s':'rep'}</small></strong></div></div><MiniLine points={points} unit={chosen.unit}/><p className="progress-hint">Massimo risultato in una singola serie · ultimi {points.length} allenamenti registrati. Non indica necessariamente un miglioramento se varia la tecnica o la difficoltà.</p>{avgEffort&&<p className="progress-hint">Difficoltà media rilevata nelle ultime {assessed.length} sessioni: {avgEffort}/10.</p>}</>}
 </section>
 <section className="panel"><div className="progress-head"><h3><Trophy size={18}/> Record personali</h3><span>{exercises.length} esercizi</span></div><div className="record-list">{exercises.map(e=><div className="record-row" key={e.key}><div><strong>{e.name}</strong><span>{e.points.length} sessioni registrate</span></div><b>{num(e.max)} <small>{e.unit==='secondi'?'s':'rep'}</small></b></div>)}</div><p className="progress-hint">Record basati sulla migliore serie salvata, non su un test certificato. Le sessioni storiche senza durata restano incluse.</p></section>
 </>}
 <Calendar sessions={sessions}/>
 </div>;
}
