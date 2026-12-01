import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cpuOpinions} from './cpu-opinions.mjs';
import {cpuVotes} from './cpu-backfill.mjs';
test('stable public CPU opinions, no private vote field',()=>{for(let r=1;r<=10;r++){const a=cpuOpinions(r,0);assert.equal(a.length,10);assert.deepEqual(cpuOpinions(r,3).map(({participant,age,gender,portraitSeed})=>({participant,age,gender,portraitSeed})),a.slice(0,7).map(({participant,age,gender,portraitSeed})=>({participant,age,gender,portraitSeed})));assert.deepEqual(cpuOpinions(r,0),a);assert.equal(cpuOpinions(r,10).length,0);for(const op of a)assert.deepEqual(Object.keys(op),['participant','declaration','body','age','gender','portraitSeed','flavor']);}});
test('variety and misleading declarations',()=>{const all=Array.from({length:10},(_,i)=>cpuOpinions(i+1,0)).flat();assert.ok(all.some(o=>o.declaration===null));assert.ok(all.some(o=>o.declaration===0));assert.ok(all.some(o=>o.declaration===1));assert.ok(all.some((o,i)=>o.declaration!==null&&o.declaration!==cpuVotes(Math.floor(i/10)+1,0)[i%10]));});

test('online CPU comments are speech, not parenthesized stage directions',()=>{for(let r=1;r<=10;r++)for(const op of cpuOpinions(r,0))assert.ok(!/^[（(]/u.test(op.body));});

test('CPU declarations capped at half; about one fifth of declarers lie',()=>{for(let r=1;r<=10;r++)for(let n=0;n<=10;n++){const a=cpuOpinions(r,n),votes=cpuVotes(r,n),declared=a.filter(o=>o.declaration!==null),lies=declared.filter(o=>o.declaration!==votes[o.participant-1]);assert.equal(declared.length,Math.floor(a.length/2));assert.equal(lies.length,Math.round(declared.length*.2));}});
