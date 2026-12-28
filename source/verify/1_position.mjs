import fs from 'node:fs';import * as A from '/tmp/obs/work/source/node_modules/astronomy-engine/esm/astronomy.js';
const mode=process.argv[2]||'old';const src=fs.readFileSync(process.argv[3]||'/tmp/obs/work/source/src/sky.js','utf8').replace("'astronomy-engine'","'/tmp/obs/work/source/node_modules/astronomy-engine/esm/astronomy.js'");fs.writeFileSync('/tmp/val/sky_'+mode+'.mjs',src);
const S=await import('/tmp/val/sky_'+mode+'.mjs');let s=1;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;const out=[];
for(let i=0;i<3000;i++){const p=S.PLACES[i%S.PLACES.length];S.setPlace(p);const t=new Date(Date.UTC(2000,0,2)+rnd()*(Date.UTC(2050,11,30)-Date.UTC(2000,0,2)));const r={t:+t,lat:p.lat,lon:p.lon,n:p.n,b:{}};for(const id of Object.keys(S.TARGETS)){const w=S.where(id,t);r.b[id]=[w.alt,w.az,w.arcsec]}r.ph=S.phase(t);out.push(r)}
fs.writeFileSync('dump_'+mode+'.json',JSON.stringify({T:Object.fromEntries(Object.entries(S.TARGETS).map(([k,v])=>[k,[v.ra,v.dec,v.body,v.km]])),R:out}));
