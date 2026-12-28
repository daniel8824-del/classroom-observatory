import { nextNight, monthsOn, zone } from './sky.js';
import { night, page, venus, phases, orbit } from './book.js';
// 이어 보는 천체의 표. row 한 줄에 적을 것, draw 공책의 그림(tied 는 마지막 단추를 누른 뒤), next 다음 때(say 는 그때 할 말, 없으면 null), whole 이어 볼 때 원 전체를 보는지, open 공책을 펴고 접는 단추의 글(없으면 늘 펴 둔다), day 와 tie 단추의 글, ties 마지막 단추가 나오는 줄 수, ask 물음의 차례
export const josa = (w, a, b) => w + (/[가-힣]/.test(w.at(-1)) && (w.charCodeAt(w.length - 1) - 44032) % 28 ? a : b);
/** 이은 뒤의 글. 가려진 위성이 있으면 어디에 있는지 말한다 */
function told(moons) { const at = { front: '목성 앞', behind: '목성 뒤', shadow: '목성 그림자' }, h = Object.keys(at).map((k) => [at[k], moons.filter((m) => m.state === k).map((m) => m.n)]).filter((a) => a[1].length); return '이은 선은 본 것이 아니라 셈한 길입니다. ' + (h.length ? h.map(([w, n]) => josa(n.join(', '), '은', '는') + ' 지금 ' + w).join(', ') + '에 있어 안 보입니다' : '가장 안쪽의 이오는 약 1.8일에 한 바퀴를 돕니다'); }
const N = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
export const WATCH = {
  jup: { row: night, draw: (rows, tied, w, h) => page(rows, tied, w, h, zone()), whole: true, open: ['위성까지 넓게 보기', '가운데를 크게 보기'], day: '하루 뒤', tie: '같은 위성끼리 잇기', ties: 4, blank: '또렷하게 본 밤이 여기에 한 줄씩 그려집니다', gone: '목성이 해와 가까워져 이제 밤에 보이지 않습니다', next: (t) => { const q = nextNight('jup', t, zone()); return q && { t: q }; },
    ask: (n, tied, moons) => (tied ? told(moons) : n < 2 ? '목성 옆의 작은 점들을 보세요. 하루 뒤에는 어디에 있을까요?' : n < 4 ? '앞의 그림과 무엇이 달라졌나요? 며칠 더 지켜보세요' : n < 6 ? '점들이 목성에서 멀리 가지 않습니다. 왜 그럴까요?' : '공책에서 같은 위성끼리 이어 보세요') },
  ven: { row: venus, draw: (rows, tied, w, h) => (tied ? orbit : phases)(rows, w, h), day: '두 달 뒤', tie: '하늘 위에서 보기', ties: 8, blank: '또렷하게 본 날이 여기에 한 줄씩 그려집니다', next: (t) => { const q = monthsOn('ven', t); return { t: q.t, say: q.gap > 2 && '금성이 해와 가깝거나 낮게 떠서, ' + (N[q.gap] ?? q.gap) + ' 달 뒤로 건너뛰었습니다' }; },
    ask: (n, tied) => (tied ? '금성이 해를 돕니다. 지구와 가까우면 크고 가늘게, 멀면 작고 둥글게 보입니다' : n < 2 ? '금성의 모양을 잘 보세요. 두 달 뒤에는 어떨까요?' : n < 4 ? '모양이 어떻게 달라졌나요? 두 달씩 더 지켜보세요' : n < 6 ? '크기도 달라졌나요? 공책의 그림을 견주어 보세요' : n < 8 ? '가장 둥글 때와 가장 가늘 때, 크기는 어떤가요?' : '왜 그럴까요? 공책 아래의 주황색 단추를 눌러 보세요') },
};
