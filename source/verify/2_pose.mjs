import { pose } from '/tmp/obs/work/source/src/planet.js';import * as A from '/tmp/obs/work/source/node_modules/astronomy-engine/esm/astronomy.js';
const out=[];let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;const T=[['jup','2025-12-11T07:24:11Z'],['sat','2026-09-14T10:53:00Z']];for(let i=0;i<300;i++)T.push([i%2?'jup':'sat',new Date(Date.UTC(2000,0,1)+rnd()*51*365.2*864e5).toISOString().slice(0,19)+'Z']);
for(const [i,d] of T){const p=pose(i,new Date(d));out.push([i,d,p.tilt,p.sunTilt,p.cml3,p.cml2,p.E,p.N,p.obs,p.dist])}
import fs from 'fs';fs.writeFileSync('/tmp/val/geo.json',JSON.stringify(out));
