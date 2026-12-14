import assert from 'node:assert/strict';
import {cards} from '../src/data.js';
import {character,material} from '../src/models.js';
// Model factory normally loads browser textures. In Node provide materials with a truthy map
// and temporarily use a lightweight image shim to permit texture-loader initialization.
globalThis.document={createElementNS(){return {addEventListener(){},removeEventListener(){},set src(v){}};}};
const team=material(0x247dcf,.25);team.map={};
for(const c of cards){if(['spell','heal'].includes(c.type))continue;const m=character(c,team);let count=0;m.userData.rig.traverse(o=>{if(o.isMesh)count+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;});assert(count>0&&count<12000,`${c.name}: ${count}`);console.log(`${c.name}: ${count} triângulos`);}
