import * as A from 'astronomy-engine';
import { sky, lean } from './moons.js';
// 금성과 화성: 그 때 지구를 향한 면과 해를 받는 쪽을 여기서만 셈한다(JPL Horizons 와 맞댄 것은 test-planets.mjs)
const R = Math.PI / 180, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => a.map((x) => x / Math.hypot(...a));
/** lit 빛나는 부분(0 .. 1), bend 위상각, limb 밝은 쪽의 방향각, tilt 북극의 방향각, lon 과 lat 가운데의 동경과 위도(도), sun 북극을 위로 세운 화면(오른쪽, 위, 보는 이 쪽)에서 해의 방향 */
export function face(body, t) {
  const s = sky(t, body), to = s.g.map((x) => -x), sun = unit(s.day(A.HelioVector(body, s.back)).map((x) => -x)), cos = dot(to, sun), bend = Math.acos(cos), limb = lean(s, sun), tilt = lean(s), c = (limb - tilt) * R;
  // 가운데의 경도: 행성의 적도에서 J2000 적도와 만나는 자리(node)부터 잰 각에서, 그 때까지 돈 각(spin)을 뺀다
  const ax = A.RotationAxis(body, s.back), a = ax.ra * 15 * R, d = ax.dec * R, eye = A.GeoVector(body, A.MakeTime(t), true), e = unit([-eye.x, -eye.y, -eye.z]), node = [-Math.sin(a), Math.cos(a), 0], next = [-Math.sin(d) * Math.cos(a), -Math.sin(d) * Math.sin(a), Math.cos(d)], lon = Math.atan2(dot(e, next), dot(e, node)) / R - ax.spin;
  return { lit: (1 + cos) / 2, bend: bend / R, limb: (limb + 360) % 360, tilt, lon: ((((lon + 180) % 360) + 360) % 360) - 180, lat: Math.asin(dot(s.pole, to)) / R, sun: [-Math.sin(c) * Math.sin(bend), Math.cos(c) * Math.sin(bend), cos] };
}
/** 해의 북쪽 위에서 내려다본 자리(AU). 해가 가운데이고 지구는 늘 아래에 둔다. 시계 반대 방향으로 돈다 */
export function above(t) { const v = A.HelioVector('Venus', t), e = A.HelioVector('Earth', t), k = (A.EclipticLongitude('Venus', t) - A.EclipticLongitude('Earth', t) - 90) * R, r = v.Length(); return { x: r * Math.cos(k), y: r * Math.sin(k), earth: -e.Length() }; }
