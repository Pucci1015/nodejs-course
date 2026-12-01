/* 第17章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch17/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1": {"label": "2節 node hello.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node hello.mjs"], [0, "w", 250], [0, "o", "http://127.0.0.1:9170/ で待っています（Ctrl+C で止める）"]]},
  "te-s2-2": {"label": "2節 curl -i 'http://127.0.0.1:9170/hello?x=1'", "panes": ["ターミナル"], "steps": [[0, "$", "curl -i 'http://127.0.0.1:9170/hello?x=1'"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Content-Type: text/plain; charset=utf-8"], [0, "o", "Date: Wed, 04 Nov 2026 18:21:14 GMT"], [0, "o", "Connection: keep-alive"], [0, "o", "Keep-Alive: timeout=5"], [0, "o", "Content-Length: 64"], [0, "o", ""], [0, "o", "こんにちは。あなたが開いたのは /hello?x=1 です"]]},
  "te-s2-2-1": {"label": "2.2節 node hello.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node hello.mjs"], [0, "w", 250], [0, "n", "1つ目が動いているときに、別のターミナルでもう1つ"], [0, "o", "node:events:505"], [0, "e", "    throw er; // Unhandled 'error' event"], [0, "o", "    ^"], [0, "o", ""], [0, "o", "Error: listen EADDRINUSE: address already in use 127.0.0.1:9170"]]},
  "te-s3-1": {"label": "3節 node events.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node events.mjs"], [0, "w", 250], [0, "o", "http://127.0.0.1:9179/ で待っています（Ctrl+C で止める）"], [0, "o", "# 別のターミナルで"], [0, "$", "curl -s http://127.0.0.1:9179/a"], [0, "w", 250], [0, "o", "ok"]]},
  "te-s4-1-1": {"label": "4.1節 node samples/response-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/response-demo.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -i http://127.0.0.1:9172/auto"], [0, "w", 250], [0, "n", "setHeader + end(本文)"], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Content-Type: text/plain; charset=utf-8"], [0, "o", "Content-Length: 55"], [0, "o", "..."], [0, "$", "curl -i http://127.0.0.1:9172/chunked"], [0, "w", 250], [0, "n", "write を2回"], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Content-Type: text/plain; charset=utf-8"], [0, "o", "Transfer-Encoding: chunked"], [0, "o", "..."], [0, "$", "curl -i http://127.0.0.1:9172/late"], [0, "w", 250], [0, "n", "write の後に setHeader"], [0, "o", "..."], [0, "o", "先に本文を書いた"], [0, "o", "ヘッダを足せなかった: ERR_HTTP_HEADERS_SENT"]]},
  "te-s4-1-2": {"label": "4.1節 node respond.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node respond.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -i http://127.0.0.1:9179/text"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Content-Type: text/plain; charset=utf-8"], [0, "o", "Content-Length: 16"], [0, "o", "..."], [0, "o", ""], [0, "o", "こんにちは"], [0, "$", "curl -i http://127.0.0.1:9179/json"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Content-Type: application/json; charset=utf-8"], [0, "o", "Content-Length: 63"], [0, "o", "..."], [0, "o", ""], [0, "o", "{\"message\":\"こんにちは\",\"time\":\"2026-11-09T18:21:08.495Z\"}"], [0, "$", "curl -i http://127.0.0.1:9179/nai"], [0, "w", 250], [0, "o", "HTTP/1.1 404 Not Found"], [0, "o", "..."]]},
  "te-s5-1-1": {"label": "5.1節 node samples/crash-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/crash-demo.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl http://127.0.0.1:9173/throw"], [0, "w", 250], [0, "o", "curl: (52) Empty reply from server"], [0, "$", "curl http://127.0.0.1:9173/ok"], [0, "w", 250], [0, "o", "curl: (7) Failed to connect to 127.0.0.1 port 9173 ..."]]},
  "te-s5-2-1": {"label": "5.2節 node safe-server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node safe-server.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -i http://127.0.0.1:9179/boom"], [0, "w", 250], [0, "o", "HTTP/1.1 500 Internal Server Error"], [0, "o", "..."], [0, "o", ""], [0, "o", "サーバの中でエラーが起きました"], [0, "$", "curl http://127.0.0.1:9179/"], [0, "w", 250], [0, "o", "ok"]]},
  "te-s7-1-1": {"label": "7.1節 node stop-server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node stop-server.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで（打ったら、2秒以内にサーバのターミナルで Ctrl+C）"], [0, "$", "curl http://127.0.0.1:9179/slow"], [0, "w", 250], [0, "o", "/slow を返しました"]]},
  "te-s7-2-1": {"label": "7.2節 node samples/shutdown-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/shutdown-demo.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -s http://127.0.0.1:9174/slow"], [0, "w", 250], [0, "o", "# すぐに、サーバのターミナルで Ctrl+C"], [0, "o", "SIGINT を受け取りました。新しい接続を受け付けるのをやめて、処理中のリクエストを待ちます"], [0, "o", "すべての接続が閉じました。終わります"]]},
  "te-s8-1": {"label": "8節 node samples/timeout-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/timeout-demo.mjs"], [0, "w", 250], [0, "o", "既定の値: headersTimeout=60000 requestTimeout=300000 keepAliveTimeout=5000"], [0, "o", "1. ヘッダを 1 文字ずつ、300ms おきに送る客"], [0, "o", " 2408ms 客: 受け取った \"HTTP/1.1 408 Request Timeout\""], [0, "o", " 2410ms 客: 接続が閉じられた（送れたのは 8 文字）"], [0, "o", "2. ふつうの客が1回リクエストして、そのまま接続を開けておく"], [0, "o", " 4416ms 客: 2006ms 後に、サーバが keep-alive の接続を閉じた"]]},
  "ex-ex1-1": {"label": "問題1 node --test greeting.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test greeting.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test counter.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test counter.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node --test safe.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test safe.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex4-1": {"label": "問題4 node predict-run.mjs 1", "panes": ["ターミナル"], "steps": [[0, "$", "node predict-run.mjs 1"], [0, "w", 250], [0, "o", "===== 1（GET）"], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "..."]]},
  "ex-ex7-1": {"label": "問題7 bash check-server.sh", "panes": ["ターミナル"], "steps": [[0, "$", "bash check-server.sh"], [0, "w", 250], [0, "e", "[NG] 1. / の Content-Type に charset=utf-8 がある"], [0, "o", "..."], [0, "o", "9 件失敗しました"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "framework", "term": "フレームワーク", "en": "framework", "match": ["フレームワーク"], "ref": "#s1-1", "refLabel": "1.1節", "short": "アプリを作るときの土台になるライブラリ。決まった形でコードを書くと、受け付け・振り分け・返事などを肩代わりしてくれる。"},
  {"id": "wsgi", "term": "WSGI", "en": "Web Server Gateway Interface", "match": ["WSGI"], "ref": "#s1-1", "refLabel": "1.1節", "short": "Python の Web サーバと Flask などのアプリをつなぐ決まり。サーバが受け取ったリクエストを、決まった形の関数呼び出しにしてアプリに渡す。"},
  {"id": "werkzeug", "term": "Werkzeug", "match": ["Werkzeug"], "ref": "#s1-1", "refLabel": "1.1節", "short": "Flask が中で使っているライブラリ。HTTP のバイト列を読み解き、request オブジェクトや開発用サーバを用意する。"},
  {"id": "handler", "term": "ハンドラ", "en": "handler", "match": ["ハンドラ"], "mark": false, "ref": "#s1-2", "refLabel": "1.2節", "short": "リクエストが来るたびに呼ばれる関数。<code>(req, res)</code> を受け取り、<code>res</code> で返事を書く。"},
  {"id": "revproxy", "term": "リバースプロキシ", "en": "reverse proxy", "match": ["リバースプロキシ"], "ref": "#s1-2", "refLabel": "1.2節", "short": "客とアプリの間に立つ別のサーバ。HTTPS・静的ファイル・時間の制限などを受け持ち、リクエストをアプリへ中継する（第12部）。"},
  {"id": "loopback", "term": "127.0.0.1", "en": "loopback address", "match": ["127.0.0.1"], "ref": "#s2-1", "refLabel": "2.1節", "short": "自分の Mac の中だけを指すアドレス。ここで待つサーバには、ほかの機械から繋がらない。"},
  {"id": "eaddrinuse", "term": "EADDRINUSE", "match": ["EADDRINUSE"], "ref": "#s2-2", "refLabel": "2.2節", "short": "「そのアドレスとポートは、もう使われている」というエラーの code。同じポートで2つ目のサーバを起動すると出る。"},
  {"id": "watch", "term": "--watch", "match": ["--watch"], "ref": "#s2-3", "refLabel": "2.3節", "short": "ファイルを保存するたびに、node がプログラムを起動し直すオプション。Flask のリローダにあたる。"},
  {"id": "socket", "term": "ソケット", "en": "socket", "match": ["net.Socket"], "ref": "#s3", "refLabel": "3節", "short": "1つの TCP の接続を表すオブジェクト。読み書きできるストリームで、HTTP のリクエストとレスポンスはこの上を流れる。"},
  {"id": "readable", "term": "Readable ストリーム", "en": "Readable stream", "match": ["Readable"], "ref": "#s3", "refLabel": "3節", "short": "少しずつ読むデータの流れ。<code>req</code> はボディを、<code>'data'</code> のチャンクとして少しずつ届ける（第15章7節）。"},
  {"id": "keepalive", "term": "keep-alive", "match": ["keep-alive"], "ref": "#s3", "refLabel": "3節", "short": "1つの TCP の接続を、返事の後も閉じずに次のリクエストに使い回す HTTP/1.1 の仕組み。"},
  {"id": "chunked", "term": "chunked", "en": "chunked transfer encoding", "match": ["chunked"], "ref": "#s4-1", "refLabel": "4.1節", "short": "長さを先に言わずに、本文を「長さ + 中身」のかたまりに分けて送る形。最後は長さ 0 のかたまり。"},
  {"id": "headerssent", "term": "ERR_HTTP_HEADERS_SENT", "match": ["ERR_HTTP_HEADERS_SENT"], "ref": "#s4-1", "refLabel": "4.1節", "short": "「ヘッダはもう送った」というエラーの code。本文を書き始めた後に、ヘッダを足そうとすると出る。"},
  {"id": "bytelength", "term": "Buffer.byteLength", "match": ["Buffer.byteLength"], "ref": "#s4-1", "refLabel": "4.1節", "short": "文字列を UTF-8 にしたときのバイト数を数える関数。<code>Content-Length</code> には、文字数ではなくこれを使う。"},
  {"id": "writeafterend", "term": "ERR_STREAM_WRITE_AFTER_END", "match": ["ERR_STREAM_WRITE_AFTER_END"], "ref": "#s4-2", "refLabel": "4.2節", "short": "「もう終えたストリームに書こうとした」というエラーの code。<code>end</code> の後に <code>write</code>・<code>end</code> を呼ぶと、<code>'error'</code> イベントで届く。"},
  {"id": "head", "term": "HEAD", "match": ["HEAD"], "ref": "#s4-3", "refLabel": "4.3節", "short": "GET と同じヘッダだけを返し、本文を返さないメソッド。<code>curl -I</code> が送る。"},
  {"id": "uncaught", "term": "uncaughtException", "match": ["uncaughtException"], "ref": "#s5-3", "refLabel": "5.3節", "short": "誰も捕まえなかった例外のときに process に来るイベント。ここで捕まえても、プログラムの状態が壊れているかもしれないので、続けずに終わる。"},
  {"id": "graceful", "term": "安全に止める", "en": "graceful shutdown", "match": ["graceful shutdown"], "ref": "#s7-1", "refLabel": "7.1節", "short": "新しい接続を断り、処理中のリクエストを返し終えてから終わる止め方。"},
  {"id": "sigterm", "term": "SIGTERM", "match": ["SIGTERM"], "ref": "#s7-1", "refLabel": "7.1節", "short": "「止まってください」と頼むシグナル。コンテナやプロセスの管理役が、止めるときにまず送る。"},
  {"id": "sigkill", "term": "SIGKILL", "match": ["SIGKILL"], "ref": "#s7-1", "refLabel": "7.1節", "short": "プロセスを強制的に止めるシグナル。プログラムは受け取れず、後片付けもできない。"},
  {"id": "unref", "term": "unref", "match": ["unref()"], "ref": "#s7-3", "refLabel": "7.3節", "short": "タイマーに付ける「これだけが残っているなら、待たずに終わってよい」という印（第13章）。"},
  {"id": "slowloris", "term": "Slowloris", "match": ["Slowloris"], "ref": "#s8", "refLabel": "8節", "short": "ヘッダを少しずつ送り続けて接続を占め、ほかの客を受け付けられなくする攻撃の名前。時間の制限で防ぐ。"}
];

Course.init({ key: 'ch17', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
/* 4.1・4.2節 レスポンスを組み立てる（node:http の送り方の模型。res-model.js を build.py が入れる） */
/* node:http の ServerResponse の、ヘッダと本文の送り方だけを書き写した模型（第17章 4節の実験室）。
   本物の node:http と、7つの手順を4回まで並べたすべての場合（2800 通り）で、送るバイト列と各手順の結果が同じになることを確かめた */
const ResModel = (() => {
  const REASON = { 200: 'OK', 201: 'Created', 404: 'Not Found' };
  const bytes = (s) => new TextEncoder().encode(s).length;
  function create() {
    return { status: 200, headers: [], head: '', headerSent: false, ended: false, chunked: false, wire: '', events: [] };
  }
  function findHeader(r, name) { return r.headers.find((h) => h.key === name.toLowerCase()); }
  function setH(r, name, value) {
    const h = findHeader(r, name);
    if (h) { h.name = name; h.value = value; } else r.headers.push({ key: name.toLowerCase(), name, value });
  }
  function storeHeader(r, autoLength) {
    let head = `HTTP/1.1 ${r.status} ${REASON[r.status]}\r\n`;
    for (const h of r.headers) head += `${h.name}: ${h.value}\r\n`;
    head += 'Connection: keep-alive\r\nKeep-Alive: timeout=5\r\n';
    if (!findHeader(r, 'content-length') && !findHeader(r, 'transfer-encoding')) {
      if (autoLength !== undefined) head += `Content-Length: ${autoLength}\r\n`;
      else { head += 'Transfer-Encoding: chunked\r\n'; r.chunked = true; }
    }
    r.head = head + '\r\n'; // writeHead は、ここではまだ送らない（最初の write か end でまとめて送る）
    r.headerSent = true;
  }
  function flush(r) { r.wire += r.head; r.head = ''; }
  const err = (code) => { const e = new Error(code); e.code = code; return e; };
  const ACTIONS = [
    { label: 'res.statusCode = 404', run(r) { r.status = 404; } },
    { label: "res.setHeader('Content-Type', 'text/plain; charset=utf-8')", run(r) { if (r.headerSent) throw err('ERR_HTTP_HEADERS_SENT'); setH(r, 'Content-Type', 'text/plain; charset=utf-8'); } },
    { label: "res.setHeader('Content-Length', 16)", run(r) { if (r.headerSent) throw err('ERR_HTTP_HEADERS_SENT'); setH(r, 'Content-Length', 16); } },
    { label: "res.writeHead(201, { 'Content-Type': 'application/json' })", run(r) {
      if (r.headerSent) throw err('ERR_HTTP_HEADERS_SENT');
      r.status = 201; setH(r, 'Content-Type', 'application/json'); storeHeader(r);
    } },
    { label: "res.write('a')", run(r) {
      if (r.ended) { r.events.push('ERR_STREAM_WRITE_AFTER_END'); return; }
      if (!r.headerSent) storeHeader(r);
      flush(r);
      r.wire += r.chunked ? `1\r\na\r\n` : 'a';
    } },
    { label: "res.end('こんにちは\\n')", run(r) {
      if (r.ended) { r.events.push('ERR_STREAM_WRITE_AFTER_END'); return; }
      const body = 'こんにちは\n';
      if (!r.headerSent) storeHeader(r, bytes(body));
      flush(r);
      r.wire += r.chunked ? `${bytes(body).toString(16)}\r\n${body}\r\n0\r\n\r\n` : body;
      r.ended = true;
    } },
    { label: 'res.end()', run(r) {
      if (r.ended) return;
      if (!r.headerSent) storeHeader(r, 0);
      flush(r);
      if (r.chunked) r.wire += '0\r\n\r\n';
      r.ended = true;
    } },
  ];
  function step(r, i) {
    try { ACTIONS[i].run(r); return 'ok'; } catch (e) { return 'throw:' + e.code; }
  }
  return { create, ACTIONS, step };
})();
if (typeof module !== 'undefined') module.exports = ResModel;

(() => {
  const root = $('#res-lab');
  if (!root) return;
  const show = (s) => esc(s).replace(/\r\n/g, '<span class="crlf">␍␊</span>\n');
  let r, log;
  function reset() { r = ResModel.create(); log = []; draw(); }
  function draw() {
    $('#res-log', root).innerHTML = log.map(([label, res]) => {
      if (res === 'ok') return `<li><code>${esc(label)}</code></li>`;
      const [kind, code] = res.split(':');
      const msg = kind === 'throw'
        ? `例外 <code>${code}</code>（捕まえなければサーバが止まる）`
        : `<code>res</code> の <code>'error'</code> イベントで <code>${code}</code>（リスナーが無ければサーバが止まる）`;
      return `<li class="ng"><code>${esc(label)}</code><br>→ ${msg}</li>`;
    }).join('');
    $('#res-wire', root).innerHTML = show(r.wire);
    const st = r.ended ? 'レスポンスは終わった（end 済み）。'
      : r.head ? 'writeHead でヘッダを決めた。最初の write か end のときに、まとめて送られる。'
      : r.headerSent ? 'ヘッダは送った。本文を送っている途中（end を呼ぶまで、客は待ち続ける）。'
      : 'まだヘッダを決めていない。';
    $('#res-state', root).textContent = st;
  }
  const btns = ResModel.ACTIONS.map((a, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = a.label;
    b.addEventListener('click', () => {
      const res = ResModel.step(r, i);
      log.push([a.label, res]);
      for (const e of r.events.splice(0)) log.push([a.label, 'event:' + e]);
      draw();
    });
    $('#res-btns', root).append(b);
    return b;
  });
  $('#res-reset', root).addEventListener('click', reset);
  for (const b of $$('[data-seq]', root)) b.addEventListener('click', () => {
    reset();
    for (const c of b.dataset.seq) btns[+c].click();
  });
  reset();
})();

/* 4.1節 文字の数とバイトの数 */
(() => {
  const root = $('#bytes-lab');
  if (!root) return;
  const input = $('#bytes-in', root);
  function draw() {
    const s = input.value.replace(/\\n/g, '\n');
    const bytes = new TextEncoder().encode(s).length;
    $('#bytes-out', root).innerHTML = `<span>body.length（文字の数）</span><b>${s.length}</b><span>Buffer.byteLength(body)（バイトの数）</span><b>${bytes}</b>`;
  }
  input.addEventListener('input', draw);
  for (const b of $$('[data-t]', root)) b.addEventListener('click', () => { input.value = b.dataset.t; draw(); });
  draw();
})();
})();
