/* 第6部の成果物の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/taskapi6/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "taskapi", "term": "タスク管理 API", "en": "task API", "match": ["タスク管理"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "第5部〜第12部で育てるアプリ。第6部では、データを PostgreSQL に置く。 |"},
  {"id": "branch", "term": "ブランチ", "en": "branch", "match": ["ブランチ"], "ref": "#s1-1", "refLabel": "1.1節", "short": "Git で、作業の流れを分けたもの。第6部の変更は <code>part06-postgres</code> で進める。", "more": "第3章8節。"},
  {"id": "advisory", "term": "アドバイザリロック", "en": "advisory lock", "match": ["アドバイザリロック"], "ref": "#s2-2", "refLabel": "2.2節", "short": "アプリが決めた番号でかけるロック。2台が同時にマイグレーションを動かさないようにする。", "more": "第32章 練習問題8。"},
  {"id": "partialunique", "term": "部分ユニークインデックス", "en": "partial unique index", "match": ["部分ユニークインデックス"], "ref": "#s3-3", "refLabel": "3.3節", "short": "条件に合う行だけで重なりを断るインデックス。終わっていないタスクの題名に使う。 |"},
  {"id": "any", "term": "ANY", "match": ["ANY("], "ref": "#s3-4", "refLabel": "3.4節", "short": "<code>status = ANY($1::text[])</code> は「配列 $1 の中のどれか」。 |"},
  {"id": "collate", "term": "COLLATE \"C\"", "en": "collation", "match": ["COLLATE"], "ref": "#s3-4", "refLabel": "3.4節", "short": "文字列を文字の番号の順に並べる指定。言語ごとの辞書の順にしない。 |"},
  {"id": "onconflict", "term": "ON CONFLICT DO NOTHING", "en": "ON CONFLICT", "match": ["ON CONFLICT"], "ref": "#s3-5", "refLabel": "3.5節", "short": "INSERT で一意の値がぶつかったら、エラーにせず何もしない。 |"}
];

Course.init({ key: 'taskapi6', sims: SIMS, glossary: GLOSSARY, labels: {"exercises": ["完成例の動かし方", "完成例"], "samples": ["完成例のコード", "コード"]} });


/* ------------------------------------------------------------ 図と実験室 */

})();
