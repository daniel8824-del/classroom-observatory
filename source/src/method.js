import { psf } from './psf.js';
import { GB } from './optics.js';
import { image, text } from './files.js';
// 방법, 검증, 한계, 참고문헌. 수치는 ../verify 의 스크립트가 낸 값을 그대로 옮긴 것이다
const DATE = '2026-12-27';
const el = (t, p = {}, ...c) => { const e = document.createElement(t); Object.assign(e, p); e.append(...c); return e; }, link = (t, href) => el('a', { textContent: t, href, target: '_blank', rel: 'noopener' }), p = (...c) => el('p', {}, ...c), ul = (...x) => el('ul', {}, ...x.map((c) => el('li', {}, ...(Array.isArray(c) ? c : [c]))));
export const POS = { head: ['견준 것', '횟수', '가운뎃값', '95%', '가장 큰 값'], rows: [['별과 먼 천체 16개', '24,851', '2.9초', '20.9초', '39.1초'], ['토성', '1,150', '11.5초', '27.1초', '37.6초'], ['목성', '1,173', '5.9초', '32.0초', '39.3초'], ['달', '1,148', '4.5초', '18.6초', '25.0초']] };
export const POSE = { head: ['견준 것', '목성(151회)', '토성(151회)'], rows: [['축이 기운 정도', '0.004도', '0.007도'], ['축이 향한 쪽', '0.004도', '0.001도'], ['가운데 경도', '0.26도', '0.24도'], ['거리', '0.015%', '0.014%']] };
export const SHOT = { head: ['허블 사진(세계시)', '밝기 차이', '무늬 상관'], rows: [['목성 2025-12-11 21:31', '3.5%', '0.78'], ['목성 2025-12-12 01:19', '3.2%', '0.82'], ['토성 2026-09-14 12:27', '7.0%', '0.96']] };
export const LENS = { head: ['견준 것', '이 화면', '이론값'], rows: [['가리지 않은 거울, 첫 어두운 고리', '1.2197 λ/D', '1.2197 λ/D'], ['그 고리 안에 든 빛', '83.7%', '83.8%'], ['공기 흔들림 2초만 있을 때 별의 너비(4 m 거울로 시험)', '2.01초', '2초'], ['이 망원경에 공기 흔들림 2초, 별빛 절반이 드는 반지름', '1.23초', '1.23초']] };
const table = (o, cap) => el('table', { className: 'mt' }, el('caption', { textContent: cap }), el('thead', {}, el('tr', {}, ...o.head.map((h) => el('th', { textContent: h, scope: 'col' })))), el('tbody', {}, ...o.rows.map((r) => el('tr', {}, ...r.map((c, i) => el(i ? 'td' : 'th', { textContent: c, ...(i ? {} : { scope: 'row' }) }))))));
const REFS = [
  ['Folkner, W. M., Williams, J. G., & Boggs, D. H. (2009). The Planetary and Lunar Ephemeris DE 421. IPN Progress Report 42-178.', 'https://ipnpr.jpl.nasa.gov/progress_report/42-178/178C.html'],
  ['Rhodes, B. (2019). Skyfield: High precision research-grade positions for planets and Earth satellites generator. ASCL 1907.024. 1.55판을 씀.', 'https://ascl.net/1907.024'],
  ['Cross, D. Astronomy Engine 2.1.19.', 'https://github.com/cosinekitty/astronomy'],
  ['Archinal, B. A. 외 (2018). Report of the IAU Working Group on Cartographic Coordinates and Rotational Elements: 2015. Celest. Mech. Dyn. Astr. 130, 22.', 'https://doi.org/10.1007/s10569-017-9805-5'],
  ['Lainey, V., Duriez, L., & Vienne, A. (2004). New accurate ephemerides for the Galilean satellites of Jupiter. I. A&A 420, 1171.', 'https://doi.org/10.1051/0004-6361:20034565'],
  ['Lainey, V., Arlot, J. E., & Vienne, A. (2004). New accurate ephemerides for the Galilean satellites of Jupiter. II. A&A 427, 371.', 'https://doi.org/10.1051/0004-6361:20041271'],
  ['Simon, A. A., Wong, M. H., & Orton, G. S. (2015). First Results from the Hubble OPAL Program: Jupiter in 2015. ApJ 812, 55.', 'https://doi.org/10.1088/0004-637X/812/1/55'],
  ['Wong, M. H. 외 (2020). High-resolution UV/Optical/IR Imaging of Jupiter in 2016–2019. ApJS 247, 58.', 'https://doi.org/10.3847/1538-4365/ab775f'],
  ['Rogers, J. 외 (2025). Jupiter in 2025/26, Report no. 4. British Astronomical Association.', 'https://britastro.org/wp-content/uploads/2025/12/Jup_2025dec_Report-no-4.pdf'],
  ['Project Pluto. 대적점 경도 표(2009년부터 JUPOS, 그 전은 Sky & Telescope/ALPO 관측).', 'https://mail.projectpluto.com/grs_lon.txt'],
  ['Sky & Telescope. Transit Times of Jupiter’s Great Red Spot.', 'https://skyandtelescope.org/observing/celestial-objects-to-watch/transit-times-of-jupiters-great-red-spot/'],
  ['McQuinn, K. B. W. 외 (2016). The Distance to M51. arXiv:1606.04120.', 'https://arxiv.org/abs/1606.04120'],
  ['Csörnyei, G. 외 (2023). Reeling in the Whirlpool: the distance to M 51 clarified by Cepheids and the Type IIP SN 2005cs. arXiv:2305.13943.', 'https://arxiv.org/abs/2305.13943'],
  ['Frew, D. J. 외 (2016). 올빼미성운의 거리. García-Díaz 외 (2018), arXiv:1806.04676에 실린 값을 옮김.', 'https://arxiv.org/abs/1806.04676'],
  ['PDS Ring-Moon Systems Node. Vital Statistics for Saturn’s Rings.', 'https://pds-rings.seti.org/saturn/saturn_rings_table.html'],
  ['Fried, D. L. (1966). Optical Resolution Through a Randomly Inhomogeneous Medium for Very Long and Very Short Exposures. J. Opt. Soc. Am. 56, 1372.', 'https://doi.org/10.1364/JOSA.56.001372'],
  ['McEwen, A. S. (1996). A Precise Lunar Photometric Function. Lunar Planet. Sci. XXVII, 841.', 'https://ui.adsabs.harvard.edu/abs/1996LPI....27..841M/abstract'],
  ['Smith, D. E. 외 (2010). Initial observations from the Lunar Orbiter Laser Altimeter (LOLA). Geophys. Res. Lett. 37, L18204.', 'https://doi.org/10.1029/2010GL043751'],
  ['Sarazin, M., & Roddier, F. (1990). The ESO differential image motion monitor. A&A 227, 294.', 'https://ui.adsabs.harvard.edu/abs/1990A%26A...227..294S/abstract'],
  ['Minnaert, M. (1941). The reciprocity principle in lunar photometry. ApJ 93, 403.', 'https://doi.org/10.1086/144279'],
  ['Gaia Collaboration, Vallenari, A. 외 (2023). Gaia Data Release 3: Summary of the content and survey properties. A&A 674, A1.', 'https://doi.org/10.1051/0004-6361/202243940'],
  ['Chambers, K. C. 외 (2016). The Pan-STARRS1 Surveys. arXiv:1612.05560.', 'https://arxiv.org/abs/1612.05560'],
  ['Foster, K. (2026). GB-16 Gregorian Binoscope, Engineering Summary.', 'https://github.com/kfost-source/gb16-gregorian-binoscope'],
];
/** 거울 지름마다 별빛이 퍼지는 모양: 반지름 안에 든 빛의 비율 */
function chart(D) { const W = 520, H = 230, L = 46, B = 34, X = 4, sx = (r) => L + (r / X) * (W - L - 12), sy = (v) => H - B - v * (H - B - 12), line = (o) => { let s = `M${sx(0)} ${sy(0)}`; o.r.forEach((r, i) => { if (r <= X) s += `L${sx(r).toFixed(1)} ${sy(Math.min(1, o.ee[i])).toFixed(1)}`; }); const e = o.r.at(-1); return e < X ? s + `L${sx(X)} ${sy(1)}` : s; }, a = psf({ D }), b = psf({ D, seeing: 2 }), at = (o, v) => { const i = o.ee.findIndex((x) => x >= v); return o.r[Math.max(0, i)]; };
  const t = (x, y, s, c = '#a9abb8', an = 'middle') => `<text x="${x}" y="${y}" fill="${c}" text-anchor="${an}" font-size="12">${s}</text>`; let g = ''; for (const v of [0, 0.5, 1]) g += `<line x1="${L}" x2="${W - 12}" y1="${sy(v)}" y2="${sy(v)}" stroke="#2a2e3a"/>` + t(L - 8, sy(v) + 4, v * 100 + '%', '#a9abb8', 'end'); for (const r of [0, 1, 2, 3, 4]) g += t(sx(r), H - 14, r + '초');
  const ya = at(a, 0.8), yb = at(b, 0.5);
  return { svg: `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="거울 ${D} mm 일 때 별빛의 절반이 드는 반지름은 우주에서 ${at(a, 0.5).toFixed(2)}초, 공기가 2초 흔들릴 때 ${yb.toFixed(2)}초">${g}<path d="${line(a)}" fill="none" stroke="#8fb0ff" stroke-width="2"/><path d="${line(b)}" fill="none" stroke="#f2a65a" stroke-width="2"/>${t(Math.min(sx(ya) + 10, W - 170), sy(0.8) + 16, '공기가 없을 때', '#8fb0ff', 'start')}${t(sx(yb) + 12, sy(0.5) + 6, '공기가 2초 흔들릴 때', '#f2a65a', 'start')}</svg>`, say: `거울 ${D} mm. 별빛의 절반이 드는 반지름은 공기가 없으면 ${at(a, 0.5).toFixed(2)}초, 공기가 2초 흔들리면 ${yb.toFixed(2)}초입니다.` }; }
export const asText = () => { const T = (n, o) => n + '\n' + [o.head, ...o.rows].map((r) => r.join('\t')).join('\n'); return ['우리 반 천문대, 검증 결과 ' + DATE, T('하늘에서의 자리(초). Skyfield 1.55와 JPL DE421에 견줌', POS), T('행성의 자세, 가장 큰 차이', POSE), T('허블 사진과 견줌', SHOT), T('망원경의 번짐', LENS), '참고문헌\n' + REFS.map((r) => r.join(' ')).join('\n')].join('\n\n'); };
export function makeMethod(d) { let built = false; const $ = (i) => d.querySelector('#' + i);
  const tabs = [['방법', () => [
    p('화면의 숫자와 모습이 무엇에서 나왔는지 적었습니다. 셈한 것, 찍은 것, 어림한 것을 나누었습니다.'),
    el('h3', { textContent: '하늘에서의 자리' }), p('고른 날짜와 장소에서 별, 달, 행성이 있는 방향을 Astronomy Engine으로 셈합니다. 별에는 세차와 장동을, 모든 천체에는 표준 대기의 굴절을 넣었습니다. 망원경으로 고르는 천체에는 광행차도 넣었습니다. 들판에 뜬 별에는 넣지 않았는데, 그 차이는 20초쯤이라 화면의 한 점보다 작습니다.'),
    el('h3', { textContent: '목성과 토성' }), p('자전축과 자전은 국제천문연맹(IAU)이 정한 값을 씁니다. 무늬는 허블의 OPAL 관측 원본에서 새로 뽑았습니다. 목성은 2025년 12월 11일 한 바퀴를 도는 동안 찍은 사진을 필터마다 여덟 장씩 펴서 구름 지도를 만들었습니다. 토성은 2026년 9월 14일 사진에서 위도마다의 밝기와 고리의 밝기를 쟀습니다. 가장자리가 어두워지는 정도는 미나르트 식으로 맞추었습니다.'), p('목성의 지도는 대적점이 그날의 관측 경도에 오도록 돌립니다. 목성의 네 위성과 그 그림자, 토성 고리의 그림자도 그때의 자리대로 그립니다.'),
    p('행성의 색은 필터마다 잰 반사율을 이어 사람 눈의 감도(CIE 1931)로 바꾼 것입니다. 목성은 필터 다섯 장, 토성은 네 장으로 어림한 색이라 눈으로 본 색과 똑같지는 않습니다.'),
    el('h3', { textContent: '달' }), p('나사의 달 탐사선 LRO가 레이저로 잰 높낮이(LOLA)와 카메라로 찍은 색 지도에, 그때 해가 비추는 방향으로 빛을 비춥니다. 산과 구덩이 가장자리가 해를 가리는지 화소마다 따라가며 살펴 그림자를 셈합니다. 달이 기운 정도와 몇 도씩 흔들려 보이는 것(칭동)도 고른 때와 장소에 맞춥니다. 접안렌즈 속 달은 하늘의 북쪽을 위로 놓고 그려서, 들판이나 맨눈으로 보는 달과는 기울기가 다릅니다. 빛을 받은 땅의 밝기는 매큐언(1996)의 달 광도 법칙을 따랐습니다.'),
    el('h3', { textContent: '눈으로 본 성운과 별' }), p('눈으로 보는 모습은 두 겹으로 그립니다. 하나는 사진에서 별을 지우고 남긴 흐린 빛이고, 다른 하나는 가이아 위성의 별 목록(DR3)입니다. 별은 목록의 자리에 V 등급대로 찍고, 거울이 작아지면 보이는 별의 한계도 5log(지름)만큼 낮춥니다. 406 mm로 15.4등급까지 보인다고 두었습니다. 고리성운은 눈이 잘 느끼는 산소 빛을 담은 허블 F502N 사진을 썼습니다. 어두운 곳일수록 눈이 굵게만 가려 보는 것은 겉보기 각 15분을 기준으로 뭉개어 흉내 냈습니다.'),
    el('h3', { textContent: '망원경 속 번짐' }), p('별 하나의 빛이 퍼지는 모양을 파장 480, 550, 620 nm에서 셈합니다. 가운데가 지름의 34%(넓이로는 12%쯤) 가려진 둥근 거울의 회절, 초점이 어긋난 만큼의 위상차, 「공기가 흔들리면?」을 켰을 때는 공기 흔들림(콜모고로프 모형)까지 넣고, 그 모양으로 그림을 흐립니다. 공기 흔들림은 순간의 번짐과 그림이 떨리는 움직임으로 나누었습니다. 둘을 합치면 머리 위에서 너비 2초가 됩니다. 낮게 뜬 천체는 공기를 더 두껍게 지나므로, 콜모고로프 모형대로 공기 두께의 0.6제곱만큼 더 퍼집니다. 높이 30도에서는 약 3초입니다. 눈이 가려 보는 한계는 어림해 더했습니다.'), el('div', { id: 'm-ch' }), el('label', { className: 'dl' }, '거울 지름', el('input', { type: 'range', min: 50, max: GB.D, value: GB.D, id: 'm-D', ariaLabel: '거울 지름' })), el('p', { id: 'm-say', ariaLive: 'polite' }), p('가로는 별 가운데에서 떨어진 각, 세로는 그 안에 든 빛의 비율입니다.'),
    el('h3', { textContent: '허블 관측실' }), p('허블의 원본 자료(FITS)를 필터마다 줄여 그대로 씁니다. 짧은 노출의 얼룩은 빛알의 수와 카메라의 읽기 잡음으로 셈합니다. 필터와 관측 번호, 원본 링크는 허블 관측실 맨 아래에 모두 있습니다.')]],
  ['검증', () => [
    p('이 화면의 셈을 따로 만든 프로그램이나 실제 사진과 견주었습니다. ' + DATE + '에 잰 값입니다.'),
    table(POS, '하늘에서의 자리. 1초는 1도의 3,600분의 1'), p('2000년부터 2050년 사이의 아무 때나 3,000번, 아홉 곳에서 높이 15도 위에 있을 때를 견주었습니다. 기준은 Skyfield와 JPL 천체력 DE421입니다. 2026년까지만 보면 가장 큰 값이 24.4초(토성)입니다. 뒤로 갈수록 커지는 까닭은 지구 자전이 느려지는 정도를 두 프로그램이 다르게 내다보기 때문으로 짐작합니다.'),
    p('이 비교에서 잘못을 하나 찾아 고쳤습니다. 전에는 별의 자리에 세차를 넣지 않아 가장 크게 0.73도까지 어긋났습니다. 지금은 0.011도입니다.'),
    table(POSE, '행성의 자세. 같은 IAU 값을 따로 셈한 것과의 가장 큰 차이'), p('금성과 화성은 2000년부터 2050년 사이의 아무 때나 300번을 골라, 같은 IAU 값으로 따로 셈한 것과 견주었습니다(천체력은 JPL DE421). 가장 큰 차이는 빛나는 부분이 0.006%, 가운데 경도가 0.11도입니다. 두 행성의 색과 밝기는 견주지 않은 어림입니다. 화성 지도는 바이킹 탐사선이 1970년대에 찍은 것입니다.'),
    table(SHOT, '그린 행성과 허블 사진. 지도를 만들 때 쓰지 않은 사진과 견줌'), el('figure', {}, el('img', { id: 'm-j', alt: '왼쪽은 허블이 찍은 목성, 가운데는 이 화면이 그린 목성, 오른쪽은 둘의 차이' }), el('img', { id: 'm-s', alt: '왼쪽은 허블이 찍은 토성, 가운데는 이 화면이 그린 토성, 오른쪽은 둘의 차이' }), el('figcaption', { textContent: '왼쪽 허블 원본(목성은 F631N, 토성은 세 필터에서 셈한 초록), 가운데 이 화면이 그린 것, 오른쪽 둘의 차이(2배로 키움). 원본: NASA, ESA, STScI, A. Simon (NASA-GSFC), 관측 번호 17843과 17995.' })),
    p('밝기는 어두운 하늘을 뺀 행성 위에서, 전체 밝기를 하나의 값으로 맞춘 뒤 견주었습니다. 무늬 상관은 행성 안쪽에서 넓은 명암을 빼고 셈했고, 1이면 똑같습니다. 무늬를 가장 잘 겹치게 옮겨 보면 목성은 0.17초와 0.10초, 토성은 0.02초 어긋나 있습니다. 목성의 남은 차이는 띠를 따라 줄지어 나타납니다. 지도를 찍은 뒤 10시간 남짓 동안 구름이 바람에 밀린 것이 섞여 있습니다. 같은 관측 프로그램의 사진끼리 견준 것이라, 다른 해의 모습까지 맞는다는 뜻은 아닙니다.'),
    p('목성 지도에서 잰 대적점의 경도는 체계 II로 79.8도입니다. 영국천문협회가 열흘 앞서 관측한 값은 79도입니다. 위성 이오의 자리는 허블 사진 여섯 장과 0.01초에서 0.07초 안에서 맞았습니다. 하룻밤의 한 위성만 견준 것입니다.'),
    el('h3', { textContent: '그린 달과 실제 사진' }), el('figure', {}, el('img', { id: 'm-o', alt: '왼쪽은 로봇 망원경이 찍은 하현 가까운 달, 오른쪽은 이 화면이 그린 같은 밤의 달' }), el('figcaption', { textContent: '왼쪽 로봇 망원경 MicroObservatory가 찍은 2026년 11월 30일(한국 날짜)의 달, 오른쪽 이 화면이 그린 달' })), p('나흘 밤의 실제 사진 네 장과 견주었습니다. 자리, 크기, 회전과 찍은 시각을 맞추면 닮은 정도(상관)가 네 장 모두 0.99를 넘었고, 맞추는 데 든 회전은 0.5도 안이었습니다. 사진에 찍은 시각이 남아 있지 않아 한 시간 간격으로 바꿔 가며 가장 잘 맞는 때를 골랐습니다. 앞뒤 몇 시간은 거의 똑같이 맞아서, 찍은 시각을 짚어 내지는 못합니다. 칭동은 같은 라이브러리의 다른 식과 200때를 견주어 0.03도 안에서 맞았습니다.'),
    table(LENS, '망원경의 번짐'), p('같은 셈으로 가운데를 지름의 34%만큼 가리면 첫 어두운 고리 안에 든 빛이 64.5%로 줄고, 첫 밝은 고리는 가운데 밝기의 5.6%로 밝아집니다. 그래서 가운데가 가려진 망원경은 행성의 무늬가 조금 흐려집니다.')]],
  ['한계', () => [ul(
    '밝기는 셈한 것이 아닙니다. 눈에 보이는 밝기와 거울을 줄일 때 어두워지는 정도는 화면에서 알아볼 수 있게 맞춘 어림입니다. 밝기를 재는 데 쓰면 안 됩니다.',
    '눈으로 본 성운의 밝기와 뭉개지는 정도, 15.4등급이라는 한계는 사람이 고른 어림입니다. 실제로는 하늘의 어둠과 배율, 보는 사람에 따라 다릅니다. 별이 빽빽한 구상성단의 한가운데는 가이아 목록에도 빠진 별이 있고, 은하 안쪽의 흐린 점은 별인지 확실하지 않아 뺐습니다.',
    '성운, 성단, 은하는 찍은 사진입니다. 사진에 이미 든 번짐 위에 이 망원경의 번짐을 더했으므로 실제보다 조금 더 흐립니다.',
    '목성의 구름은 2025년 12월, 토성의 띠는 2026년 9월의 모습입니다. 다른 날짜로 바꾸면 자전, 기울기, 크기는 그날에 맞지만 구름은 그대로입니다. 대적점의 경도는 2025년까지는 관측값이고, 2026년 6월 1일의 91도와 그 뒤로 한 달에 1.75도씩 옮겨 간다는 것은 Sky & Telescope가 JUPOS 관측의 흐름에서 잡은 값입니다. 2025년에 영국천문협회가 잰 빠르기는 해마다 10도쯤으로 더 느려서, 앞날의 자리는 몇 도씩 틀릴 수 있습니다.', '목성의 네 위성은 자리와 크기만 셈했고, 밝기와 색은 사람이 정한 어림입니다. 허블 사진이 아닙니다.',
    '토성 고리의 밝기는 기울기가 달라져도 같다고 보았습니다. 고리의 투명한 정도는 관측 범위 안에서 고른 값입니다. 해가 비추지 않는 쪽 고리의 밝기는 어림입니다.',
    '토성에서 고리에 가려 보이지 않은 위도와, 두 행성의 극지방은 이웃한 값으로 채웠습니다.',
    '달의 높낮이는 화소 하나가 1.7 km인 지도입니다. 그보다 작은 구덩이와 골짜기는 없거나 뭉개집니다. 색 지도는 명암을 키운 것이라, 바다와 고지의 밝기 비가 2배 남짓이 되게 되돌렸습니다. 이 값은 사람이 골랐습니다. 지구에서 반사된 빛으로 어렴풋이 보이는 달의 어두운 쪽은 실제보다 밝게 했습니다. 달이 가려지는 월식은 그리지 않습니다.',
    '공기 흔들림은 「공기가 흔들리면?」을 켜야 들어가고, 머리 위에서 2초라고 정했습니다. 실제로는 늘 있고 밤마다 다릅니다. 순간의 상은 작은 얼룩으로 부서지는데 여기서는 매끈한 번짐으로 그렸습니다. 부경을 붙드는 날개의 빛줄기와 거울의 흠은 넣지 않았습니다. 거울을 줄이면 가운데가 가려진 비율까지 같은 작은 망원경으로 바뀐다고 보았습니다.',
    '들판의 망원경에 비치는 빛은 그 시각의 하늘을 찍어 쓰되, 어두워 알아보기 어려워서 하늘보다 네 배에서 여섯 배쯤 밝게 비춥니다. 칠과 금속의 거칠기, 탄소섬유의 올 너비, 접안렌즈를 건드렸을 때의 떨림은 재지 않고 비슷한 물건을 떠올려 정했습니다.',
    '먼 천체의 거리는 재는 방법마다 다릅니다. 소용돌이은하는 적색거성으로 재면 약 2,800만 광년, 세페이드와 초신성으로 재면 약 2,450만 광년이고 여기서는 앞의 값을 적었습니다. 올빼미성운은 약 2,800광년으로 적었지만 오차가 30%쯤입니다.', '관측 공책에서 같은 위성끼리 이은 선은 본 기록이 아니라 셈한 길입니다. 이름도 화면이 알려 준 것입니다.',
    '별의 고유 운동은 넣지 않았습니다. 들판의 산과 숲은 컴퓨터로 지어낸 풍경이라 천체를 가리는지 셈하지 않습니다. 구름과 날씨도 없습니다.',
    '땅에서 찍은 사진에서 너무 밝아 가운데가 까맣게 빈 별은 둘레 밝기로 메웠습니다. 그 별들의 가운데 밝기와 빛깔은 잰 값이 아닙니다.',
    '망원경 GB-16은 공개된 설계이고 아직 만들어진 적이 없습니다. 실제 망원경으로 본 모습과 견준 검증은 없습니다.',
    '이 화면으로 배운 학생이 더 잘 이해하는지는 재지 않았습니다. 학습 효과를 말하려면 따로 연구해야 합니다.')]],
  ['참고문헌', () => [el('ul', {}, ...REFS.map(([t, h]) => el('li', {}, t + ' ', link('열기', h)))), el('h3', { textContent: '자료를 쓰는 조건' }), ul(['행성의 무늬: NASA/ESA 허블 우주망원경, 관측 번호 17843과 17995(책임자 A. Simon, NASA-GSFC)의 원본을 이 화면을 만들며 고쳤습니다. ', link('허블 자료 이용 조건', 'https://archive.stsci.edu/publishing/data-use')], 'Astronomy Engine, three.js, Skyfield는 MIT 허락입니다. 사진마다의 조건은 「이거 진짜예요?」의 맨 아래에 있습니다.'), el('h3', { textContent: '다시 해 보기' }), p('위의 숫자를 낸 스크립트를 함께 올렸습니다. 파이썬과 노드로 돌립니다.'), el('button', { id: 'm-code', textContent: '스크립트 보기', className: 'lk' }), el('pre', { id: 'm-pre', tabIndex: 0, hidden: true })]]];
  let cur = 0; const draw = () => { const c = $('m-ch'); if (!c) return; const D = +$('m-D').value, r = chart(D); c.innerHTML = r.svg; $('m-say').textContent = r.say; };
  function show(i) { cur = i; [...$('m-t').children].forEach((b, j) => b.setAttribute('aria-pressed', i === j)); $('m-b').replaceChildren(...tabs[i][1]()); d.scrollTop = 0; $('m-msg').textContent = ''; if ($('m-D')) { $('m-D').oninput = draw; draw(); } for (const [k, f] of [['m-j', 'v_jup'], ['m-s', 'v_sat'], ['m-o', 'v_moon']]) if ($(k)) image(f).then((u) => { if ($(k)) $(k).src = u; }).catch(() => { $('m-msg').textContent = '견준 사진을 읽지 못했습니다. 다시 열어 보세요.'; }); if ($('m-code')) $('m-code').onclick = () => { const l = $('m-pre'); if (!(l.hidden = !l.hidden) && !l.textContent) text('verify.txt').then((s) => (l.textContent = s)).catch(() => (l.textContent = '스크립트를 읽지 못했습니다. 다시 눌러 보세요.')); }; }
  return { open(i = 0) { if (!built) { built = true; $('m-t').append(...tabs.map(([n], j) => el('button', { textContent: n, onclick: () => show(j) }))); $('m-x').onclick = () => d.close(); $('m-copy').onclick = async () => { const s = asText(); try { await navigator.clipboard.writeText(s); $('m-msg').textContent = '검증 결과와 참고문헌을 복사했습니다'; } catch { const a = el('textarea', { value: s }); d.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); $('m-msg').textContent = ok ? '검증 결과와 참고문헌을 복사했습니다' : '복사하지 못했습니다'; } }; } show(i); if (!d.open) d.showModal(); }, show }; }
