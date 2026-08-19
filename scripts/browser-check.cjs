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
  const context = await browser.newContext({viewport:{width:1440,height:1000}, reducedMotion:'reduce'});
  await context.addInitScript(() => {
    const active=new Set();
    const originalSetInterval=window.setInterval.bind(window);
    const originalClearInterval=window.clearInterval.bind(window);
    window.__activeIntervals=active;
    window.setInterval=(handler,timeout,...args)=>{const id=originalSetInterval(handler,timeout,...args);active.add(id);return id;};
    window.clearInterval=(id)=>{active.delete(id);return originalClearInterval(id);};
  });
  const page=await context.newPage();
  page.on('console',(message)=>{if(message.type()==='error')errors.push(message.text());});
  page.on('pageerror',(error)=>errors.push(error.message));

  const response=await page.goto(baseUrl,{waitUntil:'domcontentloaded'});
  if (response.status()!==200) throw new Error(`Homepage returned ${response.status()}`);
  await page.waitForFunction(()=>['Add GitHub configuration','Public profile'].includes(document.querySelector('#profile-state')?.textContent));
  const bodyText=(await page.locator('body').innerText()).trim();
  if (bodyText.length<200) throw new Error('Homepage did not render meaningful content.');
  errors.length=0;

  await page.route('**/api/quote',route=>route.fulfill({json:{available:true,quote:'A public test quotation.',author:'Test Author',date:'2026-08-20',sourceUrl:'https://zenquotes.io/'}}));
  await page.route('**/api/profile',route=>route.fulfill({json:{login:'test-user',avatarUrl:'/assets/projects/FEN-HOU-LA.webp',bio:'Public test biography',profileUrl:'https://github.com/test-user'}}));
  await page.route('**/api/contributions',route=>route.fulfill({json:{totalContributions:1,period:'Public activity',days:[{date:'2026-08-19',count:1,level:1}]}}));
  await page.route('**/api/stress',route=>route.fulfill({json:{stressIndex:28,remainingPercent:72,updatedAt:'2026-08-19T10:00:00Z'}}));
  await page.route('**/api/stack',route=>route.fulfill({json:{languages:[{name:'JavaScript',percentage:80},{name:'CSS',percentage:20}]}}));
  await page.route('**/api/repos',route=>route.fulfill({json:{repositories:[1,2,3].map((number)=>({name:number===1?'FEN-HOU-LA':`Project-${number}`,description:'A public project description.',htmlUrl:'https://github.com/test-user/project',language:'JavaScript',updatedAt:'2026-08-19T00:00:00Z',image:'/assets/projects/FEN-HOU-LA.webp'}))}}));
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('.project').first().waitFor();
  if (await page.locator('#quote-text').textContent()!=='A public test quotation.') throw new Error('Daily quote did not render.');
  if (await page.title()!=='BigWeeb — Projects, Notes, and Small Games') throw new Error('BigWeeb page title is incorrect.');
  if (await page.locator('#stress-value').textContent()!=='28') throw new Error('Stress index did not render.');
  const cover=await page.locator('.project-cover').first().boundingBox();
  const image=await page.locator('.project-cover img').first().boundingBox();
  const imageStyle=await page.locator('.project-cover img').first().evaluate((element)=>getComputedStyle(element).objectFit);
  if (!cover||!image||Math.abs(cover.width-image.width)>1||Math.abs(cover.height-image.height)>1||imageStyle!=='cover') throw new Error(`Repository cover does not crop to its container: ${JSON.stringify({cover,image,imageStyle})}`);

  const artifactDirectory=path.resolve('.artifacts');
  fs.mkdirSync(artifactDirectory,{recursive:true});
  await page.screenshot({path:path.join(artifactDirectory,'homepage.png'),fullPage:true});

  const timerGames=['snake','pinball','breakout'];
  const routes=['/games/','/games/snake/','/games/pinball/','/games/breakout/','/games/minesweeper/','/games/2048/'];
  for (const route of routes) {
    const routeResponse=await page.goto(`${baseUrl}${route}`,{waitUntil:'domcontentloaded'});
    if (routeResponse.status()!==200) throw new Error(`${route} returned ${routeResponse.status()}`);
    if (route==='/games/') continue;
    await page.waitForTimeout(100);
    await page.locator('#start').click();
    await page.locator('#restart').click();
    const game=route.split('/').filter(Boolean).at(-1);
    if (timerGames.includes(game)) {
      const active=await page.evaluate(()=>window.__activeIntervals.size);
      if (active!==1) throw new Error(`${game} has ${active} active intervals after restart.`);
    }
    if (game==='minesweeper') {
      await page.locator('#flag-mode').click();
      if (await page.locator('#flag-mode').getAttribute('aria-pressed')!=='true') throw new Error('Minesweeper flag mode did not activate.');
    }
  }

  await page.setViewportSize({width:390,height:844});
  await page.goto(baseUrl,{waitUntil:'domcontentloaded'});
  await page.locator('.project').first().waitFor();
  const overflows=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);
  if (overflows) throw new Error('Homepage overflows horizontally on a mobile viewport.');
  await page.goto(`${baseUrl}/games/snake/`,{waitUntil:'domcontentloaded'});
  if (await page.locator('#touch-controls').evaluate((element)=>getComputedStyle(element).display)!=='grid') throw new Error('Snake touch controls are not visible on mobile.');
  await page.screenshot({path:path.join(artifactDirectory,'mobile-snake.png'),fullPage:true});

  if (errors.length) throw new Error(`Browser console errors: ${errors.join(' | ')}`);
  await browser.close();
  console.log(JSON.stringify({homepage:'pass',routes:routes.length+1,gameRestarts:'pass',projectCover:'pass',mobile:'pass',consoleErrors:0,screenshots:[path.join(artifactDirectory,'homepage.png'),path.join(artifactDirectory,'mobile-snake.png')]},null,2));
})().catch(async (error)=>{if(browser)await browser.close();console.error(error.stack||error);process.exitCode=1;});
