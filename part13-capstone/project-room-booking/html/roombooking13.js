/* 第13部の成果物の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/roombooking13/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "diffr", "term": "diff -r", "match": ["diff -r"], "ref": "x1", "refLabel": "章ごとのアプリとの関係", "short": "2つのフォルダを、下のフォルダまで比べて、違う所を出すコマンド。章ごとのアプリを比べると、その章で足したものが分かる。 |"}
];

Course.init({ key: 'roombooking13', sims: SIMS, glossary: GLOSSARY, labels: {"exercises": ["完成形の動かし方", "完成形"], "samples": ["完成形のコード", "コード"]} });


/* ------------------------------------------------------------ 図と実験室 */

})();
