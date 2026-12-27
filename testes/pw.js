const {chromium}=require('playwright');const fs=require('fs');
exports.abre=async(o={})=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:o.v||{width:844,height:390},hasTouch:o.touch!==false,isMobile:o.touch!==false,deviceScaleFactor:1});const p=await c.newPage();
p.on('pageerror',e=>console.log('ERRO',e.message,(e.stack||'').split('\n').slice(1,4).join('|')));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|net::|GL Driver/.test(m.text()))console.log('CON',m.text().slice(0,600))});
await p.route(/three\.min\.js/,r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(require('path').join(__dirname,'../node_modules/three/build/three.min.js'))}));
await p.route('http://jogo/',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync(require('path').join(__dirname,'../index.html'))}));
await p.goto('http://jogo/#teste');await p.waitForFunction(()=>window.RNM&&RNM.S.fase==='menu'&&!document.getElementById('carrega'),{timeout:60000});await p.evaluate(d=>{RNM.S.direto=d},o.balao?0:1);return{b,p}};
