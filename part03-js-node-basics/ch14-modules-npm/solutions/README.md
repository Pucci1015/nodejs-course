# 第14章 練習問題の模範解答

問題は [../exercises/README.md](../exercises/README.md) にあります。

| ファイル・フォルダ | 内容 |
| --- | --- |
| [cart.mjs](cart.mjs)、[cart-main.mjs](cart-main.mjs) | 問題1: モジュールに分けた買い物かご |
| [cart.cjs](cart.cjs) | 問題2: CommonJS で書いた買い物かご |
| [scripts-practice/package.json](scripts-practice/package.json) | 問題3: scripts を書いた `package.json` |
| [convert.mjs](convert.mjs) | 問題5: iconv-lite で Shift_JIS（CP932）と UTF-8 を変換する CLI |
| [site.mjs](site.mjs) | 問題6: tldts でサイトを判定する |
| [semver.mjs](semver.mjs) | 問題8: `parse`・`compare`・`toComparators`・`satisfies`・`maxSatisfying` |
| [semver-full.mjs](semver-full.mjs) | 問題8 の参考: npm と同じ範囲の書き方（`\|\|`・ハイフン・x・省略・プレリリースの決まり）をすべて扱う版。HTML 版の実験室で使う |
| [kana-lib/](kana-lib/) | 問題9: `package.json` を整えた kana-lib |

模範解答は、`~/dev/part03/ch14-modules-npm/exercises` で次のように確かめられます。`convert.mjs` と `site.mjs` は、パッケージを入れた `packages` フォルダに、別の名前でコピーしてから確かめます（`solutions` フォルダには `node_modules` が無く、`import 'iconv-lite'` が見つからないため。本文5.2節）。

```sh
$ DIR=../solutions node --test cart.test.mjs
$ MODULE=../solutions/cart.cjs node --test cart-cjs.test.mjs
$ bash check-scripts.sh ../solutions/scripts-practice
$ cp ../solutions/convert.mjs packages/convert-answer.mjs
$ bash check-convert.sh convert-answer.mjs
$ cp ../solutions/site.mjs packages/site-answer.mjs
$ MODULE=./packages/site-answer.mjs node --test site.test.mjs
$ MODULE=../solutions/semver.mjs node --test semver.test.mjs
$ bash check-kana-lib.sh ../solutions/kana-lib
```

---

## 問題1 1つのファイルをモジュールに分ける

```js
// cart.mjs
export function subtotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

export function withTax(amount, rate = 0.1) {
  return Math.round(amount * (1 + rate));
}

export default function formatYen(n) {
  return `${n.toLocaleString('ja-JP')}円`;
}
```

```js
// cart-main.mjs
import formatYen, { subtotal, withTax } from './cart.mjs';

const items = [ ... ];  // cart-all.mjs と同じ
const sub = subtotal(items);
console.log('小計:', formatYen(sub));
...
```

- `cart.mjs` に `console.log` を残すと、import しただけで表示されてしまいます（テスト「読み込んだだけでは何も表示しない」）。部品のファイルには、関数の定義だけを書きます。
- `'./cart.mjs'` の `./` と `.mjs` は省略できません（本文2.1節）。`'cart.mjs'` と書くと、パッケージ名として `node_modules` を探してしまいます（本文5節）。
- default の名前は、import する側が自由に決められます（`import yen from './cart.mjs'` でも動きます）。名前付きの方は、export した名前と同じにする必要があります。

## 問題2 CommonJS で書き直す

```js
function subtotal(items) { ... }
function withTax(amount, rate = 0.1) { ... }
function formatYen(n) { ... }

module.exports = { subtotal, withTax, formatYen };
```

- ES Modules から `import { subtotal } from './cart.cjs'` のように名前付きで取れるのは、Node.js が `module.exports = { subtotal, withTax, formatYen }` という形を、**実行せずに**読み取れるからです（本文4.2節）。
- `exports = { subtotal }` と書くと、`require` しても空のオブジェクトになります。`exports` は `module.exports` を指す引数（変数）で、変数に別のものを入れても `module.exports` は変わらないからです（第11章8.1節の「参照」と同じ話です）。

## 問題3 npm scripts を書く

```json
"scripts": {
  "start": "node hello.mjs",
  "greet": "node hello.mjs alice",
  "pretest": "echo テストを始めます",
  "test": "node --test",
  "check": "npm test && npm start"
}
```

- `node --test` は、引数が無ければ、今のフォルダの下から `*.test.mjs` などのテストのファイルを探して実行します。
- `pretest` は、`npm test` の前に自動で実行されます。`npm run check` の中の `npm test` でも同じです。
- `npm test && npm start` の `&&` は、テストが失敗したら（終了コードが 0 以外なら）`npm start` を実行しません。CI（第11部）で「テストが通ったら次へ」とつなぐときの基本の形です。

## 問題4 循環する import を予想する

```
$ node cycle-esm/main.mjs
b: 評価中。getB は function
a: 評価中。b = B の値 / getA() = ReferenceError: Cannot access 'a' before initialization
main: 始まり
main: A の値 B の値

$ node cycle-cjs/main.cjs
main: 始まり
b: 評価中。a のキー [] / a.getB は undefined
a: 評価中。b.b = B の値 / b.getA() = undefined
main: A の値 B の値
(node:4678) Warning: Accessing non-existent property 'getB' of module exports inside circular dependency
(Use `node --trace-warnings ...` to show where the warning was created)
(node:4678) Warning: Accessing non-existent property 'a' of module exports inside circular dependency
```

1. ES Modules では、`import` の文がファイルのどこにあっても、ファイルの中のコードより**先に**、import するモジュールをすべて評価します。`main.mjs` は `a.mjs` を、`a.mjs` は `b.mjs` を import するので、評価の順は「`b.mjs` → `a.mjs` → `main.mjs`」です。`main.mjs` の `console.log('main: 始まり')` は最後です。（`b.mjs` は `a.mjs` を import していますが、`a.mjs` は既に「評価中」なので、もう一度は評価しません。）
2. ES Modules は、評価する前に、すべてのモジュールの export の「名前」を結び付けておきます（ライブバインディング）。`b.mjs` が評価される時点で、`a.mjs` はまだ1行も実行されていません。
   - `function getB() {}` は**関数の宣言**なので、巻き上げ（第11章2節）で、評価の前から使えます
   - `const a` は、宣言の行が実行されるまで TDZ（第11章2節）なので、`ReferenceError` になります
   - `export var a` にすると、`var` は巻き上げで `undefined` になっているので、エラーにならずに **`getA() = undefined`** と表示されます。エラーよりも気付きにくいので、かえって危険です
3. CommonJS の `require` は、呼んだ時点で同期的にファイルを実行します。`a.cjs` の1行目で `b.cjs` を require し、`b.cjs` の1行目で `a.cjs` を require すると、`a.cjs` は**実行の途中**（まだ1行目）なので、その時点の `module.exports`、つまり**空のオブジェクト**が返ります。ただし、返されたのは「後で中身が入るオブジェクトそのもの」なので、`a.cjs` の実行が終わった後（`main:` の行）では、`a.a` も `a.getB` も入っています。
4. 「循環している途中で、まだ入っていないプロパティを読んだ」という警告です。Node.js が、ありがちなバグを教えてくれています。
5. 一般的な直し方は、**お互いが使っている部分を、3つ目のモジュールに切り出す**ことです（`a` と `b` の両方が `c` を import し、`a` と `b` はお互いを import しない）。どうしても循環が残るときは、トップレベルで値を使わず、関数の中で（呼ばれたときに）使うようにします。

## 問題5 iconv-lite で Shift_JIS の CSV を変換する

### 5-1 インストールして調べる

1. `"iconv-lite": "^0.7.3"` のように書かれます（作成時の最新）。0.x なので、受け入れるのは `0.7.3` 以上 **`0.8.0` 未満**です（本文8.3節。一番左の 0 でない数字 `7` を変えない）。0.8.0 は「使い方が変わったかもしれない版」として扱われ、自動では入りません。
2. **safer-buffer** が入ります。`npm explain safer-buffer` は次のように表示します。「iconv-lite@0.7.3 が、`>= 2.1.2 < 3.0.0` の範囲で safer-buffer を必要としている」という意味です。iconv-lite の `package.json` の `dependencies` に書かれているので、npm がいっしょに入れました。

   ```
   safer-buffer@2.1.2
   node_modules/safer-buffer
     safer-buffer@">= 2.1.2 < 3.0.0" from iconv-lite@0.7.3
     node_modules/iconv-lite
       iconv-lite@"^0.7.3" from the root project
   ```

3. iconv-lite の `package.json` には `"type"` が無く、`"main": "./lib/index.js"` なので **CommonJS** です。ES Modules から CommonJS を import すると、default は `module.exports` そのものになるので、`import iconv from 'iconv-lite'` と書いて `iconv.encode` などを使えます（本文4.2節）。

### 5-2 convert.mjs

[convert.mjs](convert.mjs) を見てください。`toUtf8`・`toSjis` は、問題のヒント3の骨組みを埋めたものです。

```js
const REPLACE = { '〜': '～', '−': '－' };

function canEncode(ch) {
  const back = iconv.decode(iconv.encode(ch, ENCODING), ENCODING);
  return back === ch;
}

function toUtf8(buffer) {
  return iconv.decode(buffer, ENCODING).replaceAll('\r\n', '\n');
}

function toSjis(buffer) {
  let text = buffer.toString('utf8');
  if (text.startsWith('\uFEFF')) text = text.slice(1);
  const problems = [];
  const lines = text.replaceAll('\r\n', '\n').split('\n').map((line, i) => {
    const chars = Array.from(line, (ch) => REPLACE[ch] ?? ch);
    chars.forEach((ch, j) => {
      if (!canEncode(ch)) {
        const code = ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
        problems.push(`${i + 1}行目 ${j + 1}文字目: ${ch}（U+${code}）は Shift_JIS にできません`);
      }
    });
    return chars.join('');
  });
  if (problems.length > 0) {
    const err = new Error(problems.join('\n'));
    err.code = 'UNENCODABLE';
    throw err;
  }
  return iconv.encode(lines.join('\r\n'), ENCODING);
}
```

`data/order-utf8.csv` を `toSjis` に渡したときの動きを、1行ずつ追います（`\n` は改行）。

| 段階 | `text`・`lines` の中身 | 何が起きたか |
| --- | --- | --- |
| `toString('utf8')` | `'\uFEFF品名,数量,備考\n鉛筆,10〜20,− 5% 割引\n𠮷の湯呑み,3,\n'` | 先頭に BOM が付いている |
| BOM を取る | `'品名,数量,備考\n…'` | `startsWith('\uFEFF')` が `true` なので `slice(1)` |
| `split('\n')` | `['品名,数量,備考', '鉛筆,10〜20,− 5% 割引', '𠮷の湯呑み,3,', '']` | 最後の改行の後ろに、空の行 `''` が1つできる |
| 2行目の `Array.from` | `['鉛', '筆', ',', '1', '0', '～', …, '－', …]` | `〜` と `−` が置き換わった |
| 3行目の1文字目 | `'𠮷'` → `canEncode` が `false` | `problems` に「3行目 1文字目: …」が入る |
| 最後 | `problems.length` が 1 | エラーを投げる。ファイルは書かない |

つまずきやすい所です。

- **表せない文字の見つけ方**: iconv-lite は、表せない文字を `?`（0x3F）にします。元の CSV に本物の `?` があるかもしれないので、「出力に `?` があるか」では見分けられません（本文7.3節の `canEncode('?')` が `true`）。1文字ずつ「変換して、戻して、同じになるか」を確かめます
- **文字の数え方**: `line.length` や `line[i]` は UTF-16 の単位なので、`𠮷` が2つに数えられ、`𠮷` の後ろの文字の番号が1つずれます。`Array.from(line)` は文字ごとに分けるので、「1文字目」と正しく数えられます
- **改行**: いったん `\r\n` を `\n` にそろえてから分けます。そろえずに `split('\n')` すると、元が CRLF のファイルでは各行の最後に `\r` が残り、`join('\r\n')` で `\r\r\n` になります
- **最後の空の行**: `split` で最後に `''` ができますが、`join('\r\n')` で元どおり最後に改行が1つ付くので、そのままでかまいません
- **失敗したら書かない**: 全部を調べ終えてから投げます。`main` はエラーを受け取ったら `writeFile` まで進まないので、半分だけのファイルは残りません（書き込みの途中で失敗したときの対策は第15章で扱います）

`〜` の問題は、Mac（Unicode の WAVE DASH、U+301C）と Windows（CP932 の 0x8160 を FULLWIDTH TILDE、U+FF5E として扱う）で、**同じ見た目の文字に違う番号が付いている**ことから起きます。日本語の CSV をやり取りするシステムで、昔から何度も問題になってきました。同じ問題を持つ文字は、ほかに `‖`（→ `∥`）、`¢`（→ `￠`）、`£`（→ `￡`）、`¬`（→ `￢`）があります。本物の道具にするなら、`REPLACE` にこれらも足します。

### 5-3 npm ci

`npm ci` は、`node_modules` を消してから、`package-lock.json` に書かれた版を、そのまま入れます。`package.json` の範囲から新しい版を選び直すことはありません。`npm install` は、ロックファイルがあればそれを使いますが、`package.json` と合わなければロックファイルを書き換えます。「誰がいつ実行しても同じものが入る」のは `npm ci` の方です。

## 問題6 tldts でサイトを判定する

[site.mjs](site.mjs) を見てください。

1. オプション無しの `getDomain('alice.github.io')` は **`'github.io'`** を返します。Public Suffix List には、ICANN（ドメインを管理する団体）が決めた接尾辞（`com`、`co.jp` など）の部分と、会社などが自分で登録した **PRIVATE** の部分（`github.io`、`s3.amazonaws.com`、`blogspot.com` など）があり、tldts は既定では ICANN の部分だけを使います。ブラウザは PRIVATE の部分も使って Cookie やサイトを判断するので、ブラウザと同じ判定にするには **`allowPrivateDomains: true`** が必要です。
2. 第2部 第9章の `sameSite`（模範解答の `origin.mjs`）は、`kawasaki.jp` の決まりを知らないので、どちらも登録できるドメインを `kawasaki.jp` と判断し、**同じサイト**と答えます。tldts は、`*.kawasaki.jp`（その下はすべて公開の接尾辞）と、例外の `!city.kawasaki.jp` を知っているので、`www.city.kawasaki.jp` は `city.kawasaki.jp`、`www.kawasaki.jp` は `www.kawasaki.jp` を登録できるドメインとし、**別のサイト**と答えます。tldts が正しいです。
3. Public Suffix List は今も更新されています。古い版の tldts は、新しく追加された接尾辞（新しいホスティングサービスなど）を知らないので、**別の人のサイトを同じサイトと判断**し、Cookie やアクセスの制御で穴になります。`npm outdated` で新しい版があるかを調べ、更新します。GitHub の Dependabot のような、更新を知らせてくれる仕組み（第11部）も使えます。

## 問題7 依存関係を調べ、危険に気付く

作成時（npm 11.20）の結果です。npm の表示は変わることがあります。

**1. install スクリプト**

`npm install` の後、`POSTINSTALL-RAN.txt` が**できました**。つまり、`hello-postinstall` の `postinstall` は実行されました。npm は次の警告を出しました。

```
npm warn install-scripts 1 package has install scripts not yet covered by allowScripts:
npm warn install-scripts   hello-postinstall@1.0.0 (postinstall: node postinstall.cjs)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.
```

- `npm ci --ignore-scripts`: インストールは成功し、`POSTINSTALL-RAN.txt` は**できません**
- `npm ci --strict-allow-scripts`: 許可していない install スクリプトがあるので、`ESTRICTALLOWSCRIPTS` のエラーで**インストールが止まります**

つまり、執筆時点の npm の既定は「警告はするが、実行する」です。悪意のあるパッケージなら、警告が出た時点で、もう実行されています。

**2. 許可の記録**

`npm install-scripts ls` は、まだ許可も拒否もしていない install スクリプトを一覧にします。`approve` すると、`package.json` に次のような項目が足されます（キーの書き方は、パッケージの入手元によって変わります）。

```json
"allowScripts": {
  "file:../local/hello-postinstall": true
}
```

これを Git に入れると、「このプロジェクトでは、どのパッケージの install スクリプトを、誰が確かめて許したか」がチームで共有され、レビューの対象になります。CI で `--strict-allow-scripts` を使えば、誰かが知らないうちに install スクリプトのあるパッケージを足したときに、CI が止まって気付けます。

**3. 入れ子**

```
ch14-deps@1.0.0
├─┬ debug@4.4.3
│ └── ms@2.1.3
├── hello-postinstall@1.0.0 -> ./local/hello-postinstall
├── minimist@1.2.5
└── ms@2.0.0
```

自分の `package.json` は `ms@2.0.0` を、`debug@4` は `ms@^2.1.3` を求めています。1つの版では両方を満たせないので、npm は一番上の `node_modules/ms` に 2.0.0 を置き、`debug` 専用に `node_modules/debug/node_modules/ms` に 2.1.3 を置きます。`debug` の中の `require('ms')` は、`debug` のフォルダから上に探すので（本文5.2節）、先に自分の `node_modules` の 2.1.3 を見つけます。Python の venv では、1つの環境に同じパッケージの版は1つしか入れられないので、こうはできません。

**4. resolved と integrity**

`resolved` は、どこからダウンロードしたか（tarball の URL）、`integrity` は、その中身の SHA-512 のハッシュです。`npm ci` は、ダウンロードしたものが `integrity` と一致するかを確かめます。レジストリや通信の途中で中身が差し替えられても、ハッシュが合わないので気付けます。

**5. 脆弱性**

`npm audit` は、`minimist 1.0.0 - 1.2.5` に **critical**（最も深刻）な**プロトタイプ汚染**の脆弱性があると報告します。`npm audit fix` は、`package.json` の範囲の中でしか版を変えません。`"minimist": "1.2.5"` と版を1つに固定しているので、範囲の中に直った版がなく、直せません（`--force` なら範囲の外の 1.2.8 を入れますが、それが major の更新だと、使い方が変わっているかもしれません）。安全な直し方は、直った版を調べて（`npm view minimist versions`、変更履歴）、`npm install minimist@^1.2.8` のように自分で範囲を変え、テストしてからロックファイルごとコミットすることです。

**6. 食い違い**

```
npm error `npm ci` can only install packages when your package.json and package-lock.json or npm-shrinkwrap.json are in sync. Please update your lock file with `npm install` before continuing.
npm error
npm error Missing: kleur@4.1.5 from lock file
```

`npm ci` は、ロックファイルを書き換えずに**止まります**。CI でこうなれば、「`package.json` を変えたのにロックファイルをコミットし忘れた」ことにすぐ気付けます。もし CI で `npm install` を使っていたら、CI がその場で新しい版を選んでしまい、手元とは違うものでテストすることになります。

**7. 古さ**

```
Package   Current  Wanted  Latest  Location               Depended by
minimist    1.2.5   1.2.5   1.2.8  node_modules/minimist  deps
ms          2.0.0   2.0.0   2.1.3  node_modules/ms        deps
```

`Current` は今入っている版、`Wanted` は `package.json` の範囲の中で一番新しい版、`Latest` はレジストリの最新です。古いものがあると、終了コードは **1** になります（CI で「古いものがあれば知らせる」に使えます）。

**入れる前に確かめること**（例）

- 名前のつづりが正しいか（似た名前の別のパッケージではないか）
- npm のページとリポジトリが、本当にその作者・組織のものか
- 週ごとのダウンロード数、最後の更新日、未解決の issue
- 依存の数（`npm view パッケージ dependencies`）。入れると何個増えるか
- install スクリプトがあるか（`npm view パッケージ scripts`）。あれば、何をしているか
- ライセンスが、自分の使い方で問題ないか
- 本当にパッケージが必要か（数行で書けないか、Node.js の標準の機能で足りないか）

## 問題8 semver の判定を自分で作る

[semver.mjs](semver.mjs) を見てください。5つの関数は、問題の各段階のヒント3の骨組みを埋めたものです。ここでは、`satisfies('1.9.9', '^1.2.3')` を呼んだときに、5つの関数がどうつながって動くかを追います。

| 順番 | 呼ばれる関数 | 結果 | なぜ |
| --- | --- | --- | --- |
| 1 | `parse('1.9.9')` | `{ major: 1, minor: 9, patch: 9, prerelease: [] }` | 正しい形で、プレリリースが無いので先へ進む |
| 2 | `'^1.2.3'.trim().split(/\s+/)` | `['^1.2.3']` | 部品は1つ |
| 3 | `toComparators('^1.2.3')` | `[['>=', '1.2.3'], ['<', '2.0.0']]` | major が 1（0 より大きい）なので、上の境目は `2.0.0` |
| 4 | `compare('1.9.9', '1.2.3')` | `1` | 手順1で major は同じ（1 と 1）、手順2で minor が 9 > 2 |
| 5 | `OK['>='].includes(1)` | `true` | `>=` は `0` か `1` なら満たす |
| 6 | `compare('1.9.9', '2.0.0')` | `-1` | 手順1で major が 1 < 2 |
| 7 | `OK['<'].includes(-1)` | `true` | `<` は `-1` なら満たす |
| 8 | （ループが終わる） | `true` を返す | すべての比較を満たした |

つまずきやすい所です。

- **数字を文字として比べない**: `'10' < '9'` は `true` です（文字列は1文字目の `'1'` と `'9'` で決まる）。`parse` で `Number` にしてから比べるので、`compare('1.2.10', '1.2.9')` は正しく `1` になります
- **プレリリースは正式版より古い**: `1.0.0-rc.1` は「1.0.0 を出す前の試しの版」なので、`1.0.0` より古い（`-1`）です。番号を見ると `-rc.1` の分だけ長いので、新しく見えてしまいます
- **`^` の 0**: `^0.2.3` は `<0.3.0`、`^0.0.3` は `<0.0.4` です。「一番左の 0 でない数字を変えない」を、`if` の3つの場合に分けています（本文8.3節）
- **`match` の正規表現の `>=` と `>` の順**: `(>|>=)` の順に書くと、`>=1.2.3` で先に `>` が合い、残りが `=1.2.3` になって `parse` できず `TypeError` になります。長いほうを先に書きます
- **AND の途中でやめる**: 満たさない比較が1つ見つかれば、残りを調べるまでもなく `false` です

本物の semver（と、模範解答の [semver-full.mjs](semver-full.mjs)）は、この問題で扱わなかった次のものも扱います。

| 本物にあるもの | 例 | どう扱うか |
| --- | --- | --- |
| 省略と x | `^1.2`、`1.x`、`*` | 足りない数を 0 で補い、`1.x` は `>=1.0.0 <2.0.0-0` にする |
| または | `^1.2.3 \|\| ^2.0.0` | `\|\|` で分けた組のどれかを満たせばよい |
| プレリリースの決まり | `^1.2.3-beta.1` は `1.2.3-beta.2` を満たす | 範囲に同じ `major.minor.patch` のプレリリースが書かれているときだけ、プレリリースを満たす。上の境目は `2.0.0` ではなく `2.0.0-0`（`2.0.0` のどのプレリリースよりも小さい版）にする |

模範解答の [semver.mjs](semver.mjs) は、作成時に npm の semver パッケージ（7.8）と、この問題で扱う書き方の約2万5千通りの組み合わせで同じ結果になることを確かめました。**自分で作れることと、自分で作ったものを使うべきかは別**です。実際のアプリでは、たくさんの人が使い、テストされている semver パッケージを使います。

## 問題9 公開するパッケージの package.json を整える

[kana-lib/package.json](kana-lib/package.json) を見てください。

```json
"exports": {
  ".": "./src/index.mjs",
  "./romaji": "./src/romaji.mjs",
  "./package.json": "./package.json"
},
"imports": {
  "#table": "./src/internal/table.mjs"
},
"files": ["src/**/*.mjs"],
"engines": { "node": ">=22.12.0" },
```

- **`exports`** で、外から読める入り口を3つに限りました。これで `kana-lib/src/internal/table.mjs` は `ERR_PACKAGE_PATH_NOT_EXPORTED` になり、自己参照（`import 'kana-lib'`）も使えるようになります
- **`require('kana-lib')`** は、`exports` に `"require"` の条件を書かなくても動きます。`src/index.mjs` はトップレベル await を使っていないので、require(esm) で読めるからです。そのため `engines` で 22.12 以上に限っています（20.19 以降の 20.x でも動きますが、ここでは簡単にしています）
- **`imports`** の `#table` を、`src/index.mjs` と `src/romaji.mjs` で使います（`// 修正:` のコメント）
- **`files`** は、パッケージに入れるものの**許可リスト**です。`README.md`・`LICENSE`・`package.json` は、書かなくてもいつも入ります。`"src/"` と書くと `src/README.md` まで入ってしまうので、`"src/**/*.mjs"` にしています
- 元の `"main"` は消しました。`exports` があれば、Node.js は `main` を見ません（`exports` を知らない古い道具のために残すこともあります）

直す前の `npm pack --dry-run` には、`.env`・`notes/memo.md`・`test/kana.test.mjs` が入っていました。npm は、`.env` を**自動では除いてくれません**（`.git` や `node_modules` などは除きます）。`npm publish` していたら、トークンが世界中に公開されていました。

「考えてみよう」の答え: **`files`（許可リスト）の方が安全**です。`.npmignore`（拒否リスト）では、新しく作ったファイル（`.env.local`、`secret.json` など）を書き忘れると、そのまま公開されます。許可リストなら、書き忘れたファイルは「入らない」側に倒れます。公開する前に、いつも `npm pack --dry-run` で中身を確かめる習慣も付けてください。
