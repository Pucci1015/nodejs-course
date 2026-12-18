/* 第46章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch46/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-5-1": {"label": "2.5節 npx vite build --outDir dist/client", "panes": ["ターミナル"], "steps": [[0, "$", "npx vite build --outDir dist/client"], [0, "w", 250], [0, "$", "npx vite build --ssr src/entry-server.tsx --outDir dist/server"], [0, "w", 250], [0, "$", "node server.ts"], [0, "w", 250], [0, "o", "SSR のサーバ: http://localhost:5173/ （止めるのは Ctrl+C）"]]},
  "te-s3-2-1": {"label": "3.2節 node -p 'JSON.stringify({ title: \"</script>\" })'", "panes": ["ターミナル"], "steps": [[0, "$", "node -p 'JSON.stringify({ title: \"</script>\" })'"], [0, "w", 250], [0, "o", "{\"title\":\"</script>\"}"], [0, "$", "node -p 'JSON.stringify({ title: \"</script>\" }).replaceAll(\"<\", \"\\\\u003c\")'"], [0, "w", 250], [0, "o", "{\"title\":\"\\u003c/script>\"}"], [0, "$", "node -p 'JSON.parse(\"{\\\"title\\\":\\\"\\\\u003c/script>\\\"}\")'"], [0, "w", 250], [0, "o", "{ title: '</script>' }"]]},
  "te-s5-1": {"label": "5節 curl -i http://localhost:5173/tasks/99", "panes": ["ターミナル"], "steps": [[0, "$", "curl -i http://localhost:5173/tasks/99"], [0, "w", 250], [0, "o", "HTTP/1.1 404 Not Found"]]},
  "ex-ex1-1": {"label": "問題1 npx vitest run serialize.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run serialize.test.ts"], [0, "w", 250], [0, "o", "      Tests  4 passed (4)"]]},
  "ex-ex2-1": {"label": "問題2 npx vitest run head.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run head.test.ts"], [0, "w", 250], [0, "o", "      Tests  4 passed (4)"]]},
  "ex-ex3-1": {"label": "問題3 npx vitest run routes.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run routes.test.ts"], [0, "w", 250], [0, "o", "      Tests  11 passed (11)"]]},
  "ex-ex5-1": {"label": "問題5 npx vitest run render.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run render.test.tsx"], [0, "w", 250], [0, "o", "      Tests  4 passed (4)"]]},
  "ex-ex6-1": {"label": "問題6 npx vitest run LocalTime.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run LocalTime.test.tsx"], [0, "w", 250], [0, "o", "      Tests  3 passed (3)"]]},
  "ex-ex7-1": {"label": "問題7 npx vitest run dueLabel.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run dueLabel.test.ts"], [0, "w", 250], [0, "o", "      Tests  10 passed (10)"]]},
  "ex-ex8-1": {"label": "問題8 npx vitest run stream.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run stream.test.tsx"], [0, "w", 250], [0, "o", "      Tests  2 passed (2)"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "csr", "term": "CSR", "en": "Client-Side Rendering", "match": ["CSR"], "ref": "#s1", "refLabel": "1節", "short": "ブラウザで JavaScript を動かしてから画面を作ること。第39〜45章の画面はこれ。 |"},
  {"id": "ssr", "term": "SSR", "en": "Server-Side Rendering", "match": ["SSR"], "ref": "#s1", "refLabel": "1節", "short": "リクエストのたびに、サーバで部品を HTML にして送ること。 |"},
  {"id": "ssg", "term": "SSG", "en": "Static Site Generation", "match": ["SSG"], "ref": "#s1", "refLabel": "1節", "short": "ビルドのときに1回だけ HTML を作っておき、そのファイルを配ること。 |"},
  {"id": "fullstackfw", "term": "フルスタックフレームワーク", "en": "full-stack framework", "match": ["フルスタックフレームワーク"], "ref": "#s1", "refLabel": "1節", "short": "画面とサーバの両方を受け持つフレームワーク。Next.js など。 |"},
  {"id": "rts", "term": "renderToString", "match": ["renderToString"], "ref": "#s2-3", "refLabel": "2.3節", "short": "部品を呼んで、HTML の文字にする関数（react-dom/server）。Effect は動かない。 |"},
  {"id": "hydration", "term": "ハイドレーション", "en": "hydration", "match": ["ハイドレーション"], "ref": "#s3-1", "refLabel": "3.1節", "short": "サーバが作った HTML をそのまま使い、イベントと state をつなぐこと。hydrateRoot で行う。 |"},
  {"id": "mismatch", "term": "食い違い", "en": "hydration mismatch", "match": ["食い違い"], "ref": "#s4-1", "refLabel": "4.1節", "short": "ブラウザで描いた結果がサーバの HTML と違うこと。日時・乱数・window が原因になりやすい。 |"},
  {"id": "soft404", "term": "ソフト 404", "en": "soft 404", "match": ["ソフト 404"], "ref": "#s5", "refLabel": "5節", "short": "「見つかりません」と出すのに、ステータスは 200 のページ。検索エンジンが困る。 |"},
  {"id": "streaming", "term": "ストリーミング", "en": "streaming", "match": ["ストリーミング"], "ref": "#s6", "refLabel": "6節", "short": "先にできた部分の HTML を送り、遅い部分は後から同じ応答で送ること。", "more": "renderToPipeableStream と &lt;Suspense&gt; を使う。"},
  {"id": "suspense", "term": "Suspense", "match": ["Suspense"], "ref": "#s6", "refLabel": "6節", "short": "中の部品の準備ができるまで、fallback を出しておく React の部品。 |"},
  {"id": "rsc", "term": "Server Components", "en": "React Server Components", "match": ["Server Components"], "ref": "#s7-1", "refLabel": "7.1節", "short": "サーバでだけ動く部品。データベースを直接読めて、部品のコードはブラウザに送られない。", "more": "第9部の Next.js で使う。"}
];

Course.init({ key: 'ch46', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */

})();
