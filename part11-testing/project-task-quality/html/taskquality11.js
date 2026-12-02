/* 第11部の成果物の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/taskquality11/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s3-1-1": {"label": "3.1節 npm test", "panes": ["ターミナル"], "steps": [[0, "$", "npm test"], [0, "w", 250], [0, "o", "…"], [0, "o", "ℹ tests 45"], [0, "o", "ℹ pass 45"], [0, "o", "ℹ fail 0"]]},
  "te-s3-2-1": {"label": "3.2節 node --test test/contract/task-repo.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test test/contract/task-repo.test.ts"], [0, "w", 250], [0, "o", "…"], [0, "o", "  ✖ 返したタスクを書き換えても、覚えているものは変わらない (1.186658ms)"], [0, "e", "✖ TaskRepo の約束: メモリ (141.008913ms)"], [0, "o", "ℹ tests 19"], [0, "o", "ℹ pass 18"], [0, "o", "ℹ fail 1"]]},
  "te-s3-3-1": {"label": "3.3節 npm run test:unit", "panes": ["ターミナル"], "steps": [[0, "$", "npm run test:unit"], [0, "w", 250], [0, "o", "…"], [0, "o", "ℹ tests 25"], [0, "o", "ℹ pass 25"], [0, "o", "ℹ fail 0"], [0, "o", "ℹ duration_ms 177.781227"]]},
  "te-s3-5-1": {"label": "3.5節 npm run e2e", "panes": ["ターミナル"], "steps": [[0, "$", "npm run e2e"], [0, "w", 250], [0, "o", "Running 2 tests using 1 worker"], [0, "o", ""], [0, "o", "  ✓  1 [chromium] › e2e/auth-flow.spec.ts:7:1 › 登録 → 確認のメールのリンク → ログイン → タスクを作る → ログアウト (1.5s)"], [0, "o", "  ✓  2 [chromium] › e2e/auth-flow.spec.ts:49:1 › 別の人のタスクは、一覧にも、そのタスクのページにも出ない (1.1s)"], [0, "o", ""], [0, "o", "  2 passed (5.1s)"]]},
  "te-s3-6-1": {"label": "3.6節 npm run coverage", "panes": ["ターミナル"], "steps": [[0, "$", "npm run coverage"], [0, "w", 250], [0, "o", "…"], [0, "o", "ℹ   sse-format.ts       |  39.42 |    72.73 |   50.00 | 39-94 98-104"], [0, "o", "ℹ  middleware           |        |          |         |"], [0, "o", "ℹ   idempotency.ts      |  67.23 |    90.91 |   62.50 | 24-60 108-109"], [0, "o", "…"], [0, "o", "ℹ all files             |  93.75 |    84.06 |   88.97 |"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "unit", "term": "単体テスト", "en": "unit test", "match": ["単体テスト"], "ref": "#s2-1", "refLabel": "2.1節", "short": "1つの関数・モジュールだけを確かめるテスト。速い。 |"},
  {"id": "contract", "term": "契約テスト", "en": "contract test", "match": ["契約テスト"], "ref": "#s2-3", "refLabel": "2.3節", "short": "偽物と本物に同じテストを動かし、同じ約束を守っているかを確かめること。 |"},
  {"id": "e2e", "term": "E2E", "en": "end-to-end test", "match": ["E2E"], "ref": "#s2-4", "refLabel": "2.4節", "short": "本物のブラウザから、API・データベースまで全部をつないで確かめるテスト。遅いので少なく。 |"},
  {"id": "webserver", "term": "webServer", "match": ["webServer"], "ref": "#s2-4", "refLabel": "2.4節", "short": "Playwright の設定。テストの前にサーバを起動し、終わったら止める。 |"},
  {"id": "reuse", "term": "reuseExistingServer", "match": ["reuseExistingServer"], "ref": "#s3-5", "refLabel": "3.5節", "short": "webServer の設定。true なら、もう動いているサーバを使い回す。CI では false にする。 |"},
  {"id": "prettier", "term": "Prettier", "match": ["Prettier"], "ref": "#s2-5", "refLabel": "2.5節", "short": "コードの見た目をそろえるフォーマッタ。 |"},
  {"id": "coverage", "term": "カバレッジ", "en": "coverage", "match": ["カバレッジ"], "ref": "#s2-6", "refLabel": "2.6節", "short": "テストで、コードのどの行・分かれ道を通ったかの割合。 |"},
  {"id": "dependabot", "term": "Dependabot", "match": ["Dependabot"], "ref": "#s2-7", "refLabel": "2.7節", "short": "依存パッケージの新しい版を見つけて、プルリクエストを作る GitHub の機能。 |"},
  {"id": "expectpoll", "term": "expect.poll", "match": ["expect.poll"], "ref": "#s3-5", "refLabel": "3.5節", "short": "関数の結果が期待に合うまで、間を空けて呼び直す Playwright の書き方。 |"}
];

Course.init({ key: 'taskquality11', sims: SIMS, glossary: GLOSSARY, labels: {"exercises": ["完成例の動かし方", "完成例"], "samples": ["完成例のコード", "コード"]} });


/* ------------------------------------------------------------ 図と実験室 */

})();
