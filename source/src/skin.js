import * as THREE from 'three';
// 망원경의 겉면: 매끈한 면의 법선을 다시 셈하고, 탄소섬유의 짜임과 칠의 잔결, 금속마다 다른 거칠기를 넣는다
/** 삼각형을 줄이면서 구겨진 법선을 고친다. 꼭짓점에 모인 면을 넓이와 꼭지각으로 무게를 주어 평균하고, crease 보다 크게 꺾인 면은 섞지 않는다.
 *  lp 는 부품 좌표(미터)로, 무늬를 새길 자리다 */
export function smooth(mesh, crease = 0.82) {
  const g = mesh.geometry, P = g.attributes.position, I = g.index, n = I ? I.count : P.count, S = mesh.scale, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), face = new Float32Array(n), id = new Int32Array(n), ids = new Map();
  for (let i = 0; i < n; i++) { const v = I ? I.getX(i) : i, x = P.getX(v), y = P.getY(v), z = P.getZ(v), k = Math.round(x * 2e5) + ',' + Math.round(y * 2e5) + ',' + Math.round(z * 2e5); let q = ids.get(k); if (q === undefined) ids.set(k, (q = ids.size)); id[i] = q; pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; }
  const T = n / 3, fn = new Float32Array(T * 3), at = (i, j) => [pos[j * 3] - pos[i * 3], pos[j * 3 + 1] - pos[i * 3 + 1], pos[j * 3 + 2] - pos[i * 3 + 2]], len = (a) => Math.hypot(a[0], a[1], a[2]) || 1e-12;
  for (let t = 0; t < T; t++) {
    const i = t * 3, a = at(i, i + 1), b = at(i, i + 2), c = at(i + 1, i + 2), x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0], L = Math.hypot(x, y, z) || 1e-12, dot = (p, q) => Math.acos(Math.max(-1, Math.min(1, (p[0] * q[0] + p[1] * q[1] + p[2] * q[2]) / len(p) / len(q))));
    fn[i] = x / L; fn[i + 1] = y / L; fn[i + 2] = z / L; const A = dot(a, b), B = dot(a.map((v) => -v), c); face[i] = A * L; face[i + 1] = B * L; face[i + 2] = (Math.PI - A - B) * L; }
  const head = new Int32Array(ids.size).fill(-1), next = new Int32Array(n); for (let i = 0; i < n; i++) { next[i] = head[id[i]]; head[id[i]] = i; }
  for (let i = 0; i < n; i++) { const t = ((i / 3) | 0) * 3, x = fn[t], y = fn[t + 1], z = fn[t + 2]; let a = 0, b = 0, c = 0; for (let j = head[id[i]]; j >= 0; j = next[j]) { const u = ((j / 3) | 0) * 3, d = fn[u] * x + fn[u + 1] * y + fn[u + 2] * z; if (d < crease) continue; const w = face[j]; a += fn[u] * w; b += fn[u + 1] * w; c += fn[u + 2] * w; } const L = Math.hypot(a, b, c) || 1; nor[i * 3] = a / L; nor[i * 3 + 1] = b / L; nor[i * 3 + 2] = c / L; }
  const o = new THREE.BufferGeometry(), lp = pos.map((v, i) => v * [S.x, S.y, S.z][i % 3]); o.setAttribute('position', new THREE.BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); o.setAttribute('lp', new THREE.BufferAttribute(lp, 3)); mesh.geometry = o; g.dispose();
}
export const SHELL = new Set(['paint_white', 'asa_white', 'paint_graphite', 'cf_gloss']);
/** glTF 로 옮기며 거칠기가 빠진 금속(빠지면 1, 곧 완전히 무딘 면이 된다)에 준 값. 원본에서 잰 것이 아니라 비슷한 재료를 보고 정했다 */
const ROUGH = { steel: 0.34, alu_black: 0.46, alu_natural: 0.38, alu_black_matte: 0.62, copper_anod: 0.33, brass: 0.3, chrome: 0.09, zinc: 0.42 };
const LAY = 'attribute vec3 lp; varying vec3 vL,vO; varying mat3 vM;', PUT = ' vL=lp; vO=normal; vM=normalMatrix;';
const pattern = (m, body) => { m.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + LAY).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + PUT);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL,vO; varying mat3 vM; float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }')
    .replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>\n{ vec3 A=abs(vO); vec2 q; vec3 U,V; if(A.x>A.z&&A.x>A.y){ q=vL.zy; U=vec3(0.,0.,1.); V=vec3(0.,1.,0.); } else if(A.y>A.z){ q=vL.xz; U=vec3(1.,0.,0.); V=vec3(0.,0.,1.); } else { q=vL.xy; U=vec3(1.,0.,0.); V=vec3(0.,1.,0.); } U=normalize(vM*U); V=normalize(vM*V); ' + body + ' }'); }; m.customProgramCacheKey = () => m.name; };
export function skin(m) {
  const n = m.name; if (n in ROUGH) m.roughness = ROUGH[n];
  // 탄소섬유: 두 올씩 건너 짠 능직(2x2 twill), 올 너비 3 mm. 올마다 둥글어 빛을 받는 자리가 다르고, 그 위를 맑은 수지가 덮는다
  if (n === 'cf_gloss') { m.color.set('#17181c'); m.roughness = 0.36; m.metalness = 0.55; m.clearcoat = 1; m.clearcoatRoughness = 0.05;
    pattern(m, 'vec2 g=q/.003,c=floor(g),f=(g-c)*2.-1.; float fade=1.-smoothstep(.25,.8,max(fwidth(g.x),fwidth(g.y))),over=step(2.,mod(c.x+c.y,4.)); vec3 t=over>.5?U*f.x*.42+V*f.y*.10:V*f.y*.42+U*f.x*.10; normal=normalize(normal+t*fade); diffuseColor.rgb*=1.+fade*((over-.5)*.35+(h2(c)-.5)*.25-.5*pow(over>.5?abs(f.x):abs(f.y),6.)); clearcoatNormal=normalize(clearcoatNormal+(U*(n2(q*90.)-.5)+V*(n2(q*90.+31.)-.5))*.006);'); }
  // 칠한 면: 뿌린 칠이 굳으며 남는 귤껍질 같은 잔결(4 mm)과 판이 살짝 우는 결(25 mm)
  if (n === 'paint_white') { m.clearcoat = 0.55; m.clearcoatRoughness = 0.13; m.roughness = 0.42;
    pattern(m, 'float fade=1.-smoothstep(.2,.7,fwidth(q.x*260.)+fwidth(q.y*260.)); vec2 e=vec2(n2(q*260.)-.5,n2(q*260.+17.)-.5)*.030*fade+vec2(n2(q*40.)-.5,n2(q*40.+9.)-.5)*.010; clearcoatNormal=normalize(clearcoatNormal+U*e.x+V*e.y);'); }
  if (n === 'mirror_coat') m.roughness = 0.02;
  if (n === 'lens_coated') { m.color.set('#2a1c3c'); m.roughness = 0.03; m.metalness = 0.6; m.clearcoat = 1; }
  if (n === 'ray_glow') { m.emissive = new THREE.Color('#ffb35a'); m.emissiveIntensity = 1.4; m.transparent = true; m.opacity = 0.5; m.depthWrite = false; }
  return m;
}
