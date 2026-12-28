// 세 날의 토성 자세와 1610년 하늘(별 자리)을 셈해 JSON 으로
import fs from 'node:fs'; const S='/tmp/obs/work/source/';
const {pose,RING,KS}=await import(S+'src/planet.js'); const {PLANET}=await import(S+'src/planet.data.js'); const A=await import(S+'node_modules/astronomy-engine/esm/astronomy.js');
const D={a:'1610-07-29T23:30Z',b:'1612-12-01T18:00Z',c:'1616-08-20T02:00Z',v:'2024-08-22T07:40Z',w:'2022-09-22T03:07Z',u:'2020-07-04T20:55Z',r:'2026-09-14T12:00Z'},out={RING,k:KS.sat,sat:PLANET.sat,d:{}}; const O=new A.Observer(45.4,11.87,20);
for(const k in D){const t=new Date(D[k]),p=pose('sat',t),T=A.MakeTime(t),e=A.Equator('Saturn',T,O,true,true),h=A.Horizon(T,O,e.ra,e.dec,'normal');out.d[k]={date:D[k],...p,alt:h.altitude,az:h.azimuth}}
const T=A.MakeTime(new Date(D.a)),R=A.CombineRotation(A.Rotation_EQJ_EQD(T),A.Rotation_EQD_HOR(T,O)); const f=(ra,de)=>{const v=A.RotateVector(R,new A.Vector(Math.cos(de)*Math.cos(ra),Math.cos(de)*Math.sin(ra),Math.sin(de),T)),s=A.HorizonFromVector(v,'normal');return [s.lon,s.lat]};
const b=Buffer.from(fs.readFileSync('/tmp/obs/out/sky/stars.txt','utf8'),'base64'),st=[];for(let i=0;i<b.length/6;i++){const m=b.readUInt8(i*6+4)/25-2;if(m>6.3)continue;const [az,al]=f(b.readUInt16LE(i*6)/65535*2*Math.PI,b.readInt16LE(i*6+2)/32767*Math.PI/2);if(al>-1&&Math.abs(az-180)<75)st.push([+az.toFixed(2),+al.toFixed(2),+m.toFixed(1),b.readUInt8(i*6+5)])}
const m=A.Equator('Moon',T,O,true,true),mh=A.Horizon(T,O,m.ra,m.dec,'normal');console.log('달',mh.azimuth,mh.altitude,'위상',A.MoonPhase(T));for(const b of ['Jupiter','Mars','Venus','Mercury']){const e=A.Equator(b,T,O,true,true),h=A.Horizon(T,O,e.ra,e.dec,'normal');console.log(b,h.azimuth.toFixed(0),h.altitude.toFixed(0))}
const r=R.rot;out.rot=r;out.stars=st;console.log(st.length,Object.values(out.d).map(d=>[d.date,d.tilt,d.sunTilt,d.alt,A.Illumination('Saturn',A.MakeTime(new Date(d.date))).mag]));
fs.writeFileSync('pose.json',JSON.stringify(out));
