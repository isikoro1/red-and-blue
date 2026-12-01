import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pickHumanityRoom,humanityResult} from './matching.mjs';
test('no new room below 1000 votes',()=>assert.equal(pickHumanityRoom([{id:1,vote_count:999}],()=>0),1));
test('new room chance after threshold',()=>assert.equal(pickHumanityRoom([{id:1,vote_count:1000}],()=>.1),null));
test('existing room after threshold',()=>assert.equal(pickHumanityRoom([{id:1,vote_count:1000}],()=>.9),1));
test('empty pool',()=>assert.equal(pickHumanityRoom([]),null));
test('original rule',()=>{assert.equal(humanityResult([2,3,1],2).alive,true);assert.equal(humanityResult([3,2,1],1).alive,false);assert.equal(humanityResult([2,2,1],2).alive,false);assert.equal(humanityResult([2,2,1],0).survivors,4);});
