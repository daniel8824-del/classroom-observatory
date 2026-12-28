// 별 하나의 빛이 퍼지는 모양(점퍼짐 함수). 가운데가 가려진 둥근 거울의 회절, 초점 어긋남, 공기 흔들림, 눈을 함께 셈한다
export const EPS = 0.34; // 부경이 가린 비율(지름). GB-16 Engineering_Summary: 138 mm / 406 mm
const AS = 206264.806, LAM = [480, 550, 620]; // nm. 눈이 밝게 느끼는 세 파장의 평균
export function J0(x) { x = Math.abs(x); if (x < 8) { const y = x * x; return (57568490574 + y * (-13362590354 + y * (651619640.7 + y * (-11214424.18 + y * (77392.33017 - y * 184.9052456))))) / (57568490411 + y * (1029532985 + y * (9494680.718 + y * (59272.64853 + y * (267.8532712 + y))))); } const z = 8 / x, y = z * z, a = x - 0.785398164; return Math.sqrt(0.636619772 / x) * (Math.cos(a) * (1 + y * (-0.1098628627e-2 + y * (0.2734510407e-4 + y * (-0.2073370639e-5 + y * 0.2093887211e-6)))) - z * Math.sin(a) * (-0.1562499995e-1 + y * (0.1430488765e-3 + y * (-0.6911147651e-5 + y * (0.7621095161e-6 - y * 0.934945152e-7))))); }
// 같은 값을 수십만 번 부르므로 표로 만들어 이어 쓴다(칸 0.01, 어긋남 0.00002 아래). 표 밖은 바로 셈한다
let TAB = null; const table = () => { TAB = new Float64Array(60002); for (let i = 0; i < TAB.length; i++) TAB[i] = J0(i / 100); return TAB; }, J = (x) => { const v = x * 100, i = v | 0; return i > 60000 ? J0(x) : TAB[i] + (TAB[i + 1] - TAB[i]) * (v - i); };
/** 회절 무늬만. D mm, nm, 초점 어긋남(기하 반지름, 초). th 는 각거리(초) 배열 */
export function airy(D, eps, nm, defocus, th) { const n = Math.max(90, Math.ceil(24 + defocus * 24)), k = (Math.PI * D) / (nm * 1e-6) / AS, w = (defocus * D) / (4 * nm * 1e-6 * AS) * 2 * Math.PI, d = (1 - eps) / n, P = new Float64Array(n), C = new Float64Array(n), S = new Float64Array(n); TAB ??= table(); for (let i = 0; i < n; i++) { const p = eps + (i + 0.5) * d, f = w * p * p; P[i] = k * p; C[i] = p * d * Math.cos(f); S[i] = p * d * Math.sin(f); } return th.map((t) => { let a = 0, b = 0; for (let i = 0; i < n; i++) { const j = J(t * P[i]); a += j * C[i]; b += j * S[i]; } const s = 2 / (1 - eps * eps); return (a * a + b * b) * s * s; }); }
/** 모두 합친 것. o: { D, eps, seeing 초(반치폭), eye 초(반치폭), defocus 초(반지름) } */
export function psf({ D, eps = EPS, seeing = 0, eye = 0, defocus = 0 }) {
  // 회절 무늬를 셈한 뒤 공간 주파수로 옮겨 공기(콜모고로프, 긴 노출)와 눈(가우스)을 곱하고 되돌린다
  const L = 116 / D, R = defocus * 1.25 + 30 * L, N = Math.min(700, Math.ceil(R / (L / 9))), dt = R / N, th = Array.from({ length: N }, (_, i) => (i + 0.5) * dt), P = th.map(() => 0);
  for (const nm of LAM) { const a = airy(D, eps, nm, defocus, th), k = (nm / 550) ** -2; a.forEach((v, i) => (P[i] += v * k)); }
  let S = 0; for (const nm of LAM) S += ((4 / (Math.PI * (1 - eps * eps))) * ((nm * 1e-6 * AS) / D) ** 2) * (nm / 550) ** -2; // 빛 전체의 양(해석식). 셈한 범위 밖으로 새는 빛까지 든다
  if (!seeing && !eye) return finish(th, P.map((v) => v / S), dt);
  const fmax = D / (480e-6 * AS), M = Math.max(150, Math.ceil(fmax * 2.6 * (R + 3 * seeing + 1.5 * eye) * 1.5)), df = fmax / M, r0 = seeing ? (0.976 * 550e-6 * AS) / seeing : 0, T = []; // 1초당 주기, r0 mm
  for (let j = 0; j < M; j++) { const f = (j + 0.5) * df; let s = 0; for (let i = 0; i < N; i++) s += P[i] * th[i] * J(2 * Math.PI * f * th[i]); s *= (2 * Math.PI * dt) / S; if (r0) s *= Math.exp(-3.44 * ((550e-6 * f * AS) / r0) ** (5 / 3)); if (eye) s *= Math.exp(-((Math.PI * f * eye) ** 2) / (4 * Math.LN2)); T.push([f, s]); }
  const R2 = defocus * 1.25 + 8 * L + 3 * seeing + 1.5 * eye, N2 = 260, d2 = R2 / N2, t2 = Array.from({ length: N2 }, (_, i) => (i + 0.5) * d2);
  return finish(t2, t2.map((t) => { let s = 0; for (const [f, v] of T) s += v * f * J(2 * Math.PI * f * t); return s * 2 * Math.PI * df; }), d2);
}
function finish(r, p, dr) { let c = 0; const ee = r.map((t, i) => (c += p[i] * t * 2 * Math.PI * dr)); const h = p[0] / 2, i = p.findIndex((v) => v < h); let m = 0; return { r, p: p.map((v) => Math.max(0, v)), ee: ee.map((v) => (m = Math.max(m, Math.min(1, v)))), sum: c, fwhm: i > 0 ? 2 * (r[i - 1] + ((p[i - 1] - h) / (p[i - 1] - p[i])) * dr) : 0 }; }
/** 더할 자리 n 개의 반지름과 무게. 맨 바깥 3%는 버리고, 바깥의 옅은 빛에도 자리를 넉넉히 주고, 무게는 그 고리에 든 빛의 양으로 한다. 무게의 합은 1 */
export function rings(o, n) { const top = o.ee.at(-1) * 0.97, N = Math.max(8, o.ee.findIndex((e) => e > top)), end = o.ee[N - 1], dr = o.r[1] - o.r[0], c = [0]; for (let i = 0; i < N; i++) c.push(c[i] + Math.sqrt(o.p[i]) * o.r[i]); const at = (f) => { const v = f * c[N]; let i = 1; while (i < N && c[i] < v) i++; return (i - 1 + (v - c[i - 1]) / (c[i] - c[i - 1] || 1)) * dr; }, ee = (r) => { const x = Math.min(N, r / dr), i = Math.floor(x), a = i ? o.ee[i - 1] : 0; return i >= N ? 1 : (a + (o.ee[i] - a) * (x - i)) / end; }, r = new Float32Array(n), w = new Float32Array(n); let q = 0; for (let k = 0; k < n; k++) { r[k] = at((k + 0.5) / n); const e = k === n - 1 ? 1 : ee(at((k + 1) / n)); w[k] = e - q; q = e; } return { r, w }; }
/** 별이 통째로 떨리는 크기(한 방향 rms, 초). 콜모고로프 공기: 분산 = 0.18 (λ/D)^(1/3) (λ/r0)^(5/3) */
export const jitter = (D, seeing) => { const l = 550e-6 * AS; return Math.sqrt(0.18 * (l / D) ** (1 / 3) * (seeing / 0.976) ** (5 / 3)); };
/** 떨림을 뺀 순간의 번짐(반치폭, 초). 떨림까지 더하면 긴 노출의 값(seeing)이 된다 */
export const still = (D, seeing) => Math.sqrt(Math.max(0.09, seeing * seeing - (2.3548 * jitter(D, seeing)) ** 2));
/** 머리 위에서 2초인 번짐(반치폭)이 높이 alt 도에서는 몇 초인가. 콜모고로프 공기에서는 지나는 공기 두께의 0.6제곱으로 커진다. 두께는 Kasten과 Young(1989) */
export const seeing = (alt) => { const h = Math.max(alt, 5); return 2 * (1 / (Math.sin((h * Math.PI) / 180) + 0.50572 * (h + 6.07995) ** -1.6364)) ** 0.6; };
