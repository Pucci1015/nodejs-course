/* 第6章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch06/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1-1": {"label": "2.1節 node samples/http-echo-server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/http-echo-server.mjs"], [0, "w", 250], [0, "n", "ターミナル1"], [0, "o", "http://127.0.0.1:8081/ で待ち受けています（Ctrl + C で終了）"], [0, "$", "curl -v http://127.0.0.1:8081/hello-ja"], [0, "w", 250], [0, "n", "ターミナル2"]]},
  "te-s2-2-1": {"label": "2.2節 curl -sI https://example.com/", "panes": ["ターミナル"], "steps": [[0, "$", "curl -sI https://example.com/"], [0, "w", 250], [0, "o", "HTTP/2 200"], [0, "o", "content-type: text/html"], [0, "o", "etag: \"84238dfc8092e5d9c0dac8ef93371a07:1736799080.121134\""], [0, "o", "cache-control: max-age=2201"]]},
  "te-s4-1-1": {"label": "4.1節 printf 'GET / HTTP/1.1\\r\\nHost: localhost\\r\\nConnection: close\\r\\n\\r\\n' | nc 127.0.0.1 8080", "panes": ["ターミナル"], "steps": [[0, "$", "printf 'GET / HTTP/1.1\\r\\nHost: localhost\\r\\nConnection: close\\r\\n\\r\\n' | nc 127.0.0.1 8080"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Content-Type: text/plain; charset=utf-8"], [0, "o", "Content-Length: 371"], [0, "o", "..."]]},
  "te-s4-2-1": {"label": "4.2節 printf 'GET / HTTP/1.1\\r\\n\\r\\n' | nc 127.0.0.1 8080", "panes": ["ターミナル"], "steps": [[0, "$", "printf 'GET / HTTP/1.1\\r\\n\\r\\n' | nc 127.0.0.1 8080"], [0, "w", 250], [0, "o", "HTTP/1.1 400 Bad Request"], [0, "o", "Content-Type: text/plain; charset=utf-8"], [0, "o", "Content-Length: 46"], [0, "o", "Connection: close"], [0, "o", ""], [0, "o", "HTTP/1.1 では Host ヘッダが必要です"]]},
  "te-s5-1-1": {"label": "5.1節 node my-http-server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node my-http-server.mjs"], [0, "w", 250], [0, "n", "ターミナル1"], [0, "$", "curl -v http://127.0.0.1:8085/"], [0, "w", 250], [0, "n", "ターミナル2"], [0, "o", "..."], [0, "o", "< HTTP/1.1 200 OK"], [0, "o", "< Content-Type: text/plain; charset=utf-8"], [0, "o", "< Content-Length: 6"], [0, "o", "< Connection: close"], [0, "o", "<"], [0, "o", "hello"]]},
  "te-s5-2-1": {"label": "5.2節 curl http://127.0.0.1:8085/abc?x=1", "panes": ["ターミナル"], "steps": [[0, "$", "curl http://127.0.0.1:8085/abc?x=1"], [0, "w", 250], [0, "o", "GET /abc?x=1 を受け取りました"], [0, "$", "curl -X DELETE http://127.0.0.1:8085/items/3"], [0, "w", 250], [0, "o", "DELETE /items/3 を受け取りました"]]},
  "te-s5-3-1": {"label": "5.3節 curl -i http://127.0.0.1:8085/abc", "panes": ["ターミナル"], "steps": [[0, "$", "curl -i http://127.0.0.1:8085/abc"], [0, "w", 250], [0, "o", "HTTP/1.1 404 Not Found"], [0, "o", "Content-Type: text/plain; charset=utf-8"], [0, "o", "Content-Length: 22"], [0, "o", "Connection: close"], [0, "o", ""], [0, "o", "見つかりません"]]},
  "te-s5-4-1": {"label": "5.4節 curl http://127.0.0.1:8085/", "panes": ["ターミナル"], "steps": [[0, "$", "curl http://127.0.0.1:8085/"], [0, "w", 250], [0, "n", "ターミナル1に次のように表示される"], [0, "o", "{ host: '127.0.0.1:8085', 'user-agent': 'curl/8.7.1', accept: '*/*' }"]]},
  "te-s9-2-1": {"label": "9.2節 node", "panes": ["ターミナル"], "steps": [[0, "$", "node"], [0, "w", 250], [0, ">", "'こんにちは、HTTP！\\n'.length"], [0, "o", "12"], [0, ">", "Buffer.byteLength('こんにちは、HTTP！\\n')"], [0, "o", "26"]]},
  "te-s9-2-2": {"label": "9.2節 curl http://127.0.0.1:8085/", "panes": ["ターミナル"], "steps": [[0, "$", "curl http://127.0.0.1:8085/"], [0, "w", 250], [0, "o", "GET / を受け"]]},
  "te-s9-4-1": {"label": "9.4節 node", "panes": ["ターミナル"], "steps": [[0, "$", "node"], [0, "w", 250], [0, ">", "let buf = Buffer.from('abc\\r\\n\\r\\nこんにちは')"], [0, ">", "buf.length                               // バイト数"], [0, "o", "22"], [0, ">", "buf.indexOf('\\r\\n\\r\\n')                  // その並びが何バイト目にあるか（無ければ -1）"], [0, "o", "3"], [0, ">", "buf.subarray(7).toString()               // 7バイト目から最後まで"], [0, "o", "'こんにちは'"], [0, ">", "buf.subarray(7, 10).toString()           // 7バイト目から10バイト目の手前まで"], [0, "o", "'こ'"], [0, ">", "Buffer.concat([Buffer.from('ab'), Buffer.from('cd')]).toString()   // バイト列をつなぐ"], [0, "o", "'abcd'"], [0, ">", "parseInt('1a', 16)                       // 16進数の文字列を数にする"], [0, "o", "26"]]},
  "te-s10-1": {"label": "10節 curl -v http://127.0.0.1:8081/a http://127.0.0.1:8081/b 2>&1 | grep -E 'Connected|Re-using|^> GET'", "panes": ["ターミナル"], "steps": [[0, "$", "curl -v http://127.0.0.1:8081/a http://127.0.0.1:8081/b 2>&1 | grep -E 'Connected|Re-using|^> GET'"], [0, "w", 250], [0, "o", "* Connected to 127.0.0.1 (127.0.0.1) port 8081"], [0, "o", "> GET /a HTTP/1.1"], [0, "o", "* Re-using existing connection with host 127.0.0.1"], [0, "o", "> GET /b HTTP/1.1"]]},
  "te-s11-1-1": {"label": "11.1節 curl -i http://127.0.0.1:8086/", "panes": ["ターミナル"], "steps": [[0, "$", "curl -i http://127.0.0.1:8086/"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Content-Type: text/plain; charset=utf-8"], [0, "o", "Date: Mon, 09 Nov 2026 10:21:04 GMT"], [0, "o", "Connection: keep-alive"], [0, "o", "Keep-Alive: timeout=5"], [0, "o", "Content-Length: 64"], [0, "o", ""], [0, "o", "こんにちは。あなたの User-Agent は curl/8.7.1 です"]]},
  "te-s11-2-1": {"label": "11.2節 curl -d 'name=ねこ' http://127.0.0.1:8086/echo", "panes": ["ターミナル"], "steps": [[0, "$", "curl -d 'name=ねこ' http://127.0.0.1:8086/echo"], [0, "w", 250], [0, "o", "受け取りました: name=ねこ"]]},
  "ex-ex3-1": {"label": "問題3 curl -i -X POST http://127.0.0.1:8085/", "panes": ["ターミナル"], "steps": [[0, "$", "curl -i -X POST http://127.0.0.1:8085/"], [0, "w", 250], [0, "o", "HTTP/1.1 405 Method Not Allowed"], [0, "o", "Content-Type: text/plain; charset=utf-8"], [0, "o", "Content-Length: 23"], [0, "o", "Allow: GET"], [0, "o", "Connection: close"], [0, "o", ""], [0, "o", "GET だけ使えます"]]},
  "ex-ex4-1": {"label": "問題4 curl -s http://127.0.0.1:8086/headers", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s http://127.0.0.1:8086/headers"], [0, "w", 250], [0, "o", "{"], [0, "o", "  \"host\": \"127.0.0.1:8086\","], [0, "o", "  \"user-agent\": \"curl/8.7.1\","], [0, "o", "  \"accept\": \"*/*\""], [0, "o", "}"], [0, "$", "curl -s -H 'X-Hello: abc' http://127.0.0.1:8086/headers"], [0, "w", 250], [0, "n", "x-hello も表示されること"]]},
  "ex-ex6-1": {"label": "問題6 curl -d '1 2 3' http://127.0.0.1:8088/sum", "panes": ["ターミナル"], "steps": [[0, "$", "curl -d '1 2 3' http://127.0.0.1:8088/sum"], [0, "w", 250], [0, "o", "合計: 6"], [0, "$", "curl -i -d '1 x' http://127.0.0.1:8088/sum"], [0, "w", 250], [0, "n", "400 であること"], [0, "$", "curl -i http://127.0.0.1:8088/sum"], [0, "w", 250], [0, "n", "405 と Allow: POST"]]},
  "ex-ex10-1": {"label": "問題10 node exercises/buggy-server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node exercises/buggy-server.mjs"], [0, "w", 250], [0, "n", "ターミナル1"], [0, "$", "bash exercises/check-server.sh"], [0, "w", 250], [0, "n", "ターミナル2"], [0, "e", "[NG] 1. GET /hello が日本語を最後まで返す"], [0, "o", "     期待: こんにちは"], [0, "o", "     実際: こん"], [0, "o", "..."]]},
  "so-ex2-1": {"label": "問題2 curl -i http://127.0.0.1:8085/hello-ja", "panes": ["ターミナル"], "steps": [[0, "$", "curl -i http://127.0.0.1:8085/hello-ja"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Content-Type: text/plain; charset=utf-8"], [0, "o", "Content-Length: 16"], [0, "o", "Connection: close"], [0, "o", ""], [0, "o", "こんにちは"]]},
  "so-ex6-1": {"label": "問題6 curl -d '1 2 3' http://127.0.0.1:8088/sum", "panes": ["ターミナル"], "steps": [[0, "$", "curl -d '1 2 3' http://127.0.0.1:8088/sum"], [0, "w", 250], [0, "o", "合計: 6"], [0, "$", "curl -d '1 x' http://127.0.0.1:8088/sum"], [0, "w", 250], [0, "o", "数ではありません: \"x\""], [0, "$", "curl -i http://127.0.0.1:8088/sum"], [0, "w", 250], [0, "o", "HTTP/1.1 405 Method Not Allowed"], [0, "o", "Allow: POST"], [0, "o", "..."]]},
  "so-ex11-1": {"label": "問題11 node http-get-v2.mjs 8081 /chunked", "panes": ["ターミナル"], "steps": [[0, "$", "node http-get-v2.mjs 8081 /chunked"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Content-Type: text/plain; charset=utf-8"], [0, "o", "Connection: keep-alive"], [0, "o", "Keep-Alive: timeout=5"], [0, "o", "Transfer-Encoding: chunked"], [0, "o", ""], [0, "o", "1つ目"], [0, "o", "2つ目"], [0, "o", "3つ目"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "http", "term": "HTTP", "en": "HyperText Transfer Protocol", "match": ["HTTP"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "ブラウザとサーバが、TCP の上で「リクエスト」と「レスポンス」をやり取りする決まり。中身はただの文字。"},
  {"id": "curl", "term": "curl", "match": ["curl"], "ref": "#s2", "refLabel": "2節", "short": "ターミナルから HTTP のリクエストを送るコマンド。<code>-v</code> で、送った行と受け取った行を見せる。"},
  {"id": "startline", "term": "リクエスト行", "en": "request line", "match": ["リクエスト行"], "ref": "#s3", "refLabel": "3節", "short": "リクエストの1行目。<code>メソッド ターゲット バージョン</code> をスペース1つで区切る。"},
  {"id": "method", "term": "メソッド", "en": "method", "match": ["メソッド"], "ref": "#s3", "refLabel": "3節", "short": "「何をしたいか」を表す言葉。<code>GET</code>（取る）・<code>POST</code>（送る）など。"},
  {"id": "target", "term": "ターゲット", "en": "request target", "match": ["ターゲット"], "ref": "#s3", "refLabel": "3節", "short": "リクエスト行の2つ目。パスとクエリ（<code>/abc?x=1</code>）。ホスト名は入らない。"},
  {"id": "header", "term": "ヘッダ", "en": "header", "match": ["ヘッダ"], "ref": "#s3", "refLabel": "3節", "short": "<code>名前: 値</code> の行。名前の大文字・小文字は区別しない。空行で終わる。"},
  {"id": "hosthdr", "term": "Host ヘッダ", "en": "Host header", "match": ["Host"], "ref": "#s3-1", "refLabel": "3.1節", "short": "どのサイト宛てかを伝えるヘッダ。HTTP/1.1 では必ず付ける。1台のサーバで複数のサイトを動かせる。"},
  {"id": "body", "term": "ボディ", "en": "body", "match": ["ボディ"], "ref": "#s3", "refLabel": "3節", "short": "空行の後に続く中身。長さは <code>Content-Length</code> などで伝える。"},
  {"id": "crlf", "term": "\\r\\n（CRLF）", "en": "CR LF", "match": ["\\r\\n"], "ref": "#s3", "refLabel": "3節", "short": "HTTP の行の終わり。CR（<code>\\r</code>）と LF（<code>\\n</code>）の2バイト。"},
  {"id": "statusline", "term": "ステータス行", "en": "status line", "match": ["ステータス行"], "ref": "#s3-2", "refLabel": "3.2節", "short": "レスポンスの1行目。<code>HTTP/1.1 200 OK</code> のように、バージョン・ステータスコード・理由句。"},
  {"id": "statuscode", "term": "ステータスコード", "en": "status code", "match": ["ステータスコード"], "ref": "#s3-2", "refLabel": "3.2節", "short": "結果を表す3桁の数。2xx 成功、3xx 別の場所へ、4xx 頼み方が悪い、5xx サーバの失敗。"},
  {"id": "nc", "term": "nc", "en": "netcat", "match": ["nc"], "ref": "#s4", "refLabel": "4節", "short": "TCP で接続して、打った文字をそのまま送り、届いた文字を表示するコマンド。"},
  {"id": "destructuring", "term": "分割代入", "en": "destructuring assignment", "match": ["分割代入"], "ref": "#s5-2", "refLabel": "5.2節", "short": "<code>const [a, b] = 配列</code> のように、配列やオブジェクトの中身を、一度に変数に入れる書き方。"},
  {"id": "idempotent", "term": "冪等", "en": "idempotent", "match": ["冪等"], "ref": "#s6", "refLabel": "6節", "short": "同じリクエストを何回送っても、結果が1回と同じこと。GET・PUT・DELETE は冪等、POST は冪等でない。"},
  {"id": "contentlength", "term": "Content-Length", "match": ["Content-Length"], "ref": "#s9-1", "refLabel": "9.1節", "short": "ボディのバイト数を伝えるヘッダ。文字数ではない。"},
  {"id": "chunked", "term": "chunked", "en": "chunked transfer encoding", "match": ["chunked"], "ref": "#s9-1", "refLabel": "9.1節", "short": "長さを先に言わずに、ボディを「長さ（16進数）+ 中身」のかたまりに分けて送る形。長さ 0 で終わり。"},
  {"id": "hex", "term": "16進数", "en": "hexadecimal", "match": ["16進数"], "ref": "#s9-3", "refLabel": "9.3節", "short": "0〜9 と a〜f の16個の文字で数を書く書き方。<code>1a</code> は 26。"},
  {"id": "buffer", "term": "Buffer", "match": ["Buffer"], "ref": "#s9-4", "refLabel": "9.4節", "short": "Node.js のバイト列。文字列にする前のデータ。<code>Buffer.byteLength(文字列)</code> で UTF-8 のバイト数が分かる。"},
  {"id": "keepalive", "term": "keep-alive", "match": ["keep-alive"], "ref": "#s10", "refLabel": "10節", "short": "1つの TCP の接続を、返事の後も閉じずに次のリクエストに使い回す、HTTP/1.1 の既定の動き。"},
  {"id": "http2", "term": "HTTP/2", "match": ["HTTP/2"], "ref": "#s10", "refLabel": "10節", "short": "1つの接続で、いくつものリクエストを同時に扱えるようにした HTTP の新しい版（第7章）。"},
  {"id": "nodehttp", "term": "node:http", "match": ["node:http"], "ref": "#s11", "refLabel": "11節", "short": "Node.js に入っている HTTP の部品。リクエストを読み分けて <code>req</code> と <code>res</code> にしてくれる。"}
];

Course.init({ key: 'ch06', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
/* 5節 リクエストを手で書いて、my-http-server.mjs に送る（コードは samples/my-http-server.mjs をそのまま入れたもの） */
(() => {
  const root = $('#req-lab');
  if (!root) return;
  const SRC = $('#my-http-server-src').textContent.replace(/^import [^\n]*\n/gm, '');
  const REQ = {
    curl: 'GET / HTTP/1.1\nHost: 127.0.0.1:8085\nUser-Agent: curl/8.7.1\nAccept: */*\n\n',
    404: 'GET /abc HTTP/1.1\nHost: 127.0.0.1:8085\nUser-Agent: curl/8.7.1\nAccept: */*\n\n',
    delete: 'DELETE /items/3 HTTP/1.1\nHost: 127.0.0.1:8085\nUser-Agent: curl/8.7.1\nAccept: */*\n\n',
    nohost: 'GET / HTTP/1.1\n\n',
    case: 'GET / HTTP/1.1\nHOST: 127.0.0.1:8085\nUSER-AGENT: my-client\n\n',
  };
  const input = $('#req-in', root);
  const enc = (s) => new TextEncoder().encode(s);
  const crlf = (s) => esc(s).replace(/\r\n/g, '<span class="crlf">\\r\\n</span>\n');
  // ページの中の偽物の node:net。createServer に渡した関数を、送るたびに新しい socket で呼ぶ
  function run(text) {
    let handler = null;
    const logs = [];
    const fakeConsole = { log: (...a) => logs.push(a.map((x) => (typeof x === 'string' ? x : JsonLike(x))).join(' ')) };
    const net = { createServer(fn) { handler = fn; return { listen(port, host, cb) { if (cb) cb(); } }; } };
    const Buffer = { byteLength: (s) => enc(String(s)).length };
    new Function('net', 'Buffer', 'console', SRC)(net, Buffer, fakeConsole);
    let written = '';
    const listeners = {};
    const socket = { on(ev, f) { (listeners[ev] ||= []).push(f); return socket; }, write(s) { written += s; return true; }, end() { socket.ended = true; } };
    logs.length = 0;
    handler(socket);
    for (const f of listeners.data || []) f({ toString: () => text });
    return { logs, written };
  }
  function JsonLike(o) { return '{ ' + Object.entries(o).map(([k, v]) => `${/^[a-z_$][\w$]*$/i.test(k) ? k : `'${k}'`}: '${v}'`).join(', ') + ' }'; }
  function send() {
    const text = input.value.replace(/\r?\n/g, '\r\n');
    $('#req-wire', root).innerHTML = crlf(text);
    const lines = text.split('\r\n');
    const [method, target, version] = lines[0].split(' ');
    const headers = [];
    for (const line of lines.slice(1)) { if (line === '') break; const c = line.indexOf(':'); headers.push([line.slice(0, c).toLowerCase(), line.slice(c + 1).trim()]); }
    $('#req-parts', root).innerHTML = `<span>method</span><b><code>${esc(String(method))}</code></b><span>target</span><b><code>${esc(String(target))}</code></b><span>version</span><b><code>${esc(String(version))}</code></b>` +
      (headers.length ? headers.map(([k, v]) => `<span>headers['${esc(k)}']</span><b><code>${esc(v)}</code></b>`).join('') : '<span>headers</span><b>（無い）</b>');
    try {
      const r = run(text);
      $('#req-log', root).textContent = r.logs.join('\n');
      $('#req-res', root).innerHTML = crlf(r.written);
    } catch (e) { $('#req-log', root).innerHTML = `<span class="t-err">${esc(String(e))}</span>`; $('#req-res', root).textContent = ''; }
  }
  for (const b of $$('[data-req]', root)) b.addEventListener('click', () => { input.value = REQ[b.dataset.req]; send(); });
  $('#req-send', root).addEventListener('click', send);
  input.value = REQ.curl; send();
})();

/* 9.2節 Content-Length がバイト数でないと */
(() => {
  const root = $('#len-lab');
  if (!root) return;
  let how = 'bytes';
  const input = $('#len-in', root);
  function draw() {
    const body = input.value.replace(/\\n/g, '\n');
    const bytes = new TextEncoder().encode(body);
    const n = how === 'bytes' ? bytes.length : how === 'length' ? body.length : bytes.length + 5;
    // 1文字ごとに、バイトの箱を並べる
    let k = 0, html = '';
    for (const ch of body) {
      const b = new TextEncoder().encode(ch);
      const cells = [...b].map((x) => { const i = k++; return `<span class="${i < n ? 'in' : 'cut'}">${x.toString(16).padStart(2, '0')}</span>`; }).join('');
      html += `<span class="ch"><span class="g">${ch === '\n' ? '\\n' : ch === ' ' ? '␣' : esc(ch)}</span><span class="bs">${cells}</span></span>`;
    }
    $('#len-bytes', root).innerHTML = html;
    const got = new TextDecoder().decode(bytes.slice(0, n));
    const fmt = (s) => esc(s).replace(/\n/g, '<span class="crlf">\\n</span>');
    let v = `<b>Content-Length: ${n}</b>（文字数 ${body.length}、バイト数 ${bytes.length}）<br>`;
    if (n === bytes.length) v += `curl は全部の ${n} バイトを読み、<code>${fmt(got)}</code> と表示します。`;
    else if (n < bytes.length) v += `curl は ${n} バイトで読むのをやめ、<code>${fmt(got)}</code> まで表示します（灰色のバイトは捨てられる）。${got.includes('�') ? '文字の途中で切れると、壊れた文字（�）になります。' : ''}`;
    else v += `curl は ${bytes.length} バイトを読んだ後、<strong>残りの ${n - bytes.length} バイトを待ち続けます</strong>。サーバが接続を閉じるまで終わりません（閉じると <code>curl: (18) transfer closed with ${n - bytes.length} bytes remaining to read</code>）。`;
    $('#len-out', root).innerHTML = v;
    for (const b of $$('[data-how]', root)) b.setAttribute('aria-pressed', String(b.dataset.how === how));
  }
  for (const b of $$('[data-how]', root)) b.addEventListener('click', () => { how = b.dataset.how; draw(); });
  input.addEventListener('input', draw);
  draw();
})();

/* 9.3節 chunked のかたまり */
(() => {
  const root = $('#chunk-lab');
  if (!root) return;
  const input = $('#chunk-in', root);
  function draw() {
    const writes = input.value.split('\n').filter((l) => l !== '').map((l) => l.replace(/\\n/g, '\n'));
    const show = (s) => esc(s).replace(/\n/g, '\n');
    let h = '';
    for (const w of writes) {
      const n = new TextEncoder().encode(w).length;
      h += `<span class="wh">${n.toString(16)}</span><span class="crlf">\\r\\n</span>\n${show(w)}<span class="crlf">\\r\\n</span>   <span class="crlf">← ${n} バイト = 16進数で ${n.toString(16)}</span>\n`;
    }
    h += `<span class="wh">0</span><span class="crlf">\\r\\n</span>\n<span class="crlf">\\r\\n</span>   <span class="crlf">← 長さ 0 = 終わりの印（res.end() で送られる）</span>`;
    $('#chunk-out', root).innerHTML = h;
  }
  input.addEventListener('input', draw);
  draw();
})();
})();
