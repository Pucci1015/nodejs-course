/* 第43章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch43/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-intro-1": {"label": "cd ~/dev/part08", "panes": ["ターミナル"], "steps": [[0, "o", "# 1つ目のターミナル（Ctrl+C で止める）"], [0, "$", "cd ~/dev/part08"], [0, "w", 250], [0, "$", "npm run api"], [0, "w", 250], [0, "o", "練習用の API: http://127.0.0.1:9500/api/tasks （止めるのは Ctrl+C）"]]},
  "ex-ex1-1": {"label": "問題1 npx vitest run fieldErrors.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run fieldErrors.test.ts"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]},
  "ex-ex2-1": {"label": "問題2 npx vitest run TaskListView.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run TaskListView.test.tsx"], [0, "w", 250], [0, "o", "      Tests  4 passed (4)"]]},
  "ex-ex3-1": {"label": "問題3 npx vitest run tasksPath.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run tasksPath.test.ts"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]},
  "ex-ex5-1": {"label": "問題5 npx vitest run useTask.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run useTask.test.tsx"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]},
  "ex-ex8-1": {"label": "問題8 npx vitest run useToggleDone.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run useToggleDone.test.tsx"], [0, "w", 250], [0, "o", "      Tests  4 passed (4)"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "tanstack", "term": "TanStack Query", "match": ["TanStack Query"], "ref": "#s3", "refLabel": "3節", "short": "サーバから読んだデータを、キーを付けてキャッシュし、読み込み・やり直し・読み直しを引き受けるライブラリ。", "more": "以前の名前は React Query。"},
  {"id": "urlsp", "term": "URLSearchParams", "match": ["URLSearchParams"], "ref": "#s1-3", "refLabel": "1.3節", "short": "クエリ文字列（?status=todo&amp;limit=20）を作ったり読んだりするクラス。値のエスケープもする。 |"},
  {"id": "union", "term": "ユニオン", "en": "union type", "match": ["ユニオン"], "ref": "#s2-2", "refLabel": "2.2節", "short": "「pending か success か error」のように、どれか1つの形を表す型（第36章）。 |"},
  {"id": "race", "term": "競争", "en": "race condition", "match": ["競争"], "ref": "#s2-3", "refLabel": "2.3節", "short": "結果が、処理の終わる順番しだいで変わってしまうこと。古い応答が後から届いて画面を書き換える、など。 |"},
  {"id": "abortctl", "term": "AbortController", "match": ["AbortController"], "ref": "#s2-3", "refLabel": "2.3節", "short": "fetch などを途中で止めるための道具。signal を渡し、abort() で止める（第12章）。 |"},
  {"id": "serverstate", "term": "サーバの状態", "en": "server state", "match": ["サーバの状態"], "ref": "#s3", "refLabel": "3節", "short": "サーバから読んだデータ。ほかの人も変えるので、手元のものはいつも「少し古いかもしれない写し」。 |"},
  {"id": "querykey", "term": "クエリのキー", "en": "query key", "match": ["queryKey"], "ref": "#s3-2", "refLabel": "3.2節", "short": "キャッシュの名前になる配列。['tasks', 'list', { status }] のように、条件も入れる。 |"},
  {"id": "queryclient", "term": "QueryClient", "match": ["QueryClient"], "ref": "#s3-1", "refLabel": "3.1節", "short": "キャッシュを持つ入れ物。QueryClientProvider で、アプリ全体に渡す。 |"},
  {"id": "usequery", "term": "useQuery", "match": ["useQuery"], "ref": "#s3-2", "refLabel": "3.2節", "short": "キーと読む関数を渡すと、キャッシュから読み、無ければ読み込むフック。 |"},
  {"id": "usemutation", "term": "useMutation", "match": ["useMutation"], "ref": "#s4", "refLabel": "4節", "short": "書き込み（POST・PATCH・DELETE）を送るフック。成功・失敗のときの処理を書ける。 |"},
  {"id": "invalidate", "term": "invalidateQueries", "match": ["invalidateQueries"], "ref": "#s4-1", "refLabel": "4.1節", "short": "キャッシュを「古い」ことにして、画面に出ているものを読み直させる関数。 |"},
  {"id": "optimistic", "term": "楽観的な更新", "en": "optimistic update", "match": ["楽観的な更新"], "ref": "#s4-2", "refLabel": "4.2節", "short": "応答を待たずに画面（キャッシュ）を変え、失敗したら元に戻すこと。 |"},
  {"id": "pointer", "term": "pointer", "en": "JSON Pointer", "match": ["pointer"], "ref": "#s5-3", "refLabel": "5.3節", "short": "problem+json の errors[] で、どの項目の間違いかを #/title の形で示すもの（第25章）。 |"},
  {"id": "precond", "term": "412", "en": "412 Precondition Failed", "match": ["412"], "ref": "#s6", "refLabel": "6節", "short": "If-Match の版が今の版と違うときの応答。ほかの人が先に変えたことを表す（第25章）。 |"},
  {"id": "sse", "term": "SSE", "en": "Server-Sent Events", "match": ["SSE"], "ref": "#s7", "refLabel": "7節", "short": "サーバからブラウザへ、1本の接続でイベントを送り続ける仕組み（第27章）。ブラウザでは EventSource で受け取る。 |"}
];

Course.init({ key: 'ch43', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */

})();
