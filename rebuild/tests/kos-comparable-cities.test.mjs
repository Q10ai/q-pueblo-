import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePlaces,validateSisterCityRelation} from '../src/kos/comparable-cities.mjs';
const metric=(value,unit='USD/year',periodEnd='2025-12-31',extra={})=>({
 value,unit,periodEnd,
 originalSource:'https://example.org/synthetic-data',
 evidenceState:'SOURCE_METADATA_CHECKED',...extra
});
const city=(id,income,home,pop)=>({
 placeId:id,name:'Synthetic '+id,
 metrics:{
  medianIncome:metric(income),
  medianHousingCost:metric(home,'USD/month'),
  population:metric(pop,'people')
 }
});
test('source-backed comparable cities distinguish descriptive similarity from policy transfers',()=>{
 const base=city('base',56000,1200,125000);
 const result=comparePlaces(base,[city('near',54000,1190,121000),
    city('far',120000,3000,500000)]);
 assert.equal(result.candidates[0].placeId,'near');
 assert(result.candidates[0].similarityScore>result.candidates[1].similarityScore);
 assert(result.candidates.every(c=>c.status==='CANDIDATE_STATISTICAL_COMPARISON_ONLY'));
 assert(result.candidates.every(c=>!c.transferablePolicyProven));
 assert.equal(result.policyTransferAuthorized,false);
});
test('missing or stale-data-period metrics do not silently compare',()=>{
 const base=city('base',56000,1200,125000);
 const later=city('later',57000,1250,126000);
 later.metrics.medianIncome.periodEnd='2010-12-31';
 later.metrics.population.originalSource='file:///private';
 assert.equal(comparePlaces(base,[later],{minComparableMetrics:2}).candidates.length,0);
});
test('sister-city claim requires a documented independent relationship',()=>{
 const fictional={originPlace:'Pueblo',partnerPlace:'Example',
  relationType:'DOCUMENTED_SISTER_CITY',validFrom:'2020-01-01',
  officialSourceUrl:'https://example.org/official-sister-city-document'};
 const yes=validateSisterCityRelation(fictional);
 assert.equal(yes.relation.activeStatus,'CURRENT_STATUS_RECHECK_REQUIRED');
 assert.equal(yes.status,'DOCUMENTED_RELATIONSHIP_SOURCE_LEAD_NOT_CURRENTLY_REVERIFIED');
 assert.equal(validateSisterCityRelation({...fictional,officialSourceUrl:''}).relation,null);
 assert.equal(validateSisterCityRelation({...fictional,relationType:'SIMILAR_POPULATION'}).relation,null);
});
test('bounded city comparisons reject untrusted array and inadequate metrics',()=>{
 const base=city('base',56000,1200,125000);
 assert.throws(()=>comparePlaces(base,Array(51).fill(base)),/Invalid/);
 assert.throws(()=>comparePlaces(base,[],{minComparableMetrics:1}),/Invalid/);
});
