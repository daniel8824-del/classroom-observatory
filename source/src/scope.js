import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { model } from './files.js';
import { skin, smooth, SHELL } from './skin.js';
// GB-16 쌍안 망원경. © 2026 Kurt Foster, CERN-OHL-P-2.0. 원본 .blend 에서 모양을 바꾸지 않고 삼각형 수만 줄였다
const bytes = (s) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
/** 모형을 읽어 겉면(skin.js)을 입힌다 */
export async function makeScope() {
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); const { scene } = await L.parseAsync(bytes(await model()), ''), az = scene.getObjectByName('gb16_az'), ota = scene.getObjectByName('gb16_ota'), light = scene.getObjectByName('ota_light'), mats = {};
  scene.traverse((o) => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; const m = o.material, n = m.name; if (SHELL.has(n)) smooth(o); o.material = mats[n] ??= skin(new THREE.MeshPhysicalMaterial({ name: n, color: m.color, roughness: m.roughness, metalness: m.metalness })); });
  if (light) light.visible = false; scene.updateMatrixWorld(true);
  // 접안렌즈: 선반의 자리(home)와 꽂는 자리(seat). 값은 원본 모형에서 잰 것이다(tools/export.py 의 SEAT · TRAY)
  const V = (x, y, z) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0), tilt = new THREE.Quaternion().setFromUnitVectors(Y, V(0, -1, -1).normalize()), HOME = { 40: [[0.15771, -0.41036], [0.17462, -0.35891]], 32: [[0.17398, -0.29744], [0.156, -0.24636]], 24: [[0.1184, -0.1985], [0.072, -0.1683]], 19: [[0.01296, -0.15347], [-0.04102, -0.15782]], 13: [[-0.09744, -0.18223], [-0.13755, -0.21861]], 10: [[-0.16735, -0.27237], [-0.17695, -0.32567]] }, eps = [];
  for (const f in HOME) for (const s of [0, 1]) { const n = scene.getObjectByName((f === '24' ? 'ota' : 'mount') + '_ep_' + f + '_' + 'AB'[s]), cap = scene.getObjectByName('mount_ep_' + f + '_' + 'AB'[s] + '_cap'), h = HOME[f][s], home = V(h[0], 0.5185, -h[1]), seat = V(s ? -0.0325 : 0.0325, -0.4557, -0.0901), pv = new THREE.Group(), base = f === '24' ? new THREE.Matrix4().compose(seat, tilt, V(1, 1, 1)) : new THREE.Matrix4().setPosition(home); for (const m of [n, cap]) if (m) { m.updateMatrix(); const k = base.clone().invert().multiply(m.matrix); k.decompose(m.position, m.quaternion, m.scale); pv.add(m); } scene.add(pv); eps.push({ f: +f, s, pv, cap, home, seat }); }
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const q = new THREE.Quaternion(), a = V(0, 0, 0), b = V(0, 0, 0), up = V(0, 0, 0), ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  /** u: 0 선반, 1 꽂힘. 축을 따라 뽑고, 기둥과 망원경의 바깥을 돌아서, 축을 따라 넣는다 */
  function put(e, u) { ota.updateWorldMatrix(true, false); a.copy(e.home); b.copy(e.seat).applyMatrix4(ota.matrixWorld); q.setFromRotationMatrix(ota.matrixWorld).multiply(tilt); up.copy(Y).applyQuaternion(q); const l = ease(u / 0.14), m = Math.max(0, Math.min(1, (u - 0.12) / 0.72)), d = 1 - ease((u - 0.82) / 0.18); const LIFT = 0.075, OUT = 0.97, Z = 0.33; a.y += LIFT * l; const pull = 0.09 * d, far = 0.20; b.addScaledVector(up, pull);
    { const ra = Math.hypot(e.home.x, e.home.z - Z), ta = Math.atan2(e.home.x, e.home.z - Z), bx = b.x + up.x * far, by = b.y + up.y * far, bz = b.z + up.z * far, rb = Math.hypot(bx, bz - Z), tb0 = Math.atan2(bx, bz - Z), tb = ta + Math.atan2(Math.sin(tb0 - ta), Math.cos(tb0 - ta)), o1 = ease(m / 0.34), o2 = ease((m - 0.62) / 0.24), th = ta + (tb - ta) * ease((m - 0.16) / 0.60), r = (ra + (OUT - ra) * o1) * (1 - o2) + rb * o2, y = a.y + (by - a.y) * ease((m - 0.30) / 0.50), k = ease((m - 0.84) / 0.16); e.pv.position.set(Math.sin(th) * r, y, Z + Math.cos(th) * r).lerp(b, k); if (m <= 0) e.pv.position.copy(a); }
    e.pv.quaternion.identity().slerp(q, ease((m - 0.30) / 0.50)); if (e.cap) e.cap.visible = u < 0.06; }
  /** 지금 끼운 것(now)과 바꾸는 중(from, p: 0..1) */
  const lens = (now, from, p) => { for (const e of eps) { const lag = e.s * 0.07; put(e, e.f === now ? (from ? clamp01((p - 0.47 - lag) / 0.44) : 1) : e.f === from ? 1 - clamp01((p - 0.04 - lag) / 0.44) : 0); } };
  const hood = scene.getObjectByName('mount_hood');
  return { eyeAt: () => V(0.0325, -0.4557, -0.0901).add(V(0, -0.7071, -0.7071).multiplyScalar(0.10)).applyMatrix4(ota.matrixWorld), hood, lens, seatAt: () => V(0, -0.4557, -0.0901).applyMatrix4(ota.matrixWorld), root: scene, mats, ota, az, aim(a, h) { az.rotation.y = Math.PI - (a * Math.PI) / 180; ota.rotation.x = ((90 - h) * Math.PI) / 180; }, light(v) { if (light) light.visible = v; } };
}