// 오늘 밤의 토성: 그려 두고, 몇 달 뒤에 다시 와서 견준다
const KEY = 'observatory-saturn-1', PAST = { a: '1610', b: '1612', c: '1616' }, PT = { a: 11.8, b: 3.2, c: -20.6 }; let J = null, sheet = {}, kept = true;
let log = []; try { const a = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(a)) log = a.filter((r) => Number.isFinite(r?.t) && Array.isArray(r.d)); } catch { /* 처음 온 것으로 본다 */ }
const NOW = Date.now(), date = (t) => { const d = new Date(t); return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`; }, month = (t) => { const d = new Date(t); return `${d.getFullYear()}년 ${d.getMonth() + 1}월`; }, today = date(NOW);
const isNow = () => !PAST[S.day] && +S.day === NOW, deg = (x) => Math.round(Math.abs(x));
const when = (e) => Math.abs(e) < 15 ? '지금은 해와 가까운 쪽에 있어서 밤에 볼 수 없습니다.' : Math.abs(e) > 165 ? '지금은 밤새 떠 있습니다.' : e > 0 ? '지금은 해가 진 뒤에 볼 수 있습니다.' : '지금은 해 뜨기 전 새벽에 볼 수 있습니다.';
const near = (b) => Object.entries(PT).sort((x, y) => Math.abs(Math.abs(x[1]) - Math.abs(b)) - Math.abs(Math.abs(y[1]) - Math.abs(b)))[0][0];
const turn = (a, b) => { const d = Math.abs(b) - Math.abs(a); return Math.abs(d) < 1.5 ? '고리의 기울기는 거의 그대로입니다.' : `그 사이 고리가 ${deg(d)}도쯤 더 ${d > 0 ? '벌어졌' : '닫혔'}습니다.`; };
const hint = (from) => { const n = saturnNext(J, NOW, from); return n ? `${month(n.t)}쯤 다시 오면 고리가 지금보다 ${deg(Math.abs(n.tilt) - Math.abs(from))}도쯤 더 ${Math.abs(n.tilt) > Math.abs(from) ? '벌어져' : '닫혀'} 있습니다.` : ''; };
const small = (r) => { const b = document.createElement('button'), s = document.createElement('small'); b.className = 'then'; b.append(mine(r.d), s); s.textContent = date(r.t); b.setAttribute('aria-label', date(r.t) + '에 그린 그림. 누르면 그날의 토성을 봅니다'); b.onclick = () => look(S.tool, String(r.t)); return b; };
const shelf = (rows) => { if (!rows.length) return null; const d = document.createElement('div'), p = document.createElement('p'), g = document.createElement('div'); p.textContent = '지난 그림. 누르면 그날의 토성을 봅니다.'; g.className = 'shelf'; g.append(...rows.slice().reverse().map(small)); d.append(p, g); return d; };
const save = () => { const r = { t: NOW, d: S.lines.map((l) => l.filter((_, i) => i % 2 === 0 || i === l.length - 1).map(([x, y]) => [Math.round(x), Math.round(y)])) }; log = log.filter((q) => date(q.t) !== today).concat(r).slice(-24); try { localStorage.setItem(KEY, JSON.stringify(log)); } catch { kept = false; } };
start({ day0: String(NOW), field: 450 / 32, fit: (W, H) => Math.min(W, H * 1.3) / 2 * 1.12, daysAt: 1, days: { [NOW]: ['', '오늘'], a: ['', '1610년'], b: ['', '1612년'], c: ['', '1616년'] },
edge: (k) => [, [1.5, .3, .62, 1], [.5, .3, .62, 1]][k.at(-1)],
tools: [['', '', 0], ['갈릴레오', '렌즈 15\u00a0mm', 3.2], ['학교 망원경', '거울 200\u00a0mm', 14]],
alt: () => (PAST[S.day] ? PAST[S.day] + '년' : date(+S.day)) + '의 토성',
make: async (k) => { const n = k.at(-1), d = k.slice(0, -1); if (PAST[d]) return image(k + '.jpg'); const i = await (sheet[n] ??= image('n' + n + '.jpg')), s = saturnAt(J, +d), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 512; for (const [j, a] of [[s.i, 1], [s.i + 1, s.f]]) { x.globalAlpha = a; x.drawImage(i, j % 8 * 256, (j >> 3) * 256, 256, 256, 0, 0, 512, 512); } return c; },
cap: [() => '', ...['렌즈 15 mm, 21배', '거울 200 mm, 132배'].map((t) => () => `<b>계산한 모습, ${PAST[S.day] ? PAST[S.day] + '년' : date(+S.day)}.</b> ${t}로 가정했습니다. 색 띠의 자리는 어림한 것이고, 고리의 기울기와 크기는 그날의 값입니다.`)],
open: ['오늘 밤의 토성', ''], miss: [],
step: {
  1() { const s = saturnAt(J, NOW), last = log.filter((r) => date(r.t) !== today).at(-1); S.open = 2; $('low').hidden = false; $('again').hidden = true; size(); look(1, String(NOW), false);
    if (s.over) { say('여기까지입니다', '토성의 모습은 2032년 2월까지만 계산해 두었습니다. 지금 보이는 것은 그때의 토성입니다.'); paper(...[shelf(log)].filter(Boolean)); act(''); return; }
    if (last) say('다시 오셨군요', `${date(last.t)}에 그리셨습니다. ${turn(saturnAt(J, last.t).tilt, s.tilt)}`, '오늘의 토성도 보이는 그대로 그려 보세요.'); else say('오늘 밤의 토성', `${today}의 토성을 갈릴레오의 망원경으로 본 모습입니다. ${when(s.e)}`, '보이는 그대로 그려 두세요. 토성은 몇 달에 걸쳐 모습이 달라집니다.');
    paper(...[drawing(), shelf(log.filter((r) => date(r.t) !== today))].filter(Boolean)); act('오늘 그림 남기기', '그리지 않고 둘러보기'); $('go').disabled = true; },
  2() { const s = saturnAt(J, NOW), drew = S.lines.length > 0; S.drawn = true; if (drew) save(); const k = near(s.tilt);
    say(drew ? '남겼습니다' : '오늘 밤의 토성', `오늘 고리는 ${deg(s.tilt)}도 기울어 있습니다. 갈릴레오가 본 세 날 가운데 ${PAST[k]}년과 가장 비슷합니다. ${hint(s.tilt)}`, '날짜와 도구를 바꾸어 견주어 보세요.');
    const p = document.createElement('p'); p.textContent = !drew ? '' : kept ? '그림은 이 기기의 이 브라우저에만 남습니다.' : '이 브라우저에는 그림을 남길 수 없습니다. 화면을 닫으면 사라집니다.';
    paper(...[mineOr(today + ', 내 그림'), drew ? p : null, shelf(log.filter((r) => date(r.t) !== today))].filter(Boolean)); act(''); },
} });
fetch('now.json').then((r) => r.json()).then((j) => { J = j; go(1); for (const k of ['a', 'b', 'c']) load(k + 1).catch(() => {}); load(NOW + '2').catch(() => {}); }).catch(() => { $('say').textContent = '토성의 표를 받지 못했습니다. 새로 고침해 주세요.'; });
