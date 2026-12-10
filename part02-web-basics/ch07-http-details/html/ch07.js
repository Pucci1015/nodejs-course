/* 第7章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch07/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-2-1": {"label": "2.2節 node", "panes": ["ターミナル"], "steps": [[0, "$", "node"], [0, "w", 250], [0, ">", "const bytes = Buffer.from('こんにちは')              // UTF-8 で書いたバイト列"], [0, ">", "new TextDecoder('utf-8').decode(bytes)"], [0, "o", "'こんにちは'"], [0, ">", "new TextDecoder('shift_jis').decode(bytes)          // Shift_JIS として読む"], [0, "o", "'縺薙ｓ縺ｫ縺｡縺ｯ'"], [0, ">", "new TextDecoder('windows-1252').decode(bytes)       // 欧米の文字コードとして読む"], [0, "o", "'ã“ã‚“ã«ã¡ã¯'"]]},
  "te-s3-2-1": {"label": "3.2節 curl -c c.txt -b c.txt http://127.0.0.1:8102/", "panes": ["ターミナル"], "steps": [[0, "$", "curl -c c.txt -b c.txt http://127.0.0.1:8102/"], [0, "w", 250], [0, "o", "1 回目の訪問です。届いた Cookie: （なし）"], [0, "$", "curl -c c.txt -b c.txt http://127.0.0.1:8102/"], [0, "w", 250], [0, "o", "2 回目の訪問です。届いた Cookie: visits=1"]]},
  "te-s3-2-2": {"label": "3.2節 curl -b 'visits=1000' http://127.0.0.1:8102/", "panes": ["ターミナル"], "steps": [[0, "$", "curl -b 'visits=1000' http://127.0.0.1:8102/"], [0, "w", 250], [0, "o", "1001 回目の訪問です。届いた Cookie: visits=1000"]]},
  "te-s3-3-1": {"label": "3.3節 REPL: encodeURIComponent('ねこ いぬ')", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "encodeURIComponent('ねこ いぬ')"], [0, "w", 150], [0, "o", "'%E3%81%AD%E3%81%93%20%E3%81%84%E3%81%AC'"], [0, ">", "decodeURIComponent('%E3%81%AD%E3%81%93')"], [0, "w", 150], [0, "o", "'ねこ'"]]},
  "te-s4-1-1": {"label": "4.1節 curl -i http://127.0.0.1:8103/old", "panes": ["ターミナル"], "steps": [[0, "$", "curl -i http://127.0.0.1:8103/old"], [0, "w", 250], [0, "o", "HTTP/1.1 301 Moved Permanently"], [0, "o", "Location: /new"], [0, "o", "..."], [0, "$", "curl -L http://127.0.0.1:8103/old"], [0, "w", 250], [0, "n", "-L: リダイレクトをたどる"], [0, "o", "新しいページです"], [0, "$", "curl -L -d 'text=買い物' http://127.0.0.1:8103/memo"], [0, "w", 250], [0, "o", "保存しました"]]},
  "te-s4-2-1": {"label": "4.2節 node samples/lab-server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/lab-server.mjs"], [0, "w", 250], [0, "n", "ターミナル1（8100番）"], [0, "$", "for c in 301 302 303 307 308; do printf \"$c: \"; curl -s -L -d 'memo=test' http://localhost:8100/redirect/$c | tr '\\n' ' '; echo; done"], [0, "w", 250], [0, "o", "301: メソッド: GET ボディ: （なし）"], [0, "o", "302: メソッド: GET ボディ: （なし）"], [0, "o", "303: メソッド: GET ボディ: （なし）"], [0, "o", "307: メソッド: POST ボディ: memo=test"], [0, "o", "308: メソッド: POST ボディ: memo=test"]]},
  "te-s5-3-1": {"label": "5.3節 REPL: import('node:crypto').then((c)", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "import('node:crypto').then((c) => console.log(c.createHash('sha256').update('こんにちは').digest('hex')))"], [0, "w", 150], [0, "o", "125aeadf27b0459b8760c13a3d80912dfa8a81a68261906f60d87f4a0268646c"]]},
  "te-s5-3-2": {"label": "5.3節 curl -i http://127.0.0.1:8104/news", "panes": ["ターミナル"], "steps": [[0, "$", "curl -i http://127.0.0.1:8104/news"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "ETag: \"0436ec1e1b0b00b5\""], [0, "o", "Cache-Control: no-cache"], [0, "o", "..."], [0, "o", "ニュース 第 59084352 版"], [0, "$", "curl -i -H 'If-None-Match: \"0436ec1e1b0b00b5\"' http://127.0.0.1:8104/news"], [0, "w", 250], [0, "n", "上の ETag をコピーして"], [0, "o", "HTTP/1.1 304 Not Modified"], [0, "o", "..."]]},
  "te-s5-3-3": {"label": "5.3節 REPL: const fs = await import('node:", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "const fs = await import('node:fs/promises')"], [0, "w", 150], [0, ">", "const stat = await fs.stat('exercises/public/index.html')   // ファイルの情報"], [0, "w", 150], [0, ">", "stat.mtime                                                   // 更新日時（Date）"], [0, "w", 150], [0, "o", "2026-11-09T10:24:04.000Z"], [0, ">", "stat.mtime.toUTCString()                                     // HTTP の日付の形"], [0, "w", 150], [0, "o", "'Mon, 09 Nov 2026 10:24:04 GMT'"], [0, ">", "new Date('Mon, 09 Nov 2026 10:24:04 GMT').getTime()          // 日付の文字列 → ミリ秒の数"], [0, "w", 150], [0, "o", "1794219844000"], [0, ">", "Math.floor(1794219844123 / 1000)                             // ミリ秒 → 秒（小数点以下を切り捨て）"], [0, "w", 150], [0, "o", "1794219844"]]},
  "te-s6-1-1": {"label": "6.1節 curl -s -o /dev/null -w '%{size_download}\\n' -H 'Accept-Encoding: identity' http://127.0.0.1:8105/big", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s -o /dev/null -w '%{size_download}\\n' -H 'Accept-Encoding: identity' http://127.0.0.1:8105/big"], [0, "w", 250], [0, "o", "45893"], [0, "$", "curl -s -o /dev/null -w '%{size_download}\\n' -H 'Accept-Encoding: gzip' http://127.0.0.1:8105/big"], [0, "w", 250], [0, "o", "2627"], [0, "$", "curl -s --compressed http://127.0.0.1:8105/big | head -2"], [0, "w", 250], [0, "n", "--compressed: 受け取って展開してくれる"], [0, "o", "1 行目: 今日の天気は晴れです。"], [0, "o", "2 行目: 今日の天気は晴れです。"]]},
  "te-s7-1": {"label": "7節 REPL: 'ja,en-US;q=0.9,en;q=0.8'.spli", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "'ja,en-US;q=0.9,en;q=0.8'.split(',')"], [0, "w", 150], [0, "o", "[ 'ja', 'en-US;q=0.9', 'en;q=0.8' ]"], [0, ">", "'en-US;q=0.9'.split(';q=')"], [0, "w", 150], [0, "o", "[ 'en-US', '0.9' ]"], [0, ">", "Number('0.9')"], [0, "w", 150], [0, "o", "0.9"]]},
  "te-s7-2": {"label": "7節 curl -s -H 'Accept-Language: en-US,en;q=0.9,ja;q=0.8' -H 'Accept: application/json' http://localhost:8100/greet", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s -H 'Accept-Language: en-US,en;q=0.9,ja;q=0.8' -H 'Accept: application/json' http://localhost:8100/greet"], [0, "w", 250], [0, "o", "{\"lang\":\"en\",\"message\":\"Hello\"}"]]},
  "te-s8-1": {"label": "8節 node --test sum.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test sum.test.mjs"], [0, "w", 250], [0, "o", "✔ sum: 合計を返す (0.5ms)"], [0, "o", "✔ sum: 空の配列なら 0 (0.1ms)"], [0, "o", "ℹ tests 2"], [0, "o", "ℹ pass 2"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 curl -c c.txt -b c.txt http://127.0.0.1:8102/", "panes": ["ターミナル"], "steps": [[0, "$", "curl -c c.txt -b c.txt http://127.0.0.1:8102/"], [0, "w", 250], [0, "o", "1 回目の訪問です。"], [0, "$", "curl -c c.txt -b c.txt http://127.0.0.1:8102/"], [0, "w", 250], [0, "o", "2 回目の訪問です。"], [0, "o", "前回の訪問: 2026/11/9 10:32:10"], [0, "$", "curl -c c.txt -b c.txt http://127.0.0.1:8102/reset"], [0, "w", 250], [0, "o", "リセットしました"], [0, "$", "curl -c c.txt -b c.txt http://127.0.0.1:8102/"], [0, "w", 250], [0, "o", "1 回目の訪問です。"]]},
  "ex-ex4-1": {"label": "問題4 curl -i http://127.0.0.1:8103/home", "panes": ["ターミナル"], "steps": [[0, "$", "curl -i http://127.0.0.1:8103/home"], [0, "w", 250], [0, "n", "302 と Location: /new"], [0, "$", "curl -L -d 'text=a' http://127.0.0.1:8103/old-memo"], [0, "w", 250], [0, "o", "保存しました"]]},
  "ex-ex6-1": {"label": "問題6 bash exercises/check-cache.sh exercises/static-server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "bash exercises/check-cache.sh exercises/static-server.mjs"], [0, "w", 250], [0, "n", "元のサーバ: ほとんど失敗する"], [0, "$", "bash exercises/check-cache.sh cached-static-server.mjs"], [0, "w", 250], [0, "n", "作ったサーバ"], [0, "o", "[OK] 1. ETag が \"...\" の形で付いている"], [0, "o", "..."]]},
  "ex-ex7-1": {"label": "問題7 cd exercises", "panes": ["ターミナル"], "steps": [[0, "$", "cd exercises"], [0, "w", 250], [0, "$", "node --test --test-name-pattern=parseCookie cookie.test.mjs"], [0, "w", 250], [0, "o", "..."], [0, "o", "ℹ pass 8"], [0, "o", "ℹ fail 0"]]},
  "ex-ex8-1": {"label": "問題8 for h in identity gzip br 'gzip, deflate, br'; do curl -s -o /dev/null -w \"$h %{size_download}\\n\" -H \"Accept-Encoding: $h\" http://127.0.0.1:8105/big; done", "panes": ["ターミナル"], "steps": [[0, "$", "for h in identity gzip br 'gzip, deflate, br'; do curl -s -o /dev/null -w \"$h %{size_download}\\n\" -H \"Accept-Encoding: $h\" http://127.0.0.1:8105/big; done"], [0, "w", 250], [0, "o", "identity 45893"], [0, "o", "gzip 2627"], [0, "o", "br 1204"], [0, "o", "gzip, deflate, br 1204"]]},
  "ex-ex9-1": {"label": "問題9 curl -H 'Accept-Language: en-US,en;q=0.9,ja;q=0.8' http://127.0.0.1:8106/", "panes": ["ターミナル"], "steps": [[0, "$", "curl -H 'Accept-Language: en-US,en;q=0.9,ja;q=0.8' http://127.0.0.1:8106/"], [0, "w", 250], [0, "o", "Hello"]]},
  "ex-ex11-1": {"label": "問題11 cd exercises", "panes": ["ターミナル"], "steps": [[0, "$", "cd exercises"], [0, "w", 250], [0, "$", "node --test negotiate.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 17"], [0, "o", "ℹ fail 0"]]},
  "ex-ex12-1": {"label": "問題12 node --test cookie.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test cookie.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 18"], [0, "o", "ℹ fail 0"]]},
  "so-ex6-1": {"label": "問題6 bash exercises/check-cache.sh solutions/cached-static-server-basic.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "bash exercises/check-cache.sh solutions/cached-static-server-basic.mjs"], [0, "w", 250], [0, "o", "[OK] 1. ETag が \"...\" の形で付いている"], [0, "o", "..."], [0, "e", "[NG] 8. W/ 付き（弱い比較）でも 304"], [0, "e", "[NG] 9. 複数並んだうちの1つが合えば 304"], [0, "e", "[NG] 10. * なら 304"], [0, "e", "[NG] 12. If-Modified-Since が Last-Modified と同じなら 304"], [0, "o", "..."], [0, "o", "4 件失敗しました"]]},
  "so-ex7-1": {"label": "問題7 cd exercises", "panes": ["ターミナル"], "steps": [[0, "$", "cd exercises"], [0, "w", 250], [0, "$", "MODULE=../solutions/cookie.mjs node --test --test-name-pattern=parseCookie cookie.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 8"], [0, "o", "ℹ fail 0"]]},
  "so-ex10-1": {"label": "問題10 bash exercises/check-cache.sh solutions/cached-static-server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "bash exercises/check-cache.sh solutions/cached-static-server.mjs"], [0, "w", 250], [0, "o", "..."], [0, "o", "[OK] 18. 古い Last-Modified では 200"], [0, "o", ""], [0, "o", "すべて成功しました"]]},
  "so-ex11-1": {"label": "問題11 cd exercises", "panes": ["ターミナル"], "steps": [[0, "$", "cd exercises"], [0, "w", 250], [0, "$", "MODULE=../solutions/negotiate.mjs node --test negotiate.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 17"], [0, "o", "ℹ fail 0"]]},
  "so-ex12-1": {"label": "問題12 MODULE=../solutions/cookie.mjs node --test cookie.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "MODULE=../solutions/cookie.mjs node --test cookie.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 18"], [0, "o", "ℹ fail 0"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "devtools", "term": "DevTools", "en": "Developer Tools", "match": ["DevTools"], "ref": "#s1", "refLabel": "1節", "short": "ブラウザの開発者向けの道具。Network パネルで、ページが送ったリクエストとレスポンスを全部見られる。"},
  {"id": "contenttype", "term": "Content-Type", "match": ["Content-Type"], "ref": "#s2-1", "refLabel": "2.1節", "short": "ボディが何の形式か（<code>text/html</code> など）と、文字コード（<code>charset</code>）を伝えるヘッダ。"},
  {"id": "mime", "term": "MIME タイプ", "en": "MIME type", "match": ["MIME"], "ref": "#s2-1", "refLabel": "2.1節", "short": "<code>text/html</code>・<code>image/png</code> のような、データの種類の名前。"},
  {"id": "charset", "term": "文字コード", "en": "character encoding", "match": ["文字コード"], "ref": "#s2-2", "refLabel": "2.2節", "short": "文字をバイト列にするやり方。UTF-8 と Shift_JIS では、同じ文字が違うバイトになる。"},
  {"id": "utf8", "term": "UTF-8", "match": ["UTF-8"], "ref": "#s2-2", "refLabel": "2.2節", "short": "今の Web のほぼすべてが使う文字コード。英数字は1バイト、日本語の多くは3バイト。"},
  {"id": "sjis", "term": "Shift_JIS", "match": ["Shift_JIS"], "ref": "#s2-2", "refLabel": "2.2節", "short": "古い日本語の文字コード。日本語の多くは2バイト。Excel の CSV などに残っている。"},
  {"id": "mojibake", "term": "文字化け", "en": "mojibake", "match": ["文字化け"], "ref": "#s2-2", "refLabel": "2.2節", "short": "書いたときと違う文字コードで読んで、意味の無い文字が出ること。"},
  {"id": "cookie", "term": "Cookie", "en": "cookie", "match": ["Cookie"], "mark": false, "ref": "#s3", "refLabel": "3節", "short": "サーバが <code>Set-Cookie</code> で覚えさせ、ブラウザが次から <code>Cookie</code> ヘッダで送り返す、小さな値。"},
  {"id": "stateless", "term": "ステートレス", "en": "stateless", "match": ["ステートレス"], "ref": "#s3-1", "refLabel": "3.1節", "short": "1つ1つのリクエストが独立していて、前のリクエストを覚えていないこと。HTTP はステートレス。"},
  {"id": "maxage", "term": "Max-Age", "match": ["Max-Age"], "ref": "#s3-3", "refLabel": "3.3節", "short": "Cookie の属性。何秒たったら捨てるか。無ければ、ブラウザを閉じるまで。"},
  {"id": "httponly", "term": "HttpOnly", "match": ["HttpOnly"], "ref": "#s3-3", "refLabel": "3.3節", "short": "Cookie の属性。ページの JavaScript（<code>document.cookie</code>）から読めなくする。"},
  {"id": "samesite", "term": "SameSite", "match": ["SameSite"], "ref": "#s3-3", "refLabel": "3.3節", "short": "Cookie の属性。ほかのサイトから来たリクエストに、Cookie を付けるかどうかを決める（第9章・第10部）。"},
  {"id": "redirect", "term": "リダイレクト", "en": "redirect", "match": ["リダイレクト"], "mark": false, "ref": "#s4", "refLabel": "4節", "short": "「別の URL を見て」という返事。3xx のステータスコードと <code>Location</code> ヘッダで伝える。"},
  {"id": "location", "term": "Location", "match": ["Location"], "ref": "#s4-1", "refLabel": "4.1節", "short": "リダイレクト先の URL を書くヘッダ。"},
  {"id": "cache", "term": "キャッシュ", "en": "cache", "match": ["キャッシュ"], "ref": "#s5", "refLabel": "5節", "short": "前に受け取ったレスポンスを保存しておき、使い回すこと。"},
  {"id": "cachecontrol", "term": "Cache-Control", "match": ["Cache-Control"], "ref": "#s5-1", "refLabel": "5.1節", "short": "キャッシュしてよいか、何秒新鮮か（<code>max-age</code>）を伝えるヘッダ。"},
  {"id": "cdn", "term": "CDN", "en": "Content Delivery Network", "match": ["CDN"], "ref": "#s5-1", "refLabel": "5.1節", "short": "世界中に置いた中継サーバで、レスポンスを保存して近くの客に返す仕組み（第12部）。"},
  {"id": "etag", "term": "ETag", "en": "entity tag", "match": ["ETag"], "ref": "#s5-3", "refLabel": "5.3節", "short": "中身の版を表す文字列。中身が変わると変わる。"},
  {"id": "inm", "term": "If-None-Match", "match": ["If-None-Match"], "ref": "#s5-3", "refLabel": "5.3節", "short": "「手元のはこの ETag の版です」と伝えるヘッダ。変わっていなければ 304 が返る。"},
  {"id": "notmodified", "term": "304 Not Modified", "match": ["304"], "ref": "#s5-3", "refLabel": "5.3節", "short": "「手元のものを使って」という返事。ボディは送らない。"},
  {"id": "gzip", "term": "gzip", "match": ["gzip"], "ref": "#s6", "refLabel": "6節", "short": "データを縮める形式の1つ。<code>Content-Encoding: gzip</code> で縮めたボディを送る。"},
  {"id": "vary", "term": "Vary", "match": ["Vary"], "ref": "#s6-2", "refLabel": "6.2節", "short": "「このレスポンスは、このヘッダによって変わる」とキャッシュに伝えるヘッダ。"},
  {"id": "negotiation", "term": "コンテンツネゴシエーション", "en": "content negotiation", "match": ["コンテンツネゴシエーション"], "ref": "#s7", "refLabel": "7節", "short": "客の <code>Accept</code> などのヘッダを見て、返す形（言語・形式・圧縮）を選ぶこと。"},
  {"id": "nodetest", "term": "node --test", "match": ["node --test"], "ref": "#s8", "refLabel": "8節", "short": "Node.js に入っているテストの道具。<code>test()</code> と <code>assert</code> で、関数の結果を確かめる。"},
  {"id": "http3", "term": "HTTP/3", "match": ["HTTP/3"], "ref": "#s9", "refLabel": "9節", "short": "TCP の代わりに UDP の上の QUIC を使う HTTP の版。つながるまでが速く、パケットが失われても他が止まらない。"}
];

Course.init({ key: 'ch07', sims: SIMS, glossary: GLOSSARY });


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
// ページで動かすための、Buffer と node:crypto の一部の写し（第52章の jwt.ts・第54章の pkce.ts などが使うものだけ）。
// 「▶ 動かす」の prelude に入れる（hand/<key>/conf.json の embed で "../../shared/crypto-lite.js"）。
// SHA-256・HMAC は FIPS 180-4・RFC 2104 のとおりに書いたもの。出力は Node.js と同じことを確かめた
const __K256 = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
function __sha256(bytes) {
  const len = bytes.length, total = Math.ceil((len + 9) / 64) * 64;
  const m = new Uint8Array(total); m.set(bytes); m[len] = 0x80;
  const dv = new DataView(m.buffer); dv.setUint32(total - 4, len * 8); dv.setUint32(total - 8, Math.floor(len / 0x20000000));
  const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const W = new Uint32Array(64), r = (x, n) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < total; o += 64) {
    for (let i = 0; i < 16; i++) W[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = r(W[i - 15], 7) ^ r(W[i - 15], 18) ^ (W[i - 15] >>> 3), s1 = r(W[i - 2], 17) ^ r(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + __K256[i] + W[i]) >>> 0;
      const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    [a, b, c, d, e, f, g, h].forEach((v, i) => { H[i] = (H[i] + v) >>> 0; });
  }
  const out = new Uint8Array(32); const od = new DataView(out.buffer); H.forEach((v, i) => od.setUint32(i * 4, v)); return out;
}
class Buffer extends Uint8Array {
  static from(data, enc = 'utf8') {
    if (typeof data !== 'string') return new Buffer(data);
    if (enc === 'base64url' || enc === 'base64') {
      const bin = atob(data.replace(/-/g, '+').replace(/_/g, '/').replace(/[^A-Za-z0-9+/]/g, '').padEnd(Math.ceil(data.length / 4) * 4, '='));
      return new Buffer([...bin].map((ch) => ch.charCodeAt(0)));
    }
    return new Buffer(new TextEncoder().encode(data));
  }
  toString(enc = 'utf8') {
    if (enc === 'base64url' || enc === 'base64') {
      const b = btoa(String.fromCharCode(...this));
      return enc === 'base64' ? b : b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }
    if (enc === 'hex') return [...this].map((x) => x.toString(16).padStart(2, '0')).join('');
    return new TextDecoder().decode(this);
  }
}
function createHmac(alg, key) {
  if (alg !== 'sha256') throw new Error('このページの写しは sha256 だけです');
  let k = typeof key === 'string' ? Buffer.from(key) : key;
  if (k.length > 64) k = __sha256(k);
  const pad = (x) => { const p = new Uint8Array(64).fill(x); k.forEach((v, i) => { p[i] ^= v; }); return p; };
  const parts = [];
  return {
    update(d) { parts.push(typeof d === 'string' ? Buffer.from(d) : d); return this; },
    digest(enc) {
      const msg = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { msg.set(p, o); o += p.length; }
      const inner = __sha256(new Uint8Array([...pad(0x36), ...msg]));
      const out = new Buffer(__sha256(new Uint8Array([...pad(0x5c), ...inner])));
      return enc ? out.toString(enc) : out;
    },
  };
}
function timingSafeEqual(a, b) {
  if (a.length !== b.length) throw new RangeError('Input buffers must have the same byte length');
  let d = 0; for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i]; return d === 0;
}
function createHash(alg) {
  if (alg !== 'sha256') throw new Error('このページの写しは sha256 だけです');
  const parts = [];
  return {
    update(d) { parts.push(typeof d === 'string' ? Buffer.from(d) : d); return this; },
    digest(enc) {
      const msg = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { msg.set(p, o); o += p.length; }
      const out = new Buffer(__sha256(msg));
      return enc ? out.toString(enc) : out;
    },
  };
}
// 乱数は、ブラウザの crypto.getRandomValues（Node.js の randomBytes と同じく、暗号に使える乱数）
const randomBytes = (n) => new Buffer(crypto.getRandomValues(new Uint8Array(n)));
const randomUUID = () => crypto.randomUUID();

/* 2.2節 文字化け（Shift_JIS で書くところは samples/sjis.mjs そのもの） */
(() => {
  const root = $('#moji-lab');
  if (!root) return;
  const SJ = {};
  new Function('Buffer', 'SJ', $('#sjis-src').textContent.replace(/^export function encodeShiftJis/m, 'SJ.encodeShiftJis = function encodeShiftJis'))(Buffer, SJ);
  const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join(' ');
  const input = $('#moji-in', root);
  function draw() {
    const text = input.value;
    const enc = { 'UTF-8': Buffer.from(text), Shift_JIS: SJ.encodeShiftJis(text) };
    $('#moji-out', root).innerHTML = Object.entries(enc).map(([name, bytes]) => {
      const rows = ['utf-8', 'shift_jis', 'euc-jp', 'windows-1252'].map((r) => {
        const ok = r.replace('-', '').toLowerCase() === name.replace('-', '').toLowerCase();
        return `<tr class="${ok ? 'ok' : ''}"><th><code>${r}</code> として読む</th><td>${esc(new TextDecoder(r).decode(bytes))}${ok ? ' <small>← 正しい組み合わせ</small>' : ''}</td></tr>`;
      }).join('');
      return `<div class="lab-h">「${esc(text)}」を ${name} で書いたバイト列（${bytes.length} バイト）</div><pre class="wire">${hex(bytes)}</pre><table class="moji-tbl">${rows}</table>`;
    }).join('');
  }
  input.addEventListener('input', draw);
  for (const b of $$('[data-t]', root)) b.addEventListener('click', () => { input.value = b.dataset.t; draw(); });
  draw();
})();

/* ブラウザの模型で使う、ページの中だけの時計 */
function makeClock(start) {
  const clock = { now: start };
  class D extends Date { constructor(...a) { if (a.length) super(...a); else super(clock.now); } static now() { return clock.now; } }
  clock.Date = D;
  return clock;
}
const showHeaders = (status, reason, headers, body) => `HTTP/1.1 ${status} ${reason}\n` + headers.map(([k, v]) => `${k}: ${v}`).join('\n') + '\n\n' + (body || '');

/* 3節 Cookie */
(() => {
  const root = $('#cookie-lab');
  if (!root) return;
  const clock = makeClock(Date.UTC(2026, 10, 7, 1, 0, 0));
  const server = FakeHttp.load($('#cookie-src').textContent, { Date: clock.Date });
  let jar = {}; // 名前 → { value, expires, httpOnly, path }
  const alive = () => { for (const [k, c] of Object.entries(jar)) if (c.expires <= clock.now) delete jar[k]; };
  function drawJar() {
    alive();
    const e = Object.entries(jar);
    $('#ck-jar', root).innerHTML = e.length ? e.map(([k, c]) => `<span><code>${esc(k)}=${esc(c.value)}</code></span><b>あと ${Math.round((c.expires - clock.now) / 1000)} 秒・Path=${c.path}${c.httpOnly ? '・HttpOnly' : ''}</b>`).join('') : '<span>（無い）</span><b></b>';
  }
  async function open() {
    alive();
    const cookie = Object.entries(jar).map(([k, c]) => `${k}=${c.value}`).join('; ');
    const headers = { Host: '127.0.0.1:8102', 'User-Agent': 'ブラウザ', ...(cookie ? { Cookie: cookie } : {}) };
    $('#ck-req', root).textContent = 'GET / HTTP/1.1\n' + Object.entries(headers).map(([k, v]) => `${k}: ${v}`).join('\n');
    const r = await server.request({ method: 'GET', url: '/', headers });
    $('#ck-res', root).textContent = showHeaders(r.status, r.reason, r.headers, r.body);
    for (const [k, v] of r.headers) if (k.toLowerCase() === 'set-cookie') {
      const [nv, ...attrs] = v.split(';').map((s) => s.trim());
      const i = nv.indexOf('=');
      const c = { value: nv.slice(i + 1), expires: Infinity, httpOnly: false, path: '/' };
      for (const a of attrs) { const [an, av] = a.split('='); if (/^max-age$/i.test(an)) c.expires = clock.now + Number(av) * 1000; if (/^httponly$/i.test(an)) c.httpOnly = true; if (/^path$/i.test(an)) c.path = av; }
      jar[nv.slice(0, i)] = c;
    }
    drawJar();
    $('#ck-v', root).innerHTML = cookie ? `<b>Cookie を付けて送りました</b>ブラウザが保存していた <code>${esc(cookie)}</code> を、自分で <code>Cookie</code> ヘッダに付けました。サーバはそれを読んで、1つ増やした値を <code>Set-Cookie</code> で返しています。` : '<b>Cookie なしで送りました</b>まだ何も保存していないので、<code>Cookie</code> ヘッダはありません。サーバは「1回目」と答え、<code>Set-Cookie</code> で <code>visits=1</code> を覚えさせます。';
  }
  root.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-ck]'); if (!b) return;
    const k = b.dataset.ck;
    if (k === 'open') { open(); return; }
    if (k === 'wait') { clock.now += 5 * 60 * 1000; drawJar(); $('#ck-v', root).innerHTML = Object.keys(jar).length ? '<b>5分たちました</b>まだ期限（Max-Age=600 = 10分）の中です。' : '<b>期限が切れました</b>Max-Age=600 秒を過ぎた Cookie は、ブラウザが捨てます。次に開くと、また「1回目」です。'; }
    if (k === 'clear') { jar = {}; drawJar(); $('#ck-v', root).innerHTML = '<b>Cookie を消しました</b>DevTools の Application → Cookies で消すのと同じです。'; }
    if (k === 'js') { alive(); const vis = Object.entries(jar).filter(([, c]) => !c.httpOnly).map(([n, c]) => `${n}=${c.value}`).join('; '); $('#ck-v', root).innerHTML = `<b>document.cookie → '${esc(vis)}'</b>${Object.values(jar).some((c) => c.httpOnly) ? '<code>HttpOnly</code> の Cookie は、ページの JavaScript から読めません。ブラウザがリクエストに付けて送るだけです。悪いスクリプトが入り込んでも盗めないようにするためです（第10部）。' : ''}`; }
  });
  drawJar();
})();

/* 5節 キャッシュ */
(() => {
  const root = $('#cache-lab');
  if (!root) return;
  const start = Date.UTC(2026, 10, 7, 1, 0, 0);
  const clock = makeClock(start);
  const server = FakeHttp.load($('#cache-src').textContent, { Date: clock.Date, crypto: { createHash } });
  let url = '/time', cache = {}, net = [], term = [];
  const t = () => `${Math.round((clock.now - start) / 1000)} 秒`;
  function draw(page) {
    const e = cache[url];
    $('#ca-clock', root).innerHTML = `<span>ページの中の時計</span><b>${new clock.Date().toLocaleTimeString('ja-JP')}（始めてから ${t()}）</b><span>${esc(url)} のキャッシュ</span><b>${e ? `保存してから ${Math.round((clock.now - e.at) / 1000)} 秒${e.maxAge !== null ? `・max-age=${e.maxAge}（${(clock.now - e.at) / 1000 < e.maxAge ? '新鮮' : '古い'}）` : ''}${e.noCache ? '・no-cache（使う前に毎回確かめる）' : ''}${e.etag ? `・ETag ${esc(e.etag)}` : ''}` : '無い'}</b>`;
    $('#ca-net', root).innerHTML = net.map(([cls, s]) => `<li class="${cls}">${s}</li>`).join('');
    $('#ca-term', root).textContent = term.join('\n');
    if (page !== undefined) $('#ca-page', root).textContent = page;
    for (const b of $$('[data-url]', root)) b.setAttribute('aria-pressed', String(b.dataset.url === url));
  }
  async function open(hard) {
    const e = cache[url];
    if (!hard && e && e.maxAge !== null && !e.noCache && (clock.now - e.at) / 1000 < e.maxAge) {
      net.push(['', `<code>GET ${url}</code> → 200 <strong>(disk cache)</strong>　サーバには聞いていない`]);
      draw(e.body); return;
    }
    const headers = { Host: '127.0.0.1:8104' };
    if (!hard && e && e.etag) headers['If-None-Match'] = e.etag;
    const r = await server.request({ method: 'GET', url, headers });
    term.push(...r.logs);
    const h = Object.fromEntries(r.headers.map(([k, v]) => [k.toLowerCase(), v]));
    if (r.status === 304) {
      e.at = clock.now;
      net.push(['warn', `<code>GET ${url}</code>（If-None-Match: ${esc(headers['If-None-Match'])}）→ <strong>304 Not Modified</strong>　ボディなし。手元のものを使う`]);
      draw(e.body); return;
    }
    const cc = h['cache-control'] || '';
    const m = /max-age=(\d+)/.exec(cc);
    cache[url] = { body: r.body, at: clock.now, maxAge: m ? +m[1] : null, noCache: /no-cache/.test(cc), etag: h.etag || null };
    net.push([r.status === 200 ? '' : 'ng', `<code>GET ${url}</code>${headers['If-None-Match'] ? `（If-None-Match: ${esc(headers['If-None-Match'])}）` : ''}${hard ? '（強制）' : ''} → <strong>${r.status}</strong>　${new TextEncoder().encode(r.body).length} バイトのボディを受け取った`]);
    draw(r.body);
  }
  root.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.url) { url = b.dataset.url; draw(''); return; }
    const k = b.dataset.ca; if (!k) return;
    if (k === 'open') open(false);
    if (k === 'hard') open(true);
    if (k === 't5') { clock.now += 5000; draw(); }
    if (k === 't30') { clock.now += 30000; draw(); }
    if (k === 'reset') { cache = {}; net = []; term = []; draw(''); }
  });
  draw('');
})();
})();
