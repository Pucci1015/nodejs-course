# 第26章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part05/ch26-app-structure/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part05/ch26-app-structure/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 | ポート |
| --- | --- | --- | --- | --- | --- |
| 1 | 基本 | 環境変数の値を確かめる `readPort`・`readLogLevel` | [env-values.mjs](env-values.mjs)、[env-values.test.mjs](env-values.test.mjs) | 5 | — |
| 2 | 基本 | ヘルスチェックの Router | [health.mjs](health.mjs)、[health.test.mjs](health.test.mjs) | 7 | 空いている番号 |
| 3 | 基本 | ログに書く URL の秘密を隠す `maskQuery` | [mask-url.mjs](mask-url.mjs)、[mask-url.test.mjs](mask-url.test.mjs) | 6.3 | — |
| 4 | 基本 | 1つのハンドラを、層に分けて考える（調べる問題） | [../samples/fat-route.mjs](../samples/fat-route.mjs) | 2, 3 | — |
| 5 | 応用 | 設定を読んで確かめる `loadConfig` | [config.mjs](config.mjs)、[config.test.mjs](config.test.mjs) | 5 | — |
| 6 | 応用 | サービスの層 `createTaskService` | [task-service.mjs](task-service.mjs)、[task-service.test.mjs](task-service.test.mjs)、[memory-task-repo.mjs](memory-task-repo.mjs)、[errors.mjs](errors.mjs) | 3, 4 | — |
| 7 | 発展 | リクエストのログのミドルウェア `requestLogger` | [request-logger.mjs](request-logger.mjs)、[request-logger.test.mjs](request-logger.test.mjs) | 6 | 空いている番号 |
| 8 | 発展 | ルートの層 `createTasksRouter` と、エラーの読み替え | [tasks-routes.mjs](tasks-routes.mjs)、[tasks-routes.test.mjs](tasks-routes.test.mjs) | 3, 4 | 空いている番号 |
| 9 | 発展 | 設定・ログ・止め方のバグを直す | [buggy-server.mjs](buggy-server.mjs)、[check-server.sh](check-server.sh) | 5〜8 | 9339 |

**発展**（7〜9）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

- 問題1〜3・5〜8: `○○.mjs` の「ここを書く」を埋め、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。最初は、問題1・2・3が 6 個すべて、問題5が 10 個中 9 個、問題6が 12 個すべて、問題7が 8 個すべて、問題8が 10 個すべて失敗します。
- 問題9は `bash check-server.sh` で確かめます（最初は 14 個中 10 個失敗。サーバを何回か起動するので、20 秒ほどかかります）。
- 問題6・8のテストは、確かめるファイルと同じフォルダの `errors.mjs`（と `memory-task-repo.mjs`）を使います。この2つは書き換えなくてよいファイルです。
- 問題8は、第25章 練習問題5の解答（`../../lib/problem.mjs` にコピーがあります）を使います。

---

## 基本

### 問題1 環境変数の値を確かめる `readPort`・`readLogLevel`

**目的**: 環境変数の値（文字列か `undefined`）を確かめる関数を作ります。問題5の設定の読み込みの小さな版です。

**作るもの**: [env-values.mjs](env-values.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `readPort(text)` | 関数 | `PORT` を確かめ、`{ ok: true, value }`（無ければ 3000）か `{ ok: false, error }` を返す | する |
| `readLogLevel(text)` | 関数 | `LOG_LEVEL` を確かめ、`{ ok: true, value }`（無ければ `'info'`）か `{ ok: false, error }` を返す | する |

**関数の形**（どちらも **Promise ではない**。投げない）:

| 呼び方 | 受け取るもの | 返すもの |
| --- | --- | --- |
| `readPort(text)` | `process.env.PORT` の値（文字列か `undefined`） | `{ ok: true, value: 数 }` か `{ ok: false, error: 文 }` |
| `readLogLevel(text)` | `process.env.LOG_LEVEL` の値 | `{ ok: true, value: 文字列 }` か `{ ok: false, error: 文 }` |

**使うもの（思い出す）**: 正規表現 `/^[0-9]{1,5}$/`（数字だけ 1〜5 けた）と `Number`、配列の `includes`。`''`（空）は「無い」ではなく、間違いとして扱います（`undefined` のときだけ既定の値）。


環境変数の値（文字列か `undefined`）を確かめる2つの関数を、[env-values.mjs](env-values.mjs) に作ってください（本文5.2節）。どちらも `{ ok: true, value }` か `{ ok: false, error: 説明 }` を返します。

- **`readPort(text)`**: 無ければ `3000`。`0`〜`65535` の整数の形（数字だけ、5 けたまで）なら数。それ以外は `ok: false`
- **`readLogLevel(text)`**: 無ければ `'info'`。`fatal`・`error`・`warn`・`info`・`debug`・`trace` のどれかならそのまま。それ以外（大文字も）は `ok: false`
- `error` の説明には、送られた値を入れない（名前と決まりだけ）

| 呼び出し | 戻り値 |
| --- | --- |
| `readPort(undefined)` | `{ ok: true, value: 3000 }` |
| `readPort('8080')`・`readPort('0')`・`readPort('65535')` | `{ ok: true, value: 8080 }`・`0`・`65535` |
| `readPort('65536')`・`('abc')`・`(' 80')`・`('')` | `{ ok: false, error: 'PORT は 0〜65535 の整数です' }`（文は自由。値を入れない） |
| `readLogLevel(undefined)` | `{ ok: true, value: 'info' }` |
| `readLogLevel('debug')` | `{ ok: true, value: 'debug' }` |
| `readLogLevel('DEBUG')`・`('loud')` | `{ ok: false, error: 'LOG_LEVEL は fatal・error・warn・info・debug・trace のどれかです' }` |

```sh
$ node --test env-values.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 正規表現の `test`（第11章10節）、`Number`、配列の `includes`。本文5.2節の `config-check.mjs` は同じことを zod で書いたものです。

ヒント2（手順）:

1. `readPort`: `undefined` なら 3000。`/^[0-9]{1,5}$/` に合わなければ `ok: false`
2. `Number(text)` が 65535 より大きければ `ok: false`、それ以外は `ok: true`
3. `readLogLevel`: 6つのレベルの配列を作り、`undefined` なら `'info'`、`includes(text)` なら `ok: true`

ヒント3（骨組み）:

```js
const LEVELS = ['fatal', 'error', 'warn', 'info', 'debug', 'trace'];

export function readPort(text) {
  if (text === undefined) return { ok: true, value: 3000 };
  if (!/* ? */.test(text)) return { ok: false, error: 'PORT は 0〜65535 の整数です' };
  const port = Number(text);
  if (/* ? */) return { ok: false, error: 'PORT は 0〜65535 の整数です' };
  return { ok: true, value: port };
}

export function readLogLevel(text) {
  if (text === undefined) return /* ? */;
  if (!LEVELS.includes(text)) return { ok: false, error: `LOG_LEVEL は ${LEVELS.join('・')} のどれかです` };
  return { ok: true, value: text };
}
```

### 問題2 ヘルスチェックの Router

**目的**: サーバが生きているか（`/healthz`）と、受け付けられるか（`/readyz`）を返す Router を作ります。第12部のデプロイで、PaaS がこの2つを見ます。

**作るもの**: [health.mjs](health.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createHealthRouter({ isReady })` | 関数 | 2つのルートを登録した `express.Router()` を返す | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `createHealthRouter({ isReady })` | `true`・`false` を返す関数（Promise ではない） | `express.Router()`（**Promise ではない**） | 投げない |

**使うもの（思い出す）**: `express.Router()` と `router.get`（第24章 7節）、`res.set('Cache-Control', 'no-store')`、`res.status(503).json(…)`。


[health.mjs](health.mjs) の `createHealthRouter({ isReady })` に、2つのルートを作ってください（本文7節）。テストは `app.use(createHealthRouter(…))` で付けて確かめます。

| リクエスト | 返すもの |
| --- | --- |
| `GET /healthz` | いつも 200 と `{ "status": "ok" }` |
| `GET /readyz` | `isReady()` が `true` なら 200 と `{ "status": "ready" }`、`false` なら 503 と `{ "status": "not_ready" }` |

- どちらも `Cache-Control: no-store` を付ける（途中のキャッシュに、古い答えを覚えさせない）
- `isReady` は、**リクエストのたびに呼ぶ**（止める途中で `false` に変わるため）
- `createHealthRouter` は `express.Router()` を作って返す（第24章）

```sh
$ node --test health.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: `express.Router()`（第24章）、本文8節の `graceful.mjs` の `/readyz`、`res.set`・`res.status`・`res.json`。

ヒント2（手順）:

1. `const router = express.Router()` を作る
2. `router.get('/healthz', …)` は `Cache-Control: no-store` を付けて `{ status: 'ok' }`
3. `router.get('/readyz', …)` は、**ハンドラの中で** `isReady()` を呼び、`true` なら 200、`false` なら `res.status(503)`
4. `return router`

ヒント3（骨組み）:

```js
import express from 'express';

export function createHealthRouter({ isReady }) {
  const router = express.Router();
  router.get('/healthz', (req, res) => {
    res.set('Cache-Control', 'no-store').json({ status: 'ok' });
  });
  router.get('/readyz', (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (/* ? */) return res.json({ status: 'ready' });
    /* ? */;
  });
  return router;
}
```

### 問題3 ログに書く URL の秘密を隠す `maskQuery`

**目的**: ログに URL を書くときに、クエリに入った秘密の値を隠す関数を作ります。

**作るもの**: [mask-url.mjs](mask-url.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `maskQuery(url, names = ['token', 'password'])` | 関数 | `names` のクエリの値を隠した URL を返す（クエリが無ければそのまま） | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `maskQuery(url, names)` | `/reset?token=…` の形の文字列、隠す名前の配列（省略できる） | 文字列（**Promise ではない**） | 投げない |

**使うもの（思い出す）**: `url.indexOf('?')`（無ければ `-1`）と `slice`、`new URLSearchParams(クエリ)` を `for (const [name, value] of params)` で順に見て、新しい `URLSearchParams` に `append` する（第20章。`set` を使うと、同じ名前が1つにまとまってしまう）、テンプレート文字列の中の `${params}`。


ログに URL を書くとき、クエリに入った秘密（パスワードの再設定の `token` など）を隠す関数 `maskQuery(url, names)` を、[mask-url.mjs](mask-url.mjs) に作ってください（本文6.3節）。

```js
maskQuery('/reset?token=dev-only-abc');                 // → '/reset?token=***'
maskQuery('/login?user=alice&password=dev-only');      // → '/login?user=alice&password=***'
maskQuery('/a?code=123&token=x', ['code']);            // → '/a?code=***&token=x'
```

- `names` の既定は `['token', 'password']`。名前の大文字・小文字は区別しない
- 隠す値は `***` にする。同じ名前が2つあれば両方。ほかの値と順番は変えない
- クエリが無ければ、そのまま返す
- 結果は `URLSearchParams` で作り直した形でよい（`a%20b` は `a+b` になる）

| 呼び出し | 戻り値 |
| --- | --- |
| `maskQuery('/x')` | `'/x'` |
| `maskQuery('/a?TOKEN=1&token=2&b=a%20b')` | `'/a?TOKEN=***&token=***&b=a+b'` |

```sh
$ node --test mask-url.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: `indexOf`・`slice`、`URLSearchParams`（`for … of` で `[名前, 値]`、`append`）、`toLowerCase`、テンプレート文字列。

ヒント2（手順）:

1. `url.indexOf('?')` が -1 なら、そのまま返す
2. `?` より後ろを `new URLSearchParams(…)` で読む
3. 隠す名前を小文字にした配列を作る
4. 空の `URLSearchParams` を作り、1つずつ `append(name, 隠すなら '***' / そうでなければ value)`
5. `` `${url.slice(0, i)}?${out}` `` を返す

ヒント3（骨組み）:

```js
export function maskQuery(url, names = ['token', 'password']) {
  const i = url.indexOf('?');
  if (i === -1) return url;
  const params = new URLSearchParams(url.slice(i + 1));
  const hide = names.map((n) => n.toLowerCase());
  const out = new URLSearchParams();
  for (const [name, value] of params) {
    out.append(name, /* ? */);
  }
  return `${url.slice(0, i)}?${out}`;
}
```

### 問題4 1つのハンドラを、層に分けて考える（調べる問題）

**目的**: 1つのハンドラに詰め込まれた処理を、ルート・サービス・データの層のどこに置くかを考えます。問題6・8の準備です。

**作るもの**: [1]〜[12] をどの層に置くかと、その理由（紙かファイルに書く）

[fat-route.mjs](../samples/fat-route.mjs) の `POST /api/tasks` には、[1]〜[12] の印が付いています。コードは書かずに、次のことを考えて、紙かファイルに書いてください。

1. それぞれの印の行は、「ルート（HTTP）」「サービス（仕事の決まり）」「データ（覚え方）」「起動・設定」「ログ」のどれの仕事ですか
2. このハンドラのテストを書こうとすると、困ることを3つ挙げてください。たとえば「締め切りの確かめを、日付を決めて試したい」とき、どうすればよいでしょう
3. 「同じ題名のタスクは作れない」という決まりを、Web の画面からだけでなく、CSV を読み込むコマンド（第3部 第16章のような CLI）からも使いたくなりました。このままのコードで困ることは何ですか
4. [11] のログには、問題が2つあります。何でしょう

[layered/](../samples/layered/) と比べながら考えてもかまいません。

ヒント1（使うもの）: 本文2節（1つのハンドラに全部書くと）、3節（3つの層の表）、6.3節（ログに書かないもの）、[layered/](../samples/layered/)。

ヒント2（手順）: [1]〜[12] を1つずつ、「HTTP（`req`・`res`・ステータス）に触れているか」「`process.env` や `new Date()` を直接使っているか」「保存の仕方（配列・Map）を知っているか」で分けます。テストで困ることは、「時刻を決められない」「HTTP を通さないと試せない」「保存先を取り替えられない」の方向で考えます。

---

## 応用

### 問題5 設定を読んで確かめる

**目的**: 環境変数を zod で確かめ、間違った値を黙って既定の値にしないで起動を止めます。成果物の設定の読み込みになります。

**作るもの**: [config.mjs](config.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `int(min, max)` | 関数 | 「`min`〜`max` の整数の文字列」を数にする zod のスキーマを作る（`PORT` などで何度も使う） | しない |
| `isOrigin(s)` | 関数 | `'http://localhost:5173'` のような、オリジンだけの URL か（パスや最後の `/` があればだめ） | しない |
| `loadConfig(env = process.env)` | 関数 | 確かめた設定を、変えられないオブジェクトで返す。間違いがあれば全部集めて `ConfigError` を投げる | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `loadConfig(env)` | `{ 名前: 文字列 }` のオブジェクト（既定 `process.env`） | 凍らせた設定のオブジェクト（**Promise ではない**） | 間違いがあれば `ConfigError` を投げる（`new ConfigError([{ name, message }, …])`。もう書いてあります） |
| `int(min, max)` | 最小・最大 | zod のスキーマ（文字列 → 数） | — |
| `isOrigin(s)` | 文字列 | `true`・`false`（投げない） | — |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `z.object({…}).safeParse(値)`・`error.issues`・`issue.path[0]` | 第25章 5節 | 確かめる・間違いの配列・どの名前か。ここでは表に無い名前（`PATH` など）を気にしないので `strictObject` ではなく `z.object` |
| `z.string().regex(…).transform(Number).pipe(z.number().min(…).max(…))` | 第25章 問題6 | 数字だけの文字列を数にして、範囲を確かめる |
| `.optional()`・`.default(値)` | 第25章 5節 | 無くてよい・無ければ既定。`LOG_LEVEL` は `optional` にして、`NODE_ENV` を見てから既定を決める |
| `.refine(関数, 文)` | 本文5.2節 | 関数が `false` を返したら間違い |
| `new URL(s).origin`・`u.protocol` | 第9章 | `'http://localhost:5173'` の形。`origin === s` なら、パスや最後の `/` が無い。`new URL` は形が違うと投げるので `try`/`catch` |
| `Object.fromEntries(Object.entries(env).filter(…))` | 第11章 | 空の値を取り除いたオブジェクトを作る |
| `Object.freeze(o)` | 本文5.2節 | 後から書き換えられないようにする |


[config.mjs](config.mjs) の `loadConfig(env)` は、`Number(env.PORT) || 3000` のような「とりあえず動く」書き方です。間違った値を黙って既定の値にしてしまうので、zod で確かめる形に直してください。

| 環境変数 | 形 | 既定 | 返す名前 |
| --- | --- | --- | --- |
| `NODE_ENV` | `development`・`test`・`production` | `development` | `env` |
| `HOST` | 1文字以上 | `127.0.0.1` | `host` |
| `PORT` | 0〜65535 の、数字だけの文字列 | 3000 | `port` |
| `LOG_LEVEL` | `fatal`・`error`・`warn`・`info`・`debug`・`trace`・`silent` | `test` のときは `silent`、それ以外は `info` | `logLevel` |
| `CORS_ORIGINS` | カンマで区切ったオリジン（`http(s)://ホスト[:ポート]`。パスや最後の `/` は付けない） | なし（`[]`） | `corsOrigins` |
| `SESSION_SECRET` | 32 文字以上。`production` では必須 | なし | `sessionSecret` |
| `SHUTDOWN_DELAY_MS` | 0〜60000 の整数 | 0 | `shutdownDelayMs` |
| `SHUTDOWN_TIMEOUT_MS` | 0〜60000 の整数 | 10000 | `shutdownTimeoutMs` |

- 空の文字列（`.env` に `PORT=` と書いたとき）は、書かなかったのと同じにする。表に無い名前（`PATH` など）は気にしない
- `SESSION_SECRET` が無いことの確かめ（`production` で必須）は、ほかの確かめが全部通った後に足す（ほかに間違いがあるときは、`issues` に入れなくてよい）
- 間違いは、すべて集めてから `ConfigError` を投げる。`issues` は `[{ name, message }]`。**エラーの文と `issues` に、値そのものを書かない**
- 返す設定は `Object.freeze` して、後から書き換えられないようにする（`corsOrigins` の配列も）

| `env` | 結果 |
| --- | --- |
| `{}` | `{ env: 'development', host: '127.0.0.1', port: 3000, logLevel: 'info', corsOrigins: [], sessionSecret: undefined, shutdownDelayMs: 0, shutdownTimeoutMs: 10000 }` |
| `{ NODE_ENV: 'test' }` | 上と同じで `env: 'test'`、`logLevel: 'silent'` |
| `{ PORT: '8080', CORS_ORIGINS: 'http://localhost:5173, https://example.com' }` | `port: 8080`、`corsOrigins: ['http://localhost:5173', 'https://example.com']`（前後の空白は取る） |
| `{ PORT: '', HOST: '' }` | `{}` と同じ（空は書かなかったのと同じ） |
| `{ PORT: 'abc', CORS_ORIGINS: 'http://localhost:5173/' }` | `ConfigError`。`issues` は `[{ name: 'PORT', … }, { name: 'CORS_ORIGINS', … }]` |
| `{ NODE_ENV: 'production' }` | `ConfigError`。`issues` は `[{ name: 'SESSION_SECRET', message: '本番では必須' }]` |
| `{ SESSION_SECRET: 'dev-only-short' }` | `ConfigError`（32 文字より短い）。文にも `issues` にも `dev-only-short` を入れない |

`message` の文は自由です（テストは `name` だけを見ます）。ひな形の `ConfigError` はそのまま使えます。

段階に分けて進められます。

| 段階 | 作るもの | 確かめるテスト | 書く前の失敗 |
| --- | --- | --- | --- |
| 5-1 | 既定の値と、`PORT` の形 | `node --test --test-name-pattern='^[1-3]\.' config.test.mjs` | 3 個すべて |
| 5-2 | 間違いを集める・`SESSION_SECRET` | `node --test --test-name-pattern='^[4-6]\.' config.test.mjs` | 3 個すべて |
| 5-3 | `CORS_ORIGINS`・空の文字列・`LOG_LEVEL` の既定・`freeze` | `node --test --test-name-pattern='^([7-9]\|10)\.' config.test.mjs` | 4 個中 3 個 |

```sh
$ node --test config.test.mjs
```

ヒント1（使うもの）: 本文5.2節の `config-check.mjs`（`z.object`・`.regex`・`.transform`・`.pipe`・`.default`）、本文5.2節の後の表（`Object.fromEntries`・`.refine`・`new URL(s).origin`）、`Object.freeze`。

ヒント2（手順）:

1. 空の文字列の項目を取り除いた `input` を作る（`Object.fromEntries(Object.entries(env).filter(…))`）
2. 「`min`〜`max` の整数」の zod を返す関数 `int(min, max)` を作る（正規表現 → `Number` → `.min().max()`）
3. 表の8つの名前で `Env = z.object({ … })` を書く。`LOG_LEVEL` は `.optional()` にして、既定は後で決める。`CORS_ORIGINS` は `split(',')`・`trim`・空を除く → `z.array(z.string().refine(isOrigin, '…'))`
4. `Env.safeParse(input)` の `issues` を `{ name: String(i.path[0]), message: i.message }` にする
5. 成功していて `NODE_ENV` が `production` なのに `SESSION_SECRET` が無ければ、`issues` に足す
6. `issues` があれば `throw new ConfigError(issues)`。無ければ返す名前に詰め替えて `Object.freeze`（`corsOrigins` も）

ヒント3（骨組み）:

```js
import { z } from 'zod';

const int = (min, max) =>
  z.string().regex(/^[0-9]{1,9}$/, `${min}〜${max} の整数`).transform(Number).pipe(z.number().min(min).max(max));

const isOrigin = (s) => {
  try {
    const u = new URL(s);
    return (u.protocol === 'http:' || u.protocol === 'https:') && u.origin === s;
  } catch {
    return false;
  }
};

const Env = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().min(1).default('127.0.0.1'),
  PORT: int(0, 65535).default(3000),
  LOG_LEVEL: z.enum([/* ? */]).optional(),
  CORS_ORIGINS: z.string().transform((s) => s.split(',').map((x) => x.trim()).filter(Boolean)).pipe(/* ? */).default([]),
  SESSION_SECRET: /* ? */,
  SHUTDOWN_DELAY_MS: int(0, 60_000).default(0),
  SHUTDOWN_TIMEOUT_MS: /* ? */,
});

export function loadConfig(env = process.env) {
  const input = Object.fromEntries(Object.entries(env).filter(([, v]) => v !== undefined && v !== ''));
  const r = Env.safeParse(input);
  const issues = r.success ? [] : r.error.issues.map((i) => ({ name: String(i.path[0]), message: i.message }));
  if (/* ? 本番で SESSION_SECRET が無い */) issues.push({ name: 'SESSION_SECRET', message: '本番では必須' });
  if (issues.length > 0) throw new ConfigError(issues);
  const e = r.data;
  return Object.freeze({
    env: e.NODE_ENV,
    logLevel: e.LOG_LEVEL ?? (/* ? */),
    corsOrigins: Object.freeze(e.CORS_ORIGINS),
    /* ? 残りの名前 */
  });
}
```

### 問題6 サービスの層

**目的**: タスクの決まり（題名の重複・締め切り・同時に進める数）を、HTTP を知らないサービスの層に書きます。ルートやデータベースを取り替えても、決まりはそのまま使えます。

**作るもの**: [task-service.mjs](task-service.mjs)（`memory-task-repo.mjs`・`errors.mjs` は完成しているので変えない）に、次の7個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `class ValidationError` | クラス | 入力の間違いを表すエラーのクラス（どの項目か `field` を持つ）。ルートの層で 422 に読み替える | する |
| `dateIn(timeZone, date)` | 関数 | その時刻が `timeZone` で何日か（`'YYYY-MM-DD'`）を返す。「今日」を決めるのに使う | しない |
| `createTaskService({ repo, clock, maxDoing = 3, timeZone = 'Asia/Tokyo' })` | 関数 | `list`・`get`・`create`・`update`・`remove` などのメソッドを持つサービスを返す | する |
| `checkTitle(title)` | 関数 | 題名の前後の空白を取り、1〜100 文字か確かめて返す（違えば `ValidationError`） | しない（関数の中に書く） |
| `checkDueDate(dueDate)` | 関数 | 締め切りの形と、過ぎていないかを確かめて返す（違えば `ValidationError`） | しない（関数の中に書く） |
| `checkUniqueTitle(title, exceptId)` | 関数 | 同じ題名の終わっていないタスクがあれば `ConflictError` を投げる | しない（関数の中に書く） |
| `mustGet(id)` | 関数 | id のタスクを返す。無ければ `NotFoundError` を投げる | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**（サービスのメソッドは、どれも **Promise** を返す。`repo` のメソッドも **Promise** なので `await` する）:

| 呼び方 | 受け取るもの | 返すもの（`await` すると） | うまくいかないとき（Promise が失敗する） |
| --- | --- | --- | --- |
| `createTaskService({ … })` | `repo`、`clock`、`maxDoing`、`timeZone` | サービスのオブジェクト（**`createTaskService` 自身は Promise ではない**） | 投げない |
| `service.list({ status })` | 絞る `status`（省略できる） | タスクの配列（`id` の順） | 投げない |
| `service.get(id)` | 数の id | タスク | `NotFoundError` |
| `service.create({ title, dueDate })` | 題名、締め切り（省略・`null` でよい） | 作ったタスク（`repo.insert` の戻り値） | `ValidationError`・`ConflictError` |
| `service.update(id, changes)` | id、変えるもの | 変えた後のタスク（何も変わらなければ、今のタスク） | `NotFoundError`・`ValidationError`・`ConflictError` |
| `service.remove(id)` | id | `undefined` | `NotFoundError` |
| `checkTitle`・`checkDueDate` | 値 | 前後の空白を取った題名・締め切りか `null`（**Promise ではない**） | `ValidationError` を投げる |
| `checkUniqueTitle(title, exceptId)`・`mustGet(id)` | 題名と除く id・id | `undefined`・タスク（**Promise**。中で `repo.list()`・`repo.get()` を `await` するため） | `ConflictError`・`NotFoundError` |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか（呼び方と返すもの） |
| --- | --- | --- |
| `repo.list()`・`repo.get(id)` | `memory-task-repo.mjs`（完成しています） | **Promise**: 全部のタスクの配列（コピー）・タスクか `null` |
| `repo.insert(fields)`・`repo.update(id, fields)`・`repo.remove(id)` | 同じ | **Promise**: `id` を付けたタスク・`fields` を上書きした後のタスク・`undefined` |
| `new NotFoundError(文)`・`new ConflictError(文)`・`new ValidationError(文, field)` | `errors.mjs`（完成しています） | 投げるエラー |
| `new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)` | 本文3節 | その時刻の、`timeZone` での日付を `'2026-11-05'` の形で |
| 文字列の大小 `'2026-11-04' < '2026-11-05'` | 第11章 | `YYYY-MM-DD` の形なら、文字列で比べると日付の前後になる |
| `Object.hasOwn(changes, 'title')` | 第11章 | 「その項目を送ってきたか」（値が `null` でも `true`） |


[task-service.mjs](task-service.mjs) の `createTaskService({ repo, clock, maxDoing, timeZone })` に、タスクの決まりを書いてください。`repo` は [memory-task-repo.mjs](memory-task-repo.mjs)（`list`・`get`・`insert`・`update`・`remove`）、`clock` は「今の時刻の `Date` を返す関数」です。サービスは HTTP を知らないので、エラーは [errors.mjs](errors.mjs) の `NotFoundError`・`ConflictError`・`ValidationError` で投げます。

- `create({ title, dueDate })`: `title` は前後の空白を取って 1〜100 文字。`dueDate` は `YYYY-MM-DD` か `null` で、「今日」より前はだめ。**今日は `timeZone`（既定は `Asia/Tokyo`）の日付**。終わっていない（`done` でない）タスクと同じ題名はだめ。`createdAt`・`updatedAt` は `clock()`、`completedAt` は `null`、`version` は 1
- `update(id, changes)`: `changes` は `title`・`status`・`dueDate` のどれか
  - 変えたら `updatedAt` を `clock()` にし、`version` を 1 増やす。何も変わらなければ、そのまま返す
  - `status` は `todo`・`doing`・`done`。`done` にしたら `completedAt` に `clock()`、`done` から戻したら `null`
  - `doing` は同時に `maxDoing` 個（既定 3）まで
  - `done` のタスクは、`status` を戻すとき以外は変えられない（`ConflictError`）。`title`・`dueDate` を送ってきて、`status` を `done` 以外に変えるのでなければ、ほかを確かめる前に投げる
  - `title` は、値が変わるときだけ「同じ題名」を確かめる（自分自身は除く）
  - `done` から戻すときも、「同じ題名の、終わっていないタスク」が無いか確かめる（終わっている間に、同じ題名のタスクが作られていることがある）
  - `doing` の数は、変える前の数で数える（`status` が既に `doing` のタスクを `doing` にするのは「変わらない」）
  - 返すのは `repo.update(id, { 変えた項目, updatedAt, version })` の戻り値
  - `dueDate` は、値が変わるときだけ確かめる（締め切りを過ぎたタスクでも、題名は変えられるように）
- `get`・`update`・`remove` で無いものは `NotFoundError`。`list({ status })` は絞り込んで `id` の順

投げるエラー（`errors.mjs` のクラス。文は自由です。テストはクラスと `field` を見ます）:

| 場面 | エラー | `field` |
| --- | --- | --- |
| `title` が空白だけ・101 文字以上・文字列でない | `ValidationError` | `'title'` |
| `dueDate` が `YYYY-MM-DD` でない・今日より前 | `ValidationError` | `'dueDate'` |
| `status` が `todo`・`doing`・`done` 以外 | `ValidationError` | `'status'` |
| 同じ題名の、`done` でないタスクがある | `ConflictError` | — |
| `doing` が既に `maxDoing` 個 | `ConflictError` | — |
| `done` のタスクの `title`・`dueDate` を変える（`status` も戻すなら変えてよい） | `ConflictError` | — |
| `get`・`update`・`remove` の id が無い | `NotFoundError` | — |

「今日」の例: `clock()` が `2026-11-04T20:00:00Z`（日本では 5 日の朝 5 時）なら、今日は `'2026-11-05'` です。`dueDate: '2026-11-04'` は `ValidationError`、`'2026-11-05'` は合格です。

段階に分けて進められます。

| 段階 | 作るもの | 確かめるテスト | 書く前の失敗 |
| --- | --- | --- | --- |
| 6-1 | `create`・`get`・`remove`（確かめ・同じ題名・無いもの） | `node --test --test-name-pattern='^[1-5]\.' task-service.test.mjs` | 5 個すべて |
| 6-2 | `update` | `node --test --test-name-pattern='^([6-9]\|1[01])\.' task-service.test.mjs` | 6 個すべて |
| 6-3 | `list` | `node --test --test-name-pattern='^12\.' task-service.test.mjs` | 1 個 |

```sh
$ node --test task-service.test.mjs
```

テストを読むと、`clock` に「進められる時計」を渡しています。本物の `new Date()` を使うと、このテストはどうなるでしょう（「今日」が毎日変わります）。

ヒント1（使うもの）: 本文4.1節の `service-split.mjs`、本文4節の表の `Intl.DateTimeFormat('en-CA', …)`、`Object.hasOwn`（第19章）、配列の `filter`・`some`・`sort`、文字列の比べ方（`'2026-11-04' < '2026-11-05'` は `true`）。

ヒント2（手順）:

1. `today()` を作る: `clock()` を `timeZone` の `YYYY-MM-DD` にする
2. 小さな確かめの関数を作る: `checkTitle`（`trim` して長さ）、`checkDueDate`（`null` は OK、形と `today()` より前か）、`checkUniqueTitle(title, exceptId)`（`repo.list()` の中に、別の id・`done` でない・同じ題名があるか）、`mustGet(id)`（無ければ `NotFoundError`）
3. `create` は 3つの確かめの後、`clock().toISOString()` を `createdAt`・`updatedAt` にして `repo.insert`
4. `update` は、変わる項目だけを `next` に集める。`done` のタスクの決まり → `title` → `dueDate`（値が変わるときだけ）→ `status`（値の確かめ、`doing` の数、`completedAt`）の順
5. `next` が空なら `current` をそのまま返す。そうでなければ `updatedAt` と `version + 1` を足して `repo.update`
6. `list` は `status` で `filter` して `sort((a, b) => a.id - b.id)`、`remove` は `mustGet` の後に `repo.remove`

ヒント3（骨組み）:

```js
function dateIn(timeZone, date) {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

export function createTaskService({ repo, clock, maxDoing = 3, timeZone = 'Asia/Tokyo' }) {
  const today = () => dateIn(timeZone, clock());
  function checkTitle(title) {
    const t = typeof title === 'string' ? title.trim() : '';
    if (/* ? */) throw new ValidationError('title は 1〜100 文字です', 'title');
    return t;
  }
  function checkDueDate(dueDate) {
    if (dueDate === null || dueDate === undefined) return null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) throw new ValidationError('dueDate は YYYY-MM-DD です', 'dueDate');
    if (/* ? */) throw new ValidationError('締め切りが過ぎています', 'dueDate');
    return dueDate;
  }
  async function checkUniqueTitle(title, exceptId) {
    const all = await repo.list();
    if (all.some((x) => /* ? */)) throw new ConflictError('同じ題名の、終わっていないタスクがあります');
  }
  async function mustGet(id) {
    const task = await repo.get(id);
    if (!task) throw new NotFoundError(`タスク ${id} はありません`);
    return task;
  }
  return {
    get: mustGet,
    async update(id, changes = {}) {
      const current = await mustGet(id);
      const next = {};
      const has = (k) => Object.hasOwn(changes, k);
      if (current.status === 'done' && (has('title') || has('dueDate')) && !(has('status') && changes.status !== 'done')) {
        throw new ConflictError('完了したタスクは変えられません。先に status を戻してください');
      }
      /* ? title・dueDate・status を next に */
      if (Object.keys(next).length === 0) return current;
      return repo.update(id, { ...next, updatedAt: clock().toISOString(), version: current.version + 1 });
    },
    /* ? list・create・remove */
  };
}
```

---

## 発展

### 問題7 リクエストのログのミドルウェア

**目的**: リクエストごとに、ID と時間とステータスを1行のログに書くミドルウェアを、pino で作ります。

**作るもの**: [request-logger.mjs](request-logger.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `redactUrl(originalUrl)` | 関数 | クエリの秘密の値を `[redacted]` にした URL を返す | する |
| `requestLogger({ logger, now = () => performance.now(), genId = () => crypto.randomUUID() })` | 関数 | `req.id`・`req.log` を付け、応答の後に1行書くミドルウェアを返す | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `requestLogger({ logger, now, genId })` | pino のロガー、今の時刻（ミリ秒）、ID を作る関数 | ミドルウェア（**Promise ではない**） | `logger` に `child` が無ければ `TypeError` を投げる |
| `redactUrl(originalUrl)` | `req.originalUrl` | 文字列（Promise ではない） | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `logger.child({ reqId })` | 本文6節 | いつも `reqId` を付けて書く、子のロガー。`req.log.info(項目のオブジェクト, 文)` のように書く（`warn`・`error` も同じ形） |
| `res.once('close', …)`・`res.writableFinished` | 第24章 問題6 | 終わったときに1回・最後まで送れたか |
| 第24章 問題6 の `redact` | 第24章 | 同じ考え方。`URLSearchParams` は `[` `]` を `%5B` `%5D` にするので、最後に `replaceAll('%5Bredacted%5D', '[redacted]')` で戻す |


[request-logger.mjs](request-logger.mjs) の `requestLogger({ logger, now, genId })` を、[logging-demo.mjs](../samples/logging-demo.mjs) と同じ考え方で完成させてください。`logger` は pino のロガー（`child` を持つもの）です。テストでは、書いたものを覚えるだけの偽物を渡します。

- `X-Request-Id` が `[A-Za-z0-9._-]` の 1〜64 文字なら、それを `req.id` にする。無いか形が違えば `genId()`。応答の `X-Request-Id` にも入れる
- `req.log` に `logger.child({ reqId })` を入れる（ハンドラの中でも、`req.log.info(…)` で書けるように）
- 応答が終わったら1回だけ、`req.log` に `({ method, url, status, ms }, 'request')` を書く
  - `url` は `req.originalUrl` で、クエリの `token`・`password`・`secret`・`code`・`key`（大文字・小文字を区別しないで、完全に同じ名前）の値を `[redacted]` にする（`redactUrl`）
  - `status` は返したステータス。客が先に切ったら `'aborted'`
  - `ms` は `now()` の差を四捨五入したもの
  - 5xx と `aborted` は `error`、4xx は `warn`、それ以外は `info` で書く

| `redactUrl(…)` | 戻り値 |
| --- | --- |
| `'/a'` | `'/a'` |
| `'/reset?token=abc&x=1'` | `'/reset?token=[redacted]&x=1'`（`[` `]` はエンコードしない） |
| `'/a?Code=1&code=2&keyx=3'` | `'/a?Code=[redacted]&code=[redacted]&keyx=3'`（`keyx` は完全に同じ名前ではない） |

書くログの例（テストの偽のロガーで、`/hello` に 200 を返し、`now()` が 0 → 12.4 と進んだとき）: レベル `info`、項目 `{ method: 'GET', url: '/hello', status: 200, ms: 12 }`、文 `'request'`、子のロガーの bindings に `reqId`。

段階に分けて進められます。

| 段階 | 作るもの | 確かめるテスト | 書く前の失敗 |
| --- | --- | --- | --- |
| 7-1 | id・子のロガー・応答の後に1行 | `node --test --test-name-pattern='^[1-4]\.' request-logger.test.mjs` | 4 個すべて |
| 7-2 | レベルと `aborted` | `node --test --test-name-pattern='^[56]\.' request-logger.test.mjs` | 2 個すべて |
| 7-3 | `redactUrl` | `node --test --test-name-pattern='^[78]\.' request-logger.test.mjs` | 2 個すべて |

```sh
$ node --test request-logger.test.mjs
```

ヒント1（使うもの）: 本文6.2節の `pino-log.mjs`（`logger.child`・`res.once('close')`）、`res.writableFinished`（最後まで送れたか。第24章 4.1節）、`URLSearchParams` の `keys`・`set`、`new Set`、`replaceAll`。

ヒント2（手順）:

1. `redactUrl`: `?` が無ければそのまま。あれば `URLSearchParams` で読み、`new Set(params.keys())` の名前ごとに、小文字にして秘密の名前なら `params.set(name, '[redacted]')`
2. `params.toString()` は `[` `]` を `%5B` `%5D` にするので、`replaceAll('%5Bredacted%5D', '[redacted]')` で戻す
3. `requestLogger` のミドルウェア: `const start = now()`、`X-Request-Id` を `/^[A-Za-z0-9._-]{1,64}$/` で確かめて `req.id`、`res.setHeader('X-Request-Id', req.id)`、`req.log = logger.child({ reqId: req.id })`
4. `res.once('close', …)` の中で、`res.writableFinished ? res.statusCode : 'aborted'` を `status` にし、レベルを決めて `req.log[level]({ … }, 'request')`
5. 最後に `next()`

ヒント3（骨組み）:

```js
const ID_RE = /^[A-Za-z0-9._-]{1,64}$/;
const SECRET_QUERY = new Set(['token', 'password', 'secret', 'code', 'key']);

export function redactUrl(originalUrl) {
  const q = originalUrl.indexOf('?');
  if (q === -1) return originalUrl;
  const params = new URLSearchParams(originalUrl.slice(q + 1));
  for (const name of new Set(params.keys())) {
    if (/* ? */) params.set(name, '[redacted]');
  }
  return `${originalUrl.slice(0, q)}?${params.toString().replaceAll('%5Bredacted%5D', '[redacted]')}`;
}

export function requestLogger({ logger, now = () => performance.now(), genId = () => crypto.randomUUID() }) {
  return (req, res, next) => {
    const start = now();
    const given = req.get('x-request-id');
    req.id = /* ? */;
    res.setHeader('X-Request-Id', req.id);
    req.log = logger.child({ reqId: req.id });
    res.once('close', () => {
      const status = res.writableFinished ? res.statusCode : 'aborted';
      const level = /* ? error・warn・info */;
      req.log[level]({ method: req.method, url: redactUrl(req.originalUrl), status, ms: Math.round(now() - start) }, 'request');
    });
    next();
  };
}
```

### 問題8 ルートの層と、エラーの読み替え

**目的**: 問題6のサービスを HTTP につなぐルートと、サービスのエラーを HTTP のステータスに読み替えるミドルウェアを書きます。

**作るもの**: [tasks-routes.mjs](tasks-routes.mjs) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `parseId(req)` | 関数 | パスの id を数にする。形が違えば、そのタスクは無いので 404 の `HttpProblem`（サービスは呼ばない） | しない |
| `requireJson(req, res, next)` | 関数 | JSON のボディだけを受け付け、違えば 415 の `HttpProblem` にする | しない |
| `createTasksRouter({ service })` | 関数 | ルートを登録した `express.Router()` を返す | する |
| `mapDomainErrors()` | 関数 | `NotFoundError` → 404、`ConflictError` → 409、`ValidationError` → 422 に読み替えるエラーのミドルウェアを返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `createTasksRouter({ service })` | 問題6のサービス（メソッドは **Promise** を返す） | `express.Router()`（**Promise ではない**） | 投げない |
| ルートのハンドラ | `req`・`res` | `async` にして `await service.…` する | 投げたエラー（`HttpProblem`・`ZodError`・サービスのエラー）は、Express がエラーのミドルウェアに届ける |
| `mapDomainErrors()` | なし | エラーのミドルウェア `(err, req, res, next)` | 投げない（`next(new HttpProblem(…))` か `next(err)`） |
| `parseId(req)` | `req` | 数（Promise ではない） | 形が違えば `HttpProblem(404)` を投げる |
| `requireJson(req, res, next)` | ミドルウェアの引数 | 何も返さない | 投げない（`next(new HttpProblem(415, …))`） |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `HttpProblem(status, { detail, errors })` | 第25章 問題5（`../../lib/problem.mjs`） | 投げると、アプリの最後の `problemHandler` が problem+json にする |
| `Schema.parse(req.body)` | 第25章 5節 | 合わなければ `ZodError` を投げる。`problemHandler` が 422 にする（ボディの形の間違いは、これに任せてよい） |
| `Schema.safeParse(req.query)` | 第25章 5節 | クエリの間違いは、自分で `HttpProblem(400, { errors: [{ parameter, detail }] })` にする（知らない名前は `issue.keys[0]`） |
| `z.strictObject`・`z.string().nullable().optional()`・`z.enum` | 第25章 5節 | 知らない項目を断る・文字列か `null`、無くてもよい・決まった値 |
| `NotFoundError`・`ConflictError`・`ValidationError`（`err.field`） | 問題6（`./errors.mjs`） | サービスのエラー。`field` が無い `ValidationError` は、`pointer` を付けずに `{ detail }` だけ |
| `req.baseUrl` | 第24章 7節 | `app.use('/api/tasks', router)` なら `'/api/tasks'` |


[tasks-routes.mjs](tasks-routes.mjs) に、問題6のサービスを HTTP につなぐルートを書いてください。テストは、本物のサービスの代わりに「呼ばれ方を覚える偽物」を渡すので、ルートの層だけを確かめられます。

| メソッドと URL | サービス | 成功 |
| --- | --- | --- |
| `GET /?status=…` | `list({ status })` | 200 `{ items }` |
| `GET /:id` | `get(id)` | 200 |
| `POST /` | `create(body)` | 201、`Location: {baseUrl}/{id}` |
| `PATCH /:id` | `update(id, body)` | 200 |
| `DELETE /:id` | `remove(id)` | 204 |

- ルートで確かめるのは**形だけ**（型、知らない項目、`status` の値、`id` が正の整数か）。長さや締め切りなどの決まりは、サービスに任せる（同じことを2か所に書かない）
- 形の間違いは、サービスを呼ばずに 400（クエリ）・404（`id`）・415（JSON でない）・422（ボディ）
- ボディの形: `POST` は `{ title: 文字列, dueDate?: 文字列か null }`、`PATCH` は `{ title?: 文字列, status?: 文字列, dueDate?: 文字列か null }`。ほかの項目は 422。`id` は `/^[1-9][0-9]{0,8}$/` の形だけ（`0`・`01`・`abc` は 404）
- `mapDomainErrors()` は、サービスのエラーを `HttpProblem` に読み替えるエラーハンドラ。`NotFoundError` は 404、`ConflictError` は 409（`detail` はサービスの文）、`ValidationError` は 422 で `errors: [{ pointer: '#/' + field, detail }]`。ほかのエラーは、そのまま `next(err)`

段階に分けて進められます。

| 段階 | 作るもの | 確かめるテスト | 書く前の失敗 |
| --- | --- | --- | --- |
| 8-1 | 一覧・1件・作る | `node --test --test-name-pattern='^[1-3]\.' tasks-routes.test.mjs` | 3 個すべて |
| 8-2 | 形の確かめ・415・変える・消す | `node --test --test-name-pattern='^[4-8]\.' tasks-routes.test.mjs` | 5 個すべて |
| 8-3 | `mapDomainErrors` | `node --test --test-name-pattern='^(9\|10)\.' tasks-routes.test.mjs` | 2 個すべて |

```sh
$ node --test tasks-routes.test.mjs
```

考えてみてください: サービスの `ValidationError` を、なぜサービスの中で `HttpProblem(422)` にしないのでしょう。問題4の3番（CSV を読み込むコマンド）を思い出してください。

ヒント1（使うもの）: 第25章の `HttpProblem`・練習問題6の `strictObject` と `issue.keys`、第24章 練習問題2の `requireJson`（`req.is`）、`req.baseUrl`（第24章）、`res.location`・`res.sendStatus`（第25章 4.1節）。

ヒント2（手順）:

1. zod で形を書く: `Id`（`/^[1-9][0-9]{0,8}$/` → `Number`）、`ListQuery`（`strictObject` で `status` だけ）、`CreateBody`・`UpdateBody`（`strictObject`。中身は `z.string()` などの型だけ）
2. `parseId(req)`: `Id.safeParse(req.params.id)` が失敗なら `HttpProblem(404)` を投げる
3. 一覧: `ListQuery.safeParse(req.query)` が失敗なら `HttpProblem(400, { errors })`。成功なら `service.list(q.data)`
4. 作る・変える: `requireJson` をはさみ、`CreateBody.parse(req.body)`（`ZodError` は後ろの `problemHandler` が 422 にする）。作ったら `res.status(201).location(`${req.baseUrl}/${task.id}`)`
5. `mapDomainErrors()`: `instanceof` で3つのクラスを見分け、`next(new HttpProblem(…))`。知らないものは `next(err)`

ヒント3（骨組み）:

```js
const Id = z.string().regex(/^[1-9][0-9]{0,8}$/).transform(Number);
const ListQuery = z.strictObject({ status: z.enum(['todo', 'doing', 'done']).optional() });
const CreateBody = z.strictObject({ title: z.string(), dueDate: z.string().nullable().optional() });
const UpdateBody = z.strictObject({ /* ? */ });

function parseId(req) {
  const r = Id.safeParse(req.params.id);
  if (!r.success) throw new HttpProblem(404, { detail: `タスク ${req.params.id} はありません` });
  return r.data;
}

export function createTasksRouter({ service }) {
  const router = express.Router();
  router.get('/', async (req, res) => {
    const q = ListQuery.safeParse(req.query);
    if (!q.success) throw new HttpProblem(400, { errors: q.error.issues.map((i) => ({ parameter: String(i.path[0] ?? i.keys?.[0] ?? ''), detail: i.message })) });
    res.json({ items: await service.list(q.data) });
  });
  router.post('/', requireJson, async (req, res) => {
    const task = await service.create(CreateBody.parse(req.body));
    /* ? 201 と Location */
  });
  /* ? GET /:id・PATCH /:id・DELETE /:id */
  return router;
}

export function mapDomainErrors() {
  return (err, req, res, next) => {
    if (err instanceof NotFoundError) return next(new HttpProblem(404, { detail: err.message }));
    if (err instanceof ConflictError) return /* ? */;
    if (err instanceof ValidationError) return next(new HttpProblem(422, { errors: [{ pointer: `#/${err.field}`, detail: err.message }] }));
    next(err);
  };
}
```

### 問題9 設定・ログ・止め方のバグを直す

**目的**: 起動・ログ・止め方の7か所のバグを、本番で困る場面（間違った設定・秘密の値・SIGTERM）と照らし合わせて見つけて直します。

**作るもの**: 直した [buggy-server.mjs](buggy-server.mjs)。模範解答は、直すときに補助の関数を1個足しています。名前を見ると直し方のヒントになってしまうので、一覧は模範解答で見てください。関数を足さずに直してもかまいません。

[buggy-server.mjs](buggy-server.mjs) は、ふだん curl で試すぶんには問題なく動きます。でも、本番で起動したり、止めたりするときに困るバグが 7 か所あります。次の仕様に合わせて直してください。問題5の `loadConfig` と問題7の `requestLogger`、pino を使ってかまいません。

- 設定が間違っていたら、起動せずに終了コード 1。何が間違っていたか（名前）をログに書く。値は書かない
- ログは1行1つの JSON。`Authorization` の値を書かない。リクエストのログには、返したステータスを入れる
- `SIGTERM` を受け取ったら
  1. `/readyz` を 503 にする
  2. `SHUTDOWN_DELAY_MS` 待ってから、新しい接続を断る
  3. 来ていたリクエストが全部終わったら、終了コード 0 で終わる
  4. `SHUTDOWN_DELAY_MS + SHUTDOWN_TIMEOUT_MS` たっても終わらなければ、終了コード 1 で終わる

```sh
$ bash check-server.sh
```

| 失敗する確認 | 直す場所（`buggy-server.mjs`） |
| --- | --- |
| 1〜3 | 先頭の `Number(process.env.PORT) \|\| 3000`・`\|\| 'secret'`（問題5の `loadConfig` に替え、失敗したら終了コード 1） |
| 7〜9 | `console.log(…, JSON.stringify(req.headers))` のミドルウェア（pino と問題7の `requestLogger` に替える） |
| 10 | `/readyz`（止める途中でも 200 のまま） |
| 11・13 | `process.on('SIGTERM', …)` の `process.exit(0)` |
| 14 | 時間切れのタイマーが無い |

確認11を特によく見てください。`process.exit(0)` で止めると、ちょうど処理していたリクエストは、どうなるでしょう。PaaS や Docker は、新しい版を出すたびに古いプロセスへ `SIGTERM` を送ります（第12部 第61〜62章）。

ヒント1（使うもの）: 問題5の `loadConfig`、問題7の `requestLogger`、pino の `redact`（本文6.1・6.3節）、本文8節の `graceful.mjs` と `shutdown` の手順。

ヒント2（手順）:

1. 先頭で `loadConfig(process.env)` を `try` で呼び、失敗したら `console.error(JSON.stringify({ level: 60, msg: e.message }))` と `process.exit(1)`（`e.message` には名前だけが入る）
2. `pino({ level: config.logLevel, redact: { paths: ['req.headers.authorization', 'req.headers.cookie'], censor: '[redacted]' } })` を作り、`console.log` のミドルウェアを `requestLogger({ logger })` に替える
3. `let ready = true` を作り、`/readyz` は `ready` でなければ 503
4. `const server = app.listen(…)` で `server` を取っておき、`shutdown(signal)` を書く: `ready = false` → 時間切れのタイマー（`unref`）→ `SHUTDOWN_DELAY_MS` 後に `server.close(…)` で `process.exitCode = 0`
5. `process.on('SIGTERM', …)` から `process.exit(0)` を消し、`shutdown` を呼ぶ

ヒント3（骨組み）:

```js
import pino from 'pino';
import { loadConfig } from '../solutions/config.mjs';
import { requestLogger } from '../solutions/request-logger.mjs';

let config;
try {
  config = loadConfig(process.env);
} catch (e) {
  console.error(JSON.stringify({ level: 60, msg: e.message }));
  process.exit(1);
}
const logger = pino({ level: config.logLevel, redact: { paths: ['req.headers.authorization', 'req.headers.cookie'], censor: '[redacted]' } });

let ready = true;
app.use(requestLogger({ logger }));
app.get('/readyz', (req, res) => (ready ? res.json({ status: 'ready' }) : /* ? */));

const server = app.listen(config.port, config.host, () => logger.info({ port: server.address().port }, 'listening'));

let stopping = false;
function shutdown(signal) {
  if (stopping) return;
  stopping = true;
  ready = false;
  setTimeout(() => process.exit(1), /* ? */).unref();
  setTimeout(() => {
    server.close(() => {
      /* ? */
    });
  }, config.shutdownDelayMs);
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
```

