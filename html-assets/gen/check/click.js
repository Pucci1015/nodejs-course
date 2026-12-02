// 使い方: node click.js <index.html> <出力の頭> <写す要素> [幅] [押す要素 ...]
// 押す要素を順に押してから、写す要素だけを撮る（図や実験室の見た目を確かめる）
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [file, out, sel, w = '1100', ...clicks] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: 900 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('file://' + path.resolve(file));
  await p.waitForTimeout(300);
  for (const c of clicks) { await p.locator(c).first().click(); await p.waitForTimeout(250); }
  await p.locator(sel).first().screenshot({ path: out + '.png' });
  if (errs.length) console.log('エラー:', errs.join(' / '));
  await b.close();
})();
