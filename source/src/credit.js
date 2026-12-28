// 접안렌즈로 보는 사진을 찍은 곳. 화면의 천체 이름 아래에 늘 보인다. 파일마다의 원본은 ../../LICENSES.txt
const SDSS = 'Sloan Digital Sky Survey, CC BY', PS1 = 'Pan-STARRS1, PS1 Science Consortium', DSS = 'DSS2, © STScI/AURA 등, CC BY-NC-SA 4.0';
export const CREDIT = {
  sat: 'NASA, ESA, STScI, A. Simon (NASA-GSFC), CC BY 4.0', jup: 'NASA, ESA, A. Simon (NASA-GSFC), J. DePasquale (STScI)', moon: 'NASA SVS, E. Wright',
  orion: 'NASA, ESA, M. Robberto (STScI/ESA), Hubble Orion Treasury', orionIR: '2MASS, UMass, IPAC/Caltech, NASA, NSF',
  m57: PS1, m1: PS1, m37: PS1, n869: PS1, m27: PS1 + ' / ' + DSS, m33: DSS, m82: SDSS + ' / ' + PS1, m104: SDSS + ' / ' + PS1,
  m97: SDSS, m13: SDSS, m2: SDSS, m51: SDSS, m101: SDSS, m81: SDSS, n4565: SDSS,
  mars: 'NASA, USGS Astrogeology',
};
/** 화면에 적는 한 줄. 금성은 사진이 아니라 셈해서 그린 것이다 */
export const shot = (k) => (k === 'ven' ? '그림: 그날의 모양과 크기를 셈해 그림' : '사진: ' + CREDIT[k]);
