/* 第39章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch39/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s1-1-1": {"label": "1.1節 bash （ここに Finder から part08-react フォルダの中の setup-part08.sh をドラッグ）", "panes": ["ターミナル"], "steps": [[0, "$", "bash （ここに Finder から part08-react フォルダの中の setup-part08.sh をドラッグ）"], [0, "w", 250], [0, "o", "（npm ci の出力）"], [0, "o", "作りました: /Users/alice/dev/part08"], [0, "o", "  次は: cd /Users/alice/dev/part08/ch39-vanilla-api"]]},
  "te-s1-2-1": {"label": "1.2節 cd ~/dev/part08", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/part08"], [0, "w", 250], [0, "$", "npm run api"], [0, "w", 250], [0, "o", "練習用の API: http://127.0.0.1:9500/api/tasks （止めるのは Ctrl+C）"]]},
  "te-s1-2-2": {"label": "1.2節 curl -s http://127.0.0.1:9500/api/tasks", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s http://127.0.0.1:9500/api/tasks"], [0, "w", 250], [0, "o", "{\"items\":[{\"id\":1,\"title\":\"牛乳を買う\",\"status\":\"todo\",\"dueDate\":\"2026-11-12\",…"]]},
  "te-s1-3-1": {"label": "1.3節 cd ~/dev/part08/ch39-vanilla-api", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/part08/ch39-vanilla-api"], [0, "w", 250], [0, "$", "node ../tools/serve.ts"], [0, "w", 250], [0, "o", "http://localhost:5173/ で /Users/alice/dev/part08/ch39-vanilla-api を配っています（止めるのは Ctrl+C）"]]},
  "ex-ex-1": {"label": "npx vitest run task-item.test.js", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run task-item.test.js"], [0, "w", 250], [0, "o", " ✓ task-item.test.js (5 tests) 12ms"], [0, "o", ""], [0, "o", " Test Files  1 passed (1)"], [0, "o", "      Tests  5 passed (5)"]]},
  "ex-ex1-1": {"label": "問題1 npx vitest run task-item.test.js", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run task-item.test.js"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]},
  "ex-ex2-1": {"label": "問題2 npx vitest run task-list.test.js", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run task-list.test.js"], [0, "w", 250], [0, "o", "      Tests  4 passed (4)"]]},
  "ex-ex3-1": {"label": "問題3 npx vitest run api.test.js", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run api.test.js"], [0, "w", 250], [0, "o", "      Tests  6 passed (6)"]]},
  "ex-ex5-1": {"label": "問題5 npx vitest run form.test.js", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run form.test.js"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]},
  "ex-ex6-1": {"label": "問題6 npx vitest run view.test.js", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run view.test.js"], [0, "w", 250], [0, "o", "      Tests  4 passed (4)"]]},
  "ex-ex7-1": {"label": "問題7 npx vitest run store.test.js", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run store.test.js"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]},
  "ex-ex8-1": {"label": "問題8 npx vitest run live.test.js", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run live.test.js"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "dom", "term": "DOM", "en": "Document Object Model", "match": ["DOM"], "ref": "#s2", "refLabel": "2節", "short": "ブラウザが HTML を読んで作る、要素の木。JavaScript から作ったり変えたりできる。 |"},
  {"id": "textcontent", "term": "textContent", "match": ["textContent"], "ref": "#s2-2", "refLabel": "2.2節", "short": "要素の中身を「文字」として入れる。<code>&lt;</code> もそのまま文字で出るので安全。 |"},
  {"id": "innerhtml", "term": "innerHTML", "match": ["innerHTML"], "ref": "#s2-2", "refLabel": "2.2節", "short": "要素の中身を HTML として読ませる。利用者の文字を入れると XSS になる。 |"},
  {"id": "fetch", "term": "fetch", "match": ["fetch"], "ref": "#s3-1", "refLabel": "3.1節", "short": "ブラウザから HTTP のリクエストを送る関数。Promise で応答を返す。 |"},
  {"id": "cors", "term": "CORS", "en": "Cross-Origin Resource Sharing", "match": ["CORS"], "ref": "#s3-2", "refLabel": "3.2節", "short": "別のオリジンの API を、サーバが許したときだけ JavaScript から読めるようにする仕組み（第9章）。 |"},
  {"id": "ifmatch", "term": "If-Match", "match": ["If-Match"], "ref": "#s6-1", "refLabel": "6.1節", "short": "「この ETag のときだけ変えて」というヘッダ。違えば 412 で断られる（第25章）。 |"},
  {"id": "eventsource", "term": "EventSource", "match": ["EventSource"], "ref": "#s7-1", "refLabel": "7.1節", "short": "SSE を受け取るブラウザの部品。切れたら自動でつなぎ直す（第27章）。 |"}
];

Course.init({ key: 'ch39', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */

})();
