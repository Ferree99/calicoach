import React,{useEffect,useRef,useState} from 'react';
import {Cloud,CloudUpload,CloudDownload,RefreshCw} from 'lucide-react';
const snap=(data,profile)=>({plans:data.plans[profile],history:data.history[profile],proposals:data.proposals[profile],activePlan:data.activePlans[profile]});
const fingerprint=obj=>JSON.stringify(obj);
export default function SyncPanel({profile,data,onRestore}){
 const [code,setCode]=useState(()=>localStorage.getItem('calicoach-sync-'+profile)||'');
 const [remote,setRemote]=useState(null),[revision,setRevision]=useState(null),[status,setStatus]=useState('Non collegato'),[busy,setBusy]=useState(false),[linked,setLinked]=useState(false);
 const lastSaved=useRef(''),inflight=useRef(false),timer=useRef(null);
 const current=snap(data,profile);
 const savedSignature=fingerprint(current);
 useEffect(()=>{setCode(localStorage.getItem('calicoach-sync-'+profile)||'');setRemote(null);setRevision(null);setLinked(false);setStatus('Non collegato');lastSaved.current='';if(timer.current)clearTimeout(timer.current)},[profile]);
 const request=async(method,body,secret=code)=>{
  const resp=await fetch('/api/sync'+(method==='GET'?'?profile='+encodeURIComponent(profile):''),{method,headers:{'Content-Type':'application/json','x-sync-code':secret},...(body?{body:JSON.stringify({profile,...body})}:{})});
  const result=await resp.json().catch(()=>({}));
  if(!resp.ok)throw new Error(result.error||'Errore di sincronizzazione');
  return result;
 };
 const check=async()=>{if(code.length<12){setStatus('Inserisci il codice privato di almeno 12 caratteri.');return}setBusy(true);setStatus('Controllo dati cloud…');try{
  const found=await request('GET');setRemote(found);setLinked(false);setRevision(null);localStorage.setItem('calicoach-sync-'+profile,code);
  setStatus(found.exists?'Dati online trovati: scegli come procedere.':'Cloud vuoto: carica i dati locali per iniziare.');
 }catch(e){setStatus(e.message)}finally{setBusy(false)}};
 const upload=async()=>{
  if(!remote)return;
  if(remote.exists&&!window.confirm('ATTENZIONE: sostituire i dati online con quelli di questo dispositivo? Gli allenamenti online esclusivi potrebbero andare persi. Hai un backup?'))return;
  setBusy(true);setStatus('Caricamento…');
  try{
   const r=await request('PUT',{revision:remote.revision,payload:current});
   localStorage.setItem('calicoach-sync-'+profile,code);setRevision(r.revision);lastSaved.current=fingerprint(current);setLinked(true);setRemote(null);setStatus('Sincronizzazione attiva. I nuovi dati saranno salvati automaticamente.');
  }catch(e){setStatus(e.message)}finally{setBusy(false)}
 };
 const download=async()=>{if(!remote?.exists)return;
  if(!window.confirm('Sostituire i dati LOCALI di '+profile+' con quelli del cloud? Verrà prima scaricato un backup JSON del profilo attuale.'))return;
  const blob=new Blob([JSON.stringify({profile,data:current,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='calicoach-prima-ripristino-'+profile+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  const next=remote.payload;
  if(!next||!next.plans||!Array.isArray(next.history)||!Array.isArray(next.proposals)){setStatus('I dati sul cloud non sono validi.');return}
  onRestore(profile,next);
  lastSaved.current=fingerprint(next);
  localStorage.setItem('calicoach-sync-'+profile,code);setRevision(remote.revision);setLinked(true);setRemote(null);setStatus('Dati scaricati. Sincronizzazione automatica attiva.');
 };
 useEffect(()=>{if(!linked||revision===null||busy||inflight.current||lastSaved.current===savedSignature)return;
  if(timer.current)clearTimeout(timer.current);
  timer.current=setTimeout(async()=>{if(inflight.current)return;inflight.current=true;setStatus('Salvataggio automatico…');
   try{const result=await request('PUT',{revision,payload:current});lastSaved.current=savedSignature;setRevision(result.revision);setStatus('Cloud aggiornato.');}
   catch(e){setLinked(false);setStatus('Sincronizzazione interrotta: '+e.message+' I dati locali restano salvi.');}finally{inflight.current=false}
  },1700);
  return()=>{if(timer.current)clearTimeout(timer.current)}
 },[linked,revision,busy,savedSignature,profile]);
 return <section className="panel sync-panel"><div className="sync-title"><Cloud size={22}/><h3>Backup e sincronizzazione</h3></div>
 <p>Profilo {profile}. Un solo codice per il cloud e Gemini, da inserire una volta per dispositivo. Nessun account richiesto; resta memorizzato in questo browser.</p>
 <label className="secret">Codice di sincronizzazione di {profile}<input type="password" autoComplete="off" placeholder="Codice segreto configurato su Vercel" value={code} onChange={e=>{setCode(e.target.value);setLinked(false);setRemote(null)}}/></label>
 <div className="sync-actions"><button disabled={busy||!code||linked} onClick={check}><RefreshCw size={16}/> {busy?'Attendi…':'Controlla cloud'}</button></div>
 {remote&&<div className="sync-choice"><p>{remote.exists?'Esiste già un salvataggio online. Scaricalo o scegli consapevolmente di sostituirlo con i dati locali.':'Non ci sono ancora dati salvati online per questo profilo.'}</p><button className="primary" disabled={busy} onClick={upload}><CloudUpload size={16}/> Carica dati locali</button>{remote.exists&&<button disabled={busy} onClick={download}><CloudDownload size={16}/> Scarica dati cloud</button>}</div>}
 <p className="sync-status" role="status">{status}</p>
 <p className="sync-warning">Non usare contemporaneamente due dispositivi senza aver verificato la sincronizzazione. In caso di modifiche concorrenti il salvataggio viene bloccato per non sovrascrivere dati nuovi.</p>
 </section>;
}