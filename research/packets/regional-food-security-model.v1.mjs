// Q family food security v1.0.1; static educational reference, no operational authority.
function nonnegative(v){return typeof v==="number"&&Number.isFinite(v)&&v>=0;}

function share(receipts,spend){return nonnegative(receipts)&&nonnegative(spend)&&spend>0&&receipts<=spend?receipts/spend:null;}

function coverage(stock,demand){return nonnegative(stock)&&nonnegative(demand)&&demand>0&&Number.isFinite(stock/demand)?stock/demand:null;}

function throughput(stages){return Array.isArray(stages)&&stages.length>0&&stages.every(nonnegative)?Math.min(...stages):null;}

function hhi(shares){return Array.isArray(shares)&&shares.length>0&&shares.every(x=>nonnegative(x)&&x<=1)&&Math.abs(shares.reduce((a,b)=>a+b,0)-1)<1e-9?shares.reduce((a,b)=>a+b*b,0):null;}

function irrigation(acres,scope){if(!nonnegative(acres)||scope!=="lower-arkansas-valley-redi-2026")return null;const a=acres*1439,b=acres*1601;return Number.isFinite(a)&&Number.isFinite(b)?[a,b]:null;}

function breakEven(fixed,price,variable){if(!nonnegative(fixed)||!nonnegative(price)||!nonnegative(variable)||price<=variable)return null;const n=fixed/(price-variable);return Number.isFinite(n)?n:null;}
export {share,coverage,throughput,hhi,irrigation,breakEven};
