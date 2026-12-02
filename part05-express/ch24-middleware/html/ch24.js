/* 第24章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch24/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1-1": {"label": "2.1節 node order.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node order.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -s http://127.0.0.1:9317/admin/users/7"], [0, "w", 250], [0, "o", "user 7"], [0, "$", "curl -s http://127.0.0.1:9317/hello"], [0, "w", 250], [0, "o", "hello"]]},
  "te-s3-1-1": {"label": "3.1節 curl -s http://127.0.0.1:9311/fail", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s http://127.0.0.1:9311/fail"], [0, "w", 250], [0, "o", "サーバのエラー"], [0, "o", "# サーバのターミナル"], [0, "o", "--- GET /fail"], [0, "o", "   ハンドラ: next(err) を呼ぶ"], [0, "o", "   エラーハンドラ1: 失敗しました（ログに書いて、次へ渡す）"], [0, "o", "   最後のエラーハンドラ: 失敗しました"]]},
  "te-s4-1-1": {"label": "4.1節 node timing.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node timing.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -s http://127.0.0.1:9317/fast"], [0, "w", 250], [0, "o", "fast"], [0, "$", "curl -s --max-time 0.3 http://127.0.0.1:9317/slow"], [0, "w", 250], [0, "n", "1秒かかるところを、0.3秒で切る"]]},
  "te-s4-1-2": {"label": "4.1節 curl -s --max-time 0.3 http://127.0.0.1:9312/slow", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s --max-time 0.3 http://127.0.0.1:9312/slow"], [0, "w", 250], [0, "n", "1秒かかるところを、0.3秒で切る"], [0, "o", "# サーバのターミナル"], [0, "o", "GET /fast 200 4.5ms 32e1ce8d-d2b6-4ff0-8eb3-e1a4094f0c5c"], [0, "o", "GET /slow 200 1001.6ms 0b1b50c7-7aaa-4cfa-9408-530f08339db2"], [0, "o", "GET /slow aborted 301.6ms 1abac8a5-682f-47bd-9ecf-b8c5124ada10"]]},
  "te-s4-2-1": {"label": "4.2節 curl -si http://127.0.0.1:9312/fast | grep -iE 'x-request-id|server-timing'", "panes": ["ターミナル"], "steps": [[0, "$", "curl -si http://127.0.0.1:9312/fast | grep -iE 'x-request-id|server-timing'"], [0, "w", 250], [0, "o", "X-Request-Id: 32e1ce8d-d2b6-4ff0-8eb3-e1a4094f0c5c"], [0, "o", "Server-Timing: app;dur=1.5"]]},
  "te-s5-1-1": {"label": "5.1節 node require-key.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node require-key.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -i http://127.0.0.1:9317/api/secret"], [0, "w", 250], [0, "o", "HTTP/1.1 401 Unauthorized"], [0, "o", "..."], [0, "o", "{\"error\":\"unauthorized\"}"], [0, "$", "curl -s -H 'X-Api-Key: dev-only-key' http://127.0.0.1:9317/api/secret"], [0, "w", 250], [0, "o", "{\"message\":\"鍵を知っている人だけ\"}"], [0, "$", "curl -s http://127.0.0.1:9317/api/public"], [0, "w", 250], [0, "o", "{\"message\":\"だれでも見られます\"}"]]},
  "te-s6-1-1": {"label": "6.1節 curl -si -X OPTIONS -H 'Origin: http://localhost:5173' -H 'Access-Control-Request-Method: PATCH' \\", "panes": ["ターミナル"], "steps": [[0, "$", "curl -si -X OPTIONS -H 'Origin: http://localhost:5173' -H 'Access-Control-Request-Method: PATCH' \\"], [0, "w", 250], [0, "o", "       -H 'Access-Control-Request-Headers: content-type' http://127.0.0.1:9313/api/tasks/1 | grep -iE '^(HTTP|access-control|vary)'"], [0, "o", "HTTP/1.1 204 No Content"], [0, "o", "Access-Control-Allow-Origin: http://localhost:5173"], [0, "o", "Vary: Origin"], [0, "o", "Access-Control-Allow-Credentials: true"], [0, "o", "Access-Control-Allow-Methods: GET,POST,PATCH,DELETE"], [0, "o", "Access-Control-Allow-Headers: Content-Type"], [0, "o", "Access-Control-Max-Age: 600"], [0, "$", "curl -si -H 'Origin: https://evil.example' http://127.0.0.1:9313/api/tasks | grep -i '^access-control'"], [0, "w", 250], [0, "o", "Access-Control-Allow-Credentials: true"]]},
  "te-s6-3-1": {"label": "6.3節 curl -si -c /tmp/ch24.jar http://127.0.0.1:9314/me | grep -i set-cookie", "panes": ["ターミナル"], "steps": [[0, "$", "curl -si -c /tmp/ch24.jar http://127.0.0.1:9314/me | grep -i set-cookie"], [0, "w", 250], [0, "n", "何も出ない"], [0, "$", "curl -si -c /tmp/ch24.jar -b /tmp/ch24.jar -d 'name=alice' http://127.0.0.1:9314/login | grep -i set-cookie"], [0, "w", 250], [0, "o", "Set-Cookie: sid=s%3AyVSKDeHvtGTNCS0kmPe4kLUIHerAV1JA.invYtImHArErZAGe%2B9AFt5dB9VAY5eca6asI%2BqCzvG4; Path=/; Expires=…; HttpOnly; SameSite=Lax"]]},
  "te-s7-1": {"label": "7節 curl -s http://127.0.0.1:9315/api/projects/3/tasks/9", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s http://127.0.0.1:9315/api/projects/3/tasks/9"], [0, "w", 250], [0, "o", "{\"projectId\":\"3\",\"taskId\":\"9\"}"], [0, "$", "curl -si http://127.0.0.1:9315/admin/stats | head -1"], [0, "w", 250], [0, "o", "HTTP/1.1 401 Unauthorized"]]},
  "te-s7-2": {"label": "7節 node routers.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node routers.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -s http://127.0.0.1:9317/api/tasks/2"], [0, "w", 250], [0, "o", "{\"id\":2,\"title\":\"第24章を読む\"}"], [0, "$", "curl -si http://127.0.0.1:9317/admin/stats | head -1"], [0, "w", 250], [0, "o", "HTTP/1.1 401 Unauthorized"], [0, "$", "curl -s -H 'X-Role: admin' http://127.0.0.1:9317/admin/stats"], [0, "w", 250], [0, "o", "{\"tasks\":2}"]]},
  "ex-ex1-1": {"label": "問題1 node --test request-id.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test request-id.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test require-json.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test require-json.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node --test tasks-router.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test tasks-router.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "next", "term": "next", "match": ["next()"], "mark": false, "ref": "#s2-1", "refLabel": "2.1節", "short": "ミドルウェアが次の層へ進むために呼ぶ関数。<code>next(err)</code> ならエラーとして、<code>next('route')</code> なら次のルートへ。", "more": "Express の <code>next</code> は Promise を返さないので、後ろが終わるのを待てない。"},
  {"id": "layer", "term": "層", "en": "layer", "match": ["層"], "ref": "#s2-1", "refLabel": "2.1節", "short": "Express の列の1つ1つ。<code>app.use</code> のミドルウェアも、<code>app.get</code> のルートも、登録した順に1本の列に並ぶ。 |"},
  {"id": "baseurl", "term": "req.baseUrl", "match": ["req.baseUrl"], "ref": "#s2-1", "refLabel": "2.1節", "short": "<code>app.use('/admin', …)</code> の中で、<code>req.url</code> から取り除かれた前置きの部分。元の URL は <code>req.originalUrl</code>。 |"},
  {"id": "nextroute", "term": "next('route')", "match": ["next('route')"], "ref": "#s2-3", "refLabel": "2.3節", "short": "そのルートの残りのハンドラを飛ばして、次の層（次のルート）へ進む。 |"},
  {"id": "fnlength", "term": "fn.length", "en": "function length", "match": ["fn.length"], "ref": "#s8", "refLabel": "8節", "short": "関数が受け取る引数の数。Express は、これが 4 の関数をエラーハンドラとして扱う。 |"},
  {"id": "resclose", "term": "close イベント", "en": "close event", "match": ["'close'"], "ref": "#s4-1", "refLabel": "4.1節", "short": "<code>res</code> の接続が閉じたときに必ず1回来るイベント。<code>finish</code> は最後まで書けたときだけ来る。 |"},
  {"id": "writablefinished", "term": "res.writableFinished", "en": "writableFinished", "match": ["writableFinished"], "ref": "#s4-1", "refLabel": "4.1節", "short": "本文を最後まで書き終えたかどうか。<code>close</code> のときに見ると、途中で切られたかが分かる。 |"},
  {"id": "ratelimit", "term": "回数の制限", "en": "rate limiting", "match": ["回数の制限"], "ref": "#s5-3", "refLabel": "5.3節", "short": "客ごとに、一定の時間（窓）に来た回数を数え、上限を超えたら断ること。 |"},
  {"id": "http429", "term": "429 Too Many Requests", "match": ["429"], "ref": "#s5-3", "refLabel": "5.3節", "short": "回数の制限を超えたときのステータス。<code>Retry-After</code> で、何秒後に試し直せばよいかを知らせる。 |"},
  {"id": "fixedwindow", "term": "固定の窓", "en": "fixed window", "match": ["固定の窓"], "ref": "#s5-3", "refLabel": "5.3節", "short": "時間を決まった長さの区切り（窓）に分けて数える方法。窓の境目をまたぐと、短い間に上限の2倍まで通る。 |"},
  {"id": "corspkg", "term": "cors", "match": ["cors("], "ref": "#s6-1", "refLabel": "6.1節", "short": "CORS のヘッダ（<code>Access-Control-Allow-Origin</code> など）とプリフライトの応答を、まとめて書くミドルウェア。 |"},
  {"id": "morgan", "term": "morgan", "match": ["morgan"], "ref": "#s6-2", "refLabel": "6.2節", "short": "アクセスログを1行ずつ書くミドルウェア。 |"},
  {"id": "expsession", "term": "express-session", "match": ["express-session"], "ref": "#s6-3", "refLabel": "6.3節", "short": "セッションの ID を Cookie に入れ、中身をサーバ側の保存場所に置くミドルウェア（第22章の <code>withSession</code> にあたる）。 |"},
  {"id": "memorystore", "term": "MemoryStore", "match": ["MemoryStore"], "ref": "#s6-3", "refLabel": "6.3節", "short": "express-session の既定の保存場所。サーバのメモリなので、止めると消え、台の間で共有できない。本番では使わない。 |"},
  {"id": "blueprint", "term": "Blueprint", "match": ["Blueprint"], "ref": "#s7", "refLabel": "7節", "short": "Flask で、ルートをまとめて別のファイルに分ける仕組み。Express では <code>express.Router</code>。 |"},
  {"id": "exprouter", "term": "express.Router", "match": ["express.Router"], "ref": "#s7", "refLabel": "7節", "short": "ルートとミドルウェアの小さな列を作り、<code>app.use('/api', router)</code> で付ける。 |"}
];

Course.init({ key: 'ch24', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */
/* 5.3節 回数の制限: 練習問題5の解答をそのまま使う */
// 練習問題5の模範解答: 固定の窓（fixed window）で回数を数える
// 1台のサーバのメモリに数えるので、サーバが複数台あると、台ごとに別々に数えることになる。
// 共有するなら Redis などに置く（第6部 第34章）。

/**
 * @param {{ windowMs?: number, limit?: number, key?: (req) => string, now?: () => number }} [options]
 */
function rateLimit({ windowMs = 60_000, limit = 60, key = (req) => req.ip, now = Date.now } = {}) {
  // 追加: 設定の間違いは、作る時点で見つける
  if (!Number.isInteger(limit) || limit <= 0) throw new TypeError('limit は正の整数にしてください');
  if (!Number.isInteger(windowMs) || windowMs <= 0) throw new TypeError('windowMs は正の整数（ミリ秒）にしてください');

  const hits = new Map(); // key → { count, resetAt }
  let nextPrune = 0;

  // 追加: 終わった窓の記録を消す。毎回すべてを見ると重いので、窓の長さに1回だけ
  function prune(t) {
    if (t < nextPrune) return;
    nextPrune = t + windowMs;
    for (const [k, v] of hits) if (v.resetAt <= t) hits.delete(k);
  }

  function middleware(req, res, next) {
    if (req.method === 'OPTIONS') return next(); // 追加: プリフライトはブラウザが自動で送るもの。数えない
    const t = now();
    prune(t);

    const k = String(key(req) ?? 'unknown');
    let entry = hits.get(k);
    if (!entry || entry.resetAt <= t) {
      entry = { count: 0, resetAt: t + windowMs };
      hits.set(k, entry);
    }
    entry.count += 1;

    const resetSec = Math.ceil((entry.resetAt - t) / 1000);
    // 名前は IETF の RateLimit ヘッダの案（draft-ietf-httpapi-ratelimit-headers）の古い形。
    // 執筆時点では標準になっていないので、使う側と決めごとにしておく
    res.set('RateLimit-Limit', String(limit));
    res.set('RateLimit-Remaining', String(Math.max(0, limit - entry.count)));
    res.set('RateLimit-Reset', String(resetSec));

    if (entry.count > limit) {
      res.set('Retry-After', String(resetSec)); // 429 には、いつ試し直せばよいかを付ける（RFC 6585）
      return res.status(429).json({ error: 'too_many_requests', message: `${resetSec} 秒後に試してください` });
    }
    next();
  }
  middleware.size = () => hits.size;
  return middleware;
}
(() => {
  const root = $('#rl-lab');
  if (!root) return;
  let t = 0;
  let mw;
  const log = $('#rl-log', root);
  function reset() {
    t = 0;
    mw = rateLimit({ windowMs: 30_000, limit: 3, now: () => t });
    log.innerHTML = '';
    $('#rl-now', root).textContent = '0';
  }
  function send(ip) {
    const headers = {};
    let status = 200;
    let body = null;
    let passed = false;
    const res = {
      set(k, v) { headers[k] = v; return this; },
      status(s) { status = s; return this; },
      json(v) { body = v; return this; },
    };
    mw({ method: 'GET', ip }, res, () => { passed = true; });
    const who = ip === '192.0.2.1' ? 'alice' : 'bob';
    const h = Object.entries(headers).map(([k, v]) => `${k}: ${v}`).join('、');
    const li = document.createElement('li');
    if (status === 429) li.className = 'ng';
    li.innerHTML = `${t / 1000} 秒 ${who}: <b>${passed ? '200（next でハンドラへ）' : status}</b> ${esc(h)}${body ? `<br><code>${esc(JSON.stringify(body))}</code>` : ''}`;
    log.prepend(li);
  }
  $$('[data-ip]', root).forEach((b) => b.addEventListener('click', () => send(b.dataset.ip)));
  $('[data-tick]', root).addEventListener('click', () => {
    t += 10_000;
    $('#rl-now', root).textContent = String(t / 1000);
  });
  $('[data-reset]', root).addEventListener('click', reset);
  reset();
})();
})();
