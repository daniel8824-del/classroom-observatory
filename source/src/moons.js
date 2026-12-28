import * as A from 'astronomy-engine';
// 목성의 갈릴레이 위성 넷. 지구에서 본 자리와 가려짐을 여기서만 셈한다(JPL Horizons 와 맞댄 것은 test-moons.mjs)
const SEC = (3600 * 180) / Math.PI, R = A.JUPITER_EQUATORIAL_RADIUS_KM / A.KM_PER_AU, FLAT = A.JUPITER_EQUATORIAL_RADIUS_KM / A.JUPITER_POLAR_RADIUS_KM - 1;
// 이름, 반지름 km, 해와 지구에서 1 AU 떨어졌을 때의 밝기(등급)
const MOONS = { io: ['이오', A.IO_RADIUS_KM, -1.68], europa: ['유로파', A.EUROPA_RADIUS_KM, -1.41], ganymede: ['가니메데', A.GANYMEDE_RADIUS_KM, -2.09], callisto: ['칼리스토', A.CALLISTO_RADIUS_KM, -1.05] };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], add = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), len = (a) => Math.hypot(...a);
/** 그 때의 하늘(그날의 적도): 행성의 자리 at, 동쪽과 북쪽, 행성의 북극. back 은 빛이 떠난 때 */
export function sky(t, body = 'Jupiter') { const now = A.MakeTime(t), rot = A.Rotation_EQJ_EQD(now), day = (v) => { const q = A.RotateVector(rot, new A.Vector(v.x, v.y, v.z, now)); return [q.x, q.y, q.z]; }, at = day(A.GeoVector(body, now, true)), far = len(at), back = now.AddDays(-far / A.C_AUDAY), g = at.map((x) => x / far), c = Math.hypot(g[0], g[1]), east = [-g[1] / c, g[0] / c, 0], north = [-g[2] * east[1], g[2] * east[0], c]; return { day, back, at, far, g, east, north, pole: day(A.RotationAxis(body, back).north) }; }
/** 방향각(도): 북쪽에서 동쪽으로 */
export const lean = (s, v = s.pole) => (Math.atan2(dot(v, s.east), dot(v, s.north)) * 180) / Math.PI;
export const tilt = (t) => lean(sky(t));
/** 위성 m 에서 to 쪽으로 그은 줄이 납작한 목성을 지나는가: 0 안 지남, 1 위성이 목성보다 to 에 가까움, -1 목성 너머 */
function crosses(m, to, pole) { const round = (v) => add(v, pole, dot(v, pole) * FLAT), p = round(m), d = round(to), l = len(d), a = dot(p, d) / l; return len(add(p, d, -a / l)) < R ? Math.sign(a) : 0; }
/** 목성 가운데에서 잰 자리. x 동쪽, y 북쪽, r 보이는 반지름(초), state 는 seen, front(목성 앞), behind(목성 뒤), shadow(목성 그림자 속) 가운데 하나 */
export function moons(t) { const s = sky(t), all = A.JupiterMoons(s.back), sun = s.day(A.HelioVector('Jupiter', s.back)).map((x) => -x); return Object.entries(MOONS).map(([id, [n, km, h]]) => { const m = s.day(all[id]), p = add(s.at, m), z = dot(p, s.g), eye = crosses(m, p.map((x) => -x), s.pole); return { n, x: Math.atan2(dot(p, s.east), z) * SEC, y: Math.atan2(dot(p, s.north), z) * SEC, r: (km / A.KM_PER_AU / z) * SEC, mag: h + 5 * Math.log10(len(sun) * s.far), state: eye > 0 ? 'front' : eye < 0 ? 'behind' : crosses(m, add(sun, m, -1), s.pole) < 0 ? 'shadow' : 'seen' }; }); }
/** 목성의 적도를 따라 잰 자리(초). 오른쪽이 서쪽 */
export const along = (m, k) => m.y * Math.sin((k * Math.PI) / 180) - m.x * Math.cos((k * Math.PI) / 180);
