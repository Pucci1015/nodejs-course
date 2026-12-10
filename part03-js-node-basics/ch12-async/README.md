# 第12章 非同期処理

Node.js のプログラムは、ファイルを読む、データベースに問い合わせる、別のサーバに HTTP のリクエストを送る、といった**待ち時間のある処理**だらけです。Node.js では、待っている間にプログラムを止めず、終わったら続きを実行する**非同期**の書き方をします。
この章では、非同期の書き方が「コールバック → Promise → async/await」と移り変わった理由をたどり、失敗の扱い、複数の処理を同時に待つ方法、待つのをやめる方法までを身につけます。第2部 第10章の練習問題で見た「1つのリクエストの例外でサーバが止まる」「待っている間に別のリクエストが割り込む」問題を、async/await で書いたときにどうなるかも、ここで分かります。

| 項目 | 内容 |
| --- | --- |
| 所要時間の目安 | 4〜5時間 |
| 前提 | 第11章（関数、クロージャ、エラー処理） |
| この章のゴール | コールバック・Promise・async/await の関係を説明できる / 失敗を取りこぼさずに受け取れる / 直列と並行を使い分け、時間を見積もれる / `Promise.all`・`allSettled`・`race`・`any` を使い分けられる / ループの中の `await` の落とし穴を避けられる / `AbortSignal` で待つのをやめられる |

| フォルダ | 中身 |
| --- | --- |
| [samples/](samples/) | 本文で書くプログラムの完成形と、Promise・unhandled rejection・AbortController をまとめて確かめるプログラム |
| [exercises/](exercises/) | 練習問題 |
| [solutions/](solutions/) | 模範解答 |

> **読み方**
> - この章のコマンドは、すべて `~/dev/part03/ch12-async/` で実行します。第11章の最初に、第3部のフォルダを丸ごと `~/dev/part03` にコピーしてあるので、移動するだけです。
>
>   ```sh
>   $ cd ~/dev/part03/ch12-async
>   ```
>
>   第11章をまだやっていないときは、第11章の「読み方」のコピーを先に行ってください。
> - 「**手を動かす**」の所は、新しいファイルに書いて動かすか、REPL に打ってください。ファイルの完成形は `samples/` にあります。「中身は読まなくてよい」と書いたサンプルは、動かして結果を見るだけで十分です。
> - 時間の表示（`300ms` など）は、この教材の作成時に Node.js 26 で実行したものです。数ミリ秒の違いは毎回出ます。

## この章で学ぶことを、後でどこで使うか

| この章で学ぶこと | 後で使う場面 |
| --- | --- |
| コールバックと Promise（2〜3節） | 第14章・第15章で Node.js の API（`fs`・`stream`・`events`）を使うとき |
| async/await と try/catch（4〜5節） | 第4部・第5部のサーバのほぼすべての処理（ファイル、データベース、他の API） |
| unhandled rejection（5節） | 第4部・第5部で「1つのリクエストの失敗でサーバ全体が止まる」のを防ぐとき |
| 直列と並行、`Promise.all`（6〜7節） | 第5部の API で、複数のデータをまとめて取るとき。第8部の React で API を呼ぶとき |
| `AbortSignal`（8節） | 第4部のタイムアウト、第8部で画面を離れたときに通信をやめるとき |
| コールバックを Promise にする・`queueMicrotask`（3.5節） | 第13章のマイクロタスク、第15章の Node.js の API |

---

## 1. なぜ非同期なのか

### 1.1 待ち時間の長さ

コンピュータの中の処理の速さを比べると、「待つ」ことの重さが分かります（数字はおおよその桁です）。

| 処理 | かかる時間の目安 |
| --- | --- |
| 変数の足し算 | 1ナノ秒より短い |
| メモリから読む | 100ナノ秒 |
| SSD から 4KB を読む | 数十〜100マイクロ秒 |
| 同じ Mac の中の HTTP のやり取り（第2部） | 0.1〜1ミリ秒 |
| 日本国内のサーバとの往復 | 10〜30ミリ秒 |
| 海外のサーバとの往復 | 100〜300ミリ秒 |

足し算1回を1秒に引き伸ばすと、海外のサーバとの往復は**数年**にあたります。その間、プログラムが何もせずに待っているのはもったいない、というのが非同期の出発点です。

### 1.2 Node.js と Flask の違い

Flask は **WSGI**（Python の Web アプリと、それを動かすサーバをつなぐ決まり）の上で動きます。WSGI のサーバは、1つのリクエストを1つの**スレッド**（プログラムの中で、命令を順に実行していく流れ。1つのプログラムが複数持てる）か**プロセス**（動いているプログラム1つ1つ）に担当させます。データベースの結果を待っている間、そのスレッドは止まっていますが、他のリクエストは別のスレッドが処理します。

Node.js は、JavaScript を実行するスレッドが**1つだけ**です。そこで、待ち時間のある処理は「始めるだけ」にして、終わったら知らせてもらい、その間に他のリクエストの処理を進めます。

```js
const text = fs.readFileSync('big.txt', 'utf8'); // 同期: 読み終わるまで、このスレッドは何もできない
fs.readFile('big.txt', 'utf8', (err, text) => { ... }); // 非同期: 読み始めるだけで、すぐ次の行へ進む
```

サーバで同期の関数を使うと、1人のリクエストのためにファイルを読んでいる間、**他のすべての利用者が待たされます**。この仕組み（イベントループ）は第13章で詳しく見ます。この章では、非同期の処理をどう**書く**かに集中します。

## 2. コールバック

### 2.1 エラーファーストのコールバック

Node.js の古い API は、最後の引数に**コールバック**（終わったら呼んでもらう関数）を渡します。コールバックは `(err, 結果)` の順で呼ばれます（**エラーファースト**）。

**手を動かす**: `read-callback.mjs` を作り、次のように書いて実行します（完成形は [samples/read-callback.mjs](samples/read-callback.mjs)）。`fs.readFile(ファイル名, 'utf8', コールバック)` は、ファイルを文字列として読む関数です。

```js
import fs from 'node:fs';

console.log('1. 読み始める');

fs.readFile('README.md', 'utf8', (err, text) => {
  if (err) {
    console.log('読めませんでした:', err.code);
    return;
  }
  console.log(`3. README.md は ${text.length} 文字`);
});

fs.readFile('no-such-file.txt', 'utf8', (err, text) => {
  if (err) {
    console.log('3. no-such-file.txt は読めませんでした:', err.code);
    return;
  }
  console.log(text);
});

console.log('2. readFile の次の行（読み終わるのを待たない）');
```

```sh
$ node read-callback.mjs
1. 読み始める
2. readFile の次の行（読み終わるのを待たない）
3. no-such-file.txt は読めませんでした: ENOENT
3. README.md は 19689 文字
```

| 書き方 | 何をするか |
| --- | --- |
| `fs.readFile(ファイル名, 'utf8', コールバック)` | ファイルを文字列として読み始める。読み終わったら（失敗したら）コールバックを呼ぶ。`readFile` 自身は何も返さない |
| コールバック `(err, text) => { … }` | 失敗なら `err` にエラー（`text` は `undefined`）、成功なら `err` は `null` で `text` に中身 |
| `err.code` | エラーの種類を表す短い文字列。`ENOENT` は「そのファイルはありません」（Error NO ENTry） |

**なぜこの出力になるか**:
- `2.` が `3.` より先: `readFile` は「読み始める」だけで、読み終わるのを待たずに次の行へ進みます。コールバックは、ファイルの最後の行まで実行し終わった後、読み終わったときに呼ばれます。
- `no-such-file.txt` が先: 無いファイルは、探してすぐに失敗が分かります。中身を読む `README.md` より早く終わりました。呼んだ順ではなく、**終わった順**にコールバックが呼ばれます。
- 文字数は、README を直すと変わります。

もう少し長い例を動かしてみます（中身は読まなくてよい）。

```sh
$ node samples/callback-demo.mjs
1. readFile を2つ呼ぶ（結果はまだ来ない）
2. readFile の次の行（ファイルを待たずに先へ進む）。(A) と (B) は、終わった順に表示される
(B) 無いファイル: ENOENT
(A) 読み終わった: 64 行
3. コールバック版: 2680 バイト
4. async/await 版: 2680 バイト
```

**なぜこの出力になるか**:
- `readFile` を呼んだ直後の行（2）が、結果（A・B）より先に表示されます。上の `read-callback.mjs` と同じ理由です。
- 先に呼んだ (A) より、後に呼んだ (B) が先に終わりました。**非同期の処理は、呼んだ順に終わるとは限りません**。
- 失敗しても例外は投げられず、`err` に入ってきます。`if (err)` を書き忘れると、失敗に気付けません。

### 2.2 コールバック地獄

処理をつなげるたびに、コールバックの中にコールバックを書くことになります。

```js
fs.readFile(src, 'utf8', (err, text) => {
  if (err) return done(err);
  fs.mkdir(work, { recursive: true }, (err) => {
    if (err) return done(err);
    fs.writeFile(dest, text.toUpperCase(), (err) => {
      if (err) return done(err);
      fs.stat(dest, (err, stat) => {
        if (err) return done(err);
        done(null, stat.size);
      });
    });
  });
});
```

右へ右へと深くなり（**コールバック地獄**）、すべての段で `if (err) return done(err)` を書く必要があります。さらに、「コールバックを2回呼んでしまう」「1回も呼ばない」というバグも起きやすい形です。

## 3. Promise

### 3.1 後で結果が入る箱

**Promise** は、「まだ終わっていない処理の結果」を表すオブジェクトです。3つの状態のどれかにあります。

| 状態 | 意味 |
| --- | --- |
| pending（待機中） | まだ終わっていない |
| fulfilled（成功） | 値が入った |
| rejected（失敗） | エラーが入った |

一度 fulfilled か rejected になったら、もう変わりません。

Promise の動きをまとめて確かめるサンプルです（中身は読まなくてよい）。3節と4節の結果が順に表示されます。

```sh
$ node samples/promise-demo.mjs
== 1. Promise は「後で結果が入る箱」==
作った直後: Promise { <pending> }
待った後:   Promise { '結果' }
```

### 3.2 then と catch

```js
delay(10, 'こんにちは')
  .then((text) => text.length)          // 値を返す → 次の then に渡る
  .then((n) => delay(10, n * 2))        // Promise を返す → それが終わるのを待ってから次へ
  .catch((err) => '代わりの値')          // どこかで失敗したら、ここまで飛ぶ
  .finally(() => console.log('後片付け'));
```

```
== 3. 失敗は catch まで飛ぶ（途中の then は飛ばされる）==
  catch: ネットワークが切れた
  その後の then: 代わりの値
  finally: 成功でも失敗でも実行
```

`then` は**新しい Promise を返す**ので、つなげて書けます。コールバック地獄の入れ子が、縦の1列になります。エラーは途中の `then` を飛ばして `catch` まで届くので、エラーの処理を1か所にまとめられます。

### 3.3 Promise を作る

```js
function delay(ms, value) {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}
```

`new Promise` に渡す関数は、`resolve`（成功させる）と `reject`（失敗させる）を受け取ります。この関数は**すぐに**（同期的に）実行され、`resolve` や `reject` は**最初の1回だけ**が有効です（2回呼んでも無視されるので、コールバックの「2回呼ぶ」バグが起きません）。

`setTimeout(関数, ms)` は、`ms` ミリ秒たったら関数を呼ぶ関数です。上の `delay` は、「`ms` ミリ秒たったら `value` で成功する Promise」を返します。

**手を動かす**: `delay.mjs` を作り、次のように書いて実行します（完成形は [samples/delay.mjs](samples/delay.mjs)）。3.2節の `then` と `catch` を、自分で確かめます。

```js
function delay(ms, value) {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

function delayFail(ms, message) {
  return new Promise((resolve, reject) => setTimeout(() => reject(new Error(message)), ms));
}

const p = delay(500, 'こんにちは');
console.log('作った直後:', p);

p.then((text) => {
  console.log('500ms 後:', text);
  return text.length;
})
  .then((n) => {
    console.log('文字数:', n);
    return delayFail(100, 'わざと失敗');
  })
  .then(() => {
    console.log('ここは表示されない（前で失敗したので飛ばされる）');
  })
  .catch((err) => {
    console.log('catch:', err.message);
  })
  .finally(() => {
    console.log('finally: 成功でも失敗でも実行');
  });
```

```sh
$ node delay.mjs
作った直後: Promise { <pending> }
500ms 後: こんにちは
文字数: 5
catch: わざと失敗
finally: 成功でも失敗でも実行
```

| 書き方 | 何をするか | 戻り値 |
| --- | --- | --- |
| `new Promise((resolve, reject) => { … })` | Promise を作る。渡した関数はすぐ実行される。中で `resolve(値)` を呼ぶと成功、`reject(エラー)` を呼ぶと失敗 | pending の Promise |
| `p.then(f)` | `p` が成功したら `f(値)` を呼ぶ。`f` が返した値（Promise なら、その結果）が次に渡る | 新しい Promise |
| `p.catch(f)` | `p`（か、その前のどこか）が失敗したら `f(エラー)` を呼ぶ。`f` が返した値で、そこから先は成功に戻る | 新しい Promise |
| `p.finally(f)` | 成功でも失敗でも `f()` を呼ぶ。値は変えずに次へ渡す | 新しい Promise |
| `Promise.resolve(値)`・`Promise.reject(エラー)` | すでに成功した・失敗した Promise を作る | Promise |

**なぜこの出力になるか**:
- `作った直後: Promise { <pending> }`: `setTimeout` は予約をするだけなので、作った直後は、まだ `resolve` が呼ばれていません。
- `500ms 後` → `文字数`: 1つ目の `then` が返した `text.length`（5）が、2つ目の `then` の `n` に渡ります。
- `ここは表示されない`: 2つ目の `then` が返した `delayFail(…)` が失敗したので、その次の `then` は飛ばされ、`catch` まで進みます。
- `finally`: 前が成功でも失敗でも呼ばれます。

`delayFail` の行を `delay(100)` に変えて、もう一度実行してみてください。今度は「ここは表示されない」が表示され、`catch:` は表示されません。

コールバックの関数は、`util.promisify` で Promise を返す関数に変えられます。`fs` のように、`fs/promises`（`fs.promises`）として最初から Promise 版が用意されているものもあります（第15章）。

```js
import { promisify } from 'node:util';
const readFile = promisify(fs.readFile);
```

### 3.4 then のコールバックは、いつ呼ばれるか

（3.5節の後に読む `queueMicrotask` も、この「次の機会」に関数を呼ぶ関数です。）

```
== 5. new Promise の中の同期の処理は、すぐに実行される ==
  (1) new Promise の前
  (2) new Promise に渡した関数の中（すぐ実行される）
  (3) new Promise の後
  (4) then の中: 済み（すでに resolve 済みでも、次の機会まで待つ）
```

Promise がすでに成功していても、`then` のコールバックは**今実行しているコードが終わってから**呼ばれます。これは「コールバックが、あるときは同期で、あるときは非同期で呼ばれる」ことによる混乱を防ぐための決まりです。この「次の機会」が何なのか（**マイクロタスク**）は、第13章で説明します。今は「今実行しているコードが終わった直後」とだけ覚えておけば十分です。

### 3.5 コールバックの関数を、自分で Promise にする

`util.promisify` が中でしていることを、自分で書いてみます（練習問題5で、もっときちんとした版を作ります）。

**手を動かす**: `my-promisify.mjs` を作り、次のように書いて実行します（完成形は [samples/my-promisify.mjs](samples/my-promisify.mjs)）。

```js
import fs from 'node:fs';

// コールバックの関数 fn を受け取り、「Promise を返す関数」を返す
function toPromise(fn) {
  return (...args) =>
    new Promise((resolve, reject) => {
      // 最後の引数に、自分で作ったコールバックを足して、元の関数を呼ぶ
      fn(...args, (err, value) => {
        if (err) reject(err);
        else resolve(value);
      });
    });
}

const readFile = toPromise(fs.readFile);
const text = await readFile('README.md', 'utf8');
console.log('読めた:', text.split('\n')[0]);
try {
  await readFile('no-such-file.txt', 'utf8');
} catch (err) {
  console.log('失敗:', err.code);
}

console.log('1. queueMicrotask で予約する');
queueMicrotask(() => console.log('3. queueMicrotask の中'));
console.log('2. queueMicrotask の次の行');
```

```sh
$ node my-promisify.mjs
読めた: # 第12章 非同期処理
失敗: ENOENT
1. queueMicrotask で予約する
2. queueMicrotask の次の行
3. queueMicrotask の中
```

| 書き方 | 何をするか |
| --- | --- |
| `(...args) => …` | 渡された引数をすべて配列で受け取る（第11章3.5節の残りの引数） |
| `fn(...args, コールバック)` | 受け取った引数の後ろに、コールバックを1つ足して呼ぶ |
| `queueMicrotask(関数)` | 今動いているコードが終わった直後に、関数を呼ぶ予約をする（3.4節の `then` のコールバックと同じ時期） |

**なぜこの出力になるか**:
- `読めた:` と `失敗:`: `toPromise(fs.readFile)` が返した関数を `readFile('README.md', 'utf8')` と呼ぶと、`fs.readFile('README.md', 'utf8', 自分のコールバック)` が呼ばれます。読めたら `resolve(中身)`、無ければ `reject(err)` なので、`await` と `try`/`catch` で受け取れます。
- `3.` が最後: `queueMicrotask` は予約をするだけです。予約した関数は、`2.` の行まで実行し終わった直後に呼ばれます。「いつも少し後で呼ぶ」ことを約束したいとき（練習問題5の `callbackify`）に使います。

## 4. async / await

### 4.1 同期のように書ける

**`async` 関数**の中では、**`await`** で Promise の結果を待てます。

```js
async function copyUpperCaseAsync(src, dest) {
  const text = await readFile(src, 'utf8');
  await fs.promises.mkdir(work, { recursive: true });
  await fs.promises.writeFile(dest, text.toUpperCase());
  const stat = await fs.promises.stat(dest);
  return stat.size;
}
```

2.2節のコールバック地獄と同じ処理が、上から下へ読めるようになりました。`await` は「この Promise が終わるまで、**この関数の続き**を後回しにする」という意味で、スレッドを止めるわけではありません。待っている間、Node.js は他の処理を進めます。

**手を動かす**: 3.3節の `delay.mjs` を、async/await で書き直します。`delay-await.mjs` を作り、`delay` と `delayFail` の2つの関数はそのままコピーして、その下を次のように書きます（完成形は [samples/delay-await.mjs](samples/delay-await.mjs)）。

```js
async function main() {
  try {
    const text = await delay(500, 'こんにちは');
    console.log('500ms 後:', text);
    console.log('文字数:', text.length);
    await delayFail(100, 'わざと失敗');
    console.log('ここは表示されない');
  } catch (err) {
    console.log('catch:', err.message);
  } finally {
    console.log('finally: 成功でも失敗でも実行');
  }
  return 'main の戻り値';
}

const result = main();
console.log('main() の戻り値:', result);
console.log('await すると:', await result);
```

```sh
$ node delay-await.mjs
main() の戻り値: Promise { <pending> }
500ms 後: こんにちは
文字数: 5
catch: わざと失敗
finally: 成功でも失敗でも実行
await すると: main の戻り値
```

**なぜこの出力になるか**:
- `main() の戻り値: Promise { <pending> }` が最初: `main()` は、最初の `await` まで進むと、そこで「続きは後で」として、すぐに Promise を返します。`main` の残りは、500ms 後に動きます。
- `catch: わざと失敗`: `await delayFail(…)` の Promise が失敗すると、その行で例外が投げられたのと同じになり、`catch` に進みます。
- `await すると: main の戻り値`: `main` の `return` の値は、返した Promise の結果になります。`await` すると取り出せます。

`then` のつながりが、ふつうの `try`/`catch`/`finally` になりました。`main()` が `'main の戻り値'` ではなく Promise を返していることにも注目してください（次の4.2節）。

### 4.2 async 関数は必ず Promise を返す

```
== 4. async 関数は、必ず Promise を返す ==
  getUser(1) の戻り値: Promise { <pending> }
  await した値: { id: 1, name: 'alice' }
  try/catch で受け取れる: RangeError: id が正しくありません: 0
```

| async 関数の中で | 返した Promise は |
| --- | --- |
| `return 値` | その値で fulfilled |
| `throw err`（または、`await` した Promise が失敗） | `err` で rejected |

`await` した Promise が失敗すると、その場所で例外が投げられたのと同じになり、**ふつうの `try`/`catch` で受け取れます**。

### 4.3 トップレベル await

ES Modules（`.mjs`）では、関数の外でも `await` を使えます（**トップレベル await**）。上の `delay-await.mjs` の最後の行も、関数の外の `await` です。この章のサンプルは、これを使っています。CommonJS（第14章）では使えません。REPL でも、`await` をそのまま打てます。

## 5. 失敗を取りこぼさない

### 5.1 unhandled rejection

失敗した Promise を、誰も `catch` も `await` もしないと、**unhandled rejection**（処理されなかった失敗）になります。今の Node.js は、**既定でプロセスを終了します**。

次のサンプルで確かめます（中身は読まなくてよい）。引数の数字（1〜4）で、場面を選びます。`echo $?` は、直前のコマンドの**終了コード**を表示するコマンドです（0 なら正常、それ以外なら異常終了）。

```sh
$ node samples/unhandled-demo.mjs 1
saveLog を呼ぶ（await しない）
file:///.../unhandled-demo.mjs:8
...
Error: ログの保存に失敗: ログイン
    at Timeout._onTimeout (...)

Node.js v26.13.0
$ echo $?
1
```

100ミリ秒後に表示するはずだった「この行は表示されるか？」は表示されませんでした。サーバなら、1つのリクエストの中で await し忘れた1行のせいで、**サーバ全体が止まります**（第2部 第10章の練習問題6で、存在しない番号で例外を起こしてサーバが止まったのと同じ結果です）。

> Node.js 14 までは、警告を表示するだけで動き続けていました（15 から終了するように変わりました）。古い記事の説明と動きが違うことがあるので、注意してください。

### 5.2 よくある取りこぼし

```js
try {
  saveLog('ログイン');   // await が無い → try を抜けた後で失敗する
} catch (err) {
  // ここには来ない
}
```

`try`/`catch` が受け取れるのは、`try` の中で**同期的に投げられた例外**と、**`await` した Promise の失敗**だけです。`await` を書き忘れると、失敗は `try` の外で起きます（`node samples/unhandled-demo.mjs 2`）。

| 書き方 | 失敗を受け取れるか |
| --- | --- |
| `await saveLog()` を `try` の中で | 受け取れる |
| `saveLog().catch((err) => ...)` | 受け取れる |
| `saveLog()` だけ | 受け取れない（unhandled rejection） |
| `const p = saveLog();` → 後で `p.catch(...)` | 失敗した時点で `catch` が無いと、間に合わない（`node samples/unhandled-demo.mjs 3`） |
| `return saveLog()`（async 関数の中で） | 呼んだ側が await すれば受け取れる |

「結果を待たなくてよい処理」（ログを送る、通知を出す）でも、**失敗を受け取る `catch` は必ず付けます**。typescript-eslint（TypeScript のコードを ESLint で調べるための道具）の `no-floating-promises` というルール（第7部・第11部）を使うと、await し忘れを自動で見つけられます。

### 5.3 最後の砦

```js
process.on('unhandledRejection', (reason) => {
  console.error('[unhandledRejection]', reason);
  process.exitCode = 1;
});
```

`unhandledRejection` のイベントでログを残せます（`node samples/unhandled-demo.mjs 4`）。ただし、ここに来た時点で「どこかの処理が途中で失敗したまま」なので、**動き続けるのは危険**です。本番では、ログを送ってからプロセスを終了し、プロセスを管理する仕組み（第12部）に再起動させるのが一般的です。これは**取りこぼしを直すための記録**であって、エラーを処理する場所ではありません。

## 6. 順番に待つか、同時に待つか

### 6.1 直列と並行

**手を動かす**: `timing.mjs` を作り、次のように書いて実行します（完成形は [samples/timing.mjs](samples/timing.mjs)）。`fakeFetch` は「ユーザーを取ってくる」などの、時間のかかる処理の代わりです。`Date.now()` は、今の時刻をミリ秒で返します。

```js
function delay(ms, value) {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

function fakeFetch(name, ms) {
  return delay(ms, `${name}の結果`);
}

// 1. 順番に await する（直列）
let start = Date.now();
const user = await fakeFetch('ユーザー', 300);
const tasks = await fakeFetch('タスク', 200);
const notices = await fakeFetch('通知', 100);
console.log('直列:', user, tasks, notices, `${Date.now() - start}ms`);

// 2. 先に全部始めてから、まとめて待つ（並行）
start = Date.now();
const results = await Promise.all([
  fakeFetch('ユーザー', 300),
  fakeFetch('タスク', 200),
  fakeFetch('通知', 100),
]);
console.log('並行:', results, `${Date.now() - start}ms`);
```

```sh
$ node timing.mjs
直列: ユーザーの結果 タスクの結果 通知の結果 602ms
並行: [ 'ユーザーの結果', 'タスクの結果', '通知の結果' ] 300ms
```

**なぜこの出力になるか**:
- `直列: … 602ms`: `await` は、その Promise が終わるまで次の行に進みません。300ms 待ってから2つ目を始め、200ms 待ってから3つ目を始めるので、300 + 200 + 100 = 600ms（と少し）です。
- `並行: … 300ms`: 配列を作る時点で、3つの `fakeFetch` を全部呼んでいます（3つとも始まっています）。`Promise.all` は、いちばん遅い300msのものが終わるのを待つだけです。
- 結果の順番: `Promise.all` の結果は、終わった順（通知・タスク・ユーザー）ではなく、**渡した順**です。

3つの処理（300ms・200ms・100ms）を順番に `await` すると、合わせて600msかかります。**互いに関係の無い処理**なら、全部を先に始めてから待てば、いちばん長い300msで済みます。

```js
// 直列: 1つ目が終わってから2つ目を始める
const user = await getUser();
const tasks = await getTasks();

// 並行: 両方を始めてから、両方を待つ
const [user, tasks] = await Promise.all([getUser(), getTasks()]);
```

ただし、**2つ目が1つ目の結果を使う**（ユーザーの ID でタスクを取る）なら、直列にするしかありません。

Promise は**作った時点で処理が始まっています**。`await` は「結果を待つ」だけで、「始める」わけではありません。

次の6.2節の4つの関数も含めて、まとめて確かめるサンプルがあります（中身は読まなくてよい）。

```sh
$ node samples/timing-demo.mjs
```

### 6.2 Promise の組み合わせ方

| 関数 | 結果 | 使いどころ |
| --- | --- | --- |
| `Promise.all(ps)` | すべて成功したら、結果の配列（**渡した順**）。1つでも失敗したら、**すぐに**その失敗 | すべて必要なもの（画面の表示に必要なデータ） |
| `Promise.allSettled(ps)` | すべて終わったら、`{ status, value }` か `{ status, reason }` の配列 | 一部が失敗してもよいもの（100件の通知を送って、失敗を数える） |
| `Promise.race(ps)` | 最初に**終わった**もの（成功でも失敗でも） | タイムアウト（ただし今は 8節の `AbortSignal` を使う） |
| `Promise.any(ps)` | 最初に**成功した**もの。全部失敗したら `AggregateError`（複数のエラーをまとめたエラー） | 複数のミラー（同じファイルを置いた別々のサーバ）のどれかから取れればよいとき |

**手を動かす**: `combine.mjs` を作り、次のように書いて実行します（完成形は [samples/combine.mjs](samples/combine.mjs)）。`delay`・`delayFail` は3.3節と同じものです。

```js
function delay(ms, value) {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}
function delayFail(ms, message) {
  return new Promise((resolve, reject) => setTimeout(() => reject(new Error(message)), ms));
}

// 呼ぶたびに、3つの処理（A は 300ms で成功、B は 100ms で失敗、C は 200ms で成功）を新しく始める
const jobs = () => [delay(300, 'A'), delayFail(100, 'B が失敗'), delay(200, 'C')];

const settled = await Promise.allSettled(jobs());
console.log('allSettled の status:', settled.map((r) => r.status));
console.log('allSettled[0]:', settled[0]);
console.log('allSettled[1].reason.message:', settled[1].reason.message);

try {
  await Promise.all(jobs());
} catch (err) {
  console.log('all:', err.message);
}

console.log('race:', await Promise.race([delay(300, 'A'), delay(200, 'C')]));
console.log('any:', await Promise.any(jobs()));
```

```sh
$ node combine.mjs
allSettled の status: [ 'fulfilled', 'rejected', 'fulfilled' ]
allSettled[0]: { status: 'fulfilled', value: 'A' }
allSettled[1].reason.message: B が失敗
all: B が失敗
race: C
any: C
```

**なぜこの出力になるか**:
- `allSettled` は、全部が終わるまで待ち、1つずつ「成功（`fulfilled` と `value`）か失敗（`rejected` と `reason`）か」を、**渡した順**に並べます。B が失敗しても、`allSettled` 自身は失敗しません。
- `all: B が失敗`: B が 100ms で失敗した時点で、`Promise.all` はその失敗で終わります。
- `race: C`: 先に終わった（200ms の）C の結果です。
- `any: C`: 最初に終わったのは B（100ms）ですが失敗なので数えず、最初に**成功した** C の結果です。

`samples/timing-demo.mjs`（中身は読まなくてよい）では、かかった時間も確かめられます。

```
== 3. Promise.all は、1つでも失敗するとすぐに失敗する ==
  タスク は失敗  → 101ms（他の処理の終わりを待たない）
```

`Promise.all` が失敗で終わっても、**他の処理が取り消されるわけではありません**。ユーザーと通知の処理は、裏で最後まで動いています。本当にやめさせるには、8節の `AbortSignal` を使います。

## 7. ループと非同期

### 7.1 forEach は await を待たない

**手を動かす**: `foreach-pitfall.mjs` を作り、次のように書いて実行します（完成形は [samples/foreach-pitfall.mjs](samples/foreach-pitfall.mjs)。2と3は、次の7.2節の正しい書き方です）。

```js
function delay(ms, value) {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

const waits = [300, 100, 200];

// 1. forEach に async 関数を渡す（間違い）
const done1 = [];
waits.forEach(async (ms) => {
  await delay(ms);
  done1.push(ms);
});
console.log('forEach の直後:', done1);
await delay(400);
console.log('400ms 後:', done1);

// 2. for...of と await（1つずつ順番に）
const done2 = [];
let start = Date.now();
for (const ms of waits) {
  await delay(ms);
  done2.push(ms);
}
console.log('for...of:', done2, `${Date.now() - start}ms`);

// 3. map と Promise.all（全部を同時に）
start = Date.now();
const done3 = await Promise.all(waits.map((ms) => delay(ms, ms)));
console.log('Promise.all:', done3, `${Date.now() - start}ms`);
```

```sh
$ node foreach-pitfall.mjs
forEach の直後: []
400ms 後: [ 100, 200, 300 ]
for...of: [ 300, 100, 200 ] 601ms
Promise.all: [ 300, 100, 200 ] 300ms
```

**なぜこの出力になるか**:
- `forEach の直後: []`: `forEach` は、3つの async 関数を呼んだら、終わりを待たずに戻ります。どの関数も、最初の `await delay(ms)` で止まっているので、まだ1つも `push` していません。
- `400ms 後: [ 100, 200, 300 ]`: 3つの待ち時間が同時に進み、短い順（100・200・300）に終わって `push` されました。
- `for...of: … 601ms`: 1つずつ待つので、順番は `waits` のまま、時間は足し算です。
- `Promise.all: … 300ms`: 同時に待つので、時間はいちばん長いもの。結果は渡した順です。

`forEach` は、渡された関数が返した Promise を**捨てます**。そのため、`forEach` の直後にはまだ何も終わっておらず、結果の順番も終わった順になり、途中の失敗は unhandled rejection になります。`map`・`filter`・`reduce` なども、同じく Promise を待ちません。

```
== 4. filter に async 関数を渡す ==
  filter(async): [3,1,2]（Promise はオブジェクトなので、常に truthy）
```

上は `node samples/foreach-demo.mjs` の結果の一部です（中身は読まなくてよい）。練習問題2は、この落とし穴で「合計が 0 円になる」バグです。

### 7.2 正しい書き方

| 目的 | 書き方 | 時間 |
| --- | --- | --- |
| 1つずつ順番に（前の結果を使う、相手に負荷をかけない） | `for (const id of ids) { await f(id); }` | 足し算（602ms） |
| すべて同時に | `await Promise.all(ids.map((id) => f(id)))` | いちばん長いもの（300ms） |
| 同時に N 個まで | 自分で書く（練習問題8）か、パッケージを使う | その間 |

1万件の URL を `Promise.all(urls.map(fetch))` で取りに行くと、1万個の接続を同時に開こうとして、相手のサーバにも自分の Mac にも大きな負荷がかかります。**同時に動かす数を制限する**のは、実際のアプリでとても大事です（練習問題8・9）。

## 8. 待つのをやめる

### 8.1 AbortController と AbortSignal

ネットワークの相手が返事をしないと、`fetch` はいつまでも待ち続けることがあります。**`AbortSignal`** は「やめて」という合図を伝えるオブジェクトで、`fetch`、`fs` の多くの関数、`timers/promises` の `setTimeout` などが受け取れます。

**手を動かす**: REPL（`node` だけを打つ）で、次の2行を1行ずつ打ちます。`node:timers/promises` の `setTimeout(ms, value, { signal })` は、3.3節の `delay` と同じく「`ms` ミリ秒たったら `value` で成功する」Promise を返し、`signal` を受け取れます。

```
> const { setTimeout: sleep } = await import('node:timers/promises')
undefined
> await sleep(1000, '1秒たった', { signal: AbortSignal.timeout(300) })
Uncaught AbortError: The operation was aborted
    at ...（どこで起きたかが何行か続く）
```

1秒待つはずが、300ms で「やめた」という失敗になりました。`AbortSignal.timeout(300)` を `AbortSignal.timeout(3000)` に変えると、1秒後に `'1秒たった'` が表示されます。`{ setTimeout: sleep }` は、「`setTimeout` を `sleep` という名前で取り出す」という分割代入です（第11章6節。グローバルの `setTimeout` と名前がぶつからないようにするため）。

`fetch` でも同じように使えます。次のサンプルは、わざと遅いサーバ（127.0.0.1:9120）を中で起動し、それに `fetch` します（中身は読まなくてよい）。

```sh
$ node samples/abort-demo.mjs
== 1. AbortSignal.timeout: 決めた時間で fetch をやめる ==
    [サーバ] /?ms=100 の処理が終わった（クライアントは待っている）
  100ms のもの: 100ms 待ちました
  1000ms のもの: TimeoutError: The operation was aborted due to timeout
    [サーバ] /?ms=1000 の処理が終わった（クライアントは切断済み）
```

| 作り方 | 用途 |
| --- | --- |
| `AbortSignal.timeout(ms)` | 決めた時間が過ぎたらやめる（`TimeoutError`） |
| `const c = new AbortController(); c.signal` → `c.abort(理由)` | 好きなときにやめる（利用者のキャンセル、画面を離れたとき） |
| `AbortSignal.any([s1, s2])` | どれか1つがやめたら、やめる |

1つの signal を複数の処理に渡せば、まとめてやめられます（`abort-demo.mjs` の3）。

`fetch`（第2部 第10章でブラウザから使いました。Node.js にも同じものがあります）の結果は、次のように読みます（練習問題9で使います）。

| 書き方 | 何をするか |
| --- | --- |
| `const res = await fetch(url, { signal })` | リクエストを送り、レスポンスのヘッダが届いたら成功する。404 や 503 でも**失敗にはならない**（つながらない・中止された、ときだけ失敗） |
| `res.status`・`res.ok` | ステータスコード（`200`・`404` など）・200〜299 なら `true` |
| `await res.json()` | 本文を JSON として読んで、オブジェクトにする |

### 8.2 やめても、相手は処理を続けている

上の結果の最後の行に注意してください。クライアントが1000msの `fetch` をやめた後も、**サーバは処理を最後まで続けています**。クライアントがやめられるのは「待つこと」だけです。サーバに保存を頼んだ `POST` をタイムアウトでやめても、保存はされているかもしれません。だからこそ、送り直しには**冪等性**（何回送っても、1回送ったのと同じ結果になる性質）が必要でした（第2部 第10章6.2節と練習問題8）。

### 8.3 自分の関数を signal に対応させる

```js
async function countdown(n, { signal } = {}) {
  for (let i = n; i > 0; i--) {
    signal?.throwIfAborted();                  // やめる指示が出ていたら、理由を投げる
    await sleep(100, undefined, { signal });   // 待っている途中でもやめられる
  }
}
```

長く動く関数は、`{ signal }` を受け取れるようにしておくと、呼ぶ側がやめさせられます。受け取った signal を、中で呼ぶ関数（`fetch` など）にもそのまま渡すのがコツです。

### 8.4 signal を手で調べる

練習問題7・8では、`signal` を受け取る関数を自分で書きます。そのために、`AbortSignal` を手で調べてみます。

**手を動かす**: `signal-demo.mjs` を作り、次のように書いて実行します（完成形は [samples/signal-demo.mjs](samples/signal-demo.mjs)）。

```js
const c = new AbortController();
console.log('最初:', c.signal.aborted);

c.signal.addEventListener('abort', () => console.log('abort のイベント:', c.signal.reason.message), { once: true });

const both = AbortSignal.any([c.signal, AbortSignal.timeout(1000)]);

c.abort(new Error('もういらない'));
console.log('abort の後:', c.signal.aborted, both.aborted, both.reason.message);

try {
  c.signal.throwIfAborted();
} catch (err) {
  console.log('throwIfAborted:', err.message);
}

const t = AbortSignal.timeout(50);
await new Promise((resolve) => setTimeout(resolve, 100));
console.log('timeout:', t.aborted, t.reason.name);

async function steps(signal) {
  for (let i = 1; i <= 3; i++) {
    signal.throwIfAborted();
    console.log(`手順 ${i}`);
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}
const c2 = new AbortController();
setTimeout(() => c2.abort(new Error('途中でやめた')), 150);
try {
  await steps(c2.signal);
} catch (err) {
  console.log('steps:', err.message);
}
```

```sh
$ node signal-demo.mjs
最初: false
abort のイベント: もういらない
abort の後: true true もういらない
throwIfAborted: もういらない
timeout: true TimeoutError
手順 1
手順 2
steps: 途中でやめた
```

| 書き方 | 何をするか | 戻り値 |
| --- | --- | --- |
| `signal.aborted` | もう中止されたか | `true` / `false` |
| `signal.reason` | 中止の理由（`abort(理由)` に渡したもの。`timeout` なら `TimeoutError`） | 理由（まだなら `undefined`） |
| `signal.throwIfAborted()` | 中止されていたら `reason` を投げる。されていなければ何もしない | なし |
| `signal.addEventListener('abort', 関数, { once: true })` | 中止されたときに関数を呼ぶ。`once: true` は「1回呼んだら登録を外す」 | なし |
| `controller.abort(理由)` | 中止する。2回目からは何もしない | なし |
| `AbortSignal.any([s1, s2])` | どれか1つが中止されたら中止される signal。理由は先に中止されたものの理由 | signal |

**なぜこの出力になるか**:
- `abort のイベント` が `abort の後` より先: `c.abort(…)` を呼んだその場で、登録した関数が呼ばれます。
- `both.aborted` が `true`: `both` は `c.signal` か時間切れのどちらかで中止される signal なので、`c.abort` で一緒に中止され、理由も同じになります。
- `timeout: true TimeoutError`: 50ms で中止され、理由は名前が `TimeoutError` のエラーです。
- `手順 2` で止まる: 150ms で中止したので、`手順 1`（0ms）・`手順 2`（100ms）の後、200ms の `throwIfAborted()` で理由が投げられます。待っている途中（`setTimeout` の中）では止まらず、**次に確かめたとき**に止まります。待っている途中でも止めたいときは、8.3節のように、待つ関数にも `signal` を渡します。

> CLI で `Ctrl + C` を押したときにまとめて中止するには、`process.once('SIGINT', () => controller.abort(new Error('中止しました')))` と書きます（「`Ctrl + C` が押されたら1回だけ関数を呼ぶ」。第16章8節で詳しく学びます）。練習問題9で使います。

## 9. Python の asyncio との比較

Python にも `async`/`await` があり、考え方はよく似ています。違いを知っておくと、混乱を避けられます。

| | Python（asyncio） | JavaScript |
| --- | --- | --- |
| 非同期の仕組み | 使うかどうかを選ぶ（Flask は使わない） | **最初から全部が非同期**（イベントループが常に動いている） |
| `async` 関数を呼ぶと | コルーチン（途中で止めて後から再開できる関数の、実行の準備ができたもの）ができるだけで、**まだ始まらない**（`await` するか `create_task` で始まる） | **すぐに始まる**（Promise が返る） |
| 同時に待つ | `asyncio.gather(...)` | `Promise.all(...)` |
| タイムアウト | `asyncio.timeout(...)`、`wait_for` | `AbortSignal.timeout(...)` |
| 取り消し | `task.cancel()`（`CancelledError` が中に投げられる） | `AbortController`（関数の側が signal を見て、自分でやめる） |
| await し忘れ | 「coroutine was never awaited」の警告。処理は**実行されない** | 処理は**実行される**。失敗すると unhandled rejection |
| 同期の重い処理 | イベントループを止める（同じ） | イベントループを止める（第13章） |

いちばん大きな違いは、**JavaScript では呼んだ時点で処理が始まる**ことです。Python の感覚で「`await` していないから実行されないはず」と思うと、思わぬ処理が裏で動きます。

## まとめ

- 待ち時間のある処理は、待っている間に他のことができるよう非同期で書く。サーバで同期の関数を使うと、全員が待たされる。
- コールバック → Promise → async/await の順に、書きやすく、間違えにくくなった。コールバックの API は `promisify` か `fs/promises` などで Promise にする。
- async 関数は必ず Promise を返す。`await` した失敗は `try`/`catch` で受け取れる。
- `await` も `catch` もしない Promise の失敗は、unhandled rejection でプロセスを止める。結果を待たない処理にも `catch` を付ける。
- 関係の無い処理は `Promise.all` で並行にする。一部の失敗を許すなら `allSettled`。`all` が失敗しても他の処理は止まらない。
- `forEach`・`map`・`filter` は Promise を待たない。順番なら `for...of` + `await`、同時なら `Promise.all`、数を制限するなら自分で書く。
- `AbortSignal` で待つのをやめる。やめても相手は処理を続けているかもしれない。

## 練習問題

[exercises/README.md](exercises/README.md) に9問あります（基本4問・応用3問・発展2問）。解答は [solutions/README.md](solutions/README.md) です。

## 参考資料

- MDN「プロミスの使用」: https://developer.mozilla.org/ja/docs/Web/JavaScript/Guide/Using_promises
- MDN「async function」: https://developer.mozilla.org/ja/docs/Web/JavaScript/Reference/Statements/async_function
- MDN「Promise.all()」などの各ページ: https://developer.mozilla.org/ja/docs/Web/JavaScript/Reference/Global_Objects/Promise
- MDN「AbortSignal」: https://developer.mozilla.org/ja/docs/Web/API/AbortSignal
- Node.js「util.promisify」: https://nodejs.org/api/util.html#utilpromisifyoriginal
- Node.js「Timers Promises API」: https://nodejs.org/api/timers.html#timers-promises-api
- Node.js「--unhandled-rejections」（unhandled rejection のときの動きを変えるオプション）: https://nodejs.org/api/cli.html#--unhandled-rejectionsmode

前の章: [第11章 JavaScript 再入門](../ch11-js-refresher/README.md) ／ 次の章: [第13章 イベントループ](../ch13-event-loop/README.md)
