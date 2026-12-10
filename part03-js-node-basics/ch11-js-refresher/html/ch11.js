/* 第11章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、この章の図と実験室。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js、
   ブラウザの中の REPL と、Node.js に似せた値の表示は ../../../html-assets/js-lab.js */
(() => {
'use strict';
const { $, $$, esc } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
// 本文・解答のコードブロックから作ったもの（gen.py が埋め込む）
const AUTO_SIMS = {"te-s1-1-1": {"label": "1.1節 node", "panes": ["ターミナル"], "steps": [[0, "$", "node"], [0, "w", 250], [0, "n", "REPL（対話モード）。.exit か Ctrl + D で終わる"], [0, ">", "0.1 + 0.2"], [0, "o", "0.30000000000000004"], [0, "$", "node -p \"typeof null\""], [0, "w", 250], [0, "n", "式を1つ評価して表示する"], [0, "o", "object"], [0, "$", "node samples/types-demo.mjs"], [0, "w", 250], [0, "n", "ファイルを実行する"]]},
  "te-s1-1-2": {"label": "1.1節 REPL: 1 + 2", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "1 + 2"], [0, "w", 150], [0, "o", "3"], [0, ">", "'abc'.length"], [0, "w", 150], [0, "o", "3"], [0, ">", "typeof 'abc'"], [0, "w", 150], [0, "o", "'string'"]]},
  "te-s1-2-1": {"label": "1.2節 node samples/types-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/types-demo.mjs"], [0, "w", 250], [0, "o", "== typeof =="], [0, "o", "..."], [0, "o", "typeof null                          → \"object\""], [0, "o", "typeof []                            → \"object\""], [0, "o", "Array.isArray([])                    → true"]]},
  "te-s1-7-1": {"label": "1.7節 REPL: const d = new Date('2026-11-04", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "const d = new Date('2026-11-04T09:03:15+09:00')"], [0, "w", 150], [0, ">", "d.toISOString()"], [0, "w", 150], [0, "o", "'2026-11-04T00:03:15.000Z'"], [0, ">", "d.getTime()"], [0, "w", 150], [0, "o", "1793750595000"], [0, ">", "new Date(d.getTime() + 60 * 60 * 1000).toISOString()"], [0, "w", 150], [0, "o", "'2026-11-04T01:03:15.000Z'"], [0, ">", "String(4).padStart(2, '0')"], [0, "w", 150], [0, "o", "'04'"], [0, ">", "Math.min(...[30, 10, 20])"], [0, "w", 150], [0, "o", "10"]]},
  "te-s3-2-1": {"label": "3.2節 node counter.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node counter.mjs"], [0, "w", 250], [0, "o", "a: 2、b: 1"], [0, "o", "count は外から見えない: undefined"]]},
  "te-s3-3-1": {"label": "3.3節 REPL: const fs1 = []; for (var i = 0", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "const fs1 = []; for (var i = 0; i < 3; i++) { fs1.push(() => i); } fs1.map((f) => f())"], [0, "w", 150], [0, "o", "[ 3, 3, 3 ]"], [0, ">", "const fs2 = []; for (let j = 0; j < 3; j++) { fs2.push(() => j); } fs2.map((f) => f())"], [0, "w", 150], [0, "o", "[ 0, 1, 2 ]"]]},
  "te-s3-5-1": {"label": "3.5節 node wrap.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node wrap.mjs"], [0, "w", 250], [0, "o", "3 7"], [0, "o", "呼ばれた回数: 2"], [0, "o", "5秒"], [0, "o", "setTimeout は待たずに、すぐ次の行へ進む"], [0, "o", "50ms 後に表示"]]},
  "te-s4-1-1": {"label": "4.1節 REPL: const timer = { seconds: 1, ti", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "const timer = { seconds: 1, tick() { return `タイマー: ${this.seconds}秒`; } }"], [0, "w", 150], [0, ">", "timer.tick()"], [0, "w", 150], [0, "o", "'タイマー: 1秒'"], [0, ">", "const f = timer.tick"], [0, "w", 150], [0, ">", "f()"], [0, "w", 150], [0, "o", "'タイマー: undefined秒'"], [0, ">", "f.call(timer)"], [0, "w", 150], [0, "o", "'タイマー: 1秒'"]]},
  "te-s4-1-2": {"label": "4.1節 node samples/this-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/this-demo.mjs"], [0, "w", 250], [0, "o", "== 1. obj.method() と呼べば、this は obj =="], [0, "o", "タイマー: 1秒"], [0, "o", ""], [0, "o", "== 2. メソッドを取り出して呼ぶと、this が失われる =="], [0, "e", "TypeError: Cannot read properties of undefined (reading 'seconds')"], [0, "o", ""], [0, "o", "== 3. コールバックに渡すときも同じ =="], [0, "e", "TypeError: Cannot read properties of undefined (reading 'seconds')"], [0, "o", "bind で this を固定する: タイマー: 2秒"], [0, "o", "アロー関数で包む:      タイマー: 3秒"]]},
  "te-s5-1-1": {"label": "5.1節 REPL: const animal = { speak() { ret", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "const animal = { speak() { return `${this.name}が鳴いた`; } }"], [0, "w", 150], [0, ">", "const dog = Object.create(animal)"], [0, "w", 150], [0, ">", "dog.name = 'ポチ'"], [0, "w", 150], [0, ">", "dog.speak()"], [0, "w", 150], [0, "o", "'ポチが鳴いた'"], [0, ">", "Object.hasOwn(dog, 'speak')"], [0, "w", 150], [0, "o", "false"], [0, ">", "Object.getPrototypeOf(dog) === animal"], [0, "w", 150], [0, "o", "true"], [0, ">", "[] instanceof Array"], [0, "w", 150], [0, "o", "true"], [0, ">", "Object.getPrototypeOf([]) === Array.prototype"], [0, "w", 150], [0, "o", "true"]]},
  "te-s5-2-1": {"label": "5.2節 node account.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node account.mjs"], [0, "w", 250], [0, "o", "alice の口座（残高 1500 円）"], [0, "o", "account.balance = 1500"], [0, "o", "account['#balance'] = undefined（別のプロパティ扱い）"], [0, "e", "RangeError: 入金額は正の整数にしてください: -1"]]},
  "te-s5-4-1": {"label": "5.4節 node range.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node range.mjs"], [0, "w", 250], [0, "o", "[ 1, 2, 3 ]"], [0, "o", "{ value: 1, done: false } { value: 2, done: false } { value: undefined, done: true }"], [0, "o", "C"], [0, "o", "B"], [0, "o", "A"], [0, "o", "[ 'C', 'B', 'A' ] []"]]},
  "te-s7-1-1": {"label": "7.1節 node tasks-summary.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node tasks-summary.mjs"], [0, "w", 250], [0, "o", "未完了: [ '牛乳を買う', '練習問題を解く' ]"], [0, "o", "合計 225 分"], [0, "o", "60分を超える最初のタスク: 第11章を読む"], [0, "o", "短い順: [ 'パンを買う', '牛乳を買う', '第11章を読む', '練習問題を解く' ]"]]},
  "te-s7-4-1": {"label": "7.4節 node map-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node map-demo.mjs"], [0, "w", 250], [0, "o", "2 undefined"], [0, "o", "true 2"], [0, "o", "牛乳: 2"], [0, "o", "卵: 10"], [0, "o", "パン: 1"], [0, "o", "牛乳"], [0, "o", "[ '卵', 'パン', '牛乳' ]"], [0, "o", "A undefined"], [0, "o", "3 true [ 'a', 'b', 'c' ]"], [0, "o", "[ '2', '10', 'b', '09' ]"], [0, "o", "[ [ '/a', 2 ], [ '/b', 1 ] ]"]]},
  "te-s8-1-1": {"label": "8.1節 REPL: const original = { title: '牛乳を", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "const original = { title: '牛乳を買う' }"], [0, "w", 150], [0, ">", "const alias = original"], [0, "w", 150], [0, ">", "alias.title = '豆乳を買う'"], [0, "w", 150], [0, ">", "original.title"], [0, "w", 150], [0, "o", "'豆乳を買う'"]]},
  "te-s8-2-1": {"label": "8.2節 REPL: const task = { title: '牛乳', ta", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "const task = { title: '牛乳', tags: ['買い物'] }"], [0, "w", 150], [0, ">", "const shallow = { ...task }"], [0, "w", 150], [0, ">", "shallow.tags.push('急ぎ')"], [0, "w", 150], [0, ">", "task.tags"], [0, "w", 150], [0, "o", "[ '買い物', '急ぎ' ]"], [0, ">", "const deep = structuredClone(task)"], [0, "w", 150], [0, ">", "deep.tags.push('あとで')"], [0, "w", 150], [0, ">", "task.tags"], [0, "w", 150], [0, "o", "[ '買い物', '急ぎ' ]"]]},
  "te-s9-1-1": {"label": "9.1節 REPL: try { JSON.parse('{x}'); } cat", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "try { JSON.parse('{x}'); } catch (err) { console.log(err.name, '/', err.message); }"], [0, "w", 150], [0, "e", "SyntaxError / Expected property name or '}' in JSON at position 1 (line 1 column 2)"]]},
  "te-s10-1-1": {"label": "10.1節 REPL: /cat/.test('concatenate')", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "/cat/.test('concatenate')"], [0, "w", 150], [0, "o", "true"], [0, ">", "/cat/.test('dog')"], [0, "w", 150], [0, "o", "false"], [0, ">", "/^cat/.test('concatenate')"], [0, "w", 150], [0, "o", "false"], [0, ">", "/^cat/.test('category')"], [0, "w", 150], [0, "o", "true"], [0, ">", "/^cat$/.test('category')"], [0, "w", 150], [0, "o", "false"]]},
  "te-s10-2-1": {"label": "10.2節 REPL: /^\\d$/.test('7')", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "/^\\d$/.test('7')"], [0, "w", 150], [0, "o", "true"], [0, ">", "/^\\d$/.test('12')"], [0, "w", 150], [0, "o", "false"], [0, ">", "/^[abc]$/.test('b')"], [0, "w", 150], [0, "o", "true"], [0, ">", "/^[^abc]$/.test('b')"], [0, "w", 150], [0, "o", "false"], [0, ">", "/^a.c$/.test('a-c')"], [0, "w", 150], [0, "o", "true"], [0, ">", "/^a\\.c$/.test('a-c')"], [0, "w", 150], [0, "o", "false"], [0, ">", "/^a\\.c$/.test('a.c')"], [0, "w", 150], [0, "o", "true"]]},
  "te-s10-3-1": {"label": "10.3節 REPL: /^\\d+$/.test('2026')", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "/^\\d+$/.test('2026')"], [0, "w", 150], [0, "o", "true"], [0, ">", "/^\\d+$/.test('')"], [0, "w", 150], [0, "o", "false"], [0, ">", "/^\\d*$/.test('')"], [0, "w", 150], [0, "o", "true"], [0, ">", "/^\\d{3}-\\d{4}$/.test('123-4567')"], [0, "w", 150], [0, "o", "true"], [0, ">", "/^https?:/.test('https://example.com')"], [0, "w", 150], [0, "o", "true"], [0, ">", "/^(GET|POST)$/.test('POST')"], [0, "w", 150], [0, "o", "true"], [0, ">", "/^GET|POST$/.test('GETTER')"], [0, "w", 150], [0, "o", "true"], [0, ">", "/^(GET|POST)$/.test('GETTER')"], [0, "w", 150], [0, "o", "false"]]},
  "te-s10-3-2": {"label": "10.3節 REPL: /^[1-9]\\d*$/.test('10')", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "/^[1-9]\\d*$/.test('10')"], [0, "w", 150], [0, "o", "true"], [0, ">", "/^[1-9]\\d*$/.test('0')"], [0, "w", 150], [0, "o", "false"], [0, ">", "/^[1-9]\\d*$/.test('007')"], [0, "w", 150], [0, "o", "false"], [0, ">", "/^[1-9]\\d*$/.test('1e2')"], [0, "w", 150], [0, "o", "false"]]},
  "te-s10-4-1": {"label": "10.4節 REPL: '2026-11-04'.match(/^(\\d{4})-(", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "'2026-11-04'.match(/^(\\d{4})-(\\d{2})-(\\d{2})$/)"], [0, "w", 150], [0, "o", "["], [0, "o", "  '2026-11-04',"], [0, "o", "  '2026',"], [0, "o", "  '11',"], [0, "o", "  '04',"], [0, "o", "  index: 0,"], [0, "o", "  input: '2026-11-04',"], [0, "o", "  groups: undefined"], [0, "o", "]"], [0, ">", "'2026/11/04'.match(/^(\\d{4})-(\\d{2})-(\\d{2})$/)"], [0, "w", 150], [0, "o", "null"]]},
  "te-s10-4-2": {"label": "10.4節 node parse-date.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node parse-date.mjs"], [0, "w", 250], [0, "o", "{ year: 2026, month: 11, day: 4 }"], [0, "o", "null"], [0, "o", "null"]]},
  "te-s10-5-1": {"label": "10.5節 REPL: '2026/11/04'.replace('/', '-')", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "'2026/11/04'.replace('/', '-')"], [0, "w", 150], [0, "o", "'2026-11/04'"], [0, ">", "'2026/11/04'.replace(/\\//g, '-')"], [0, "w", 150], [0, "o", "'2026-11-04'"], [0, ">", "'2026-11-04'.replace(/(\\d+)-(\\d+)-(\\d+)/, '$3/$2/$1')"], [0, "w", 150], [0, "o", "'04/11/2026'"], [0, ">", "'牛乳 2本、卵 10個'.replace(/\\d+/g, (n) => String(Number(n) * 2))"], [0, "w", 150], [0, "o", "'牛乳 4本、卵 20個'"], [0, ">", "'2026-11-04'.replace(/(\\d+)-(\\d+)-(\\d+)/, (all, y, m, d) => `${Number(m)}月${Number(d)}日`)"], [0, "w", 150], [0, "o", "'11月4日'"], [0, ">", "'a  b   c'.split(' ')"], [0, "w", 150], [0, "o", "[ 'a', '', 'b', '', '', 'c' ]"], [0, ">", "'a  b   c'.split(/\\s+/)"], [0, "w", 150], [0, "o", "[ 'a', 'b', 'c' ]"]]},
  "te-s10-6-1": {"label": "10.6節 REPL: /^abc$/i.test('ABC')", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "/^abc$/i.test('ABC')"], [0, "w", 150], [0, "o", "true"], [0, ">", "'牛乳 2本、卵 10個'.match(/\\d+/)"], [0, "w", 150], [0, "o", "[ '2', index: 3, input: '牛乳 2本、卵 10個', groups: undefined ]"], [0, ">", "'牛乳 2本、卵 10個'.match(/\\d+/g)"], [0, "w", 150], [0, "o", "[ '2', '10' ]"], [0, ">", "[...'牛乳 2本、卵 10個'.matchAll(/(\\d+)(本|個)/g)].map((m) => `${m[2]}: ${m[1]}`)"], [0, "w", 150], [0, "o", "[ '本: 2', '個: 10' ]"]]},
  "te-s10-6-2": {"label": "10.6節 REPL: const re = /a/g", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "const re = /a/g"], [0, "w", 150], [0, "o", "undefined"], [0, ">", "re.test('a')"], [0, "w", 150], [0, "o", "true"], [0, ">", "re.test('a')"], [0, "w", 150], [0, "o", "false"]]},
  "te-s10-7-1": {"label": "10.7節 REPL: new RegExp('a.c', 'i').test('A", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "new RegExp('a.c', 'i').test('ABC')"], [0, "w", 150], [0, "o", "true"], [0, ">", "new RegExp('^\\\\d+$').test('123')"], [0, "w", 150], [0, "o", "true"], [0, ">", "new RegExp('(')"], [0, "w", 150], [0, "e", "Uncaught SyntaxError: Invalid regular expression: /(/: Unterminated group"], [0, ">", "const word = '1+1'"], [0, "w", 150], [0, "o", "undefined"], [0, ">", "new RegExp(word).test('1+1=2')"], [0, "w", 150], [0, "o", "false"], [0, ">", "new RegExp(RegExp.escape(word)).test('1+1=2')"], [0, "w", 150], [0, "o", "true"]]},
  "ex-ex-1": {"label": "node --test counter.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test counter.test.mjs"], [0, "w", 250], [0, "o", "✔ 引数なしなら 0 から 1 ずつ増える (0.6ms)"], [0, "o", "..."], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 cp buggy-receipt.mjs receipt.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "cp buggy-receipt.mjs receipt.mjs"], [0, "w", 250], [0, "$", "node --test receipt.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex7-1": {"label": "問題7 node buggy-stopwatch.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node buggy-stopwatch.mjs"], [0, "w", 250], [0, "e", "TypeError: Cannot read properties of undefined (reading 'push')"], [0, "e", "    at EventEmitter.lap (...)"]]},
  "ex-ex7-2": {"label": "問題7 cp buggy-stopwatch.mjs stopwatch.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "cp buggy-stopwatch.mjs stopwatch.mjs"], [0, "w", 250], [0, "$", "node --test stopwatch.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"], [0, "$", "node stopwatch.mjs"], [0, "w", 250], [0, "o", "elapsed: 1000"], [0, "o", "laps: [ 300, 700 ]"], [0, "o", "[ 'ストップウォッチ 1: 300ms', 'ストップウォッチ 2: 700ms' ]"]]},
  "so-ex4-1": {"label": "問題4 node predict.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node predict.mjs"], [0, "w", 250], [0, "o", " 1: [ 1, 10, 3 ]"], [0, "o", " 2: [ 1, NaN, NaN ]"], [0, "o", " 3: [ 1, 3 ]"], [0, "o", " 4: [object Object]"], [0, "o", " 5: false"], [0, "o", " 6: TypeError: Cannot read properties of undefined (reading 'name')"], [0, "o", " 7: hi undefined"], [0, "o", " 8: [ 1, 2 ]"], [0, "o", " 9: default"], [0, "o", "10: undefined"], [0, "o", "11: [ 1, 'なし' ]"], [0, "o", "12: abc"], [0, "o", "13: 3"], [0, "o", "14: { constructor: 'function Object() { [native code] }1', map: 2 }"], [0, "o", "15: 3"]]},
  "so-ex7-1": {"label": "問題7 node -e \"import('./buggy-stopwatch.mjs').then(({ Stopwatch }) => { const s = new Stopwatch('x'); s.start(); setTimeout(() => { console.log('elapsed', s.elapsed, 'timer.elapsed', s.timer.elapsed); s.stop(); }, 350); })\"", "panes": ["ターミナル"], "steps": [[0, "$", "node -e \"import('./buggy-stopwatch.mjs').then(({ Stopwatch }) => { const s = new Stopwatch('x'); s.start(); setTimeout(() => { console.log('elapsed', s.elapsed, 'timer.elapsed', s.timer.elapsed); s.stop(); }, 350); })\""], [0, "w", 250], [0, "o", "elapsed 0 timer.elapsed NaN"]]},
  "so-ex8-1": {"label": "問題8 node log-summary.mjs ../exercises/access.log", "panes": ["ターミナル"], "steps": [[0, "$", "node log-summary.mjs ../exercises/access.log"], [0, "w", 250], [0, "n", "solutions フォルダで"], [0, "o", "{"], [0, "o", "  total: 80,"], [0, "o", "  byStatusClass: { '2xx': 43, '3xx': 13, '5xx': 7, '4xx': 17 },"], [0, "o", "  byMethod: { GET: 67, POST: 12, DELETE: 1 },"], [0, "o", "  byHour: { '10': 14, '11': 18, '12': 15, '13': 16, '09': 17 },"], [0, "o", "  topPaths: ["], [0, "o", "    { path: '/tasks', count: 18 },"], [0, "o", "    { path: '/static/app.js', count: 12 },"], [0, "o", "    { path: '/', count: 11 }"], [0, "o", "  ],"], [0, "o", "  uniqueIps: 6,"], [0, "o", "  bytesTotal: 373903,"], [0, "o", "  serverErrorRate: 0.088,"], [0, "o", "  first: 2026-11-04T00:03:15.000Z,"], [0, "o", "  last: 2026-11-04T04:56:47.000Z"], [0, "o", "}"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  { id: 'repl', term: 'REPL', en: 'Read-Eval-Print Loop', match: ['REPL'], ref: '#s1-1', refLabel: '1.1節',
    short: '打った式をその場で実行して、結果を表示する対話モード。<code>node</code> だけを打つと起動する。',
    more: '「読む（Read）→ 実行する（Eval）→ 表示する（Print）」を繰り返す（Loop）ので、この名前です。Python の <code>python3</code> の対話モードと同じです。' },
  { id: 'esm', term: 'ES Modules', en: 'ECMAScript Modules', match: ['ES Modules'], ref: '#s1-1', refLabel: '1.1節',
    short: '<code>import</code>・<code>export</code> でファイルを部品としてつなぐ、JavaScript の標準の仕組み。<code>.mjs</code> のファイルはこれとして読まれる。',
    more: '第14章でくわしく学びます。' },
  { id: 'strict', term: 'strict モード', en: 'strict mode', match: ['strict モード'], ref: '#s1-1', refLabel: '1.1節',
    short: '間違いやすい書き方をエラーにする、JavaScript の厳しいモード。<code>.mjs</code> とクラスの中は自動でこれになる。',
    more: 'たとえば、宣言していない変数への代入がエラーになり、ふつうの関数として呼んだときの <code>this</code> が <code>undefined</code> になります（4節）。REPL は strict モードではありません。' },
  { id: 'primitive', term: 'プリミティブ', en: 'primitive', match: ['プリミティブ'], ref: '#s1-2', refLabel: '1.2節',
    short: 'それ以上分けられない値。数値・文字列・真偽値・<code>undefined</code>・<code>null</code>・BigInt・シンボルの7種類。',
    more: 'プリミティブは書き換えられません。<code>s.toUpperCase()</code> は、元の文字列を変えずに新しい文字列を返します。' },
  { id: 'symbol', term: 'シンボル', en: 'Symbol', match: ['シンボル'], ref: '#s1-2', refLabel: '1.2節',
    short: '<code>Symbol(\'id\')</code> で作る値。作るたびに、ほかのどの値とも等しくない値になる。',
    more: 'ほかのコードのプロパティと名前がぶつからないキーに使います。<code>Symbol.iterator</code> のように、言語が決めた特別なキーもあります（練習問題11）。' },
  { id: 'float', term: '浮動小数点数', en: 'floating-point number', match: ['浮動小数点数'], ref: '#s1-3', refLabel: '1.3節',
    short: '数を「有効数字 × 2 の何乗」の形で持つ表し方。大きい数も小さい数も表せるが、多くの小数は近い値でしか持てない。',
    more: '<code>0.1</code> は2進数では割り切れないので、少しずれた値で持っています。そのため <code>0.1 + 0.2</code> は <code>0.30000000000000004</code> になります。Python の <code>float</code> も同じです。' },
  { id: 'bigint', term: 'BigInt', en: 'BigInt', match: ['BigInt'], ref: '#s1-3', refLabel: '1.3節',
    short: '桁数に上限の無い整数の型。<code>42n</code> のように <code>n</code> を付けて書く。',
    more: '<code>number</code> と混ぜて計算できない（<code>1n + 1</code> は TypeError）ので、どちらかにそろえます。' },
  { id: 'nan', term: 'NaN', en: 'Not a Number', match: ['NaN'], ref: '#s1-3', refLabel: '1.3節',
    short: '「数ではない」ことを表す、number の特別な値。<code>Number(\'12px\')</code> などで出てくる。',
    more: '自分自身とも等しくない（<code>NaN === NaN</code> は false）ので、<code>Number.isNaN(x)</code> で調べます。' },
  { id: 'truthy', term: 'truthy と falsy', en: 'truthy / falsy', match: ['truthy', 'falsy'], ref: '#s1-5', refLabel: '1.5節',
    short: '<code>if</code> などで真偽値に変換したとき、真になる値（truthy）と偽になる値（falsy）。falsy は8つだけ。',
    more: 'falsy: <code>false</code>、<code>0</code>、<code>-0</code>、<code>0n</code>、<code>\'\'</code>、<code>null</code>、<code>undefined</code>、<code>NaN</code>。空の配列 <code>[]</code> と空のオブジェクト <code>{}</code> は truthy です。' },
  { id: 'code-unit', term: '符号単位', en: 'code unit', match: ['符号単位'], ref: '#s1-6', refLabel: '1.6節',
    short: 'UTF-16 で文字を表すときの、16 ビット（2 バイト）の1区切り。<code>length</code> はこの数を数える。' },
  { id: 'surrogate', term: 'サロゲートペア', en: 'surrogate pair', match: ['サロゲートペア'], ref: '#s1-6', refLabel: '1.6節',
    short: '1つの符号単位に収まらない文字（絵文字や一部の漢字）を、2つの符号単位の組で表したもの。',
    more: '<code>slice</code> などで間を切ると、片方だけが残って文字化けします。' },
  { id: 'grapheme', term: '書記素', en: 'grapheme', match: ['書記素'], ref: '#s1-6', refLabel: '1.6節',
    short: '人が「1文字」と感じる単位。家族の絵文字のように、いくつもの文字を組み合わせて1つに見えるものもある。' },
  { id: 'segmenter', term: 'Intl.Segmenter', en: 'Intl.Segmenter', match: ['Intl.Segmenter'], ref: '#s1-6', refLabel: '1.6節',
    short: '文字列を、見た目の文字・単語・文の区切りで分ける、組み込みのクラス。',
    more: '<code>[...new Intl.Segmenter(\'ja\', { granularity: \'grapheme\' }).segment(s)].length</code> で、見た目の文字数を数えられます。' },
  { id: 'utc', term: 'UTC', en: 'Coordinated Universal Time', match: ['UTC'], ref: '#s1-7', refLabel: '1.7節',
    short: '協定世界時。タイムゾーンの基準になる時刻。日本時間（<code>+09:00</code>）は UTC より9時間進んでいる。',
    more: '<code>toISOString()</code> の最後の <code>Z</code> は、UTC の時刻であることを表す印です。' },
  { id: 'scope', term: 'スコープ', en: 'scope', match: ['スコープ'], ref: '#s2-1', refLabel: '2.1節',
    short: '変数が見える範囲。<code>const</code>・<code>let</code> は、宣言した <code>{ }</code> の中だけで見える。' },
  { id: 'tdz', term: 'TDZ', en: 'Temporal Dead Zone', match: ['TDZ'], ref: '#s2-2', refLabel: '2.2節',
    short: '<code>let</code>・<code>const</code> の変数が、宣言の行を実行するまで使えない区間。使うと ReferenceError になる。' },
  { id: 'hoisting', term: '巻き上げ', en: 'hoisting', match: ['巻き上げ'], ref: '#s2-2', refLabel: '2.2節',
    short: '関数宣言が、ファイルやブロックの先頭に移されたように扱われること。宣言より前の行から呼べる。' },
  { id: 'closure', term: 'クロージャ', en: 'closure', match: ['クロージャ'], mark: false, ref: '#s3-2', refLabel: '3.2節',
    short: '作られた場所のスコープの変数を覚えている関数。外から直接触れない状態を持たせられる。' },
  { id: 'rest', term: '残りの引数', en: 'rest parameters', match: ['残りの引数'], ref: '#s3-5', refLabel: '3.5節',
    short: '<code>function f(...args)</code> のように書くと、渡された引数がすべて1つの配列 <code>args</code> に入る。',
    more: 'Python の <code>def f(*args)</code> にあたります。呼ぶ側の <code>f(...配列)</code>（スプレッド）とは逆の向きです。' },
  { id: 'this', term: 'this', en: 'this', match: [], mark: false, ref: '#s4-1', refLabel: '4.1節',
    short: '関数の中で「この呼び出しの持ち主」を指すもの。定義した場所ではなく、呼んだときの形で決まる。' },
  { id: 'bind', term: 'call・apply・bind', en: 'Function.prototype.call / apply / bind', match: ['bind'], ref: '#s4-1', refLabel: '4.1節',
    short: 'すべての関数が持つメソッド。<code>call</code>・<code>apply</code> は this を指定してその場で呼び、<code>bind</code> は this を固定した新しい関数を返す。' },
  { id: 'prototype', term: 'プロトタイプ', en: 'prototype', match: ['プロトタイプ'], mark: false, ref: '#s5-1', refLabel: '5.1節',
    short: 'オブジェクトがつながっている別のオブジェクト。自分に無いプロパティは、プロトタイプから探される。' },
  { id: 'instance', term: 'インスタンス', en: 'instance', match: ['インスタンス'], ref: '#s5-2', refLabel: '5.2節',
    short: 'クラスから <code>new</code> で作ったオブジェクト。<code>new Account(\'alice\')</code> の結果は、Account のインスタンス。' },
  { id: 'getter', term: 'ゲッター', en: 'getter', match: ['ゲッター'], ref: '#s5-2', refLabel: '5.2節',
    short: '<code>get name() {}</code> の形のメソッド。<code>obj.name</code> と、<code>()</code> を付けずに読める。Python の <code>@property</code>。' },
  { id: 'private', term: '#private のフィールド', en: 'private class fields', match: ['#private'], ref: '#s5-2', refLabel: '5.2節',
    short: '<code>#</code> で始まるクラスのフィールド。クラスの外からは読み書きできない（書くと構文のエラー）。' },
  { id: 'generator', term: 'ジェネレータ', en: 'generator', match: ['ジェネレータ'], ref: '#s5-4', refLabel: '5.4節',
    short: '<code>function*</code> で書く関数。<code>yield</code> のたびに値を1つ出して止まり、次に頼まれると続きから動く。',
    more: 'Python の <code>yield</code> を使う関数と同じ考え方です。<code>for...of</code> やスプレッドで、出した値を順に受け取れます。' },
  { id: 'iterator', term: 'イテレータ', en: 'iterator', match: ['イテレータ'], ref: '#s5-4', refLabel: '5.4節',
    short: '<code>next()</code> を呼ぶたびに <code>{ value, done }</code> を返し、値を1つずつ渡すもの。',
    more: '<code>for...of</code> は、<code>[Symbol.iterator]()</code> で受け取ったイテレータの <code>next()</code> を、<code>done</code> が <code>true</code> になるまで呼び続けます。' },
  { id: 'destructuring', term: '分割代入', en: 'destructuring assignment', match: ['分割代入'], mark: false, ref: '#s6-1', refLabel: '6.1節',
    short: '配列やオブジェクトから、値を取り出して変数に入れる書き方。<code>const { title } = task</code> など。' },
  { id: 'spread', term: 'スプレッド', en: 'spread syntax', match: ['スプレッド'], mark: false, ref: '#s6-2', refLabel: '6.2節',
    short: '<code>...</code> で、配列やオブジェクトの中身を広げる書き方。<code>{ ...first, done: true }</code> など。' },
  { id: 'nullish', term: '??（Null 合体演算子）', en: 'nullish coalescing operator', match: ['??'], mark: false, ref: '#s6-3', refLabel: '6.3節',
    short: '左が <code>null</code> か <code>undefined</code> のときだけ、右の値を使う演算子。<code>0</code> や <code>\'\'</code> はそのまま残る。' },
  { id: 'compare-fn', term: '比較関数', en: 'compare function', match: ['比較関数'], ref: '#s7-2', refLabel: '7.2節',
    short: '<code>sort</code>・<code>toSorted</code> に渡す <code>(a, b) =&gt; 数</code> の関数。負なら a が前、正なら b が前。' },
  { id: 'map-set', term: 'Map と Set', en: 'Map / Set', match: ['Map', 'Set'], ref: '#s7-3', refLabel: '7.3節',
    short: '<code>Map</code> はキーと値の組（どんな値もキーにできる）、<code>Set</code> は重複の無い値の集まり。Python の <code>dict</code> と <code>set</code>。' },
  { id: 'reference', term: '参照', en: 'reference', match: ['参照'], ref: '#s8-1', refLabel: '8.1節',
    short: 'オブジェクトそのものではなく「どのオブジェクトか」を指すもの。代入や引数で渡しても、コピーは作られない。' },
  { id: 'shallow', term: '浅いコピー', en: 'shallow copy', match: ['浅いコピー', '浅い'], ref: '#s8-2', refLabel: '8.2節',
    short: '1段目だけをコピーすること。中のオブジェクトや配列は、元と共有したまま。' },
  { id: 'deep', term: '深いコピー', en: 'deep copy', match: ['深いコピー'], ref: '#s8-2', refLabel: '8.2節',
    short: '中のオブジェクトや配列まで、すべてコピーすること。<code>structuredClone</code> など。' },
  { id: 'dataclone', term: 'DataCloneError', en: 'DataCloneError', match: ['DataCloneError'], ref: '#s8-2', refLabel: '8.2節',
    short: '<code>structuredClone</code> に、コピーできない値（関数など）を渡したときのエラーの名前。' },
  { id: 'immutable', term: 'イミュータブル', en: 'immutable', match: ['イミュータブル'], ref: '#s8-2', refLabel: '8.2節',
    short: '「変更しない」こと。元のデータを書き換えず、一部を変えた新しいデータを作る更新の仕方。',
    more: 'React の state（第8部）は、この形で更新しないと画面が変わりません。' },
  { id: 'stack', term: 'スタックトレース', en: 'stack trace', match: ['スタックトレース'], ref: '#s9-1', refLabel: '9.1節',
    short: 'エラーが起きたとき、どの関数のどの行から呼ばれていたかの記録。<code>err.stack</code> で読める。' },
  { id: 'cause', term: 'cause', en: 'error cause', match: [], mark: false, ref: '#s9-2', refLabel: '9.2節',
    short: 'エラーに「元のエラー」をつなげておく項目。<code>new Error(msg, { cause: err })</code>。Python の <code>raise ... from err</code>。' },
  { id: 'regex', term: '正規表現', en: 'regular expression', match: ['正規表現'], ref: '#s10', refLabel: '10節',
    short: '「文字列の形」を書く小さな言語。<code>/^\\d+$/</code> のように <code>/</code> で囲んで書き、形に合うかを調べる・合った所を取り出す・置き換えるのに使う。',
    more: '書き方は Python の <code>re</code> モジュールとほとんど同じです。' },
  { id: 'rx-group', term: 'グループ', en: 'capturing group', match: ['グループ'], ref: '#s10-4', refLabel: '10.4節',
    short: '正規表現の中の <code>(…)</code>。合った部分を <code>m[1]</code> のように後で取り出せる。<code>(?&lt;名前&gt;…)</code> にすると <code>m.groups.名前</code> で取り出せる。',
    more: '取り出さずにまとめるだけなら <code>(?:…)</code> です。' },
  { id: 'rx-flag', term: 'フラグ', en: 'flag', match: ['フラグ'], ref: '#s10-6', refLabel: '10.6節',
    short: '正規表現の最後の <code>/</code> の後に付ける文字。<code>g</code>（全部）、<code>i</code>（大文字と小文字を区別しない）、<code>u</code>（Unicode）など。' },
  { id: 'lastindex', term: 'lastIndex', en: 'lastIndex', match: ['lastIndex'], ref: '#s10-6', refLabel: '10.6節',
    short: '<code>g</code> の付いた正規表現が覚えている「次はどこから探すか」。<code>test</code> を繰り返すと前の結果が残る。' },
  { id: 'backtrack', term: 'バックトラック', en: 'backtracking', match: ['バックトラック'], ref: '#s10-8', refLabel: '10.8節',
    short: '正規表現のエンジンが、合わなかったときに戻って別の合わせ方を試すこと。書き方によっては回数が爆発する（第13章の ReDoS）。' },
  { id: 'eslint', term: 'ESLint', en: 'ESLint', match: ['ESLint'], ref: '#s1-4', refLabel: '1.4節',
    short: 'JavaScript のコードを読んで、間違いやすい書き方を見つける道具（第1部 第4章）。' },
  { id: 'node-test', term: 'node --test', en: 'Node.js test runner', match: ['node --test'], ref: '#exercises', refLabel: '練習問題',
    short: 'Node.js に組み込まれたテストの仕組み。ファイルの中の <code>test(...)</code> を1つずつ実行して、結果を表示する。',
    more: '第2部 第7章で使いました。第11部でくわしく学びます。' },
];

Course.init({ key: 'ch11', sims: SIMS, glossary: GLOSSARY });

/* ------------------------------------------------------------ ブラウザの中の REPL */
// 7.1節の REPL のために、本文と同じ tasks を一番外に入れておく
(0, eval)(`var tasks = [
  { id: 1, title: '牛乳を買う', done: false, tags: ['買い物'], minutes: 10 },
  { id: 2, title: '第11章を読む', done: true, tags: ['勉強'], minutes: 90 },
  { id: 3, title: '練習問題を解く', done: false, tags: ['勉強', 'Node.js'], minutes: 120 },
  { id: 4, title: 'パンを買う', done: true, tags: ['買い物'], minutes: 5 },
];
// 7.4節の REPL のために、本文と同じ stock を入れておく
var stock = new Map([['牛乳', 2], ['卵', 10], ['パン', 1]]);`);
JsLab.setup();

/* ------------------------------------------------------------ 1.6 文字列の長さ */
(() => {
  const input = $('#u16-in');
  if (!input) return;
  const cell = (text, cls = '', title = '') => `<span class="u16-c ${cls}"${title ? ` title="${esc(title)}"` : ''}>${esc(text)}</span>`;
  function draw() {
    const s = input.value;
    const units = [];
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      units.push(cell(c.toString(16).padStart(4, '0'), c >= 0xd800 && c <= 0xdfff ? 'pair' : '', `s[${i}]`));
    }
    const cps = [...s];
    const bytes = new TextEncoder().encode(s);
    $('#u16-units').innerHTML = units.join('') || '<span class="muted">（空）</span>';
    $('#u16-cps').innerHTML = cps.map((ch) => cell(ch, 'ch', `U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`)).join('') || '<span class="muted">（空）</span>';
    $('#u16-bytes').innerHTML = cps.map((ch) => {
      const n = new TextEncoder().encode(ch).length;
      return `<span class="u16-b" style="--n:${n}">${esc(ch)}<small>${n}</small></span>`;
    }).join('');
    $('#u16-n1').textContent = `→ ${s.length}`;
    $('#u16-n2').textContent = `→ ${cps.length}`;
    $('#u16-n3').textContent = `→ ${bytes.length}`;
    let g = null;
    try { g = [...new Intl.Segmenter('ja', { granularity: 'grapheme' }).segment(s)].length; } catch { /* 古いブラウザ */ }
    const pairs = units.filter((u) => u.includes('pair')).length / 2;
    $('#u16-out').innerHTML = `<b>length ${s.length} ／ [...s] ${cps.length} ／ バイト数 ${bytes.length}${g !== null ? ` ／ 見た目の文字 ${g}` : ''}</b>` +
      (pairs ? `サロゲートペアが ${pairs} 組あるので、<code>length</code> は <code>[...s].length</code> より ${pairs} 多くなります。` : 'サロゲートペアが無いので、<code>length</code> と <code>[...s].length</code> は同じです。') +
      (g !== null && g !== cps.length ? ` 組み合わせて1つに見える文字があるので、見た目の文字数（<code>Intl.Segmenter</code>）は ${g} です。` : '') +
      ' UTF-8 では、ASCII は1バイト、ひらがな・漢字の多くは3バイト、絵文字は4バイトです。';
  }
  input.addEventListener('input', draw);
  for (const b of $$('[data-u16]')) b.addEventListener('click', () => { input.value = b.dataset.u16; draw(); });
  draw();
})();

/* ------------------------------------------------------------ 3.2 クロージャ */
(() => {
  const grid = $('#cl-grid');
  if (!grid) return;
  // 本文 3.2 と同じ makeCounter
  function makeCounter() {
    let count = 0; // makeCounter が終わっても、返した関数が使い続ける
    return {
      increment: () => {
        count = count + 1;
        return count;
      },
      get: () => count,
    };
  }
  const names = ['a', 'b', 'c', 'd'];
  const counters = [];
  const log = $('#cl-log');
  const say = (code, result) => {
    const d = document.createElement('div');
    d.innerHTML = `<code>${esc(code)}</code> → <code>${esc(JsLab.inspect(result))}</code>`;
    log.prepend(d);
    while (log.children.length > 5) log.lastChild.remove();
  };
  function draw(flash) {
    grid.innerHTML = counters.map(({ name, c }) => `
      <div class="cl-card${flash === name ? ' flash' : ''}">
        <div class="cl-name"><code>${name}</code> → { increment, get }</div>
        <div class="cl-env"><span>${name} の makeCounter の中</span><b>count = ${c.get()}</b></div>
        <div class="row">
          <button class="chip" data-act="inc" data-name="${name}">${name}.increment()</button>
          <button class="chip" data-act="get" data-name="${name}">${name}.get()</button>
          <button class="chip" data-act="peek" data-name="${name}">${name}.count</button>
        </div>
      </div>`).join('');
  }
  $('[data-cl="new"]').addEventListener('click', () => {
    if (counters.length >= names.length) { say('// ここでは4つまで', undefined); return; }
    const name = names[counters.length];
    counters.push({ name, c: makeCounter() });
    say(`const ${name} = makeCounter()`, undefined);
    draw(name);
  });
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    const { c, name } = counters.find((x) => x.name === b.dataset.name);
    if (b.dataset.act === 'inc') say(`${name}.increment()`, c.increment());
    if (b.dataset.act === 'get') say(`${name}.get()`, c.get());
    if (b.dataset.act === 'peek') say(`${name}.count`, c.count);
    draw(name);
  });
  // 最初に a と b を作っておく（本文と同じ）
  for (const name of ['a', 'b']) counters.push({ name, c: makeCounter() });
  say('const a = makeCounter(); const b = makeCounter()', undefined);
  draw();
})();

/* ------------------------------------------------------------ 4.1 this */
(() => {
  const out = $('#this-out');
  if (!out) return;
  // strict モードの版はこのファイル（'use strict'）の中で、strict でない版は new Function で作る
  function makeStrict() {
    const seen = { v: 'まだ' };
    const timer = { seconds: 1, tick() { seen.v = this; return `タイマー: ${this.seconds}秒`; } };
    const other = { seconds: 99 };
    function callLater(fn) { return fn(); }
    return { seen, timer, other, callLater };
  }
  const makeSloppy = new Function(`
    var seen = { v: 'まだ' };
    var timer = { seconds: 1, tick() { seen.v = this; return 'タイマー: ' + this.seconds + '秒'; } };
    var other = { seconds: 99 };
    function callLater(fn) { return fn(); }
    return { seen: seen, timer: timer, other: other, callLater: callLater };`);
  const FORMS = [
    ['timer.tick()', (e) => e.timer.tick(), 'メソッドとして呼んだ（<code>obj.method()</code>）ので、this は <code>.</code> の左の <code>timer</code>。'],
    ['const f = timer.tick; f()', (e) => { const f = e.timer.tick; return f(); }, '取り出した関数を、ただの関数として呼んだ。<code>.</code> の左が無いので、this は決まらない。'],
    ['f.call(other)', (e) => { const f = e.timer.tick; return f.call(e.other); }, '<code>call</code> は、1つ目の引数を this にして呼ぶ。<code>timer</code> の関数でも、this は <code>other</code>。'],
    ['f.bind(timer)()', (e) => { const f = e.timer.tick; return f.bind(e.timer)(); }, '<code>bind</code> で this を <code>timer</code> に固定した関数を作って呼んだ。'],
    ['callLater(timer.tick)', (e) => e.callLater(e.timer.tick), '渡したのは「関数だけ」。<code>callLater</code> の中では <code>fn()</code> と、ただの関数として呼ばれる。'],
    ['callLater(() => timer.tick())', (e) => e.callLater(() => e.timer.tick()), 'アロー関数の中で <code>timer.tick()</code> とメソッドとして呼ぶので、this は <code>timer</code>。'],
    ['callLater(timer.tick.bind(timer))', (e) => e.callLater(e.timer.tick.bind(e.timer)), '<code>bind</code> した関数なら、どこでどう呼ばれても this は <code>timer</code>。'],
  ];
  let mode = 'strict', cur = 0;
  const forms = $('#this-forms');
  FORMS.forEach(([label], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = label;
    b.addEventListener('click', () => { cur = i; run(); });
    forms.append(b);
  });
  function who(v, env) {
    if (v === env.timer) return 'timer';
    if (v === env.other) return 'other';
    if (v === undefined) return 'undefined';
    if (v === globalThis) return 'globalThis（一番外のオブジェクト）';
    return String(v);
  }
  function run() {
    const env = mode === 'strict' ? makeStrict() : makeSloppy();
    const [label, fn, why] = FORMS[cur];
    let result;
    try { result = `<code>${esc(JsLab.inspect(fn(env)))}</code>`; } catch (err) { result = `<span class="bad">${esc(`${err.name}: ${err.message}`)}</span>`; }
    const thisV = who(env.seen.v, env);
    $$('button', forms).forEach((b, i) => b.setAttribute('aria-pressed', String(i === cur)));
    const lost = thisV.startsWith('undefined') || thisV.startsWith('globalThis');
    out.innerHTML = `<b><code>${esc(label)}</code> の this は <span class="${lost ? 'bad' : 'good'}">${esc(thisV)}</span></b>` +
      `結果: ${result}<br>${why}` +
      (lost && mode === 'strict' ? ' strict モードでは this は <code>undefined</code> になり、<code>this.seconds</code> を読もうとして TypeError になります。' : '') +
      (lost && mode === 'sloppy' ? ' strict モードでないと、this は一番外のオブジェクト（globalThis）になります。そこに <code>seconds</code> は無いので、エラーにならずに <code>undefined秒</code> になります（気づきにくい）。' : '');
  }
  for (const b of $$('[data-mode]')) {
    b.addEventListener('click', () => {
      mode = b.dataset.mode;
      $$('[data-mode]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      run();
    });
  }
  cur = 1;
  run();
})();

/* ------------------------------------------------------------ 5.1 プロトタイプ */
(() => {
  const chainEl = $('#proto-chain');
  if (!chainEl) return;
  const animal = { speak() { return `${this.name}が鳴いた`; } };
  const dog = Object.create(animal);
  dog.name = 'ポチ';
  const levels = [
    { label: 'dog', obj: dog, keys: ['name'] },
    { label: 'animal（dog のプロトタイプ）', obj: animal, keys: ['speak'] },
    { label: 'Object.prototype（animal のプロトタイプ）', obj: Object.prototype, keys: ['toString', 'hasOwnProperty', 'valueOf', '…'] },
  ];
  let timer = 0;
  function draw(found = -1, upto = -1, prop = '') {
    chainEl.innerHTML = levels.map((lv, i) => `
      <div class="pc-box${i <= upto ? ' looked' : ''}${i === found ? ' found' : ''}">
        <div class="pc-label">${esc(lv.label)}</div>
        <div class="pc-keys">${lv.keys.map((k) => `<code class="${k === prop ? 'hit' : ''}">${esc(k)}</code>`).join(' ')}</div>
      </div><div class="pc-arrow" aria-hidden="true">↓ プロトタイプ</div>`).join('') +
      `<div class="pc-box pc-null${upto >= levels.length && found < 0 ? ' looked' : ''}"><div class="pc-label">null（ここで終わり）</div></div>`;
  }
  async function look(prop) {
    const id = ++timer;
    const out = $('#proto-out');
    out.textContent = '';
    let found = -1;
    for (let i = 0; i <= levels.length; i++) {
      if (id !== timer) return;
      if (i < levels.length && Object.hasOwn(levels[i].obj, prop)) { found = i; draw(i, i, prop); break; }
      draw(-1, i, prop);
      await Course.wait(Course.reduceMotion ? 0 : 450);
    }
    const value = dog[prop];
    out.innerHTML = found >= 0
      ? `<b><code>dog.${esc(prop)}</code> は ${found === 0 ? 'dog 自身' : esc(levels[found].label.replace(/（.*/, ''))} で見つかった</b>値は <code>${esc(JsLab.inspect(value))}</code>。<code>Object.hasOwn(dog, '${esc(prop)}')</code> は <code>${Object.hasOwn(dog, prop)}</code>。`
      : `<b><code>dog.${esc(prop)}</code> はどこにも無い</b>null までたどって見つからないので、値は <code>undefined</code>（エラーにはならない）。`;
  }
  for (const b of $$('[data-prop]')) b.addEventListener('click', () => look(b.dataset.prop));
  draw();
})();

/* ------------------------------------------------------------ 8.2 参照とコピー */
(() => {
  const mem = $('#copy-mem');
  if (!mem) return;
  let way = 'spread', task, copy, done = [];
  const WAYS = {
    assign: (t) => t,
    spread: (t) => ({ ...t }),
    clone: (t) => structuredClone(t),
  };
  function reset() {
    task = { title: '牛乳', tags: ['買い物'] };
    copy = WAYS[way](task);
    done = [];
  }
  function draw() {
    const ids = new Map();
    const order = [];
    const visit = (v) => {
      if (v === null || typeof v !== 'object' || ids.has(v)) return;
      ids.set(v, ids.size + 1); order.push(v);
      for (const x of Object.values(v)) visit(x);
    };
    visit(task); visit(copy);
    const val = (v) => (v !== null && typeof v === 'object' ? `<span class="ref">→ #${ids.get(v)}</span>` : `<code>${esc(JsLab.inspect(v))}</code>`);
    const vars = `<div class="mem-vars">${[['task', task], ['copy', copy]].map(([n, v]) => `<div class="mem-var"><code>${n}</code> ${val(v)}</div>`).join('')}</div>`;
    const boxes = order.map((o) => {
      const both = reach(task, o) && reach(copy, o);
      const body = Array.isArray(o)
        ? `[ ${o.map((x) => val(x)).join(', ')} ]`
        : Object.entries(o).map(([k, x]) => `<div>${esc(k)}: ${val(x)}</div>`).join('');
      return `<div class="mem-box${both ? ' both' : ''}"><div class="mem-id">#${ids.get(o)}${Array.isArray(o) ? '（配列）' : '（オブジェクト）'}${both ? '<span class="tag">task と copy の両方から届く</span>' : ''}</div>${body}</div>`;
    }).join('');
    mem.innerHTML = vars + `<div class="mem-boxes">${boxes}</div>`;
    const tt = JsLab.inspect(task);
    $('#copy-out').innerHTML = `<b>task は <code>${esc(tt)}</code></b>` +
      (done.length ? `した操作: ${done.map((d) => `<code>${esc(d)}</code>`).join('、')}。` : '下のボタンで copy を書き換えると、task が変わるかどうかを見られます。') +
      (way === 'assign' ? ' 代入は、同じオブジェクトを指す名前をもう1つ作るだけです。' : way === 'spread' ? ' スプレッドは1段目だけのコピーです。<code>tags</code> の配列は共有しています。' : ' structuredClone は中の配列までコピーするので、何も共有しません。');
  }
  function reach(from, target, seen = new Set()) {
    if (from === target) return true;
    if (from === null || typeof from !== 'object' || seen.has(from)) return false;
    seen.add(from);
    return Object.values(from).some((x) => reach(x, target, seen));
  }
  for (const b of $$('[data-way]')) {
    b.addEventListener('click', () => {
      way = b.dataset.way;
      $$('[data-way]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      reset(); draw();
    });
  }
  for (const b of $$('[data-op]')) {
    b.addEventListener('click', () => {
      if (b.dataset.op === 'reset') reset();
      if (b.dataset.op === 'title') { copy.title = '豆乳'; done.push("copy.title = '豆乳'"); }
      if (b.dataset.op === 'push') { copy.tags.push('急ぎ'); done.push("copy.tags.push('急ぎ')"); }
      draw();
    });
  }
  reset(); draw();
})();
/* ------------------------------------------------------------ 10.6 正規表現が合う所に色を付ける */
(() => {
  const src = $('#rx-src'), flags = $('#rx-flags'), text = $('#rx-text');
  if (!src) return;
  const view = $('#rx-view'), out = $('#rx-out');
  const line = (cmd, res, ng = false) => `<li class="${ng ? 'ng' : ''}"><code>&gt; ${esc(cmd)}</code><br><code class="rx-res">${esc(res)}</code></li>`;
  function draw() {
    const s = text.value;
    const lit = `/${src.value}/${flags.value}`;
    let re;
    try {
      re = new RegExp(src.value, flags.value);
    } catch (err) {
      view.innerHTML = `<span class="muted">${esc(s)}</span>`;
      out.innerHTML = line(`new RegExp(${JsLab.inspect(src.value)}${flags.value ? `, ${JsLab.inspect(flags.value)}` : ''})`, `Uncaught ${err.name}: ${err.message}`, true);
      return;
    }
    // 合った所: g なら全部、無ければ最初の1つ（match と同じ）
    const found = re.global ? [...s.matchAll(re)] : [s.match(re)].filter(Boolean);
    let html = '', pos = 0;
    for (const m of found) {
      if (m[0] === '') continue; // 長さ 0 の一致は色を付けない
      html += esc(s.slice(pos, m.index)) + `<mark class="rx-hit">${esc(m[0])}</mark>`;
      pos = m.index + m[0].length;
    }
    html += esc(s.slice(pos));
    view.innerHTML = html || '<span class="muted">（空の文字列）</span>';
    const lines = [];
    lines.push(line(`${lit}.test(text)`, JsLab.inspect(new RegExp(re.source, re.flags).test(s))));
    lines.push(line('text.match(' + lit + ')', JsLab.inspect(s.match(new RegExp(re.source, re.flags)))));
    if (re.global) lines.push(line(`[...text.matchAll(${lit})]`, JsLab.inspect([...s.matchAll(new RegExp(re.source, re.flags))])));
    out.innerHTML = lines.join('');
  }
  for (const el of [src, flags, text]) el.addEventListener('input', draw);
  $('#rx-presets').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    src.value = b.dataset.src;
    flags.value = b.dataset.flags;
    text.value = b.dataset.text;
    draw();
  });
  draw();
})();

})();
