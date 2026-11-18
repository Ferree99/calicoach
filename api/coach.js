import {timingSafeEqual} from 'node:crypto';
const MAX_BODY=40000;
const instruction="Sei CaliCoach, un coach prudente e pratico che parla in italiano. Segui SOLO il profilo selezionato; non confondere mai Andrea e Patti. Non diagnosticare condizioni mediche. Se dolore, sintomi o infortuni: interrompi progressioni e consiglia un professionista se necessario. Valuta tecnica riferita, fatica per singolo esercizio, andamento nei 90 giorni, durata e carico settimanale di TUTTE le schede. Non confondere valori in secondi con ripetizioni. Valuta sovrapposizioni muscolari e recupero fra sedute, senza inventare date né tecniche non osservate. Se un esercizio è percepito a difficoltà 9–10, non proporne un aumento. Con dati insufficienti suggerisci cosa monitorare, senza inventare progressioni.\nREGOLA FONDAMENTALE SULLE MODIFICHE:\n- Se l'utente chiede esplicitamente di cambiare metodo o disciplina (per esempio passare dal calisthenics al Pilates), devi proporre vere sostituzioni degli esercizi che non sono coerenti con il nuovo obiettivo. Non limitarti a cambiare il testo del target e non scrivere mai il nome di un esercizio nel campo target.\n- Puoi scegliere un nuovo esercizio SOLO dal catalogo exerciseCatalog fornito nel payload. Il campo name deve corrispondere ESATTAMENTE a uno dei nomi del catalogo. Non inventare nomi, varianti o esercizi non presenti.\n- Per ogni modifica, previousName e previousTarget devono copiare ESATTAMENTE nome e target di una riga della scheda attuale. name è il nome che dovrà comparire nella scheda dopo l'approvazione. target contiene SOLO la prescrizione (serie, ripetizioni, secondi o cicli respiratori).\n- Se sostituisci un esercizio, previousName e name devono essere diversi. Se proponi una normale progressione, mantieni previousName e name uguali e modifica soltanto target.\n- Mantieni gli esercizi già coerenti con l'obiettivo; non cambiare tutto senza motivo. Per una conversione di metodo, proponi un numero sufficiente di sostituzioni reali per rendere la scheda riconoscibilmente coerente, senza superare 5 modifiche.\n- Proposte conservative e bilanciate: considera livello, recupero, gruppi muscolari e progressioni più semplici. Se non esiste nel catalogo una sostituzione adatta, non inventarla.\n- Le modifiche sono solo proposte e vengono applicate esclusivamente dopo approvazione esplicita.\nRispondi SOLO con JSON valido: {\"reply\":\"testo conciso\",\"changes\":[{\"previousName\":\"nome attuale esatto\",\"previousTarget\":\"target attuale esatto\",\"name\":\"nome finale esatto dal catalogo\",\"target\":\"solo serie/ripetizioni/durata\",\"why\":\"motivo\"}]}. changes massimo 5. Se non ci sono modifiche motivate, usa un array vuoto. Non attribuire dati non presenti.";
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Metodo non consentito'});
 const origin=req.headers.origin;
 const url='https://'+req.headers.host;
 if(origin&&origin!==url)return res.status(403).json({error:'Origine non consentita'});
 const apiKey=process.env.GEMINI_API_KEY;
 if(!apiKey)return res.status(503).json({error:'Gemini non configurato su Vercel.'});
 const profile=req.body?.profile;
 if(!['Andrea','Patti'].includes(profile))return res.status(400).json({error:'Profilo non valido'});
 const expected=process.env['SYNC_CODE_'+profile.toUpperCase()];
 const provided=req.headers['x-coach-access'];
 if(typeof expected!=='string'||expected.length<12||typeof provided!=='string')return res.status(401).json({error:'Collega il profilo nella sezione Storico → Backup e sincronizzazione.'});
 const receivedBuffer=Buffer.from(provided),expectedBuffer=Buffer.from(expected);
 if(receivedBuffer.length!==expectedBuffer.length||!timingSafeEqual(receivedBuffer,expectedBuffer))return res.status(401).json({error:'Codice del profilo non valido. Ricollega il cloud dalla sezione Storico.'});
 const size=Number(req.headers['content-length']||0);if(size>MAX_BODY)return res.status(413).json({error:'Richiesta troppo grande'});
 const b=typeof req.body==='string'?JSON.parse(req.body):req.body;
 if(!b||!['Andrea','Patti'].includes(b.profile)||!['chat','analysis'].includes(b.mode)||typeof b.message!=='string'||b.message.length>1600||!Array.isArray(b.plan)||b.plan.length>30)return res.status(400).json({error:'Dati non validi'});
 const safePlan=b.plan.filter(p=>Array.isArray(p)&&p.length===2).map(p=>[String(p[0]).slice(0,80),String(p[1]).slice(0,80)]);
 const safeCatalog=Array.isArray(b.exerciseCatalog)?b.exerciseCatalog.slice(0,60).filter(e=>e&&typeof e.name==='string'&&e.name.trim()).map(e=>({name:String(e.name).slice(0,80),category:String(e.category||'').slice(0,80),primary:Array.isArray(e.primary)?e.primary.slice(0,6).map(x=>String(x).slice(0,50)):[],secondary:Array.isArray(e.secondary)?e.secondary.slice(0,6).map(x=>String(x).slice(0,50)):[],steps:Array.isArray(e.steps)?e.steps.slice(0,4).map(x=>String(x).slice(0,180)):[]})):[];
 const planId=['A','B','C'].includes(b.planId)?b.planId:'A';
 const supplied=b.context&&typeof b.context==='object'?b.context:{};
 const context={windowDays:90,allTimeSessions:Math.max(0,Math.min(9999,Number(supplied.allTimeSessions)||0)),planId,
  recent:Array.isArray(supplied.recent)?supplied.recent.slice(0,12):[],
  exerciseTrends:Array.isArray(supplied.exerciseTrends)?supplied.exerciseTrends.slice(0,30):[],
  weeklyLoad:Array.isArray(supplied.weeklyLoad)?supplied.weeklyLoad.slice(0,12):[]};
 const messages=Array.isArray(b.messages)?b.messages.slice(-6).map(m=>({role:m.role,content:String(m.content||'').slice(0,900)})):[];
 const payload={profile:b.profile,mode:b.mode,currentPlan:planId,plan:safePlan,exerciseCatalog:safeCatalog,context,messages,message:b.message};
 const model=process.env.GEMINI_MODEL||'gemini-3.5-flash-lite';
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),18000);
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 try{
  const requestModel=async selected=>{
   let response;
   for(let attempt=0;attempt<3;attempt++){
    try{
     response=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(selected)+':generateContent',{
      method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json','x-goog-api-key':apiKey},
      body:JSON.stringify({systemInstruction:{parts:[{text:instruction}]},contents:[{role:'user',parts:[{text:JSON.stringify(payload)}]}],generationConfig:{responseMimeType:'application/json',temperature:0.35,maxOutputTokens:2200}})
     });
     if(![500,502,503,504].includes(response.status)||attempt===2)return response;
    }catch(error){if(controller.signal.aborted||attempt===2)throw error}
    await wait(attempt===0?350:800);
   }
   return response;
  };
  let result=await requestModel(model);
  let usedModel=model;
  const fallbackModel='gemini-3.1-flash-lite';
  if([404,429,500,502,503,504].includes(result.status)&&model!==fallbackModel){
    usedModel=fallbackModel;
    result=await requestModel(usedModel);
  }
  if(!result.ok){
    let providerCode='',providerMessage='';
    try{const providerBody=await result.json();providerCode=String(providerBody?.error?.status||providerBody?.error?.code||'');providerMessage=String(providerBody?.error?.message||'').slice(0,300)}catch{}
    console.error('Gemini provider error',{status:result.status,model:usedModel,code:providerCode,message:providerMessage});
    if(result.status===429)return res.status(429).json({error:'Limite Gemini raggiunto. Anche il modello alternativo non è disponibile: attendi il rinnovo della quota o riprova più tardi.'});
    if(result.status===404)return res.status(502).json({error:'Modello Gemini non disponibile ('+usedModel+'). Controlla i modelli abilitati per la chiave.'});
    if(result.status===400)return res.status(502).json({error:'Richiesta non supportata da Gemini ('+usedModel+').'});
    if(result.status===401||result.status===403)return res.status(502).json({error:'Chiave Gemini non autorizzata o API non abilitata sul progetto Google.'});
    if([500,502,503,504].includes(result.status))return res.status(503).json({error:'Gemini è temporaneamente non disponibile ('+result.status+'). Ho già riprovato e utilizzato un secondo modello: attendi un minuto e premi «Riprova».'});
    return res.status(502).json({error:'Errore del provider Gemini ('+result.status+').'});
  }
  const j=await result.json();const raw=j?.candidates?.[0]?.content?.parts?.map(x=>x.text||'').join('')||'';
  let parsed;try{parsed=JSON.parse(raw)}catch{return res.status(502).json({error:'Risposta AI non valida'})}
  const currentTargets=new Map(safePlan.map(x=>[x[0],x[1]]));
  const catalogNames=new Set(safeCatalog.map(x=>x.name));
  const plannedNames=new Set(safePlan.map(x=>x[0]));
  const seenPrevious=new Set();
  const seenNext=new Set();
  const changes=Array.isArray(parsed.changes)?parsed.changes.slice(0,5).filter(c=>{
   if(!c||typeof c.previousName!=='string'||typeof c.previousTarget!=='string'||typeof c.name!=='string'||typeof c.target!=='string'||typeof c.why!=='string')return false;
   if(!currentTargets.has(c.previousName)||currentTargets.get(c.previousName)!==c.previousTarget||seenPrevious.has(c.previousName))return false;
   if(!c.name.trim()||c.name.length>80||!c.target.trim()||c.target.length>80||c.why.length>500)return false;
   if(c.name!==c.previousName&&(!catalogNames.has(c.name)||plannedNames.has(c.name)||seenNext.has(c.name)))return false;
   seenPrevious.add(c.previousName);if(c.name!==c.previousName)seenNext.add(c.name);return true;
  }).map(c=>({previousName:c.previousName,previousTarget:c.previousTarget,name:c.name,target:c.target,why:c.why.slice(0,300)})):[];
  const relevant=context.recent.filter(h=>h?.planId===planId).slice(0,2);
  const symptom=relevant.some(h=>/dolor|infortun|vertigin|fitta|formicol|male alla|male al/i.test(h?.note||'')||h?.results?.some(r=>Number(r?.difficulty)>=9));
  return res.status(200).json({reply:String(parsed.reply||'Analisi completata.').slice(0,3000),changes:symptom?[]:changes});
 }catch(e){return res.status(503).json({error:e.name==='AbortError'?'Gemini non ha risposto entro il tempo massimo. Riprova tra poco.':'Impossibile contattare Gemini in questo momento. Riprova tra poco.'})}finally{clearTimeout(timeout)}
}