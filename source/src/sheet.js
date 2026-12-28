// 결과지: 흰 종이 한 장을 그림으로 그린다
const W = 1080, X = 72, FONT = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif', INK = '#15171c', SOFT = '#5b606b', LINE = '#c9ccd3';
const pic = (src) => new Promise((ok) => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const today = () => new Intl.DateTimeFormat('ko-KR', { dateStyle: 'long' }).format(new Date());
export function sheetText(s) { const L = ['우리 반 천문대: ' + s.title, (s.who ? s.who + ', ' : '') + today(), '']; if (s.task) { const { task: t, w } = s; L.push('질문: ' + t.q, '예상: ' + (t.opts[w.guess] ?? ''), '', '기록 (' + [...new Set(w.rec.map((r) => r.target))].join(', ') + ')', t.cols.join('\t'), ...w.rec.map((r) => r.v.join('\t').replaceAll('\n', ', ')), '', '설명: ' + (w.text || '아직 쓰지 않음')); if (w.end) L.push('풀이: ' + t.why); } else for (const r of s.log) L.push(r.t + ' / ' + r.when + ', ' + r.place, r.how, r.note, ''); const cr = [...new Set((s.task ? s.w.rec : s.log).map((r) => r.cr).filter(Boolean))]; if (cr.length) L.push('', '사진 출처: ' + cr.join('\n')); return L.join('\n'); }
export async function drawSheet(s) {
  const rows = s.task ? s.w.rec : s.log, pics = await Promise.all(rows.map((r) => pic(r.pic))), c = document.createElement('canvas'), g = c.getContext('2d');
  /** 두 번 돈다: 처음에는 높이만 재고, 다음에 그린다 */
  const run = (on) => { let y = 72; const font = (px, b) => (g.font = (b ? '700 ' : '400 ') + px + 'px ' + FONT);
    const text = (str, x, px, { b, col = INK, w = W - X - x, gap = 1.5 } = {}) => { font(px, b); g.fillStyle = col; g.textBaseline = 'top'; for (const para of String(str).split('\n')) { let line = ''; const put = () => { if (on) g.fillText(line, x, y); y += px * gap; line = ''; }; for (const word of para.split(/(?<= )/)) { if (line && g.measureText((line + word).trimEnd()).width > w) put(); if (g.measureText(word).width > w) for (const ch of word) { if (g.measureText(line + ch).width > w) put(); line += ch; } else line += word; } put(); } };
    const rule = (col = LINE, h = 2) => { if (on) { g.fillStyle = col; g.fillRect(X, y, W - 2 * X, h); } y += h; }, head = (t) => { y += 34; text(t, X, 30, { b: 1 }); y += 4; };
    text('우리 반 천문대', X, 24, { col: SOFT }); text(s.title, X, 52, { b: 1, gap: 1.3 }); text((s.who ? s.who + ', ' : '') + today(), X, 24, { col: SOFT }); y += 16; rule(INK, 3);
    if (s.task) { const { task: t, w } = s; head('예상'); text(t.q, X, 26); text(t.opts[w.guess] ?? '', X, 26, { b: 1 }); head('실험과 기록'); text([...new Set(rows.map((r) => r.target))].join(', '), X, 24, { col: SOFT }); y += 8;
      const n = t.cols.length, cw = (W - 2 * X - 190) / n, cells = (v, px, o) => { const y0 = y; let m = y; v.forEach((q, i) => { y = y0; text(q, X + i * cw, px, { ...o, w: cw - 16 }); m = Math.max(m, y); }); y = m; }; cells([...t.cols], 22, { col: SOFT }); y += 6; rule();
      rows.forEach((r, i) => { const y0 = y; y += 62; cells(r.v, 28, { b: 1 }); if (on && pics[i]) g.drawImage(pics[i], W - X - 150, y0 + 10, 150, 150); y = Math.max(y, y0 + 170); rule(); });
      head('설명'); text(w.text || '아직 쓰지 않음', X, 26); if (w.end) { head('풀이'); text(t.why, X, 24, { col: SOFT }); } }
    else rows.forEach((r, i) => { const y0 = (y += 24); if (on && pics[i]) g.drawImage(pics[i], X, y0, 180, 180); text(r.t, X + 210, 32, { b: 1 }); text(r.when + ', ' + r.place, X + 210, 22, { col: SOFT }); text(r.how, X + 210, 22, { col: SOFT }); if (r.note) text(r.note, X + 210, 26); y = Math.max(y, y0 + 190) + 14; rule(); });
    y += 30; const cr = [...new Set(rows.map((r) => r.cr).filter(Boolean))]; if (cr.length) { text('사진 출처: ' + cr.join('\n'), X, 18, { col: SOFT }); y += 8; } text('천체 사진의 출처와 이용 조건은 우리 반 천문대의 「이거 진짜예요?」에 있습니다. 일부 사진은 비영리로만 쓸 수 있습니다.', X, 18, { col: SOFT }); return y + 50; };
  c.width = W; c.height = 10; const h = Math.ceil(run(false)); c.height = h; g.fillStyle = '#fff'; g.fillRect(0, 0, W, h); run(true);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('blob'))), 'image/png'));
}
