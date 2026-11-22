import test from 'node:test';
import assert from 'node:assert/strict';
import {onRequestGet,onRequestPost} from '../../functions/api/kos/discover.js';

const SALT='unit-test-static-private-salt-not-a-production-secret-2026';
const ready=()=>({
 QP_KOS_PUBLIC_DISCOVERY:'enabled',QP_KOS_RATE_SALT:SALT,
 QP_KOS_RATE_LIMITER:{limit:async()=>({success:true})}
});
const req=(data,{origin='https://qpueblo.pages.dev',
 ip='192.0.2.7',type='application/json',site='same-origin'}={})=>
 new Request('https://qpueblo.pages.dev/api/kos/discover',{
  method:'POST',headers:{'Origin':origin,'Content-Type':type,
   'CF-Connecting-IP':ip,'Sec-Fetch-Site':site},
  body:typeof data==='string'?data:JSON.stringify(data)
 });
const parse=async result=>({status:result.status,...await result.json()});

test('provider discovery starts closed with no configured service',async()=>{
 assert.equal((await onRequestGet({env:{}}).json()).configured,false);
 const r=await parse(await onRequestPost({env:{},request:req({query:'water',consent:true})}));
 assert.equal(r.status,503);
 assert.equal(r.error,'PUBLIC_DISCOVERY_NOT_CONFIGURED');
});

test('consent, same-origin, JSON format and real provider limiter enforced',async()=>{
 assert.equal((await parse(await onRequestPost({
  env:ready(),request:req({query:'water',consent:false})}))).status,400);
 assert.equal((await parse(await onRequestPost({
  env:ready(),request:req({query:'water',consent:true},{origin:'https://attacker.example'})}))).status,403);
 assert.equal((await parse(await onRequestPost({
  env:ready(),request:req({query:'water',consent:true},{site:'cross-site'})}))).status,403);
 assert.equal((await parse(await onRequestPost({
  env:ready(),request:req({query:'water',consent:true},{type:'text/plain'})}))).status,415);
 const limiter={...ready(),QP_KOS_RATE_LIMITER:{limit:async()=>({success:false})}};
 assert.equal((await parse(await onRequestPost({
  env:limiter,request:req({query:'water',consent:true})}))).status,429);
});

test('only fixed scholarly and U.S. dataset endpoints are fetched, with bounded results',async()=>{
 const original=globalThis.fetch,calls=[];
 const crossref={message:{items:[
  {DOI:'10.1000/123',title:['Water measurement study'],URL:'https://doi.org/10.1000/123',
   published:{'date-parts':[[2025,9,3]]}},
  {DOI:'bad',title:['Invalid private URL'],URL:'https://user:password@internal.invalid/secret'}
 ]}};
 const data={success:true,result:{results:[
  {name:'public-us-water-data',title:'Water quality dataset',metadata_created:'2025-10-11T12:00:00'}
 ]}};
 globalThis.fetch=async (url,opts)=>{
  calls.push([url,opts]);assert.equal(opts.redirect,'error');
  if(url.startsWith('https://api.crossref.org/works?'))return new Response(JSON.stringify(crossref),
    {headers:{'Content-Type':'application/json'}});
  if(url.startsWith('https://catalog.data.gov/api/3/action/package_search?'))
   return new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}});
  throw Error('Unallowlisted upstream');
 };
 try{
  const response=await parse(await onRequestPost({env:ready(),
   request:req({query:'Pueblo water quality',consent:true,providerUrl:'https://internal.invalid'})}));
  assert.equal(response.status,200);
  assert.equal(response.schema,'qp.kos.public-discovery.v1');
  assert.equal(response.sources.length,2);
  assert.equal(response.claimsVerified,0);
  assert.equal(response.publicPublicationAuthorized,false);
  assert(response.sources.every(x=>x.url.startsWith('https://')));
  assert(response.sources.every(x=>!x.url.includes('internal.invalid')));
  assert.equal(calls.length,2);
 }finally{globalThis.fetch=original;}
});

test('upstream provider failures remain explicit source gaps, not fabricated hits',async()=>{
 const original=globalThis.fetch;
 globalThis.fetch=async()=>{throw Error('provider secret should never leak');};
 try{
  const r=await parse(await onRequestPost({
   env:ready(),request:req({query:'aquifer study',consent:true})}));
  assert.equal(r.status,200);
  assert.deepEqual(r.sources,[]);
  assert.deepEqual(r.providerErrors,['Crossref','Data.gov']);
  assert(!JSON.stringify(r).includes('provider secret'));
 }finally{globalThis.fetch=original;}
});

test('no request may send arbitrary URL to a server-side fetch destination',async()=>{
 const original=globalThis.fetch,hosts=[];
 globalThis.fetch=async url=>{
  hosts.push(new URL(url).hostname);
  return new Response(JSON.stringify({message:{items:[]},result:{results:[]},success:true}),
   {headers:{'Content-Type':'application/json'}});
 };
 try{
  const r=await parse(await onRequestPost({
   env:ready(),request:req({query:'https://private.example.org',consent:true})}));
  assert.equal(r.status,200);
  assert.deepEqual(hosts,['api.crossref.org','catalog.data.gov']);
 }finally{globalThis.fetch=original;}
});
