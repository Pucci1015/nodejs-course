/* 第9章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch09/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s1-1-1": {"label": "1.1節 node url-parts.mjs 'https://example.com:8443/a/b?q=1&x=2#top'", "panes": ["ターミナル"], "steps": [[0, "$", "node url-parts.mjs 'https://example.com:8443/a/b?q=1&x=2#top'"], [0, "w", 250], [0, "o", "スキーム    : https:"], [0, "o", "ホスト名    : example.com"], [0, "o", "ポート      : 8443"], [0, "o", "パス        : /a/b"], [0, "o", "クエリ      : ?q=1&x=2"], [0, "o", "フラグメント: #top"], [0, "o", "オリジン    : https://example.com:8443"], [0, "o", "  クエリの q = 1"], [0, "o", "  クエリの x = 2"]]},
  "te-s1-1-2": {"label": "1.1節 node url-parts.mjs 'https://例え.jp/a b/?q=日本語'", "panes": ["ターミナル"], "steps": [[0, "$", "node url-parts.mjs 'https://例え.jp/a b/?q=日本語'"], [0, "w", 250], [0, "o", "スキーム    : https:"], [0, "o", "ホスト名    : xn--r8jz45g.jp"], [0, "o", "ポート      :"], [0, "o", "パス        : /a%20b/"], [0, "o", "クエリ      : ?q=%E6%97%A5%E6%9C%AC%E8%AA%9E"], [0, "o", "..."], [0, "o", "  クエリの q = 日本語"]]},
  "te-s1-1-3": {"label": "1.1節 node samples/url-demo.mjs 'https://user:pass@例え.jp:8443/a/b c/?q=日本語&x=1&x=2#top'", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/url-demo.mjs 'https://user:pass@例え.jp:8443/a/b c/?q=日本語&x=1&x=2#top'"], [0, "w", 250], [0, "o", "入力: https://user:pass@例え.jp:8443/a/b c/?q=日本語&x=1&x=2#top"], [0, "o", "結果: https://user:pass@xn--r8jz45g.jp:8443/a/b%20c/?q=%E6%97%A5%E6%9C%AC%E8%AA%9E&x=1&x=2#top"], [0, "o", ""], [0, "o", "  protocol  \"https:\""], [0, "o", "  username  \"user\""], [0, "o", "  password  \"pass\""], [0, "o", "  host      \"xn--r8jz45g.jp:8443\""], [0, "o", "  hostname  \"xn--r8jz45g.jp\""], [0, "o", "  port      \"8443\""], [0, "o", "  pathname  \"/a/b%20c/\""], [0, "o", "  search    \"?q=%E6%97%A5%E6%9C%AC%E8%AA%9E&x=1&x=2\""], [0, "o", "  hash      \"#top\""], [0, "o", "  origin    \"https://xn--r8jz45g.jp:8443\""], [0, "o", "  searchParams:"], [0, "o", "    \"q\" = \"日本語\""], [0, "o", "    \"x\" = \"1\""], [0, "o", "    \"x\" = \"2\""]]},
  "te-s1-1-4": {"label": "1.1節 REPL: const url = new URL('https://e", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "const url = new URL('https://example.com/search')"], [0, "w", 150], [0, ">", "url.searchParams.set('q', 'Node.js & 日本語')"], [0, "w", 150], [0, ">", "url.href"], [0, "w", 150], [0, "o", "'https://example.com/search?q=Node.js+%26+%E6%97%A5%E6%9C%AC%E8%AA%9E'"], [0, ">", "url.searchParams.get('q')"], [0, "w", 150], [0, "o", "'Node.js & 日本語'"]]},
  "te-s1-2-1": {"label": "1.2節 REPL: const base = 'https://example.", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "const base = 'https://example.com/docs/guide/index.html'"], [0, "w", 150], [0, ">", "new URL('../img/logo.png', base).href"], [0, "w", 150], [0, "o", "'https://example.com/docs/img/logo.png'"], [0, ">", "new URL('//cdn.example.net/a.js', base).href"], [0, "w", 150], [0, "o", "'https://cdn.example.net/a.js'"]]},
  "te-s4-2-1": {"label": "4.2節 REPL: new URL('http://localhost:8300", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "new URL('http://localhost:8300/a').origin === new URL('http://localhost:8300/b/c?x=1').origin"], [0, "w", 150], [0, "o", "true"], [0, ">", "new URL('http://localhost:8300/a').origin === new URL('http://127.0.0.1:8300/').origin"], [0, "w", 150], [0, "o", "false"], [0, ">", "new URL('https://example.com:443/').origin"], [0, "w", 150], [0, "o", "'https://example.com'"]]},
  "te-s4-4-1": {"label": "4.4節 REPL: 'shop.example.co.jp'.endsWith(", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "'shop.example.co.jp'.endsWith('.co.jp')"], [0, "w", 150], [0, "o", "true"], [0, ">", "'example.com'.endsWith('e.com')               // . を付けずに調べると、まちがって true になる"], [0, "w", 150], [0, "o", "true"], [0, ">", "const host = 'shop.example.co.jp'"], [0, "w", 150], [0, ">", "host.slice(0, host.length - 'co.jp'.length - 1)"], [0, "w", 150], [0, "o", "'shop.example'"], [0, ">", "'shop.example'.split('.').pop()"], [0, "w", 150], [0, "o", "'example'"], [0, ">", "['http://localhost:8400', 'http://127.0.0.1:8400'].includes('http://localhost:8400')"], [0, "w", 150], [0, "o", "true"], [0, ">", "const net = await import('node:net')"], [0, "w", 150], [0, ">", "net.isIP('127.0.0.1')"], [0, "w", 150], [0, "o", "4"], [0, ">", "net.isIP('localhost')"], [0, "w", 150], [0, "o", "0"], [0, ">", "'https://example.com/a'.padEnd(30) + '|'"], [0, "w", 150], [0, "o", "'https://example.com/a         |'"]]},
  "te-s5-1-1": {"label": "5.1節 node samples/cors-lab.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/cors-lab.mjs"], [0, "w", 250], [0, "n", "ブラウザで http://localhost:8300/ を開き、DevTools の Console と Network を開く"], [0, "o", "画面のサーバ: http://localhost:8300/"], [0, "o", "API のサーバ: http://localhost:8301/"]]},
  "ex-ex2-1": {"label": "問題2 node link-check.mjs https://example.com/docs/guide/ logo.png ../img/a.png /about //cdn.example.net/lib.js http://example.com/ '?page=2'", "panes": ["ターミナル"], "steps": [[0, "$", "node link-check.mjs https://example.com/docs/guide/ logo.png ../img/a.png /about //cdn.example.net/lib.js http://example.com/ '?page=2'"], [0, "w", 250], [0, "o", "https://example.com/docs/guide/logo.png       同じオリジン"], [0, "o", "https://example.com/docs/img/a.png            同じオリジン"], [0, "o", "https://example.com/about                     同じオリジン"], [0, "o", "https://cdn.example.net/lib.js                別のオリジン"], [0, "o", "http://example.com/                           別のオリジン"], [0, "o", "https://example.com/docs/guide/?page=2        同じオリジン"]]},
  "ex-ex3-1": {"label": "問題3 node my-api-v2.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node my-api-v2.mjs"], [0, "w", 250], [0, "n", "ターミナル1（my-api.mjs は止めておく）"], [0, "$", "curl -si -H 'Origin: http://127.0.0.1:8310' http://localhost:8311/api/hello | grep -i -E 'access-control|vary'"], [0, "w", 250], [0, "o", "Vary: Origin"], [0, "o", "Access-Control-Allow-Origin: http://127.0.0.1:8310"], [0, "$", "curl -si -H 'Origin: http://evil.example' http://localhost:8311/api/hello | grep -i -E 'access-control|vary'"], [0, "w", 250], [0, "o", "Vary: Origin"]]},
  "ex-ex6-1": {"label": "問題6 cd exercises", "panes": ["ターミナル"], "steps": [[0, "$", "cd exercises"], [0, "w", 250], [0, "$", "node --test origin.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 22"], [0, "o", "ℹ fail 0"]]},
  "ex-ex7-1": {"label": "問題7 node cors-api-server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node cors-api-server.mjs"], [0, "w", 250], [0, "n", "ターミナル1（api-server.mjs は止めておく）"], [0, "$", "bash exercises/check-cors.sh"], [0, "w", 250], [0, "n", "ターミナル3"], [0, "o", "[OK] 1. 許可したオリジンの GET に Allow-Origin"], [0, "o", "..."], [0, "o", "すべて成功しました"]]},
  "ex-ex8-1": {"label": "問題8 cd exercises", "panes": ["ターミナル"], "steps": [[0, "$", "cd exercises"], [0, "w", 250], [0, "$", "node --test safe-redirect.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 23"], [0, "o", "ℹ fail 0"]]},
  "so-ex6-1": {"label": "問題6 cd exercises", "panes": ["ターミナル"], "steps": [[0, "$", "cd exercises"], [0, "w", 250], [0, "$", "MODULE=../solutions/origin.mjs node --test origin.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 22"], [0, "o", "ℹ fail 0"]]},
  "so-ex7-1": {"label": "問題7 bash exercises/check-cors.sh", "panes": ["ターミナル"], "steps": [[0, "$", "bash exercises/check-cors.sh"], [0, "w", 250], [0, "o", "[OK] 1. 許可したオリジンの GET に Allow-Origin"], [0, "o", "..."], [0, "o", "[OK] 18. POST 自体も動く（201）"], [0, "o", ""], [0, "o", "すべて成功しました"]]},
  "so-ex8-1": {"label": "問題8 cd exercises", "panes": ["ターミナル"], "steps": [[0, "$", "cd exercises"], [0, "w", 250], [0, "$", "MODULE=../solutions/safe-redirect.mjs node --test safe-redirect.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 23"], [0, "o", "ℹ fail 0"]]},
  "so-ex8-2": {"label": "問題8 REPL: new URL('/\\\\evil.example/', 'h", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "new URL('/\\\\evil.example/', 'https://example.com').href"], [0, "w", 150], [0, "o", "'https://evil.example/'"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "url", "term": "URL", "en": "Uniform Resource Locator", "match": ["URL"], "mark": false, "ref": "#s1-1", "refLabel": "1.1節", "short": "Web の上の場所を表す文字列。スキーム・ホスト・ポート・パス・クエリ・フラグメントからできている。"},
  {"id": "scheme", "term": "スキーム", "en": "scheme", "match": ["スキーム"], "ref": "#s1-1", "refLabel": "1.1節", "short": "URL の先頭の <code>https:</code> などの部分。どの決まりで話すかを表す。"},
  {"id": "host", "term": "ホスト名", "en": "host name", "match": ["ホスト名"], "ref": "#s1-1", "refLabel": "1.1節", "short": "URL の中の、DNS で調べる名前（<code>example.com</code> など）。"},
  {"id": "query", "term": "クエリ", "en": "query string", "match": ["クエリ"], "ref": "#s1-1", "refLabel": "1.1節", "short": "URL の <code>?</code> 以降。<code>名前=値</code> を <code>&</code> でつないで、サーバに条件を渡す。"},
  {"id": "fragment", "term": "フラグメント", "en": "fragment", "match": ["フラグメント"], "ref": "#s1-1", "refLabel": "1.1節", "short": "URL の <code>#</code> 以降。サーバには送られず、ページの中の位置などに使う。"},
  {"id": "userinfo", "term": "ユーザー情報", "en": "userinfo", "match": ["ユーザー情報"], "ref": "#s1-1", "refLabel": "1.1節", "short": "URL の <code>user:pass@</code> の部分。ほとんど使われず、パスワードを入れてはいけない。"},
  {"id": "punycode", "term": "Punycode", "match": ["Punycode"], "ref": "#s1-1", "refLabel": "1.1節", "short": "日本語などのドメイン名を <code>xn--</code> で始まる ASCII の形に直す決まり。"},
  {"id": "pctenc", "term": "パーセントエンコード", "en": "percent-encoding", "match": ["パーセントエンコード"], "ref": "#s1-1", "refLabel": "1.1節", "short": "URL に入れられない文字を、UTF-8 のバイトごとに <code>%E3</code> のような形で書くこと。", "more": "<code>encodeURIComponent</code> や <code>URLSearchParams</code> に任せる。"},
  {"id": "relurl", "term": "相対 URL", "en": "relative URL", "match": ["相対 URL"], "ref": "#s1-2", "refLabel": "1.2節", "short": "<code>../a.html</code> や <code>/b</code> のように、今のページの URL を基準にして解決する URL。", "more": "<code>new URL(相対, 基準)</code> で解決できる。"},
  {"id": "dom", "term": "DOM", "en": "Document Object Model", "match": ["DOM"], "ref": "#s2", "refLabel": "2節", "short": "HTML を解析して作る、要素の木。JavaScript から読んだり変えたりできる。"},
  {"id": "cssom", "term": "CSSOM", "en": "CSS Object Model", "match": ["CSSOM"], "ref": "#s2", "refLabel": "2節", "short": "CSS を解析して作る、スタイルの情報の木。DOM と合わせて画面を描く。"},
  {"id": "render", "term": "レンダリング", "en": "rendering", "match": ["レンダリング"], "ref": "#s2", "refLabel": "2節", "short": "DOM と CSSOM から、何をどこに描くか計算して画面に描くこと。"},
  {"id": "defer", "term": "defer", "match": ["defer"], "ref": "#s3-2", "refLabel": "3.2節", "short": "script に付ける属性。解析と並行して読み込み、解析が終わってから書いた順に実行する。"},
  {"id": "async", "term": "async", "match": ["async"], "ref": "#s3-2", "refLabel": "3.2節", "short": "script に付ける属性。並行して読み込み、届いたらすぐ実行する。順番は決まらない。"},
  {"id": "module", "term": "type=\"module\"", "en": "module script", "match": ["type=\"module\""], "ref": "#s3-2", "refLabel": "3.2節", "short": "ES Modules の script。defer と同じタイミングで実行される。"},
  {"id": "dcl", "term": "DOMContentLoaded", "match": ["DOMContentLoaded"], "ref": "#s3-4", "refLabel": "3.4節", "short": "HTML の解析が終わり、defer の script も実行し終えたときに起きるイベント。", "more": "画像などはまだ読み込み中のことがある。全部終わると <code>load</code>。"},
  {"id": "sop", "term": "同一オリジンポリシー", "en": "same-origin policy", "match": ["同一オリジンポリシー"], "mark": false, "ref": "#s4", "refLabel": "4節", "short": "よそのオリジンのレスポンスを、JavaScript から読ませないブラウザの決まり。"},
  {"id": "origin", "term": "オリジン", "en": "origin", "match": ["オリジン"], "mark": false, "ref": "#s4-2", "refLabel": "4.2節", "short": "スキーム・ホスト・ポートの組。3つとも同じなら同じオリジン。"},
  {"id": "site", "term": "サイト", "en": "site", "match": ["サイト"], "ref": "#s4-4", "refLabel": "4.4節", "short": "スキームと登録できるドメインの組。ポートとサブドメインは見ない。SameSite の判断に使う。"},
  {"id": "regdom", "term": "登録できるドメイン", "en": "registrable domain", "match": ["登録できるドメイン"], "ref": "#s4-4", "refLabel": "4.4節", "short": "<code>example.com</code> や <code>example.co.jp</code> のように、誰かが登録して持てる一番上の部分。"},
  {"id": "psl", "term": "Public Suffix List", "match": ["Public Suffix List"], "ref": "#s4-4", "refLabel": "4.4節", "short": "<code>.com</code>・<code>.co.jp</code>・<code>github.io</code> のように、その下を誰でも登録できる名前の一覧。"},
  {"id": "samesite", "term": "SameSite", "match": ["SameSite"], "ref": "#s4-4", "refLabel": "4.4節", "short": "Cookie の属性。よそのサイトからのリクエストに Cookie を付けるかを決める（第7章）。"},
  {"id": "cors", "term": "CORS", "en": "Cross-Origin Resource Sharing", "match": ["CORS"], "mark": false, "ref": "#s5", "refLabel": "5節", "short": "サーバがヘッダで「このオリジンには読ませてよい」と許可し、同一オリジンポリシーを緩める仕組み。"},
  {"id": "acao", "term": "Access-Control-Allow-Origin", "match": ["Access-Control-Allow-Origin"], "ref": "#s5-1", "refLabel": "5.1節", "short": "読ませてよいオリジンを伝えるレスポンスのヘッダ。値は1つだけ書ける。"},
  {"id": "simplereq", "term": "単純なリクエスト", "en": "simple request", "match": ["単純なリクエスト"], "ref": "#s5-2", "refLabel": "5.2節", "short": "フォームで昔から送れた形のリクエスト。プリフライトなしで送られる。"},
  {"id": "preflight", "term": "プリフライト", "en": "preflight request", "match": ["プリフライト"], "ref": "#s5-2", "refLabel": "5.2節", "short": "本番のリクエストの前に、ブラウザが OPTIONS で「送ってよいか」をサーバに聞くこと。"},
  {"id": "maxage", "term": "Access-Control-Max-Age", "match": ["Access-Control-Max-Age"], "ref": "#s5-3", "refLabel": "5.3節", "short": "プリフライトの答えを覚えておいてよい秒数。"},
  {"id": "acac", "term": "Access-Control-Allow-Credentials", "match": ["Access-Control-Allow-Credentials"], "ref": "#s5-4", "refLabel": "5.4節", "short": "Cookie 付きのリクエストの結果を読ませてよいと伝えるヘッダ。<code>*</code> とは一緒に使えない。"},
  {"id": "vary", "term": "Vary", "match": ["Vary"], "ref": "#s5-3", "refLabel": "5.3節", "short": "どのリクエストヘッダで応答が変わるかをキャッシュに伝えるヘッダ。CORS では <code>Vary: Origin</code>。"},
  {"id": "openredir", "term": "オープンリダイレクト", "en": "open redirect", "match": ["オープンリダイレクト"], "ref": "x1", "refLabel": "この章で学ぶことを、後でどこで使うか", "short": "利用者が渡した URL に、そのままよそのサイトへ転送してしまう穴。"}
];

Course.init({ key: 'ch09', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
/* 1節 URL（url-parts.mjs のコードそのもの） */
(() => {
  const root = $('#url-lab');
  if (!root) return;
  const SRC = $('#url-parts-src').textContent;
  const input = $('#url-in', root);
  function run() {
    const lines = [];
    const con = { log: (s) => lines.push(String(s)) };
    try { new Function('process', 'console', SRC)({ argv: ['node', 'url-parts.mjs', input.value] }, con); }
    catch (e) { lines.push(`<span class="t-err">${esc(`${e.name} [${e.code || 'ERR_INVALID_URL'}]: Invalid URL`)}</span>`); $('#url-out', root).innerHTML = `<span class="wh">$ node url-parts.mjs '${esc(input.value)}'</span>\n` + lines.join('\n'); return; }
    $('#url-out', root).innerHTML = `<span class="wh">$ node url-parts.mjs '${esc(input.value)}'</span>\n` + lines.map(esc).join('\n');
  }
  function rel() {
    const r = $('#rel-in', root).value, b = $('#base-in', root).value;
    try { $('#rel-out', root).innerHTML = `<b>'${esc(new URL(r, b).href)}'</b>`; }
    catch (e) { $('#rel-out', root).innerHTML = '<b class="bad">TypeError: Invalid URL</b>'; }
  }
  input.addEventListener('input', run);
  for (const b of $$('[data-u]', root)) b.addEventListener('click', () => { input.value = b.dataset.u; run(); });
  for (const i of [$('#rel-in', root), $('#base-in', root)]) i.addEventListener('input', rel);
  for (const b of $$('[data-r]', root)) b.addEventListener('click', () => { $('#rel-in', root).value = b.dataset.r; rel(); });
  for (const b of $$('[data-b]', root)) b.addEventListener('click', () => { $('#base-in', root).value = b.dataset.b; rel(); });
  run(); rel();
})();

/* 3.2節 script の書き方とタイミング（説明のための模型） */
(() => {
  const root = $('#script-lab');
  if (!root) return;
  // 時間（ミリ秒）。HTML の解析は 0〜600 のうち、200 の所に2つの script がある
  const PARSE = 600, AT = 200, BIG = 500, SMALL = 120, EXEC = 60;
  function plan(mode) {
    const rows = [];
    let parse = [];
    let dcl, order;
    if (mode === 'plain') {
      // 1つずつ、読み込みと実行が終わるまで解析が止まる
      const bigEnd = AT + BIG, bigEx = bigEnd + EXEC, smEnd = bigEx + SMALL, smEx = smEnd + EXEC;
      parse = [[0, AT], [smEx, smEx + PARSE - AT]];
      rows.push(['big.js', [[AT, bigEnd]], [[bigEnd, bigEx]]], ['small.js', [[bigEx, smEnd]], [[smEnd, smEx]]]);
      dcl = smEx + PARSE - AT; order = 'big.js → small.js（書いた順）';
    } else if (mode === 'async') {
      const smEnd = AT + SMALL, bigEnd = AT + BIG;
      parse = [[0, smEnd], [smEnd + EXEC, bigEnd + EXEC]];
      rows.push(['big.js', [[AT, bigEnd]], [[PARSE + EXEC, PARSE + 2 * EXEC]]], ['small.js', [[AT, smEnd]], [[smEnd, smEnd + EXEC]]]);
      // 解析は small の実行で少し止まる。big は解析が終わった後に届く
      parse = [[0, smEnd], [smEnd + EXEC, PARSE + EXEC]];
      rows[0][2] = [[Math.max(bigEnd, PARSE + EXEC), Math.max(bigEnd, PARSE + EXEC) + EXEC]];
      dcl = PARSE + EXEC; order = 'small.js → big.js（届いた順。DOMContentLoaded を待たない）';
    } else {
      // defer と module: 並行して読み込み、解析が終わってから書いた順に実行
      const bigEnd = AT + BIG, smEnd = AT + SMALL;
      parse = [[0, PARSE]];
      const s1 = Math.max(PARSE, bigEnd), s2 = s1 + EXEC;
      rows.push(['big.js', [[AT, bigEnd]], [[s1, s1 + EXEC]]], ['small.js', [[AT, smEnd]], [[s2, s2 + EXEC]]]);
      dcl = s2 + EXEC; order = 'big.js → small.js（書いた順）。small.js は早く届いても待つ';
    }
    return { parse, rows, dcl, order };
  }
  function draw(mode) {
    const p = plan(mode);
    const max = Math.max(p.dcl, ...p.rows.flatMap((r) => r[2].map((x) => x[1]))) + 40;
    const seg = (a, b, cls) => `<span class="seg ${cls}" style="left:${(a / max) * 100}%;width:${((b - a) / max) * 100}%"></span>`;
    $('#script-tl', root).innerHTML =
      `<div class="tl-row"><span class="tl-h">HTML の解析</span><span class="tl-bar">${p.parse.map(([a, b]) => seg(a, b, 'parse')).join('')}<span class="dcl" style="left:${(p.dcl / max) * 100}%"></span></span></div>` +
      p.rows.map(([name, dl, ex]) => `<div class="tl-row"><span class="tl-h">${name}</span><span class="tl-bar">${dl.map(([a, b]) => seg(a, b, 'dl')).join('')}${ex.map(([a, b]) => seg(a, b, 'exe')).join('')}</span></div>`).join('') +
      `<div class="tl-legend"><span class="seg parse"></span>解析 <span class="seg dl"></span>読み込み <span class="seg exe"></span>実行 <span class="dclm"></span>DOMContentLoaded</div>`;
    const stop = mode === 'plain' ? '解析は、script の読み込みと実行が終わるまで<strong>止まります</strong>（その間、後ろの HTML は画面に出ない）。' : mode === 'async' ? '解析と並行して読み込み、<strong>届いたらすぐ</strong>実行します（そのときだけ解析が止まる）。' : '解析と並行して読み込み、<strong>解析が終わってから</strong>実行します。DOMContentLoaded は、その後です。';
    $('#script-v', root).innerHTML = `<b>実行の順番: ${p.order}</b>${stop}`;
    for (const b of $$('[data-sm]', root)) b.setAttribute('aria-pressed', String(b.dataset.sm === mode));
  }
  for (const b of $$('[data-sm]', root)) b.addEventListener('click', () => draw(b.dataset.sm));
  draw('plain');
})();

/* 4.2節 同じオリジンか */
(() => {
  const root = $('#origin-lab');
  if (!root) return;
  const A = $('#or-a', root), B = $('#or-b', root);
  function draw() {
    let a, b;
    try { a = new URL(A.value); b = new URL(B.value); } catch { $('#or-out', root).innerHTML = '<div class="verdict"><b class="bad">TypeError: Invalid URL</b></div>'; return; }
    const parts = (u) => [u.protocol, u.hostname, u.port || `（既定 ${u.protocol === 'https:' ? 443 : u.protocol === 'http:' ? 80 : '?'}）`];
    const pa = parts(a), pb = parts(b), names = ['スキーム', 'ホスト名', 'ポート'];
    $('#or-out', root).innerHTML = `<table class="or-tbl"><tr><th></th><th>1つ目</th><th>2つ目</th></tr>${names.map((n, i) => `<tr class="${pa[i] === pb[i] ? '' : 'diff'}"><th>${n}</th><td><code>${esc(pa[i])}</code></td><td><code>${esc(pb[i])}</code></td></tr>`).join('')}<tr><th>origin</th><td><code>${esc(a.origin)}</code></td><td><code>${esc(b.origin)}</code></td></tr></table>` +
      `<div class="verdict">${a.origin === b.origin ? '<b>同じオリジン</b>パスやクエリが違っても、3つが同じなら同じオリジンです。' : `<b class="bad">別のオリジン</b>${names.filter((n, i) => pa[i] !== pb[i]).join('・')}が違います。同じ機械を指していても、文字が違えば別です。`}</div>`;
  }
  for (const i of [A, B]) i.addEventListener('input', draw);
  for (const b of $$('[data-o]', root)) b.addEventListener('click', () => { A.value = 'http://localhost:8300/a'; B.value = b.dataset.o; draw(); });
  for (const b of $$('[data-o2]', root)) b.addEventListener('click', () => { [A.value, B.value] = b.dataset.o2.split(' '); draw(); });
  draw();
})();

/* 5節 CORS（ブラウザの決まりの模型） */
(() => {
  const root = $('#cors-lab');
  if (!root) return;
  const FRONT = 'http://localhost:8310', API = 'http://localhost:8311/api/hello';
  const v = (id) => $('#' + id, root);
  const SIMPLE_CT = ['application/x-www-form-urlencoded', 'multipart/form-data', 'text/plain'];
  function draw() {
    const m = v('cr-m').value, ct = v('cr-ct').value, x = v('cr-x').checked, cred = v('cr-cred').checked;
    const ao = v('cr-ao').value, am = v('cr-am').value.split(',').map((s) => s.trim()).filter(Boolean), ah = v('cr-ah').value.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean), ac = v('cr-ac').checked;
    const unsafeHeaders = [...(ct && !SIMPLE_CT.includes(ct) ? ['content-type'] : []), ...(x ? ['x-token'] : [])];
    const simple = ['GET', 'HEAD', 'POST'].includes(m) && unsafeHeaders.length === 0;
    const steps = [];
    const prefix = `Access to fetch at '${API}' from origin '${FRONT}' has been blocked by CORS policy: `;
    // レスポンスの Allow-Origin と Allow-Credentials の確かめ（プリフライトでも本番でも同じ）
    const originCheck = (pre) => {
      const p = pre ? "Response to preflight request doesn't pass access control check: " : '';
      if (!ao) return p + "No 'Access-Control-Allow-Origin' header is present on the requested resource.";
      if (ao === '*' && cred) return p + "The value of the 'Access-Control-Allow-Origin' header in the response must not be the wildcard '*' when the request's credentials mode is 'include'.";
      if (ao !== '*' && ao !== FRONT) return p + `The 'Access-Control-Allow-Origin' header has a value '${ao}' that is not equal to the supplied origin.`;
      if (cred && !ac) return p + "The value of the 'Access-Control-Allow-Credentials' header in the response is '' which must be 'true' when the request's credentials mode is 'include'.";
      return null;
    };
    let err = null;
    if (!simple) {
      const reqH = unsafeHeaders.slice().sort().join(',');
      steps.push(['warn', `プリフライト: <code>OPTIONS /api/hello</code>（Origin: ${FRONT}、Access-Control-Request-Method: ${m}${reqH ? `、Access-Control-Request-Headers: ${reqH}` : ''}）を送る。${unsafeHeaders.length ? `理由: ${unsafeHeaders.map((h) => h === 'content-type' ? `Content-Type が ${esc(ct)}` : 'X-Token という独自のヘッダ').join('、')}` : `理由: ${m} は単純なメソッドではない`}`]);
      err = originCheck(true);
      if (!err && !['GET', 'HEAD', 'POST'].includes(m) && !am.includes(m) && !(am.includes('*') && !cred)) err = `Method ${m} is not allowed by Access-Control-Allow-Methods in preflight response.`;
      if (!err) { const bad = unsafeHeaders.find((h) => !ah.includes(h) && !(ah.includes('*') && !cred)); if (bad) err = `Request header field ${bad} is not allowed by Access-Control-Allow-Headers in preflight response.`; }
      if (err) { steps.push(['ng', `プリフライトの答えに許可が無いので、<strong>本番の ${m} は送らない</strong>。API には OPTIONS だけが届く。`]); }
      else steps.push(['', 'プリフライトの答えで許可された。']);
    } else steps.push(['', `<strong>単純なリクエスト</strong>なので、プリフライトなしで、そのまま送る。`]);
    if (!err) {
      steps.push(['', `本番: <code>${m} /api/hello</code> を送る（Origin: ${FRONT}${cred ? '、Cookie 付き' : ''}）。<strong>API には届き、処理される</strong>。`]);
      err = originCheck(false);
      steps.push(err ? ['ng', 'レスポンスは届いたが、ブラウザが JavaScript に<strong>読ませない</strong>（<code>fetch</code> は TypeError: Failed to fetch）。'] : ['', '<strong>JavaScript がレスポンスを読める</strong>。']);
    }
    v('cr-steps').innerHTML = steps.map(([c, s]) => `<li class="${c}">${s}</li>`).join('');
    v('cr-err').innerHTML = err ? `<span class="t-err">${esc(prefix + err)}</span>` : '';
  }
  for (const i of $$('select, input', root)) { i.addEventListener('change', draw); i.addEventListener('input', draw); }
  v('cr-fix').addEventListener('click', () => { v('cr-ao').value = FRONT; v('cr-am').value = 'GET, PUT'; v('cr-ah').value = 'Content-Type'; draw(); });
  draw();
})();
})();
