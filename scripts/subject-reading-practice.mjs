// Optional worked examples and recall, using existing dated public evidence.
const topics=Object.freeze({
 money:{question:'Does a projected surplus tell you how much money is in the bank?',example:'The adopted County General Fund projects $2,249,090 more revenue than spending. That compares two budget figures, not cash on hand.',answer:'No. Check the adopted budget for planned amounts, and audited statements or actuals for money received and spent.',href:'/v2/research/county-budget-recovery-2026.html#ye-county-budget',label:'Read the budget figures and original source'},
 governance:{question:'What record would you look for before saying that a veto had been overridden?',example:'The Project Falcon ordinance shows that the mayor signed a veto. It does not establish what the council did afterward.',answer:'Look for the later council action and its official vote or signed record. Do not infer an override from the original veto.',href:'/v2/now.html#ye-falcon',label:'Read the Falcon status and signed disapproval'},
 help:{question:'When a directory lists a pantry, what should you check before traveling?',example:'A provider can be listed even while it is not accepting new applications or when holiday hours differ.',answer:'Check the provider’s own notice for hours, intake limits and appointments. Use a referral service if the first option is not available.',href:'/v2/community-resources.html#food-before-you-go',label:'See the current food referral guidance'}
});
export function readingPractice(topic){
 const item=Object.hasOwn(topics,topic)?topics[topic]:null;
 if(!item)return '';
 return `<aside class="ke-reading-practice"><h3>Try it with a Pueblo example</h3><p>${item.example}</p><p><strong>Quick check:</strong> ${item.question}</p><details><summary>See the answer</summary><p>${item.answer}</p><p><a href="${item.href}">${item.label}</a></p></details></aside>`;
}
