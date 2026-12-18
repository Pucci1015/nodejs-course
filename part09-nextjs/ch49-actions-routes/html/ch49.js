/* 第49章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch49/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1-1": {"label": "2.1節 curl http://localhost:9530/api/health", "panes": ["ターミナル"], "steps": [[0, "$", "curl http://localhost:9530/api/health"], [0, "w", 250], [0, "o", "{\"status\":\"ok\"}"], [0, "$", "curl -i -X DELETE http://localhost:9530/api/health"], [0, "w", 250], [0, "o", "HTTP/1.1 405 Method Not Allowed"]]},
  "te-s2-3-1": {"label": "2.3節 curl http://localhost:9530/api/tasks", "panes": ["ターミナル"], "steps": [[0, "$", "curl http://localhost:9530/api/tasks"], [0, "w", 250], [0, "o", "[{\"id\":1,\"title\":\"牛乳を買う\",\"status\":\"todo\"},…]"], [0, "$", "curl 'http://localhost:9530/api/tasks?status=doing'"], [0, "w", 250], [0, "o", "[{\"id\":2,\"title\":\"第9部を読む\",\"status\":\"doing\"}]"], [0, "$", "curl -i -X POST http://localhost:9530/api/tasks -H 'Content-Type: application/json' -d '{\"title\":\"\"}'"], [0, "w", 250], [0, "o", "HTTP/1.1 400 Bad Request"], [0, "o", "content-type: application/problem+json"], [0, "o", "…"], [0, "o", "{\"title\":\"送られた内容が正しくありません\",\"errors\":[{\"pointer\":\"#/title\",\"detail\":\"題名を入れてください\"}]}"], [0, "$", "curl -X POST http://localhost:9530/api/tasks -H 'Content-Type: application/json' -d '{\"title\":\"ねこにごはん\"}'"], [0, "w", 250], [0, "o", "{\"id\":6,\"title\":\"ねこにごはん\",…}"], [0, "$", "curl -X POST http://localhost:9530/api/tasks -H 'Content-Type: application/json' -d '{\"title\":\"ねこにごはん\"}'"], [0, "w", 250], [0, "o", "{\"title\":\"Conflict\",\"detail\":\"同じ題名の、終わっていないタスクがあります\"}"]]},
  "te-s2-4-1": {"label": "2.4節 curl http://localhost:9530/api/tasks/2", "panes": ["ターミナル"], "steps": [[0, "$", "curl http://localhost:9530/api/tasks/2"], [0, "w", 250], [0, "o", "{\"id\":2,\"title\":\"第9部を読む\",…}"], [0, "$", "curl -i http://localhost:9530/api/tasks/abc"], [0, "w", 250], [0, "o", "HTTP/1.1 404 Not Found"]]},
  "te-s3-3-1": {"label": "3.3節 node -p \"function del(id, version, form) { return id + ' ' + version + ' ' + form; } const d = del.bind(null, 6, 3); d('（フォームの中身）')\"", "panes": ["ターミナル"], "steps": [[0, "$", "node -p \"function del(id, version, form) { return id + ' ' + version + ' ' + form; } const d = del.bind(null, 6, 3); d('（フォームの中身）')\""], [0, "w", 250], [0, "o", "6 3 （フォームの中身）"]]},
  "ex-ex1-1": {"label": "問題1 npx vitest run app.test.ts -t 問題1", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run app.test.ts -t 問題1"], [0, "w", 250], [0, "o", "      Tests  3 passed | 14 skipped (17)"]]},
  "ex-ex2-1": {"label": "問題2 npx vitest run app.test.ts -t 問題2", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run app.test.ts -t 問題2"], [0, "w", 250], [0, "o", "      Tests  8 passed | 9 skipped (17)"]]},
  "ex-ex3-1": {"label": "問題3 npx vitest run actions.test.ts -t 問題3", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run actions.test.ts -t 問題3"], [0, "w", 250], [0, "o", "      Tests  4 passed | 7 skipped (11)"]]},
  "ex-ex5-1": {"label": "問題5 npx vitest run actions.test.ts -t 問題5", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run actions.test.ts -t 問題5"], [0, "w", 250], [0, "o", "      Tests  7 passed | 4 skipped (11)"]]},
  "ex-ex6-1": {"label": "問題6 npx vitest run RenameForm.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run RenameForm.test.tsx"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]},
  "ex-ex7-1": {"label": "問題7 npx vitest run DoneToggle.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run DoneToggle.test.tsx"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]},
  "ex-ex8-1": {"label": "問題8 npx vitest run app.test.ts -t 問題8", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run app.test.ts -t 問題8"], [0, "w", 250], [0, "o", "      Tests  6 passed | 11 skipped (17)"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "routehandler", "term": "Route Handler", "match": ["Route Handler"], "ref": "#s2", "refLabel": "2節", "short": "app/ の中の route.ts に、GET・POST などの関数を書いて作る HTTP の入り口。", "more": "page.tsx の代わりに置く。"},
  {"id": "routets", "term": "route.ts", "match": ["route.ts"], "ref": "#s2-1", "refLabel": "2.1節", "short": "Route Handler のファイル。export した GET・POST が、そのメソッドのリクエストを受ける。 |"},
  {"id": "bff", "term": "BFF", "en": "Backend For Frontend", "match": ["BFF"], "ref": "#s2-3", "refLabel": "2.3節", "short": "画面のために、裏の API をまとめたり形を変えたりする入り口。 |"},
  {"id": "serveraction", "term": "Server Action", "match": ["Server Action"], "ref": "#s3", "refLabel": "3節", "short": "'use server' の async 関数。フォームやボタンから、ブラウザがサーバの関数を呼べる。", "more": "中身は「だれでも POST で呼べる入り口」。"},
  {"id": "useserver", "term": "'use server'", "en": "use server directive", "match": ["'use server'"], "ref": "#s3-1", "refLabel": "3.1節", "short": "「サーバでだけ動き、ブラウザからは呼ぶことだけができる関数」の印。 |"},
  {"id": "formdata", "term": "FormData", "match": ["FormData"], "ref": "#s3-2", "refLabel": "3.2節", "short": "フォームの中身。formData.get('title') で値を読む。 |"},
  {"id": "useactionstate", "term": "useActionState", "match": ["useActionState"], "ref": "#s3-2", "refLabel": "3.2節", "short": "Server Action が返した値を state にするフック（React 19）。打った値や間違いを出すのに使う。 |"},
  {"id": "useformstatus", "term": "useFormStatus", "match": ["useFormStatus"], "ref": "#s3-2", "refLabel": "3.2節", "short": "自分を囲む &lt;form&gt; が送っている途中かを返すフック（react-dom）。 |"},
  {"id": "bind", "term": "bind", "en": "Function.prototype.bind", "match": ["bind"], "ref": "#s3-3", "refLabel": "3.3節", "short": "関数の引数を前もって決めた、新しい関数を作る。Server Action に id を渡すのに使う。 |"},
  {"id": "useoptimistic", "term": "useOptimistic", "match": ["useOptimistic"], "ref": "#s3-4", "refLabel": "3.4節", "short": "応答を待たずに出す仮の値を持つフック（React 19）。終わったら本当の値に戻る。 |"},
  {"id": "progressive", "term": "段階的な強化", "en": "progressive enhancement", "match": ["段階的な強化"], "ref": "#s6", "refLabel": "6節", "short": "JavaScript が無くても動く HTML に、JavaScript で便利さを足していく作り方。 |"}
];

Course.init({ key: 'ch49', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */

})();
