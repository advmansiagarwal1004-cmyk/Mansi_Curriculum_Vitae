const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {}),args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
await p.goto('http://127.0.0.1:8767/docs/',{waitUntil:'networkidle'});
await p.locator('#theme').tap();
const results=await p.evaluate(async()=>{
 const violations=[];document.addEventListener('securitypolicyviolation',e=>violations.push(e.violatedDirective));
 const script=document.createElement('script');script.textContent='window.__injected=true';document.body.append(script);
 const img=document.createElement('img');img.src='https://example.invalid/track';document.body.append(img);
 let blocked=false;try{await fetch('/docs/')}catch{blocked=true}
 await new Promise(r=>setTimeout(r,150));
 return {injectionRan:!!window.__injected,fetchBlocked:blocked,violations,keys:Object.keys(localStorage),cookies:document.cookie}
});
assert.equal(results.injectionRan,false);assert.equal(results.fetchBlocked,true);assert.ok(results.violations.some(x=>x.startsWith('script-src')));assert.ok(results.violations.includes('img-src'));assert.deepEqual(results.keys,['binder']);assert.equal(results.cookies,'');
await p.goto('http://127.0.0.1:8767/docs/#%3Cscript%3Ealert(1)%3C/script%3E');
assert.equal(await p.locator('.file article:visible').count(),1);
await p.goto('http://127.0.0.1:8767/docs/privacy.html');assert.equal(await p.title(),'Privacy & access | Mansi Agarwal');
await p.goto('http://127.0.0.1:8767/docs/cv.html');assert.ok(await p.locator('h1').isVisible());
console.log('PASS',results);
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
