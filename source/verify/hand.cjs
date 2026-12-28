const {chromium}=require('/opt/node-tools/node_modules/playwright');const http=require('http'),fs=require('fs');const O='/tmp/obs/out/',T={html:'text/html',js:'text/javascript',jpg:'image/jpeg',json:'application/json',txt:'text/plain'};
http.createServer((q,r)=>{const p=decodeURI(q.url.split('?')[0]).slice(1)||'index.html';try{const b=fs.readFileSync(O+p);r.writeHead(200,{'content-type':T[p.split('.').pop()]});r.end(b)}catch{r.writeHead(404);r.end()}}).listen(8955);
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:420,height:300}});p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));
await p.goto('http://localhost:8955/');await p.waitForFunction(()=>window.scope&&document.body.classList.contains('on'),null,{timeout:60000,polling:300});
await p.evaluate(()=>{const id=['moon','sat','jup','orion','pleiades'].find(i=>scope.sky[i]?.up);scope.set({target:id,f:13});});await p.waitForTimeout(500);
console.log(await p.evaluate(async()=>{scope.move(.05,.02);const o=[];for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,50));const h=scope.hand;o.push([h.base[0]*3600,h.x[0]*3600].map(v=>v.toFixed(1)).join('/'))}return JSON.stringify([scope.get().off.map(v=>v*3600),scope.get().view*3600,o])}));
await b.close();process.exit()})()
