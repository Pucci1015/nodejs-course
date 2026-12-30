# 第27章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part05/ch27-realtime/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part05/ch27-realtime/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 | ポート |
| --- | --- | --- | --- | --- | --- |
| 1 | 基本 | SSE で送る文字列を作る `toSse`・`ping` | [sse-text.mjs](sse-text.mjs)、[sse-text.test.mjs](sse-text.test.mjs) | 3.1 | — |
| 2 | 基本 | 待っている人の一覧 `createWaiters` | [waiters.mjs](waiters.mjs)、[waiters.test.mjs](waiters.test.mjs) | 2.2 | — |
| 3 | 基本 | WebSocket で届いたものを確かめる `isAllowedOrigin`・`parseChatMessage` | [chat-message.mjs](chat-message.mjs)、[chat-message.test.mjs](chat-message.test.mjs) | 4.4, 4.5 | — |
| 4 | 基本 | どの方法を選ぶか（調べる問題） | このページ | 1〜5 | — |
| 5 | 応用 | SSE のイベントを書く・読む | [sse-format.mjs](sse-format.mjs)、[sse-format.test.mjs](sse-format.test.mjs) | 3 | — |
| 6 | 応用 | イベントを配るハブと、SSE のルート | [event-hub.mjs](event-hub.mjs)、[event-hub.test.mjs](event-hub.test.mjs) | 3 | 空いている番号 |
| 7 | 発展 | WebSocket のハンドシェイクとフレーム | [ws-protocol.mjs](ws-protocol.mjs)、[ws-protocol.test.mjs](ws-protocol.test.mjs) | 4.1, 4.2 | — |
| 8 | 発展 | WebSocket のチャットのバグを直す | [buggy-chat.mjs](buggy-chat.mjs)、[chat.test.mjs](chat.test.mjs) | 4.3〜4.5 | 9349 |
| 9 | 発展 | ロングポーリングの片付け | [long-poll.mjs](long-poll.mjs)、[long-poll.test.mjs](long-poll.test.mjs) | 2 | 空いている番号 |

**発展**（7〜9）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

- 問題4以外は、`○○.mjs` の「ここを書く」を埋める（問題8はバグを直す）と、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。最初は、問題1・2・3が 6 個すべて、問題5が 12 個中 11 個、問題6が 10 個中 8 個、問題7が 11 個中 9 個、問題8が 8 個中 7 個、問題9が 9 個中 6 個失敗します。
- 問題6の `event-hub.mjs` は、同じフォルダの `sse-format.mjs`（問題5）を使います。問題6で送るのは1行の `data` だけなので、問題5が終わっていなくても試せます。
- 問題8のテストは、サーバを別のプロセスで起動します。サーバが落ちると、次のテストの前に起動し直します。

---

## 基本

### 問題1 SSE で送る文字列を作る `toSse`・`ping`

**目的**: SSE（サーバから送り続ける形）で1つのイベントを送るときの文字を作ります。問題5・6で、SSE の部品に育てます。

**作るもの**: [sse-text.mjs](sse-text.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `toSse({ event, data, id })` | 関数 | `event:`・`id:`・`data:` の行と、最後の空行を持つ文字を返す | する |
| `ping()` | 関数 | 接続を保つためのコメントの行（`': ping\n\n'`）を返す | する |

**関数の形**（どちらも **Promise ではない**。投げない）:

| 呼び方 | 受け取るもの | 返すもの |
| --- | --- | --- |
| `toSse({ event, data, id })` | 種類（省略できる）、JSON にする値、id（省略できる） | 文字列 |
| `ping()` | なし | `': ping\n\n'` |


SSE で1つのイベントを送るときの文字列を作る関数を、[sse-text.mjs](sse-text.mjs) に作ってください（本文3.1節）。

```js
toSse({ data: 'hello' });                          // → 'data: "hello"\n\n'
toSse({ event: 'task', data: { id: 7 }, id: 42 });  // → 'event: task\ndata: {"id":7}\nid: 42\n\n'
ping();                                            // → ': ping\n\n'
```

- **`toSse({ event, data, id })`**: `event:`・`data:`・`id:` の順に1行ずつ書き、最後に空の行（`\n`）を足す
  - `data` は、いつも `JSON.stringify` してから書く（文字列も `"hello"` になる）
  - `event`・`id` は、`undefined` のときだけ行ごと書かない（`id: 0` は書く）
- **`ping()`**: 心拍のコメントの行 `: ping` と、空の行

| 呼び出し | 戻り値 |
| --- | --- |
| `toSse({ data: { a: 1 } })` | `'data: {"a":1}\n\n'` |
| `toSse({ data: 'a\nb' })` | `'data: "a\\nb"\n\n'`（`JSON.stringify` で、改行が `` ` と  ``n` の2文字になる） |
| `toSse({ data: 1, id: 0 })` | `'data: 1\nid: 0\n\n'` |

```sh
$ node --test sse-text.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文3.1節の `sse-clock.mjs`（`res.write` に渡した文字列）と、その後の表、`JSON.stringify`、テンプレート文字列。

ヒント2（手順）:

1. `let text = ''` を作る
2. `event` が `undefined` でなければ `event: …\n` を足す
3. `data: ${JSON.stringify(data)}\n` を足す
4. `id` が `undefined` でなければ `id: …\n` を足す（`0` は `undefined` ではないので書かれる）
5. 最後に空の行の `\n` を足して返す

ヒント3（骨組み）:

```js
export function toSse({ event, data, id }) {
  let text = '';
  if (event !== undefined) text += `event: ${event}\n`;
  text += /* ? */;
  if (/* ? */) text += `id: ${id}\n`;
  return text + '\n';
}

export function ping() {
  return /* ? */;
}
```

### 問題2 待っている人の一覧 `createWaiters`

**目的**: ロングポーリングで「新しいものが来たら、待っている全員を起こす」ための一覧を作ります。

**作るもの**: [waiters.mjs](waiters.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createWaiters()` | 関数 | 待つ人を足す（外す関数を返す）・全員を起こす・人数を数えるメソッドを持つオブジェクトを返す | する |

**関数の形**（どれも **Promise ではない**。投げない）:

| 呼び方 | 受け取るもの | 返すもの |
| --- | --- | --- |
| `createWaiters()` | なし | `{ add, notifyAll, size }` を持つオブジェクト |
| `w.add(fn)` | 起こすときに呼ぶ関数 | 外す関数 `() => …` |
| `w.notifyAll(value)` | 渡す値 | `undefined` |
| `w.size()` | なし | 数 |

**使うもの（思い出す）**: `Set` の `add`・`delete`（無いものを消しても何も起きない）・`clear`・`size`（第11章7.4節）、`[...set]` で今の中身の写しを作ってから回す（回している途中に足されたものを呼ばないため）、クロージャ（第11章3節）。


ロングポーリングで「新しいものが来たら、待っている全員を起こす」ための一覧を、[waiters.mjs](waiters.mjs) の `createWaiters()` に作ってください（本文2.2節）。

| 関数 | すること |
| --- | --- |
| `add(fn)` | `fn` を一覧に入れる。**一覧から外す関数**を返す |
| `notifyAll(value)` | 一覧の全員を `fn(value)` で呼び、一覧を空にする |
| `size()` | 一覧に入っている数 |

- 外す関数を2回呼んでも、ほかの人は消えない
- `notifyAll` の途中で `add` された人は、その回には呼ばない（次の `notifyAll` で呼ぶ）

使い方の例:

```js
const w = createWaiters();
const stop = w.add((v) => console.log('A', v));
w.add((v) => console.log('B', v));
w.size();        // → 2
stop();          // A が待つのをやめる
w.notifyAll(7);  // B 7 と出る
w.size();        // → 0（呼んだ人は外れる）
```

```sh
$ node --test waiters.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: `Set` の `add`・`delete`・`clear`・`size`（第11章 7.4節）、`[...set]` で配列に写す、関数を返す関数（クロージャ）。

ヒント2（手順）:

1. `createWaiters` の中で `const waiting = new Set()` を作る
2. `add(fn)` は `waiting.add(fn)` して、`() => { waiting.delete(fn); }` を返す（`delete` は2回呼んでも困らない）
3. `notifyAll(value)` は、先に `const list = [...waiting]` で写し、`waiting.clear()` してから、`list` の全員を `fn(value)` で呼ぶ
4. `size()` は `waiting.size`

ヒント3（骨組み）:

```js
export function createWaiters() {
  const waiting = new Set();
  return {
    add(fn) {
      waiting.add(fn);
      return () => {
        /* ? */
      };
    },
    notifyAll(value) {
      const list = [...waiting];
      /* ? */;
      for (const fn of list) fn(value);
    },
    size() {
      return /* ? */;
    },
  };
}
```

### 問題3 WebSocket で届いたものを確かめる `isAllowedOrigin`・`parseChatMessage`

**目的**: WebSocket で、つないできた相手のオリジンと、届いたメッセージを確かめる関数を作ります。外から来るものは必ず確かめる、の WebSocket の版です。

**作るもの**: [chat-message.mjs](chat-message.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `isAllowedOrigin(origin, allowed)` | 関数 | `origin` が許可の一覧にちょうどあるかを返す | する |
| `parseChatMessage(raw)` | 関数 | 届いた文字を確かめ、`{ ok: true, … }` か `{ ok: false, error }` を返す | する |

**関数の形**（どちらも **Promise ではない**。投げない）:

| 呼び方 | 受け取るもの | 返すもの |
| --- | --- | --- |
| `isAllowedOrigin(origin, allowed)` | `Origin` ヘッダの値（文字列か `undefined`）、文字列の配列 | `true`・`false` |
| `parseChatMessage(raw)` | 文字列か `Buffer`（`String(raw)` で文字にしてから読む） | `{ ok: true, value }` か `{ ok: false, error }` |

**使うもの（思い出す）**: `JSON.parse` を `try`/`catch` で包む（壊れていれば投げる。第12章5節）、`typeof x !== 'object' || x === null`（`null` も `typeof` は `'object'`）、`includes`、`trim`・`length`（文字の数は `.length` で数えてよい）。


[chat-message.mjs](chat-message.mjs) に、2つの関数を作ってください（本文4.4・4.5節）。

- **`isAllowedOrigin(origin, allowed)`**: `origin` が、配列 `allowed` のどれかと**完全に同じ**なら `true`。`undefined` や、似ているだけのもの（大文字にしたもの、後ろに何か付いたもの）は `false`
- **`parseChatMessage(raw)`**: 届いたもの（文字列か `Buffer`）を確かめ、`{ ok: true, value: { type: 'chat', text } }` か `{ ok: false, error: 説明 }` を返す
  - JSON でなければ `ok: false`（**例外を投げない**）
  - JSON の値が `null` やオブジェクトでないときも `ok: false`。`type` が `'chat'` で、`text` が文字列。`text` は前後の空白を取って 1〜500 文字
  - `value` には、空白を取った `text` を入れる

| 呼び出し | 戻り値 |
| --- | --- |
| `isAllowedOrigin('http://127.0.0.1:9349', ['http://127.0.0.1:9349'])` | `true` |
| `isAllowedOrigin('HTTP://127.0.0.1:9349', …)`・`('http://127.0.0.1:9349.example', …)`・`(undefined, …)` | `false` |
| `parseChatMessage('{"type":"chat","text":"  やあ "}')` | `{ ok: true, value: { type: 'chat', text: 'やあ' } }` |
| `parseChatMessage(Buffer.from('{"type":"chat","text":"a"}'))` | `{ ok: true, value: { type: 'chat', text: 'a' } }` |
| `parseChatMessage('{こわれた')` | `{ ok: false, error: 'JSON ではありません' }`（投げない） |
| `parseChatMessage('null')`・`('{"type":"say","text":"a"}')` | `{ ok: false, error: … }` |
| `parseChatMessage('{"type":"chat","text":"   "}')`・501 文字の `text` | `{ ok: false, error: … }` |

`error` の文は自由です（テストは `ok` だけを見ます）。

```sh
$ node --test chat-message.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 配列の `includes`、`String(raw)`（Buffer も文字列になる）、`try` / `catch` と `JSON.parse`、`trim`。本文4.5節の後の `ws-echo.mjs` の `message` の中身。

ヒント2（手順）:

1. `isAllowedOrigin`: `origin` が文字列で、`allowed.includes(origin)` なら `true`
2. `parseChatMessage`: `try { msg = JSON.parse(String(raw)); } catch { return { ok: false, … } }`
3. `msg` が `null` か、オブジェクトでないか、`msg.type !== 'chat'` なら `ok: false`
4. `msg.text` が文字列でなければ `ok: false`。`trim()` して長さが 1〜500 でなければ `ok: false`
5. 最後に `{ ok: true, value: { type: 'chat', text } }`

ヒント3（骨組み）:

```js
export function isAllowedOrigin(origin, allowed) {
  return typeof origin === 'string' && /* ? */;
}

export function parseChatMessage(raw) {
  let msg;
  try {
    msg = JSON.parse(String(raw));
  } catch {
    return { ok: false, error: 'JSON ではありません' };
  }
  if (msg === null || typeof msg !== 'object' || /* ? */) return { ok: false, error: 'type は chat です' };
  if (typeof msg.text !== 'string') return { ok: false, error: 'text は文字列です' };
  const text = msg.text.trim();
  if (/* ? */) return { ok: false, error: 'text は 1〜500 文字です' };
  return { ok: true, value: { type: 'chat', text } };
}
```

### 問題4 どの方法を選ぶか（調べる問題）

**目的**: 場面ごとに、ポーリング・ロングポーリング・SSE・WebSocket・リアルタイムにしない、のどれを選ぶかを考えます。

**作るもの**: 場面ごとの選んだ方法と、その理由

次のそれぞれで、ポーリング・ロングポーリング・SSE・WebSocket・「リアルタイムにしない（ページを読み直したときに新しくなればよい）」のどれを選びますか。理由も書いてください。答えは1つとは限りません。

1. タスク管理アプリで、ほかの人がタスクを足したら、一覧に出るようにしたい（数秒遅れてもよい）
2. 1対1のチャット。相手が入力中かどうか（「入力中…」）も見せたい
3. 時間のかかる CSV の取り込みの、進み具合（何 % 終わったか）を見せたい
4. 1日に1回だけ変わる「今日のお知らせ」
5. 何人もが同時に書き込めるホワイトボード。線を引いたら、ほかの人の画面にすぐ出る
6. 会社の中の古いプロキシを通るので、長くつなぎっぱなしの接続が切られやすい環境で、通知を出したい
7. 株価のように、1秒に何回も値が変わるものを、たくさんの人に見せたい（見る人からは何も送らない）

ヒント1（使うもの）: 本文1節の4つの方法の表、2〜4節の「気をつけること」。

ヒント2（手順）: それぞれについて、「サーバから知らせたいのか、両方から送りたいのか」「どれくらい遅れてもよいか」「つなぎっぱなしにできる環境か」「見る人の数」の4つを考えて、表の行に当てはめます。

---

## 応用

### 問題5 SSE のイベントを書く・読む

**目的**: SSE のイベントを、仕様どおりに書く関数と読む関数を作ります。読む側は、途中で切れて届いた文字も正しく組み立てます。

**作るもの**: [sse-format.mjs](sse-format.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `formatEvent({ data, event, id, retry, comment } = {})` | 関数 | 1つのイベントの文字を作る（改行を入れてはいけない項目に改行があれば `TypeError`） | する |
| `createEventStreamParser(onEvent, { onRetry } = {})` | 関数 | 届いた文字を少しずつ渡すと、イベントがそろうたびに `onEvent` を呼ぶ読み手を返す | する |
| `line(l)` | 関数 | `createEventStreamParser` の中で、1行を読んで、今のイベントに足す（空行ならイベントを送る、`:` で始まればコメント） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `formatEvent({ … })` | 書く項目（どれも省略できる） | 文字列（**Promise ではない**） | 上の決まりに合わなければ `TypeError` を投げる |
| `createEventStreamParser(onEvent, { onRetry })` | イベントがそろうたびに呼ぶ関数、`retry` が来たら呼ぶ関数（省略できる） | `{ push(chunk), end() }` を持つ読み手（Promise ではない） | 投げない |
| `parser.push(chunk)`・`parser.end()` | 届いた文字列・なし | `undefined` | 投げない |
| `line(l)` | 改行を除いた1行 | `undefined` | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| まだ行にならない文字をためる `buffer` | 第15章（Stream の行の分け方） | `buffer += chunk` して、改行が見つかるたびに1行を取り出す。残りは次の `push` まで取っておく |
| `/\r\n\|\n\|\r/.exec(buffer)` | 第11章10節 | 最初の改行の場所（`m.index`）と、その改行（`m[0]`） |
| `s.charCodeAt(0) === 0xfeff` | 第11章 | 先頭が BOM か |
| `s.split(/\r\n\|\n\|\r/)` | 第11章10節 | `data` を、改行ごとの行に分ける（書く側） |
| `onRetry?.(ms)` | 第11章 | `onRetry` があるときだけ呼ぶ |


[sse-format.mjs](sse-format.mjs) の3つの関数を、SSE の仕様（HTML Living Standard の「Server-sent events」）どおりにしてください。

**`formatEvent({ data, event, id, retry, comment })`**

- 書く順番は `: comment`・`event:`・`data:`・`id:`・`retry:` で、最後に空の行
- `data` の中の改行（`\r\n`・`\n`・`\r`）は、`data:` の行を分ける。`data` が文字列でなければ `TypeError`
- `comment` も、改行ごとに `: ` の行を分ける
- `event`・`id` に改行が入っていたら `TypeError`（そこから先が別の行として読まれ、偽のイベントを作れてしまう）。`id` に NULL（`\0`）が入っていても `TypeError`
- `retry` は 0 以上の整数だけ

**`createEventStreamParser(onEvent, { onRetry })`** は、届いた文字列を少しずつ `push(chunk)` で受け取り、最後に `end()` を呼ばれる読み手です。

- 行の終わりは `\r\n`・`\n`・`\r` のどれでもよい。チャンクの最後が `\r` なら、次のチャンクの最初が `\n` かもしれないので、待つ
- 最初の BOM（`﻿`）は捨てる
- `:` で始まる行はコメントなので無視
- `名前: 値` の、`:` の後の空白は**1つだけ**取る。`:` が無い行は、行全体が名前で、値は空
- `data` は値に `\n` を足してためる。`event` は種類、`id` は最後の id（NULL を含むものは無視）、`retry` は数字だけのときに `onRetry(ms)`。ほかの名前は無視
- 空の行が来たら、ためた `data` の最後の `\n` を取って `onEvent({ type, data, lastEventId })`。`type` が無ければ `message`。`data` が空（`data` の行が1つも無い）なら送らない。`type` と `data` は空に戻すが、**`lastEventId` は戻さない**（次のイベントにも引き継がれる）
- `end()` のときに、空の行で終わっていないイベントは捨てる

`formatEvent` の例:

| 呼び出し | 戻り値 |
| --- | --- |
| `formatEvent({ event: 'task', data: 'a\nb', id: 7, retry: 3000 })` | `'event: task\ndata: a\ndata: b\nid: 7\nretry: 3000\n\n'` |
| `formatEvent({ comment: 'ping' })` | `': ping\n\n'` |
| `formatEvent({ event: 'a\nb', data: 'x' })` | `TypeError`（`event に改行は入れられません` など。文は自由） |
| `formatEvent({ data: { a: 1 } })`・`({ id: '1\0' })`・`({ data: 'x', retry: -1 })` | `TypeError` |

読む側の例（`parseEventStream(文字列)` は、全部を `push` して `end` する、ひな形にある関数です）:

| 届いた文字列 | `events` |
| --- | --- |
| `'data: a\ndata: b\n\n'` | `[{ type: 'message', data: 'a\nb', lastEventId: '' }]` |
| `'event: x\ndata:  two\n\n'` | `[{ type: 'x', data: ' two', lastEventId: '' }]`（空白は1つだけ取る） |
| `'data\n\n'` | `[{ type: 'message', data: '', lastEventId: '' }]`（`:` が無い行は値が空。`data` の行はあるので送る） |
| `'id: 5\ndata: a\n\ndata: b\n\n'` | 2つ。どちらも `lastEventId: '5'`（引き継ぐ） |
| `': c\nfoo: 1\n\n'` | `[]`（コメントと知らない名前だけで、`data` が無い） |
| `'retry: 2000\ndata: z\r\n\r\n'` | `[{ type: 'message', data: 'z', lastEventId: '' }]`、`retry` は 2000 |
| `'data: cut'` | `[]`（空の行で終わっていない） |

段階に分けて進められます。

| 段階 | 作るもの | 確かめるテスト | 書く前の失敗 |
| --- | --- | --- | --- |
| 5-1 | `formatEvent` | `node --test --test-name-pattern='^[1-4]\.' sse-format.test.mjs` | 4 個中 3 個 |
| 5-2 | 読み手（全部が1回で届くとき） | `node --test --test-name-pattern='^([5-9]\|10)\.' sse-format.test.mjs` | 6 個すべて |
| 5-3 | 少しずつ届くとき・書いて読むと戻る | `node --test --test-name-pattern='^1[12]\.' sse-format.test.mjs` | 2 個すべて |

```sh
$ node --test sse-format.test.mjs
```

ヒント1（使うもの）: 正規表現 `/\r\n|\r|\n/` と `split`・`exec`（第11章10節）、`indexOf`・`slice`・`startsWith`、`charCodeAt`（BOM は `0xfeff`）、`Number.isInteger`。

ヒント2（手順）:

1. `formatEvent`: `comment` を改行で分けて `: …` の行、`event`（改行があれば `TypeError`）、`data`（文字列でなければ `TypeError`。改行で分けて `data: …` の行）、`id`（改行か `\0` があれば `TypeError`）、`retry`（0 以上の整数でなければ `TypeError`）の順に足す
2. 読み手は、`buffer`（まだ行にならない残り）と、今のイベントの `data`・`type`、ずっと残る `lastEventId` を持つ
3. 1行を読む関数 `line(l)` を作る: 空の行ならイベントを送って `data`・`type` を空に、`:` で始まれば無視、それ以外は最初の `:` で名前と値に分け、値の頭の空白を1つ取って、名前ごとに処理
4. `push(chunk)` は `buffer` に足し、最初だけ BOM を取り、`/\r\n|\n|\r/` で見つかる行を1つずつ `line` に渡す。見つかったのが最後の1文字の `\r` なら、次のチャンクを待つ（`break`）
5. `end()` は、残った `buffer` の最後が `\r` ならその行を読み、残りを全部捨てる

ヒント3（骨組み）:

```js
const NEWLINE = /\r\n|\r|\n/;

export function formatEvent({ data, event, id, retry, comment } = {}) {
  let s = '';
  const oneLine = (name, v) => {
    if (/[\r\n]/.test(v)) throw new TypeError(`${name} に改行は入れられません`);
    return v;
  };
  if (comment !== undefined) for (const line of String(comment).split(NEWLINE)) s += `: ${line}\n`;
  if (event !== undefined) s += `event: ${oneLine('event', String(event))}\n`;
  if (data !== undefined) {
    if (typeof data !== 'string') throw new TypeError('data は文字列にしてください');
    /* ? 改行ごとに data: の行 */
  }
  /* ? id と retry */
  return `${s}\n`;
}

export function createEventStreamParser(onEvent, { onRetry } = {}) {
  let buffer = '';
  let first = true;
  let data = '';
  let type = '';
  let lastEventId = '';
  function line(l) {
    if (l === '') {
      if (data !== '') onEvent({ type: type || 'message', data: data.slice(0, -1), lastEventId });
      data = '';
      type = '';
      return;
    }
    if (l.startsWith(':')) return;
    const i = l.indexOf(':');
    const field = i === -1 ? l : l.slice(0, i);
    let value = i === -1 ? '' : l.slice(i + 1);
    if (value.startsWith(' ')) value = value.slice(1);
    /* ? event・data・id・retry */
  }
  return {
    push(chunk) {
      buffer += chunk;
      if (first && buffer.length > 0) {
        if (buffer.charCodeAt(0) === 0xfeff) buffer = buffer.slice(1);
        first = false;
      }
      for (;;) {
        const m = /\r\n|\n|\r/.exec(buffer);
        if (!m) break;
        if (/* ? 最後の1文字の \r */) break;
        line(buffer.slice(0, m.index));
        buffer = buffer.slice(m.index + m[0].length);
      }
    },
    end() {
      if (buffer.endsWith('\r')) line(buffer.slice(0, -1));
      buffer = '';
      data = '';
      type = '';
    },
  };
}
```

### 問題6 イベントを配るハブと、SSE のルート

**目的**: イベントを全員に配るハブと、SSE で客に送り続けるルートを作ります。成果物で、タスクが変わったことを画面に知らせるのに使います。

**作るもの**: [event-hub.mjs](event-hub.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createEventHub({ bufferSize = 100 } = {})` | 関数 | 配る・聞く（外す関数を返す）・最近のイベントを覚えるメソッドを持つハブを返す | する |
| `sseRoute(hub, { heartbeatMs = 15_000, retryMs = 3_000 } = {})` | 関数 | ハブのイベントを SSE で送り続けるルートのハンドラを返す（`Last-Event-ID` と心拍に対応） | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `createEventHub({ bufferSize })` | 覚える数 | `{ publish, subscribe, size, buffered }` を持つハブ（**Promise ではない**） | `bufferSize` が 1 以上の整数でなければ `RangeError` |
| `hub.publish(type, data)` | 種類、データ | 付けた id の文字列 | 投げない |
| `hub.subscribe(lastEventId, listener)` | 最後に受け取った id（文字列か `undefined`）、`({ id, type, data }) => …` | やめる関数 | 投げない（送り直すものは、`subscribe` の中で、すぐに `listener` に渡す） |
| `sseRoute(hub, { heartbeatMs, retryMs })` | ハブ、心拍とやり直しのミリ秒 | ハンドラ `(req, res) => …`（応答を終えずに書き続ける。Promise ではない） | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `formatEvent({ id, event, data, retry, comment })` | 問題5（`./sse-format.mjs`。もう import してあります） | 1つのイベントの文字列 |
| `res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache', Connection: 'keep-alive' })`・`res.write(文字)` | 本文3.1節 | ヘッダを送り、`end` せずに書き続ける |
| `req.get('last-event-id') ?? req.query.lastEventId` | 本文3.3節 | ヘッダか、クエリ（どちらも文字列でなければ `undefined` として渡す） |
| `setInterval`・`clearInterval`・`req.on('close', …)` | 第13章・本文3.4節 | 心拍・止める・客が切ったとき |
| `buffer.push(e)`・`buffer.shift()` | 第11章 | 後ろに足す・いちばん古いものを捨てる |


[event-hub.mjs](event-hub.mjs) の `createEventHub({ bufferSize })` と `sseRoute(hub, { heartbeatMs, retryMs })` を完成させてください。成果物では、タスクが作られたり変わったりしたときに、これで画面に知らせます。

**`createEventHub`**

- `publish(type, data)`: id（`'1'`・`'2'`・… の文字列。付けた id を返す）を付けて、受け取っている全員に `{ id, type, data }` を配る。`data` が文字列でなければ JSON にする。最後の `bufferSize` 個（既定 100）を覚えておく
- `subscribe(lastEventId, listener)`: 受け取り始め、やめる関数を返す。`lastEventId` があれば、覚えている中の、それより後のものを先に `listener` に渡す。送り直せない（覚えている一番古いものの1つ前より前、今より後、数字だけの文字列でない）ときは、`{ id: 今の id, type: 'reset', data: '' }` を1つ渡す（画面は全部を読み直す）
- `size()` は受け取っている数、`buffered()` は覚えている数

**`sseRoute`**

- `text/event-stream`、`Cache-Control: no-cache` で返し、最初に `retry: retryMs` を送る
- `Last-Event-ID` ヘッダ（無ければ `?lastEventId=`）を `subscribe` に渡す。ブラウザの `EventSource` は、最初の接続ではヘッダを付けられないため、クエリでも受け付けます
- `heartbeatMs` ごとにコメント（`: ping`）を送る
- 客が切ったら、ハブから外れ、タイマーを止める

`bufferSize: 3` のハブで `'a'`〜`'e'` の5つを配った後（覚えているのは id 3・4・5）に `subscribe(lastEventId, …)` したとき、先に渡されるもの:

| `lastEventId` | 先に渡されるもの |
| --- | --- |
| `undefined` | 何も無し（ここから先だけ） |
| `'2'`・`'3'` | id 3〜5・id 4〜5（覚えている一番古いものの1つ前からは送り直せる） |
| `'5'` | 何も無し（今と同じ） |
| `'1'`（古すぎる）・`'9'`（今より後）・`'x'`（数でない） | `{ id: '5', type: 'reset', data: '' }` の1つ |

`sseRoute` が書くもの（問題5の `formatEvent` を使うと、この形になります）: 最初に `'retry: 3000\n\n'`、配るたびに `'event: task\ndata: {"id":7}\nid: 6\n\n'` の形、`heartbeatMs` ごとに `': ping\n\n'`。

段階に分けて進められます。

| 段階 | 作るもの | 確かめるテスト | 書く前の失敗 |
| --- | --- | --- | --- |
| 6-1 | `createEventHub` | `node --test --test-name-pattern='^[1-5]\.' event-hub.test.mjs` | 5 個中 3 個 |
| 6-2 | `sseRoute` | `node --test --test-name-pattern='^([6-9]\|10)\.' event-hub.test.mjs` | 5 個すべて |

```sh
$ node --test event-hub.test.mjs
```

ヒント1（使うもの）: 問題5の `formatEvent`、本文3.1節の `sse-clock.mjs`（`res.writeHead`・`res.write`・`setInterval`・`req.on('close')`）、配列の `push`・`shift`、`Set`。

ヒント2（手順）:

1. ハブの中に、覚える配列 `buffer`、受け取る人の `Set`、最後の id の数 `lastId` を持つ
2. `publish`: `{ id: String(++lastId), type, data }` を作り（`data` が文字列でなければ `JSON.stringify`）、`buffer` に足して、多すぎれば `shift()`。受け取る人の全員に渡す
3. `subscribe(lastEventId, listener)`: `lastEventId` があれば数にし、「覚えている一番古い id − 1」以上で `lastId` 以下なら、それより後のものを先に渡す。そうでなければ `reset` を1つ。最後に `Set` に足し、外す関数を返す
4. `sseRoute`: `writeHead`、`retry` を書き、`req.get('last-event-id') ?? req.query.lastEventId` で `subscribe`。配られたら `formatEvent({ id, event: type, data })` を書く。`setInterval` で `ping`。`close` でタイマーを止めて外す

ヒント3（骨組み）:

```js
export function createEventHub({ bufferSize = 100 } = {}) {
  const buffer = [];
  const listeners = new Set();
  let lastId = 0;
  return {
    publish(type, data) {
      const e = { id: String(++lastId), type, data: typeof data === 'string' ? data : JSON.stringify(data) };
      buffer.push(e);
      if (/* ? */) buffer.shift();
      for (const fn of [...listeners]) fn(e);
      return e.id;
    },
    subscribe(lastEventId, listener) {
      if (lastEventId !== undefined && lastEventId !== null && lastEventId !== '') {
        const n = /^[0-9]{1,15}$/.test(String(lastEventId)) ? Number(lastEventId) : NaN;
        const oldest = buffer.length > 0 ? Number(buffer[0].id) : lastId + 1;
        if (/* ? 送り直せない */) listener({ id: String(lastId), type: 'reset', data: '' });
        else for (const e of buffer) if (Number(e.id) > n) listener(e);
      }
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    size: () => listeners.size,
    buffered: () => buffer.length,
  };
}

export function sseRoute(hub, { heartbeatMs = 15_000, retryMs = 3_000 } = {}) {
  return (req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache' });
    res.write(formatEvent({ retry: retryMs }));
    const last = req.get('last-event-id') ?? req.query.lastEventId;
    const unsubscribe = hub.subscribe(typeof last === 'string' ? last : undefined, (e) => /* ? */);
    const timer = setInterval(() => res.write(formatEvent({ comment: 'ping' })), heartbeatMs);
    req.on('close', () => {
      /* ? */
    });
  };
}
```

---

## 発展

### 問題7 WebSocket のハンドシェイクとフレーム

**目的**: WebSocket のハンドシェイクとフレームを、RFC 6455 どおりに自分で書きます。ws ライブラリの設定（`maxPayload` など）の意味が分かります。

**作るもの**: [ws-protocol.mjs](ws-protocol.mjs) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `hasToken(value, token)` | 関数 | `'keep-alive, Upgrade'` のようなカンマ区切りのヘッダに、その言葉（大文字・小文字を区別しない）があるか | しない |
| `checkHandshake(req, { allowedOrigins, allowNoOrigin = false, protocols = [] })` | 関数 | ハンドシェイクのリクエストを確かめ、`{ ok: true, … }` か `{ ok: false, status, reason }` を返す | する |
| `encodeFrame(opcode, payload, { mask } = {})` | 関数 | フレームのバイト列を作る | する |
| `decodeFrame(buf, { maxPayload = 1024 * 1024 } = {})` | 関数 | バイト列から1つのフレームを読む（足りなければ `null`、大きすぎれば `RangeError`） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**（どれも **Promise ではない**）:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `checkHandshake(req, { … })` | `req`（`req.method`・`req.headers` を見る）、オプション | `{ ok: true, headers }` か `{ ok: false, status, headers?, reason }`（`reason` の文は自由） | 投げない |
| `encodeFrame(opcode, payload, { mask })` | 種類の数（1: 文字、2: バイナリ、8: 閉じる、9: ping、10: pong）、`Buffer`、4 バイトの `Buffer`（省略できる） | `Buffer`。1バイト目は `0x80 \| opcode`（いつも FIN を立てる） | 投げない |
| `decodeFrame(buf, { maxPayload })` | 届いたバイト列 | `{ fin, opcode, payload, size }` か `null`（mask があれば外した `payload`） | 長すぎれば `RangeError` |
| `hasToken(value, token)` | ヘッダの値（`undefined` でもよい）、言葉 | `true`・`false` | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `computeAccept(key)` | 本文4.1節（ひな形にあります） | `Sec-WebSocket-Accept` の値 |
| `/^[A-Za-z0-9+/]{22}==$/` と `Buffer.from(key, 'base64').length === 16` | 第11章10節・第15章 | 鍵の形と、16 バイトか |
| `Buffer.alloc(n)`・`buf[i]`・`writeUInt16BE`・`readUInt16BE`・`writeBigUInt64BE`・`readBigUInt64BE`・`BigInt(n)`・`buf.subarray` | 本文4.2節・第15章 | バイト列を作る・読む。8 バイトの長さは `BigInt` で読み、`maxPayload` と比べてから `Number` にする |
| `x ^ y`・`x & 0x80`・`x & 0x7f`・`x \| 0x80` | 本文4.2節 | XOR・ビットを見る・立てる |


[ws-protocol.mjs](ws-protocol.mjs) を、RFC 6455 どおりにしてください。ふだんは ws ライブラリがすることですが、一度自分で書くと、ライブラリの設定（`maxPayload` など）の意味が分かります。

**`checkHandshake(req, { allowedOrigins, allowNoOrigin, protocols })`** は、`{ ok: true, headers }` か `{ ok: false, status, headers?, reason }` を返します。

- GET でなければ 400
- `Upgrade` に `websocket`、`Connection` に `upgrade` という言葉が無ければ 400。どちらもカンマで区切った並びで、大文字・小文字を区別しない（`Connection: keep-alive, Upgrade` も通す）
- `Sec-WebSocket-Version` が `13` でなければ 426 と `Sec-WebSocket-Version: 13`
- `Sec-WebSocket-Key` は、16 バイトを base64 にしたもの（24 文字で `==` で終わる）。違えば 400
- `Origin` が `allowedOrigins` に無ければ 403。`Origin` が無いときは、`allowNoOrigin` のときだけ通す
- 通すときの `headers` は `Upgrade`・`Connection`・`Sec-WebSocket-Accept`。客が `Sec-WebSocket-Protocol` で出した並びのうち、`protocols` にある最初のものを `Sec-WebSocket-Protocol` に入れる（無ければ付けない）

**`encodeFrame(opcode, payload, { mask })`** と **`decodeFrame(buf, { maxPayload })`**

- 長さが 125 までは2バイト目に、126〜65535 は 126 と2バイト、それより長ければ 127 と8バイト
- `mask`（4 バイト）を渡されたら、2バイト目の最上位のビットを立て、鍵を入れて、`payload` を XOR する
- `decodeFrame` は、まだ全部届いていなければ `null`。読めたら `{ fin, opcode, payload, size }`（`size` は読んだバイト数）。長さが `maxPayload` を超えると分かった時点で `RangeError`（本体が届くのを待たない）

`checkHandshake` の例（ほかのヘッダは正しいとき）:

| 変えたヘッダ | 結果 |
| --- | --- |
| （そのまま。`Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==`） | `ok: true`、`Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=`（本文4.1節と同じ） |
| `Connection: keep-alive, Upgrade` | `ok: true` |
| `Sec-WebSocket-Version: 8` | `ok: false`、426、`headers` に `Sec-WebSocket-Version: 13` |
| `Sec-WebSocket-Key: abc` | `ok: false`、400 |
| `Origin` が許していないもの | `ok: false`、403 |
| `Sec-WebSocket-Protocol: chat.v2, chat.v1`（`protocols: ['chat.v1']`） | `ok: true`、`headers` に `Sec-WebSocket-Protocol: chat.v1` |

フレームの長さの書き方（本文4.2節の表）:

| 中身のバイト数 | 2バイト目の下の7ビット | その後ろ |
| --- | --- | --- |
| 0〜125 | その数 | 無し |
| 126〜65535 | 126 | 2 バイトの長さ（`writeUInt16BE`） |
| 65536〜 | 127 | 8 バイトの長さ（`writeBigUInt64BE`） |

段階に分けて進められます。

| 段階 | 作るもの | 確かめるテスト | 書く前の失敗 |
| --- | --- | --- | --- |
| 7-1 | `checkHandshake` | `node --test --test-name-pattern='^[1-6]\.' ws-protocol.test.mjs` | 6 個中 5 個 |
| 7-2 | `encodeFrame`・`decodeFrame` | `node --test --test-name-pattern='^([7-9]\|1[01])\.' ws-protocol.test.mjs` | 5 個中 4 個 |

```sh
$ node --test ws-protocol.test.mjs
```

ヒント1（使うもの）: 本文4.1節（ハンドシェイク）と4.2節（フレームと、バイトを読み書きする書き方の表）、`split(',')`・`trim`・`toLowerCase`、正規表現 `/^[A-Za-z0-9+/]{22}==$/`。

ヒント2（手順）:

1. `hasToken(value, token)` を作る: カンマで分け、前後の空白を取り、小文字にして、どれかが `token` と同じか
2. `checkHandshake`: GET か → `Upgrade`・`Connection` → 版 → 鍵（正規表現と、`Buffer.from(key, 'base64').length === 16`）→ `Origin` の順に調べる。通すなら `headers` を作り、サブプロトコルを `find` で選ぶ
3. `encodeFrame`: 長さで「後ろに足すバイト数」（0・2・8）を決め、`Buffer.alloc(2 + それ + (mask ? 4 : 0))` に1バイト目（`0x80 | opcode`）と2バイト目を書く。`mask` があれば鍵をコピーし、中身のコピーを1バイトずつ `^= mask[i % 4]`
4. `decodeFrame`: 2バイトあるか → 長さ（126・127 なら続きを読む。足りなければ `null`）→ `maxPayload` を超えれば `RangeError` → マスクの4バイト → 中身が全部あるか（無ければ `null`）→ マスクを外す

ヒント3（骨組み）:

```js
const hasToken = (value, token) => String(value ?? '').split(',').some((t) => t.trim().toLowerCase() === token);

export function encodeFrame(opcode, payload, { mask } = {}) {
  const len = payload.length;
  const ext = len < 126 ? 0 : len < 65536 ? 2 : 8;
  const head = Buffer.alloc(2 + ext + (mask ? 4 : 0));
  head[0] = 0x80 | opcode;
  head[1] = (mask ? 0x80 : 0) | (ext === 0 ? len : ext === 2 ? 126 : 127);
  if (ext === 2) head.writeUInt16BE(len, 2);
  if (ext === 8) /* ? */;
  if (!mask) return Buffer.concat([head, payload]);
  mask.copy(head, 2 + ext);
  const body = Buffer.from(payload);
  for (let i = 0; i < body.length; i++) /* ? */;
  return Buffer.concat([head, body]);
}

export function decodeFrame(buf, { maxPayload = 1024 * 1024 } = {}) {
  if (buf.length < 2) return null;
  const fin = (buf[0] & 0x80) !== 0;
  const opcode = buf[0] & 0x0f;
  const masked = (buf[1] & 0x80) !== 0;
  let len = buf[1] & 0x7f;
  let offset = 2;
  if (len === 126) {
    if (buf.length < 4) return null;
    len = buf.readUInt16BE(2);
    offset = 4;
  } else if (len === 127) {
    /* ? 10 バイトあるか、readBigUInt64BE、大きすぎないか */
  }
  if (len > maxPayload) throw new RangeError('フレームが大きすぎます');
  const maskOffset = offset;
  if (masked) offset += 4;
  if (/* ? */) return null;
  const payload = Buffer.from(buf.subarray(offset, offset + len));
  if (masked) for (let i = 0; i < len; i++) payload[i] ^= buf[maskOffset + (i % 4)];
  return { fin, opcode, payload, size: offset + len };
}
```

### 問題8 WebSocket のチャットのバグを直す

**目的**: WebSocket のチャットの、仕様に合わない6か所を見つけて直します。

**作るもの**: 直した [buggy-chat.mjs](buggy-chat.mjs)。模範解答は、直すときに補助の関数を1個足しています。名前を見ると直し方のヒントになってしまうので、一覧は模範解答で見てください。関数を足さずに直してもかまいません。

[buggy-chat.mjs](buggy-chat.mjs) は、ブラウザで2つのタブを開いて試すぶんには、ちゃんと動きます（`node buggy-chat.mjs` で http://127.0.0.1:9349/chat.html）。でも、次の仕様に合わない所が 6 か所あります。

- `ws://127.0.0.1:9349/ws` で、`Origin` が `http://127.0.0.1:9349` か `http://localhost:9349` のときだけつなげる。ほかは 403
- 客は `{"type":"chat","text":"…"}` を送る。`text` は前後の空白を取って 1〜500 文字。正しければ、全員に `{"type":"chat","text":"…","at":"…"}` を配る。正しくなければ、送った人だけに `{"type":"error",…}` を返す
- 何が届いても、サーバは落ちない
- 1つのメッセージは 16 KiB まで。超えたら閉じる（1009）
- `HEARTBEAT_MS` ごとに ping を送り、前の ping に返事（pong）が無かった接続は切る
- `GET /stats` は、今つながっている数 `{ "clients": n }`

```sh
$ node --test chat.test.mjs
```

| 失敗するテスト | 直す場所（`buggy-chat.mjs`） |
| --- | --- |
| 2 | `new WebSocketServer({ server, path: '/ws' })`（`Origin` を確かめていない。`noServer: true` にして、本文4.3節のように `upgrade` で確かめる） |
| 3 | `message` の中の `JSON.parse`（`try` が無い） |
| 4 | 形を確かめずに配っている（問題3の `parseChatMessage` が使える） |
| 5 | `maxPayload` が無い（ws の既定は 100 MiB） |
| 6・8 | 自分の `clients` の Set から、閉じた接続を外していない（`wss.clients` を使えば ws が外す） |
| 7 | 心拍（`ping` と `pong`）が無い |

テストのサーバは `HEARTBEAT_MS` を短くして起動します。テストの名前の頭の数で、`node --test --test-name-pattern='^3\.' chat.test.mjs` のように1つずつ確かめられます。

確認3では、サーバのプロセスが落ちます。ブラウザから試しているだけでは、「いつも正しい JSON を送る画面」しか使わないので、気づけません。WebSocket の向こうにいるのが、自分の作った画面だけとは限らないことを考えてください。

ヒント1（使うもの）: 本文4.3〜4.5節と `ws-echo.mjs`（`noServer`・`maxPayload`・`upgrade`・`handleUpgrade`・`wss.clients`）、問題3の `parseChatMessage`、ws の `ws.ping()`・`ws.on('pong')`・`ws.terminate()`（4.5節）。

ヒント2（手順）:

1. `new WebSocketServer({ noServer: true, maxPayload: 16 * 1024 })` にし、`server.on('upgrade', …)` で URL と `Origin` を確かめて 403 か `handleUpgrade`
2. 自分の `clients` の Set をやめ、`/stats` と配る所は `wss.clients` を使う
3. `message` の中は `try` で `JSON.parse` し、形を確かめる。だめなら送った人だけに `{ type: 'error', … }`
4. `ws.on('error', () => {})` を付ける（1009 で閉じるときの error でプロセスを落とさない）
5. 心拍: つながったら `ws.isAlive = true`、`pong` で `true` に戻す。`setInterval` で全員を見て、`isAlive` が `false` なら `terminate()`、そうでなければ `false` にして `ping()`

ヒント3（骨組み）:

```js
const ALLOWED_ORIGINS = new Set([`http://127.0.0.1:${PORT}`, `http://localhost:${PORT}`]);
const wss = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024 });
app.get('/stats', (req, res) => res.json({ clients: wss.clients.size }));

server.on('upgrade', (req, socket, head) => {
  if (new URL(req.url, 'http://x').pathname !== '/ws' || /* ? */) {
    socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');
    return;
  }
  wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req));
});

wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.on('pong', () => (ws.isAlive = true));
  ws.on('error', () => {});
  ws.on('message', (raw) => {
    /* ? try で読み、形を確かめ、だめなら送った人だけに error、良ければ wss.clients の全員に */
  });
});

const timer = setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) {
      ws.terminate();
      continue;
    }
    /* ? */
  }
}, HEARTBEAT_MS);
```

### 問題9 ロングポーリングの片付け

**目的**: ロングポーリングで待つのをやめるとき（客が切れた・時間切れ）の片付けを足し、待つ人が消えずに残らないようにします。

**作るもの**: [long-poll.mjs](long-poll.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createWaiter()` | 関数 | 新しいものが来るまで待つ人たちを覚えておき、来たら全員を起こすオブジェクトを返す（待つのをやめたら一覧から外す） | する |
| `longPollRoute({ list, waiter, timeoutMs = 25_000 })` | 関数 | `?since=` より新しいものを返す。無ければ待ち、時間切れなら 204、客が切れたら何もしない | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `createWaiter()` | なし | `{ wait, notifyAll, waiting }` を持つオブジェクト（**Promise ではない**） | 投げない |
| `waiter.wait({ timeoutMs, signal })` | 待つミリ秒、`AbortSignal`（省略できる） | **Promise**（`await` すると `'notified'`・`'timeout'`・`'aborted'`。失敗はしない） | 投げない |
| `waiter.notifyAll()`・`waiter.waiting()` | なし | `undefined`・待っている数 | 投げない |
| `longPollRoute({ list, waiter, timeoutMs })` | 「`since` より後のもの」の配列を返す関数、`createWaiter()` の戻り値、待つミリ秒 | ハンドラ `async (req, res) => …` | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `new Promise((resolve) => { … })` | 第12章3.3節 | イベントやタイマーを待って `resolve(結果)` する Promise を作る。どの終わり方でも、1つの `done(why)` で片付けてから `resolve` すると、片付け忘れが無い |
| `signal.aborted`・`signal.addEventListener('abort', fn, { once: true })`・`removeEventListener` | 第12章8節 | もう止められたか・止められたら呼ぶ・外す |
| `new AbortController()`・`ac.abort()`・`res.once('close', …)`・`res.off('close', …)` | 第12章8節・第17章 | 客が切ったら止める・待ち終わったら listener を外す |
| `Set` | 第11章7.4節 | 待っている人の記録（EventEmitter の listener と違って、数が多くても警告が出ない） |
| `res.sendStatus(204)`・`items.at(-1)?.id ?? since` | 第23章・第11章 | 本文なしの 204・最後の id（無ければ `since`） |


[long-poll.mjs](long-poll.mjs) は、サンプルの [polling-demo.mjs](../samples/polling-demo.mjs) と同じ考え方の「待つ」部分（`createWaiter`）と、そのルート（`longPollRoute`）です。ふつうに動きますが、待つのをやめるときの片付けがありません。

- `wait({ timeoutMs, signal })` は `'notified'`（`notifyAll` で起こされた）・`'timeout'`・`'aborted'`（`signal` で止められた。始める前に止まっていたら、すぐ）のどれかで終わる。どの終わり方でも、タイマー・`signal` の listener・待っている人の記録を全部片付ける
- 1000 人が待っても、警告（`MaxListenersExceededWarning`）を出さない
- `longPollRoute({ list, waiter, timeoutMs })` は `GET /events?since=N`。`since` は 0 以上の整数の、数字だけの文字列（1〜15 けた。無ければ 0。それ以外は 400）。新しいものがあればすぐに 200、無ければ待つ。時間内に来なければ 204。客が先に切ったら、待つのをやめる（何も返さない）。起こされたら、もう一度 `list(since)` を読んで返す
- 200 の本文は `{ items, last }`（`last` は `items` の最後の `id`）。`list(since)` は「`since` より後のもの」の配列を返す関数で、テストが渡します

| 場面 | `wait` の結果 | 終わった後の `waiting()` |
| --- | --- | --- |
| 待っている間に `notifyAll()` | `'notified'` | 0 |
| `timeoutMs` たった | `'timeout'` | 0 |
| `signal` を `abort()` した | `'aborted'` | 0 |
| もう `abort()` 済みの `signal` を渡した | すぐに `'aborted'` | 0 |

段階に分けて進められます。

| 段階 | 作るもの | 確かめるテスト | 書く前の失敗 |
| --- | --- | --- | --- |
| 9-1 | `createWaiter` の片付け | `node --test --test-name-pattern='^[1-4]\.' long-poll.test.mjs` | 4 個中 3 個 |
| 9-2 | `longPollRoute` | `node --test --test-name-pattern='^[5-9]\.' long-poll.test.mjs` | 5 個中 3 個 |

```sh
$ node --test long-poll.test.mjs
```

考えてみてください: 片付けを忘れたまま、1万人がロングポーリングで待ち、それぞれが 25 秒ごとに聞き直すと、1時間で何個の「片付け忘れ」がたまるでしょう。

ヒント1（使うもの）: 本文2.2節の `long-wait.mjs`（`finish` でまとめて片付ける）、`Set`、`AbortController`・`signal.addEventListener('abort', fn, { once: true })`・`removeEventListener`（第12章）、`res.once('close')`・`res.off`。

ヒント2（手順）:

1. 待っている人は `EventEmitter` ではなく `Set` に入れる（上限の警告が出ない）
2. `wait` の Promise の中で、最初に `signal?.aborted` ならすぐ `'aborted'`
3. 片付ける関数 `done(why)` を1つ作る: `clearTimeout`・`removeEventListener`・`waiting.delete`・`resolve(why)`。3つの終わり方（起こされた・時間・中止）は、どれも `done` を呼ぶ
4. ルート: `since` を `/^[0-9]{1,15}$/` で確かめ、だめなら 400。`list(since)` が空なら、`AbortController` を作り、`res.once('close', () => ac.abort())` で客が切ったら止める
5. `await waiter.wait(…)` の結果が `'aborted'` なら何も返さない、`'timeout'` なら 204、`'notified'` なら `list(since)` を読み直して 200

ヒント3（骨組み）:

```js
export function createWaiter() {
  const waiting = new Set();
  return {
    wait({ timeoutMs, signal }) {
      return new Promise((resolve) => {
        if (signal?.aborted) return resolve('aborted');
        const done = (why) => {
          clearTimeout(timer);
          signal?.removeEventListener('abort', onAbort);
          /* ? */;
          resolve(why);
        };
        const entry = () => done('notified');
        const onAbort = () => done('aborted');
        const timer = setTimeout(() => done('timeout'), timeoutMs);
        signal?.addEventListener('abort', onAbort, { once: true });
        waiting.add(entry);
      });
    },
    notifyAll() {
      for (const fn of [...waiting]) fn();
    },
    waiting: () => waiting.size,
  };
}

export function longPollRoute({ list, waiter, timeoutMs = 25_000 }) {
  return async (req, res) => {
    const raw = String(req.query.since ?? '0');
    if (/* ? */) return res.status(400).json({ error: 'since は 0 以上の整数です' });
    const since = Number(raw);
    let items = list(since);
    if (items.length === 0) {
      const ac = new AbortController();
      const onClose = () => ac.abort();
      res.once('close', onClose);
      const why = await waiter.wait({ timeoutMs, signal: ac.signal });
      res.off('close', onClose);
      /* ? aborted・timeout */
      items = list(since);
    }
    res.set('Cache-Control', 'no-store').json({ items, last: items.at(-1)?.id ?? since });
  };
}
```

