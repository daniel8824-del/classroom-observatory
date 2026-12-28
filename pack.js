// 자료를 읽는 길. 폴더를 내려받아 index.html 을 두 번 눌러도 열리게, 사진과 자료를 js 파일에 담아 <script> 로 읽는다.
// 브라우저는 파일로 연 화면에서 fetch 를 막기 때문이다. 화면의 코드는 fetch('sky/m51.jpg') 처럼 쓰고, 여기서 sky/m51.js 로 바꿔 읽는다.
// sky 의 사진은 이름.js, 나머지는 이름.jpg.js, 이름.json.js, 이름.txt.js. 담는 것은 source/pack.mjs
(() => {
  const root = new URL('.', document.currentScript.src).href, web = window.fetch.bind(window), busy = {}, box = (window.SKY ??= {});
  const load = (key, src) => (busy[key] ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = root + src; s.onload = () => { const v = box[key]; delete box[key]; s.remove(); v == null ? no(new Error(src)) : ok(v); }; s.onerror = () => { s.remove(); no(new Error(src + ' 를 읽지 못했습니다')); }; document.head.append(s); }).finally(() => delete busy[key]));
  const bytes = (uri) => { const [head, b64] = uri.split(','), raw = atob(b64), a = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) a[i] = raw.charCodeAt(i); return new Response(a, { headers: { 'content-type': head.slice(5).split(';')[0] } }); };
  window.fetch = (p, o) => { const u = typeof p === 'string' ? new URL(p, document.baseURI).href : ''; if (!u.startsWith(root) || !/\.(jpg|json|txt)$/.test(u)) return web(p, o); const f = u.slice(root.length), sky = f.match(/^sky\/(\w+)\.jpg$/); return load(sky ? sky[1] : f, sky ? 'sky/' + sky[1] + '.js' : f + '.js').then((v) => (f.endsWith('.jpg') ? bytes(v) : new Response(v))); };
})();
