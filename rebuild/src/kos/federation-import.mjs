// Q Pueblo one-way KOS federation projection importer.
//
// This is a PURE, OFFLINE metadata adapter: no network, memory write, browser
// activation or automatic publication. Trusted source bytes, confidential Q10
// paths, retrieval credentials and unsupported claims never cross this boundary.
const ROOT_KEYS=new Set(["schema","tenant","tileSlug","asOfEpoch","reviewState",
 "publicationAuthorized","liveRetrievalConnected","sourceCount","receiptSha256",
 "requestSha256","sources","claims","findings","limit"]);
const SOURCE_KEYS=new Set(["sourceRef","sha256","sourceType","sourceFamily",
 "locator","publicUrl","observedAtEpoch","status"]);
const SHA=/^[a-f0-9]{64}$/;
const TXT=/^[A-Za-z0-9 ._:,#;()-]{1,120}$/;
const ALLOWED_TYPES=new Set(["WEB","LOCAL","API","GITHUB","GOOGLE_DRIVE",
 "DATABASE","LIBRARY_LICENSED","USER_UPLOAD"]);
const strictKeys=(o,allowed)=>o&&typeof o==="object"&&!Array.isArray(o)&&
 Object.keys(o).every(k=>allowed.has(k));
const safeURL=s=>{
 if(typeof s!=="string"||s.length>2048)return false;
 try{
  const u=new URL(s);
  const h=u.hostname.toLowerCase();
  if(u.protocol!=="https:"||u.username||u.password||u.hash||!h||h==="localhost"
   ||/\.(?:local|internal|lan)$/.test(h)
   ||/^(?:127\.|10\.|192\.168\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(h)
   ||h==="[::1]"||h.startsWith("[fc")||h.startsWith("[fd"))return false;
  const keys=new Set(["token","access_token","refresh_token","apikey",
    "api_key","key","secret","signature","sig","auth","authorization",
    "password","credential","x-amz-signature"]);
  return [...u.searchParams.keys()].every(k=>!keys.has(k.toLowerCase()));
 }catch{return false;}
};
const requireValid=(ok,reason)=>{if(!ok)throw new TypeError(reason);};

export function validateFederatedPublicCandidate(x,expectedTile){
 requireValid(strictKeys(x,ROOT_KEYS),"Unexpected private or unsupported federation field");
 requireValid(x.schema==="qp.kos.federation-public-candidate.v1","Wrong federation schema");
 requireValid(x.tenant==="qpueblo"&&x.tileSlug===expectedTile
   &&/^[a-z][a-z0-9-]{1,70}$/.test(x.tileSlug),"Cross-tenant or cross-tile evidence");
 requireValid(x.reviewState==="HUMAN_EDITORIAL_REVIEW_REQUIRED"
   &&x.publicationAuthorized===false&&x.liveRetrievalConnected===false,
   "Unapproved source candidate tried to assert authority");
 requireValid(Number.isSafeInteger(x.asOfEpoch)&&x.asOfEpoch>0,"Missing source timestamp");
 requireValid(SHA.test(x.receiptSha256)&&SHA.test(x.requestSha256),"Evidence receipt missing");
 requireValid(Array.isArray(x.sources)&&x.sources.length<=50&&
  x.sourceCount===x.sources.length,"Invalid bounded source set");
 requireValid(Array.isArray(x.claims)&&x.claims.length===0&&
  Array.isArray(x.findings)&&x.findings.length===0,
  "Unsupported factual findings in unreviewed federation projection");
 requireValid(typeof x.limit==="string"&&x.limit.length<500,"Unbounded disclosure text");
 const seen=new Set();
 for(const s of x.sources){
  requireValid(strictKeys(s,SOURCE_KEYS),"Unexpected private source field");
  requireValid(/^sha256:[a-f0-9]{64}$/.test(s.sourceRef)&&
    SHA.test(s.sha256),"Unqualified source identity");
  requireValid(ALLOWED_TYPES.has(s.sourceType)&&
    TXT.test(s.sourceFamily)&&TXT.test(s.locator),
    "Unsafe source family or locator");
  requireValid(s.status==="SOURCE_METADATA_NOT_CLAIM_VERIFICATION"&&
    Number.isSafeInteger(s.observedAtEpoch)&&s.observedAtEpoch>0,
    "Unverified source facts wrongly promoted");
  requireValid(safeURL(s.publicUrl),"Unsafe external source link");
  requireValid(!seen.has(s.sourceRef),"Duplicate source identity");
  seen.add(s.sourceRef);
 }
 return Object.freeze({
  schema:"qp.kos.public-source-navigation.v1",
  subjectId:"qp:subject:"+x.tileSlug,
  asOfEpoch:x.asOfEpoch,
  sourceCount:x.sources.length,
  sources:x.sources.map(s=>Object.freeze({
    sourceRef:s.sourceRef,
    url:s.publicUrl,
    sourceFamily:s.sourceFamily,
    locator:s.locator,
    evidenceSha256:s.sha256,
    observedAtEpoch:s.observedAtEpoch,
    reviewState:"UNVERIFIED_CANDIDATE"
  })),
  readOnly:true,releaseState:"HUMAN_REVIEW_REQUIRED",
  noPrivateDataImported:true,generatedFactualClaims:0
 });
}
