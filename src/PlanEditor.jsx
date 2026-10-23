import React,{useEffect,useState} from 'react';
import {Plus,Trash2,ArrowUp,ArrowDown,Save,X,Pencil} from 'lucide-react';
const clone=plan=>plan.map(([name,target])=>[name,target]);
export default function PlanEditor({plan,planId,onSave,locked,onExerciseClick}){
 const [editing,setEditing]=useState(false);
 const [draft,setDraft]=useState(()=>clone(plan));
 const [error,setError]=useState('');
 useEffect(()=>{if(!editing)setDraft(clone(plan))},[plan,planId,editing]);
 const edit=(i,j,v)=>setDraft(rows=>rows.map((r,k)=>k===i?r.map((val,index)=>index===j?v:val):r));
 const move=(i,delta)=>setDraft(rows=>{const copy=clone(rows);const next=i+delta;if(next<0||next>=copy.length)return copy;[copy[i],copy[next]]=[copy[next],copy[i]];return copy});
 const save=()=>{const rows=draft.map(r=>r.map(v=>v.trim()));if(!rows.length||rows.length>30){setError('La scheda deve contenere da 1 a 30 esercizi.');return}
 if(rows.some(r=>!r[0]||!r[1]||r[0].length>80||r[1].length>80)){setError('Inserisci nome e obiettivo validi (massimo 80 caratteri).');return}
 if(new Set(rows.map(r=>r[0].toLowerCase())).size!==rows.length){setError('I nomi degli esercizi devono essere diversi nella stessa scheda.');return}
 onSave(rows);setEditing(false);setError('')};
 return <section className="panel plan-editor">
 <div className="editor-heading"><div><h3>Scheda {planId} · Anteprima</h3><p>Puoi leggere tutti gli esercizi prima di iniziare e personalizzarli.</p></div>
 {!editing&&<button className="edit-plan-button" disabled={locked} onClick={()=>{setDraft(clone(plan));setEditing(true);setError('')}}><Pencil size={15}/> Modifica</button>}</div>
 {locked&&<p className="editor-info">Allenamento in corso: termina o annulla la sessione per modificare questa scheda.</p>}
 {editing?<><div className="editor-list">{draft.map(([name,target],i)=><div className="editor-line" key={i}><div className="editor-line-title"><strong>#{i+1}</strong><div className="editor-controls"><button aria-label="Sposta su" disabled={i===0} onClick={()=>move(i,-1)}><ArrowUp size={16}/></button><button aria-label="Sposta giù" disabled={i===draft.length-1} onClick={()=>move(i,1)}><ArrowDown size={16}/></button><button aria-label="Elimina esercizio" disabled={draft.length===1} onClick={()=>setDraft(rows=>rows.filter((_,k)=>k!==i))}><Trash2 size={16}/></button></div></div><label>Nome esercizio<input maxLength="80" value={name} onChange={e=>edit(i,0,e.target.value)}/></label><label>Serie e obiettivo<input maxLength="80" placeholder="es. 3 × 8–12" value={target} onChange={e=>edit(i,1,e.target.value)}/></label></div>)}</div>
 <button className="secondary-action" disabled={draft.length>=30} onClick={()=>setDraft(rows=>[...rows,['','3 × 8–12']])}><Plus size={17}/> Aggiungi esercizio</button>
 {error&&<p role="alert" className="error">{error}</p>}
 <div className="editor-actions"><button onClick={()=>{setEditing(false);setError('')}}><X size={16}/> Annulla</button><button className="primary" onClick={save}><Save size={16}/> Salva scheda</button></div></>:<div className="preview-list">{plan.map(([name,target],i)=><div className="preview-exercise" key={i}><span>{i+1}.</span><button className="exercise-name-button" onClick={()=>onExerciseClick?.(name)} title={"Mostra come eseguire "+name}>{name}</button><em>{target}</em></div>)}</div>}
 </section>;
}