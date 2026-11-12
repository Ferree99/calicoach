import React,{useEffect,useState} from 'react';
import{createRoot}from'react-dom/client';
import{Dumbbell,ClipboardList,MessageCircle,History,Check,Flame,ChartNoAxesCombined}from'lucide-react';
import './style.css';
import CoachChat from './CoachChat.jsx';
import ActiveWorkout from './ActiveWorkout.jsx';
import PlanEditor from './PlanEditor.jsx';
import Warmup from './Warmup.jsx';
import SyncPanel from './SyncPanel.jsx';
import ProgressDashboard from './ProgressDashboard.jsx';
import ExerciseLibrary from './ExerciseLibrary.jsx';
import {getPreviousWorkout} from './previousWorkout.js';
import {upgrade,PLAN_IDS,PLAN_NAMES,normalizeLegacyPlan} from './workouts.js';
const base={
 Andrea:[['Handstand al muro','3 × 15–25 s'],['Pseudo-planche push-up','3 × 6–10'],['Pike push-up','3 × 6'],['Affondi indietro','3 × 10/gamba'],['Push-up classici','3 × 10–15'],['Hollow body hold','3 × 20–30 s'],['Reverse snow angels','3 × 12']],
 Patti:[['Pike hold','3 × 15–20 s'],['Push-up classici','3 × 5–8'],['Push-up inclinati','3 × 8–12'],['Affondi indietro','3 × 8–10/gamba'],['Glute bridge','3 × 15–20'],['Dead bug','3 × 8–10/lato'],['Reverse snow angels','3 × 12']]
};
const empty=()=>({profile:'Andrea',plans:structuredClone(base),history:{Andrea:[],Patti:[]},proposals:{Andrea:[],Patti:[]}});
const storage='calicoach-local-v1';
function App(){
 const [data,setData]=useState(()=>{try{const value=JSON.parse(localStorage.getItem(storage));return value?.plans?upgrade(value,base):upgrade(empty(),base)}catch{return upgrade(empty(),base)}});
 const [aiTrigger,setAiTrigger]=useState('');
 const [exerciseDetail,setExerciseDetail]=useState(null);
 const [libraryBrowsing,setLibraryBrowsing]=useState(false);
 const openExercise=(name)=>{setExerciseDetail(name);setLibraryBrowsing(false)};
 const closeExercise=()=>{setExerciseDetail(null);setLibraryBrowsing(false)};
 const [activeWorkout,setActiveWorkout]=useState(()=>!!localStorage.getItem('calicoach-active-'+(JSON.parse(localStorage.getItem(storage)||'{}').profile||'Andrea')));
 const [draftKey,setDraftKey]=useState('');
 const [tab,setTab]=useState('scheda'),[entries,setEntries]=useState({}),[rpe,setRpe]=useState(6),[note,setNote]=useState(''),[text,setText]=useState('');
 useEffect(()=>localStorage.setItem(storage,JSON.stringify(data)),[data]);
 const user=data.profile,planId=data.activePlans[user],plan=data.plans[user][planId],history=data.history[user],proposals=data.proposals[user];
 const key=user+'-'+planId;
 const savedDraft=(()=>{try{return JSON.parse(sessionStorage.getItem('calicoach-draft-'+key))||{}}catch{return {}}})();
 const currentEntries=draftKey===key?entries:savedDraft;
 const changePlan=id=>{if(id!==planId&&activeWorkout){alert('Termina prima l’allenamento attivo per cambiare scheda.');return}setDraftKey('');setData(d=>({...d,activePlans:{...d.activePlans,[user]:id}}));setAiTrigger('')};
 const setProfile=(name)=>{setActiveWorkout(!!localStorage.getItem('calicoach-active-'+name));setAiTrigger('');setDraftKey('');setData(d=>({...d,profile:name}));setEntries({});setNote('');setTab('scheda')};
 const update=(index,series,val)=>{const next={...currentEntries,[index]:{...currentEntries[index],[series]:val}};setDraftKey(key);setEntries(next);sessionStorage.setItem('calicoach-draft-'+key,JSON.stringify(next))};
 const savePlan=rows=>{if(activeWorkout){alert('Termina o annulla l’allenamento prima di modificare la scheda.');return}setData(d=>({...d,plans:{...d.plans,[user]:{...d.plans[user],[planId]:rows}}}))};
 const finishSession=(session)=>{const sessionPlan=session.planId||'A';setData(d=>({...d,history:{...d.history,[user]:[session,...d.history[user]]},proposals:{...d.proposals,[user]:[{id:session.id,status:'pending',planId:sessionPlan,session,changes:makeSuggestions(session.results,session.rpe,session.note)},...d.proposals[user]]}}));setAiTrigger(session.id);setTab('coach');};
 const restoreProfile=(person,next)=>setData(d=>({...d,plans:{...d.plans,[person]:Object.fromEntries(Object.entries(next.plans||{}).map(([id,rows])=>[id,normalizeLegacyPlan(rows)]))},history:{...d.history,[person]:next.history},proposals:{...d.proposals,[person]:next.proposals},activePlans:{...d.activePlans,[person]:next.activePlan||'A'}}));
 const importLastWorkout=()=>{const session=getPreviousWorkout(user,data.plans[user].A);if(!session)return;const exists=data.history[user].some(h=>h.id===session.id||(h.date?.startsWith('2026-10-21')&&h.results?.length===session.results.length&&h.results.every((r,i)=>r.name===session.results[i].name&&JSON.stringify(r.sets)===JSON.stringify(session.results[i].sets))));if(exists){alert('Allenamento del 21 ottobre già presente nello storico.');return}setData(d=>({...d,history:{...d.history,[user]:[session,...d.history[user]].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))}}));alert('Allenamento del 21 ottobre importato nello storico di '+user+'. Ora puoi sincronizzarlo da Backup e sincronizzazione.');};
 const importedSession=getPreviousWorkout(user,data.plans[user].A);
 const hasImportedWorkout=history.some(h=>h.id===importedSession?.id||(h.date?.startsWith('2026-10-21')&&h.results?.length===importedSession?.results?.length&&h.results.every((r,i)=>r.name===importedSession.results[i].name&&JSON.stringify(r.sets)===JSON.stringify(importedSession.results[i].sets))));
 const exportBackup=()=>{const blob=new Blob([JSON.stringify({version:1,exported:new Date().toISOString(),data},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='calicoach-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 const decision=(id,approved)=>setData(d=>{const original=d.proposals[user].find(p=>p.id===id);if(!original||original.status!=='pending')return d;const idPlan=original.planId||'A';const proposals=d.proposals[user].map(p=>p.id===id?{...p,status:approved?'approved':'rejected'}:p);let plans=d.plans;if(approved&&original.changes?.length){const rows=normalizeLegacyPlan(d.plans[user][idPlan].map(row=>{const change=original.changes.find(c=>(c.previousName||c.name)===row[0]&&(c.previousTarget||c.previous)===row[1]);return change?[change.name||row[0],change.target||row[1]]:row}));plans={...d.plans,[user]:{...d.plans[user],[idPlan]:rows}}}return {...d,plans,proposals:{...d.proposals,[user]:proposals}}});
 return <div className="app"><header><div className="brand"><Dumbbell/><span><strong>CaliCoach</strong><small>Personal trainer · v0.9</small></span></div><div className="people">{['Andrea','Patti'].map(n=><button className={user===n?'chosen':''} onClick={()=>setProfile(n)} key={n}>{n}</button>)}</div></header><main><div className="heading"><span className="eyebrow">{user.toUpperCase()}</span><h1>{tab==='scheda'?'Allenamento':tab==='coach'?'Coach e progressioni':tab==='warmup'?'Riscaldamento':tab==='progressi'?'I tuoi progressi':tab==='libreria'?'Libreria esercizi':'Storico allenamenti'}</h1><p>{tab==='scheda'?'Compila le serie: le modifiche della scheda richiedono la tua approvazione.':tab==='coach'?'Chat Gemini, analisi delle sessioni e proposte da approvare.':tab==='warmup'?'Preparazione prima di ogni sessione, consultabile in qualsiasi momento.':tab==='progressi'?'Record personali, grafici e calendario dai tuoi allenamenti registrati.':tab==='libreria'?'Guida illustrata agli esercizi e ai muscoli coinvolti.':'Risultati salvati su questo dispositivo.'}</p></div>
 <div style={{display:tab==='warmup'?'block':'none'}}><Warmup key={user} profile={user}/></div>
 <div style={{display:tab==='storico'?'block':'none'}}><SyncPanel key={user} profile={user} data={data} onRestore={restoreProfile}/></div>
 {tab==='scheda'?<><div className="plan-tabs">{PLAN_IDS.map(id=><button key={id} className={planId===id?"active":""} onClick={()=>changePlan(id)}><b>{id}</b><small>{PLAN_NAMES[id]}</small></button>)}</div><div className="summary">Scheda {planId} · {PLAN_NAMES[planId]} · {plan.length} esercizi</div><PlanEditor key={user+planId} plan={plan} planId={planId} onSave={savePlan} locked={activeWorkout} onExerciseClick={openExercise}/></>:
 tab==='warmup'?null:
 tab==='libreria'?<section className="panel"><h3>Esplora la libreria</h3><p>Tocca un esercizio per visualizzare i video disponibili, i muscoli e le istruzioni.</p><button className="primary" onClick={()=>{setExerciseDetail(null);setLibraryBrowsing(true)}}>Apri libreria esercizi</button></section>:
 tab==='progressi'?<ProgressDashboard key={user} profile={user} history={history}/>:
 tab==='coach'?<><CoachChat key={user+'-'+planId} profile={user} plan={plan} planId={planId} history={history} trigger={aiTrigger} onSuggestion={p=>setData(d=>({...d,proposals:{...d.proposals,[user]:[{...p,planId},...d.proposals[user]]}}))}/>{proposals.map(p=><section className="panel" key={p.id}><div className="exercise"><b>Scheda {p.planId||"A"} · Analisi del {new Date((p.session?.date||Date.now())).toLocaleDateString('it-IT')}</b><span>{p.status==='pending'?'Da approvare':p.status==='approved'?'Approvata':'Rifiutata'}</span></div><p>{p.source==='ai'?'Proposta del coach AI · ': 'Analisi automatica a regole · '}{p.session?('Fatica: '+p.session.rpe+'/10. '+(p.session.note||'')):''}</p>{p.summary&&<p>{p.summary}</p>}{p.changes.length?p.changes.map((c,i)=><div className="change" key={i}><b>{(c.previousName||c.name)!==c.name?(c.previousName||c.name)+' → '+c.name:c.name}</b><span>{(c.previousTarget||c.previous||'')} → {c.target}</span><p>{c.why}</p>{c.name!==(c.previousName||c.name)&&<button type="button" className="exercise-name-button" onClick={()=>openExercise(c.name)}>Apri spiegazione e immagini</button>}</div>):<p>Nessun cambiamento proposto: mantieni la scheda e registra un'altra sessione.</p>}{p.status==='pending'&&<div className="actions"><button onClick={()=>decision(p.id,false)}>Rifiuta</button><button className="primary" onClick={()=>decision(p.id,true)}>Approva proposte</button></div>}</section>)}</>:
 <>{!hasImportedWorkout&&<section className="panel"><h3>Importa ultimo allenamento</h3><p>Recupera i risultati registrati insieme il 21 ottobre 2026 per {user}. Non modifica le schede A/B/C e non crea duplicati.</p><button className="secondary-action" onClick={importLastWorkout}>Importa allenamento del 21 ottobre</button></section>}<section className="panel"><h3>Backup dei dati</h3><p>Lo storico è ancora salvato soltanto in questo browser. Esporta periodicamente una copia privata.</p><button onClick={exportBackup}>Esporta backup JSON</button></section>{history.length?history.map(h=><section className="panel" key={h.id}><h3>{new Date(h.date).toLocaleString('it-IT')} · Scheda {h.planId||'A'} · {h.durationSeconds?Math.round(h.durationSeconds/60)+' min · ':''}fatica {h.rpe}/10</h3>{h.results.map((r,i)=><div className="historyRow" key={i}><span>{r.name}</span><b>{r.sets.join(' / ')}{r.difficulty?' · difficoltà '+r.difficulty+'/10':''}</b></div>)}{h.note&&<p>{h.note}</p>}</section>):<section className="panel">Non ci sono allenamenti registrati.</section>}</>}
 <div style={{display:tab==='scheda'?'block':'none'}}><ActiveWorkout key={user} user={user} planId={planId} plan={plan} onFinish={finishSession} onActiveChange={setActiveWorkout} onExerciseClick={openExercise}/></div>
 </main><nav>{[['scheda',ClipboardList,'Scheda'],['warmup',Flame,'Riscald.'],['progressi',ChartNoAxesCombined,'Progressi'],['libreria',Dumbbell,'Esercizi'],['coach',MessageCircle,'Coach'],['storico',History,'Storico']].map(([id,Icon,name])=><button className={tab===id?'active':''} onClick={()=>setTab(id)} key={id}><Icon size={20}/>{name}</button>)}</nav>{(exerciseDetail!==null||libraryBrowsing)&&<ExerciseLibrary profile={user} selected={exerciseDetail} browse={libraryBrowsing} onClose={closeExercise}/>}</div>
}
function makeSuggestions(results,rpe,note){
 if(/dolor|infortun|vertigin|male alla|male al/i.test(note))return [];
 if(rpe>=8||results.some(r=>Number(r.difficulty)>=9))return [];
 const changes=[];
 for(const r of results){if(r.sets.some(v=>v===''))continue;const nums=r.sets.map(Number);if(nums.some(n=>!Number.isFinite(n)||n<=0))continue;
 const match=r.target.match(/^3\s*[×x]\s*(\d+)(?:\s*[–-]\s*(\d+))?/);if(!match)continue;
 const upper=Number(match[2]||match[1]);if(nums.every(n=>n>=upper)&&rpe<=6){const newLower=upper+1;changes.push({name:r.name,previous:r.target,target:r.target.replace(match[0], '3 × '+newLower),why:'Hai raggiunto il target nelle tre serie. Aumento minimo da verificare dopo approvazione e tecnica corretta.'})}
 if(changes.length>=2)break;}return changes}
createRoot(document.getElementById('root')).render(<App/>);
