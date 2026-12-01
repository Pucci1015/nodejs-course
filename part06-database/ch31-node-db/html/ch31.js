/* 第31章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch31/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s1-1-1": {"label": "1.1節 node quote.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node quote.mjs"], [0, "w", 250], [0, "o", "作った SQL: SELECT id, title FROM tasks WHERE title LIKE '%Let's%'"], [0, "e", "エラー: near \"s\": syntax error"], [0, "o", "? で渡した結果: [ [Object: null prototype] { id: 4, title: \"Let's ストレッチ\" } ]"], [0, "o", "名前で渡した結果: ["], [0, "o", "  [Object: null prototype] { id: 4, title: \"Let's ストレッチ\" },"], [0, "o", "  [Object: null prototype] { id: 5, title: '報告書を書く' }"], [0, "o", "]"]]},
  "te-s2-1-1": {"label": "2.1節 node row-map.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node row-map.mjs"], [0, "w", 250], [0, "o", "データベースの行: [Object: null prototype] {"], [0, "o", "  id: 2,"], [0, "o", "  title: '本を返す',"], [0, "o", "  status: 'todo',"], [0, "o", "  due_date: '2026-11-12',"], [0, "o", "  …"], [0, "o", "}"], [0, "o", "タスク: {"], [0, "o", "  id: 2,"], [0, "o", "  title: '本を返す',"], [0, "o", "  status: 'todo',"], [0, "o", "  dueDate: '2026-11-12',"], [0, "o", "  …"], [0, "o", "}"], [0, "o", "無い id: null"], [0, "o", "JSON にすると: {\"id\":2,\"title\":\"本を返す\",\"status\":\"todo\",\"dueDate\":\"2026-11-12\",…}"]]},
  "te-s3-1-1": {"label": "3.1節 node repo-try.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node repo-try.mjs"], [0, "w", 250], [0, "o", "insert: {"], [0, "o", "  id: 6,"], [0, "o", "  title: '花に水をやる',"], [0, "o", "  status: 'todo',"], [0, "o", "  dueDate: null,"], [0, "o", "  createdAt: '2026-11-11T08:25:10.154Z',"], [0, "o", "  …"], [0, "o", "  version: 1"], [0, "o", "}"], [0, "o", "update（version 1 のつもり）: { id: 6, title: '花と木に水をやる', …, version: 2 }"], [0, "o", "update（古い version 1 のまま）: null"], [0, "o", "remove: true"], [0, "o", "get（消した後）: null"], [0, "o", "list の題名: [ '牛乳を買う', '本を返す', '部屋の掃除', \"Let's ストレッチ\", '報告書を書く' ]"], [0, "o", "知らない項目: 知らない項目です: owner"]]},
  "te-s4-1-1": {"label": "4.1節 node tx.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node tx.mjs"], [0, "w", 250], [0, "o", "足した id: [ 6, 7 ] 件数: 7"], [0, "o", "失敗: CHECK constraint failed: length(title) BETWEEN 1 AND 100 件数: 7 （棚を作る も取り消された）"], [0, "o", "トランザクションは閉じている: true"]]},
  "te-s5-1-1": {"label": "5.1節 node migrate-try.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node migrate-try.mjs"], [0, "w", 250], [0, "o", "版 0 → 3 にしました"], [0, "o", "列: id, title, status, due_date, created_at, updated_at, version, completed_at"], [0, "$", "node migrate-try.mjs"], [0, "w", 250], [0, "o", "もう最新です（版 3）"], [0, "o", "列: id, title, status, due_date, created_at, updated_at, version, completed_at"]]},
  "te-s6-1-1": {"label": "6.1節 node db-errors.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node db-errors.mjs"], [0, "w", 250], [0, "o", "409  errcode=2067  UNIQUE constraint failed: tasks.title"], [0, "o", "OK   牛乳を買う"], [0, "o", "422  errcode=275  CHECK constraint failed: length(title) BETWEEN 1 AND 100"], [0, "o", "422  errcode=275  CHECK constraint failed: status IN ('todo', 'doing', 'done')"], [0, "o", "422  errcode=1299  NOT NULL constraint failed: tasks.title"], [0, "o", "null errcode=1  no such table: taskz（制約ではないので 500 にする）"]]},
  "te-s7-1-1": {"label": "7.1節 node server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node server.mjs"], [0, "w", 250], [0, "o", "データベースを版 0 → 3 にしました"], [0, "o", "http://127.0.0.1:9427/api/tasks で待っています（Ctrl+C で止める）"]]},
  "te-s7-1-2": {"label": "7.1節 curl -s -X POST -H 'content-type: application/json' -d '{\"title\":\"牛乳を買う\",\"dueDate\":\"2026-11-20\"}' http://127.0.0.1:9427/api/tasks", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s -X POST -H 'content-type: application/json' -d '{\"title\":\"牛乳を買う\",\"dueDate\":\"2026-11-20\"}' http://127.0.0.1:9427/api/tasks"], [0, "w", 250], [0, "o", "{\"id\":1,\"title\":\"牛乳を買う\",\"status\":\"todo\",\"dueDate\":\"2026-11-20\",\"createdAt\":\"…\",\"updatedAt\":\"…\",\"completedAt\":null,\"version\":1}"], [0, "$", "curl -s -X POST -H 'content-type: application/json' -d '{\"title\":\"牛乳を買う\"}' http://127.0.0.1:9427/api/tasks"], [0, "w", 250], [0, "o", "{\"type\":\"about:blank\",\"title\":\"Conflict\",\"status\":409,\"detail\":\"ほかのデータとぶつかりました（同じ題名の、終わっていないタスクがあります）\"}"], [0, "$", "curl -s -X POST -H 'content-type: application/json' -d '{\"title\":\"\"}' http://127.0.0.1:9427/api/tasks"], [0, "w", 250], [0, "o", "{\"type\":\"about:blank\",\"title\":\"Unprocessable Entity\",\"status\":422,\"detail\":\"送られた値が決まりに合いません（題名は 1〜100 文字、status は todo・doing・done）\"}"], [0, "$", "curl -s -X PATCH -H 'content-type: application/json' -d '{\"version\":1,\"status\":\"done\"}' http://127.0.0.1:9427/api/tasks/1"], [0, "w", 250], [0, "o", "{\"id\":1,\"title\":\"牛乳を買う\",\"status\":\"done\",…,\"completedAt\":\"…\",\"version\":2}"], [0, "$", "curl -s -X PATCH -H 'content-type: application/json' -d '{\"version\":1,\"title\":\"x\"}' http://127.0.0.1:9427/api/tasks/1"], [0, "w", 250], [0, "o", "{\"type\":\"about:blank\",\"title\":\"Conflict\",\"status\":409,\"detail\":\"ほかの人が先に変えました。読み直してください\"}"]]},
  "ex-ex1-1": {"label": "問題1 node --test find-tasks.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test find-tasks.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test order-by.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test order-by.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 4"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node --test add-migration.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test add-migration.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex5-1": {"label": "問題5 node --test task-repo.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test task-repo.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex6-1": {"label": "問題6 node --test bulk-tasks.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test bulk-tasks.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex7-1": {"label": "問題7 node --test db-problem.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test db-problem.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex8-1": {"label": "問題8 node --test task-app.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test task-app.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex9-1": {"label": "問題9 node --test buggy-repo.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test buggy-repo.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "repo", "term": "リポジトリ", "en": "repository", "match": ["リポジトリ"], "ref": "#s3", "refLabel": "3節", "short": "データの読み書きだけを受け持つ層。サービスの層は、中身がメモリか SQLite かを知らずに使える。", "more": "第5部 第26章の3つの層の一番下。"},
  {"id": "placeholder", "term": "プレースホルダ", "en": "placeholder", "match": ["? で渡"], "ref": "#s1-1", "refLabel": "1.1節", "short": "SQL の中の <code>?</code> や <code>$名前</code>。値は SQL の文字列に混ぜずに、別に渡す。 |"},
  {"id": "sqlinj", "term": "SQL インジェクション", "en": "SQL injection", "match": ["SQL インジェクション"], "mark": false, "ref": "#s1-1", "refLabel": "1.1節", "short": "利用者が打った文字が、SQL の一部として読まれてしまう弱点。値を <code>?</code> で渡せば起きない。", "more": "まとめて扱うのは第10部 第55章。"},
  {"id": "allowlist", "term": "許可リスト", "en": "allowlist", "match": ["許可リスト"], "ref": "#s1-2", "refLabel": "1.2節", "short": "使ってよいものを決めた表。列の名前は <code>?</code> にできないので、表にあるものだけを SQL に書く。 |"},
  {"id": "camel", "term": "キャメルケースとスネークケース", "en": "camelCase, snake_case", "match": ["キャメルケース"], "ref": "#s2", "refLabel": "2節", "short": "<code>dueDate</code> のように大文字でつなぐ書き方と、<code>due_date</code> のように <code>_</code> でつなぐ書き方。 |"},
  {"id": "returning", "term": "RETURNING", "match": ["RETURNING"], "ref": "#s3-1", "refLabel": "3.1節", "short": "INSERT・UPDATE の後ろに付けると、足した・変えた後の行を返す。 |"},
  {"id": "tx", "term": "トランザクション", "en": "transaction", "match": ["トランザクション"], "ref": "#s4", "refLabel": "4節", "short": "いくつかの SQL を1つにまとめ、全部成功したら確定、途中で失敗したら全部取り消す仕組み（第30章）。 |"},
  {"id": "migration", "term": "マイグレーション", "en": "migration", "match": ["マイグレーション"], "mark": false, "ref": "#s5", "refLabel": "5節", "short": "テーブルの形の変え方を手順の列にし、まだの手順だけを順に動かすこと。 |"},
  {"id": "userversion", "term": "user_version", "en": "PRAGMA user_version", "match": ["user_version"], "ref": "#s5-1", "refLabel": "5.1節", "short": "SQLite のファイルに1つだけ持てる整数。ここでは済んだ手順の数（版）に使う。 |"},
  {"id": "partial", "term": "部分インデックス", "en": "partial index", "match": ["部分インデックス"], "ref": "#s6", "refLabel": "6節", "short": "<code>WHERE</code> に合う行だけを入れるインデックス。終わっていないタスクの題名だけを一意にできる。 |"},
  {"id": "errcode", "term": "errcode", "en": "extended result code", "match": ["errcode"], "ref": "#s6-1", "refLabel": "6.1節", "short": "<code>node:sqlite</code> のエラーに付く、SQLite の拡張エラーコード。2067 は UNIQUE、275 は CHECK など。 |"},
  {"id": "expose", "term": "expose", "match": ["expose"], "ref": "#s7-1", "refLabel": "7.1節", "short": "Express の部品が投げるエラーに付く印。<code>true</code> なら、メッセージを客に見せてよい。 |"}
];

Course.init({ key: 'ch31', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */

})();
