import React,{useState} from 'react';
import {Flame,RotateCcw} from 'lucide-react';
const parts=[
 {name:'Attivazione generale',duration:'2 minuti',steps:['Marcia veloce sul posto o jumping jack leggeri · 60 s','Movimenti dinamici di braccia e gambe · 60 s']},
 {name:'Mobilità articolare',duration:'3 minuti',steps:['Circonduzioni delle spalle · 30 s avanti e indietro','Mobilità dei polsi · 60 s','Cat-cow · 10 ripetizioni','Mobilità delle anche e delle caviglie · 60 s']},
 {name:'Preparazione specifica',duration:'3–5 minuti',steps:['Squat controllati · 10–15 ripetizioni','Push-up facilitati · 5–8 ripetizioni, soltanto se previsti','Una serie leggera del primo esercizio della scheda']}
];
export default function Warmup({profile}){
 const [checked,setChecked]=useState({});
 const items=parts.flatMap(x=>x.steps);const count=items.filter((_,i)=>checked[i]).length;
 return <section className="panel warmup"><div className="warm-heading"><Flame size={22}/><div><h3>Riscaldamento · 8–10 minuti</h3><p>Consultabile prima e durante ogni allenamento, per {profile}.</p></div></div>
 <div className="warm-progress">{count} di {items.length} attività completate</div>
 {parts.map((part,index)=><div className="warm-section" key={part.name}><div className="warm-subtitle"><strong>{index+1}. {part.name}</strong><span>{part.duration}</span></div>{part.steps.map(step=>{const n=items.indexOf(step);return <label className="warm-step" key={step}><input type="checkbox" checked={!!checked[n]} onChange={e=>setChecked(c=>({...c,[n]:e.target.checked}))}/><span>{step}</span></label>})}</div>)}
 <button className="secondary-action" onClick={()=>setChecked({})}><RotateCcw size={16}/> Azzera riscaldamento</button>
 <p>Adattate la mobilità al tipo di seduta. Non forzate movimenti dolorosi; questo elenco è una base generale e non sostituisce un riscaldamento specifico per skill complesse.</p></section>
}