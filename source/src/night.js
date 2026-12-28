import * as THREE from 'three';
import { text } from './files.js';
// 밤하늘: 나사의 은하수 지도, 히파르코스 별 4만 1천 개, 대기, 먼 산
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const NOISE = 'float hs(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }';
/** 하늘의 바탕 빛: 대기광, 먼 마을의 불빛, 어스름, 달빛. 밝기는 눈으로 고른 값이다 */
export const AIR = `uniform vec3 sun,moon; uniform float moonK;
vec3 air(vec3 n){ float h=max(n.y,0.); vec2 a=normalize(n.xz+1e-5);
  vec3 c=vec3(.0024,.0040,.0092)+vec3(.0088,.0122,.0168)*exp(-h*4.);
  float t=max(dot(a,vec2(.78,.62)),0.); c+=vec3(.085,.055,.032)*(.10+t*t*t)*exp(-h*10.);
  float d=smoothstep(-.31,-.13,sun.y); d*=d; float s=max(dot(a,normalize(sun.xz)),0.); c+=d*(vec3(.008,.018,.046)*(.5+.5*s)+vec3(.20,.085,.030)*s*s*exp(-h*8.));
  float m=max(dot(n,moon),0.); c+=moonK*(vec3(.0070,.0135,.0290)*(1.+.8*exp(-h*3.))+vec3(.020,.024,.032)*pow(m,24.));
  return c; }`;
const SKYV = 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
/** 색지수(B-V)에서 별 표면의 온도(Ballesteros 2012), 온도에서 흑체의 색(선형 sRGB) */
export function starColor(bv) {
  const T = 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62)), x = T <= 4000 ? -0.2661239e9 / T ** 3 - 0.2343589e6 / T ** 2 + 0.8776956e3 / T + 0.17991 : -3.0258469e9 / T ** 3 + 2.1070379e6 / T ** 2 + 0.2226347e3 / T + 0.24039;
  const y = T <= 2222 ? -1.1063814 * x ** 3 - 1.3481102 * x * x + 2.18555832 * x - 0.20219683 : T <= 4000 ? -0.9549476 * x ** 3 - 1.37418593 * x * x + 2.09137015 * x - 0.16748867 : 3.081758 * x ** 3 - 5.8733867 * x * x + 3.75112997 * x - 0.37001483;
  const X = x / y, Z = (1 - x - y) / y, c = [3.2406 * X - 1.5372 - 0.4986 * Z, -0.9689 * X + 1.8758 + 0.0415 * Z, 0.0557 * X - 0.204 + 1.057 * Z].map((v) => Math.max(0, v)), l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  return c.map((v) => v / l);
}
const starMaterial = (tw, dim) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { k: { value: 1 }, t: { value: 0 }, m: { value: new THREE.Matrix3() }, tw: { value: tw }, lift: { value: tw === 1 ? 1 : 0 }, dim },
  // 빛의 세기는 등급에서 그대로(5등급에 100배). 화면에 담을 수 있는 한계(34)를 넘는 시리우스와 금성만 눌린다. 낮을수록 공기를 많이 지나 어둡고 붉어지고, 더 심하게 반짝인다
  vertexShader: `attribute vec3 color; attribute vec2 s; varying vec3 c; varying float q; uniform float k,t,tw,dim,lift; uniform mat3 m;
void main(){ vec3 p=m*position;
  // 대기의 굴절(Saemundsson, 섭씨 10도 1010 hPa). 지평선의 별은 반 도쯤 떠올라 보인다. 행성은 이미 넣은 자리로 온다
  if(lift>.5){ float a0=degrees(asin(clamp(p.y,-1.,1.))),hd=max(a0,-1.),rf=1.02/tan(radians(hd+10.3/(hd+5.11)))/60.; if(a0<-1.) rf*=(a0+90.)/89.; float a1=radians(a0+rf); p=vec3(p.xz*cos(a1)/max(length(p.xz),1e-5),sin(a1)).xzy; }
  float h=max(p.y,.004),X=1./(h+.50572*pow(degrees(asin(min(h,1.)))+6.07995,-1.6364));
  float a=min(.5,.085*pow(X,1.15))*tw; vec3 w=vec3(0.,.35,.8)*min(1.5,(X-1.)*.3);
  vec3 n=sin(t*(17.+s.y*19.)+s.y*620.+w)*.5+sin(t*(31.+s.y*23.)+s.y*911.+w*1.6)*.35+sin(t*(7.+s.y*5.)+s.y*233.+w*.6)*.4;
  c=color*12.*sqrt(dim)*pow(10.,-.4*s.x)*pow(vec3(10.),-.4*vec3(.10,.16,.27)*(X-1.))*exp(a*n-a*a*.2)*smoothstep(-.004,.01,p.y);
  float P=max(c.r,max(c.g,c.b)); c*=min(1.,34./max(P,1e-4)); P=min(P,34.); q=2.6+1.5*sqrt(P); gl_PointSize=q*k*2.; gl_Position=projectionMatrix*modelViewMatrix*vec4(p*2500.,1.); }`,
  fragmentShader: 'varying vec3 c; varying float q; void main(){ float r=length(gl_PointCoord-.5)*2.*q; gl_FragColor=vec4(c*(exp(-r*r*.5)+.010/pow(1.+r*r*.16,1.5))*smoothstep(q,q*.7,r),1.); }' });
export async function makeSky(tex) {
  const sun = { value: new THREE.Vector3(0, -1, 0) }, moon = { value: new THREE.Vector3(0, -1, 0) }, moonK = { value: 0 }, dim = { value: 1 }, m = { value: new THREE.Matrix3() }, root = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3000, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { map: { value: tex }, m, sun, moon, moonK, dim }, vertexShader: SKYV,
    // 달이 밝거나 어스름이면(dim) 사진기가 노출을 줄이는 만큼 은하수가 묻힌다. 은하수 파일은 밝기의 제곱근을 담았다. 낮은 하늘에서는 별처럼 공기에 가려 흐려진다
    fragmentShader: AIR + ' varying vec3 d; uniform sampler2D map; uniform mat3 m; uniform float dim; void main(){ vec3 n=normalize(d),e=n*m; float ra=atan(e.y,e.x)/6.2831853,de=asin(clamp(e.z,-1.,1.))/3.1415927,h=max(n.y,.004),X=1./(h+.50572*pow(degrees(asin(h))+6.07995,-1.6364)); vec3 g=textureLod(map,vec2(.5-ra,.5+de),0.).rgb; g*=g; vec3 c=air(n)+dim*g*vec3(.47,.44,.45)*pow(vec3(10.),-.4*vec3(.10,.16,.27)*(X-1.)); gl_FragColor=vec4(c,1.); }' }));
  dome.frustumCulled = false; dome.renderOrder = -3; root.add(dome);
  // 별: 적경, 적위, 등급, 색지수를 여섯 바이트씩
  const raw = atob(await text('sky/stars.txt')), b = new DataView(Uint8Array.from(raw, (c) => c.charCodeAt(0)).buffer), N = raw.length / 6, p = new Float32Array(N * 3), c = new Float32Array(N * 3), s = new Float32Array(N * 2), R = Math.PI / 180, table = Array.from({ length: 256 }, (_, i) => starColor(clamp(i / 90 - 0.5, -0.4, 2)));
  for (let i = 0; i < N; i++) { const ra = (b.getUint16(i * 6, true) / 65535) * 360 * R, de = (b.getInt16(i * 6 + 2, true) / 32767) * 90 * R; p.set([Math.cos(de) * Math.cos(ra), Math.cos(de) * Math.sin(ra), Math.sin(de)], i * 3); c.set(table[b.getUint8(i * 6 + 5)], i * 3); s[i * 2] = b.getUint8(i * 6 + 4) / 25 - 2; s[i * 2 + 1] = (i * 0.61803) % 1; }
  const points = (p, c, s, mat) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 2)); const o = new THREE.Points(g, mat); o.frustumCulled = false; o.renderOrder = 3; root.add(o); return o; };
  const stars = points(p, c, s, starMaterial(1, dim)); stars.material.uniforms.m = m;
  // 행성은 점이 아니라 작은 원이라 덜 반짝인다. 금성, 목성, 화성, 토성 차례
  const planets = points(new Float32Array(12), new Float32Array(12), new Float32Array(8), starMaterial(0.2, dim)); [0.82, 0.83, 1.36, 1.04].forEach((v, i) => { planets.geometry.attributes.color.array.set(starColor(v), i * 3); planets.geometry.attributes.s.array[i * 2 + 1] = 0.13 + i * 0.21; });
  // 먼 산 세 겹: 멀수록 하늘빛에 잠긴다. 실제 어느 곳의 산이 아니라 지어낸 모양이다
  const hills = new THREE.Mesh(new THREE.CylinderGeometry(1400, 1400, 420, 96, 1, true), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, uniforms: { sun, moon, moonK }, vertexShader: SKYV,
    fragmentShader: NOISE + AIR + ` varying vec3 d; float fb(vec2 p){ float a=0.,w=.5; for(int i=0;i<5;i++){ a+=w*(1.-abs(ns(p)*2.-1.)); p=p*2.07+7.3; w*=.48; } return a; }
void main(){ vec3 n=normalize(d); vec2 a=normalize(n.xz); float e=n.y,w=max(fwidth(e),1e-4),al=0.; vec3 far=air(normalize(vec3(a.x,.035,a.y))),c=far;
  for(int j=0;j<3;j++){ float f=float(j),H=(.026-.009*f)+(.088-.024*f)*pow(fb(a*(1.9+f*1.5)+f*11.7),1.9)*(.45+.55*ns(a*1.6+f*3.)),tree=(ns(a*vec2(900.,900.))-.5)*.0012*f,k=smoothstep(H+tree+w,H+tree-w,e);
    vec3 s=mix(vec3(.0009,.0013,.0020)*(1.+moonK*2.),far,(.66-.22*f)+.34*exp(-max(e,0.)*(48.-8.*f))); c=mix(c,s,k); al=max(al,k); }
  if(al<.01) discard; gl_FragColor=vec4(c,al); }` })); hills.position.y = 150; hills.frustumCulled = false; hills.renderOrder = 1; root.add(hills);
  return { root, stars, planets, light: { sun, moon, moonK }, sun: sun.value, moon: moon.value, m: m.value, set moonK(v) { moonK.value = v; }, get moonK() { return moonK.value; }, set dim(v) { dim.value = v; },
    tick(t) { stars.material.uniforms.t.value = planets.material.uniforms.t.value = t; }, dots(k) { stars.material.uniforms.k.value = planets.material.uniforms.k.value = k; } };
}
