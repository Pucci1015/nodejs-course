/* 第33章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch33/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s3-1-1": {"label": "3.1節 npx drizzle-kit generate --name create_tasks", "panes": ["ターミナル"], "steps": [[0, "$", "npx drizzle-kit generate --name create_tasks"], [0, "w", 250], [0, "o", "No config path provided, using default 'drizzle.config.js'"], [0, "o", "3 tables"], [0, "o", "tags 2 columns 0 indexes 0 fks"], [0, "o", "task_tags 2 columns 0 indexes 2 fks"], [0, "o", "tasks 8 columns 1 indexes 0 fks"], [0, "o", ""], [0, "o", "[✓] Your SQL migration file ➜ drizzle/0000_create_tasks.sql 🚀"]]},
  "te-s3-2-1": {"label": "3.2節 npx drizzle-kit migrate", "panes": ["ターミナル"], "steps": [[0, "$", "npx drizzle-kit migrate"], [0, "w", 250], [0, "o", "[✓] migrations applied successfully!"], [0, "$", "docker compose exec postgres psql -U app -d ch33 -c '\\dt'"], [0, "w", 250]]},
  "te-s4-1-1": {"label": "4.1節 node seed.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node seed.mjs"], [0, "w", 250], [0, "o", "タスク: ["], [0, "o", "  { id: 1, title: '牛乳を買う' },"], [0, "o", "  { id: 2, title: '本を返す' },"], [0, "o", "  { id: 3, title: '部屋の掃除' },"], [0, "o", "  { id: 4, title: \"Let's ストレッチ\" },"], [0, "o", "  { id: 5, title: '報告書を書く' }"], [0, "o", "]"], [0, "o", "タグ: [ { id: 1, name: '家' }, { id: 2, name: '急ぎ' } ]"]]},
  "te-s4-2-1": {"label": "4.2節 node queries.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node queries.mjs"], [0, "w", 250], [0, "o", "締め切りのある、終わっていないタスク: ["], [0, "o", "  { title: '報告書を書く', dueDate: '2026-11-10' },"], [0, "o", "  { title: '本を返す', dueDate: '2026-11-12' },"], [0, "o", "  { title: '部屋の掃除', dueDate: '2026-11-15' }"], [0, "o", "]"], [0, "o", "toSQL: {"], [0, "o", "  sql: 'select \"id\", \"title\", \"status\", \"due_date\", \"created_at\", \"updated_at\", \"completed_at\", \"version\" from \"tasks\" where \"tasks\".\"title\" ilike $1 limit $2',"], [0, "o", "  params: [ '%let%', 5 ]"], [0, "o", "}"], [0, "o", "結果: ["], [0, "o", "  {"], [0, "o", "    id: 4,"], [0, "o", "    title: \"Let's ストレッチ\","], [0, "o", "    status: 'todo',"], [0, "o", "    dueDate: null,"], [0, "o", "    createdAt: 2026-11-11T09:02:13.596Z,"], [0, "o", "    updatedAt: 2026-11-11T09:02:13.596Z,"], [0, "o", "    completedAt: null,"], [0, "o", "    version: 1"], [0, "o", "  }"], [0, "o", "]"], [0, "o", "status ごと: ["], [0, "o", "  { status: 'todo', n: 3 },"], [0, "o", "  { status: 'doing', n: 1 },"], [0, "o", "  { status: 'done', n: 1 }"], [0, "o", "]"], [0, "o", "変えた: [ { id: 2, title: '図書館に本を返す', version: 2 } ]"], [0, "o", "古い version で: []"], [0, "o", "期限切れ: [ { title: '報告書を書く' } ]"]]},
  "te-s4-2-2": {"label": "4.2節 SQL_LOG=1 node queries.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "SQL_LOG=1 node queries.mjs"], [0, "w", 250], [0, "o", "Query: select \"title\", \"due_date\" from \"tasks\" where (\"tasks\".\"status\" <> $1 and \"tasks\".\"due_date\" is not null) order by \"tasks\".\"due_date\" asc -- params: [\"done\"]"], [0, "o", "…"]]},
  "te-s5-1-1": {"label": "5.1節 node relations.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node relations.mjs"], [0, "w", 250], [0, "o", "1. タスクごとに読む : SQL 6 回 [{\"id\":1,\"title\":\"牛乳を買う\",\"tags\":[]},{\"id\":2,\"title\":\"本を返す\",\"tags\":[\"家\"]},…]"], [0, "o", "2. JOIN で1回      : SQL 1 回 [{\"id\":1,\"title\":\"牛乳を買う\",\"tags\":[]},{\"id\":2,\"title\":\"本を返す\",\"tags\":[\"家\"]},…]"], [0, "o", "3. db.query の with : SQL 1 回 [{\"id\":1,\"title\":\"牛乳を買う\",\"tags\":[]},{\"id\":2,\"title\":\"本を返す\",\"tags\":[\"家\"]},…]"]]},
  "te-s6-1-1": {"label": "6.1節 node tx.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node tx.mjs"], [0, "w", 250], [0, "o", "最初: 5"], [0, "o", "トランザクションの中: 6 { id: 3, name: '掃除' }"], [0, "o", "失敗: DrizzleQueryError"], [0, "o", "  err.cause.code: 23505  err.cause.constraint: tasks_open_title"], [0, "o", "取り消された後: 5  タグ「掃除」: []"], [0, "o", "rollback(): TransactionRollbackError"], [0, "o", "task_tags: 3 行（消えていない）"]]},
  "te-s7-2-1": {"label": "7.2節 node server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node server.mjs"], [0, "w", 250], [0, "o", "http://127.0.0.1:9447/api/tasks で待っています（Ctrl+C で止める）"]]},
  "te-s7-2-2": {"label": "7.2節 curl -s http://127.0.0.1:9447/api/tasks/2", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s http://127.0.0.1:9447/api/tasks/2"], [0, "w", 250], [0, "o", "{\"id\":2,\"title\":\"本を返す\",\"status\":\"todo\",\"dueDate\":\"2026-11-12\",…,\"version\":2}"], [0, "$", "curl -s -X POST -H 'content-type: application/json' -d '{\"title\":\"本を返す\"}' http://127.0.0.1:9447/api/tasks"], [0, "w", 250], [0, "o", "{\"type\":\"about:blank\",\"title\":\"Conflict\",\"status\":409,\"detail\":\"ほかのデータとぶつかりました（同じ題名の、終わっていないタスクがあります）\"}"], [0, "$", "curl -s -X POST -H 'content-type: application/json' -d '{\"title\":\"x\",\"dueDate\":\"2026-13-45\"}' http://127.0.0.1:9447/api/tasks"], [0, "w", 250], [0, "o", "{\"type\":\"about:blank\",\"title\":\"Unprocessable Entity\",\"status\":422,\"detail\":\"送られた値が決まりに合いません（…、dueDate は YYYY-MM-DD）\"}"]]},
  "ex-ex1-1": {"label": "問題1 node --test comments-schema.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test comments-schema.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test builder-queries.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test builder-queries.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node --test list-query.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test list-query.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex5-1": {"label": "問題5 node --test task-tags.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test task-tags.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex6-1": {"label": "問題6 node --test tag-report.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test tag-report.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 3"], [0, "o", "ℹ fail 0"]]},
  "ex-ex7-1": {"label": "問題7 node --test task-actions.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test task-actions.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex8-1": {"label": "問題8 npx drizzle-kit generate --name add_priority", "panes": ["ターミナル"], "steps": [[0, "$", "npx drizzle-kit generate --name add_priority"], [0, "w", 250], [0, "o", "[✓] Your SQL migration file ➜ drizzle/0001_add_priority.sql 🚀"]]},
  "ex-ex8-2": {"label": "問題8 node --test app-schema.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test app-schema.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "orm", "term": "ORM", "en": "Object-Relational Mapping", "match": ["ORM"], "mark": false, "ref": "#s0", "refLabel": "0節", "short": "表の行と JavaScript のオブジェクトを対応づけ、SQL の組み立てを任せる道具。 |"},
  {"id": "drizzle", "term": "Drizzle ORM", "match": ["Drizzle"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "SQL に近い書き方の ORM。送る SQL を想像しやすい。 |"},
  {"id": "drizzlekit", "term": "drizzle-kit", "match": ["drizzle-kit"], "ref": "#s3", "refLabel": "3節", "short": "スキーマと今のデータベースを比べて、マイグレーションの SQL を作る道具。作った SQL は自分で読んで確かめる。 |"},
  {"id": "schema", "term": "スキーマ", "en": "schema", "match": ["スキーマ"], "ref": "#s2", "refLabel": "2節", "short": "表の形（列・型・制約）を書いたもの。Drizzle では <code>pgTable()</code> で JavaScript に書く。", "more": "PostgreSQL の「スキーマ」（表を入れるフォルダのようなもの）とは別の意味。"},
  {"id": "builder", "term": "クエリビルダ", "en": "query builder", "match": ["クエリビルダ"], "ref": "#s4-2", "refLabel": "4.2節", "short": "<code>db.select().from().where()</code> のように、関数をつないで SQL を組み立てる書き方。 |"},
  {"id": "tosql", "term": "toSQL()", "en": "toSQL", "match": ["toSQL"], "ref": "#s4-2", "refLabel": "4.2節", "short": "<code>await</code> する前のクエリから、送る SQL と値を取り出す。データベースには送らない。 |"},
  {"id": "nplus1", "term": "N+1 の問題", "en": "N+1 problem", "match": ["N+1"], "ref": "#s5-1", "refLabel": "5.1節", "short": "一覧で 1 回、行ごとに 1 回ずつ SQL を送り、全部で 1 + N 回になること。JOIN や <code>with</code> で直す。 |"},
  {"id": "relations", "term": "relations", "match": ["relations"], "ref": "#s5", "refLabel": "5節", "short": "表どうしのつながりを Drizzle に教える書き方。<code>db.query</code> の <code>with</code> で使う。 |"},
  {"id": "cause", "term": "err.cause", "en": "error cause", "match": ["err.cause"], "ref": "#s6-1", "refLabel": "6.1節", "short": "包まれたエラーの元のエラー。Drizzle は pg のエラーを <code>DrizzleQueryError</code> で包む。 |"},
  {"id": "audit", "term": "npm audit", "match": ["npm audit"], "ref": "#s1", "refLabel": "1節", "short": "入れたパッケージに、知られた弱点が無いかを調べるコマンド。 |"}
];

Course.init({ key: 'ch33', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */

})();
