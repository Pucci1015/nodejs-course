/* 第10章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch10/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1-1": {"label": "2.1節 node mini-mpa.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node mini-mpa.mjs"], [0, "w", 250], [0, "o", "MPA のメモ: http://localhost:8505/"]]},
  "te-s2-2-1": {"label": "2.2節 curl -si -d 'text=りんご' http://localhost:8505/memos", "panes": ["ターミナル"], "steps": [[0, "$", "curl -si -d 'text=りんご' http://localhost:8505/memos"], [0, "w", 250], [0, "o", "HTTP/1.1 303 See Other"], [0, "o", "Location: /"], [0, "o", "..."]]},
  "te-s2-3-1": {"label": "2.3節 REPL: '/memos/2/delete'.split('/')", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "'/memos/2/delete'.split('/')"], [0, "w", 150], [0, "o", "[ '', 'memos', '2', 'delete' ]"], [0, ">", "Number('2')"], [0, "w", 150], [0, "o", "2"], [0, ">", "Number('abc')"], [0, "w", 150], [0, "o", "NaN"], [0, ">", "Number.isInteger(Number('abc'))"], [0, "w", 150], [0, "o", "false"], [0, ">", "const memos = ['牛乳を買う', 'パンを買う', '本を返す']"], [0, "w", 150], [0, ">", "memos.splice(1, 1)               // 位置 1（2つ目）から1つ取り除く。取り除いたものが返る"], [0, "w", 150], [0, "o", "[ 'パンを買う' ]"], [0, ">", "memos"], [0, "w", 150], [0, "o", "[ '牛乳を買う', '本を返す' ]"], [0, ">", "'   '.trim()"], [0, "w", 150], [0, "o", "''"], [0, ">", "null || ''"], [0, "w", 150], [0, "o", "''"]]},
  "te-s2-4-1": {"label": "2.4節 node samples/todo-mpa.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/todo-mpa.mjs"], [0, "w", 250], [0, "o", "MPA 版: http://localhost:8500/"]]},
  "te-s3-1-1": {"label": "3.1節 node mini-spa.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node mini-spa.mjs"], [0, "w", 250], [0, "o", "SPA のメモ: http://localhost:8506/"]]},
  "te-s3-1-2": {"label": "3.1節 curl -s http://localhost:8506/ | grep '<li>'", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s http://localhost:8506/ | grep '<li>'"], [0, "w", 250], [0, "o", "<ul id=\"list\"><li>読み込み中…</li></ul>"]]},
  "te-s3-2-1": {"label": "3.2節 node samples/todo-spa.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/todo-spa.mjs"], [0, "w", 250], [0, "o", "SPA 版: http://localhost:8501/"]]},
  "te-s3-2-2": {"label": "3.2節 curl -s http://localhost:8501/tasks/2 | grep '<main'", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s http://localhost:8501/tasks/2 | grep '<main'"], [0, "w", 250], [0, "o", "<main id=\"app\"><p>読み込み中…</p></main>"], [0, "$", "curl -s -o /dev/null -w '%{http_code}\\n' http://localhost:8501/no/such/page"], [0, "w", 250], [0, "o", "200"]]},
  "te-s4-1-1": {"label": "4.1節 node samples/build-static.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/build-static.mjs"], [0, "w", 250], [0, "o", "書き出し: index.html（689 バイト）"], [0, "o", "書き出し: tasks/1/index.html（504 バイト）"], [0, "o", "書き出し: tasks/2/index.html（509 バイト）"], [0, "o", ""], [0, "o", "3 ページを /Users/alice/dev/ch10/ssg-tasks に書き出しました。"], [0, "$", "ls ssg-tasks ssg-tasks/tasks"], [0, "w", 250]]},
  "te-s5-1-1": {"label": "5.1節 curl -si -X POST -H 'Content-Type: application/json' -d '{\"title\":\"テスト\"}' http://localhost:8501/api/tasks", "panes": ["ターミナル"], "steps": [[0, "$", "curl -si -X POST -H 'Content-Type: application/json' -d '{\"title\":\"テスト\"}' http://localhost:8501/api/tasks"], [0, "w", 250], [0, "o", "HTTP/1.1 201 Created"], [0, "o", "Content-Type: application/json; charset=utf-8"], [0, "o", "Location: /api/tasks/3"], [0, "o", "..."], [0, "o", "{\"id\":3,\"title\":\"テスト\",\"done\":false,\"createdAt\":\"2026-11-04T14:54:44.067Z\"}"], [0, "o", ""], [0, "$", "curl -si -X PUT http://localhost:8501/api/tasks/1"], [0, "w", 250], [0, "o", "HTTP/1.1 405 Method Not Allowed"], [0, "o", "Content-Type: application/json; charset=utf-8"], [0, "o", "Allow: GET, PATCH, DELETE"], [0, "o", "..."], [0, "o", "{\"error\":\"このメソッドは使えません\"}"]]},
  "te-s6-1-1": {"label": "6.1節 curl -si http://localhost:8500/tasks/1/delete | head -2", "panes": ["ターミナル"], "steps": [[0, "$", "curl -si http://localhost:8500/tasks/1/delete | head -2"], [0, "w", 250], [0, "o", "HTTP/1.1 405 Method Not Allowed"], [0, "o", "Allow: POST"]]},
  "te-s6-2-1": {"label": "6.2節 REPL: const records = new Map()", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "const records = new Map()"], [0, "w", 150], [0, ">", "records.set('abc', { status: 'done' })"], [0, "w", 150], [0, ">", "records.get('abc')"], [0, "w", 150], [0, "o", "{ status: 'done' }"], [0, ">", "records.get('xyz')"], [0, "w", 150], [0, "o", "undefined"], [0, ">", "records.has('abc')"], [0, "w", 150], [0, "o", "true"], [0, ">", "records.delete('abc')"], [0, "w", 150], [0, "o", "true"], [0, ">", "'!'.charCodeAt(0)"], [0, "w", 150], [0, "o", "33"], [0, ">", "'~'.charCodeAt(0)"], [0, "w", 150], [0, "o", "126"], [0, ">", "' '.charCodeAt(0)"], [0, "w", 150], [0, "o", "32"]]},
  "ex-ex1-1": {"label": "問題1 curl -si -X POST http://localhost:8505/memos/1/delete | head -2", "panes": ["ターミナル"], "steps": [[0, "$", "curl -si -X POST http://localhost:8505/memos/1/delete | head -2"], [0, "w", 250], [0, "o", "HTTP/1.1 303 See Other"], [0, "o", "Location: /"], [0, "$", "curl -si -X POST http://localhost:8505/memos/9/delete | head -1"], [0, "w", 250], [0, "o", "HTTP/1.1 404 Not Found"]]},
  "ex-ex2-1": {"label": "問題2 curl -si -d 'text=' http://localhost:8505/memos | head -1", "panes": ["ターミナル"], "steps": [[0, "$", "curl -si -d 'text=' http://localhost:8505/memos | head -1"], [0, "w", 250], [0, "o", "HTTP/1.1 422 Unprocessable Entity"], [0, "$", "curl -s -d 'text=   ' http://localhost:8505/memos | grep 'メモを入力'"], [0, "w", 250], [0, "o", "<p style=\"color: red\">メモを入力してください</p>"], [0, "$", "curl -si -d 'x=1' http://localhost:8505/memos | head -1"], [0, "w", 250], [0, "n", "422 になり、サーバも止まらない"]]},
  "ex-ex3-1": {"label": "問題3 curl -si -X DELETE http://localhost:8506/api/memos/1 | head -1", "panes": ["ターミナル"], "steps": [[0, "$", "curl -si -X DELETE http://localhost:8506/api/memos/1 | head -1"], [0, "w", 250], [0, "o", "HTTP/1.1 204 No Content"], [0, "$", "curl -si -X DELETE http://localhost:8506/api/memos/9 | head -1"], [0, "w", 250], [0, "o", "HTTP/1.1 404 Not Found"]]},
  "ex-ex6-1": {"label": "問題6 cp exercises/bad-mpa.mjs fixed-mpa.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "cp exercises/bad-mpa.mjs fixed-mpa.mjs"], [0, "w", 250], [0, "$", "bash exercises/check-mpa.sh fixed-mpa.mjs"], [0, "w", 250], [0, "o", "[OK] 1. 追加の POST に 303 と Location: / を返す"], [0, "o", "..."], [0, "o", "すべて成功しました"]]},
  "ex-ex7-1": {"label": "問題7 python3 -m venv .venv", "panes": ["ターミナル"], "steps": [[0, "$", "python3 -m venv .venv"], [0, "w", 250], [0, "n", ".venv というフォルダに仮想環境を作る"], [0, "$", "source .venv/bin/activate"], [0, "w", 250], [0, "n", "仮想環境に入る（行の先頭に (.venv) と出る）"], [0, "o", "(.venv) $ pip install flask           # Flask を入れる（仮想環境の中だけに入る）"], [0, "o", "(.venv) $ python exercises/flask-app.py"], [0, "o", " * Serving Flask app 'flask-app'"], [0, "o", " * Debug mode: on"], [0, "o", "WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead."], [0, "o", " * Running on http://127.0.0.1:5010"], [0, "o", "..."]]},
  "ex-ex8-1": {"label": "問題8 node exercises/slow-api.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node exercises/slow-api.mjs"], [0, "w", 250], [0, "n", "ターミナル1"], [0, "$", "node exercises/retry-client.mjs"], [0, "w", 250], [0, "n", "ターミナル2"], [0, "o", " 255ms 1回目: タイムアウト。送り直します"], [0, "o", " 506ms 2回目: タイムアウト。送り直します"], [0, "o", " 757ms 3回目: タイムアウト。送り直します"], [0, "o", "1009ms 4回目: タイムアウト。送り直します"], [0, "o", ""], [0, "o", "「牛乳を買う（再送の実験）」のタスクは 4 個あります（id: 1, 2, 3, 4）"]]},
  "ex-ex8-2": {"label": "問題8 bash exercises/check-idempotency.sh idempotent-api.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "bash exercises/check-idempotency.sh idempotent-api.mjs"], [0, "w", 250], [0, "o", "[OK] 1. キーが無い POST は、毎回タスクを作る"], [0, "o", "..."], [0, "o", "すべて成功しました"], [0, "o", ""], [0, "$", "node idempotent-api.mjs"], [0, "w", 250], [0, "n", "ターミナル1（slow-api.mjs は止めておく）"], [0, "$", "node exercises/retry-client.mjs --key"], [0, "w", 250], [0, "n", "ターミナル2。タスクが1つだけになることを確かめる"]]},
  "so-ex2-1": {"label": "問題2 curl -si -d 'text=' http://localhost:8505/memos | grep -E 'HTTP|red|value'", "panes": ["ターミナル"], "steps": [[0, "$", "curl -si -d 'text=' http://localhost:8505/memos | grep -E 'HTTP|red|value'"], [0, "w", 250], [0, "o", "HTTP/1.1 422 Unprocessable Entity"], [0, "o", "  <input name=\"text\" value=\"\">"], [0, "o", "<p style=\"color: red\">メモを入力してください</p>"], [0, "$", "curl -si -d 'x=1' http://localhost:8505/memos | head -1"], [0, "w", 250], [0, "o", "HTTP/1.1 422 Unprocessable Entity"]]},
  "so-ex7-1": {"label": "問題7 REPL: Buffer.from('eyJ1c2VyIjoiYWxpY", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "Buffer.from('eyJ1c2VyIjoiYWxpY2UifQ', 'base64url').toString()"], [0, "w", 150], [0, "o", "'{\"user\":\"alice\"}'"]]},
  "so-ex8-1": {"label": "問題8 node exercises/retry-client.mjs --key", "panes": ["ターミナル"], "steps": [[0, "$", "node exercises/retry-client.mjs --key"], [0, "w", 250], [0, "o", "Idempotency-Key: fe24de69-e195-4882-a300-23cc85290f62"], [0, "o", " 255ms 1回目: タイムアウト。送り直します"], [0, "o", " 264ms 2回目: 409  {\"error\":\"同じ Idempotency-Key のリクエストを処理中です。少し待ってから送り直してください\"}"], [0, "o", " 469ms 3回目: 201 （Idempotent-Replayed: true） {\"id\":1,\"title\":\"牛乳を買う（再送の実験）\",\"done\":false}"], [0, "o", ""], [0, "o", "「牛乳を買う（再送の実験）」のタスクは 1 個あります（id: 1）"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "cdn", "term": "CDN", "en": "Content Delivery Network", "match": ["CDN"], "ref": "#s1", "refLabel": "1節", "short": "世界中に置いたサーバで、画像・CSS・JS などをキャッシュして配る仕組み。"},
  {"id": "revproxy", "term": "リバースプロキシ", "en": "reverse proxy", "match": ["リバースプロキシ"], "ref": "#s1", "refLabel": "1節", "short": "外からの接続を受け、TLS を終わらせて、後ろのアプリのサーバに渡すサーバ。"},
  {"id": "nginx", "term": "nginx", "match": ["nginx"], "ref": "#s1", "refLabel": "1節", "short": "よく使われる Web サーバ。リバースプロキシや静的ファイルの配信に使う。"},
  {"id": "gunicorn", "term": "gunicorn", "match": ["gunicorn"], "ref": "#s1", "refLabel": "1節", "short": "Flask などの Python のアプリを本番で動かすサーバ。"},
  {"id": "mpa", "term": "MPA", "en": "Multi-Page Application", "match": ["MPA"], "mark": false, "ref": "#s2", "refLabel": "2節", "short": "ページごとにサーバが HTML を丸ごと作って返す形の Web アプリ。"},
  {"id": "escape", "term": "エスケープ", "en": "escape", "match": ["エスケープ"], "ref": "#s2-3", "refLabel": "2.3節", "short": "<code>&lt;</code> などの特別な意味を持つ文字を、ただの文字として表示される形（<code>&amp;lt;</code>）に置き換えること。"},
  {"id": "spa", "term": "SPA", "en": "Single-Page Application", "match": ["SPA"], "mark": false, "ref": "#s3", "refLabel": "3節", "short": "最初に1つの HTML と JavaScript を受け取り、その後はブラウザの JavaScript が画面を作り直す形の Web アプリ。"},
  {"id": "pushstate", "term": "pushState", "en": "history.pushState", "match": ["pushState"], "ref": "#s3-2", "refLabel": "3.2節", "short": "ページを読み込み直さずに、アドレスバーの URL を変えて履歴に足すブラウザの関数。"},
  {"id": "popstate", "term": "popstate", "match": ["popstate"], "ref": "#s3-2", "refLabel": "3.2節", "short": "戻る・進むボタンで URL が変わったときに起きるイベント。"},
  {"id": "clientroute", "term": "クライアント側のルーティング", "en": "client-side routing", "match": ["クライアント側のルーティング"], "ref": "#s3-2", "refLabel": "3.2節", "short": "URL を見て、どの画面を描くかをブラウザの JavaScript が決めること。"},
  {"id": "fallback", "term": "SPA のフォールバック", "en": "SPA fallback", "match": ["フォールバック"], "ref": "#s3-2", "refLabel": "3.2節", "short": "API 以外のどのパスにも同じ HTML を返すこと。再読み込みしても SPA が動くようにする。"},
  {"id": "soft404", "term": "ソフト 404", "en": "soft 404", "match": ["ソフト 404"], "ref": "#s3-2", "refLabel": "3.2節", "short": "「見つかりません」と表示しているのに、ステータスが 200 のページ。検索エンジンにはページがあるように見える。"},
  {"id": "ssr", "term": "SSR", "en": "Server-Side Rendering", "match": ["SSR"], "mark": false, "ref": "#s4-1", "refLabel": "4.1節", "short": "リクエストのたびに、サーバで HTML を作ること。"},
  {"id": "csr", "term": "CSR", "en": "Client-Side Rendering", "match": ["CSR"], "mark": false, "ref": "#s4-1", "refLabel": "4.1節", "short": "ブラウザの JavaScript で HTML（画面）を作ること。"},
  {"id": "ssg", "term": "SSG", "en": "Static Site Generation", "match": ["SSG"], "mark": false, "ref": "#s4-1", "refLabel": "4.1節", "short": "公開する前に、すべてのページの HTML をファイルに書き出しておくこと。"},
  {"id": "hydration", "term": "ハイドレーション", "en": "hydration", "match": ["ハイドレーション"], "ref": "#s4-2", "refLabel": "4.2節", "short": "サーバで作った HTML に、ブラウザの JavaScript がクリックなどの処理を結び付けて引き継ぐこと。"},
  {"id": "rest", "term": "REST", "en": "Representational State Transfer", "match": ["REST"], "mark": false, "ref": "#s5-1", "refLabel": "5.1節", "short": "扱う物を名詞の URL で、何をするかをメソッドで表す、API の設計の慣習。"},
  {"id": "resource", "term": "リソース", "en": "resource", "match": ["リソース"], "ref": "#s5-1", "refLabel": "5.1節", "short": "API が扱う物（タスク、ユーザーなど）。<code>/api/tasks/3</code> のような URL で表す。"},
  {"id": "safe", "term": "安全なメソッド", "en": "safe method", "match": ["安全"], "mark": false, "ref": "#s6-1", "refLabel": "6.1節", "short": "サーバの状態を変えないと約束したメソッド。GET・HEAD・OPTIONS。"},
  {"id": "crawler", "term": "クローラ", "en": "crawler", "match": ["クローラ"], "ref": "#s6-1", "refLabel": "6.1節", "short": "検索エンジンが、リンクを片っ端からたどってページを集めるプログラム。"},
  {"id": "csrf", "term": "CSRF", "en": "Cross-Site Request Forgery", "match": ["CSRF"], "ref": "#s6-1", "refLabel": "6.1節", "short": "よそのサイトから、利用者のブラウザに勝手にリクエストを送らせる攻撃（第10部）。"},
  {"id": "idem", "term": "冪等", "en": "idempotent", "match": ["冪等"], "mark": false, "ref": "#s6-2", "refLabel": "6.2節", "short": "同じリクエストを1回送っても何回送っても、サーバの状態が同じになる性質。PUT・DELETE は冪等、POST は違う。"},
  {"id": "idemkey", "term": "冪等キー", "en": "Idempotency-Key", "match": ["冪等キー", "Idempotency-Key"], "ref": "#s6-2", "refLabel": "6.2節", "short": "操作ごとにランダムな ID を付け、同じキーの2回目以降は最初の結果を返すようにする仕組み。POST を安全に送り直せる。"},
  {"id": "prg", "term": "PRG パターン", "en": "Post/Redirect/Get", "match": ["PRG"], "mark": false, "ref": "#s7-2", "refLabel": "7.2節", "short": "フォームの POST の後、結果を直接返さず 303 で GET のページへ送る形。再読み込みで二重に送られない。"}
];

Course.init({ key: 'ch10', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
// ページの中で、node:http のサーバのコードをそのまま動かすための、小さな偽物（第2部の実験室で使う）。
// FakeHttp.load(コード, { 名前: 値 }) で、import の行を外したコードを動かし、createServer に渡されたハンドラを受け取る。
// 返したオブジェクトの request({ method, url, headers, body }) が Promise で { status, reason, headers: [[名前, 値]…], body, logs } を返す。
// listen は何もしない。ヘッダの名前は、書いたときの形のまま並べる（node:http と同じ順）。
var FakeHttp = (() => {
  const REASON = { 200: 'OK', 201: 'Created', 204: 'No Content', 301: 'Moved Permanently', 302: 'Found', 303: 'See Other', 304: 'Not Modified', 307: 'Temporary Redirect', 308: 'Permanent Redirect', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict', 415: 'Unsupported Media Type', 422: 'Unprocessable Entity', 500: 'Internal Server Error' };
  function load(src, extra = {}) {
    let handler = null;
    const logs = [];
    const fmt = (a) => a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ');
    const con = { log: (...a) => logs.push(fmt(a)), error: (...a) => logs.push(fmt(a)), warn: (...a) => logs.push(fmt(a)) };
    const http = { createServer(a, b) { handler = typeof a === 'function' ? a : b; return { listen(...args) { const cb = args.find((x) => typeof x === 'function'); if (cb) cb(); return this; }, on() { return this; }, close() {} }; }, STATUS_CODES: REASON };
    const code = src.replace(/^import [^\n]*\n/gm, '').replace(/^export (default )?/gm, '');
    const names = ['http', 'console', ...Object.keys(extra)];
    new Function(...names, code)(http, con, ...Object.values(extra));
    function request({ method = 'GET', url = '/', headers = {}, body = '' }) {
      return new Promise((resolve) => {
        const hdr = {}; for (const [k, v] of Object.entries(headers)) hdr[k.toLowerCase()] = v;
        const L = {};
        const req = { method, url, headers: hdr, on(ev, f) { (L[ev] ||= []).push(f); return req; }, setEncoding() {}, socket: { remoteAddress: '127.0.0.1' } };
        const out = []; let status = 200, sent = false;
        const res = {
          get statusCode() { return status; }, set statusCode(v) { status = v; },
          setHeader(n, v) { const i = out.findIndex(([k]) => k.toLowerCase() === n.toLowerCase()); if (i >= 0) out[i] = [n, v]; else out.push([n, v]); return res; },
          getHeader(n) { const h = out.find(([k]) => k.toLowerCase() === n.toLowerCase()); return h && h[1]; },
          removeHeader(n) { const i = out.findIndex(([k]) => k.toLowerCase() === n.toLowerCase()); if (i >= 0) out.splice(i, 1); },
          writeHead(s, h) { status = s; if (h) for (const [k, v] of Object.entries(h)) res.setHeader(k, v); return res; },
          chunks: [],
          write(c) { res.chunks.push(c); return true; },
          end(c) { if (sent) return; sent = true; if (c !== undefined) res.chunks.push(c); const body = res.chunks.map((x) => (typeof x === 'string' ? x : new TextDecoder().decode(x))).join(''); const my = logs.splice(0); resolve({ status, reason: REASON[status] || '', headers: out, body, logs: my }); },
          on() { return res; },
        };
        handler(req, res);
        Promise.resolve().then(() => { if (body) for (const f of L.data || []) f(body); for (const f of L.end || []) f(); });
      });
    }
    return { request, logs };
  }
  return { load };
})();

/* 6.2節 冪等キー（slow-api.mjs と idempotent-api.mjs のコードそのもの） */
(() => {
  const root = $('#idem-lab');
  if (!root) return;
  const SRC = { slow: $('#slow-src').textContent, idem: $('#idem-src').textContent };
  let kind = 'slow', server, srvLogs, keyNo = 0, last = null, cutUsed = false;
  const fakeProcess = { argv: ['node', 'x.mjs'], env: {} };
  const log = $('#id-log', root);
  function start() {
    srvLogs = [];
    server = FakeHttp.load(SRC[kind], { process: fakeProcess });
    srvLogs.push(...server.logs.splice(0));
    log.innerHTML = ''; last = null; cutUsed = false; keyNo = 0;
    $('#id-retry', root).disabled = true;
    for (const b of $$('[data-srv]', root)) b.setAttribute('aria-pressed', String(b.dataset.srv === kind));
    show();
  }
  function add(html, cls = '') { const li = document.createElement('li'); if (cls) li.className = cls; li.innerHTML = html; log.append(li); }
  async function show() {
    const r = await server.request({ method: 'GET', url: '/api/tasks' });
    const tasks = JSON.parse(r.body);
    $('#id-tasks', root).textContent = tasks.length ? tasks.map((t) => `id ${t.id}「${t.title}」`).join('\n') : '（まだ無い）';
    $('#id-srv', root).textContent = `$ node ${kind === 'slow' ? 'slow-api' : 'idempotent-api'}.mjs\n` + srvLogs.filter((l) => !/^GET /.test(l)).join('\n');
  }
  async function send(op, label) {
    const headers = { 'Content-Type': 'application/json' };
    if (op.key) headers['Idempotency-Key'] = op.key;
    const cut = $('#id-cut', root).checked && !cutUsed;
    if (cut) cutUsed = true;
    add(`${label}: <code>POST /api/tasks</code> ${esc(op.body)}${op.key ? ` <code>Idempotency-Key: ${op.key}</code>` : ''}`);
    const p = server.request({ method: 'POST', url: '/api/tasks', headers, body: op.body });
    const r = await p;
    srvLogs.push(...r.logs);
    if (cut) add('応答が届かない（接続が切れた）。保存されたかどうか、画面からは分からない', 'warn');
    else {
      const extra = r.headers.find(([k]) => k === 'Idempotent-Replayed') ? ' <code>Idempotent-Replayed: true</code>' : '';
      add(`← <b>${r.status} ${r.reason}</b>${extra} ${esc(r.body.trim())}`, r.status >= 400 ? 'ng' : '');
    }
    await show();
  }
  function newOp() {
    keyNo++;
    last = { body: JSON.stringify({ title: $('#id-title', root).value }), key: $('#id-key', root).checked ? `op-${String(keyNo).padStart(3, '0')}` : undefined };
    $('#id-retry', root).disabled = false;
    return last;
  }
  $('#id-send', root).addEventListener('click', () => send(newOp(), '送る'));
  $('#id-retry', root).addEventListener('click', () => { if (last) send(last, '送り直す'); });
  $('#id-double', root).addEventListener('click', () => { const op = newOp(); send(op, '1回目'); send(op, '2回目（すぐ）'); });
  $('#id-reset', root).addEventListener('click', start);
  for (const b of $$('[data-srv]', root)) b.addEventListener('click', () => { kind = b.dataset.srv; if (kind === 'idem') $('#id-key', root).checked = true; start(); });
  start();
})();

/* 7節 PRG（mini-mpa.mjs のコードそのもの） */
(() => {
  const root = $('#prg-lab');
  if (!root) return;
  const ORIG = $('#mini-mpa-src').textContent;
  const PRG = "      res.writeHead(303, { Location: '/' });\n      res.end();";
  const DIRECT = "      // res.writeHead(303, { Location: '/' });\n      // res.end();\n      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });\n      res.end(page());";
  let mode = '303', server, hist, pos;
  const log = $('#prg-log', root);
  function add(html, cls = '') { const li = document.createElement('li'); if (cls) li.className = cls; li.innerHTML = html; log.append(li); }
  function render(html) {
    const items = [...html.matchAll(/<li>(.*?)<\/li>/g)].map((m) => m[1]);
    $('#prg-list', root).innerHTML = items.map((x) => `<li>${x}</li>`).join('');
  }
  function drawHist() {
    $('#prg-hist', root).innerHTML = hist.map((h, i) => `<li${i === pos ? ' class="warn"' : ''}><code>${h.method} ${h.url}</code>${h.body ? ` <code>${esc(h.body)}</code>` : ''}${i === pos ? ' ← 今' : ''}</li>`).join('');
    const cur = hist[pos];
    $('#prg-addr', root).textContent = 'localhost:8505' + cur.url;
    $('#prg-back', root).disabled = pos === 0;
  }
  // ブラウザが1つのナビゲーションをする（303 なら GET で取りに行く）
  async function navigate(entry, push) {
    let r = await server.request(entry);
    add(`<code>${entry.method} ${entry.url}</code>${entry.body ? ` <code>${esc(entry.body)}</code>` : ''} → <b>${r.status} ${r.reason}</b>`);
    let final = entry;
    if (r.status === 303) {
      const loc = r.headers.find(([k]) => k === 'Location')[1];
      final = { method: 'GET', url: loc };
      r = await server.request(final);
      add(`<code>GET ${loc}</code>（303 なので GET で取りに行く） → <b>${r.status} ${r.reason}</b>`);
    }
    render(r.body);
    if (push) { hist = hist.slice(0, pos + 1); hist.push(final); pos = hist.length - 1; }
    drawHist();
  }
  async function revisit(label) {
    const cur = hist[pos];
    if (cur.method === 'POST') add(`${label}: Chrome が「フォームの再送信の確認」を出す → 「続行」を押した`, 'ng');
    else add(`${label}`);
    await navigate(cur, false);
  }
  function start() {
    server = FakeHttp.load(mode === '303' ? ORIG : ORIG.replace(PRG, DIRECT));
    server.logs.splice(0);
    log.innerHTML = ''; hist = []; pos = -1;
    for (const b of $$('[data-prg]', root)) b.setAttribute('aria-pressed', String(b.dataset.prg === mode));
    navigate({ method: 'GET', url: '/' }, true);
  }
  $('#prg-add', root).addEventListener('click', () => {
    const body = new URLSearchParams({ text: $('#prg-text', root).value }).toString();
    navigate({ method: 'POST', url: '/memos', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body }, true);
  });
  $('#prg-reload', root).addEventListener('click', () => revisit('再読み込み'));
  $('#prg-back', root).addEventListener('click', () => { if (pos > 0) { pos--; revisit('戻る'); } });
  for (const b of $$('[data-prg]', root)) b.addEventListener('click', () => { mode = b.dataset.prg; start(); });
  start();
})();

/* 8節 MPA と SPA のリクエスト（Chromium で確かめた表） */
(() => {
  const root = $('#ms-fig');
  if (!root) return;
  const OPS = [
    ['最初の表示', ['<code>GET /</code> → HTML 1142 バイト（タスクを含む）'], ['<code>GET /</code> → HTML 612 バイト（タスクを含まない）', '<code>GET /app.js</code> → 3484 バイト', '<code>GET /api/tasks</code> → JSON 177 バイト']],
    ['タスクを追加', ['<code>POST /tasks</code> → 303', '<code>GET /</code> → HTML'], ['<code>POST /api/tasks</code> → 201', '<code>GET /api/tasks</code> → JSON']],
    ['詳しい画面へ', ['<code>GET /tasks/2</code> → HTML'], ['<code>GET /api/tasks/2</code> → JSON（URL は <code>pushState</code> で変える）']],
    ['戻るボタン', ['<code>GET /</code> → HTML（キャッシュから表示されることもある）'], ['<code>GET /api/tasks</code> → JSON（<code>popstate</code> で JavaScript が描き直す）']],
    ['/tasks/2 を直接開く', ['<code>GET /tasks/2</code> → HTML'], ['<code>GET /tasks/2</code> → フォールバックの HTML', '<code>GET /app.js</code>', '<code>GET /api/tasks/2</code> → JSON']],
    ['JavaScript を無効に', ['すべての操作ができる'], ['「このページを表示するには JavaScript を有効にしてください。」とだけ表示される']],
    ['/no/such/page', ['<code>404</code>'], ['<code>200</code>（ソフト 404）']],
  ];
  const ops = $('#ms-ops', root);
  ops.innerHTML = OPS.map(([n], i) => `<button class="chip" type="button" data-i="${i}">${n}</button>`).join('');
  function show(i) {
    $('#ms-mpa', root).innerHTML = OPS[i][1].map((x) => `<li>${x}</li>`).join('');
    $('#ms-spa', root).innerHTML = OPS[i][2].map((x) => `<li>${x}</li>`).join('');
    for (const b of $$('[data-i]', ops)) b.setAttribute('aria-pressed', String(Number(b.dataset.i) === i));
  }
  for (const b of $$('[data-i]', ops)) b.addEventListener('click', () => show(Number(b.dataset.i)));
  show(0);
})();
})();
