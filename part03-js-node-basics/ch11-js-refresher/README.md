# 第11章 JavaScript 再入門

JavaScript の基本（変数、関数、if、for、配列、オブジェクト）は知っている前提で、**「なんとなく書けるが、なぜそう動くのか説明できない」部分**を学び直します。
型と比較、スコープとクロージャ、`this`、プロトタイプとクラス、分割代入、配列のメソッド、参照とコピー、エラー処理、正規表現です。どれも、Node.js のサーバや React のコードを読むときに毎日出てきます。Python と動きが違うところは、並べて説明します。

| 項目 | 内容 |
| --- | --- |
| 所要時間の目安 | 5〜6時間 |
| 前提 | JavaScript の基本の文法、第1部（ターミナル、VS Code、Node.js のデバッグ） |
| この章のゴール | 型の変換と比較の規則を説明できる / スコープとクロージャを使って状態を隠せる / `this` が何になるかを、呼び方から判断できる / クラスとプロトタイプの関係が分かる / 配列のメソッドでデータを集計できる / 参照・浅いコピー・深いコピーを区別できる / エラーを正しく投げて受け取れる / 正規表現で文字列の形を確かめ、取り出し、置き換えられる |

| フォルダ | 中身 |
| --- | --- |
| [samples/](samples/) | 本文で書くプログラムの完成形と、型・スコープ・`this`・配列・コピーをまとめて確かめるプログラム |
| [exercises/](exercises/) | 練習問題 |
| [solutions/](solutions/) | 模範解答 |

> **読み方**
> - 第3部の実習は `~/dev/part03/` で行います（教材のフォルダは見本として残しておくため）。第3部の章は、前の章の模範解答やデータを使うことがあるので、**部のフォルダを丸ごと**コピーします。この章の最初に1回だけ行います。
>
>   ```sh
>   $ mkdir -p ~/dev
>   $ cp -R （ここに Finder から part03-js-node-basics フォルダをドラッグ） ~/dev/part03
>   $ cd ~/dev/part03/ch11-js-refresher
>   ```
>
>   `mkdir -p ~/dev` は `~/dev` フォルダを作ります（もうあれば何もしません）。`cp -R コピー元 コピー先` は、フォルダを中身ごとコピーします。コピー先の `~/dev/part03` がまだ無いときは、その名前で作られます。**2回目は打たないでください**（既にあると、`~/dev/part03` の**中に**もう1つコピーされてしまいます）。
> - この章のコマンドは、すべて `~/dev/part03/ch11-js-refresher/` で実行します。
> - 「**手を動かす**」の所は、REPL に打つか、新しいファイルに書いて動かしてください。ファイルの完成形は `samples/` にあります。「中身は読まなくてよい」と書いたサンプルは、動かして結果を見るだけで十分です。
> - この章の出力は、Node.js 26（作成時点の Active LTS）で確かめたものです。

## この章で学ぶことを、後でどこで使うか

| この章で学ぶこと | 後で使う場面 |
| --- | --- |
| `===`、truthy と falsy（1節） | すべてのコード。第4部でリクエストの値を確かめるとき |
| クロージャ（3節） | 第4部 第18章のミドルウェア、第5部の Express の設定、第8部の React の `useState` |
| `this` と `bind`（4節） | イベントやコールバックにメソッドを渡すとき（第15章の EventEmitter、第8部） |
| クラスと `#private`（5節） | 第4部の `HttpError`、第5部のサービスの層 |
| 分割代入・スプレッド・`??`（6節） | 第4部・第5部で設定やリクエストのボディを扱うとき。第8部の state の更新 |
| 関数を返す関数・`setTimeout`（3.5節） | 第12章のタイマー、第5部のミドルウェア、第8部のフォームの入力を待ってから保存 |
| ジェネレータと `Symbol.iterator`（5.4節） | 第15章の Stream を `for await` で読む |
| `Map`・`Set`（7.4節） | 第4部のセッションの保存場所、第6部のキャッシュ |
| 配列のメソッド（7節） | 一覧を絞り込む・並べる・集計するすべての場面（第5部 第25章の API など） |
| 参照とコピー（8節） | 第8部の React の state（コピーし忘れると画面が更新されない） |
| エラーと `cause`（9節） | 第4部の `HttpError`、第5部のエラーハンドリング |
| 正規表現（10節） | この章の練習問題8（アクセスログの1行を分ける）、第13章の練習問題6（ReDoS）、第14章の semver、第16章の引数の確かめと `grep`、第4部のルーティング |

---

## 1. 値と型

### 1.1 Node.js で試す方法

この章では、小さなコードを何度も試します。方法は3つあります。

```sh
$ node                                  # REPL（対話モード）。.exit か Ctrl + D で終わる
> 0.1 + 0.2
0.30000000000000004
$ node -p "typeof null"                 # 式を1つ評価して表示する
object
$ node samples/types-demo.mjs           # ファイルを実行する
```

**手を動かす**: `node` だけを打って REPL を起動し、次の3行を1行ずつ打ってみてください。打った式の値が、次の行に表示されます。

```
> 1 + 2
3
> 'abc'.length
3
> typeof 'abc'
'string'
```

`const x = 1` のような宣言の行の後には `undefined` と表示されます。「この行そのものには値が無い」という意味なので、気にしなくて構いません。終わるときは `.exit` を打つか、`Ctrl + D` を押します。この章では、REPL で何度も試します。

REPL は Python の `python3` の対話モードと同じ使い方ができます。`.mjs` のファイルは **ES Modules**（第14章）として読み込まれ、自動的に **strict モード**（間違いやすい書き方をエラーにするモード）になります。この教材のコードは、すべて strict モードを前提にしています。

### 1.2 型の種類

JavaScript の値は、**プリミティブ**（それ以上分けられない値）と**オブジェクト**に分かれます。

| 種類 | 例 | `typeof` |
| --- | --- | --- |
| 数値 | `42`、`3.14`、`NaN`、`Infinity` | `'number'` |
| 長い整数 | `42n` | `'bigint'` |
| 文字列 | `'あ'`、`` `テンプレート ${x}` `` | `'string'` |
| 真偽値 | `true`、`false` | `'boolean'` |
| 値が無い | `undefined`（まだ値が入っていない）、`null`（「無い」ことを表す値） | `'undefined'`、`'object'`（!） |
| シンボル（作るたびに、ほかと重ならない値になる。名前がぶつからないキーに使う） | `Symbol('id')` | `'symbol'` |
| オブジェクト | `{}`、`[]`、`new Date()`、関数、クラス | `'object'`（関数とクラスは `'function'`） |

**手を動かす**: REPL で `typeof 42`、`typeof null`、`typeof []`、`Array.isArray([])` を打って、表と同じになるか確かめてください。

`samples/types-demo.mjs`（**中身は読まなくてよい**）を実行すると、Python と違うところがまとめて表示されます。

```sh
$ node samples/types-demo.mjs
== typeof ==
...
typeof null                          → "object"
typeof []                            → "object"
Array.isArray([])                    → true
```

`typeof null` が `'object'` なのは、最初の実装の誤りが互換性のために残ったものです。`null` かどうかは `value === null`、配列かどうかは `Array.isArray(value)` で調べます。

### 1.3 数値はすべて浮動小数点数

Python には `int` と `float` がありますが、JavaScript の `number` は**64ビットの浮動小数点数だけ**です。**浮動小数点数**（floating-point number）は、数を「有効数字 × 2 の何乗」の形で持つ数の表し方で、とても大きい数も小さい数も表せる代わりに、多くの小数は近い値でしか持てません。

**手を動かす**: 下の左側の式を REPL に1つずつ打って、右側と同じ結果になるか確かめてください。

```
0.1 + 0.2                            → 0.30000000000000004
Number.MAX_SAFE_INTEGER              → 9007199254740991
2 ** 53 + 1                          → 9007199254740992
2n ** 53n + 1n                       → 9007199254740993
-7 % 3                               → -1
1 / 0                                → Infinity
Number('12px')                       → NaN
parseInt('12px', 10)                 → 12
NaN === NaN                          → false
```

- `0.1 + 0.2` が `0.3` にならないのは Python の `float` と同じです。**お金は円などの最小の単位の整数で持つ**のが基本です。
- 整数を正確に表せるのは `±(2⁵³ − 1)` までです。それを超える ID（データベースの 64 ビットの ID や、X（旧 Twitter）の投稿の ID など）は、文字列か `BigInt` で扱います。
- `%` は「割り算の余り」で、結果の符号は左側と同じです（Python は右側と同じ）。
- 0 で割ってもエラーにならず `Infinity` になります。数値にできない文字列は `NaN`（Not a Number）になります。`NaN` は自分自身とも等しくないので、`Number.isNaN()` で調べます。

### 1.4 `==` と `===`

`==` は、型が違うと**型を変換してから**比べます。その規則は複雑で、直感に反します。

```
0 == ''                              → true
0 == '0'                             → true
'' == '0'                            → false
null == undefined                    → true
```

**手を動かす**: REPL で上の4つを打ち、続けて `0 === ''` と `null === undefined` も打ってみてください（どちらも `false`）。

**なぜこの出力になるか**:
- `0 == ''`: `''` を数に変えると `0` になるので、`0 == 0` で true です。
- `0 == '0'`: `'0'` を数に変えると `0` なので true です。
- `'' == '0'`: 両方とも文字列なので変換せず、文字列として比べます。中身が違うので false です。
- `null == undefined`: `==` には「`null` と `undefined` は互いに等しい」という特別な決まりがあります。

`0 == ''` と `0 == '0'` が両方 true なのに、`'' == '0'` は false です。**比較は常に `===`（型も含めて等しい）を使います**。ESLint の `eqeqeq` ルール（第1部 第4章）でも、`==` を見つけられます。

`===` にも2つだけ例外があります。それを避けたいときは `Object.is` を使います（練習問題9で使います）。

| 書き方 | 何を調べるか | `NaN` と `NaN` | `0` と `-0` |
| --- | --- | --- | --- |
| `a === b` | 型も値も同じか | `false` | `true` |
| `Object.is(a, b)` | 「まったく同じ値」か | `true` | `false` |
| `Number.isNaN(x)` | `x` が `NaN` か（1.3節） | — | — |

**手を動かす**: REPL で `NaN === NaN`、`Object.is(NaN, NaN)`、`0 === -0`、`Object.is(0, -0)` を打って、表と同じになるか確かめてください。

### 1.5 真偽値に変換されるとき（truthy と falsy）

`if (value)` のように真偽値が必要な場所では、値が自動で変換されます。**偽になる値（falsy）は次の8つだけ**で、それ以外はすべて真（truthy）です。

`false`、`0`、`-0`、`0n`、`''`、`null`、`undefined`、`NaN`

**手を動かす**: `Boolean(値)` は、値を真偽値に変換した結果を返します。REPL で `Boolean(0)`、`Boolean('')`、`Boolean('0')`、`Boolean([])` を打ってみてください（`false`、`false`、`true`、`true`）。

Python と違い、**空の配列 `[]` と空のオブジェクト `{}` は真**です。配列が空かどうかは `list.length === 0` で調べます。また、`0` や `''` が正しい値になりうる場面で `if (value)` と書くと、それらを「値が無い」と誤って扱います（6.3節の `??`）。

### 1.6 文字列は UTF-16

JavaScript の文字列は **UTF-16 の符号単位**（code unit。UTF-16 で文字を表すときの 16 ビット = 2 バイトの1区切り）の並びです（第2部 第7章の文字コードの話）。

```
s = '𩸽（ほっけ）と🍣'
s.length                             → 10
[...s].length                        → 8
s.slice(0, 1)                        → "\ud867"
new TextEncoder().encode(s).length   → 26
```

**なぜこの出力になるか**:
- `s.length` が 10: `𩸽` と `🍣` は、UTF-16 では2つの符号単位（**サロゲートペア**）で表します。見た目の8文字のうち2文字が2つ分なので、8 + 2 = 10 です。
- `[...s].length` が 8: スプレッドは、文字列を「コードポイント」（Unicode の1文字の番号）ごとに分けるので、サロゲートペアを1つと数えます。
- `s.slice(0, 1)` が `"\ud867"`: `slice` は符号単位で数えるので、`𩸽` の前半だけを切り取ってしまいます。
- バイト数が 26: UTF-8 では、`𩸽`・`🍣` が4バイト、ほかの日本語の6文字（`（ほっけ）と`）が3バイトずつなので、4 + 18 + 4 = 26 です。

`length` は見た目の文字数より多くなり、`slice` で半分に切れてしまいます。文字数を数えるときは `[...s]`（文字列を1文字ずつに分ける）を使います。HTTP の `Content-Length` に必要な**バイト数**は、さらに別の値です（第2部 第6章）。

> 家族の絵文字（👨‍👩‍👧）のように、複数の文字を組み合わせて1つに見えるものは、`[...s]` でも複数に分かれます。見た目の1文字（書記素）で数えるには `Intl.Segmenter`（文字列を、見た目の文字・単語・文の区切りで分ける、組み込みのクラス）を使います。

### 1.7 日時: Date

日時は `Date` のオブジェクトで扱います。中には「1970年1月1日 0時（UTC）から何ミリ秒たったか」という数が1つ入っているだけです。**UTC**（協定世界時）は、タイムゾーンの基準になる時刻で、日本時間（JST、`+09:00`）は UTC より9時間進んでいます。

**手を動かす**: REPL で次を打ちます。

```
> const d = new Date('2026-11-04T09:03:15+09:00')
> d.toISOString()
'2026-11-04T00:03:15.000Z'
> d.getTime()
1793750595000
> new Date(d.getTime() + 60 * 60 * 1000).toISOString()
'2026-11-04T01:03:15.000Z'
> String(4).padStart(2, '0')
'04'
> Math.min(...[30, 10, 20])
10
```

| 書き方 | 何をするか | 例 → 結果 |
| --- | --- | --- |
| `new Date('YYYY-MM-DDTHH:mm:ss+09:00')` | 文字列から Date を作る。最後の `+09:00` が「この時刻は UTC より9時間進んだ地域のもの」という意味 | 上の `d` |
| `d.toISOString()` | UTC の時刻を `…Z` の形の文字列にする（`Z` は UTC のこと） | `'2026-11-04T00:03:15.000Z'` |
| `d.getTime()` | 中の数（ミリ秒）を返す。大小を比べたり、足し引きしたりできる | `1793750595000` |
| `new Date(ミリ秒)` | ミリ秒の数から Date を作る | `new Date(1793750595000)` |
| `文字列.padStart(長さ, '0')` | 長さになるまで、左に `'0'` を足す | `'4'.padStart(2, '0')` → `'04'` |
| `Math.min(...配列)`・`Math.max(...配列)` | いちばん小さい・大きい数。配列はスプレッド（6.2節）で引数に広げる | `10` |

**なぜこの出力になるか**:
- `toISOString()` が `00:03:15`: `+09:00` の9時3分は、UTC では9時間前の0時3分です。`Date` は中で UTC のミリ秒として覚えているので、表示も UTC になります。
- `getTime() + 60 * 60 * 1000`: 1時間 = 60分 × 60秒 × 1000ミリ秒です。数に足してから Date に戻すと、1時間後になります。

> `+09:00` を付けずに `new Date('2026-11-04T09:03:15')` と書くと、**その Mac のタイムゾーン**の時刻として読まれます。動かす場所で結果が変わるので、ログやデータの時刻は、タイムゾーンを付けて扱います（練習問題8）。

## 2. 変数とスコープ

### 2.1 `const`・`let`・`var`

| 宣言 | 再代入 | スコープ | 使いどころ |
| --- | --- | --- | --- |
| `const` | できない | ブロック（`{ }` の中） | **基本はこれ** |
| `let` | できる | ブロック | ループの変数など、値を変える必要があるとき |
| `var` | できる | 関数全体 | 使わない（古いコードを読むときのために知っておく） |

**スコープ**は、変数が見える範囲のことです。`const` と `let` は、宣言した `{ }` の中でだけ見えます。

`const` は「変数に別の値を入れ直せない」だけで、**オブジェクトの中身は変えられます**（8節）。

### 2.2 宣言の前には使えない（TDZ）

```js
try {
  console.log(later); // まだ宣言の行を実行していない
} catch (err) {
  console.log(`${err.name}: ${err.message}`);
}
const later = 1;

console.log(hello()); // 関数宣言は、宣言より前の行からでも呼べる
function hello() {
  return '関数宣言は巻き上げられる';
}
```

`samples/scope-closure-demo.mjs` の2番が、これと同じ動きをします。

```
== 2. 宣言より前に使うと（TDZ）==
ReferenceError: Cannot access 'later' before initialization
関数宣言は巻き上げられる
```

`let` と `const` の変数は、宣言の行を実行するまで使えません（**TDZ**: Temporal Dead Zone）。一方、`function name() {}` の形の**関数宣言**は、ファイルやブロックの先頭に**巻き上げ**（hoisting）られるので、宣言より前の行から呼べます。

## 3. 関数とクロージャ

### 3.1 関数の書き方

```js
function add(a, b) { return a + b; }       // 関数宣言（巻き上げられる。this を持つ）
const add2 = function (a, b) { return a + b; };  // 関数式
const add3 = (a, b) => a + b;              // アロー関数（this を持たない。4節）
```

関数は値なので、変数に入れたり、引数で渡したり、戻り値で返したりできます（Python と同じ）。

### 3.2 クロージャ

関数は、**作られた場所のスコープの変数を覚えています**。これを**クロージャ**と呼びます。

**手を動かす**: `counter.mjs` を作り、次のように書いて実行します（完成形は [samples/counter.mjs](samples/counter.mjs)）。

```js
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

const a = makeCounter();
const b = makeCounter();
a.increment();
a.increment();
b.increment();
console.log(`a: ${a.get()}、b: ${b.get()}`); // それぞれ別の count を持つ
console.log(`count は外から見えない: ${a.count}`);
```

```sh
$ node counter.mjs
a: 2、b: 1
count は外から見えない: undefined
```

`makeCounter` は、`increment` と `get` の2つの関数を入れたオブジェクトを返します。2つの関数は、どちらも `makeCounter` の中の `count` を覚えています。

`makeCounter()` を呼ぶたびに新しい `count` が作られ、返した関数だけがそれを読み書きできます。**外から直接触れない状態を作る**方法として、クラスの `#private`（5節）と並んでよく使われます。React の `useState`（第8部）や、Express のミドルウェアの設定（第5部）も、この仕組みの上に作られています。

### 3.3 ループとクロージャ

**手を動かす**: REPL に次の2行を打ちます。どちらも「`i` を返す関数」を3つ作って、後でまとめて呼んでいます。

```
> const fs1 = []; for (var i = 0; i < 3; i++) { fs1.push(() => i); } fs1.map((f) => f())
[ 3, 3, 3 ]
> const fs2 = []; for (let j = 0; j < 3; j++) { fs2.push(() => j); } fs2.map((f) => f())
[ 0, 1, 2 ]
```

**なぜこの出力になるか**:
- `[ 3, 3, 3 ]`: `var` の `i` は関数全体で1つしかありません。3つの関数はどれも同じ `i` を覚えていて、呼んだ時にはループが終わって `i` は `3` になっています。
- `[ 0, 1, 2 ]`: `let` は**繰り返しのたびに新しい変数** `j` を作ります。それぞれの関数は、その回の `j` を覚えています。古いコードの「ボタンを押すと、すべて最後の番号になる」というバグの原因は、たいていこれです。

### 3.4 Python と違うところ

- 内側の関数で外側の変数に代入するとき、Python の `nonlocal` のような宣言は要りません。
- **既定の引数は、呼ぶたびに作られます**。Python の `def f(items=[])` は同じリストを使い回す有名な落とし穴ですが、JavaScript の `function f(items = [])` は毎回新しい配列になります。

```
== 6. 既定の引数は、呼ぶたびに作られる ==
[ 'a' ] [ 'b' ]
```

### 3.5 関数を受け取って、関数を返す

「関数を受け取り、少し機能を足した新しい関数を返す」関数は、ライブラリでよく使われます（練習問題10の `once`・`memoize`・`debounce`）。そのために要る書き方を、ここでまとめて試します。

**手を動かす**: `wrap.mjs` を作り、次のように書いて実行します（完成形は [samples/wrap.mjs](samples/wrap.mjs)）。

```js
// 関数 fn を受け取り、「呼ばれた回数を数える関数」を返す
function countCalls(fn) {
  let calls = 0; // クロージャ（3.2節）で覚える
  function wrapped(...args) {
    calls = calls + 1;
    return fn.apply(this, args); // 呼ばれたときの this と、引数の配列を、そのまま fn に渡す
  }
  wrapped.calls = () => calls; // 関数もオブジェクトなので、プロパティを付けられる
  return wrapped;
}

const add = countCalls((a, b) => a + b);
console.log(add(1, 2), add(3, 4));
console.log(`呼ばれた回数: ${add.calls()}`);

const timer = {
  seconds: 5,
  tick: countCalls(function () {
    return `${this.seconds}秒`;
  }),
};
console.log(timer.tick());

const id = setTimeout(() => console.log('これは表示されない'), 100);
clearTimeout(id);
setTimeout(() => console.log('50ms 後に表示'), 50);
console.log('setTimeout は待たずに、すぐ次の行へ進む');
```

```sh
$ node wrap.mjs
3 7
呼ばれた回数: 2
5秒
setTimeout は待たずに、すぐ次の行へ進む
50ms 後に表示
```

| 書き方 | 何をするか | 例 → 結果 |
| --- | --- | --- |
| `function f(...args)` | **残りの引数**（rest parameters）。渡された引数を、すべて1つの配列で受け取る | `f(1, 2)` → `args` は `[1, 2]` |
| `fn(...args)` | 配列を引数に広げて呼ぶ（6.2節のスプレッド） | `add(...[1, 2])` → `3` |
| `fn.apply(this値, 引数の配列)` | `this` を決めて、引数を配列で渡して呼ぶ（4.1節） | `fn.apply(timer, [])` |
| `関数.名前 = 値` | 関数にプロパティを付ける（関数もオブジェクト） | `wrapped.calls = () => calls` |
| `setTimeout(関数, ms)` | `ms` ミリ秒後に関数を1回呼ぶ予約をする。予約を表す値（タイマー）をすぐ返す | `const id = setTimeout(f, 100)` |
| `clearTimeout(タイマー)` | 予約を取り消す。もう呼ばれた後や、`null` を渡したときは何もしない | `clearTimeout(id)` |
| `setInterval(関数, ms)`・`clearInterval(タイマー)` | `ms` ミリ秒ごとに何度も呼ぶ・それを止める | 練習問題7 |

**なぜこの出力になるか**:
- `3 7`: `add(1, 2)` で `args` は `[1, 2]`。`fn.apply(this, [1, 2])` は `fn(1, 2)` と同じなので `3` です。
- `呼ばれた回数: 2`: 2回の呼び出しは、同じ `calls` を増やしています（クロージャ）。
- `5秒`: `timer.tick()` と呼んだので、`wrapped` の中の `this` は `timer` です（4.1節の表の1行目）。`apply(this, …)` で、それを `fn` にも渡しています。`wrapped` を**アロー関数で書くと**、呼ばれたときの `this` を受け取れず、`fn` に渡せません（4.2節）。
- `setTimeout は…` が先: `setTimeout` は予約をするだけで、待たずに次の行へ進みます。予約した関数は、ファイルの最後まで実行した後で呼ばれます（第12・13章で詳しく学びます）。
- `これは表示されない`: 100ms たつ前に `clearTimeout` で取り消したからです。

## 4. this

### 4.1 this は「どう呼んだか」で決まる

Python のメソッドは `self` を引数で受け取るので、何が `self` かは明らかです。JavaScript の `this` は、**関数を定義した場所ではなく、呼んだときの形**で決まります。

| 呼び方 | `this` |
| --- | --- |
| `obj.method()` | `obj` |
| `const f = obj.method; f()` | `undefined`（strict モード） |
| `fn.call(x)`、`fn.apply(x)`、`fn.bind(x)()` | `x` |
| `new Fn()` | 新しく作られたオブジェクト |
| アロー関数 | **自分の `this` を持たない**。外側の `this` を使う |

`call` と `apply` は「`this` を指定して、その場で呼ぶ」メソッド（引数を並べて渡すか、配列で渡すかだけが違う）、`bind` は「`this` を固定した新しい関数を返す」メソッドです。どれも、すべての関数が持っています。

**手を動かす**: REPL で次を打ってみてください。

```
> const timer = { seconds: 1, tick() { return `タイマー: ${this.seconds}秒`; } }
> timer.tick()
'タイマー: 1秒'
> const f = timer.tick
> f()
'タイマー: undefined秒'
> f.call(timer)
'タイマー: 1秒'
```

`timer.tick()` と呼ぶと `this` は `timer` ですが、取り出した `f` を `f()` と呼ぶと、`this` は `timer` ではなくなります。REPL は strict モードではないので `undefined秒` と表示されましたが、`.mjs` のファイルの中（strict モード）では `this` が `undefined` になり、`TypeError` になります。`samples/this-demo.mjs`（**中身は読まなくてよい**）で確かめられます。

```sh
$ node samples/this-demo.mjs
== 1. obj.method() と呼べば、this は obj ==
タイマー: 1秒

== 2. メソッドを取り出して呼ぶと、this が失われる ==
TypeError: Cannot read properties of undefined (reading 'seconds')

== 3. コールバックに渡すときも同じ ==
TypeError: Cannot read properties of undefined (reading 'seconds')
bind で this を固定する: タイマー: 2秒
アロー関数で包む:      タイマー: 3秒
```

**なぜこの出力になるか**:
- 1: `timer.tick()` は「`.` の前のオブジェクトが `this`」になる呼び方です。
- 2: `const f = timer.tick` で取り出した関数を `f()` と呼ぶと、`.` の前に何も無いので `this` は `undefined` です。`undefined.seconds` を読もうとして `TypeError` になります。
- 3: `setTimeout(timer.tick, …)` のように渡すと、後で `setTimeout` が中で `f()` の形で呼ぶので、2と同じことが起きます。`timer.tick.bind(timer)` は `this` を `timer` に固定した関数を作るので、どう呼ばれても `timer` を使います。`() => timer.tick()` は、中で「`timer.` を付けて」呼び直すので、`this` は `timer` です。

`setTimeout(timer.tick, 1000)` や `button.addEventListener('click', obj.handle)` のように、**メソッドを関数として渡すと `this` が失われます**。渡すのは「関数だけ」で、「どのオブジェクトのものか」は伝わらないからです。`bind` するか、`() => timer.tick()` のようにアロー関数で包みます。

### 4.2 アロー関数と this

```
function: [ 'alice（undefined）', 'bob（undefined）' ]
arrow:    [ 'alice（A チーム）', 'bob（A チーム）' ]
```

メソッドの中で `map` などに `function` を渡すと、その中の `this` は `undefined` になります。アロー関数は自分の `this` を持たず、外側（メソッド）の `this` をそのまま使うので、期待どおりに動きます。**コールバックにはアロー関数を使う**のが基本です。

逆に、**オブジェクトのメソッドをアロー関数で書くと**、`this` はオブジェクトになりません（`samples/this-demo.mjs` の5）。メソッドは `name() { ... }` の形で書きます。

## 5. オブジェクトとクラス

### 5.1 プロトタイプ

JavaScript のオブジェクトは、**プロトタイプ**という別のオブジェクトへのつながりを持っています。プロパティを読むとき、自分に無ければプロトタイプを、それにも無ければそのプロトタイプを…とたどって探します（**プロトタイプチェーン**）。

**手を動かす**: REPL で次を打ちます（`samples/class-demo.mjs` の1番と同じです）。

```
> const animal = { speak() { return `${this.name}が鳴いた`; } }
> const dog = Object.create(animal)
> dog.name = 'ポチ'
> dog.speak()
'ポチが鳴いた'
> Object.hasOwn(dog, 'speak')
false
> Object.getPrototypeOf(dog) === animal
true
> [] instanceof Array
true
> Object.getPrototypeOf([]) === Array.prototype
true
```

| 書き方 | 何をするか | 戻り値 |
| --- | --- | --- |
| `Object.create(proto)` | `proto` をプロトタイプにした、空の新しいオブジェクトを作る | 新しいオブジェクト |
| `Object.hasOwn(obj, key)` | `obj` **自身**が `key` を持っているか（プロトタイプは見ない） | `true` / `false` |
| `Object.getPrototypeOf(obj)` | `obj` のプロトタイプ | オブジェクト（無ければ `null`） |
| `obj instanceof Class` | `obj` のプロトタイプチェーンに `Class.prototype` があるか（`Class` で作ったものか） | `true` / `false` |

**なぜこの出力になるか**:
- `dog.speak()` が動く: `dog` 自身に `speak` は無いので、プロトタイプの `animal` を探して見つけます。呼び方は `dog.speak()` なので、`this` は `dog` です（4.1節）。
- `Object.hasOwn(dog, 'speak')` が false: `speak` は `dog` 自身ではなく `animal` にあるからです。
- `[] instanceof Array` が true: 配列のプロトタイプは `Array.prototype` です。クラスで作ったオブジェクトのプロトタイプも同じように `クラス.prototype` になります（5.2節）。

```
ポチが鳴いた
Object.hasOwn(dog, 'speak') = false
Object.getPrototypeOf(dog) === animal → true
```

`[1, 2].map(...)` の `map` も、配列自身ではなく `Array.prototype` にあります。すべての配列が、同じ1つの `map` を共有しています。

### 5.2 クラス

`class` は、プロトタイプを使った書き方を、他の言語のクラスに近い形で書けるようにしたものです。

**手を動かす**: `account.mjs` を作り、次のように書いて実行します（完成形は [samples/account.mjs](samples/account.mjs)）。

```js
class Account {
  #balance = 0; // # で始まるフィールドは、クラスの外から読めない

  constructor(owner) {
    this.owner = owner; // Python の self.owner = owner
  }

  deposit(amount) {
    if (!Number.isInteger(amount) || amount <= 0) {
      throw new RangeError(`入金額は正の整数にしてください: ${amount}`);
    }
    this.#balance += amount;
    return this; // this を返すと、account.deposit(1).deposit(2) とつなげて呼べる
  }

  get balance() {
    return this.#balance; // account.balance と、() を付けずに読める
  }

  toString() {
    return `${this.owner} の口座（残高 ${this.#balance} 円）`;
  }
}

const account = new Account('alice');
account.deposit(1000).deposit(500);
console.log(String(account));
console.log(`account.balance = ${account.balance}`);
console.log(`account['#balance'] = ${account['#balance']}（別のプロパティ扱い）`);
try {
  account.deposit(-1);
} catch (err) {
  console.log(`${err.name}: ${err.message}`);
}
```

```sh
$ node account.mjs
alice の口座（残高 1500 円）
account.balance = 1500
account['#balance'] = undefined（別のプロパティ扱い）
RangeError: 入金額は正の整数にしてください: -1
```

| 書いたもの | 意味 | Python で言うと |
| --- | --- | --- |
| `constructor(owner)` | `new Account('alice')` のときに呼ばれる | `__init__` |
| `this.owner = owner` | 作ったオブジェクトにプロパティを付ける | `self.owner = owner` |
| `#balance` | クラスの外から読めないフィールド | `_balance`（ただし Python は「約束」だけ） |
| `get balance()` | ゲッター。`account.balance` と、`()` なしで読める | `@property` |
| `toString()` | `String(account)` やテンプレートリテラルで呼ばれる | `__str__` |
| `#balance in obj` | `obj` が `#balance` を持っているか（このクラスで作ったものか）。クラスの中でだけ書ける | `isinstance` に近い |
| `#balance in obj` | `obj` が `#balance` を持っているか（このクラスで作ったものか）。クラスの中でだけ書ける | `isinstance` に近い |
| `throw new RangeError(...)` | エラーを投げる（9節） | `raise ValueError(...)` |

`try { ... } catch (err) { ... }` は、`try` の中でエラーが投げられたら `catch` に進む書き方です（9節）。

Python の `_balance` は「触らないでね」という約束ですが、JavaScript の `#balance` は**本当に外から読めません**。クラスの外で `account.#balance` と書くと、実行する前に構文のエラーになります。

### 5.3 継承

```js
class SavingsAccount extends Account {
  constructor(owner, rate) {
    super(owner);            // 親の constructor を先に呼ぶ（呼ぶ前に this は使えない）
    this.rate = rate;
  }
  toString() {
    return `${super.toString()}、利率 ${this.rate * 100}%`;
  }
}
```

親の `#balance` は、子のクラスからも見えません（Python の `__balance` の名前の変換よりも厳しい）。子からは、親が用意したゲッターやメソッドを通して使います。

> 継承を何段も重ねると、どのメソッドがどこで定義されているかが分かりにくくなります。JavaScript では、クラスの継承より、**関数とオブジェクトを組み合わせる**書き方もよく使われます（React はクラスではなく関数でコンポーネントを書きます）。

### 5.4 for...of で回せるクラス: ジェネレータと Symbol.iterator

配列や `Map` は `for...of` で1つずつ取り出せます。自分のクラスも、決まった名前のメソッドを書くと `for...of` で回せるようになります（練習問題11の LRU キャッシュで使います）。

**手を動かす**: `range.mjs` を作り、次のように書いて実行します（完成形は [samples/range.mjs](samples/range.mjs)）。

```js
// function* はジェネレータ関数。yield のたびに値を1つ出して、そこで一時停止する
function* countUp(n) {
  for (let i = 1; i <= n; i++) yield i;
}
console.log([...countUp(3)]);

const it = countUp(2);
console.log(it.next(), it.next(), it.next());

class Shelf {
  #books = [];

  add(title) {
    this.#books.push(title);
    return this;
  }

  // for...of やスプレッドは、このメソッドを呼んで値を1つずつもらう
  *[Symbol.iterator]() {
    yield* this.#books.toReversed(); // 配列の中身を1つずつ yield する（新しく入れた順）
  }
}

const shelf = new Shelf().add('A').add('B').add('C');
for (const title of shelf) console.log(title);
console.log([...shelf], Object.keys(shelf));
```

```sh
$ node range.mjs
[ 1, 2, 3 ]
{ value: 1, done: false } { value: 2, done: false } { value: undefined, done: true }
C
B
A
[ 'C', 'B', 'A' ] []
```

| 書き方 | 何をするか |
| --- | --- |
| `function* 名前() { … }` | **ジェネレータ関数**。呼ぶと、すぐには中身を動かさず、「次の値をくれるもの」（イテレータ）を返す |
| `yield 値` | 値を1つ外に出して、次に頼まれるまで止まる（Python の `yield` と同じ） |
| `yield* 配列など` | 配列（や別のジェネレータ）の中身を、1つずつ `yield` する |
| `イテレータ.next()` | 次の `yield` まで進め、`{ value: 出した値, done: 終わったか }` を返す |
| `*[Symbol.iterator]() { … }` | クラスのメソッドの名前を `Symbol.iterator`（1.2節のシンボルの1つ）にすると、`for...of`・`[...x]` で回せる |
| `*keys() { … }` | ふつうの名前のメソッドもジェネレータにできる。`for (const k of x.keys())` で回す |

**なぜこの出力になるか**:
- `[ 1, 2, 3 ]`: スプレッドは、`done: true` になるまで `next()` を呼び続け、出てきた値を配列にします。
- `it.next()` の3回目: `n` が 2 なので、3回目はもう `yield` が無く、`{ value: undefined, done: true }` になります。
- `C B A`: `for...of` は `shelf[Symbol.iterator]()` を呼びます。そこで、逆順にした配列を1つずつ出しているからです。
- `Object.keys(shelf)` が `[]`: `#books` はクラスの外から見えないフィールドなので、キーとして数えられません。

## 6. 分割代入・スプレッド・`?.`・`??`

### 6.1 分割代入

```js
const [first, , third] = tasks;                           // 配列: 2つ目を飛ばす
const { title, done: isDone, priority = '普通' } = first;  // オブジェクト: 名前を変える・既定の値
const { id, ...rest } = tasks[1];                         // 残りをまとめる
function show({ title, done = false }) { ... }            // 引数でも使える
```

Python の `a, b = pair` や `first, *rest = items` に近い書き方です。オブジェクトはキーの名前で取り出すので、順番は関係ありません。

### 6.2 スプレッド

```js
const updated = { ...first, done: true };   // first をコピーし、done だけ変える
const merged = [...a, ...b];                // 配列をつなげる
Math.max(...numbers);                       // 配列を引数に展開する（Python の *args）
```

`Object.assign(書き込み先, 元1, 元2…)` という、似た関数もあります。元の中身を**書き込み先に書き込み**、書き込み先を返します。`Object.assign({}, a, b)` なら新しいオブジェクトですが、`Object.assign(a, b)` だと `a` そのものが変わります（練習問題3）。

**元のオブジェクトを変えずに、一部を変えた新しいオブジェクトを作る**書き方は、React（第8部）で毎日使います。ただし、コピーは**浅い**ことに注意します（8節）。

### 6.3 `?.` と `??`

```
config.db?.host = undefined
port || 3000 = 3000
port ?? 3000 = 0
```

**手を動かす**: REPL で `const port = 0` と打ってから、`port || 3000` と `port ?? 3000` を打ち比べてください。

- `a?.b` は、`a` が `null` か `undefined` なら、エラーにせず `undefined` を返します。`a?.()`（関数があれば呼ぶ）、`a?.[key]` もあります。
- `a ?? b` は、`a` が **`null` か `undefined` のときだけ** `b` を使います。`a || b` は `a` が falsy（`0` や `''` も）なら `b` を使うので、ポート番号の `0` や空文字列が正しい値のときに誤ります。**既定の値には `??` を使います**。

## 7. 配列のメソッドと反復

### 7.1 よく使うメソッド

| メソッド | 返すもの | Python で言うと |
| --- | --- | --- |
| `map(f)` | 各要素を変換した新しい配列 | `[f(x) for x in xs]` |
| `filter(f)` | 条件に合う要素の新しい配列 | `[x for x in xs if f(x)]` |
| `reduce(f, 初期値)` | 1つの値にまとめる | `functools.reduce` |
| `find(f)` / `findIndex(f)` | 最初に合う要素 / その位置（無ければ `undefined` / `-1`） | `next((x for x in xs if f(x)), None)` |
| `some(f)` / `every(f)` | 1つでも合うか / すべて合うか | `any(...)` / `all(...)` |
| `flatMap(f)` | 変換して1段平らにする | 二重のリスト内包表記 |
| `includes(x)` | 含むか | `x in xs` |
| `toSorted(f)` / `toReversed()` | 並べ替えた**新しい**配列 | `sorted(xs, key=...)` |
| `Object.groupBy(xs, f)` | キーごとに分けたオブジェクト | `itertools.groupby`（並べ替え不要） |

**手を動かす**: `tasks-summary.mjs` を作り、次のように書いて実行します（完成形は [samples/tasks-summary.mjs](samples/tasks-summary.mjs)）。

```js
const tasks = [
  { id: 1, title: '牛乳を買う', done: false, tags: ['買い物'], minutes: 10 },
  { id: 2, title: '第11章を読む', done: true, tags: ['勉強'], minutes: 90 },
  { id: 3, title: '練習問題を解く', done: false, tags: ['勉強', 'Node.js'], minutes: 120 },
  { id: 4, title: 'パンを買う', done: true, tags: ['買い物'], minutes: 5 },
];

// filter で「未完了」だけにして、map でタイトルだけにする
const todoTitles = tasks.filter((t) => !t.done).map((t) => t.title);
console.log('未完了:', todoTitles);

// reduce で、minutes を足し合わせる（0 から始める）
const total = tasks.reduce((sum, t) => sum + t.minutes, 0);
console.log(`合計 ${total} 分`);

// find で、最初に条件に合うものを1つ
const long = tasks.find((t) => t.minutes > 60);
console.log(`60分を超える最初のタスク: ${long.title}`);

// toSorted で、短い順に並べた新しい配列（tasks は変わらない）
const byMinutes = tasks.toSorted((a, b) => a.minutes - b.minutes);
console.log('短い順:', byMinutes.map((t) => t.title));
```

```sh
$ node tasks-summary.mjs
未完了: [ '牛乳を買う', '練習問題を解く' ]
合計 225 分
60分を超える最初のタスク: 第11章を読む
短い順: [ 'パンを買う', '牛乳を買う', '第11章を読む', '練習問題を解く' ]
```

`(t) => !t.done` は「`t` を受け取って `!t.done` を返す」アロー関数です（3.1節）。`filter` はこの関数が真を返した要素だけを集めます。`reduce((sum, t) => sum + t.minutes, 0)` は、`sum` を 0 から始めて、要素ごとに `sum + t.minutes` を次の `sum` にします。`reduce` の2つ目の引数（初期値）を省くと、配列の最初の要素が初期値になり、2つ目の要素から始まります（空の配列だと `TypeError` になるので、合計を出すときは初期値を必ず書きます）。`reduce` の2つ目の引数（初期値）を省くと、配列の最初の要素が初期値になり、2つ目の要素から始まります（空の配列だと `TypeError` になるので、合計を出すときは初期値を必ず書きます）。

ほかのメソッド（`some`、`flatMap`、`Object.groupBy` など）は、`samples/array-demo.mjs`（**中身は読まなくてよい**）で動きを確かめられます。

`map` と `filter` をつなげて書くと、「何をしているか」が `for` 文よりも読み取りやすくなります。ただし、1つの式に詰め込みすぎると読みにくくなるので、途中の結果に名前を付けることもためらわないでください。

### 7.2 sort の2つの落とし穴

```
toSorted()           : [ 1, 10, 100, 25, 9 ]
toSorted((a,b)=>a-b) : [ 1, 9, 10, 25, 100 ]
nums（元のまま）     : [ 10, 9, 1, 100, 25 ]
sort の後の nums     : [ 100, 25, 10, 9, 1 ]
```

**手を動かす**: REPL で `const nums = [10, 9, 1, 100, 25]` と打ち、`nums.toSorted()`、`nums.toSorted((a, b) => a - b)`、`nums` の順に打ってみてください。

**なぜこの出力になるか**:
- `toSorted()` が `[ 1, 10, 100, 25, 9 ]`: 比較関数が無いと、数を文字列 `'1'`・`'10'`・… にして、1文字目から辞書の順に比べます。`'100'` は `'25'` より前（`'1'` < `'2'`）、`'9'` がいちばん後ろです。
- `(a, b) => a - b`: 戻り値が負なら `a` を前、正なら `b` を前にします。`a - b` は「小さいほうが前」です。
- `nums（元のまま）`: `toSorted` は新しい配列を返し、`nums` を変えません。
- `sort の後の nums`: `sort` は `nums` そのものを並べ替えます（この行は、サンプルで `(a, b) => b - a`（大きい順）で `sort` した結果です）。

1. **比較関数を渡さないと、文字列として並べます**。数値は `(a, b) => a - b` を渡します（負なら a が前、正なら b が前）。複数の条件は `a.minutes - b.minutes || a.id - b.id` のように `||` でつなげます。
2. **`sort` は元の配列を書き換えます**（`reverse`、`splice` も）。元を残したいときは `toSorted`（`toReversed`、`toSpliced`）を使います。関数の引数で受け取った配列を `sort` すると、呼んだ側の配列まで並び変わってしまいます。

日本語の文字列は `a.localeCompare(b, 'ja')` で並べると、辞書に近い順になります。

### 7.3 反復の方法

| 書き方 | 使いどころ |
| --- | --- |
| `for (const x of xs)` | 値を順に。`break`・`continue`・`await`（第12章）が使える |
| `for (const [i, x] of xs.entries())` | 位置と値（Python の `enumerate`） |
| `xs.forEach((x) => ...)` | 途中でやめられない。`await` と組み合わせると期待どおりに動かない（第12章） |
| `for (const key in obj)` | オブジェクトのキー。プロトタイプのものまで含むので、代わりに `Object.keys` / `Object.entries` を使う |

キーと値の組を扱うなら、オブジェクトより **`Map`** が向いていることがあります。`Map` は文字列以外（オブジェクトなど）もキーにでき、入れた順番を保ち、`size` で数を数えられます。重複の無い集まりには **`Set`** を使います（Python の `dict` と `set` に対応）。

### 7.4 Map と Set

**手を動かす**: `map-demo.mjs` を作り、次のように書いて実行します（完成形は [samples/map-demo.mjs](samples/map-demo.mjs)）。

```js
const stock = new Map(); // キー → 値 の入れ物
stock.set('牛乳', 2).set('卵', 10); // set は Map 自身を返すので、つなげて書ける
console.log(stock.get('牛乳'), stock.get('パン'));
console.log(stock.has('卵'), stock.size);
stock.set('パン', 1);
for (const [name, n] of stock) console.log(`${name}: ${n}`);

console.log(stock.keys().next().value); // 先頭（いちばん前に入れたもの）のキー

const milk = stock.get('牛乳');
stock.delete('牛乳');
stock.set('牛乳', milk); // 消して入れ直すと、いちばん後ろに移る
console.log([...stock.keys()]);

const key = { id: 1 };
const names = new Map([[key, 'A']]); // [キー, 値] の配列から作れる
console.log(names.get(key), names.get({ id: 1 }));

const ips = new Set(['a', 'b', 'a']);
ips.add('c');
console.log(ips.size, ips.has('a'), [...ips]);

console.log(Object.keys({ b: 1, 10: 2, '09': 3, 2: 4 }));
console.log(Object.entries({ '/a': 2, '/b': 1 }));
```

```sh
$ node map-demo.mjs
2 undefined
true 2
牛乳: 2
卵: 10
パン: 1
牛乳
[ '卵', 'パン', '牛乳' ]
A undefined
3 true [ 'a', 'b', 'c' ]
[ '2', '10', 'b', '09' ]
[ [ '/a', 2 ], [ '/b', 1 ] ]
```

| 書き方 | 何をするか | 戻り値 |
| --- | --- | --- |
| `new Map()`・`new Map([[k, v], …])` | 空の Map・`[キー, 値]` の配列から作った Map | Map |
| `map.set(k, v)` | 値を入れる（あれば上書き。上書きでは順番は変わらない） | その Map |
| `map.get(k)` | 値を取り出す | 値（無ければ `undefined`） |
| `map.has(k)` | キーがあるか | `true` / `false` |
| `map.delete(k)` | キーを消す | 消したら `true` |
| `map.clear()`・`map.size` | 全部消す・数 | — |
| `for (const [k, v] of map)`・`map.keys()`・`map.values()`・`map.entries()` | **入れた順**に取り出す | — |
| `map.keys().next().value` | 先頭のキー（5.4節の `next()`） | キー |
| `new Set(配列)`・`set.add(x)`・`set.has(x)`・`set.size` | 重複の無い集まりを作る・足す・あるか・数 | — |
| `Object.keys(obj)`・`Object.entries(obj)` | オブジェクトのキーの配列・`[キー, 値]` の配列 | 配列 |

**なぜこの出力になるか**:
- `2 undefined`: `'パン'` はまだ入れていないので `undefined` です。
- `牛乳: 2 …`: Map は入れた順番を覚えていて、その順に取り出します。
- `[ '卵', 'パン', '牛乳' ]`: `delete` してから `set` すると「新しく入れた」ことになり、いちばん後ろに移ります。「使ったものを後ろに移す」と、**先頭がいちばん長く使われていないもの**になります（練習問題10の `memoize`、11の LRU キャッシュ）。
- `A undefined`: Map のキーは `===` と同じ考え方で比べます。`{ id: 1 }` を新しく書くと別のオブジェクトなので、別のキーです。
- `3 true [ 'a', 'b', 'c' ]`: `'a'` を2回入れても1つです。
- `[ '2', '10', 'b', '09' ]`: **オブジェクトのキーは、整数に見えるもの（`'2'`・`'10'`）が先に小さい順、ほかは入れた順**、という決まりがあります。`'09'` は先頭に `0` があるので「整数に見える」ものに入りません。順番が大事な集計には、オブジェクトではなく Map を使います。

## 8. 参照とコピー

### 8.1 オブジェクトは参照で受け渡される

**手を動かす**: REPL で次を打ちます。

```
> const original = { title: '牛乳を買う' }
> const alias = original
> alias.title = '豆乳を買う'
> original.title
'豆乳を買う'
```

`alias` を変えたのに、`original` も変わりました。`alias = original` は、オブジェクトをコピーしたのではなく、**同じオブジェクトを指す名前**をもう1つ作っただけだからです。

オブジェクト（配列も）を変数に入れたり、関数に渡したりしても、コピーは作られません。**同じオブジェクトを指す参照**が増えるだけです。これは Python のリストや辞書と同じです。

`===` は「同じオブジェクトか」を比べるので、中身が同じでも別のオブジェクトなら `false` です。

```
{ a: 1 } === { a: 1 } → false
```

### 8.2 浅いコピーと深いコピー

| 方法 | コピーの深さ | 注意 |
| --- | --- | --- |
| `{ ...obj }`、`[...arr]`、`Object.assign` | **浅い**（1段目だけ） | 中のオブジェクトや配列は共有される |
| `JSON.parse(JSON.stringify(obj))` | 深い | `Date` が文字列になる。`undefined`・関数は消え、`NaN` は `null` になる |
| `structuredClone(obj)` | 深い | `Date`・`Map`・`Set` もコピーできる。関数やクラスのインスタンス（`new` で作ったオブジェクト）のメソッドはコピーできない |

**手を動かす**: REPL で次を打ちます。

```
> const task = { title: '牛乳', tags: ['買い物'] }
> const shallow = { ...task }
> shallow.tags.push('急ぎ')
> task.tags
[ '買い物', '急ぎ' ]
> const deep = structuredClone(task)
> deep.tags.push('あとで')
> task.tags
[ '買い物', '急ぎ' ]
```

スプレッドで作った `shallow` は、`tags` の配列を `task` と共有しているので、`push` すると `task` も変わります。`structuredClone` で作った `deep` は、配列までコピーしているので、`task` は変わりません。`samples/copy-demo.mjs`（**中身は読まなくてよい**）では、JSON のコピーとの違いも確かめられます。最後の行の `DataCloneError` は、`structuredClone` にコピーできない値（関数など）を渡したときのエラーの名前です。

```
original.tags  = ["買い物","浅いコピーで追加"]（中の配列は共有している）
typeof viaJson.due = string（Date が文字列になる）
deep.due instanceof Date = true
関数はコピーできない: DataCloneError
```

「元のデータを変えずに一部を変えた新しいデータを作る」（**イミュータブル**な更新）は、React の state で必須になります。浅いコピーで中の配列を `push` すると、元のデータも変わってしまい、画面が更新されないバグになります（第8部 第42章）。

`Object.freeze` すると、そのオブジェクトは変更できなくなります（ただし freeze も浅い）。

## 9. エラー処理

### 9.1 投げる・受け取る

```js
try {
  JSON.parse(text);
} catch (err) {            // Python の except Exception as err
  console.error(err.message);
} finally {
  // 成功しても失敗しても実行する
}
```

**手を動かす**: REPL で次を打ちます。壊れた JSON を読もうとして投げられたエラーを、`catch` で受け取っています。

```
> try { JSON.parse('{x}'); } catch (err) { console.log(err.name, '/', err.message); }
SyntaxError / Expected property name or '}' in JSON at position 1 (line 1 column 2)
```

- 投げるのは、**`Error`（またはそれを継承したクラス）のインスタンス**にします。`throw 'エラー'` のように文字列を投げると、どこで起きたかの記録（**スタックトレース**）が残りません。
- 組み込みのエラーのクラス: `TypeError`（型が違う、`undefined` のプロパティを読んだ）、`RangeError`（範囲外）、`SyntaxError`（JSON の解析など）、`ReferenceError`（無い変数）。
- `catch` には**すべての**エラーが来ます。Python の `except ValueError:` のように種類で分けることはできないので、必要なら `if (err instanceof NotFoundError)` で分け、関係の無いエラーは `throw err` で投げ直します。**エラーを握りつぶす（`catch {}` で何もしない）のは、いちばん見つけにくいバグの原因**です。

### 9.2 独自のエラーと cause

```js
class NotFoundError extends Error {
  constructor(what, options) {
    super(`${what} が見つかりません`, options);
    this.name = 'NotFoundError';
  }
}
throw new NotFoundError('設定ファイル', { cause });   // 元のエラーをつなげる
```

```
NotFoundError: 設定ファイル が見つかりません
  原因: SyntaxError: Expected property name or '}' in JSON at position 2 (line 1 column 3)
```

**`cause`** に元のエラーを入れておくと、「何をしようとして失敗したか」（設定ファイルを読む）と「なぜ失敗したか」（JSON が壊れていた）の両方が残ります（Python の `raise ... from err`）。Node.js は、`cause` もまとめてスタックトレースに表示します。

非同期の処理のエラー（Promise の reject）は、第12章で扱います。

## 10. 正規表現

**正規表現**（regular expression）は、「文字列の形」を書くための小さな言語です。「数字だけか」「`2026-11-04` のような日付の形か」を確かめる、形に合う部分を取り出す・置き換える、のに使います。第13章の練習問題（ReDoS）、第14章の semver、第16章の引数の確かめと `grep` など、この先で何度も出てきます。書き方は Python の `re` モジュールとほとんど同じです。

ここでは、この教材の中で使う書き方だけを、REPL で1つずつ試します。

### 10.1 形に合うかを調べる: test

`/` と `/` で囲んだものが正規表現の値です（文字列を `'` で囲むのと同じ）。`正規表現.test(文字列)` は、文字列の**どこかに**合う部分があれば `true` を返します。

**手を動かす**: REPL で次を1行ずつ打ちます。

```
> /cat/.test('concatenate')
true
> /cat/.test('dog')
false
> /^cat/.test('concatenate')
false
> /^cat/.test('category')
true
> /^cat$/.test('category')
false
```

| 書き方 | 意味 |
| --- | --- |
| `cat` | 「c・a・t」がこの順に並んでいる所 |
| `^` | 文字列の先頭 |
| `$` | 文字列の最後 |

`^` と `$` が無いと「どこかに含む」、両方付けると「全体がこの形」という意味になります。**入力を確かめるときは、必ず `^` と `$` を両方付けます**（付け忘れると、`'abc123'` のような余計な文字の付いた入力も通ってしまいます）。

### 10.2 文字の種類

| 書き方 | 合う1文字 |
| --- | --- |
| `\d` | 数字 `0`〜`9`（digit） |
| `\w` | 英字・数字・`_`（word） |
| `\s` | 空白（スペース・タブ・改行など。space） |
| `\D`・`\W`・`\S` | 大文字にすると反対（数字以外・…・空白以外） |
| `.` | 改行以外の、どれでも1文字 |
| `[abc]` | `a` か `b` か `c` |
| `[a-z]`、`[0-9A-F]`、`[ぁ-ゖ]` | 範囲の中の1文字（`-` で範囲） |
| `[^abc]` | `a`・`b`・`c` **以外**の1文字（`[` の直後の `^` は「以外」） |
| `\.`、`\/`、`\(`、`\[`、`\\` | 記号そのもの |

`. * + ? ^ $ ( ) [ ] { } | \ /` の記号は特別な意味を持つので、記号そのものに合わせたいときは前に `\` を付けます。

**手を動かす**: 結果を予想してから打ちます。

```
> /^\d$/.test('7')
true
> /^\d$/.test('12')
false
> /^[abc]$/.test('b')
true
> /^[^abc]$/.test('b')
false
> /^a.c$/.test('a-c')
true
> /^a\.c$/.test('a-c')
false
> /^a\.c$/.test('a.c')
true
```

`\d` も `[abc]` も、合うのは**1文字だけ**です。`'12'` が `/^\d$/` に合わないのはそのためです。何文字も続けるには、次の繰り返しを使います。

### 10.3 繰り返しと「または」

| 書き方 | 意味 |
| --- | --- |
| `x+` | `x` が1回以上 |
| `x*` | `x` が0回以上（無くてもよい） |
| `x?` | `x` が0回か1回（あっても無くてもよい） |
| `x{4}`・`x{2,4}`・`x{2,}` | ちょうど4回・2〜4回・2回以上 |
| `a\|b` | `a` か `b` |
| `(…)` | まとめる。後ろの繰り返しは、まとめた全体にかかる。合った部分を後で取り出せる（10.4節） |
| `(?:…)` | まとめるだけで、取り出さない |

繰り返しの記号は、**直前の1つ**（1文字、`[…]`、`(…)`）にかかります。`https?` は「`http` の後に `s` が0回か1回」です。

**手を動かす**:

```
> /^\d+$/.test('2026')
true
> /^\d+$/.test('')
false
> /^\d*$/.test('')
true
> /^\d{3}-\d{4}$/.test('123-4567')
true
> /^https?:/.test('https://example.com')
true
> /^(GET|POST)$/.test('POST')
true
> /^GET|POST$/.test('GETTER')
true
> /^(GET|POST)$/.test('GETTER')
false
```

最後の2つを比べてください。`|` は、括弧が無いと正規表現の全体を左右に分けます。`/^GET|POST$/` は「`^GET`」または「`POST$`」なので、`'GETTER'` にも合ってしまいます。`(…)` で囲むと、`|` の範囲がその中だけになります。

組み合わせの例として、第16章で使う「1以上の整数（先頭に 0 を付けない）」は `/^[1-9]\d*$/` です。最初の1文字が `1`〜`9`、その後に数字が0個以上、という意味です。

```
> /^[1-9]\d*$/.test('10')
true
> /^[1-9]\d*$/.test('0')
false
> /^[1-9]\d*$/.test('007')
false
> /^[1-9]\d*$/.test('1e2')
false
```

### 10.4 合った部分を取り出す: match とグループ

`文字列.match(正規表現)` は、合わなければ `null`、合えば配列を返します。配列の `[0]` は合った部分の全体、`[1]` からは `(…)` で囲んだ部分（**グループ**）です。

**手を動かす**:

```
> '2026-11-04'.match(/^(\d{4})-(\d{2})-(\d{2})$/)
[
  '2026-11-04',
  '2026',
  '11',
  '04',
  index: 0,
  input: '2026-11-04',
  groups: undefined
]
> '2026/11/04'.match(/^(\d{4})-(\d{2})-(\d{2})$/)
null
```

`index` は合った場所、`input` は元の文字列です。取り出したものは、数字でも**文字列**（`'11'`）であることに注意してください。

何番目のグループかを数えるのは間違えやすいので、`(?<名前>…)` で**名前付きのグループ**にすると、`groups.名前` で取り出せます。

**手を動かす**: `parse-date.mjs` を作り、次のように書いて実行します（完成形は [samples/parse-date.mjs](samples/parse-date.mjs)）。

```js
// 年・月・日に名前を付けたグループ
const DATE = /^(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})$/;

function parseDate(text) {
  const m = text.match(DATE);
  if (m === null) return null; // 形が違う
  return {
    year: Number(m.groups.year), // 取り出したものは文字列なので、数にする
    month: Number(m.groups.month),
    day: Number(m.groups.day),
  };
}

console.log(parseDate('2026-11-04'));
console.log(parseDate('2026/11/04'));
console.log(parseDate('2026-11-04 です'));
```

```sh
$ node parse-date.mjs
{ year: 2026, month: 11, day: 4 }
null
null
```

3つ目が `null` なのは、`$` で「最後」を決めているからです。`正規表現.exec(文字列)` も、`match` と同じものを返します（書く順番が逆なだけ）。テストの `assert.match(文字列, 正規表現)` は、「合うこと」を確かめます。

### 10.5 置き換える・分ける: replace と split

| 書き方 | すること |
| --- | --- |
| `s.replace(/…/, 新しい文字列)` | 最初に合った**1か所だけ**を置き換える |
| `s.replace(/…/g, 新しい文字列)` | `g`（global）を付けると、**全部**を置き換える |
| 新しい文字列の中の `$1`・`$2` | 1番目・2番目のグループに合った部分 |
| `s.replace(/…/g, (合った部分, グループ1, グループ2, …) => 新しい文字列)` | 関数を渡すと、合った所ごとに呼ばれ、返した文字列で置き換える。2つ目からの引数には、グループに合った部分が順に入る |
| `s.split(/…/)` | 合った所で分ける |

**手を動かす**:

```
> '2026/11/04'.replace('/', '-')
'2026-11/04'
> '2026/11/04'.replace(/\//g, '-')
'2026-11-04'
> '2026-11-04'.replace(/(\d+)-(\d+)-(\d+)/, '$3/$2/$1')
'04/11/2026'
> '牛乳 2本、卵 10個'.replace(/\d+/g, (n) => String(Number(n) * 2))
'牛乳 4本、卵 20個'
> '2026-11-04'.replace(/(\d+)-(\d+)-(\d+)/, (all, y, m, d) => `${Number(m)}月${Number(d)}日`)
'11月4日'
> 'a  b   c'.split(' ')
[ 'a', '', 'b', '', '', 'c' ]
> 'a  b   c'.split(/\s+/)
[ 'a', 'b', 'c' ]
```

文字列で `replace('/', '-')` と書くと、1か所しか置き換わりません。全部なら `replaceAll('/', '-')` か、`g` を付けた正規表現です（`replaceAll` に正規表現を渡すときも `g` が必要です）。

### 10.6 フラグと、全部を探す: match(/…/g)・matchAll

正規表現の最後の `/` の後に付ける文字を**フラグ**と言います。

| フラグ | 意味 |
| --- | --- |
| `g` | 1つで終わらず、全部を対象にする（global） |
| `i` | 大文字と小文字を区別しない（ignore case） |
| `u` | 文字を Unicode のコードポイントで扱う（1.6節のサロゲートペアを1文字として扱う） |

**手を動かす**:

```
> /^abc$/i.test('ABC')
true
> '牛乳 2本、卵 10個'.match(/\d+/)
[ '2', index: 3, input: '牛乳 2本、卵 10個', groups: undefined ]
> '牛乳 2本、卵 10個'.match(/\d+/g)
[ '2', '10' ]
> [...'牛乳 2本、卵 10個'.matchAll(/(\d+)(本|個)/g)].map((m) => `${m[2]}: ${m[1]}`)
[ '本: 2', '個: 10' ]
```

- `g` を付けた `match` は、合った部分の文字列の配列を返します（グループは取り出せません。合わなければ `null`）
- グループも欲しいときは **`matchAll`**（`g` が必要）です。合った所ごとに、10.4節と同じ形の配列が順に出てきます。`[...…]` で配列にしてから `map` します（6.2節のスプレッド）

**`g` を付けた正規表現を `test` で使い回すときの落とし穴**: `g` の付いた正規表現は、次にどこから探すかを `lastIndex` に覚えています。

```
> const re = /a/g
undefined
> re.test('a')
true
> re.test('a')
false
```

同じ `'a'` なのに2回目は `false` です。1回目で `lastIndex` が 1 になり、2回目は1文字目の後ろから探したからです。**`test` だけに使う正規表現には `g` を付けません**（どうしても使い回すなら、毎回 `re.lastIndex = 0` にします）。

### 10.7 文字列から作る: new RegExp

`/…/` の中身はコードに書いたときに決まります。利用者が打った文字など、実行するまで分からないものから作るときは `new RegExp(文字列, フラグ)` を使います。

**手を動かす**:

```
> new RegExp('a.c', 'i').test('ABC')
true
> new RegExp('^\\d+$').test('123')
true
> new RegExp('(')
Uncaught SyntaxError: Invalid regular expression: /(/: Unterminated group
> const word = '1+1'
undefined
> new RegExp(word).test('1+1=2')
false
> new RegExp(RegExp.escape(word)).test('1+1=2')
true
```

- 文字列の中では `\` そのものを `\\` と書きます（`'^\\d+$'`）。`'^\d+$'` と書くと、文字列になった時点で `\` が消えてしまいます
- 正しくない正規表現は、作るときに `SyntaxError` が投げられます。利用者の入力から作るなら `try` / `catch`（9.1節）で受け取ります（第16章の `grep` で使います）
- `+` や `.` を「記号そのもの」として探したいなら、`RegExp.escape(文字列)` で特別な記号に `\` を付けてから渡します（Node.js 24 から使えます）

### 10.8 気をつけること

- 正規表現は短く書ける代わりに、読みにくくなりがちです。名前付きのグループやコメントで意味を残し、単純なことなら `startsWith`・`includes`・`split` で済ませます
- 正規表現のエンジンは、合わなかったときに戻って別の合わせ方を試します（**バックトラック**）。書き方によっては、ある入力でこれが爆発的に増え、プログラムが何秒も止まります。第13章の練習問題6（ReDoS）で確かめます
- Python との対応: `re.fullmatch(r'\d+', s)` → `/^\d+$/.test(s)`、`re.search` → `s.match(/…/)`、`re.findall` → `s.match(/…/g)`、`re.finditer` → `s.matchAll(/…/g)`、`re.sub` → `s.replace(/…/g, …)`、`m.group('year')` → `m.groups.year`、`re.escape` → `RegExp.escape`

## 11. Python との対応表

| Python | JavaScript | 注意 |
| --- | --- | --- |
| `None` | `null` / `undefined` | 2つある。「値が無い」を表すなら `null`、未設定は `undefined` |
| `True` / `False` | `true` / `false` | |
| `and` / `or` / `not` | `&&` / `\|\|` / `!` | `\|\|` は「最初の truthy な値」を返す |
| `len(xs)` | `xs.length` | 文字列はサロゲートペアに注意（1.6節） |
| `f"{x}"` | `` `${x}` `` | |
| `x in d` | `key in obj`、`Object.hasOwn(obj, key)`、`map.has(key)` | `in` はプロトタイプのものも見る |
| `d.get(k, 既定)` | `obj[k] ?? 既定` | |
| `[f(x) for x in xs if g(x)]` | `xs.filter(g).map(f)` | |
| `sorted(xs, key=k)` | `xs.toSorted((a, b) => k(a) - k(b))` | 比較関数を渡す |
| `a, *rest = xs` | `const [a, ...rest] = xs` | |
| `def f(*args, **kwargs)` | `function f(...args)`、`function f({ a, b })` | キーワード引数は無いので、オブジェクトで渡す |
| `lambda x: x * 2` | `(x) => x * 2` | |
| `nonlocal` | 不要 | |
| `self` | `this` | 呼び方で決まる（4節） |
| `__init__` / `__str__` | `constructor` / `toString` | |
| `@property` | `get name() {}` | |
| `_private` | `#private` | 本当に外から読めない |
| `raise ... from err` | `throw new Error(msg, { cause: err })` | |
| `copy.copy` / `copy.deepcopy` | `{ ...obj }` / `structuredClone(obj)` | |
| `dict` / `set` | `Object`・`Map` / `Set` | |

## まとめ

- 比較は `===`。数値は浮動小数点数だけで、`2⁵³` を超える整数は正確でない。falsy は8つで、`[]` と `{}` は真。
- `const` を基本にし、変数はブロックスコープ。`var` は使わない。
- 関数は作られた場所の変数を覚えている（クロージャ）。状態を隠すのに使える。
- `this` は呼び方で決まる。メソッドを関数として渡すと失われるので、`bind` かアロー関数で包む。コールバックはアロー関数、メソッドは `name() {}`。
- クラスはプロトタイプの上に作られている。`#private` は本当に外から読めない。
- 分割代入とスプレッドで、元を変えずに新しいオブジェクトを作る。既定の値は `??`。
- 配列のメソッドで集計する。`sort` は元を書き換え、比較関数が無いと文字列として並べる。
- オブジェクトは参照で渡される。スプレッドは浅いコピー、`structuredClone` は深いコピー。
- エラーは `Error` を投げ、`cause` で原因をつなげる。握りつぶさない。
- 正規表現は `^…$` で全体の形を確かめ、`match` と名前付きのグループで取り出し、`g` を付けた `replace`・`matchAll` で全部を扱う。`test` に使う正規表現には `g` を付けない。

## 練習問題

[exercises/README.md](exercises/README.md) に11問あります（基本 → 応用 → 発展の順）。解答は [solutions/README.md](solutions/README.md) です。

## 参考資料

- MDN「JavaScript ガイド」: https://developer.mozilla.org/ja/docs/Web/JavaScript/Guide
- MDN「等価性の比較と同一性」: https://developer.mozilla.org/ja/docs/Web/JavaScript/Equality_comparisons_and_sameness
- MDN「クロージャ」: https://developer.mozilla.org/ja/docs/Web/JavaScript/Closures
- MDN「this」: https://developer.mozilla.org/ja/docs/Web/JavaScript/Reference/Operators/this
- MDN「継承とプロトタイプチェーン」: https://developer.mozilla.org/ja/docs/Web/JavaScript/Inheritance_and_the_prototype_chain
- MDN「structuredClone()」: https://developer.mozilla.org/ja/docs/Web/API/Window/structuredClone
- MDN「正規表現」: https://developer.mozilla.org/ja/docs/Web/JavaScript/Guide/Regular_expressions
- ECMAScript の仕様（毎年6月ごろに新しい版が出ます）: https://tc39.es/ecma262/

前: [第3部の目次](../README.md) ／ 次の章: [第12章 非同期処理](../ch12-async/README.md)
