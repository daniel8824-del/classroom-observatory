// 「도구가 바꾼 우주」의 엔진. 이야기 셋(saturn.js, m51.js, tonight.js)이 함께 쓴다
const $ = (s) => document.getElementById(s), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
// 함께 올린 그림은 받아서 blob 주소로 바꾼다. 그래야 WebGL 이 읽을 수 있다
const pic = (p) => fetch(p).then((r) => { if (!r.ok) throw Error(p); return r.blob(); }).then((b) => URL.createObjectURL(new Blob([b], { type: 'image/jpeg' })));
const S = { tool: 0, day: '', open: 0, step: 0, seen: new Set(), lines: [], drawn: false }; let CF = null;
window.story = S;

// ── 밤하늘
const sky = $('sky'), sc = sky.getContext('2d'); let D = null, bg = null, satAt = [0, 0], px = 1, W = 0, H = 0;
const rad = Math.PI / 180, col = (i) => { const b = i / 90 - .5; return b < 0 ? '190,208,255' : b < .5 ? '236,240,255' : b < 1 ? '255,238,206' : '255,214,164'; };
const proj = (az, al) => { const a = al * rad, z = (az - D.C[0]) * rad, a0 = D.C[1] * rad, k = 2 / (1 + Math.sin(a0) * Math.sin(a) + Math.cos(a0) * Math.cos(a) * Math.cos(z)); return [k * Math.cos(a) * Math.sin(z), k * (Math.cos(a0) * Math.sin(a) - Math.sin(a0) * Math.cos(a) * Math.cos(z))]; };
function drawSky(t) {
  if (!D) return; const h = 2 * Math.tan(D.H * rad / 2); px = Math.max(H / 1.24, W / (2 * h)); const ox = W / 2, oy = H * .47;
  sc.fillStyle = '#030305'; sc.fillRect(0, 0, W, H); if (bg) sc.drawImage(bg, ox - h * px, oy - h * px, 2 * h * px, 2 * h * px);
  const dot = (az, al, m, c, tw) => { const [x, y] = proj(az, al), X = ox + x * px, Y = oy - y * px; if (X < -9 || Y < -9 || X > W + 9 || Y > H + 9) return [X, Y];
    const dim = m + .2 * (1 / Math.max(Math.sin(al * rad), .05) - 1), f = 10 ** (-.4 * dim) * tw, s = Math.min(1.25, H / 760 + .25), r = s * Math.min(3.1, .62 + 1.55 * f ** .33), a = Math.min(1, .28 + 1.5 * f ** .5);
    if (f > .12) { const g = sc.createRadialGradient(X, Y, 0, X, Y, r * 4); g.addColorStop(0, `rgba(${c},${.34 * Math.min(1, f + .3)})`); g.addColorStop(1, `rgba(${c},0)`); sc.fillStyle = g; sc.fillRect(X - r * 4, Y - r * 4, r * 8, r * 8); }
    sc.fillStyle = `rgba(${c},${a})`; sc.beginPath(); sc.arc(X, Y, r, 0, 7); sc.fill(); return [X, Y]; };
  D.stars.forEach(([az, al, m, c], i) => { if (al > .3) dot(az, al, m, col(c), still ? 1 : 1 + .28 * Math.sin(t * (2.1 + (i % 7) * .7) + i * 1.7) * Math.min(1, 14 / (al + 6))); });
  if (D.line) { sc.strokeStyle = 'rgba(169,165,179,.42)'; sc.lineWidth = 1; for (const L of [D.line.slice(0, 5), D.line.slice(5)]) { sc.beginPath(); L.forEach(([az, al], i) => { const [x, y] = proj(az, al); sc[i ? 'lineTo' : 'moveTo'](ox + x * px, oy - y * px); }); sc.stroke(); } }
  if (CF.mag != null) satAt = dot(...D.sat, CF.mag, '255,236,196', 1); else { const [x, y] = proj(...D.sat); satAt = [ox + x * px, oy - y * px]; } $('hint').style.cssText = `left:${satAt[0]}px;top:${satAt[1]}px`;
}

// ── 망원경 속: 같은 자리에 같은 크기로 두고 그림만 바꾼다
const cv = $('view'), gl = cv.getContext('webgl', { antialias: false }), tex = {}; let U = null, zoom = 1, mix = 1, now = '', old = '';
const up = (k, i) => { if (gl) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); tex[k].t = t; } tex[k].i = i; };
const image = (p) => pic(p).then((u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }));
const load = (k) => tex[k] ??= Object.assign((CF.make ?? ((k) => image(k + '.jpg')))(k).then((i) => up(k, i)).catch((e) => { delete tex[k]; throw e; }), {});
if (gl) { const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; }, p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 p;void main(){p=a;gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 p;uniform sampler2D A,B;uniform vec2 r;uniform vec4 wa,wb;uniform float z,m,t,f,px;
  vec2 h(vec2 i){return fract(sin(vec2(dot(i,vec2(127.1,311.7)),dot(i,vec2(269.5,183.3))))*43758.5453)*2.-1.;}
  vec2 n(vec2 x){vec2 i=floor(x),g=fract(x);g=g*g*(3.-2.*g);return mix(mix(h(i),h(i+vec2(1.,0.)),g.x),mix(h(i+vec2(0.,1.)),h(i+1.),g.x),g.y);}
  // 공기의 떨림(초). x 는 통째로 움직이는 크기, y 는 자리마다 다르게 일렁이는 크기. z, w 는 가장자리
  vec3 s(sampler2D T,vec2 q,vec4 a){vec2 d=n(vec2(t*1.7,3.))*a.x+(n(q*3.2+vec2(t*2.3,-t*1.4))+.35*n(q*8.+vec2(-t*3.1,t*2.2)))*a.y;q+=d/32.;float e=max(abs(q.x),abs(q.y));if(e>1.)return vec3(0.);vec3 c=vec3(0.);float o=px*.25;for(int i=0;i<4;i++)c+=texture2D(T,.5+.5*(q+o*vec2(i<2?-1.:1.,i==0||i==2?-1.:1.))).rgb;return c*.25*smoothstep(1.,a.z,length(q)*a.w);}
  void main(){vec2 q=p*r*z;vec3 c=mix(s(A,q,wa),s(B,q,wb),m);float e=length(q)/f;c+=vec3(.034,.03,.044)*smoothstep(1.,.985,e)*smoothstep(1.2,4.,z);if(e>1.)c=vec3(0.);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.;gl_FragColor=vec4(c,1.);}`));
  gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.useProgram(p); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  U = Object.fromEntries(['A', 'B', 'r', 'wa', 'wb', 'z', 'm', 't', 'f', 'px'].map((k) => [k, gl.getUniformLocation(p, k)])); gl.uniform1i(U.B, 1); }
const c2 = gl ? null : cv.getContext('2d');
function drawView(t) {
  const a = tex[old], b = tex[now]; if (!b?.i || !a?.i) return; const half = CF.fit(W, H), r = [W / 2 / half, H / 2 / half]; // 그림의 반이 half 화소
  if (!gl) { const s = half / zoom; c2.setTransform(1, 0, 0, 1, 0, 0); c2.scale(cv.width / W, cv.height / H); c2.fillStyle = '#000'; c2.fillRect(0, 0, W, H); c2.drawImage(b.i, W / 2 - s, H / 2 - s, 2 * s, 2 * s); return; }
  gl.viewport(0, 0, cv.width, cv.height); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b.t);
  gl.uniform2f(U.r, ...r); gl.uniform4f(U.wa, ...CF.edge(old)); gl.uniform4f(U.wb, ...CF.edge(now)); gl.uniform1f(U.z, zoom); gl.uniform1f(U.m, mix); gl.uniform1f(U.t, still ? 0 : t % 1000); gl.uniform1f(U.f, CF.field); gl.uniform1f(U.px, zoom / half); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function size() { const r = $('stage').getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; for (const c of [sky, cv]) { c.width = Math.round(W * d); c.height = Math.round(H * d); } sc.setTransform(d, 0, 0, d, 0, 0); paint(performance.now()); }
let anim = []; const run = (ms, f, end) => { if (still) { f(1); end?.(); return; } const s = performance.now(); anim.push((t) => { const k = Math.min(1, Math.max(0, (t - s) / ms)); f(k); if (k === 1) end?.(); return k < 1; }); };
function paint(t) { anim = anim.filter((f) => f(t)); if (!document.body.classList.contains('in') || fading) drawSky(t / 1000); if (S.tool) drawView(t / 1000); }
let fading = false; const loop = (t) => { paint(t); requestAnimationFrame(loop); };

// ── 공책
const NS = (s) => `<svg viewBox="0 0 200 100" role="img" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
const pad = document.createElement('canvas'); pad.id = 'pad'; pad.width = 720; pad.height = 360; pad.setAttribute('role', 'img'); pad.setAttribute('aria-label', '보이는 것을 그리는 자리'); const pc = pad.getContext('2d');
const redraw = (c = pc, lines = S.lines) => { c.clearRect(0, 0, 720, 360); c.strokeStyle = '#2d2419'; c.lineWidth = 8; c.lineCap = c.lineJoin = 'round'; for (const l of lines) { c.beginPath(); l.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); if (l.length === 1) c.lineTo(l[0][0] + .1, l[0][1]); c.stroke(); } };
let pen = null; const at = (e) => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 720, (e.clientY - r.top) / r.height * 360]; };
pad.addEventListener('pointerdown', (e) => { if (S.drawn) return; pad.setPointerCapture(e.pointerId); S.lines.push(pen = [at(e)]); redraw(); $('go').disabled = false; }); pad.addEventListener('pointermove', (e) => { if (pen) { pen.push(at(e)); redraw(); } }); for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, () => pen = null);
const fig = (el, cap) => { const f = document.createElement('figure'), c = document.createElement('figcaption'); if (typeof el === 'string') f.innerHTML = el; else f.append(el); c.textContent = cap; f.append(c); return f; };
const mine = (lines = S.lines) => { const c = document.createElement('canvas'); c.width = 720; c.height = 360; c.setAttribute('role', 'img'); c.setAttribute('aria-label', '내가 그린 그림'); redraw(c.getContext('2d'), lines); return c; };
const quote = (t, by) => { const d = document.createElement('div'), q = document.createElement('blockquote'), p = document.createElement('figcaption'); q.textContent = t; p.textContent = by; d.append(q, p); return d; };
const two = (...k) => { const d = document.createElement('div'); d.className = 'two'; if (k.length > 1) { d.append(...k); return d; } return k[0]; };
function paper(...k) { $('paper').replaceChildren(...k.filter(Boolean)); $('paper').hidden = !k.length; }

const drawing = () => { const b = document.createElement('button'), f = fig(pad, ''); pad.className = ''; b.textContent = '지우기'; b.onclick = () => { S.lines = []; redraw(); $('go').disabled = true; }; f.lastChild.append(b); redraw(); return f; };
// ── 도구
function ui() { document.querySelectorAll('#tools button').forEach((b, i) => { b.setAttribute('aria-pressed', i === S.tool); b.disabled = i > S.open; }); document.querySelectorAll('#days button').forEach((b) => { b.setAttribute('aria-pressed', b.dataset.d === S.day); b.classList.toggle('new', S.step === 6 && !S.seen.has(b.dataset.d)); }); $('days').hidden = !CF.days || S.step < (CF.daysAt ?? 6) || !S.tool; $('cap').innerHTML = CF.cap[S.tool](); cv.setAttribute('aria-label', CF.alt()); }
let busy = 0; async function look(tool, day, slow) {
  const my = ++busy; if (!tool) { S.tool = 0; S.day = CF.day0; document.body.classList.remove('in'); ui(); return; }
  const k = day + tool; try { await load(k); } catch { $('cap').textContent = '그림을 받지 못했습니다. 연결을 확인하고 다시 눌러 주세요.'; return; } if (my !== busy) return;
  const first = !document.body.classList.contains('in'); old = first ? k : now; now = k; S.tool = tool; S.day = day; mix = first ? 1 : 0; ui();
  if (first) { if (slow) { const z0 = CF.far; zoom = z0; fading = true; run(4200, (x) => { const e = x < .22 ? 0 : (x - .22) / .78, s = e * e * (3 - 2 * e); zoom = z0 ** (1 - s); }, () => { fading = false; }); } else zoom = 1; document.body.classList.add('in'); }
  else run(CF.turn ?? 1100, (x) => { mix = x * x * (3 - 2 * x); });
}
const say = (h, ...p) => { $('h').textContent = h; $('say').replaceChildren(...p.map((t) => { const e = document.createElement('p'); e.textContent = t; return e; })); };
const act = (g, a) => { $('go').hidden = !g; $('go').disabled = false; $('go').textContent = g || ''; $('alt').hidden = !a; $('alt').textContent = a || ''; };
const mineOr = (cap) => S.lines.length ? fig(mine(), cap) : null;
const go = (n) => { S.step = n; CF.step[n](); ui(); if (innerWidth <= 640 && n > 1) scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); };
$('go').onclick = () => go(S.step + 1); $('alt').onclick = () => { S.lines = []; go(S.step + 1); };
$('tools').onclick = (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (S.step === 1 && +b.dataset.i === 0) return look(0); look(+b.dataset.i, S.day); }; $('days').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.seen.add(b.dataset.d); look(S.tool, b.dataset.d); };
let miss = 0, clue = 0; const show = () => $('hint').classList.add('on');
sky.onclick = (e) => { if (S.step || !D || !CF.sky) return; const r = sky.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - satAt[0], e.clientY - r.top - satAt[1]); if (d < CF.near) { $('hint').classList.remove('on'); clearTimeout(clue); return go(1); } if (++miss === 1) say(...CF.miss[0]); else { show(); say(...CF.miss[1]); } };
$('again').onclick = () => { Object.assign(S, { step: 0, open: 0, lines: [], drawn: false }); miss = 0; anim = []; fading = false; zoom = mix = 1; look(0); paper(); act(''); $('low').hidden = true; $('again').hidden = true; size(); say(...CF.open); clue = setTimeout(show, 12000); };
$('how').onclick = () => $('dlg').showModal(); $('x').onclick = () => $('dlg').close();
// 이야기마다 제 설정(CF)을 넘기고 시작한다
function start(cfg) {
  CF = cfg; S.day = CF.day0; now = old = CF.day0 + '1';
  $('tools').innerHTML = CF.tools.map(([n, s, r], i) => { const x = r > 28 ? 50 - r : 28; return `<button data-i="${i}"${n ? '' : ' hidden'}><svg viewBox="0 0 56 34" aria-hidden="true"><clipPath id="k${i}"><rect width="56" height="34" rx="3"/></clipPath><g clip-path="url(#k${i})"><rect width="56" height="34" fill="#17151d"/><circle cx="${x}" cy="17" r="${r}" fill="currentColor"/></g></svg>${n}<small>${s}</small></button>`; }).join('');
  if (CF.days) $('days').innerHTML = Object.entries(CF.days).map(([k, v]) => `<button data-d="${k}">${v[1]}</button>`).join('');
  new ResizeObserver(size).observe($('stage')); ui(); size(); requestAnimationFrame(loop);
  if (!CF.sky) return;
  fetch(CF.sky + '.json').then((r) => r.json()).then((j) => { D = j; image(CF.back).then((i) => { bg = i; }).catch(() => {}); act('', ''); clue = setTimeout(show, 12000); for (const k of CF.pre) load(k).catch(() => {}); }).catch(() => { $('say').textContent = '밤하늘을 받지 못했습니다. 새로 고침해 주세요.'; });
}
