// 使い方: node runners.js <index.html> ...
// ページの「▶ 動かす」（.runner）をすべて押し、出力を表示する（console.error は !! を付ける）。受け取られなかった例外が出たものがあれば終了コード 1
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  let bad = 0;
  for (const file of process.argv.slice(2)) {
    const p = await b.newPage({ viewport: { width: 1100, height: 900 } });
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto('file://' + path.resolve(file));
    await p.waitForTimeout(300);
    const runners = p.locator('.runner');
    const n = await runners.count();
    for (let i = 0; i < n; i++) {
      const r = runners.nth(i);
      await r.locator('.runner-head .btn.primary').click();
      await p.waitForTimeout(1500);
      const name = await r.getAttribute('data-name');
      const lines = await r.locator('.runner-out .rl').evaluateAll((els) => els.map((e) => `${e.className.includes('rl-e') ? '!! ' : ''}${e.textContent}`));
      const failed = lines.some((l) => /^!! \d+ms(Uncaught |[A-Za-z]*Error: )/.test(l));
      if (failed) bad++;
      console.log(`${failed ? 'NG' : 'OK'} ${file} ${name}`);
      for (const l of lines) console.log('   ' + l);
    }
    if (errs.length) { bad++; console.log('エラー:', errs.join(' / ')); }
    await p.close();
  }
  await b.close();
  process.exitCode = bad ? 1 : 0;
})();
