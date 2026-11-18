import React,{useEffect,useRef,useState} from 'react';
import {buildCoachContext} from './coachContext.js';
import {exercises} from './exerciseLibrary.js';
export default function CoachChat({profile,plan,plans,planId,history,onSuggestion,trigger}){
 const key='calicoach-chat-'+profile;
 const [messages,setMessages]=useState(()=>{try{return JSON.parse(localStorage.getItem(key))||[]}catch{return []}});
 const code=localStorage.getItem('calicoach-sync-'+profile)||'';
 const [input,setInput]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [retryRequest,setRetryRequest]=useState(null);
 const pending=useRef(null),last=useRef('');
 useEffect(()=>{try{setMessages(JSON.parse(localStorage.getItem(key))||[])}catch{setMessages([])}},[key]);
 useEffect(()=>{localStorage.setItem(key,JSON.stringify(messages.slice(-30)))},[messages,key]);
 const send=async(mode,plain)=>{
  if(!code.trim()){setError('Per attivare il Coach AI, collega una volta questo profilo da Storico → Backup e sincronizzazione.');return}
  const message=plain||input.trim();if(!message||busy)return;
  setBusy(true);setError('');setRetryRequest(null);
  if(mode==='chat'){
   setMessages(m=>{const lastMessage=m[m.length-1];return lastMessage?.role==='user'&&lastMessage.content===message?m:[...m,{role:'user',content:message}].slice(-30)});
   setInput('');
  }
  try{
   const response=await fetch('/api/coach',{method:'POST',headers:{'Content-Type':'application/json','x-coach-access':code},body:JSON.stringify({profile,mode,message,plan,planId,context:buildCoachContext(history,planId),exerciseCatalog:exercises.map(e=>({name:e.name,category:e.category,primary:e.primary,secondary:e.secondary,steps:e.steps,easier:e.easier,harder:e.harder})),allPlans:plans,messages:messages.slice(-6)})});
   const raw=await response.text();let body;try{body=JSON.parse(raw)}catch{throw new Error(response.ok?'Risposta inattesa dal server AI.':'Server AI momentaneamente non disponibile (HTTP '+response.status+'). Riprova tra poco.')}
   if(!response.ok)throw new Error(body.error||'Errore AI (HTTP '+response.status+').');
   setMessages(m=>[...m,{role:'assistant',content:body.reply,provider:body.provider,modelLabel:body.modelLabel}].slice(-30));
   if(body.changes?.length)onSuggestion({id:'ai-'+Date.now(),status:'pending',source:'ai',session:history.find(h=>(h.planId||'A')===planId)||null,changes:body.changes,summary:body.reply});
  }catch(e){setError(e.message);setRetryRequest({mode,message});if(mode==='chat')setInput(message)}
  finally{setBusy(false)}
 };
 useEffect(()=>{if(!trigger||last.current===trigger)return;last.current=trigger;pending.current=trigger;},[trigger]);
 useEffect(()=>{if(pending.current&&code&&!busy&&history.some(h=>h.id===pending.current)){pending.current=null;send('analysis','Analizza il mio ultimo allenamento. Proponi modifiche solo se giustificate, da sottoporre alla mia approvazione.')}},[trigger,code,history]);
 return <section className="panel"><h3>Coach AI · Multi-modello</h3><p>Chat privata del profilo {profile}. Il Coach valuta storico, progressioni e tutte le schede. Le proposte non vengono applicate senza approvazione.</p>{!code&&<p className="editor-info">Per usare Gemini, collega una volta il profilo da Storico → Backup e sincronizzazione. Non servirà una seconda password.</p>}<div className="conversation">{messages.length===0?<p>Puoi chiedere: «Come è andato l'ultimo allenamento?» oppure «Adatta la scheda senza sovraccaricare le spalle».</p>:messages.slice(-12).map((m,i)=><div className={'bubble '+(m.role==='user'?'mine':'ai')} key={i}>{m.content}{m.role==='assistant'&&m.modelLabel&&<small className="bubble-provider">{m.provider} · {m.modelLabel}</small>}</div>)}</div>{error&&<div className="error" role="alert"><span>{error}</span>{retryRequest&&<button type="button" className="secondary-action" disabled={busy} onClick={()=>send(retryRequest.mode,retryRequest.message)}>{busy?'Riprovo…':'Riprova'}</button>}</div>}<div className="chat-input"><textarea placeholder="Scrivi al coach..." value={input} onChange={e=>setInput(e.target.value)} disabled={busy} rows="2"/><button className="primary" disabled={busy||!input.trim()} onClick={()=>send('chat')}>{busy?'Analisi...':'Invia'}</button></div>{history.length>0&&<button disabled={busy} onClick={()=>send('analysis','Analizza la mia ultima sessione e proponi miglioramenti prudenti sulla scheda selezionata, tenendo conto del carico totale')}>Analizza ultimo allenamento con AI</button>}</section>;
}
