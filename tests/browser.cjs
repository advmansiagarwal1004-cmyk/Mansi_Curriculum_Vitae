const { chromium }=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
for(const width of [320,375,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
 const failures=[],requests=[];page.on('pageerror',e=>failures.push(e.message));page.on('console',m=>{if(m.type()==='error')failures.push(m.text())});page.on('response',r=>{if(r.status()>=400)failures.push(r.status()+' '+r.url());requests.push(r.url())});
 await page.goto('http://127.0.0.1:8767/docs/',{waitUntil:'networkidle'});
 
 const summary=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,theme:document.documentElement.dataset.theme,sections:document.querySelectorAll('main section').length,images:[...document.images].filter(i=>!i.complete||i.naturalWidth===0).length,bytes:performance.getEntriesByType('resource').reduce((a,e)=>a+e.encodedBodySize,0),doc:performance.getEntriesByType('navigation')[0].encodedBodySize,loaded:performance.getEntriesByType('resource').map(e=>[e.name.split('/').pop(),e.encodedBodySize])}));
 assert.equal(summary.width,width);
 await page.locator('#theme').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 await page.reload();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');await page.locator('#theme').click();
 await page.locator('.site-menu summary').click();await page.locator('.site-menu a[href="#experience"]').click();assert.equal(await page.locator('.site-menu').getAttribute('open'),null);
 await page.locator('#experience summary').first().click();assert.equal(await page.locator('#experience details').first().getAttribute('open'),'');
 // Article: focus should not select, click should.
 await page.locator('button[data-issue="2"]').focus();assert.equal(await page.locator('button[data-issue="0"]').getAttribute('aria-pressed'),'true');
 await page.locator('button[data-issue="2"]').click();assert.equal(await page.locator('button[data-issue="2"]').getAttribute('aria-pressed'),'true');
 await page.locator('#openIssue').click();assert.equal(await page.locator('#articleDialog').evaluate(x=>x.open),true);assert.match(await page.locator('#article-title').innerText(),/ISRO/);
 await page.keyboard.press('Escape');assert.equal(await page.locator('#articleDialog').evaluate(x=>x.open),false);
 for(let i=0;i<12;i++){const card=page.locator('.file article:visible');assert.equal(await card.count(),1);await card.locator('.choices button').first().click();assert.equal(await card.locator('.answer').isVisible(),true);await page.locator('[data-case="1"]').click();}
 // deep link direct reload
 await page.goto('http://127.0.0.1:8767/docs/#clause-the-russian-roulette-clause');assert.equal(await page.locator('.file article:visible').getAttribute('id'),'clause-the-russian-roulette-clause');
 await page.locator('#perspective .scribble').click();assert.equal(await page.locator('#caseNote').evaluate(x=>x.open),true);await page.locator('#caseNote form button').click();assert.equal(await page.locator('#caseNote').evaluate(x=>x.open),false);
 // carousels
 for(const sel of ['#areas','#institutes']){const area=page.locator(sel);await area.locator('.controls button').last().click();await page.waitForTimeout(150);assert.match(await area.locator('output').innerText(),/^2 of /);}
 await page.locator('#contact .cv-variants summary').click();
 for(const l of await page.locator('a[download]').all()){const href=await l.getAttribute('href');const r=await page.request.get('http://127.0.0.1:8767/docs/'+href);assert.equal(r.status(),200);assert.ok((await r.body()).subarray(0,4).toString()==='%PDF');}
 assert.deepEqual(failures,[]);assert.ok(requests.every(r=>r.startsWith('http://127.0.0.1:8767/')));
 console.log(JSON.stringify({width,...summary,failures}));
 await page.close();
}
const p=await browser.newPage({javaScriptEnabled:false,viewport:{width:375,height:850}});
await p.goto('http://127.0.0.1:8767/docs/');assert.equal(await p.locator('.file article:visible').count(),12);assert.equal(await p.locator('.issue:visible').count(),5);await p.close();
await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
