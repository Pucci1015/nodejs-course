/* 第28章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch28/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s3-1-1": {"label": "3.1節 node fastify-try.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node fastify-try.mjs"], [0, "w", 250], [0, "o", "{\"name\":\"alice\"} → 201 {\"id\":1,\"name\":\"alice\"}"], [0, "o", "{\"name\":\"\"} → 400 {\"statusCode\":400,\"code\":\"FST_ERR_VALIDATION\",\"error\":\"Bad Request\",\"message\":\"body/name must NOT have fewer than 1 characters\"}"], [0, "o", "{\"name\":\"bob\",\"role\":\"admin\"} → 400 {\"statusCode\":400,\"code\":\"FST_ERR_VALIDATION\",\"error\":\"Bad Request\",\"message\":\"body must NOT have additional properties\"}"]]},
  "te-s4-2-1": {"label": "4.2節 node hono-try.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node hono-try.mjs"], [0, "w", 250], [0, "o", "200 application/json { message: 'こんにちは、alice さん' }"], [0, "o", "201 { you_sent: { n: 1 } }"], [0, "o", "true"], [0, "o", "http://127.0.0.1:9357/ で待っています"], [0, "o", "# 別のターミナルで"], [0, "$", "curl -s http://127.0.0.1:9357/hello/bob"], [0, "w", 250], [0, "o", "{\"message\":\"こんにちは、bob さん\"}"], [0, "$", "curl -s http://127.0.0.1:9357/nothing"], [0, "w", 250], [0, "o", "404 Not Found"]]},
  "te-s5-1-1": {"label": "5.1節 node web-serve.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node web-serve.mjs"], [0, "w", 250], [0, "o", "200 { sum: 3 }"], [0, "o", "http://127.0.0.1:9357/ で待っています"], [0, "o", "# 別のターミナルで"], [0, "$", "curl -s 'http://127.0.0.1:9357/add?a=2&b=3'"], [0, "w", 250], [0, "o", "{\"sum\":5}"], [0, "$", "curl -s 'http://127.0.0.1:9357/add?a=x&b=3'"], [0, "w", 250], [0, "o", "{\"error\":\"a と b は整数です\"}"]]},
  "te-s6-1": {"label": "6節 node --test samples/contract.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test samples/contract.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 28"], [0, "o", "ℹ fail 0"]]},
  "ex-ex1-1": {"label": "問題1 node --test web-json.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test web-json.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test hello-hono.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test hello-hono.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node --test fastify-basic.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test fastify-basic.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "fastify", "term": "Fastify", "match": ["Fastify"], "ref": "#s1", "refLabel": "1節", "short": "速さとスキーマを大事にする Node.js の Web フレームワーク。JSON Schema で入力と出力を決める。 |"},
  {"id": "hono", "term": "Hono", "match": ["Hono"], "ref": "#s1", "refLabel": "1節", "short": "Web 標準の <code>Request</code>・<code>Response</code> だけで書く、小さな Web フレームワーク。Node.js 以外でも動く。 |"},
  {"id": "koa", "term": "Koa", "match": ["Koa"], "ref": "#s1", "refLabel": "1節", "short": "Express を作った人たちの次のフレームワーク。<code>await next()</code> で後ろを待てる玉ねぎのミドルウェア。 |"},
  {"id": "nestjs", "term": "NestJS", "match": ["NestJS"], "ref": "#s1", "refLabel": "1節", "short": "TypeScript のクラスとデコレータで、形を決めて書く大きなフレームワーク。中で Express か Fastify を使う。 |"},
  {"id": "denobun", "term": "Deno・Bun", "en": "Deno, Bun", "match": ["Deno"], "ref": "#s1", "refLabel": "1節", "short": "Node.js と同じく、JavaScript をサーバで動かすもの。Web 標準の API を多く持つ。 |"},
  {"id": "workers", "term": "Cloudflare Workers", "match": ["Cloudflare Workers"], "ref": "#s1", "refLabel": "1節", "short": "エッジで小さな関数を動かすサービス。Node.js ではなく、Web 標準の API がある場所。 |"},
  {"id": "edge", "term": "エッジ", "en": "edge", "match": ["エッジ"], "ref": "#s1", "refLabel": "1節", "short": "利用者の近くにたくさん置いたサーバ。CDN と同じ場所で、近いので速く答えられる。", "more": "第12部 第65章。"},
  {"id": "webstd", "term": "Web 標準の Request・Response", "en": "Fetch API", "match": ["Web 標準"], "ref": "#s1", "refLabel": "1節", "short": "ブラウザの <code>fetch</code> と同じ <code>Request</code>・<code>Response</code>・<code>Headers</code>。Node.js 18 以降にもある。 |"},
  {"id": "jsonschema", "term": "JSON Schema", "match": ["JSON Schema"], "ref": "#s3-1", "refLabel": "3.1節", "short": "JSON の形を JSON で書く決まり。Fastify は、これで入力を確かめ、出力を速く JSON にする。 |"},
  {"id": "ajv", "term": "ajv", "match": ["ajv"], "ref": "#s3-1", "refLabel": "3.1節", "short": "JSON Schema で確かめるライブラリ。Fastify が中で使う。既定で型を変えたり、知らない項目を黙って消したりする。 |"},
  {"id": "plugin", "term": "プラグイン", "en": "plugin", "match": ["プラグイン"], "ref": "#s3-3", "refLabel": "3.3節", "short": "Fastify で、ルートやデコレータをまとめて <code>app.register</code> で足すもの。中で足したものは、その中だけで見える。 |"},
  {"id": "adapter", "term": "アダプタ", "en": "adapter", "match": ["アダプタ"], "ref": "#s5-3", "refLabel": "5.3節", "short": "Node.js の <code>req</code>・<code>res</code> と、Web 標準の <code>Request</code>・<code>Response</code> の間をつなぐもの。 |"},
  {"id": "urlpattern", "term": "URLPattern", "match": ["URLPattern"], "ref": "#s5-1", "refLabel": "5.1節", "short": "<code>/tasks/:id</code> のような形で URL を照らし合わせる Web 標準の部品。Node.js 24 からグローバル。 |"},
  {"id": "contracttest", "term": "契約のテスト", "en": "contract test", "match": ["契約のテスト"], "ref": "#s6", "refLabel": "6節", "short": "同じ約束（API の形）を満たすはずの複数の実装に、同じテストをかけて確かめること。 |"},
  {"id": "decorator", "term": "デコレータ", "en": "decorator", "match": ["デコレータ"], "ref": "#s8", "refLabel": "8節", "short": "<code>@Get()</code> のように、クラスやメソッドに印を付けて動きを足す書き方（NestJS）。", "more": "Fastify の <code>app.decorate</code> は、アプリに値を足す別のもの。"}
];

Course.init({ key: 'ch28', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */

})();
