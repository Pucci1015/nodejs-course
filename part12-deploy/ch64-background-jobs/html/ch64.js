/* 第64章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch64/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s3-2-1": {"label": "3.2節 node samples/pg-enqueue.ts --reset", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/pg-enqueue.ts --reset"], [0, "w", 250], [0, "o", "仕事の表を空にしました"], [0, "$", "node samples/pg-enqueue.ts 6"], [0, "w", 250], [0, "o", "6 個の仕事を入れました"]]},
  "te-s3-2-2": {"label": "3.2節 node samples/pg-worker.ts A", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/pg-worker.ts A"], [0, "w", 250], [0, "o", "[A] 仕事 2 を取りました（send-mail、1 回目）"], [0, "o", "[A] 仕事 4 を取りました（send-mail、1 回目）"], [0, "o", "[A] 仕事 5 を取りました（send-mail、1 回目）"], [0, "o", "[A] 終わります"]]},
  "te-s3-2-3": {"label": "3.2節 node samples/pg-worker.ts B", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/pg-worker.ts B"], [0, "w", 250], [0, "o", "[B] 仕事 1 を取りました（send-mail、1 回目）"], [0, "o", "[B] 仕事 3 を取りました（send-mail、1 回目）"], [0, "o", "[B] 仕事 6 を取りました（send-mail、1 回目）"], [0, "o", "[B] 終わります"]]},
  "te-s3-3-1": {"label": "3.3節 node samples/pg-race.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/pg-race.ts"], [0, "w", 250], [0, "o", "ロック: FOR UPDATE SKIP LOCKED"], [0, "o", "11 回で、のべ 20 個を取りました。2回取られた仕事: なし"], [0, "$", "LOCK=none node samples/pg-race.ts"], [0, "w", 250], [0, "o", "ロック: なし"], [0, "o", "20 回で、のべ 38 個を取りました。2回取られた仕事: 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20"]]},
  "te-s5-2-1": {"label": "5.2節 node samples/bull-add.ts 3", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/bull-add.ts 3"], [0, "w", 250], [0, "o", "入れました: 仕事 1（welcome）"], [0, "o", "入れました: 仕事 2（welcome）"], [0, "o", "入れました: 仕事 3（welcome）"]]},
  "te-s5-3-1": {"label": "5.3節 FAIL=2 node samples/bull-worker.ts", "panes": ["ターミナル"], "steps": [[0, "$", "FAIL=2 node samples/bull-worker.ts"], [0, "w", 250], [0, "o", "列 mail を待っています"], [0, "o", "0.1s 仕事 1 を始めます（1 回目）: {\"to\":\"user1@example.com\"}"], [0, "o", "0.1s 仕事 2 を始めます（1 回目）: {\"to\":\"user2@example.com\"}"], [0, "o", "0.1s 仕事 1 が失敗: メールのサーバにつながりません（わざと）"], [0, "o", "0.1s 仕事 2 が失敗: メールのサーバにつながりません（わざと）"], [0, "o", "0.1s 仕事 3 を始めます（1 回目）: {\"to\":\"user3@example.com\"}"], [0, "o", "0.1s 仕事 3 が失敗: メールのサーバにつながりません（わざと）"], [0, "o", "0.6s 仕事 1 を始めます（2 回目）: {\"to\":\"user1@example.com\"}"], [0, "o", "0.6s 仕事 2 を始めます（2 回目）: {\"to\":\"user2@example.com\"}"], [0, "o", "0.6s 仕事 1 が失敗: メールのサーバにつながりません（わざと）"], [0, "o", "0.6s 仕事 2 が失敗: メールのサーバにつながりません（わざと）"], [0, "o", "0.6s 仕事 3 を始めます（2 回目）: {\"to\":\"user3@example.com\"}"], [0, "o", "0.6s 仕事 3 が失敗: メールのサーバにつながりません（わざと）"], [0, "o", "1.6s 仕事 1 を始めます（3 回目）: {\"to\":\"user1@example.com\"}"], [0, "o", "1.6s 仕事 2 を始めます（3 回目）: {\"to\":\"user2@example.com\"}"], [0, "o", "1.8s 仕事 1 が終わりました"], [0, "o", "1.8s 仕事 2 が終わりました"], [0, "o", "1.8s 仕事 3 を始めます（3 回目）: {\"to\":\"user3@example.com\"}"], [0, "o", "2.0s 仕事 3 が終わりました"]]},
  "te-s5-4-1": {"label": "5.4節 node samples/job-data.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/job-data.ts"], [0, "w", 250], [0, "o", "OK   { name: 'welcome', to: 'alice@example.com' }"], [0, "o", "だめ to invalid_format Invalid email address"], [0, "o", "だめ (全体) unrecognized_keys Unrecognized key: \"dryRun\""], [0, "o", "だめ name invalid_union Invalid discriminator value. Expected 'welcome' | 'cleanup'"]]},
  "te-s6-1": {"label": "6節 node samples/bull-schedule.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/bull-schedule.ts"], [0, "w", 250], [0, "o", "登録しました"], [0, "$", "node samples/bull-schedule.ts"], [0, "w", 250], [0, "o", "登録しました"], [0, "$", "node samples/bull-schedule.ts --list"], [0, "w", 250], [0, "o", "daily-digest: every=- pattern=0 8 * * * tz=Asia/Tokyo 次=2026-11-18T23:00:00.000Z"], [0, "o", "heartbeat: every=2000 pattern=- tz=- 次=2026-11-18T14:32:39.109Z"]]},
  "te-s6-2": {"label": "6節 node samples/bull-worker.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/bull-worker.ts"], [0, "w", 250], [0, "o", "列 mail を待っています"], [0, "o", "0.1s 仕事 repeat:heartbeat:1795012359109 を始めます（1 回目）: {}"], [0, "o", "0.3s 仕事 repeat:heartbeat:1795012359109 が終わりました"], [0, "o", "0.6s 仕事 repeat:heartbeat:1795012361109 を始めます（1 回目）: {}"], [0, "o", "0.8s 仕事 repeat:heartbeat:1795012361109 が終わりました"], [0, "o", "2.6s 仕事 repeat:heartbeat:1795012363109 を始めます（1 回目）: {}"], [0, "o", "…"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "job", "term": "ジョブ", "en": "job", "match": ["ジョブ"], "ref": "#s2", "refLabel": "2節", "short": "1つの「やること」。種類とデータを持つ。 |"},
  {"id": "queue", "term": "キュー", "en": "queue", "match": ["キュー"], "ref": "#s2", "refLabel": "2節", "short": "ジョブを入れておく列。入れた順（か、時刻の順）に取り出す。 |"},
  {"id": "producer", "term": "プロデューサー", "en": "producer", "match": ["プロデューサー"], "ref": "#s2", "refLabel": "2節", "short": "ジョブを入れる側。ふつうは API のサーバ。 |"},
  {"id": "worker", "term": "ワーカー", "en": "worker", "match": ["ワーカー"], "ref": "#s2", "refLabel": "2節", "short": "ジョブを取り出して処理するプロセス。API とは別に起動する。 |"},
  {"id": "atleastonce", "term": "少なくとも1回", "en": "at-least-once", "match": ["少なくとも1回"], "ref": "#s2", "refLabel": "2節", "short": "列が約束するのは「1回以上は動く」こと。ちょうど1回は約束できない。 |"},
  {"id": "skiplocked", "term": "SKIP LOCKED", "match": ["SKIP LOCKED"], "ref": "#s3-1", "refLabel": "3.1節", "short": "ほかがロックしている行を待たずに飛ばす SQL の書き方。ワーカーどうしが別々の仕事を取れる。 |"},
  {"id": "polling", "term": "ポーリング", "en": "polling", "match": ["ポーリング"], "ref": "#s3-2", "refLabel": "3.2節", "short": "少し待っては「何かある？」と聞き直すこと。 |"},
  {"id": "jitter", "term": "ジッター", "en": "jitter", "match": ["ジッター"], "ref": "#s4-1", "refLabel": "4.1節", "short": "待つ時間にわざと入れるばらつき。たくさんのワーカーが同時にやり直さないようにする。 |"},
  {"id": "deadletter", "term": "デッドレター", "en": "dead letter", "match": ["デッドレター"], "ref": "#s4-1", "refLabel": "4.1節", "short": "回数を使い切って、あきらめた仕事。人が見て、直してからやり直す。 |"},
  {"id": "idempotent", "term": "冪等", "en": "idempotent", "match": ["冪等"], "ref": "#s4-2", "refLabel": "4.2節", "short": "2回動いても、結果が1回と同じになること。 |"},
  {"id": "bullmq", "term": "BullMQ", "match": ["BullMQ"], "mark": false, "ref": "#s5", "refLabel": "5節", "short": "Redis を使うジョブの列のライブラリ。Queue で入れ、Worker で処理する。 |"},
  {"id": "unrecoverable", "term": "UnrecoverableError", "match": ["UnrecoverableError"], "ref": "#s5-3", "refLabel": "5.3節", "short": "BullMQ で、再試行せずにすぐあきらめるときに投げるエラー。 |"},
  {"id": "scheduler", "term": "ジョブスケジューラ", "en": "job scheduler", "match": ["ジョブスケジューラ"], "ref": "#s6", "refLabel": "6節", "short": "決まった時刻・間隔で、列に仕事を入れる BullMQ の仕組み。 |"},
  {"id": "cron", "term": "cron", "match": ["cron"], "ref": "#s6", "refLabel": "6節", "short": "「分 時 日 月 曜日」の5つで、決まった時刻を書く書き方。0 8 * * * は毎日 8 時 0 分。 |"},
  {"id": "stalled", "term": "stalled", "match": ["stalled"], "ref": "#s7-1", "refLabel": "7.1節", "short": "ワーカーが消えてロックが切れた、処理中だった仕事。ほかのワーカーが取り直す。 |"}
];

Course.init({ key: 'ch64', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */

})();
