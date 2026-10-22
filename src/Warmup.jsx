import React,{useState,useEffect} from 'react';
import {Flame,RotateCcw,Play,Pause} from 'lucide-react';
const parts=[
 {name:'Attivazione generale',duration:'2 minuti',steps:['Marcia veloce sul posto o jumping jack leggeri · 60 s','Movimenti dinamici di braccia e gambe · 60 s']},
 {name:'Mobilità articolare',duration:'3 minuti',steps:['Circonduzioni delle spalle · 30 s avanti e indietro','Mobilità dei polsi · 60 s','Cat-cow · 10 ripetizioni','Mobilità delle anche e delle caviglie · 60 s']},
 {name:'Preparazione specifica',duration:'3–5 minuti',steps:['Squat controllati · 10–15 ripetizioni','Push-up facilitati · 5–8 ripetizioni, soltanto se previsti','Una serie leggera del primo esercizio della scheda']}
];
export default function Warmup({profile}){
 const [checked,setChecked]=useState({});
 const [minutes,setMinutes]=useState(8);
 const [remaining,setRemaining]=useState(8*60);
 const [endsAt,setEndsAt]=useState(null);
 const [clock,setClock]=useState(Date.now());
 useEffect(()=>{if(endsAt===null)return;const tick=()=>{setClock(Date.now());if(Date.now()>=endsAt){setRemaining(0);setEndsAt(null)}};tick();const t=setInterval(tick,300);return()=>clearInterval(t)},[endsAt]);
 const seconds=endsAt===null?remaining:Math.max(0,Math.ceil((endsAt-clock)/1000));
 const format=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 const choose=n=>{setMinutes(n);setRemaining(n*60);setEndsAt(null)};
 const toggle=()=>{if(endsAt!==null){setRemaining(Math.max(0,Math.ceil((endsAt-Date.now())/1000)));setEndsAt(null)}else{setEndsAt(Date.now()+(remaining||minutes*60)*1000);setClock(Date.now())}};
 const reset=()=>{setEndsAt(null);setRemaining(minutes*60)};
 const items=parts.flatMap(x=>x.steps);const count=items.filter((_,i)=>checked[i]).length;
 return <section className="panel warmup"><div className="warm-heading"><Flame size={22}/><div><h3>Riscaldamento · 8–10 minuti</h3><p>Consultabile prima e durante ogni allenamento, per {profile}.</p></div></div>
 <div className="warm-timer"><div className="warm-clock" role="timer">{format(seconds)}</div><div className="timer-options">{[5,8,10].map(n=><button type="button" className={minutes===n?"selected":""} onClick={()=>choose(n)} key={n}>{n} min</button>)}</div><div className="timer-actions"><button className="primary" onClick={toggle}>{endsAt===null?<Play size={17}/>:<Pause size={17}/>} {endsAt===null?"Avvia":"Pausa"}</button><button onClick={reset}><RotateCcw size={17}/> Reset</button></div><p>Il conteggio riprende dal tempo corretto quando torni alla pagina; non invia notifiche a schermo bloccato.</p></div>
 <div className="warm-progress">{count} di {items.length} attività completate</div>
 {parts.map((part,index)=><div className="warm-section" key={part.name}><div className="warm-subtitle"><strong>{index+1}. {part.name}</strong><span>{part.duration}</span></div>{part.steps.map(step=>{const n=items.indexOf(step);return <label className="warm-step" key={step}><input type="checkbox" checked={!!checked[n]} onChange={e=>setChecked(c=>({...c,[n]:e.target.checked}))}/><span>{step}</span></label>})}</div>)}
 <button className="secondary-action" onClick={()=>setChecked({})}><RotateCcw size={16}/> Azzera riscaldamento</button>
 <p>Adattate la mobilità al tipo di seduta. Non forzate movimenti dolorosi; questo elenco è una base generale e non sostituisce un riscaldamento specifico per skill complesse.</p></section>
}