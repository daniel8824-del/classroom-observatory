import { pose } from '/tmp/obs/work/source/src/planet.js';import fs from 'fs';
const S=JSON.parse(fs.readFileSync('/tmp/hst/op_ifcu.json')).filter(r=>r.t==='JUPITER-MAPS'&&!/^FQ|F275/.test(r.f));
const o=S.map(r=>{const t=new Date(Date.parse(r.d+'T'+r.tm+'Z')+r.exp*500),p=pose('jup',t),k=206264.806/p.dist;return{k:r.k,t,m:p.moons.map((m,i)=>[i,m.x*k,m.y*k,m.front,m.dark,m.r*k])}});fs.writeFileSync('/tmp/val/mo.json',JSON.stringify(o));
