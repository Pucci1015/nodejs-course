# 第14章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part03/ch14-modules-npm/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part03/ch14-modules-npm/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | 1つのファイルをモジュールに分ける | [cart-all.mjs](cart-all.mjs)、[cart.mjs](cart.mjs)、[cart-main.mjs](cart-main.mjs)、[cart.test.mjs](cart.test.mjs) | 2 |
| 2 | 基本 | CommonJS で書き直す | [cart.cjs](cart.cjs)、[cart-cjs.test.mjs](cart-cjs.test.mjs) | 3, 4 |
| 3 | 基本 | npm scripts を書く | [scripts-practice/](scripts-practice/)、[check-scripts.sh](check-scripts.sh) | 6, 10 |
| 4 | 基本 | 循環する import を予想する（調べる問題） | [cycle-esm/](cycle-esm/)、[cycle-cjs/](cycle-cjs/) | 2, 3 |
| 5 | 応用 | iconv-lite で Shift_JIS の CSV を変換する | [packages/](packages/)（`convert.mjs`）、[check-convert.sh](check-convert.sh) | 4, 7.3, 8.3, 9 |
| 6 | 応用 | tldts でサイトを判定する（第2部 第9章の続き） | [packages/](packages/)（`site.mjs`）、[site.test.mjs](site.test.mjs) | 5, 7 |
| 7 | 応用 | 依存関係を調べ、危険に気付く（調べる問題） | [deps/](deps/) | 7, 9, 12 |
| 8 | 発展 | semver の判定を、5つの関数に分けて自分で作る | [semver.mjs](semver.mjs)、[semver.test.mjs](semver.test.mjs) | 8 |
| 9 | 発展 | 公開するパッケージの package.json を整える | [kana-lib/](kana-lib/)、[check-kana-lib.sh](check-kana-lib.sh) | 5, 6, 12 |

**発展**（8・9）は、少し長めの問題です。できなくても次の章に進んでかまいません。

- 問題5〜7 は `npm install` でパッケージをインターネットから入れるので、インターネットにつながっている必要があります。`npm install` は、`packages` や `deps` のフォルダの中に `node_modules` を作ります。`~/dev/part03` の中なので、教材のフォルダは汚れません。
- 確認スクリプトは、`bash check-○○.sh` のように `bash` を付けて動かします（第2部と同じです）。

## テストとヒントの使い方

関数を作る問題は、`node --test ○○.test.mjs` ですべてのテストが通れば完成です（第11章と同じです）。確認スクリプトの問題は、`bash check-○○.sh` で「すべて成功しました」と表示されれば完成です。

ヒントは3段になっている問題があります。**ヒント1**は使う関数と本文の節、**ヒント2**は手順、**ヒント3**は空所のあるコードの骨組みです。1から順に見て、分かった所で読むのをやめて書き始めてください（HTML 版では1つずつ開けます）。

---

## 基本

### 問題1 1つのファイルをモジュールに分ける

**目的**: 1つのファイルを、計算の部品（モジュール）と表示する所に分けます。`export` と `import` の基本の使い方です。

**作るもの**: `cart.mjs`（計算の関数 `subtotal`・`withTax`・`formatYen` を `cart-all.mjs` から移して export する）と `cart-main.mjs`（`cart.mjs` を import して表示する）

[cart-all.mjs](cart-all.mjs) は、買い物かごの合計を計算して表示するプログラムです。計算の関数（`subtotal`・`withTax`・`formatYen`）と、表示する所が、1つのファイルに書いてあります。

```sh
$ node cart-all.mjs
小計: 2,280円
税込: 2,508円
軽減税率なら: 2,462円
```

`cart-all.mjs` の中で使っている関数は、次のとおりです（このファイルは読むだけで、書き換えません）。

| 関数 | 何をするか | 例 → 結果 |
| --- | --- | --- |
| `subtotal(items)` | 商品の配列の `price × qty` を全部足す（`reduce`。第11章7節） | 上の3つの商品 → `2280` |
| `withTax(amount, rate = 0.1)` | 税込みの金額。`rate` を省くと 10%。`Math.round` で1円未満を四捨五入する | `withTax(2280)` → `2508`、`withTax(2280, 0.08)` → `2462` |
| `formatYen(n)` | 数を「3けたごとにカンマ + 円」の文字列にする。`n.toLocaleString('ja-JP')` は、数を日本の書き方の文字列にするメソッド | `formatYen(2280)` → `'2,280円'` |

これを、計算の部品と、表示する所の2つのファイルに分けてください（`cart-all.mjs` は変えません）。

- **[cart.mjs](cart.mjs)**: 3つの関数を移す。`subtotal` と `withTax` は**名前付き**で、`formatYen` は **default** で export する。このファイルを import しただけでは、何も表示しない
- **[cart-main.mjs](cart-main.mjs)**: `cart.mjs` から3つを import して、`cart-all.mjs` と同じ表示をする。計算の関数は、このファイルには書かない

```sh
$ node cart-main.mjs
小計: 2,280円
...
$ node --test cart.test.mjs
ℹ pass 5
ℹ fail 0
```

書く前は、5個のテストのうち4個が失敗します（「読み込んだだけでは何も表示しない」は、空のファイルでも通ります）。

ヒント1（使うもの）: 本文2.1節の `export function …`（名前付き）と `export default function …`（default）、`import`。`greet.mjs` と `use-greet.mjs` と同じ形です。

ヒント2（手順）:

- `cart-all.mjs` の3つの関数を `cart.mjs` に写し、`subtotal` と `withTax` の前に `export`、`formatYen` の前に `export default` を付ける
- `cart-all.mjs` の `const items = …` から最後までを `cart-main.mjs` に写し、先頭に import の1行を足す
- default と名前付きを一緒に import するときは、`import formatYen, { subtotal, withTax } from './cart.mjs';` と書きます（default の名前は `{ }` の外、名前付きは `{ }` の中）

ヒント3（骨組み）:

```js
// cart.mjs
export function subtotal(items) {
  /* cart-all.mjs と同じ */
}
export function withTax(amount, rate = 0.1) {
  /* cart-all.mjs と同じ */
}
/* ? */ function formatYen(n) {
  /* cart-all.mjs と同じ */
}
```

```js
// cart-main.mjs
import /* ? */ from './cart.mjs';

const items = [ /* cart-all.mjs と同じ */ ];
const sub = subtotal(items);
console.log('小計:', formatYen(sub));
/* 残りの2行 */
```

### 問題2 CommonJS で書き直す

**目的**: 同じ部品を CommonJS（`require`・`module.exports`）で書き、ESM との違いを確かめます。古いパッケージを読むときに必要になります。

**作るもの**: [cart.cjs](cart.cjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `subtotal(items)` | 関数 | 商品の値段と数から小計を出す（問題1と同じ） | しない |
| `withTax(amount, rate = 0.1)` | 関数 | 税込みの金額にする（問題1と同じ） | しない |
| `formatYen(n)` | 関数 | 金額を `1,234円` の形の文字にする（問題1と同じ） | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

問題1の `cart.mjs` と同じ3つの関数を、CommonJS で [cart.cjs](cart.cjs) に書いてください。

- 3つの関数を `module.exports = { subtotal, withTax, formatYen };` の形で外に見せる
- `require('./cart.cjs')` でも、ES Modules の `import cart from './cart.cjs'` でも、`import { subtotal } from './cart.cjs'` でも使える

```sh
$ node --test cart-cjs.test.mjs
ℹ pass 5
ℹ fail 0
```

書く前は、5個のテストのうち3個が失敗します。

ヒント1（使うもの）: 本文3節の `module.exports`。ES Modules から読んだときの動きは本文4.2節。

ヒント2（手順）: 関数の中身は問題1と同じです。違うのは、関数の前に `export` を書かず、ファイルの最後で `module.exports` にオブジェクトを入れることだけです。`{ subtotal, withTax, formatYen }` は `{ subtotal: subtotal, withTax: withTax, formatYen: formatYen }` の省略です（プロパティの名前と変数の名前が同じなら、片方を省ける書き方）。

ヒント3（骨組み）:

```js
function subtotal(items) { /* 問題1と同じ */ }
function withTax(amount, rate = 0.1) { /* 問題1と同じ */ }
function formatYen(n) { /* 問題1と同じ */ }

module.exports = /* ? */;
```

### 問題3 npm scripts を書く

**目的**: `package.json` の `scripts` に、テストやあいさつのコマンドを登録します。後の部の `npm run dev`・`npm test` が何をしているかが分かります。

**作るもの**: `scripts-practice/package.json` の `scripts`（`hello.mjs` とテストは完成しているので変えない）

[scripts-practice/](scripts-practice/) には、名前を受け取ってあいさつする `hello.mjs` と、そのテスト `hello.test.mjs` があります（どちらも完成しています）。`package.json` の `"scripts": {}` の中に、次の5つを書いてください。

| 名前 | 実行するコマンド | 打ち方 |
| --- | --- | --- |
| `start` | `node hello.mjs` | `npm start` |
| `greet` | `node hello.mjs alice` | `npm run greet` |
| `test` | `node --test` | `npm test` |
| `pretest` | `echo テストを始めます` | `npm test` の前に、自動で実行される |
| `check` | `npm test && npm start` | `npm run check` |

```sh
$ cd scripts-practice
$ npm start

> scripts-practice@1.0.0 start
> node hello.mjs

こんにちは、world
$ cd ..
$ bash check-scripts.sh
[OK] 1. npm start で、こんにちは、world
...
すべて成功しました
```

ヒント1（使うもの）: 本文6節の `scripts` と、本文10.1節（`npm run`、`pre` の付いた名前）。

ヒント2（手順）:

- `"scripts": { "start": "node hello.mjs", "greet": "..." }` のように、`"名前": "コマンド"` をカンマで区切って並べます。最後の項目の後ろには、カンマを付けません（JSON の決まり。付けると `npm` が `JSON.parse` のエラーで止まります）
- `echo 文字` は、文字を表示するコマンドです。`&&` は「前のコマンドが成功したら、次のコマンドを実行する」という意味です
- `npm run check` の中の `npm test` でも、`pretest` は自動で実行されます

ヒント3（骨組み）:

```json
{
  "scripts": {
    "start": "node hello.mjs",
    "greet": /* ? */,
    "test": /* ? */,
    "pretest": /* ? */,
    "check": /* ? */
  }
}
```

（JSON にはコメントを書けません。`/* ? */` の所を、`"…"` の文字列に置き換えてください。）

### 問題4 循環する import を予想する（調べる問題）

**目的**: `a` と `b` が互いに import するときに、何が起きるかを ESM と CommonJS で予想して確かめます。

**作るもの**: 問いの答え（予想と、確かめた結果）

`a` が `b` を import し、`b` が `a` を import する、という**循環**は、大きなプロジェクトでは知らないうちに起きます。[cycle-esm/](cycle-esm/) と [cycle-cjs/](cycle-cjs/) には、同じ形の循環を ES Modules と CommonJS で書いたものがあります。

それぞれのファイルを読んで、**実行する前に**表示される行を予想してください。その後で実行して確かめます。

```sh
$ node cycle-esm/main.mjs
$ node cycle-cjs/main.cjs
```

次の問いに答えてください。

1. ES Modules 版で、`main: 始まり` が最初に表示されないのはなぜか
2. ES Modules 版で、`b.mjs` の中の `getB` は使えるのに、`a` は使えない（`ReferenceError`）のはなぜか。`a.mjs` の `export const a` を `export var a` にしたら、何が表示されるか
3. CommonJS 版で、`b.cjs` が受け取った `a` は空のオブジェクトだった。なぜか。また、最後の `main:` の行では、なぜ正しい値が表示されるのか
4. CommonJS 版の最後に出る警告は、何を教えてくれているのか
5. 循環を無くすには、どう直せばよいか（一般的な方法を1つ）

答えるときの手がかりです。

| 問い | 手がかり |
| --- | --- |
| 1 | 本文2.1節「import はファイルの先頭に書いたのと同じ」。`main.mjs` → `a.mjs` → `b.mjs` の順に import をたどり、**一番奥から**評価されることを、表示の順番と比べる |
| 2 | 第11章2節の「巻き上げ」と「TDZ（宣言の行より前で使うと `ReferenceError`）」。`function` と `const` と `var` で、宣言の行より前に使ったときの動きが違う |
| 3 | 本文3節「`require` は、その場でファイルを実行して `module.exports` を返す」。`b.cjs` が `a.cjs` を require した時点で、`a.cjs` は何行目まで実行されているか |
| 4 | 警告の英語 `Accessing non-existent property 'getB' of module exports inside circular dependency` を、単語ごとに訳す（non-existent = 存在しない、property = プロパティ、circular dependency = 循環する依存） |
| 5 | `a` と `b` がお互いに使っている部分を、別のファイルに移したらどうなるか |

---

## 応用

### 問題5 iconv-lite で Shift_JIS の CSV を変換する

**目的**: npm のパッケージ（iconv-lite）を入れて使い、Shift_JIS と UTF-8 の CSV を変換する CLI を作ります。

**作るもの**: `packages/convert.mjs`（新しく作る CLI）に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `canEncode(ch)` | 関数 | 1文字を Shift_JIS に変換して読み戻し、元と同じに戻るか（表せない文字か）を調べる | しない |
| `toUtf8(buffer)` | 関数 | Shift_JIS のバイト列を UTF-8 のバイト列にする | しない |
| `toSjis(buffer)` | 関数 | UTF-8 のバイト列を Shift_JIS のバイト列にする（表せない文字があればエラー） | しない |
| `main()` | 関数 | 引数を読み、ファイルを変換して書き出し、終了コードを決める | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `canEncode`・`toUtf8`・`toSjis` は Promise ではありません（`iconv.decode`・`iconv.encode` は、その場で結果を返す）。`toSjis` は表せない文字があれば `Error` を**投げ**ます。`main()` は `async function` で、`await fs.readFile(…)`・`await fs.mkdir(…, { recursive: true })`・`await fs.writeFile(…)`（どれも **Promise**。`node:fs/promises`）を使い、ファイルの最後で `await main()` します。


Windows の Excel は、CSV を **Shift_JIS**（正確には CP932。本文7.3節）で読み書きします。Mac は UTF-8 です。そのまま渡すと文字化けするので、2つの文字コードを行き来する CLI `convert.mjs` を作ります。使う関数は、すべて本文7.3節で試したものです。

この問題は3つに分かれています。**5-1 調べる → 5-2 書く → 5-3 npm ci** の順に進めてください。

#### 5-1 インストールして調べる

```sh
$ cd packages
$ npm install iconv-lite
```

次の3つを、書いてあるコマンドの出力を見て答えてください。

| 問い | 見るもの | 手がかり |
| --- | --- | --- |
| 1. `package.json` の `dependencies` に何が書かれたか。その範囲は、どのバージョンまで受け入れるか | `cat package.json` | 本文8.3節の「0.x は特別」 |
| 2. `node_modules` には、iconv-lite のほかに何が入ったか。それはなぜか | `ls node_modules` と `npm explain safer-buffer`（そのパッケージを、だれが必要としているかを表示する） | 本文7.1節の「依存するパッケージも、同じように選ぶ」 |
| 3. iconv-lite は ES Modules か CommonJS か。それでも `import iconv from 'iconv-lite'` と書けるのはなぜか | `cat node_modules/iconv-lite/package.json` の `"type"` と `"main"` の行 | 本文4.1節（`"type"` が無いと CommonJS）と4.2節 |

#### 5-2 convert.mjs を書く

[packages/convert.mjs](packages/convert.mjs) の、**`toUtf8` と `toSjis` の2つの関数の中だけ**を書きます。コマンドの引数を読む所、ファイルを読み書きする所（`main`）は、もう書いてあります。

**できあがったときの使い方**（`packages` フォルダで動かす）:

| コマンド | 何をするか | 成功したとき | 失敗したとき |
| --- | --- | --- | --- |
| `node convert.mjs to-utf8 入力 出力` | Shift_JIS の CSV を UTF-8 にする | 出力のファイルを作る。終了コード 0 | — |
| `node convert.mjs to-sjis 入力 出力` | UTF-8 の CSV を Shift_JIS にする | 出力のファイルを作る。終了コード 0 | Shift_JIS にできない文字があれば、標準エラー出力にその場所を書き、終了コード 1。出力のファイルは作らない |
| それ以外（`to-xxx` など） | 使い方を表示する（書いてある） | — | 終了コード 2 |

出力先のフォルダ（`out/` など）が無ければ作る所も、`main` に書いてあります。

**関数 `toUtf8(buffer)`**

| 項目 | 内容 |
| --- | --- |
| 引数 `buffer` | 入力のファイルを読んだ Buffer（Shift_JIS のバイトの並び。改行は CRLF = `\r\n`） |
| 戻り値 | 文字列。改行はすべて LF（`\n`）にする |
| 投げるエラー | なし |

例（`data/items-sjis.csv`。改行を `\r\n` と書いて見せています）:

| 入力（バイトを Shift_JIS として読んだもの） | 戻り値 |
| --- | --- |
| `品名,よみ,メモ\r\n髙菜の漬物,…,棚番号①\r\n…` | `'品名,よみ,メモ\n髙菜の漬物,…,棚番号①\n…'` |

**関数 `toSjis(buffer)`**

| 項目 | 内容 |
| --- | --- |
| 引数 `buffer` | 入力のファイルを読んだ Buffer（UTF-8 のバイトの並び。先頭に BOM があることがある。改行は LF か CRLF） |
| 戻り値 | Shift_JIS（`'cp932'`）のバイトの並び（Buffer）。改行はすべて CRLF（`\r\n`）にする |
| 投げるエラー | Shift_JIS にできない文字が1つでもあれば、下の形のエラーを投げる |

`toSjis` は、次の順に処理します。

1. Buffer を UTF-8 の文字列にする
2. 先頭に **BOM**（`'﻿'`。「このファイルは UTF-8 です」という目に見えない印。Mac の Numbers などが付ける）があれば取る
3. 行に分ける（`\r\n` も `\n` も行の区切りとして扱う）
4. 次の2つの文字を置き換える（Mac で打つと出る文字を、Windows で同じ見た目になる文字に）

   | 元の文字 | 置き換える文字 |
   | --- | --- |
   | `〜`（U+301C） | `～`（U+FF5E） |
   | `−`（U+2212） | `－`（U+FF0D） |

5. 置き換えた後の1文字ずつについて、Shift_JIS にできるかを調べる（本文7.3節の `canEncode`）
6. できない文字が1つも無ければ、行を `\r\n` でつないで、`iconv.encode(…, 'cp932')` の結果を返す

**エラーのメッセージ**: できない文字が見つかったら、**全部**を、1つにつき1行で、見つけた順（上の行から、行の中は左から）に書きます。形は一字一句この通りです。

```
3行目 1文字目: 𠮷（U+20BB7）は Shift_JIS にできません
```

- 「3行目」: 1から数える。BOM を取った後のテキストで数える
- 「1文字目」: 1から数える。`Array.from` で分けた文字で数える（`𠮷` も1文字）
- 「U+20BB7」: コードポイントを16進数の大文字で、4桁に足りなければ左を 0 で埋める（本文7.3節。`a` なら `U+0061`）
- 2つ以上あるときは、行を `\n` でつないだ1つの文字列にする

エラーは、次の形で投げます。`main` が `err.code` が `'UNENCODABLE'` のエラーだけを受け取り、`err.message` を標準エラー出力に書いて終了コード 1 にします（もう書いてあります）。

```js
const err = new Error(メッセージ); // メッセージは、上の行を \n でつないだ文字列
err.code = 'UNENCODABLE';           // main が見分けるための印。Error のオブジェクトにも、好きなプロパティを足せる
throw err;
```

**考えなくてよいこと**（テストもしません）:

- 入力のファイルが無いとき（`main` が例外で終わってかまいません）
- CSV の `"` やカンマの意味。行と文字だけを見ればよく、列に分ける必要はありません
- 上の表の2つ以外の置き換え
- 出力のファイルがもうあるとき（上書きしてかまいません）

**確かめ方**: `exercises` フォルダに戻って、確認スクリプトを動かします。書く前は 9 個のうち **6 個**が失敗します。

```sh
$ cd ..
$ bash check-convert.sh
[OK] 1. to-utf8 が成功する（終了コード 0）
...
すべて成功しました
```

`packages` フォルダで、自分で動かして確かめることもできます。

```sh
$ node convert.mjs to-utf8 data/items-sjis.csv out/items.csv
data/items-sjis.csv → out/items.csv（to-utf8）
$ cat out/items.csv
品名,よみ,メモ
髙菜の漬物,たかなのつけもの,棚番号①
抹茶の羊羹,まっちゃのようかん,10～20日に入荷
白い茶碗,しろいちゃわん,
$ node convert.mjs to-sjis data/order-utf8.csv out/order.csv
3行目 1文字目: 𠮷（U+20BB7）は Shift_JIS にできません
$ echo $?
1
$ node convert.mjs to-sjis data/order-utf8-ok.csv out/order.csv
data/order-utf8-ok.csv → out/order.csv（to-sjis）
```

ヒント1（使うもの）: 上から順に、本文7.3節で試した次のものを使います。

- 文字コードを変える: `iconv.decode(buffer, 'cp932')`・`iconv.encode(文字列, 'cp932')`。ファイルの先頭で `import iconv from 'iconv-lite';`
- Buffer を UTF-8 の文字列にする: `buffer.toString('utf8')`（`Buffer.from(文字列, 'utf8')` の逆）
- 改行をそろえる: `文字列.replaceAll('\r\n', '\n')`（第11章10.5節）。行に分ける: `文字列.split('\n')`。つなぐ: `配列.join('\r\n')`
- BOM: `text.startsWith('﻿')`（その文字で始まるか）、`text.slice(1)`（1文字目を除いた残り）
- 1文字ずつ: `Array.from(line, (ch) => …)`（本文7.3節）
- 置き換え: `const REPLACE = { '〜': '～', '−': '－' };` のように「元の文字 → 置き換える文字」のオブジェクトを作り、`REPLACE[ch] ?? ch`（表に無い文字は `undefined` になるので、`??` でそのままの文字にする。第11章）
- できるか調べる: 本文7.3節の `canEncode` をそのまま写す
- 番号: `ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')`

ヒント2（手順）: `toSjis` は、次のように進めると書きやすくなります。

- 最初に `const problems = [];` を作り、見つけたメッセージを `problems.push(…)` で足していく。最後に `problems.length > 0` ならエラーを投げる
- 行の番号と文字の番号が要るので、`lines.map((line, i) => …)` と `chars.forEach((ch, j) => …)` のように、2つ目の引数の番号（0 から）を使う。メッセージには `i + 1`・`j + 1` を書く
- 「`\r\n` を `\n` にそろえてから `split('\n')`」の順にすると、元の改行が CRLF でも LF でも同じに扱えます。そろえずに CRLF にすると、元が CRLF のファイルは `\r\r\n` になってしまいます
- 全部の行を調べ終えてからエラーを投げる（1つ目で投げると「全部を書く」になりません）

ヒント3（骨組み）: 空いている所（`/* ? */` と `/* 説明 */`）を埋めてください。`canEncode` は本文7.3節のものを、`toSjis` の上に写しておきます。

```js
function toUtf8(buffer) {
  return iconv.decode(buffer, 'cp932').replaceAll(/* ? */, /* ? */);
}

const REPLACE = { '〜': '～', '−': '－' };

function toSjis(buffer) {
  let text = buffer.toString('utf8');
  if (/* BOM で始まる */) text = /* ? */;
  const problems = [];
  const lines = text.replaceAll('\r\n', '\n').split('\n').map((line, i) => {
    const chars = Array.from(line, (ch) => /* REPLACE を使って置き換えた文字 */);
    chars.forEach((ch, j) => {
      if (!canEncode(ch)) {
        const code = /* 16進数の大文字4桁 */;
        problems.push(`${i + 1}行目 ${j + 1}文字目: ${ch}（U+${code}）は Shift_JIS にできません`);
      }
    });
    return chars.join('');
  });
  if (problems.length > 0) {
    /* err.code が 'UNENCODABLE' のエラーを投げる */
  }
  return iconv.encode(/* 行を CRLF でつなぐ */, 'cp932');
}
```

#### 5-3 npm ci で作り直す

`packages` フォルダで、`package-lock.json` を残したまま `node_modules` を消し、`npm ci` で作り直してください。

```sh
$ rm -rf node_modules     # -r はフォルダを中身ごと、-f は確認せずに消す。打つ前に pwd で packages にいることを確かめる
$ npm ci
```

`npm ci` が何を見て、何を入れたかを、本文9節の表の言葉で、`npm install` との違いとして2〜3文で説明してください。

### 問題6 tldts でサイトを判定する

**目的**: 第2部 第9章で自分で作った `sameSite` を、Public Suffix List を持つパッケージ（tldts）で作り直します。

**作るもの**: [packages/site.mjs](packages/site.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `registrableDomain(url)` | 関数 | URL から、登録できるドメインを返す | する |
| `sameSite(a, b)` | 関数 | 2つの URL が同じサイトかを返す | する |

第2部 第9章の練習問題6では、Public Suffix List のごく一部を自分で持って `sameSite` を作りました。そのとき「実際のアプリでは、一覧を更新し続けているライブラリを使う」と書きました。ここでは、そのライブラリ **tldts** を使います。

問題5と同じ [packages/](packages/) フォルダに入れます。

```sh
$ cd packages
$ npm install tldts
$ cd ..
```

[packages/site.mjs](packages/site.mjs) の2つの関数を、tldts を使って完成させてください。

**使うもの**: この問題で初めて使う関数です。`node -p` で試せます（`packages` フォルダで。`-p` は式を1つ評価して表示する。第1部 第2章）。

| 書き方 | 何をするか | 例 → 結果 |
| --- | --- | --- |
| `import { getDomain } from 'tldts';` | tldts から `getDomain` を名前付きで読む | — |
| `getDomain(ホスト名)` | ホスト名の**登録できるドメイン**（お金を払って登録する単位。`www.example.co.jp` なら `example.co.jp`）を返す。IP アドレスや `localhost` には登録できるドメインが無いので `null` | `getDomain('www.example.com')` → `'example.com'`、`getDomain('127.0.0.1')` → `null` |
| `getDomain(ホスト名, { allowPrivateDomains: true })` | 会社が自分で登録した接尾辞（`github.io` など。問い1で調べる）も、`.com` と同じ扱いにする | `getDomain('alice.github.io')` → `'github.io'`、オプション付きなら → `'alice.github.io'` |
| `new URL(文字列).hostname` | URL のホスト名（小文字にそろう。ポートは含まない）。IPv6 は `[` `]` 付き。URL として読めなければ `TypeError` を投げる（第2部 第9章） | `new URL('https://EXAMPLE.org').hostname` → `'example.org'`、`new URL('http://[::1]:3000/').hostname` → `'[::1]'` |
| `new URL(文字列).protocol` | スキーム（`:` 付き） | `new URL('https://a.example.com').protocol` → `'https:'` |

**関数 `registrableDomain(url)`**

| 項目 | 内容 |
| --- | --- |
| 引数 `url` | URL の文字列 |
| 戻り値 | 登録できるドメインの文字列。登録できるドメインが無いもの（IP アドレス・`localhost`）は、ホスト名そのもの。IPv6 は `[` `]` を外す |
| エラー | URL として読めなければ `TypeError`（`new URL` が投げるものをそのまま外に出せばよい） |

| 呼び出し | 戻り値 |
| --- | --- |
| `registrableDomain('https://shop.example.co.jp:8443/')` | `'example.co.jp'` |
| `registrableDomain('https://alice.github.io/')` | `'alice.github.io'`（`github.io` は「会社が登録した接尾辞」なので、`alice.github.io` が1つのサイト） |
| `registrableDomain('http://[::1]:3000/')` | `'::1'` |
| `registrableDomain('http://localhost:5010/')` | `'localhost'` |
| `registrableDomain('example.com')` | `TypeError`（`https://` が無いので URL として読めない） |

**関数 `sameSite(a, b)`**

| 項目 | 内容 |
| --- | --- |
| 引数 `a`・`b` | URL の文字列 |
| 戻り値 | スキーム（`protocol`）が同じで、`registrableDomain` も同じなら `true`。ポートとサブドメインの違いは見ない |

| 呼び出し | 戻り値 |
| --- | --- |
| `sameSite('https://a.example.com', 'https://b.example.com:8443/x')` | `true` |
| `sameSite('http://example.com', 'https://example.com')` | `false`（スキームが違う） |
| `sameSite('https://alice.github.io/', 'https://bob.github.io/')` | `false` |

ヒント1（使うもの）: 上の表の `new URL(…).hostname`・`.protocol`、`getDomain(…, { allowPrivateDomains: true })`、`??`（`null` のときに別の値を使う。第11章6.3節）、`replace`（第11章10.5節）。

ヒント2（手順）:

- `registrableDomain`: `new URL(url)` からホスト名を取り出す → `[` と `]` を外す（`hostname.replace(/^\[|\]$/g, '')`。`^\[` は先頭の `[`、`\]$` は最後の `]`、`g` で両方）→ `getDomain` に渡す → `null` ならホスト名を返す
- `sameSite`: 2つの URL の `protocol` を比べ、`registrableDomain` どうしも比べ、両方同じなら `true`

ヒント3（骨組み）:

```js
import { getDomain } from 'tldts';

export function registrableDomain(url) {
  const { hostname } = new URL(url);
  const host = hostname.replace(/^\[|\]$/g, '');
  return getDomain(host, /* ? */) ?? /* ? */;
}

export function sameSite(a, b) {
  return new URL(a).protocol === /* ? */ && registrableDomain(a) === /* ? */;
}
```

テストは、この `exercises` フォルダで実行します。テストは `packages/site.mjs` を読み込みます。

```sh
$ node --test site.test.mjs
ℹ pass 6
ℹ fail 0
```

書く前は、6個のテストがすべて失敗します。

`site.mjs` の中の `import ... from 'tldts'` は、テストのファイルの場所（`exercises`）ではなく、`site.mjs` のある `packages` から `node_modules` を探します（本文5.2節）。

できたら、次の問いに答えてください。

1. tldts の `getDomain('alice.github.io')` を、オプション無しで呼ぶと何が返るか。テストの「github.io」の項目を通すには何が必要だったか。その違いは、Public Suffix List のどの部分の違いか（手がかり: https://publicsuffix.org/list/public_suffix_list.dat をブラウザで開き、`⌘ + F` で `===BEGIN PRIVATE DOMAINS===` と `github.io` を探す。その行より上と下で、何が違うか）
2. 第2部 第9章の練習問題6で自分で作った `sameSite`（Public Suffix List のごく一部だけを持つもの）は、`https://www.city.kawasaki.jp` と `https://www.kawasaki.jp` をどう判定しそうか。tldts ではどうか。どちらが正しいか（手がかり: 上の一覧で `kawasaki.jp` を探すと、`*.kawasaki.jp`（その下の名前は、すべて接尾辞）と `!city.kawasaki.jp`（ただし city は例外）の2行がある。`node -p "require('tldts').getDomain('www.city.kawasaki.jp')"` でも確かめる）
3. tldts のバージョンを上げずに1年使い続けると、どんな問題が起きうるか。それに気付くには、どのコマンドを使うか（手がかり: Public Suffix List は今も行が増え続けている。本文12.3節と、問題7の `npm outdated`）

### 問題7 依存関係を調べ、危険に気付く（調べる問題）

**目的**: `npm install` する前に `package.json` と中身を読み、危険な依存パッケージ（install scripts など）に気付けるようにします。

**作るもの**: 問いの答え（見つけた問題と、その理由）

[deps/](deps/) の `package.json` には、わざと問題のある依存パッケージを入れてあります。**`npm install` する前に** `package.json` と `local/hello-postinstall/` の中身を読んでから、インストールしてください。

```sh
$ cd deps
$ cat package.json local/hello-postinstall/package.json local/hello-postinstall/postinstall.cjs     # cat はファイルの中身を表示する
$ npm install
```

次の問いに、コマンドの出力を根拠にして答えてください。

1. **install スクリプト**: `npm install` の後、フォルダに `POSTINSTALL-RAN.txt` はできたか。npm はどんな警告を出したか。`node_modules` と `POSTINSTALL-RAN.txt` を消して、`npm ci --ignore-scripts` と `npm ci --strict-allow-scripts` でそれぞれ試すと、どうなるか
2. **許可の記録**: `npm install-scripts ls` で何が表示されるか。`npm install-scripts approve hello-postinstall` を実行すると、`package.json` はどう変わるか。チームで開発するとき、この記録を Git に入れる意味は何か
3. **入れ子**: `npm ls --all` を実行する。`ms` が2つの版で入っているのはなぜか。それぞれ `node_modules` のどこにあるか（`npm explain ms`）
4. **ロックファイル**: `package-lock.json` の `node_modules/ms` の項目にある `resolved` と `integrity` は何のためにあるか
5. **脆弱性**: `npm audit` は何を報告するか。`npm audit fix`（`--force` なし）で直らないのはなぜか。どう直すのが安全か
6. **食い違い**: `package.json` の `dependencies` に `"kleur": "^4.1.0"` を手で書き足し、`npm install` をせずに `npm ci` を実行すると、どうなるか。それが CI で役に立つのはなぜか（試した後、書き足した行は消してください）
7. **古さ**: `npm outdated` は何を表示するか。終了コードは何か（`echo $?`）

答えるときの手がかりです。

| 問い | 手がかり |
| --- | --- |
| 1 | 本文12.2節（install スクリプトは、入れたときに自動で動くプログラム）。`ls` で `POSTINSTALL-RAN.txt` があるかを見る。`--ignore-scripts` は「スクリプトを動かさない」、`--strict-allow-scripts` は「許可していないスクリプトがあればエラーで止める」 |
| 2 | `npm install-scripts approve` の後で `cat package.json` し、増えた項目を探す。チームの全員が同じ許可で `npm ci` できるかを考える |
| 3 | 本文7.2節の「入れ子」。`npm explain ms` の出力の `from` の行が、だれがどの範囲で `ms` を必要としているかを表す |
| 4 | 本文9節の `resolved`（どこから取ったか）と `integrity`（中身のハッシュ） |
| 5 | `npm audit fix` は、`package.json` に書いた範囲の中でしか版を変えません。`"minimist": "1.2.5"` は範囲か、ちょうどその版か（本文8.1節の表の1行目）。直った版は `npm view minimist versions` で調べられる |
| 6 | 本文9節の表の `npm ci` の行（「食い違っていたらエラーで止まる」） |
| 7 | `npm outdated` の表の `Current`（今入っている版）・`Wanted`（範囲の中で一番新しい版）・`Latest`（一番新しい版）の列。終了コードは、古いものがあると 1 |

最後に、自分がこれから npm でパッケージを入れるときに「入れる前に確かめること」を、5つ以上の箇条書きにまとめてください。

---

## 発展

### 問題8 semver の判定を自分で作る

**目的**: npm がバージョンの範囲（`^1.2.3` など）を満たす版を選ぶ仕組みを、5つの小さな関数に分けて自分で作ります。

**作るもの**: [semver.mjs](semver.mjs) に、次の6個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `parse(version)` | 関数 | `'1.2.3-beta.1'` のような文字列を、数と prerelease のオブジェクトにする | する |
| `cmp(x, y)` | 関数 | 2つの値を比べて -1・0・1 を返す小さな関数（数どうし・文字列どうしのどちらにも使える）。`compare` の中で何度も使うのでまとめる | しない |
| `compare(a, b)` | 関数 | 2つのバージョンの大小を -1・0・1 で返す | する |
| `toComparators(part)` | 関数 | `^1.2.3` などの範囲の1つを、`>=`・`<` の比べ方の配列にする | する |
| `satisfies(version, range)` | 関数 | バージョンが範囲を満たすかを返す | する |
| `maxSatisfying(versions, range)` | 関数 | 範囲を満たす中でいちばん大きいバージョンを返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

npm は、`package.json` の範囲（`^1.2.3` など）を満たすバージョンを選ぶのに、`semver` というパッケージを使っています。その中心の部分を、小さくして [semver.mjs](semver.mjs) に自分で作ります。npm の semver パッケージは使いません。

5つの関数を、**8-1 から順に1つずつ**作ります。後の関数は、前の関数を使います。1つ書いたら、その段階のテストだけを動かして確かめてから次へ進んでください。

```sh
$ node --test --test-name-pattern='8-1' semver.test.mjs     # 8-1 のテストだけ動かす（第2部 第7章）
$ node --test semver.test.mjs                               # 全部（最初は 12 個すべて失敗）
```

| 段階 | 関数 | 何をするか（1行で） | 使う関数 |
| --- | --- | --- | --- |
| 8-1 | `parse(version)` | `'1.2.3-beta.1'` を、数と配列に分ける | — |
| 8-2 | `compare(a, b)` | 2つのバージョンの、どちらが新しいかを決める | `parse` |
| 8-3 | `toComparators(part)` | `'^1.2.3'` を `>=1.2.3` と `<2.0.0` の2つの比較に直す | `parse` |
| 8-4 | `satisfies(version, range)` | バージョンが範囲を満たすか | `parse`・`compare`・`toComparators` |
| 8-5 | `maxSatisfying(versions, range)` | 範囲を満たす一番新しいバージョン（npm install が選ぶもの） | `satisfies`・`compare` |

**この問題で扱わないこと**（本物の semver にはあるが、作らなくてよい）: `1.x`・`*`・`^1.2` のような省略、`||`（または）、`1.2.3 - 2.3.4`（ハイフン）、`v1.2.3` の `v`、`+build` の部分、`01.2.3` のような先頭の 0 の扱い。全部を扱う版は、模範解答の `semver-full.mjs`（参考。読まなくてよい）にあります。

#### 8-1 parse(version)

| 項目 | 内容 |
| --- | --- |
| 引数 `version` | 調べる値（文字列のはずだが、ほかの型が来ることもある） |
| 戻り値 | 正しければ `{ major, minor, patch, prerelease }`。正しくなければ `null` |
| 正しい形 | `数字.数字.数字` か、その後ろに `-` と、英数字の**識別子**を `.` でつないだもの（`-beta`、`-beta.11`、`-rc.1.x`） |
| `prerelease` | `-` の後ろを `.` で分けた配列。数字だけの識別子は数にする（`'11'` → `11`）。`-` の部分が無ければ `[]` |

| 呼び出し | 戻り値 |
| --- | --- |
| `parse('1.2.3')` | `{ major: 1, minor: 2, patch: 3, prerelease: [] }` |
| `parse('1.0.0-beta.11')` | `{ major: 1, minor: 0, patch: 0, prerelease: ['beta', 11] }` |
| `parse('1.2')`・`parse('1.2.3.4')`・`parse('v1.2.3')` | `null`（数が3つでない・余計な文字がある） |
| `parse('1.2.3-')`・`parse('1.2.3-a..b')` | `null`（`-` の後ろが空・空の識別子がある） |
| `parse(123)`・`parse(null)` | `null`（文字列でない） |

ヒント1（使うもの）: 正規表現の `match` とグループ（第11章10.4節）、`split('.')`、`Number(…)`、`typeof`（第11章1.2節）。数字だけかは `/^\d+$/.test(id)` で調べられます。

ヒント2（手順）:

- 文字列でなければ `null`
- `version.match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.]+))?$/)` で分ける。`m[1]`〜`m[3]` が3つの数（文字列）、`m[4]` が `-` の後ろ（無ければ `undefined`）。`(?:-(…))?` は「`-` から後ろは、あってもなくてもよい」という意味です
- `m[4]` があれば `split('.')` で配列に。`''`（空の識別子）が入っていれば `null`（`'1.2.3-a..b'` を `split('.')` すると `['a', '', 'b']` になる）
- 配列の1つずつを、数字だけなら `Number` に（`map`）

ヒント3（骨組み）:

```js
export function parse(version) {
  if (/* 文字列でない */) return null;
  const m = version.match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.]+))?$/);
  if (m === null) return null;
  const prerelease = m[4] === undefined ? [] : m[4].split('.');
  if (prerelease.includes('')) return null;
  return {
    major: Number(m[1]),
    minor: /* ? */,
    patch: /* ? */,
    prerelease: prerelease.map((id) => /* 数字だけなら Number(id)、そうでなければ id */),
  };
}
```

#### 8-2 compare(a, b)

| 項目 | 内容 |
| --- | --- |
| 引数 `a`・`b` | バージョンの文字列 |
| 戻り値 | `a` が `b` より**古い**（小さい）なら `-1`、同じなら `0`、**新しい**（大きい）なら `1` |
| エラー | `a` か `b` を `parse` できなければ、`TypeError` を投げる。メッセージは `正しくないバージョンです: 1.2`（`: ` の後ろは、正しくなかった方の文字列。両方だめなら `a`） |

この形の戻り値は、配列の `sort`・`toSorted` に渡す関数と同じ決まり（負なら a が前、正なら b が前。第11章7節）なので、`versions.toSorted(compare)` で古い順に並べられます。

**決め方**: 上から順に調べ、**違いが見つかった所で答えが決まります**（辞書で単語を並べるのと同じです）。

| 手順 | 調べること | 答え | 例 |
| --- | --- | --- | --- |
| 1 | `major` が違うか | 大きいほうが新しい | `2.0.0` と `1.9.9` → `1` |
| 2 | `minor` が違うか | 大きいほうが新しい | `1.2.3` と `1.3.0` → `-1` |
| 3 | `patch` が違うか | 大きいほうが新しい。**数として**比べる | `1.2.10` と `1.2.9` → `1` |
| 4 | 両方とも `prerelease` が空か | 同じ | `1.2.3` と `1.2.3` → `0` |
| 5 | 片方だけ `prerelease` が空か | **空のほうが新しい**（正式版は、そのプレリリースより後に出るため） | `1.0.0` と `1.0.0-rc.1` → `1` |
| 6 | 識別子を左から1つずつ比べ、違う所があるか | 数どうしは数として、文字どうしは文字の順（`'alpha' < 'beta'`）。数と文字なら、**数のほうが古い** | `beta.2` と `beta.11` → `-1`、`1` と `alpha` → `-1` |
| 7 | 短いほうの最後まで同じだったか | 識別子の**少ないほうが古い**。数も同じなら `0` | `alpha` と `alpha.1` → `-1` |

`'10' < '9'` は `true` です（文字列は1文字目から比べるので、`'1'` と `'9'` で決まる）。手順3や6で数を比べるときは、`parse` で数にした値を比べてください。

ヒント1（使うもの）: 8-1 の `parse`、`for…of`・`for` のループ、`typeof x === 'number'`、`<`・`>`（数どうしなら数の大小、文字列どうしなら文字の順）、`Math.min`、`throw new TypeError(…)`（第11章9節）。

ヒント2（手順）:

- 「`x < y` なら -1、`x > y` なら 1、それ以外は 0」を返す小さな関数 `cmp(x, y)` を先に作ると、手順1〜3・6・7で使い回せます
- 手順1〜3は、`for (const key of ['major', 'minor', 'patch'])` で回し、`cmp(va[key], vb[key])` が 0 でなければ、すぐに `return`
- 手順6は、`for (let i = 0; i < Math.min(pa.length, pb.length); i++)` で、`pa[i]` と `pb[i]` を比べる。先に「片方が数でもう片方が文字列か」を `typeof` で調べる
- 手順7は、ループを抜けた後で `cmp(pa.length, pb.length)`

ヒント3（骨組み）:

```js
function cmp(x, y) {
  if (x < y) return -1;
  if (x > y) return 1;
  return 0;
}

export function compare(a, b) {
  const va = parse(a);
  const vb = parse(b);
  if (va === null) throw new TypeError(`正しくないバージョンです: ${a}`);
  if (vb === null) /* ? */;
  for (const key of ['major', 'minor', 'patch']) {
    const r = cmp(va[key], vb[key]);
    if (r !== 0) return r;
  }
  const pa = va.prerelease;
  const pb = vb.prerelease;
  if (pa.length === 0 && pb.length === 0) return 0;
  if (pa.length === 0) return /* ? */;   // a だけが正式版
  if (pb.length === 0) return /* ? */;
  for (let i = 0; i < Math.min(pa.length, pb.length); i++) {
    if (typeof pa[i] === 'number' && typeof pb[i] === 'string') return /* ? */;
    if (/* 逆の場合 */) return /* ? */;
    const r = cmp(pa[i], pb[i]);
    if (r !== 0) return r;
  }
  return cmp(/* ? */, /* ? */);
}
```

#### 8-3 toComparators(part)

範囲の1つの部品を、「**演算子とバージョンの組**」（比較）の配列に直します。`^` や `~` は、2つの比較（下の境目と上の境目）に直せます。8-4 では、この配列を使って判定します。

| 項目 | 内容 |
| --- | --- |
| 引数 `part` | 範囲の1つの部品（空白を含まない文字列） |
| 戻り値 | `[演算子, バージョン]` の配列の配列。演算子は `'='`・`'>'`・`'>='`・`'<'`・`'<='` のどれか |
| エラー | 下の表の形でなければ、`TypeError` を投げる。メッセージは `正しくない範囲です: 1.x`（`: ` の後ろは `part` そのまま） |

| 部品 | 戻り値 | 意味 |
| --- | --- | --- |
| `'>=1.2.3'`（`>`・`<`・`<=`・`=` も同じ） | `[['>=', '1.2.3']]` | そのまま1つの比較 |
| `'1.2.3'` | `[['=', '1.2.3']]` | 演算子が無ければ `=`（ちょうどその版） |
| `'^1.2.3'` | `[['>=', '1.2.3'], ['<', '2.0.0']]` | major を変えない |
| `'^0.2.3'` | `[['>=', '0.2.3'], ['<', '0.3.0']]` | major が 0 なら、minor を変えない（本文8.3節） |
| `'^0.0.3'` | `[['>=', '0.0.3'], ['<', '0.0.4']]` | major も minor も 0 なら、patch も変えない |
| `'~1.2.3'`（`'~0.2.3'` も同じ形） | `[['>=', '1.2.3'], ['<', '1.3.0']]` | minor を変えない |
| `'1.x'`・`'^1.2'`・`'>=abc'`・`'^1.2.3-beta'` | `TypeError` | この問題で扱わない形。演算子の後ろが `parse` できない、またはプレリリースが付いている |

ヒント1（使うもの）: 正規表現の `match` とグループ（第11章10.4節）、`??`（第11章）、8-1 の `parse`、テンプレートリテラル（`` `${major + 1}.0.0` ``）。

ヒント2（手順）:

- `part.match(/^(>=|<=|>|<|=|\^|~)?(.+)$/)` で、演算子（`m[1]`。無ければ `undefined`）と残り（`m[2]`）に分ける。`>=` を `>` より先に書くのは、`>=1.2.3` を `>` と `=1.2.3` に分けないためです
- `parse(m[2])` が `null`、または `prerelease` が空でなければ `TypeError`
- 演算子は `m[1] ?? '='`
- `^` は「major が 0 より大きいか」「minor が 0 より大きいか」「どちらでもない」の3つに分ける。下の境目は、いつも `>=` と元のバージョン

ヒント3（骨組み）:

```js
export function toComparators(part) {
  const m = part.match(/^(>=|<=|>|<|=|\^|~)?(.+)$/);
  const v = m === null ? null : parse(m[2]);
  if (v === null || v.prerelease.length > 0) throw new TypeError(/* ? */);
  const op = m[1] ?? '=';
  const { major, minor, patch } = v;
  const low = `${major}.${minor}.${patch}`;
  if (op === '^') {
    if (major > 0) return [['>=', low], ['<', `${major + 1}.0.0`]];
    if (minor > 0) return /* ? */;
    return /* ? */;
  }
  if (op === '~') return /* ? */;
  return [[op, low]];
}
```

#### 8-4 satisfies(version, range)

| 項目 | 内容 |
| --- | --- |
| 引数 `version` | 調べるバージョンの文字列 |
| 引数 `range` | 範囲。部品を空白で区切って並べたもの（`'>=1.2.3 <1.3.0'`）。部品が1つだけでもよい（`'^1.2.3'`）。前後や間の空白はいくつあってもよい |
| 戻り値 | 範囲の**すべての部品を満たせば** `true`（「かつ」）。1つでも満たさなければ `false` |
| `false` にするもの | `version` を `parse` できない（`'1.2'`）。`version` にプレリリースが付いている（`'1.3.0-beta'`。**この問題の決まり**。本文8.3節の「プレリリースは、明示しない限り入らない」を、いつも入らないとして単純にしたもの） |
| エラー | 正しくない部品があれば、8-3 の `toComparators` が投げる `TypeError` をそのまま外に出す |

| 呼び出し | 戻り値 | なぜ |
| --- | --- | --- |
| `satisfies('1.9.9', '^1.2.3')` | `true` | `>=1.2.3` も `<2.0.0` も満たす |
| `satisfies('2.0.0', '^1.2.3')` | `false` | `<2.0.0` を満たさない |
| `satisfies('1.3.0', '>=1.2.3 <1.3.0')` | `false` | `<1.3.0` を満たさない |
| `satisfies('1.3.0-beta', '^1.2.3')` | `false` | プレリリース |
| `satisfies('1.0.0', '1.x')` | `TypeError`（`正しくない範囲です: 1.x`） | 扱わない形 |

**比較を1つ確かめる方法**: `compare(version, target)` の結果（`-1`・`0`・`1`）が、演算子ごとに次のどれかなら満たします。

| 演算子 | 満たす `compare` の結果 | 例: `version` が `1.5.0`、`target` が `1.2.3`（`compare` は `1`） |
| --- | --- | --- |
| `=` | `0` | 満たさない |
| `>` | `1` | 満たす |
| `>=` | `0` か `1` | 満たす |
| `<` | `-1` | 満たさない |
| `<=` | `-1` か `0` | 満たさない |

ヒント1（使うもの）: 8-1〜8-3 の関数、`trim()`（前後の空白を取る）、`split(/\s+/)`（空白がいくつ続いても1つの区切りとして分ける。第11章10.5節）、`includes`。

ヒント2（手順）:

- 上の表を、オブジェクト `const OK = { '=': [0], '>': [1], '>=': [0, 1], '<': [-1], '<=': [-1, 0] };` にしておくと、`OK[op].includes(compare(version, target))` の1行で確かめられます
- `version` を `parse` して、`null` かプレリリース付きなら `false`
- `range.trim().split(/\s+/)` で部品に分け、部品ごとに `toComparators` で比較の配列にし、1つずつ確かめる。満たさないものがあれば、すぐに `return false`。最後まで来たら `true`

ヒント3（骨組み）:

```js
const OK = { '=': [0], '>': [1], '>=': [0, 1], '<': [-1], '<=': [-1, 0] };

export function satisfies(version, range) {
  const v = parse(version);
  if (/* null か、プレリリースがある */) return false;
  for (const part of range.trim().split(/\s+/)) {
    for (const [op, target] of toComparators(part)) {
      if (/* 満たさない */) return false;
    }
  }
  return true;
}
```

#### 8-5 maxSatisfying(versions, range)

| 項目 | 内容 |
| --- | --- |
| 引数 `versions` | バージョンの文字列の配列（順番はばらばら） |
| 引数 `range` | 8-4 と同じ範囲 |
| 戻り値 | `range` を満たすもののうち、一番新しいもの（文字列）。1つも無ければ `null` |

| 呼び出し（`versions` は `['1.0.0', '1.2.3', '1.2.10', '1.10.0', '2.0.0-beta', '2.0.0']`） | 戻り値 |
| --- | --- |
| `maxSatisfying(versions, '^1.2.3')` | `'1.10.0'`（`1.10.0` は `1.2.10` より新しい。数として比べる） |
| `maxSatisfying(versions, '~1.2.3')` | `'1.2.10'` |
| `maxSatisfying(versions, '^3.0.0')` | `null` |

ヒント1（使うもの）: 8-2 の `compare`、8-4 の `satisfies`、`for…of`。

ヒント2（手順）: 「今までで一番新しいもの」を入れる変数 `best` を `null` で始め、`versions` を1つずつ見る。範囲を満たし、かつ `best` が `null` か `compare(v, best) === 1` なら、`best` を `v` にする。最後に `best` を返す。

ヒント3（骨組み）:

```js
export function maxSatisfying(versions, range) {
  let best = null;
  for (const v of versions) {
    if (/* 範囲を満たさない */) continue;
    if (best === null || /* v のほうが新しい */) best = v;
  }
  return best;
}
```

できたら、全部のテストを動かします。

```sh
$ node --test semver.test.mjs
ℹ pass 12
ℹ fail 0
```

テストの期待する値は、npm の semver パッケージの結果と同じにしてあります（この問題で扱う書き方の範囲で）。

### 問題9 公開するパッケージの package.json を整える

**目的**: 公開する前のパッケージの `package.json`（`exports`・`files` など）の問題を見つけて直します。

**作るもの**: 直した `kana-lib/package.json`

[kana-lib/](kana-lib/) は、ひらがな・カタカナ・ローマ字を変換する小さなライブラリです。npm に公開する前の状態ですが、`package.json` に問題があります（実際に公開はしません）。

まず、今の状態を確かめてください。

```sh
$ cd kana-lib
$ npm test                  # 5個のテストがすべて失敗する
$ npm pack --dry-run        # 公開したら、パッケージに入るファイルの一覧（何も作らず、公開もしない）
```

`npm pack --dry-run` の一覧に、入っていてはいけないものが入っていることを確かめてください。

次の要件を満たすように、`package.json` と `src/` の import を直してください。

- `import ... from 'kana-lib'` で `src/index.mjs`、`'kana-lib/romaji'` で `src/romaji.mjs` を読める
- `'kana-lib/package.json'` は読める（バージョンを調べる道具のため）
- それ以外（`src/internal/table.mjs` など）は、パッケージの外から読めない
- CommonJS から `require('kana-lib')` でも使える
- `src/` の中で `internal/table.mjs` を読むときは、相対パスではなく `#table` という名前で読む
- 公開するパッケージに入るのは、`src/` の `.mjs` と、`README.md`・`LICENSE`・`package.json` だけ
- require(esm) が使える Node.js（22.12 以降）でしか動かないことを書く

```sh
$ cd ..
$ bash check-kana-lib.sh
[OK] 1. npm test（自己参照の import・require・exports で隠す）がすべて通る
...
すべて成功しました
```

直す前は、7個のうち6個が失敗します（3 の「`.env` が入らない」は、`.env` がまだ無いので通ります）。

ヒント1（使うもの）: 要件と、`package.json` の項目の対応です（本文5.3節 `exports`、5.4節 `imports`、6節の表）。

| 要件 | 使う項目 | 本文 |
| --- | --- | --- |
| 入り口を決め、それ以外を隠す | `exports`（`"."` が `'kana-lib'`、`"./romaji"` が `'kana-lib/romaji'`） | 5.3節 |
| `#table` で読む | `imports` | 5.4節 |
| 入るファイルを決める | `files`（入れるものの一覧。`README.md`・`LICENSE`・`package.json` は書かなくても必ず入る） | 6節 |
| 動く Node.js を書く | `engines` | 6節 |
| 古い入り口 | `main` は、`exports` があれば使われないので消してよい | 5.3節 |

ヒント2（手順）:

- `test/kana.test.mjs` は、パッケージの中から自分の名前（`kana-lib`）で import しています。これは**自己参照**と呼ばれ、`package.json` に `exports` があるときだけ使えます。まず `exports` を書き、`npm test` の失敗が減ることを確かめる
- `exports` に書いたものしか外から読めないので、`"./package.json": "./package.json"` も書く
- `src/index.mjs` と `src/romaji.mjs` の `from './internal/table.mjs'` を `from '#table'` に変え、`imports` に `"#table"` の行を書く
- `files` は `["src/**/*.mjs"]`（`**` はどの深さのフォルダでも、の意味）。`npm pack --dry-run` で一覧を見直す。`notes/` が消えていれば正しい（後で `.env` のような秘密のファイルを置いても、`files` に無いので入りません）
- `engines` は `{ "node": ">=22.12.0" }`

ヒント3（骨組み）: `package.json` に足す部分です（`main` の行は消す）。

```json
  "exports": {
    ".": "./src/index.mjs",
    "./romaji": /* ? */,
    "./package.json": "./package.json"
  },
  "imports": {
    "#table": /* ? */
  },
  "files": [/* ? */],
  "engines": {
    "node": /* ? */
  },
```

考えてみよう: パッケージに入れるファイルを決める方法には、入れるものを書く `files`（許可リスト）と、入れないものを書く `.npmignore`（拒否リスト）があります。`.env` のような秘密の情報を守るには、どちらが安全でしょうか。
