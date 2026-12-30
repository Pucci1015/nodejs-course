# 第17章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part04/ch17-minimal-server/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part04/ch17-minimal-server/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 | ポート |
| --- | --- | --- | --- | --- | --- |
| 1 | 基本 | パスで返す文字を変える | [greeting.mjs](greeting.mjs)、[greeting.test.mjs](greeting.test.mjs) | 2, 4 | 空いている番号（試すときは 9179） |
| 2 | 基本 | 開かれた回数を JSON で返す | [counter.mjs](counter.mjs)、[counter.test.mjs](counter.test.mjs) | 4 | 空いている番号（試すときは 9179） |
| 3 | 基本 | 例外が起きても 500 を返す `safe` | [safe.mjs](safe.mjs)、[safe.test.mjs](safe.test.mjs) | 5 | 空いている番号 |
| 4 | 基本 | 10個のハンドラが何を返すか予想する（調べる問題） | [predict-handlers.mjs](predict-handlers.mjs)、[predict-run.mjs](predict-run.mjs) | 4 | 9176 |
| 5 | 応用 | ハンドラを包む `createApp`（500・リクエスト ID・アクセスログ） | [app.mjs](app.mjs)、[app.test.mjs](app.test.mjs) | 3, 5 | 空いている番号 |
| 6 | 応用 | 返し方の部品 `sendText`・`sendJson`・`redirect` など | [send.mjs](send.mjs)、[send.test.mjs](send.test.mjs) | 4, 6 | 空いている番号 |
| 7 | 発展 | 動いているように見える伝言板のバグを直す | [buggy-server.mjs](buggy-server.mjs)、[check-server.sh](check-server.sh) | 4, 5 | 9177 |
| 8 | 発展 | SIGTERM で安全に止まるサーバ | [graceful-server.mjs](graceful-server.mjs)、[check-shutdown.sh](check-shutdown.sh) | 7 | 9178 |

**発展**（7・8）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

- 問題1〜3・5・6: `○○.mjs` の「ここを書く」を埋め、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。テストは `listen(0)` で空いているポートを使うので、ほかのサーバとぶつかりません。
- 問題7・8: `bash check-○○.sh` で確かめます。確認スクリプトがサーバを起動し、最後に止めます。同じポートで別のサーバを動かしていると失敗するので、先に止めておいてください。
- テストや確認スクリプトは、答えが返ってこないときに止まったままにならないよう、数秒で諦めるようにしてあります。何も書いていないうちは、2秒ずつ待ってから失敗します。
- 問題5の `app.mjs` と問題6の `send.mjs` は、第18〜22章でも使います。後の章は `'#ch17/app.mjs'` のような名前で読み、最初は模範解答を指しています。自分の解答で後の章を進めたいときは、テストがすべて通ってから、[部の README の「切り替え表」](../../README.md)のとおり `~/dev/part04/package.json` を書き換えてください。

---

## 基本

### 問題1 パスで返す文字を変える

**目的**: URL のパスとクエリを見て返事を変える、いちばん小さなハンドラを書きます。第18章のルーティングは、この `if` の並びを表にしたものです。

**作るもの**: [greeting.mjs](greeting.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `sendText(res, status, text)` | 関数 | ステータス・`Content-Type`・`Content-Length` を付けて文字を返す。3つの返事で同じ処理なのでまとめる | しない |
| `handler(req, res)` | 関数 | パスを見て、上の表の返事を返すハンドラ（テストが使う） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `handler(req, res)` | `req`: リクエスト（`req.url` は `/hello?name=alice` のようなパスとクエリ）。`res`: レスポンス | 何も返さない（**Promise ではない**）。`res` に返事を書く | 投げない |
| `sendText(res, status, text)` | `res`、ステータスの数、本文の文字列 | 何も返さない。`res.statusCode`・`setHeader`・`end` で返事を書く | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `new URL(req.url, 'http://localhost')` | 本文2節 | パスとクエリを分ける。`.pathname` は `/hello`、`.searchParams.get('name')` は `'alice'`（無ければ `null`） |
| `Buffer.byteLength(文字列)` | 本文4.1節 | 文字列の UTF-8 のバイト数（日本語は1文字3バイト） |
| `値 \|\| 'ゲスト'` | 第11章 | 値が `null` か `''` なら `'ゲスト'` になる |


[greeting.mjs](greeting.mjs) の `handler(req, res)` を、次のように返すハンドラにしてください。

| パス | ステータス | 本文 |
| --- | --- | --- |
| `/` | 200 | `トップページです`（最後に改行） |
| `/hello?name=alice` | 200 | `こんにちは、aliceさん`（最後に改行）。`name` が無い・空なら `ゲスト`（`こんにちは、ゲストさん`） |
| それ以外 | 404 | `見つかりません`（最後に改行） |

- どれも `Content-Type: text/plain; charset=utf-8`
- `Content-Length` は、本文の**バイト数**
- パスは `new URL` の `pathname` で比べる（`/?x=1` も `/` として扱う）
- ファイルの最後の `if (import.meta.main) { … }`（`node greeting.mjs` と直接動かしたときだけ 9179 で待つ）は、もう書いてあります。変えなくてよい

書く前は、6 個のテストがすべて失敗します（ハンドラが何も返さないので、テストは2秒待ってから失敗します）。

```sh
$ node --test greeting.test.mjs
ℹ pass 6
ℹ fail 0
```

`node greeting.mjs` で直接動かすと、127.0.0.1:9179 でサーバが起動します。ブラウザや `curl -i` でも確かめてください。

ヒント1（使うもの）: `new URL(req.url, 'http://localhost')` の `pathname`・`searchParams.get`（本文2節の表）、`Buffer.byteLength`（本文4.1節）、`res.writeHead`・`res.end`（本文4.1節の表）。

ヒント2（手順）:

1. `req.url` から `URL` を作り、`url.pathname` でパスを取り出す
2. パスが `/` なら本文を `トップページです\n`、`/hello` なら `url.searchParams.get('name') || 'ゲスト'` を使った本文、それ以外は 404 と `見つかりません\n` に決める（`|| 'ゲスト'` は、`null` でも `''` でも `ゲスト` になる）
3. 3つとも、ステータス・`Content-Type`・`Content-Length`（`Buffer.byteLength(本文)`）を決めて `res.end(本文)`。同じ処理なので `sendText(res, status, text)` という小さな関数にまとめる

ヒント3（骨組み）:

```js
function sendText(res, status, text) {
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': /* ? */,
  });
  res.end(text);
}

export function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/') return sendText(res, 200, 'トップページです\n');
  if (url.pathname === '/hello') {
    const name = /* ? */;
    return sendText(res, 200, `こんにちは、${name}さん\n`);
  }
  sendText(res, /* ? */, '見つかりません\n');
}
```

### 問題2 開かれた回数を JSON で返す

**目的**: クロージャで「呼ぶたびに増える数」を持つハンドラを作ります。サーバが状態をメモリに持つ、いちばん簡単な形です（第5部でデータの層に育てます）。

**作るもの**: [counter.mjs](counter.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `sendJson(res, status, value)` | 関数 | 値を JSON にして、`Content-Type`・`Content-Length` を付けて返す。3つの返事で同じ処理なのでまとめる | しない |
| `createCounterHandler()` | 関数 | 数を1つ持つハンドラを作って返す（テストが使う） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `createCounterHandler()` | なし | **ハンドラ**（`(req, res) => { … }` の関数）。Promise ではない | 投げない |
| 返したハンドラ `(req, res)` | `req`・`res` | 何も返さない。`res` に JSON を書く | 投げない |
| `sendJson(res, status, value)` | `res`、ステータス、JSON にする値 | 何も返さない | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| クロージャ | 第11章3節 | `createCounterHandler` の中の `let count = 0` を、返した関数が覚えている。呼ぶたびに別の `count` ができる |
| `JSON.stringify(値)` | 第11章 | 値を JSON の文字列にする。`{ count: 1 }` → `'{"count":1}'` |
| `Buffer.byteLength(文字列)` | 本文4.1節 | バイト数 |


[counter.mjs](counter.mjs) の `createCounterHandler()` を完成させてください。呼ぶと、次のように返すハンドラ（関数）を返します。

| パス | ステータス | 本文（JSON） |
| --- | --- | --- |
| `/count` | 200 | 数を 1 増やして `{"count":増やした後の数}` |
| `/reset` | 200 | 数を 0 に戻して `{"count":0,"message":"0 に戻しました"}` |
| それ以外 | 404 | `{"error":"見つかりません"}`（数は変えない） |

- どれも `Content-Type: application/json; charset=utf-8`、`Content-Length` はバイト数
- `createCounterHandler()` を2回呼んで作ったハンドラは、**それぞれ別の数**を持つ
- パスは `req.url` をそのまま比べてよい（`/count?x=1` は「それ以外」の 404 でかまいません。テストはクエリを付けません）

書く前は、5 個のテストがすべて失敗します。

```sh
$ node --test counter.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: クロージャ（第11章3.2節の `makeCounter`）、`JSON.stringify`・`Buffer.byteLength`（本文4.1節の `respond.mjs`）。

ヒント2（手順）:

1. `createCounterHandler` の中で `let count = 0;` を作る（この変数は、返したハンドラだけが覚えている）
2. `(req, res) => { … }` を `return` する。中で `new URL(req.url, 'http://localhost').pathname` を見て、`/count` なら `count += 1`、`/reset` なら `count = 0`
3. 返す値（オブジェクト）とステータスを決めて、JSON にして返す。404 のときは `count` を変えない

ヒント3（骨組み）:

```js
function sendJson(res, status, value) {
  const body = JSON.stringify(value);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': /* ? */ });
  res.end(body);
}

export function createCounterHandler() {
  let count = 0;
  return (req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    if (pathname === '/count') {
      /* ? 1 増やす */
      return sendJson(res, 200, { count });
    }
    if (pathname === '/reset') {
      /* ? */
      return sendJson(res, 200, { count, message: '0 に戻しました' });
    }
    sendJson(res, 404, { error: '見つかりません' });
  };
}
```

### 問題3 例外が起きても 500 を返す `safe`

**目的**: ハンドラの中で例外が起きても、サーバを止めずに 500 を返す「包む関数」を作ります。問題5の `createApp` と、第5部の Express のエラー処理の考え方の元になります。

**作るもの**: [safe.mjs](safe.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `safe(handler)` | 関数 | ハンドラを受け取り、例外を 500 にする新しいハンドラを返す（テストが使う） | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `safe(handler)` | `handler`: ハンドラ（ふつうの関数でも async の関数でもよい） | **新しいハンドラ**。これは `async (req, res) => { … }` の関数なので、呼ぶと Promise を返す | `safe` 自身は投げない。新しいハンドラは、中の `handler` が失敗しても投げない（500 にする） |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `try { await handler(req, res) } catch (err) { … }` | 本文5節、第12章 | `await` を付けると、同期の `throw` も、async の失敗（Promise の reject）も、どちらも `catch` に来る |
| `res.headersSent`・`res.destroy()` | 本文5節の表 | ヘッダをもう送ったか・接続を切る |


[safe.mjs](safe.mjs) に、ハンドラを包む関数 `safe(handler)` を作ってください。`http.createServer(safe(handler))` のように使います。

- ハンドラが成功すれば、何もしない（ハンドラの返事がそのまま届く）
- ハンドラが同期で例外を投げても、async で失敗しても、サーバを止めずに 500 を返す。本文は `サーバの中でエラーが起きました`（最後に改行）、`Content-Type: text/plain; charset=utf-8`
- 例外の中身は客に見せず、`console.error` でサーバのログにだけ書く
- ハンドラが返事の途中まで送ってから失敗したとき（`res.headersSent` が `true`）は、もう 500 は返せないので、`res.destroy()` で接続を切る

書く前は、最初の確かめ「safe(handler) は関数を返す」で止まり、ファイル全体が1つの失敗（`not ok 1 - safe.test.mjs`）になります。関数を返すようにすると、6 個のテストが動きます（包むだけで何もしないと、4 個が失敗します）。

```sh
$ node --test safe.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文5.2節の `safe-server.mjs` の `try`/`catch`、`res.headersSent`・`res.destroy()`（本文5.2節の表）、`console.error`。

ヒント2（手順）:

1. `safe(handler)` は、`async (req, res) => { … }` を `return` する
2. 中で `try { await handler(req, res); }` とする。`await` を付けると、同期の `throw` も async の失敗も、同じ `catch` に来る
3. `catch (err)` では、まず `console.error` に書く。次に `res.headersSent` が `true` なら `res.destroy()` して終わる
4. そうでなければ、500・`Content-Type`・本文 `サーバの中でエラーが起きました\n` を返す

ヒント3（骨組み）:

```js
export function safe(handler) {
  return async (req, res) => {
    try {
      await handler(req, res);
    } catch (err) {
      console.error('エラー:', err);
      if (/* ? */) {
        res.destroy();
        return;
      }
      res.statusCode = /* ? */;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('サーバの中でエラーが起きました\n');
    }
  };
}
```

### 問題4 10個のハンドラが何を返すか予想する（調べる問題）

**目的**: `res` の書き方の違い（`writeHead`・`setHeader`・`end` の有無）で、届くバイト列がどう変わるかを、予想してから確かめます。コードは書きません。

**作るもの**: 10個のハンドラそれぞれの予想（ステータス行とヘッダ・本文・プロセスが続くか）のメモ

[predict-handlers.mjs](predict-handlers.mjs) に、少しずつ違う10個のハンドラがあります。それぞれについて、**実行する前に**次の3つを予想して書き出してください。

- ステータス行とヘッダ（特に `Content-Length` か `Transfer-Encoding: chunked` か）
- 客に届く本文
- サーバのプロセスは動き続けるか、終わるか

予想したら、`node predict-run.mjs 番号`（`all` で全部）で確かめます。`predict-run.mjs` はハンドラを別のプロセスのサーバ（127.0.0.1:9176）で動かし、客として生の HTTP のバイト列を送って、届いたものをそのまま表示します。

```sh
$ node predict-run.mjs 1
===== 1（GET）
HTTP/1.1 200 OK
...
```

予想と違ったものは、なぜそうなるのかを本文4節を見ながら説明してください。特に次の3つ。

- 2番: `write` の後に `statusCode = 404` としたのに、なぜ 200 なのか
- 6番: `Content-Length: 2` で `abc` を送ると、客には何が届くか。同じ接続で次のリクエストを送ったら、何が起きると思うか
- 9番: HEAD で開いたとき、`Content-Length` が無いのはなぜか。GET と同じにするにはどうするか（問題6につながります）

ヒント1（使うもの）: 本文4.1節の「4つの道具」の表と「ヘッダは本文より先にしか送れない」、4.2節の「よくある間違い」の表、4.3節（HEAD・204）。

ヒント2（手順）: 1つずつ、「最初にヘッダが送られるのはどの行か」を探してから予想します。`write` か `end` が呼ばれた時点で、ステータスとヘッダは決まって送られます。その後の `statusCode =`・`setHeader` は効かない（か、例外になる）と考えます。

---

## 応用

### 問題5 ハンドラを包む `createApp`

**目的**: 問題3の `safe` を広げて、どのハンドラにも共通の仕事（エラーを JSON の 500 にする・リクエスト ID・アクセスログ）をまとめる `createApp` を作ります。第18章からのアプリは、すべてこの上に作ります。

**作るもの**: [app.mjs](app.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `sendError(res, status, message, requestId, headers = {})` | 関数 | エラーの JSON（`{ error, requestId }`）を返す。400 番台と 500 の両方で使うのでまとめる | しない |
| `createApp(handler, { logger = console, now = () => performance.now() } = {})` | 関数 | ハンドラを包んで、`http.createServer` に渡せる関数を返す（テストが使う） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `createApp(handler, { logger, now })` | `handler`: ハンドラ（async でもよい）。`logger`: `info(文字列)`・`error(…)` を持つもの（既定 `console`）。`now`: 今の時刻をミリ秒で返す関数（既定 `() => performance.now()`。テストが決まった値を返す関数に替える） | `http.createServer` に渡す関数。`async (req, res) => { … }` なので、呼ぶと Promise を返す | 投げない（中の失敗は、仕様2の JSON の返事にする） |
| `sendError(res, status, message, requestId, headers)` | `res`、ステータス、客に見せる文、リクエスト ID、足すヘッダ | 何も返さない。`{ "error": message, "requestId": requestId }` を JSON で返す | 投げない |
| `new HttpError(status, message, { headers })` | （もう書いてあります） | `Error` の仲間。`err.status`・`err.message`・`err.headers` を持つ | — |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| 問題3の `safe` | 問題3 | 例外を 500 にする形。`createApp` はこれを広げたもの |
| `err instanceof HttpError` | 第11章9.2節 | `err` が `HttpError` で作られたものか |
| `/^[A-Za-z0-9-]{1,64}$/.test(値)` | 第11章10節 | 英数字とハイフンだけの 1〜64 文字か |
| `crypto.randomUUID()`・`performance.now()`・`res.once('close', …)`・`res.writableFinished` | 本文6節の表 | ID を作る・今の時刻（ミリ秒）・閉じたときに1回呼ぶ・最後まで返せたか |
| `Math.round(数)` | 第11章 | 四捨五入 |


本文5節の「ハンドラを包む」処理を、どのサーバでも使える部品にします。[app.mjs](app.mjs) の `createApp(handler, { logger, now })` を完成させてください。返り値は `http.createServer` に渡す関数です。

```js
import http from 'node:http';
import { createApp, HttpError } from './app.mjs';

const server = http.createServer(createApp(async (req, res) => {
  if (req.method !== 'GET') throw new HttpError(405, 'このメソッドは使えません', { headers: { Allow: 'GET' } });
  res.end('ok');
}));
```

仕様:

1. **リクエスト ID**: 客が `X-Request-Id` ヘッダを付けてきて、それが英数字とハイフンだけの 1〜64 文字なら、それを使う。そうでなければ `crypto.randomUUID()` で作る。`req.id` に入れ、レスポンスの `X-Request-Id` ヘッダにも付ける
2. **例外**: ハンドラが同期で例外を投げても、async で失敗しても、サーバは止めない
   - `HttpError` で、ステータスが 400 番台なら、そのステータスと、`err.headers` のヘッダで、`{ "error": メッセージ, "requestId": ID }` の JSON を返す。エラーのログ（`logger.error`）には書かない（客の間違いなので）
   - それ以外（`HttpError` の 500 番台も含む）は、`logger.error` に中身を書き、客には 500 と `{ "error": "Internal Server Error", "requestId": ID }` を返す。**メッセージを見せない**
   - JSON は `Content-Type: application/json; charset=utf-8` で、`Content-Length` はバイト数
   - ヘッダを送った後の失敗なら、接続を切る（`res.destroy()`）

   | 起きたこと | ステータス | 本文 | `logger.error` |
   | --- | --- | --- | --- |
   | `throw new HttpError(404, 'ありません')` | 404 | `{"error":"ありません","requestId":"…"}` | 書かない |
   | `throw new HttpError(405, '…', { headers: { Allow: 'GET' } })` | 405（`Allow: GET` も付く） | `{"error":"…","requestId":"…"}` | 書かない |
   | `throw new HttpError(503, '準備中')` | 500 | `{"error":"Internal Server Error","requestId":"…"}` | 書く |
   | `throw new Error('DB が落ちた')` | 500 | 同上（`DB が落ちた` は見せない） | 書く |
   | `res.write('途中')` の後に `throw` | （もう送った 200 のまま） | 途中で切れる（`res.destroy()`） | 書く |
3. **アクセスログ**: ハンドラを呼ぶ前に `now()` で始めの時刻を取っておき、レスポンスが閉じたときに（`res.once('close', …)`）、`logger.info` に1行で `メソッド URL ステータス 時間ms ID` を書く（例: `POST /items?x=1 201 42ms 6f1c...`）。時間は `now()`（既定は `performance.now()`）の差を四捨五入したもの。最後まで返す前に客が切ったら、ステータスの代わりに `aborted` と書く

```sh
$ node --test app.test.mjs
```

最初は 9 個のテストがすべて失敗します。すべて通れば完成です。

考えてみてください: なぜ、客が送ってきた `X-Request-Id` を、確かめずにそのまま使ってはいけないのでしょう（ヒント: その値はアクセスログの1行に書かれます。スペースや、`200 1ms` のような文字が入っていたら？ 1万文字だったら？）。

ヒント1（使うもの）: 本文5.2節の `try`/`catch` と `res.headersSent`・`res.destroy()`、本文6節の表の `res.once('close', …)`・`res.writableFinished`・`crypto.randomUUID()`・`performance.now()`、第11章10節の正規表現（`test`・`^$`・`{1,64}`）、第11章9.2節の独自のエラー（`HttpError` は書いてあります）。

ヒント2（手順）:

1. 返す関数の最初で `const start = now();`
2. `req.headers['x-request-id']` が文字列で、`/^[A-Za-z0-9-]{1,64}$/` に合えばそれを、合わなければ `crypto.randomUUID()` を ID にする。`req.id` に入れ、`res.setHeader('X-Request-Id', id)`
3. `res.once('close', …)` で、`res.writableFinished` が `true` なら `res.statusCode`、`false` なら `'aborted'` をステータスにし、`Math.round(now() - start)` と合わせて `logger.info` に1行書く
4. `try { await handler(req, res); } catch (err) { … }`。`err instanceof HttpError` で、`err.status` が 400〜499 なら「客の間違い」
5. 客の間違いでなければ `logger.error` に書く。`res.headersSent` なら `res.destroy()` して終わる
6. JSON を返す小さな関数 `sendError(res, status, message, id, headers)` を作り、客の間違いなら `err.status`・`err.message`・`err.headers`、それ以外は 500・`'Internal Server Error'` で呼ぶ

ヒント3（骨組み）:

```js
const ID_RE = /^[A-Za-z0-9-]{1,64}$/;

export function createApp(handler, { logger = console, now = () => performance.now() } = {}) {
  return async (req, res) => {
    const start = now();
    const incoming = req.headers['x-request-id'];
    const id = typeof incoming === 'string' && ID_RE.test(incoming) ? incoming : /* ? */;
    req.id = id;
    res.setHeader('X-Request-Id', id);
    res.once('close', () => {
      const status = res.writableFinished ? res.statusCode : 'aborted';
      logger.info(`${req.method} ${req.url} ${status} ${/* ? */}ms ${id}`);
    });
    try {
      await handler(req, res);
    } catch (err) {
      const isClient = /* ? HttpError で 400 番台か */;
      if (!isClient) logger.error(`[${id}]`, err);
      if (res.headersSent) { res.destroy(); return; }
      if (isClient) sendError(res, err.status, err.message, id, err.headers);
      else sendError(res, 500, 'Internal Server Error', id);
    }
  };
}
```

### 問題6 返し方の部品

**目的**: 返事の形（HTML・JSON・リダイレクト・204）ごとに、ヘッダの付け忘れが起きない小さな部品を作ります。第18〜22章のハンドラは、この部品で返事を書きます。

**作るもの**: [send.mjs](send.mjs) に、次の5個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `send(res, status, type, body, headers = {})` | 関数 | ステータス・`Content-Type`・`Content-Length`・追加のヘッダを付けて本文を返す。4つの部品の共通の処理 | しない |
| `sendHtml(res, status, html, headers)` | 関数 | HTML を返す | する |
| `sendJson(res, status, value, headers)` | 関数 | 値を JSON にして返す | する |
| `redirect(res, location, status = 302)` | 関数 | `Location` を付けてリダイレクトする | する |
| `noContent(res, headers)` | 関数 | 本文の無い 204 を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**（どれも **Promise ではない**。何も返さず、`res` に返事を書く）:

| 呼び方 | 受け取るもの | うまくいかないとき |
| --- | --- | --- |
| `sendText(res, status, text, headers)` | `res`、ステータス、本文（文字列でなければ `String(text)` で文字にする）、足すヘッダ（省略できる） | 投げない |
| `sendHtml(res, status, html, headers)` | 同じ（本文は HTML の文字列） | 投げない |
| `sendJson(res, status, value, headers)` | 同じ（本文は JSON にする値） | `JSON.stringify(value)` が `undefined` なら `TypeError('JSON にできない値です')` を、何も送る前に投げる |
| `redirect(res, location, status = 302)` | `res`、行き先の URL、ステータス | 301・302・303・307・308 以外なら `` RangeError(`リダイレクトに使えないステータスです: ${status}`) `` を、何も送る前に投げる |
| `noContent(res, headers)` | `res`、足すヘッダ | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `res.writeHead(status, ヘッダのオブジェクト)`・`res.end(本文)` | 本文4.1節の表 | ステータスとヘッダをまとめて決める・本文を送って終える |
| `res.req` | 本文6節の表 | そのレスポンスのリクエスト。`res.req.method` が `'HEAD'` か調べる |
| `{ 'Content-Type': …, ...headers }` | 第11章6.2節 | `headers` の中身も、同じオブジェクトに広げて入れる |


本文6節の部品を [send.mjs](send.mjs) に作ります。第18章からは、この部品を使います。

| 関数 | すること |
| --- | --- |
| `sendText(res, status, text, headers?)` | `Content-Type: text/plain; charset=utf-8` |
| `sendHtml(res, status, html, headers?)` | `Content-Type: text/html; charset=utf-8` |
| `sendJson(res, status, value, headers?)` | `Content-Type: application/json; charset=utf-8`。`JSON.stringify` できない値（`undefined` など）なら `TypeError` を投げる |
| `redirect(res, location, status = 302)` | `Location` ヘッダ。ステータスが 301・302・303・307・308 でなければ `RangeError` を投げる。本文は `Redirecting to ${location}`（最後に改行）を `text/plain` で付ける（`Location` を読まない古い道具のため） |
| `noContent(res, headers?)` | 204（本文なし） |

共通の決まり:

- `Content-Length` は**バイト数**
- `headers` で渡されたヘッダも付ける
- 204 と 304 のときは、本文も `Content-Type` も `Content-Length` も付けない
- HEAD のリクエストには、GET と同じ `Content-Length` を付け、本文は送らない（`res.req` で、そのレスポンスのリクエストを見られます）
- ヘッダを全部決めてから、`end` を1回だけ呼ぶ

`sendText` だけ書いてありますが、まちがいが2つあります。

```sh
$ node --test send.test.mjs
```

最初は 9 個のうち 8 個が失敗します（HEAD のテストは、たまたま通ります）。すべて通れば完成です。

ヒント1（使うもの）: `Buffer.byteLength`（本文4.1節）、`res.writeHead`・`res.end`（本文4.1節の表）、`res.req.method`（本文6節の表）、スプレッド構文 `...headers`（第11章6.2節）、`new Set([...])` と `has`（第11章7.4節）、`throw new TypeError(…)`・`RangeError`。

ヒント2（手順）:

1. まず、全部の関数が使う `send(res, status, type, body, headers = {})` を1つ作る
2. `status` が 204 か 304 なら、`res.writeHead(status, headers)` と `res.end()` だけで終わる
3. それ以外は、`Content-Type`（`${type}; charset=utf-8`）・`Content-Length`（バイト数）・`...headers` を `writeHead` に渡す
4. `res.req.method === 'HEAD'` なら `res.end()`、そうでなければ `res.end(body)`
5. `sendText`・`sendHtml`・`sendJson`・`redirect`・`noContent` は、`send` に `type` と本文を渡すだけにする。`sendJson` は `JSON.stringify(value)` が `undefined` なら先に `TypeError`、`redirect` はステータスが5つのどれでもなければ先に `RangeError`

ヒント3（骨組み）:

```js
const NO_BODY = new Set([204, 304]);
const REDIRECTS = new Set([301, 302, 303, 307, 308]);

function send(res, status, type, body, headers = {}) {
  if (NO_BODY.has(status)) {
    res.writeHead(status, headers);
    res.end();
    return;
  }
  res.writeHead(status, {
    'Content-Type': `${type}; charset=utf-8`,
    'Content-Length': /* ? */,
    ...headers,
  });
  res.end(/* ? HEAD なら本文を送らない */);
}

export function sendJson(res, status, value, headers) {
  const json = JSON.stringify(value);
  if (json === undefined) throw new TypeError('JSON にできない値です');
  send(res, status, 'application/json', json, headers);
}

export function redirect(res, location, status = 302) {
  if (/* ? */) throw new RangeError(`リダイレクトに使えないステータスです: ${status}`);
  send(res, status, 'text/plain', `Redirecting to ${location}\n`, { Location: location });
}
```

---

## 発展

### 問題7 動いているように見える伝言板のバグを直す

**目的**: 「動いているように見える」伝言板のバグを、確認スクリプトの `[NG]` を手がかりに見つけて直します。

**作るもの**: 直した [buggy-server.mjs](buggy-server.mjs)。模範解答は、直すときに補助の関数を2個足しています。名前を見ると直し方のヒントになってしまうので、一覧は模範解答で見てください。関数を足さずに直してもかまいません。

[buggy-server.mjs](buggy-server.mjs) は、伝言を一覧・追加できる小さなサーバです。ブラウザで http://127.0.0.1:9177/ を開くと、一見ちゃんと動いています。でも、確認スクリプトを動かすと、12 個のうち 9 個が失敗します。

```sh
$ bash check-server.sh
[NG] 1. / の Content-Type に charset=utf-8 がある
...
9 件失敗しました
```

すべて通るように直してください。API は次のとおりです。

| メソッドとパス | 返すもの |
| --- | --- |
| `GET /` | 伝言の一覧の HTML。`Content-Type: text/html; charset=utf-8`、`Cache-Control: no-store` |
| `GET /api/messages` | 伝言の一覧の JSON |
| `GET /api/messages/:id` | 1件の JSON。無ければ 404 |
| `POST /api/messages` | JSON のボディ `{ "name": "...", "text": "..." }` で追加。201 と `Location: /api/messages/新しい id`。JSON として読めなければ 400 |
| `GET /api/stats` | `stats.json` の中身。ファイルが無い（このフォルダには置いていません）ときは 500。サーバは止まらない |

直せたら、`bash check-server.sh` が「すべて成功しました」になります。

ヒント1（使うもの）: 本文4.2節の「よくある間違い」の表（`Content-Length` は `Buffer.byteLength`、`return` の忘れ）、4.1節（ヘッダは本文より先）、5節（例外で止まる・`try`/`catch`）。

ヒント2（手順）: `[NG]` の行を上から1つずつ読み、それぞれ次のどれに当たるかを探します。

1. `Content-Type` に `charset=utf-8` が無い（`sendJson` と `/`）
2. `Content-Length` が `body.length`（文字数）になっている。日本語で本文と合わない
3. `/` で、`write` の後に `setHeader` している（`Cache-Control` が付かず、例外にもなる）
4. 1件の JSON で、見つからないときに何も返していない（客が待ち続ける）
5. POST で、JSON として読めないときに 400 を返した後、`return` が無くて先へ進んでいる。また、`text += chunk` は日本語がチャンクの境目で切れると化けるので、`for await (const chunk of req)` で集めて `Buffer.concat(chunks).toString('utf8')` にする（第15章6節）
6. `/api/stats` で、ファイルが無いときの例外を誰も捕まえていない（サーバが止まる）。ハンドラ全体を本文5.2節のように `try`/`catch` で包み、500 を返す

ヒント3（骨組み）: 5 と 6 の直し方の形です。今の `http.createServer(async (req, res) => { … })` の中身を `async function handle(req, res) { … }` に移し、それを包みます。

```js
async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return /* ? 集めたバイトをつないで文字列に */;
}

// POST の中
const text = await readBody(req);
let data;
try {
  data = JSON.parse(text);
} catch {
  sendJson(res, 400, { error: 'JSON ではありません' });
  /* ? ここで終わる */
}

const server = http.createServer(async (req, res) => {
  try {
    await handle(req, res);
  } catch (err) {
    console.error(err);
    if (!res.headersSent) sendJson(res, /* ? */, { error: 'サーバの中でエラーが起きました' });
    else res.destroy();
  }
});
```

### 問題8 SIGTERM で安全に止まるサーバ

**目的**: SIGTERM を受け取ったら、新しい接続を断り、処理中のリクエストを終えてから止まるサーバを作ります。第12部のデプロイで、入れ替えのときに客の通信を切らないための仕組みです。

**作るもの**: [graceful-server.mjs](graceful-server.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `shutdown(signal)` | 関数 | シグナルを受け取ったときに呼ぶ。受け付けをやめ、終わるのを待ち、時間切れなら終了コード 1 で終わる | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `server.close(コールバック)` | 本文7.2節の表 | 新しい接続を受け付けるのをやめる。今の接続が全部閉じたら、コールバックを `(err)` で呼ぶ |
| `server.closeIdleConnections()`・`server.closeAllConnections()` | 本文7.2節の表 | 何もしていない接続だけ閉じる・全部の接続を切る |
| `res.setHeader('Connection', 'close')` | 本文7.2節 | 「この返事のあと接続を閉じる」と客に伝える（keep-alive で残らない） |
| `process.on('SIGTERM', 関数)`・`process.exitCode = 1`・`process.exit(1)` | 第16章8節 | シグナルを受け取る・終わるときの終了コードを決める（自然に終わるまで待つ）・すぐに終わる |
| `clearInterval(タイマー)`・`setTimeout(…).unref()` | 本文7.3節 | 繰り返しを止める（動いたままだとプロセスが終わらない）・「このタイマーだけなら終わってよい」にする |


[graceful-server.mjs](graceful-server.mjs) に、SIGTERM と SIGINT を受け取ったときの処理を書いてください。サーバには3つのパスがあります。

| パス | すること |
| --- | --- |
| `/` | すぐに返す |
| `/slow` | 1 秒かけて返す |
| `/hang` | 返さない（終わらない処理のつもり） |

また、10 秒ごとにログを書く `setInterval` が動いています。

仕様（本文7節）:

1. シグナルを受け取ったら、新しい接続を受け付けるのをやめる（`server.close`）。10 秒ごとの `setInterval` も `clearInterval` で止める（止めないと、プロセスが終わらない）
2. 処理中のリクエストは最後まで返し、すべて終わったら**終了コード 0** で自然に終わる（`process.exit()` は使わない）
3. keep-alive の接続が開いたままでも、待たずに終わる。止め始めた後に返事を終えた接続も同じ。そのために、**ハンドラも変える**: 止めている途中（`stopping` のような変数を `true` にしておく）なら、返事に `Connection: close` を付ける
4. 環境変数 `SHUTDOWN_TIMEOUT_MS`（既定 3000。もう読んであります）だけ待っても終わらなければ、残りの接続を切って（`closeAllConnections`）**終了コード 1** で終わる（`process.exitCode = 1`）。このタイマーは `unref()` する。`server.close` のコールバックに `err` が来たときも終了コードは 1
5. 止めている途中にもう一度シグナルが来たら、すぐに**終了コード 1** で終わる（ここだけは `process.exit(1)` を使う）

```sh
$ bash check-shutdown.sh
```

確認スクリプトは、`SHUTDOWN_TIMEOUT_MS=1000` でサーバを5回起動し、いろいろな状況で SIGTERM を送ります。何も書いていない状態では、15 個のうち 9 個が失敗します（SIGTERM の既定の動きで、すぐに終わるため。終了コードは 143）。すべて通れば完成です。

ヒント1（使うもの）: 本文7.2節の `shutdown-demo.mjs`、7.2節の表の `server.close`・`closeIdleConnections`・`closeAllConnections`、`process.on('SIGTERM', …)`・`process.exitCode`（第16章8節）、`clearInterval`、タイマーの `unref()`（7.3節）。

ヒント2（手順）:

1. `let stopping = false;` を作り、ハンドラの中で `stopping` なら `res.setHeader('Connection', 'close')` を付ける（止め始めた後に返事を終えた接続を閉じるため）
2. `shutdown()` の最初で、`stopping` が `true`（2回目）なら `process.exit(1)`
3. `stopping = true`、`clearInterval(statsTimer)`（残っているタイマーを止める）
4. `server.close((err) => { if (err) process.exitCode = 1; })` と `server.closeIdleConnections()`
5. `setTimeout(() => { process.exitCode = 1; server.closeAllConnections(); }, SHUTDOWN_TIMEOUT_MS).unref()`
6. `process.on('SIGTERM', …)` と `process.on('SIGINT', …)` で `shutdown` を呼ぶ

ヒント3（骨組み）:

```js
let stopping = false;

function shutdown(signal) {
  if (stopping) process.exit(1);
  stopping = true;
  console.log(`${signal} を受け取りました`);
  /* ? 10 秒ごとのタイマーを止める */
  server.close((err) => {
    if (err) process.exitCode = 1;
  });
  server.closeIdleConnections();
  setTimeout(() => {
    process.exitCode = 1;
    server.closeAllConnections();
  }, SHUTDOWN_TIMEOUT_MS)/* ? */;
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
```

`server.close()` を呼んだのにプロセスが終わらないときは、「まだ何が残っているか」を考えてください。接続だけでなく、タイマーも「残っているもの」です。

