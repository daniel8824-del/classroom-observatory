// 접안렌즈로 보는 사진을 찍은 곳. 화면의 천체 이름 아래에 늘 보인다. 파일마다의 원본은 ../../LICENSES.txt
const SDSS = 'Sloan Digital Sky Survey, CC BY', PS1 = 'Pan-STARRS1, PS1 Science Consortium', DSS = 'DSS2, © STScI/AURA 등, CC BY-NC-SA 4.0';
export const CREDIT = {
  sat: '허블 WFC3 필터 네 장에서 셈한 색, 2026년 9월, NASA, ESA, STScI, A. Simon (NASA-GSFC)', jup: '허블 WFC3 필터 다섯 장에서 셈한 색, 2025년 12월, NASA, ESA, STScI, A. Simon (NASA-GSFC)', moon: 'NASA SVS, E. Wright',
  orion: '허블 ACS와 땅의 ESO 2.2 m 망원경 합성색, NASA, ESA, M. Robberto (STScI/ESA)', orionIR: '2MASS, UMass, IPAC/Caltech, NASA, NSF',
  m57: PS1, m1: PS1, m37: PS1, n869: PS1, m27: PS1 + ' / ' + DSS, m33: DSS, m82: SDSS + ' / ' + PS1, m104: SDSS + ' / ' + PS1,
  m97: SDSS, m13: SDSS, m2: SDSS, m51: SDSS, m101: SDSS, m81: SDSS, n4565: SDSS,
  mars: 'NASA, USGS Astrogeology',
};
/** 화면에 적는 한 줄. 금성은 사진이 아니라 셈해서 그린 것이다 */
export const shot = (k) => (k === 'ven' ? '그림: 그날의 모양과 크기를 셈해 그림' : k === 'mars' ? '지도: 바이킹 탐사선, ' + CREDIT.mars : k === 'sat' || k === 'jup' ? '자료: ' + CREDIT[k] : '사진: ' + CREDIT[k]);
