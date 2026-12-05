import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {artworkNames} from '../../scripts/project-tile-restoration.mjs';
test('restoration artwork is seventeen distinct standalone WebP files, each under 80 KB',()=>{
 const seen=new Set();
 for(const n of artworkNames){const b=fs.readFileSync('public/assets/story-tiles/qp-'+n+'.webp');assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert(b.length>1000&&b.length<80000);assert(!seen.has(b.toString('base64')));seen.add(b.toString('base64'));}
 assert.equal(seen.size,17);
});
