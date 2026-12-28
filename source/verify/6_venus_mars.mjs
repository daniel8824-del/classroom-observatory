import {face} from '/tmp/obs/work/source/src/planets.js';import * as A from '/tmp/obs/work/source/node_modules/astronomy-engine/esm/astronomy.js';import fs from 'fs';
const TT=(y,m,d)=>new Date(Date.UTC(y,m-1,d)-59e3);let f=face('Mars',TT(1992,11,9));console.log('Meeus 42.a De 12.44 CM 111.55W P 347.64 k .9012 |',f.lat.toFixed(2),((-f.lon+360)%360).toFixed(2),((f.tilt+360)%360).toFixed(2),f.lit.toFixed(4));
f=face('Venus',TT(1992,12,20));console.log('Meeus 41.a k .647 |',f.lit.toFixed(4));
let s=11;const r=()=>(s=s*16807%2147483647)/2147483647,o=[];for(let i=0;i<300;i++){const b=i%2?'Mars':'Venus',d=new Date(Math.round(Date.UTC(2000,0,1)+r()*51*365.2*864e5));const q=face(b,d);o.push([b,+d,q.lit,q.limb,q.lat,q.lon,q.tilt])}fs.writeFileSync('pl.json',JSON.stringify(o))
