// 소용돌이은하를 무엇이라고 여겼나
const OLD = (() => { const arm = (s) => { let d = ''; for (let a = 0; a <= 8; a += .15) { const r = 7 * Math.exp(.235 * a); d += (d ? 'L' : 'M') + (100 + r * Math.cos(a + s)).toFixed(1) + ' ' + (60 + r * Math.sin(a + s) * .84).toFixed(1); } return `<path d="${d}"/>`; };
  return { h: NS('<circle cx="100" cy="62" r="7" fill="currentColor"/><path d="M121 36A33 33 0 1 0 127 80"/><path d="M121 36c9 8 11 16 11 24s-2 14-5 20"/><path d="M121 36c3 9 4 16 4 24s0 14 2 20"/><circle cx="86" cy="13" r="5" fill="currentColor"/><circle cx="86" cy="13" r="10" stroke-width="1.4"/>'),
    r: NS('<circle cx="100" cy="60" r="4.5" fill="currentColor"/>' + arm(2.35) + arm(2.35 + Math.PI) + '<circle cx="84" cy="13" r="4.5" fill="currentColor"/><circle cx="84" cy="13" r="9" stroke-width="1.6"/>') }; })();
const THINK = [['1774', '메시에', '별이 없는 성운'], ['1833', '존 허셜', '고리를 두른 빛, 우리 은하수의 형제'], ['1845', '로스 경', '안에서 움직이는 소용돌이'], ['지금', '', '약 2,800만 광년 밖의 은하']];
const line = (n) => { const o = document.createElement('ol'); o.className = 'think'; for (const [y, w, t] of THINK.slice(0, n)) { const l = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b'); a.textContent = y + (w ? ' ' + w : ''); b.textContent = t; l.append(a, b); o.append(l); } return o; };
$('src').innerHTML = ['f435w', 'f555w', 'f814w'].map((f) => `<li>${f.toUpperCase()}: ${[1, 2, 3, 4, 5, 6].flatMap((a) => [1, 2, 3, 4].map((b) => `<a target="_blank" rel="noopener" href="https://stpubdata.s3.us-east-1.amazonaws.com/hst/public/j97c/hst_10452_${a}${b}/hst_10452_${a}${b}_acs_wfc_${f}_j97c${a}${b}_drc.fits">${a}${b}</a>`)).join(', ')}</li>`).join('');
start({ sky: 'starsm', back: 'skym.jpg', near: 46, day0: 'm', far: 1.5, field: 2, turn: 2200, fit: (W, H) => Math.min(W, H) / 2 * .985, pre: ['m1', 'm2', 'm3', 'm4'],
edge: (k) => k === 'm4' ? [0, 0, .9, .64] : [0, 0, .985, 1.015],
tools: [['맨눈', '눈동자 7\u00a0mm', 1.6], ['메시에', '렌즈 89\u00a0mm', 5], ['존 허셜', '거울 464\u00a0mm', 24], ['로스 경', '거울 1.83\u00a0m', 110], ['허블', '거울 2.4\u00a0m', 170]],
alt: () => ['맨눈으로 본 하늘', '메시에의 망원경으로 본 흐린 빛 두 덩어리', '존 허셜의 망원경으로 본 밝은 가운데와 희미한 테', '로스 경의 망원경으로 본 희미한 소용돌이', '허블이 찍은 소용돌이은하'][S.tool],
cap: [() => '<b>1774년 1월 11일 자정 무렵, 파리의 북동쪽 하늘.</b> 그날의 자리에 별을 계산해 놓은 모습입니다. 선으로 이은 일곱 별이 북두칠성입니다.',
  () => '<b>계산한 모습.</b> 렌즈 89 mm, 40배로 가정했습니다. 어두운 곳에 익은 눈에 보일 만한 것만 남겼습니다.',
  () => '<b>계산한 모습.</b> 거울 464 mm, 157배로 가정했습니다. 앞의 망원경과 같은 크기로 맞추어 놓았습니다.',
  () => '<b>계산한 모습.</b> 거울 1.83 m, 360배로 가정했습니다. 앞의 망원경과 같은 크기로 맞추어 놓았습니다.',
  () => '<b>실제 허블 사진, 2005년 1월.</b> 세 필터로 찍은 여러 장을 이은 합성색입니다. 어떤 망원경에 눈을 대어도 이런 색으로 보이지는 않습니다.'],
open: ['1774년 1월, 파리', '북두칠성의 손잡이 끝에 있는 별 가까이에 무언가 있습니다. 맨눈으로는 보이지 않습니다.', '손잡이 끝의 별 둘레를 눌러 보세요.'],
miss: [['1774년 1월, 파리', '거기에는 없습니다. 북두칠성은 선으로 이어 놓았습니다.', '국자의 머리에서 가장 먼 별, 손잡이 끝의 둘레를 눌러 보세요.'], ['1774년 1월, 파리', '동그라미 안을 눌러 보세요.']],
step: {
  1() { S.open = 1; $('low').hidden = false; $('again').hidden = false; size(); look(1, 'm', true); say('메시에의 망원경', '메시에는 혜성을 찾다가, 혜성과 헷갈리기 쉬운 흐린 것들을 목록에 적고 있었습니다.', '이것은 무엇으로 보이나요?'); paper(); act('메시에가 적은 것 보기'); },
  2() { say('별이 없는 성운', '메시에는 이렇게 적었습니다. 밝은 가운데가 둘이고, 둘의 빛이 서로 맞닿습니다. 목록의 51번이라서 지금도 M51이라고 부릅니다.'); paper(line(1)); act('59년 뒤의 망원경으로'); },
  3() { S.open = 2; look(2, 'm'); say('존 허셜의 망원경', '1833년에 나온 기록입니다. 거울이 메시에의 렌즈보다 다섯 배 넓습니다.', '아래쪽 밝은 가운데의 둘레를 천천히 살펴보고, 보이는 그대로 그려 보세요.'); paper(drawing()); act('다 그렸어요', '그리지 않고 넘어가기'); $('go').disabled = true; },
  4() { S.drawn = true; say('고리를 두른 빛', '허셜은 밝은 가운데를 고리가 두르고 있고, 고리의 한쪽이 둘로 갈라져 있다고 보았습니다.', '토성의 고리를 떠올렸고, 우리 은하수와 형제 같은 것일지 모른다고 여겼습니다.'); paper(two(...[mineOr('내가 그린 것'), fig(OLD.h, '허셜이 본 모양')].filter(Boolean)), line(2)); act('12년 뒤의 망원경으로'); },
  5() { S.open = 3; look(3, 'm'); say('로스 경의 망원경', '1845년 봄, 아일랜드. 거울의 지름이 1.8 m로 그때 세상에서 가장 큰 망원경입니다.', '고리가 있던 자리에 무엇이 보이나요?'); paper(two(...[mineOr('내가 그린 것'), fig(OLD.h, '허셜이 본 모양')].filter(Boolean))); act('로스 경이 본 것 보기'); },
  6() { say('고리가 아니라 소용돌이', '로스 경은 나선을 보았습니다. 안에서 아무 움직임도 없이 이런 모양이 될 것 같지는 않다고 적었습니다.', '얼마나 멀리 있는지는 아직 아무도 몰랐습니다.'); paper(two(fig(OLD.h, '1833년, 허셜'), fig(OLD.r, '1845년, 로스 경')), line(3)); act('허블로 보기'); },
  7() { S.open = 4; look(4, 'm'); say('또 하나의 은하', '1920년대에 다른 소용돌이의 거리를 재고서야, 이것들이 우리 은하 밖에 있는 은하라는 것을 알았습니다. 푸른 점들은 갓 태어난 별의 무리입니다.', '도구를 거꾸로 바꾸어 보세요. 하늘에 있던 것은 그동안 달라지지 않았습니다.'); paper(...[mineOr('허셜의 망원경으로 본 것, 내 그림'), line(4)].filter(Boolean)); act(''); },
} });
