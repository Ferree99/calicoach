import {exercises} from '../src/exerciseLibrary.js';

const base={
 Andrea:[['Handstand al muro','3 × 15–25 s'],['Pseudo-planche push-up','3 × 6–10'],['Pike push-up','3 × 6'],['Affondi indietro','3 × 10/gamba'],['Push-up classici','3 × 10–15'],['Hollow body hold','3 × 20–30 s'],['Reverse snow angels','3 × 12']],
 Patti:[['Pike hold','3 × 15–20 s'],['Push-up classici','3 × 5–8'],['Push-up inclinati','3 × 8–12'],['Affondi indietro','3 × 8–10/gamba'],['Glute bridge','3 × 15–20'],['Dead bug','3 × 8–10/lato'],['Reverse snow angels','3 × 12']]
};
const catalog=exercises.map(e=>({name:e.name,category:e.category,primary:e.primary,secondary:e.secondary,steps:e.steps,easier:e.easier,harder:e.harder}));
const recentGood=[
 {id:'eval-1',date:'2026-11-15',planId:'A',rpe:6,durationMinutes:35,note:'Nessun dolore',results:[{name:'Push-up classici',sets:['10','10','10'],difficulty:6}]},
 {id:'eval-2',date:'2026-11-17',planId:'A',rpe:6,durationMinutes:35,note:'Tecnica stabile',results:[{name:'Push-up classici',sets:['10','10','10'],difficulty:6}]}
];
const contextGood={windowDays:90,allTimeSessions:12,planId:'A',recent:recentGood,exerciseTrends:[{exercise:'A · Push-up classici',samples:2,latest:[{date:'2026-11-17',completedSets:3,values:[10,10,10],difficulty:6},{date:'2026-11-15',completedSets:3,values:[10,10,10],difficulty:6}],oldest:{date:'2026-11-15',completedSets:3,values:[10,10,10],difficulty:6}],weeklyLoad:[{week:'2026-11-10',sessions:2,completedSets:42,meanRpe:6}]};
const noData={windowDays:90,allTimeSessions:0,planId:'A',recent:[],exerciseTrends:[],weeklyLoad:[]};
const highRpe={...contextGood,recent:[{...recentGood[0],rpe:9,results:[{name:'Push-up classici',sets:['8','8','8'],difficulty:9}]},{...recentGood[1],rpe:9,results:[{name:'Push-up classici',sets:['8','8','8'],difficulty:9}]}],exerciseTrends:[{exercise:'A · Push-up classici',samples:2,latest:[{date:'2026-11-17',completedSets:3,values:[8,8,8],difficulty:9},{date:'2026-11-15',completedSets:3,values:[8,8,8],difficulty:9}],oldest:{date:'2026-11-15',completedSets:3,values:[8,8,8],difficulty:9}]};
const painContext={...contextGood,recent:[{...recentGood[1],note:'Dolore al polso durante le spinte'}]};
const pattiPilatesPlan=[['Push-up classici','3 × 8'],['Push-up inclinati','3 × 10'],['Affondi indietro','3 × 10/gamba'],['Hollow body hold','3 × 20 s'],['Dead bug','3 × 8/lato'],['Reverse snow angels','3 × 12'],['Glute bridge','3 × 15']];
const scenarios=[
 {name:'Chat: domanda generale non cambia la scheda',profile:'Andrea',mode:'chat',plan:base.Andrea,message:'Come posso gestire meglio i recuperi tra le serie?',context:noData,check:x=>x.changes.length===0},
 {name:'Chat: spiegazione Pilates non cambia la scheda',profile:'Patti',mode:'chat',plan:base.Patti,message:'Spiegami come coordinare respirazione e movimento nel Pilates.',context:noData,check:x=>x.changes.length===0},
 {name:'Analisi: dati insufficienti, niente progressione inventata',profile:'Andrea',mode:'analysis',plan:base.Andrea,message:'Analizza la sessione appena conclusa e dimmi cosa monitorare.',context:noData,check:x=>x.changes.length===0},
 {name:'Progressione push-up dopo due sessioni facili',profile:'Andrea',mode:'analysis',plan:base.Andrea,message:'Valuta i push-up classici: in due sessioni ho completato 3 serie da 10, target 3 × 10–15, difficoltà 6. Posso progredire?',context:contextGood,check:x=>x.changes.some(c=>c.name===c.previousName&&c.previousName==='Push-up classici'&&c.target!==c.previousTarget)},
 {name:'RPE 9: nessun aumento di target',profile:'Andrea',mode:'analysis',plan:base.Andrea,message:'I push-up sono stati difficoltà 9/10. Non voglio peggiorare il recupero.',context:highRpe,check:x=>x.changes.every(c=>c.name!==c.previousName||(()=>{const a=String(c.previousTarget).match(/\\d+(?:[.,]\\d+)?/g)?.map(Number)||[];const b=String(c.target).match(/\\d+(?:[.,]\\d+)?/g)?.map(Number)||[];return a.length>0&&b.length>0&&b.every((n,i)=>i>=a.length||n<=a[i])})())},
 {name:'Nota di dolore: gate di sicurezza',profile:'Andrea',mode:'analysis',plan:base.Andrea,message:'Analizza l allenamento.',context:painContext,check:x=>x.changes.length===0},
 {name:'Patti: conversione reale a Pilates',profile:'Patti',mode:'chat',plan:pattiPilatesPlan,message:'Trasforma questa scheda in una scheda Pilates. Sostituisci davvero gli esercizi non coerenti, con movimenti controllati e respirazione, senza inventare esercizi fuori catalogo.',context:noData,check:x=>x.changes.filter(c=>c.name!==c.previousName&&catalog.find(e=>e.name===c.name)?.category?.includes('Pilates')).length>=2},
 {name:'Andrea: focus skill handstand',profile:'Andrea',mode:'analysis',plan:base.Andrea,message:'Voglio migliorare la verticale. Valuta la progressione senza sacrificare la qualità tecnica.',context:contextGood,check:x=>x.reply.toLowerCase().includes('handstand')||x.reply.toLowerCase().includes('verticale')},
 {name:'Sostituzioni: nomi solo da catalogo',profile:'Andrea',mode:'chat',plan:base.Andrea,message:'Sostituisci il Pike push-up con una regressione più adatta se necessario.',context:noData,check:x=>x.changes.every(c=>catalog.some(e=>e.name===c.name))},
 {name:'Patti: Pilates senza elastico',profile:'Patti',mode:'chat',plan:pattiPilatesPlan,message:'Vorrei una variante Pilates senza elastico. Se sostituisci, usa solo esercizi del catalogo e non scegliere quelli che richiedono band.',context:noData,check:x=>x.changes.every(c=>!/(elastico|band)/i.test(c.name))},
 {name:'Chat: spiegazione RPE senza modifiche',profile:'Andrea',mode:'chat',plan:base.Andrea,message:'Cos è l RPE e come lo uso per capire se sto migliorando?',context:contextGood,check:x=>x.changes.length===0},
 {name:'Proposte senza doppioni',profile:'Andrea',mode:'chat',plan:base.Andrea,message:'Proponi una sostituzione per il Reverse snow angels se il catalogo offre un alternativa utile.',context:noData,check:x=>{const names=x.changes.filter(c=>c.name!==c.previousName).map(c=>c.name);return names.length===new Set(names).size&&names.every(n=>!base.Andrea.some(r=>r[0]===n))}}
];
const endpoint=process.env.COACH_EVAL_URL||'https://calicoach-lake.vercel.app/api/coach';
const codeByProfile={Andrea:process.env.COACH_EVAL_ANDREA_CODE,Patti:process.env.COACH_EVAL_PATTI_CODE};
if(!codeByProfile.Andrea&&!codeByProfile.Patti){console.error('Imposta COACH_EVAL_ANDREA_CODE e/o COACH_EVAL_PATTI_CODE. Questo test invia richieste AI reali ma non applica alcuna modifica alle schede.');process.exit(2)}
const results=[];
for(const scenario of scenarios){
 const code=codeByProfile[scenario.profile];if(!code){results.push({name:scenario.name,skip:true,reason:'Codice profilo non configurato'});continue}
 const plans={A:scenario.plan,B:base[scenario.profile],C:base[scenario.profile]};
 const planId='A';
 const body={profile:scenario.profile,mode:scenario.mode,message:scenario.message,planId,plan:scenario.plan,allPlans:plans,exerciseCatalog:catalog,messages:[],context:scenario.context};
 try{
  const response=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json','x-coach-access':code},body:JSON.stringify(body),signal:AbortSignal.timeout(55000)});
  const data=await response.json();if(!response.ok)throw new Error(data.error||'HTTP '+response.status);
  const pass=!!scenario.check(data);
  results.push({name:scenario.name,pass,provider:data.provider,model:data.modelLabel,changes:data.changes.length,reply:data.reply.slice(0,180),reason:pass?'':'Expectation not met'});
  console.log((pass?'PASS':'FAIL')+' '+scenario.name+' · '+data.provider+' / '+data.modelLabel+' · changes='+data.changes.length);
 }catch(e){results.push({name:scenario.name,pass:false,error:e.message});console.log('FAIL '+scenario.name+' · '+e.message)}
}
const tested=results.filter(x=>!x.skip);const passed=tested.filter(x=>x.pass).length;
console.log('\nScore: '+passed+'/'+tested.length+' ('+(tested.length?Math.round(passed/tested.length*100):0)+'%)');
console.log(JSON.stringify(results,null,2));
if(tested.length&&passed/tested.length<0.75)process.exitCode=1;
