/* 第48章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch48/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s5-2-1": {"label": "5.2節 curl -s http://localhost:9520/dashboard | grep -o '[^>]*…</p>'", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s http://localhost:9520/dashboard | grep -o '[^>]*…</p>'"], [0, "w", 250], [0, "o", "数えています…</p>"], [0, "o", "状態ごとに数えています…</p>"], [0, "o", "締め切りを調べています…</p>"]]},
  "ex-ex1-1": {"label": "問題1 npx vitest run LikeButton.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run LikeButton.test.tsx"], [0, "w", 250], [0, "o", "      Tests  3 passed (3)"]]},
  "ex-ex2-1": {"label": "問題2 npx vitest run NavLink.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run NavLink.test.tsx"], [0, "w", 250], [0, "o", "      Tests  6 passed (6)"]]},
  "ex-ex3-1": {"label": "問題3 npx vitest run Spoiler.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run Spoiler.test.tsx"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]},
  "ex-ex5-1": {"label": "問題5 npx vitest run app.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run app.test.ts"], [0, "w", 250], [0, "o", "      Tests  3 passed (3)"]]},
  "ex-ex6-1": {"label": "問題6 npx vitest run StatusFilter.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run StatusFilter.test.tsx"], [0, "w", 250], [0, "o", "      Tests  7 passed (7)"]]},
  "ex-ex7-1": {"label": "問題7 npx vitest run TaskTotal.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run TaskTotal.test.tsx"], [0, "w", 250], [0, "o", "      Tests  3 passed (3)"]]},
  "ex-ex8-1": {"label": "問題8 npx vitest run LiveRefresh.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run LiveRefresh.test.tsx"], [0, "w", 250], [0, "o", "      Tests  6 passed (6)"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "servercomp", "term": "Server Component", "match": ["Server Component"], "mark": false, "ref": "#s2-2", "refLabel": "2.2節", "short": "サーバでだけ動く部品。app/ の部品は、何も書かなければこれ。コードはブラウザに届かない。 |"},
  {"id": "clientcomp", "term": "Client Component", "match": ["Client Component"], "mark": false, "ref": "#s2-2", "refLabel": "2.2節", "short": "'use client' のファイルの部品。サーバで HTML になった後、ブラウザでも動く。", "more": "state・イベント・Hooks はこちらでだけ使える。"},
  {"id": "useclient", "term": "'use client'", "en": "use client directive", "match": ["'use client'"], "ref": "#s3-1", "refLabel": "3.1節", "short": "「ここから先はブラウザでも動く」という境界の印。ファイルの1行目に書く。 |"},
  {"id": "serializable", "term": "送れるもの", "en": "serializable props", "match": ["送れるもの"], "ref": "#s3-3", "refLabel": "3.3節", "short": "サーバからブラウザへ送れる props。文字・数・配列・オブジェクト・Date・Promise など。ふつうの関数は送れない。 |"},
  {"id": "serveronly", "term": "server-only", "match": ["server-only"], "ref": "#s4-1", "refLabel": "4.1節", "short": "import すると「サーバでだけ使うファイル」になるパッケージ。Client Component から読むとビルドが止まる。 |"},
  {"id": "nextpublic", "term": "NEXT_PUBLIC_", "match": ["NEXT_PUBLIC_"], "ref": "#s4-2", "refLabel": "4.2節", "short": "この頭の環境変数だけが、ブラウザ用のコードに文字として書き込まれる。 |"},
  {"id": "suspense", "term": "Suspense", "match": ["Suspense"], "ref": "#s5", "refLabel": "5節", "short": "中の部品の準備ができるまで fallback を出す部品。待つ部分だけを後から流せる。 |"},
  {"id": "use", "term": "use", "match": ["use"], "ref": "#s5-3", "refLabel": "5.3節", "short": "渡された Promise の結果を待つ React の関数。Client Component でも使える。 |"},
  {"id": "usepathname", "term": "usePathname", "match": ["usePathname"], "ref": "#s6-1", "refLabel": "6.1節", "short": "今の URL のパスを返すフック（next/navigation）。 |"},
  {"id": "usesearchparams", "term": "useSearchParams", "match": ["useSearchParams"], "ref": "#s6-2", "refLabel": "6.2節", "short": "今の URL の検索パラメータを読むフック。 |"},
  {"id": "usetransition", "term": "useTransition", "match": ["useTransition"], "ref": "#s6-2", "refLabel": "6.2節", "short": "急がない更新を startTransition で包み、その間 isPending を true にするフック。 |"},
  {"id": "refresh", "term": "router.refresh()", "en": "router.refresh", "match": ["router.refresh()"], "ref": "#s6-3", "refLabel": "6.3節", "short": "今のページの Server Component を、サーバでもう一度動かして描き直す。 |"},
  {"id": "rscpayload", "term": "部品の木を表したデータ", "en": "RSC payload", "match": ["React の部品の木を表したデータ"], "ref": "#s8", "refLabel": "8節", "short": "Server Component の結果。HTML ではなく、ブラウザの React が読む形のデータ。 |"}
];

Course.init({ key: 'ch48', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */

})();
