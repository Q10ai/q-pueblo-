import assert from 'node:assert/strict';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const reviewDate='2026-12-28';
export const residentReviews={
 'county-dhs':{phone:'719-583-6160',address:'320 W. 10th Street, Pueblo, CO 81003',hours:'Contact center weekdays 8:00 a.m.–4:30 p.m., except holidays; main office 7:30 a.m.–5:00 p.m.',details:'For benefits questions or an offline application, call the county contact center. Housing, commodities and weatherization are listed at 2631 E. 4th Street; the county may route you to a different office.',source:'https://www.pueblocounty.gov/human-services-department/dhs-office-locations-and-contact-information',options:[['Office locations and contact center','https://www.pueblocounty.gov/human-services-department/dhs-office-locations-and-contact-information'],['Program directory','https://www.pueblocounty.gov/human-services']]},
 'wic':{phone:'719-583-4392',address:'101 W. 9th Street, Pueblo, CO 81003',hours:'Monday–Thursday 8:00 a.m.–5:00 p.m.; Friday 8:00 a.m.–4:30 p.m. Published hours; confirm holidays and appointments.',details:'Call the local Pueblo WIC clinic for eligibility, nutrition assistance and an appointment for pregnant or postpartum households, infants and young children. If your household does not qualify, use local food resources or the county SNAP route.',source:'https://www.coloradowic.gov/find-wic-clinic/pueblo-wic-clinic',options:[['Local Pueblo WIC clinic','https://www.coloradowic.gov/find-wic-clinic/pueblo-wic-clinic'],['Pueblo SNAP application information','https://www.pueblocounty.gov/human-services-department/supplemental-nutrition-assistance-program']]},
 'friendly-harbor':{phone:'719-545-2564',address:'2713 N. Grand Avenue, Pueblo, CO 81003',hours:'Monday–Saturday 11:00 a.m.–5:00 p.m.; confirm current calendar.',details:'The center offers peer support and community connections for adults experiencing mental health or substance use concerns. Call about groups and access. This is not medical withdrawal treatment or emergency dispatch.',source:'https://friendlyharborpueblo.org/contact/',options:[['Contact and hours','https://friendlyharborpueblo.org/contact/'],['What the center provides','https://friendlyharborpueblo.org/what-we-provide/']]},
 'aa':{details:'Use the regional meeting list to find a suitable Pueblo or Pueblo West meeting and confirm time, location and whether it is open or for people seeking recovery. Peer support does not replace clinical treatment for potentially dangerous withdrawal.',source:'https://www.puebloaa.org/meetings/',options:[]},
 'plentiful':{details:'Check the Pueblo food map for current pantry listings and contact the pantry before travelling. If the map cannot load or the first pantry has no food, call 211. Pueblo Food Project also provides a food-resource guide; its pantry distributes to partner organizations, so check the access route rather than assuming a walk-in.',source:'https://directory.plentiful.org/colorado/pueblo',options:[['Pueblo Food Project food resources','https://pueblofoodproject.org/foodpantries/']]},
 'colorado-peak':{details:'The state portal is one way to apply. If it does not load or you need help completing an application, call the Pueblo County Human Services contact center at 719-583-6160, or use the county program and office directory. Do not enter benefit records in an unofficial website or Q Pueblo.',source:'https://www.pueblocounty.gov/human-services',options:[['County benefits programs and PEAK entry','https://www.pueblocounty.gov/human-services'],['County office and application help','https://www.pueblocounty.gov/human-services-department/dhs-office-locations-and-contact-information']],fallbackPhone:'719-583-6160'},
 'nemt-state':{phone:'855-489-4999',details:'For December appointments outside the Denver area, use your existing local service. For January 1 or later appointments, eligible Health First Colorado members can book with MediDrive now; schedule routine rides two business days ahead. If a ride is missed or unsafe, call the broker, ask for a complaint reference, and if unresolved contact Health First Colorado at 800-221-3943 (relay 711). For immediate medical emergencies call 911.',source:'https://www.healthfirstcolorado.gov/benefits-services/nemt',options:[['MediDrive booking or ride help','https://medidrive.com/facilities/co']],fallbackPhone:'800-221-3943'},
 'medidrive':{hours:'Provider lists weekday routine telephone scheduling 8:00 a.m.–5:00 p.m. Mountain Time and 24-hour urgent ride assistance; confirm holiday access.',details:'Book January or later qualifying rides by calling 855-489-4999 (relay 711) or using the broker’s official options. For routine care allow two business days. Confirm pickup, wheelchair access and any approved companion or reimbursement before relying on a ride. If you cannot resolve a problem, use the state ride complaint route.',source:'https://www.healthfirstcolorado.gov/benefits-services/nemt',options:[['State eligibility, scheduling and complaint guidance','https://www.healthfirstcolorado.gov/benefits-services/nemt']],fallbackPhone:'800-221-3943'},
 'dv-hotline':{details:'If it is safe, call the national hotline, use its web chat or text START to 88788 to speak with a live advocate. They can offer safety planning and referrals, not guaranteed financial or housing assistance. Use a safer device if monitored; call 911 for immediate danger.',source:'https://www.thehotline.org/get-help/',options:[]}
};
export function reviewResidentSourceData(data){
 const found=new Set();
 const records=data.records.map(r=>{
  const c=residentReviews[r.id];if(!c)return r;found.add(r.id);
  const {source,details,options,fallbackPhone,...facts}=c;
  const old={sourceReviewed:r.sourceReviewed,verificationSource:r.verificationSource??r.url,phone:r.phone,address:r.address,hours:r.hours};
  return {...r,...facts,sourceReviewed:reviewDate,verificationSource:source,priorPublishedAccess:old,accessGuidance:details,accessLinks:options.map(([label,url])=>({label,url})),...(fallbackPhone?{fallbackPhone}:{}),directConfirmation:false};
 });
 assert.deepEqual([...found].sort(),Object.keys(residentReviews).sort(),'Missing original help identities');
 const transitions=data.transitions.map(t=>t.id==='nemt-2027-broker'?{...t,previousReviewDue:t.reviewDue,sourceReviewed:reviewDate,reviewDue:'2027-01-02',summary:'State rechecked December 28: use the current local service for December appointments; book qualifying January 1 or later appointments now through MediDrive. Routine notice is two business days. Actual transport availability remains unknown.'}:t);
 return {...data,records,transitions,sourceReview:{date:reviewDate,reviewedRecords:[...found].sort(),boundary:'Published contact and program pathways only. No direct provider confirmation, admissions, appointment or capacity verification.'}};
}
const phone=p=>'<a href="tel:'+esc(p.replace(/\D/g,''))+'">'+esc(p)+'</a>';
export function reviewResidentSourcePage(html,before,after){
 let count=0;
 for(const r of before.records.filter(r=>residentReviews[r.id])){
  const current=after.records.find(x=>x.id===r.id);
  const needle='<li><strong><a href="'+esc(r.url)+'">'+esc(r.name)+'</a></strong>';
  let matches=0;
  // Exactly the existing service cards, not unrelated directory links or other records.
  const start=html.split(needle);assert(start.length>1,'Original help card missing '+r.id);
  html=start[0]+start.slice(1).map(rest=>{
   const end=rest.indexOf('</details></li>');assert(end>=0,'Missing help card boundary '+r.id);let card=rest.slice(0,end);
   const firstPara=card.indexOf('</p>');assert(firstPara>=0);
   const existing=card.includes('href="tel:');let more='';
   if(current.phone&&!existing)more+='<p>Call '+phone(current.phone)+'</p>';
   more+='<p>'+esc(current.accessGuidance)+'</p>';
   if(current.address)more+='<p><strong>Location:</strong> '+esc(current.address)+'</p>';
   if(current.hours)more+='<p><strong>Published access hours:</strong> '+esc(current.hours)+'</p>';
   if(current.fallbackPhone)more+='<p><strong>Fallback contact:</strong> '+phone(current.fallbackPhone)+'</p>';
   if(current.accessLinks.length)more+='<p>'+[...new Map(current.accessLinks.map(x=>[x.url,x])).values()].map(x=>'<a href="'+esc(x.url)+'">'+esc(x.label)+'</a>').join(' · ')+'</p>';
   card=card.slice(0,firstPara+4)+more+card.slice(firstPara+4);
   card=card.replace(/(<strong>Source last reviewed:<\/strong> )\d{4}-\d{2}-\d{2}/,'$1'+reviewDate);
   if(current.address)card=card.replace('Public contact location, ','');
   card=card.replace(/<a href="[^"]+">Published source<\/a>/,'<a href="'+esc(current.verificationSource)+'">Published source</a>');
   matches++;return needle+card+rest.slice(end);
  }).join('');
  count+=matches;
 }
 return {html,count};
}
export function projectResidentSourceReview({read,write}){
 const dataPath='v2/data/community-resources-2026-12-26.json',pagePath='v2/community-resources.html';
 const before=JSON.parse(read(dataPath)),after=reviewResidentSourceData(before);
 const result=reviewResidentSourcePage(read(pagePath),before,after);
 write(dataPath,JSON.stringify(after,null,2)+'\n');write(pagePath,result.html);
 return {records:Object.keys(residentReviews).length,renderedCards:result.count};
}
