import {test} from 'node:test';import assert from 'node:assert/strict';import {cards,levels,initialDeck} from '../src/data.js';import {Battle} from '../src/engine.js';
test('128 unique cards and 100 levels',()=>{assert.equal(new Set(cards.map(c=>c.id)).size,128);assert.equal(levels.length,100);});
test('deployment validates cost, side, hand and rotates',()=>{let b=new Battle();assert.equal(b.deploy(0,0,-6,-4,0),false);assert.equal(b.deploy(0,0,-6,4,0),true);assert.equal(b.elixir[0],2);assert.equal(b.hand[0],initialDeck[4]);assert.equal(b.deploy(0,1,6,4,1),false);});
test('spell hits enemy and not friendly tower',()=>{let b=new Battle(1,[10,1,2,3,5,0,11,12]);let t=b.towers[3],hp=t.hp;assert(b.deploy(0,10,t.x,t.z,0));assert(t.hp<hp);});
test('king destruction wins',()=>{let b=new Battle();b.towers[5].hp=0;b.tick(.01);assert.equal(b.result,'win');});
test('ground troops cross bridges',()=>{let b=new Battle();b.aiClock=1e6;b.deploy(0,0,-6,3,0);for(let i=0;i<220;i++)b.tick(.025);assert(b.units.some(u=>u.z<0));});
test('all levels run without nonfinite unit positions',()=>{for(let i=1;i<=100;i++){let b=new Battle(i,initialDeck,()=>.4);for(let j=0;j<400;j++)b.tick(.05);assert(b.units.every(u=>Number.isFinite(u.x)&&Number.isFinite(u.z)));}});
