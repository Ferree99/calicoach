export const PLAN_IDS=['A','B','C'];
export const PLAN_NAMES={A:'Forza & tecnica',B:'Gambe & core',C:'Full body tecnico'};
const secondary={
 Andrea:{B:[['Squat a tempo','3 × 12'],['Affondi statici','3 × 10/gamba'],['Glute bridge a una gamba','3 × 8/gamba'],['Dead bug','3 × 10/lato'],['Side plank','3 × 25 s/lato'],['Bird dog','3 × 10/lato']],C:[['Handstand al muro','3 × 15–25 s'],['Pseudo-planche push-up','3 × 6–8'],['Pike push-up','3 × 5–6'],['Squat a tempo','3 × 12'],['Hollow body hold','3 × 20–30 s'],['Reverse snow angels','3 × 12']]},
 Patti:{B:[['Squat a tempo','3 × 12'],['Affondi statici','3 × 8/gamba'],['Glute bridge con pausa','3 × 15'],['Dead bug','3 × 8/lato'],['Side plank','3 × 15–20 s/lato'],['Bird dog','3 × 8/lato']],C:[['Pike hold','3 × 10–15 s'],['Push-up classici','3 × 5–8'],['Push-up inclinati','3 × 8–10'],['Squat a tempo','3 × 12'],['Glute bridge','3 × 15–20'],['Reverse snow angels','3 × 12']]}
};
const legacyCoachTargets={
 'Bridge con elastico':'3 × 12–15',
 'The Hundred':'1 × 50 pulsazioni',
 'Clamshell con elastico':'3 × 12–15/lato'
};
export const normalizeLegacyPlan=rows=>(Array.isArray(rows)?rows:[]).map(row=>{
 if(!Array.isArray(row)||row.length<2)return row;
 const replacement=legacyCoachTargets[String(row[1]||'').trim()];
 return replacement?[String(row[1]).trim(),replacement]:row;
});
export function upgrade(old,base){
 const d={...old,plans:{},activePlans:{Andrea:'A',Patti:'A'}};
 for(const person of ['Andrea','Patti']){
 const previous=old.plans?.[person]; const a=Array.isArray(previous)?previous:Array.isArray(previous?.A)?previous.A:base[person];
 d.plans[person]={A:normalizeLegacyPlan(a),B:normalizeLegacyPlan(Array.isArray(previous?.B)?previous.B:secondary[person].B),C:normalizeLegacyPlan(Array.isArray(previous?.C)?previous.C:secondary[person].C)};
 if(PLAN_IDS.includes(old.activePlans?.[person]))d.activePlans[person]=old.activePlans[person];
 d.history={...d.history,[person]:Array.isArray(old.history?.[person])?old.history[person]:[]};
 d.proposals={...d.proposals,[person]:(old.proposals?.[person]||[]).map(p=>({...p,planId:p.planId||'A'}))};
 }
 return d;
}