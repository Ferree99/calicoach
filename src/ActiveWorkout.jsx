import React,{useEffect,useState} from 'react';
import {createPortal} from 'react-dom';
import{Check,Play,Pause,RotateCcw,Square,Clock3,Trash2,ChevronDown,ChevronUp}from'lucide-react';
import{findExercise}from'./exerciseLibrary.js';
const storedKey=user=>'calicoach-active-'+user;
const read=user=>{try{return JSON.parse(localStorage.getItem(storedKey(user)))||null}catch{return null}};
const pretty=secs=>String(Math.floor(Math.max(0,secs)/60)).padStart(2,'0')+':'+String(Math.max(0,secs)%60).padStart(2,'0');
const workoutElapsed=(a,at)=>Math.max(0,Math.floor(( (a.workoutPausedAt||at)-a.started-(a.workoutPausedMs||0))/1000));
const recommendedRest=(name,target='')=>{const exercise=findExercise(name);const category=(exercise?.category||'').split(' · ')[0];if(/handstand|planche|pike push-up/i.test(name))return 120;if(category==='Pilates')return /bridge/i.test(name)?60:45;if(category==='Spinta')return 90;if(category==='Gambe')return 90;if(category==='Glutei')return 75;if(category==='Core')return 60;if(category==='Tenuta'||category==='Equilibrio')return 90;if(/s|sec|second/i.test(target))return 60;return 60};
export default function ActiveWorkout({user,planId,plan,onFinish,onActiveChange,onExerciseClick}){
 const [active,setActive]=useState(()=>read(user));
 const [now,setNow]=useState(Date.now());
 const [restLength,setRestLength]=useState(null);
 const [rpe,setRpe]=useState(6);
 const [notes,setNotes]=useState('');
 const [trayExpanded,setTrayExpanded]=useState(false);

 useEffect(()=>{setActive(read(user));setRpe(6);setNotes('')},[user]);
 useEffect(()=>{if(active)localStorage.setItem(storedKey(user),JSON.stringify(active));else localStorage.removeItem(storedKey(user))},[active,user]);
 useEffect(()=>{if(!active)return;const t=setInterval(()=>setNow(Date.now()),300);return()=>clearInterval(t)},[!!active]);
 const start=()=>{const a={id:crypto.randomUUID(),started:Date.now(),planId,planSnapshot:plan.map(r=>[...r]),rows:plan.map(()=>Array.from({length:3},()=>({value:'',done:false}))),difficulty:{},restEnd:null,restRemaining:null,paused:false,workoutPausedAt:null,workoutPausedMs:0};setNow(Date.now());localStorage.setItem(storedKey(user),JSON.stringify(a));setActive(a);onActiveChange?.(true)};
 const change=(i,j,value)=>setActive(prev=>({...prev,rows:prev.rows.map((row,k)=>k===i?row.map((cell,l)=>l===j?{...cell,value}:cell):row)}));
 const mark=(i,j)=>{setActive(prev=>{const rows=prev.rows.map((row,k)=>k===i?row.map((cell,l)=>l===j?{...cell,done:!cell.done}:cell):row);const done=rows[i][j].done;const [name,target]=prev.planSnapshot[i];const seconds=restLength??recommendedRest(name,target);return {...prev,rows,restEnd:done?Date.now()+seconds*1000:null,restRemaining:null,paused:false}});setNow(Date.now())};
 const toggleWorkoutClock=()=>setActive(prev=>{if(!prev)return prev;const at=Date.now();return prev.workoutPausedAt?{...prev,workoutPausedMs:(prev.workoutPausedMs||0)+Math.max(0,at-prev.workoutPausedAt),workoutPausedAt:null}:{...prev,workoutPausedAt:at}});
 const resetRest=()=>{setRestLength(null);setActive(prev=>({...prev,restEnd:null,restRemaining:null,paused:false}))};
 const toggleRest=()=>setActive(prev=>{if(prev.restEnd)return {...prev,restRemaining:Math.max(0,prev.restEnd-Date.now()),restEnd:null,paused:true};const index=Math.max(0,prev.rows.findIndex(row=>row.some(cell=>!cell.done)));const [name,target]=prev.planSnapshot[index]||prev.planSnapshot[prev.planSnapshot.length-1]||[];const seconds=restLength??recommendedRest(name||'',target||'');return {...prev,restEnd:Date.now()+(prev.restRemaining||seconds*1000),restRemaining:null,paused:false}});
 const discard=()=>{if(!window.confirm('Annullare l’allenamento? Tutte le serie registrate in questa sessione andranno perse e non verranno salvate nello storico.'))return;localStorage.removeItem(storedKey(user));setActive(null);setRpe(6);setNotes('');onActiveChange?.(false)};
 const complete=()=>{const completed=active.rows.flat().filter(x=>x.done).length;if(!completed){alert('Completa almeno una serie prima di terminare.');return}if(!window.confirm('Terminare e salvare questo allenamento?'))return;const ended=Date.now();const results=active.planSnapshot.map(([name,target],i)=>({name,target,sets:active.rows[i].map(cell=>cell.done?cell.value:''),difficulty:Number(active.difficulty?.[i])||null}));onFinish({id:active.id,planId:active.planId,date:new Date(ended).toISOString(),startedAt:new Date(active.started).toISOString(),durationSeconds:workoutElapsed(active,ended),rpe,note:notes,results});localStorage.removeItem(storedKey(user));setActive(null);onActiveChange?.(false)};
 if(!active)return <section className="panel session-launch"><h3>Pronto per allenarti?</h3><p>Avvia la scheda {planId}. Il cronometro parte subito e potrai registrare ogni serie, poi iniziare automaticamente il recupero.</p><button className="primary session-main" onClick={start}><Play size={19}/> Inizia allenamento {planId}</button></section>;
 const elapsed=workoutElapsed(active,now);
 const restMs=active.restEnd?Math.max(0,active.restEnd-now):active.paused?(active.restRemaining||0):0;
 const restSeconds=Math.ceil(restMs/1000);
 const done=active.rows.flat().filter(x=>x.done).length;
 const total=active.rows.flat().length;
 return <div className="workout-live">
   <section className="panel session-status"><div className="live-head"><strong><span className="live-dot"/> Scheda {active.planId} in corso</strong><span>{done}/{total} serie</span></div><div className="progress-track"><div style={{width:(total?done/total*100:0)+'%'}}/></div><button className="discard-workout" onClick={discard}><Trash2 size={16}/> Annulla e azzera workout</button></section>
   {createPortal(<aside className="workout-tray" aria-label="Timer allenamento e recupero">
     <div className="workout-tray-top">
       <div className="tray-timer"><span className="tray-caption"><Clock3 size={13}/> ALLENAMENTO {active.workoutPausedAt?'· IN PAUSA':''}</span><div className="tray-timer-line"><strong>{pretty(elapsed)}</strong><button type="button" className="tray-action" onClick={toggleWorkoutClock} aria-label={active.workoutPausedAt?'Riprendi cronometro allenamento':'Metti in pausa cronometro allenamento'}>{active.workoutPausedAt?<Play size={19}/>:<Pause size={19}/>}</button></div></div>
       <div className="tray-separator"/>
       <div className="tray-timer"><span className="tray-caption">RECUPERO {active.restEnd?(restSeconds?'· IN CORSO':'· FINITO'):active.paused?'· IN PAUSA':''}</span><div className="tray-timer-line"><strong className={active.restEnd&&restSeconds>0?'tray-rest-running':''}>{pretty(restSeconds)}</strong><button type="button" className="tray-action" onClick={toggleRest} aria-label={active.restEnd?'Metti in pausa recupero':'Avvia o riprendi recupero'}>{active.restEnd?<Pause size={19}/>:<Play size={19}/>}</button></div></div>
       <button type="button" className="tray-expand" onClick={()=>setTrayExpanded(e=>!e)} aria-expanded={trayExpanded} aria-label={trayExpanded?'Chiudi controlli timer':'Apri controlli timer'}>{trayExpanded?<ChevronDown size={19}/>:<ChevronUp size={19}/>}</button>
     </div>
     {trayExpanded&&<div className="workout-tray-more"><span>Recupero dopo ogni serie</span><div className="tray-rest-options">{[60,90,120].map(n=><button type="button" key={n} className={restLength===n?'selected':''} onClick={()=>setRestLength(n)} aria-pressed={restLength===n}>{n} s</button>)}<button type="button" onClick={resetRest}><RotateCcw size={15}/> Azzera</button></div><small>In automatico il recupero cambia in base all’esercizio. Se scegli 60, 90 o 120 s, imposti una durata manuale; «Azzera» ripristina l’automatico. Le pause sono indipendenti.</small></div>}
   </aside>,document.body)}
   {active.planSnapshot.map(([name,target],i)=><section className="panel" key={i}><div className="exercise"><button className="exercise-name-button" onClick={()=>onExerciseClick?.(name)}>{i+1}. {name}</button><span>{target}</span></div><div className="live-sets">{active.rows[i].map((cell,j)=><div className={'live-set '+(cell.done?'is-done':'')} key={j}><span>Serie {j+1}</span><input aria-label={'Serie '+(j+1)+' '+name} type="number" inputMode="numeric" min="0" value={cell.value} onChange={e=>change(i,j,e.target.value)}/><button aria-label={cell.done?'Annulla serie completata':'Segna serie completata'} disabled={!cell.done&&!(Number(cell.value)>0)} onClick={()=>mark(i,j)}><Check size={20}/></button></div>)}</div></section>)}
   <section className="panel"><h3>Difficoltà per esercizio</h3><p>Indica quanto è stato impegnativo ciascun esercizio: 1 = molto facile, 10 = massimo sforzo. Se non lo hai eseguito, lascia «Non valutato».</p><div className="exercise-effort-list">{active.planSnapshot.map(([name],i)=><label className="effort-row" key={i}><span>{name}</span><select value={active.difficulty?.[i]||''} onChange={e=>setActive(a=>({...a,difficulty:{...a.difficulty,[i]:e.target.value}}))}><option value="">Non valutato</option>{Array.from({length:10},(_,j)=><option value={j+1} key={j+1}>{j+1}/10</option>)}</select></label>)}</div></section>
   <section className="panel"><h3>Termina allenamento</h3><label>Fatica complessiva: {rpe}/10<input type="range" min="1" max="10" value={rpe} onChange={e=>setRpe(Number(e.target.value))}/></label><textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Com'è andata? Tecnica, dolori, difficoltà..."/><button className="primary session-main" onClick={complete}><Square size={16}/> Termina e analizza</button></section>
 </div>
}