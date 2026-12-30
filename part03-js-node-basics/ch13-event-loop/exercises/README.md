# 第13章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part03/ch13-event-loop/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part03/ch13-event-loop/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | 重い計算を小分けにして、合間に譲る（1-1・1-2） | [sum-squares.mjs](sum-squares.mjs)、[sum-squares.test.mjs](sum-squares.test.mjs) | 2.2, 6.2 |
| 2 | 基本 | 計算を Worker に任せる関数を作る | [worker-count.mjs](worker-count.mjs)、[count-worker.mjs](count-worker.mjs)、[worker-count.test.mjs](worker-count.test.mjs) | 6.1 |
| 3 | 基本 | プロセスを引き止めない「心拍」を作る | [heartbeat.mjs](heartbeat.mjs)、[heartbeat.test.mjs](heartbeat.test.mjs) | 8 |
| 4 | 基本 | 表示される順番を予想する（調べる問題） | [predict-loop.mjs](predict-loop.mjs) | 2, 3 |
| 5 | 応用 | 時間で区切って、合間に譲る `processInChunks`（5-1〜5-4） | [chunked.mjs](chunked.mjs)、[chunked.test.mjs](chunked.test.mjs) | 2.2, 6.2, 7 |
| 6 | 応用 | 正規表現でサーバが止まる（ReDoS） | [slug.mjs](slug.mjs)、[redos-measure.mjs](redos-measure.mjs)、[slug.test.mjs](slug.test.mjs) | 5.2 |
| 7 | 応用 | スレッドプールが埋まると何が待たされるか（調べる問題） | [pool-starve.mjs](pool-starve.mjs) | 4 |
| 8 | 発展 | 重い計算で止まるサーバを、Worker で直す | [report-server.mjs](report-server.mjs)、[primes.mjs](primes.mjs)、[check-report-server.sh](check-report-server.sh) | 5, 6.1 |
| 9 | 発展 | イベントループの見張りを作る（9-1〜9-3） | [lag-monitor.mjs](lag-monitor.mjs)、[lag-monitor.test.mjs](lag-monitor.test.mjs) | 7, 8 |

**発展**（8・9）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

関数を作る問題は、`○○.mjs` の `// ここを書く` を埋め、`node --test ○○.test.mjs` ですべてのテストが通れば完成です（第11章と同じです）。この章のテストは時間を測るものが多いので、他の重いアプリ（動画の書き出しなど）を止めてから実行してください。

段階に分けた問題（1・5・9）は、テストの名前の頭に `5-1` のような段階の番号が付いています。段階ごとに確かめるときは、次のように打ちます（第11章と同じです）。

```sh
$ node --test --test-name-pattern='5-1' chunked.test.mjs
```

---

## 基本

### 問題1 重い計算を小分けにして、合間に譲る

**目的**: 長い計算を小分けにして、合間にイベントループへ順番を譲ります。重い処理の間もサーバが応えられるようにする、いちばん簡単な方法です。

**作るもの**: [sum-squares.mjs](sum-squares.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `nextTask()` | 関数 | 次のタスク（`setImmediate`）まで待つ Promise を返す | する |
| `sumSquaresAsync(n, chunk = 100_000)` | 関数 | `chunk` 件ごとに `nextTask()` で譲りながら、2乗の合計を計算する | する |

本文6.2節の「手を動かす」で書いた `yield-loop.mjs` と同じ考え方を、関数にします。[sum-squares.mjs](sum-squares.mjs) には、1 から n までの2乗の合計（1² + 2² + … + n²）を求める `sumSquares(n)` が書いてあります（完成しています）。n が大きいと、計算の間イベントループが止まります。

| 段階 | 関数 | 引数 | 戻り値 | テスト |
| --- | --- | --- | --- | --- |
| 1-1 | `nextTask()` | なし | `setImmediate` のコールバックが呼ばれたときに成功する Promise（値は `undefined`） | 2個 |
| 1-2 | `sumSquaresAsync(n, chunk = 100_000)` | `n`: 正の整数、`chunk`: 何個ごとに譲るか | `sumSquares(n)` と同じ値で成功する Promise | 3個 |

`sumSquaresAsync` の動き:

1. `sum = 0` から始め、`i` を 1 から `n` まで増やしながら `sum += i * i` する（`sumSquares` と同じ）
2. `i` が `chunk` で割り切れたとき（`i % chunk === 0`）だけ、`await nextTask()` で順番を譲る
3. 最後に `sum` を返す

| 呼び方 | 結果 |
| --- | --- |
| `await sumSquaresAsync(3)` | `14`（1 + 4 + 9） |
| `await sumSquaresAsync(1_000_000, 1000)` | `sumSquares(1_000_000)` と同じ。途中で 1000 回譲る |

考えなくてよいこと: `n` が数でない・0 以下のとき。

書く前は、5個のうち4個のテストが失敗します（`sumSquaresAsync` は `async` 関数なので、「Promise を返す」だけは最初から通ります）。

```sh
$ node --test sum-squares.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: `setImmediate(関数)`（本文3.2節）、`new Promise((resolve) => …)`（第12章3節）、`%`（割った余り）。本文6.2節の `nextTask` がそのまま答えの1-1 です。

ヒント2（手順）:
1. `nextTask` は、`resolve` をそのまま `setImmediate` に渡した Promise を返す
2. `sumSquaresAsync` は、`sumSquares` の中身をコピーし、`for` の中に「`i % chunk === 0` なら `await nextTask()`」を足す

ヒント3（骨組み）:

```js
export function nextTask() {
  return new Promise((resolve) => /* ? */);
}

export async function sumSquaresAsync(n, chunk = 100_000) {
  let sum = 0;
  for (let i = 1; i <= n; i++) {
    sum += i * i;
    if (/* ? */) {
      await nextTask();
    }
  }
  return sum;
}
```


完成したら、`nextTask` の中身を `return Promise.resolve();` に変えて、テストを実行してみてください。「計算の途中で、タイマーが動ける」が失敗します。マイクロタスクは、タイマーより先にすべて片付けられるので、譲ったことにならないからです（本文2.2節）。

### 問題2 計算を Worker に任せる関数を作る

**目的**: 重い計算を Worker（別のスレッド）に任せ、結果を Promise で受け取る関数を作ります。問題8のサーバで使います。

**作るもの**: [worker-count.mjs](worker-count.mjs)（`count-worker.mjs` は完成しているので変えない）に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `countPrimesInWorker(from, to)` | 関数 | Worker を起動して範囲を渡し、送り返された素数の数で成功する Promise を返す | する |

[count-worker.mjs](count-worker.mjs) は、Worker の中で動くプログラムです（完成しています。変えないでください）。`workerData` の `{ from, to }` を受け取り、その範囲の素数を数えて `parentPort.postMessage` で送ります。範囲が正しくないとき（整数でない・`from > to`）は、`RangeError: 範囲が正しくありません: 10〜1` を投げます。

[worker-count.mjs](worker-count.mjs) に、`countPrimesInWorker(from, to)` を作ってください。

| 引数 | 戻り値 | 失敗するとき |
| --- | --- | --- |
| `from`, `to`: 整数 | `from`〜`to` の素数の数で成功する Promise | Worker の中で例外が起きたら、**その例外**で失敗する（`name`・`message` はそのまま） |

| 呼び方 | 結果 |
| --- | --- |
| `await countPrimesInWorker(1, 100)` | `25` |
| `await countPrimesInWorker(10, 1)` | `RangeError: 範囲が正しくありません: 10〜1` で rejected |
| `Promise.all([countPrimesInWorker(1, 100), countPrimesInWorker(1, 1000)])` | `[25, 168]`（2つの Worker が同時に動く） |

計算の間もメインのスレッドは空いていて、タイマーが動くこと（Worker を使わずに計算していないこと）も、テストで確かめます。

考えなくてよいこと: Worker が `postMessage` も例外も無しに終わる場合（問題8の解答で扱います）、Worker を使い回すこと。

書く前は、5個のテストがすべて失敗します。

```sh
$ node --test worker-count.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文6.1節の表の `new Worker(ファイルの URL, { workerData })`・`worker.once('message', …)`・`worker.once('error', …)`、`new URL('./ファイル', import.meta.url)`。`new Promise((resolve, reject) => …)`（第12章3節）。

ヒント2（手順）:
1. `return new Promise((resolve, reject) => { … })` の中で Worker を作る。ファイルは `./count-worker.mjs`、`workerData` は `{ from, to }`
2. `'message'` が届いたら、その値で `resolve` する
3. `'error'` が届いたら、そのエラーで `reject` する。`resolve` と `reject` は「値を1つ受け取る関数」なので、`worker.once('message', resolve)` のように、そのままイベントに渡せる

ヒント3（骨組み）:

```js
export function countPrimesInWorker(from, to) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL(/* ? */, import.meta.url), { workerData: /* ? */ });
    worker.once('message', /* ? */);
    worker.once('error', /* ? */);
  });
}
```


### 問題3 プロセスを引き止めない「心拍」を作る

**目的**: 定期的に動くタイマーが、プロセスの終わりを引き止めないようにします（`unref`）。サーバの心拍や、後片付けのタイマーで使う書き方です。

**作るもの**: [heartbeat.mjs](heartbeat.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `startHeartbeat(intervalMs, onBeat)` | 関数 | `intervalMs` ごとに `onBeat` を呼び、止める関数を返す | する |

サーバの中で「生きています」と定期的に記録する仕組みを、心拍（ハートビート）と呼びます。[heartbeat.mjs](heartbeat.mjs) に `startHeartbeat(intervalMs, onBeat)` を作ってください。

| 引数 | 何か |
| --- | --- |
| `intervalMs` | 何ミリ秒ごとに呼ぶか |
| `onBeat` | 呼ぶ関数。引数に回数（1、2、3 …）を渡す |

| 戻り値 | 呼ぶと |
| --- | --- |
| 心拍を止める関数（`const stop = startHeartbeat(…)` → `stop()`） | それ以降 `onBeat` は呼ばれない |

```js
const stop = startHeartbeat(100, (n) => console.log('心拍', n));
// 100ms 後に「心拍 1」、200ms 後に「心拍 2」…
setTimeout(stop, 350); // 「心拍 3」の後に止まる
```

心拍は**プロセスを引き止めない**こと。ほかに待つものが無くなったら、心拍が動いていてもプロセスは終わります（本文8節の `watcher` と同じ）。

考えなくてよいこと: 引数の確かめ（数でないときなど）。

書く前は、3個のうち2個のテストが失敗します（「プロセスを引き止めない」は、何もしなければタイマーも無いので最初から通ります）。

```sh
$ node --test heartbeat.test.mjs
ℹ pass 3
ℹ fail 0
```

ヒント1（使うもの）: 本文8節の表の `setInterval`・`t.unref()`・`clearInterval(t)`。回数を覚えておく変数はクロージャ（第11章3節）。

ヒント2（手順）:
1. `let count = 0` を用意する
2. `setInterval` で `intervalMs` ごとに、`count` を1増やして `onBeat(count)` を呼ぶ。戻り値のタイマーを変数に入れる
3. タイマーの `unref()` を呼ぶ
4. 「`clearInterval(タイマー)` をする関数」を返す

ヒント3（骨組み）:

```js
export function startHeartbeat(intervalMs, onBeat) {
  let count = 0;
  const timer = setInterval(() => {
    /* ? */
  }, intervalMs);
  /* ? */
  return () => /* ? */;
}
```


### 問題4 表示される順番を予想する（調べる問題）

**目的**: タイマー・`setImmediate`・`nextTick`・Promise が混ざったコードの表示の順番を、イベントループのフェーズから予想します。

**作るもの**: 15個の文字の順番の予想と、外れたものの理由

[predict-loop.mjs](predict-loop.mjs) を**実行する前に**読んで、表示される15個の文字（A〜P。G はありません）を順番に書き出してください。その後で `node predict-loop.mjs` で確かめます。

全体が `fs.readFile` のコールバックの中にあることに注意してください。今どのフェーズにいるかで、次に何が実行されるかが決まります（本文3.1節の図）。

予想と違った所について、次の言葉を使って説明してください: コールスタック、`nextTick` の待ち行列、マイクロタスク、poll・check・timers のフェーズ。

追加の問い:

1. `setImmediate` のコールバックの中で `setImmediate(() => log('G'))` を足すと、`G` はどこに表示されるでしょうか。何度か実行して、**いつも同じとは限らない**ことを確かめ、その理由を説明してください（ヒント: `F` のタイマーは 1ms。check のフェーズの次は…）
2. 全体を `fs.readFile` のコールバックで包まず、ファイルの一番外側に書いたら、どこが変わるでしょうか（本文3.3節）

ヒント1（使うもの）: 本文2.1節の「2種類の待ち行列」の表、3.1節のフェーズの図、3.3節の `nextTick` の表。

ヒント2（手順）: 紙に「今動いている同期のコード」「nextTick」「マイクロタスク」「timers」「check」の5つの列を書き、ファイルを上から読みながら、予約されたものを列に書き込みます。同期のコードが終わったら、nextTick → マイクロタスク → （readFile のコールバックは poll のフェーズなので）check → timers の順に取り出します。取り出したコールバックの中でさらに予約したものも、同じように列に足します。


---

## 応用

### 問題5 重い処理を小分けにして、合間に譲る

**目的**: 問題1を「件数」ではなく「時間」で区切るように広げます。1件ごとの重さが違っても、止まる時間をそろえられます。

**作るもの**: [chunked.mjs](chunked.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `yieldToEventLoop()` | 関数 | 次のタスクまで待つ Promise を返す（問題1の `nextTask` と同じもの） | しない |
| `processInChunks(items, fn, { budgetMs = 10, signal } = {})` | 関数 | `budgetMs` を使い切るたびに譲りながら、全部に `fn` を呼ぶ | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

問題1は「件数」で区切りましたが、1件ごとの重さが違うと、止める時間がそろいません。ここでは「**時間**」で区切ります。[chunked.mjs](chunked.mjs) に `processInChunks(items, fn, { budgetMs, signal })` を作ってください。

| 引数 | 何か |
| --- | --- |
| `items` | 配列や `Set` など、`for…of` で回せるもの |
| `fn(item, index)` | 各要素に使う**同期の**関数。戻り値が結果の配列に入る |
| `budgetMs` | 続けて何ミリ秒まで処理してよいか（既定 10）。これ以上たったら順番を譲る |
| `signal` | 省略できる `AbortSignal`。中止されたら止める（第12章8.4節） |

| 戻り値 | 失敗するとき |
| --- | --- |
| 結果の配列で成功する Promise（`items` と同じ順） | `fn` が投げた例外、または `signal.reason` |

| 段階 | 作るもの | テスト |
| --- | --- | --- |
| 5-1 | すべての要素に `fn` を使い、結果の配列を返す。**呼んだ時点ではまだ1つも処理しない**（最初に1回譲ってから始める） | 4個 |
| 5-2 | `budgetMs` 以上続けて処理したら、`setImmediate` で譲る。譲ったら時間を測り直す | 2個 |
| 5-3 | `fn` が例外を投げたら、その例外で rejected になり、残りは処理しない | 1個 |
| 5-4 | 譲った後に `signal` が中止されていたら、`signal.reason` で rejected。最初から中止されていたら、1件も処理しない | 2個 |

| 呼び方 | 結果 |
| --- | --- |
| `await processInChunks([1, 2, 3], (x) => x * 2)` | `[2, 4, 6]` |
| ``await processInChunks(new Set(['a', 'b']), (x, i) => `${i}:${x}`)`` | `['0:a', '1:b']` |
| `await processInChunks([], (x) => x)` | `[]` |
| `fn` が2件目で `new Error('だめ')` を投げる | `Error: だめ` で rejected、3件目以降は `fn` が呼ばれない |
| `processInChunks(items, fn, { signal: AbortSignal.abort() })` | `fn` は1回も呼ばれず、`AbortError` で rejected |

考えなくてよいこと: `fn` が Promise を返す場合（`await` しない）、`budgetMs` が正しくない値の場合。

書く前は、9個のテストがすべて失敗します。

```sh
$ node --test chunked.test.mjs
ℹ pass 9
ℹ fail 0
```

ヒント1（使うもの）: 問題1の `nextTask`（`setImmediate` の Promise）、`performance.now()`（本文7節。ミリ秒の小数）、`for…of`、`signal?.throwIfAborted()`（第12章8.4節。中止されていれば `signal.reason` を投げる。`?.` で `signal` が無いときは何もしない）。`async` 関数の中で投げた例外は、そのまま rejected になります（第12章4.2節）。

ヒント2（手順）:
1. （5-1）まず `await` で1回譲り、`signal?.throwIfAborted()` を呼ぶ（5-4 の「最初から中止」もここで片付く）
2. 結果の配列 `results`、位置 `index = 0`、区切りの始まりの時刻 `sliceStart = performance.now()` を用意する
3. `for (const item of items)` で、`results.push(fn(item, index++))`
4. （5-2）`performance.now() - sliceStart >= budgetMs` なら、譲って、`signal?.throwIfAborted()`、`sliceStart` を測り直す
5. `results` を返す（5-3 は、`fn` の例外を `try` で捕まえなければ、自然に満たされる）

ヒント3（骨組み）:

```js
const yieldToEventLoop = () => new Promise((resolve) => setImmediate(resolve));

export async function processInChunks(items, fn, { budgetMs = 10, signal } = {}) {
  await yieldToEventLoop();
  signal?.throwIfAborted();

  const results = [];
  let index = 0;
  let sliceStart = performance.now();
  for (const item of items) {
    results.push(/* ? */);
    if (/* ? */) {
      await yieldToEventLoop();
      /* ? */
      sliceStart = performance.now();
    }
  }
  return results;
}
```


完成したら、「順番を譲る」部分を `await Promise.resolve()` に変えて、テストを実行してみてください。5-2 の「タイマーが動ける」が失敗します。それはなぜでしょうか（本文2.2節）。

### 問題6 正規表現でサーバが止まる（ReDoS）

**目的**: 書き方によっては、短い文字列で正規表現がとても長くかかり、サーバが止まること（ReDoS）を確かめ、止まらない書き方に直します。

**作るもの**: 直した [slug.mjs](slug.mjs)（`isValidSlug` の正規表現を直す。関数は増やさない）

[slug.mjs](slug.mjs) の `isValidSlug` は、URL に使う短い名前（スラッグ。例: `/posts/hello-world-2026` の `hello-world-2026`）が正しい形かを確かめる関数です。

| 入力 | 結果 | 理由 |
| --- | --- | --- |
| `'hello'`、`'hello-world-2026'`、`'a'` | `true` | |
| `''` | `false` | 1文字以上 |
| `'-hello'`、`'hello-'`、`'a--b'` | `false` | ハイフンは英数字の間に1つだけ |
| `'Hello'`、`'a_b'` | `false` | 使えるのは英小文字・数字・ハイフンだけ |
| 101文字以上 | `false` | 長さは 1〜100 |
| `123`（数） | `false` | 文字列でない |

今の `isValidSlug` は、どの入力にも正しい答えを返します。ところが、ある形の入力を渡すと、**答えを返すまでに何秒もかかります**。

```sh
$ node redos-measure.mjs
長さ  17:      6.4ms（結果 false）
長さ  19:      3.7ms（結果 false）
長さ  21:     14.7ms（結果 false）
...
```

1. 実行して、長さが2増えるごとに時間がどう増えるかを確かめてください。長さ 41 の入力なら、およそ何時間かかりそうでしょうか
2. なぜこうなるのかを説明してください
3. 同じ文字列を受け付け、どんな入力でもすぐに終わるように、`SLUG` の正規表現を直してください（`isValidSlug` の他の部分は変えません）

正規表現の書き方（`^`・`$`、`[a-z0-9]`、`+`・`*`・`?`、`(…)`・`(?:…)`）は、第11章10.1〜10.3節で確かめました。

```sh
$ node --test slug.test.mjs
ℹ pass 4
ℹ fail 0
```

直す前は、4個のうち1個（「意地の悪い入力でも、すぐに終わる」）だけが失敗します。このテストは、`isValidSlug` を Worker の中で実行し、1秒たったら Worker を止めます。メインのスレッドで実行すると、テストそのものが止まってしまうからです。

この種の弱点は **ReDoS**（Regular expression Denial of Service、正規表現によるサービス妨害）と呼ばれ、実際に広く使われているパッケージでも何度も見つかっています。自分のサーバを、自分の Mac の中で試すだけにしてください。

ヒント1（使うもの）: 本文5.2節の ReDoS の説明、第11章10.3節の `(?:…)` と繰り返し。

ヒント2（手順）:
1. 時間: 長さが2増えるたびに約何倍になっているかを見て、41 − 21 = 20 なら、その倍率を10回かける
2. なぜ: `([a-z0-9]+-?)*` の `-?` は「ハイフンが無くてもよい」ので、`aaaa` は `(aaaa)`、`(aaa)(a)`、`(a)(aaa)`、`(aa)(a)(a)` …のように何通りにも分けられます。最後の文字で失敗すると、エンジンは**全部の分け方**を試してから false を返します。分け方は、長さが1増えるごとに約2倍になります
3. 直し方: 「英数字のかたまり」の後に「ハイフン + 英数字のかたまり」が0回以上、という形にすると、1つの文字列の分け方が1通りに決まります

ヒント3（骨組み）:

```js
const SLUG = /^[a-z0-9]+(?:/* ? */)*$/;
```


### 問題7 スレッドプールが埋まると何が待たされるか（調べる問題）

**目的**: スレッドプールが埋まると、ファイルの読み込みや名前解決まで待たされることを確かめます。

**作るもの**: 問いの答え（表示された時間と、その理由）

[pool-starve.mjs](pool-starve.mjs) は、パスワードのハッシュの計算（`crypto.pbkdf2`）を何件か同時に始め、その直後に「小さなファイルを読む」「`localhost` の名前を引く」「10ms のタイマー」の3つにかかる時間を測ります。

**実行する前に**、次の4通りで、3つの処理にそれぞれ何 ms かかるかを予想してください。その後で実行し、結果を表にまとめます。

```sh
$ node pool-starve.mjs 3
$ node pool-starve.mjs 4
$ node pool-starve.mjs 8
$ UV_THREADPOOL_SIZE=8 node pool-starve.mjs 4
```

| ハッシュの数 | スレッドプール | ファイル | 名前解決 | タイマー |
| --- | --- | --- | --- | --- |
| 3 | 4 | | | |
| 4 | 4 | | | |
| 8 | 4 | | | |
| 4 | 8 | | | |

そのうえで、次の問いに答えてください。

1. タイマーだけが、どの場合でも約 10ms で終わるのはなぜか
2. ハッシュが 4 件のとき、ファイルの読み込みはなぜ待たされたのか。3 件のときはなぜ待たされないのか
3. `dns.lookup` がスレッドプールを使うということは、`fetch('https://example.com/')` にどんな影響がありそうか（本文4.1節の表）
4. ログインの処理が多いサーバで、この問題を防ぐ方法を2つ以上挙げる。それぞれの欠点も書く

ヒント1（使うもの）: 本文4.1節の「何が裏のスレッドで動くか」の表、4.2節の `UV_THREADPOOL_SIZE`、4.3節。

ヒント2（手順）: スレッドプールを「4つの窓口」と考えます。ハッシュの計算は1件で1つの窓口を長くふさぎます。ファイルと名前解決も窓口に並ぶもの、タイマーは窓口に並ばないもの（イベントループ自身が時刻を見る）です。窓口が全部ふさがっていたら、後から来たものはどうなるかを考えます。


---

## 発展

### 問題8 重い計算で止まるサーバを、Worker で直す

**目的**: 重い計算でほかのリクエストに応えられなくなるサーバを、計算を Worker に移して直します。問題2の関数を使います。

**作るもの**: 直した [report-server.mjs](report-server.mjs) と、新しく作る `report-worker.mjs`（Worker の中で動くファイル。範囲を受け取り、`primes.mjs` の `countPrimes` で数えて送り返す）に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `countPrimesInWorker(from, to)` | 関数 | 問題2と同じ関数（Worker のファイルを `report-worker.mjs` にしたもの）。`report-server.mjs` の中に書く | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `countPrimesInWorker(from, to)` は **Promise**（`await` すると素数の数）を返します（問題2と同じ。`new Promise((resolve, reject) => { … })` の中で Worker を起動し、`'message'` で `resolve`、`'error'` と、0 でない終了コードの `'exit'` で `reject`）。サーバの `http.createServer(async (req, res) => { … })` の中で `await` します。


[report-server.mjs](report-server.mjs) は、`/report?n=数` で n 以下の素数の数を計算して返すサーバです。計算をメインのスレッドでしているので、計算の間は `/health`（監視の仕組みが数秒ごとに呼ぶ）にも応えられません。監視の仕組みは「サーバが死んだ」と判断して、再起動してしまうかもしれません。

まず、問題を体験してください。

```sh
# ターミナル1（~/dev/part03/ch13-event-loop/exercises で）
$ node report-server.mjs

# ターミナル2（どこでもよい）
$ curl -s 'http://127.0.0.1:9131/report?n=5000000' &  curl -s -w ' %{time_total}秒\n' http://127.0.0.1:9131/health
```

`curl ... &` の `&` は、そのコマンドを裏で動かして、すぐに次のコマンドへ進む、という意味です（本文5.1節）。`/health` の時間が、計算の時間（1秒くらい）と同じだけかかるはずです。

次に、次の仕様を満たすように直してください（[primes.mjs](primes.mjs) は変えずに使います）。

| リクエスト | 今 | 直した後 |
| --- | --- | --- |
| `GET /health` | `200 {"ok":true}`（計算の間は待たされる） | `200 {"ok":true}`。**計算の間も 100ms 以内に返す** |
| `GET /report?n=100` | `200 {"n":100,"primes":25}` | 同じ（計算は Worker で） |
| `GET /report?n=abc` | `400 {"error":"n は 1〜10000000 の整数にしてください"}` | 同じ |
| 計算中に Worker の中で例外が起きた | （サーバが止まる） | `500 {"error":"計算に失敗しました"}`。サーバは動き続ける |
| 計算が2つ動いている間に来た3つ目の `/report` | 順番に待たされる | すぐに `503 {"error":"混雑しています。少し待ってからやり直してください"}` と、ヘッダ `Retry-After: 1` |

考えなくてよいこと: Worker を使い回すこと（リクエストごとに新しく作ってよい）、3つ目からを順番待ちにすること。

```sh
$ bash check-report-server.sh
[OK] 1. GET /health
...
[OK] 7. 503 には Retry-After を付ける

すべて成功しました
```

直す前のファイルでは、7個のうち3個（4・6・7）が失敗します。スクリプトがサーバを起動するので、自分で起動したものは止めてから実行してください。

ヒント1（使うもの）: 問題2の `countPrimesInWorker` と [count-worker.mjs](count-worker.mjs)（このフォルダにあるので、そのまま使えます）、`async` のコールバックと `await`、`try` / `catch` / `finally`（第12章4.1節）、`sendJson` の4つ目の引数（ヘッダ）。

ヒント2（手順）:
1. 問題2の `countPrimesInWorker` を `report-server.mjs` にコピーし、`import { Worker } from 'node:worker_threads'` を足す（`import { countPrimes } …` の行は要らなくなる）
2. `http.createServer` のコールバックを `async` にする
3. 動いている計算の数を数える変数 `let runningJobs = 0` を、関数の外に置く
4. `/report` で n を確かめた後:
   - `runningJobs >= 2` なら 503 と `{ 'retry-after': '1' }` を返して終わり
   - そうでなければ `runningJobs++` して、`try` の中で `await countPrimesInWorker(1, n)` → 200
   - `catch` で 500、`finally` で `runningJobs--`（成功でも失敗でも枠を返す）

ヒント3（骨組み）:

```js
let runningJobs = 0;

// （n を確かめた後）
if (runningJobs >= 2) {
  return sendJson(res, 503, { error: '混雑しています。少し待ってからやり直してください' }, /* ? */);
}
runningJobs++;
try {
  const primes = await /* ? */;
  sendJson(res, 200, { n, primes });
} catch (err) {
  console.error(err);
  sendJson(res, 500, { error: '計算に失敗しました' });
} finally {
  /* ? */
}
return;
```


考えてみよう: 「同時に2つまで」の代わりに、3つ目からを**順番待ち**にする（キューに入れて、空いたら計算する）設計もあります。断る設計と比べて、良い点と危ない点は何でしょうか。

### 問題9 イベントループの見張りを作る

**目的**: タイマーの遅れから、イベントループが止まっていないかを見張る仕組みを作ります。第12部の監視で使う「イベントループの遅れ」の元になります。

**作るもの**: [lag-monitor.mjs](lag-monitor.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createLagMonitor({ intervalMs = 20, thresholdMs = 100, onLag = () => {} } = {})` | 関数 | 決まった間隔でタイマーを動かし、遅れが `thresholdMs` を超えたら `onLag` を呼ぶ見張りを作る（`{ stop, stats }` を返す） | する |

[lag-monitor.mjs](lag-monitor.mjs) に `createLagMonitor({ intervalMs, thresholdMs, onLag })` を作ってください。`monitorEventLoopDelay` を使わず、タイマーだけで作ります。考え方は本文7節の「220 − 20 = 200ms 遅れた」です。

| オプション | 既定 | 何か |
| --- | --- | --- |
| `intervalMs` | 20 | 何ミリ秒ごとに目を覚ますか |
| `thresholdMs` | 100 | 遅れが何ミリ秒以上なら「止まった」とみなすか |
| `onLag({ lagMs, at })` | 何もしない関数 | 止まったと気付いたときに呼ぶ。`lagMs` は遅れ（ミリ秒の**整数**。`Math.round`）、`at` は気付いた時刻の `Date` |

| 戻り値のメソッド | 戻り値 |
| --- | --- |
| `stats()` | `{ max, count }`。`max` はこれまでの遅れの最大（ミリ秒の整数）、`count` は `onLag` を呼んだ回数 |
| `stop()` | なし。見張りをやめる |

| 段階 | 作るもの | テスト |
| --- | --- | --- |
| 9-1 | `setInterval` で目を覚まし、遅れ = 今の時刻 − 前回の時刻 − `intervalMs` を測る。`thresholdMs` 以上なら `onLag` | 2個 |
| 9-2 | `stats()` と `stop()` | 2個 |
| 9-3 | 見張りのタイマーはプロセスを引き止めない。`intervalMs`・`thresholdMs` が正の数でなければ `RangeError` | 2個 |

エラーの文は一字一句この形です（`名前` は `intervalMs` か `thresholdMs`、`値` は渡された値）。

```
RangeError: intervalMs は正の数にしてください: 0
RangeError: thresholdMs は正の数にしてください: -5
```

| 例 | 結果 |
| --- | --- |
| 何も重い処理をせず 300ms 待つ | `onLag` は呼ばれない。`stats().count` は 0 |
| `{ intervalMs: 10, thresholdMs: 50 }` で、200ms の間 `while` で CPU を使い続ける | `onLag` が1回、`lagMs` は約 200（テストでは 150〜260 なら合格） |
| `createLagMonitor({ intervalMs: 0 })` | `RangeError: intervalMs は正の数にしてください: 0` |

考えなくてよいこと: 遅れの平均やパーセンタイル。

書く前は、6個のうち5個のテストが失敗します（9-3 の「プロセスは終われる」は、タイマーが無いので最初から通ります）。

```sh
$ node --test lag-monitor.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: `performance.now()`（本文7節）、`setInterval`・`unref()`・`clearInterval`（本文8節。問題3と同じ）、`Math.max`・`Math.round`、`new RangeError(文)`。

ヒント2（手順）:
1. （9-3）`intervalMs` と `thresholdMs` が `typeof 値 === 'number' && 値 > 0` でなければ `RangeError` を投げる
2. `max = 0`、`count = 0`、`last = performance.now()` を用意する
3. （9-1）`setInterval` のコールバックで: `now = performance.now()`、`lag = Math.max(0, now - last - intervalMs)`、`last = now`。`max` を更新し、`lag >= thresholdMs` なら `count++` して `onLag({ lagMs: Math.round(lag), at: new Date() })`
4. （9-3）タイマーを `unref()` する
5. （9-2）`{ stop, stats }` を返す

ヒント3（骨組み）:

```js
export function createLagMonitor({ intervalMs = 20, thresholdMs = 100, onLag = () => {} } = {}) {
  if (!(typeof intervalMs === 'number' && intervalMs > 0)) {
    throw new RangeError(`intervalMs は正の数にしてください: ${intervalMs}`);
  }
  /* thresholdMs も同じように */

  let max = 0;
  let count = 0;
  let last = performance.now();
  const timer = setInterval(() => {
    const now = performance.now();
    const lag = /* ? */;
    last = now;
    max = Math.max(max, lag);
    if (/* ? */) {
      count++;
      onLag({ lagMs: Math.round(lag), at: new Date() });
    }
  }, intervalMs);
  /* ? */

  return {
    stop: () => /* ? */,
    stats: () => ({ max: Math.round(max), count }),
  };
}
```


完成したら、問題8の `report-server.mjs`（直す前のもの）の先頭で ``createLagMonitor({ onLag: ({ lagMs }) => console.warn(`イベントループが ${lagMs}ms 止まった`) })`` を動かし、`/report?n=5000000` を送ってみてください。Worker で直した後は、警告が出なくなることも確かめます。
