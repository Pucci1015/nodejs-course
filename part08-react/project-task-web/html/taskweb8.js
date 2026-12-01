/* 第8部の成果物の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/taskweb8/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "taskweb", "term": "タスク管理アプリの画面", "en": "task web", "match": ["タスク管理"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "第7部の API を使う、React + TypeScript の画面。~/dev/task-api/web に作る。 |"},
  {"id": "infinite", "term": "useInfiniteQuery", "match": ["useInfiniteQuery"], "ref": "#s3-3", "refLabel": "3.3節", "short": "「もっと読む」のように、ページを足していく読み込みのための TanStack Query のフック。", "more": "次のページのカーソルは getNextPageParam で決める。"},
  {"id": "idemkey", "term": "Idempotency-Key", "match": ["Idempotency-Key"], "ref": "#s2-3", "refLabel": "2.3節", "short": "同じ作成を2回送っても1つしか作らせないための、リクエストごとのキー（第25章）。 |"},
  {"id": "ifmatch", "term": "If-Match", "match": ["If-Match"], "ref": "#s2-4", "refLabel": "2.4節", "short": "「この版のつもりで変えます」と伝えるヘッダ。版が違えば 412（第25章）。 |"},
  {"id": "keyprop", "term": "key", "match": ["key={task.version}"], "ref": "#s3-5", "refLabel": "3.5節", "short": "部品に付ける key が変わると、React はその部品を作り直し、state も初めからにする。 |"},
  {"id": "focush1", "term": "見出しにフォーカス", "en": "focus management", "match": ["見出しにフォーカス"], "ref": "#s3-6", "refLabel": "3.6節", "short": "SPA でページを移ったとき、h1 にフォーカスを移して、スクリーンリーダーに新しいページを知らせる。 |"}
];

Course.init({ key: 'taskweb8', sims: SIMS, glossary: GLOSSARY, labels: {"exercises": ["完成例の動かし方", "完成例"], "samples": ["完成例のコード", "コード"]} });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */

})();
