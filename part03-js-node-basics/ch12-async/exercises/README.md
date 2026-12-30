# 第12章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part03/ch12-async/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part03/ch12-async/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | Promise を返す関数を作る（1-1〜1-3） | [timers.mjs](timers.mjs)、[timers.test.mjs](timers.test.mjs) | 3.3, 4 |
| 2 | 基本 | 合計が 0 になるバグを直す | [buggy-total.mjs](buggy-total.mjs)、[total.test.mjs](total.test.mjs) | 7 |
| 3 | 基本 | 直列・並行・allSettled で値段を集める（3-1〜3-3） | [prices.mjs](prices.mjs)、[prices.test.mjs](prices.test.mjs) | 6, 7 |
| 4 | 基本 | 表示される順番を予想する（調べる問題） | [order.mjs](order.mjs) | 3〜7 |
| 5 | 応用 | `promisify` と `callbackify` を自分で作る（5-1・5-2） | [promisify.mjs](promisify.mjs)、[promisify.test.mjs](promisify.test.mjs) | 2, 3.3〜3.5, 4 |
| 6 | 応用 | 非同期のバグを直す（6-1〜6-3） | [buggy-batch.mjs](buggy-batch.mjs)、[batch.test.mjs](batch.test.mjs) | 5〜7 |
| 7 | 応用 | 指数バックオフでやり直す `retry`（7-1〜7-5） | [retry.mjs](retry.mjs)、[retry.test.mjs](retry.test.mjs) | 4, 8 |
| 8 | 発展 | 同時に動かす数を制限する `mapLimit`（8-1〜8-4） | [map-limit.mjs](map-limit.mjs)、[map-limit.test.mjs](map-limit.test.mjs) | 3.3, 6〜8 |
| 9 | 発展 | 調子の悪い API からまとめて取ってくる CLI（9-1〜9-4） | [fetch-all.mjs](fetch-all.mjs)、[flaky-server.mjs](flaky-server.mjs)、[check-fetch-all.sh](check-fetch-all.sh) | 全体 |

**発展**（8・9）は、少し長めの問題です。できなくても次の章に進んでかまいません。問題9 は、問題7と問題8で作った関数を使います。

## テストの使い方

関数を作る問題は、`○○.mjs` の「ここを書く」を埋め、`node --test ○○.test.mjs` ですべてのテストが通れば完成です（第11章と同じです）。失敗したテストには、期待した値（expected）と実際の値（actual）が表示されます。

段階に分けた問題は、テストの名前の頭に `7-1` のような番号が付いています。`--test-name-pattern` で、その段階のテストだけを動かせます。1つの段階が通ってから、次に進んでください。

```sh
$ node --test --test-name-pattern='7-1' retry.test.mjs
```

---

## 基本

### 問題1 Promise を返す関数を作る

**目的**: `new Promise` で、時間がたったら成功・失敗する関数を自分で作ります。この後の問題とテストで、非同期の処理の代わりに使います。

**作るもの**: [timers.mjs](timers.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `delay(ms, value)` | 関数 | `ms` ミリ秒後に `value` で成功する Promise を返す | する |
| `delayFail(ms, message)` | 関数 | `ms` ミリ秒後に `message` のエラーで失敗する Promise を返す | する |
| `valueOr(promise, fallback)` | 関数 | `promise` が失敗したら `fallback` で成功する Promise を返す | する |

本文3.3節の `delay` を、自分で書けるようにします。[timers.mjs](timers.mjs) の3つの関数を完成させてください。

| 段階 | 関数 | 引数 | 戻り値 | テスト |
| --- | --- | --- | --- | --- |
| 1-1 | `delay(ms, value)` | 待つミリ秒、結果にする値 | `ms` ミリ秒たったら `value` で成功する Promise | 3個 |
| 1-2 | `delayFail(ms, message)` | 待つミリ秒、エラーのメッセージ | `ms` ミリ秒たったら `new Error(message)` で失敗する Promise | 1個 |
| 1-3 | `valueOr(promise, fallback)`（`async` 関数で書く） | 待つ Promise、失敗したときの代わりの値 | `promise` が成功したらその値、失敗したら `fallback`（で成功する Promise） | 3個 |

例:

| コード | 結果 |
| --- | --- |
| `await delay(100, 'a')` | 100ms 後に `'a'` |
| `await delayFail(50, '壊れた')` | 50ms 後に `Error: 壊れた` が投げられる |
| `await valueOr(delay(10, 1), 0)` | `1` |
| `await valueOr(delayFail(10, 'x'), 0)` | `0`（例外は外に出ない） |

書く前は、7個のうち6個のテストが失敗します（1-3 の「失敗しても例外を外に出さない」だけは、何も書かなくても通ります）。

ヒント1（使うもの）:
- `new Promise((resolve, reject) => { … })` と `setTimeout`（3.3節の表）、`async` 関数と `try`/`catch` と `await`（4.1・4.2節）。

ヒント2（手順）:
1. 1-1 は、本文3.3節の `delay` と同じものを書く。
2. 1-2 は、`delay` の `resolve(value)` を `reject(new Error(message))` に変える。
3. 1-3 は、`try` の中で `return await promise;`、`catch` で `return fallback;`。`await` を付けずに `return promise;` と書くと、失敗が `try` を抜けた後で起きるので `catch` に届きません（本文5.2節）。

ヒント3（骨組み）:

```js
export function delayFail(ms, message) {
  return new Promise((resolve, reject) => setTimeout(() => /* ? */, ms));
}

export async function valueOr(promise, fallback) {
  try {
    return /* ? */;
  } catch {
    return /* ? */;
  }
}
```

### 問題2 合計が 0 になるバグを直す

**目的**: `forEach` と `async` を組み合わせると、待たずに先へ進んでしまうバグを直します。

**作るもの**: 直した [buggy-total.mjs](buggy-total.mjs)（関数 `totalPrice` の中を直す。関数は増やさない）

[buggy-total.mjs](buggy-total.mjs) は、商品の値段を1つずつ問い合わせて、合計を出す関数です。

| 関数 | 引数 | 戻り値 |
| --- | --- | --- |
| `totalPrice(ids, getPrice)` | `ids`: 商品の id の配列、`getPrice(id)`: 値段（数）で成功する Promise を返す関数 | 合計（数）で成功する Promise。`getPrice` が1つでも失敗したら、その失敗で失敗する |

実行すると「合計: 650 円」になるはずが、「合計: 0 円」になります。

```sh
$ node buggy-total.mjs
合計: 0 円
```

1. なぜ 0 になるのかを説明する（本文7.1節）。
2. コピーして `total.mjs` を作り、直す。

   ```sh
   $ cp buggy-total.mjs total.mjs
   $ node total.mjs
   合計: 650 円
   $ node --test total.test.mjs
   ℹ pass 4
   ℹ fail 0
   ```

直す前は、4個のうち3個のテストが失敗します（「空の配列なら 0」だけは通ります）。

ヒント1（使うもの）:
- 本文7.1節（`forEach` は await を待たない）と7.2節の表の1行目（`for...of` と `await`）。

ヒント2（手順）:
1. `forEach(async …)` の行が、`total` を足し終わる前に `return total` まで進んでしまうことを確かめる。
2. `forEach` を `for (const id of ids) { … }` に変え、中で `await getPrice(id)` を待ってから足す。

ヒント3（骨組み）:

```js
export async function totalPrice(ids, getPrice) {
  let total = 0;
  for (const id of ids) {
    total += /* ? */;
  }
  return total;
}
```

### 問題3 直列・並行・allSettled で値段を集める

**目的**: 同じ問い合わせを、1つずつ（直列）・同時に（並行）・失敗があっても全部の結果を集める（`allSettled`）の3通りで書き、かかる時間と失敗のときの違いを比べます。

**作るもの**: [prices.mjs](prices.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `getPricesSerial(ids, getPrice)` | 関数 | 1つずつ順に問い合わせて、値段の配列を返す | する |
| `getPricesParallel(ids, getPrice)` | 関数 | 同時に問い合わせて、値段の配列を返す（1つでも失敗したら失敗） | する |
| `getPricesSettled(ids, getPrice)` | 関数 | 同時に問い合わせて、成功と失敗の両方の結果をまとめて返す | する |

**関数の形**: 3つとも `async function` にして、**Promise** を返します。引数の `getPrice(id)` も **Promise** を返す関数です（`await` すると値段の数。失敗する id では reject）。

| 呼び方 | `await` すると | うまくいかないとき |
| --- | --- | --- |
| `getPricesSerial(ids, getPrice)` | 値段の配列（`ids` の順） | 1つでも失敗したら、そのエラーで失敗（reject）。そこで止まる |
| `getPricesParallel(ids, getPrice)` | 値段の配列（`ids` の順） | 1つでも失敗したら、そのエラーで失敗（`Promise.all`） |
| `getPricesSettled(ids, getPrice)` | `Promise.allSettled` の結果の配列 | 失敗しない |


問題2の続きです。[prices.mjs](prices.mjs) に、値段をまとめて問い合わせる関数を3つ作ってください。引数はどれも `(ids, getPrice)` で、問題2と同じです。

| 段階 | 関数 | 戻り値 | 失敗したとき | テスト |
| --- | --- | --- | --- | --- |
| 3-1 | `getPricesSerial` | 値段の配列（`ids` の順）。**1つずつ**問い合わせる（前が終わってから次を始める） | その失敗で失敗する | 3個 |
| 3-2 | `getPricesParallel` | 値段の配列（`ids` の順）。全部を**同時に**問い合わせる | その失敗で失敗する | 3個 |
| 3-3 | `getPricesSettled` | `{ prices: { id: 値段, … }, failed: [失敗した id, …] }`。全部を同時に問い合わせる | この関数は失敗しない。失敗した id を `failed` に入れる（`ids` の順） | 2個 |

例（`apple` は 120、`bread` は 230 で成功、`fish` は失敗する `getPrice`）:

| 呼び出し | 結果 |
| --- | --- |
| `await getPricesSerial(['apple', 'bread'], getPrice)` | `[120, 230]` |
| `await getPricesParallel(['bread', 'apple'], getPrice)` | `[230, 120]`（終わった順ではなく `ids` の順） |
| `await getPricesSettled(['apple', 'fish', 'bread'], getPrice)` | `{ prices: { apple: 120, bread: 230 }, failed: ['fish'] }` |

テストは「同時に動いている数」と「かかった時間」も見ています。3-1 で `Promise.all` を使ったり、3-2 で1つずつ待ったりすると失敗します。

書く前は、8個のテストがすべて失敗します。

ヒント1（使うもの）:
- 3-1: `for...of` と `await`（7.2節）。3-2: `map` と `Promise.all`（6.1節）。3-3: `Promise.allSettled` の結果の形（6.2節の `combine.mjs`）。

ヒント2（手順）:
1. 3-1 は、空の配列に、`await getPrice(id)` の結果を1つずつ `push` する。
2. 3-2 は、`ids.map((id) => getPrice(id))`（Promise の配列）を `Promise.all` に渡して、その結果を返す。
3. 3-3 は、`Promise.allSettled` の結果（`ids` と同じ順）を `forEach((r, i) => …)` で回し、`r.status === 'fulfilled'` なら `prices[ids[i]] = r.value`、そうでなければ `failed.push(ids[i])`。

ヒント3（骨組み）:

```js
export async function getPricesSettled(ids, getPrice) {
  const settled = await Promise.allSettled(/* ? */);
  const prices = {};
  const failed = [];
  settled.forEach((r, i) => {
    if (r.status === 'fulfilled') prices[ids[i]] = /* ? */;
    else /* ? */;
  });
  return { prices, failed };
}
```

### 問題4 表示される順番を予想する（調べる問題）

**目的**: 同期の処理・マイクロタスク・タイマーが混ざったコードの表示の順番を、実行する前に予想します。

**作るもの**: 表示される行の予想と、外れたものの理由

[order.mjs](order.mjs) を**実行する前に**読んで、表示される行を順番に書き出してください。その後で `node order.mjs` で確かめ、予想と違った行について、本文のどの節の規則でそうなるのかを説明します。

特に、次の3つは理由を丁寧に説明してください。

- `B` が `p1: 開始` と `p2: 開始` の**後**に表示されるのはなぜか
  - ヒント: `async` 関数は、最初の `await` までは、呼んだその場で（同期で）動きます（4.1節の「なぜこの出力になるか」）。
- `D` の行で、`Promise.all` の結果が `p2,p1` ではなく `p1,p2` の順になるのはなぜか
  - ヒント: 6.1節の「結果の順番」。
- `E: forEach ...` の3行が、`F` より後で、しかもバラバラの場所に表示されるのはなぜか。`G` や `H` の行とどう混ざるか
  - ヒント: 7.1節。`forEach` の中の3つは、同時に待ち始めて、短い順に終わります。`G`・`H` の行が何ミリ秒後に出るかと並べて考えます。

---

## 応用

### 問題5 promisify と callbackify を自分で作る

**目的**: コールバックの関数を Promise の関数に（とその逆に）変える関数を、`node:util` を使わずに作ります。古い API を `await` で使うときの仕組みが分かります。

**作るもの**: [promisify.mjs](promisify.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `promisify(fn)` | 関数 | コールバックの形の `fn` を、Promise を返す関数にして返す | する |
| `callbackify(asyncFn)` | 関数 | Promise を返す `asyncFn` を、コールバックの形の関数にして返す | する |

`node:util` の `promisify` と `callbackify` を使わずに、[promisify.mjs](promisify.mjs) の2つの関数を作ってください。本文3.5節の `toPromise` を、きちんとした版にします。

| 段階 | 関数 | 引数 | 戻り値 | テスト |
| --- | --- | --- | --- | --- |
| 5-1 | `promisify(fn)` | 最後の引数にエラーファーストのコールバック `(err, value) => {}` を受け取る関数 | Promise を返す関数 | 7個 |
| 5-2 | `callbackify(asyncFn)` | Promise を返す関数 | 最後の引数にコールバックを受け取る関数 | 4個 |

5-1 `promisify` の決まり:

| 場面 | 返した関数が返す Promise |
| --- | --- |
| コールバックが `(null, value)` で呼ばれた | `value` で成功 |
| コールバックが `(err)` で呼ばれた（`err` が `null`・`undefined` でない） | `err` で失敗 |
| `fn` が同期で例外を投げた | その例外で失敗（返した関数を呼んだときに、例外は外へ出ない） |
| コールバックが `(null, a, b)` のように値を複数渡した | `a` で成功（最初の1つだけ） |
| コールバックが2回呼ばれた | 1回目の結果（2回目は無視） |

- `this` はそのまま `fn` に渡す（`obj.method = promisify(fn)` として `obj.method()` と呼んだら、`fn` の中の `this` も `obj`）。
- `fn` が関数でないときは、`promisify(fn)` を呼んだその場で `TypeError` を投げる（メッセージは `関数を渡してください: 値`）。

5-2 `callbackify` の決まり:

| 場面 | コールバックの呼ばれ方 |
| --- | --- |
| `asyncFn(...args)` の Promise が `value` で成功 | `callback(null, value)` |
| 失敗した | `callback(err)` |
| `asyncFn` がすぐに（`await` なしで）値を返した | それでも、**必ず非同期に**呼ぶ（返した関数を呼んだ行の、次の行より後で） |

- コールバックが例外を投げても、コールバックが**もう一度呼ばれてはいけない**。
- 「行って戻れる」: `promisify(callbackify(f))` は、`f` と同じ結果の Promise を返す関数になる。

考えなくてよいこと: Node.js の `util.promisify.custom`（独自の Promise 版を持つ関数）。

書く前は、11個のテストがすべて失敗します。

ヒント1（使うもの）:
- 5-1: 3.5節の `toPromise`、`function (...args)` と `fn.call(this, …)`（第11章3.5節。アロー関数では `this` を受け取れない）、`new Promise` の決まり（3.3節: 渡した関数の中の例外は自動で失敗になる、`resolve`・`reject` は最初の1回だけ有効）。
- 5-2: `args.pop()`（配列の最後を取り出す）、`Promise.resolve().then(() => …)`（3.3節の表。`then` の中で投げた例外は、失敗として次へ渡る）、`queueMicrotask`（3.5節）。

ヒント2（手順）:
1. 5-1: 最初に `typeof fn !== 'function'` なら `TypeError`。返す関数は `function (...args) { … }` で書き、`new Promise((resolve, reject) => { fn.call(this, ...args, (err, value) => …) })` を返す。`new Promise` に渡した関数の中で呼ぶので、`fn` が同期で投げても自動で失敗になり、2回目の `resolve` も自動で無視されます。表の上の3行と下の2行は、これだけで満たせます。
2. 5-2: 返す関数の中で、`const callback = args.pop()` で最後の引数を取り出す。`Promise.resolve().then(() => asyncFn.apply(this, args))` とすると、`asyncFn` が同期で投げても失敗として受け取れ、すぐに値を返しても、`then` のコールバックは必ず後で呼ばれます。
3. 成功・失敗それぞれで `callback(…)` を呼ぶ。ただし、`then` の**中で**直接 `callback` を呼ぶと、`callback` が投げた例外が「失敗」として次の `then` に渡り、`callback` がもう一度 `err` 付きで呼ばれてしまいます。`queueMicrotask(() => callback(…))` で、Promise のつながりの**外**で呼びます。

ヒント3（骨組み）:

```js
export function promisify(fn) {
  if (typeof fn !== 'function') throw new TypeError(`関数を渡してください: ${String(fn)}`);
  return function (...args) {
    return new Promise((resolve, reject) => {
      fn.call(this, ...args, (err, value) => (err ? /* ? */ : /* ? */));
    });
  };
}

export function callbackify(asyncFn) {
  if (typeof asyncFn !== 'function') throw new TypeError(`関数を渡してください: ${String(asyncFn)}`);
  return function (...args) {
    const callback = args.pop();
    Promise.resolve()
      .then(() => asyncFn.apply(this, args))
      .then(
        (value) => queueMicrotask(() => /* ? */),
        (err) => queueMicrotask(() => /* ? */),
      );
  };
}
```

### 問題6 非同期のバグを直す

**目的**: 「動いているように見えて、実は間違っている」非同期のコードを3つ直します。`await` の付け忘れ・順番・エラーの取りこぼしを見つけられるようにします。

**作るもの**: 直した [buggy-batch.mjs](buggy-batch.mjs)（3つの関数の中を直す。関数は増やさない）

[buggy-batch.mjs](buggy-batch.mjs) の3つの関数は、どれも「動いているように見えて、実は間違っている」非同期のコードです。ファイルの先頭に、テストが渡す偽物の `db`・`api` の形が書いてあります。

| 段階 | 関数 | 求める動き | バグの数 | テスト |
| --- | --- | --- | --- | --- |
| 6-1 | `importUsers(rows, db)` | `rows`（`{ name, email }` の配列）を1件ずつ登録し、`{ created, skipped }` を返す。メールアドレスは `trim()` して小文字にしてから比べる。すでにいるもの（`rows` の中で前に出てきたものも）は飛ばす。保存の失敗は、この関数の失敗にする | 3つ | 4個 |
| 6-2 | `loadDashboard(api, userId)` | 3つの API を**同時に**呼び、`{ user, posts, notices }` を返す。1つでも失敗したら失敗する | 1つ | 2個 |
| 6-3 | `saveAll(items, db)` | `db.saveMany(items)` の結果（保存した数）を返す。失敗したら、メッセージが `保存に失敗しました` で、`cause` に元のエラーを入れた `Error` で失敗する | 1つ | 2個 |

```sh
$ node --test batch.test.mjs
ℹ pass 2
ℹ fail 6
```

直す前は、8個のうち6個のテストが失敗します。それぞれのバグについて、「なぜこう書くと間違いなのか」を一言で説明できるようにしてください。

ヒント1（使うもの）:
- 6-1: 7.1節（`forEach` は待たない）、5.2節（await し忘れ）、第11章1.5節（Promise はオブジェクトなので、いつも truthy）。
- 6-2: 6.1節（直列と並行）。
- 6-3: 5.2節の表（`try` の中の `return` と `await`）、第11章9.2節（`cause`）。

ヒント2（手順）:
1. 6-1 の3つのバグ: (1) `forEach(async …)` は待たないので、件数を数える前に `return` している。(2) `if (db.exists(email))` は、Promise そのものを `if` に入れている（いつも真）。(3) `db.save(…)` を待っていないので、失敗が unhandled rejection になる。`for...of` に変え、`await db.exists(…)`・`await db.save(…)` にする。
2. 6-1 を直した後、「`rows` の中で重複している」テストが通るか確かめる。全員を `Promise.all` で同時に処理すると、同じメールアドレスの2行が、両方とも「まだいない」と判断されてしまいます（第2部 第10章の「割り込み」と同じ問題）。1件ずつ処理すれば、前の行を保存した後で次の行を確かめるので、通ります。
3. 6-2 は、3つの `await` を、`Promise.all` と分割代入（`const [user, posts, notices] = await Promise.all([…])`）に変える。
4. 6-3 は、`return db.saveMany(items)` を `return await db.saveMany(items)` にする。

ヒント3（骨組み）:

```js
export async function importUsers(rows, db) {
  const result = { created: 0, skipped: 0 };
  for (const row of rows) {
    const email = row.email.trim().toLowerCase();
    if (/* ? */) {
      result.skipped++;
      continue;
    }
    /* ? */;
    result.created++;
  }
  return result;
}
```

### 問題7 指数バックオフでやり直す retry

**目的**: 失敗したら待ち時間を倍にしながらやり直す `retry` を作ります。第12部のバックグラウンドの仕事のやり直しと同じ考え方です。

**作るもの**: [retry.mjs](retry.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `retry(fn, options = {})` | 関数 | `fn` を、決まった回数まで、待ち時間を延ばしながらやり直す | する |
| `wait(ms, signal)` | 関数 | `ms` ミリ秒待つ Promise を返す。`signal` で中止されたら、待つのをやめて失敗する。やり直しの間に待つところで使う | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

ネットワークの向こうのサーバは、混雑（503）や一時的な接続の失敗で、たまに失敗します。少し待ってやり直せば成功することが多いのですが、すぐに何度もやり直すと、混雑しているサーバにさらに負荷をかけます。そこで、**やり直すたびに待つ時間を倍にしていく**のが一般的です（**指数バックオフ**）。

[retry.mjs](retry.mjs) に `retry(fn, options)` を、7-1 から順に作ってください。

| 関数 | 引数 | 戻り値 |
| --- | --- | --- |
| `retry(fn, options = {})` | `fn({ attempt, signal })`: 1回の試行。Promise を返す（同期で投げてもよい）。`options`: 下の表 | `fn` が成功したらその値で成功する Promise。あきらめたら、**最後の失敗**で失敗する |

| オプション | 既定 | 意味 | 段階 |
| --- | --- | --- | --- |
| `retries` | `3` | やり直す回数（最初の1回は数えない。3 なら最大4回試す） | 7-1 |
| `baseMs`・`factor`・`maxMs` | `100`・`2`・`10000` | `n` 回目のやり直しの前に待つ時間 = `baseMs × factor^(n-1)`。ただし `maxMs` を超えない | 7-2 |
| `onRetry({ attempt, delay, error })` | 何もしない | やり直す**前**に呼ぶ。`attempt` は**次の**試行が何回目か、`delay` は待つ時間、`error` は直前の失敗 | 7-2 |
| `shouldRetry(error, attempt)` | いつも `true` | `false` を返した失敗は、やり直さずにすぐ、その失敗で失敗する（404 のように、やり直しても結果が変わらない失敗のため） | 7-3 |
| `timeoutMs` | なし | 1回の試行がこの時間を超えたら、`fn` に渡した `signal` を中止する。その試行は `TimeoutError`（`AbortSignal.timeout` の理由）で失敗したことにして、やり直す | 7-4 |
| `signal` | なし | 全体を中止する signal。中止されたら、試行中でも待っている途中でも、すぐに `signal.reason` で失敗し、それ以上やり直さない。最初から中止されていたら、`fn` を1回も呼ばない | 7-5 |

`fn` に渡す `attempt` は何回目の試行か（1 から）、`signal` はこの1回のための `AbortSignal` です。

例（`fn` は2回失敗して3回目に成功する、`baseMs: 2, factor: 3, maxMs: 30`）:

| 試行 | 結果 | 次に待つ時間 | `onRetry` に渡すもの |
| --- | --- | --- | --- |
| 1 | `失敗 1` | 2ms（2 × 3⁰） | `{ attempt: 2, delay: 2, error: 失敗 1 }` |
| 2 | `失敗 2` | 6ms（2 × 3¹） | `{ attempt: 3, delay: 6, error: 失敗 2 }` |
| 3 | 成功 | — | — |

同じ設定で5回失敗し続けると、待つ時間は `2, 6, 18, 30, 30`（54 は `maxMs` の 30 で頭打ち）です。

| 段階 | テスト |
| --- | --- |
| 7-1 何度もやり直し、最後の失敗で失敗する（待たなくてよい）。`fn` が同期で投げた例外もやり直す | 5個 |
| 7-2 待つ時間と `onRetry`。本当に待つ | 3個 |
| 7-3 `shouldRetry` | 1個 |
| 7-4 `timeoutMs` | 2個 |
| 7-5 全体の `signal` | 3個 |

書く前は、14個のテストがすべて失敗します。

ヒント1（使うもの）:
- 7-1: `for (let attempt = 1; ; attempt++)`（終わりの条件が無いループ。`return` か `throw` で抜ける）、`try { return await fn(…) } catch (err) { … }`（4.2節。`fn` が同期で投げても `catch` に来る）。
- 7-2: `**`（べき乗。`2 ** 3` は 8）、`Math.min`、`node:timers/promises` の `setTimeout(ms, value, { signal })`（8.1節）。
- 7-4: `AbortSignal.timeout`・`AbortSignal.any`・`signal.aborted`・`signal.reason`（8.4節）。
- 7-5: `signal.throwIfAborted()`（8.4節）、`setTimeout` は中止されると `AbortError` で失敗する（8.1節）。

ヒント2（手順）:
1. 7-1: ループの中で `fn({ attempt, signal })` を `await` し、成功したら `return`。`catch` で、`attempt > retries` なら `throw err`（最後の失敗）。そうでなければ次の回へ。
2. 7-2: `catch` の最後で `delay = Math.min(maxMs, baseMs * factor ** (attempt - 1))` を計算し、`onRetry({ attempt: attempt + 1, delay, error })` を呼んでから、`await sleep(delay)` で待つ（`import { setTimeout as sleep } from 'node:timers/promises'`）。
3. 7-3: `catch` で `!shouldRetry(error, attempt)` なら、すぐ `throw error`。
4. 7-4: 試行ごとに `attemptSignal = AbortSignal.any([全体の signal, AbortSignal.timeout(timeoutMs)])` を作って `fn` に渡す（どちらも無ければ入れない）。`catch` で `attemptSignal.aborted` なら、`fn` が投げたもの（`AbortError` など）ではなく `attemptSignal.reason`（`TimeoutError`）を「この試行の失敗」にする。
5. 7-5: ループの最初と `catch` の最初で `signal?.throwIfAborted()`（`?.` は第11章6.3節。`signal` が無ければ何もしない）。待つ所は、`sleep(delay, undefined, { signal })` にして、中止されたら（`AbortError` ではなく）`signal.reason` を投げ直す小さな関数 `wait(ms, signal)` を作る。

ヒント3（骨組み）:

```js
import { setTimeout as sleep } from 'node:timers/promises';

export async function retry(fn, options = {}) {
  const { retries = 3, baseMs = 100, factor = 2, maxMs = 10_000, timeoutMs, shouldRetry = () => true, onRetry = () => {}, signal } = options;

  for (let attempt = 1; ; attempt++) {
    signal?.throwIfAborted(); // 7-5
    const signals = [signal, timeoutMs === undefined ? undefined : AbortSignal.timeout(timeoutMs)];
    const attemptSignal = AbortSignal.any(signals.filter(Boolean)); // 7-4
    try {
      return await fn({ attempt, signal: attemptSignal });
    } catch (thrown) {
      signal?.throwIfAborted(); // 7-5
      const error = attemptSignal.aborted ? /* ? */ : thrown; // 7-4
      if (attempt > retries || /* ? */) throw error; // 7-1・7-3
      const delay = /* ? */; // 7-2
      onRetry({ attempt: attempt + 1, delay, error });
      await wait(delay, signal);
    }
  }
}

async function wait(ms, signal) {
  try {
    await sleep(ms, undefined, { signal });
  } catch (err) {
    if (signal?.aborted) throw /* ? */;
    throw err;
  }
}
```

実際に使うときは、待つ時間に乱数を混ぜる（**ジッター**）のが一般的です。多くのクライアントが同じ時刻に失敗すると、全員が同じ時刻にやり直して、またサーバが混雑するからです。余裕があれば、`jitter: true` のときは `0〜delay` の乱数（`Math.random() * delay`）を待つ、という機能を足してみてください（テストはありません）。

---

## 発展

### 問題8 同時に動かす数を制限する mapLimit

**目的**: 同時に動かす数を `limit` 個までに制限して、全部を処理する関数を作ります。たくさんの接続を一度に開かないための道具です。

**作るもの**: [map-limit.mjs](map-limit.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `mapLimit(items, limit, fn, { signal } = {})` | 関数 | 同時に `limit` 個まで `fn` を動かし、結果を元の順番の配列で返す | する |

`Promise.all(items.map(fn))` は全部を一度に始めます。1万件あれば、1万個の接続を同時に開こうとします。[map-limit.mjs](map-limit.mjs) に、**同時に `limit` 個まで**しか `fn` を動かさない関数を、8-1 から順に作ってください。

| 関数 | 引数 | 戻り値 |
| --- | --- | --- |
| `mapLimit(items, limit, fn, { signal } = {})` | `items`: 要素（配列か、`Set`・ジェネレータなど `for...of` で回せるもの）、`limit`: 同時に動かす数、`fn(item, index)`: Promise を返す関数、`signal`: 中止の合図 | すべての `fn` の結果を `items` の順に並べた配列で成功する Promise |

| 段階 | 決まり | テスト |
| --- | --- | --- |
| 8-1 | 同時に動く `fn` は `limit` 個まで。1つ終わったら、**すぐに**次を始める（`limit` 個ずつの「組」に分けて、組ごとに `Promise.all` で待つのは不合格。遅いものが1つあると、組の全員が待たされる）。結果は終わった順ではなく `items` の順。`fn` には要素と位置を渡す。空なら `[]` | 5個 |
| 8-2 | `items` が配列でなくても受け取る。`limit` が `Infinity` なら全部を同時に。`limit` が1以上の整数でも `Infinity` でもなければ、`RangeError` で失敗（メッセージは `limit は1以上の整数か Infinity にしてください: 値`） | 3個 |
| 8-3 | 1つが失敗したら、その失敗で失敗し、まだ始めていないものは始めない。`fn` が同期で例外を投げても失敗にする | 2個 |
| 8-4 | `signal` で中止されたら、`signal.reason` で失敗し、新しいものは始めない。最初から中止されていたら、1つも始めない | 2個 |

例（`limit` が 2、`fn` は `ms` だけ待って `ms` を返す）:

| 時刻 | 動いているもの（`items = [300, 100, 200]`） |
| --- | --- |
| 0ms | `300`・`100` を始める（2個まで） |
| 100ms | `100` が終わる → すぐ `200` を始める |
| 300ms | `300` と `200` が終わる → 結果は `[300, 100, 200]` |

考えなくてよいこと: 動いている `fn` を、失敗や中止のときに止めること（新しく始めないだけでよい）。

書く前は、12個のうち11個のテストが失敗します（8-1 の「すぐ次を始める」は、何も書かないと通ってしまいます。ほかの 8-1 のテストが通ってから確かめてください）。

ヒント1（使うもの）:
- `new Promise((resolve, reject) => …)`（3.3節。自分で好きなときに `resolve`・`reject` を呼べる）、`Promise.resolve().then(() => fn(…))`（問題5と同じ。同期の例外も失敗として受け取る）、`[...items]`（Set・ジェネレータを配列にする）、`signal.addEventListener('abort', …, { once: true })`・`signal.throwIfAborted()`（8.4節）。

ヒント2（手順）:
1. 最初に `limit` を確かめ（第11章の LRU キャッシュと同じ式）、`signal?.throwIfAborted()`。`async` 関数の中で `throw` すると、失敗した Promise になります。
2. `const list = [...items]` と、結果の入れ物 `const results = new Array(list.length)` を作る。
3. 「次に始める位置 `next`」「動いている数 `running`」「終わった数 `done`」を変数で持ち、`new Promise((resolve, reject) => { … })` を返す。
4. その中に `launch()` を作る: 全部終わっていれば `resolve(results)`。そうでなければ、`running < limit` で、まだ始めていない要素がある間、次の要素を始める。始めた要素が終わったら、`results[index] = 値`、`running--`、`done++` して、もう一度 `launch()` を呼ぶ（空いた枠にすぐ次を入れる）。
5. 失敗したら `reject` して、`failed = true` にする（`launch` は `failed` なら新しく始めない）。`signal` の `abort` のイベントでも、同じ処理を呼ぶ。

ヒント3（骨組み）:

```js
export async function mapLimit(items, limit, fn, { signal } = {}) {
  if (!(Number.isInteger(limit) || limit === Infinity) || limit < 1) {
    throw new RangeError(`limit は1以上の整数か Infinity にしてください: ${String(limit)}`);
  }
  signal?.throwIfAborted();
  const list = [...items];
  const results = new Array(list.length);
  let next = 0;
  let failed = false;

  return new Promise((resolve, reject) => {
    let running = 0;
    let done = 0;
    const fail = (err) => {
      if (failed) return;
      failed = true;
      reject(err);
    };
    signal?.addEventListener('abort', () => fail(signal.reason), { once: true });

    const launch = () => {
      if (done === list.length) return resolve(results);
      while (!failed && running < limit && next < list.length) {
        const index = next++;
        running++;
        Promise.resolve()
          .then(() => fn(list[index], index))
          .then((value) => {
            /* ? 結果を入れ、running と done を変え、次を始める */
          }, fail);
      }
    };
    launch();
  });
}
```

### 問題9 調子の悪い API からまとめて取ってくる CLI

**目的**: 調子の悪い API から、時間切れ・やり直し・同時の数の制限をつけて、まとめて取ってくる CLI を作ります。この章の部品（`retry`・`mapLimit`・`AbortSignal`）を組み合わせる問題です。

**作るもの**: [fetch-all.mjs](fetch-all.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `fetchItem(base, id, opts, signal)` | 関数 | 1件を、時間切れとやり直しをつけて取ってくる | しない |
| `describe(err)` | 関数 | エラーを、表示するための短い文にする（時間切れ・HTTP のエラー・接続の失敗を見分ける） | しない |
| `main()` | 関数 | 引数を読み、全部を取ってきて結果を表示し、終了コードを決める | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `fetchItem(…)` と `main()` は `async function` で **Promise** を返します（`fetchItem` は `await` すると `{ item, attempts }`。`item` は JSON か、404 なら `null`）。`describe(err)` は文字列を返します（Promise ではない。`err.name === 'TimeoutError'` なら `'時間切れ'`、`HttpError` なら `err.message`、ほかは `err.cause?.code ?? err.message`）。

**使うもの（思い出す）**:

| 呼び方 | どこで | 返すもの |
| --- | --- | --- |
| `await retry(fn, { retries, baseMs, timeoutMs, signal, shouldRetry, onRetry })` | 問題7 | **Promise**。`fn` は `({ attempt, signal }) => Promise` で、1回ごとに呼ばれる。中の `fetch` には、この `signal` を渡す（時間切れで切れる）。あきらめたら最後のエラーで失敗（reject） |
| `shouldRetry(err, attempt)` | 問題7 | `true` ならやり直す。4xx の `HttpError` だけ `false` |
| `onRetry({ attempt, delay, error })` | 問題7 | やり直す前に呼ばれる。ここで ``console.error(`再試行: …`)`` |
| `await mapLimit(items, limit, fn, { signal })` | 問題8 | **Promise**（`await` すると、`fn(item)` の結果の配列。`items` の順）。どれかの `fn` が失敗すると全体が失敗するので、`fn` の中で失敗を結果に変える |
| `promise.then(成功の関数, 失敗の関数)` | 本文3節 | 失敗の関数が値を返せば、失敗が成功（その値）に変わる |
| `Object.assign(new Error(文, { cause: error }), { id })` | （新しい書き方） | `new Error(文, { cause })` は、元のエラーを `err.cause` に入れた新しいエラーを作る。`Object.assign` は、それに `id` の項目を足す（第11章） |


[flaky-server.mjs](flaky-server.mjs) は、わざと調子の悪い API サーバ（`http://127.0.0.1:9121`）です。

| id | `GET /items/:id` の応答 |
| --- | --- |
| 7 の倍数 | 最初の2回は 503、3回目から成功 |
| 5 の倍数 | 最初の1回は 3秒間返事をしない（時間切れにする練習） |
| 13 | いつも 404 |
| 29 | いつも 503 |
| それ以外 | 30〜79ms で `{ "id": 1, "title": "商品 1" }` のような JSON |

このサーバから、指定した id の商品をまとめて取ってくる CLI を [fetch-all.mjs](fetch-all.mjs) に完成させてください。引数の読み取り（`parseArgs`。第16章で学びます）と、結果の表示は書いてあります。書くのは `fetchItem` と、`main` の「ここを書く」です。

```sh
# ターミナル1（~/dev/part03/ch12-async/exercises で）
$ node flaky-server.mjs

# ターミナル2（同じフォルダで）
$ node fetch-all.mjs 1-30
```

| オプション | 既定 | 意味 |
| --- | --- | --- |
| `--limit N` | 4 | 同時に送るリクエストの数（問題8の `mapLimit`） |
| `--timeout ms` | 500 | 1回のリクエストの時間切れ（問題7の `timeoutMs`） |
| `--retries N` | 3 | やり直す回数（問題7の `retries`） |
| `--base URL` | `http://127.0.0.1:9121` | サーバ |

| 段階 | 書くもの | 確かめるスクリプトの項目 |
| --- | --- | --- |
| 9-1 | `fetchItem(base, id, opts, signal)`（やり直しなし）: `fetch` して、404 なら `{ item: null, attempts: 1 }`、200〜299 なら `{ item: JSON, attempts: 1 }`、それ以外は `HttpError` を投げる | — |
| 9-2 | `fetchItem` を `retry` で包む: 5xx・時間切れ・接続の失敗はやり直し、4xx はやり直さない。あきらめたら、メッセージが `HTTP 503（4回試した）`（時間切れなら `時間切れ（4回試した）`）のエラーで失敗。やり直すたびに標準エラー出力に `再試行: …` の1行 | 3, 4, 6, 11 |
| 9-3 | `main`: `mapLimit` で同時に `opts.limit` 個まで `fetchItem` を動かし、結果を `{ id, status: 'ok', item, attempts }`・`{ id, status: 'not-found', attempts }`・`{ id, status: 'failed', error }` の形の配列にする（1つの失敗で全体を止めない） | 1, 2, 5, 7〜10, 12 |
| 9-4 | `Ctrl + C`（SIGINT）で、動いているリクエストも待っている再試行もすぐやめ、メッセージを標準エラー出力に出して終了コードを 130 にする | 13, 14 |

期待する出力（標準出力に id の順に、標準エラー出力に再試行のログと集計）:

```
1	ok	商品 1
...
13	not-found
...
29	failed	HTTP 503（4回試した）
30	ok	商品 30
成功 28 / 見つからない 1 / 失敗 1（2134ms）
```

失敗したものが1つでもあれば、終了コードは 1 です（最後の行の後ろに書いてあります）。

確かめるスクリプトは、サーバを自分で起動し直しながら14項目を調べます（先に起動したサーバは止めておいてください。ポートがぶつかります）。書く前は、14項目のうち12項目が失敗します（8 と 14 は、何もしなくてもすぐ終わるので通ります）。

```sh
$ bash check-fetch-all.sh
[OK] 1. 失敗したものがあるので、終了コードは 1
...
すべて成功しました
```

問題7・8がまだ解けていない場合は、`../solutions/map-limit.mjs` と `../solutions/retry.mjs` を `exercises` にコピーして使っても構いません。

ヒント1（使うもの）:
- 9-1: `fetch`・`res.status`・`res.ok`・`res.json()`（8.1節の表）、`new URL('/items/1', base)`（第2部 第9章）、ファイルの中の `HttpError`。
- 9-2: 問題7の `retry`（`retries`・`baseMs`・`timeoutMs`・`signal`・`shouldRetry`・`onRetry`）、`.catch((error) => { throw … })` で投げ直す。
- 9-3: 問題8の `mapLimit`、`then(成功のとき, 失敗のとき)`（2つ目の関数で、失敗を「結果」に変える。`allSettled` と同じ考え方）。
- 9-4: `AbortController`・`process.once('SIGINT', …)`（8.4節の囲み）、`process.exitCode = 130`。

ヒント2（手順）:
1. 9-1: `const res = await fetch(new URL(`/items/${id}`, base), { signal })`。`res.status === 404` なら `null`、`!res.ok` なら `throw new HttpError(res.status)`、それ以外は `await res.json()`。
2. 9-2: 上の中身を `retry(async ({ signal: attemptSignal }) => { … }, { … })` の `fn` にする（`fetch` には `attemptSignal` を渡す）。何回試したかを数える `let attempts = 0` を `fn` の中で増やす。`shouldRetry: (err) => !(err instanceof HttpError && err.status < 500)`。最後に `.catch((error) => { throw new Error(`${説明}（${attempts}回試した）`, { cause: error }); })`。説明は、`error.name === 'TimeoutError'` なら `時間切れ`、`HttpError` なら `error.message`。
3. 9-3: `results = await mapLimit(ids, opts.limit, (id) => fetchItem(…).then((r) => ({ … }), (error) => ({ id, status: 'failed', error })), { signal })`。
4. 9-4: `const controller = new AbortController()`、`process.once('SIGINT', () => controller.abort(new Error('Ctrl+C で中止しました')))`。`controller.signal` を `fetchItem` と `mapLimit` に渡す。`fetchItem` の失敗のときに `controller.signal.aborted` なら、失敗を結果にせず `throw controller.signal.reason`（全体を止める）。`mapLimit` を `try`/`catch` で囲み、中止なら `console.error(err.message)` と `process.exitCode = 130` で `return`。

ヒント3（骨組み）:

```js
async function fetchItem(base, id, opts, signal) {
  let attempts = 0;
  const item = await retry(
    async ({ signal: attemptSignal }) => {
      attempts++;
      const res = await fetch(new URL(`/items/${id}`, base), { signal: attemptSignal });
      if (res.status === 404) return null;
      if (!res.ok) throw new HttpError(res.status);
      return res.json();
    },
    {
      retries: opts.retries,
      baseMs: 100,
      timeoutMs: opts.timeout,
      signal,
      shouldRetry: (err) => /* ? */,
      onRetry: ({ attempt, delay, error }) => console.error(`再試行: ${id}（${attempt}回目を ${delay}ms 後に）`),
    },
  ).catch((error) => {
    const what = error.name === 'TimeoutError' ? '時間切れ' : error.message;
    throw new Error(/* ? */, { cause: error });
  });
  return { item, attempts };
}
```

考えてみよう: id 5 の最初のリクエストは、クライアントが時間切れであきらめた後、サーバの中ではどうなっているでしょうか（本文8.2節）。もしこれが「注文する」POST だったら、やり直してよいでしょうか。
