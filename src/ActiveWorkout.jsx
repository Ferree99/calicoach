import React,{useEffect,useState} from 'react';
import{Check,Play,Pause,RotateCcw,Square,Clock3,Trash2}from'lucide-react';
const storedKey=user=>'calicoach-active-'+user;
const read=user=>{try{return JSON.parse(localStorage.getItem(storedKey(user)))||null}catch{return null}};
const pretty=secs=>String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0');
export default function ActiveWorkout({user,planId,plan,onFinish,onActiveChange,onExerciseClick}){
 const [active,setActive]=useState(()=>read(user));
 const [now,setNow]=useState(Date.now());
 const [restLength,setRestLength]=useState(90);
 const [rpe,setRpe]=useState(6);
 const [notes,setNotes]=useState('');

 useEffect(()=>{setActive(read(user));setRpe(6);setNotes('')},[user]);
 useEffect(()=>{if(active)localStorage.setItem(storedKey(user),JSON.stringify(active));else localStorage.removeItem(storedKey(user))},[active,user]);
 useEffect(()=>{if(!active)return;const t=setInterval(()=>setNow(Date.now()),300);return()=>clearInterval(t)},[!!active]);
 const start=()=>{const a={id:crypto.randomUUID(),started:Date.now(),planId,planSnapshot:plan.map(r=>[...r]),rows:plan.map(()=>Array.from({length:3},()=>({value:'',done:false}))),difficulty:{},restEnd:null,restRemaining:null,paused:false};setNow(Date.now());localStorage.setItem(storedKey(user),JSON.stringify(a));setActive(a);onActiveChange?.(true)};
 const change=(i,j,value)=>setActive(prev=>({...prev,rows:prev.rows.map((row,k)=>k===i?row.map((cell,l)=>l===j?{...cell,value}:cell):row)}));
 const mark=(i,j)=>{setActive(prev=>{const rows=prev.rows.map((row,k)=>k===i?row.map((cell,l)=>l===j?{...cell,done:!cell.done}:cell):row);const done=rows[i][j].done;return {...prev,rows,restEnd:done?Date.now()+restLength*1000:null,restRemaining:null,paused:false}});setNow(Date.now())};
 const resetRest=()=>setActive(prev=>({...prev,restEnd:null,restRemaining:null,paused:false}));
 const toggleRest=()=>setActive(prev=>{if(prev.restEnd)return {...prev,restRemaining:Math.max(0,prev.restEnd-Date.now()),restEnd:null,paused:true};return {...prev,restEnd:Date.now()+(prev.restRemaining||restLength*1000),restRemaining:null,paused:false}});
 const discard=()=>{if(!window.confirm('Annullare l’allenamento? Tutte le serie registrate in questa sessione andranno perse e non verranno salvate nello storico.'))return;localStorage.removeItem(storedKey(user));setActive(null);setRpe(6);setNotes('');onActiveChange?.(false)};
 const complete=()=>{const completed=active.rows.flat().filter(x=>x.done).length;if(!completed){alert('Completa almeno una serie prima di terminare.');return}if(!window.confirm('Terminare e salvare questo allenamento?'))return;const ended=Date.now();const results=active.planSnapshot.map(([name,target],i)=>({name,target,sets:active.rows[i].map(cell=>cell.done?cell.value:''),difficulty:Number(active.difficulty?.[i])||null}));onFinish({id:active.id,planId:active.planId,date:new Date(ended).toISOString(),startedAt:new Date(active.started).toISOString(),durationSeconds:Math.floor((ended-active.started)/1000),rpe,note:notes,results});localStorage.removeItem(storedKey(user));setActive(null);onActiveChange?.(false)};
 if(!active)return <section className="panel session-launch"><h3>Pronto per allenarti?</h3><p>Avvia la scheda {planId}. Il cronometro parte subito e potrai registrare ogni serie, poi iniziare automaticamente il recupero.</p><button className="primary session-main" onClick={start}><Play size={19}/> Inizia allenamento {planId}</button></section>;
 const elapsed=Math.max(0,Math.floor((now-active.started)/1000));
 const restMs=active.restEnd?Math.max(0,active.restEnd-now):active.paused?(active.restRemaining||0):0;
 const restSeconds=Math.ceil(restMs/1000);
 const done=active.rows.flat().filter(x=>x.done).length;
 const total=active.rows.flat().length;
 return <div className="workout-live">
   <section className="panel session-status"><div className="live-head"><strong><span className="live-dot"/> Scheda {active.planId} in corso</strong><span>{done}/{total} serie</span></div><div className="session-elapsed"><Clock3 size={22}/><span>{pretty(elapsed)}</span></div><div className="progress-track"><div style={{width:(done/total*100)+'%'}}/></div><button className="discard-workout" onClick={discard}><Trash2 size={16}/> Annulla e azzera workout</button></section>
   <section className="panel rest-live"><div className="live-head"><strong>Recupero automatico</strong><span>{active.restEnd&&restSeconds===0?'Completato':active.restEnd?'In corso':active.paused?'In pausa':'Pronto'}</span></div><div className="timer-clock">{pretty(restSeconds)}</div><div className="timer-options">{[60,90,120].map(n=><button key={n} className={restLength===n?'selected':''} onClick={()=>setRestLength(n)}>{n}s</button>)}</div><div className="timer-actions"><button onClick={toggleRest}>{active.restEnd?<Pause size={17}/>:<Play size={17}/>} {active.restEnd?'Pausa':'Avvia'}</button><button onClick={resetRest}><RotateCcw size={17}/> Annulla</button></div><p>Il recupero parte quando spunti una serie. Se blocchi lo schermo, il tempo viene ricalcolato al ritorno; non ci sono ancora avvisi in background.</p></section>
   {active.planSnapshot.map(([name,target],i)=><section className="panel" key={i}><div className="exercise"><button className="exercise-name-button" onClick={()=>onExerciseClick?.(name)}>{i+1}. {name}</button><span>{target}</span></div><div className="live-sets">{active.rows[i].map((cell,j)=><div className={'live-set '+(cell.done?'is-done':'')} key={j}><span>Serie {j+1}</span><input aria-label={'Serie '+(j+1)+' '+name} type="number" inputMode="numeric" min="0" value={cell.value} onChange={e=>change(i,j,e.target.value)}/><button aria-label={cell.done?'Annulla serie completata':'Segna serie completata'} disabled={!cell.done&&!(Number(cell.value)>0)} onClick={()=>mark(i,j)}><Check size={20}/></button></div>)}</div></section>)}
   <section className="panel"><h3>Difficoltà per esercizio</h3><p>Indica quanto è stato impegnativo ciascun esercizio: 1 = molto facile, 10 = massimo sforzo. Se non lo hai eseguito, lascia «Non valutato».</p><div className="exercise-effort-list">{active.planSnapshot.map(([name],i)=><label className="effort-row" key={i}><span>{name}</span><select value={active.difficulty?.[i]||''} onChange={e=>setActive(a=>({...a,difficulty:{...a.difficulty,[i]:e.target.value}}))}><option value="">Non valutato</option>{Array.from({length:10},(_,j)=><option value={j+1} key={j+1}>{j+1}/10</option>)}</select></label>)}</div></section>
   <section className="panel"><h3>Termina allenamento</h3><label>Fatica complessiva: {rpe}/10<input type="range" min="1" max="10" value={rpe} onChange={e=>setRpe(Number(e.target.value))}/></label><textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Com'è andata? Tecnica, dolori, difficoltà..."/><button className="primary session-main" onClick={complete}><Square size={16}/> Termina e analizza</button></section>
 </div>
}