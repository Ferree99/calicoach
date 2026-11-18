import test from 'node:test';
import assert from 'node:assert/strict';
import handler,{callCoachProviders,makeCoachCandidates,validateCoachChanges} from '../api/coach.js';

const valid={reply:'Mantieni il controllo e registra il risultato.',changes:[]};
const plan=[['Push-up classici','3 × 8'],['Dead bug','3 × 8/lato']];
const catalog=[{name:'Push-up classici'},{name:'Dead bug'},{name:'Push-up inclinati'}];
const payload={profile:'Andrea',mode:'chat',message:'Come gestisco il recupero?',plan,planId:'A',allPlans:{A:plan,B:[],C:[]},exerciseCatalog:catalog,context:{recent:[],exerciseTrends:[],weeklyLoad:[]},messages:[]};
const jsonResponse=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json'}});
const groqBody=(parsed)=>({choices:[{message:{content:JSON.stringify(parsed)}}]});
const geminiBody=(parsed)=>({candidates:[{content:{parts:[{text:JSON.stringify(parsed)}]}}]});
function env(keys={}){return {SYNC_CODE_ANDREA:'test-profile-code-123',SYNC_CODE_PATTI:'test-profile-code-456',...keys};}
function mockRes(){return {headers:{},statusCode:200,body:null,setHeader(k,v){this.headers[k]=v},status(n){this.statusCode=n;return this},json(b){this.body=b;return this}};}
async function invoke(body=payload,keys={},fetchImpl=globalThis.fetch,headers={}){const providerKeys=['GROQ_API_KEY','GEMINI_API_KEY','GEMINI_MODEL','GEMINI_FALLBACK_MODEL','OPENROUTER_API_KEY','OPENROUTER_MODEL','SYNC_CODE_ANDREA','SYNC_CODE_PATTI'];const old={};for(const k of providerKeys)old[k]=process.env[k];const previousFetch=globalThis.fetch;for(const k of providerKeys)delete process.env[k];for(const k of Object.keys(keys))process.env[k]=keys[k];globalThis.fetch=fetchImpl;const req={method:'POST',headers:{host:'calicoach-lake.vercel.app','x-coach-access':'test-profile-code-123',...headers},body};const res=mockRes();try{await handler(req,res);return res}finally{globalThis.fetch=previousFetch;for(const k of providerKeys){if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k]}}}

test('candidate priority: Groq 120B, 20B, Gemini, OpenRouter',()=>{
 const c=makeCoachCandidates({GROQ_API_KEY:'g',GEMINI_API_KEY:'m',OPENROUTER_API_KEY:'o'});
 assert.deepEqual(c.map(x=>x.model),['openai/gpt-oss-120b','openai/gpt-oss-20b','gemini-3.5-flash-lite','gemini-3.1-flash-lite','openrouter/free']);
});

test('Groq 120B is primary and sends strict JSON schema with reasoning effort',async()=>{
 let captured;
 const result=await callCoachProviders(payload,{env:env({GROQ_API_KEY:'groq-test'}),fetchImpl:async(url,options)=>{captured={url,body:JSON.parse(options.body),headers:options.headers};return jsonResponse(groqBody(valid))}});
 assert.equal(result.ok,true);assert.equal(result.provider,'Groq');assert.equal(result.model,'openai/gpt-oss-120b');
 assert.equal(captured.body.model,'openai/gpt-oss-120b');assert.equal(captured.body.reasoning_effort,'medium');assert.equal(captured.body.response_format.json_schema.strict,true);
});

test('Groq rate limit switches to its 20B fallback model',async()=>{
 const called=[];
 const result=await callCoachProviders(payload,{env:env({GROQ_API_KEY:'groq-test'}),fetchImpl:async(url,options)=>{const model=JSON.parse(options.body).model;called.push(model);return model.endsWith('120b')?jsonResponse({error:{code:'rate_limit'}},429):jsonResponse(groqBody(valid))}});
 assert.equal(result.ok,true);assert.equal(result.model,'openai/gpt-oss-20b');assert.deepEqual(called,['openai/gpt-oss-120b','openai/gpt-oss-20b']);
});

test('retries a temporary Groq 503 once on the same model',async()=>{
 let calls=0;
 const result=await callCoachProviders(payload,{env:env({GROQ_API_KEY:'groq-test'}),fetchImpl:async()=>{calls++;return calls===1?jsonResponse({error:{code:'temporary'}},503):jsonResponse(groqBody(valid))}});
 assert.equal(result.ok,true);assert.equal(result.model,'openai/gpt-oss-120b');assert.equal(calls,2);
});

test('invalid Groq JSON falls through to Gemini',async()=>{
 const called=[];
 const result=await callCoachProviders(payload,{env:env({GROQ_API_KEY:'g',GEMINI_API_KEY:'m'}),fetchImpl:async(url,options)=>{called.push(url);if(url.includes('groq'))return jsonResponse({choices:[{message:{content:'not JSON'}}]});return jsonResponse(geminiBody(valid))}});
 assert.equal(result.ok,true);assert.equal(result.provider,'Gemini');assert.equal(called.length,3);
});

test('OpenRouter free router is last configured fallback',async()=>{
 const result=await callCoachProviders(payload,{env:env({OPENROUTER_API_KEY:'o'}),fetchImpl:async(url,options)=>{assert.match(url,/openrouter/);assert.equal(JSON.parse(options.body).model,'openrouter/free');return jsonResponse(groqBody(valid))}});
 assert.equal(result.ok,true);assert.equal(result.provider,'OpenRouter');
});

test('validates exact current exercise and catalog-only replacement',()=>{
 const candidates=[
 {previousName:'Push-up classici',previousTarget:'3 × 8',name:'Push-up inclinati',target:'3 × 10',why:'Regressione controllata'},
 {previousName:'Dead bug',previousTarget:'3 × 8/lato',name:'Dead bug',target:'3 × 9/lato',why:'Progressione graduale'},
 {previousName:'Fake exercise',previousTarget:'3 × 1',name:'Inventato',target:'3 × 1',why:'invalid'},
 {previousName:'Push-up classici',previousTarget:'wrong target',name:'Push-up inclinati',target:'3 × 10',why:'invalid'}
 ];
 const result=validateCoachChanges({changes:candidates},plan,catalog);
 assert.equal(result.length,2);assert.equal(result[0].name,'Push-up inclinati');assert.equal(result[1].target,'3 × 9/lato');
});

test('handler rejects a missing profile access code',async()=>{
 const r=await invoke(payload,{GEMINI_API_KEY:'test-key'},async()=>jsonResponse(geminiBody(valid)),{'x-coach-access':'wrong'});
 assert.equal(r.statusCode,401);
});

test('handler falls back to Gemini and passes the full three-plan context',async()=>{
 let body;
 const r=await invoke(payload,env({GEMINI_API_KEY:'test-key'}),async(url,options)=>{const request=JSON.parse(options.body);body=JSON.parse(request.contents[0].parts[0].text);return jsonResponse(geminiBody(valid))});
 assert.equal(r.statusCode,200);assert.equal(r.body.provider,'Gemini');assert.deepEqual(body.allPlans,{A:plan,B:[],C:[]});
});

test('pain noted in recent sessions suppresses all proposed changes',async()=>{
 const planWithPain={...payload,mode:'analysis',context:{recent:[{planId:'A',note:'dolore al polso durante le spinte',results:[]}],exerciseTrends:[],weeklyLoad:[]}};
 const suggested={reply:'Riduci il carico e interrompi se doloroso.',changes:[{previousName:'Push-up classici',previousTarget:'3 × 8',name:'Push-up inclinati',target:'3 × 8',why:'Regressione'}]};
 const r=await invoke(planWithPain,env({GEMINI_API_KEY:'test-key'}),async()=>jsonResponse(geminiBody(suggested)));
 assert.equal(r.statusCode,200);assert.deepEqual(r.body.changes,[]);
});

test('handler returns actionable error when no provider key is configured',async()=>{
 const r=await invoke(payload,{SYNC_CODE_ANDREA:'test-profile-code-123'},async()=>{throw new Error('Should not be called')});
 assert.equal(r.statusCode,503);assert.match(r.body.error,/AI non configurato/);
});

test('mixed quota and provider outage is reported as outage, not quota',async()=>{
 const r=await invoke(payload,env({GROQ_API_KEY:'g',GEMINI_API_KEY:'m'}),async(url,options)=>url.includes('groq')?jsonResponse({error:{code:'rate_limit'}},429):jsonResponse({error:{code:'unavailable'}},503));
 assert.equal(r.statusCode,503);assert.doesNotMatch(r.body.error,/Quota gratuita/);
});

test('rejects cross-origin requests',async()=>{
 const r=await invoke(payload,env({GEMINI_API_KEY:'test-key'}),async()=>jsonResponse(geminiBody(valid)),{origin:'https://evil.example'});
 assert.equal(r.statusCode,403);
});
