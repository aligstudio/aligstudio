// 3D sahneyi kare kare render eder (paralel çalışabilir): node render3d.js <başlangıç> <bitiş> 
// Kareler frames/ klasörüne yazılır; olay listesi events.json'a kaydedilir.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const FPS = 30;
(async () => {
  const [a, b] = process.argv.slice(2).map(Number);
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto('http://127.0.0.1:8766/belgesel.html');
  await page.waitForFunction('window.ready', null, { timeout: 60000 });
  await page.waitForTimeout(800);
  const total = Math.round(await page.evaluate(() => window.DURATION) * FPS);
  if (a === 0) fs.writeFileSync(path.join(__dirname, 'events.json'), JSON.stringify(await page.evaluate(() => window.EVENTS), null, 1));
  fs.mkdirSync(path.join(__dirname, 'frames'), { recursive: true });
  const end = Math.min(isNaN(b) ? total : b, total);
  for (let i = a || 0; i < end; i++) {
    const f = path.join(__dirname, 'frames', `f${String(i).padStart(5, '0')}.jpg`);
    if (fs.existsSync(f)) continue;
    await page.evaluate(t => window.renderFrame(t), i / FPS);
    await page.screenshot({ path: f, type: 'jpeg', quality: 93 });
    if (i % 30 === 0) console.log(`kare ${i}/${end}`);
  }
  await browser.close();
  console.log('bitti', a, end, 'toplam', total);
})();
