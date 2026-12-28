import { psf, airy } from '/tmp/obs/work/source/src/psf.js';
// 1) 가리지 않은 거울: 첫 어두운 고리, 둘레 에너지 83.8 %  2) 34 % 가린 거울 3) 공기만(큰 거울)
const th=[...Array(6000)].map((_,i)=>i*.0002);
for(const e of [0,.34]){const a=airy(406,e,550,0,th);let i=1;while(a[i+1]<a[i])i++;let s=0,m=0,pk=0;const L=550e-6/406*206264.8;const big=[...Array(60000)].map((_,k)=>k*.0005),b=airy(406,e,550,0,big);b.forEach((v,k)=>{s+=v*big[k];if(big[k]<th[i])m+=v*big[k]});for(let k=i;k<4000;k++)pk=Math.max(pk,a[k]);console.log('가림',e,'첫 어두운 고리',th[i].toFixed(4),'초 =',(th[i]/L).toFixed(4),'λ/D, 그 안의 빛',(m/s*100).toFixed(1),'% 첫 밝은 고리',(pk*100).toFixed(2),'%')}
for(const s of [1,2,4]){const p=psf({D:4000,eps:0,seeing:s});console.log('공기',s,'FWHM',p.fwhm.toFixed(3))}
