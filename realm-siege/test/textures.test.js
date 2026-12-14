import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
// The asset generator writes lossy VP8 WebP; validate its frame dimensions.
test('27 QHD PBR texture files have 2560 x 1440 dimensions',()=>{for(const type of ['stone','wood','metal','cloth','skin','soil','snow','sand','lava'])for(const channel of ['color','normal','rough']){const b=readFileSync(new URL(`../public/textures/${type}-${channel}.webp`,import.meta.url));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert.equal(b.toString('ascii',12,16),'VP8 ');assert.equal(b.readUInt16LE(26)&0x3fff,2560);assert.equal(b.readUInt16LE(28)&0x3fff,1440);}});
