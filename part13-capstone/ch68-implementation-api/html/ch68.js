/* 第68章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch68/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-2-1": {"label": "2.2節 npm run grant-admin -- alice@example.com", "panes": ["ターミナル"], "steps": [[0, "$", "npm run grant-admin -- alice@example.com"], [0, "w", 250], [0, "o", "…"], [0, "o", "alice@example.com のユーザーはいません（先に画面から登録してください）"], [0, "$", "echo $?"], [0, "w", 250], [0, "o", "1"]]},
  "te-s3-1-1": {"label": "3.1節 node --test test/unit/schemas.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test test/unit/schemas.test.ts"], [0, "w", 250], [0, "o", "✔ CreateBookingBody: 題名は前後の空白を除き、時刻は Date にする"], [0, "o", "✔ CreateBookingBody: 時差の無い日時・知らない項目・文字の roomId はだめ"], [0, "o", "✔ CreateRoomBody・UpdateRoomBody"], [0, "o", "✔ DateQuery・IdParam"], [0, "o", "ℹ tests 4"], [0, "o", "ℹ pass 4"], [0, "o", "ℹ fail 0"]]},
  "te-s4-3-1": {"label": "4.3節 npm run test:db", "panes": ["ターミナル"], "steps": [[0, "$", "npm run test:db"], [0, "w", 250], [0, "o", "…"], [0, "o", "✔ insert と get。会議室の名前も読む"], [0, "o", "✔ 重なれば ConflictError（23P01 を読み替える）"], [0, "o", "✔ listBetween: 範囲に重なるものだけ（端に接するだけのものは入らない）"], [0, "o", "✔ countUpcomingOf・listUpcomingOf: 終わったもの・取り消したものは数えない"], [0, "o", "ℹ tests 10"], [0, "o", "ℹ pass 10"], [0, "o", "ℹ fail 0"]]},
  "te-s7-2-1": {"label": "7.2節 node --test test/http/rooms.test.ts test/http/bookings.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test test/http/rooms.test.ts test/http/bookings.test.ts"], [0, "w", 250], [0, "o", "✔ 1. 予約できる（201 + Location）。ほかの人の一覧にも出るが、だれの予約かは出さない"], [0, "o", "✔ 2. R1〜R4: 時刻の決まりに合わなければ 422。合わないところを全部、pointer で返す"], [0, "o", "✔ 3. R5 と形: 題名・知らない項目・時差の無い日時は 422。無い会議室は 404"], [0, "o", "✔ 4. R6: 同じ会議室で重なれば 409。接するだけ・ほかの会議室ならよい"], [0, "o", "✔ 5. R6: 5人が同時に同じ枠を予約しても、入るのは1人だけ"], [0, "o", "✔ 6. R7: これからの予約は 10 件まで。取り消せば、また入れられる"], [0, "o", "✔ 7. R8: 停止した会議室は予約できない（409）"], [0, "o", "✔ 8. R9: 取り消せるのは本人か管理者。取り消したものと、始まったものは 409"], [0, "o", "✔ 9. ?date が無い・正しくなければ 400（errors[].parameter）"], [0, "o", "✔ 10. /mine: 自分の、これからの予約だけ（早い順・取り消したものは出ない）"], [0, "o", "✔ 11. ログインしていなければ 401。ほかのオリジンからの予約は 403"], [0, "o", "✔ 1. 管理者は会議室を作れる（201 + Location）。名前は前後の空白を除く"], [0, "o", "✔ 2. メンバーは会議室を見るだけ。作る・変える・?all=1 は 403"], [0, "o", "✔ 3. ログインしていなければ 401。知らないクエリは 400"], [0, "o", "✔ 4. 入力の間違いは 422（pointer）。名前が重なれば 409"], [0, "o", "✔ 5. 管理者は、名前・定員・使えるかを変えられる。停止した会議室は、メンバーの一覧に出ない"], [0, "o", "✔ 6. 一覧は名前の順"], [0, "o", "ℹ tests 17"], [0, "o", "ℹ pass 17"], [0, "o", "ℹ fail 0"]]},
  "te-s8-1-1": {"label": "8.1節 npm run check", "panes": ["ターミナル"], "steps": [[0, "$", "npm run check"], [0, "w", 250], [0, "o", "…"], [0, "o", "ℹ tests 82"], [0, "o", "ℹ pass 82"], [0, "o", "ℹ fail 0"], [0, "$", "git add -A"], [0, "w", 250], [0, "$", "git commit -m \"第68章 実装（前半）役割・会議室と予約の API\""], [0, "w", 250]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "role", "term": "役割", "en": "role", "match": ["役割"], "ref": "#s2", "refLabel": "2節", "short": "ユーザーができることの種類。この章では member（ふつうの人）と admin（管理者）。 |"},
  {"id": "requireadmin", "term": "requireAdmin", "match": ["requireAdmin"], "ref": "#s2-3", "refLabel": "2.3節", "short": "管理者でなければ 403 にするミドルウェア。管理者だけの道の前に置く。 |"},
  {"id": "forbidden", "term": "ForbiddenError", "match": ["ForbiddenError"], "ref": "#s3-2", "refLabel": "3.2節", "short": "「その人には許されていない」を表すサービスの層のエラー。403 に読み替える。 |"},
  {"id": "validation", "term": "ValidationError", "match": ["ValidationError"], "ref": "#s3-2", "refLabel": "3.2節", "short": "入力が決まりに合わないことを表すエラー。issues に合わないところを全部持ち、422 に読み替える。 |"},
  {"id": "conflict", "term": "ConflictError", "match": ["ConflictError"], "ref": "#s3-2", "refLabel": "3.2節", "short": "入力は正しいが、今の状態（ほかの予約など）のせいでできないことを表すエラー。409 に読み替える。 |"},
  {"id": "e23p01", "term": "23P01", "en": "exclusion_violation", "match": ["23P01"], "ref": "#s4-2", "refLabel": "4.2節", "short": "PostgreSQL の、EXCLUDE 制約に反したときのエラーのコード。 |"}
];

Course.init({ key: 'ch68', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */

})();
