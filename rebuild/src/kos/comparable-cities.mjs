/* Evidence-first city comparison and explicit sister-city relationship model.
 * Neither city similarity nor a named sister city implies transferable policies.
 * Source records, units, geography and time window must be comparable.
 * No external retrieval or policy action occurs in this candidate module.
 */
export const METRICS=Object.freeze({
 population:{units:['people'],maxGapYears:5,scale:100000,weight:1},
 medianIncome:{units:['USD/year'],maxGapYears:3,scale:30000,weight:2},
 employmentRate:{units:['percent'],maxGapYears:2,scale:10,weight:1.5},
 medianHousingCost:{units:['USD/month'],maxGapYears:3,scale:500,weight:2},
 waterCost:{units:['USD/month'],maxGapYears:2,scale:50,weight:1},
 energyCost:{units:['USD/kWh'],maxGapYears:2,scale:0.10,weight:1},
 capitalSpendPerCapita:{units:['USD/person/year'],maxGapYears:3,scale:1000,weight:1}
});
const DAY=/^\d{4}-\d{2}-\d{2}$/;
const SAFE=/^https:\/\/[a-z0-9.-]+(?:\/[^\s]*)?$/i;
function checkedMetric(metric,code){
 const spec=METRICS[code];
 return spec && metric && typeof metric==='object'
  &&Number.isFinite(metric.value)&&metric.value>=0
  &&spec.units.includes(metric.unit)
  &&DAY.test(metric.periodEnd)
  &&typeof metric.originalSource==='string'&&SAFE.test(metric.originalSource)
  &&metric.evidenceState==='SOURCE_METADATA_CHECKED';
}
function comparable(a,b,code){
 if(!checkedMetric(a,code)||!checkedMetric(b,code))return false;
 const ya=Number(a.periodEnd.slice(0,4)),yb=Number(b.periodEnd.slice(0,4));
 return Math.abs(ya-yb)<=METRICS[code].maxGapYears&&a.unit===b.unit;
}
export function comparePlaces(base,candidates,{minComparableMetrics=3}={}){
 if(!base||!base.placeId||!base.metrics||!Array.isArray(candidates)||
    candidates.length>50||minComparableMetrics<2||minComparableMetrics>7)
  throw Error('Invalid bounded evidence-based city comparison');
 const output=[];
 for(const candidate of candidates){
  if(!candidate?.placeId||candidate.placeId===base.placeId||!candidate.metrics)continue;
  let points=0,total=0;
  const compared=[],missing=[];
  for(const [name,spec] of Object.entries(METRICS)){
   const a=base.metrics[name],b=candidate.metrics[name];
   if(!comparable(a,b,name)){missing.push(name);continue;}
   const distance=Math.abs(a.value-b.value)/Math.max(spec.scale,1e-8);
   const similarity=1/(1+distance);
   points+=similarity*spec.weight;total+=spec.weight;
   compared.push({
    metric:name,baseValue:a.value,candidateValue:b.value,unit:a.unit,
    basePeriod:a.periodEnd,candidatePeriod:b.periodEnd,
    sourceUrls:[a.originalSource,b.originalSource],
    score:similarity,status:'DESCRIPTIVE_DIFFERENCE_NOT_CAUSAL_EFFECT'
   });
  }
  if(compared.length<minComparableMetrics)continue;
  output.push({
   placeId:candidate.placeId,placeName:String(candidate.name||candidate.placeId).slice(0,100),
   similarityScore:Number((points/total).toFixed(4)),
   comparableMetricCount:compared.length,missingMetricNames:missing,
   compared,
   status:'CANDIDATE_STATISTICAL_COMPARISON_ONLY',
   transferablePolicyProven:false,verifiedSisterCityRelation:false
  });
 }
 return {
  schema:'qp.kos.city-comparison-candidate.v1',
  basePlaceId:base.placeId,
  candidates:output.sort((a,b)=>b.similarityScore-a.similarityScore
     ||a.placeId.localeCompare(b.placeId)),
  evidenceThreshold:minComparableMetrics,simulationsExecuted:0,
  policyTransferAuthorized:false,publicPublicationAuthorized:false
 };
}
export function validateSisterCityRelation(relation){
 if(!relation||!relation.originPlace||!relation.partnerPlace||
  relation.originPlace===relation.partnerPlace||!SAFE.test(relation.officialSourceUrl||'')||
  !DAY.test(relation.validFrom||'')||relation.relationType!=='DOCUMENTED_SISTER_CITY'){
  return {status:'UNVERIFIED_SISTER_CITY_CLAIM',relation:null};
 }
 return {status:'DOCUMENTED_RELATIONSHIP_SOURCE_LEAD_NOT_CURRENTLY_REVERIFIED',
  relation:{
   originPlace:relation.originPlace,partnerPlace:relation.partnerPlace,
   officialSourceUrl:relation.officialSourceUrl,validFrom:relation.validFrom,
   relationType:relation.relationType,
   activeStatus:'CURRENT_STATUS_RECHECK_REQUIRED'
  }
 };
}
