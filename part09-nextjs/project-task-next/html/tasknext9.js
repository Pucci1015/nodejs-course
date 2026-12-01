/* 第9部の成果物の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/tasknext9/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "tasknext", "term": "Next.js 版のタスク管理アプリ", "en": "task-next", "match": ["Next.js"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "第8部の画面と同じ要件を、Next.js で作り直したもの。~/dev/task-api/next に作る。 |"},
  {"id": "formstate", "term": "FormState", "match": ["FormState"], "ref": "#s2-6", "refLabel": "2.6節", "short": "Server Action が返す形。errors（項目ごとの間違い）・values（打った値）・stale（412）を持つ。 |"},
  {"id": "nextform", "term": "next/form", "match": ["next/form"], "ref": "#s3-4", "refLabel": "3.4節", "short": "GET のフォームを、ページを読み直さずに送れる Next.js の部品。 |"},
  {"id": "prg", "term": "PRG", "en": "Post/Redirect/Get", "match": ["PRG"], "ref": "#s3-6", "refLabel": "3.6節", "short": "POST の後に redirect し、結果は GET のページで出す形。再読み込みで二重に送られない。 |"}
];

Course.init({ key: 'tasknext9', sims: SIMS, glossary: GLOSSARY, labels: {"exercises": ["完成例の動かし方", "完成例"], "samples": ["完成例のコード", "コード"]} });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */

})();
