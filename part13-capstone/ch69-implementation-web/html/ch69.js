/* 第69章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch69/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-2-1": {"label": "2.2節 node --test --test-name-pattern=\"SSE\" test/http/realtime.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test --test-name-pattern=\"SSE\" test/http/realtime.test.ts"], [0, "w", 250], [0, "o", "✔ 1. SSE: 予約が入った・取り消されたことが、ログインしている全員に届く"], [0, "o", "✔ 2. SSE はログインしていなければ 401"]]},
  "te-s3-2-1": {"label": "3.2節 npm run grant-admin -- alice@example.com", "panes": ["ターミナル"], "steps": [[0, "$", "npm run grant-admin -- alice@example.com"], [0, "w", 250], [0, "o", "…"], [0, "o", "alice@example.com を admin にしました"]]},
  "te-s4-3-1": {"label": "4.3節 node --test test/unit/reminders.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test test/unit/reminders.test.ts"], [0, "w", 250], [0, "o", "✔ describe: 日本の時刻で、月/日 時刻〜時刻 会議室「題名」"], [0, "o", "✔ reminderMail: 件名に日付。予約を1行ずつ。取り消しのページへのリンク"], [0, "o", "✔ canceledByAdminMail"], [0, "o", "✔ tomorrowOf: 日本の日付の次の日（UTC では前の日の 15:00 から）"], [0, "o", "ℹ tests 4"], [0, "o", "ℹ pass 4"], [0, "o", "ℹ fail 0"], [0, "$", "node --test --test-name-pattern=\"メール|リマインド\" test/http/realtime.test.ts"], [0, "w", 250], [0, "o", "✔ 3. 管理者がほかの人の予約を取り消すと、予約した人にメールが届く。自分で取り消したときは届かない"], [0, "o", "✔ 4. リマインド: 翌日の予約がある人に1通ずつ。2回動いても、2通目は送らない"]]},
  "te-s7-2-1": {"label": "7.2節 (cd web && npx vitest run test/booking.test.tsx --reporter verbose)", "panes": ["ターミナル"], "steps": [[0, "$", "(cd web && npx vitest run test/booking.test.tsx --reporter verbose)"], [0, "w", 250], [0, "o", " ✓ … > その日の予約（/） > 会議室 × 30 分の表。自分の予約には「（自分）」、ほかの人の予約は題名だけ。止めた会議室は出さない"], [0, "o", " ✓ … > その日の予約（/） > 空きを押して、題名と長さを選んで予約する。表に出て、知らせる"], [0, "o", " ✓ … > その日の予約（/） > 題名が空なら送らずに、その欄に理由を出す"], [0, "o", " ✓ … > その日の予約（/） > 重なったら（409）、ダイアログの中に理由を出す。ダイアログは閉じない"], [0, "o", " ✓ … > その日の予約（/） > 長さは 21:00 までに終わるものだけ。キャンセルで閉じる"], [0, "o", " ✓ … > その日の予約（/） > 前の日・次の日・今日。日付は URL に持つ。正しくない ?date= は今日"], [0, "o", " ✓ … > その日の予約（/） > SSE で知らせが来たら、表を読み直す（ほかの人の予約が出る）"], [0, "o", " ✓ … > 自分の予約（/mine） > 自分の予約だけを出す。確かめてから取り消す"], [0, "o", " ✓ … > 会議室の管理（/admin/rooms） > 管理者でなければ、メニューに出さず、開いても使えない"], [0, "o", " ✓ … > 会議室の管理（/admin/rooms） > 管理者は、止めた会議室も含めて一覧し、足す・変えるができる"]]},
  "te-s8-1-1": {"label": "8.1節 npm run e2e", "panes": ["ターミナル"], "steps": [[0, "$", "npm run e2e"], [0, "w", 250], [0, "o", "  ✓  1 [chromium] › e2e/auth-flow.spec.ts:8:1 › 登録 → 確認のメールのリンク → ログイン → ログアウト (1.1s)"], [0, "o", "  ✓  2 [chromium] › e2e/booking-flow.spec.ts:6:1 › 管理者が会議室を足し、alice の予約と取り消しが bob の画面に届く (2.8s)"], [0, "o", ""], [0, "o", "  2 passed (10.0s)"]]},
  "te-s9-1-1": {"label": "9.1節 npm run check", "panes": ["ターミナル"], "steps": [[0, "$", "npm run check"], [0, "w", 250], [0, "o", "…"], [0, "o", "ℹ tests 90"], [0, "o", "ℹ pass 90"], [0, "o", "ℹ fail 0"], [0, "$", "(cd web && npm run check)"], [0, "w", 250], [0, "o", "…"], [0, "o", "      Tests  24 passed (24)"], [0, "$", "npm run e2e"], [0, "w", 250], [0, "o", "  2 passed"], [0, "$", "git add -A"], [0, "w", 250], [0, "$", "git commit -m \"第69章 実装（後半）画面・SSE の知らせ・メールとリマインド・E2E\""], [0, "w", 250]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "usenow", "term": "useNow", "match": ["useNow"], "ref": "#s2-1", "refLabel": "2.1節", "short": "「今」を state に持ち、決まった間隔で新しくするカスタムフック。過ぎた枠の表示が変わる。 |"},
  {"id": "eventsource", "term": "EventSource", "match": ["EventSource"], "ref": "#s2-3", "refLabel": "2.3節", "short": "ブラウザで SSE を受け取る道具。種類ごとに addEventListener で受け取る。 |"},
  {"id": "rowspan", "term": "rowSpan", "en": "rowspan", "match": ["rowSpan"], "ref": "#s3-1", "refLabel": "3.1節", "short": "表のセルを、下の何行分までつなげるかの属性。1つの予約を、いくつもの枠にまたがる1つのセルにする。 |"},
  {"id": "onconflict", "term": "ON CONFLICT DO NOTHING", "match": ["ON CONFLICT DO NOTHING"], "ref": "#s4-3", "refLabel": "4.3節", "short": "一意の制約にぶつかったら、エラーにせず何もしない INSERT の書き方。入れられたかは行の数で分かる。 |"}
];

Course.init({ key: 'ch69', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */

})();
