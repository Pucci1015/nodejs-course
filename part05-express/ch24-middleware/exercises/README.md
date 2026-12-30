# 第24章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part05/ch24-middleware/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part05/ch24-middleware/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 | ポート |
| --- | --- | --- | --- | --- | --- |
| 1 | 基本 | リクエストに ID を付けるミドルウェア `requestId` | [request-id.mjs](request-id.mjs)、[request-id.test.mjs](request-id.test.mjs) | 5 | 空いている番号 |
| 2 | 基本 | JSON を求めるミドルウェア `requireJson` | [require-json.mjs](require-json.mjs)、[require-json.test.mjs](require-json.test.mjs) | 2, 5 | 空いている番号 |
| 3 | 基本 | タスクのルートを Router にまとめる | [tasks-router.mjs](tasks-router.mjs)、[tasks-router.test.mjs](tasks-router.test.mjs) | 7 | 空いている番号 |
| 4 | 基本 | ミドルウェアが動く順番を予想する（調べる問題） | [predict-order.mjs](predict-order.mjs) | 2, 3 | 空いている番号 |
| 5 | 応用 | 回数を制限するミドルウェア `rateLimit` | [rate-limit.mjs](rate-limit.mjs)、[rate-limit.test.mjs](rate-limit.test.mjs) | 5 | 空いている番号 |
| 6 | 応用 | アクセスログのミドルウェア `accessLog` | [access-log.mjs](access-log.mjs)、[access-log.test.mjs](access-log.test.mjs) | 4 | 空いている番号 |
| 7 | 発展 | Express の芯（ミドルウェアの列と `next`）を作る | [mini-express.mjs](mini-express.mjs)、[mini-express.test.mjs](mini-express.test.mjs) | 2, 3, 8 | 空いている番号 |
| 8 | 発展 | express-session の設定と使い方のバグを直す | [session-app.mjs](session-app.mjs)、[check-session.sh](check-session.sh) | 6.3 | 9318 |
| 9 | 発展 | ミドルウェアの並べ方と書き方のバグを直す | [buggy-api.mjs](buggy-api.mjs)、[check-api.sh](check-api.sh) | 2〜6 | 9319 |

**発展**（7〜9）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

- 問題1〜3・5〜7: `○○.mjs` の「ここを書く」を埋め、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。最初は、問題1が 6 個中 4 個、問題2が 6 個すべて、問題3が 6 個中 5 個、問題5が 8 個すべて、問題6が 7 個中 6 個、問題7が 14 個中 13 個失敗します。
- 問題8は `bash check-session.sh`（最初は 13 個中 8 個失敗）、問題9は `bash check-api.sh`（最初は 17 個中 10 個失敗）で確かめます。
- テストは、小さなアプリに組み込んで空いているポート（`listen(0)`）で起動し、`fetch` で確かめて、最後に止めます。

---

## 基本

### 問題1 リクエストに ID を付けるミドルウェア `requestId`

**目的**: リクエストに ID を付け、応答のヘッダにも付けるミドルウェアを作ります。ログとエラーを、どのリクエストのものか結び付けるために使います（第26章のログで使います）。

**作るもの**: [request-id.mjs](request-id.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `requestId()` | 関数 | `req.id` を決めて `X-Request-Id` を付けるミドルウェア `(req, res, next) => …` を返す | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `requestId()` | なし | ミドルウェア `(req, res, next) => { … }`（**Promise ではない**） | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `req.get('x-request-id')`・`res.set(名前, 値)` | 本文3節（第23章） | リクエストのヘッダを読む（無ければ `undefined`）・レスポンスのヘッダを付ける |
| `/^[A-Za-z0-9-]{1,64}$/.test(s)` | 第11章10節 | 英数字と `-` だけの 1〜64 文字か |
| `crypto.randomUUID()` | 第17章 | ランダムな ID（`import crypto from 'node:crypto'`） |


ログとエラーを、どのリクエストのものか結び付けるために、リクエストごとに ID を付けます。ミドルウェアを返す関数 `requestId()` を、[request-id.mjs](request-id.mjs) に作ってください（本文5.1節の「設定を受け取って、ミドルウェアを返す関数」の形）。

- `req.id` に ID を入れ、レスポンスの `X-Request-Id` ヘッダでも返す
- ID は `crypto.randomUUID()` で作る。リクエストごとに違う
- リクエストに `X-Request-Id` ヘッダがあり、英数字と `-` だけの 1〜64 文字なら、それを使う（前に置いたサーバが付けた ID を引き継ぐため）。それ以外の形なら使わずに作る
- 最後に `next()` を呼ぶ

| 送られた `X-Request-Id` | `req.id` と返すヘッダ |
| --- | --- |
| 無し | `crypto.randomUUID()` の値（`'0b1b50c7-7aaa-4cfa-9408-530f08339db2'` のような 36 文字） |
| `abc-123` | `abc-123`（そのまま使う） |
| `a b`・`a;b`・65 文字の英字 | 無視して、新しく作る |

```sh
$ node --test request-id.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文5.1節（設定を受け取ってミドルウェアを返す関数）、`req.get`・`res.set`（本文5.1節の表、第23章）、`crypto.randomUUID()`（第22章4.1節）、正規表現の `test`（第3部 第11章10節。`{1,64}` は「1〜64 回くり返す」）。

ヒント2（手順）:

1. 正規表現 `/^[A-Za-z0-9-]{1,64}$/` を、関数の外に置く。
2. `requestId()` は `(req, res, next) => { … }` を返す。
3. 中で `req.get('x-request-id')` を読み、文字列で形が合えばそれ、合わなければ `crypto.randomUUID()` を `req.id` に入れる。
4. `res.set('X-Request-Id', req.id)` して `next()`。

客が送ったヘッダを確かめずにログに書くと、改行などでログの形を崩されることがあります。だから形を決めて、合わなければ使いません。

ヒント3（骨組み）:

```js
const VALID = /^[A-Za-z0-9-]{1,64}$/;

export function requestId() {
  return (req, res, next) => {
    const sent = req.get('x-request-id');
    req.id = typeof sent === 'string' && VALID.test(sent) ? /* ? */ : /* ? */;
    res.set('X-Request-Id', req.id);
    next();
  };
}
```

### 問題2 JSON を求めるミドルウェア `requireJson`

**目的**: ボディを送るリクエストに、JSON であることを求めるミドルウェアを作ります。

**作るもの**: [require-json.mjs](require-json.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `requireJson(req, res, next)` | 関数 | JSON でなければ 415 の JSON を返し、JSON なら `next()` を呼ぶ | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `requireJson(req, res, next)` | ミドルウェアの引数 | 何も返さない（**Promise ではない**）。415 を返すか `next()` を呼ぶ | 投げない |

**使うもの（思い出す）**: `req.method`、`req.is('application/json')`（第23章 5節。JSON なら真）、`res.status(415).json(…)`、`return` で後ろへ進まない。


ボディを送るリクエストに、JSON であることを求めるミドルウェア `requireJson(req, res, next)` を、[require-json.mjs](require-json.mjs) に作ってください。

- メソッドが `POST`・`PUT`・`PATCH` で、Content-Type が JSON でなければ、415 と `{ "error": "unsupported_media_type", "message": "…" }` を返す。後ろのハンドラは動かさない
- それ以外（JSON のとき、`GET`・`DELETE` など）は `next()` で進む

| リクエスト | 結果 |
| --- | --- |
| `POST`、`Content-Type: application/json; charset=utf-8` | 後ろへ進む |
| `PATCH`、`Content-Type: text/plain` | 415 |
| `POST`、Content-Type なし | 415 |
| `GET`・`DELETE`（Content-Type なし） | 後ろへ進む |

```sh
$ node --test require-json.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 第23章5.1節の `req.is('application/json')`、本文5.2節「応答したら `return` して、`next()` を呼ばない」、`Set` の `has`。

ヒント2（手順）:

1. `const BODY_METHODS = new Set(['POST', 'PUT', 'PATCH']);`
2. `BODY_METHODS.has(req.method)` で、かつ `req.is('application/json')` が真でなければ、`return res.status(415).json(…)`。
3. それ以外は `next()`。

ヒント3（骨組み）:

```js
const BODY_METHODS = new Set(['POST', 'PUT', 'PATCH']);

export function requireJson(req, res, next) {
  if (/* ? */ && !req.is('application/json')) {
    return res.status(415).json({ error: 'unsupported_media_type', message: 'Content-Type は application/json にしてください' });
  }
  next();
}
```

### 問題3 タスクのルートを Router にまとめる

**目的**: タスクのルートを `express.Router()` にまとめ、アプリの好きな場所に付けられるようにします。第26章のフォルダの分け方の準備です。

**作るもの**: [tasks-router.mjs](tasks-router.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createTasksRouter(tasks)` | 関数 | タスクのルートを登録した `express.Router()` を返す | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `createTasksRouter(tasks)` | `{ id, title, done }` の配列 | `express.Router()`（**Promise ではない**） | 投げない |

**使うもの（思い出す）**: `express.Router()` と `router.get('/', …)`（本文7節。`app.use('/api/tasks', router)` で付けると、中のパスは `/api/tasks` から後ろ）、`req.query.done`（無ければ `undefined`、2つなら配列）、`req.params.id`（**文字列**。数の `id` と比べるときは `String(t.id) === req.params.id`）。


タスクの配列を受け取り、`express.Router()` を返す関数 `createTasksRouter(tasks)` を、[tasks-router.mjs](tasks-router.mjs) に作ってください。テストは `app.use('/api/tasks', createTasksRouter(tasks))` で付けて確かめます。

| リクエスト | 返すもの |
| --- | --- |
| `GET /api/tasks` | 200 と配列全部 |
| `GET /api/tasks?done=true`・`?done=false` | 200 と、`done` が合うものだけ |
| `GET /api/tasks?done=それ以外` | 400 と `{ "error": "bad_request", "message": "…" }` |
| `GET /api/tasks/:id` | 200 と1件。無ければ 404 と `{ "error": "not_found", "message": "…" }` |

```sh
$ node --test tasks-router.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文7節の `routers.mjs` と表（`express.Router()`・`router.get`）、第23章 練習問題5の `done` の確かめ方。

ヒント2（手順）:

1. `router.get('/', …)`: `req.query.done` が `undefined` なら全部、`'true'`・`'false'` なら絞り込み、それ以外は 400。
2. `router.get('/:id', …)`: `tasks.find((t) => String(t.id) === req.params.id)`。無ければ 404。`req.params.id` は文字列なので、どちらかに合わせて比べる。
3. `return router`。

ヒント3（骨組み）:

```js
export function createTasksRouter(tasks) {
  const router = express.Router();
  router.get('/', (req, res) => {
    const { done } = req.query;
    if (done === undefined) return res.json(tasks);
    if (done !== 'true' && done !== 'false') return res.status(400).json({ error: 'bad_request', message: 'done は true か false' });
    res.json(tasks.filter((t) => /* ? */));
  });
  router.get('/:id', (req, res) => {
    const task = /* ? */;
    if (!task) return res.status(404).json({ error: 'not_found', message: 'タスクがありません' });
    res.json(task);
  });
  return router;
}
```

### 問題4 ミドルウェアが動く順番を予想する（調べる問題）

**目的**: ミドルウェアとハンドラが動く順番と、`next()` を呼ぶ・呼ばないで結果がどう変わるかを、実行する前に予想します。

**作るもの**: 6つのリクエストの記録の順番と、ステータスと本文の予想

[predict-order.mjs](predict-order.mjs) には、記録を残すミドルウェアとハンドラ（A〜I）と、6つのリクエストがあります。**実行する前に**、それぞれのリクエストで「記録される文字の順番」と「ステータスと本文」を予想してから、`node predict-order.mjs` で確かめてください。

特に、次のものは理由を説明してください。

- 1番: `a`（A の `next()` の後）は、`c` や `D` より先か後か。なぜか
- 2番: `res.send` の後に `next()` を呼ぶと、何が動くか。H の `if (res.headersSent) return;` が無かったら、何が起きるか
- 3番: エラーのとき、E と H はどうなるか
- 5番と6番: `/SHOP/items/` と `/shop` で、B の `req.url` は何になったか。6番で D が動かないのはなぜか

ヒント1（使うもの）: 本文2.1節（列は登録した順、`use(パス)` の中の `req.url`）、2.2節（`next()` の後は応答の後ではない）、3.1節の図（エラーのときに飛ばす層）。

ヒント2（手順）: リクエストごとに、層の列を上から1つずつ見て、「パスとメソッドが合うか」「エラー中か（引数の数）」「`next()` を呼ぶか、応答するか、`await` で止まるか」を書き込みながら追います。`await` で止まったら、そこで呼び出し元の `next()` の後ろに戻ります。

---

## 応用

### 問題5 回数を制限するミドルウェア

**目的**: 決まった時間の中で、同じ相手からのリクエストの回数を制限するミドルウェアを作ります。ログインの画面などを、何度も試されないように守ります。

**作るもの**: [rate-limit.mjs](rate-limit.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `rateLimit({ windowMs = 60_000, limit = 60, key = (req) => req.ip, now = Date.now } = {})` | 関数 | 回数を数えて、超えたら 429 を返すミドルウェアを返す（引数が正しくなければ `TypeError`） | する |
| `prune(t)` | 関数 | 終わった窓の記録を消す。毎回すべてを見ると重いので、窓の長さに1回だけ | しない（関数の中に書く） |
| `middleware(req, res, next)` | 関数 | `rateLimit` が返すミドルウェア。数えて、`RateLimit-*` のヘッダを付け、超えたら 429 | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `rateLimit(options)` | 窓の長さ（ミリ秒）、上限、客を見分ける関数、今の時刻（ミリ秒）を返す関数 | ミドルウェア `middleware`（**Promise ではない**）。`middleware.size()` で、覚えている客の数を返す | `limit`・`windowMs` が正の整数でなければ `TypeError` を投げる |
| `middleware(req, res, next)` | ミドルウェアの引数 | 何も返さない | 投げない |
| `prune(t)` | 今の時刻 | 何も返さない。前に消してから `windowMs` たっていなければ、何もしない | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `Map`（客 → `{ count, resetAt }`）、`for (const [k, v] of map)` と `map.delete(k)` | 第11章7.4節 | 客ごとに、数と、窓が終わる時刻を覚える。見ている途中で消してよい |
| `Math.ceil`・`Math.max` | 第11章 | 切り上げ・大きい方 |
| `res.set(名前, String(数))` | 第23章 | ヘッダを付ける（値は文字列にする） |
| 関数にプロパティを足す `middleware.size = () => …` | 第11章 | 関数もオブジェクトなので、プロパティを持てる |


ログインの画面やパスワードの再設定のように、何度も試されると困る場所には、回数の制限をかけます。[rate-limit.mjs](rate-limit.mjs) に `rateLimit({ windowMs, limit, key, now })` を作ってください。

- **固定の窓**で数える: 客（`String(key(req) ?? 'unknown')`。既定は `req.ip`）の最初のリクエストから `windowMs` ミリ秒の間に、`limit` 回まで通す。窓が終わったら（窓の終わりの時刻が今と同じか前なら）数え直す
- すべての応答に `RateLimit-Limit`（上限）、`RateLimit-Remaining`（残り。0 より小さくしない）、`RateLimit-Reset`（窓が終わるまでの秒数。切り上げ）を付ける
- 上限を超えたら、次のミドルウェアへ進まずに 429 と JSON `{ "error": "too_many_requests", … }`、`Retry-After`（秒、切り上げ）
- `OPTIONS` は数えない（CORS のプリフライトは、ブラウザが自動で送るため）
- 終わった窓の記録は消して、覚える量がふくらみ続けないようにする（`middleware.size()` で数を確かめる）。毎回すべてを調べる必要はない
- `limit`・`windowMs` が正の整数でなければ、作る時点で `TypeError`
- 時刻は `now()` で読む（テストで時計を進めるため）

`rateLimit({ windowMs: 60_000, limit: 2, now })`、同じ客、時刻 0 秒から:

| 時刻 | 何回目 | ステータス | `RateLimit-Remaining` | `RateLimit-Reset` | `Retry-After` |
| --- | --- | --- | --- | --- | --- |
| 0 秒 | 1 | 200 | 1 | 60 | — |
| 10 秒 | 2 | 200 | 0 | 50 | — |
| 20.5 秒 | 3 | 429 | 0 | 40（39.5 を切り上げ） | 40 |
| 60 秒 | 1（窓が終わって数え直し） | 200 | 1 | 60 | — |

| 段階 | 作るもの | 確かめるコマンド | 書く前の失敗 |
| --- | --- | --- | --- |
| 5-1 | 数える・ヘッダ・429 | `node --test --test-name-pattern='^[123]\.' rate-limit.test.mjs` | 3 個すべて |
| 5-2 | 窓の終わり・客ごと・OPTIONS | `node --test --test-name-pattern='^[456]\.' rate-limit.test.mjs` | 3 個すべて |
| 5-3 | 古い記録を消す・設定の確かめ | `node --test --test-name-pattern='^[78]\.' rate-limit.test.mjs` | 2 個すべて |

```sh
$ node --test rate-limit.test.mjs
```

考えてみてください: 固定の窓には、「窓の終わりの直前に `limit` 回、始まりの直後に `limit` 回」で、短い間に2倍通ってしまう弱点があります。どうすれば減らせますか。また、`key` を `req.ip` にすると、リバースプロキシの後ろでは何が起きますか（本文 4.3節の `trust proxy`）。

ヒント1（使うもの）: 本文5.1・5.3節、`Map`（第22章4節の表）、`Math.ceil`・`Math.max`、`Number.isInteger`（第18章）、`res.set`。

ヒント2（手順）:

1. 作る時点で `limit`・`windowMs` を確かめ、正の整数でなければ `TypeError`。
2. `const hits = new Map()`（客 → `{ count, resetAt }`）。
3. ミドルウェアの中: `OPTIONS` ならすぐ `next()`。`const t = now()`。
4. 客の記録が無い、または `resetAt <= t`（窓が終わった）なら `{ count: 0, resetAt: t + windowMs }` を入れ直す。`count` を 1 増やす。
5. `resetSec = Math.ceil((resetAt - t) / 1000)`。3つの `RateLimit-*` を付ける（残りは `Math.max(0, limit - count)`）。
6. `count > limit` なら `Retry-After` を付けて 429。そうでなければ `next()`。
7. 古い記録を消す: 前に消した時刻から `windowMs` たっていたら、`resetAt <= t` のものを `Map` から全部消す。`middleware.size = () => hits.size` を付ける。

ヒント3（骨組み）:

```js
function middleware(req, res, next) {
  if (req.method === 'OPTIONS') return next();
  const t = now();
  prune(t);
  const k = String(key(req) ?? 'unknown');
  let entry = hits.get(k);
  if (!entry || /* ? 窓が終わった */) {
    entry = { count: 0, resetAt: t + windowMs };
    hits.set(k, entry);
  }
  entry.count += 1;
  const resetSec = Math.ceil((entry.resetAt - t) / 1000);
  res.set('RateLimit-Limit', String(limit));
  res.set('RateLimit-Remaining', String(/* ? */));
  res.set('RateLimit-Reset', String(resetSec));
  if (entry.count > limit) {
    res.set('Retry-After', String(resetSec));
    return res.status(429).json({ error: 'too_many_requests', message: `${resetSec} 秒後に試してください` });
  }
  next();
}
middleware.size = () => hits.size;
```

### 問題6 アクセスログのミドルウェア

**目的**: 応答が終わってから1回だけ、ステータス・時間・大きさを記録するアクセスログのミドルウェアを作ります。

**作るもの**: [access-log.mjs](access-log.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `redact(originalUrl)` | 関数 | URL のクエリの秘密の値（`token` など）を `[redacted]` に置き換える。ログに秘密を残さないため | しない |
| `accessLog({ write, now = () => performance.now() })` | 関数 | 応答が終わったら `write(entry)` を1回だけ呼ぶミドルウェアを返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `accessLog({ write, now })` | 1行を受け取る関数、今の時刻（ミリ秒）を返す関数 | ミドルウェア（**Promise ではない**） | 投げない |
| `redact(originalUrl)` | `req.originalUrl` | 秘密の値を `[redacted]` にした URL（クエリが無ければそのまま。ある場合は `URLSearchParams` で読み直して書くので、ほかの値の `%xx` の形が変わってもよい） | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `res.once('close', …)`・`res.writableFinished`・`res.statusCode` | 第17章 6節 | 応答が終わった（か切れた）ときに1回・最後まで送れたか・ステータス |
| `res.write`・`res.end` を包む | 第22章 4.4節の `writeHead` と同じ形 | `const { write: origWrite, end: origEnd } = res; res.write = function (chunk, encoding, cb) { 数える; return origWrite.call(this, chunk, encoding, cb); }`。`end` も同じ。`chunk` が無い・関数（コールバック）のときは数えない |
| `Buffer.isBuffer(x)`・`x.byteLength`・`Buffer.byteLength(文字列)` | 第15章 | Buffer か・Buffer のバイト数・文字列の UTF-8 のバイト数 |
| `new URLSearchParams(s)`・`keys()`・`set(名前, 値)` | 第20章 | クエリを読む・名前の一覧・値を置き換える |


[access-log.mjs](access-log.mjs) の `accessLog({ write, now })` を、応答が終わったら1回だけ `write(entry)` を呼ぶミドルウェアにしてください。今のひな形は、リクエストが来た時点で書いているので、ステータスがいつも 200 です。

- `entry` は `{ method, path, status, ms, bytes, id }`
  - `path` は `req.originalUrl`（`app.use('/api', …)` の中でも、元の URL）
  - `status` は応答のステータス。客が先に切ったなら `'aborted'`
  - `ms` は、ミドルウェアが動いてから応答が終わるまでのミリ秒（`now()` で測り、四捨五入）
  - `bytes` は、実際に送った本文のバイト数。`res.write` を何回かに分けても、Buffer でも、日本語でも正しく数える。HEAD は 0
  - `id` は `req.id`（前のミドルウェアが入れたもの）
- クエリの `token`・`password`・`secret`・`code`・`key` の値（名前は大文字・小文字を区別しないで、完全に同じものだけ）は `[redacted]` にする
- `path` が 200 文字より長ければ、200 文字で切って `…` を付ける

`write` に渡すものの例:

```js
{ method: 'GET', path: '/api/tasks?token=[redacted]&page=2', status: 200, ms: 3, bytes: 36, id: '…' }
```

| 段階 | 作るもの | 確かめるコマンド | 書く前の失敗 |
| --- | --- | --- | --- |
| 6-1 | `close` で書く、`status` | `node --test --test-name-pattern='^[12]\.' access-log.test.mjs` | 2 個すべて |
| 6-2 | `bytes`・HEAD・`aborted` | `node --test --test-name-pattern='^[345]\.' access-log.test.mjs` | 3 個のうち 2 個 |
| 6-3 | 秘密の値を隠す・長い path を切る | `node --test --test-name-pattern='^[67]\.' access-log.test.mjs` | 2 個すべて |

```sh
$ node --test access-log.test.mjs
```

ヒント1（使うもの）: 本文4.1節の `timing.mjs` と表（`res.once('close')`・`res.writableFinished`）、第22章4.4節（メソッドを包む: `const orig = res.write; res.write = function (...) { …; return orig.call(this, …) }`）、`Buffer.byteLength`・`Buffer.isBuffer`、`URLSearchParams`（第20章）、`Math.round`。

ヒント2（手順）:

1. 6-1: `const start = now()`。`res.once('close', () => write({ … }))` を登録してから `next()`。`status` は `res.writableFinished ? res.statusCode : 'aborted'`、`ms` は `Math.round(now() - start)`。
2. 6-2: `let bytes = 0`。`res.write` と `res.end` を包み、渡された本文（文字列なら `Buffer.byteLength(文字列)`、Buffer なら `byteLength`）を足してから、元の関数を `call(this, …)` で呼ぶ。`end()` は本文なしでも呼ばれるので、`undefined` は数えない。HEAD は 0 にする。
3. 6-3: `req.originalUrl` の `?` の後を `URLSearchParams` にし、名前を `toLowerCase()` して `token`・`password`・`secret`・`code`・`key` なら `set(名前, '[redacted]')`。`` `${パス}?${params}` `` に戻す。200 文字より長ければ `slice(0, 200)` に `…` を付ける。

ヒント3（骨組み）:

```js
export function accessLog({ write, now = () => performance.now() }) {
  return (req, res, next) => {
    const start = now();
    let bytes = 0;
    const count = (chunk) => {
      if (chunk === undefined || chunk === null || typeof chunk === 'function') return;
      bytes += Buffer.isBuffer(chunk) ? chunk.byteLength : Buffer.byteLength(String(chunk));
    };
    const { write: origWrite, end: origEnd } = res;
    res.write = function (chunk, encoding, cb) {
      count(chunk);
      return origWrite.call(this, chunk, encoding, cb);
    };
    res.end = function (chunk, encoding, cb) {
      /* ? 同じように */
    };
    res.once('close', () => {
      write({ method: req.method, path: /* ? 隠して切る */, status: /* ? */, ms: Math.round(now() - start), bytes: req.method === 'HEAD' ? 0 : bytes, id: req.id });
    });
    next();
  };
}
```

---

## 発展

### 問題7 Express の芯を作る

**目的**: Express の中心（登録した順のミドルウェアの列と `next`）を、自分で作ります。Express が何をしているかが分かります。

**作るもの**: [mini-express.mjs](mini-express.mjs) に、次の8個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `compileRoute(path)` | 関数 | `'/users/:id'` を、照らし合わせる正規表現とパラメータの名前（`{ re, names }`）にする | しない |
| `matchesPrefix(prefix, pathname)` | 関数 | `app.use('/admin', …)` の `prefix` が、パスにあてはまるか（`/admin` と `/admin/…` はよいが `/adminx` はだめ） | しない |
| `createMiniExpress()` | 関数 | `use`・`get` などで登録でき、`http.createServer` に渡せる `app` を返す | する |
| `app(req, res)` | 関数 | `createMiniExpress` が返す関数。リクエストごとに `next` を作って、列の最初から動かす | しない（関数の中に書く） |
| `done(err)` | 関数 | だれも応答しなかったとき（404）・だれもエラーを受け止めなかったとき（500）に、最後に応答する | しない（関数の中に書く） |
| `call(fn, err, nextFn)` | 関数 | 1つのミドルウェアを動かす。同期の `throw` も Promise の失敗も `next(err)` にする | しない（関数の中に書く） |
| `once(fn)` | 関数 | 同じ `next` を2回呼んでも、次は1回しか動かないようにする | しない（関数の中に書く） |
| `next(err)` | 関数 | 列の次の、あてはまるミドルウェア（エラーのときは引数が4つのもの）を探して動かす | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `createMiniExpress()` | なし | `app`（関数 `(req, res) => …`。**Promise ではない**）。`app.use`・`app.get` などを持つ | 投げない |
| `app.use([prefix,] fn, …)` | 文字列の `prefix`（省略すると `'/'`。最後の `/` は取る）、関数を1つ以上 | `app` | 関数が無い・関数でないものがあれば `TypeError` |
| `app.get(path, fn, …)` など | `/` で始まるパス、関数を1つ以上 | `app` | パスが `/` で始まらない、関数が無い・関数でないなら `TypeError` |
| `compileRoute(path)` | `'/users/:id'` | `{ re: /^\/users\/([^\/]+)$/, names: ['id'] }`。ふつうの文字の `.` などは、正規表現の記号としてでなく、文字として扱う（`replace(/[.*+?^${}()\|[\]\\]/g, '\\$&')`） | 投げない |
| `matchesPrefix(prefix, pathname)` | `prefix`、パス | `true`・`false`（`prefix` が `'/'` ならいつも `true`） | 投げない |
| `call(fn, err, nextFn)` | 動かす関数、エラー（無ければ `undefined`）、次へ進む関数 | 何も返さない。`err` が無ければ `fn(req, res, nextFn)`、あれば `fn(err, req, res, nextFn)`。戻り値が Promise なら、失敗したら `nextFn(エラー)`（`undefined` で失敗したら `new Error('reject')`） | 投げない（`throw` も `nextFn(e)` にする） |
| `once(fn)`・`next(err)`・`done(err)` | 上の表のとおり | 何も返さない | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `fn.length` | 本文2節 | 関数の引数の数。4つならエラーハンドラ |
| `new RegExp(文字列)`・`re.exec(s)` | 第11章10節 | 文字列から正規表現を作る・あてはまれば `[全体, グループ1, …]`、だめなら `null` |
| `decodeURIComponent` | 第18章 | `%xx` を戻す。壊れていれば `URIError`（このときは `status: 400` のエラーで `next(err)`） |
| `Object.fromEntries([[k, v], …])` | 第11章 | 組の配列からオブジェクト |
| 第18章 問題8 の `compose` | 第4部 | 番号で「次」を数える考え方。ここでは `next` は Promise を返さない |


Express の中心は、「登録した順に並んだミドルウェアの列」と、「次へ進む `next`」です。[mini-express.mjs](mini-express.mjs) の `createMiniExpress()` に、それを作ってください。第18章の `compose`（Koa 風）とは違い、Express の `next` は Promise を返しません。

- `app` は `(req, res)` を受け取る関数で、`http.createServer(app)` に渡せる
- `app.use(fn, …)`・`app.use('/prefix', fn, …)`・`app.get(path, fn, …)`（`post`・`put`・`patch`・`delete` も）。どれも `app` を返す
- 層（ミドルウェアとルート）を**登録した順に**試す。`next()` で次へ
- ルートは、メソッドとパスが合うときだけ。`:名前` は1つのセグメントで、`%xx` を戻して `req.params` に入れる。クエリはパスに含めない。HEAD は GET のルートで答える
- `use('/admin', …)` は `/admin` と `/admin/…` にあてはまり、`/adminx` にはあてはまらない。中では `req.url` から `/admin` を取り除き（`/admin` だけなら `/`）、`req.baseUrl` を `'/admin'` にする。次の層へ進むときは元に戻す
- `next(err)`（または、ハンドラの中の `throw`、async 関数の reject）の後は、**引数が4つの関数だけ**を順に動かす。エラーが無いときは、引数が4つの関数を飛ばす。エラーハンドラが `next()`（引数なし）を呼べば、ふつうの流れに戻る。ルートのハンドラはエラーを受け取らない
- `next('route')` は、そのルートの残りのハンドラを飛ばして、次の層へ
- 同じ `next` を2回呼んでも、次の層は1回しか動かない
- 応答の本文は `text/plain; charset=utf-8`。最後まで誰も応答せず、まだヘッダを送っていなければ 404 で `Cannot GET /パス`（クエリなし）。誰もエラーを受け止めなければ、`err.status` が 400〜599 ならそのステータス、それ以外は 500 で、本文は `Internal Server Error`（例外の文は見せない）。もう途中まで送っていたら `res.destroy()`

| 段階 | 作るもの | 確かめるコマンド | 書く前の失敗 |
| --- | --- | --- | --- |
| 7-1 | 層の列と `next`、404 | `node --test --test-name-pattern='^[123]\.' mini-express.test.mjs` | 3 個のうち 2 個 |
| 7-2 | ルート・HEAD・`use(パス)` | `node --test --test-name-pattern='^[4567]\.' mini-express.test.mjs` | 4 個すべて |
| 7-3 | エラーの流れ | `node --test --test-name-pattern='^([89]\|10\|11)\.' mini-express.test.mjs` | 4 個すべて |
| 7-4 | 途中で切る・`next('route')`・2回の `next` | `node --test --test-name-pattern='^1[234]\.' mini-express.test.mjs` | 3 個すべて |

```sh
$ node --test mini-express.test.mjs
```

できたら、本物の Express でも同じテストを動かしてみてください（`export const createMiniExpress = () => express();` だけのファイルを作り、`MODULE` に指定する）。執筆時点では 14 個中 11 個が通り、通らない3個は、最後の 404・500 の本文の形（Express は HTML）と、`err.status` の扱いの細かい違いだけです。

ヒント1（使うもの）: 本文8節の数行のコードと、3.1節の図、`fn.length`（関数の引数の数）、`new RegExp`（第3部 第11章10.7節）、`decodeURIComponent`、`try`/`catch`、`result?.then`。

ヒント2（手順）:

1. 7-1: `const layers = []`。`app.use(fn)` は `{ kind: 'use', prefix: '/', fn }` を足して `app` を返す。`app(req, res)` の中に `let index = 0` と `next(err)` を作り、`layers[index++]` を動かす。層が尽きたら `done(err)`（エラーが無ければ 404 の `Cannot GET /パス`）。
2. 7-2: `app.get(path, ...handlers)` は `{ kind: 'route', method: 'GET', re, names, handlers }` を足す。`'/users/:id'` を `/^\/users\/([^/]+)$/` にする小さな関数を作る。HEAD は `GET` として比べる。`use('/admin')` は、`/admin` か `/admin/` で始まるときだけ。中では `req.url`・`req.baseUrl` を書き換え、`next` の最初で元に戻す。
3. 7-3: `next(err)` のときは `fn.length === 4` の `use` だけを動かし、エラーが無いときは `fn.length === 4` を飛ばす。関数を呼ぶ所を `try` で包み、戻り値が Promise なら `.then(undefined, next)` を付ける。`done(err)` は `err.status` が 400〜599 ならそのステータス、それ以外は 500。
4. 7-4: `done(err)` で `res.headersSent` なら `res.destroy()`。ルートの中の複数のハンドラは、別の小さな `step` 関数で順に呼び、`'route'` が来たら外の `next()`。`next` を渡すときに「1回だけ動く」ように包む。

ヒント3（骨組み）:

```js
export function createMiniExpress() {
  const layers = [];
  function app(req, res) {
    const originalUrl = req.url;
    let index = 0;
    function done(err) { /* ? 404 か 500 */ }
    function next(err) {
      req.url = originalUrl;
      req.baseUrl = '';
      const layer = layers[index++];
      if (!layer) return done(err);
      if (layer.kind === 'use') {
        // ? 前置きが合わなければ next(err)
        const isErrorHandler = layer.fn.length === 4;
        if (err !== undefined && !isErrorHandler) return next(err);
        if (err === undefined && isErrorHandler) return next();
        // ? req.url・req.baseUrl を書き換えて、fn を呼ぶ（throw と reject は next へ）
      } else {
        // ? エラー中なら next(err)。メソッドとパスが合えば req.params を作って handlers を順に
      }
    }
    next();
  }
  app.use = (...args) => { /* ? */ return app; };
  return app;
}
```

### 問題8 express-session の設定と使い方のバグを直す

**目的**: express-session の設定と使い方のバグを、第22章で `withSession` を作ったときの注意と照らし合わせて見つけて直します。

**作るもの**: 直した [session-app.mjs](session-app.mjs)。模範解答は、直すときに補助の関数を2個足しています。名前を見ると直し方のヒントになってしまうので、一覧は模範解答で見てください。関数を足さずに直してもかまいません。

[session-app.mjs](session-app.mjs) は、買い物かご（ログインしなくても使える）とログインのある小さなアプリです。第22章で `withSession` を自分で作ったときに気をつけたことが、express-session の設定と使い方で、いくつも抜けています。

- `SESSION_SECRET`（32 文字以上）が無ければ、起動しない
- ログインもかごも使っていない客には、Cookie を送らない
- Cookie の名前は `sid`。`HttpOnly`・`SameSite=Lax` を付ける
- ログインしたら、セッションの ID を作り直す。ただし、かごの中身は残す。ログイン前の ID では、ログインした状態にならない
- ログアウトしたら、セッションを保存場所から消し、Cookie も消す。ログアウトの前の Cookie を送っても、ユーザーもかごも空になる

```sh
$ bash check-session.sh
```

| 確認 | 直す前 | 疑う所（本文6.3節の表） |
| --- | --- | --- |
| 1・2 | ✗ | `secret` を環境変数 `SESSION_SECRET` から読み、無い・32 文字より短いなら起動しない |
| 3 | ✗ | `saveUninitialized` |
| 4・6 | ✗ | `name`、`cookie.sameSite` |
| 7・8 | ✗・○ | ログインで `req.session.regenerate`。かごは先に取っておく |
| 12・13 | ✗ | ログアウトで `req.session.destroy` と `res.clearCookie('sid')` |

- 確認10は、確認4（Cookie の名前）を直すまでは、正しく確かめられません（名前が違うので、確認スクリプトが ID を取り出せない）。確認4を直した後で、もう一度見てください
- express-session の `regenerate` と `destroy` は、コールバックの API です。async 関数の中で使うなら Promise にします（第3部 第12章）

ヒント1（使うもの）: 本文6.3節の express-session の設定と表、第22章6.2・6.3節（ログインで ID を作り直す、ログアウトはサーバからも消す）、`promisify`（第3部 第12章）。

ヒント2（手順）:

1. 一番上で `const secret = process.env.SESSION_SECRET;` を読み、無い・32 文字より短いなら、メッセージを出して `process.exit(1)`（または例外）。
2. `session({ name: 'sid', secret, resave: false, saveUninitialized: false, cookie: { httpOnly: true, sameSite: 'lax' } })`。
3. ログイン: `const cart = req.session.cart;` を先に取っておき、`req.session.regenerate((err) => { … })` の中で `req.session.cart = cart; req.session.user = { name };` を入れてから応答する。
4. ログアウト: `req.session.destroy((err) => { … res.clearCookie('sid'); res.json({ ok: true }); })`。

ヒント3（骨組み）:

```js
app.post('/login', (req, res, next) => {
  // …名前とパスワードを確かめる
  const cart = req.session.cart;
  req.session.regenerate((err) => {
    if (err) return next(err);
    req.session.cart = cart;
    req.session.user = { name };
    res.json({ ok: true });
  });
});

app.post('/logout', (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    /* ? Cookie を消す */
    res.json({ ok: true });
  });
});
```

### 問題9 ミドルウェアの並べ方と書き方のバグを直す

**目的**: ミドルウェアの書き方と並べ方の7か所のバグを、確認スクリプトの `[NG]` を手がかりに見つけて直します。

**作るもの**: 直した [buggy-api.mjs](buggy-api.mjs)（ミドルウェアの書き方と順番を直す。関数は増やさない）

[buggy-api.mjs](buggy-api.mjs) は、タスクの API（`/api`）と管理用のページ（`/admin`）です。ルートの中身は正しいのですが、ミドルウェアの書き方と並べ方に、7か所のバグがあります（足りないものも1つ含みます）。

| 仕様 | |
| --- | --- |
| エラー | すべて JSON。どのルートにもないパスも 404 の JSON |
| `POST /api/tasks`、`DELETE /api/tasks/:id`、`/admin` の下すべて | `Authorization: Bearer dev-only-token` が無ければ 401。401 のときは、何も変えない |
| CORS | `http://localhost:5173` からだけ、Cookie つきで呼べる。それ以外のオリジンには `Access-Control-Allow-Origin` を付けない |
| アクセスログ | `LOG_FILE` のファイルに `メソッド URL ステータス` を1行ずつ。ステータスは実際に返したもの |

```sh
$ bash check-api.sh
```

| 確認 | 直す前 | 疑う所 |
| --- | --- | --- |
| 2・3 | ✗ | エラーハンドラの場所（本文3.2節） |
| 4 | ✗ | 404 の層があるか（本文3.2節） |
| 5 | ✗ | `express.json()` の場所（本文2.1節: 列は登録した順） |
| 8・9 | ✗ | 401 を返した後（本文5.2節の表の1行目） |
| 11 | ✗ | `admin` の Router の中の順番（本文7節） |
| 13・15 | ✗ | `cors` の設定（本文6.1節） |
| 16 | ✗ | ログを書く時機（本文4.1節） |

確認7・8を特によく見てください。「401 を返したのに、タスクが消えている」とは、どういうことでしょう。客には 401 が見えているので、ブラウザや curl で試すだけでは気づけません。

ヒント1（使うもの）: 上の表の「疑う所」の列、本文2.1節（列は登録した順）、3.2節（404 とエラーハンドラの場所）、4.1節（応答の後のログ）、5.2節（応答したら `return`）、6.1節（`cors` の `origin`）、7節（Router の中の順番）。

ヒント2（手順）:

1. `bash check-api.sh` で `[NG]` を見る。
2. `buggy-api.mjs` の `app.use` と Router の `use`・`get` を、上から順に紙に書き出す（「層の列」を自分の目で見る）。
3. 表の「疑う所」と見比べて、順番を入れ替える・`return` を足す・設定を直す・足りない層を足す。
4. 1つ直すたびに確認スクリプトを動かす。

ヒント3（骨組み）: 直した後の、層の並べ方の形です。

```js
app.use(cors({ origin: [/* ? */], credentials: true }));
app.use(logger);              // 中で res.once('close', …)
app.use(express.json());      // ルートより前
app.use('/api', apiRouter);
admin.use(requireAuth);       // admin の Router の最初
admin.get('/stats', …);
app.use('/admin', admin);
app.use((req, res) => res.status(404).json({ error: 'not_found' }));  // ルートの後
app.use((err, req, res, next) => { /* ? JSON にする */ });            // いちばん最後
```

