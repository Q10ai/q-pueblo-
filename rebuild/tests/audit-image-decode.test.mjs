import test from 'node:test';
import assert from 'node:assert/strict';
import {decodeAuditImage} from '../../scripts/audit-image-decode.mjs';
test('audit explicitly activates lazy image before decode',async()=>{
 const image={loading:'lazy',getAttribute:()=>'/art.svg',naturalWidth:384,naturalHeight:384,decode(){assert.equal(this.loading,'eager');return Promise.resolve();}};
 assert.deepEqual(await decodeAuditImage(image,100),{ok:true,src:'/art.svg',width:384,height:384});
});
test('stalled image decode produces bounded failure with path',async()=>{
 const image={loading:'lazy',getAttribute:()=>'/stalled.svg',decode(){return new Promise(()=>{});}};
 const receipt=await decodeAuditImage(image,10);assert.equal(receipt.ok,false);assert.match(receipt.error,/exceeded 10ms: \/stalled.svg/);
});
test('failed and zero-dimension images do not pass',async()=>{
 const image={loading:'lazy',getAttribute:()=>'/broken.svg',naturalWidth:0,naturalHeight:0,decode(){return Promise.reject(new Error('broken image'));}};
 assert.equal((await decodeAuditImage(image,100)).ok,false);
 image.decode=()=>Promise.resolve();assert.equal((await decodeAuditImage(image,100)).ok,false);
});
