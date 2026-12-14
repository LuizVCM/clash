import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {cards} from '../src/data.js';
test('128 card images exist, are WebP and are distinct',()=>{const hashes=new Set();for(const c of cards){const b=readFileSync(new URL(`../public/art/${c.id}.webp`,import.meta.url));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');hashes.add(createHash('sha256').update(b).digest('hex'));}assert.equal(hashes.size,128);});
