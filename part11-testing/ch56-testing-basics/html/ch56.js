/* 第56章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch56/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s1-1-1": {"label": "1.1節 node --test duration.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test duration.test.ts"], [0, "w", 250], [0, "o", "✔ 数字だけなら分 (0.721401ms)"], [0, "o", "✔ h と m を組み合わせられる (0.22843ms)"], [0, "o", "ℹ tests 2"], [0, "o", "ℹ suites 0"], [0, "o", "ℹ pass 2"], [0, "o", "ℹ fail 0"], [0, "o", "…"]]},
  "te-s1-2-1": {"label": "1.2節 node --test duration.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test duration.test.ts"], [0, "w", 250], [0, "o", "✔ 数字だけなら分 (0.778484ms)"], [0, "e", "✖ h と m を組み合わせられる (0.910887ms)"], [0, "o", "…"], [0, "e", "✖ failing tests:"], [0, "o", ""], [0, "o", "test at duration.test.ts:9:1"], [0, "e", "✖ h と m を組み合わせられる (0.910887ms)"], [0, "o", "  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:"], [0, "o", ""], [0, "o", "  36 !== 90"], [0, "o", ""], [0, "o", "      at TestContext.<anonymous> (file:///Users/alice/dev/part11/ch56-testing-basics/duration.test.ts:10:10)"], [0, "o", "…"], [0, "$", "echo $?"], [0, "w", 250], [0, "o", "1"]]},
  "te-s3-1-1": {"label": "3.1節 node --test duration.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test duration.test.ts"], [0, "w", 250], [0, "o", "▶ parseDuration"], [0, "o", "  ✔ 数字だけなら分 (…ms)"], [0, "o", "  ✔ h と m を組み合わせられる (…ms)"], [0, "o", "  ✔ 前後の空白は無視する (…ms)"], [0, "o", "  ✔ \"0\" → null (…ms)"], [0, "o", "  ✔ \"1\" → 1 (…ms)"], [0, "o", "  ✔ \"1440\" → 1440 (…ms)"], [0, "o", "  ✔ \"1441\" → null (…ms)"], [0, "o", "…"], [0, "o", "ℹ tests 13"], [0, "o", "ℹ suites 1"]]},
  "te-s5-3-1": {"label": "5.3節 node --test debounce.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test debounce.test.ts"], [0, "w", 250], [0, "o", "✔ 続けて呼ぶと、最後の呼び出しから 300ms 後に1回だけ動く (…ms)"]]},
  "te-s8-1-1": {"label": "8.1節 cp samples/shipping.ts samples/shipping.test.ts .", "panes": ["ターミナル"], "steps": [[0, "$", "cp samples/shipping.ts samples/shipping.test.ts ."], [0, "w", 250], [0, "$", "node --test --experimental-test-coverage shipping.test.ts"], [0, "w", 250], [0, "o", "…"], [0, "o", "ℹ start of coverage report"], [0, "o", "ℹ -------------------------------------------------------------"], [0, "o", "ℹ file         | line % | branch % | funcs % | uncovered lines"], [0, "o", "ℹ -------------------------------------------------------------"], [0, "o", "ℹ shipping.ts  |  80.00 |    50.00 |  100.00 | 5-6"], [0, "o", "ℹ -------------------------------------------------------------"], [0, "o", "ℹ all files    |  80.00 |    50.00 |  100.00 |"], [0, "o", "ℹ -------------------------------------------------------------"], [0, "o", "ℹ end of coverage report"]]},
  "te-s9-1-1": {"label": "9.1節 node ../tools/check-tests.ts duration.test.ts --mutants samples/mutants", "panes": ["ターミナル"], "steps": [[0, "$", "node ../tools/check-tests.ts duration.test.ts --mutants samples/mutants"], [0, "w", 250], [0, "o", "[OK] 正しい実装（duration.ts）で、すべてのテストが通る"], [0, "e", "[NG] ミュータント1（下限を 0 にした（0 分を通す））を見逃した（すべてのテストが通ってしまう）"], [0, "e", "[NG] ミュータント2（上限を「より小さい」にした（24時間ちょうどを断る））を見逃した（すべてのテストが通ってしまう）"], [0, "e", "[NG] ミュータント3（前後の空白を除かない）を見逃した（すべてのテストが通ってしまう）"], [0, "o", "[OK] ミュータント4（1時間を 100 分と数える）を見つけた"], [0, "e", "[NG] ミュータント5（小数の時間も読む（1.5h → 90））を見逃した（すべてのテストが通ってしまう）"], [0, "o", "4 個の確認が失敗しました"]]},
  "ex-ex-1": {"label": "node ../../tools/check-tests.ts slug.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node ../../tools/check-tests.ts slug.test.ts"], [0, "w", 250], [0, "o", "[OK] 正しい実装（slug.ts）で、すべてのテストが通る"], [0, "e", "[NG] ミュータント1（小文字にしない）を見逃した（すべてのテストが通ってしまう）"], [0, "o", "…"], [0, "o", "7 個の確認が失敗しました"]]},
  "ex-ex7-1": {"label": "問題7 node --test --experimental-test-coverage --test-coverage-include='**/discount.ts' \\", "panes": ["ターミナル"], "steps": [[0, "$", "node --test --experimental-test-coverage --test-coverage-include='**/discount.ts' \\"], [0, "w", 250], [0, "o", "    --test-coverage-lines=100 --test-coverage-branches=100 discount.test.ts"]]},
  "so-ex7-1": {"label": "問題7 node --test --experimental-test-coverage --test-coverage-include='**/discount.ts' \\", "panes": ["ターミナル"], "steps": [[0, "$", "node --test --experimental-test-coverage --test-coverage-include='**/discount.ts' \\"], [0, "w", 250], [0, "o", "    --test-coverage-lines=100 --test-coverage-branches=100 ../solutions/discount.test.ts"], [0, "o", "…"], [0, "o", "ℹ file        | line % | branch % | funcs % | uncovered lines"], [0, "o", "ℹ discount.ts | 100.00 |   100.00 |  100.00 |"], [0, "$", "echo $?"], [0, "w", 250], [0, "o", "0"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "spec", "term": "仕様", "en": "specification", "match": ["仕様"], "ref": "#s1", "refLabel": "1節", "short": "「この関数は、こう動く」という決まり。テストは、それを具体的な例で書いたもの。 |"},
  {"id": "nodetest", "term": "node:test", "match": ["node:test"], "ref": "#s1", "refLabel": "1節", "short": "Node.js に入っているテストの道具。test で登録し、node --test で動かす。 |"},
  {"id": "assertstrict", "term": "node:assert/strict", "match": ["node:assert/strict"], "ref": "#s1", "refLabel": "1節", "short": "比べて違えば例外を投げる道具の、=== で比べる版。いつもこちらを使う。 |"},
  {"id": "boundary", "term": "境界値", "en": "boundary value", "match": ["境界値"], "ref": "#s3", "refLabel": "3節", "short": "範囲の境目の内側と外側の値。間違いは境目に集まる。 |"},
  {"id": "equivpart", "term": "同値分割", "en": "equivalence partitioning", "match": ["同値分割"], "ref": "#s3", "refLabel": "3節", "short": "入力を「同じように扱われる仲間」に分け、仲間ごとに1つずつ代表を選んで確かめること。 |"},
  {"id": "suite", "term": "スイート", "en": "suite", "match": ["スイート"], "ref": "#s3-1", "refLabel": "3.1節", "short": "describe でまとめたテストの集まり。 |"},
  {"id": "aaa", "term": "AAA", "en": "Arrange-Act-Assert", "match": ["AAA"], "ref": "#s4", "refLabel": "4節", "short": "準備 → 動かす → 確かめる、の順にテストを書く形。 |"},
  {"id": "mocktimers", "term": "mock.timers", "match": ["mock.timers"], "ref": "#s5-2", "refLabel": "5.2節", "short": "Date や setTimeout を偽物にして、時間を手で進められる node:test の道具。 |"},
  {"id": "stub", "term": "スタブ", "en": "stub", "match": ["スタブ"], "ref": "#s6", "refLabel": "6節", "short": "決まった値を返すだけの偽物。 |"},
  {"id": "fake", "term": "フェイク", "en": "fake", "match": ["フェイク"], "ref": "#s6", "refLabel": "6節", "short": "本物と同じように動く、簡単な作りの偽物（メモリに置くリポジトリなど）。 |"},
  {"id": "mockspy", "term": "モック・スパイ", "en": "mock / spy", "match": ["モック・スパイ"], "ref": "#s6", "refLabel": "6節", "short": "呼ばれたか・何で呼ばれたかを記録する偽物。node:test の mock.fn・mock.method。 |"},
  {"id": "unit", "term": "単体テスト", "en": "unit test", "match": ["単体テスト"], "ref": "#s7", "refLabel": "7節", "short": "1つの関数・モジュールだけを確かめるテスト。速い。 |"},
  {"id": "integration", "term": "結合テスト", "en": "integration test", "match": ["結合テスト"], "ref": "#s7", "refLabel": "7節", "short": "いくつかの部品をつないで確かめるテスト（HTTP からデータベースまで、など）。 |"},
  {"id": "e2e", "term": "E2E テスト", "en": "end-to-end test", "match": ["E2E テスト"], "ref": "#s7", "refLabel": "7節", "short": "画面から、データベースまで、全部をつないで確かめるテスト。遅いので少なく。 |"},
  {"id": "coverage", "term": "カバレッジ", "en": "coverage", "match": ["カバレッジ"], "ref": "#s8", "refLabel": "8節", "short": "テストで、コードのどの行・分かれ道を通ったかの割合。確かめていない所を見つける道具。 |"},
  {"id": "mutant", "term": "ミュータント", "en": "mutant", "match": ["ミュータント"], "ref": "#s9", "refLabel": "9節", "short": "コードを少しだけわざと壊したもの。良いテストは、どのミュータントでも失敗する。 |"},
  {"id": "mutationtest", "term": "ミューテーションテスト", "en": "mutation testing", "match": ["ミューテーションテスト"], "ref": "#s9", "refLabel": "9節", "short": "ミュータントをたくさん作って、テストが見つけられるかを確かめること。 |"},
  {"id": "equivmutant", "term": "等価なミュータント", "en": "equivalent mutant", "match": ["等価なミュータント"], "ref": "#s9-1", "refLabel": "9.1節", "short": "書き換えても動きが変わらないので、どんなテストでも見つけられないミュータント。 |"}
];

Course.init({ key: 'ch56', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */
/* 9節 ミュータント: samples/duration.ts と samples/mutants/duration-1〜5.ts を、samples/duration.test.ts と同じテストで確かめる */
(() => {
  const root = $('#mutant-lab');
  if (!root || !window.TsLab) return;
  const SOURCES = ["// 第56章 1節: テストする関数。作業の時間の書き方（\"90\"・\"45m\"・\"2h\"・\"1h30m\"）を、分の数にする\n// 読めない書き方や、範囲（1分〜24時間）の外なら null\n\nconst MAX_MINUTES = 24 * 60;\n\nfunction inRange(minutes: number): number | null {\n  return minutes >= 1 && minutes \u003c= MAX_MINUTES ? minutes : null;\n}\n\nexport function parseDuration(text: string): number | null {\n  const s = text.trim();\n  // 数字だけなら、分\n  if (/^\\d+$/.test(s)) return inRange(Number(s));\n  // 「時間」と「分」は、どちらか片方だけでもよい\n  const match = /^(?:(\\d+)h)?(?:(\\d+)m)?$/.exec(s);\n  if (match === null) return null;\n  const [, hours, minutes] = match;\n  if (hours === undefined && minutes === undefined) return null; // 空の文字列\n  return inRange(Number(hours ?? 0) * 60 + Number(minutes ?? 0));\n}", "// ミュータント: 下限を 0 にした（0 分を通す）\n\nconst MAX_MINUTES = 24 * 60;\n\nfunction inRange(minutes: number): number | null {\n  return minutes >= 0 && minutes \u003c= MAX_MINUTES ? minutes : null;\n}\n\nexport function parseDuration(text: string): number | null {\n  const s = text.trim();\n  // 数字だけなら、分\n  if (/^\\d+$/.test(s)) return inRange(Number(s));\n  // 「時間」と「分」は、どちらか片方だけでもよい\n  const match = /^(?:(\\d+)h)?(?:(\\d+)m)?$/.exec(s);\n  if (match === null) return null;\n  const [, hours, minutes] = match;\n  if (hours === undefined && minutes === undefined) return null; // 空の文字列\n  return inRange(Number(hours ?? 0) * 60 + Number(minutes ?? 0));\n}", "// ミュータント: 上限を「より小さい」にした（24時間ちょうどを断る）\n\nconst MAX_MINUTES = 24 * 60;\n\nfunction inRange(minutes: number): number | null {\n  return minutes >= 1 && minutes \u003c MAX_MINUTES ? minutes : null;\n}\n\nexport function parseDuration(text: string): number | null {\n  const s = text.trim();\n  // 数字だけなら、分\n  if (/^\\d+$/.test(s)) return inRange(Number(s));\n  // 「時間」と「分」は、どちらか片方だけでもよい\n  const match = /^(?:(\\d+)h)?(?:(\\d+)m)?$/.exec(s);\n  if (match === null) return null;\n  const [, hours, minutes] = match;\n  if (hours === undefined && minutes === undefined) return null; // 空の文字列\n  return inRange(Number(hours ?? 0) * 60 + Number(minutes ?? 0));\n}", "// ミュータント: 前後の空白を除かない\n\nconst MAX_MINUTES = 24 * 60;\n\nfunction inRange(minutes: number): number | null {\n  return minutes >= 1 && minutes \u003c= MAX_MINUTES ? minutes : null;\n}\n\nexport function parseDuration(text: string): number | null {\n  const s = text;\n  // 数字だけなら、分\n  if (/^\\d+$/.test(s)) return inRange(Number(s));\n  // 「時間」と「分」は、どちらか片方だけでもよい\n  const match = /^(?:(\\d+)h)?(?:(\\d+)m)?$/.exec(s);\n  if (match === null) return null;\n  const [, hours, minutes] = match;\n  if (hours === undefined && minutes === undefined) return null; // 空の文字列\n  return inRange(Number(hours ?? 0) * 60 + Number(minutes ?? 0));\n}", "// ミュータント: 1時間を 100 分と数える\n\nconst MAX_MINUTES = 24 * 60;\n\nfunction inRange(minutes: number): number | null {\n  return minutes >= 1 && minutes \u003c= MAX_MINUTES ? minutes : null;\n}\n\nexport function parseDuration(text: string): number | null {\n  const s = text.trim();\n  // 数字だけなら、分\n  if (/^\\d+$/.test(s)) return inRange(Number(s));\n  // 「時間」と「分」は、どちらか片方だけでもよい\n  const match = /^(?:(\\d+)h)?(?:(\\d+)m)?$/.exec(s);\n  if (match === null) return null;\n  const [, hours, minutes] = match;\n  if (hours === undefined && minutes === undefined) return null; // 空の文字列\n  return inRange(Number(hours ?? 0) * 100 + Number(minutes ?? 0));\n}", "// ミュータント: 小数の時間も読む（1.5h → 90）\n\nconst MAX_MINUTES = 24 * 60;\n\nfunction inRange(minutes: number): number | null {\n  return minutes >= 1 && minutes \u003c= MAX_MINUTES ? minutes : null;\n}\n\nexport function parseDuration(text: string): number | null {\n  const s = text.trim();\n  // 数字だけなら、分\n  if (/^\\d+$/.test(s)) return inRange(Number(s));\n  // 「時間」と「分」は、どちらか片方だけでもよい\n  const match = /^(?:(\\d+(?:\\.\\d+)?)h)?(?:(\\d+)m)?$/.exec(s);\n  if (match === null) return null;\n  const [, hours, minutes] = match;\n  if (hours === undefined && minutes === undefined) return null; // 空の文字列\n  return inRange(Number(hours ?? 0) * 60 + Number(minutes ?? 0));\n}"];
  // 1行目の「// ミュータント: …」が、そのミュータントの説明
  const label = (src, i) => (i === 0 ? '正しい実装（duration.ts）' : `ミュータント${i}（${/^\/\/ ミュータント: (.*)$/m.exec(src)?.[1] ?? ''}）`);
  // 型を消して、parseDuration を取り出す
  const load = (src) => new Function(`${window.TsLab.strip(src)}\nreturn parseDuration;`)();

  // samples/duration.test.ts と同じテスト（scope: 1 = 1.1節、2 = 2節まで、3 = 3節の表まで）
  function testsFor(scope) {
    const tests = [
      { name: '数字だけなら分', checks: [['90', 90]] },
      // 1.1節では 1h30m だけ。2節で 2h・45m を足す
      { name: 'h と m を組み合わせられる', checks: scope === 1 ? [['1h30m', 90]] : [['2h', 120], ['45m', 45], ['1h30m', 90]] },
    ];
    if (scope >= 2) tests.push({ name: '前後の空白は無視する', checks: [[' 1h ', 60]] });
    if (scope >= 3) {
      for (const [input, expected] of [['0', null], ['1', 1], ['1440', 1440], ['1441', null], ['24h', 1440], ['24h1m', null], ['', null], ['h', null], ['1.5h', null], ['30m1h', null]]) {
        tests.push({ name: `${JSON.stringify(input)} → ${expected}`, checks: [[input, expected]] });
      }
    }
    return tests;
  }

  function run() {
    const scope = Number($('input[name="mut-scope"]:checked', root).value);
    const tests = testsFor(scope);
    const lines = [`テスト ${tests.length} 個で確かめる`];
    let ng = 0;
    SOURCES.forEach((src, i) => {
      const parse = load(src);
      // 失敗したテスト（assert.equal は === で比べ、違えば例外。最初の失敗で、そのテストは終わる）
      const failed = tests.filter((t) => t.checks.some(([input, expected]) => parse(input) !== expected));
      const fail = failed[0];
      let ok;
      let msg;
      if (i === 0) {
        ok = failed.length === 0;
        msg = ok ? `${label(src, i)}で、すべてのテストが通る` : `${label(src, i)}で、失敗するテストがある`;
      } else {
        ok = failed.length > 0;
        msg = ok ? `${label(src, i)}を見つけた（${failed.length} 個が失敗。「${fail.name}」など）` : `${label(src, i)}を見逃した（すべてのテストが通ってしまう）`;
      }
      if (!ok) ng++;
      lines.push(`[${ok ? 'OK' : 'NG'}] ${msg}`);
    });
    lines.push(ng === 0 ? 'すべて成功しました' : `${ng} 個の確認が失敗しました`);
    $('#mut-out', root).textContent = lines.join('\n');
  }
  $('#mut-run', root).addEventListener('click', run);
})();
})();
