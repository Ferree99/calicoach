import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {exercises} from '../src/exerciseLibrary.js';
import {repdbExercise} from '../src/repdbExercises.js';
import {illustrationFor} from '../src/approvedIllustrations.js';

let checked=0;
for(const exercise of exercises){
 const repdb=repdbExercise(exercise.name);
 const approved=illustrationFor(exercise.name);
 if(exercise.name==='Handstand al muro'){
  for(const file of ['/exercises/handstand-wall/approved-phase-1.webp','/exercises/handstand-wall/approved-phase-2.webp','/exercises/handstand-wall/approved-muscles.webp'])assert(existsSync('public'+file),file);
  checked++;continue;
 }
 assert(repdb||approved,'No exercise illustration mapped for '+exercise.name);
 if(repdb)for(const src of repdb.images)assert(existsSync('public'+src),src);
 if(approved){
  assert(existsSync('public'+approved.motion),approved.motion);
  if(approved.muscles)assert(existsSync('public'+approved.muscles),approved.muscles);
 }
 checked++;
}
const readme=readFileSync('README.md','utf8');
assert.match(readme,/RepDB/,'RepDB attribution must remain in README');
console.log('PASS: '+checked+' catalog exercises have valid local illustrations and required credits.');
