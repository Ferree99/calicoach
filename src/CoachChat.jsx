import React,{useEffect,useRef,useState} from 'react';
import {buildCoachContext} from './coachContext.js';
export default function CoachChat({profile,plan,planId,history,onSuggestion,trigger}){
 const key='calicoach-chat-'+profile;
 const [messages,setMessages]=useState(()=>{try{return JSON.parse(localStorage.getItem(key))||[]}catch{return []}});
 const [code,setCode]=useState(()=>sessionStorage.getItem('calicoach-coach-code')||'');
 const [input,setInput]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const pending=useRef(null),last=useRef('');
 useEffect(()=>{try{setMessages(JSON.parse(localStorage.getItem(key))||[])}catch{setMessages([])}},[key]);
 useEffect(()=>{localStorage.setItem(key,JSON.stringify(messages.slice(-30)))},[messages,key]);
 const send=async(mode,plain)=>{
  if(!code.trim()){setError('Per attivare Gemini inserisci il codice privato impostato su Vercel.');return}
  const message=plain||input.trim();if(!message||busy)return;
  setBusy(true);setError('');setInput('');
  if(mode==='chat')setMessages(m=>[...m,{role:'user',content:message}].slice(-30));
  try{
   const response=await fetch('/api/coach',{method:'POST',headers:{'Content-Type':'application/json','x-coach-access':code},body:JSON.stringify({profile,mode,message,plan,planId,context:buildCoachContext(history,planId),messages:messages.slice(-6)})});
   const body=await response.json();if(!response.ok)throw new Error(body.error||'Errore AI');
   setMessages(m=>[...m,{role:'assistant',content:body.reply}].slice(-30));
   if(body.changes?.length)onSuggestion({id:'ai-'+Date.now(),status:'pending',source:'ai',session:history.find(h=>(h.planId||'A')===planId)||null,changes:body.changes,summary:body.reply});
  }catch(e){setError(e.message)}
  finally{setBusy(false)}
 };
 useEffect(()=>{if(!trigger||last.current===trigger)return;last.current=trigger;pending.current=trigger;},[trigger]);
 useEffect(()=>{if(pending.current&&code&&!busy&&history.some(h=>h.id===pending.current)){pending.current=null;send('analysis','Analizza il mio ultimo allenamento. Proponi modifiche solo se giustificate, da sottoporre alla mia approvazione.')}},[trigger,code,history]);
 return <section className="panel"><h3>Coach AI · Gemini</h3><p>Chat privata del profilo {profile}. Al termine della sessione l'AI la analizza automaticamente quando è configurata. Le modifiche non vengono applicate senza approvazione.</p><label className="secret">Codice privato di accesso all'AI<input type="password" autoComplete="off" placeholder="Codice impostato in Vercel" value={code} onChange={e=>{setCode(e.target.value);sessionStorage.setItem('calicoach-coach-code',e.target.value)}}/></label><div className="conversation">{messages.length===0?<p>Puoi chiedere: «Come è andato l'ultimo allenamento?» oppure «Adatta la scheda senza sovraccaricare le spalle».</p>:messages.slice(-12).map((m,i)=><div className={'bubble '+(m.role==='user'?'mine':'ai')} key={i}>{m.content}</div>)}</div>{error&&<p className="error" role="alert">{error}</p>}<div className="chat-input"><textarea placeholder="Scrivi al coach..." value={input} onChange={e=>setInput(e.target.value)} disabled={busy} rows="2"/><button className="primary" disabled={busy||!input.trim()} onClick={()=>send('chat')}>{busy?'Analisi...':'Invia'}</button></div>{history.length>0&&<button disabled={busy} onClick={()=>send('analysis','Analizza la mia ultima sessione e proponi miglioramenti prudenti sulla scheda selezionata, tenendo conto del carico totale')}>Analizza ultimo allenamento con AI</button>}</section>;
}