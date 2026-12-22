const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {});
 const context=await browser.newContext({viewport:{width:1280,height:850},reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write']});
 const page=await context.newPage();
 await page.goto('http://127.0.0.1:8767/docs/?source=private');
 for(const [selector,count] of [['#areas',21],['#institutes',6]]){
  const area=page.locator(selector);
  for(let i=1;i<count;i++){
   await area.locator('.controls button').last().click();
   await page.waitForFunction(([selector,i])=>document.querySelector(selector+' output').textContent.startsWith(i+' of '),[selector,i+1],{timeout:2000});
  }
  assert.ok(await area.locator('.controls button').last().isDisabled());
  await area.locator('.deck').focus();
  await page.keyboard.press('Home');
  await page.waitForTimeout(80);
  assert.equal(await area.locator('output').innerText(),'1 of '+count);
 }
 const urls=new Set();
 await page.locator('#journal .scribble').click();
 for(let i=0;i<14;i++){
  urls.add(await page.locator('#note-source').getAttribute('href'));
  await page.locator('#caseNote .another').click();
 }
 assert.equal(urls.size,14);
 await page.keyboard.press('Escape');
 await page.locator('button[data-issue="4"]').click();
 await page.locator('#openIssue').click();
 await page.locator('#articleDialog [data-share]').click();
 const copied=await page.evaluate(()=>navigator.clipboard.readText());
 assert.match(copied,/#article-uttarakhand/);
 assert.equal(new URL(copied).search,'');
 await page.keyboard.press('Escape');
 await page.locator('.file article:visible [data-share]').click();
 assert.match(await page.evaluate(()=>navigator.clipboard.readText()),/#clause-/);
 console.log('PASS all cards, 14 notes, share links and query privacy.');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
