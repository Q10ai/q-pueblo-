// Dated historical records are immutable baselines; living editions may append.
// Compare bytes, not normalized text; fail closed on missing or rewritten history.
export function assertRetainedHistoricalEdition(baseline,current){
 if(!Buffer.isBuffer(baseline)||!Buffer.isBuffer(current)||baseline.length===0)throw Error('Missing historical edition bytes');
 if(current.length<baseline.length||!current.subarray(0,baseline.length).equals(baseline))throw Error('Historical edition not retained; reconcile before migration');
 if(current.length===baseline.length)return 'identical';
 const amendment=current.subarray(baseline.length).toString('utf8');
 if(!/^\n\n# [^\n]+\n\n\S/u.test(amendment))throw Error('Living edition requires a clearly separated amendment heading and body');
 return 'append-only';
}
