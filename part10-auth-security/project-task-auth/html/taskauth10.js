/* 第10部の成果物の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/taskauth10/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "taskauth", "term": "ログイン付きのタスク管理アプリ", "en": "task-auth", "match": ["タスク管理"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "第8部の API と画面に、登録・メールの確認・ログイン・IdP でのログインを足したもの。 |"},
  {"id": "migration", "term": "マイグレーション", "en": "migration", "match": ["マイグレーション"], "ref": "#s3-3", "refLabel": "3.3節", "short": "データベースの表の形を変える SQL を、番号順に1回ずつ流す仕組み（第32章）。", "more": "004 は今あるタスクを消す。"},
  {"id": "ownerid", "term": "owner_id", "match": ["owner_id"], "ref": "#s3-4", "refLabel": "3.4節", "short": "タスクの持ち主のユーザーの id。どの SQL にも条件として入れる。 |"},
  {"id": "servicefor", "term": "serviceFor", "match": ["serviceFor"], "ref": "#s3-4", "refLabel": "3.4節", "short": "リクエストのユーザーで絞るリポジトリを作り、サービスを組み立てる関数。 |"},
  {"id": "pgsession", "term": "PgSessionStore", "match": ["PgSessionStore"], "ref": "#s3-5", "refLabel": "3.5節", "short": "express-session の保存場所を PostgreSQL の sessions の表にしたもの。再起動しても消えない。 |"},
  {"id": "mekey", "term": "['me']", "en": "me query key", "match": ["['me']"], "ref": "#s3-8", "refLabel": "3.8節", "short": "ログインしている人を置く TanStack Query のキャッシュのキー。401 なら null にする。 |"},
  {"id": "requirelogin", "term": "RequireLogin", "match": ["RequireLogin"], "ref": "#s3-8", "refLabel": "3.8節", "short": "ログインしていなければ /login?next=… へ移す、ルートの部品。 |"},
  {"id": "safenext", "term": "safeNext", "match": ["safeNext"], "ref": "#s3-8", "refLabel": "3.8節", "short": "?next= の値を、このサイトの中のパスだけにする関数。 |"}
];

Course.init({ key: 'taskauth10', sims: SIMS, glossary: GLOSSARY, labels: {"exercises": ["完成例の動かし方", "完成例"], "samples": ["完成例のコード", "コード"]} });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */

})();
