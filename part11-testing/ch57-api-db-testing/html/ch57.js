/* 第57章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch57/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1-1": {"label": "2.1節 node server.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node server.ts"], [0, "w", 250], [0, "o", "http://127.0.0.1:9717/api/tasks で待っています（メモリ）"]]},
  "te-s2-1-2": {"label": "2.1節 curl -i -X POST -H 'content-type: application/json' -d '{\"title\":\"牛乳を買う\"}' http://127.0.0.1:9717/api/tasks", "panes": ["ターミナル"], "steps": [[0, "$", "curl -i -X POST -H 'content-type: application/json' -d '{\"title\":\"牛乳を買う\"}' http://127.0.0.1:9717/api/tasks"], [0, "w", 250], [0, "o", "HTTP/1.1 201 Created"], [0, "o", "X-Powered-By: Express"], [0, "o", "Location: /api/tasks/1"], [0, "o", "Content-Type: application/json; charset=utf-8"], [0, "o", "…"], [0, "o", "{\"id\":1,\"title\":\"牛乳を買う\",\"status\":\"todo\",\"dueDate\":null}"], [0, "$", "curl -i -X POST -H 'content-type: application/json' -d '{\"title\":\"\"}' http://127.0.0.1:9717/api/tasks"], [0, "w", 250], [0, "o", "HTTP/1.1 422 Unprocessable Entity"], [0, "o", "Content-Type: application/problem+json; charset=utf-8"], [0, "o", "…"], [0, "o", "{\"title\":\"入力が正しくありません\",\"status\":422,\"errors\":[{\"pointer\":\"/title\",\"detail\":\"題名は 1〜100 文字にしてください\"}]}"]]},
  "te-s2-3-1": {"label": "2.3節 node --test http.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test http.test.ts"], [0, "w", 250], [0, "o", "▶ POST /api/tasks"], [0, "o", "  ✔ 201 と Location と、作ったタスク (…ms)"], [0, "o", "✔ POST /api/tasks (…ms)"]]},
  "te-s5-2-1": {"label": "5.2節 node --test repo.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test repo.test.ts"], [0, "w", 250], [0, "o", "▶ TaskRepo の約束: PostgreSQL"], [0, "o", "  ✔ insert すると id が付き、get と list で読める (…ms)"], [0, "o", "  ✔ 終わっていない同じ題名は ConflictError。終わっていれば作れる (…ms)"], [0, "o", "✔ TaskRepo の約束: PostgreSQL (…ms)"]]},
  "te-s6-1": {"label": "6節 node --test repo.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test repo.test.ts"], [0, "w", 250], [0, "o", "▶ TaskRepo の約束: メモリ"], [0, "o", "  ✔ insert すると id が付き、get と list で読める (…ms)"], [0, "o", "  ✔ 終わっていない同じ題名は ConflictError。終わっていれば作れる (…ms)"], [0, "o", "✔ TaskRepo の約束: メモリ (…ms)"], [0, "o", "▶ TaskRepo の約束: PostgreSQL"], [0, "o", "…"]]},
  "te-s9-1": {"label": "9節 node --test samples/*.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test samples/*.test.ts"], [0, "w", 250], [0, "n", "ファイルを同時に動かす"], [0, "o", "ℹ tests 22"], [0, "o", "ℹ duration_ms 414.696441"], [0, "$", "node --test --test-concurrency=1 samples/*.test.ts"], [0, "w", 250], [0, "n", "1つずつ動かす"], [0, "o", "ℹ duration_ms 1034.020902"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "port0", "term": "ポート 0", "en": "port 0", "match": ["ポート 0"], "ref": "#s2-2", "refLabel": "2.2節", "short": "listen に 0 を渡すと、OS が空いている番号を選ぶ。テストのサーバがほかとぶつからない。", "more": "選ばれた番号は server.address() で読む。"},
  {"id": "afterEach", "term": "afterEach", "match": ["afterEach"], "ref": "#s2-2", "refLabel": "2.2節", "short": "各テストの後に動く片付けの関数。before・after はファイルの最初と最後に1回。 |"},
  {"id": "seed", "term": "seed", "match": ["seed"], "ref": "#s4-1", "refLabel": "4.1節", "short": "テストの前に入れておくデータ。偽物のリポジトリを、確かめたい状態から始めるために使う。 |"},
  {"id": "schema", "term": "スキーマ", "en": "schema", "match": ["スキーマ"], "ref": "#s5", "refLabel": "5節", "short": "データベースの中のテーブルの入れ物。名前が違えば、同じ名前のテーブルを別々に持てる。", "more": "テストはファイルごとに test_… のスキーマを作って消す。"},
  {"id": "searchpath", "term": "search_path", "match": ["search_path"], "ref": "#s5-1", "refLabel": "5.1節", "short": "テーブルの名前だけを書いたとき、どのスキーマから探すかの設定。 |"},
  {"id": "contract", "term": "契約テスト", "en": "contract test", "match": ["契約テスト"], "ref": "#s6", "refLabel": "6節", "short": "偽物と本物に同じテストを動かし、同じ約束を守っているかを確かめること。", "more": "偽物だけ失敗したら、偽物を直す。"},
  {"id": "rollback", "term": "ROLLBACK", "en": "rollback", "match": ["ROLLBACK"], "ref": "#s5", "refLabel": "5節", "short": "トランザクションの中の書き込みを、全部なかったことにする SQL。 |"},
  {"id": "flaky", "term": "フレーキーなテスト", "en": "flaky test", "match": ["フレーキーなテスト"], "ref": "#s9", "refLabel": "9節", "short": "同じコードなのに、ときどきだけ失敗するテスト。時間・順番・共有・外の世界・片付け忘れが原因になりやすい。 |"},
  {"id": "concurrency", "term": "--test-concurrency", "match": ["--test-concurrency"], "ref": "#s9", "refLabel": "9節", "short": "node --test が同時に動かすテストのファイルの数。1 にすると1つずつ動く。 |"},
  {"id": "fixture", "term": "フィクスチャ", "en": "fixture", "match": ["フィクスチャ"], "ref": "#s10", "refLabel": "10節", "short": "pytest の、テストの準備と片付けをまとめた関数。node:test では before・afterEach などで書く。 |"}
];

Course.init({ key: 'ch57', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */

})();
