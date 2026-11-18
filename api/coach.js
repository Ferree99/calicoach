import {timingSafeEqual} from 'node:crypto';
import {coachSystemPrompt} from './coachPrompt.js';

const MAX_BODY=40000;
const ROUTER_BUDGET_MS=48000;
const ATTEMPT_TIMEOUT_MS=7500;
const transientStatuses=new Set([500,502,503,504]);
const responseSchema={
 type:'object',
 properties:{
  reply:{type:'string'},
  changes:{type:'array',items:{type:'object',properties:{
   previousName:{type:'string'},previousTarget:{type:'string'},name:{type:'string'},target:{type:'string'},why:{type:'string'}
  },required:['previousName','previousTarget','name','target','why'],additionalProperties:false}}
 },
 required:['reply','changes'],
 additionalProperties:false
};
export function makeCoachCandidates(env=process.env){
 const candidates=[];
 if(env.GROQ_API_KEY){
  candidates.push({provider:'Groq',model:'openai/gpt-oss-120b',key:env.GROQ_API_KEY});
  candidates.push({provider:'Groq',model:'openai/gpt-oss-20b',key:env.GROQ_API_KEY});
 }
 if(env.GEMINI_API_KEY){
  const main=env.GEMINI_MODEL||'gemini-3.5-flash-lite';
  const fallback=env.GEMINI_FALLBACK_MODEL||'gemini-3.1-flash-lite';
  candidates.push({provider:'Gemini',model:main,key:env.GEMINI_API_KEY});
  if(fallback!==main)candidates.push({provider:'Gemini',model:fallback,key:env.GEMINI_API_KEY});
 }
 if(env.OPENROUTER_API_KEY)candidates.push({provider:'OpenRouter',model:env.OPENROUTER_MODEL||'openrouter/free',key:env.OPENROUTER_API_KEY});
 return candidates;
}
function extractText(provider,data){
 if(provider==='Gemini')return data?.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('')||'';
 return data?.choices?.[0]?.message?.content||'';
}
function parseJson(text){
 const clean=String(text||'').trim().replace(/^\s*```(?:json)?\s*/i,'').replace(/\s*```\s*$/,'');
 const first=clean.indexOf('{'),last=clean.lastIndexOf('}');
 if(first<0||last<=first)return null;
 try{return JSON.parse(clean.slice(first,last+1))}catch{return null}
}
function labelModel(model){
 if(model==='openai/gpt-oss-120b')return 'GPT-OSS 120B';
 if(model==='openai/gpt-oss-20b')return 'GPT-OSS 20B';
 if(model==='openrouter/free')return 'OpenRouter Free';
 if(model==='gemini-3.5-flash-lite')return 'Gemini 3.5 Flash-Lite';
 if(model==='gemini-3.1-flash-lite')return 'Gemini 3.1 Flash-Lite';
 return model;
}
async function requestCandidate(candidate,payload,env,fetchImpl,deadline){
 const url=candidate.provider==='Groq'?'https://api.groq.com/openai/v1/chat/completions':candidate.provider==='OpenRouter'?'https://openrouter.ai/api/v1/chat/completions':'https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(candidate.model)+':generateContent';
 for(let attempt=0;attempt<2;attempt++){
  const remaining=deadline-Date.now();
  if(remaining<=350)return {ok:false,status:0,code:'DEADLINE'};
  const timeoutMs=Math.min(ATTEMPT_TIMEOUT_MS,remaining);
  const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),timeoutMs);
  let response;
  try{
   let headers={'Content-Type':'application/json'};
   let body;
   if(candidate.provider==='Gemini'){
    headers['x-goog-api-key']=candidate.key;
    body=JSON.stringify({systemInstruction:{parts:[{text:coachSystemPrompt}]},contents:[{role:'user',parts:[{text:JSON.stringify(payload)}]}],generationConfig:{responseMimeType:'application/json',temperature:0.25,maxOutputTokens:1800,thinkingConfig:{thinkingLevel:payload.mode==='analysis'?'HIGH':'MEDIUM'}}});
   }else{
    headers.Authorization='Bearer '+candidate.key;
    if(candidate.provider==='OpenRouter'){headers['HTTP-Referer']='https://calicoach-lake.vercel.app';headers['X-Title']='CaliCoach';}
    const messages=[{role:'system',content:coachSystemPrompt},{role:'user',content:JSON.stringify(payload)}];
    if(candidate.provider==='Groq'){
     body=JSON.stringify({model:candidate.model,messages,temperature:0.25,max_completion_tokens:1800,reasoning_effort:payload.mode==='analysis'?'high':'medium',include_reasoning:false,response_format:{type:'json_schema',json_schema:{name:'calicoach_response',strict:true,schema:responseSchema}}});
    }else{
     body=JSON.stringify({model:candidate.model,messages,temperature:0.25,max_tokens:1800,response_format:{type:'json_object'}});
    }
   }
   response=await fetchImpl(url,{method:'POST',headers,body,signal:controller.signal});
   clearTimeout(timeout);
   if(transientStatuses.has(response.status)&&attempt===0&&deadline-Date.now()>1000){await new Promise(r=>setTimeout(r,250));continue;}
   if(!response.ok){
    let code='';
    try{const errorBody=await response.json();code=String(errorBody?.error?.code||errorBody?.error?.status||'')}catch{}
    return {ok:false,status:response.status,code};
   }
   let data;try{data=await response.json()}catch{return {ok:false,status:502,code:'INVALID_RESPONSE'}}
   const parsed=parseJson(extractText(candidate.provider,data));
   if(!parsed||typeof parsed.reply!=='string'||!Array.isArray(parsed.changes))return {ok:false,status:502,code:'INVALID_JSON'};
   return {ok:true,parsed,provider:candidate.provider,model:candidate.model,modelLabel:labelModel(candidate.model)};
  }catch(error){
   clearTimeout(timeout);
   if(attempt===0&&deadline-Date.now()>1000){await new Promise(r=>setTimeout(r,250));continue}
   return {ok:false,status:error?.name==='AbortError'?408:0,code:error?.name==='AbortError'?'TIMEOUT':'NETWORK'};
  }
 }
 return {ok:false,status:503,code:'RETRIES_EXHAUSTED'};
}
export async function callCoachProviders(payload,{env=process.env,fetchImpl=globalThis.fetch}={}){
 const candidates=makeCoachCandidates(env);const deadline=Date.now()+ROUTER_BUDGET_MS;const attempted=[];
 for(const candidate of candidates){
  if(deadline-Date.now()<350)break;
  const result=await requestCandidate(candidate,payload,env,fetchImpl,deadline);
  attempted.push({provider:candidate.provider,model:candidate.model,status:result.status,code:result.code||''});
  if(result.ok)return {...result,attempted};
  console.warn('CaliCoach provider failed',{provider:candidate.provider,model:candidate.model,status:result.status,code:result.code||''});
 }
 return {ok:false,attempted,providersConfigured:candidates.length,last:attempted.at(-1)||null};
}
export function validateCoachChanges(parsed,safePlan,safeCatalog){
 const currentTargets=new Map(safePlan.map(x=>[x[0],x[1]]));
 const catalogNames=new Set(safeCatalog.map(x=>x.name));
 const plannedNames=new Set(safePlan.map(x=>x[0]));
 const seenPrevious=new Set(),seenNext=new Set();
 return (Array.isArray(parsed.changes)?parsed.changes.slice(0,5):[]).filter(c=>{
  if(!c||typeof c.previousName!=='string'||typeof c.previousTarget!=='string'||typeof c.name!=='string'||typeof c.target!=='string'||typeof c.why!=='string')return false;
  if(!currentTargets.has(c.previousName)||currentTargets.get(c.previousName)!==c.previousTarget||seenPrevious.has(c.previousName))return false;
  if(!c.name.trim()||c.name.length>80||!c.target.trim()||c.target.length>80||c.why.length>500)return false;
  if(c.name===c.previousName&&c.target===c.previousTarget)return false;
  if(c.name!==c.previousName&&(!catalogNames.has(c.name)||plannedNames.has(c.name)||seenNext.has(c.name)))return false;
  seenPrevious.add(c.previousName);if(c.name!==c.previousName)seenNext.add(c.name);
  return true;
 }).map(c=>({previousName:c.previousName,previousTarget:c.previousTarget,name:c.name,target:c.target,why:c.why.slice(0,300)}));
}
function hasPainNote(text){
 const positive=/dolore|dolori|infortun|vertigin|fitta|formicol|male alla|male al|fastidio|infiammaz/i;
 if(!positive.test(text))return false;
 return !/non (ho|sento|avverto)|nessun|nessuna|senza dolore|no dolore/i.test(text);
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Metodo non consentito'});
 const origin=req.headers.origin,host=req.headers.host;
 if(origin&&host&&origin!=='https://'+host&&origin!=='http://'+host)return res.status(403).json({error:'Origine non consentita'});
 const rawBody=typeof req.body==='string'?req.body:JSON.stringify(req.body||{});
 if(Buffer.byteLength(rawBody)>MAX_BODY)return res.status(413).json({error:'Richiesta troppo grande'});
 let b=req.body;try{if(typeof b==='string')b=JSON.parse(b)}catch{return res.status(400).json({error:'JSON non valido'})}
 if(!b||!['Andrea','Patti'].includes(b.profile)||!['chat','analysis'].includes(b.mode)||typeof b.message!=='string'||b.message.length>1600||!Array.isArray(b.plan)||b.plan.length>30)return res.status(400).json({error:'Dati non validi'});
 const expected=process.env['SYNC_CODE_'+b.profile.toUpperCase()],provided=req.headers['x-coach-access'];
 if(typeof expected!=='string'||expected.length<12||typeof provided!=='string')return res.status(401).json({error:'Collega il profilo nella sezione Storico → Backup e sincronizzazione.'});
 const receivedBuffer=Buffer.from(provided),expectedBuffer=Buffer.from(expected);
 if(receivedBuffer.length!==expectedBuffer.length||!timingSafeEqual(receivedBuffer,expectedBuffer))return res.status(401).json({error:'Codice del profilo non valido. Ricollega il cloud dalla sezione Storico.'});
 const safePlan=b.plan.filter(p=>Array.isArray(p)&&p.length===2).map(p=>[String(p[0]).slice(0,80),String(p[1]).slice(0,80)]);
 const safeCatalog=Array.isArray(b.exerciseCatalog)?b.exerciseCatalog.slice(0,60).filter(e=>e&&typeof e.name==='string'&&e.name.trim()).map(e=>({name:String(e.name).slice(0,80),category:String(e.category||'').slice(0,80),primary:Array.isArray(e.primary)?e.primary.slice(0,6).map(x=>String(x).slice(0,50)):[],secondary:Array.isArray(e.secondary)?e.secondary.slice(0,6).map(x=>String(x).slice(0,50)):[],steps:Array.isArray(e.steps)?e.steps.slice(0,4).map(x=>String(x).slice(0,180)):[],easier:Array.isArray(e.easier)?e.easier.slice(0,3).map(x=>String(x).slice(0,80)):[],harder:Array.isArray(e.harder)?e.harder.slice(0,3).map(x=>String(x).slice(0,80)):[]})):[];
 const planId=['A','B','C'].includes(b.planId)?b.planId:'A';
 const supplied=b.context&&typeof b.context==='object'?b.context:{};
 const context={windowDays:90,allTimeSessions:Math.max(0,Math.min(9999,Number(supplied.allTimeSessions)||0)),planId,recent:Array.isArray(supplied.recent)?supplied.recent.slice(0,12):[],exerciseTrends:Array.isArray(supplied.exerciseTrends)?supplied.exerciseTrends.slice(0,30):[],weeklyLoad:Array.isArray(supplied.weeklyLoad)?supplied.weeklyLoad.slice(0,12):[]};
 const safeAllPlans={};
 if(b.allPlans&&typeof b.allPlans==='object')for(const id of ['A','B','C'])safeAllPlans[id]=Array.isArray(b.allPlans[id])?b.allPlans[id].slice(0,20).filter(p=>Array.isArray(p)&&p.length===2).map(p=>[String(p[0]).slice(0,80),String(p[1]).slice(0,80)]):[];
 const messages=Array.isArray(b.messages)?b.messages.slice(-6).filter(m=>m&&['user','assistant'].includes(m.role)).map(m=>({role:m.role,content:String(m.content||'').slice(0,900)})):[];
 const payload={profile:b.profile,mode:b.mode,currentPlan:planId,plan:safePlan,allPlans:safeAllPlans,exerciseCatalog:safeCatalog,context,messages,message:b.message};
 const result=await callCoachProviders(payload);
 if(!result.ok){
  if(result.providersConfigured===0)return res.status(503).json({error:'Coach AI non configurato: aggiungi almeno una chiave Groq, Gemini o OpenRouter nelle variabili Vercel.'});
  const statuses=result.attempted.map(x=>x.status);
  if(statuses.includes(429))return res.status(429).json({error:'Quota gratuita AI temporaneamente esaurita. Ho provato i modelli disponibili: riprova più tardi.'});
  if(statuses.includes(401)||statuses.includes(403))return res.status(502).json({error:'Una o più chiavi AI non sono valide o non autorizzate. Gli altri provider sono stati provati.'});
  if(statuses.includes(404))return res.status(502).json({error:'Un modello AI configurato non è disponibile. Gli altri provider sono stati provati.'});
  return res.status(503).json({error:'Nessun provider AI ha risposto in tempo. I tentativi automatici sono terminati; riprova tra poco.'});
 }
 const changes=validateCoachChanges(result.parsed,safePlan,safeCatalog);
 const relevant=context.recent.filter(h=>h?.planId===planId).slice(0,2);
 const symptom=relevant.some(h=>hasPainNote(h?.note||''));
 return res.status(200).json({reply:String(result.parsed.reply||'Analisi completata.').slice(0,3000),changes:symptom?[]:changes,provider:result.provider,model:result.model,modelLabel:result.modelLabel});
}
