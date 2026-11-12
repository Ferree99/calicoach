// RepDB free-tier exercise illustrations. In-app use with required attribution.
// Copyright (c) RepDB — https://repdb.co/ — data license:
// https://github.com/RepDB/exercise-dataset/blob/main/LICENSE-DATA.md
// Two frames where published; static poses for isometric holds.
const base='/exercises/repdb/';
const entries={
 'Pike hold':{id:'downward-dog',hold:true,note:'Posizione simile al pike hold: mantieni le spalle attive.'},
 'Pseudo-planche push-up':{id:'pseudo-planche-push-ups'},
 'Pike push-up':{id:'pike-push-ups'},
 'Push-up classici':{id:'push-up'},
 'Push-up inclinati':{id:'incline-push-ups'},
 'Affondi indietro':{id:'bodyweight-reverse-lunge'},
 'Affondi statici':{id:'isometric-split-squat',hold:true,note:'Immagine della tenuta isometrica: per gli affondi statici esegui anche discesa e risalita senza spostare i piedi.'},
 'Squat a tempo':{id:'pause-squat',note:'Le due pose illustrano lo squat: controlla il tempo di discesa e risalita come indicato nella scheda.'},
 'Glute bridge':{id:'glute-bridge'},
 'Glute bridge con pausa':{id:'glute-bridge-hold',hold:true,note:'Mantieni la contrazione nella posizione alta, poi scendi con controllo.'},
 'Glute bridge a una gamba':{id:'single-leg-glute-bridge'},
 'Hollow body hold':{id:'hollow-body-hold',hold:true},
 'Dead bug':{id:'dead-bug'},
 'Side plank':{id:'side-plank',hold:true},
 'Bird dog':{id:'bird-dog'},
 'Bridge con elastico':{id:'banded-glute-bridge',note:'Mantieni il miniband appena sopra le ginocchia e spingi leggermente verso l’esterno per tutta la salita.'},
 'Clamshell con elastico':{id:'banded-clamshell',note:'Tieni i talloni uniti e il bacino fermo; apri il ginocchio superiore senza ruotare il busto.'},
 'The Hundred':{files:['the-hundred-reference-start.webp','the-hundred-reference-peak.webp'],note:'Grafica di riferimento per la flessione controllata del busto: nel Hundred porta le gambe in tabletop e mantieni le braccia distese mentre esegui i piccoli battiti descritti nelle istruzioni.'}
};
export const repdbExercise=(name)=>{const item=entries[name];if(!item)return null;const p=item.id?base+item.id:null;const images=item.files?item.files.map(file=>base+file):item.hold?[p+'-main.webp']:[p+'-start.webp',p+'-peak.webp'];return {...item,images}};
export const repdbCredit='Exercise illustrations by RepDB (repdb.co)';
