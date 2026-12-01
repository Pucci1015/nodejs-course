// 使い方: node shot.js <index.html> <出力の頭> [hash] [幅] [高さ] [スクロールする要素の選択子]
const { chromium } = require('playwright');
(async () => {
  const [file, out, hash = '', w = '1280', h = '900', sel = ''] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await page.goto('file://' + require('path').resolve(file) + (hash ? '#' + hash : ''));
  await page.waitForTimeout(500);
  if (sel) { await page.locator(sel).first().scrollIntoViewIfNeeded(); await page.waitForTimeout(300); }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await page.screenshot({ path: out + '.png' });
  console.log(JSON.stringify({ errors, overflow }));
  await browser.close();
})();
