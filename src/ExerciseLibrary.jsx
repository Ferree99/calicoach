import React,{useEffect,useState} from 'react';
import{X,Search,Info}from'lucide-react';
import{exercises,findExercise}from './exerciseLibrary.js';
import {MusclesDiagram}from './ExerciseVisual.jsx';
import ExerciseMedia from './ExerciseMedia.jsx';
import {illustrationFor} from './approvedIllustrations.js';
import {repdbExercise} from './repdbExercises.js';
function InfoDetail({exercise,profile}){
 return <div className="exercise-info">
 <div className="exercise-category">{exercise.category}</div>
 <ExerciseMedia exercise={exercise} profile={profile}/>
 <div className="library-muscle"><h3>Muscoli coinvolti</h3>{repdbExercise(exercise.name)?<div className="repdb-muscle-summary" aria-label="Gruppi muscolari coinvolti"><div className="repdb-muscle-title">Principali</div><div className="repdb-muscle-chips">{exercise.primary.map(m=><span key={m} className="repdb-muscle-primary">{m}</span>)}</div><div className="repdb-muscle-title">Secondari</div><div className="repdb-muscle-chips">{exercise.secondary.map(m=><span key={m} className="repdb-muscle-secondary">{m}</span>)}</div></div>:exercise.name==="Handstand al muro"?<img className="approved-muscles" src="/exercises/handstand-wall/approved-muscles.webp" alt="Manichino anatomico in piedi, vista frontale e posteriore, con spalle, tricipiti e stabilizzatori del tronco evidenziati in verde"/>:illustrationFor(exercise.name)?<img className="approved-muscles" src={illustrationFor(exercise.name).muscles} alt={"Muscoli coinvolti in "+exercise.name+": vista frontale e posteriore del modello anatomico"} loading="lazy"/>:<MusclesDiagram exercise={exercise}/>}<p><strong>Principali:</strong> {exercise.primary.join(', ')}</p><p><strong>Secondari:</strong> {exercise.secondary.join(', ')}</p></div>
 <section><h3>Come si esegue</h3><ol>{exercise.steps.map((step,i)=><li key={i}>{step}</li>)}</ol></section>
 <section><h3>Errori comuni</h3><ul>{exercise.mistakes.map((step,i)=><li key={i}>{step}</li>)}</ul></section>
 <section><h3>Varianti</h3><p><strong>Più semplice:</strong> {exercise.easier.join(', ')}</p><p><strong>Più difficile:</strong> {exercise.harder.join(', ')}</p></section>
 <p className="exercise-disclaimer">Indicazioni generali, non una valutazione della tua tecnica. Se un movimento provoca dolore, interrompilo.</p>
 </div>;
}
export default function ExerciseLibrary({selected,onClose,browse=false,profile}){
 const [query,setQuery]=useState('');
 const [current,setCurrent]=useState(()=>findExercise(selected));
 useEffect(()=>{setCurrent(findExercise(selected));setQuery('')},[selected,browse]);
 useEffect(()=>{const onKey=e=>{if(e.key==='Escape')onClose()};document.addEventListener('keydown',onKey);const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.removeEventListener('keydown',onKey);document.body.style.overflow=previous}},[onClose]);
 const filtered=exercises.filter(e=>e.name.toLocaleLowerCase('it').includes(query.toLocaleLowerCase('it'))||e.category.toLocaleLowerCase('it').includes(query.toLocaleLowerCase('it')));
 return <div className="library-overlay" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}>
 <div className="library-modal" role="dialog" aria-modal="true" aria-label={current?.name||'Libreria esercizi'}>
 <div className="library-top"><div><span className="eyebrow">CALICOACH · GUIDA ESERCIZI</span><h2>{current?.name||'Libreria esercizi'}</h2></div><button className="library-close" onClick={onClose} aria-label="Chiudi scheda esercizio"><X size={20}/></button></div>
 <div className="library-content">
 {current?<><button className="library-back" onClick={()=>setCurrent(null)}>← Torna alla libreria</button><InfoDetail exercise={current} profile={profile}/></>:<>
 {selected&&!findExercise(selected)&&<p className="library-empty"><Info size={17}/> Non ho ancora una guida specifica per «{selected}». Puoi cercare un esercizio simile nella libreria.</p>}
 <label className="library-search"><Search size={18}/><input autoFocus placeholder="Cerca un esercizio o categoria…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
 <p className="library-count">{filtered.length} esercizi disponibili</p>
 <div className="library-list">{filtered.map(e=><button key={e.name} onClick={()=>setCurrent(e)}><span><strong>{e.name}</strong><small>{e.category} · {e.primary.join(', ')}</small></span><span aria-hidden="true">›</span></button>)}</div>
 {!filtered.length&&<p>Nessun esercizio trovato. Prova un nome diverso.</p>}
 </>}
 </div></div></div>;
}
