/* Focused offline regression for static, privacy-preserving AI education route. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';
const root = path.resolve(import.meta.dirname,'..');
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const html = read('public/ai-coexistence.html');
const css = read('public/ai-coexistence.css');
const home = read('public/ai-world.html');
const v2 = read('public/v2/kos/ai.html');
const sitemap = read('public/sitemap.xml');
for(const tag of ['<html lang="en">','<main id="main">','<h1>','id="provenance"','id="concerns"','id="challenge"','id="sources"'])assert.ok(html.includes(tag),`Missing ${tag}`);
for(const word of ['unknown','human','children','water','copyright','non-AI','January 1, 2027'])assert.ok(html.toLowerCase().includes(word.toLowerCase()),`Missing important bound ${word}`);
for(const url of ['www.nist.gov','www.w3.org','spec.c2pa.org','www.copyright.gov','www.unicef.org','www.unesco.org','www.ilo.org','www.iea.org','coag.gov'])assert.ok(html.includes(`https://${url}/`),`Missing public original ${url}`);
assert.ok(css.includes('@media'), 'Responsive styling missing');
assert.ok(home.includes('ai-coexistence.html'),'AI homepage integration missing');
assert.ok(v2.includes('ai-coexistence.html'),'V2 AI tile integration missing');
assert.ok(sitemap.includes('https://qpueblo.pages.dev/ai-coexistence.html'),'Sitemap integration missing');
assert.ok(!/<script\b|<form\b|\b(fetch|XMLHttpRequest|sendBeacon|localStorage)\s*\(/i.test(html),'Static privacy boundary violated');
assert.ok(!/Q10ai\/q10-core|pull\/1194|q10-hacs-001|internal ledger/i.test(html),'Private implementation detail exposed');
for(const match of html.matchAll(/(?:href|src)="([^"#?]+)(?:\?[^\"]*)?"/g)){
 const link=match[1];if(link.startsWith('https://')||link.startsWith('/')||link.startsWith('mailto:'))continue;
 assert.ok(fs.existsSync(path.join(root,'public',link)),`Local link missing: ${link}`);
}
console.log('Q Pueblo AI coexistence: static content, privacy, sources, responsive styling, links and navigation PASS');