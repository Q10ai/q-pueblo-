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
export function projectDocumentaryArt({read,write}){
 const receipts=[];
 for(const [old,[route,id]] of Object.entries(documentaryPlacements)){
  let html=read(route);
  const p=photoMetadata[id],oldPath='/assets/local-story-art/'+old+'.webp',newPath='/assets/pueblo-photographs/'+id+'.webp';
  const title=esc(p.title+' — actual photograph, '+p.date+'. Local context, not evidence of current service or project status.');
  const credit=esc(p.title+' ('+p.date+'), '+p.author)+' · <a href="'+esc(p.source)+'">Original photo</a> · <a href="'+esc(p.license_url)+'">'+esc(p.license)+'</a>. Resized and converted to WebP; display may crop.';
  const pattern=new RegExp('<img\\b[^>]*src="'+oldPath.replaceAll('.','\\.')+'"[^>]*>','g');
  assert.equal([...html.matchAll(pattern)].length,1,'One existing curated locality placement '+old);
  html=html.replace(pattern,tag=>tag.replace(oldPath,newPath).replace(/width="\d+"/,'width="'+p.size[0]+'"').replace(/height="\d+"/,'height="'+p.size[1]+'"').replace(/title="[^"]*"/,'title="'+title+'"').replace('alt=""','alt="'+esc(p.title)+'"'));
  if(old==='water-infrastructure'){
    assert(html.includes('<span class="qp-local-art-note">Illustrative, not actual dam geometry</span>'));
    html=html.replace('<span class="qp-local-art-note">Illustrative, not actual dam geometry</span>','<span class="qp-local-art-note">Lake Pueblo photograph; example is not a dam geometry or flood prediction.</span>');
    // Keep the credit outside the interactive button.
    const ending=/(<button type="button" data-studio-preset="water"[^>]*>[\s\S]*?<\/button>)/;
    assert(ending.test(html)); // share a locally visible credit elsewhere, not inside a nested control
    html=html.replace('</main>','<p class="qp-art-note">Water example photograph: '+credit+'</p></main>');
  } else {
    const note=/<span class="qp-art-note">AI-generated illustration inspired by [^<]+<\/span>/;
    assert(note.test(html),'Prior illustration label missing '+old);
    html=html.replace(note,'<span class="qp-art-note">Actual Pueblo photograph: '+credit+'</span>');
  }
  assert(!html.includes(oldPath),'Original retained in source archive, not in locality placement');
  write(route,html);
  receipts.push({original:oldPath,route,actual:newPath,...p,scope:'Local context only; no current condition, service or project status inferred.'});
 }
 // The December 28 pre-meeting report had a 640px unbounded duplicate figure that caused mobile overflow.
 // Replace its hero with a verified historical City Hall photo; preserve the report itself and original art in source.
 const route='v2/research/council-dec28-2026.html',p=photoMetadata.cityhall;
 let council=read(route);
 const old='/assets/subject-icons/government.webp',picture='/assets/pueblo-photographs/cityhall.webp';
 const hero=/<img class="qp-story-picture" src="\/assets\/subject-icons\/government\.webp"[^>]*>/;
 assert(hero.test(council),'Existing Council hero missing');
 council=council.replace(hero,'<img class="qp-story-picture qp-local-art" src="'+picture+'" width="768" height="576" loading="lazy" decoding="async" alt="Pueblo City Hall" title="Pueblo City Hall — actual photograph, March 2008. Not a photograph of the December 28 meeting.">');
 const oldFigure='<figure><img src="/assets/story-tiles/qp-refresh-governance.webp" alt="Illustration of Pueblo civic buildings" width="640" loading="lazy"><figcaption>Illustration, not a photograph of the future meeting.</figcaption></figure>';
 assert(council.includes(oldFigure),'Existing oversized Council image missing');
 council=council.replace(oldFigure,'<p class="qp-art-note">The historical photograph above shows City Hall, not the December 28 meeting; use the official agenda and subsequent records for the decision.</p>');
 assert(council.includes('<span class="qp-art-note">Concept illustration</span>'));
 council=council.replace('<span class="qp-art-note">Concept illustration</span>','<span class="qp-art-note">Actual Pueblo photograph: '+esc(p.title+' ('+p.date+'), '+p.author)+' · <a href="'+esc(p.source)+'">Original photograph</a> · <a href="'+esc(p.license_url)+'">'+esc(p.license)+'</a>. Resized and converted to WebP; display may crop.</span>');
 write(route,council);
 receipts.push({original:old,removedDuplicate:'/assets/story-tiles/qp-refresh-governance.webp',route,actual:picture,...p,scope:'Historical City Hall photograph; not a photo or evidence of the meeting, vote or outcome.'});
 write('v2/research/documentary-local-art-receipt.v1.json',JSON.stringify({schema:'qp.local-documentary-art.v1',placements:receipts,priorOriginalsPreserved:true,policy:'Actual Pueblo location photos, no invented resident ethnicity or landmark; conceptual diagrams remain labeled.'},null,2)+'\n');
 return receipts;
}
