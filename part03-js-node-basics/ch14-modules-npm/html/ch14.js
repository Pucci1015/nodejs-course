/* 第14章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、この章の図と実験室。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1-1": {"label": "2.1節 node use-greet.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node use-greet.mjs"], [0, "w", 250], [0, "o", "こんにちは、aliceさん"], [0, "o", "こんにちは、bobさん！"], [0, "o", "既定の名前: alice"]]},
  "te-s2-1-2": {"label": "2.1節 cd samples/esm", "panes": ["ターミナル"], "steps": [[0, "$", "cd samples/esm"], [0, "w", 250], [0, "$", "node main.mjs"], [0, "w", 250], [0, "o", "  [counter.mjs] 評価された（何回 import されても、これは1回だけ）"], [0, "o", "1. import した値: { count: 0, VERSION: '1.0.0' }"], [0, "o", "2. increment() を2回呼んだ後の count: 2 / 2 / count は 2"], [0, "o", "3. 代入しようとすると: TypeError - Assignment to constant variable."], [0, "o", "4. resetCount() の後: 0"], [0, "o", "5. import.meta.url     : …/samples/esm/main.mjs"], [0, "o", "   import.meta.filename: …/samples/esm/main.mjs"], [0, "o", "   import.meta.dirname : …/samples/esm"], [0, "o", "6. 動的に読み込んだ node:path の export の数: 18"]]},
  "te-s2-3-1": {"label": "2.3節 node lazy.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node lazy.mjs"], [0, "w", 250], [0, "o", "1. 始まり"], [0, "o", "2. greet.mjs は読み込まなかった"], [0, "$", "node lazy.mjs greet"], [0, "w", 250], [0, "o", "1. 始まり"], [0, "o", "2. 読み込んだものの名前: [ 'DEFAULT_NAME', 'default', 'greet' ]"], [0, "o", "3. こんにちは、daveさん"]]},
  "te-s3-1": {"label": "3節 node use-greet.cjs", "panes": ["ターミナル"], "steps": [[0, "$", "node use-greet.cjs"], [0, "w", 250], [0, "o", "こんにちは、aliceさん"], [0, "o", "こんにちは、bobさん！"], [0, "o", "__dirname: /Users/alice/dev/part03/ch14-modules-npm"]]},
  "te-s3-2": {"label": "3節 cd samples/cjs", "panes": ["ターミナル"], "steps": [[0, "$", "cd samples/cjs"], [0, "w", 250], [0, "$", "node main.cjs"], [0, "w", 250], [0, "o", "  [counter.cjs] 評価された"], [0, "o", "1. 2回 require したものは同じオブジェクト: true"], [0, "o", "2. increment() を2回呼んだ後: counter.count = 0 / getCount() = 2"], [0, "o", "3. require('node:path') の export の数: 17"], [0, "o", "4. このファイルを包んでいる関数の引数の数: 5"], [0, "o", "   __filename: …/samples/cjs/main.cjs"], [0, "o", "   __dirname : …/samples/cjs"], [0, "o", "5. require.cache に入っているファイル: [ '…/samples/cjs/main.cjs', '…/samples/cjs/counter.cjs' ]"]]},
  "te-s4-2-1": {"label": "4.2節 node mix.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node mix.mjs"], [0, "w", 250], [0, "o", "{"], [0, "o", "  DEFAULT_NAME: 'alice',"], [0, "o", "  greet: [Function: greet],"], [0, "o", "  shout: [Function: shout]"], [0, "o", "}"], [0, "o", "こんにちは、carolさん"]]},
  "te-s4-2-2": {"label": "4.2節 cd samples/interop", "panes": ["ターミナル"], "steps": [[0, "$", "cd samples/interop"], [0, "w", 250], [0, "$", "node from-esm.mjs"], [0, "w", 250], [0, "o", "1. default（module.exports そのもの）: { add: [Function (anonymous)], PI: 3.14, secret: 'computed' }"], [0, "o", "2. 名前付きで import した add(1, 2): 3 / PI: 3.14"], [0, "o", "3. 名前付きで取れる名前: [ 'PI', 'add', 'default', 'module.exports' ]"], [0, "o", "4. secret は default から取る: computed"], [0, "o", "5. createRequire で JSON を読む: { message: 'require で読んだ JSON' }"]]},
  "te-s4-3-1": {"label": "4.3節 node from-cjs.cjs", "panes": ["ターミナル"], "steps": [[0, "$", "node from-cjs.cjs"], [0, "w", 250], [0, "o", "1. require した ES Modules: [Module: null prototype] {"], [0, "o", "  __esModule: true,"], [0, "o", "  default: { kind: 'default export のオブジェクト' },"], [0, "o", "  greet: [Function: greet]"], [0, "o", "}"], [0, "o", "   名前付きの export: こんにちは、aliceさん"], [0, "o", "   default export   : { kind: 'default export のオブジェクト' }"], [0, "o", "2. トップレベル await を使うものを require すると: ERR_REQUIRE_ASYNC_MODULE"], [0, "o", "3. 動的 import なら読める: true"]]},
  "te-s5-3-1": {"label": "5.3節 cd samples/resolve", "panes": ["ターミナル"], "steps": [[0, "$", "cd samples/resolve"], [0, "w", 250], [0, "$", "node app.mjs"], [0, "w", 250], [0, "o", "1. import した tiny-lib     : ES Modules 版（exports の \"import\" の条件で選ばれた）"], [0, "o", "   require した tiny-lib    : CommonJS 版（exports の \"require\" の条件で選ばれた）"], [0, "o", "2. tiny-lib/utils の shout  : HELLO!"], [0, "o", "3. #config の appName       : resolve-demo"], [0, "o", "4. それぞれの名前が指すファイル（import.meta.resolve）:"], [0, "o", "   tiny-lib               → …/samples/resolve/node_modules/tiny-lib/index.mjs"], [0, "o", "   tiny-lib/utils         → …/samples/resolve/node_modules/tiny-lib/lib/utils.mjs"], [0, "o", "   tiny-lib/package.json  → …/samples/resolve/node_modules/tiny-lib/package.json"], [0, "o", "   #config                → …/samples/resolve/src/config.mjs"], [0, "o", "   node:fs                → node:fs"], [0, "o", "   ./app.mjs              → …/samples/resolve/app.mjs"], [0, "o", "5. exports に無いものは、ファイルがあっても読めない:"], [0, "o", "   tiny-lib/lib/internal.mjs  → ERR_PACKAGE_PATH_NOT_EXPORTED"], [0, "o", "   tiny-lib/index.mjs         → ERR_PACKAGE_PATH_NOT_EXPORTED"], [0, "o", "   no-such-lib                → ERR_MODULE_NOT_FOUND"]]},
  "te-s7-1-1": {"label": "7.1節 npm install ms", "panes": ["ターミナル"], "steps": [[0, "$", "npm install ms"], [0, "w", 250], [0, "o", "added 1 package, and audited 2 packages in 1s"], [0, "o", ""], [0, "o", "found 0 vulnerabilities"]]},
  "te-s7-1-2": {"label": "7.1節 npm start", "panes": ["ターミナル"], "steps": [[0, "$", "npm start"], [0, "w", 250], [0, "o", ""], [0, "o", "> my-app@1.0.0 start"], [0, "o", "> node app.mjs"], [0, "o", ""], [0, "o", "2日は 172800000 ミリ秒"], [0, "o", "60000ミリ秒は 1m"]]},
  "te-s7-3-1": {"label": "7.3節 cd my-app", "panes": ["ターミナル"], "steps": [[0, "$", "cd my-app"], [0, "w", 250], [0, "$", "npm install iconv-lite"], [0, "w", 250], [0, "o", "added 2 packages, and audited 4 packages in 1s"]]},
  "te-s7-3-2": {"label": "7.3節 node sjis-try.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node sjis-try.mjs"], [0, "w", 250], [0, "o", "<Buffer 82 a0 41>"], [0, "o", "あA"], [0, "o", "<Buffer e3 81 82 41>"]]},
  "te-s7-3-3": {"label": "7.3節 node sjis-try.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node sjis-try.mjs"], [0, "w", 250], [0, "o", "（前の3行は同じ）"], [0, "o", "<Buffer 3f>"], [0, "o", "?"], [0, "o", "true false true"]]},
  "te-s7-3-4": {"label": "7.3節 node chars.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node chars.mjs"], [0, "w", 250], [0, "o", "6"], [0, "o", "[ '𠮷', 'の', '湯', '呑', 'み' ]"], [0, "o", "5"], [0, "o", "[ 'a', '～', 'b' ]"], [0, "o", "134071"], [0, "o", "20bb7"], [0, "o", "0061"]]},
  "te-s8-2-1": {"label": "8.2節 npx --yes semver@7 -r '^1.4.2' 1.4.1 1.4.2 1.9.0 2.0.0", "panes": ["ターミナル"], "steps": [[0, "$", "npx --yes semver@7 -r '^1.4.2' 1.4.1 1.4.2 1.9.0 2.0.0"], [0, "w", 250], [0, "o", "1.4.2"], [0, "o", "1.9.0"]]},
  "te-s8-2-2": {"label": "8.2節 npx --yes semver@7 -r '~1.4.2' 1.4.1 1.4.2 1.4.9 1.5.0", "panes": ["ターミナル"], "steps": [[0, "$", "npx --yes semver@7 -r '~1.4.2' 1.4.1 1.4.2 1.4.9 1.5.0"], [0, "w", 250], [0, "o", "1.4.2"], [0, "o", "1.4.9"]]},
  "te-s8-3-1": {"label": "8.3節 npx --yes semver@7 -r '^0.7.3' 0.7.3 0.7.9 0.8.0 1.0.0", "panes": ["ターミナル"], "steps": [[0, "$", "npx --yes semver@7 -r '^0.7.3' 0.7.3 0.7.9 0.8.0 1.0.0"], [0, "w", 250], [0, "o", "0.7.3"], [0, "o", "0.7.9"]]},
  "te-s8-3-2": {"label": "8.3節 npx --yes semver@7 -r '^1.2.3' 1.2.3 1.3.0-beta 1.3.0", "panes": ["ターミナル"], "steps": [[0, "$", "npx --yes semver@7 -r '^1.2.3' 1.2.3 1.3.0-beta 1.3.0"], [0, "w", 250], [0, "o", "1.2.3"], [0, "o", "1.3.0"]]},
  "te-s10-1-1": {"label": "10.1節 cd my-app", "panes": ["ターミナル"], "steps": [[0, "$", "cd my-app"], [0, "w", 250], [0, "$", "npm run hello"], [0, "w", 250], [0, "o", ""], [0, "o", "> my-app@1.0.0 prehello"], [0, "o", "> echo 準備します"], [0, "o", ""], [0, "o", "準備します"], [0, "o", ""], [0, "o", "> my-app@1.0.0 hello"], [0, "o", "> echo こんにちは && node app.mjs"], [0, "o", ""], [0, "o", "こんにちは"], [0, "o", "2日は 172800000 ミリ秒"], [0, "o", "60000ミリ秒は 1m"], [0, "$", "cd .."], [0, "w", 250]]},
  "te-s10-1-2": {"label": "10.1節 cd samples/scripts-demo", "panes": ["ターミナル"], "steps": [[0, "$", "cd samples/scripts-demo"], [0, "w", 250], [0, "$", "npm run build"], [0, "w", 250], [0, "o", "> scripts-demo@0.3.0 prebuild"], [0, "o", "> echo '[prebuild] build の前に自動で実行される'"], [0, "o", "[prebuild] build の前に自動で実行される"], [0, "o", "> scripts-demo@0.3.0 build"], [0, "o", "..."], [0, "$", "npm run args -- --name alice -v"], [0, "w", 250], [0, "n", "-- の後ろは、スクリプトにそのまま渡される"], [0, "o", "process.argv.slice(2): [ '--name', 'alice', '-v' ]"], [0, "$", "npm run path"], [0, "w", 250], [0, "o", "…/samples/scripts-demo/node_modules/.bin"], [0, "o", "…/samples/node_modules/.bin"], [0, "o", "…/ch14-modules-npm/node_modules/.bin"]]},
  "ex-ex1-1": {"label": "問題1 node cart-all.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node cart-all.mjs"], [0, "w", 250], [0, "o", "小計: 2,280円"], [0, "o", "税込: 2,508円"], [0, "o", "軽減税率なら: 2,462円"]]},
  "ex-ex1-2": {"label": "問題1 node cart-main.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node cart-main.mjs"], [0, "w", 250], [0, "o", "小計: 2,280円"], [0, "o", "..."], [0, "$", "node --test cart.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test cart-cjs.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test cart-cjs.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 cd scripts-practice", "panes": ["ターミナル"], "steps": [[0, "$", "cd scripts-practice"], [0, "w", 250], [0, "$", "npm start"], [0, "w", 250], [0, "o", ""], [0, "o", "> scripts-practice@1.0.0 start"], [0, "o", "> node hello.mjs"], [0, "o", ""], [0, "o", "こんにちは、world"], [0, "$", "cd .."], [0, "w", 250], [0, "$", "bash check-scripts.sh"], [0, "w", 250], [0, "o", "[OK] 1. npm start で、こんにちは、world"], [0, "o", "..."], [0, "o", "すべて成功しました"]]},
  "ex-ex5-1": {"label": "問題5 cd ..", "panes": ["ターミナル"], "steps": [[0, "$", "cd .."], [0, "w", 250], [0, "$", "bash check-convert.sh"], [0, "w", 250], [0, "o", "[OK] 1. to-utf8 が成功する（終了コード 0）"], [0, "o", "..."], [0, "o", "すべて成功しました"]]},
  "ex-ex5-2": {"label": "問題5 node convert.mjs to-utf8 data/items-sjis.csv out/items.csv", "panes": ["ターミナル"], "steps": [[0, "$", "node convert.mjs to-utf8 data/items-sjis.csv out/items.csv"], [0, "w", 250], [0, "o", "data/items-sjis.csv → out/items.csv（to-utf8）"], [0, "$", "cat out/items.csv"], [0, "w", 250], [0, "o", "品名,よみ,メモ"], [0, "o", "髙菜の漬物,たかなのつけもの,棚番号①"], [0, "o", "抹茶の羊羹,まっちゃのようかん,10～20日に入荷"], [0, "o", "白い茶碗,しろいちゃわん,"], [0, "$", "node convert.mjs to-sjis data/order-utf8.csv out/order.csv"], [0, "w", 250], [0, "o", "3行目 1文字目: 𠮷（U+20BB7）は Shift_JIS にできません"], [0, "$", "echo $?"], [0, "w", 250], [0, "o", "1"], [0, "$", "node convert.mjs to-sjis data/order-utf8-ok.csv out/order.csv"], [0, "w", 250], [0, "o", "data/order-utf8-ok.csv → out/order.csv（to-sjis）"]]},
  "ex-ex6-1": {"label": "問題6 node --test site.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test site.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex8-1": {"label": "問題8 node --test semver.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test semver.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 12"], [0, "o", "ℹ fail 0"]]},
  "ex-ex9-1": {"label": "問題9 cd ..", "panes": ["ターミナル"], "steps": [[0, "$", "cd .."], [0, "w", 250], [0, "$", "bash check-kana-lib.sh"], [0, "w", 250], [0, "o", "[OK] 1. npm test（自己参照の import・require・exports で隠す）がすべて通る"], [0, "o", "..."], [0, "o", "すべて成功しました"]]},
  "so-ex4-1": {"label": "問題4 node cycle-esm/main.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node cycle-esm/main.mjs"], [0, "w", 250], [0, "o", "b: 評価中。getB は function"], [0, "o", "a: 評価中。b = B の値 / getA() = ReferenceError: Cannot access 'a' before initialization"], [0, "o", "main: 始まり"], [0, "o", "main: A の値 B の値"], [0, "o", ""], [0, "$", "node cycle-cjs/main.cjs"], [0, "w", 250], [0, "o", "main: 始まり"], [0, "o", "b: 評価中。a のキー [] / a.getB は undefined"], [0, "o", "a: 評価中。b.b = B の値 / b.getA() = undefined"], [0, "o", "main: A の値 B の値"], [0, "o", "(node:4678) Warning: Accessing non-existent property 'getB' of module exports inside circular dependency"], [0, "o", "(Use `node --trace-warnings ...` to show where the warning was created)"], [0, "o", "(node:4678) Warning: Accessing non-existent property 'a' of module exports inside circular dependency"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  { id: 'module', term: 'モジュール', en: 'module', match: ['モジュール'], mark: false, ref: '#s1', refLabel: '1節',
    short: '「1つのファイル = 1つのまとまり」。中の名前はそのファイルの中だけで見え、export したものだけを外に見せる。' },
  { id: 'evaluate', term: '評価', en: 'evaluate', match: ['評価'], ref: '#s1', refLabel: '1節',
    short: 'モジュールの中のコードを実行して、export する値を作ること。何度 import しても1回だけ。' },
  { id: 'esm', term: 'ES Modules（ESM）', en: 'ECMAScript Modules', match: ['ES Modules', 'ESM'], mark: false, ref: '#s2', refLabel: '2節',
    short: '<code>import</code>・<code>export</code> を使う、JavaScript の言語の仕様で決められたモジュールの仕組み。' },
  { id: 'default', term: 'default export', en: 'default export', match: ['default export'], ref: '#s2-1', refLabel: '2.1節',
    short: '1つのモジュールに1つだけ決められる「代表の」export。<code>import 好きな名前 from …</code> と、<code>{ }</code> なしで受け取る。' },
  { id: 'live', term: 'ライブバインディング', en: 'live binding', match: ['ライブバインディング'], ref: '#s2-1', refLabel: '2.1節',
    short: 'import した名前が、値のコピーではなく、元のモジュールの変数を覗く「窓」になっていること。' },
  { id: 'import-meta', term: 'import.meta', en: 'import.meta', match: ['import.meta'], ref: '#s2-2', refLabel: '2.2節',
    short: 'そのモジュール自身についての情報。<code>url</code>・<code>filename</code>・<code>dirname</code>・<code>resolve()</code> など。' },
  { id: 'dynamic', term: '動的 import', en: 'dynamic import', match: ['動的 import'], ref: '#s2-3', refLabel: '2.3節',
    short: '<code>import(名前)</code> と関数のように呼んで、実行中にモジュールを読み込む書き方。Promise を返す。' },
  { id: 'tla', term: 'トップレベル await', en: 'top-level await', match: ['トップレベル await'], ref: '#s2-3', refLabel: '2.3節',
    short: 'ES Modules で、関数の外で <code>await</code> を使えること（第12章 4.3節）。' },
  { id: 'cjs', term: 'CommonJS（CJS）', en: 'CommonJS', match: ['CommonJS'], mark: false, ref: '#s3', refLabel: '3節',
    short: '<code>require()</code> と <code>module.exports</code> を使う、Node.js の古いモジュールの仕組み。' },
  { id: 'bundler', term: 'バンドラ', en: 'bundler', match: ['バンドラ'], ref: '#s3', refLabel: '3節',
    short: 'たくさんのファイルを、ブラウザ用の少ないファイルにまとめる道具（第8部の Vite など）。' },
  { id: 'strict', term: '厳格モード（strict モード）', en: 'strict mode', match: ['厳格モード', 'strict モード'], ref: '#s3', refLabel: '3節',
    short: '間違いやすい書き方をエラーにする、JavaScript の厳しいモード（第11章 1.1節）。' },
  { id: 'require-esm', term: 'require(esm)', en: 'require(esm)', match: ['require(esm)'], ref: '#s4-3', refLabel: '4.3節',
    short: 'CommonJS から、トップレベル await を使っていない ES Modules を <code>require</code> で読めること（Node.js 20.19・22.12 以降）。' },
  { id: 'specifier', term: '指定子', en: 'specifier', match: ['指定子'], ref: '#s5', refLabel: '5節',
    short: '<code>import x from \'名前\'</code> の「名前」の部分。相対パス・組み込み（<code>node:</code>）・パッケージ名の3種類。' },
  { id: 'node-modules', term: 'node_modules', en: 'node_modules', match: ['node_modules'], mark: false, ref: '#s5-2', refLabel: '5.2節',
    short: 'npm がパッケージを入れるフォルダ。プロジェクトのフォルダの中にできる。Git には入れない。' },
  { id: 'exports', term: 'exports と imports（package.json）', en: 'package exports / imports', match: [], mark: false, ref: '#s5-3', refLabel: '5.3節',
    short: '<code>exports</code> はパッケージを外から読むときの入り口、<code>imports</code> は自分の中だけで使う <code>#</code> で始まる別名。' },
  { id: 'linter', term: 'リンター', en: 'linter', match: ['リンター'], ref: '#s6', refLabel: '6節',
    short: 'ESLint のような、コードを読んで間違いやすい書き方を見つける道具。' },
  { id: 'registry', term: 'レジストリ', en: 'registry', match: ['レジストリ'], ref: '#s7-1', refLabel: '7.1節',
    short: 'パッケージを公開しておく場所。npm の既定は <code>https://registry.npmjs.org/</code>。' },
  { id: 'tarball', term: 'tarball', en: 'tarball', match: ['tarball'], ref: '#s7-1', refLabel: '7.1節',
    short: 'パッケージのファイルをまとめて圧縮した1つのファイル（<code>.tgz</code>）。' },
  { id: 'hash', term: 'ハッシュ（integrity）', en: 'integrity hash', match: ['ハッシュ'], ref: '#s7-1', refLabel: '7.1節',
    short: '中身から計算した値。1バイトでも違うと変わるので、ダウンロードしたものが記録と同じかを確かめられる。' },
  { id: 'hoist', term: '巻き上げ（hoisting）', en: 'hoisting', match: ['巻き上げ'], ref: '#s7-2', refLabel: '7.2節',
    short: '依存の依存も、できるだけ <code>node_modules</code> の一番上に平らに並べること。' },
  { id: 'semver', term: 'semver', en: 'Semantic Versioning', match: ['semver'], mark: false, ref: '#s8', refLabel: '8節',
    short: '<code>major.minor.patch</code> の3つの数で、変更の大きさを伝えるバージョンの付け方の決まり。' },
  { id: 'prerelease', term: 'プレリリース', en: 'pre-release', match: ['プレリリース'], ref: '#s8', refLabel: '8節',
    short: '正式版の前の版。<code>1.4.2-beta.1</code> のように <code>-</code> の後ろに書く。範囲で明示しないと入らない。' },
  { id: 'lockfile', term: 'ロックファイル', en: 'lockfile', match: ['ロックファイル', 'package-lock.json'], mark: false, ref: '#s9', refLabel: '9節',
    short: '実際に入れたバージョンを、依存の依存まで記録したファイル（<code>package-lock.json</code>）。Git に入れる。' },
  { id: 'ci', term: 'CI', en: 'Continuous Integration', match: ['CI'], ref: '#s9', refLabel: '9節',
    short: 'push するたびに、自動でテストなどを動かす仕組み（第11部の GitHub Actions など）。' },
  { id: 'npx', term: 'npx', en: 'npx', match: ['npx'], ref: '#s10-2', refLabel: '10.2節',
    short: '<code>node_modules/.bin</code> のコマンドを実行する。無ければレジストリからダウンロードして実行する（名前の打ち間違いに注意）。' },
  { id: 'root', term: 'root', en: 'root user', match: ['root'], ref: '#s11', refLabel: '11節',
    short: 'Mac（や Linux）の管理者のユーザー。何でも書き換えられる。<code>sudo</code> はこの権限でコマンドを実行する。' },
  { id: 'typosquat', term: 'typosquatting', en: 'typosquatting', match: ['typosquatting'], ref: '#s12-1', refLabel: '12.1節',
    short: '有名なパッケージに似た名前で、悪意のあるパッケージを公開すること。打ち間違いをねらう。' },
  { id: 'install-scripts', term: 'install スクリプト', en: 'install scripts', match: ['install スクリプト'], ref: '#s12-2', refLabel: '12.2節',
    short: '<code>npm install</code> の途中で実行される、パッケージの <code>preinstall</code>・<code>postinstall</code> などのコマンド。' },
  { id: 'audit', term: 'npm audit', en: 'npm audit', match: ['npm audit'], ref: '#s12-3', refLabel: '12.3節',
    short: '入れたパッケージに、知られている脆弱性が無いかを調べる npm のコマンド。' },
  { id: 'dependabot', term: 'Dependabot', en: 'Dependabot', match: ['Dependabot'], ref: '#later', refLabel: 'はじめに',
    short: '使っているパッケージの新しい版を知らせ、更新の PR を作ってくれる GitHub の機能（第11部）。' },
];

Course.init({ key: 'ch14', sims: SIMS, glossary: GLOSSARY });

/* ------------------------------------------------------------ 2〜3節 ライブバインディングとコピー */
(() => {
  if (!$('#bind-lab')) return;
  // 模型: モジュールの中の変数と、2通りの受け取り方
  let count = 0;
  const esmView = { get count() { return count; } };        // 窓（読むたびに元の変数を見る）
  let cjsExports = { count, getCount: () => count };        // その時点の値をコピーしたオブジェクト
  const draw = () => {
    $('#bind-real').textContent = count;
    $('#bind-esm').textContent = esmView.count;
    $('#bind-cjs').textContent = cjsExports.count;
    $('#bind-get').textContent = cjsExports.getCount();
    for (const id of ['#bind-real', '#bind-esm', '#bind-get']) { const el = $(id); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  };
  $('#bind-inc').addEventListener('click', () => { count++; draw(); });
  $('#bind-reset').addEventListener('click', () => { count = 0; cjsExports = { count, getCount: () => count }; draw(); });
  draw();
})();

/* ------------------------------------------------------------ 5.2 node_modules を探す */
(() => {
  if (!$('#nm-lab')) return;
  const DIRS = ['~/dev/part03/ch14-modules-npm/my-app/src', '~/dev/part03/ch14-modules-npm/my-app', '~/dev/part03/ch14-modules-npm', '~/dev/part03', '~/dev', '~', '/Users', '/'];
  let where = 1, run = 0;
  for (const b of $$('[data-nm]')) {
    b.addEventListener('click', () => { where = Number(b.dataset.nm); $$('[data-nm]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); go(); });
  }
  $('#nm-go').addEventListener('click', go);
  async function go() {
    const id = ++run;
    const list = $('#nm-list');
    list.innerHTML = '';
    $('#nm-out').textContent = '';
    for (let i = 0; i < DIRS.length; i++) {
      if (id !== run) return;
      const path = `${DIRS[i] === '/' ? '' : DIRS[i]}/node_modules/ms`;
      const found = i === where;
      const li = document.createElement('li');
      li.className = found ? 'hit' : 'miss';
      li.innerHTML = `<code>${esc(path)}</code><span>${found ? 'あった！' : '無い'}</span>`;
      list.append(li);
      await wait(reduceMotion ? 0 : 280);
      if (found) {
        $('#nm-out').innerHTML = `<b>${esc(DIRS[i])}/node_modules/ms を読む</b>この後、ms の <code>package.json</code> の <code>exports</code>（無ければ <code>main</code>）を見て、読むファイルを決めます（5.3節）。`;
        return;
      }
    }
    $('#nm-out').innerHTML = '<b class="bad">Error [ERR_MODULE_NOT_FOUND]: Cannot find package \'ms\'</b><code>/</code> まで探しても無かったので、エラーになります。<code>npm install ms</code> を、使うプロジェクトのフォルダで実行します。';
  }
})();

/* ------------------------------------------------------------ 5.3〜5.4 exports と imports */
(() => {
  if (!$('#ex-lab')) return;
  // samples/resolve の package.json と tiny-lib の package.json（本物と同じ中身）
  const APP_IMPORTS = { '#config': './src/config.mjs' };
  const TINY_EXPORTS = { '.': { import: './index.mjs', require: './index.cjs' }, './utils': './lib/utils.mjs', './package.json': './package.json' };
  const SPECS = ['tiny-lib', 'tiny-lib/utils', 'tiny-lib/package.json', '#config', 'node:fs', 'tiny-lib/lib/internal.mjs', 'tiny-lib/index.mjs', 'no-such-lib'];
  let how = 'import', spec = 'tiny-lib';
  const box = $('#ex-specs');
  for (const s of SPECS) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = s;
    b.addEventListener('click', () => { spec = s; draw(); });
    box.append(b);
  }
  for (const b of $$('[data-how]')) b.addEventListener('click', () => { how = b.dataset.how; $$('[data-how]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw(); });
  function resolve(s) {
    const steps = [];
    if (s.startsWith('node:')) { steps.push(['組み込みのモジュール（<code>node:</code> で始まる）', true]); return { steps, file: s }; }
    if (s.startsWith('#')) {
      steps.push(['<code>#</code> で始まるので、自分の <code>package.json</code>（samples/resolve）の <code>imports</code> を見る', true]);
      const t = APP_IMPORTS[s];
      if (!t) return { steps, err: 'ERR_PACKAGE_IMPORT_NOT_DEFINED' };
      steps.push([`<code>"${esc(s)}": "${esc(t)}"</code> がある`, true]);
      return { steps, file: `…/samples/resolve/${t.slice(2)}` };
    }
    const [name, ...rest] = s.split('/');
    steps.push([`パッケージ名は <code>${esc(name)}</code>。<code>node_modules/${esc(name)}</code> を上に向かって探す`, name === 'tiny-lib']);
    if (name !== 'tiny-lib') return { steps, err: 'ERR_MODULE_NOT_FOUND' };
    const sub = rest.length ? `./${rest.join('/')}` : '.';
    steps.push([`<code>…/samples/resolve/node_modules/tiny-lib</code> で見つかった。<code>package.json</code> の <code>exports</code> で <code>"${esc(sub)}"</code> を探す`, true]);
    const t = TINY_EXPORTS[sub];
    if (t === undefined) { steps.push([`<code>exports</code> に <code>"${esc(sub)}"</code> が無い（ファイルはあっても読めない）`, false]); return { steps, err: 'ERR_PACKAGE_PATH_NOT_EXPORTED' }; }
    let target = t;
    if (typeof t === 'object') {
      target = t[how];
      steps.push([`条件付き。今は <code>${how}</code> で読んでいるので <code>"${how}": "${esc(target)}"</code> を選ぶ`, true]);
    } else steps.push([`<code>"${esc(sub)}": "${esc(t)}"</code>`, true]);
    return { steps, file: `…/samples/resolve/node_modules/tiny-lib/${target.slice(2)}` };
  }
  function draw() {
    $$('.chip', box).forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === spec)));
    const r = resolve(spec);
    $('#ex-steps').innerHTML = r.steps.map(([t, ok]) => `<li class="${ok ? 'hit' : 'miss'}"><span>${t}</span></li>`).join('');
    $('#ex-out').innerHTML = r.err
      ? `<b class="bad">${esc(spec)} → ${r.err}</b>`
      : `<b>${esc(spec)} → ${esc(r.file)}</b>`;
  }
  draw();
})();

/* ------------------------------------------------------------ 8節 semver の範囲 */
// 練習問題8の模範解答（solutions/semver.mjs）を、そのまま埋め込んだもの（export を外しただけ）
const SemverLab = (() => {
// 参考: npm の semver パッケージと同じ範囲の書き方（||、ハイフン、x、省略、プレリリースの決まり）をすべて扱う版。
// 練習問題8 で作る小さな版（semver.mjs）を広げたもの。HTML 版の「範囲は、どのバージョンを受け入れるか」の実験室もこれを使う。
//
// 考え方: 範囲（"^1.2.3 || >=2.0.0-beta <3"）を、まず「比較の組（>=1.2.3 <2.0.0-0 など）」に直してから判定する。
//   範囲   = 組 || 組 || …        どれか1つの組を満たせばよい
//   組     = 比較 比較 …          組の中の比較を、すべて満たす必要がある
//   比較   = [演算子, バージョン]   （演算子は < <= > >= =）
//   "^1.2.3" は [['>=', '1.2.3'], ['<', '2.0.0-0', true]] になる。3つ目の true は「自分で足した境目」の印。
//   上の境目を 2.0.0 ではなく 2.0.0-0（2.0.0 のどのプレリリースよりも小さい）にするのは、2.0.0-beta を含めないため

const VERSION = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;

/** "1.2.3-beta.1+build" → { major: 1, minor: 2, patch: 3, prerelease: ['beta', 1] }。正しくなければ null */
function parse(version) {
  if (typeof version !== 'string') return null;
  const m = version.trim().match(VERSION);
  if (!m) return null;
  const prerelease = m[4] ? m[4].split('.').map((id) => (/^\d+$/.test(id) ? Number(id) : id)) : [];
  // 数字だけの識別子は、先頭に 0 を付けてはいけない（"01" はだめ）
  if (m[4] && m[4].split('.').some((id) => /^0\d+$/.test(id))) return null;
  return { major: Number(m[1]), minor: Number(m[2]), patch: Number(m[3]), prerelease };
}

/** a < b なら -1、同じなら 0、a > b なら 1。正しくないバージョンには TypeError */
function compare(a, b) {
  const x = typeof a === 'string' ? parse(a) : a;
  const y = typeof b === 'string' ? parse(b) : b;
  if (!x || !y) throw new TypeError(`正しいバージョンではありません: ${!x ? a : b}`);
  for (const key of ['major', 'minor', 'patch']) {
    if (x[key] !== y[key]) return x[key] < y[key] ? -1 : 1;
  }
  return comparePrerelease(x.prerelease, y.prerelease);
}

function comparePrerelease(a, b) {
  // プレリリースの無い方が大きい（1.0.0-beta < 1.0.0）
  if (a.length === 0 || b.length === 0) return a.length === b.length ? 0 : a.length === 0 ? 1 : -1;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] === undefined) return -1; // 短い方が小さい（alpha < alpha.1）
    if (b[i] === undefined) return 1;
    if (a[i] === b[i]) continue;
    const an = typeof a[i] === 'number';
    const bn = typeof b[i] === 'number';
    if (an && bn) return a[i] < b[i] ? -1 : 1; // 数字どうしは数として比べる（2 < 10）
    if (an !== bn) return an ? -1 : 1; // 数字は文字より小さい
    return a[i] < b[i] ? -1 : 1; // 文字どうしは ASCII の順
  }
  return 0;
}

// ---- 範囲を比較の組に直す ------------------------------------------------

const PARTIAL = /^v?(\d+|[xX*])(?:\.(\d+|[xX*]))?(?:\.(\d+|[xX*]))?(?:-([0-9A-Za-z.-]+))?$/;

/** "1.2" や "1.x" を { major: 1, minor: 2, patch: null, pre: '' } にする（null は「省略・ワイルドカード」） */
function partial(text) {
  const m = text.match(PARTIAL);
  if (!m) throw new TypeError(`範囲の書き方が正しくありません: ${text}`);
  const num = (s) => (s === undefined || /^[xX*]$/.test(s) ? null : Number(s));
  let [major, minor, patch] = [num(m[1]), num(m[2]), num(m[3])];
  // "1.x.3" のように、ワイルドカードの後ろの数字は意味が無いので、ワイルドカードとして扱う
  if (major === null) minor = patch = null;
  if (minor === null) patch = null;
  return { major, minor, patch, pre: m[4] ? `-${m[4]}` : '' };
}

const v = (major, minor, patch, pre = '') => `${major}.${minor}.${patch}${pre}`;

/** 1つの「比較のかたまり」（"^1.2"、">=1.0.0"、"1.x" など）を、比較の配列にする */
function desugar(token) {
  const m = token.match(/^(\^|~|>=|<=|>|<|=)?\s*(.+)$/);
  const op = m[1] ?? '';
  const p = partial(m[2]);
  const { major, minor, patch, pre } = p;

  if (major === null) return op === '<' || op === '>' ? [['<', '0.0.0-0', true]] : []; // "*" は何でもよい（< * と > * は何も満たさない）

  if (op === '^') {
    // 一番左の 0 でない数字を変えない範囲
    const lo = ['>=', v(major, minor ?? 0, patch ?? 0, pre)];
    if (major > 0 || minor === null) return [lo, ['<', v(major + 1, 0, 0, '-0'), true]];
    if (minor > 0 || patch === null) return [lo, ['<', v(0, minor + 1, 0, '-0'), true]];
    return [lo, ['<', v(0, 0, patch + 1, '-0'), true]];
  }
  if (op === '~') {
    const lo = ['>=', v(major, minor ?? 0, patch ?? 0, pre)];
    if (minor === null) return [lo, ['<', v(major + 1, 0, 0, '-0'), true]];
    return [lo, ['<', v(major, minor + 1, 0, '-0'), true]];
  }

  // 省略のある比較（"1.2"、">1"、"<=1.x"）
  if (minor === null || patch === null) {
    const lo = minor === null ? v(major, 0, 0) : v(major, minor, 0);
    const next = minor === null ? v(major + 1, 0, 0, '-0') : v(major, minor + 1, 0, '-0');
    switch (op) {
      case '':
      case '=':
        return [['>=', lo], ['<', next, true]];
      case '>':
        return [['>=', next, true]];
      case '>=':
        return [['>=', lo]];
      case '<':
        return [['<', `${lo}-0`, true]];
      case '<=':
        return [['<', next, true]];
    }
  }
  return [[op || '=', v(major, minor, patch, pre)]];
}

/** "1.2.3 - 2.3" の形（ハイフンの範囲）を、普通の比較に直す */
function desugarHyphen(from, to) {
  const lo = partial(from);
  const hi = partial(to);
  const result = [['>=', v(lo.major ?? 0, lo.minor ?? 0, lo.patch ?? 0, lo.pre)]];
  if (hi.major === null) return result;
  if (hi.minor === null) result.push(['<', v(hi.major + 1, 0, 0, '-0'), true]);
  else if (hi.patch === null) result.push(['<', v(hi.major, hi.minor + 1, 0, '-0'), true]);
  else result.push(['<=', v(hi.major, hi.minor, hi.patch, hi.pre)]);
  return result;
}

/** 範囲の文字列を、組の配列（組 = 比較の配列）にする */
function parseRange(range) {
  if (typeof range !== 'string') throw new TypeError('範囲は文字列で渡してください');
  return range.split('||').map((set) => {
    const text = set.trim().replace(/(\^|~|>=|<=|>|<|=)\s+/g, '$1'); // ">= 1.2.3" を ">=1.2.3" にする
    const hyphen = text.match(/^(\S+)\s+-\s+(\S+)$/);
    if (hyphen) return desugarHyphen(hyphen[1], hyphen[2]);
    return text === '' ? [] : text.split(/\s+/).flatMap(desugar);
  });
}

function test(version, [op, target]) {
  const c = compare(version, target);
  return { '<': c < 0, '<=': c <= 0, '>': c > 0, '>=': c >= 0, '=': c === 0 }[op];
}

/** version が range を満たすか */
function satisfies(version, range) {
  const ver = parse(version);
  if (!ver) return false;
  return parseRange(range).some((set) => {
    if (!set.every((comparator) => test(ver, comparator))) return false;
    if (ver.prerelease.length === 0) return true;
    // プレリリースのバージョンは、同じ組の中に「同じ major.minor.patch のプレリリース」が書かれているときだけ満たす。
    // ^1.2.3 を書いた人が、勝手に 1.9.0-beta（不安定かもしれない）を入れられないようにするための決まり
    return set.some(([, target, generated]) => {
      if (generated) return false; // 範囲を直すときに自分で足した "-0" は数えない
      const t = parse(target);
      return (
        t.prerelease.length > 0 &&
        t.major === ver.major &&
        t.minor === ver.minor &&
        t.patch === ver.patch
      );
    });
  });
}

/** versions のうち、range を満たす一番新しいもの（無ければ null）。npm install が選ぶバージョン */
function maxSatisfying(versions, range) {
  return versions.filter((ver) => satisfies(ver, range)).sort(compare).at(-1) ?? null;
}
return { parse, compare, parseRange, satisfies, maxSatisfying };
})();

(() => {
  const input = $('#sv-in');
  if (!input) return;
  const VERSIONS = ['0.0.3', '0.0.4', '0.7.3', '0.7.9', '0.8.0', '1.0.0', '1.2.3-beta.1', '1.2.3-beta.2', '1.2.3', '1.2.4-beta', '1.4.1', '1.4.2', '1.4.9', '1.5.0', '1.6.0', '1.9.9', '2.0.0-beta', '2.0.0'];
  function draw() {
    const range = input.value;
    let sets;
    try { sets = SemverLab.parseRange(range); } catch (err) {
      $('#sv-explain').innerHTML = `<span class="bad">${esc(err.message)}</span>`;
      $('#sv-versions').innerHTML = '';
      return;
    }
    const text = sets.map((set) => (set.length ? set.map(([op, t]) => `${op}${t}`).join(' ') : '（何でもよい）')).join('  ||  ');
    $('#sv-explain').innerHTML = `比較の組に直すと: <code>${esc(text)}</code>　→ 選ばれるのは <b>${esc(SemverLab.maxSatisfying(VERSIONS, range) ?? '（無し）')}</b>`;
    $('#sv-versions').innerHTML = VERSIONS.map((v) => {
      const ok = SemverLab.satisfies(v, range);
      return `<span class="sv-v ${ok ? 'ok' : 'no'}${v.includes('-') ? ' pre' : ''}">${ok ? '✓ ' : ''}${esc(v)}</span>`;
    }).join('');
  }
  input.addEventListener('input', draw);
  for (const b of $$('[data-sv]')) b.addEventListener('click', () => { input.value = b.dataset.sv; draw(); });
  draw();
})();
})();
