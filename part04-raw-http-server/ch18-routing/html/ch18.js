/* 第18章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch18/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1": {"label": "2節 node tasks-if.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node tasks-if.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl http://127.0.0.1:9183/api/tasks"], [0, "w", 250], [0, "o", "[{\"id\":1,\"title\":\"牛乳を買う\"},{\"id\":2,\"title\":\"第18章を読む\"}]"], [0, "$", "curl http://127.0.0.1:9183/api/tasks/2"], [0, "w", 250], [0, "o", "{\"id\":2,\"title\":\"第18章を読む\"}"], [0, "$", "curl -i -X DELETE http://127.0.0.1:9183/api/tasks/2"], [0, "w", 250], [0, "o", "HTTP/1.1 404 Not Found"], [0, "o", "..."]]},
  "te-s3-1-1": {"label": "3.1節 node parse-url.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node parse-url.mjs"], [0, "w", 250], [0, "o", "/api/tasks?page=2&tag=js&tag=node"], [0, "o", "  pathname: /api/tasks"], [0, "o", "  page    : 2"], [0, "o", "  tag     : [ 'js', 'node' ]"], [0, "o", "  q       : null"], [0, "o", "/a/b/../c"], [0, "o", "  pathname: /a/c"], [0, "o", "  ..."], [0, "o", "/search?q=a+b&page="], [0, "o", "  pathname: /search"], [0, "o", "  page    :"], [0, "o", "  tag     : []"], [0, "o", "  q       : a b"], [0, "o", "//evil.example/admin"], [0, "o", "  pathname: //evil.example/admin"], [0, "o", "  ..."]]},
  "te-s3-1-2": {"label": "3.1節 node samples/url-parts.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/url-parts.mjs"], [0, "w", 250], [0, "o", "--- new URL(req.url, base) と new URL(base + req.url)"], [0, "o", "\"/users/42?tab=posts#top\""], [0, "o", "  URL(req.url, base): host=localhost pathname=/users/42 search=?tab=posts"], [0, "o", "\"/a/b/../c/./d\""], [0, "o", "  URL(req.url, base): host=localhost pathname=/a/c/d search="], [0, "o", "\"/%2e%2e/%2e%2e/etc/passwd\""], [0, "o", "  URL(req.url, base): host=localhost pathname=/etc/passwd search="], [0, "o", "\"/files/a%2Fb.txt\""], [0, "o", "  URL(req.url, base): host=localhost pathname=/files/a%2Fb.txt search="], [0, "o", "\"//evil.example/admin\""], [0, "o", "  URL(req.url, base): host=evil.example pathname=/admin search="], [0, "h", "  URL(base + req.url): host=localhost pathname=//evil.example/admin search="], [0, "n", "違う"], [0, "o", "..."]]},
  "te-s4-1": {"label": "4節 node routes-table.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node routes-table.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl http://127.0.0.1:9183/hello"], [0, "w", 250], [0, "o", "こんにちは"], [0, "$", "curl -i -X POST http://127.0.0.1:9183/hello"], [0, "w", 250], [0, "o", "HTTP/1.1 405 Method Not Allowed"], [0, "o", "Content-Type: text/plain; charset=utf-8"], [0, "o", "Allow: GET"], [0, "o", "..."], [0, "$", "curl -i http://127.0.0.1:9183/nai"], [0, "w", 250], [0, "o", "HTTP/1.1 404 Not Found"], [0, "o", "..."]]},
  "te-s4-2": {"label": "4節 node samples/router-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/router-demo.mjs"], [0, "w", 250], [0, "$", "curl -i -X PUT http://127.0.0.1:9181/api/tasks/1"], [0, "w", 250], [0, "o", "HTTP/1.1 405 Method Not Allowed"], [0, "o", "Content-Type: application/json; charset=utf-8"], [0, "o", "Allow: GET, DELETE"], [0, "o", "..."], [0, "o", "{\"error\":\"このメソッドは使えません\",\"requestId\":\"ccd9a8bc-...\"}"]]},
  "te-s8-1": {"label": "8節 node samples/urlpattern-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/urlpattern-demo.mjs"], [0, "w", 250], [0, "o", "new URLPattern({ pathname: '/users/:id' })"], [0, "o", "  /users/42      → {\"id\":\"42\"}"], [0, "o", "  /users/42/     → null"], [0, "o", "  /users         → null"], [0, "o", "  /users/a%2Fb   → {\"id\":\"a%2Fb\"}"], [0, "o", "new URLPattern({ pathname: '/tasks/:id(\\\\d+)' })"], [0, "o", "  /tasks/7       → true"], [0, "o", "  /tasks/abc     → false"], [0, "o", "..."], [0, "o", "/tags/%E6%97%A5%E6%9C%AC → {\"name\":\"%E6%97%A5%E6%9C%AC\"} → decodeURIComponent で 日本"]]},
  "te-s10-1": {"label": "10節 node mw.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node mw.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -i http://127.0.0.1:9183/"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "X-Powered-By: my-own-server"], [0, "o", "..."], [0, "o", ""], [0, "o", "ハンドラの返事です"]]},
  "te-s10-2": {"label": "10節 node samples/middleware-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/middleware-demo.mjs"], [0, "w", 250], [0, "$", "curl -i http://127.0.0.1:9182/private"], [0, "w", 250], [0, "n", "401"], [0, "$", "curl -H 'Authorization: Bearer demo' http://127.0.0.1:9182/private"], [0, "w", 250], [0, "o", "demo さんの秘密のページ"]]},
  "ex-ex1-1": {"label": "問題1 node --test split-path.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test split-path.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 7"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test find-route.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test find-route.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 7"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node --test read-query.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test read-query.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "so-ex4-1": {"label": "問題4 node predict-url.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node predict-url.mjs"], [0, "w", 250], [0, "o", " 1: \"/users/42\""], [0, "o", " 2: \"?tab=posts\""], [0, "o", " 3: \"a b\""], [0, "o", " 4: \"a+b\""], [0, "o", " 5: \"js\""], [0, "o", " 6: [\"js\",\"node\"]"], [0, "o", " 7: \"\""], [0, "o", " 8: null"], [0, "o", " 9: \"/a/c/d\""], [0, "o", "10: \"/etc/passwd\""], [0, "o", "11: \"/files/a%2Fb\""], [0, "o", "12: \"/%E6%97%A5%E6%9C%AC%E8%AA%9E\""], [0, "o", "13: \"/admin\""], [0, "o", "14: \"evil.example\""], [0, "o", "15: \"//evil.example/admin\""]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "routing", "term": "ルーティング", "en": "routing", "match": ["ルーティング"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "メソッドとパスを見て、どのハンドラを呼ぶかを選ぶこと。"},
  {"id": "decorator", "term": "デコレータ", "en": "decorator", "match": ["デコレータ"], "ref": "#s1", "refLabel": "1節", "short": "Python の <code>@名前</code> の書き方。関数に「印」や処理を付け足す。Flask の <code>@app.route</code> は、関数を URL の規則に結びつける。"},
  {"id": "pathname", "term": "pathname", "match": ["pathname"], "ref": "#s3-1", "refLabel": "3.1節", "short": "URL のうち、ホストの後ろから <code>?</code> の前まで（<code>/api/tasks/3</code>）。"},
  {"id": "searchparams", "term": "searchParams", "en": "URLSearchParams", "match": ["searchParams"], "ref": "#s3-1", "refLabel": "3.1節", "short": "URL の <code>?</code> の後ろ（クエリ）を読む道具。<code>get</code> は最初の1つ、<code>getAll</code> は全部を返す。"},
  {"id": "schemerel", "term": "スキーム相対 URL", "en": "scheme-relative URL", "match": ["スキーム相対 URL"], "ref": "#s3-2", "refLabel": "3.2節", "short": "<code>//</code> で始まる URL。<code>https:</code> などを省いた形で、<code>//</code> の後ろはホストとして読まれる。"},
  {"id": "segment", "term": "セグメント", "en": "segment", "match": ["セグメント"], "ref": "#s3-5", "refLabel": "3.5節", "short": "パスを <code>/</code> で区切った1つ1つ（<code>/api/tasks/3</code> なら <code>api</code>・<code>tasks</code>・<code>3</code>）。"},
  {"id": "uridecode", "term": "decodeURIComponent", "match": ["decodeURIComponent"], "ref": "#s3-5", "refLabel": "3.5節", "short": "<code>%E3%81%82</code> のような <code>%xx</code> を元の文字に戻す関数。形が壊れていると URIError を投げる。"},
  {"id": "urierror", "term": "URIError", "match": ["URIError"], "ref": "#s3-5", "refLabel": "3.5節", "short": "<code>%xx</code> の形が正しくないときに、<code>decodeURIComponent</code> が投げる例外。サーバは 400 にする。"},
  {"id": "param", "term": "パラメータ", "en": "path parameter", "match": ["パラメータ"], "ref": "#s4", "refLabel": "4節", "short": "パターンの <code>:id</code> の所。実際のパスのその位置の文字が、<code>params.id</code> に入る。"},
  {"id": "regexesc", "term": "エスケープ（正規表現）", "en": "escape", "match": ["パターンの文字はエスケープ"], "ref": "#s4", "refLabel": "4節", "short": "正規表現で特別な意味を持つ文字（<code>.</code>・<code>*</code> など）の前に <code>\\</code> を付け、ただの文字として扱わせること。"},
  {"id": "s405", "term": "405 Method Not Allowed", "match": ["405"], "ref": "#s5", "refLabel": "5節", "short": "「その URL はあるが、そのメソッドは使えない」というステータス。使えるメソッドを <code>Allow</code> ヘッダで知らせる。"},
  {"id": "allow", "term": "Allow ヘッダ", "en": "Allow", "match": ["Allow"], "ref": "#s5", "refLabel": "5節", "short": "その URL で使えるメソッドの一覧（<code>GET, HEAD, OPTIONS</code>）。405 と OPTIONS の返事に付ける。"},
  {"id": "options", "term": "OPTIONS", "match": ["OPTIONS"], "ref": "#s5", "refLabel": "5節", "short": "「この URL では何ができるか」を聞くメソッド。CORS のプリフライトでブラウザも送る。"},
  {"id": "preflight", "term": "プリフライト", "en": "preflight request", "match": ["プリフライト"], "ref": "#s5", "refLabel": "5節", "short": "別のオリジンへの特別なリクエストの前に、ブラウザが OPTIONS で「送ってよいか」を確かめること（第2部 第9章）。"},
  {"id": "s308", "term": "308 Permanent Redirect", "match": ["308"], "ref": "#s7", "refLabel": "7節", "short": "「ずっと別の URL にある」というリダイレクト。メソッドとボディをそのままにして、送り直させる。"},
  {"id": "openredirect", "term": "オープンリダイレクト", "en": "open redirect", "match": ["オープンリダイレクト"], "ref": "#s7", "refLabel": "7節", "short": "外から来た値で Location を作ってしまい、利用者を別のサイトへ送れてしまう問題（第2部 第9章）。"},
  {"id": "urlpattern", "term": "URLPattern", "match": ["URLPattern"], "ref": "#s8", "refLabel": "8節", "short": "ブラウザと Node.js に組み込まれた、URL のパターンを照らし合わせる道具。<code>:id(\\d+)</code> のように形も絞れる。"},
  {"id": "middleware", "term": "ミドルウェア", "en": "middleware", "match": ["ミドルウェア"], "mark": false, "ref": "#s10", "refLabel": "10節", "short": "多くのルートに共通の処理（ログ・ヘッダ・ログインの確認など）を、ハンドラの前後に挟む関数。<code>next()</code> で次へ進む。"},
  {"id": "compose", "term": "compose", "match": ["compose"], "ref": "#s10", "refLabel": "10節", "short": "ミドルウェアの並びを、1つの関数にまとめること。<code>await next()</code> の前後に書いた処理が、玉ねぎの皮のように外側から順に動く。"}
];

Course.init({ key: 'ch18', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */
/* 3節 req.url を URL で分解する（ブラウザの URL は Node.js と同じ WHATWG URL） */
(() => {
  const root = $('#url-lab');
  if (!root) return;
  const input = $('#url-in', root);
  function row(k, v) { return `<span>${k}</span><code>${esc(v)}</code>`; }
  function draw() {
    const raw = input.value;
    const out = [];
    try {
      const a = new URL(raw, 'http://localhost');
      out.push(`<div class="lab-h">new URL(req.url, 'http://localhost')（第17章の読み方）</div><div class="kv">${row('host', a.host)}${row('pathname', a.pathname)}${row('search', a.search)}</div>`);
    } catch (err) {
      out.push(`<div class="lab-h">new URL(req.url, 'http://localhost')</div><p class="fig-note">例外 ${esc(err.name)}</p>`);
    }
    if (!raw.startsWith('/')) {
      out.push(`<div class="lab-h">この章の読み方</div><p class="fig-note"><b>400</b>（<code>/</code> で始まらないので、読まない）</p>`);
    } else {
      const b = new URL(`http://localhost${raw}`);
      const params = [...b.searchParams].map(([k, v]) => `${k} = ${JSON.stringify(v)}`).join('\n') || '（無し）';
      const segs = b.pathname.split('/').slice(1).map((s) => {
        try { return `${JSON.stringify(s)} → ${JSON.stringify(decodeURIComponent(s))}`; } catch (err) { return `${JSON.stringify(s)} → URIError（400 にする）`; }
      }).join('\n');
      out.push(`<div class="lab-h">new URL(\`http://localhost\${req.url}\`)（この章の読み方）</div><div class="kv">${row('host', b.host)}${row('pathname', b.pathname)}</div>
<div class="lab-h">セグメントごとに decodeURIComponent</div><pre class="wire">${esc(segs)}</pre>
<div class="lab-h">searchParams の中身</div><pre class="wire">${esc(params)}</pre>`);
    }
    $('#url-out', root).innerHTML = out.join('');
    $$('[data-u]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.u === raw)));
  }
  input.addEventListener('input', draw);
  for (const x of $$('[data-u]', root)) x.addEventListener('click', () => { input.value = x.dataset.u; draw(); });
  draw();
})();

/* 4〜7節 ルートを選ぶ（練習問題6の解答の Router をそのまま使う） */
// 練習問題5 解答例: ハンドラを包んで、エラー・リクエスト ID・アクセスログをまとめて扱う

// 客に見せてよいエラー（400 番台）。メッセージをそのまま返す
class HttpError extends Error {
  constructor(status, message, { headers = {} } = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.headers = headers;
  }
}

const ID_RE = /^[A-Za-z0-9-]{1,64}$/;

function sendError(res, status, message, requestId, headers = {}) {
  const body = JSON.stringify({ error: message, requestId });
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...headers,
  });
  res.end(body);
}

/**
 * @param {(req, res) => unknown} handler
 * @param {{ logger?: { info: Function, error: Function }, now?: () => number }} [options]
 * @returns {(req, res) => Promise<void>} http.createServer に渡す関数
 */
function createApp(handler, { logger = console, now = () => performance.now() } = {}) {
  return async (req, res) => {
    const start = now();
    // 客が付けてきた ID は、形が正しいときだけ使う（ログに変な文字を書かせない）
    const incoming = req.headers['x-request-id'];
    const id = typeof incoming === 'string' && ID_RE.test(incoming) ? incoming : crypto.randomUUID();
    req.id = id;
    res.setHeader('X-Request-Id', id);

    // close は、終わりまで返せたときも、客が先に切ったときも、必ず1回来る
    res.once('close', () => {
      const ms = Math.round(now() - start);
      const status = res.writableFinished ? res.statusCode : 'aborted';
      logger.info(`${req.method} ${req.url} ${status} ${ms}ms ${id}`);
    });

    try {
      await handler(req, res);
    } catch (err) {
      const isClient = err instanceof HttpError && err.status >= 400 && err.status < 500;
      if (!isClient) logger.error(`[${id}] ${req.method} ${req.url}`, err);
      if (res.headersSent) {
        res.destroy(); // 途中まで返してしまった。切って、失敗したことを客に伝える
        return;
      }
      if (isClient) sendError(res, err.status, err.message, id, err.headers);
      else sendError(res, 500, 'Internal Server Error', id); // 中身（スタックなど）は見せない
    }
  };
}
// 練習問題5 解答例: パスのパターン（/users/:id など）と、実際のパスを照らし合わせる
//
// パターンの書き方:
//   /users        ふつうの文字（静的なセグメント）
//   /users/:id    ":名前" は 1つのセグメント（/ を含まない、空でない）にあてはまる
//   /files/*      "*" は最後にだけ書ける。残り全部（/ を含んでよい。空でもよい）にあてはまる

const NAME_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** パターンを、セグメントの配列に分ける。書き方が間違っていたら TypeError */
function parsePattern(pattern) {
  if (typeof pattern !== 'string' || !pattern.startsWith('/')) {
    throw new TypeError(`パターンは / で始めてください: ${pattern}`);
  }
  if (pattern === '/') return [];
  const segments = pattern.slice(1).split('/');
  return segments.map((s, i) => {
    if (s === '') throw new TypeError(`空のセグメントがあります（// や、最後の /）: ${pattern}`);
    if (s === '*') {
      if (i !== segments.length - 1) throw new TypeError(`* は最後にだけ書けます: ${pattern}`);
      return { type: 'rest' };
    }
    if (s.startsWith(':')) {
      const name = s.slice(1);
      if (!NAME_RE.test(name)) throw new TypeError(`パラメータの名前が正しくありません: ${s}`);
      return { type: 'param', name };
    }
    return { type: 'static', value: s };
  });
}

/**
 * pathname（URL の pathname。%xx のままのもの）がパターンにあてはまれば、パラメータのオブジェクトを返す。
 * あてはまらなければ null。%xx の形が壊れていたら URIError を投げる
 */
function matchPath(pattern, pathname) {
  const segments = typeof pattern === 'string' ? parsePattern(pattern) : pattern;
  // 先に / で分けてから、セグメントごとに %xx を戻す。
  // 先に戻すと、%2F（/ そのもの）が区切りに見えてしまう
  const parts = pathname === '/' ? [] : pathname.slice(1).split('/');
  const params = Object.create(null); // __proto__ などの名前でも安全なように、プロトタイプの無いオブジェクト

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (seg.type === 'rest') {
      if (parts.length <= i) return null; // /files/* は /files にはあてはまらない（/files/ にはあてはまる）
      params['*'] = parts.slice(i).map(decodeURIComponent).join('/');
      return params;
    }
    const part = parts[i];
    if (part === undefined || part === '') return null; // 足りない、または // のような空のセグメント
    const value = decodeURIComponent(part); // 壊れた %xx なら URIError
    if (seg.type === 'static') {
      if (value !== seg.value) return null;
    } else {
      params[seg.name] = value;
    }
  }
  return parts.length === segments.length ? params : null;
}

const RANK = { static: 0, param: 1, rest: 2 };

/**
 * どちらのパターンが「より具体的」か。sort に渡すと、具体的なものが先に並ぶ。
 * 前のセグメントから比べて、静的 → パラメータ → * の順。全部同じなら、長い方が先
 */
function comparePatterns(a, b) {
  const sa = typeof a === 'string' ? parsePattern(a) : a;
  const sb = typeof b === 'string' ? parsePattern(b) : b;
  for (let i = 0; i < Math.min(sa.length, sb.length); i++) {
    const d = RANK[sa[i].type] - RANK[sb[i].type];
    if (d !== 0) return d;
  }
  return sb.length - sa.length;
}
// 練習問題6 解答例: メソッドとパスで、ハンドラを選ぶ Router
// 第19章からも、この Router を使います

// Allow ヘッダに並べる順番
const ORDER = ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'];

class Router {
  #routes = [];

  /** ルートを1つ登録する。handler は (req, res, params) で呼ばれる */
  add(method, pattern, handler) {
    const route = { method: method.toUpperCase(), pattern, segments: parsePattern(pattern), handler };
    this.#routes.push(route);
    // 登録した順ではなく、具体的なものが先になるように並べ直す（sort は安定なので、同じなら登録順）
    this.#routes.sort((a, b) => comparePatterns(a.segments, b.segments));
    return this;
  }
  get(pattern, handler) { return this.add('GET', pattern, handler); }
  post(pattern, handler) { return this.add('POST', pattern, handler); }
  put(pattern, handler) { return this.add('PUT', pattern, handler); }
  patch(pattern, handler) { return this.add('PATCH', pattern, handler); }
  delete(pattern, handler) { return this.add('DELETE', pattern, handler); }

  /** pathname にあてはまるルートを、[route, params] の配列で返す（具体的な順） */
  #matchAll(pathname) {
    const found = [];
    for (const route of this.#routes) {
      let params;
      try {
        params = matchPath(route.segments, pathname);
      } catch (err) {
        if (err instanceof URIError) throw new HttpError(400, 'URL の %xx の形が正しくありません');
        throw err;
      }
      if (params) found.push([route, params]);
    }
    return found;
  }

  /** http.createServer（または createApp）に渡す関数 */
  handle = async (req, res) => {
    // req.url は、ふつうは "/" で始まる。"//evil.com/x" や "http://..." や "*" も届くことがある
    if (!req.url.startsWith('/')) throw new HttpError(400, 'リクエストの対象が正しくありません');
    // new URL(req.url, base) だと "//evil.com/x" が別のホストとして読まれるので、文字列をつないでから読む
    const url = new URL(`http://localhost${req.url}`);
    req.pathname = url.pathname;
    req.query = url.searchParams;

    const matched = this.#matchAll(url.pathname);
    if (matched.length === 0) {
      // 最後の / の有る無しだけが違うなら、正しい方へ 308 で案内する
      const alt = url.pathname.endsWith('/') ? url.pathname.slice(0, -1) : `${url.pathname}/`;
      // "//evil.com" のような Location は、別のサイトへのリダイレクトになるので使わない
      if (alt !== '' && !alt.startsWith('//') && this.#matchAll(alt).length > 0) {
        res.writeHead(308, { Location: alt + url.search, 'Content-Length': 0 });
        res.end();
        return;
      }
      throw new HttpError(404, 'ありません');
    }

    const method = req.method;
    const pick = (m) => matched.find(([route]) => route.method === m);
    let hit = pick(method);
    if (!hit && method === 'HEAD') hit = pick('GET'); // HEAD は GET と同じハンドラで答える（本文は Node.js が捨てる）

    if (!hit) {
      const methods = new Set(matched.map(([route]) => route.method));
      if (methods.has('GET')) methods.add('HEAD');
      methods.add('OPTIONS');
      const allow = ORDER.filter((m) => methods.has(m)).join(', ');
      if (method === 'OPTIONS') {
        res.writeHead(204, { Allow: allow });
        res.end();
        return;
      }
      throw new HttpError(405, 'このメソッドは使えません', { headers: { Allow: allow } });
    }

    const [route, params] = hit;
    req.params = params;
    await route.handler(req, res, params);
  };
}

(() => {
  const root = $('#router-lab');
  if (!root) return;
  const router = new Router();
  const ok = (name) => (req, res, params) => { res.result = { name, params }; };
  router.get('/api/tasks', ok('一覧'));
  router.post('/api/tasks', ok('作る'));
  router.get('/api/tasks/new', ok('新しいタスクのフォーム'));
  router.get('/api/tasks/:id', ok('1つ'));
  router.patch('/api/tasks/:id', ok('直す'));
  router.delete('/api/tasks/:id', ok('消す'));
  router.get('/files/*', ok('ファイル'));
  const method = $('#rt-method', root);
  const input = $('#rt-url', root);
  async function draw() {
    const req = { method: method.value, url: input.value, headers: {} };
    const res = { head: null, writeHead(status, headers) { this.head = { status, headers }; }, end() {} };
    let html;
    try {
      await router.handle(req, res);
      if (res.result) {
        html = `<b>200 など（ハンドラ「${esc(res.result.name)}」が呼ばれる）</b>params: <code>${esc(JSON.stringify(res.result.params))}</code>`;
      } else {
        const h = Object.entries(res.head.headers).map(([k, v]) => `${k}: ${v}`).join('、');
        html = `<b>${res.head.status}</b>${esc(h)}（ハンドラは呼ばれない）`;
      }
    } catch (err) {
      if (err instanceof HttpError) {
        const h = Object.entries(err.headers).map(([k, v]) => `${k}: ${v}`).join('、');
        html = `<b class="bad">${err.status}</b>HttpError「${esc(err.message)}」${h ? `、${esc(h)}` : ''}（createApp が返事にする）`;
      } else {
        html = `<b class="bad">500</b>${esc(String(err))}`;
      }
    }
    $('#rt-out', root).innerHTML = html;
    $$('[data-r]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.r === `${method.value} ${input.value}`)));
  }
  method.addEventListener('change', draw);
  input.addEventListener('input', draw);
  for (const x of $$('[data-r]', root)) x.addEventListener('click', () => {
    const [m, u] = x.dataset.r.split(' ');
    method.value = m; input.value = u; draw();
  });
  draw();
})();
})();
