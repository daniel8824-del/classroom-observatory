import fs from 'node:fs';const A=await import('/tmp/obs/work/source/node_modules/astronomy-engine/esm/astronomy.js');const O=new A.Observer(48.85,2.34,40),T=A.MakeTime(new Date('1774-01-12T00:00Z')),R=A.CombineRotation(A.Rotation_EQJ_EQD(T),A.Rotation_EQD_HOR(T,O));
// 북두칠성: 두베, 메라크, 페크다, 메그레즈, 알리오트, 미자르, 알카이드
const S=[[165.93,61.75],[165.46,56.38],[178.46,53.69],[183.86,57.03],[193.51,55.96],[200.98,54.93],[206.89,49.31]].map(([r,d])=>{r*=Math.PI/180;d*=Math.PI/180;const s=A.HorizonFromVector(A.RotateVector(R,new A.Vector(Math.cos(d)*Math.cos(r),Math.cos(d)*Math.sin(r),Math.sin(d),T)),'normal');return [+s.lon.toFixed(2),+s.lat.toFixed(2)]});
fs.writeFileSync('dip.json',JSON.stringify([0,1,2,3,0].map(i=>S[i]).concat([S[3],S[4],S[5],S[6]])));console.log(S);
