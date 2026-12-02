/* 第67章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch67/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-intro-1": {"label": "bash （Finder から setup-part13.sh をドラッグ）", "panes": ["ターミナル"], "steps": [[0, "$", "bash （Finder から setup-part13.sh をドラッグ）"], [0, "w", 250], [0, "o", "作りました: /Users/alice/dev/part13"]]},
  "te-s2-1-1": {"label": "2.1節 docker compose up -d --wait", "panes": ["ターミナル"], "steps": [[0, "$", "docker compose up -d --wait"], [0, "w", 250], [0, "n", "PostgreSQL（5434）と Redis（6381）"], [0, "$", "npm ci"], [0, "w", 250], [0, "$", "npm run check"], [0, "w", 250], [0, "n", "tsc → ESLint → Prettier → テスト"], [0, "o", "…"], [0, "o", "ℹ tests 25"], [0, "o", "ℹ pass 25"], [0, "o", "ℹ fail 0"], [0, "$", "(cd web && npm ci && npm run check)"], [0, "w", 250], [0, "o", "…"], [0, "o", "      Tests  14 passed (14)"]]},
  "te-s2-1-2": {"label": "2.1節 npx playwright install chromium", "panes": ["ターミナル"], "steps": [[0, "$", "npx playwright install chromium"], [0, "w", 250], [0, "n", "初めてのときだけ"], [0, "$", "npm run e2e"], [0, "w", 250], [0, "o", "  ✓  1 [chromium] › e2e/auth-flow.spec.ts:8:1 › 登録 → 確認のメールのリンク → ログイン → ログアウト"], [0, "o", "  1 passed"]]},
  "te-s5-3-1": {"label": "5.3節 node --test test/db/constraints.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test test/db/constraints.test.ts"], [0, "w", 250], [0, "o", "ℹ tests 6"], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "te-s8-1-1": {"label": "8.1節 npm run check", "panes": ["ターミナル"], "steps": [[0, "$", "npm run check"], [0, "w", 250], [0, "o", "…"], [0, "o", "ℹ tests 57"], [0, "o", "ℹ pass 57"], [0, "o", "ℹ fail 0"], [0, "$", "git add -A"], [0, "w", 250], [0, "$", "git commit -m \"第67章 要件と設計（docs・予約の決まり・会議室と予約の表）\""], [0, "w", 250]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "reqdef", "term": "要件定義", "en": "requirements definition", "match": ["要件定義"], "ref": "#s3", "refLabel": "3節", "short": "だれが、何のために、何をしたいかと、守る決まりを、作る前に文書にすること。 |"},
  {"id": "story", "term": "ユーザーストーリー", "en": "user story", "match": ["ユーザーストーリー"], "ref": "#s3-2", "refLabel": "3.2節", "short": "「〇〇として、△△したい。□□のため」の形で、使う人の側から機能を書いたもの。 |"},
  {"id": "exclude", "term": "EXCLUDE 制約", "en": "exclusion constraint", "match": ["EXCLUDE 制約"], "ref": "#s5", "refLabel": "5節", "short": "「条件が全部 true になる2行」を入れさせない PostgreSQL の制約。重なる予約を断るのに使う。排他制約。 |"},
  {"id": "gist", "term": "GiST", "match": ["GiST"], "ref": "#s5", "refLabel": "5節", "short": "範囲の重なりなどを調べられる、PostgreSQL の索引の種類。 |"},
  {"id": "btreegist", "term": "btree_gist", "match": ["btree_gist"], "ref": "#s5", "refLabel": "5節", "short": "ふつうの「等しい」を GiST の索引で使えるようにする、PostgreSQL に付いてくる拡張。 |"},
  {"id": "tstzrange", "term": "tstzrange", "match": ["tstzrange"], "ref": "#s5", "refLabel": "5節", "short": "時刻（timestamptz）の範囲。tstzrange(a, b) は a を含み b を含まない [a, b)。&& で重なりを調べる。 |"},
  {"id": "pure", "term": "純粋な関数", "en": "pure function", "match": ["純粋な関数"], "ref": "#s6", "refLabel": "6節", "short": "引数だけで結果が決まり、外に何もしない関数。「今」も引数で受け取るとテストしやすい。 |"},
  {"id": "adr", "term": "ADR", "en": "Architecture Decision Record", "match": ["ADR"], "ref": "#s7-1", "refLabel": "7.1節", "short": "設計で何を決めたか・ほかに何を考えたか・なぜそれにしたかを、1つの決定ごとに残す短い文書。 |"}
];

Course.init({ key: 'ch67', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */

})();
