// 使い方: node pages.js <index.html> [<index.html> ...]
// 幅 390px と 1280px で、すべてのタブ（本文・練習問題・サンプル・用語集）を開き、
// コンソールのエラー・横のはみ出し・はみ出している要素・用語集の数・壊れたページ内リンクを表示する。
// 問題が無ければ「OK」の1行だけ。1つでもあれば終了ステータス 1。
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const files = process.argv.slice(2);
  const browser = await chromium.launch();
  let bad = 0;
  for (const file of files) {
    const msgs = [];
    for (const w of [390, 1280]) {
      const page = await browser.newPage({ viewport: { width: w, height: 800 } });
      const errs = [];
      page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
      page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
      await page.goto('file://' + path.resolve(file));
      await page.waitForTimeout(400);
      const tabs = await page.$$eval('[data-tab]', (as) => as.map((a) => a.dataset.tab));
      for (const t of tabs) {
        await page.evaluate((t) => { location.hash = t; }, t);
        await page.waitForTimeout(250);
        const r = await page.evaluate(() => {
          const W = document.documentElement.clientWidth; const out = [];
          const clipped = (e) => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (s.overflowX !== 'visible' || a.hidden || s.display === 'none') return true; } return false; };
          for (const e of document.querySelectorAll('main *')) { const r = e.getBoundingClientRect(); if (r.right > W + 1 && r.width > 0 && !clipped(e)) out.push(`${e.tagName}.${e.className}#${e.id} ${Math.round(r.right - W)}px "${(e.textContent || '').slice(0, 40).replace(/\n/g, ' ')}"`); }
          return { over: document.documentElement.scrollWidth - W, els: out.slice(0, 5) };
        });
        if (r.over > 0) msgs.push(`${w}px #${t}: はみ出し ${r.over}px\n    ${r.els.join('\n    ')}`);
      }
      if (w === 390) {
        const info = await page.evaluate(() => {
          const ids = new Set([...document.querySelectorAll('[id]')].map((e) => e.id));
          const views = new Set(['text', 'exercises', 'samples', 'glossary']);
          const broken = [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href').slice(1)).filter((h) => h && !ids.has(h) && !views.has(h));
          return { gl: document.querySelectorAll('#view-glossary dt, #view-glossary .gl-item, #view-glossary [data-gl]').length, broken: [...new Set(broken)].slice(0, 8) };
        });
        if (info.broken.length) msgs.push('ページ内リンクの行き先が無い: ' + info.broken.join(', '));
      }
      if (errs.length) msgs.push(`${w}px エラー: ${[...new Set(errs)].join(' / ')}`);
      await page.close();
    }
    if (msgs.length) { bad++; console.log(`NG ${file}\n  ${msgs.join('\n  ')}`); } else console.log(`OK ${file}`);
  }
  await browser.close();
  process.exitCode = bad ? 1 : 0;
})();
