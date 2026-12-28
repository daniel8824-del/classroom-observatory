// GB-16 의 셈. 길이는 mm, 각도는 초. 초점 거리, 거울, 접안렌즈마다의 시야(분)는 GB-16 설계 문서 Engineering_Summary 의 값
export const GB = { D: 406, F: 5283.2, eps: [40, 32, 24, 19, 13, 10], field: { 40: 17.6, 32: 17.6, 24: 17.6, 19: 14.7, 13: 12.1, 10: 8.2 } }, PUPIL = 7;
const NEAR = 9, FULL = 82, SMALL = ['sat', 'jup', 'ven', 'mars']; // 행성은 보이는 각도로 9도 창만 크게 본다. wide 면 행성도 원 전체를 본다. 원 전체는 보이는 각도 82도(가장 넓은 13 mm)
export function optics({ D, f, air, target, wide, seeing = 2 }) {
  const M = GB.F / f, light = (D / PUPIL) ** 2, diff = 116 / D, res = Math.hypot(diff, air ? seeing : 0), exit = D / M, fov = GB.field[f] / 60, planet = !wide && SMALL.includes(target), view = planet ? NEAR / M : FULL / M;
  return { D, M, light, diff, res, exit, fov, view, stop: planet ? 1 : Math.min(1, fov / view), near: planet, surf: (Math.min(exit, PUPIL) / PUPIL) ** 2 };
}
