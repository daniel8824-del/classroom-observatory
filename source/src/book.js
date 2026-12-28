import { moons, tilt, along } from './moons.js';
import { face, above } from './planets.js';
import { where } from './sky.js';
// 관측 공책: 밤마다 한 줄, 가운데 동그라미는 목성이고 양옆의 점은 그때 보인 위성이다. 갈릴레이가 1610년 1월에 그린 공책의 방식
export const NIGHTS = 8, night = (t) => { const d = new Date(t), k = tilt(d); return { t: +d, at: moons(d).map((m) => ({ ...m, u: along(m, k) })) }; };
const HALF = 640, INK = ['#f2a65a', '#ffd0a0', '#f3f1ea', '#8b8d9b'], date = (t, short) => new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: short ? 'numeric' : 'long', day: 'numeric' }).format(t).replace(/^(\d+)\. (\d+)\.$/, '$1/$2');
/** 두 밤 사이에 위성이 지나간 길. 한 시간마다 셈한다 */
const way = (a, b) => { if (a.next !== b.t) { const n = Math.max(1, Math.round((b.t - a.t) / 36e5)); a.next = b.t; a.way = Array.from({ length: n + 1 }, (_, i) => [i / n, night(a.t + (i / n) * (b.t - a.t)).at.map((m) => m.u)]); } return a.way; };
/** 공책 한 쪽을 svg 글로. rows 는 밤, tied 면 같은 위성끼리 잇고 이름을 붙인다 */
export function page(rows, tied, w, h) {
  const short = w < 200, left = short ? 32 : 62, foot = short ? 32 : 20, step = (h - foot) / NIGHTS, fs = Math.min(short ? 10.5 : 12, Math.max(9.5, step * 0.84)), mid = (left + w) / 2, k = (w - left) / 2 / HALF, X = (u) => (mid + u * k).toFixed(1), Y = (i) => step * (i + 0.5), last = rows.length - 1; let s = '';
  for (let i = 0; i <= NIGHTS; i++) s += `<path d="M0 ${(step * i).toFixed(1)}H${w}" stroke="rgba(243,241,234,.09)"/>`;
  if (tied) INK.forEach((c, j) => { let d = ''; rows.slice(0, -1).forEach((a, i) => way(a, rows[i + 1]).forEach(([f, u]) => { d += (d ? 'L' : 'M') + X(u[j]) + ' ' + (Y(i) + f * step).toFixed(1); })); s += `<path class="way" d="${d}" fill="none" stroke="${c}" stroke-width="${j ? 1 : 1.7}"${j === 1 ? ' stroke-dasharray="3 2.5"' : ''} opacity="${j ? 0.75 : 1}"/>`; });
  rows.forEach((r, i) => { s += `<g class="night"><text x="0" font-size="${fs}" y="${(Y(i) + 4).toFixed(1)}" fill="${i === last ? '#f3f1ea' : '#a9abb8'}">${date(r.t, short)}</text><circle cx="${X(0)}" cy="${Y(i)}" r="${Math.max(2.7, 23 * k).toFixed(1)}" fill="#04060b" stroke="#f3f1ea" stroke-width="1.2"/>${r.at.map((m, j) => (m.state === 'seen' ? `<circle class="dot" cx="${X(m.u)}" cy="${Y(i)}" r="${(1.5 + Math.max(0, 6.1 - m.mag) * 0.5).toFixed(2)}" fill="${tied ? INK[j] : '#f3f1ea'}"/>` : '')).join('')}</g>`; });
  if (tied) { /* 이름은 마지막 밤 아래에. 겹치지 않게 옆으로 밀고, 한 줄에 다 안 들어가면 두 줄로 */ const L = rows[last].at.map((m, j) => ({ n: m.n, j, x: +X(m.u), w: m.n.length * fs * 0.95 + 7 })).sort((a, b) => a.x - b.x), tiers = L.reduce((a, l) => a + l.w, 0) > w ? 2 : 1, y = Y(last) + step / 2; for (let q = 0; q < tiers; q++) { const G = L.filter((_, i) => i % tiers === q); let x = 0; for (const l of G) { l.x = Math.max(l.x, x + l.w / 2); x = l.x + l.w / 2; } x = w; for (const l of G.reverse()) { l.x = Math.min(l.x, x - l.w / 2); x = l.x - l.w / 2; } for (const l of G) s += (tiers > 1 ? '' : `<path d="M${X(rows[last].at[l.j].u)} ${(Y(last) + 4).toFixed(1)}L${l.x.toFixed(1)} ${(y + 3).toFixed(1)}" stroke="${INK[l.j]}" opacity=".45"/>`) + `<text class="name" font-size="${fs}" x="${l.x.toFixed(1)}" y="${(y + 14 + q * 12).toFixed(1)}" text-anchor="middle" fill="${INK[l.j]}">${l.n}</text>`; } }
  return s;
}
// 금성의 공책: 두 달마다 한 줄. 그날의 모양과 크기를 모두 같은 자로 그린다. 북쪽이 위, 동쪽이 왼쪽
const kst = (t, o) => new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', ...o }).format(t), month = (t) => kst(t, { year: '2-digit', month: 'numeric' }).replace(/^(\d+)\. (\d+)\.$/, '$1/$2'), WARM = '#fff3d6';
export const venus = (t) => { const f = face('Venus', t); return { t: +t, arcsec: where('ven', t).arcsec, lit: f.lit, limb: f.limb, dawn: +kst(t, { hour: 'numeric', hourCycle: 'h23' }).replace(/\D/g, '') < 12, ...above(t) }; };
/** 빛나는 부분만. 밝은 쪽을 위로 그린 뒤 방향각만큼 시계 반대로 돌린다 */
const shape = (v, r) => `<path class="disc" transform="rotate(${(-v.limb).toFixed(1)})" d="M${-r} 0A${r} ${r} 0 0 1 ${r} 0A${r} ${(r * Math.abs(2 * v.lit - 1)).toFixed(2)} 0 0 ${v.lit > 0.5 ? 1 : 0} ${-r} 0Z" fill="${WARM}"/>`;
export function phases(rows, w, h) {
  const narrow = w < 240, step = h / NIGHTS, fs = Math.min(narrow ? 11 : 12.5, Math.max(9.5, step * 0.6)), k = (step * 0.86) / Math.max(44, ...rows.map((v) => v.arcsec)), Y = (i) => step * (i + 0.5); let s = '';
  for (let i = 0; i <= NIGHTS; i++) s += `<path d="M0 ${(step * i).toFixed(1)}H${w}" stroke="rgba(243,241,234,.09)"/>`;
  rows.forEach((v, i) => { const c = i === rows.length - 1 ? '#f3f1ea' : '#a9abb8', y = (Y(i) + fs * 0.35).toFixed(1); s += `<g class="night"><text x="0" font-size="${fs}" y="${y}" fill="${c}">${narrow ? kst(v.t, { year: '2-digit', month: 'numeric', day: 'numeric' }).replace(/\. /g, '/').replace('.', '') : kst(v.t, { year: 'numeric', month: 'long', day: 'numeric' })}</text><g transform="translate(${(w * 0.64).toFixed(1)} ${Y(i).toFixed(1)})">${shape(v, +((v.arcsec / 2) * k).toFixed(2))}</g><text x="${w}" font-size="${fs}" y="${y}" text-anchor="end" fill="${c}">${v.dawn ? '새벽' : '저녁'}</text></g>`; });
  return s;
}
// 날짜를 둘 자리: 점에서 떨어진 거리(음수는 해 쪽)와 비켜 갈 각. 가까운 것부터 겹치지 않는 첫 자리에 둔다
const SPOT = [15, -15, 19, -19, 24, -24].flatMap((d) => [0, 0.5, -0.5, 1, -1].map((q) => [d, q]));
/** 하늘 위에서 본 자리: 해가 가운데, 지구는 늘 아래. 금성의 점은 해를 향한 쪽이 밝다 */
export function orbit(rows, w, h) {
  const fs = h < 200 ? 10 : 11, k = Math.min((h - 22) / 1.8, (w - (w < 240 ? 14 : 72)) / 1.5), ox = w / 2, oy = 12 + 0.74 * k, r = +Math.min(4.6, Math.max(2.8, k * 0.066)).toFixed(1), X = (x) => +(ox + x * k).toFixed(1), Y = (y) => +(oy - y * k).toFixed(1), E = Y(rows.at(-1).earth), P = rows.map((v) => [X(v.x), Y(v.y)]), took = [[ox, oy - 5, 16, 26], [ox + 14, E, 38, 12], ...P.map(([x, y]) => [x, y, 2 * r + 2, 2 * r + 2])], hit = (a) => took.some((b) => Math.abs(a[0] - b[0]) < (a[2] + b[2]) / 2 && Math.abs(a[1] - b[1]) < (a[3] + b[3]) / 2) || a[0] - a[2] / 2 < 0 || a[0] + a[2] / 2 > w || a[1] - a[3] / 2 < 0 || a[1] + a[3] / 2 > h;
  let s = `<circle cx="${ox}" cy="${oy}" r="${(0.723 * k).toFixed(1)}" fill="none" stroke="rgba(243,241,234,.16)"/>`;
  // 지나간 길: 닷새마다 셈한다. 오래 보이지 않은 동안은 점선
  rows.slice(1).forEach((b, i) => { const a = rows[i], n = Math.max(1, Math.round((b.t - a.t) / 432e6)); s += `<path class="way" fill="none" stroke="#f2a65a" stroke-width="1.6"${b.t - a.t > 8e9 ? ' stroke-dasharray="2 4"' : ''} d="M${Array.from({ length: n + 1 }, (_, j) => { const p = above(new Date(a.t + (j / n) * (b.t - a.t))); return X(p.x) + ' ' + Y(p.y); }).join('L')}"/>`; });
  s += `<circle cx="${ox}" cy="${oy}" r="7" fill="#ffd257"/><text x="${ox}" y="${oy - 10}" font-size="${fs}" text-anchor="middle" fill="#ffd257">해</text><circle cx="${ox}" cy="${E}" r="4.5" fill="#7db4ff"/><text x="${ox + 9}" y="${E + 4}" font-size="${fs}" fill="#7db4ff">지구</text>`;
  rows.forEach((v, i) => { s += `<g class="at" transform="translate(${P[i].join(' ')}) rotate(${(90 - (Math.atan2(v.y, v.x) * 180) / Math.PI).toFixed(1)})"><circle class="dot" r="${r}" fill="#4a4636"/><path d="M${-r} 0A${r} ${r} 0 0 0 ${r} 0Z" fill="${WARM}"/></g>`; });
  // 날짜는 마지막 것부터, 제 점에 가장 가까운 자리에만 적는다. 작은 화면에서 둘 자리가 없으면 점만 남긴다
  [...rows.keys()].reverse().forEach((i) => { const v = rows[i], [x, y] = P[i], a = Math.atan2(v.y, v.x), t = month(v.t), L = t.length * fs * 0.54 + 4, spot = SPOT.map(([d, q]) => [x + Math.cos(a + q) * (d + (Math.sign(d) * Math.abs(Math.cos(a + q)) * L) / 3), y - Math.sin(a + q) * d]).find(([p, q]) => { const far = ([u, z]) => Math.hypot(Math.max(Math.abs(u - p) - L / 2, 0), Math.max(Math.abs(z - q) - fs / 2, 0)); return !hit([p, q, L, fs + 3]) && [...P, [ox, E]].every((o, j) => j === i || far(o) > far(P[i]) + 2); }); if (!spot) return; took.push([...spot, L, fs + 3]); s += `<text class="when" x="${spot[0].toFixed(1)}" y="${(spot[1] + fs * 0.36).toFixed(1)}" font-size="${fs}" text-anchor="middle" fill="${i === rows.length - 1 ? '#f3f1ea' : '#c3c5cf'}">${t}</text>`; });
  return s;
}
