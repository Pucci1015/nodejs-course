/* 第23章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch23/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s1-2-1": {"label": "1.2節 node samples/hello-express.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/hello-express.mjs"], [0, "w", 250], [0, "o", "typeof app = function"], [0, "o", "http://127.0.0.1:9300/ で待っています（Ctrl+C で止める）"]]},
  "te-s2-1-1": {"label": "2.1節 node hello.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node hello.mjs"], [0, "w", 250], [0, "o", "typeof app = function"], [0, "o", "http://127.0.0.1:9307/ で待っています（Ctrl+C で止める）"], [0, "o", "# 別のターミナルで"], [0, "$", "curl -i http://127.0.0.1:9307/hello/alice"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Content-Type: application/json; charset=utf-8"], [0, "o", "Content-Length: 43"], [0, "o", "ETag: W/\"2b-8U4nKxxhvOraYVei0Nz9wlWdPXI\""], [0, "o", "..."], [0, "o", ""], [0, "o", "{\"message\":\"こんにちは、aliceさん\"}"]]},
  "te-s2-2-1": {"label": "2.2節 curl -si http://127.0.0.1:9300/ | head -3", "panes": ["ターミナル"], "steps": [[0, "$", "curl -si http://127.0.0.1:9300/ | head -3"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "X-Powered-By: Express"], [0, "o", "Content-Type: text/html; charset=utf-8"]]},
  "te-s3-1-1": {"label": "3.1節 curl -s http://127.0.0.1:9301/tasks/42", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s http://127.0.0.1:9301/tasks/42"], [0, "w", 250], [0, "o", "{\"route\":\"GET /tasks/:id\",\"params\":{\"id\":\"42\"}}"], [0, "$", "curl -s http://127.0.0.1:9301/files/docs/guide.txt"], [0, "w", 250], [0, "o", "{\"route\":\"GET /files/*path\",\"params\":{\"path\":[\"docs\",\"guide.txt\"]}}"], [0, "$", "curl -s http://127.0.0.1:9301/archive"], [0, "w", 250], [0, "o", "{\"route\":\"GET /archive{/:year}\",\"params\":{}}"], [0, "$", "curl -s http://127.0.0.1:9301/archive/2026"], [0, "w", 250], [0, "o", "{\"route\":\"GET /archive{/:year}\",\"params\":{\"year\":\"2026\"}}"]]},
  "te-s3-2-1": {"label": "3.2節 curl -s 'http://127.0.0.1:9301/tasks?tag=a&tag=b&page=2'", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s 'http://127.0.0.1:9301/tasks?tag=a&tag=b&page=2'"], [0, "w", 250], [0, "o", "{\"route\":\"GET /tasks\",\"query\":{\"tag\":[\"a\",\"b\"],\"page\":\"2\"}}"]]},
  "te-s3-2-2": {"label": "3.2節 node routes.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node routes.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -s 'http://127.0.0.1:9307/tasks?tag=a&tag=node'"], [0, "w", 250], [0, "o", "[{\"id\":2,\"title\":\"第23章を読む\",\"tags\":[\"勉強\",\"node\"]}]"], [0, "$", "curl -s http://127.0.0.1:9307/tasks/stats"], [0, "w", 250], [0, "o", "{\"count\":2}"], [0, "$", "curl -s http://127.0.0.1:9307/tasks/2"], [0, "w", 250], [0, "o", "{\"id\":2,\"title\":\"第23章を読む\",\"tags\":[\"勉強\",\"node\"]}"], [0, "$", "curl -si http://127.0.0.1:9307/tasks/9 | head -1"], [0, "w", 250], [0, "o", "HTTP/1.1 404 Not Found"]]},
  "te-s3-3-1": {"label": "3.3節 curl -si -X DELETE http://127.0.0.1:9301/tasks | head -1", "panes": ["ターミナル"], "steps": [[0, "$", "curl -si -X DELETE http://127.0.0.1:9301/tasks | head -1"], [0, "w", 250], [0, "o", "HTTP/1.1 404 Not Found"], [0, "$", "curl -s http://127.0.0.1:9301/TASKS/"], [0, "w", 250], [0, "o", "{\"route\":\"GET /tasks\",\"query\":{}}"], [0, "$", "curl -si -X OPTIONS http://127.0.0.1:9301/tasks | tr -d '\\r' | grep -E '^(HTTP|Allow)'"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Allow: GET, HEAD, POST"]]},
  "te-s4-1-1": {"label": "4.1節 curl -si http://127.0.0.1:9302/send/text | tr -d '\\r' | grep -E '^(HTTP|Content-Type|ETag)'", "panes": ["ターミナル"], "steps": [[0, "$", "curl -si http://127.0.0.1:9302/send/text | tr -d '\\r' | grep -E '^(HTTP|Content-Type|ETag)'"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Content-Type: text/html; charset=utf-8"], [0, "o", "ETag: W/\"27-A/ziWt8YM9pWqE3CWXvSw/xvxFs\""], [0, "$", "curl -si http://127.0.0.1:9302/send/number"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Content-Type: application/json; charset=utf-8"], [0, "o", "…"], [0, "o", "404"]]},
  "te-s5-1-1": {"label": "5.1節 curl -s -H 'Content-Type: application/json' -d '{\"title\":\"牛乳\"}' http://127.0.0.1:9303/json", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s -H 'Content-Type: application/json' -d '{\"title\":\"牛乳\"}' http://127.0.0.1:9303/json"], [0, "w", 250], [0, "o", "{\"type\":\"object\",\"body\":{\"title\":\"牛乳\"}}"], [0, "$", "curl -s -H 'Content-Type: text/plain' -d '{\"title\":\"牛乳\"}' http://127.0.0.1:9303/json"], [0, "w", 250], [0, "o", "{\"type\":\"undefined\",\"body\":null}"], [0, "$", "curl -si -H 'Content-Type: application/json' -d '{\"title\":' http://127.0.0.1:9303/json | head -1"], [0, "w", 250], [0, "o", "HTTP/1.1 400 Bad Request"], [0, "$", "curl -s -d 'title=牛乳&tag=a&tag=b' http://127.0.0.1:9303/form"], [0, "w", 250], [0, "o", "{\"body\":{\"title\":\"牛乳\",\"tag\":[\"a\",\"b\"]}}"]]},
  "te-s5-1-2": {"label": "5.1節 node body.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node body.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -i -H 'Content-Type: application/json' -d '{\"title\":\" 牛乳 \"}' http://127.0.0.1:9307/tasks"], [0, "w", 250], [0, "o", "HTTP/1.1 201 Created"], [0, "o", "Location: /tasks/1"], [0, "o", "..."], [0, "o", "{\"id\":1,\"title\":\"牛乳\"}"], [0, "$", "curl -si -d 'title=x' http://127.0.0.1:9307/tasks | head -1"], [0, "w", 250], [0, "o", "HTTP/1.1 415 Unsupported Media Type"], [0, "$", "curl -s -H 'Content-Type: application/json' -d '{\"title\":1}' http://127.0.0.1:9307/tasks"], [0, "w", 250], [0, "o", "{\"error\":\"title は 1〜100 文字で書いてください\"}"]]},
  "te-s6-1": {"label": "6節 curl -si http://127.0.0.1:9304/assets/style.css | tr -d '\\r' | head -7", "panes": ["ターミナル"], "steps": [[0, "$", "curl -si http://127.0.0.1:9304/assets/style.css | tr -d '\\r' | head -7"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Accept-Ranges: bytes"], [0, "o", "Cache-Control: public, max-age=3600"], [0, "o", "Last-Modified: Thu, 05 Nov 2026 19:02:07 GMT"], [0, "o", "ETag: W/\"e3-1a1ad16fb98\""], [0, "o", "Content-Type: text/css; charset=utf-8"], [0, "o", "Content-Length: 227"], [0, "$", "curl -s http://127.0.0.1:9304/.env.example"], [0, "w", 250], [0, "o", "見つかりません: /.env.example"], [0, "$", "curl -s --path-as-is http://127.0.0.1:9304/assets/../static-demo.mjs"], [0, "w", 250], [0, "o", "見つかりません: /assets/../static-demo.mjs"]]},
  "te-s7-1": {"label": "7節 curl -s 'http://127.0.0.1:9306/?q=<b>' | grep 検索", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s 'http://127.0.0.1:9306/?q=<b>' | grep 検索"], [0, "w", 250], [0, "o", "    <p>検索: 「&lt;b&gt;」</p>"]]},
  "te-s8-2-1": {"label": "8.2節 node samples/error-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/error-demo.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -s http://127.0.0.1:9305/sync | grep pre"], [0, "w", 250], [0, "o", "<pre>Error: DB に接続できません: postgres://app:dev-only-password@127.0.0.1/app<br> &nbsp; &nbsp;at file:///…/error-demo.mjs:15:9<br> …"], [0, "o", ""], [0, "$", "NODE_ENV=production node samples/error-demo.mjs"], [0, "w", 250], [0, "$", "curl -s http://127.0.0.1:9305/sync | grep pre"], [0, "w", 250], [0, "o", "<pre>Internal Server Error</pre>"]]},
  "te-s8-2-2": {"label": "8.2節 CUSTOM=1 node samples/error-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "CUSTOM=1 node samples/error-demo.mjs"], [0, "w", 250], [0, "$", "curl -s http://127.0.0.1:9305/sync"], [0, "w", 250], [0, "o", "{\"error\":\"internal\",\"message\":\"サーバのエラーです\"}"], [0, "$", "curl -s http://127.0.0.1:9305/teapot"], [0, "w", 250], [0, "o", "{\"error\":\"error\",\"message\":\"ティーポットなのでコーヒーは入れられません\"}"]]},
  "te-s8-2-3": {"label": "8.2節 node errors.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node errors.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -i http://127.0.0.1:9307/boom"], [0, "w", 250], [0, "o", "HTTP/1.1 500 Internal Server Error"], [0, "o", "..."], [0, "o", "{\"error\":\"internal\",\"message\":\"サーバのエラーです\"}"], [0, "$", "curl -s http://127.0.0.1:9307/teapot"], [0, "w", 250], [0, "o", "{\"error\":\"error\",\"message\":\"ティーポットなのでコーヒーは入れられません\"}"], [0, "$", "curl -s http://127.0.0.1:9307/nothing"], [0, "w", 250], [0, "o", "{\"error\":\"not_found\",\"message\":\"GET /nothing はありません\"}"]]},
  "ex-ex1-1": {"label": "問題1 node --test params.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test params.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test greet-app.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test greet-app.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node --test error-handlers.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test error-handlers.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex9-1": {"label": "問題9 bash check-notes.sh", "panes": ["ターミナル"], "steps": [[0, "$", "bash check-notes.sh"], [0, "w", 250], [0, "o", "[OK] 1. GET /notes は 2件"], [0, "o", "[OK] 2. ?tag=NODE（大文字）でも 1件"], [0, "e", "[NG] 3. ?tag=a&tag=b（2つ）は 400"], [0, "o", "     期待: 400"], [0, "o", "     実際: 500"], [0, "o", "…"], [0, "o", "19 個の確認が失敗しました"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "express", "term": "Express", "match": ["Express"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "Node.js でいちばん使われている Web フレームワーク。<code>node:http</code> の <code>req</code>・<code>res</code> に便利なものを足し、ルートの表・ミドルウェア・エラーの扱いを用意する。", "more": "2014年からの 4 系と、2024年に出た 5 系がある。この教材は 5 系。"},
  {"id": "werkzeug", "term": "Werkzeug", "match": ["Werkzeug"], "ref": "#s1-1", "refLabel": "1.1節", "short": "Flask の中で、HTTP のリクエストを読んでレスポンスを書く部分を受け持つ Python のライブラリ。 |"},
  {"id": "wsgi", "term": "WSGI", "en": "Web Server Gateway Interface", "match": ["WSGI"], "ref": "#s1-1", "refLabel": "1.1節", "short": "Python の Web サーバとアプリの間の決まり。アプリは「環境の辞書と、ヘッダを返す関数」を受け取る関数。", "more": "Node.js では <code>(req, res)</code> を受け取る関数がこれにあたる。"},
  {"id": "stacktrace", "term": "スタックトレース", "en": "stack trace", "match": ["スタックトレース"], "ref": "#s1-1", "refLabel": "1.1節", "short": "例外が起きるまでに呼ばれた関数の並び（ファイル名と行番号）。", "more": "客に見せると、ファイルの場所や中の作りが漏れる（8.2節）。"},
  {"id": "poweredby", "term": "X-Powered-By", "match": ["X-Powered-By"], "ref": "#s2-2", "refLabel": "2.2節", "short": "Express が既定で付ける、何で動いているかを知らせるヘッダ。<code>app.disable('x-powered-by')</code> で消す。 |"},
  {"id": "pathparam", "term": "パスパラメータ", "en": "path parameter", "match": ["パスパラメータ"], "ref": "#s3-1", "refLabel": "3.1節", "short": "ルートの <code>:id</code> の所にあたる URL の一部。<code>req.params.id</code> で、いつも文字列として読む。 |"},
  {"id": "wildcard", "term": "*名前", "en": "wildcard", "match": ["*path"], "ref": "#s3-1", "refLabel": "3.1節", "short": "Express 5 のルートで「残り全部」。値は <code>/</code> で分けた配列になる。", "more": "4 系の <code>*</code> だけの書き方は、5 系ではエラー。"},
  {"id": "reqquery", "term": "req.query", "match": ["req.query"], "ref": "#s3-2", "refLabel": "3.2節", "short": "URL の <code>?</code> の後をオブジェクトにしたもの。同じ名前が2回以上あると配列になる。", "more": "Express 5 の既定（<code>simple</code>）は <code>node:querystring</code> の <code>parse</code> で読み、<code>a[b]</code> を入れ子にしない。"},
  {"id": "nullproto", "term": "null プロトタイプ", "en": "null prototype", "match": ["null prototype"], "ref": "#s3-2", "refLabel": "3.2節", "short": "<code>Object.create(null)</code> で作った、プロトタイプの無いオブジェクト。<code>__proto__</code> もただのキーになる。 |"},
  {"id": "approute", "term": "app.route", "match": ["app.route"], "ref": "#s3-4", "refLabel": "3.4節", "short": "同じパスに、メソッドごとのハンドラをまとめて書く書き方。 |"},
  {"id": "ressend", "term": "res.send", "match": ["res.send"], "ref": "#s4-1", "refLabel": "4.1節", "short": "渡した値の種類で Content-Type を決めて返す。文字列は HTML、オブジェクトは JSON。数を渡すと、数の JSON を 200 で返す（4 系ではステータスの意味だった）。 |"},
  {"id": "weaketag", "term": "弱い ETag", "en": "weak ETag", "match": ["弱い ETag"], "ref": "#s4-1", "refLabel": "4.1節", "short": "<code>W/\"…\"</code> の形の ETag。中身が「意味として同じ」ことを表す。<code>res.send</code>・<code>res.json</code> が本文から自動で付ける。 |"},
  {"id": "headerssent", "term": "ERR_HTTP_HEADERS_SENT", "match": ["ERR_HTTP_HEADERS_SENT"], "ref": "#s4-2", "refLabel": "4.2節", "short": "もう送ったレスポンスに、もう一度ヘッダや本文を書こうとしたときの例外。 |"},
  {"id": "trustproxy", "term": "trust proxy", "match": ["trust proxy"], "ref": "#s4-3", "refLabel": "4.3節", "short": "<code>X-Forwarded-For</code> などのヘッダを信じて <code>req.ip</code>・<code>req.protocol</code> を決める設定。信じてよいプロキシを正しく指定する。", "more": "第12部 第62章で扱う。"},
  {"id": "bodyparser", "term": "express.json()", "en": "express.json", "match": ["express.json()"], "ref": "#s5-1", "refLabel": "5.1節", "short": "リクエストのボディを JSON として読み、<code>req.body</code> に入れるミドルウェア。Content-Type が違うと何もしない。", "more": "上限は既定で 100kb。超えると 413。"},
  {"id": "expstatic", "term": "express.static", "match": ["express.static"], "ref": "#s6", "refLabel": "6節", "short": "第19章の <code>serveStatic</code> と同じ仕事をするミドルウェア。指定したフォルダの中は、すべて公開される。 |"},
  {"id": "viewengine", "term": "ビューエンジン", "en": "view engine", "match": ["ビューエンジン"], "ref": "#s7", "refLabel": "7節", "short": "<code>res.render</code> が使う、テンプレートから HTML を作る関数。Express には入っていないので登録する。 |"},
  {"id": "reslocals", "term": "res.locals", "match": ["res.locals"], "ref": "#s7", "refLabel": "7節", "short": "このリクエストだけでテンプレートに渡す値の入れ物。<code>app.locals</code> はすべての画面で使う値。 |"},
  {"id": "nodeenv", "term": "NODE_ENV", "match": ["NODE_ENV"], "ref": "#s8-2", "refLabel": "8.2節", "short": "開発か本番かを知らせる環境変数。Express は <code>production</code> でなければ、エラーの中身を客に見せる。 |"},
  {"id": "errorhandler", "term": "エラーハンドラ", "en": "error handler", "match": ["エラーハンドラ"], "ref": "#s8-2", "refLabel": "8.2節", "short": "引数が4つ <code>(err, req, res, next)</code> の関数。エラーを受け取って、決めた形で返す。いちばん最後に置く。 |"}
];

Course.init({ key: 'ch23', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
/* 3節 Express 5 のルートの選び方 */
const P2R = (() => {
  const exports = {};
  /* path-to-regexp 8.4.2（Express 5 のルーターが使う部品）の dist/index.js をそのまま入れたもの。MIT License, Copyright (c) 2014 Blake Embrey */
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PathError = exports.TokenData = void 0;
exports.parse = parse;
exports.compile = compile;
exports.match = match;
exports.pathToRegexp = pathToRegexp;
exports.stringify = stringify;
const DEFAULT_DELIMITER = "/";
const NOOP_VALUE = (value) => value;
const ID_START = /^[$_\p{ID_Start}]$/u;
const ID_CONTINUE = /^[$\u200c\u200d\p{ID_Continue}]$/u;
const ID = /^[$_\p{ID_Start}][$\u200c\u200d\p{ID_Continue}]*$/u;
/**
 * Escape text for stringify to path.
 */
function escapeText(str) {
    return str.replace(/[{}()\[\]+?!:*\\]/g, "\\$&");
}
/**
 * Escape a regular expression string.
 */
function escape(str) {
    return str.replace(/[.+*?^${}()[\]|/\\]/g, "\\$&");
}
/**
 * Tokenized path instance.
 */
class TokenData {
    constructor(tokens, originalPath) {
        this.tokens = tokens;
        this.originalPath = originalPath;
    }
}
exports.TokenData = TokenData;
/**
 * ParseError is thrown when there is an error processing the path.
 */
class PathError extends TypeError {
    constructor(message, originalPath) {
        let text = message;
        if (originalPath)
            text += `: ${originalPath}`;
        text += `; visit https://git.new/pathToRegexpError for info`;
        super(text);
        this.originalPath = originalPath;
    }
}
exports.PathError = PathError;
/**
 * Parse a string for the raw tokens.
 */
function parse(str, options = {}) {
    const { encodePath = NOOP_VALUE } = options;
    const chars = [...str];
    let index = 0;
    function consumeUntil(end) {
        const output = [];
        let path = "";
        function writePath() {
            if (!path)
                return;
            output.push({
                type: "text",
                value: encodePath(path),
            });
            path = "";
        }
        while (index < chars.length) {
            const value = chars[index++];
            if (value === end) {
                writePath();
                return output;
            }
            if (value === "\\") {
                if (index === chars.length) {
                    throw new PathError(`Unexpected end after \\ at index ${index}`, str);
                }
                path += chars[index++];
                continue;
            }
            if (value === ":" || value === "*") {
                const type = value === ":" ? "param" : "wildcard";
                let name = "";
                if (ID_START.test(chars[index])) {
                    do {
                        name += chars[index++];
                    } while (ID_CONTINUE.test(chars[index]));
                }
                else if (chars[index] === '"') {
                    let quoteStart = index;
                    while (index < chars.length) {
                        if (chars[++index] === '"') {
                            index++;
                            quoteStart = 0;
                            break;
                        }
                        // Increment over escape characters.
                        if (chars[index] === "\\")
                            index++;
                        name += chars[index];
                    }
                    if (quoteStart) {
                        throw new PathError(`Unterminated quote at index ${quoteStart}`, str);
                    }
                }
                if (!name) {
                    throw new PathError(`Missing parameter name at index ${index}`, str);
                }
                writePath();
                output.push({ type, name });
                continue;
            }
            if (value === "{") {
                writePath();
                output.push({
                    type: "group",
                    tokens: consumeUntil("}"),
                });
                continue;
            }
            if (value === "}" ||
                value === "(" ||
                value === ")" ||
                value === "[" ||
                value === "]" ||
                value === "+" ||
                value === "?" ||
                value === "!") {
                throw new PathError(`Unexpected ${value} at index ${index - 1}`, str);
            }
            path += value;
        }
        if (end) {
            throw new PathError(`Unexpected end at index ${index}, expected ${end}`, str);
        }
        writePath();
        return output;
    }
    return new TokenData(consumeUntil(""), str);
}
/**
 * Compile a string to a template function for the path.
 */
function compile(path, options = {}) {
    const { encode = encodeURIComponent, delimiter = DEFAULT_DELIMITER } = options;
    const data = typeof path === "object" ? path : parse(path, options);
    const fn = tokensToFunction(data.tokens, delimiter, encode);
    return function path(params = {}) {
        const missing = [];
        const path = fn(params, missing);
        if (missing.length) {
            throw new TypeError(`Missing parameters: ${missing.join(", ")}`);
        }
        return path;
    };
}
function tokensToFunction(tokens, delimiter, encode) {
    const encoders = tokens.map((token) => tokenToFunction(token, delimiter, encode));
    return (data, missing) => {
        let result = "";
        for (const encoder of encoders) {
            result += encoder(data, missing);
        }
        return result;
    };
}
/**
 * Convert a single token into a path building function.
 */
function tokenToFunction(token, delimiter, encode) {
    if (token.type === "text")
        return () => token.value;
    if (token.type === "group") {
        const fn = tokensToFunction(token.tokens, delimiter, encode);
        return (data, missing) => {
            const len = missing.length;
            const value = fn(data, missing);
            if (missing.length === len)
                return value;
            missing.length = len; // Reset optional group.
            return "";
        };
    }
    const encodeValue = encode || NOOP_VALUE;
    if (token.type === "wildcard" && encode !== false) {
        return (data, missing) => {
            const value = data[token.name];
            if (value == null) {
                missing.push(token.name);
                return "";
            }
            if (!Array.isArray(value) || value.length === 0) {
                throw new TypeError(`Expected "${token.name}" to be a non-empty array`);
            }
            let result = "";
            for (let i = 0; i < value.length; i++) {
                if (typeof value[i] !== "string") {
                    throw new TypeError(`Expected "${token.name}/${i}" to be a string`);
                }
                if (i > 0)
                    result += delimiter;
                result += encodeValue(value[i]);
            }
            return result;
        };
    }
    return (data, missing) => {
        const value = data[token.name];
        if (value == null) {
            missing.push(token.name);
            return "";
        }
        if (typeof value !== "string") {
            throw new TypeError(`Expected "${token.name}" to be a string`);
        }
        return encodeValue(value);
    };
}
/**
 * Transform a path into a match function.
 */
function match(path, options = {}) {
    const { decode = decodeURIComponent, delimiter = DEFAULT_DELIMITER } = options;
    const { regexp, keys } = pathToRegexp(path, options);
    const decoders = keys.map((key) => {
        if (decode === false)
            return NOOP_VALUE;
        if (key.type === "param")
            return decode;
        return (value) => value.split(delimiter).map(decode);
    });
    return function match(input) {
        const m = regexp.exec(input);
        if (!m)
            return false;
        const path = m[0];
        const params = Object.create(null);
        for (let i = 1; i < m.length; i++) {
            if (m[i] === undefined)
                continue;
            const key = keys[i - 1];
            const decoder = decoders[i - 1];
            params[key.name] = decoder(m[i]);
        }
        return { path, params };
    };
}
/**
 * Transform a path into a regular expression and capture keys.
 */
function pathToRegexp(path, options = {}) {
    const { delimiter = DEFAULT_DELIMITER, end = true, sensitive = false, trailing = true, } = options;
    const keys = [];
    let source = "";
    let combinations = 0;
    function process(path) {
        if (Array.isArray(path)) {
            for (const p of path)
                process(p);
            return;
        }
        const data = typeof path === "object" ? path : parse(path, options);
        flatten(data.tokens, 0, [], (tokens) => {
            if (combinations >= 256) {
                throw new PathError("Too many path combinations", data.originalPath);
            }
            if (combinations > 0)
                source += "|";
            source += toRegExpSource(tokens, delimiter, keys, data.originalPath);
            combinations++;
        });
    }
    process(path);
    let pattern = `^(?:${source})`;
    if (trailing)
        pattern += "(?:" + escape(delimiter) + "$)?";
    pattern += end ? "$" : "(?=" + escape(delimiter) + "|$)";
    return { regexp: new RegExp(pattern, sensitive ? "" : "i"), keys };
}
/**
 * Generate a flat list of sequence tokens from the given tokens.
 */
function flatten(tokens, index, result, callback) {
    while (index < tokens.length) {
        const token = tokens[index++];
        if (token.type === "group") {
            const len = result.length;
            flatten(token.tokens, 0, result, (seq) => flatten(tokens, index, seq, callback));
            result.length = len;
            continue;
        }
        result.push(token);
    }
    callback(result);
}
/**
 * Transform a flat sequence of tokens into a regular expression.
 */
function toRegExpSource(tokens, delimiter, keys, originalPath) {
    let result = "";
    let backtrack = "";
    let wildcardBacktrack = "";
    let prevCaptureType = 0;
    let hasSegmentCapture = 0;
    let index = 0;
    function hasInSegment(index, type) {
        while (index < tokens.length) {
            const token = tokens[index++];
            if (token.type === type)
                return true;
            if (token.type === "text") {
                if (token.value.includes(delimiter))
                    break;
            }
        }
        return false;
    }
    function peekText(index) {
        let result = "";
        while (index < tokens.length) {
            const token = tokens[index++];
            if (token.type !== "text")
                break;
            result += token.value;
        }
        return result;
    }
    while (index < tokens.length) {
        const token = tokens[index++];
        if (token.type === "text") {
            result += escape(token.value);
            backtrack += token.value;
            if (prevCaptureType === 2)
                wildcardBacktrack += token.value;
            if (token.value.includes(delimiter))
                hasSegmentCapture = 0;
            continue;
        }
        if (token.type === "param" || token.type === "wildcard") {
            if (prevCaptureType && !backtrack) {
                throw new PathError(`Missing text before "${token.name}" ${token.type}`, originalPath);
            }
            if (token.type === "param") {
                result +=
                    hasSegmentCapture & 2 // Seen wildcard in segment.
                        ? `(${negate(delimiter, backtrack)}+)`
                        : hasInSegment(index, "wildcard") // See wildcard later in segment.
                            ? `(${negate(delimiter, peekText(index))}+)`
                            : hasSegmentCapture & 1 // Seen parameter in segment.
                                ? `(${negate(delimiter, backtrack)}+|${escape(backtrack)})`
                                : `(${negate(delimiter, "")}+)`;
                hasSegmentCapture |= prevCaptureType = 1;
            }
            else {
                result +=
                    hasSegmentCapture & 2 // Seen wildcard in segment.
                        ? `(${negate(backtrack, "")}+)`
                        : wildcardBacktrack // No capture in segment, seen wildcard in path.
                            ? `(${negate(wildcardBacktrack, "")}+|${negate(delimiter, "")}+)`
                            : `([^]+)`;
                wildcardBacktrack = "";
                hasSegmentCapture |= prevCaptureType = 2;
            }
            keys.push(token);
            backtrack = "";
            continue;
        }
        throw new TypeError(`Unknown token type: ${token.type}`);
    }
    return result;
}
/**
 * Block backtracking on previous text/delimiter.
 */
function negate(a, b) {
    if (b.length > a.length)
        return negate(b, a); // Longest string first.
    if (a === b)
        b = ""; // Cleaner regex strings, no duplication.
    if (b.length > 1)
        return `(?:(?!${escape(a)}|${escape(b)})[^])`;
    if (a.length > 1)
        return `(?:(?!${escape(a)})[^${escape(b)}])`;
    return `[^${escape(a + b)}]`;
}
/**
 * Stringify an array of tokens into a path string.
 */
function stringifyTokens(tokens, index) {
    let value = "";
    while (index < tokens.length) {
        const token = tokens[index++];
        if (token.type === "text") {
            value += escapeText(token.value);
            continue;
        }
        if (token.type === "group") {
            value += "{" + stringifyTokens(token.tokens, 0) + "}";
            continue;
        }
        if (token.type === "param") {
            value += ":" + stringifyName(token.name, tokens[index]);
            continue;
        }
        if (token.type === "wildcard") {
            value += "*" + stringifyName(token.name, tokens[index]);
            continue;
        }
        throw new TypeError(`Unknown token type: ${token.type}`);
    }
    return value;
}
/**
 * Stringify token data into a path string.
 */
function stringify(data) {
    return stringifyTokens(data.tokens, 0);
}
/**
 * Stringify a parameter name, escaping when it cannot be emitted directly.
 */
function stringifyName(name, next) {
    if (!ID.test(name))
        return JSON.stringify(name);
    if ((next === null || next === void 0 ? void 0 : next.type) === "text" && ID_CONTINUE.test(next.value[0])) {
        return JSON.stringify(name);
    }
    return name;
}
  return exports;
})();
/* Express 5（router 2.x）が「どのルートを選ぶか」を写したもの。
   ルートの一致は、本物の path-to-regexp（P2R）をそのまま使う。
   router の lib/layer.js（decodeParam・loosen・matcher）と index.js（ルートを探すループ・OPTIONS の Allow）、
   finalhandler の「Cannot GET /x」、Express 5 の既定のクエリの読み方（node:querystring の parse）を写した。 */
globalThis.ExpressModel = (() => {
  function decodeParam(val) {
    if (typeof val !== 'string' || val.length === 0) return val;
    try {
      return decodeURIComponent(val);
    } catch (err) {
      if (err instanceof URIError) {
        err.message = "Failed to decode param '" + val + "'";
        err.status = 400;
      }
      throw err;
    }
  }
  const TRAILING_SLASH_REGEXP = /\/+$/;
  const loosen = (path) => (path === '/' ? path : String(path).replace(TRAILING_SLASH_REGEXP, ''));

  function route(methods, path, body) {
    return { path, methods, body };
  }
  function matcher(path, opts) {
    return P2R.match(opts.strict ? path : loosen(path), {
      sensitive: opts.sensitive,
      end: true,
      trailing: !opts.strict,
      decode: decodeParam,
    });
  }
  function handlesMethod(r, method) {
    let name = method.toLowerCase();
    if (name === 'head' && !r.methods.includes('head')) name = 'get';
    return r.methods.includes(name);
  }
  function methodsOf(r) {
    const m = r.methods.map((x) => x.toUpperCase());
    if (r.methods.includes('get') && !r.methods.includes('head')) m.push('HEAD');
    return m;
  }

  /* node:querystring の parse と同じ結果になるように、URLSearchParams で読む（同じ名前が2回以上なら配列） */
  function parseQuery(qs) {
    const out = Object.create(null);
    for (const [k, v] of new URLSearchParams(qs)) {
      if (!(k in out)) out[k] = v;
      else if (Array.isArray(out[k])) out[k].push(v);
      else out[k] = [out[k], v];
    }
    return out;
  }

  /* encodeurl（finalhandler が「Cannot GET …」に使う） */
  const ENCODE_CHARS_REGEXP =
    /(?:[^\x21\x23-\x3B\x3D\x3F-\x5F\x61-\x7A\x7C\x7E]|%(?:[^0-9A-Fa-f]|[0-9A-Fa-f][^0-9A-Fa-f]|$))+/g;
  const encodeUrl = (s) => String(s).replace(ENCODE_CHARS_REGEXP, encodeURI);

  /* routes: [{ methods: ['get'], path: '/tasks/:id', body(req) → { status, json } }]
     返すもの: { status, allow?, text?, json?, route? } */
  function handle(routes, method, url, opts = {}) {
    const q = url.indexOf('?');
    const pathname = q === -1 ? url : url.slice(0, q);
    const query = parseQuery(q === -1 ? '' : url.slice(q + 1));
    const options = method === 'OPTIONS' ? [] : null;
    let layerError = null;
    for (const r of routes) {
      let m;
      try {
        m = (r.m ??= {})[`${!!opts.strict}${!!opts.sensitive}`] ??= matcher(r.path, opts);
        m = m(pathname);
      } catch (err) {
        layerError = layerError || err;
        continue;
      }
      if (!m) continue;
      if (layerError) continue;
      const has = handlesMethod(r, method);
      if (!has && method === 'OPTIONS') options.push(...methodsOf(r));
      if (!has && method !== 'HEAD') continue;
      if (!has) continue; // HEAD で GET も無いルート（この表には無い）
      const res = r.body({ params: m.params, query });
      return { status: res.status ?? 200, json: method === 'HEAD' ? undefined : res.json, route: r, params: m.params };
    }
    if (layerError) return { status: layerError.status ?? 500, text: `${layerError.name}: ${layerError.message}` };
    if (options && options.length) {
      const allow = Object.keys(Object.fromEntries(options.map((x) => [x, true]))).sort().join(', ');
      return { status: 200, allow, text: allow };
    }
    return { status: 404, text: `Cannot ${method} ${encodeUrl(pathname)}` };
  }
  return { handle, route, parseQuery };
})();
(() => {
  const root = $('#ex-route-lab');
  if (!root) return;
  const M = ExpressModel;
  const ROUTES = [
    M.route(['get'], '/tasks', (r) => ({ json: { route: 'GET /tasks', query: r.query } })),
    M.route(['get'], '/tasks/stats', () => ({ json: { route: 'GET /tasks/stats' } })),
    M.route(['get'], '/tasks/:id', (r) => ({ json: { route: 'GET /tasks/:id', params: r.params } })),
    M.route(['post'], '/tasks', () => ({ status: 201, json: { route: 'POST /tasks' } })),
    M.route(['get'], '/files/*path', (r) => ({ json: { route: 'GET /files/*path', params: r.params } })),
    M.route(['get'], '/archive{/:year}', (r) => ({ json: { route: 'GET /archive{/:year}', params: r.params } })),
    M.route(['get', 'put'], '/settings', () => ({ json: { route: 'GET|PUT /settings' } })),
  ];
  const f = (id) => $(`#${id}`, root);
  function draw() {
    const typed = f('xr-url').value.trim() || '/';
    let url = typed.replace(/[^\x21-\x7e]/gu, (c) => encodeURIComponent(c));
    if (!url.startsWith('/')) url = '/' + url;
    const method = f('xr-method').value;
    const r = M.handle(ROUTES, method, url, { strict: f('xr-strict').checked, sensitive: f('xr-sensitive').checked });
    let html;
    if (r.json !== undefined) {
      html = `<b>${r.status}</b>ルート <code>${esc(r.route.path)}</code><br><code>${esc(JSON.stringify(r.json))}</code>`;
    } else if (r.route) {
      html = `<b>${r.status}</b>ルート <code>${esc(r.route.path)}</code>（HEAD なので本文は送らない）`;
    } else if (r.allow) {
      html = `<b>${r.status}</b>Express が自動で答える。Allow: <code>${esc(r.allow)}</code>（本文にも同じ文字）`;
    } else if (r.status === 404) {
      html = `<b class="bad">404</b>どのルートにもあてはまらない。HTML の「${esc(r.text)}」${method === 'HEAD' ? '（HEAD なので本文は送らない）' : ''}`;
    } else {
      html = `<b class="bad">${r.status}</b>${esc(r.text)}（Express の既定のエラーハンドラが返す）`;
    }
    if (url !== typed) html += `<br>送った URL: <code>${esc(url)}</code>`;
    f('xr-out').innerHTML = html;
  }
  root.addEventListener('input', draw);
  root.addEventListener('change', draw);
  $$('[data-r]', root).forEach((b) =>
    b.addEventListener('click', () => {
      const [m, u] = b.dataset.r.split(' ');
      f('xr-method').value = m;
      f('xr-url').value = u;
      draw();
    }),
  );
  draw();
})();
})();
