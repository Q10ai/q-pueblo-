import assert from 'node:assert/strict';
export const documentaryPlacements={
  "civic-courthouse": [
    "v2/kos/governance.html",
    "court"
  ],
  "economic-downtown": [
    "v2/kos/economy.html",
    "downtown"
  ],
  "water-reservoir": [
    "v2/kos/water.html",
    "lake"
  ],
  "history-depot": [
    "v2/kos/history.html",
    "depot"
  ],
  "community-riverwalk": [
    "v2/regional-pulse-2026-11-27.html",
    "riverwalk"
  ],
  "atlas-riverwalk": [
    "v2/maps.html",
    "riverwalk"
  ],
  "water-infrastructure": [
    "v2/maps.html",
    "lake"
  ]
};
export const photoMetadata={
  "court": {
    "title": "Dennis Maes Judicial Building",
    "source": "https://commons.wikimedia.org/wiki/File:Dennis_Maes_Pueblo_Judicial_Building.JPG",
    "author": "Jeffrey Beall",
    "date": "2019-02-14",
    "license": "CC BY 4.0",
    "license_url": "https://creativecommons.org/licenses/by/4.0/",
    "size": [
      768,
      441
    ],
    "public_sha256": "1e425839b253d9e62328823b05dc6cc635e38fa44fc3f3bdc53d83636faadbb9",
    "sourceSize": [
      960,
      551
    ]
  },
  "depot": {
    "title": "Union Depot",
    "source": "https://commons.wikimedia.org/wiki/File:Pueblo_Union_Depot_from_Union_Avenue%2C_Pueblo%2C_CO.jpg",
    "author": "Myotus",
    "date": "2023-11-09",
    "license": "CC0 1.0",
    "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
    "size": [
      768,
      453
    ],
    "public_sha256": "397c6f9af01b8e6acf0d130e971f60680937a84d0e9965f3ea6e828db3249273",
    "sourceSize": [
      960,
      566
    ]
  },
  "lake": {
    "title": "Lake Pueblo from the dam",
    "source": "https://commons.wikimedia.org/wiki/File:View_from_Lake_Pueblo_Dam.JPG",
    "author": "Jeffrey Beall",
    "date": "2023-12-06",
    "license": "CC BY 4.0",
    "license_url": "https://creativecommons.org/licenses/by/4.0/",
    "size": [
      768,
      417
    ],
    "public_sha256": "6c5d3d3cd11a1e831044b61a7c01aceb114c813f4dca463c63d5db06412a49ae",
    "sourceSize": [
      960,
      521
    ]
  },
  "riverwalk": {
    "title": "Historic Arkansas Riverwalk",
    "source": "https://commons.wikimedia.org/wiki/File:Pueblo_River_Walk_by_David_Shankbone.jpg",
    "author": "David Shankbone",
    "date": "2008-03-28",
    "license": "CC BY-SA 3.0",
    "license_url": "https://creativecommons.org/licenses/by-sa/3.0/",
    "size": [
      768,
      576
    ],
    "public_sha256": "77cb50f4eb14bbc101a54cfc0138a3923753907d57d8571c94a98eb48d0e16c0",
    "sourceSize": [
      960,
      720
    ]
  },
  "downtown": {
    "title": "Downtown & Arkansas Riverwalk",
    "source": "https://commons.wikimedia.org/wiki/File:Pueblo%2C_Colorado.jpg",
    "author": "Quintin Soloviev",
    "date": "2026-03-21",
    "license": "CC BY 4.0",
    "license_url": "https://creativecommons.org/licenses/by/4.0/",
    "size": [
      768,
      512
    ],
    "public_sha256": "33118b11f9f81c81c297f5a960a53102f201a5a5f572a61975d62d12b7f3bd8c",
    "sourceSize": [
      960,
      640
    ]
  },
  "cityhall": {
    "title": "Pueblo City Hall",
    "source": "https://commons.wikimedia.org/wiki/File:Pueblo_City_Hall_by_David_Shankbone.jpg",
    "author": "David Shankbone",
    "date": "2008-03",
    "license": "CC BY-SA 3.0",
    "license_url": "https://creativecommons.org/licenses/by-sa/3.0/",
    "public_sha256": "211feba761f51addf136bde2cee8edf7253ea01b8f5eb936e970ea20ad470adc",
    "sourceSize": [
      960,
      720
    ],
    "size": [
      768,
      576
    ]
  }
};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// Retain the real-place references as links. The owner requested illustrated
// reader pages, not photographic tiles or invented documentary depictions.
import {localArt} from './project-local-story-art.mjs';
const courthouseReference={
 title:'Historic Pueblo County Courthouse',source:'https://commons.wikimedia.org/wiki/File:Pueblo_County_Courthouse_by_David_Shankbone.jpg',
 author:'David Shankbone',date:'March 2008',license:'CC BY-SA 3.0',license_url:'https://creativecommons.org/licenses/by-sa/3.0/',
 description:'See the actual historic courthouse, distinct from the Dennis Maes Judicial Building.'
};
const credit=p=>esc(p.title+' ('+p.date+'), '+p.author)+' · <a href="'+esc(p.source)+'">Compare with the actual Pueblo location</a> · <a href="'+esc(p.license_url)+'">'+esc(p.license)+'</a>.';
const illustrationNote='Illustration inspired by Pueblo; artistic interpretation, not a photograph, map, or evidence of current conditions.';
export function projectDocumentaryArt({read,write}){
 const receipts=[];
 for(const [name,[route,id]] of Object.entries(documentaryPlacements)){
  let html=read(route);
  const entry=localArt.find(x=>x.name===name);assert(entry?.route===route,'Original illustration placement missing '+name);
  const illustration='/assets/local-story-art/'+name+'.webp',previousPhoto='/assets/pueblo-photographs/'+id+'.webp';
  const reference=id==='court'?courthouseReference:photoMetadata[id];
  const pattern=new RegExp('<img\\b[^>]*src="'+illustration.replaceAll('.','\\.')+'"[^>]*>','g');
  assert.equal([...html.matchAll(pattern)].length,1,'Exactly one preserved illustration '+name);
  const label=entry.landmark+' — '+illustrationNote;
  html=html.replace(pattern,tag=>tag.replace(/title="[^"]*"/,'title="'+esc(label)+'"'));
  const note='<span class="qp-art-note">'+esc(label)+'</span>';
  if(name==='water-infrastructure'){
   assert(html.includes('<span class="qp-local-art-note">Illustrative, not actual dam geometry</span>'));
   html=html.replace('</main>','<p class="qp-art-note">Actual Lake Pueblo reference: '+credit(reference)+' Illustration is not dam geometry or a flood prediction.</p></main>');
  }else{
   const existing=/<span class="qp-art-note">AI-generated illustration inspired by [^<]+<\/span>/;
   assert(existing.test(html),'Original illustration note missing '+name);
   html=html.replace(existing,note+'<p class="qp-art-note">'+credit(reference)+(id==='court'?' '+esc(courthouseReference.description)+' <a href="'+esc(photoMetadata.court.source)+'">Actual Dennis Maes Judicial Building (different location)</a>.':'')+'</p>');
  }
  assert(!html.includes('src="'+previousPhoto+'"'),'Do not replace art with photos '+route);
  write(route,html);
  receipts.push({name,route,display:illustration,displayType:'illustration',displaySize:[640,800],gitBlob:entry.gitBlob,previousPhoto,referenceSource:reference.source,referenceTitle:reference.title,referenceAuthor:reference.author,referenceDate:reference.date,referenceLicense:reference.license,referenceLicenseUrl:reference.license_url,scope:illustrationNote+' Linked photograph is a comparison reference; no claim of exact rendering or original image-generation provenance.'});
 }
 const route='v2/research/council-dec28-2026.html',reference=photoMetadata.cityhall;
 let council=read(route);
 const original=/<img class="qp-story-picture" src="\/assets\/subject-icons\/government\.webp"[^>]*>/;
 const display='/assets/story-tiles/qp-refresh-governance.webp';
 assert(original.test(council),'Existing Council hero missing');
 council=council.replace(original,'<img class="qp-story-picture qp-local-art" src="'+display+'" width="768" height="768" loading="lazy" decoding="async" alt="" title="Pueblo civic illustration; not a photograph or depiction of the December 28 meeting.">');
 const oldFigure='<figure><img src="/assets/story-tiles/qp-refresh-governance.webp" alt="Illustration of Pueblo civic buildings" width="640" loading="lazy"><figcaption>Illustration, not a photograph of the meeting.</figcaption></figure>';
 assert(council.includes(oldFigure),'Existing oversized duplicate Council image missing');
 council=council.replace(oldFigure,'<p class="qp-art-note">Artwork above is a concept illustration, not evidence of the December 28 meeting. Use the original agenda and vote record for decisions.</p>');
 assert(council.includes('<span class="qp-art-note">Concept illustration</span>'));
 council=council.replace('<span class="qp-art-note">Concept illustration</span>','<span class="qp-art-note">Pueblo-inspired civic illustration, not an actual meeting or City Hall portrait.</span><p class="qp-art-note">Actual City Hall, separate historical reference: '+credit(reference)+'</p>');
 assert(!council.includes('src="/assets/pueblo-photographs/cityhall.webp"'));
 write(route,council);
 receipts.push({name:'council-illustration',route,display,displayType:'illustration',displaySize:[768,768],gitBlob:'c8cc4c99878193f2ad2d1f530fab6ff79e94e202',previousPhoto:'/assets/pueblo-photographs/cityhall.webp',referenceSource:reference.source,referenceTitle:reference.title,referenceAuthor:reference.author,referenceDate:reference.date,referenceLicense:reference.license,referenceLicenseUrl:reference.license_url,scope:'Concept illustration, not a photo or record of the meeting. Linked City Hall reference is separate.'});
 write('v2/research/documentary-local-art-receipt.v1.json',JSON.stringify({schema:'qp.local-documentary-art.v2',placements:receipts,priorOriginalsPreserved:true,policy:'Original artwork visible; original real-location photo credits and links retained for comparison. No place depicted as an exact record or evidence of current events.'},null,2)+'\n');
 return receipts;
}
