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


test('broad-web request does not touch paid provider without explicit activation',async()=>{
 const original=globalThis.fetch,urls=[];
 globalThis.fetch=async url=>{
  urls.push(url);
  return new Response(JSON.stringify({message:{items:[]},result:{results:[]},success:true}),
   {headers:{'Content-Type':'application/json'}});
 };
 try{
  const r=await parse(await onRequestPost({env:ready(),
   request:req({query:'resilient cities',consent:true,mode:'broad'})}));
  assert.equal(r.status,200);
  assert(r.providerErrors.includes('WIDE_WEB_NOT_CONFIGURED'));
  assert.equal(urls.length,2);
  assert(!urls.some(url=>String(url).includes('api.search.brave.com')));
 }finally{globalThis.fetch=original;}
});

test('paid wider provider executes only with separate service, key and approved budget',async()=>{
 const original=globalThis.fetch,urls=[];
 const env={...ready(),QP_KOS_WIDE_WEB_ENABLED:'enabled',
  QP_KOS_BRAVE_SEARCH_TOKEN:'synthetic-brave-search-token-not-a-real-secret',
  QP_KOS_COST_GUARD:{authorize:async()=>({allowed:true})}};
 globalThis.fetch=async (url,opts)=>{
  urls.push({url,headers:opts.headers});
  if(url.startsWith('https://api.search.brave.com/')){
   assert.equal(opts.headers['X-Subscription-Token'],env.QP_KOS_BRAVE_SEARCH_TOKEN);
   return new Response(JSON.stringify({web:{results:[{
    title:'Resilient cities comparison paper',
    url:'https://example.org/synthetic-comparison'}]}}),
   {headers:{'Content-Type':'application/json'}});
  }
  return new Response(JSON.stringify({message:{items:[]},result:{results:[]},success:true}),
   {headers:{'Content-Type':'application/json'}});
 };
 try{
  const r=await parse(await onRequestPost({env,
   request:req({query:'comparative city research',consent:true,mode:'broad'})}));
  assert.equal(r.status,200);
  assert.equal(urls.length,3);
  assert(r.sources.some(x=>x.provider==='Brave Search'));
  assert(r.sources.every(x=>x.evidenceStatus.includes('UNVERIFIED')));
  assert.equal(r.claimsVerified,0);
  assert.equal(r.publicPublicationAuthorized,false);
  assert(!JSON.stringify(r).includes(env.QP_KOS_BRAVE_SEARCH_TOKEN));
 }finally{globalThis.fetch=original;}
});

test('paid provider refuses budget and makes no external billable call',async()=>{
 const original=globalThis.fetch,urls=[];
 const env={...ready(),QP_KOS_WIDE_WEB_ENABLED:'enabled',
  QP_KOS_BRAVE_SEARCH_TOKEN:'synthetic-brave-search-token-not-a-real-secret',
  QP_KOS_COST_GUARD:{authorize:async()=>({allowed:false})}};
 globalThis.fetch=async (url)=>{
  urls.push(String(url));
  return new Response(JSON.stringify({message:{items:[]},result:{results:[]},success:true}),
   {headers:{'Content-Type':'application/json'}});
 };
 try{
  const r=await parse(await onRequestPost({env,
   request:req({query:'quantum education',consent:true,mode:'broad'})}));
  assert.equal(r.status,200);
  assert(r.providerErrors.includes('WIDE_WEB_BUDGET_NOT_AUTHORIZED'));
  assert.equal(urls.length,2);
  assert(!urls.some(url=>url.includes('api.search.brave.com')));
 }finally{globalThis.fetch=original;}
});
