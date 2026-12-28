import * as A from 'astronomy-engine';
import * as THREE from 'three';
import { image, text } from './files.js';
// 접안렌즈 속 달: 탐사선이 잰 높낮이에 그때의 햇빛을 비춰 구덩이 그림자까지 셈한다
const R = Math.PI / 180, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], vec = (v) => [v.x, v.y, v.z], sub = (a, b) => a.map((v, i) => v - b[i]);
/** 달에 붙은 좌표(x 는 경도 0, z 는 북극)로 본 관측자, 해, 하늘의 동과 북. 관측 장소의 시차까지 넣는다 */
export function moonPose(t, place) {
  const at = A.MakeTime(t), eye = vec(A.ObserverVector(at, place, false)), m = vec(A.GeoVector(A.Body.Moon, at, true)), sun = vec(A.GeoVector(A.Body.Sun, at, true)), g = sub(m, eye), u = unit(g), te = at.AddDays((-Math.hypot(...g) * 499.004784) / 86400), ax = A.RotationAxis(A.Body.Moon, te), z = unit(vec(ax.north)), n = unit([-z[1], z[0], 0]), k = cross(z, n), c = Math.cos(ax.spin * R), s = Math.sin(ax.spin * R), x = n.map((v, i) => v * c + k[i] * s), y = cross(z, x), to = (v) => [dot(v, x), dot(v, y), dot(v, z)];
  const ra = Math.atan2(u[1], u[0]), de = Math.asin(u[2]), o = to(u.map((v) => -v)), h = to(unit(sub(sun, m)));
  return { obs: o, sun: h, E: to([-Math.sin(ra), Math.cos(ra), 0]), N: to([-Math.sin(de) * Math.cos(ra), -Math.sin(de) * Math.sin(ra), Math.cos(de)]), lon: Math.atan2(o[1], o[0]) / R, lat: Math.asin(o[2]) / R, sunLon: Math.atan2(h[1], h[0]) / R, sunLat: Math.asin(h[2]) / R, angle: Math.acos(Math.max(-1, Math.min(1, dot(o, h)))) / R };
}
const VS = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
/** 높낮이 되살리기: 넓은 기복(1도 간격, 16비트)에 잔 기복(JPEG)을 더한다. 단위는 km */
const HEIGHT = `varying vec2 u; uniform sampler2D base,fine; uniform vec2 n;
float bs(vec2 uv){ vec2 p=uv*n-.5,i=floor(p),f=p-i,f2=f*f,f3=f2*f; vec2 w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.,w2=(1.+3.*f+3.*f2-3.*f3)/6.,w3=f3/6.,g0=w0+w1,g1=w2+w3,h0=(i-.5+w1/g0)/n,h1=(i+1.5+w3/g1)/n; return g0.y*(g0.x*texture2D(base,h0).r+g1.x*texture2D(base,vec2(h1.x,h0.y)).r)+g1.y*(g0.x*texture2D(base,vec2(h0.x,h1.y)).r+g1.x*texture2D(base,h1).r); }
void main(){ float d=(texture2D(fine,u).r*255.-128.)/127.; gl_FragColor=vec4(bs(u)+sign(d)*pow(abs(d),1./.6)*4.5,0.,0.,1.); }`;
const FACE = `varying vec2 u; uniform sampler2D hm,col; uniform vec3 o,s,E,N; uniform float L,earth; uniform vec2 px; const float PI=3.14159265,RM=1737.4;
vec2 at(vec3 p){ return vec2((atan(p.y,p.x)/PI*180.+100.)/200.,.5+asin(clamp(p.z/length(p),-1.,1.))/PI); }
void main(){ vec2 q=(u*2.-1.)*1.002; float r2=dot(q,q),al=1.-smoothstep(.9985,1.0005,sqrt(r2)); if(al<=0.){ gl_FragColor=vec4(0.); return; } q*=min(1.,.9998/max(sqrt(r2),1e-4)); r2=dot(q,q);
  vec3 X=-E*q.x+N*q.y+o*sqrt(max(0.,1.-r2)); vec2 g=at(X); float cl=max(sqrt(1.-X.z*X.z),.04),h=texture2D(hm,g).r;
  vec3 e=normalize(vec3(-X.y,X.x,1e-6)),n=cross(X,e); vec2 d=vec2(px.x/cl,px.y); float w=px.y*PI*RM*2.;
  float se=(texture2D(hm,g+vec2(d.x,0.)).r-texture2D(hm,g-vec2(d.x,0.)).r)/w,sn=(texture2D(hm,g+vec2(0.,d.y)).r-texture2D(hm,g-vec2(0.,d.y)).r)/w; vec3 m=normalize(X-e*se-n*sn);
  float m0=dot(m,s),mu=max(dot(m,o),.02),f=dot(X,s),v=m0>0.&&f>-.12?1.:0.;
  // 해 쪽으로 나아가며 앞을 가리는 산이 있는지 본다. 해는 점이 아니라 0.53도 크기라 그림자 끝이 흐리다
  if(v>0.&&f<.62){ vec3 P=X*(1.+h/RM); float t=.0011; for(int i=0;i<60;i++){ vec3 Q=P+s*t; float a=length(Q); if(a>1.0063&&f>0.) break; float c=(a-1.-texture2D(hm,at(Q)).r/RM)/(t*.00465); v=min(v,.5+.5*c); if(v<=0.) break; t*=1.092; } v=smoothstep(0.,1.,clamp(v,0.,1.)); }
  vec3 k=texture2D(col,g).rgb; { float y=max(dot(k,vec3(.2126,.7152,.0722)),1e-3); k=pow(k/y,vec3(.5))*pow(y,.5); } // 색 지도는 명암을 키운 것이라, 바다와 고지의 밝기 비가 약 2.2가 되게 되돌린다
   m0=max(m0,0.);
  float B=v*(L*2.*m0/(m0+mu)+(1.-L)*m0); gl_FragColor=vec4(sqrt(clamp(k*(B*1.25+earth)*al,0.,1.)),1.); }`;
/** 그날의 달 얼굴을 한 장 그려 둔다. 접안렌즈 그림은 이 한 장에서 번짐과 배율을 낸다 */
export function makeMoon(R3, changed) {
  let maps = null, busy = null, key = '', face = null; const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), sc = new THREE.Scene(); q.frustumCulled = false; sc.add(q);
  const pass = (m, t) => { const old = R3.getRenderTarget(); q.material = m; R3.setRenderTarget(t); R3.render(sc, cam); R3.setRenderTarget(old); }, tex = async (k, srgb) => { const t = await new THREE.TextureLoader().loadAsync(await image(k)); if (srgb) t.colorSpace = THREE.SRGBColorSpace; else { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } return t; };
  const load = () => (busy ??= (async () => {
    const [fine, col, raw] = await Promise.all([tex('moonH'), tex('moonC', true), text('sky/moonB.txt')]), b = new Int16Array(Uint8Array.from(atob(raw), (c) => c.charCodeAt(0)).buffer), base = new THREE.DataTexture(Uint16Array.from(b, (v) => THREE.DataUtils.toHalfFloat(v / 1000)), 200, 180, THREE.RedFormat, THREE.HalfFloatType); base.minFilter = base.magFilter = THREE.LinearFilter; base.needsUpdate = true; col.anisotropy = 4;
    const w = fine.image.width, h = fine.image.height, hm = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: THREE.RedFormat, depthBuffer: false }), m = new THREE.ShaderMaterial({ uniforms: { base: { value: base }, fine: { value: fine }, n: { value: new THREE.Vector2(200, 180) } }, vertexShader: VS, fragmentShader: HEIGHT, depthTest: false });
    pass(m, hm); m.dispose(); fine.dispose(); base.dispose();
    maps = { mat: new THREE.ShaderMaterial({ uniforms: { hm: { value: hm.texture }, col: { value: col }, px: { value: new THREE.Vector2(1 / w, 1 / h) }, L: { value: 0 }, earth: { value: 0 }, ...Object.fromEntries(['o', 's', 'E', 'N'].map((k) => [k, { value: new THREE.Vector3() }])) }, vertexShader: VS, fragmentShader: FACE, depthTest: false }) };
    key = ''; changed(); })().catch((e) => { busy = null; throw e; }));
  return { load, ready: () => !!maps,
    /** p 는 moonPose, big 은 그릴 크기 */
    face(p, big) { if (!maps) return null; const k = p.obs.concat(p.sun).map((v) => v.toFixed(5)).join() + big; if (k !== key) { key = k; if (!face || face.width !== big) { face?.dispose(); face = new THREE.WebGLRenderTarget(big, big, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); face.texture.anisotropy = 4; }
      const U = maps.mat.uniforms, g = p.angle; for (const [a, b] of [['o', 'obs'], ['s', 'sun'], ['E', 'E'], ['N', 'N']]) U[a].value.set(...p[b]); U.L.value = Math.max(0, 1 - 0.019 * g + 2.42e-4 * g * g - 1.46e-6 * g ** 3); /* McEwen 1996 의 달 광도 법칙 */ U.earth.value = 0.0025 * (1 - Math.cos(g * R)) * 0.5; pass(maps.mat, face); } return face.texture; } };
}
