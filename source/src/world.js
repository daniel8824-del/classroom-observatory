import * as THREE from 'three';
import { LINES } from './data.js';
import { image } from './files.js';
import { makeForest } from './forest.js';
import { rotator, bodies, winter, lifted } from './sky.js';
import { makeSky, NOISE } from './night.js';
import { makePost } from './post.js';
import { makeScope } from './scope.js';
import { card, timer } from './gpu.js';
// 밤 들판: 하늘(night.js), 풀, 나무 그림자, 달빛
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)); let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export async function makeWorld(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, 0.05, 4000); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0;
  // 물체에 비치는 빛: 그 시각의 하늘과 산, 나무, 땅을 망원경 자리에서 한 바퀴 찍어 쓴다(mirror)
  const PM = new THREE.PMREMGenerator(R); let envT = null;
  const tex = await new THREE.TextureLoader().loadAsync(await image('milky')); tex.wrapS = THREE.RepeatWrapping; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  const S = await makeSky(tex), night = { value: 0 }; scene.add(S.root);
  const lines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#8fa6e6', transparent: true, opacity: 0.09, depthWrite: false })); lines.frustumCulled = false; lines.renderOrder = 2; scene.add(lines);
  // 땅과 풀
  const hill = (x, z) => { const r = Math.hypot(x, z); return smooth(5, 60, r) * (Math.sin(x * 0.05 + 1) * 1.1 + Math.cos(z * 0.043) * 1.3 + r * 0.012); }, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const gg = new THREE.PlaneGeometry(500, 500, 160, 160).rotateX(-Math.PI / 2), gp = gg.attributes.position; for (let i = 0; i < gp.count; i++) gp.setY(i, hill(gp.getX(i), gp.getZ(i))); gg.computeVertexNormals(); 
  const win = { value: 0 }, blow = { value: 0 };
  // 땅: 가까이는 흙과 이끼, 멀리는 풀밭이 뭉개진 결
  const gm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, envMapIntensity: 0.55 }); gm.onBeforeCompile = (s) => { s.uniforms.win = win; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gw;').replace('#include <begin_vertex>', '#include <begin_vertex>\n gw=position;'); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', THREE.ShaderChunk.lights_physical_fragment + '\n material.specularColor*=.2; material.specularColorBlended*=.2; material.specularF90*=.22;').replace('#include <common>', '#include <common>\nuniform float win; varying vec3 gw; ' + NOISE).replace('#include <color_fragment>', '#include <color_fragment>\n{ vec2 q=gw.xz; float d=length(q),a=ns(q*.16)*.6+ns(q*.61)*.4,b=ns(q*2.7)*.5+ns(q*vec2(9.,3.))*.5,c=1.-smoothstep(25.,70.,d); vec3 g=mix(vec3(.016,.026,.010),vec3(.050,.058,.022),a*.7+b*.4*mix(.3,1.,c)); g=mix(g*.40,g,smoothstep(3.,24.,d)); g*=mix(vec3(1.),vec3(2.3,1.4,1.7),win); diffuseColor.rgb=g*(.62+.76*b*mix(.45,1.,c))*(.55+.9*smoothstep(.25,.8,ns(q*.045+3.)))*.55; }'); };
  const ground = new THREE.Mesh(gg, gm); ground.receiveShadow = true; scene.add(ground);
  const bl = new THREE.BufferGeometry(); bl.setAttribute('position', new THREE.Float32BufferAttribute([-0.0028, 0, 0, 0.0028, 0, 0, -0.0018, 0.55, 0.08, 0.0018, 0.55, 0.08, 0, 1, 0.34], 3)); bl.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); bl.setAttribute('color', new THREE.Float32BufferAttribute([0.28, 0.28, 0.75, 0.75, 1.45].flatMap((v) => [v, v, v * 0.92]), 3)); bl.setAttribute('normal', new THREE.Float32BufferAttribute(Array(5).fill([0, 1, 0.25]).flat(), 3)); const gmat = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.92, side: THREE.DoubleSide, envMapIntensity: 0.75 }), O = new THREE.Object3D(), C = new THREE.Color(); gmat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n gl_FragColor.a=.3;').replace('#include <lights_physical_fragment>', THREE.ShaderChunk.lights_physical_fragment + '\n material.specularColor*=.2; material.specularColorBlended*=.2; material.specularF90*=.22;').replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); s.uniforms.win = win; s.uniforms.blow = blow;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float win,blow;').replace('#include <color_vertex>', '#include <color_vertex>\n vColor.rgb*=mix(vec3(1.),vec3(2.45,1.55,1.75),win);')
      // 바람: 돌풍이 들판을 쓸고 지나가고, 잎끝은 저마다 떤다
      .replace('#include <project_vertex>', THREE.ShaderChunk.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;', '{ vec2 o=instanceMatrix[3].xz; float H=length(instanceMatrix[1].xyz),y=position.y*position.y,u=dot(o,vec2(.83,.56)),g=.5+.5*sin(u*.42-blow*1.15+sin(o.y*.31+blow*.23)*1.4); g*=.6+.4*sin(u*1.7-blow*2.3+o.x); float f=sin(blow*(4.+fract(o.x*7.3)*3.)+o.x*31.+o.y*17.); vec2 w=vec2(.83,.56)*(.08+.42*g)+vec2(-.56,.83)*f*(.05+.07*g); mvPosition.xz+=w*H*y; mvPosition.y-=dot(w,w)*H*y*.45; } mvPosition = modelViewMatrix * mvPosition;')); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', THREE.ShaderChunk.lights_physical_fragment + '\n material.specularColor*=.2; material.specularColorBlended*=.2; material.specularF90*=.22;').replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing \? 1\.0 : - ?1\.0/, '1.0')); }; 
  const sow = (NG, reach, bias) => { const grass = new THREE.InstancedMesh(bl, gmat, NG); for (let i = 0; i < NG; i++) {
    const r = 0.1 + reach * Math.pow(rnd(), bias), a = rnd() * 6.2832, x = Math.cos(a) * r, z = Math.sin(a) * r, tuft = 0.35 + 1.25 * Math.pow(0.5 + 0.5 * Math.sin(x * 1.9 + Math.sin(z * 1.3) * 2) * Math.cos(z * 1.7 + x * 0.6), 1.8), tall = rnd() < 0.05 ? 1.7 : 1;
    // 망원경 둘레는 사람이 밟아 풀이 짧다
    const h = (0.05 + rnd() * 0.15) * tuft * tall * (1 - smooth(24, 34.4, r) * 0.9) * (0.22 + 0.78 * smooth(0.9, 2.6, r)), g = 0.45 + rnd() * 0.8, dry = rnd() < 0.18;
    O.position.set(x, hill(x, z) - 0.004, z); O.rotation.set((rnd() - 0.5) * 0.7, rnd() * 6.28, (rnd() - 0.5) * 0.7); O.scale.set(1 + r * 0.13, h, h * (0.7 + rnd() * 0.8)); O.updateMatrix(); grass.setMatrixAt(i, O.matrix);
    grass.setColorAt(i, C.setRGB((dry ? 0.115 : 0.046) * g, (dry ? 0.100 : 0.070) * g, (dry ? 0.050 : 0.024) * g)); }
  grass.receiveShadow = true; grass.frustumCulled = false; scene.add(grass); return grass; }, grass = sow(170000, 34, 1.45); let more = null;
  const beam = { value: new THREE.Color() }, env = { value: 1 }; scene.add(await makeForest(hill, { ...S.light, win, beam, env }));
  const moon = new THREE.DirectionalLight('#c9d8ff', 2.1); moon.position.set(-5, 7, 5); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 1, far: 24 }); moon.shadow.bias = -0.0004; moon.shadow.normalBias = 0.012; moon.shadow.radius = 4; scene.add(moon, moon.target); const rim = new THREE.DirectionalLight('#ffd2b0', 0.2); rim.position.set(6, 2.2, -3); scene.add(rim); scene.fog = new THREE.Fog('#0b0d14', 16, 190);
  // 달과 행성: 실제 자리. 달은 해의 방향으로 밝은 쪽이 정해진다
  const moonM = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), new THREE.ShaderMaterial({ uniforms: { s: { value: new THREE.Vector3() } }, vertexShader: 'varying vec3 n; void main(){ n=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 n; uniform vec3 s; ' + NOISE + ' void main(){ vec3 q=n*3.1; float m=ns(q.xy+q.z)*.55+ns(q.yz*2.1+3.)*.3+ns(q.zx*4.7)*.15; float l=smoothstep(-.04,.16,dot(n,s)); gl_FragColor=vec4(vec3(1.,.965,.90)*mix(.52,1.05,smoothstep(.34,.62,m))*l*3.4+vec3(.010,.012,.018),1.); }' })), halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float k; void main(){ float r=length(u); gl_FragColor=vec4(vec3(.62,.70,.92)*(exp(-r*5.5)*.30+exp(-r*22.)*.5)*k*smoothstep(1.,.7,r),1.); }' })); moonM.frustumCulled = halo.frustumCulled = false; scene.add(moonM, halo);
  const post = makePost(R); const scope = await makeScope(); scene.add(scope.root);
  // 달이 떠 있으면 달이 있는 쪽에서 비춘다. 달이 없으면 사진기의 긴 노출로 별빛만 받은 것처럼 어둡게 둔다
  const ENV = 6.5; let lit = 0, up = 0, expo = 1.38;
  const relight = (a) => {
    if (up > 0) moon.position.copy(S.moon).setY(Math.max(S.moon.y, 0.16)).normalize().multiplyScalar(11); else moon.position.set(3, 9, -4);
    rim.position.set(0.78 * 8, 1.6, 0.62 * 8); };
  const mirror = () => {
    const hide = [scope.root, grass, more, lines, moonM, halo, S.stars, S.planets].filter(Boolean), was = hide.map((o) => o.visible), old = envT; hide.forEach((o) => (o.visible = false)); scene.environment = envT?.texture ?? null;
    // 물체를 비추는 하늘빛은 보이는 것보다 ENV 배 밝게 쓰므로, 땅은 그만큼 덜어 찍어야 빛이 두 번 불어나지 않는다
    const e = scene.environmentIntensity, l = moon.intensity, r = rim.intensity, f = scene.fog; moon.intensity = l / e; rim.intensity = r / e; scene.environmentIntensity = 0.15; scene.fog = null;
    envT = PM.fromScene(scene, 0.012, 0.3, 4000, { size: 256, position: new THREE.Vector3(0, 1.4, 0.33) }); hide.forEach((o, i) => (o.visible = was[i])); scene.environment = envT.texture; old?.dispose();
    moon.intensity = l; rim.intensity = r; scene.environmentIntensity = e; scene.fog = f; };
  const setTime = (t) => {
    const b = bodies(t), D = 2400, m = b.moon, f = rotator(t), [a, c, e] = [f(0, 0), f(90, 0), f(0, 90)]; S.sun.set(...b.sun); S.moon.set(...m); S.m.set(a[0], c[0], e[0], a[1], c[1], e[1], a[2], c[2], e[2]);
    lit = (1 - S.moon.dot(S.sun)) / 2; up = smooth(-0.01, 0.12, m[1]) * lit ** 0.8; if (up < 0.03) up = 0; S.moonK = smooth(-0.05, 0.3, m[1]) * lit ** 1.6;
    moon.intensity = up ? 0.9 + 1.7 * up : 0.35; moon.color.set(up ? '#d6e2ff' : '#b9c8ec'); scene.environmentIntensity = ENV * (1 - 0.35 * up); win.value = winter(t); beam.value.copy(moon.color).multiplyScalar(up ? moon.intensity : 0); env.value = scene.environmentIntensity;
    moonM.visible = halo.visible = m[1] > -0.02; moonM.position.set(m[0] * D, m[1] * D, m[2] * D); moonM.scale.setScalar(D * 0.00453); moonM.material.uniforms.s.value.copy(S.sun); halo.position.copy(moonM.position).multiplyScalar(0.98); halo.scale.setScalar(D * 0.30); halo.lookAt(0, 0, 0); halo.material.uniforms.k.value = lit ** 1.5;
    const P = S.planets.geometry.attributes; b.planets.forEach(([p, mag], i) => { P.position.setXYZ(i, ...p); P.s.setX(i, mag); }); P.position.needsUpdate = P.s.needsUpdate = true;
    // 안개는 지평선 하늘의 빛깔
    const k = S.moonK, d = smooth(-0.31, -0.13, b.sun[1]) ** 2; S.dim = 1 / (1 + 5 * k + 5 * d); expo = 1.72 + 0.55 / (1 + 6 * k + 5 * d); scene.fog.color.setRGB(0.0125 + 0.010 * k + 0.010 * d, 0.0150 + 0.020 * k + 0.014 * d, 0.0195 + 0.042 * k + 0.030 * d);
    const V = []; for (const [, ms] of LINES) for (const q of ms) for (let i = 1; i < q.length; i++) { const p = lifted(f(...q[i - 1])), r = lifted(f(...q[i])); if (p[1] > 0.05 && r[1] > 0.05) V.push(...p.map((x) => x * 2480), ...r.map((x) => x * 2480)); } lines.geometry.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); };
    mirror();
  let W = 0, H = 0, ratio = 2; const gpu = timer(R);
  const size = (w = W, h = H) => { W = w; H = h; const r = Math.min(devicePixelRatio || 1, ratio); R.setPixelRatio(r); R.setSize(w, h, false); post.size(w * r, h * r); cam.aspect = w / h; S.dots(Math.max(0.72, r * 0.62 * clamp(h / 720, 0.8, 1.5))); };
  return { post, relight, R, scene, cam, scope, sky: S, lines, setTime, size,
    gpu,
    /** 화질: 0 가장 가볍게 .. 3 여유 있는 기기. 더 옮길 수 없으면 false */
    level: 2, set(v) { if (v < 0 || v > 3 || v === this.level) return false; this.level = v; ratio = [1, 1.5, 2, 2][v]; grass.count = [60000, 110000, 170000, 170000][v]; if (v === 3) more ??= sow(260000, 30, 1.2); if (more) more.visible = v === 3; const m = v === 3 ? 4096 : v ? 2048 : 1024; if (moon.shadow.mapSize.x !== m) { moon.shadow.mapSize.set(m, m); moon.shadow.map?.dispose(); moon.shadow.map = null; } post.occ = v > 0; gpu.clear(); size(); return true; },
    about: () => R.domElement.width + '×' + R.domElement.height + ' 화소, 풀 ' + (grass.count + (more?.visible ? 260000 : 0)).toLocaleString('ko-KR') + '포기, ' + card(R),
    render(t = performance.now() / 1000) { S.tick(t % 1000); blow.value = t % 1000; gpu.begin(); post.draw(scene, cam, expo, t); gpu.end(); } };
}
