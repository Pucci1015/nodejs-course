/* 第5部の成果物の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/taskapi5/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "taskapi", "term": "タスク管理 API", "en": "task API", "match": ["タスク管理"], "mark": false, "ref": "#s2", "refLabel": "2節", "short": "第5部〜第12部で育てるアプリ。第5部ではデータをメモリに置く。 |"},
  {"id": "expectedversion", "term": "expectedVersion", "en": "expected version", "match": ["expectedVersion"], "ref": "#s3-3", "refLabel": "3.3節", "short": "客が見ていた版。データの層は、今の版がこれと同じときだけ変える（SQL の <code>WHERE version = $2</code> にあたる）。 |"},
  {"id": "publish", "term": "publish", "match": ["publish"], "ref": "#s3-4", "refLabel": "3.4節", "short": "サービスが「何が起きたか」を知らせるために受け取る関数。SSE で配るかどうかは <code>server.mjs</code> が決める。 |"},
  {"id": "replayed", "term": "Idempotent-Replayed", "match": ["Idempotent-Replayed"], "ref": "#s2-5", "refLabel": "2.5節", "short": "同じ冪等キーの2回目に、覚えておいた1回目の応答を返したことを知らせるヘッダ。 |"},
  {"id": "maxdoing", "term": "MAX_DOING", "match": ["MAX_DOING"], "ref": "#s2-2", "refLabel": "2.2節", "short": "同時に <code>doing</code> にできるタスクの数の上限を決める環境変数（既定 3）。 |"},
  {"id": "reset", "term": "reset のイベント", "en": "reset event", "match": ["reset"], "ref": "#s2-6", "refLabel": "2.6節", "short": "送り直せない古い <code>Last-Event-ID</code> が来たときに送るイベント。画面は一覧を読み直す。 |"}
];

Course.init({ key: 'taskapi5', sims: SIMS, glossary: GLOSSARY, labels: {"exercises": ["完成例の動かし方", "完成例"], "samples": ["完成例のコード", "コード"]} });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */

})();
