/* 第36章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch36/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s1-1-1": {"label": "1.1節 node narrow.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node narrow.ts"], [0, "w", 250], [0, "o", "文字列 TODO"], [0, "o", "数 3.0"], [0, "o", "配列 家・急ぎ"], [0, "o", "（なし）"], [0, "o", "にゃー"], [0, "o", "2026-11-11 2026-11-12"]]},
  "te-s1-2-1": {"label": "1.2節 npx tsc", "panes": ["ターミナル"], "steps": [[0, "$", "npx tsc"], [0, "w", 250], [0, "o", "narrow.ts:30:16 - error TS2339: Property 'toUpperCase' does not exist on type 'string | number'."], [0, "o", "  Property 'toUpperCase' does not exist on type 'number'."]]},
  "te-s2-1-1": {"label": "2.1節 node events.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node events.ts"], [0, "w", 250], [0, "o", "作成: #1 牛乳を買う"], [0, "o", "題名の変更: #1 牛乳を買う → 豆乳を買う"], [0, "o", "削除: #1"]]},
  "te-s2-2-1": {"label": "2.2節 npx tsc", "panes": ["ターミナル"], "steps": [[0, "$", "npx tsc"], [0, "w", 250], [0, "o", "events.ts:15:26 - error TS2345: Argument of type '{ type: \"deleted\"; id: number; }' is not assignable to parameter of type 'never'."]]},
  "te-s3-1-1": {"label": "3.1節 node guards.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node guards.ts"], [0, "w", 250], [0, "o", "[ '牛乳を買う' ]"], [0, "o", "掃除 true"], [0, "o", "タスクの形ではありません: {\"id\":4}"]]},
  "te-s4-1-1": {"label": "4.1節 node generics.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node generics.ts"], [0, "w", 250], [0, "o", "牛乳 10"], [0, "o", "[ '牛乳を買う', '本を返す' ] [ 1, 2 ]"], [0, "o", "2"], [0, "o", "いぬねこ [ 1, 2 ]"]]},
  "te-s4-2-1": {"label": "4.2節 npx tsc", "panes": ["ターミナル"], "steps": [[0, "$", "npx tsc"], [0, "w", 250], [0, "o", "generics.ts:34:14 - error TS2345: Argument of type '\"titel\"' is not assignable to parameter of type 'keyof Task'."]]},
  "te-s5-1-1": {"label": "5.1節 node utility.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node utility.ts"], [0, "w", 250], [0, "o", "{"], [0, "o", "  id: 1,"], [0, "o", "  title: '牛乳を買う',"], [0, "o", "  status: 'doing',"], [0, "o", "  dueDate: null,"], [0, "o", "  createdAt: '2026-11-11T09:00:00.000Z'"], [0, "o", "}"], [0, "o", "{ title: '本を返す', status: 'todo', dueDate: '2026-11-20' } { todo: 2, doing: 0, done: 1 }"], [0, "o", "2"], [0, "o", "牛乳を買う"]]},
  "te-s5-3-1": {"label": "5.3節 npx tsc", "panes": ["ターミナル"], "steps": [[0, "$", "npx tsc"], [0, "w", 250], [0, "o", "utility.ts:37:20 - error TS2322: Type '\"waiting\"' is not assignable to type '\"done\" | \"todo\" | \"doing\" | undefined'."], [0, "o", "utility.ts:38:20 - error TS2353: Object literal may only specify known properties, and 'id' does not exist in type 'Partial<Pick<Task, \"title\" | \"status\" | \"dueDate\">>'."]]},
  "te-s6-1-1": {"label": "6.1節 node result.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node result.ts"], [0, "w", 250], [0, "o", "undefined → 20"], [0, "o", "50 → 50"], [0, "o", "abc → エラー: limit は整数です"], [0, "o", "500 → エラー: limit は 1〜100 です"]]},
  "te-s6-1-2": {"label": "6.1節 npx tsc", "panes": ["ターミナル"], "steps": [[0, "$", "npx tsc"], [0, "w", 250], [0, "o", "result.ts:18:16 - error TS2339: Property 'value' does not exist on type 'Result<number, string>'."], [0, "o", "  Property 'value' does not exist on type '{ ok: false; error: string; }'."]]},
  "te-s7-1-1": {"label": "7.1節 node satisfies.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node satisfies.ts"], [0, "w", 250], [0, "o", "作業中 3"], [0, "o", "task:42"], [0, "o", "true false"]]},
  "te-s8-1-1": {"label": "8.1節 node classes.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node classes.ts"], [0, "w", 250], [0, "o", "2"], [0, "o", "404 タスク 9 が見つかりません タスク 9 true"]]},
  "te-s8-2-1": {"label": "8.2節 node classes.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node classes.ts"], [0, "w", 250], [0, "e", "SyntaxError [ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX]: TypeScript parameter property is not supported in strip-only mode"], [0, "$", "npx tsc"], [0, "w", 250], [0, "o", "classes.ts:43:15 - error TS1294: This syntax is not allowed when 'erasableSyntaxOnly' is enabled."]]},
  "ex-ex1-1": {"label": "問題1 node --test describe.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test describe.test.ts"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test events.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test events.test.ts"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node --test generics.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test generics.test.ts"], [0, "w", 250], [0, "o", "ℹ pass 7"], [0, "o", "ℹ fail 0"]]},
  "ex-ex5-1": {"label": "問題5 node --test task-types.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test task-types.test.ts"], [0, "w", 250], [0, "o", "ℹ pass 7"], [0, "o", "ℹ fail 0"]]},
  "ex-ex6-1": {"label": "問題6 node --test guards.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test guards.test.ts"], [0, "w", 250], [0, "o", "ℹ pass 8"], [0, "o", "ℹ fail 0"]]},
  "ex-ex7-1": {"label": "問題7 node --test result.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test result.test.ts"], [0, "w", 250], [0, "o", "ℹ pass 8"], [0, "o", "ℹ fail 0"]]},
  "ex-ex8-1": {"label": "問題8 node --test emitter.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test emitter.test.ts"], [0, "w", 250], [0, "o", "ℹ pass 7"], [0, "o", "ℹ fail 0"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "narrowing", "term": "絞り込み", "en": "narrowing", "match": ["絞り込み"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "<code>if</code> や <code>typeof</code> で確かめた後、その中では型が細かくなること。 |"},
  {"id": "discriminated", "term": "判別できるユニオン", "en": "discriminated union", "match": ["判別できるユニオン"], "ref": "#s2", "refLabel": "2節", "short": "どの形も同じ名前の項目（<code>type</code> など）を持ち、その値で形を見分けられるユニオン。 |"},
  {"id": "never", "term": "never", "match": ["never"], "ref": "#s2-2", "refLabel": "2.2節", "short": "値が1つも無い型。<code>switch</code> の書き忘れに気づくのに使う。 |"},
  {"id": "guard", "term": "型ガード", "en": "type guard", "match": ["型ガード"], "ref": "#s3", "refLabel": "3節", "short": "戻り値の型を <code>x is Task</code> と書いた、確かめる関数。true なら呼んだ側で絞り込まれる。 |"},
  {"id": "generics", "term": "ジェネリクス", "en": "generics", "match": ["ジェネリクス"], "ref": "#s4", "refLabel": "4節", "short": "型を引数のように受け取る書き方。<code>function first&lt;T&gt;(items: T[])</code>。 |"},
  {"id": "utility", "term": "ユーティリティ型", "en": "utility types", "match": ["ユーティリティ型"], "ref": "#s5", "refLabel": "5節", "short": "<code>Partial</code>・<code>Pick</code>・<code>Omit</code> など、今ある型から別の型を作る型。 |"},
  {"id": "mapped", "term": "マップ型", "en": "mapped type", "match": ["マップ型"], "ref": "#s5-2", "refLabel": "5.2節", "short": "<code>{ [K in keyof T]?: T[K] }</code> のように、項目ごとに型を作り直す書き方。 |"},
  {"id": "result", "term": "Result 型", "en": "Result type", "match": ["Result 型"], "ref": "#s6", "refLabel": "6節", "short": "成功と失敗を <code>{ ok: true, value }</code>・<code>{ ok: false, error }</code> のユニオンで返す形。 |"},
  {"id": "asconst", "term": "as const", "en": "const assertion", "match": ["as const"], "ref": "#s7-1", "refLabel": "7.1節", "short": "値を、書き換えないもの・一番細かい型として扱わせる書き方。 |"},
  {"id": "satisfies", "term": "satisfies", "match": ["satisfies"], "ref": "#s7-1", "refLabel": "7.1節", "short": "値が型に合うかを確かめるが、値の型は細かいまま残す。 |"},
  {"id": "private", "term": "#private", "en": "private field", "match": ["#private"], "ref": "#s8-1", "refLabel": "8.1節", "short": "<code>#</code> で始まるクラスの項目。外から読めない（JavaScript の機能）。 |"},
  {"id": "paramprop", "term": "引数のプロパティ", "en": "parameter property", "match": ["引数のプロパティ"], "ref": "#s8-2", "refLabel": "8.2節", "short": "<code>constructor(private x)</code> の書き方。型の除去で消せないので使わない。 |"}
];

Course.init({ key: 'ch36', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */

})();
