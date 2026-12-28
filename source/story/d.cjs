const {chromium}=require('/opt/node-tools/node_modules/playwright');const http=require('http'),fs=require('fs');const O='/tmp/story/site/',T={html:'text/html',js:'text/javascript',css:'text/css',jpg:'image/jpeg',json:'application/json',txt:'text/plain'};
http.createServer((q,r)=>{const p=decodeURI(q.url.slice(1).split('?')[0])||'index.html';try{const b=fs.readFileSync(O+p);r.writeHead(200,{'content-type':T[p.split('.').pop()]||'application/octet-stream'});r.end(b)}catch{console.log('404',p);r.writeHead(404);r.end()}}).listen(8125);
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const z=process.argv[2],[w,h]={d:[1280,800],p:[390,844],l:[844,390]}[z];
const p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(60000);p.on('console',m=>m.type()=='error'&&!/ERR_|Failed to load/.test(m.text())&&console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.stack));
const s=async i=>{await p.screenshot({path:`/tmp/story/door_${z}${i}.jpg`,type:'jpeg',quality:85,timeout:60000});console.log(i)};
await p.goto('http://localhost:8125/');await p.waitForSelector('#b-story');await p.waitForTimeout(6000);await s(0);
await p.evaluate(()=>document.getElementById('b-story').click());await p.waitForTimeout(2500);await s(1);
await p.click('#sd li:nth-child(3) button');await p.waitForTimeout(3500);await s(2);
const f=p.frames().find(f=>/tonight/.test(f.url()));await f.locator('#pad').scrollIntoViewIfNeeded();await p.waitForTimeout(300);await s('2b');const r=await f.locator('#pad').boundingBox();await p.mouse.move(r.x+60,r.y+40);await p.mouse.down();await p.mouse.move(r.x+120,r.y+60);await p.mouse.up();await f.click('#go');await p.waitForTimeout(500);
await p.evaluate(()=>{const k='observatory-saturn-1',a=JSON.parse(localStorage.getItem(k));a[0].t=Date.UTC(2027,8,1);localStorage.setItem(k,JSON.stringify(a))});
await p.click('#sd header button:nth-child(2)');await p.waitForTimeout(800);await s(3);await p.click('#sd header button:nth-child(1)');await p.waitForTimeout(1500);await s(4);console.log(await p.evaluate(()=>[document.querySelector('dialog[open]')?.id,document.querySelectorAll('iframe').length,document.body.dataset.stage].join()));
await b.close();process.exit()})().catch(e=>{console.log(e);process.exit(1)})
