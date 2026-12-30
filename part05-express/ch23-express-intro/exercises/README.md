# 第23章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part05/ch23-express-intro/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part05/ch23-express-intro/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 | ポート |
| --- | --- | --- | --- | --- | --- |
| 1 | 基本 | パスパラメータとクエリを使える形にする | [params.mjs](params.mjs)、[params.test.mjs](params.test.mjs) | 3 | — |
| 2 | 基本 | あいさつを返す小さなアプリ | [greet-app.mjs](greet-app.mjs)、[greet-app.test.mjs](greet-app.test.mjs) | 2〜5 | 空いている番号 |
| 3 | 基本 | 404 とエラーを JSON にする | [error-handlers.mjs](error-handlers.mjs)、[error-handlers.test.mjs](error-handlers.test.mjs) | 8 | 空いている番号 |
| 4 | 基本 | Express が返すものを予想する（調べる問題） | [predict-express.mjs](predict-express.mjs) | 3〜5, 8 | 空いている番号 |
| 5 | 応用 | タスクの REST API を Express で書く | [tasks-app.mjs](tasks-app.mjs)、[tasks-app.test.mjs](tasks-app.test.mjs)、[tasks-store.mjs](tasks-store.mjs) | 3〜5, 8 | 空いている番号 |
| 6 | 応用 | Express に「405 と Allow」を足す `resource` | [resource.mjs](resource.mjs)、[resource.test.mjs](resource.test.mjs) | 3.3, 3.4 | 空いている番号 |
| 7 | 応用 | 第18章の Router と Express を比べる（調べる問題） | [compare-routers.mjs](compare-routers.mjs) | 3, 9 | 空いている番号 |
| 8 | 発展 | 第21章のテンプレートエンジンをビューエンジンにする | [engine.mjs](engine.mjs)、[engine.test.mjs](engine.test.mjs) | 7 | 空いている番号 |
| 9 | 発展 | メモのアプリのバグを直す | [buggy-notes.mjs](buggy-notes.mjs)、[check-notes.sh](check-notes.sh)、[public/](public/) | 3〜6, 8 | 9309 |

**発展**（8・9）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

- 問題1〜3・5・6・8: `○○.mjs` の「ここを書く」を埋め、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。最初は、問題1が 6 個すべて、問題2が 6 個すべて、問題3が 6 個中 5 個、問題5が 15 個中 13 個、問題6が 7 個中 6 個、問題8が 10 個中 6 個失敗します。
- 問題9は `bash check-notes.sh` で確かめます。最初は 24 個中 19 個失敗します。
- テストの多くは、アプリを空いているポート（`listen(0)`）で起動し、`fetch` で確かめて、最後に止めます。

---

## 基本

### 問題1 パスパラメータとクエリを使える形にする

**目的**: `req.params` と `req.query` の文字列を、使える形（正の整数・配列）にする部品を作ります。この部の API のルートで、id や絞り込みの値を読むときに使います。

**作るもの**: [params.mjs](params.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `parseId(text)` | 関数 | 正の整数の形の文字なら数を、そうでなければ `null` を返す | する |
| `toArray(value)` | 関数 | クエリの値を、いつも配列にする（無ければ `[]`、1つなら `[値]`） | する |

**関数の形**（どちらも **Promise ではない**。投げない）:

| 呼び方 | 受け取るもの | 返すもの |
| --- | --- | --- |
| `parseId(text)` | `req.params.id` の値（文字列。`undefined` などが来てもよい） | 数か `null` |
| `toArray(value)` | `req.query.tag` の値（`undefined`・文字列・文字列の配列） | 配列 |


`req.params` と `req.query` の値は、いつも文字列（クエリは文字列の配列のこともある）です（本文3節）。使える形にする2つの関数を、[params.mjs](params.mjs) に作ってください。

- **`parseId(text)`**: `'42'` のような「正の整数の形」なら数（`42`）にする。それ以外は `null`
  - `null` になるもの: `'0'`、`'042'`（先頭の 0）、`'-1'`、`'1.5'`、`''`、`' 1'`、`'abc'`、`'1e3'`、`'0x10'`、`undefined`、大きすぎて正確に表せない数
- **`toArray(value)`**: `req.query.tag` のような値を、いつも配列にする
  - `undefined` → `[]`、`'a'` → `['a']`、`['a', 'b']` → そのまま

| 呼び方 | 戻り値 | なぜ |
| --- | --- | --- |
| `parseId('42')` | `42` | 正の整数の形 |
| `parseId('042')`・`parseId('0')` | `null` | 先頭が 0 |
| `parseId('1e3')` | `null` | `Number('1e3')` は `1000` だが、形が違う |
| `parseId(' 1')` | `null` | `Number(' 1')` は `1` だが、空白がある |
| `parseId('9007199254740993')` | `null` | `Number.isSafeInteger` が `false`（正確に表せない） |
| `parseId(undefined)` | `null` | 文字列でない |
| `toArray(undefined)` | `[]` | |
| `toArray('a')` | `['a']` | |

```sh
$ node --test params.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 正規表現の `test`（第3部 第11章10.1節）、`Number`・`Number.isSafeInteger`（第18章）、`Array.isArray`（第22章7節）、本文3.2節の `routes.mjs` の `tags` の作り方。

ヒント2（手順）:

1. `parseId`: 文字列でない、または `/^[1-9][0-9]*$/`（「1〜9 で始まり、後は 0〜9 が続く」）に合わなければ `null`。
2. 合えば `Number(text)` にし、`Number.isSafeInteger` が `true` ならその数、`false` なら `null`。
3. `toArray`: `undefined` なら `[]`、配列ならそのまま、それ以外は `[value]`。

ヒント3（骨組み）:

```js
export function parseId(text) {
  if (typeof text !== 'string' || !/* ? 形の正規表現 */.test(text)) return null;
  const id = Number(text);
  return /* ? */ ? id : null;
}

export function toArray(value) {
  if (value === undefined) return [];
  return /* ? */;
}
```

### 問題2 あいさつを返す小さなアプリ

**目的**: Express で、ルート・クエリ・JSON のボディを使う小さなアプリを作ります。第4部で自分で書いたことを、Express ではどう書くかを確かめます。

**作るもの**: [greet-app.mjs](greet-app.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createGreetApp()` | 関数 | ルートを登録した `app` を返す（`listen` は呼ばない） | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `createGreetApp()` | なし | Express の `app`（**Promise ではない**） | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `express()`・`app.disable('x-powered-by')` | 本文2・4節 | アプリを作る・`X-Powered-By` を付けない |
| `app.get(パス, (req, res) => …)`・`app.post(パス, ミドルウェア, ハンドラ)` | 本文3節 | ルートを登録する。間にミドルウェアを挟める |
| `req.query.name` | 本文3.2節 | クエリの値。無ければ `undefined`、2つあれば**配列**（`typeof name !== 'string'` で、両方を断れる） |
| `express.json()`・`req.body` | 本文5節 | JSON のボディを読んで `req.body` に入れる。Content-Type が JSON でなければ**何もしない**（`req.body` は `undefined`） |
| `req.is('application/json')` | 本文5節 | Content-Type が JSON か（違えば `false`） |
| `res.status(400).json(値)`・`return res…` | 本文4節 | ステータスを決めて JSON を返す。`return` を付けて、後ろの処理に進まない |


[greet-app.mjs](greet-app.mjs) の `createGreetApp()` に、次のルートを作ってください。`app.listen` は呼ばず、`app` を返します（テストが起動します）。

| リクエスト | 返すもの |
| --- | --- |
| `GET /greet?name=alice` | 200 と `{ "message": "こんにちは、aliceさん" }`。`name` の前後の空白は取る |
| `GET /greet`（`name` が無い・空白だけ・2つある） | 400 と `{ "error": "…" }`（文は自由） |
| `POST /echo`（JSON） | 200 と `{ "received": 送られた JSON }` |
| `POST /echo`（JSON でない） | 415 と `{ "error": "…" }` |

- `X-Powered-By` を付けない

| リクエスト | 期待 |
| --- | --- |
| `GET /greet?name=%20alice%20` | 200 `{"message":"こんにちは、aliceさん"}` |
| `GET /greet?name=`・`?name=%20` | 400 |
| `GET /greet?name=a&name=b` | 400（`req.query.name` が配列） |
| `POST /echo`、`Content-Type: application/json`、`{"a":[1,2]}` | 200 `{"received":{"a":[1,2]}}` |
| `POST /echo`、`Content-Type: text/plain` | 415 |

```sh
$ node --test greet-app.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文2.1節（`express()`・`app.get`・`app.disable`）、3.2節（`req.query` は配列のこともある）、5.1節の表（`express.json()`・`req.is`）。

ヒント2（手順）:

1. `const app = express(); app.disable('x-powered-by');`
2. `GET /greet`: `req.query.name` が文字列でない（無い・配列）か、`trim()` すると空なら 400。そうでなければ `trim()` した名前であいさつ。
3. `POST /echo`: `app.post('/echo', express.json(), (req, res) => …)` のように、ルートの間に `express.json()` をはさむ。中で `req.is('application/json')` でなければ 415、そうなら `{ received: req.body }`。
4. 最後に `return app`（`listen` しない）。

ヒント3（骨組み）:

```js
export function createGreetApp() {
  const app = express();
  app.disable('x-powered-by');
  app.get('/greet', (req, res) => {
    const name = req.query.name;
    if (typeof name !== 'string' || /* ? */) {
      return res.status(400).json({ error: 'name を1つ指定してください' });
    }
    res.json({ message: /* ? */ });
  });
  app.post('/echo', express.json(), (req, res) => {
    if (/* ? */) return res.status(415).json({ error: 'JSON で送ってください' });
    res.json({ received: req.body });
  });
  return app;
}
```

### 問題3 404 とエラーを JSON にする

**目的**: 404 と、思わぬエラーを JSON で返す2つのミドルウェアを関数にします。この部のアプリは、最後にこの2つを付けます。

**作るもの**: [error-handlers.mjs](error-handlers.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `notFound(req, res)` | 関数 | どのルートにも合わなかったときに、404 の JSON を返すミドルウェア | する |
| `errorHandler(err, req, res, next)` | 関数 | エラーを受け取り、JSON の応答にするミドルウェア（応答を送り始めていたら `next(err)` に任せる） | する |

**関数の形**（どちらも **Promise ではない**。何も返さず、`res` に返事を書く）:

| 呼び方 | 受け取るもの | うまくいかないとき |
| --- | --- | --- |
| `notFound(req, res)` | `req`・`res` | 投げない |
| `errorHandler(err, req, res, next)` | エラー、`req`・`res`、`next`（**引数が4つ**のものを、Express はエラーハンドラだと見分ける。`next` を使わなくても書く） | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `req.method`・`req.path` | 本文3節 | メソッド・クエリを除いたパス |
| `res.headersSent` | 第17章5節 | もうヘッダを送ったか |
| `値 ?? 値2 ?? 500` | 第11章 | 左から順に、`null`・`undefined` でない最初のもの |


本文8節の2つのミドルウェアを、関数にして [error-handlers.mjs](error-handlers.mjs) に作ってください。テストが小さなアプリに組み込んで確かめます。

- **`notFound(req, res)`**: 404 と `{ "error": "not_found", "message": "GET /nothing はありません" }`（メソッドとパス。クエリは入れない）
- **`errorHandler(err, req, res, next)`**:
  - ステータスは `err.status` か `err.statusCode`。無ければ 500
  - 500 番台なら `console.error(err)` でサーバのログに書き（`res.headersSent` のときも、先に書く）、`{ "error": "internal", "message": "サーバのエラーです" }` を返す（例外の文は客に見せない）
  - 400 番台なら `{ "error": "error", "message": err.message }`
  - 途中まで送ってしまった後（`res.headersSent`）なら `next(err)` で Express に任せる

```sh
$ node --test error-handlers.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文8.2節の `errors.mjs` の2つの `app.use(…)` と、その後ろの表。

ヒント2（手順）:

1. `notFound`: `res.status(404).json(…)`。`message` は `` `${req.method} ${req.path} はありません` ``（`req.path` にはクエリが入らない）。
2. `errorHandler`: `const status = err.status ?? err.statusCode ?? 500;`
3. 500 以上なら `console.error(err)`。
4. `res.headersSent` なら `return next(err)`。
5. 500 以上なら決まった文、それ以外は `err.message` を JSON で返す。

壊れた JSON は、`express.json()` が `status: 400` の付いたエラーを渡すので、何もしなくても 400 の JSON になります。エラーハンドラは、使わなくても `next` を書いて、引数を4つにします。

ヒント3（骨組み）:

```js
export function errorHandler(err, req, res, next) {
  const status = /* ? */;
  if (status >= 500) console.error(err);
  if (res.headersSent) return next(err);
  res.status(status).json({
    error: status >= 500 ? 'internal' : 'error',
    message: /* ? */,
  });
}
```

### 問題4 Express が返すものを予想する（調べる問題）

**目的**: Express が、ルート・メソッド・`res.send` の使い方の違いで何を返すかを、実行する前に予想します。

**作るもの**: 14個のリクエストのステータスコードと本文の予想と、外れたものの理由

[predict-express.mjs](predict-express.mjs) には、小さなアプリと 14 個のリクエストがあります。**実行する前に**、それぞれの「ステータスコード」と「本文」を予想して書き出してから、`node predict-express.mjs` で確かめてください。

特に、次のものは理由を説明してください。

- 2番: `/items/new` のルートを書いたのに、なぜそれが選ばれないのか。どう直すか
- 3番と4番: 第18章の Router なら、それぞれ何を返したか（308 と 405）。Express が違うのは、良いことか悪いことか
- 8番: 本文は JSON の形なのに、`got` が `null` になるのはなぜか。API を使う側からすると、何が困るか
- 10番: `res.send(201)` で何が起きたか。本当は何と書きたかったのか
- 12番: `async` 関数の中で `throw` したのに、サーバが落ちずに 409 になったのは誰のおかげか。Express 4 だったらどうなったか

ヒント1（使うもの）: 本文3.1・3.4節（ルートの順番）、3.3節の表（Express が既定でしないこと）、4.1節（`res.send(数)`）、5.1節の表（Content-Type が違うとき）、8.1節の表（async の中の例外）。

ヒント2（手順）: 1つずつ、「どのルートに合うか（登録の順）→ ボディは読まれるか → 何を返すか → 例外ならエラーハンドラへ」の順に追って、ステータスと本文を書きます。2番は `/items/:id` と `/items/new` のどちらが先に登録されているかを見ます。

---

## 応用

### 問題5 タスクの REST API を Express で書く

**目的**: タスクの REST API を Express で書きます。入力の確かめとエラーの JSON をそろえる形は、第25章と成果物で育てていきます。

**作るもの**: [tasks-app.mjs](tasks-app.mjs)（`tasks-store.mjs` は完成しているので変えない）に、次の6個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `class ApiError` | クラス | 400 番台のエラー。ステータス・エラーの名前・客に見せてよいメッセージを持つ（第17章の `HttpError` と同じ考え方） | しない |
| `parseId(text)` | 関数 | `:id` が正の整数の形かを確かめて数にする。違えば 400 の `ApiError` を投げる | しない |
| `checkTitle(title)` | 関数 | `title` を確かめ、だめならエラーの文を、よければ `null` を返す（前後の空白を除いてから数える） | しない |
| `requireObject(body)` | 関数 | ボディが JSON のオブジェクトか（配列・`null`・文字列でないか）を確かめ、違えば 422 の `ApiError` を投げる | しない |
| `requireJson(req, res, next)` | 関数 | ボディを送るリクエストの `Content-Type` が JSON でなければ、415 の `ApiError` にするミドルウェア（`express.json()` は違うと何もしないため） | しない |
| `createTasksApp({ store })` | 関数 | API のルートとエラーの処理を登録した `app` を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `createTasksApp({ store })` | `createTaskStore()` が作ったもの | Express の `app`（**Promise ではない**） | 投げない |
| `new ApiError(status, error, message)` | ステータス、エラーの種類（`'bad_request'` など）、客に見せる文 | `Error` の仲間。`err.status`・`err.error`・`err.message` を持つ | — |
| `parseId(text)` | `req.params.id` | 数（1〜9 桁。それより長いものは 400 にしてよい） | 形が違えば `ApiError(400, 'bad_request', …)` を投げる |
| `checkTitle(title)` | 何でも | 間違いの文か `null`（投げない） | — |
| `requireObject(body)` | `req.body` | 何も返さない | オブジェクトでなければ `ApiError(422, 'validation', …)` を投げる |
| `requireJson(req, res, next)` | ミドルウェアの引数 | 何も返さない。JSON なら `next()`、違えば `next(new ApiError(415, 'unsupported_media_type', …))` | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか（呼び方と返すもの） |
| --- | --- | --- |
| `store.list({ done })`・`store.list()` | `tasks-store.mjs`（完成しています） | タスクの配列（`done` が `true`・`false` なら絞る）。どれも **Promise ではない** |
| `store.get(id)` | 同じ | タスクか `null` |
| `store.create({ title })` | 同じ | 作ったタスク（`id` が付く） |
| `store.update(id, { title?, done? })` | 同じ | 変えた後のタスクか、無ければ `null` |
| `store.remove(id)` | 同じ | 消せれば `true`、無ければ `false` |
| 問題1の `parseId`、問題3の `notFound`・`errorHandler` | 問題1・3 | 同じ考え方。この問題では、エラーの種類を変えて書き直す |
| ルートの中の `throw` | 本文8節 | Express 5 は、ルートの中で投げたエラー（async の失敗も）を、エラーハンドラに届ける |
| Express が付けるエラーの `err.status` | 本文5・8節 | `express.json()` の壊れた JSON は 400、大きすぎれば 413、壊れた `%xx` のパスは 400。`err.expose` が `true` なら、`err.message` は客に見せてよい |
| `res.status(201).location(パス).json(値)`・`res.sendStatus(204)` | 本文4節 | `Location` を付けて返す・本文なしで返す |


[tasks-app.mjs](tasks-app.mjs) の `createTasksApp({ store })` に、次の API を作ってください。データは引数の `store`（[tasks-store.mjs](tasks-store.mjs) の `createTaskStore()` が作るもの）に保存します。アプリの中で `createTaskStore()` を呼ばないでください（テストのたびに、新しい `store` を渡せるようにするため。第26章で「依存を外から渡す」理由として詳しく扱います）。

| リクエスト | 成功 | 失敗 |
| --- | --- | --- |
| `GET /api/tasks` | 200 と配列。`?done=true`・`?done=false` で絞り込む | `done` がそれ以外（空・2つ・`yes` など）なら 400 |
| `GET /api/tasks/:id` | 200 とタスク | 無ければ 404。`id` が正の整数の形（`1`〜、先頭に `0` なし）でなければ 400 |
| `POST /api/tasks` | 201、`Location: /api/tasks/新しい id`、作ったタスク。`title` の前後の空白は取る | Content-Type が JSON でなければ 415。JSON が壊れていれば 400。`title` が無い・文字列でない・空白だけ・101 文字以上、ボディがオブジェクトでないなら 422 |
| `PATCH /api/tasks/:id` | 200 と変えた後のタスク。`title`・`done` のどちらか、または両方 | 無ければ 404。`done` が真偽値でない、`title` が正しくない、知らない項目があるなら 422（何も変えない） |
| `DELETE /api/tasks/:id` | 204（本文なし） | 無ければ 404 |
| それ以外 | — | 404 |

- エラーハンドラ（引数4つ）は、`ApiError` ならそのステータスと種類で返す。Express・`express.json()` が付けた `err.status`（か `err.statusCode`）が 400 番台なら、413 は `payload_too_large`、ほかは `bad_request`。それ以外は 500 の `internal`
- `PATCH` は、`id` の形 → ボディがオブジェクトか → 知らない項目 → `title` → `done` の順に確かめ、最後に `store.update` で探す（無ければ 404）。`{}` なら何も変えずに 200
- エラーはすべて JSON の `{ "error": 種類, "message": 説明 }` で返す。種類は `bad_request`（400）、`not_found`（404）、`unsupported_media_type`（415）、`validation`（422）、`payload_too_large`（413）、`internal`（500）
- ボディは 100kb まで（`express.json()` の既定）。超えたら 413
- ルートの中で予想していない例外が起きたら 500。本文には例外の文を入れず、`console.error` に書く
- `X-Powered-By` を付けない

エラーの例（`message` の文は自由です。テストは `error` とステータスを確かめます）:

| リクエスト | ステータス | `error` |
| --- | --- | --- |
| `GET /api/tasks?done=yes` | 400 | `bad_request` |
| `GET /api/tasks/abc`・`/api/tasks/01` | 400 | `bad_request` |
| `GET /api/tasks/99` | 404 | `not_found` |
| `POST /api/tasks`、`Content-Type: text/plain` | 415 | `unsupported_media_type` |
| `POST /api/tasks`、`{"title":` | 400 | `bad_request` |
| `POST /api/tasks`、`{"title":"   "}`・`[1]` | 422 | `validation` |
| `PATCH /api/tasks/1`、`{"done":"yes"}`・`{"titel":"x"}` | 422 | `validation` |
| `GET /api/tasks/%E0%A4%A` | 400 | `bad_request` |
| 101kb の JSON | 413 | `payload_too_large` |

テストの名前の頭の番号で、段階ごとに確かめられます。

| 段階 | 作るもの | 確かめるコマンド | 書く前の失敗 |
| --- | --- | --- | --- |
| 5-1 | 読む（一覧・1件）、404 と 400、エラーハンドラ | `node --test --test-name-pattern='^(1\|2\|3\|4\|11\|12)\.' tasks-app.test.mjs` | 6 個のうち 5 個 |
| 5-2 | 作る（415・400・422・413） | `node --test --test-name-pattern='^(5\|6\|7\|13)\.' tasks-app.test.mjs` | 4 個すべて |
| 5-3 | 変える・消す | `node --test --test-name-pattern='^(8\|9\|10)\.' tasks-app.test.mjs` | 3 個すべて |
| 5-4 | `X-Powered-By`・500 | `node --test --test-name-pattern='^(14\|15)\.' tasks-app.test.mjs` | 2 個のうち 1 個 |

`|` は「または」、`\.` は「`.` という文字」です（第3部 第11章10節）。

```sh
$ node --test tasks-app.test.mjs
```

ヒント1（使うもの）: 問題1の `parseId`、問題3の `notFound`・`errorHandler`、本文5.1節の表（`express.json()`・`req.is`）、`Object.keys`・`Object.hasOwn`、第17章の `HttpError` の考え方（「見せてよいエラー」のクラス）。

ヒント2（手順）:

1. `class ApiError extends Error` を作り、`status`・`error`（種類）を持たせる。ルートの中では、失敗を `throw new ApiError(404, 'not_found', '…')` で投げる。
2. `app.use(express.json())` をルートより前に置く。
3. 5-1: `GET /api/tasks`（`done` は `undefined`・`'true'`・`'false'` 以外は 400）、`GET /api/tasks/:id`（id の形が違えば 400、無ければ 404）。最後に 404 の `app.use` と、エラーハンドラを置く。
4. エラーハンドラ: `ApiError` ならその `status` と `error`。そうでなく `err.status` が 400 番台なら（`express.json()` の 400・413、壊れた `%xx` の 400）、413 は `payload_too_large`、それ以外は `bad_request`。それ以外は `console.error` して 500 の `internal`。
5. 5-2: `POST` は、Content-Type が JSON でなければ 415 → ボディがオブジェクトでなければ 422 → `title` を確かめて 422 → `store.create` → 201 と `Location`。
6. 5-3: `PATCH` は、知らない項目があれば 422、`title`・`done` をそれぞれ確かめて `changes` に入れ、`store.update`（`null` なら 404）。`DELETE` は `store.remove` が `false` なら 404、成功は `res.sendStatus(204)`。

ヒント3（骨組み）:

```js
class ApiError extends Error {
  constructor(status, error, message) {
    super(message);
    this.status = status;
    this.error = error;
  }
}

// ルートをすべて書いた後
app.use((req, res) => res.status(404).json({ error: 'not_found', message: `${req.method} ${req.path} はありません` }));
app.use((err, req, res, next) => {
  if (err instanceof ApiError) return res.status(err.status).json({ error: err.error, message: err.message });
  const status = err.status ?? err.statusCode;
  if (status >= 400 && status < 500) {
    return res.status(status).json({ error: /* ? 413 なら payload_too_large */, message: 'リクエストが正しくありません' });
  }
  console.error(err);
  res.status(500).json({ error: 'internal', message: 'サーバのエラーです' });
});
```

### 問題6 Express に「405 と Allow」を足す

**目的**: Express に、メソッドが違うときの「405 と `Allow`」を足す部品を作ります。第18章の Router でしていたことを、Express に足す練習です。

**作るもの**: [resource.mjs](resource.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `resource(app, path, handlers)` | 関数 | `{ get, post, … }` のハンドラを `path` に登録し、ほかのメソッドには 405 と `Allow` を返す（OPTIONS は 204） | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `resource(app, path, handlers)` | `app` か `express.Router()`、パス、`{ get, post, … }`（値は関数か関数の配列） | `app.route(path)` の結果（**Promise ではない**） | 名前が知らない・関数でない（空の配列も）・1つも無い、なら `TypeError` を投げる（文は自由） |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `app.route(path)`・`route.get(h)`・`route.all(h)` | 本文3.3節 | 同じパスにメソッドごとのハンドラを付ける。`route.all` は、それまでに答えなかった、残り全部のメソッドを受ける。HEAD は、`get` があれば `get` が先に答える |
| `res.set('Allow', …)`・`res.sendStatus(204)` | 本文4節 | ヘッダを付ける・本文なしで返す |
| 第18章 問題6 の Allow の作り方 | 第4部 | メソッドを `Set` に入れ、GET があれば HEAD、いつも OPTIONS を足して、決まった順に並べる |


Express は、パスにあてはまるルートがあってもメソッドが違えば 404 を返します（本文 3.3 節）。第18章の Router のように 405 を返す部品 `resource(app, path, handlers)` を、[resource.mjs](resource.mjs) に作ってください。

```js
resource(app, '/api/tasks/:id', {
  get: showTask,
  patch: [checkOwner, updateTask], // 配列なら、順に動くミドルウェアとハンドラ
  delete: deleteTask,
});
```

- `handlers` の名前は `get`・`post`・`put`・`patch`・`delete` だけ。知らない名前（`gett` など）、関数でないもの、1つも無いときは、**登録の時点で** `TypeError`
- 登録していないメソッドには、405 と JSON `{ "error": "method_not_allowed", "message": … }`、`Allow` ヘッダ
- `Allow` の順番は `GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS`。`get` があれば `HEAD` も入れる。`OPTIONS` は必ず入れる
- `OPTIONS` には 204 と `Allow`（本文なし）
- `HEAD` は `get` のハンドラで答える。`get` が無ければ 405
- `app` の代わりに `express.Router()` を渡しても動く

| 登録したもの | リクエスト | 期待 |
| --- | --- | --- |
| `{ get, patch, delete }` | `PUT` | 405、`Allow: GET, HEAD, PATCH, DELETE, OPTIONS` |
| 同上 | `OPTIONS` | 204、同じ `Allow`、本文なし |
| 同上 | `HEAD` | 200（`get` が答える） |
| `{ post }` | `GET`・`HEAD` | 405、`Allow: POST, OPTIONS` |
| `{ gett: h }`・`{ get: 'x' }`・`{}` | （登録したとき） | `TypeError` |

```sh
$ node --test resource.test.mjs
```

ヒント1（使うもの）: 本文3.4節の `app.route(path)`、`app.route(path).all(handler)`（同じパスの、ほかのハンドラが答えなかったリクエストが届く）、`Object.entries`・`Set`・`filter`・`join`、`res.set`・`res.sendStatus`。

ヒント2（手順）:

1. `Object.entries(handlers)` で回し、名前が `get`・`post`・`put`・`patch`・`delete` のどれでもない、関数（か関数の配列）でない、1つも無いなら、すぐ `TypeError` を投げる。
2. `Allow` を、登録の時点で1回だけ作る: 名前を大文字にした `Set` に、`GET` があれば `HEAD`、いつも `OPTIONS` を足し、`ORDER` の順に `filter` して `', '` でつなぐ。
3. `const route = app.route(path)` に、`route[method](handler)` で登録する（`route.get(…)` と同じ）。
4. 最後に `route.all((req, res) => …)`: `Allow` を付け、`OPTIONS` なら 204、それ以外は 405 の JSON。`HEAD` は、`get` があれば Express が `get` のハンドラで先に答えるので、ここには来ません。

ヒント3（骨組み）:

```js
export function resource(app, path, handlers) {
  const entries = Object.entries(handlers);
  // ? 名前とハンドラを確かめ、だめなら TypeError
  const methods = new Set(entries.map(([m]) => m.toUpperCase()));
  if (methods.has('GET')) methods.add('HEAD');
  methods.add('OPTIONS');
  const allow = ORDER.filter((m) => methods.has(m)).join(', ');
  const route = app.route(path);
  for (const [method, handler] of entries) route[method](handler);
  route.all((req, res) => {
    res.set('Allow', allow);
    if (req.method === 'OPTIONS') return /* ? */;
    res.status(405).json({ error: 'method_not_allowed', message: `${req.method} は使えません` });
  });
  return route;
}
```

### 問題7 第18章の Router と Express を比べる（調べる問題）

**目的**: 第18章の自作の Router と Express に同じリクエストを送り、結果の違いを確かめます。

**作るもの**: 問いの答え（違いと、その理由）

[compare-routers.mjs](compare-routers.mjs) は、同じルートを第18章の Router と Express に登録し、同じ 12 個のリクエストを送って結果を並べます。

```sh
$ node compare-routers.mjs
$ STRICT=1 node compare-routers.mjs
```

1. `*`（ステータスが違う）と `~`（同じステータスで、選ばれたルートが違う）の付いた行について、なぜ違うのかを、本文の節を参照しながら説明してください
2. `GET /tasks/me` は、どちらが「正しい」ですか。Express で `me` を選ばせるには、どう書き換えますか。第18章の Router で、登録の順番を変えたら結果は変わりますか
3. `STRICT=1` で、変わった行と変わらない行を確かめてください。API を作るなら、どちらの設定にしますか。理由も書いてください（ブラウザで開く HTML のページなら、どうですか）
4. Express の既定の 404・400 は HTML です。API を作るときに、それで困ることを2つ挙げてください

ヒント1（使うもの）: 本文3.3節の表、3.4節（登録の順番）、第18章の Router の決まり（405・308・具体的なものが先）。

ヒント2（手順）: `*` と `~` の付いた行ごとに、「第18章の Router はどの決まりでその結果にしたか」「Express はどの決まりでその結果にしたか」を、本文の表の行と結びつけて書きます。`STRICT=1` は `app.set('strict routing', true)` と `app.set('case sensitive routing', true)` にするので、最後の `/` と大文字の行だけが変わるはずです。

---

## 発展

### 問題8 第21章のテンプレートエンジンをビューエンジンにする

**目的**: 第21章で作ったテンプレートエンジンを、Express の `res.render` から使えるビューエンジンにし、読んだテンプレートを覚えて使い回します。

**作るもの**: [engine.mjs](engine.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createEngine({ readFile = fs.readFile } = {})` | 関数 | Express の `app.engine` に渡せる関数（覚えたテンプレートを消す仕組みを含む）を返す | する |
| `load(file, useCache)` | 関数 | `createEngine` の中で、テンプレートを読んで `compile` した関数を返す。`useCache` なら覚えたものを使う | しない（関数の中に書く） |
| `compileFile(file)` | 関数 | `createEngine` の中で、ファイルを読んで `compile` する（読めなかったエラーはそのまま投げる） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `createEngine({ readFile })` | ファイルを読む関数（`readFile(file, 'utf8')` で **Promise**、`await` すると文字列） | ビューエンジンの関数（**`createEngine` 自身は Promise ではない**） | 投げない |
| 返した関数 `(filePath, options, callback)` | テンプレートの絶対パス、`res.render` に渡した値と Express が混ぜた値、終わったら呼ぶ関数 | **async** でよい。成功なら `callback(null, HTML の文字列)`、失敗なら `callback(err)` を、どちらか1回だけ呼ぶ | 投げない（失敗は `callback(err)` で渡す） |
| `load(file, useCache)` | パス、覚えるか | **Promise**（`await` すると、`compile` が返した関数） | Promise が失敗する: 読めない、`TemplateError` |
| `compileFile(file)` | パス | **Promise**（同じ） | 同じ |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `compile(source)` | 第21章 問題7（`../../lib/template.mjs`。もう import してあります） | テンプレートの文字から「データを受け取って文字を返す関数」を作る。誤りは `TemplateError`（`err.message` を書き換えてから投げ直せる） |
| `options.cache` | 本文7節 | `view cache` が有効なら `true` |
| `Map` に **Promise** を入れて覚える | 第12章 | 読み終わる前に2回目が来ても、同じ Promise を `await` するので、読むのは1回。失敗したら `p.catch(() => cache.delete(file))` で消す |
| `path.dirname`・`path.resolve`・`path.relative`・`path.basename` | 第15章・第19章 | フォルダ・絶対パス・外を指すか（`..` で始まる・絶対パス・`''`）・ファイル名 |


本文 7節の [../samples/view-engine-demo.mjs](../samples/view-engine-demo.mjs) は、リクエストのたびにファイルを読んで `compile` していました。これを、[engine.mjs](engine.mjs) の `createEngine({ readFile })` が返すビューエンジンとして、次のことができるようにしてください。

- `app.set('view cache', true)` のとき（Express は `NODE_ENV=production` で自動的にそうする）、同じファイルは1回だけ読んで `compile` し、次からは覚えたものを使う。同時に3つのリクエストが来ても、読むのは1回
- `view cache` が無効なら、毎回読む（開発中は、テンプレートを書き換えるとすぐ反映されてほしい）
- Express が値に混ぜてくる `settings`（`app.set` の値すべて）・`_locals`・`cache` と、`layout` は、テンプレートから見えないようにする（残りの値だけを新しいオブジェクトに入れて渡す）
- 値の `layout` に `'base.html'` のようなファイル名があれば、ページを作った後、それを `body` としてレイアウトに入れる（レイアウトには、同じ値に `body` を足したものを渡す。レイアウトも、ページと同じようにキャッシュする）。レイアウトは `{{ body | raw }}` と書いて入れる。レイアウトは、テンプレートと同じフォルダの中のファイルだけ（外を指したらエラー）
- `compile` の書き方の誤り（`TemplateError`）は、メッセージの先頭に `ファイル名: `（`path.basename`）を付けて、`callback(err)` で Express に渡す。誤りのあるファイルはキャッシュに残さない（直せば、次のリクエストから使える）
- `readFile` は、テストで数えるために差し替えられるようにしてある。必ずこれを使って読む

| 段階 | 作るもの | 確かめるコマンド | 書く前の失敗 |
| --- | --- | --- | --- |
| 8-1 | `settings` などを渡さない | `node --test --test-name-pattern='^[123]\.' engine.test.mjs` | 3 個のうち 1 個 |
| 8-2 | キャッシュ | `node --test --test-name-pattern='^[456]\.' engine.test.mjs` | 3 個のうち 2 個 |
| 8-3 | レイアウト | `node --test --test-name-pattern='^[78]\.' engine.test.mjs` | 2 個すべて |
| 8-4 | エラーにファイル名、失敗はキャッシュしない | `node --test --test-name-pattern='^(9\|10)\.' engine.test.mjs` | 2 個のうち 1 個 |

```sh
$ node --test engine.test.mjs
```

考えてみてください: `settings` を見せると、どんな値が HTML に出てしまう可能性があるか（`app.set` で何を入れることがあるか）。

ヒント1（使うもの）: 本文7節の `view-engine-demo.mjs` と表、`Map`（第22章4節の表）、`Object.entries`・`Set`、`path.dirname`・`path.resolve`・`path.relative`・`path.isAbsolute`（第19章の表）、`path.basename`。

ヒント2（手順）:

1. 8-1: 渡された `options` から、`settings`・`_locals`・`cache`・`layout` を除いたオブジェクト `data` を作り、それを `compile(source)(data)` に渡す。
2. 8-2: `const cache = new Map()`（ファイルのパス → `compile` の結果の **Promise**）。`options.cache` が真なら、Map に無いときだけ読んで `compile` し、その Promise を入れる。Promise を入れておくと、同時に3つ来ても、2つ目と3つ目は同じ Promise を待つので、読むのは1回です。
3. 8-3: `options.layout` があれば、`path.resolve(テンプレートのフォルダ, layout)` を作り、`path.relative` でフォルダの外（`..` で始まる・絶対パス・空）なら例外。レイアウトを同じように読み、`{ ...data, body: ページ }` を渡す。
4. 8-4: `compile` の例外は `err.message` の頭に `` `${path.basename(file)}: ` `` を付けて投げ直す。キャッシュに入れた Promise が失敗したら、`p.catch(() => cache.delete(file))` で消す。
5. 全体を `try` で包み、例外は `callback(err)` で渡す。

ヒント3（骨組み）:

```js
export function createEngine({ readFile = fs.readFile } = {}) {
  const cache = new Map();
  async function compileFile(file) {
    const source = await readFile(file, 'utf8');
    try {
      return compile(source);
    } catch (err) {
      err.message = /* ? ファイル名を頭に */;
      throw err;
    }
  }
  function load(file, useCache) {
    if (!useCache) return compileFile(file);
    if (!cache.has(file)) {
      const p = compileFile(file);
      cache.set(file, p);
      p.catch(() => /* ? */);
    }
    return cache.get(file);
  }
  return async (filePath, options, callback) => {
    try {
      const data = {};
      for (const [k, v] of Object.entries(options)) if (/* ? 隠す名前でない */) data[k] = v;
      const page = (await load(filePath, Boolean(options.cache)))(data);
      if (!options.layout) return callback(null, page);
      // ? レイアウトの場所を確かめて読み、{ ...data, body: page } で作る
    } catch (err) {
      callback(err);
    }
  };
}
```

### 問題9 メモのアプリのバグを直す

**目的**: メモの API のバグを、確認スクリプトの `[NG]` を手がかりに見つけて直します。

**作るもの**: 直した [buggy-notes.mjs](buggy-notes.mjs)。模範解答は、直すときに補助の関数を1個足しています。名前を見ると直し方のヒントになってしまうので、一覧は模範解答で見てください。関数を足さずに直してもかまいません。

[buggy-notes.mjs](buggy-notes.mjs) は、メモの API です。動いているように見えますが、確認スクリプトでいくつも失敗します。バグを探して直し、すべての確認を通してください。

| リクエスト | 仕様 |
| --- | --- |
| `GET /notes` | 200 と配列。`?tag=○○` で、タグ（大文字・小文字を区別しない）で絞り込む。`tag` が空や2つ以上なら 400 |
| `GET /notes/search?q=○○` | 200 と、題名か本文に `q` を含むメモの配列 |
| `GET /notes/:id` | 200 とメモ（読まれた回数 `views` を1増やす）。無ければ 404。`id` が正の整数の形でなければ 400 |
| `POST /notes` | JSON の `{ title, body? }`。201、`Location`、作ったメモ。Content-Type が JSON でなければ 415、壊れていれば 400、`title` が無ければ 422 |
| `POST /notes/form` | フォームの `title=○○`。作ってから `/notes` へ 303 |
| `/style.css` | `public/style.css` を返す。それ以外のファイル（サーバのソースなど）は返さない |

- エラーはすべて JSON で返し、スタックトレースを外に出さない。`X-Powered-By` を付けない

```sh
$ bash check-notes.sh
[OK] 1. GET /notes は 2件
[OK] 2. ?tag=NODE（大文字）でも 1件
[NG] 3. ?tag=a&tag=b（2つ）は 400
     期待: 400
     実際: 500
…
19 個の確認が失敗しました
```

バグは10か所あります（1つのバグで、いくつかの確認が失敗します）。直すたびに確認スクリプトを動かし、どの直しでどの確認が通ったかを書き留めておくと、解答と比べやすくなります。

ヒント1（使うもの）: 本文2.2節（`X-Powered-By`）、3.2節（クエリは配列にもなる）、3.4節（ルートの順番）、4.1節（`res.send(数)`、`res.redirect` の既定は 302）、4.2節（`return` を忘れる）、5.1節（`express.json()` と 415）、6節（`express.static` に渡すフォルダ）、8.2節（エラーハンドラの引数は4つ）、問題1の `parseId`。

ヒント2（手順）:

1. `bash check-notes.sh` で `[NG]` の番号を見る。番号の近いものは、同じバグのことが多いです。
2. 次の表で、症状から本文の節を探し、`buggy-notes.mjs` の該当する所を読む。
3. 1つ直すたびに確認スクリプトを動かし、どの番号が通ったかを書き留める。

| 失敗する確認 | 疑う所 | 本文 |
| --- | --- | --- |
| 3・4（`?tag=a&tag=b`） | `req.query.tag` を文字列だと決めつけている | 3.2節 |
| 5・6（`/notes/search`） | ルートの登録の順番 | 3.4節 |
| 9（ログのエラー） | 404 を返した後も処理が続いている | 4.2節 |
| 10（`/notes/abc`） | id の形を確かめていない | 問題1 |
| 11〜16・20（POST） | ボディを読むミドルウェア、415、`res.send(201)` | 4.1・5.1節 |
| 17（303） | `res.redirect` の既定のステータス | 4.1節 |
| 4・16・19（JSON のエラー） | エラーハンドラの引数の数 | 8.2節 |
| 21〜23（ファイル） | `express.static` に渡しているフォルダ | 6節 |
| 24 | `X-Powered-By` | 2.2節 |

ヒント3（骨組み）: 直した後の形の一部です。

```js
app.use(express.static(path.join(import.meta.dirname, /* ? 公開するフォルダだけ */))); // path は node:path を import する
app.get('/notes/search', …);   // /notes/:id より先
app.get('/notes/:id', (req, res) => {
  const id = parseId(req.params.id); // 問題1の parseId をファイルにコピーするか import する
  if (id === null) return res.status(400).json({ error: 'id は正の整数で指定してください' });
  const note = notes.find((n) => n.id === id);
  if (!note) return res.status(404).json({ error: 'not_found' }); // return を忘れない
  note.views += 1;
  res.json(note);
});
app.use((err, req, res, next) => { /* ? 引数は4つ */ });
```

