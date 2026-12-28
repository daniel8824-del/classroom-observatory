// 짓기: npm install 뒤에 npm run build. 한 단계 위의 index.html 과 scope.js 를 새로 만들고, 글 두 개(LICENSES.txt, verify.txt)를 다시 담는다. 사진과 자료는 그대로 쓴다
import { build } from 'vite'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { texts } from './pack.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.resolve(here, process.argv[2] || '..');
await build({ root: here, configFile: false, logLevel: 'error', build: { outDir: path.join(here, 'dist'), emptyOutDir: true, target: 'es2022', lib: { entry: path.join(here, 'src/main.js'), formats: ['es'], fileName: () => 'scope.js' } } });
fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'scope.js'), '(async()=>{' + fs.readFileSync(path.join(here, 'dist/scope.js'), 'utf8').replace(/export\s*\{[^}]*\};?\s*$/, '') + '})();'); fs.copyFileSync(path.join(here, 'index.src.html'), path.join(out, 'index.html')); texts(); console.log('지음:', out);
