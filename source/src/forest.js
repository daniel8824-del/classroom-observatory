import * as THREE from 'three';
import { image } from './files.js';
import { AIR } from './night.js';
// 들판 둘레의 숲. 가지와 잎까지 세운 나무 여덟 그루를 미리 찍어 두고(hubble-data/trees.c) 자리마다 세운다.
// treeA: 덮임. treeL: 왼쪽, 앞, 오른쪽에서 비춘 밝기(그늘 포함, 제곱근). 첫 줄 소나무, 둘째 줄 잎 있는 넓은잎나무와 덤불, 셋째 줄 잎 진 모습
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export async function makeForest(hill, uniforms) {
  const load = async (k) => new THREE.TextureLoader().loadAsync(await image(k)), [A, L] = await Promise.all([load('treeA'), load('treeL')]); A.anisotropy = 4;
  let seed = 20261; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), list = [];
  // 숲은 군데군데 트여 있다
  const wood = (a) => clamp(0.5 + 0.62 * Math.sin(a * 3 + 0.8) + 0.45 * Math.sin(a * 7 + 2.1), 0, 1);
  for (let i = 0; i < 1500; i++) { const a = rnd() * 6.2832, far = i % 4 === 3, w = far ? 0.55 : wood(a), bush = i % 5 > 2, r = far ? 160 + 70 * rnd() : (bush ? 72 : 78) + 75 * rnd() ** 0.8; if (rnd() > (bush ? 0.35 : 0.07) + w * 0.75) continue;
    const pine = !bush && rnd() < 0.55, h = bush ? 1.6 + 2.6 * rnd() : (6.5 + 7.5 * rnd()) * (0.62 + 0.38 * w), c = bush ? 3 : pine ? (rnd() * 4) | 0 : (rnd() * 3) | 0; list.push([r, a, h, c, pine ? 0 : 1, rnd(), h * (rnd() < 0.5 ? -1 : 1) * (0.92 + 0.2 * rnd())]); }
  list.sort((p, q) => q[0] - p[0]);
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 1, 3, 2]); g.instanceCount = list.length;
  g.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(([r, a, h]) => { const x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, hill(x, z) - h * 0.012, z, h]; })), 4)); g.setAttribute('kind', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(([, , , c, row, u, w]) => [c, row, u, w])), 4));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...uniforms, A: { value: A }, L: { value: L } },
    vertexShader: AIR + `attribute vec4 at,kind; uniform float win,env; uniform vec3 beam; varying vec2 u; varying vec3 k,direct,amb; varying vec4 far; varying float y;
void main(){ vec3 f=normalize(vec3(-at.x,0.,-at.z)),r=vec3(f.z,0.,-f.x); float s=sign(kind.w),bare=step(.5,kind.y)*step(.5+.42*kind.z,win); vec3 w=at.xyz+r*position.x*abs(kind.w)+vec3(0.,position.y*at.w,0.);
  // 그림의 왼쪽은 r의 반대쪽. 뒤집어 세운 나무는 빛도 뒤집는다
  vec3 l=vec3(dot(moon,r)*s,moon.y,dot(moon,f)); vec2 q=vec2(position.x*s+.5,position.y); u=vec2((kind.x+q.x)/4.,1.-(kind.y+bare+1.-q.y)/3.);
  vec3 tint=(kind.y<.5?vec3(.021,.030,.015):bare>.5?vec3(.031,.027,.023):vec3(.027,.038,.014))*(.75+.5*fract(kind.z*7.));
  // 달빛은 옆이나 앞에서, 뒤에서 오면 잎을 비집고 나온 만큼만. 하늘빛은 사방에서
  far.rgb=air(normalize(vec3(w.x,.035*length(w.xz),w.z))); vec2 h=l.xz/max(length(l.xz),1e-4); k=vec3(max(-h.x,0.),max(h.y,0.),max(h.x,0.)); k*=k; float back=max(-h.y,0.),top=smoothstep(.45,.95,l.y)*.7; k=mix(k+back*back*.04,vec3(.3333),top);
  float d=length(w.xz); far.a=exp(-d/520.); direct=tint*beam*.3183; amb=tint*env*(air(vec3(0.,1.,0.))*.6+far.rgb*.4)*.55*.3333; y=w.y; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: `varying vec2 u; varying vec3 k,direct,amb; varying vec4 far; varying float y; uniform sampler2D A,L;
void main(){ float al=smoothstep(.03,.97,texture2D(A,u).r); if(al<.01) discard; vec3 b=texture2D(L,u).rgb; b*=b*1.4;
  vec3 c=direct*dot(k,b)+amb*(b.r+b.g+b.b); float f=1.-far.a*(1.-.26*exp(-max(y,0.)*.45)); gl_FragColor=vec4(mix(c,far.rgb,f),al); }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 4; return o;
}
