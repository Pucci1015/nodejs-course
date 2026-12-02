const { chromium } = require('playwright');
(async () => {
  const [file, ...inputs] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage();
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto('file://' + file); await p.waitForTimeout(300);
  const lines = require('fs').readFileSync(0,'utf8').split('\n').filter(Boolean);
  const out = await p.evaluate((lines) => { const res=[]; for (const l of lines) { res.push('> '+l); JsLab.runInput(l, (k,t)=>res.push(t)); } return res; }, lines);
  console.log(out.join('\n')); await b.close(); })();
