import * as A from 'astronomy-engine';
// 서울의 하늘. 달과 행성의 자리는 astronomy-engine 이 계산한다
const OBS = new A.Observer(37.5665, 126.978, 40), KM = 149597870.7, R = Math.PI / 180;
// ly 는 광년. 거리는 어림값(근거 README)
const o = (n, g, ra, dec, ly, see) => ({ n, g, ra, dec, ly, see, deg: 0.42 });
export const GROUPS = ['달과 행성', '성운', '성단', '은하'];
export const TARGETS = {
  sat: { n: '토성', g: 0, body: 'Saturn', km: 273550, see: '고리 사이의 검은 틈을 찾아보세요' }, jup: { n: '목성', g: 0, body: 'Jupiter', km: 142984, see: '줄무늬와 붉은 점을 찾아보세요' }, moon: { n: '달', g: 0, body: 'Moon', km: 3474.8, see: '끌어서 구덩이를 둘러보세요' },
  orion: { n: '오리온성운', g: 1, ra: 83.791, dec: -5.414, ly: 1300, deg: 0.5, see: '별이 태어나는 곳입니다' },
  m57: o('고리성운', 1, 283.3963, 33.0292, 2500, '죽어 가는 별이 내뿜은 가스입니다'), m27: o('아령성운', 1, 299.9015, 22.7212, 1300, '죽어 가는 별이 내뿜은 가스입니다'), m1: o('게성운', 1, 83.6331, 22.0145, 6500, '1054년에 폭발이 보인 별의 흔적입니다'), m97: o('올빼미성운', 1, 168.6988, 55.019, 2000, '올빼미 눈처럼 어두운 곳 둘을 찾아보세요'),
  m13: o('헤르쿨레스자리 구상성단', 2, 250.4235, 36.4613, 24000, '늙은 별 수십만 개가 공처럼 모였습니다'), m2: o('물병자리 구상성단', 2, 323.3626, -0.8233, 38000, '늙은 별이 공처럼 모였습니다'), m37: o('마차부자리 산개성단', 2, 88.074, 32.5453, 4500, '붉은 별을 찾아보세요. 늙은 별입니다'), n869: o('페르세우스자리 이중성단의 한쪽', 2, 34.741, 57.134, 7500, '젊고 푸른 별이 많습니다'),
  m51: o('소용돌이은하', 3, 202.4696, 47.215, 31e6, '작은 은하가 팔 끝에 붙어 보입니다'), m101: o('바람개비은하', 3, 210.8023, 54.349, 21e6, '나선팔이 몇 갈래인지 세어 보세요'), m81: o('보데은하', 3, 148.8882, 69.0653, 12e6, '나선팔을 따라가 보세요'), m82: o('시가은하', 3, 148.9685, 69.6797, 12e6, '옆에서 본 은하입니다'), m104: o('솜브레로은하', 3, 189.9976, -11.623, 31e6, '검은 먼지 띠를 찾아보세요'), m33: o('삼각형자리은하', 3, 23.4621, 30.6602, 2.7e6, '너무 커서 가운데만 보입니다'), n4565: o('바늘은하', 3, 189.0866, 25.9877, 4e7, '옆에서 본 은하입니다'),
  // low, sun: 금성은 밝아서 높이 7도, 해가 지평선 아래 4도만 되어도 본다. zoom: 작게 보여 접안렌즈부터 바꾸게 한다
  ven: { n: '금성', g: 0, body: 'Venus', km: 12103.7, low: 7, sun: -4, zoom: true }, mars: { n: '화성', g: 0, body: 'Mars', km: 6792.4, see: '흰 극을 찾아보세요. 날마다 조금씩 다른 면이 보입니다', zoom: true },
};
export const low = (id) => TARGETS[id].low ?? 15;
// 망원경에서 눈에 띄는 부분의 반지름(분). 원 밖에 나갔는지 셈할 때 쓴다
export const RAD = { orion: 14, m57: 0.7, m27: 3.4, m1: 2.8, m97: 1.7, m13: 7, m2: 5, m37: 11, n869: 9, m51: 4.5, m101: 9, m81: 8, m82: 4.5, m104: 3.8, m33: 18, n4565: 6 };
export const radius = (id, arcsec) => (TARGETS[id].body ? arcsec / 7200 : RAD[id] / 60);
export function where(id, t) { const g = TARGETS[id]; let ra = g.ra / 15, dec = g.dec, dist = 0; if (g.body) { const e = A.Equator(g.body, t, OBS, true, true); ra = e.ra; dec = e.dec; dist = e.dist; } const h = A.Horizon(t, OBS, ra, dec, 'normal'); return { alt: h.altitude, az: h.azimuth, arcsec: g.body ? Math.atan(g.km / (dist * KM)) / R * 3600 : g.deg * 3600, km: dist * KM }; }
const SUN = new Map(), sunAlt = (t) => { const k = Math.round(+t / 6e4); if (!SUN.has(k)) SUN.set(k, sun0(t)); return SUN.get(k); }, sun0 = (t) => { const e = A.Equator('Sun', t, OBS, true, true); return A.Horizon(t, OBS, e.ra, e.dec, 'normal').altitude; };
/** 지금부터 하루 안에서 어둡고 그 천체가 높이 뜬 첫 때 */
export function bestTime(id, now) { let hi = null, dark = false; for (let m = 0; m < 1440; m += 10) { const t = new Date(+now + m * 6e4); if (sunAlt(t) > -10) { if (dark) break; continue; } dark = true; const a = where(id, t).alt; if (a > 28) return t; if (!hi || a > hi.a) hi = { a, t }; } return hi ? hi.t : now; }
/** 같은 시각의 다음 날. 그때 낮거나 날이 밝으면 그 밤(서울 낮 열두 시부터 하루)의 잘 보이는 때. 그 밤에 볼 수 없으면 null */
export function nextNight(id, t) { const n = +t + 864e5, up = (d) => where(id, d).alt >= 15, same = new Date(n); if (sunAlt(same) < -10 && up(same)) return same; const best = bestTime(id, new Date(Math.floor((n - 108e5) / 864e5) * 864e5 + 108e5)); return up(best) ? best : null; }
/** from 부터 하루 가운데 해가 뜨기 전이나 진 뒤에 그 천체가 가장 높은 때. 금성은 해에서 멀리 떨어지지 않아 하늘이 밝기 바로 앞이나 어두워진 바로 뒤가 가장 높다 */
const twilight = (id, from) => [1, -1].map((d) => { const a = A.SearchAltitude('Sun', OBS, d, from, 1, TARGETS[id].sun - 0.65 /* sunAlt 은 공기에 굽은 높이라 이만큼 다르다 */); return a && new Date(Math[d > 0 ? 'floor' : 'ceil'](a.date / 6e4) * 6e4); }).filter(Boolean).sort((a, b) => where(id, b).alt - where(id, a).alt)[0];
/** 두 달 뒤 같은 날(서울 날짜). 그날 볼 수 없으면 두 달씩 더 간다. gap 은 몇 달 뒤로 갔는지 */
export function monthsOn(id, t) { const k = new Date(+t + 324e5), day = (m, d) => new Date(Date.UTC(k.getUTCFullYear(), k.getUTCMonth() + m, d) - 324e5), up = (d) => { const q = twilight(id, d); return where(id, q).alt >= low(id) && q; }; for (let m = 2; ; m += 2) { const last = new Date(+day(m + 1, 0) + 324e5).getUTCDate(), q = up(day(m, Math.min(k.getUTCDate(), last))); if (q) return { t: q, gap: m }; } }
/** 오늘 밤 가장 좋은 때와 볼 수 있는지. past 는 오늘 볼 때가 지나 다음 날로 가야 하는 것(밤도 날짜도 바뀜) */
export function tonight(id, now) { const t = !TARGETS[id].low ? bestTime(id, now) : sunAlt(now) < TARGETS[id].sun && where(id, now).alt >= low(id) ? now : twilight(id, now), a = where(id, t).alt; const past = [324e5, -108e5].every((k) => Math.floor((+t + k) / 864e5) !== Math.floor((+now + k) / 864e5)); return { t, past, up: a >= low(id) && !(id === 'moon' && Math.cos(phase(t) * R) > 0.94) }; }
export const phase = (t) => A.MoonPhase(t); // 0 삭, 90 상현, 180 보름
/** 별자리의 회전: 적도 좌표를 하늘 방향(동, 위, 남쪽이 +z)으로 바꾸는 함수 */
export function rotator(t) { const lst = (A.SiderealTime(t) * 15 + OBS.longitude) * R, sl = Math.sin(OBS.latitude * R), cl = Math.cos(OBS.latitude * R); return (ra, dec) => { const h = lst - ra * R, d = dec * R, x = -Math.cos(d) * Math.sin(h), n = Math.sin(d) * cl - Math.cos(d) * Math.cos(h) * sl, u = Math.sin(d) * sl + Math.cos(d) * Math.cos(h) * cl; return [x, u, -n]; }; }
/** 들판의 하늘에 띄울 달과 밝은 행성, 그리고 달을 비추는 해의 방향 */
export function bodies(t) { const at = (b) => { const e = A.Equator(b, t, OBS, true, true), h = A.Horizon(t, OBS, e.ra, e.dec, 'normal'), a = h.azimuth * R, d = h.altitude * R; return [Math.sin(a) * Math.cos(d), Math.sin(d), -Math.cos(a) * Math.cos(d)]; }; return { sun: at('Sun'), moon: at('Moon'), planets: [['Venus', -4], ['Jupiter', -2.4], ['Mars', 0.6], ['Saturn', 0.6]].map(([b, m]) => [at(b), Math.min(m, A.Illumination(b, t).mag)]) }; }
