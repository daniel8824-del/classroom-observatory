// 아티팩트에 함께 올린 파일을 읽는다. 사진은 blob 주소로 바꿔 화면과 WebGL 에서 같이 쓴다
const get = async (p) => { const r = await fetch(p); if (!r.ok) throw new Error(p + ' ' + r.status); return r; };
const urls = {};
export const file = (p) => (urls[p] ??= get(p).then((r) => r.blob()).then((b) => URL.createObjectURL(new Blob([b], { type: 'image/jpeg' }))).catch((e) => { delete urls[p]; throw e; }));
export const image = (k) => file('sky/' + k + '.jpg');
// 처음 화면에 쓰는 큰 파일 셋은 한꺼번에 받기 시작한다
const first = { 'gb16.json': get('gb16.json'), 'sky/stars.txt': get('sky/stars.txt') }; for (const p of Object.values(first)) p.catch(() => {});
const take = (p) => { const f = first[p]; delete first[p]; return f ? f.catch(() => get(p)) : get(p); };
export const model = () => take('gb16.json').then((r) => r.json()).then((a) => a[0].glb);
export const text = (p) => take(p).then((r) => r.text());
for (const k of ['milky', 'treeA', 'treeL']) image(k).catch(() => {});
