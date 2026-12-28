import * as THREE from 'three';
import { text } from './files.js';
import { NOISE, starColor } from './night.js';
// 눈으로 볼 때의 별: 가이아 DR3 목록의 자리, 밝기, 빛깔을 점으로 찍는다. 번짐, 초점, 공기 떨림은 psf.js 의 셈을 그대로 쓴다
export const AIR = 'vec2 air(vec2 a){ vec2 b=a/38.+uT*vec2(1.9,.7),c=a/8.+uT*vec2(-2.6,4.1)+7.; return (vec2(ns(b)+ns(b*1.9+31.+uT*2.3),ns(b+53.)+ns(b*1.9+87.-uT*2.1))-1.)*2.5+(vec2(ns(c),ns(c+91.))-.5)*2.7; }';
/** 눈에 겨우 보이는 등급. 맑고 어두운 하늘에서 406 mm 로 15.4등급쯤이라고 본 어림이다 */
export const faintest = (D) => 15.4 + 5 * Math.log10(D / 406);
let list = null; const sets = {}, TAB = 128;
/** 한 천체 둘레의 별. 여섯 바이트에 동쪽, 북쪽(도, 0.5도가 32767), V 등급, B-V 가 들었다 */
const load = () => (list ??= text('sky/eye.json').then((s) => { const o = JSON.parse(s); for (const k in o) { const raw = atob(o[k]), b = new DataView(Uint8Array.from(raw, (c) => c.charCodeAt(0)).buffer), n = raw.length / 6, p = new Float32Array(n * 3), c = new Float32Array(n * 3), m = new Float32Array(n);
  for (let i = 0; i < n; i++) { p[i * 3] = (-b.getInt16(i * 6, true) / 32767) * 1800; p[i * 3 + 1] = (b.getInt16(i * 6 + 2, true) / 32767) * 1800; m[i] = b.getUint8(i * 6 + 4) / 15; c.set(starColor(Math.max(-0.4, Math.min(2, b.getUint8(i * 6 + 5) / 90 - 0.5))), i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('m', new THREE.BufferAttribute(m, 1)); sets[k] = g; } }).catch((e) => { list = null; throw e; }));
export function makeStars(R, onLoad, onFail) {
  const tab = new THREE.DataTexture(new Float32Array(TAB), TAB, 1, THREE.RedFormat, THREE.FloatType), U = { uO: { value: new THREE.Vector2() }, uH: { value: 1 }, px: { value: 1 }, uT: { value: 0 }, wob: { value: 0 }, lim: { value: 15 }, rm: { value: 1 }, hw: { value: 1 }, area: { value: 1 }, fine: { value: 1 }, tab: { value: tab } }; let bad = false;
  tab.minFilter = tab.magFilter = THREE.NearestFilter; tab.needsUpdate = true;
  const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    // px: 1초가 몇 화소인가. 밝기는 눈처럼 눌러 담고(겨우 보이는 별이 0.05), 넓게 번진 별은 그만큼 어둡다. 밝은 별에서만 빛깔이 느껴진다
    vertexShader: NOISE + `uniform float uT; ${AIR} attribute vec3 color; attribute float m; varying vec3 c; varying float R; varying float g; uniform vec2 uO; uniform float uH,px,wob,lim,rm,area,fine;
void main(){ vec2 s=position.xy-air(position.xy)*wob-uO; float w=2.5*fine*fine,L=.05*pow(pow(10.,.4*(lim-m))*w/max(w,area*px*px),.55); L*=smoothstep(.022,.05,L); float a=max(color.r,max(color.g,color.b)); c=mix(vec3(1.),color/a,clamp((lim-m-3.)/6.,0.,.8))*L;
  g=fine*(.80+.28*sqrt(min(L,9.))); R=max(g*4.2,rm*px+1.); gl_PointSize=min(R*2.,1000.); gl_Position=vec4(s/uH,0.,1.); if(L<=0.) gl_Position=vec4(9.); }`,
    fragmentShader: `varying vec3 c; varying float R,g; uniform float px,rm,hw; uniform sampler2D tab; void main(){ float r=length(gl_PointCoord-.5)*2.*R; if(r>R) discard; float x=clamp(r/px/rm,0.,1.)*${TAB - 1}.,i=floor(x),a=texelFetch(tab,ivec2(int(i),0),0).r,b=texelFetch(tab,ivec2(min(int(i)+1,${TAB - 1}),0),0).r,far=mix(a,b,x-i)*step(r,rm*px);
  float near=exp(-r*r/(2.*g*g))+.004/(1.+r*r/(g*g*4.)); gl_FragColor=vec4(c*mix(near,far,smoothstep(1.2,3.,hw*px)),1.); }` });
  const pts = new THREE.Points(new THREE.BufferGeometry(), mat), sc = new THREE.Scene(), cam = new THREE.Camera(), rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }); pts.frustumCulled = false; sc.add(pts);
  return { texture: rt.texture, ready: (k) => !!sets[k], retry() { bad = false; }, want() { if (!list && !bad) load().then(onLoad, () => { bad = true; onFail(); }); },
    /** look 는 psf() 가 낸 번짐 */
    psf(look) { const n = Math.max(2, look.ee.findIndex((e) => e > 0.96)), top = Math.max(...look.p.slice(0, n)), dr = look.r[1] - look.r[0]; U.rm.value = look.r[n - 1]; let area = 0; for (let i = 0; i < n; i++) area += (look.p[i] / top) * 2 * Math.PI * look.r[i] * dr; U.area.value = area; U.hw.value = look.r[Math.max(1, look.ee.findIndex((e) => e > 0.5))];
      for (let i = 0; i < TAB; i++) { const x = (i / (TAB - 1)) * (n - 1), j = Math.floor(x), f = x - j; tab.image.data[i] = (look.p[j] * (1 - f) + look.p[Math.min(n - 1, j + 1)] * f) / top; } tab.needsUpdate = true; },
    draw(k, o) { if (!sets[k]) return false; if (rt.width !== o.size) rt.setSize(o.size, o.size); pts.geometry = sets[k]; U.uO.value.set(o.x, o.y); U.uH.value = o.half; U.px.value = o.size / 2 / o.half; U.uT.value = o.t; U.wob.value = o.wob; U.lim.value = faintest(o.D); U.fine.value = Math.max(0.8, o.size / 900);
      const old = R.getRenderTarget(); R.setRenderTarget(rt); R.setClearColor(0, 1); R.clear(); R.render(sc, cam); R.setRenderTarget(old); R.setClearColor(0, 0); return true; } };
}
