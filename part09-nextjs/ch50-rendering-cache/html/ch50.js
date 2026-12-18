/* 第50章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch50/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s4-2-1": {"label": "4.2節 curl -X POST http://localhost:9540/api/revalidate -H 'Authorization: Bearer dev-only-revalidate-secret'", "panes": ["ターミナル"], "steps": [[0, "$", "curl -X POST http://localhost:9540/api/revalidate -H 'Authorization: Bearer dev-only-revalidate-secret'"], [0, "w", 250], [0, "o", "{\"revalidated\":true}"]]},
  "ex-ex1-1": {"label": "問題1 npx vitest run app.test.ts -t 問題1", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run app.test.ts -t 問題1"], [0, "w", 250], [0, "o", "      Tests  1 passed | 10 skipped (11)"]]},
  "ex-ex2-1": {"label": "問題2 npx vitest run app.test.ts -t 問題2", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run app.test.ts -t 問題2"], [0, "w", 250], [0, "o", "      Tests  1 passed | 10 skipped (11)"]]},
  "ex-ex3-1": {"label": "問題3 npx vitest run app.test.ts -t 問題3", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run app.test.ts -t 問題3"], [0, "w", 250], [0, "o", "      Tests  3 passed | 8 skipped (11)"]]},
  "ex-ex5-1": {"label": "問題5 npx vitest run app.test.ts -t '問題5:'", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run app.test.ts -t '問題5:'"], [0, "w", 250], [0, "n", "「:」まで書く（「問題5・6」のまとまりの名前に合わないように）"], [0, "o", "      Tests  2 passed | 9 skipped (11)"]]},
  "ex-ex6-1": {"label": "問題6 npx vitest run app.test.ts -t '問題6:'", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run app.test.ts -t '問題6:'"], [0, "w", 250], [0, "n", "「:」まで書く（「問題5・6」のまとまりの名前に合わないように）"], [0, "o", "      Tests  2 passed | 9 skipped (11)"]]},
  "ex-ex7-1": {"label": "問題7 npx vitest run actions.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run actions.test.ts"], [0, "w", 250], [0, "o", "      Tests  4 passed (4)"]]},
  "ex-ex8-1": {"label": "問題8 npx vitest run app.test.ts -t 問題8", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run app.test.ts -t 問題8"], [0, "w", 250], [0, "o", "      Tests  2 passed | 9 skipped (11)"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "nextstart", "term": "next start", "match": ["next start"], "ref": "#s2-1", "refLabel": "2.1節", "short": "next build で作ったものを動かす、本番用のサーバのコマンド。 |"},
  {"id": "static", "term": "○（Static）", "en": "static", "match": ["Static"], "ref": "#s2", "refLabel": "2節", "short": "ビルドのときに HTML を作り終えたページ。リクエストのたびに作らない。 |"},
  {"id": "ppr", "term": "◐（Partial Prerender）", "en": "partial prerendering", "match": ["Partial Prerender"], "ref": "#s2", "refLabel": "2節", "short": "外側はビルドのときに作り、待つ部分だけリクエストのときに流すページ。 |"},
  {"id": "dynamic", "term": "ƒ（Dynamic）", "en": "dynamic", "match": ["Dynamic"], "ref": "#s2", "refLabel": "2節", "short": "リクエストのたびに作るページ。 |"},
  {"id": "connection", "term": "connection()", "en": "connection", "match": ["connection()"], "ref": "#s2-1", "refLabel": "2.1節", "short": "「ここから先はリクエストのときに作る」という印になる関数（next/server）。 |"},
  {"id": "usecache", "term": "'use cache'", "en": "use cache directive", "match": ["'use cache'"], "ref": "#s3-1", "refLabel": "3.1節", "short": "関数や部品の結果を覚えておく印。同じ引数なら、次は動かさずに覚えた結果を返す。 |"},
  {"id": "cachetag", "term": "cacheTag", "match": ["cacheTag"], "ref": "#s4", "refLabel": "4節", "short": "覚えた結果に付ける名札。名札を指定して、まとめて捨てられる。 |"},
  {"id": "updatetag", "term": "updateTag", "match": ["updateTag"], "ref": "#s4-1", "refLabel": "4.1節", "short": "名札の付いた結果を、すぐに捨てる関数。Server Action の中で使う。 |"},
  {"id": "revalidatetag", "term": "revalidateTag", "match": ["revalidateTag"], "ref": "#s4-2", "refLabel": "4.2節", "short": "名札の付いた結果を古いことにする関数。Route Handler などから呼ぶ。'max' なら、次は古いものを返しつつ裏で作り直す。 |"},
  {"id": "cachelife", "term": "cacheLife", "match": ["cacheLife"], "ref": "#s5", "refLabel": "5節", "short": "覚えておく長さを決める関数。'minutes'・'hours' などの決まった名前で指定する。 |"},
  {"id": "gsp", "term": "generateStaticParams", "match": ["generateStaticParams"], "ref": "#s6", "refLabel": "6節", "short": "ビルドのときに作る [id] などの値の一覧を返す関数。 |"},
  {"id": "selfhost", "term": "セルフホスト", "en": "self-hosting", "match": ["セルフホスト"], "ref": "#s7", "refLabel": "7節", "short": "Vercel などに任せず、自分のサーバで next start を動かすこと。覚えた結果はそのサーバのメモリにある。 |"}
];

Course.init({ key: 'ch50', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */

})();
