/* 第47章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch47/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s1-2-1": {"label": "1.2節 cd ~/dev/part09", "panes": ["ターミナル"], "steps": [[0, "o", "# 1つ目のターミナル（Ctrl+C で止める）"], [0, "$", "cd ~/dev/part09"], [0, "w", 250], [0, "$", "npm run api"], [0, "w", 250], [0, "o", "練習用の API: http://127.0.0.1:9500/api/tasks （止めるのは Ctrl+C）"]]},
  "te-s2-3-1": {"label": "2.3節 npx next dev -p 9510", "panes": ["ターミナル"], "steps": [[0, "$", "npx next dev -p 9510"], [0, "w", 250], [0, "o", "▲ Next.js 16.4.3 (Turbopack)"], [0, "o", "- Local:         http://localhost:9510"], [0, "o", "✓ Ready in 266ms"], [0, "o", "- Cache Components enabled"], [0, "o", "- Partial Prefetching enabled"]]},
  "te-s6-1-1": {"label": "6.1節 node -p \"decodeURIComponent('%E3%81%AD%E3%81%93')\"", "panes": ["ターミナル"], "steps": [[0, "$", "node -p \"decodeURIComponent('%E3%81%AD%E3%81%93')\""], [0, "w", 250], [0, "o", "ねこ"]]},
  "te-s6-2-1": {"label": "6.2節 curl -s -o /dev/null -w '%{http_code}\\n' http://localhost:9510/nothing", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s -o /dev/null -w '%{http_code}\\n' http://localhost:9510/nothing"], [0, "w", 250], [0, "o", "404"], [0, "$", "curl -s -o /dev/null -w '%{http_code}\\n' http://localhost:9510/tasks/99"], [0, "w", 250], [0, "o", "200"], [0, "$", "curl -s http://localhost:9510/tasks/99 | grep -o '<meta name=\"robots\"[^>]*>'"], [0, "w", 250], [0, "o", "<meta name=\"robots\" content=\"noindex\"/>"]]},
  "te-s9-1-1": {"label": "9.1節 npx next build", "panes": ["ターミナル"], "steps": [[0, "$", "npx next build"], [0, "w", 250], [0, "o", "（…）"], [0, "o", "Route (app)"], [0, "o", "┌ ○ /"], [0, "o", "├ ○ /_not-found"], [0, "o", "├ ○ /about"], [0, "o", "├ ◐ /tasks"], [0, "o", "└   /tasks/[id]"], [0, "o", "  └ ◐ /tasks/[id]"], [0, "o", ""], [0, "o", "○  (Static)             prerendered as static content"], [0, "o", "◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content"]]},
  "ex-ex1-1": {"label": "問題1 npx vitest run app.test.ts -t 問題1", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run app.test.ts -t 問題1"], [0, "w", 250], [0, "o", "      Tests  1 passed | 12 skipped (13)"]]},
  "ex-ex2-1": {"label": "問題2 npx vitest run app.test.ts -t 問題2", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run app.test.ts -t 問題2"], [0, "w", 250], [0, "o", "      Tests  2 passed | 11 skipped (13)"]]},
  "ex-ex3-1": {"label": "問題3 npx vitest run app.test.ts -t 問題3", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run app.test.ts -t 問題3"], [0, "w", 250], [0, "o", "      Tests  2 passed | 11 skipped (13)"]]},
  "ex-ex5-1": {"label": "問題5 npx vitest run app.test.ts -t 問題5", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run app.test.ts -t 問題5"], [0, "w", 250], [0, "o", "      Tests  1 passed | 12 skipped (13)"]]},
  "ex-ex6-1": {"label": "問題6 npx vitest run app.test.ts -t 問題6", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run app.test.ts -t 問題6"], [0, "w", 250], [0, "o", "      Tests  2 passed | 11 skipped (13)"]]},
  "ex-ex7-1": {"label": "問題7 npx vitest run app.test.ts -t 問題7", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run app.test.ts -t 問題7"], [0, "w", 250], [0, "o", "      Tests  3 passed | 10 skipped (13)"]]},
  "ex-ex8-1": {"label": "問題8 npx vitest run app.test.ts -t 問題8", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run app.test.ts -t 問題8"], [0, "w", 250], [0, "o", "      Tests  2 passed | 11 skipped (13)"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "nextjs", "term": "Next.js", "match": ["Next.js"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "React の部品を、サーバとブラウザの両方で動かすフルスタックフレームワーク。この部は 16.4.3。 |"},
  {"id": "approuter", "term": "App Router", "match": ["App Router"], "ref": "#s2", "refLabel": "2節", "short": "app/ フォルダのファイルの置き場所で、URL とページを決める Next.js の仕組み。 |"},
  {"id": "layout", "term": "layout.tsx", "en": "layout", "match": ["layout.tsx"], "ref": "#s2-2", "refLabel": "2.2節", "short": "その URL と、その下の URL に共通の枠。app/ の直下のものがルートのレイアウト。 |"},
  {"id": "page", "term": "page.tsx", "en": "page", "match": ["page.tsx"], "ref": "#s2-2", "refLabel": "2.2節", "short": "ページそのもの。置いたフォルダの名前が URL になる。 |"},
  {"id": "nextdev", "term": "next dev", "match": ["next dev"], "ref": "#s2-3", "refLabel": "2.3節", "short": "Next.js の開発サーバを起動するコマンド。保存すると画面が変わる。 |"},
  {"id": "prefetch", "term": "先読み", "en": "prefetch", "match": ["先読み"], "ref": "#s4", "refLabel": "4節", "short": "画面に見えているリンクの先を、押される前に読んでおくこと。 |"},
  {"id": "servercomp", "term": "Server Component", "match": ["Server Component"], "ref": "#s5-2", "refLabel": "5.2節", "short": "サーバで動く部品。async にして、中で API やデータベースを読める（第48章）。 |"},
  {"id": "loading", "term": "loading.tsx", "en": "loading", "match": ["loading.tsx"], "ref": "#s5-3", "refLabel": "5.3節", "short": "ページを作っている間に出すもの。Next.js は、ページをこれの Suspense で包む。 |"},
  {"id": "params", "term": "params", "match": ["params"], "ref": "#s6-1", "refLabel": "6.1節", "short": "URL の [id] の部分。Promise なので await してから使う。値はいつも文字。 |"},
  {"id": "notfound", "term": "notFound()", "en": "notFound", "match": ["notFound()"], "ref": "#s6-1", "refLabel": "6.1節", "short": "「このページは無い」として、not-found.tsx を出す関数。 |"},
  {"id": "errortsx", "term": "error.tsx", "en": "error boundary", "match": ["error.tsx"], "ref": "#s6-2", "refLabel": "6.2節", "short": "ページを作る途中で失敗したときに出す部品。'use client' が要る。 |"},
  {"id": "searchparams", "term": "searchParams", "match": ["searchParams"], "ref": "#s7", "refLabel": "7節", "short": "URL の ? の後ろ。ページの props に Promise で届く。 |"},
  {"id": "metadata", "term": "metadata", "match": ["metadata"], "ref": "#s8", "refLabel": "8節", "short": "ページの &lt;title&gt; などを決める書き方。ページごとに変えるなら generateMetadata。 |"},
  {"id": "nextbuild", "term": "next build", "match": ["next build"], "ref": "#s9-1", "refLabel": "9.1節", "short": "本番用にビルドするコマンド。ページごとに ○（Static）・◐（Partial Prerender）・ƒ（Dynamic）を出す。 |"}
];

Course.init({ key: 'ch47', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */

})();
