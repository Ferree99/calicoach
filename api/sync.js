import {timingSafeEqual} from 'node:crypto';
const allowed=['Andrea','Patti'];
function validCode(received,expected){
 if(typeof received!=='string'||typeof expected!=='string'||expected.length<24)return false;
 const a=Buffer.from(received),b=Buffer.from(expected);
 return a.length===b.length&&timingSafeEqual(a,b);
}
function pickProfile(payload){
 if(!payload||typeof payload!=='object'||Array.isArray(payload))return null;
 const plans=payload.plans;
 if(!plans||typeof plans!=='object'||!['A','B','C'].every(k=>Array.isArray(plans[k])&&plans[k].length<=30&&plans[k].every(row=>Array.isArray(row)&&row.length===2&&row.every(x=>typeof x==='string'&&x.length<=80))))return null;
 if(!Array.isArray(payload.history)||payload.history.length>6000||!Array.isArray(payload.proposals)||payload.proposals.length>6000)return null;
 return {plans:{A:plans.A,B:plans.B,C:plans.C},history:payload.history,proposals:payload.proposals,activePlan:['A','B','C'].includes(payload.activePlan)?payload.activePlan:'A'};
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(!['GET','PUT'].includes(req.method))return res.status(405).json({error:'Metodo non consentito'});
 const profile=req.method==='GET'?req.query.profile:req.body?.profile;
 if(!allowed.includes(profile))return res.status(400).json({error:'Profilo non valido'});
 const code=req.headers['x-sync-code'];
 if(!validCode(code,process.env['SYNC_CODE_'+profile.toUpperCase()]))return res.status(401).json({error:'Codice di sincronizzazione errato o non configurato (minimo 24 caratteri).'});
 const origin=req.headers.origin;
 if(origin&&origin!=='https://'+req.headers.host)return res.status(403).json({error:'Origine non consentita'});
 const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key)return res.status(503).json({error:'Supabase non configurato su Vercel.'});
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url))return res.status(503).json({error:'SUPABASE_URL non valido'});
 const endpoint=url+'/rest/v1/calicoach_profiles';
 const headers={'apikey':key,'Authorization':'Bearer '+key,'Content-Type':'application/json'};
 try{
  if(req.method==='GET'){
   const result=await fetch(endpoint+'?profile=eq.'+profile+'&select=profile,payload,revision,updated_at',{headers:{...headers,Accept:'application/json'},signal:AbortSignal.timeout(12000)});
   if(!result.ok)return res.status(502).json({error:'Lettura Supabase non disponibile ('+result.status+').'});
   const rows=await result.json();
   return res.status(200).json(rows[0]?{exists:true,revision:rows[0].revision,payload:rows[0].payload,updatedAt:rows[0].updated_at}:{exists:false,revision:0,payload:null});
  }
  const length=Number(req.headers['content-length']||0);
  if(length>240000)return res.status(413).json({error:'Backup troppo grande'});
  const revision=req.body?.revision;
  const payload=pickProfile(req.body?.payload);
  if(!Number.isSafeInteger(revision)||revision<0||!payload)return res.status(400).json({error:'Dati o revisione non validi'});
  if(Buffer.byteLength(JSON.stringify(payload))>220000)return res.status(413).json({error:'Dati troppo grandi'});
  if(revision===0){
   const result=await fetch(endpoint+'?on_conflict=profile',{method:'POST',headers:{...headers,Prefer:'return=representation,resolution=ignore-duplicates'},body:JSON.stringify({profile,payload,revision:1}),signal:AbortSignal.timeout(12000)});
   if(!result.ok)return res.status(502).json({error:'Scrittura Supabase non riuscita ('+result.status+').'});
   const rows=await result.json();
   if(!rows.length)return res.status(409).json({error:'Dati già presenti nel cloud. Ricarica prima di salvare.'});
   return res.status(200).json({revision:1});
  }
  const result=await fetch(endpoint+'?profile=eq.'+profile+'&revision=eq.'+revision,{method:'PATCH',headers:{...headers,Prefer:'return=representation'},body:JSON.stringify({payload,revision:revision+1,updated_at:new Date().toISOString()}),signal:AbortSignal.timeout(12000)});
  if(!result.ok)return res.status(502).json({error:'Salvataggio Supabase non riuscito ('+result.status+').'});
  const rows=await result.json();
  if(!rows.length)return res.status(409).json({error:'Un altro dispositivo ha cambiato i dati. Non ho sovrascritto nulla: ricarica e confronta i backup.'});
  return res.status(200).json({revision:revision+1});
 }catch(e){return res.status(502).json({error:'Impossibile raggiungere Supabase. Verifica la connessione.'})}
}