import * as A from 'astronomy-engine';
import { PLANET } from './planet.data.js';
// 목성과 토성의 그날 모습: 자전축, 자전, 해의 방향, 고리, 목성의 네 위성. 자리는 astronomy-engine, 무늬는 허블 OPAL 자료
const KM = 149597870.7, R = Math.PI / 180, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], vec = (v) => [v.x, v.y, v.z];
export const BODY = { jup: { b: 'Jupiter', a: 71492, c: 66854 }, sat: { b: 'Saturn', a: 60268, c: 54364 } };
export const MOONS = [['io', '이오', 1821.6], ['europa', '유로파', 1560.8], ['ganymede', '가니메데', 2631.2], ['callisto', '칼리스토', 2410.3]];
// 대적점의 체계 II 서경(도, 360 을 넘어 이어 셈). 2025년까지는 관측값(Project Pluto 가 모은 표. 2009년부터 JUPOS, 그 전은 Sky & Telescope/ALPO, 2025-12-01 은 BAA 보고서 4호), 뒤는 해마다 16도 는다고 본 짐작
const GRS = [[2000, 66], [2001, 76], [2002, 77], [2003, 80], [2004.83, 94], [2006.17, 104], [2007.33, 114], [2008.54, 127], [2009.54, 138], [2010.77, 156], [2012, 174], [2013.75, 202], [2015, 226], [2015.92, 236], [2016.92, 258], [2017.75, 280], [2018.83, 296], [2019.83, 320], [2020.92, 347], [2021.92, 365], [2022.83, 386], [2024, 410], [2024.75, 421], [2025.92, 439], [2026.42, 451]];
export function grs(d) { const y = 2000 + d / 365.25, n = GRS.length - 1; if (y >= GRS[n][0]) return GRS[n][1] + 21 * (y - GRS[n][0]); let i = 0; while (i < n - 1 && y > GRS[i + 1][0]) i++; const [a, p] = GRS[i], [b, q] = GRS[i + 1]; return p + ((q - p) * (y - a)) / (b - a); }
/** 하늘의 동(E)과 북(N), 보는 쪽(obs), 해 쪽(sun)을 행성에 붙은 좌표로. cml 은 가운데 경도(서경, 도) */
export function pose(id, t) { const q = BODY[id], at = A.MakeTime(t), g = vec(A.GeoVector(q.b, at, true)), dist = Math.hypot(...g), te = at.AddDays(-dist * KM / 299792.458 / 86400), ax = A.RotationAxis(q.b, te), z = unit(vec(ax.north)), n = unit([-z[1], z[0], 0]), m = cross(z, n);
  const d = te.tt, w3 = id === 'jup' ? 284.95 + 870.536 * d : 38.9 + 810.7939024 * d, d0 = PLANET.jup.d0, w = id === 'jup' ? 284.95 + 870.536 * d0 + 870.27 * (d - d0) - (grs(d) - grs(d0)) : w3; // 구름 지도는 체계 II 로 돌리고, 대적점이 그날의 경도에 오도록 맞춘다
  const c = Math.cos(w * R), s = Math.sin(w * R), x = n.map((v, i) => v * c + m[i] * s), y = cross(z, x), to = (v) => [dot(v, x), dot(v, y), dot(v, z)], u = unit(g), ra = Math.atan2(u[1], u[0]), de = Math.asin(u[2]), h = vec(A.HelioVector(q.b, te));
  const o = to(u.map((v) => -v)), out = { obs: o, sun: to(unit(h).map((v) => -v)), E: to([-Math.sin(ra), Math.cos(ra), 0]), N: to([-Math.sin(de) * Math.cos(ra), -Math.sin(de) * Math.sin(ra), Math.cos(de)]), tilt: Math.asin(o[2]) / R, dist: dist * KM, moons: [] }, lonE = Math.atan2(o[1], o[0]) / R;
  out.sunTilt = Math.asin(out.sun[2]) / R; out.cml3 = ((((w3 - w) - lonE) % 360) + 360) % 360; out.cml2 = id === 'jup' ? ((((43.3 + 870.27 * d - w) - lonE) % 360) + 360) % 360 : out.cml3;
  if (id === 'jup') { out.spot = Math.cos((lonE - 37.95) * R) > 0.35; const J = A.JupiterMoons(te); out.moons = MOONS.map(([k, , r]) => { const p = to([J[k].x * KM, J[k].y * KM, J[k].z * KM]), k0 = dot(p, out.sun), e = Math.hypot(p[0] - k0 * out.sun[0], p[1] - k0 * out.sun[1], (p[2] - k0 * out.sun[2]) * (q.a / q.c)); return { p, r, x: dot(p, out.E), y: dot(p, out.N), front: dot(p, o) > 0, dark: k0 < 0 && e < q.a }; }); }
  return out; }
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
/** 토성의 위도 띠(위 줄)와 고리(아래 줄): 색은 제곱근으로, 고리의 넷째 값은 광학 두께/4 */
export function satTexture(THREE) { const S = PLANET.sat, W = S.nr, d = new Uint8Array(W * 2 * 4), g = bytes(S.g), r = bytes(S.ring), t = bytes(S.tau); for (let i = 0; i < W; i++) { const f = Math.min(S.n - 1.001, (i / (W - 1)) * (S.n - 1)), j = Math.floor(f), k = f - j; for (let c = 0; c < 3; c++) { d[i * 4 + c] = Math.round(g[j * 3 + c] * (1 - k) + g[j * 3 + 3 + c] * k); d[(W + i) * 4 + c] = r[i * 3 + c]; } d[i * 4 + 3] = 255; d[(W + i) * 4 + 3] = t[i]; } const T = new THREE.DataTexture(d, W, 2); T.minFilter = T.magFilter = THREE.LinearFilter; T.needsUpdate = true; return T; }
export const RING = { r0: PLANET.sat.r0, r1: PLANET.sat.r0 + PLANET.sat.dr * (PLANET.sat.nr - 1) }, KS = { jup: PLANET.jup.k, sat: PLANET.sat.k };
/** 셰이더: q(하늘 자리, km)의 색 */
export const GLSL = `uniform int uP; uniform float uFar; uniform vec3 pO,pS,pE,pN,pK,pAx; uniform vec2 pR; uniform vec4 pM[4]; uniform vec3 pMc[4]; uniform sampler2D tp,ts;
  vec3 ringAt(float r,out float tau){ tau=0.; if(r<pR.x||r>pR.y) return vec3(0.); vec4 v=texture2D(ts,vec2((r-pR.x)/(pR.y-pR.x),.75)); tau=v.a*4.; return v.rgb*v.rgb; }
  vec3 planet(vec2 q,float s){ vec3 B=pE*(-q.x)+pN*q.y,o=pO/pAx,b=B/pAx; float a=dot(o,o),h=dot(b,o),D=h*h-a*(dot(b,b)-1.); vec3 c=vec3(0.); float zf=-1e9,edge=pAx.x;
    if(D>0.){ zf=(-h+sqrt(D))/a; vec3 X=B+pO*zf,u=X/pAx,n=normalize(u/pAx); float m=dot(n,pO),m0=dot(n,pS); if(m0>0.){ float lat=asin(clamp(u.z,-1.,1.)); vec3 k=pow(vec3(max(m0,.001)),pK)*pow(vec3(max(m,.03)),pK-1.); vec3 al;
        if(uP==1){ float lo=atan(X.y,X.x)/6.2831853; vec2 g=vec2(s/pAx.x/6.2831853,0.); al=textureGrad(tp,vec2(lo,.5+lat/3.14159265),g/max(m,.2),vec2(0.,g.x*2./max(m,.2))).rgb; }
        else { vec3 v=texture2D(ts,vec2(.5+lat/3.14159265,.25)).rgb; al=v*v; }
        float sh=1.; if(uP==1){ for(int i=0;i<4;i++){ vec3 d=pM[i].xyz-X; float f=dot(d,pS); if(f>0.){ float e=length(d-pS*f),pen=f*.00093*2.; sh*=smoothstep(pM[i].w-pen*.5-s*.5,pM[i].w+pen*.5+s*.5,e); } } }
        else if(pS.z*X.z<0.){ float t=-X.z/pS.z,tau; vec3 H=X+pS*t; ringAt(length(H.xy),tau); sh=exp(-tau/abs(pS.z)); }
        c=al*k*sh; } }
    if(uP==2){ float t=-B.z/pO.z; vec3 H=B+pO*t; float tau; vec3 g=ringAt(length(H.xy),tau); if(tau>0.&&(D<=0.||t>zf)){ vec3 hb=H/pAx,hs=pS/pAx; float a2=dot(hs,hs),b2=dot(hb,hs),d2=b2*b2-a2*(dot(hb,hb)-1.); if(d2>0.&&b2<0.) g=vec3(0.); if(pO.z*pS.z<0.) g*=.12; c=g+c*exp(-tau/abs(pO.z)); } }
    if(uP==1&&uFar<.5) for(int i=0;i<4;i++){ vec3 m=pM[i].xyz; float z=dot(m,pO); vec2 e=q-vec2(-dot(m,pE),dot(m,pN)); float r=length(e); if(D>0.&&z<0.) continue; c=mix(c,pMc[i],1.-smoothstep(pM[i].w-s*.5,pM[i].w+s*.5,r)); }
    return c; }`;
