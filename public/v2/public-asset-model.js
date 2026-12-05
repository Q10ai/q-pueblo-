/* Q10 asset alternative evaluation, version 0.1. Model only. */
(function installAsset(root){
'use strict';
// Consistent base-year USD; caller supplies every cash flow and explicit zero.
// Cash-flow basis only: initial equity + debt service, not purchase price plus financed principal.
// Tax effects are separate from acquiring agency costs to avoid double counting transfers.
function evaluate({years,discountRate,initialEquity,annual,terminalNetProceeds,serviceGate,legalGate}={}){
 if(!Number.isInteger(years)||years<1||years>100||!Number.isFinite(discountRate)||discountRate<0||discountRate>1||!Number.isFinite(initialEquity)||initialEquity<0||!Number.isFinite(terminalNetProceeds)||!Array.isArray(annual)||annual.length!==years)return {status:'INCOMPLETE_OR_INVALID'};
 let pv=initialEquity,taxPV=0,nominal=initialEquity;
 const required=['debtService','rent','maintenance','utilities','insurance','staffing','capitalRenewal','otherCosts','externalReceipts','otherTaxingEntitiesNetRevenueLoss'];
 for(let i=0;i<years;i++){
  const x=annual[i];if(!x||required.some(k=>typeof x[k]!=='number'||!Number.isFinite(x[k])||(k!=='otherTaxingEntitiesNetRevenueLoss'&&x[k]<0)))return {status:'INCOMPLETE_OR_INVALID',year:i+1};
  const net=required.slice(0,8).reduce((a,k)=>a+x[k],0)-x.externalReceipts;
  const d=(1+discountRate)**(i+1);
  pv+=net/d;nominal+=net;taxPV+=x.otherTaxingEntitiesNetRevenueLoss/d;
 }
 pv-=terminalNetProceeds/(1+discountRate)**years;nominal-=terminalNetProceeds;
 if(![pv,taxPV,nominal].every(Number.isFinite))return {status:'INCOMPLETE_OR_INVALID'};
 return {status:serviceGate===true&&legalGate===true?'ILLUSTRATIVE_GATES_PASSED':'ILLUSTRATIVE_GATES_UNVERIFIED',agencyNetPresentCost:pv,agencyNominalNetCost:nominal,otherTaxingEntitiesNetRevenueLossPV:taxPV,combinedMetricNotComputed:true,claimVerification:'NOT_PERFORMED',autoPublish:false};
}
const api=Object.freeze({evaluate});if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.QPAssetModel=api;
})(typeof window==='undefined'?globalThis:window);
