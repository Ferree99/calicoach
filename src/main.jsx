import React,{useEffect,useState} from 'react';
import{createRoot}from'react-dom/client';
import{Dumbbell,ClipboardList,MessageCircle,History,Check}from'lucide-react';
import './style.css';
import CoachChat from './CoachChat.jsx';
import RestTimer from './RestTimer.jsx';
import {upgrade,PLAN_IDS,PLAN_NAMES} from './workouts.js';
const base={
 Andrea:[['Handstand al muro','3 × 15–25 s'],['Pseudo-planche push-up','3 × 6–10'],['Pike push-up','3 × 6'],['Affondi indietro','3 × 10/gamba'],['Push-up classici','3 × 10–15'],['Hollow body hold','3 × 20–30 s'],['Reverse snow angels','3 × 12']],
 Patti:[['Pike hold','3 × 15–20 s'],['Push-up classici','3 × 5–8'],['Push-up inclinati','3 × 8–12'],['Affondi indietro','3 × 8–10/gamba'],['Glute bridge','3 × 15–20'],['Dead bug','3 × 8–10/lato'],['Reverse snow angels','3 × 12']]
};
const empty=()=>({profile:'Andrea',plans:structuredClone(base),history:{Andrea:[],Patti:[]},proposals:{Andrea:[],Patti:[]}});
const storage='calicoach-local-v1';
function App(){
 const [data,setData]=useState(()=>{try{const value=JSON.parse(localStorage.getItem(storage));return value?.plans?upgrade(value,base):upgrade(empty(),base)}catch{return upgrade(empty(),base)}});
 const [aiTrigger,setAiTrigger]=useState('');
 const [draftKey,setDraftKey]=useState('');
 const [tab,setTab]=useState('scheda'),[entries,setEntries]=useState({}),[rpe,setRpe]=useState(6),[note,setNote]=useState(''),[text,setText]=useState('');
 useEffect(()=>localStorage.setItem(storage,JSON.stringify(data)),[data]);
 const user=data.profile,planId=data.activePlans[user],plan=data.plans[user][planId],history=data.history[user],proposals=data.proposals[user];
 const key=user+'-'+planId;
 const savedDraft=(()=>{try{return JSON.parse(sessionStorage.getItem('calicoach-draft-'+key))||{}}catch{return {}}})();
 const currentEntries=draftKey===key?entries:savedDraft;
 const changePlan=id=>{setDraftKey('');setData(d=>({...d,activePlans:{...d.activePlans,[user]:id}}));setAiTrigger('')};
 const setProfile=(name)=>{setAiTrigger('');setDraftKey('');setData(d=>({...d,profile:name}));setEntries({});setNote('');setTab('scheda')};
 const update=(index,series,val)=>{const next={...currentEntries,[index]:{...currentEntries[index],[series]:val}};setDraftKey(key);setEntries(next);sessionStorage.setItem('calicoach-draft-'+key,JSON.stringify(next))};
 const finish=()=>{const result=plan.map(([name,target],i)=>({name,target,sets:[0,1,2].map(j=>currentEntries[i]?.[j]??'')}));if(!result.some(r=>r.sets.some(v=>v!==''))){alert('Compila almeno una serie.');return}
 const session={id:Date.now().toString(),planId,date:new Date().toISOString(),rpe,note,results:result};
 setData(d=>({...d,history:{...d.history,[user]:[session,...d.history[user]]},proposals:{...d.proposals,[user]:[{id:session.id,status:'pending',planId,session,changes:makeSuggestions(result,rpe,note)},...d.proposals[user]]}}));
 sessionStorage.removeItem('calicoach-draft-'+key);setAiTrigger(session.id);setDraftKey('');setEntries({});setNote('');setTab('coach')};
 const exportBackup=()=>{const blob=new Blob([JSON.stringify({version:1,exported:new Date().toISOString(),data},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='calicoach-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 const decision=(id,approved)=>setData(d=>{const original=d.proposals[user].find(p=>p.id===id);if(!original||original.status!=='pending')return d;const idPlan=original.planId||'A';const proposals=d.proposals[user].map(p=>p.id===id?{...p,status:approved?'approved':'rejected'}:p);let plans=d.plans;if(approved&&original.changes?.length){const rows=d.plans[user][idPlan].map(row=>{const change=original.changes.find(c=>c.name===row[0]&&c.previous===row[1]);return change?[row[0],change.target]:row});plans={...d.plans,[user]:{...d.plans[user],[idPlan]:rows}}}return {...d,plans,proposals:{...d.proposals,[user]:proposals}}});
 return <div className="app"><header><div className="brand"><Dumbbell/><span><strong>CaliCoach</strong><small>Personal trainer · v0.2</small></span></div><div className="people">{['Andrea','Patti'].map(n=><button className={user===n?'chosen':''} onClick={()=>setProfile(n)} key={n}>{n}</button>)}</div></header><main><div className="heading"><span className="eyebrow">{user.toUpperCase()}</span><h1>{tab==='scheda'?'Allenamento':tab==='coach'?'Coach e progressioni':'Storico allenamenti'}</h1><p>{tab==='scheda'?'Compila le serie: le modifiche della scheda richiedono la tua approvazione.':tab==='coach'?'Chat Gemini, analisi delle sessioni e proposte da approvare.':'Risultati salvati su questo dispositivo.'}</p></div>
 <div style={{display:tab==='scheda'?'block':'none'}}><RestTimer/></div>
 {tab==='scheda'?<><div className="plan-tabs">{PLAN_IDS.map(id=><button key={id} className={planId===id?"active":""} onClick={()=>changePlan(id)}><b>{id}</b><small>{PLAN_NAMES[id]}</small></button>)}</div><div className="summary">Scheda {planId} · {PLAN_NAMES[planId]} · {plan.length} esercizi</div>{plan.map(([name,target],i)=><section className="panel" key={name}><div className="exercise"><b>{i+1}. {name}</b><span>{target}</span></div><div className="sets">{[0,1,2].map(j=><label key={j}>Serie {j+1}<input min="0" type="number" inputMode="numeric" value={currentEntries[i]?.[j]??''} onChange={e=>update(i,j,e.target.value)} placeholder="—"/></label>)}</div></section>)}<section className="panel"><h3>Valutazione finale</h3><label>Fatica percepita: {rpe}/10<input type="range" min="1" max="10" value={rpe} onChange={e=>setRpe(Number(e.target.value))}/></label><textarea placeholder="Tecnica, difficoltà, fastidi..." value={note} onChange={e=>setNote(e.target.value)}/><button className="primary" onClick={finish}>Concludi e analizza <Check size={17}/></button></section></>:
 tab==='coach'?<><CoachChat key={user+'-'+planId} profile={user} plan={plan} history={history.filter(h=>(h.planId||'A')===planId)} trigger={aiTrigger} onSuggestion={p=>setData(d=>({...d,proposals:{...d.proposals,[user]:[{...p,planId},...d.proposals[user]]}}))}/>{proposals.map(p=><section className="panel" key={p.id}><div className="exercise"><b>Scheda {p.planId||"A"} · Analisi del {new Date((p.session?.date||Date.now())).toLocaleDateString('it-IT')}</b><span>{p.status==='pending'?'Da approvare':p.status==='approved'?'Approvata':'Rifiutata'}</span></div><p>{p.source==='ai'?'Proposta del coach AI · ': 'Analisi automatica a regole · '}{p.session?('Fatica: '+p.session.rpe+'/10. '+(p.session.note||'')):''}</p>{p.summary&&<p>{p.summary}</p>}{p.changes.length?p.changes.map((c,i)=><div className="change" key={i}><b>{c.name}</b><span>{c.previous} → {c.target}</span><p>{c.why}</p></div>):<p>Nessun cambiamento proposto: mantieni la scheda e registra un'altra sessione.</p>}{p.status==='pending'&&<div className="actions"><button onClick={()=>decision(p.id,false)}>Rifiuta</button><button className="primary" onClick={()=>decision(p.id,true)}>Approva proposte</button></div>}</section>)}</>:
 <><section className="panel"><h3>Backup dei dati</h3><p>Lo storico è ancora salvato soltanto in questo browser. Esporta periodicamente una copia privata.</p><button onClick={exportBackup}>Esporta backup JSON</button></section>{history.length?history.map(h=><section className="panel" key={h.id}><h3>{new Date(h.date).toLocaleString('it-IT')} · Scheda {h.planId||'A'} · fatica {h.rpe}/10</h3>{h.results.map((r,i)=><div className="historyRow" key={i}><span>{r.name}</span><b>{r.sets.join(' / ')}</b></div>)}{h.note&&<p>{h.note}</p>}</section>):<section className="panel">Non ci sono allenamenti registrati.</section>}</>}
 </main><nav>{[['scheda',ClipboardList,'Scheda'],['coach',MessageCircle,'Coach'],['storico',History,'Storico']].map(([id,Icon,name])=><button className={tab===id?'active':''} onClick={()=>setTab(id)} key={id}><Icon size={20}/>{name}</button>)}</nav></div>
}
function makeSuggestions(results,rpe,note){
 if(/dolor|infortun|vertigin|male alla|male al/i.test(note))return [];
 if(rpe>=8)return [];
 const changes=[];
 for(const r of results){if(r.sets.some(v=>v===''))continue;const nums=r.sets.map(Number);if(nums.some(n=>!Number.isFinite(n)||n<=0))continue;
 const match=r.target.match(/^3\s*[×x]\s*(\d+)(?:\s*[–-]\s*(\d+))?/);if(!match)continue;
 const upper=Number(match[2]||match[1]);if(nums.every(n=>n>=upper)&&rpe<=6){const newLower=upper+1;changes.push({name:r.name,previous:r.target,target:r.target.replace(match[0], '3 × '+newLower),why:'Hai raggiunto il target nelle tre serie. Aumento minimo da verificare dopo approvazione e tecnica corretta.'})}
 if(changes.length>=2)break;}return changes}
createRoot(document.getElementById('root')).render(<App/>);