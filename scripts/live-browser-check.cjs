const fs = require('node:fs');
const path = require('node:path');

const playwrightPath = process.argv[2];
if (!playwrightPath) throw new Error('Pass the absolute Playwright package path as the first argument.');
const {chromium} = require(playwrightPath);

let browser;
(async () => {
  const baseUrl = process.argv[3] || 'http://127.0.0.1:8788';
  browser = await chromium.launch({headless:true});
  const errors=[];
  const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  const page=await context.newPage();
  page.on('console',(message)=>{if(message.type()==='error')errors.push(message.text());});
  page.on('pageerror',(error)=>errors.push(error.message));

  const response=await page.goto(baseUrl,{waitUntil:'domcontentloaded'});
  if(response.status()!==200)throw new Error(`Homepage returned ${response.status()}`);
  await page.waitForFunction(()=>document.querySelector('#profile-state')?.textContent==='Public profile');
  await page.waitForFunction(()=>document.querySelectorAll('.project').length===3);
  await page.waitForFunction(()=>document.querySelectorAll('.stack-row').length>0);
  await page.waitForFunction(()=>document.querySelectorAll('.contribution-day').length>0);
  await page.waitForFunction(()=>document.querySelector('#quote-credit')?.hidden===false);
  await page.waitForFunction(()=>{const image=document.querySelector('#profile-avatar');return image&&!image.hidden&&image.complete&&image.naturalWidth>0;},null,{timeout:10000}).catch(()=>{});

  const counts={projects:await page.locator('.project').count(),languages:await page.locator('.stack-row').count(),contributionDays:await page.locator('.contribution-day').count()};
  const avatarOk=await page.locator('#profile-avatar').evaluate((image)=>!image.hidden&&image.complete&&image.naturalWidth>0);
  if(!avatarOk)throw new Error(`GitHub avatar did not load. Console: ${errors.join(' | ')||'none'}`);
  const brokenImages=await page.locator('img').evaluateAll((images)=>images.filter((image)=>image.complete&&image.naturalWidth===0).length);
  if(brokenImages)throw new Error(`${brokenImages} broken image elements remain in the page.`);
  const coverGeometry=await page.locator('.project-cover.has-image').evaluateAll((covers)=>covers.map((cover)=>{const image=cover.querySelector('img');const a=cover.getBoundingClientRect(),b=image.getBoundingClientRect();return Math.abs(a.width-b.width)<=1&&Math.abs(a.height-b.height)<=1&&getComputedStyle(image).objectFit==='cover';}));
  if(coverGeometry.some((valid)=>!valid))throw new Error('A loaded repository cover does not fit its container.');

  const artifactDirectory=path.resolve('.artifacts');
  fs.mkdirSync(artifactDirectory,{recursive:true});
  await page.screenshot({path:path.join(artifactDirectory,'live-homepage.png'),fullPage:true});

  for(const route of ['/games/','/games/snake/','/games/pinball/','/games/breakout/','/games/minesweeper/','/games/2048/']){
    const routeResponse=await page.goto(`${baseUrl}${route}`,{waitUntil:'domcontentloaded'});
    if(routeResponse.status()!==200)throw new Error(`${route} returned ${routeResponse.status()}`);
  }

  await page.setViewportSize({width:390,height:844});
  await page.goto(baseUrl,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelectorAll('.project').length===3);
  if(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth))throw new Error('Live homepage overflows horizontally on mobile.');
  await page.screenshot({path:path.join(artifactDirectory,'live-homepage-mobile.png'),fullPage:true});

  if(errors.length)throw new Error(`Browser console errors: ${errors.join(' | ')}`);
  await browser.close();
  console.log(JSON.stringify({...counts,loadedProjectCovers:coverGeometry.length,routes:7,mobile:'pass',consoleErrors:0,screenshots:[path.join(artifactDirectory,'live-homepage.png'),path.join(artifactDirectory,'live-homepage-mobile.png')]},null,2));
})().catch(async(error)=>{if(browser)await browser.close();console.error(error.stack||error);process.exitCode=1;});
