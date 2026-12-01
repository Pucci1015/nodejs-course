/* 第65章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch65/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-2-1": {"label": "2.2節 node samples/cc.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/cc.ts"], [0, "w", 250], [0, "o", "{\"public\":\"\",\"max-age\":\"31536000\",\"immutable\":\"\"}"], [0, "o", "  → CDN が覚えてよい秒数: 31536000"], [0, "o", "{\"public\":\"\",\"max-age\":\"0\",\"s-maxage\":\"60\",\"stale-while-revalidate\":\"300\"}"], [0, "o", "  → CDN が覚えてよい秒数: 60"], [0, "o", "{\"private\":\"\",\"no-store\":\"\"}"], [0, "o", "  → CDN が覚えてよい秒数: なし"]]},
  "te-s3-1-1": {"label": "3.1節 node samples/origin.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/origin.ts"], [0, "w", 250], [0, "o", "オリジン: http://127.0.0.1:9857/ （JS は /assets/app.a80a786c.js）"]]},
  "te-s3-1-2": {"label": "3.1節 cd ~/dev/part12 && npm run cdn", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/part12 && npm run cdn"], [0, "w", 250], [0, "o", "mini-cdn: http://127.0.0.1:9858/ → オリジン http://127.0.0.1:9857"]]},
  "te-s3-2-1": {"label": "3.2節 W='%{http_code} %header{x-cache} age=%header{age}\\n'", "panes": ["ターミナル"], "steps": [[0, "$", "W='%{http_code} %header{x-cache} age=%header{age}\\n'"], [0, "w", 250], [0, "$", "curl -s -w \"$W\" http://127.0.0.1:9858/api/stats"], [0, "w", 250], [0, "o", "{\"tasks\":2,\"generated\":1}"], [0, "o", "200 MISS age=0"], [0, "$", "curl -s -w \"$W\" http://127.0.0.1:9858/api/stats"], [0, "w", 250], [0, "o", "{\"tasks\":2,\"generated\":1}"], [0, "o", "200 HIT age=0"], [0, "$", "curl -s -w \"$W\" http://127.0.0.1:9858/api/stats"], [0, "w", 250], [0, "n", "3 秒ほど待ってから"], [0, "o", "{\"tasks\":2,\"generated\":1}"], [0, "o", "200 HIT age=3"]]},
  "te-s3-3-1": {"label": "3.3節 curl -s -o /dev/null -w \"$W\" http://127.0.0.1:9858/", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s -o /dev/null -w \"$W\" http://127.0.0.1:9858/"], [0, "w", 250], [0, "o", "200 MISS age=0"], [0, "$", "curl -s -o /dev/null -w \"$W\" http://127.0.0.1:9858/"], [0, "w", 250], [0, "o", "200 REVALIDATED age=0"]]},
  "te-s3-4-1": {"label": "3.4節 curl -s -w \"$W\" http://127.0.0.1:9858/api/stats", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s -w \"$W\" http://127.0.0.1:9858/api/stats"], [0, "w", 250], [0, "o", "{\"tasks\":2,\"generated\":1}"], [0, "o", "200 STALE age=12"], [0, "$", "curl -s -w \"$W\" http://127.0.0.1:9858/api/stats"], [0, "w", 250], [0, "o", "{\"tasks\":2,\"generated\":2}"], [0, "o", "200 HIT age=0"]]},
  "te-s3-5-1": {"label": "3.5節 curl -s -X POST -H 'Authorization: Bearer dev-only-purge-token' --json '{\"tags\":[\"stats\"]}' http://127.0.0.1:9858/__purge", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s -X POST -H 'Authorization: Bearer dev-only-purge-token' --json '{\"tags\":[\"stats\"]}' http://127.0.0.1:9858/__purge"], [0, "w", 250], [0, "o", "{\"removed\":1}"], [0, "$", "for i in 1 2 3 4 5; do curl -s -o /dev/null -w \"$W\" http://127.0.0.1:9858/api/stats & done; wait"], [0, "w", 250], [0, "o", "200 MISS age=0"], [0, "o", "200 COLLAPSED age=0"], [0, "o", "200 COLLAPSED age=0"], [0, "o", "200 COLLAPSED age=0"], [0, "o", "200 COLLAPSED age=0"]]},
  "te-s5-1-1": {"label": "5.1節 node samples/hash-name.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/hash-name.ts"], [0, "w", 250], [0, "o", "app.b603d946.js"], [0, "o", "app.b603d946.js"], [0, "o", "app.881ba83e.js"], [0, "o", "style.494f4abf.css"]]},
  "te-s6-1-1": {"label": "6.1節 for p in / /tasks/12 /assets/index-C4mP8sLa.js /assets/index-OLD.js /api/nothing /favicon.ico; do echo \"== $p\"; curl -s -D - -o /dev/null \"http://127.0.0.1:9856$p\" | grep -iE '^HTTP|cache-control|content-type'; done", "panes": ["ターミナル"], "steps": [[0, "$", "for p in / /tasks/12 /assets/index-C4mP8sLa.js /assets/index-OLD.js /api/nothing /favicon.ico; do echo \"== $p\"; curl -s -D - -o /dev/null \"http://127.0.0.1:9856$p\" | grep -iE '^HTTP|cache-control|content-type'; done"], [0, "w", 250], [0, "o", "== /"], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Cache-Control: no-cache"], [0, "o", "Content-Type: text/html; charset=utf-8"], [0, "o", "== /tasks/12"], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Cache-Control: no-cache"], [0, "o", "Content-Type: text/html; charset=utf-8"], [0, "o", "== /assets/index-C4mP8sLa.js"], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Cache-Control: public, max-age=31536000, immutable"], [0, "o", "Content-Type: text/javascript; charset=utf-8"], [0, "o", "== /assets/index-OLD.js"], [0, "o", "HTTP/1.1 404 Not Found"], [0, "o", "Content-Type: text/plain; charset=utf-8"], [0, "o", "== /api/nothing"], [0, "o", "HTTP/1.1 404 Not Found"], [0, "o", "Content-Type: application/json; charset=utf-8"], [0, "o", "== /favicon.ico"], [0, "o", "HTTP/1.1 404 Not Found"], [0, "o", "Content-Type: text/plain; charset=utf-8"]]},
  "te-s7-2-1": {"label": "7.2節 curl -s -w '%header{x-cache}\\n' http://127.0.0.1:9858/api/tasks/1", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s -w '%header{x-cache}\\n' http://127.0.0.1:9858/api/tasks/1"], [0, "w", 250], [0, "o", "{\"id\":1,\"title\":\"牛乳を買う\"}"], [0, "o", "MISS"], [0, "$", "curl -s -w '%header{x-cache}\\n' http://127.0.0.1:9858/api/tasks/1"], [0, "w", 250], [0, "o", "{\"id\":1,\"title\":\"牛乳を買う\"}"], [0, "o", "HIT"], [0, "$", "curl -s -X PUT --data '豆乳を買う' -w '%header{x-cache}\\n' http://127.0.0.1:9858/api/tasks/1"], [0, "w", 250], [0, "o", "{\"id\":1,\"title\":\"豆乳を買う\"}"], [0, "o", "PASS"], [0, "$", "curl -s -w '%header{x-cache}\\n' http://127.0.0.1:9858/api/tasks/1"], [0, "w", 250], [0, "o", "{\"id\":1,\"title\":\"豆乳を買う\"}"], [0, "o", "MISS"]]},
  "te-s8-1-1": {"label": "8.1節 curl -s -b user=alice -w '%header{x-cache}\\n' http://127.0.0.1:9858/api/me", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s -b user=alice -w '%header{x-cache}\\n' http://127.0.0.1:9858/api/me"], [0, "w", 250], [0, "o", "{\"user\":\"alice\"}"], [0, "o", "MISS"], [0, "$", "curl -s -b user=bob -w '%header{x-cache}\\n' http://127.0.0.1:9858/api/me"], [0, "w", 250], [0, "o", "{\"user\":\"alice\"}"], [0, "o", "HIT"], [0, "$", "curl -s -w '%header{x-cache}\\n' http://127.0.0.1:9858/api/me"], [0, "w", 250], [0, "o", "{\"user\":\"alice\"}"], [0, "o", "HIT"]]},
  "te-s8-2-1": {"label": "8.2節 for l in ja en ja en; do curl -s -H \"Accept-Language: $l\" -w '%header{x-cache}\\n' http://127.0.0.1:9858/api/greeting; done", "panes": ["ターミナル"], "steps": [[0, "$", "for l in ja en ja en; do curl -s -H \"Accept-Language: $l\" -w '%header{x-cache}\\n' http://127.0.0.1:9858/api/greeting; done"], [0, "w", 250], [0, "o", "こんにちは"], [0, "o", "MISS"], [0, "o", "Hello"], [0, "o", "MISS"], [0, "o", "こんにちは"], [0, "o", "HIT"], [0, "o", "Hello"], [0, "o", "HIT"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "cdn", "term": "CDN", "en": "Content Delivery Network", "match": ["CDN"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "世界中に置いたサーバ（エッジ）で応答を覚えておき、近い所から返す仕組み。 |"},
  {"id": "origin", "term": "オリジン", "en": "origin", "match": ["オリジン"], "ref": "#s1", "refLabel": "1節", "short": "CDN の後ろにある、本当の応答を作るサーバ（自分のアプリ）。 |"},
  {"id": "edge", "term": "エッジ", "en": "edge", "match": ["エッジ"], "ref": "#s1", "refLabel": "1節", "short": "客の近くに置かれた CDN のサーバ。 |"},
  {"id": "hitmiss", "term": "HIT・MISS", "en": "hit / miss", "match": ["HIT"], "ref": "#s1", "refLabel": "1節", "short": "覚えていたものを返せた（HIT）か、オリジンまで取りに行った（MISS）か。 |"},
  {"id": "shared", "term": "共有キャッシュ", "en": "shared cache", "match": ["共有キャッシュ"], "ref": "#s1", "refLabel": "1節", "short": "CDN のように、たくさんの人の応答を覚えて使い回すキャッシュ。人ごとの応答を覚えさせてはいけない。 |"},
  {"id": "smaxage", "term": "s-maxage", "match": ["s-maxage"], "ref": "#s2-1", "refLabel": "2.1節", "short": "共有キャッシュだけに向けた「新鮮な秒数」。ブラウザは使わない。 |"},
  {"id": "swr", "term": "stale-while-revalidate", "match": ["stale-while-revalidate"], "ref": "#s2-1", "refLabel": "2.1節", "short": "新鮮な時間が過ぎた後、この秒数の間は古いものをすぐ返し、後ろで取り直してよいという指示。 |"},
  {"id": "immutable", "term": "immutable", "match": ["immutable"], "ref": "#s2-1", "refLabel": "2.1節", "short": "「中身は変わらない」。再読み込みでも確かめに来ない。ハッシュ付きのファイルに付ける。 |"},
  {"id": "xcache", "term": "X-Cache", "match": ["X-Cache"], "ref": "#s3-1", "refLabel": "3.1節", "short": "CDN が、HIT・MISS などを書いて返すヘッダ。名前は CDN ごとに違う。 |"},
  {"id": "age", "term": "Age", "match": ["Age"], "ref": "#s3-1", "refLabel": "3.1節", "short": "覚えてから何秒たったかを伝える、HTTP の標準のヘッダ。 |"},
  {"id": "herd", "term": "thundering herd", "match": ["thundering herd"], "ref": "#s3-5", "refLabel": "3.5節", "short": "覚えていたものが消えた直後に、たくさんの頼みが一度にオリジンへ届くこと。 |"},
  {"id": "fallback", "term": "SPA のフォールバック", "en": "SPA fallback", "match": ["SPA のフォールバック"], "ref": "#s6-2", "refLabel": "6.2節", "short": "画面の中の URL（/tasks/1 など）に、ファイルが無くても index.html を返すこと。 |"},
  {"id": "purge", "term": "パージ", "en": "purge", "match": ["パージ"], "ref": "#s7-1", "refLabel": "7.1節", "short": "URL を指定して、CDN が覚えたものを消すこと。 |"},
  {"id": "vary", "term": "Vary", "match": ["Vary"], "ref": "#s8-2", "refLabel": "8.2節", "short": "「このヘッダの値ごとに、別々に覚えて」と共有キャッシュに伝えるヘッダ。 |"}
];

Course.init({ key: 'ch65', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */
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
})();
