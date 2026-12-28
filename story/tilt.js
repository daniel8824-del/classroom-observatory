// 그날 토성의 고리 기울기(도)와 해에서 떨어진 각(저녁은 +, 새벽은 -). 표는 now.json, 30일 간격
window.saturnAt = (J, t) => {
  const n = J.tab.length, x = Math.min(n - 1.001, Math.max(0, (t - J.t0) / (J.step * 864e5))), i = Math.floor(x), f = x - i, a = J.tab[i], b = J.tab[i + 1];
  let d = (b[1] - a[1]) % 360; if (d > 0) d -= 360; let e = a[1] + d * f; if (e < -180) e += 360;
  return { tilt: a[0] + (b[0] - a[0]) * f, e, i, f, over: t > J.t0 + (n - 1) * J.step * 864e5 };
};
// 고리가 k도 넘게 달라지고 밤에 볼 수도 있는 첫 날
window.saturnNext = (J, t, from, k = 4) => { for (let u = t + 5 * 864e5; u < J.t0 + (J.tab.length - 1) * J.step * 864e5; u += 5 * 864e5) { const s = saturnAt(J, u); if (Math.abs(s.tilt - from) >= k && Math.abs(s.e) > 25) return { t: u, tilt: s.tilt }; } return null; };
