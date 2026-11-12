import React,{useEffect,useState} from 'react';
import{X,Search,Info,TrendingUp,Activity}from'lucide-react';
import{exercises,findExercise}from'./exerciseLibrary.js';
import {MusclesDiagram}from'./ExerciseVisual.jsx';
import ExerciseMedia from './ExerciseMedia.jsx';
import {illustrationFor} from './approvedIllustrations.js';
import {repdbExercise} from './repdbExercises.js';

const formatValue=value=>Number.isInteger(value)?String(value):Number(value).toLocaleString('it-IT',{maximumFractionDigits:1});
const dateLabel=value=>new Date(value).toLocaleDateString('it-IT',{day:'numeric',month:'short'});

function ExerciseProgress({exercise,history=[]}){
 const rows=(Array.isArray(history)?history:[]).flatMap(session=>(session.results||[]).filter(result=>result.name===exercise.name).map(result=>{
  const values=(Array.isArray(result.sets)?result.sets:[]).map(Number).filter(value=>Number.isFinite(value)&&value>0);
  return values.length?{date:session.date,peak:Math.max(...values),total:values.reduce((sum,value)=>sum+value,0),difficulty:Number(result.difficulty)>=1&&Number(result.difficulty)<=10?Number(result.difficulty):null}:null;
 })).filter(Boolean).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
 const unit=/hundred/i.test(exercise.name)?'puls.':/second|\bsec\b|\bhold\b|plank|handstand|pike hold/i.test(exercise.name+' '+exercise.category)?'s':'rip.';
 const recent=rows.slice(-8),best=rows.length?Math.max(...rows.map(row=>row.peak)):null,last=rows.at(-1);
 const assessed=rows.filter(row=>row.difficulty!==null);
 const mean=assessed.length?assessed.reduce((sum,row)=>sum+row.difficulty,0)/assessed.length:null;
 const w=340,h=150,p=24,low=rows.length?Math.min(...recent.map(row=>row.peak)):0,high=rows.length?Math.max(...recent.map(row=>row.peak)):1,span=high-low||1;
 const coords=recent.map((row,i)=>({x:recent.length===1?w/2:p+(w-2*p)*i/(recent.length-1),y:h-p-((row.peak-low)/span)*(h-2*p),...row}));
 const path=coords.map((point,i)=>(i?'L':'M')+point.x.toFixed(1)+' '+point.y.toFixed(1)).join(' ');
 let trend='Ancora pochi dati per valutare una tendenza: registra altre sessioni con lo stesso esercizio.';
 if(rows.length>=2){const delta=last.peak-rows[0].peak;trend=delta>0?'Il miglior risultato per serie è cresciuto di '+formatValue(delta)+' '+unit+' rispetto alla prima sessione registrata.':delta<0?'Il miglior risultato per serie è sceso di '+formatValue(Math.abs(delta))+' '+unit+' rispetto alla prima sessione: verifica tecnica, recupero e carico.':'Il miglior risultato per serie è stabile rispetto alla prima sessione registrata.'}
 return <section className="exercise-progress">
  <div className="exercise-progress-title"><h3><TrendingUp size={18}/> Come sta andando</h3><span>{rows.length} sessioni</span></div>
  {!rows.length?<div className="exercise-progress-empty"><Activity size={21}/><div><strong>Nessun dato registrato</strong><p>Quando registrerai questo esercizio, qui vedrai l'andamento dei risultati e il record per serie.</p></div></div>:<>
   <div className="exercise-progress-metrics"><div><span>Ultimo risultato</span><strong>{formatValue(last.peak)} <small>{unit}</small></strong><em>{dateLabel(last.date)}</em></div><div><span>Record per serie</span><strong>{formatValue(best)} <small>{unit}</small></strong><em>su {rows.length} sessioni</em></div></div>
   <div className="exercise-progress-chart"><svg viewBox={'0 0 '+w+' '+h} role="img" aria-label={'Progressione di '+exercise.name+': '+recent.map(row=>formatValue(row.peak)+' '+unit).join(', ')}>
    {[0,0.5,1].map((tick,i)=><line key={i} x1={p} y1={p+(h-2*p)*tick} x2={w-p} y2={p+(h-2*p)*tick} stroke="#344158" strokeDasharray="3 5"/>)}
    {coords.length>1&&<path d={path} stroke="#a3e635" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/>}
    {coords.map((point,i)=><circle key={i} cx={point.x} cy={point.y} r="4.5" fill="#a3e635"><title>{dateLabel(point.date)} · {formatValue(point.peak)} {unit}</title></circle>)}
    <text x={p} y="14" fill="#b0bed0" fontSize="10">{formatValue(high)} {unit}</text>
    <text x={p} y={h-5} fill="#8191a6" fontSize="10">{dateLabel(recent[0].date)}</text>
    <text x={w-p} y={h-5} textAnchor="end" fill="#8191a6" fontSize="10">{dateLabel(recent[recent.length-1].date)}</text>
   </svg></div>
   <p className="exercise-progress-note">{trend}</p>
   {mean!==null&&<p className="exercise-progress-note">Difficoltà media dichiarata: {mean.toFixed(1).replace('.',',')}/10.</p>}
  </>}
 </section>;
}

function InfoDetail({exercise,profile,history}){
 const repdb=repdbExercise(exercise.name);
 const illustration=illustrationFor(exercise.name);
 return <div className="exercise-info">
  <section className="exercise-guide">
   <div className="exercise-category">{exercise.category}</div>
   <ExerciseMedia exercise={exercise} profile={profile}/>
   <div className="library-muscle"><h3>Muscoli coinvolti</h3>{repdb?<div className="repdb-muscle-summary" aria-label="Gruppi muscolari coinvolti"><div className="repdb-muscle-title">Principali</div><div className="repdb-muscle-chips">{exercise.primary.map(m=><span key={m} className="repdb-muscle-primary">{m}</span>)}</div><div className="repdb-muscle-title">Secondari</div><div className="repdb-muscle-chips">{exercise.secondary.map(m=><span key={m} className="repdb-muscle-secondary">{m}</span>)}</div></div>:<>{exercise.name==="Handstand al muro"?<img className="approved-muscles" src="/exercises/handstand-wall/approved-muscles.webp" alt="Muscoli coinvolti nella verticale al muro"/>:illustration?.muscles?<img className="approved-muscles" src={illustration.muscles} alt={"Muscoli coinvolti in "+exercise.name+": vista frontale e posteriore del modello anatomico"} loading="lazy"/>:<MusclesDiagram exercise={exercise}/>}<p><strong>Principali:</strong> {exercise.primary.join(', ')}</p><p><strong>Secondari:</strong> {exercise.secondary.join(', ')}</p></>}</div>
   <div className="exercise-steps"><h3>Come si esegue</h3><ol>{exercise.steps.map((step,i)=><li key={i}>{step}</li>)}</ol></div>
  </section>
  <ExerciseProgress exercise={exercise} history={history}/>
 </div>;
}
export default function ExerciseLibrary({selected,onClose,browse=false,profile,history=[]}){
 const [query,setQuery]=useState('');
 const [current,setCurrent]=useState(()=>findExercise(selected));
 useEffect(()=>{setCurrent(findExercise(selected));setQuery('')},[selected,browse]);
 useEffect(()=>{const onKey=e=>{if(e.key==='Escape')onClose()};document.addEventListener('keydown',onKey);const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.removeEventListener('keydown',onKey);document.body.style.overflow=previous}},[onClose]);
 const filtered=exercises.filter(e=>e.name.toLocaleLowerCase('it').includes(query.toLocaleLowerCase('it'))||e.category.toLocaleLowerCase('it').includes(query.toLocaleLowerCase('it')));
 return <div className="library-overlay" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}>
  <div className="library-modal" role="dialog" aria-modal="true" aria-label={current?.name||'Libreria esercizi'}>
   <div className="library-top"><div><span className="eyebrow">CALICOACH · GUIDA ESERCIZI</span><h2>{current?.name||'Libreria esercizi'}</h2></div><button className="library-close" onClick={onClose} aria-label="Chiudi scheda esercizio"><X size={20}/></button></div>
   <div className="library-content">
    {current?<><button className="library-back" onClick={()=>setCurrent(null)}>← Torna alla libreria</button><InfoDetail exercise={current} profile={profile} history={history}/></>:<>
     {selected&&!findExercise(selected)&&<p className="library-empty"><Info size={17}/> Non ho ancora una guida specifica per «{selected}». Puoi cercare un esercizio simile nella libreria.</p>}
     <label className="library-search"><Search size={18}/><input autoFocus placeholder="Cerca un esercizio o categoria…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
     <p className="library-count">{filtered.length} esercizi disponibili</p>
     <div className="library-list">{filtered.map(e=><button key={e.name} onClick={()=>setCurrent(e)}><span><strong>{e.name}</strong><small>{e.category} · {e.primary.join(', ')}</small></span><span aria-hidden="true">›</span></button>)}</div>
     {!filtered.length&&<p>Nessun esercizio trovato. Prova un nome diverso.</p>}
    </>}
   </div>
  </div>
 </div>;
}
