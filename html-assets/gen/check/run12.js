const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 900 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(300);
  const runners = await p.$$('.runner');
  for (const r of runners) { const btn = await r.$('.btn.primary'); await btn.click(); await p.waitForTimeout(1800); }
  const outs = await p.$$eval('.runner', (rs) => rs.map((r) => [...r.querySelectorAll('.runner-out .rl')].map((d) => d.textContent).join('\n')));
  console.log(outs.join('\n-----\n'));
  if (await p.$('#combo-run')) {
    await p.click('#combo-run'); await p.waitForTimeout(2300);
    await p.locator('#combo-lab').screenshot({ path: process.argv[3] + '-combo.png' });
    console.log('all =>', await p.textContent('#combo-out'));
    for (const m of ['serial', 'allSettled', 'race', 'any']) { await p.click(`[data-mode="${m}"]`); await p.waitForTimeout(2300); console.log(m, '=>', await p.textContent('#combo-out')); }
  }
  if (await p.$('#state-lab')) {
    await p.click('[data-st="resolve"]'); await p.click('[data-st="reject"]'); await p.waitForTimeout(100);
    console.log(await p.textContent('#st-log'));
    await p.locator('#state-lab').screenshot({ path: process.argv[3] + '-state.png' });
  }
  console.log('errors', errs); await b.close();
})();
