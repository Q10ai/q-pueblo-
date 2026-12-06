import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const data=JSON.parse(readFileSync('public/v2/data/qp-county-money-ledger-2026-12-05.json','utf8'));
const sum=(rows,key)=>rows.reduce((a,x)=>a+x[key],0);
assert.equal(sum(data.series,'principalUSD'),264400000);
assert.equal(sum(data.schedule,'principalUSD'),data.totals.principalUSD);
assert.equal(sum(data.schedule,'interestUSD'),data.totals.interestUSD);
assert.equal(sum(data.schedule,'totalUSD'),data.totals.nominalUSD);
for(const row of data.schedule)assert.equal(row.totalUSD,row.principalUSD+row.interestUSD);
const csv=readFileSync('public/v2/data/qp-county-cop-schedule-2024.csv','utf8').trim().split('\n').slice(1);assert.equal(csv.length,data.schedule.length);
for(let n=0;n<csv.length;n++){const r=data.schedule[n];assert.equal(csv[n].split(',').slice(0,4).join(','),[r.period,r.principalUSD,r.interestUSD,r.totalUSD].join(','));}
for(const p of ["public/v2/kos/money.html","public/v2/research/county-fiscal-workforce-2026-12-04.html","public/v2/kos/ask.html","public/v2/fiscal-recovery-2026-11-28.html"])assert.ok(readFileSync(p,'utf8').includes('/v2/research/county-money-ledger-2026-12-05.html'));
console.log('PASS: historical schedule totals, CSV parity, four public crosslinks');
