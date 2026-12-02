/* 3節 小さな CDN: tools/mini-cdn.ts の handleGet と同じ決まりで、2回目の頼みの X-Cache を出す */
(() => {
  const root = $('#cdn-lab');
  if (!root) return;
  // samples/origin.ts が返す Cache-Control と、取り直したときに中身（ETag）が変わるか
  const URLS = {
    '/': { cc: 'no-cache', changes: false },
    '/api/stats': { cc: 'public, max-age=0, s-maxage=10, stale-while-revalidate=30', changes: true },
    '/api/tasks/1': { cc: 'public, max-age=0, s-maxage=60', changes: false },
    '/api/me': { cc: 'private, no-store', changes: false },
  };
  function parse(v) {
    const m = new Map();
    for (const part of v.split(',')) { const [k = '', a = ''] = part.trim().split('='); m.set(k.toLowerCase(), a); }
    return m;
  }
  const secs = (cc, name) => (cc.has(name) ? Number(cc.get(name)) : undefined);
  function show() {
    const url = $('#cdn-url', root).value;
    const t = Number($('#cdn-age', root).value);
    $('#cdn-age-v', root).textContent = `${t} 秒後`;
    const { cc: ccText, changes } = URLS[url];
    const cc = parse(ccText);
    const lines = [`Cache-Control: ${ccText}`, `1回目: MISS（オリジンへ取りに行く）`];
    // 覚えるか（whyNotStore の一部）
    const why = cc.has('no-store') ? 'no-store' : cc.has('private') ? 'private' : undefined;
    if (why) {
      lines.push(`  覚えない: ${why}`, `2回目: MISS（毎回オリジンへ）`);
    } else {
      const lifetime = cc.has('no-cache') ? 0 : (secs(cc, 's-maxage') ?? secs(cc, 'max-age') ?? 0);
      const swr = secs(cc, 'stale-while-revalidate') ?? 0;
      lines.push(`  覚える: 新鮮な時間 ${lifetime} 秒${swr ? `、その後 ${swr} 秒は古いものを返してよい` : ''}`);
      if (t < lifetime) lines.push(`2回目: HIT age=${t}（オリジンに聞かない）`);
      else if (t < lifetime + swr) lines.push(`2回目: STALE age=${t}（古いものをすぐ返し、後ろで取り直す）`);
      else if (changes) lines.push(`2回目: MISS（If-None-Match を付けて確かめたが、中身が変わっていて 200）`);
      else lines.push(`2回目: REVALIDATED age=0（If-None-Match を付けて確かめ、304。覚えていた中身を返す）`);
    }
    $('#cdn-out', root).textContent = lines.join('\n');
  }
  for (const s of $$('select, input', root)) s.addEventListener('input', show);
  show();
})();
