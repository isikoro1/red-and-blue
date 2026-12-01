import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cpuVotes,combineVotes} from './cpu-backfill.mjs';
test('initial sizes and no new room CPU',()=>{assert.deepEqual([1,2,3,10,11].map(id=>cpuVotes(id,0).length),[10,10,10,10,0]);});
test('one human replaces one CPU; stable remaining choices',()=>{for(const id of [1,2,3]){const a=cpuVotes(id,0);for(let n=0;n<=a.length+1;n++)assert.deepEqual(cpuVotes(id,n),a.slice(0,Math.max(0,a.length-n)));}});
test('separate human and CPU tally',()=>{const r=combineVotes(2,[4,5,1]);assert.equal(r.humanVoteCount,10);assert.equal(r.cpuCount,0);assert.equal(r.counts.reduce((a,b)=>a+b,0),10);assert.deepEqual(r.humanCounts,[4,5,1]);});
