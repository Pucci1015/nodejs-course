/* 第7部の成果物の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/taskapi7/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s3-2-1": {"label": "3.2節 git mv src/errors.mjs src/errors.ts", "panes": ["ターミナル"], "steps": [[0, "$", "git mv src/errors.mjs src/errors.ts"], [0, "w", 250], [0, "n", "名前を変える（Git にも「名前を変えた」と伝わる）"], [0, "$", "grep -rn \"errors.mjs\" src"], [0, "w", 250], [0, "n", "このファイルを import している所を探す"], [0, "o", "src/services/tasks.mjs:4:import { ConflictError, … } from '../errors.mjs';"], [0, "o", "src/routes/tasks.mjs:7:import { ConflictError, … } from '../errors.mjs';"], [0, "o", "（…）"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "taskapi", "term": "タスク管理 API", "en": "task API", "match": ["タスク管理"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "第5部〜第12部で育てるアプリ。第7部では、動きを変えずに TypeScript にする。 |"},
  {"id": "gitmv", "term": "git mv", "match": ["git mv"], "ref": "#s3-2", "refLabel": "3.2節", "short": "ファイルの名前を変えて、そのことを Git に伝えるコマンド。 |"},
  {"id": "grep", "term": "grep -rn", "en": "grep", "match": ["grep -rn"], "ref": "#s3-2", "refLabel": "3.2節", "short": "フォルダの中のファイルから、文字列のある行をファイル名と行番号付きで出すコマンド。 |"},
  {"id": "ts7016", "term": "TS7016", "match": ["TS7016"], "ref": "#s3-2", "refLabel": "3.2節", "short": "型の分からないファイル（.mjs など）を .ts から import したときのエラー。import されるほうから .ts にする。 |"},
  {"id": "discriminated", "term": "判別できるユニオン", "en": "discriminated union", "match": ["判別できるユニオン"], "ref": "#s3-5", "refLabel": "3.5節", "short": "同じ名前の項目（<code>status</code>）の値で形を見分けられるユニオン（第36章 2節）。 |"},
  {"id": "satisfies", "term": "satisfies", "match": ["satisfies"], "ref": "#s3-4", "refLabel": "3.4節", "short": "値が型に合うか確かめるが、値の型は細かいまま残す（第36章 7節）。 |"}
];

Course.init({ key: 'taskapi7', sims: SIMS, glossary: GLOSSARY, labels: {"exercises": ["完成例の動かし方", "完成例"], "samples": ["完成例のコード", "コード"]} });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */

})();
