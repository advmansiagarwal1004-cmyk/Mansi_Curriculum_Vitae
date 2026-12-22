const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {});
 const context=await browser.newContext({viewport:{width:1280,height:850},reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write']});
 const page=await context.newPage();
 await page.goto('http://127.0.0.1:8767/?source=private');
 for(const summary of await page.locator('#areas summary').all())await summary.click();
 assert.equal(await page.locator('#areas article:visible').count(),21);
 assert.equal(await page.locator('#institutes article:visible').count(),6);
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
