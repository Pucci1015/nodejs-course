const { chromium } = require('playwright');
(async () => {
  const [file, w='390', hash=''] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:+w,height:800}});
  await p.goto('file://'+require('path').resolve(file)+(hash?'#'+hash:'')); await p.waitForTimeout(400);
  const r = await p.evaluate(() => { const W=document.documentElement.clientWidth; const out=[];
    const clipped = (e) => { for (let a=e.parentElement; a && a!==document.body; a=a.parentElement) { const s=getComputedStyle(a); if (s.overflowX!=='visible' || a.hidden) return true; if (s.display==='none') return true; } return false; };
    for (const e of document.querySelectorAll('body *')) { const r=e.getBoundingClientRect(); if (r.right>W+1 && r.width>0 && !clipped(e)) out.push(e.tagName+'.'+e.className+'#'+e.id+' '+Math.round(r.right)+' '+(e.textContent||'').slice(0,50).replace(/\n/g,' ')); }
    return [document.documentElement.scrollWidth-W, ...out.slice(0,20)]; });
  console.log(r.join('\n')); await b.close(); })();
