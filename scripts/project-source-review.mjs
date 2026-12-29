/* Dated, narrow source reconciliation of five preserved public editions.
 * The original text and abstract remain separately identifiable. */
import {createHash} from 'node:crypto';
const sha=s=>createHash('sha256').update(s).digest('hex');
export const sourceReviewDate='2026-12-28';
export const sourceReviews={
 'paper:canonical-csac-2027':{
 finding:'On November 3 the City reported 46 nonprofit requests totaling about $2.2 million for 2027, and described the County withdrawal announcement and proposed City support. These are dated requests and positions, not awards, payment or service availability.',
 review:'The earlier September application list recorded $2,203,865 in requested funding. The original September link now displays the City’s not-found page; the November 3 statement corroborates the rounded amount and count. The City described a proposed $490,000 allocation and a separate reported $465,500 reimbursement for the 2026 cycle. Do not combine the figures or assume that recommendations or appropriations establish actual payments.',
 options:'For immediate help use a service provider’s current eligibility and hours or dial 211 for an alternative referral. For financial accountability, start with the working November statement, the City’s CSAC program or application-and-review process page, and obtain the actual adopted budget, recommendations, agreements and payment records for the relevant calendar year.',
 limits:'December 28 direct check: the November 3 statement and the official CSAC program and application pages opened; the September announcement returned the City’s not-found screen. Its historical identity and exact prior reported value are preserved; the precise list was not freshly retrieved or independently validated. Current individual awards, payments and capacity are not established.',
 sources:[{title:'City — November 3 statement (directly checked December 28; rounded request total)',url:'https://www.pueblo.us/m/newsflash/Home/Detail/5027'},{title:'City CSAC commission — current official records route',url:'https://www.pueblo.us/140/Community-Services-Advisory-Commission'},{title:'City CSAC application and review process',url:'https://www.pueblo.us/2695/CSAC-Application-Process'},{title:'Historical September 1 application announcement — unavailable December 28; preserved citation',url:'https://www.pueblo.us/m/newsflash/home/detail/4996'}],
 related:[{id:'paper:living-nonprofit',title:'Nonprofit funding and local service continuity'},{id:'paper:living-county-fiscal',title:'County fiscal recovery and essential services'}]
 },
 'paper:living-extra-creative-future':{
  finding:'Pueblo has real arts and studio programs, but the Creative Suite described in this earlier reading is a concept, not a service you can buy or use today. Start with the local organizations already offering space, learning and community arts; then decide whether a new service would fill a documented gap.',
  review:'Artists, students and small businesses may need space, supplies, training, connections or places to share their work. The Pueblo Arts Alliance describes the Creative Corridor across Main, Union and Mesa Junction and a shared studio program. These provide concrete examples of how people can connect to an existing arts network. They are not proof that every opportunity is affordable or open.',
  options:'First identify what you need: workspace, classes, public art, selling your work or learning about local history. Use the program pages to contact the organization directly about schedules, costs, access and eligibility. If it cannot help, ask it about other local arts organizations or use the related Creative Pueblo research for additional options.',
  limits:'The proposed Q Pueblo Creative Suite remains a concept. No affiliation, launch, paid service, sales, job creation or investment return has been established. Do not confuse a provider description with a measured outcome.',
  sources:[{title:'Pueblo Arts Alliance — Creative Corridor',url:'https://puebloarts.org/pueblo-creative-corridor/'},{title:'Pueblo Arts Alliance — studios',url:'https://puebloarts.org/programs/art-alliance-studios/'}],
  related:[{id:'paper:creative-pueblo-2026-12-28',title:'Creative access and public-art accountability'}]},
 'paper:living-chapter-children-museum':{
  finding:'The Buell Children’s Museum is part of the Sangre de Cristo Arts Center. Its interactive arts and science activities offer families a way to explore ideas through play. Check the museum’s current visit information before going; official pages reviewed give differing hours.',
  review:'The operator describes interactive exhibits and STEAM learning, meaning science, technology, engineering, art and mathematics. These activities can encourage observation and questions: a child can change one part of a design, see what happens and explain why. This is a learning opportunity, not a measured improvement in every child’s learning. The original regional research also examines ownership and funding at the parent Arts Center level.',
  options:'Read the museum page for activities. Use the ticket and safety page to verify current hours, cost, accessibility and rules with the Arts Center; ask about accommodations or lower-cost opportunities if needed. If a museum visit is not practical, explore the related regional arts and culture research rather than assuming one facility fits every family.',
  limits:'The parent organization’s finances cannot establish a separate museum budget. The original A2 nonprofit filing pointer is retained but its full filings were not reverified. Attendance, grant allocation, accreditation and learning outcomes are not independently established by this review.',
  sources:[{title:'Buell Children’s Museum — official exhibits',url:'https://sdc-arts.org/buell-childrens-museum'},{title:'Arts Center — original source A1 and institutional description',url:'https://sdc-arts.org/about-arts-center'},{title:'Arts Center — tickets and safety; confirm hours',url:'https://sdc-arts.org/tickets-safety'},{title:'Original A2 — parent nonprofit filings pointer (not reverified)',url:'https://projects.propublica.org/nonprofits/organizations/840624551'}],
  related:[{id:'paper:living-museums',title:'Museums and culture — regional research'}]},
 'paper:living-chapter-nature-center':{
  finding:'The Nature & Wildlife Discovery Center connects Pueblo’s river environment with outdoor learning. The operator reports that program and administration operations moved to its River Campus after a fire. Check the current location and program details before planning your visit.',
  review:'The organization describes environmental education, outdoor recreation and wildlife rehabilitation following a 2018 merger. A river visit can help people observe habitat, water and seasonal change without disturbing wildlife. Different campuses and activities may have different access rules. The operator describes public access to the River Campus, but a program or guided activity may have separate terms.',
  options:'Check the official locations and plan-your-visit pages, then contact the organization about current hours, accessible routes, costs, weather and program availability. Observe wildlife from a safe distance. If one site or activity is unavailable, check another suitable public recreation location through the regional research.',
  limits:'Relocation is the operator’s report. This review does not establish recovery spending, future reopenings, grant payments, attendance, or the effectiveness of rehabilitation. Confirm the specific program before travelling.',
  sources:[{title:'Nature & Wildlife Discovery Center — original source N1 and history',url:'https://www.hikeandlearn.org/about'},{title:'Nature & Wildlife Discovery Center — plan your visit',url:'https://www.hikeandlearn.org/plan-your-visit'},{title:'Nature & Wildlife Discovery Center — locations',url:'https://www.hikeandlearn.org/locations'}],
  related:[{id:'paper:living-museums',title:'Museums and culture — regional research'},{id:'paper:pueblo-living-heritage-2026-12-03',title:'Pueblo living heritage and historical atlas'}]},
 'paper:living-chapter-college-careers':{
  finding:'AI can support study and job preparation without doing the thinking for the learner. Pueblo Community College describes career services and its October 2, 2026 SoCO-AI conference; that conference is a historical example, not an upcoming event.',
  review:'A useful learning process starts with what you already know. Solve a problem or draft a resume first, then use AI to suggest improvements. Verify the facts, compare the advice with a trusted source and explain your own reasoning. UNESCO’s student competency framework distinguishes human-centered judgment, ethics, AI techniques and design; it offers a progression rather than a requirement to use one tool. PCC’s career services describes practical counseling, job search and interview support.',
  options:'For course work, check the instructor’s policy and use approved tools only. For employment, use PCC career services to find the appropriate help and verify current eligibility. If AI access is unavailable, use the same practice steps with a teacher, mentor, library or original sources. Never submit private student records or copy AI-generated claims without verifying them.',
  limits:'A conference listing, framework and career-service description do not establish improved grades, a certification, job placement or guaranteed access. They are evidence of available approaches and reported institutional activity, not outcomes.',
  sources:[{title:'Pueblo Community College — SoCO-AI conference, October 2, 2026',url:'https://pueblocc.edu/SoCO-AI'},{title:'Pueblo Community College — career services',url:'https://pueblocc.edu/career-services'},{title:'UNESCO — AI competency framework for students',url:'https://www.unesco.org/en/articles/ai-competency-framework-students'}],
  related:[{id:'paper:civic-learning-empowerment-2026',title:'From information to agency: civic learning and empowerment'}]},
 'paper:living-chapter-ai-families':{
  finding:'Families can learn about AI together without giving an AI system a child’s name, school, location or private information. Start with a book, a drawing or a familiar question and compare the AI answer with something you can check.',
  review:'UNESCO’s framework describes human-centered judgment, ethics, AI tools and design across three progression levels. An adult can help a child ask what an AI answer means, what might be wrong and where the original information came from. Pueblo City-County Library District’s September announcement describes a staff AI initiative and future patron rollout; it is not proof that every family currently has access.',
  options:'Try a simple offline activity first: make a guess, observe, compare and explain. If an adult chooses an age-appropriate AI tool, avoid personal images and details, check the service’s age and privacy rules and stop when the child is uncomfortable. Ask the library about current learning programs or use books, educators and museum resources as alternatives.',
  limits:'A framework or announcement is not proof of developmental benefit, local public access or individual ability. AI is optional, adult guidance matters, and the child’s agency and privacy come first.',
  sources:[{title:'UNESCO — AI competency framework for students',url:'https://www.unesco.org/en/articles/ai-competency-framework-students'},{title:'PCCLD — September announcement; future patron rollout is not confirmed',url:'https://www.pueblolibrary.org/sites/default/files/2026-09/pccld_partners_with_boodlebox.pdf'},{title:'Pueblo City-County Library District — current programs and contacts',url:'https://www.pueblolibrary.org/'}],
  related:[{id:'paper:library-ai-governed-intelligence',title:'Governed intelligence as regional infrastructure'},{id:'paper:civic-learning-empowerment-2026',title:'From information to agency: civic learning and empowerment'}]}
};
// December 28 direct source review: exact original public edition is retained.
const nextReviews={
'paper:living-air-service':{
 finding:'Pueblo’s existing federally supported airline term ends March 31, 2027. Six airlines expressed interest in the next term, according to the City’s December 14 notice. The December 15 open-house date has passed; a federal selection for the next term was not verified as of December 28.',
 review:'An airline proposal is a choice, not a scheduled flight. The City reported options ranging from frequent smaller flights to Denver to larger aircraft and different connecting cities. The current federal order provides twelve weekly round trips to Denver and sets annual support at $6,836,498 in its second year. That is a contract rate, not actual cash paid. Comparing bids means weighing travel time, connection reliability, total fares and baggage costs, accessibility and passenger demand as well as subsidy.',
 options:'If you are planning travel now, check the airport and current airline directly for actual flights and connections. For the next-term decision, read the City’s open-house notice and ask airport staff at airportinfo@pueblo.us whether additional feedback is accepted. The federal docket is the official place to look for a selection order. If a flight does not fit, compare other airports or ground transportation without treating any future route offer as confirmed.',
 limits:'The official City notice confirms the planned December 15 event and applicant list, not turnout, a selected carrier or an awarded amount. The federal source verifies the 2025–2027 order. The direct docket page did not open during this review, so a later award or comment deadline is not authenticated. The original November reading remains a historical snapshot.',
 sources:[{title:'City of Pueblo — December 14 EAS open-house announcement',url:'https://www.pueblo.us/m/newsflash/Home/Detail/5051'},{title:'U.S. DOT Order 2025-3-7 — contract term and rate',url:'https://downloads.regulations.gov/DOT-OST-1999-6589-0206/attachment_1.pdf'},{title:'Federal EAS docket — check for a new selection; direct access not confirmed',url:'https://www.regulations.gov/docket/DOT-OST-1999-6589'}],
 related:[{id:'paper:pueblo-airport-hangar-2026-11-26',title:'Pueblo Memorial Airport — leases and the wider regional aviation system'}]
},
'paper:living-nonprofit':{
 finding:'Local nonprofit funding affects access to food, housing, childcare and other community services. The City reported in November that County funding would end for the 2027 joint grant cycle. The $490,000 City proposal and the older $465,500 reimbursement report are different financial matters; neither establishes an individual organization’s current payment.',
 review:'The historical September announcement listed 46 requests totaling $2,203,865, not awards. Its original web page now returns the City’s not-found screen. The live November 3 City statement corroborates 46 requests totaling approximately $2.2 million, not the exact total or individual awards. It said the City had been advancing some 2026 payments while waiting for the County’s share. It also described $490,000 as a proposed 2027 City allocation, subject to final approval. Comparing those amounts helps explain a potential funding gap, but it cannot show which services are reduced. An application, a recommendation, a signed grant and a paid invoice are different stages.',
 options:'If you need help, start with the service provider’s actual eligibility and hours, not its grant application. If it cannot help, ask 211 for another local referral. Organizations or residents tracking funding can check the City’s CSAC records, approved budget, grant agreements and payment reports; the related grant research helps identify the original program and its decision stages.',
 limits:'The November 3 City statement and CSAC program and application pages were directly opened on December 28. The September 1 announcement returned the City’s actual not-found page; its historical citation is retained. The corroborating November statement gives a rounded total only; the exact earlier list and individual requested amounts require original record recovery. Final organization-level grants, reimbursement balance, current availability and actual service reductions have not been established. Do not read a funding request as an assurance that help is available or withdrawn.',
 sources:[{title:'City of Pueblo — November 3 CSAC funding statement',url:'https://www.pueblo.us/m/newsflash/Home/Detail/5027'},{title:'City CSAC program and public records — directly checked December 28',url:'https://www.pueblo.us/140/Community-Services-Advisory-Commission'},{title:'City CSAC application and review process — directly checked December 28',url:'https://www.pueblo.us/2695/CSAC-Application-Process'},{title:'Historical City September 1 announcement — unavailable December 28 (preserved citation)',url:'https://www.pueblo.us/m/newsflash/home/detail/4996'}],
 related:[{id:'paper:canonical-csac-2027',title:'2027 nonprofit grant requests and proposed support'},{id:'paper:living-county-fiscal',title:'County fiscal recovery and essential services'}]
},
'paper:living-county-fiscal':{
 finding:'Pueblo County now publishes its adopted 2027 budget alongside earlier proposals. The November model in this paper shows what was being considered, not the final authorized amounts or how a particular service is operating today.',
 review:'A household can see a budget as a plan for where money will come from and what it may pay for. County funds work similarly but have different legal purposes. Capital projects and one-time grants cannot automatically cover recurring services such as staffing. The original analysis considered a proposed surplus and reductions. The official adopted-budget directory now provides the newer document; compare the corresponding fund and department before carrying an old proposal figure into 2027.',
 options:'Use the official adopted-budget directory for the plan, then the County’s financial reporting and subsequent board records for changes, actual spending or outcomes. For help with a service, contact that service directly; a budget reduction does not tell you whether an appointment or assistance is available today. The related fiscal readings explain why budget authorization, spending and service outcomes need separate evidence.',
 limits:'The County’s official directory lists the adopted budget, but the exact adopted PDF did not open through this source check. The original November numerical model is preserved as a historical analysis, not a fresh validation of final line items, future financial health or the quality of services.',
 sources:[{title:'Pueblo County — 2027 adopted budget and earlier proposals',url:'https://pueblocounty.gov/budget-and-finance-department/2027-budget'},{title:'Pueblo County — OpenGov financial reporting; indexed, direct access not confirmed',url:'https://www.pueblocounty.gov/budget-and-finance-department/opengov'}],
 related:[{id:'paper:canonical-county-budget-2027',title:'County 2027 budget proposal reading — historical'},{id:'paper:county-budget-recovery-2026',title:'County budget recovery and essential service research'}]
},
'paper:living-energy-rates':{
 finding:'Black Hills Electric has asked Colorado regulators for $26.7 million more in yearly revenue. It is a request, not an approved change to your bill. The next announced public-comment session is online January 19, 2027, from 5 to 7 p.m.; a decision is expected in the second quarter.',
 review:'Utility bills combine different charges, and a total revenue request does not translate into the same dollar increase for every household. The regulator must consider the rate proposal. The City’s November notice identifies case 26AL-0232E and says these public-comment sessions are not decision hearings. The two December hearing dates have passed. Compare the current bill, the proposed tariff and eventual written decision before treating any scenario as a real bill.',
 options:'If you want to comment, use the regulator’s public-comment form or contact dora_puc_comments@state.co.us or 303-869-3490 and include the case number. Check the regulator’s current hearing instructions before joining. If you cannot afford a bill now, contact the utility about payment options and use the local energy-assistance information; comments on the rate case are not an application for help.',
 limits:'The amount and scheduled hearing are from the City-hosted PUC notice. The eventual approved amount, effective dates, individual household impact and affordability-program eligibility are not established here. The January date is scheduled, not a guarantee that it will occur unchanged.',
 sources:[{title:'City-hosted Colorado PUC notice — proposed rate and comment dates',url:'https://www.pueblo.us/m/newsflash/Home/Detail/5034'},{title:'Colorado PUC — electric rate cases',url:'https://puc.colorado.gov/electric-rate-cases'},{title:'Colorado PUC — public comment; direct access not confirmed',url:'https://puc.colorado.gov/comments'}],
 related:[{id:'paper:black-hills-energy-2026-12-04',title:'Black Hills electricity rates and Pueblo’s energy future'}]
},
'paper:living-gap-help-3':{
 finding:'A grandparent or other non-parent caregiver in Pueblo County can start with Catholic Charities kinship navigation at 719-601-6008. For a child-welfare placement or formal kinship-care question, Pueblo County lists 719-583-6359. These are different pathways; neither contact alone determines eligibility or legal authority.',
 review:'Imagine a relative suddenly becoming responsible for a child. Housing, food, childcare, school, transportation and medical appointments may all become urgent at once. Catholic Charities says its navigation team works with caregivers on family goals, resource referrals and agency communication; this is support, not custody, clinical care or a court decision. The County separately describes certified kinship foster care as well as non-certified kinship care, with distinct requirements and possible benefits. Those requirements should not be applied to every informal family arrangement as if they were the same.',
 options:'Call the kinship navigation program or use its official contact form to ask what information is needed, whether there is a wait and what help is available. If there is an open child-welfare case or questions about a placement, contact the county kinship staff at the published number. If the first contact does not meet the need, ask about relevant food, housing, benefits or legal-assistance resources. For immediate danger or a medical emergency, call 911; for general resource referrals, call 211.',
 limits:'Provider-published phone and program descriptions reviewed December 28; not a direct appointment, wait-time, eligibility or funding confirmation. The federal Kinnected profile could not be opened in this pass and remains an original reference. Do not share a child’s name or private case details in a public Q Pueblo question. The original October report’s numerical claims remain unverified.',
 sources:[{title:'Catholic Charities — Pueblo County kinship navigation and direct contact',url:'https://www.ccsoco.org/kinship'},{title:'Pueblo County — certified and non-certified kinship care requirements',url:'https://www.pueblocounty.gov/human-services-department/foster-care-and-adoption'},{title:'Original Colorado Kinnected federal program profile (not directly rechecked)',url:'https://preventionservices.acf.hhs.gov/programs/1017/show'}],
 related:[{id:'paper:living-gap-social-1',title:'Grandparents raising grandchildren — caregiver continuity'},{id:'paper:living-gap-healthcare-2',title:'Health coverage and actual access'}]
},
'paper:living-gap-social-1':{
 finding:'Family caregiving can include informal arrangements as well as formal child-welfare placements. Pueblo County publishes separate certified and non-certified kinship-care pathways, while Catholic Charities offers support navigation for local non-parent caregivers. The safest first step is to identify which arrangement applies before assuming authority or benefits.',
 review:'Consider a grandparent who needs to enroll a child in school or arrange a doctor visit. A school or clinic may need different records depending on the arrangement. The county’s non-certified kinship page describes an evaluation, application, home-safety and background review, and lists possible child-only assistance and Medicaid under specified circumstances. Those are not universal entitlements or legal findings for a particular family. A caregiver can keep a private continuity list of contacts, school information, dates and backup arrangements; do not put personal records on a public site.',
 options:'For everyday support call Catholic Charities kinship navigation at 719-601-6008. For formal kinship questions call the county’s published contact 719-583-6359. Ask the school and healthcare provider separately what documentation they require. If the family needs a legal determination or benefits decision, use the qualified official pathway rather than relying on an online description. If one service cannot help, ask the navigator for another option and call 211 for broader referrals.',
 limits:'No individual child-welfare determination, benefits eligibility, school enrollment, court order or waiting time confirmed. County descriptions cover the particular pathways described by the county; an informal relative placement can be different. Original unverified child and caregiver counts are deliberately not republished.',
 sources:[{title:'Pueblo County — kinship foster care and non-certified kinship care',url:'https://www.pueblocounty.gov/human-services-department/foster-care-and-adoption'},{title:'Catholic Charities — kinship support in Pueblo County',url:'https://www.ccsoco.org/kinship'}],
 related:[{id:'paper:living-gap-help-3',title:'Kinship caregivers — how to find support'},{id:'paper:living-gap-healthcare-2',title:'Health coverage and actual access'}]
},
'paper:living-gap-healthcare-2':{
 finding:'Colorado’s official marketplace says 2027 open enrollment runs through January 15, with February 1 coverage for people enrolling after December 15. Health First Colorado is a separate public insurance program with an application pathway by internet, phone, mail or in person. Coverage and actual care remain separate steps.',
 review:'A family may have insurance and still face costs, an unavailable appointment or transportation problems. First find out whether a coverage application, an existing plan, or a medical appointment is the real barrier. Colorado’s marketplace reported its December 15 deadline for January 1 coverage and encouraged people whose plans are not renewed to actively compare alternatives. It is not an instruction that every resident must enroll in a marketplace plan. Public coverage is determined separately by the proper authority.',
 options:'If you need Health First Colorado, use PEAK from the official application page, call 1-800-221-3943 or use a paper application or local county assistance. For marketplace plans or expert enrollment help, call 855-752-6749 or visit Connect for Health Colorado. After selecting or receiving coverage, confirm the network, appointment, cost and transportation directly with the provider or plan. Ask about language or disability accommodations; if the first route is unavailable, use the other official assistance options without assuming eligibility carries over.',
 limits:'The December 10 official marketplace release and state application page were read December 28. Enrollment periods, special enrollment, start dates and eligibility depend on circumstances. No personal coverage, subsidy, benefit, network availability, premium or appointment is established. This is a dated guidance update, not advice to change anyone’s insurance.',
 sources:[{title:'Official Colorado marketplace — December 10 announcement and Jan 15 enrollment deadline',url:'https://connectforhealthco.com/dec-15-is-the-final-day-to-enroll/'},{title:'Health First Colorado — apply online, by phone, mail or in person',url:'https://www.healthfirstcolorado.gov/apply-now/'},{title:'Colorado marketplace — new-customer guidance and expert help',url:'https://connectforhealthco.com/new-customers/'},{title:'Pueblo County — community health assessment methodology',url:'https://www.pueblocounty.gov/public-health-department/community-health-assessment'}],
 related:[{id:'paper:living-gap-healthcare-4',title:'Behavioral health — referral and actual access'},{id:'paper:living-gap-help-3',title:'Kinship caregivers — local navigation'}]
},
'paper:living-gap-healthcare-4':{
 finding:'For immediate emotional, mental-health or substance-use support, call or text 988; call 911 for immediate danger or medical emergencies. Health Solutions lists a 24-hour emergency evaluation service at 1302 Chinook Lane in Pueblo, 719-545-2746. A directory, referral or insurance card does not establish treatment availability or outcome.',
 review:'Pueblo’s 2024 joint health assessment identified mental health and risky behaviors among its priorities. The local public-health department provides education and resource navigation, not clinical treatment. Colorado consolidated its former crisis line into 988 in July 2025 and announced the older website redirects starting June 2026; older directories may still list the former number. That is a reason to lead with the current 988 route rather than infer that the older listing is an independent backup. Health Solutions describes emergency evaluations without appointments; clinicians determine the appropriate care. It also describes mobile evaluation for people unable to reach its office.',
 options:'Call or text 988 for immediate support; use the state’s website for current walk-in options. In an emergency call 911. If you can safely reach the local crisis facility, use the published direct Health Solutions route; call ahead if you need accessibility or transportation information. For routine follow-up, ask the provider and insurance plan how referrals and appointments are scheduled, what services are covered and whether another provider can help if an appointment is unavailable. A resource directory is not a live intake line; do not enter sensitive medical details in Q Pueblo.',
 limits:'Official provider and state descriptions checked December 28. No call or clinical assessment was performed; real-time capacity, cost, wait times, eligibility and outcomes are not verified. No diagnosis or treatment recommendation. The original cohort calculation remains illustrative; failed contact or delayed care cannot be inferred from a missing visit record.',
 sources:[{title:'988 Colorado — consolidation and current crisis pathways',url:'https://www.988colorado.com/en/colorado-crisis-services'},{title:'Health Solutions — emergency evaluation, local location and phone',url:'https://www.health.solutions/services/emergency-crisis-services/'},{title:'Pueblo County — mental health resources, not a treatment provider',url:'https://www.pueblocounty.gov/public-health-department/mental-health'},{title:'Pueblo County — 2024 joint health assessment',url:'https://www.pueblocounty.gov/public-health-department/community-health-assessment'}],
 related:[{id:'paper:living-gap-healthcare-2',title:'Health coverage — enrollment is not completed care'},{id:'paper:living-gap-social-1',title:'Caregiver continuity and family support'}]
}
};

const nextHistoryReviews={
'paper:living-chapter-four-towns':{
finding:'Pueblo did not become its present city in one step. Three municipalities consolidated in April 1886, and Bessemer joined in 1894. The 2014 State of the City Brief quotes the explanatory notes of the 1908 city ordinance collection, giving a documented timeline rather than a single founding date.',
review:'Imagine crossing the Arkansas River in the 1880s and moving from one municipal government into another. Locally named settlements developed separately: Pueblo incorporated in 1870, South Pueblo in 1873, Central Pueblo in 1882 and Bessemer in July 1886. The official city brief records a March 1886 vote and April consolidation of the first three, followed by Bessemer annexation in 1894. The cultural resource inventory explains how the arrival of the railroad in 1872 and industrial development shaped later growth. Municipal boundaries, shared community identity and legal authority are different concepts; present-day city and county boundaries cannot be projected back onto those towns.',
options:'Start with page 6 of the 2014 City of Pueblo State of the City Brief. Read the federal Preserve America summary for a broader introduction and the city cultural-resources inventory for the built environment. For a family or house history, consult the historic neighborhood guide and local library. If the first record is missing, ask the library or historic preservation office about archival maps or the original ordinance collection.',
limits:'The dates are recovered from a later official city brief citing 1908 explanatory notes. The original municipal incorporation instruments and election tallies were not inspected; the federal profile is a historical designation account, not a current population or economic measure. The modern town boundaries and governance are not inferred from it.',
sources:[{title:'City of Pueblo — 2014 State of the City Brief, page 6 (1908 ordinance history)',url:'https://www.pueblo.us/ArchiveCenter/ViewFile/Item/1102'},{title:'City cultural resource inventory, page 17 historical context',url:'https://www.pueblo.us/DocumentCenter/View/26829/Pueblo-Inventory-of-Cultural-Resources'},{title:'Advisory Council on Historic Preservation — Pueblo designation profile',url:'https://www.achp.gov/preserve-america/community/pueblo-colorado'}],
related:[{id:'paper:living-chapter-trading-post',title:'El Pueblo trading post and the borderlands'},{id:'paper:living-chapter-historic-neighborhoods',title:'Historic neighborhoods and homes'},{id:'paper:living-chapter-rail-state-fair',title:'Railroads and the State Fair'}]
},
'paper:living-chapter-trading-post':{
finding:'El Pueblo was a trading settlement established in 1842 along what was then the United States–Mexico border. History Colorado identifies the museum’s adobe trading post as a modern recreation, not the surviving original building; the federal preservation profile documents a later archaeological excavation.',
review:'Picture people exchanging food, supplies, skills and stories along a river that also divided jurisdictions. A border can move while the people who live alongside it remain. An indexed description of History Colorado’s Borderlands exhibit identifies diverse communities, women in trade and changing territories. The full exhibit page could not be opened in this review. The trading post is one era of a much longer Indigenous and regional history, not the beginning of human life in the area. Material remains, historic records and museum interpretation provide different kinds of evidence. The federal preservation account dates the start of the archaeological search to 1988, and says partial remains were located downtown. The adobe setting visitors see is explicitly a reconstruction of part of the earlier post.',
options:'Start with History Colorado’s explanation of the recreated trading post and the Borderlands exhibit. Use the federal preservation profile for the archaeological timeline. If visiting, check the museum’s official date-selection page; its interactive calendar did not provide readable details in this review, so no date or booking is confirmed. If the first resource cannot answer a question, use the library’s local history collections or ask History Colorado about archaeological resources.',
limits:'The federal profile and museum reconstruction page support the stated historical context, not a comprehensive first-person account or excavation catalogue. The Borderlands exhibit is an indexed source lead; its full page was access-limited. The interactive visit calendar was also unreadable in this check. The full artifact catalogue and original excavation reports have not been examined. Museum interpretation and reconstructed rooms should not be presented as original structures. No exact admission, event or availability is confirmed.',
sources:[{title:'History Colorado — El Pueblo Trading Post reconstruction',url:'https://www.historycolorado.org/media/8439'},{title:'History Colorado — Borderlands of Southern Colorado (indexed lead)',url:'https://www.historycolorado.org/exhibit/borderlands-southern-colorado-santa-fe-trail'},{title:'Advisory Council on Historic Preservation — archaeology and regional history',url:'https://www.achp.gov/preserve-america/community/pueblo-colorado'},{title:'El Pueblo History Museum — official visit calendar (interactive)',url:'https://tickets-elpueblo.historycolorado.org/event/admission/calendar'}],
related:[{id:'paper:living-chapter-four-towns',title:'Four towns become Pueblo'},{id:'paper:living-chapter-historic-neighborhoods',title:'Historic neighborhoods and homes'}]
},
'paper:living-chapter-historic-neighborhoods':{
finding:'A property’s recorded owner, its residents and the history of the building can be different. Pueblo County offers property information and recorded documents; Historic Pueblo explains how directories, deeds and historic maps can be combined. The County warns that its online real estate archive is incomplete.',
review:'Suppose a family wants to know who lived in an old house and when it was built. A current parcel number helps locate a record, while property transfers document recorded ownership. A library directory may identify a resident who was a renter. An assessor’s year is a clue rather than conclusive evidence of construction. Historic Pueblo explains that older records may need manual research and directs readers to maps and local library collections. County Recording now announces that some documents are not digitized and provides an office contact for unavailable entries. A gap in one database should create a new research question, not a fabricated owner or date.',
options:'Use the county online services page to start with the assessor property search; for deeds use the official Recording page and its public records link. If a record is missing, contact Recording at 719-583-6507. For older directory and photo records use the Pueblo library genealogy and local-history listings or Historic Pueblo. The County announces a 1–2 p.m. daily Recording closure starting January 1, 2027; check its page before going. Ask about copies, access and possible fees first.',
limits:'The guides and official county notice were read December 28; the older Historic Pueblo guidance may describe prior archive practices. No specific property, ownership dispute, resident identity, title opinion or eligibility for landmark protections has been determined. Do not submit personal addresses or documents to a public Q Pueblo form.',
sources:[{title:'Historic Pueblo — researching your home',url:'https://www.historicpueblo.org/historic-places/how-to-research-your-home'},{title:'Pueblo County — online property services',url:'https://www.pueblocounty.gov/online-services'},{title:'Pueblo County — Recording and archival limitations',url:'https://pueblocounty.gov/clerk-and-recorder-department/recording'},{title:'Pueblo City-County Library — genealogy and local archives',url:'https://www.pueblolibrary.org/taxonomy/term/10009'}],
related:[{id:'paper:living-chapter-four-towns',title:'Four towns become Pueblo'},{id:'paper:living-chapter-trading-post',title:'El Pueblo trading post'}]
},
'paper:living-chapter-rail-state-fair':{
finding:'Two important Pueblo milestones occurred in 1872: the railroad reached Pueblo and the agricultural association held the first Colorado State Fair on October 9. The fair’s later incorporation, moving grounds and state support show that an institution can evolve while its public purpose continues.',
review:'Imagine how different a regional agricultural market becomes when rail travel connects farmers, workers and visitors to a broader network. The city historic inventory links the Denver & Rio Grande Railroad to early local industry. The fair’s own history reports that the first event was organized by the Southern Colorado Agricultural and Industrial Association; incorporation followed in 1886, with later moves before its present site and state funding starting in 1903. The rail and fair stories overlap in date, but two events happening in the same year does not by itself prove one caused the other. Modern tourism, employment and public spending impacts need separate research.',
options:'Read the fair’s own history and compare it with the City of Pueblo cultural resources inventory. The fair website links to its current event calendar, education and competitions; verify admission and scheduling directly before visiting. For more history, use the local library and Historic Pueblo. If the original record is missing, preserve the stated source and ask what contemporary documents might substantiate it.',
limits:'The fair’s institutional timeline and official city inventory were read on December 28. Original incorporation papers, railway records, historical accounts and modern economic impacts remain unverified here. The fair site’s narrative gives historical financial figures; no modern fiscal return or audited value is inferred.',
sources:[{title:'Colorado State Fair — official history and current visitor links',url:'https://coloradostatefair.com/about/history/'},{title:'City cultural resource inventory, page 17 — Pueblo railroad and industry context',url:'https://www.pueblo.us/DocumentCenter/View/26829/Pueblo-Inventory-of-Cultural-Resources'},{title:'City of Pueblo — historical overview',url:'https://www.pueblo.us/119/History-of-Pueblo'}],
related:[{id:'paper:living-chapter-four-towns',title:'Four towns become Pueblo'},{id:'paper:living-chapter-historic-neighborhoods',title:'Historic neighborhoods and homes'}]
}
};

const natureLaborReviews={
'paper:living-chapter-prairie-pollinators':{
finding:'A prairie may look brown in winter but it supports many living relationships. Pueblo Zoo explains the shortgrass prairie and how pollination helps flowering plants reproduce. Pueblo County Extension offers local guidance on water-wise native plants and habitat. You can help with the space you already have, even without a large garden.',
review:'Imagine a small flower patch in a dry Pueblo yard. When a bee, moth or another pollinator moves pollen between the parts of flowers, it can help seed and fruit production. Different animals use different flowers, and plants bloom at different times. Pueblo County Extension recommends choosing a succession of locally appropriate native plants, including dry-site choices, and leaving suitable nesting habitat where practical. Water-wise planting can reduce demand relative to thirsty alternatives, but the actual savings depend on the site and irrigation. The prairie is not an empty space waiting for development: its relationships include plants, soil, wildlife and people. A neighborhood observation is a useful starting point, not a complete biodiversity survey.',
options:'Start with the zoo’s prairie and pollination pages, then use Pueblo County Extension’s seasonal plant guide to choose plants for your own light, soil, space and water conditions. If you rent or cannot garden, observe pollinators in a permitted public space, draw a seasonal record or use the linked learning material at home. Ask the Extension horticulture office for guidance if you cannot identify a plant or are unsure whether it is appropriate. Do not collect wild plants or disturb nests.',
limits:'The reviewed sources are educational guidance, not a new Pueblo pollinator census. The original reference identifies this region with a shortgrass prairie ecoregion; the zoo’s readable prairie page confirms the Colorado shortgrass prairie but is not a boundary map. No current abundance, specific garden suitability, water savings or measured conservation outcome is established.',
sources:[{title:'Pueblo Zoo — local ecology and learning entrances',url:'https://www.pueblozoo.org/local-ecology'},{title:'Pueblo Zoo — Colorado shortgrass prairie',url:'https://www.pueblozoo.org/prairies'},{title:'Pueblo Zoo — pollination',url:'https://www.pueblozoo.org/pollination'},{title:'CSU Pueblo County Extension — low-water native plants',url:'https://pueblo.extension.colostate.edu/low-water-native-plants-for-pollinators/'},{title:'CSU Pueblo County Extension — creating a pollinator habitat',url:'https://pueblo.extension.colostate.edu/creating-pollinator-habitat-in-your-garden/'}],
related:[{id:'paper:living-chapter-wetland-habitats',title:'River and wetland habitats'},{id:'paper:living-chapter-nature-center',title:'Outdoor learning at Nature & Wildlife Discovery Center'}]
},
'paper:living-chapter-wetland-habitats':{
finding:'Water shapes the landscape around Pueblo. Colorado Parks and Wildlife identifies river-edge and wetland habitats, grasslands and pinyon-juniper woodland at Lake Pueblo. The federal Wetlands Mapper helps people explore mapped wetland types and areas, but it is not a property survey, a species census or a legal determination.',
review:'Walk in your imagination from a dry grassland toward a river, and the plants and soil conditions may change. The wetter area can support a different mix of plants and animals. Some wetlands can slow water, store sediment and offer wildlife habitat, but every site is different. Colorado Parks and Wildlife lists the habitat categories for Lake Pueblo State Park. The U.S. Fish and Wildlife Service maps wetlands from available imagery and other records under a biological classification. Those map boundaries are useful for learning and planning questions; they do not decide whether a particular parcel is legally protected or how much water is available.',
options:'For a park visit, use Colorado Parks and Wildlife’s Lake Pueblo page to check current alerts, permitted activities, accessible routes and rules. For a map-based lesson, compare the federal Wetlands Mapper with a general watershed map and note the date and scale. If a map is missing information or you cannot visit, review Q Pueblo’s related water reading. For land disturbance or a suspected environmental issue, ask the responsible park or land manager and, for regulatory questions, the authority identified by the federal mapper; do not rely on a map or try to enter private land.',
limits:'Habitat descriptions are not measurements of present water quality, flood protection, population size or seasonal access. Wetland maps can be incomplete or outdated; the mapper explicitly distinguishes biological mapping from regulatory jurisdiction. No site-specific field survey, permitting advice or present wildlife location is given.',
sources:[{title:'Colorado Parks and Wildlife — Lake Pueblo State Park, habitats and visitor information',url:'https://cpw.state.co.us/state-parks/lake-pueblo-state-park'},{title:'U.S. Fish and Wildlife Service — Wetlands Mapper and data limitations',url:'https://www.fws.gov/program/national-wetlands-inventory/wetlands-mapper'}],
related:[{id:'paper:living-chapter-prairie-pollinators',title:'Prairie and pollinators'},{id:'paper:living-water-drought',title:'Water security through 2031'},{id:'paper:living-chapter-nature-center',title:'Nature & Wildlife Discovery Center'}]
},
'paper:living-chapter-workers-families':{
finding:'Pueblo’s history belongs to the people who lived it as well as its large institutions. The Pueblo Historical Society’s Edward Broadhead Library holds city directories, newspapers, maps, photographs and oral histories. The Steelworks Archives preserves employment and family-history records and has a separate oral-history program.',
review:'Suppose a family remembers that a grandparent worked in Pueblo’s mill or lived in Bessemer, but not the exact year. A city directory might place the family at a particular address; a newspaper may give wider context; an employment record may help identify the period of work. A recollection explains what the experience meant to a person. These sources can disagree or be incomplete: a directory may omit a renter, relatives may remember dates differently, and many records remain undigitized. Start with the information you already have and distinguish an original record from a family story, a later interpretation and an unanswered question. Preserve consent and personal privacy, particularly for recent records.',
options:'Start with the Historical Society library catalog or ask its staff about accessible research materials. If the question concerns CF&I, see the Steelworks genealogy service and its oral-history program. For research appointments, confirm current hours, fees and permissions directly with the archive before travelling or requesting material; the Society’s own page describes free public library access. If no record is found, try an older directory, newspaper, family-approved oral history or local library rather than guessing. Share or publish someone’s personal story or photograph only with appropriate permission.',
limits:'The institutions describe their own collections and access policies. No individual employment, identity or family record was examined. Steelworks restricts recent employee records and charges some research fees even if results are not found. Published collection counts, individual access and interview availability are not independently confirmed. Archival ownership and permission to publish are separate.',
sources:[{title:'Pueblo Historical Society — Edward Broadhead Library, catalog and research materials',url:'https://pueblohistory.org/library/'},{title:'Steelworks Center — historical collection overview',url:'https://www.steelworks.us/education/history/'},{title:'Steelworks Archives — records and genealogy; privacy conditions',url:'https://www.steelworks.us/services/records-genealogy/'},{title:'Steelworks Archives — oral history',url:'https://www.steelworks.us/archives/oral-history/'},{title:'Steelworks Archives — appointment, fees and copyright policy',url:'https://www.steelworks.us/archives/services-policies/'}],
related:[{id:'paper:living-chapter-industry-labor',title:'Industry, migration and workers'},{id:'paper:living-chapter-historic-neighborhoods',title:'Historic neighborhoods and homes'}]
},
'paper:living-chapter-industry-labor':{
finding:'The arrival of rail service and growth of steelmaking transformed Pueblo. The Steelworks Center describes railroad development in 1872 and first steel production in 1880, along with migration and industrial labor history. Railroad arrival, first production and later corporate formation are not the same date or event.',
review:'Think of the steel mill as one part of a network: rail links moved resources and products, mining supplied materials, and families moved to where jobs were available. Steelworks identifies records about migration, industrial relations, land and water, and preserves the viewpoints of management and workers. A company’s employment records can document certain events while personal oral histories illuminate the experience of working and living near industry. The archive discusses labor conflict and the company’s later employee-representation arrangement, but a particular institutional account does not settle every historical interpretation. Comparing differently situated records can reveal what economic growth meant for households, neighborhoods and public decisions.',
options:'Read the Steelworks historical overview first, then use its archive policy to plan research on employment, land, water or industrial relations. For a neighborhood or family question, start with local library materials and the relevant Workers and families chapter; for the railway timeline, read the related fair and railroad chapter. If no record is available online, contact the institution for a reference appointment and confirm possible fees before requesting it. The visitor organization’s heritage directory is an additional way to identify museums, not an archival source for company formation.',
limits:'The original industry narrative and both original references are preserved. The reviewed Steelworks page provides an institutional timeline and source inventory; original corporate filings, employment totals, strike records and later ownership changes were not independently reconciled. The visitor directory is a discovery aid. No present employment, economic output, fiscal impact or ownership of land and water is inferred from the historical account.',
sources:[{title:'Steelworks Center — CF&I historical context and primary source collections',url:'https://www.steelworks.us/education/history/'},{title:'Steelworks Archives — research service and rights policies',url:'https://www.steelworks.us/archives/services-policies/'},{title:'Visit Pueblo — heritage attractions and visitor information',url:'https://visitpueblo.org/listing/history/'}],
related:[{id:'paper:living-chapter-workers-families',title:'Workers and families'},{id:'paper:living-chapter-rail-state-fair',title:'Railroads and the State Fair'},{id:'paper:living-water-users',title:'Water users and industry'}]
}
};

const culturalReviews={
'paper:living-chapter-indigenous-history':{
finding:'Indigenous nations have distinct, living histories and continuing sovereignty. Pueblo’s story did not begin with a trading post. The Southern Ute Indian Tribe and Cheyenne and Arapaho Tribes publish their own histories and describe current cultural work. Pueblo Community College offers a local acknowledgement and additional learning resources.',
review:'Imagine reading a local history timeline. A date when a government drew a new boundary describes that government’s actions; it does not mean the people already there disappeared or agreed with the change. The Southern Ute Indian Tribe’s historical account describes distinct Ute bands, trade, loss of lands and water-rights history. The Cheyenne and Arapaho Tribes explain their own distinct histories, relations and trade in southeastern Colorado and their current language and preservation programs. PCC’s acknowledgement connects these histories with responsibility toward Indigenous students now. The regional visitor overview is a starting point, not a substitute for accounts from each nation. Histories of people and places can overlap without making their cultures, names or political status interchangeable.',
options:'Start by reading the public material the nations themselves choose to share. Use the PCC acknowledgement and historical chronology for local context, then compare with the related El Pueblo and neighborhood readings. If a question involves a specific nation, cultural practice, artifact or historic claim, consult the appropriate organization’s public guidance rather than guessing. Ask the library about publicly available materials when a source cannot be accessed. Respect requests for privacy, context and permission; public access does not automatically permit reuse of cultural material.',
limits:'These readings do not represent every nation, all Indigenous residents or all historical perspectives. The tribal sources are their own accounts; PCC and Visit Pueblo offer regional context. This is not a determination of land title, tribal membership, legal jurisdiction, specific treaty rights, or endorsement by any nation. No restricted information, sacred site location, images, ceremonies or personal accounts have been collected.',
sources:[{title:'Southern Ute Indian Tribe — history in the Tribe’s own account',url:'https://www.southernute-nsn.gov/history/'},{title:'Cheyenne and Arapaho Tribes — language, culture and histories',url:'https://www.cheyenneandarapaho-nsn.gov/language-culture'},{title:'Pueblo Community College — land acknowledgement and learning resources',url:'https://pueblocc.edu/home/pcc-land-acknowledgement'},{title:'Visit Pueblo — original regional history and heritage introduction',url:'https://visitpueblo.org/listing/history/'}],
related:[{id:'paper:living-chapter-trading-post',title:'El Pueblo and the changing borderlands'},{id:'paper:living-chapter-historic-neighborhoods',title:'Historic neighborhoods and homes'}]
},
'paper:living-chapter-chile-festival':{
finding:'Pueblo’s Chile & Frijoles Festival connects food, farming, local businesses and culture. The organizer’s website still lists the September 18–20, 2026 festival, which has already passed. The Pueblo Chile Growers Association provides a farm directory for year-round planning; it lists a typical farm-stand season of July through October, not current availability.',
review:'Consider all the steps behind a roasted Pueblo chile. A grower produces the crop, workers harvest it, businesses transport or sell it, and families prepare food. At the annual festival, those activities become a community gathering with cooking events, vendors and performances. The organizer describes its purpose as supporting local agriculture and purchases. The festival’s economic value cannot be assessed just by the number of visitors or money spent at the gate; vendor revenue, wages, operating costs, public support and how much spending stays local would all matter. The event listing is evidence of the planned 2026 program, not an audited outcome or a promise for 2027.',
options:'For the next event, check the official festival website and its published schedule, map and accessibility information before making travel plans. No 2027 date has been confirmed in this source review. If you want local produce instead, start with the growers’ farm directory or food guide and check the grower’s actual hours, season and stock. The map is an interactive service; no individual farm’s availability was verified. If fresh chile is not in season, ask local vendors about stored or packaged produce and their labels.',
limits:'No 2027 festival schedule, ticket price, farm inventory, event attendance, vendor income or subsidy is established here. The farm directory’s season is a general estimate, not proof that a particular farm is currently open. The older source and planned festival date are preserved as historical evidence.',
sources:[{title:'Chile & Frijoles Festival — organizer’s historical 2026 listing and future event information',url:'https://pueblochilefestival.com/'},{title:'Pueblo Chile Growers Association — official farm directory and typical season',url:'https://pueblochile.org/farms/'}],
related:[{id:'paper:food-water-security-2026',title:'Food, water and local economic security'},{id:'paper:living-gap-agriculture-5',title:'Agricultural workers and seasonal capacity'}]
},
'paper:living-chapter-municipal-band':{
finding:'The Pueblo Municipal Band reports a summer concert tradition dating back to 1913, with performances at Pueblo Community College and opportunities for advanced student musicians. Its calendar lists earlier 2026 events and the home page says no upcoming events are currently listed. The earlier $20,000 2027 funding request was an application, not an awarded or paid grant.',
review:'Picture an outdoor concert where residents can hear local musicians without needing to purchase a commercial concert ticket. The band’s own history describes a summer series and education through an apprentice program. Its past events page lists various 2026 concerts and a free December 20 holiday concert, but it does not establish attendance or successful delivery of every planned performance. Community music involves rehearsal, teaching, venues, volunteer work and costs. The City’s September grant cycle announcement lists requests rather than awards; the city later reported a change to county participation. A specific funding request, council authorization, payment and delivered cultural benefit are separate steps. Do not treat a donor listing as an audited subsidy.',
options:'Check the band’s home page and concerts calendar for a newly announced event, cost, seating, weather and accessible entrance details. If nothing is listed now, use the related arts and culture research for other local learning or performance opportunities, or contact the band through its site about the apprentice program. For public funding questions, use the City’s CSAC program records and the related 2027 nonprofit funding research; check the actual approved agreement and payments rather than relying on the application figure.',
limits:'Official organizer pages and published past-event listings were read; no future event, actual attendance, individual musician or student outcome is confirmed. The historical request figure is retained from the earlier packet and the City application index was located, but the specific row was not directly readable on this source check. Final 2027 grant allocation, payment and operating costs remain unverified.',
sources:[{title:'Pueblo Municipal Band — current home page and announced events',url:'https://pueblomunicipalband.org/'},{title:'Pueblo Municipal Band — history and apprentice program',url:'https://pueblomunicipalband.org/about'},{title:'Pueblo Municipal Band — dated concert calendar',url:'https://pueblomunicipalband.org/upcoming-concerts'},{title:'City of Pueblo — 2027 CSAC applications listed September 1; direct page limited',url:'https://www.pueblo.us/m/newsflash/home/detail/4996'},{title:'City of Pueblo — current CSAC funding program records',url:'https://www.pueblo.us/140/Community-Services-Advisory-Commission'}],
related:[{id:'paper:canonical-csac-2027',title:'2027 nonprofit funding: requests versus proposed support'},{id:'paper:creative-pueblo-2026-12-28',title:'Creative access and public-art accountability'}]
},
'paper:living-chapter-slovenian-heritage':{
finding:'Pueblo’s Heritage Museum credits Saint Mary’s Slovenian Society with an exhibition about the local Slovenian community, industrial employment, businesses and music. The Institute for Ethnic Studies also lists a 2013 history of Slovenian immigrants in Pueblo. These are complementary research starting points; the museum’s attribution is not proof of the Society’s current operations, finances or exhibit ownership.',
review:'Follow a family story from the place where a person immigrated to the neighborhood where they found work, made friends, practiced their language and built a new life. The museum’s exhibition describes Slovenian connections to Pueblo’s steel mill, neighborhood businesses and music. Steelworks archives preserve the industrial and employment side of regional migration. The Slovenian Institute for Ethnic Studies lists a book by Matjaž Klemenčič and Karl Pugelj; the publisher page includes a review describing Grove, Bessemer, Saint Mary’s Church and businesses. The full book has not been read here. A family’s memories, company records, a neighborhood’s history and a museum exhibit can each illuminate different parts of a story. They should not be substituted for one another.',
options:'Begin with the Heritage Museum exhibit overview and check its current visitor information before a visit. For more detailed historical research, use the book’s publisher record to locate it through a library, and explore the already linked Workers and families research. If you have a family-approved oral history or document, preserve its date, contributor, context and permission. Ask the collection steward about access and reuse before sharing a photograph. Do not assume each family participated in the same organizations or traditions.',
limits:'The museum describes the exhibit and attributes it to the Society. The publisher lists the 2013 book and a review excerpt, not the full text. No individual family records, current organization registration, finances, ownership, display availability or unrestricted reuse rights have been verified. No personal history has been invented.',
sources:[{title:'Pueblo Heritage Museum — Slovenian exhibit and attribution',url:'https://pueblohistory.org/pueblo-heritage-museum/heritage-museum-exhibits/'},{title:'Institute for Ethnic Studies — 2013 book bibliography and publisher’s review excerpt',url:'https://inv.si/en/publications/jim-pugel-and-other-slovenian-pioneers-of-pueblo-colorado/'},{title:'Steelworks Center — related industrial and worker histories',url:'https://www.steelworks.us/education/history/'}],
related:[{id:'paper:living-chapter-workers-families',title:'Workers and families'},{id:'paper:living-chapter-industry-labor',title:'Industry, migration and workers'}]
}
};

const civicLearningReviews={
'paper:living-chapter-ai-infrastructure':{
finding:'A data-center proposal is not the same as a built facility, an approved utility connection or a measured bill. Berkeley Lab’s 2024 national report estimated that U.S. data centers used 176 terawatt-hours of electricity in 2023; its 2028 range of 325–580 terawatt-hours is a forecast, not Pueblo’s local demand.',
review:'Power (MW) is the rate at which a building uses energy; energy (MWh) is the total over time. In the original illustrative question, a hypothetical 10 MW facility at 80% average load for 8,760 hours would use 70,080 MWh in a non-leap year. A 50 MW example under the same assumption would use 350,400 MWh. If the stated MW is only equipment power, cooling and building overhead are additional; if it already represents total facility load, do not add them again. Water withdrawals, water consumed and water used elsewhere to supply power are different measures. Berkeley Lab’s national figures are useful context, not evidence of a particular Pueblo project’s costs, water supply or operating status.',
options:'To understand a real local proposal, first identify its exact site and jurisdiction. Pueblo County’s Planning FAQ explains that City zoning questions belong to the City, not the County. Ask the appropriate public planning office for the case, application and latest decision. Then seek the separately documented utility service capacity, water supply plan, public commitments and impact analysis. If a figure is unavailable, report it as unknown; compare alternatives using the same units, time period and stated assumptions rather than reusing a national average.',
limits:'The national estimates and hypothetical arithmetic do not establish a local facility’s capacity, authorized water use, job creation, bills, emissions, completion date or costs. No December 28 vote or future construction is assumed. The calculation assumes constant average utilization and explicitly excludes unreported overhead.',
sources:[{title:'Berkeley Lab — 2024 U.S. Data Center Energy Usage Report and methodology',url:'https://eta.lbl.gov/publications/2024-lbnl-data-center-energy-usage-report'},{title:'Berkeley Lab — findings and 2028 forecast range',url:'https://eta.lbl.gov/news/berkeley-lab-report-evaluates-increase-electricity-demand-data-centers'},{title:'Pueblo County — planning FAQ and city/county division of responsibility',url:'https://www.pueblocounty.gov/planning-and-development-department/planning-and-development-faq'},{title:'City of Pueblo — planning and community development',url:'https://www.pueblo.us/101/Planning-Community-Development-Zoning'}],
related:[{id:'paper:data-centers-2026-11-30',title:'Pueblo at the Crossroads: Data Centers, Industrial Transition and Public Value'},{id:'paper:regional-resource-economy-2026-11-30',title:'Pueblo’s shared resources: data centers, development and regional income'}]
},
'paper:living-chapter-ai-healthcare':{
finding:'AI can help you understand medical vocabulary and prepare questions for a clinician. A generic chat response is not a diagnosis. FDA reviews medical devices for their specific intended use; its medical-device list does not authorize every general-purpose AI tool for individual medical decisions.',
review:'Imagine a patient receives a notice containing unfamiliar language. A useful first step is to ask the treating provider what the notice means, what needs action, and when. An AI tool can help rewrite public information in simpler language, but may invent facts or leave out important exceptions. The FDA’s current medical-device page describes device-specific risk-based review and lifecycle updates. Its former AI-device link now redirects to a renamed medical-device page; the agency’s device list is not comprehensive and individual database records identify the scope of authorizations. A device’s availability or marketing authorization is different from an individual clinician’s decision to use it.',
options:'Start with the clinician, pharmacist or official health notice that applies to your situation. Ask for an explanation in plain language, an interpreter or an accessible written copy if needed. If you want help preparing questions, use public or de-identified information only and verify any answer against the provider or official source. If a tool cannot provide a reliable source, stop using it for that decision and ask a qualified person. If it is an emergency, call 911 rather than waiting for a chat answer.',
limits:'Not medical advice, diagnosis, treatment advice, eligibility confirmation or proof of clinical effectiveness. Regulatory status is device- and use-specific; this review does not test any medical device or identify local providers using it. Do not infer that a generic AI system is medically authorized.',
sources:[{title:'FDA — medical-device oversight, intended use and lifecycle',url:'https://www.fda.gov/medical-devices/digital-health-center-excellence/super-intelligence-enabled-medical-devices'},{title:'FDA — authorized medical-device list and scope limitations',url:'https://www.fda.gov/medical-devices/super-intelligence-enabled-medical-devices/list-super-intelligence-enabled-medical-devices'}],
related:[{id:'paper:living-gap-healthcare-2',title:'Health coverage: enrollment is not completed care'},{id:'paper:living-gap-healthcare-4',title:'Behavioral health: referral and actual access'}]
},
'paper:living-gap-places-5':{
finding:'Pueblo city and Pueblo County are different geographic units. Census QuickFacts reports 111,876 city residents and 168,162 county residents in the 2020 count, and the 2020–2024 household income medians remain $56,664 and $64,010 respectively, in 2024 dollars. These are dated figures, not December 2026 counts.',
review:'The city is contained within the county, so adding the two counts would double count city residents. The 2020 difference is 56,286 people outside the city, not a count for Pueblo West or any other individual place. Indexed Census Vintage 2025 figures show growth from the 2020 estimates base of 0.7% for the county and a decline of 1.3% for the city, with city July 1, 2025 estimated population of 110,404. The Vintage 2025 bases (168,167 county and 111,864 city) are distinct from the actual 2020 count. Household income medians describe households within a survey period, not a salary or disposable income for every resident. Averages and medians are not interchangeable; county minus city median is not an outside-city median.',
options:'When you read a public budget, school or service report, confirm the geographic unit, population year and denominator before comparing. Use the original Census QuickFacts tables for dated income and counts, or the Census Vintage 2025 population estimate datasets for comparable annual estimates. If you need a particular neighborhood or rural district, use its actual Census geography or service boundary; ask the agency if it cannot be matched. Do not use population averages to infer any individual’s circumstances.',
limits:'The original QuickFacts URLs returned access-limited direct opens; official indexed QuickFacts extracts corroborated the counts, incomes and estimate change, and official Census annual dataset landing pages were reviewed directly. The underlying county 2025 row was not independently downloaded and no precise county 2025 population or 2026 actual total is asserted. ACS survey estimates retain sampling uncertainty.',
sources:[{title:'Census QuickFacts — Pueblo County, indexed official table; direct access limited',url:'https://www.census.gov/quickfacts/fact/table/pueblocountycolorado/HEA775223'},{title:'Census QuickFacts — Pueblo city, indexed official table; direct access limited',url:'https://www.census.gov/quickfacts/fact/table/pueblocitycolorado/PST040224'},{title:'Census — Vintage 2025 city and town population datasets',url:'https://www.census.gov/data/tables/time-series/demo/popest/2020s-total-cities-and-towns.html'},{title:'Census — county population estimates datasets',url:'https://www.census.gov/data/tables/time-series/demo/popest/2020s-counties-total.html'}],
related:[{id:'paper:living-county-budget-explanation',title:'County budget explanation and revenue reconciliation'},{id:'paper:follow-dollar-2026-12-22',title:'Follow the Dollar: Pueblo’s local economic circulation'}]
},
'paper:living-gap-help-6':{
finding:'Pueblo County Veterans Service Office helps people navigate claims and benefits; the Pueblo Vet Center helps with readjustment counseling, and VA health-care enrollment is a separate route. You do not need to know which program applies before asking for help.',
review:'Start with the service matching your need. The County Veterans Service Office describes free local benefits-navigation support and lists 719-583-4544. The VA Pueblo Vet Center at 1515 Fortino Boulevard, Suite 130, describes no-cost counseling for qualifying veterans, service members and families; it encourages people to call even when unsure about eligibility or missing paperwork. The Vet Center’s 24/7 call center is 877-927-8387. It is not the same as a general medical clinic or a benefits decision-maker. VA has a separate health-care application pathway with an official eligibility process. Ask before sending protected military or medical records.',
options:'For claims, records or benefits, start with the County office and call before visiting. For counseling, contact the Pueblo Vet Center directly using the linked official page; if its office is closed, the 24/7 Vet Center call center is a backup. For medical enrollment, use VA’s separate application guidance or ask the County office for assistance. For urgent emotional crisis, call 988 and press 1 for the Veterans Crisis Line; for immediate danger or medical emergency, call 911. If the first service is not appropriate, ask for a referral to the correct program rather than assuming help is unavailable.',
limits:'These are provider-described routes, not confirmed appointments, benefits awards, medical eligibility or a real-time capacity check. The Vet Center lists varying nontraditional hours; verify arrangements directly. Do not post private military or medical information on this site.',
sources:[{title:'Pueblo County — Veterans Service Office and contact',url:'https://county.pueblo.org/human-services-department/veteran-services'},{title:'VA — Pueblo Vet Center, eligibility, address and after-hours help',url:'https://www.va.gov/pueblo-vet-center/'},{title:'VA — applying for health care',url:'https://www.va.gov/health-care/how-to-apply/'},{title:'VA — ways to connect, including Veterans Crisis Line',url:'https://www.va.gov/health/connect-to-va-care/'}],
related:[{id:'paper:living-gap-healthcare-2',title:'Health coverage: enrollment is not completed care'},{id:'paper:living-gap-healthcare-4',title:'Behavioral health: referral and actual access'}]
}
};

const householdLearningReviews={
 'paper:living-gap-energy-2':{
 finding:'If you are struggling with a heating bill, start with Pueblo County LEAP at 719-583-6987. The County lists winter heating assistance from November 1 through April 30 and a separate year-round Energy Outreach Colorado route for qualifying past-due bills. Electric and gas rates are different; an electricity rate proposal is not a new gas charge.',
 review:'A household bill may include a fixed account charge, usage, adjustable fuel or other charges and taxes. The original fictional example of $15 plus 50 units at $0.80 totals $55 before other charges. Compare the same billing period, provider and usage units; a rising bill could reflect colder weather, a tariff adjustment or a change in household use. The County’s LEAP page says the program is not meant to cover the entire heating expense and describes conditional emergency heating repair help. The County’s separate EOC page describes help for past-due heating or lighting bills and an October–September program year. The two programs have different rules and are not interchangeable.',
 options:'Apply through the County LEAP page or its Colorado PEAK link, or ask the local office how to submit the application. If you have a disconnection notice, the County directs residents to promptly bring it to 2631 E. 4th St. Call 719-583-6987 and contact your utility about payment arrangements as well. If a winter program cannot help, ask about EOC or call 1-866-432-8435 for year-round referrals. For another community referral call 211. Do not turn off essential heating or medical equipment simply to reduce a bill. If there is immediate danger, contact emergency services.',
 limits:'County provider descriptions and contact details were reviewed December 28; EOC’s direct program page presented an access check. Income thresholds can change and must be confirmed by the program; no eligibility, grant, available funding, individual bill estimate or gas tariff is verified. The original electricity analysis remains historical and distinct.',
 sources:[{title:'Pueblo County — Colorado LEAP application, winter period and contact',url:'https://pueblocounty.gov/human-services/colorado-leap-program'},{title:'Pueblo County — Energy Outreach Colorado past-due help and contacts',url:'https://www.pueblocounty.gov/human-services-department/energy-outreach-colorado-eoc-formerly-pueblo-county-human-services'},{title:'Energy Outreach Colorado — direct program page access limited during review',url:'https://energyoutreach.org/get-bill-payment-assistance/'}],
 related:[{id:'paper:living-energy-rates',title:'Electricity affordability and the separate rate case'}]
 },
 'paper:living-gap-economy-1':{
 finding:'A promised job is not a paycheck. U.S. Bureau of Labor Statistics reported a $30.04 mean hourly wage across occupations in the Pueblo metro area in May 2025; this is a historical community benchmark, not your prospective wage or a project’s hiring result.',
 review:'Suppose a development promises 200 jobs at an annual mean wage of $59,000. If every position were filled at the stated pay, gross annual payroll would be $11.8 million. The original 293-at-$80,000 example yields $23.44 million; together they would total $35.24 million if both assumptions held. Gross payroll is before tax, benefits, spending outside Pueblo, missed hours and vacancies. The BLS May 2025 occupational survey released in August 2026 provides an actual local benchmark: different occupations have different wage estimates, and a mean is not the middle worker’s wage. It does not establish the jobs, pay or benefit terms in a specific development agreement. Compare the proposal with hiring milestones, duration, hours and actual documented outcomes.',
 options:'For work now, contact the Pueblo Workforce Center at 1045 W. 6th St., 719-562-3731, about job search, training or skills evaluation. For someone eligible who is struggling to get back into employment, Catholic Charities describes ReHire and CW STEP support; call 719-601-6272 to ask what applies. Ask employers directly about hours, benefits, pay, start date and transportation. For public accountability, follow the linked Falcon research and the relevant signed agreements, not a headline employment projection. If a service cannot help, request another referral.',
 limits:'The BLS survey period is May 2025 and the release is August 5, 2026. Both payroll calculations are conditional, not verified employment or actual municipal revenue. The earlier project filings are retained but their final status, current job openings and actual employment were not independently verified this review. No job placement or eligibility promised.',
 sources:[{title:'BLS — Pueblo metro occupational wage estimates, May 2025; released August 5, 2026',url:'https://www.bls.gov/regions/mountain-plains/news-release/occupationalemploymentandwages_pueblo.htm'},{title:'Pueblo County — Workforce Center services and contacts',url:'https://county.pueblo.org/human-services-department/colorado-workforce-center'},{title:'Catholic Charities — ReHire and CW STEP eligibility and contact',url:'https://www.ccsoco.org/rehire'}],
 related:[{id:'paper:pueblo-production-falcon-2026',title:'Pueblo production and Falcon — recruitment versus realized value'},{id:'paper:follow-dollar-2026-12-22',title:'Follow the Dollar — local economic circulation'}]
 },
 'paper:living-gap-recreation-2':{
 finding:'Pueblo families have three separate routes for sports and recreation: city leagues, county recreation programs and YMCA sports. Find a program that matches the age, interest, travel, cost and access needs first; ask about accommodations and reduced fees before paying.',
 review:'The City publishes youth and adult leagues. The County Recreation Center describes open gym, seasonal programs, fitness and workout space and lists reduced-price inquiry options. The County page currently lists a $5 drop-in and a $20 six-visit pass; six drop-ins would be $30, so the pass is $10 less if all six visits can be used. The YMCA also describes seasonal youth sports scholarships for qualifying Pueblo County children ages 4–14. A scholarship is an opportunity, not guaranteed acceptance. Equipment, travel and time remain part of the real cost even when one fee is reduced.',
 options:'For a specific league, use the City’s sports page to find the program and registration, and confirm dates. For flexible activities, contact the County Recreation Center at 1650 Cooper Place, 719-583-2970, about current hours, costs, youth or low-income rates and accessibility. For YMCA sports, check its current season and scholarship instructions. If a league is full, ask about another season, a recreational open-gym visit or a club that fits the family. If a fee is a barrier, ask the provider before assuming no affordable option exists.',
 limits:'Provider-listed routes, sample prices and scholarship description were reviewed December 28; the County page shows a summer schedule link, so current seasonal offerings need direct confirmation. No roster space, scholarship award, registration, final price or disability accommodation confirmed.',
 sources:[{title:'City of Pueblo — sports and program registration',url:'https://www.pueblo.us/1194/Sports'},{title:'Pueblo County — Recreation Center costs and contact',url:'https://www.pueblocounty.gov/parks-recreation-department/pueblo-county-recreation-center'},{title:'Pueblo YMCA — sports and seasonal scholarship',url:'https://www.puebloymca.org/programs/sports'}],
 related:[{id:'paper:living-gap-recreation-4',title:'Clubs, mentoring and skill development'}]
 },
 'paper:living-gap-recreation-4':{
 finding:'A child interested in nature, art, making things or caring for animals may find hands-on activities through Pueblo County 4-H. The local enrollment page says new members ordinarily have until February 1; contact the Extension office at 719-583-6566 for current club availability and deadlines.',
 review:'Colorado State University Extension describes a club and project approach: choose an interest, practice skills, meet others and demonstrate what you have learned. A parent or caregiver can compare what a club actually does, where meetings occur, the level of supervision, costs and transportation. The local Joining and Enrolling page lists an annual enrollment fee of $30 for ages 8–18 and $20 for ages 5–7, using age as of December 31, and invites families to ask about financial help. Manuals and project supplies may cost more. The front page still contains a 2016–2017 registration paragraph, so use the current enrollment contact and calendar rather than relying on that old date.',
 options:'Start with the detailed Joining and Enrolling page and call the Pueblo County Extension office. Ask whether a suitable club has space, where and when it meets, which projects are offered, the full costs and applicable safeguarding or accommodations. A returning member should ask about the posted late-registration route rather than assuming it is the same as new enrollment. If a club cannot meet your needs, use the statewide Colorado 4-H project information to explore alternatives, or see local recreation programs. Keep a child’s personal details with the authorized provider, not a public search.',
 limits:'The local page lists recurring deadlines and fees, but availability and the 2026–2027 final date/price were not directly confirmed. The indexed statewide program explains learning opportunities, not a measured benefit or skill credential for each child. The old dated paragraph remains clearly identified as stale. No enrollment or safety certification is asserted.',
 sources:[{title:'Pueblo County CSU Extension — 4-H; old 2016 registration paragraph',url:'https://pueblo.extension.colostate.edu/programs/4-h/'},{title:'Pueblo County CSU Extension — detailed joining, fees, deadlines and financial assistance',url:'https://pueblo.extension.colostate.edu/programs/4-h/4-h-resources/joining-and-enrolling/'},{title:'Colorado 4-H — statewide program and projects',url:'https://co4h.colostate.edu/'},{title:'Pueblo County Recreation Center — alternative activities',url:'https://www.pueblocounty.gov/parks-recreation-department/pueblo-county-recreation-center'}],
 related:[{id:'paper:living-gap-recreation-2',title:'Sports and leagues — alternative recreational routes'},{id:'paper:living-chapter-college-careers',title:'College and career learning'}]
 }
};

const sourceAccessFollowupReviews={
  "paper:canonical-wastewater-2026": {
    "finding": "The City’s historical September 14 statement described the August wastewater discharge and diversion of flow. The direct historical announcement is now unavailable; repair, health testing, and current water-contact advice must be checked separately.",
    "review": "The indexed September 14 City statement describes the August 27 discovery of a wastewater release, the City’s account of a faulty bypass and diversion of flow. Detection records, utility repairs, downstream sampling, public-health clearance and possible enforcement are separate evidence questions. The City department page describes its wastewater role and telephone contacts; Pueblo public health offers an official question and records route. Neither general department page confirms the incident outcome.",
    "options": "For utility operation or repair records, contact City Wastewater at 719-553-2898; its page also lists 719-553-2502 after hours. For current water-contact advice or environmental health records, use Pueblo public health at 719-583-4300 or the relevant state health authority. Ask for the most recent official location-specific notice rather than using this dated historical incident summary as a safety decision.",
    "limits": "December 28 direct article check returned an unavailable City page; the indexed author statement retains the original date and claims, but the live article was not recovered. State testing notice access was blocked. Current health advisory, water quality, complete repair, final enforcement and liability are not verified. This is not a current water-safety determination.",
    "sources": [
      {
        "title": "City Wastewater — current department and contact; not a clearance notice",
        "url": "https://www.pueblo.us/106/Wastewater"
      },
      {
        "title": "Pueblo public health department — official contact and records route",
        "url": "https://county.pueblo.org/public-health/pueblo-department-public-health-and-environment"
      },
      {
        "title": "Historical September 14 City statement — indexed historical text; direct article unavailable December 28",
        "url": "https://www.pueblo.us/m/newsflash/home/detail/5002"
      },
      {
        "title": "Historical state testing update — direct access not confirmed",
        "url": "https://cdphe.colorado.gov/press-release/public-health-releases-e-coli-testing-data-following-pueblo-sewage-spill"
      }
    ],
    "related": [
      {
        "id": "paper:living-spill-infrastructure",
        "title": "Wastewater incident and infrastructure research"
      }
    ]
  },
  "paper:living-spill-infrastructure": {
    "finding": "The historical August wastewater incident illustrates the difference between detection, repair, reporting, public-health clearance and long-term infrastructure decisions. The September 14 article is now unavailable as a direct link.",
    "review": "The indexed September 14 City statement describes the August 27 discovery of a wastewater release, the City’s account of a faulty bypass and diversion of flow. Detection records, utility repairs, downstream sampling, public-health clearance and possible enforcement are separate evidence questions. The City department page describes its wastewater role and telephone contacts; Pueblo public health offers an official question and records route. Neither general department page confirms the incident outcome.",
    "options": "For utility operation or repair records, contact City Wastewater at 719-553-2898; its page also lists 719-553-2502 after hours. For current water-contact advice or environmental health records, use Pueblo public health at 719-583-4300 or the relevant state health authority. Ask for the most recent official location-specific notice rather than using this dated historical incident summary as a safety decision.",
    "limits": "December 28 direct article check returned an unavailable City page; the indexed author statement retains the original date and claims, but the live article was not recovered. State testing notice access was blocked. Current health advisory, water quality, complete repair, final enforcement and liability are not verified. This is not a current water-safety determination.",
    "sources": [
      {
        "title": "City Wastewater — current department and contact; not a clearance notice",
        "url": "https://www.pueblo.us/106/Wastewater"
      },
      {
        "title": "Pueblo public health department — official contact and records route",
        "url": "https://county.pueblo.org/public-health/pueblo-department-public-health-and-environment"
      },
      {
        "title": "Historical September 14 City statement — indexed historical text; direct article unavailable December 28",
        "url": "https://www.pueblo.us/m/newsflash/home/detail/5002"
      },
      {
        "title": "Historical state testing update — direct access not confirmed",
        "url": "https://cdphe.colorado.gov/press-release/public-health-releases-e-coli-testing-data-following-pueblo-sewage-spill"
      }
    ],
    "related": [
      {
        "id": "paper:canonical-wastewater-2026",
        "title": "Wastewater incident and infrastructure research"
      }
    ]
  },
  "paper:living-case-wastewater": {
    "finding": "The 2026 wastewater incident connected city operations with downstream health oversight. The City’s September follow-up is indexed but no longer opens directly; the dated record does not establish present conditions.",
    "review": "The indexed September 14 City statement describes the August 27 discovery of a wastewater release, the City’s account of a faulty bypass and diversion of flow. Detection records, utility repairs, downstream sampling, public-health clearance and possible enforcement are separate evidence questions. The City department page describes its wastewater role and telephone contacts; Pueblo public health offers an official question and records route. Neither general department page confirms the incident outcome.",
    "options": "For utility operation or repair records, contact City Wastewater at 719-553-2898; its page also lists 719-553-2502 after hours. For current water-contact advice or environmental health records, use Pueblo public health at 719-583-4300 or the relevant state health authority. Ask for the most recent official location-specific notice rather than using this dated historical incident summary as a safety decision.",
    "limits": "December 28 direct article check returned an unavailable City page; the indexed author statement retains the original date and claims, but the live article was not recovered. State testing notice access was blocked. Current health advisory, water quality, complete repair, final enforcement and liability are not verified. This is not a current water-safety determination.",
    "sources": [
      {
        "title": "City Wastewater — current department and contact; not a clearance notice",
        "url": "https://www.pueblo.us/106/Wastewater"
      },
      {
        "title": "Pueblo public health department — official contact and records route",
        "url": "https://county.pueblo.org/public-health/pueblo-department-public-health-and-environment"
      },
      {
        "title": "Historical September 14 City statement — indexed historical text; direct article unavailable December 28",
        "url": "https://www.pueblo.us/m/newsflash/home/detail/5002"
      },
      {
        "title": "Historical state testing update — direct access not confirmed",
        "url": "https://cdphe.colorado.gov/press-release/public-health-releases-e-coli-testing-data-following-pueblo-sewage-spill"
      }
    ],
    "related": [
      {
        "id": "paper:canonical-wastewater-2026",
        "title": "Wastewater incident and infrastructure research"
      }
    ]
  },
  "paper:living-extra-water-security": {
    "finding": "Water security includes knowing your own utility, public-health responsibilities, infrastructure and water supply. The historical wastewater example has a now-unavailable original September link, not verified current conditions.",
    "review": "The indexed September 14 City statement describes the August 27 discovery of a wastewater release, the City’s account of a faulty bypass and diversion of flow. Detection records, utility repairs, downstream sampling, public-health clearance and possible enforcement are separate evidence questions. The City department page describes its wastewater role and telephone contacts; Pueblo public health offers an official question and records route. Neither general department page confirms the incident outcome.",
    "options": "For utility operation or repair records, contact City Wastewater at 719-553-2898; its page also lists 719-553-2502 after hours. For current water-contact advice or environmental health records, use Pueblo public health at 719-583-4300 or the relevant state health authority. Ask for the most recent official location-specific notice rather than using this dated historical incident summary as a safety decision.",
    "limits": "December 28 direct article check returned an unavailable City page; the indexed author statement retains the original date and claims, but the live article was not recovered. State testing notice access was blocked. Current health advisory, water quality, complete repair, final enforcement and liability are not verified. This is not a current water-safety determination.",
    "sources": [
      {
        "title": "City Wastewater — current department and contact; not a clearance notice",
        "url": "https://www.pueblo.us/106/Wastewater"
      },
      {
        "title": "Pueblo public health department — official contact and records route",
        "url": "https://county.pueblo.org/public-health/pueblo-department-public-health-and-environment"
      },
      {
        "title": "Historical September 14 City statement — indexed historical text; direct article unavailable December 28",
        "url": "https://www.pueblo.us/m/newsflash/home/detail/5002"
      },
      {
        "title": "Historical state testing update — direct access not confirmed",
        "url": "https://cdphe.colorado.gov/press-release/public-health-releases-e-coli-testing-data-following-pueblo-sewage-spill"
      }
    ],
    "related": [
      {
        "id": "paper:canonical-wastewater-2026",
        "title": "Wastewater incident and infrastructure research"
      }
    ]
  },
  "paper:living-extra-resilience": {
    "finding": "Regional resilience includes wildfire recovery, utility security and community preparedness. The historic wastewater case is one example; the old September incident link does not establish current water safety.",
    "review": "The indexed September 14 City statement describes the August 27 discovery of a wastewater release, the City’s account of a faulty bypass and diversion of flow. Detection records, utility repairs, downstream sampling, public-health clearance and possible enforcement are separate evidence questions. The City department page describes its wastewater role and telephone contacts; Pueblo public health offers an official question and records route. Neither general department page confirms the incident outcome.",
    "options": "For utility operation or repair records, contact City Wastewater at 719-553-2898; its page also lists 719-553-2502 after hours. For current water-contact advice or environmental health records, use Pueblo public health at 719-583-4300 or the relevant state health authority. Ask for the most recent official location-specific notice rather than using this dated historical incident summary as a safety decision.",
    "limits": "December 28 direct article check returned an unavailable City page; the indexed author statement retains the original date and claims, but the live article was not recovered. State testing notice access was blocked. Current health advisory, water quality, complete repair, final enforcement and liability are not verified. This is not a current water-safety determination.",
    "sources": [
      {
        "title": "City Wastewater — current department and contact; not a clearance notice",
        "url": "https://www.pueblo.us/106/Wastewater"
      },
      {
        "title": "Pueblo public health department — official contact and records route",
        "url": "https://county.pueblo.org/public-health/pueblo-department-public-health-and-environment"
      },
      {
        "title": "Historical September 14 City statement — indexed historical text; direct article unavailable December 28",
        "url": "https://www.pueblo.us/m/newsflash/home/detail/5002"
      },
      {
        "title": "Historical state testing update — direct access not confirmed",
        "url": "https://cdphe.colorado.gov/press-release/public-health-releases-e-coli-testing-data-following-pueblo-sewage-spill"
      }
    ],
    "related": [
      {
        "id": "paper:canonical-wastewater-2026",
        "title": "Wastewater incident and infrastructure research"
      }
    ]
  },
  "paper:canonical-food-assistance": {
    "finding": "Pueblo food assistance has different entry routes: prepared meals, food pantries, appointment-based groceries, TEFAP, SNAP and senior or family programs. The county’s old food-resource link now lands on the general county homepage. Use the official TEFAP page, its scheduling FAQ or 211 to identify the right option and confirm availability.",
    "review": "TEFAP provides qualifying households with food assistance. The official county program page lists income or qualifying-program pathways and instructs people to text FOOD to 1-877-644-3663. Its scheduling FAQ distinguishes an already-certified household from an intake or recertification request and provides a telephone alternative for people without mobile or internet access. Ask the program which step applies; a referral, application and available pickup appointment are different things.",
    "options": "For TEFAP, use the county program and scheduling pages. If you cannot complete an online or text step, the county FAQ lists 719-583-6199 for assistance. For immediate alternatives, dial 211 or search 211 Colorado for food assistance by location. Confirm the provider’s opening hours, pickup, eligibility, transport and capacity before leaving home. The existing Pueblo food and resource directories remain available for other routes.",
    "limits": "December 28 direct review of the county TEFAP page, scheduling FAQ and 211 route; the old food-assistance link showed the general county homepage, not an applicable program. Original dated references remain. No individual eligibility, food inventory, appointment, opening hours or current capacity were confirmed; the county FAQ and program instructions distinguish intake and existing certification.",
    "sources": [
      {
        "title": "Pueblo County TEFAP — direct program and application route",
        "url": "https://county.pueblo.org/human-services-department/emergency-food-assistance-program-tefap"
      },
      {
        "title": "County food pickup scheduling FAQ — phone alternative and intake clarification",
        "url": "https://county.pueblo.org/human-services/commodities-pickup-scheduling-faq"
      },
      {
        "title": "211 Colorado — food assistance and backup referral",
        "url": "https://www.211colorado.org/"
      },
      {
        "title": "Historic public-health food resource link — redirects to general homepage; not an access route",
        "url": "https://county.pueblo.org/public-health-department/food-assistance"
      }
    ],
    "related": [
      {
        "id": "paper:living-gap-help-3",
        "title": "Community help and backup routes"
      }
    ]
  }
};
Object.assign(nextReviews,nextHistoryReviews,natureLaborReviews,culturalReviews,civicLearningReviews,householdLearningReviews);
Object.assign(nextReviews,sourceAccessFollowupReviews);
const coloradoFinalRuleReviews={
  "paper:living-ai": {
    "finding": "Colorado’s two AI laws have January 1, 2027 statutory effective dates. The permanent implementing rules, 4 CCR 904-6, were adopted November 19 and filed December 9, published December 25, and become effective January 14, 2027, according to the official Secretary of State docket. The Attorney General announced a separate three-month ADMT enforcement pause; neither the pause nor the rule date changes the statutory effective dates.",
    "review": "The enacted ADMT law concerns covered technology that materially influences consequential decisions and provides notice, data-correction and meaningful human-review rights in specified circumstances. The chatbot law sets separate duties for covered operators. The Attorney General’s December 11 letter identifies ambiguity in the laws’ scope for government entities and public schools and requests legislative clarification. Do not present that letter as a final adjudication, extend the ADMT enforcement pause to the chatbot law, or infer that a local agency or tool is covered. The eDocket distinguishes adoption, publication, and effectiveness.",
    "options": "For businesses, schools, nonprofits and public-service organizations, identify whether a tool materially influences decisions, who has authority and which rules apply. Trace the official law and effective date, seek qualified legal advice, and preserve a real person’s correction and appeal route. A Q Pueblo research tool does not determine eligibility or rights.",
    "limits": "December 28, 2026 MST: directly reviewed the Attorney General’s rulemaking page, December 11 letter (three pages), final rule title and applicability/effective-date sections, Secretary of State eDocket and Legislature’s enacted summaries. Underlying individual applicability, enforcement outcomes and amendments after these records are not established. This is dated public legal information, not legal advice or a Q Pueblo compliance determination.",
    "sources": [
      {
        "title": "Colorado Attorney General — rulemaking, final rules filing and source timeline",
        "url": "https://coag.gov/ai/"
      },
      {
        "title": "Colorado Secretary of State — permanent rule 4 CCR 904-6, docket 2026-00360",
        "url": "https://www.coloradosos.gov/CCR/eDocketDetails.do?trackingNum=2026-00360"
      },
      {
        "title": "Attorney General — December 11 cover letter on implementation, government scope and enforcement",
        "url": "https://coag.gov/app/uploads/2026/12/2026.12.11-ADMT-Chatbot-Cover-Letter_.pdf"
      },
      {
        "title": "Colorado Department of Law — final rules as filed",
        "url": "https://coag.gov/app/uploads/2026/12/AdoptedRules02026-00360.pdf"
      },
      {
        "title": "Colorado General Assembly — SB26-189 enacted bill summary and signed act",
        "url": "https://leg.colorado.gov/bills/SB26-189"
      },
      {
        "title": "Colorado General Assembly — HB26-1263 enacted bill summary and signed act",
        "url": "https://leg.colorado.gov/bills/HB26-1263"
      }
    ],
    "related": [
      {
        "id": "paper:living-year-end-ai",
        "title": "AI governance — year-end edition"
      }
    ]
  },
  "paper:living-year-end-ai": {
    "finding": "Colorado’s two AI laws have January 1, 2027 statutory effective dates. The permanent implementing rules, 4 CCR 904-6, were adopted November 19 and filed December 9, published December 25, and become effective January 14, 2027, according to the official Secretary of State docket. The Attorney General announced a separate three-month ADMT enforcement pause; neither the pause nor the rule date changes the statutory effective dates.",
    "review": "The enacted ADMT law concerns covered technology that materially influences consequential decisions and provides notice, data-correction and meaningful human-review rights in specified circumstances. The chatbot law sets separate duties for covered operators. The Attorney General’s December 11 letter identifies ambiguity in the laws’ scope for government entities and public schools and requests legislative clarification. Do not present that letter as a final adjudication, extend the ADMT enforcement pause to the chatbot law, or infer that a local agency or tool is covered. The eDocket distinguishes adoption, publication, and effectiveness.",
    "options": "For January planning, record January 1 statutory date and January 14 rule effective date separately. Consult the Secretary of State docket and Attorney General letter; review provider roles and actual decisions rather than assuming Q Pueblo or every local AI use falls within the law. Use human review and authorized institutional channels for specific rights questions.",
    "limits": "December 28, 2026 MST: directly reviewed the Attorney General’s rulemaking page, December 11 letter (three pages), final rule title and applicability/effective-date sections, Secretary of State eDocket and Legislature’s enacted summaries. Underlying individual applicability, enforcement outcomes and amendments after these records are not established. This is dated public legal information, not legal advice or a Q Pueblo compliance determination.",
    "sources": [
      {
        "title": "Colorado Attorney General — rulemaking, final rules filing and source timeline",
        "url": "https://coag.gov/ai/"
      },
      {
        "title": "Colorado Secretary of State — permanent rule 4 CCR 904-6, docket 2026-00360",
        "url": "https://www.coloradosos.gov/CCR/eDocketDetails.do?trackingNum=2026-00360"
      },
      {
        "title": "Attorney General — December 11 cover letter on implementation, government scope and enforcement",
        "url": "https://coag.gov/app/uploads/2026/12/2026.12.11-ADMT-Chatbot-Cover-Letter_.pdf"
      },
      {
        "title": "Colorado Department of Law — final rules as filed",
        "url": "https://coag.gov/app/uploads/2026/12/AdoptedRules02026-00360.pdf"
      },
      {
        "title": "Colorado General Assembly — SB26-189 enacted bill summary and signed act",
        "url": "https://leg.colorado.gov/bills/SB26-189"
      },
      {
        "title": "Colorado General Assembly — HB26-1263 enacted bill summary and signed act",
        "url": "https://leg.colorado.gov/bills/HB26-1263"
      }
    ],
    "related": [
      {
        "id": "paper:living-transition-2027",
        "title": "Pueblo 2027 transition and decision calendar"
      }
    ]
  },
  "paper:living-transition-2027": {
    "finding": "Colorado’s two AI laws have January 1, 2027 statutory effective dates. The permanent implementing rules, 4 CCR 904-6, were adopted November 19 and filed December 9, published December 25, and become effective January 14, 2027, according to the official Secretary of State docket. The Attorney General announced a separate three-month ADMT enforcement pause; neither the pause nor the rule date changes the statutory effective dates.",
    "review": "The enacted ADMT law concerns covered technology that materially influences consequential decisions and provides notice, data-correction and meaningful human-review rights in specified circumstances. The chatbot law sets separate duties for covered operators. The Attorney General’s December 11 letter identifies ambiguity in the laws’ scope for government entities and public schools and requests legislative clarification. Do not present that letter as a final adjudication, extend the ADMT enforcement pause to the chatbot law, or infer that a local agency or tool is covered. The eDocket distinguishes adoption, publication, and effectiveness.",
    "options": "For your January calendar, mark January 1 for the laws and January 14 for the final rules. The Attorney General announced a three-month pause in ADMT enforcement after the rule date; do not treat this as a waiver of duties or a chatbot-law extension. Follow the official docket for amendments and use qualified advice for your situation.",
    "limits": "December 28, 2026 MST: directly reviewed the Attorney General’s rulemaking page, December 11 letter (three pages), final rule title and applicability/effective-date sections, Secretary of State eDocket and Legislature’s enacted summaries. Underlying individual applicability, enforcement outcomes and amendments after these records are not established. This is dated public legal information, not legal advice or a Q Pueblo compliance determination.",
    "sources": [
      {
        "title": "Colorado Attorney General — rulemaking, final rules filing and source timeline",
        "url": "https://coag.gov/ai/"
      },
      {
        "title": "Colorado Secretary of State — permanent rule 4 CCR 904-6, docket 2026-00360",
        "url": "https://www.coloradosos.gov/CCR/eDocketDetails.do?trackingNum=2026-00360"
      },
      {
        "title": "Attorney General — December 11 cover letter on implementation, government scope and enforcement",
        "url": "https://coag.gov/app/uploads/2026/12/2026.12.11-ADMT-Chatbot-Cover-Letter_.pdf"
      },
      {
        "title": "Colorado Department of Law — final rules as filed",
        "url": "https://coag.gov/app/uploads/2026/12/AdoptedRules02026-00360.pdf"
      },
      {
        "title": "Colorado General Assembly — SB26-189 enacted bill summary and signed act",
        "url": "https://leg.colorado.gov/bills/SB26-189"
      },
      {
        "title": "Colorado General Assembly — HB26-1263 enacted bill summary and signed act",
        "url": "https://leg.colorado.gov/bills/HB26-1263"
      }
    ],
    "related": [
      {
        "id": "paper:living-extra-ai-world",
        "title": "AI and Our World"
      }
    ]
  },
  "paper:living-extra-ai-world": {
    "finding": "Colorado’s two AI laws have January 1, 2027 statutory effective dates. The permanent implementing rules, 4 CCR 904-6, were adopted November 19 and filed December 9, published December 25, and become effective January 14, 2027, according to the official Secretary of State docket. The Attorney General announced a separate three-month ADMT enforcement pause; neither the pause nor the rule date changes the statutory effective dates.",
    "review": "The enacted ADMT law concerns covered technology that materially influences consequential decisions and provides notice, data-correction and meaningful human-review rights in specified circumstances. The chatbot law sets separate duties for covered operators. The Attorney General’s December 11 letter identifies ambiguity in the laws’ scope for government entities and public schools and requests legislative clarification. Do not present that letter as a final adjudication, extend the ADMT enforcement pause to the chatbot law, or infer that a local agency or tool is covered. The eDocket distinguishes adoption, publication, and effectiveness.",
    "options": "If a decision affects you, ask the organization which system and information were used and how to correct an error or request a person’s review when applicable. Check current law and the responsible authority; for legal advice contact a qualified professional. Do not submit private records to a public AI or assume every service is covered.",
    "limits": "December 28, 2026 MST: directly reviewed the Attorney General’s rulemaking page, December 11 letter (three pages), final rule title and applicability/effective-date sections, Secretary of State eDocket and Legislature’s enacted summaries. Underlying individual applicability, enforcement outcomes and amendments after these records are not established. This is dated public legal information, not legal advice or a Q Pueblo compliance determination.",
    "sources": [
      {
        "title": "Colorado Attorney General — rulemaking, final rules filing and source timeline",
        "url": "https://coag.gov/ai/"
      },
      {
        "title": "Colorado Secretary of State — permanent rule 4 CCR 904-6, docket 2026-00360",
        "url": "https://www.coloradosos.gov/CCR/eDocketDetails.do?trackingNum=2026-00360"
      },
      {
        "title": "Attorney General — December 11 cover letter on implementation, government scope and enforcement",
        "url": "https://coag.gov/app/uploads/2026/12/2026.12.11-ADMT-Chatbot-Cover-Letter_.pdf"
      },
      {
        "title": "Colorado Department of Law — final rules as filed",
        "url": "https://coag.gov/app/uploads/2026/12/AdoptedRules02026-00360.pdf"
      },
      {
        "title": "Colorado General Assembly — SB26-189 enacted bill summary and signed act",
        "url": "https://leg.colorado.gov/bills/SB26-189"
      },
      {
        "title": "Colorado General Assembly — HB26-1263 enacted bill summary and signed act",
        "url": "https://leg.colorado.gov/bills/HB26-1263"
      }
    ],
    "related": [
      {
        "id": "paper:living-ai",
        "title": "Pueblo AI-era readiness"
      }
    ]
  }
};
Object.assign(nextReviews,coloradoFinalRuleReviews);
export const eia861Replay={
  "year": 2025,
  "sourceDate": "2026-10-07",
  "sourceUrl": "https://www.eia.gov/electricity/data/eia861/zip/f8612025.zip",
  "zipSha256": "f59f6c732bf685fe0a1591b32227f5ce572dc0dfd26bb5caaeed128ac4e3a396",
  "workbook": "Sales_Ult_Cust_2025.xlsx",
  "workbookSha256": "5fe5008899ce4eca1a27f25033edf3b783aca172eecfd15311bea47b9c82b125",
  "sheet": "States",
  "units": "Revenue thousand USD; sales MWh; price cents/kWh = 100 × revenue / sales",
  "coNumericRows": 52,
  "coResidentialNonreportingRows": 4,
  "stateAdjustmentRows": 4,
  "stateRevenueThousands": 3224703.7,
  "stateSalesMWh": 20548681,
  "rows": [
    {
      "row": 1678,
      "id": 56146,
      "name": "Black Hills Colorado Electric, LLC",
      "revenueThousands": 111320.4,
      "salesMWh": 594925
    },
    {
      "row": 1063,
      "id": 15466,
      "name": "Public Service Co of Colorado",
      "revenueThousands": 1538483.8,
      "salesMWh": 9674324
    },
    {
      "row": 1130,
      "id": 16616,
      "name": "San Isabel Electric Assn, Inc",
      "revenueThousands": 33267,
      "salesMWh": 176435
    },
    {
      "row": 240,
      "id": 3989,
      "name": "City of Colorado Springs - (CO)",
      "revenueThousands": 245338,
      "salesMWh": 1589679
    }
  ],
  "scope": "CO bundled observed rows, statewide incl adjustments. Historical aggregate only, no individual tariff or final proceeding decision."
};
nextReviews['paper:black-hills-energy-2026-12-04']={
  "date": "2026-12-29",
  "finding": "The 2025 EIA-861 final utility workbook independently reproduces Black Hills Colorado Electric’s average residential revenue at 18.71 cents/kWh versus 15.69 cents statewide. These are historical aggregate prices across service areas, not the price on your bill or an approved rate increase.",
  "review": "The original October 7, 2026 EIA-861 final file, Sales_Ult_Cust_2025.xlsx, States sheet, row 1678, identifies utility 56146 and Colorado bundled observed residential revenue of $111,320,400 and sales of 594,925 MWh. Because the workbook reports revenue in thousands of dollars and sales in MWh, cents/kWh equals 100 × revenue (thousand USD) ÷ sales (MWh). Black Hills is 18.71167; Colorado total across 52 numeric rows including four published adjustments is 15.69300 (four residential-nonreporting rows are retained separately). From unrounded values this is about 19.24% higher, and a 600-kWh comparison would be $18.11, not an actual bill. Rounded figure comparison in the original edition gives 19.25%/$18.12. Other Colorado utility-wide observed averages in the same source are Public Service Co of Colorado 15.90, San Isabel 18.86 and Colorado Springs Utilities 15.43 cents/kWh. Different service areas, rate structures and usage prevent treating these as interchangeable household quotes.",
  "options": "Compare your own bill and filed tariff rather than switching providers on aggregate averages. For public comments, check PUC proceeding 26AL-0232E. The January 19 hearing was scheduled for 5–7 p.m.; check the regulator before joining. If billing is an immediate problem, ask your utility about payment options and use local utility assistance. A rate-case comment is not an assistance application.",
  "limits": "December 29 source review: primary 2025 final EIA-861 workbook and Colorado state aggregate retrieved, utility rows and unit arithmetic reproduced. This resolves the prior raw workbook reconciliation only; not a finding of overcharging, prudence, tariff legality, current household bills, proposed rate approval, consumer switching entitlement or final docket result. Other earlier evidence gaps remain open.",
  "sources": [
    {
      "title": "EIA — 2025 final annual utility survey and source workbook",
      "url": "https://www.eia.gov/electricity/data/eia861/"
    },
    {
      "title": "EIA — Colorado 2025 statewide average revenue per kWh",
      "url": "https://www.eia.gov/electricity/Annual/secrev-map.php"
    },
    {
      "title": "2025 final EIA-861 ZIP, Sales_Ult_Cust_2025.xlsx, States sheet",
      "url": "https://www.eia.gov/electricity/data/eia861/zip/f8612025.zip"
    },
    {
      "title": "Colorado PUC — electric rate cases",
      "url": "https://puc.colorado.gov/electric-rate-cases"
    }
  ],
  "related": [
    {
      "id": "paper:living-energy-rates",
      "title": "Pueblo energy rates and household utility costs"
    }
  ]
};
// December 29 exact standalone agenda; prior full packets remain the original edition.
nextReviews["paper:council-dec28-2026"]={
  "date": "2026-12-29",
  "finding": "The December 28 council meeting date has passed. The official five-page agenda independently confirms 36 proposed decision items, including Falcon S1 after the signed veto, an application for HUD financing up to $4,406,000, two Obvio camera permits and separate road, youth and airport actions. Final votes, signed outcomes, contract execution, appropriations and payments remain unverified.",
  "review": "The original five-page Granicus agenda (event 640) was read and retained December 29. Page 2 lists M10 and M11 as single-camera right-of-way permit proposals on Constitution Road at MacAlester Road and Bonforte Boulevard at Liberty Lane, not the entire earlier program. M13 is authority to apply for the HUD Section 108 guarantee for RISE Phase One, not an approved loan. Page 3 lists the $50,000 Boys & Girls Clubs fifth-day program and Boathouse Place ordinance as first presentations; the proposed consent motion sets public hearings for January 11, 2027, not proof the motion passed. Q1 lists Sun Mountain Boulevard’s $4,671,007.30 proposed contract plus $700,000 contingencies ($5,371,007.30 combined); Q2 and Q3 propose $1,500 and $300 sponsorships. R1 names 24.812 acres and R-1 to R-6 in the ordinance title; the revised December 28 packet’s staff-text discrepancy remains open. Page 4 lists S1 Falcon and separate S5–S9 airport rules, rates, standards and access fees. The original 524- and revised 537-page source records and all prior fiscal distinctions remain intact. The official video listing did not provide final meeting outcomes in this check.",
  "options": "Start with the City agenda and the official meeting overview. When signed minutes or action forms appear, compare each item’s recorded vote, amended legal text and resulting authority with the original proposal. Use the regional money and governance readings to distinguish award, allocation, contract, disbursement and measured results. If a result is absent, retain an open review flag and do not treat a projected outcome as delivered.",
  "limits": "AGENDA ONLY — December 29 direct check. The five-page agenda is not the 537-page packet or signed minutes; earlier packet figures, reported claims and proposed milestones retain their prior evidence classification. No inference that a vote did or did not occur, no closure of the veto, loan, camera program, road, rezoning, airport or sponsorship items. Not legal or financial advice.",
  "sources": [
    {
      "title": "Official December 28 five-page Council agenda (event 640; directly read December 29)",
      "url": "https://pueblo.granicus.com/DocumentViewer.php?file=pueblo_b91fb6935791c93c0589494cbe4d8f07.pdf&view=1"
    },
    {
      "title": "Official revised 537-page packet (previously reviewed)",
      "url": "https://puebloco.portal.civicclerk.com/event/1692/files/agenda/7498"
    },
    {
      "title": "Official meeting overview and posted actions",
      "url": "https://puebloco.portal.civicclerk.com/event/1692/overview"
    },
    {
      "title": "Official City Council video archive",
      "url": "https://pueblo.granicus.com/ViewPublisher.php?view_id=4"
    }
  ],
  "related": [
    {
      "id": "paper:project-falcon-2026-12-08",
      "title": "Project Falcon financial questions and historical evidence"
    },
    {
      "id": "paper:pueblo-airport-hangar-2026-11-26",
      "title": "Airport leases, funding and governance"
    },
    {
      "id": "paper:living-year-end-leap",
      "title": "2027 planning and LEAP"
    }
  ]
};
nextReviews["paper:living-year-end-leap"]={
  "date": "2026-12-29",
  "finding": "January planning should begin with the verified December 28 council agenda and distinguish proposals, authorizations, obligations, spending and results. The meeting date has passed but final outcomes have not been verified.",
  "review": "The official agenda separates Falcon S1 restoration to final presentation, M13 RISE application, two individual speed-camera permit resolutions, the Sun Mountain Boulevard contract and contingencies, and first-presentation ordinances. A first-presentation proposal may carry a January 11 public hearing if the applicable consent motion passed; the actual vote is not confirmed. For each subject, retain the official agenda as the proposed baseline, compare signed action and appropriations once available, then track actual contracts, payments, service performance and corrections. The earlier Council packet and financial research remain separate records rather than being counted twice.",
  "options": "Use the existing Current findings, Qified report and research references; a resident can look for the relevant authority, meeting record, current status and practical next step. If the council action is not yet published, mark it unverified and use the official records locator. Do not confuse a plan with an operational service or assumption with a measured outcome.",
  "limits": "December 29 agenda evidence only, not final votes or outcomes. The original LEAP framework and historical research are preserved. No automatic review resolution, expenditure or implementation inference.",
  "sources": [
    {
      "title": "Official December 28 agenda, five pages",
      "url": "https://pueblo.granicus.com/DocumentViewer.php?file=pueblo_b91fb6935791c93c0589494cbe4d8f07.pdf&view=1"
    },
    {
      "title": "Official City meeting overview",
      "url": "https://puebloco.portal.civicclerk.com/event/1692/overview"
    },
    {
      "title": "Original revised agenda packet",
      "url": "https://puebloco.portal.civicclerk.com/event/1692/files/agenda/7498"
    }
  ],
  "related": [
    {
      "id": "paper:council-dec28-2026",
      "title": "December 28 council agenda and original packet reconciliation"
    },
    {
      "id": "paper:project-falcon-2026-12-08",
      "title": "Project Falcon historical fiscal and employment research"
    }
  ]
};
// Dec 29 reporting update: keep prior agenda and primary-source limits; no inferred final official action.
const falconReporting20261229 = [{"title": "KOAA \u2014 December 28 Falcon veto override reporting", "url": "https://www.koaa.com/news/local-news/in-your-community/pueblo/pueblo-city-council-overrides-mayors-project-falcon-veto-6-1"},{"title": "KKTV \u2014 December 28 Falcon veto override reporting", "url": "https://www.kktv.com/mayor-veto-of-project-falcon-overridden-by-pueblo-city-council-6-1"}];
for(const id of ["paper:council-dec28-2026","paper:living-year-end-leap"]){
 const review=nextReviews[id];
 review.finding += " KOAA and KKTV reported that Council voted 6–1 on December 28 to override the mayor’s Falcon MOU veto. Signed City action and final minutes remain unverified; this is not a definitive contract, appropriation, expenditure or delivered jobs.";
 review.review += " The two local reports agree on the 6–1 override. The official City archive now lists January 11 as upcoming but still does not display a December 28 archived recording or signed result. The earlier 36-item agenda does not establish passage of the remaining proposals.";
 review.limits += " Later reporting is attributed, not primary vote certification. Do not equate the reported override with funded or executed obligations.";
 review.sources.push(...falconReporting20261229);
}
// Later December 29: newly posted official roll calls; retain earlier agenda and reporting checkpoints as historical.
for(const id of ["paper:council-dec28-2026","paper:living-year-end-leap"]){
 const review=nextReviews[id],earlier=review.finding;
 review.finding="The official December 28 Council portal now records Falcon S1 approval 6–1 after the veto, RISE Section 108 application approval 7–0 up to $4,406,000, and deputy appointment M3 failed 1–6. Signed City action and final minutes remain unverified; this is not a definitive contract, appropriation, expenditure or delivered jobs.";
 review.review="Earlier December 29 agenda/reporting checkpoint: "+earlier+" "+review.review+" Later official motion check: Q1 Sun Mountain Boulevard $4,671,007.30 plus $700,000 contingencies passed 7–0; Q3 $300 youth sponsorship passed 7–0; R1 rezoning 24.812 acres R-1 to R-6 passed 7–0. S2–S4 7–0, S5–S7 airport actions 4–3; S8 no displayed outcome. Q2 amendment 7–0, final terms unverified. General consent O 7–0, individual Obvio permits and N6 terms unverified. Ordinance 11335 background estimates $28,234,400 land/cash plus $40 million infrastructure less up to $3 million offered by developer, estimated $65,234,400; no appropriation by this ordinance. Mayor broader $177 million exposure estimate is attributed and not additive or reconciled.";
 review.limits="Historical agenda/reporting checkpoint: "+review.limits+" Later primary roll call confirms selected motions only. No December 28 minutes listed; original veto PDF contains blank re-adoption signature fields. An application is not a HUD award or executed loan, and an approved motion is not payment or delivery.";
 review.sources.push({title:"City — Ordinance 11335, official background and signed veto",url:"https://puebloco.portal.civicclerk.com/event/1692/files/report/20476"});
}
Object.assign(sourceReviews,nextReviews);
export function applySourceReview(record){
 const change=sourceReviews[record.id]; if(!change)return record;
 const originalText=record.text,originalAbstract=record.abstract;
 const reviewDate=change.date||sourceReviewDate;
 const reviewedFirst=Object.hasOwn(nextReviews,record.id)||['paper:living-nonprofit','paper:canonical-csac-2027'].includes(record.id);
 const originalSources=record.sources||[];
 const seen=new Set();const refs=(reviewedFirst?[...change.sources,...originalSources]:[...originalSources,...change.sources]).filter(s=>!seen.has(s.url)&&seen.add(s.url));
 const amendment=['DATED SOURCE REVIEW — '+reviewDate,'What we found\n'+change.finding,'Why it matters and how it works\n'+change.review,'What you can do and alternatives\n'+change.options,'Evidence limits\n'+change.limits,'Reviewed and original references\n'+change.sources.map(s=>s.title+' — '+s.url).join('\n'),'Related indexed research\n'+change.related.map(s=>s.title+' ('+s.id+')').join('\n')].join('\n\n');
 return {...record,abstract:change.finding,text:originalText+'\n\n'+amendment+'\n',sources:refs,...(reviewedFirst?{originalSources}:{}),originalAbstract,originalTextSha256:sha(originalText),sourceReviewDate:reviewDate,sourceReviewLimits:change.limits,readerOptions:change.options,relatedResearch:change.related};
}
