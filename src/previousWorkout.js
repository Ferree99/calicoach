export const IMPORT_DATE='2026-10-21';
const workouts={
 Andrea:{
  id:'archive-2026-10-21-andrea',
  note:'Pike push-up al limite nelle tre serie. Risultati dell’allenamento svolto insieme il 21 ottobre 2026.',
  rpe:5,
  results:[
    ['Handstand al muro',['17','25','25']],
    ['Pseudo-planche push-up',['10','10','10']],
    ['Pike push-up',['6','6','6']],
    ['Affondi indietro',['10','10','10']],
    ['Push-up classici',['20','20','20']],
    ['Hollow body hold',['25','30','30']],
    ['Reverse snow angels',['12','15','15']]
  ]
 },
 Patti:{
  id:'archive-2026-10-21-patti',
  note:'Difficoltà con gli esercizi delle braccia. Per dead bug non è stata specificata l’unità di misura (totale o per lato).',
  rpe:6,
  results:[
    ['Pike hold',['10','15','15']],
    ['Push-up classici',['8','8','10']],
    ['Push-up inclinati',['8','8','10']],
    ['Affondi indietro',['10','10','10']],
    ['Glute bridge',['20','20','23']],
    ['Dead bug',['25','33','30']],
    ['Reverse snow angels',['15','15','15']]
  ]
 }
};
export function getPreviousWorkout(profile,plan){
 const original=workouts[profile];if(!original)return null;
 const names=new Map((Array.isArray(plan)?plan:[]).map(row=>[row[0],row[1]]));
 return {
  id:original.id,
  date:'2026-10-21T12:00:00Z',
  datePrecision:'day',
  planId:'A',
  source:'historical-manual-import',
  rpe:original.rpe,
  note:original.note,
  results:original.results.map(([name,sets])=>({name,target:names.get(name)||'3 serie',sets,difficulty:null}))
 };
}
