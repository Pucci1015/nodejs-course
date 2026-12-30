# 第28章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part05/ch28-framework-map/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part05/ch28-framework-map/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 | ポート |
| --- | --- | --- | --- | --- | --- |
| 1 | 基本 | Web 標準の Request・Response で JSON を読む `readJson`・`problemResponse` | [web-json.mjs](web-json.mjs)、[web-json.test.mjs](web-json.test.mjs) | 4.1, 5.1 | — |
| 2 | 基本 | Hono で小さなアプリを作る `createHelloApp` | [hello-hono.mjs](hello-hono.mjs)、[hello-hono.test.mjs](hello-hono.test.mjs) | 4 | — |
| 3 | 基本 | Fastify の JSON Schema を書く `buildApp` | [fastify-basic.mjs](fastify-basic.mjs)、[fastify-basic.test.mjs](fastify-basic.test.mjs) | 3 | — |
| 4 | 基本 | フレームワークを選ぶ（調べる問題） | このページ | 1〜8 | — |
| 5 | 応用 | Hono のタスク API に PATCH と DELETE を足す | [hono-tasks.mjs](hono-tasks.mjs)、[hono-tasks.test.mjs](hono-tasks.test.mjs) | 4, 6 | 空いている番号（手で試すときは 9354） |
| 6 | 応用 | Fastify の JSON Schema で、入力と出力を決める | [fastify-users.mjs](fastify-users.mjs)、[fastify-users.test.mjs](fastify-users.test.mjs) | 3 | — |
| 7 | 発展 | Node.js の req・res と Web 標準をつなぐ | [web-adapter.mjs](web-adapter.mjs)、[web-adapter.test.mjs](web-adapter.test.mjs) | 5 | 空いている番号 |
| 8 | 発展 | Web 標準で動く小さなルーター | [web-router.mjs](web-router.mjs)、[web-router.test.mjs](web-router.test.mjs) | 4, 5 | — |

**発展**（7・8）は、少し長めの問題です。できなくても次の部に進んでかまいません。

## テストの使い方

- 問題4以外は、`○○.mjs` の「ここを書く」を埋め、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。最初は、問題1・3が 6 個すべて、問題2が 6 個中 5 個、問題5が 12 個中 5 個、問題6が 8 個中 7 個、問題7が 8 個中 5 個、問題8が 8 個中 6 個失敗します（問題8の `URLPattern` は Node.js 24 からグローバルです）。
- 問題5は、サンプルの [tasks-core.mjs](../samples/tasks-core.mjs)（`update`・`remove` もあります）と [contract.mjs](../samples/contract.mjs) を使います。

---

## 基本

### 問題1 Web 標準の Request・Response で JSON を読む `readJson`・`problemResponse`

**目的**: Hono や Next.js のハンドラが使う Web 標準の `Request`・`Response` で、JSON を読む・エラーを返す関数を作ります。

**作るもの**: [web-json.mjs](web-json.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `readJson(request)` | 関数 | JSON のボディを読み、`{ ok: true, value }` か `{ ok: false, status }`（415・400）を返す | する |
| `problemResponse(status, instance)` | 関数 | problem+json の `Response` を返す | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `readJson(request)` | Web 標準の `Request` | **Promise**（`await` すると `{ ok: true, value }` か `{ ok: false, status }`） | 失敗しない（壊れた JSON も、投げずに `{ ok: false, status: 400 }`） |
| `problemResponse(status, instance)` | ステータスの数、URL のパスの文字列 | `Response`（**Promise ではない**） | 投げない。`http.STATUS_CODES` に無い番号の `title` は `'Error'` |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `request.headers.get('content-type')` | 本文4.1節 | ヘッダの値。無ければ `null`（`?? ''` で空の文字にする） |
| `type.split(';')[0].trim().toLowerCase()` | 第20章（`mediaTypeOf`） | `; charset=…` を外し、小さな文字にそろえる |
| `await request.json()` | 本文4.1節 | 本文を JSON として読む **Promise**。壊れていれば失敗する（`try`/`catch` で受ける） |
| `new Response(JSON.stringify(body), { status, headers: { 'Content-Type': … } })` | 本文4.1節 | 応答を作る |
| `http.STATUS_CODES[404]` | 第17章（`import http from 'node:http'`） | `'Not Found'` |


Hono や Next.js のハンドラが受け取る `Request` と、返す `Response` を使う2つの関数を、[web-json.mjs](web-json.mjs) に作ってください（本文4.1・5.1節）。

- **`readJson(request)`**（`async`）: ボディを JSON として読む
  - `Content-Type` が `application/json` でなければ（無いときも）`{ ok: false, status: 415 }`。`; charset=utf-8` が付いていても、大文字でもよい
  - 壊れた JSON は、投げずに `{ ok: false, status: 400 }`
  - 読めたら `{ ok: true, value }`
- **`problemResponse(status, instance)`**: Problem Details の `Response` を返す
  - 本文は `{ type: 'about:blank', title, status, instance }`。`title` は `http.STATUS_CODES[status]`
  - `Content-Type` は `application/problem+json`

| 送ったもの（`POST`） | `await readJson(request)` |
| --- | --- |
| `Content-Type: application/json`、`{"a":1}` | `{ ok: true, value: { a: 1 } }` |
| `Content-Type: Application/JSON; charset=utf-8`、`[1]` | `{ ok: true, value: [1] }` |
| `Content-Type: text/plain`、`{}`・`Content-Type` 無し | `{ ok: false, status: 415 }` |
| `Content-Type: application/json`、`{"a":` | `{ ok: false, status: 400 }` |

`problemResponse(404, '/tasks/9')` → ステータス 404、`Content-Type: application/problem+json`、本文 `{"type":"about:blank","title":"Not Found","status":404,"instance":"/tasks/9"}`。

```sh
$ node --test web-json.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文5.1節の後の表（`request.headers.get`・`await request.json()`・`new Response`）、`split`・`trim`・`toLowerCase`、`try` / `catch`、`http.STATUS_CODES`（第25章）。

ヒント2（手順）:

1. `request.headers.get('content-type') ?? ''` で `Content-Type` を読む
2. `split(';')[0].trim().toLowerCase()` が `'application/json'` でなければ 415
3. `try { return { ok: true, value: await request.json() }; } catch { return { ok: false, status: 400 }; }`
4. `problemResponse` は本文のオブジェクトを作り、`new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/problem+json' } })`

ヒント3（骨組み）:

```js
import http from 'node:http';

export async function readJson(request) {
  const type = request.headers.get('content-type') ?? '';
  if (/* ? */ !== 'application/json') return { ok: false, status: 415 };
  try {
    return { ok: true, value: await request.json() };
  } catch {
    return /* ? */;
  }
}

export function problemResponse(status, instance) {
  const body = { type: 'about:blank', title: http.STATUS_CODES[status], status, instance };
  return new Response(/* ? */, { status, headers: { 'Content-Type': 'application/problem+json' } });
}
```

### 問題2 Hono で小さなアプリを作る `createHelloApp`

**目的**: Hono で小さなアプリを作り、サーバを起動せずに `app.request` で確かめます。

**作るもの**: [hello-hono.mjs](hello-hono.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createHelloApp()` | 関数 | 3つのルートを登録した Hono の `app` を返す | する |

**関数の形**: `createHelloApp()` は何も受け取らず、Hono の `app` を返します（**Promise ではない**）。テストは `await app.request('/hello/alice')` で `Response` を受け取ります。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `new Hono()`・`app.get(path, (c) => …)`・`app.delete(…)` | 本文4節 | アプリを作る・ルートを足す |
| `c.req.param('name')`・`c.req.query('a')` | 本文4節 | パスのパラメータ・クエリの値（無ければ `undefined`。`?? ''` で空の文字にしてから確かめる） |
| `c.json(値, 状態)`・`c.body(null, 204)` | 本文4節 | JSON の応答（状態を省けば 200）・本文なしの応答 |
| `/^-?[0-9]{1,9}$/.test(s)`・`Number(s)` | 第11章10節 | 整数の形か・数にする |


[hello-hono.mjs](hello-hono.mjs) の `createHelloApp()` に、3つのルートを作ってください（本文4節）。テストは、サーバを起動せずに `app.request(…)` で確かめます。

| リクエスト | 返すもの |
| --- | --- |
| `GET /hello/:name` | 200 と `{ "message": "こんにちは、alice さん" }`（`alice` の所に名前） |
| `GET /add?a=2&b=3` | 200 と `{ "sum": 5 }`。`a`・`b` が整数の形（`-` と数字だけ、9 けたまで）でなければ 400 と `{ "error": "a と b は整数です" }` |
| `DELETE /items/:id` | 本文なしの 204 |

| リクエスト | ステータスと本文 |
| --- | --- |
| `GET /add?a=-5&b=3` | 200 `{"sum":-2}` |
| `GET /add?a=1.5&b=3`・`GET /add?a=1`（`b` が無い） | 400 `{"error":"a と b は整数です"}` |
| `GET /nothing` | 404 `404 Not Found`（Hono の既定。書かなくてよい） |

```sh
$ node --test hello-hono.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文4節の `hono-try.mjs` と5.1節の `web-serve.mjs`、本文4節の後の表（`c.req.param`・`c.req.query`・`c.json`・`c.body`）、正規表現 `/^-?[0-9]{1,9}$/`。

ヒント2（手順）:

1. `const app = new Hono()` を作る
2. `/hello/:name` は `c.json({ message: … })`
3. `/add` は `c.req.query('a') ?? ''` で読み、2つとも正規表現に合わなければ `c.json({ error: … }, 400)`、合えば `Number` にして足す
4. `DELETE /items/:id` は `c.body(null, 204)`
5. `return app`

ヒント3（骨組み）:

```js
import { Hono } from 'hono';

const INT = /^-?[0-9]{1,9}$/;

export function createHelloApp() {
  const app = new Hono();
  app.get('/hello/:name', (c) => c.json({ message: `こんにちは、${/* ? */} さん` }));
  app.get('/add', (c) => {
    const a = c.req.query('a') ?? '';
    const b = c.req.query('b') ?? '';
    if (!INT.test(a) || !INT.test(b)) return /* ? */;
    return c.json({ sum: Number(a) + Number(b) });
  });
  app.delete('/items/:id', (c) => /* ? */);
  return app;
}
```

### 問題3 Fastify の JSON Schema を書く `buildApp`

**目的**: Fastify のルートに JSON Schema を書き、入力の確かめを Fastify に任せます。

**作るもの**: [fastify-basic.mjs](fastify-basic.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `buildApp()` | 関数 | 2つのルートを登録した Fastify の `app` を返す（`listen` は呼ばない） | する |

**関数の形**: `buildApp()` は何も受け取らず、Fastify の `app` を返します（**Promise ではない**。`listen` は呼ばない）。テストは `await app.inject({ method, url, payload })` で確かめます。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `Fastify({ ajv: { customOptions: { removeAdditional: false } } })` | 本文3.2節 | 知らない項目を黙って取り除かず、断る（これが無いと `color` は消されて 201 になる） |
| `app.get(path, async () => 値)`・`app.post(path, { schema }, async (req, reply) => …)` | 本文3節 | ルートを足す。返した値が JSON になる |
| `schema.body`（`type: 'object'`・`properties`・`required`・`additionalProperties: false`、文字は `minLength`・`maxLength`、`default`） | 本文3.1節 | 受け取るボディの形 |
| `schema.response: { 201: { … } }` | 本文3.2節 | 返す形。ここに書いていない項目（`owner`）は JSON に出ない |
| `reply.code(201).send(値)` | 本文3節 | ステータスを決めて返す |


[fastify-basic.mjs](fastify-basic.mjs) の `buildApp()` に、2つのルートを作ってください（本文3節）。テストは、ポートを開かずに `app.inject(…)` で確かめます。

- **`GET /ping`**: `{ "pong": true }`
- **`POST /notes`**: メモを作って、201 で返す
  - ボディ: `text`（文字列、1〜140 文字、必須）と `pinned`（真偽値、無ければ `false`）だけ。ほかの項目は 400
  - ハンドラは `{ id: 1, text, pinned, owner: 'alice' }` を返す。でも応答に出るのは `id`・`text`・`pinned` だけにする（`owner` は出さない）

| `POST /notes` のボディ | ステータスと本文 |
| --- | --- |
| `{"text":"牛乳"}` | 201 `{"id":1,"text":"牛乳","pinned":false}` |
| `{"text":"a","pinned":true}` | 201 `{"id":1,"text":"a","pinned":true}` |
| `{"text":""}`・`{}`・141 文字の `text` | 400（Fastify の `FST_ERR_VALIDATION`。本文は Fastify が作る） |
| `{"text":"a","color":"red"}` | 400（`body must NOT have additional properties`） |

```sh
$ node --test fastify-basic.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文3.1節の `fastify-try.mjs` と、その後の2つの表（`minLength`・`maxLength`・`default`・`additionalProperties`・`schema.response`）。

ヒント2（手順）:

1. `Fastify({ ajv: { customOptions: { removeAdditional: false } } })` で作る（知らない項目を断る）
2. `app.get('/ping', async () => ({ pong: true }))`
3. `app.post('/notes', { schema: { body, response: { 201: … } } }, ハンドラ)` を書く。`body` は `text`（必須）と `pinned`（`default: false`）、`additionalProperties: false`
4. `response` の 201 には `id`・`text`・`pinned` だけを書く（`owner` を書かない）
5. ハンドラは `owner` も入ったオブジェクトを `reply.code(201).send(…)` する

ヒント3（骨組み）:

```js
import Fastify from 'fastify';

export function buildApp() {
  const app = Fastify({ ajv: { customOptions: { removeAdditional: false } } });
  app.get('/ping', async () => ({ pong: true }));
  app.post(
    '/notes',
    {
      schema: {
        body: {
          type: 'object',
          properties: {
            text: { type: 'string', minLength: 1, maxLength: 140 },
            pinned: /* ? */,
          },
          required: ['text'],
          additionalProperties: false,
        },
        response: {
          201: { type: 'object', properties: { /* ? id・text・pinned */ }, required: ['id', 'text', 'pinned'] },
        },
      },
    },
    async (req, reply) => reply.code(201).send({ id: 1, text: req.body.text, pinned: req.body.pinned, owner: 'alice' }),
  );
  return app;
}
```

### 問題4 フレームワークを選ぶ（調べる問題）

**目的**: 場面ごとに、どのフレームワークを選ぶかと、その理由を考えます。

**作るもの**: 場面ごとの選んだものと、理由、いちばん迷ったもの

次のそれぞれで、Express・Fastify・Hono・NestJS・Next.js の Route Handlers のどれを選びますか。理由と、「選ばなかったもののうち、いちばん迷ったもの」も書いてください。答えは1つとは限りません。

1. この教材の成果物のタスク API（これから第6部・第7部で、データベースと TypeScript を足していく）
2. 1秒に何千回も呼ばれる、JSON を返すだけの API。入力と出力の形は、きっちり決まっている
3. Cloudflare Workers（Node.js ではない、Web 標準の API だけがある場所）で動かす、小さな API
4. 20 人のチームで作る、大きな業務システムの API。人の入れ替わりが多く、書き方をそろえたい
5. React の画面と同じリポジトリで、フォームの送り先を少しだけ作りたい（第9部）
6. 10 年前からある Express のアプリに、新しい API を少し足したい

ヒント1（使うもの）: 本文1節の地図、3〜8節の各フレームワークの特徴、10節「どう選ぶか」の表。

ヒント2（手順）: それぞれについて、「どこで動かすか（Node.js か、Web 標準だけの場所か）」「入力と出力の形を厳しく決めたいか」「チームの大きさと書き方のそろえやすさ」「今あるコードとのつながり」の4つを考え、10節の表の行に当てはめます。

---

## 応用

### 問題5 Hono のタスク API に PATCH と DELETE を足す

**目的**: Hono のタスク API に PATCH と DELETE を足します。Express で書いた形と、Hono の書き方を比べます。

**作るもの**: [hono-tasks.mjs](hono-tasks.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createApp(service = createTaskService())` | 関数 | PATCH と DELETE を足した Hono の `app` を返す | する |
| `readJson(c)` | 関数 | JSON のボディを読む。読めなければ、返す `Response`（415・400）を返す。POST と PATCH の両方で使う | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `createApp(service)` | タスクのサービス（省略するとメモリのもの） | Hono の `app`（**Promise ではない**） | 投げない |
| `readJson(c)` | Hono の `c` | **Promise**（`await` すると、読めたボディか、そのまま返す `Response`（415・400）） | 失敗しない |

**使うもの（思い出す）**（どれもファイルにあります）:

| 名前 | 何をするか |
| --- | --- |
| `parseId(文字)` | 正の整数の形なら数、違えば `null`。`null` なら `` throw new NotFoundError(`タスク ${c.req.param('id')} はありません`) `` |
| `isJson(c.req.header('content-type'))` | JSON の Content-Type か |
| `send(c, status, detail)` | problem+json の応答を返す（POST の中にあるものを、そのまま使う） |
| `await c.req.json()` | 本文を JSON として読む **Promise**。壊れていれば失敗する |
| `service.update(id, body)`・`service.remove(id)` | 変えた後のタスクを返す・何も返さない（**Promise ではない**）。無い id は `NotFoundError`、中身の間違いは `ValidationError` を投げる |
| `body instanceof Response` | `readJson` がエラーの応答を返したか |
| `app.patch(…)`・`app.delete(…)`・`c.json(値)`・`c.body(null, 204)` | 本文4節 |

`readJson` は POST の中に今ある「JSON を読む」部分を、`createApp` の中の関数に出したものです。PATCH の順番は、id を確かめる（404）→ ボディを読む（415・400）→ `service.update`（404・422）です。


[hono-tasks.mjs](hono-tasks.mjs) は、サンプルの Hono の API と同じものです。ここに、次の2つを足してください。サービスには `update(id, body)` と `remove(id)` が用意してあります（決まりの確かめは、サービスがします）。

| メソッドと URL | 成功 | 主なエラー |
| --- | --- | --- |
| `PATCH /tasks/:id`（ボディ `{ "done": true }` や `{ "title": "…" }`） | 200、変えた後のタスク | 404（無い id・形の違う id）、400（壊れた JSON）、415（JSON でない）、422（中身の間違い） |
| `DELETE /tasks/:id` | 204（本文なし） | 404 |

テストは、サンプルと同じ「契約」のテスト（1〜7）に、PATCH と DELETE の確かめ（8〜12）を足したものです。POST と PATCH で同じ「JSON のボディを読む」処理が要るので、関数に出してみてください。

サービスが投げるエラー（`NotFoundError` → 404、`ValidationError` → 422）は、ファイルにある `app.onError` が problem+json にします。ルートでは「`id` の形が違えば `NotFoundError` を投げる」「JSON でなければ 415・壊れていれば 400 を返す」だけを書きます。

段階に分けて進められます。

| 段階 | 作るもの | 確かめるテスト | 書く前の失敗 |
| --- | --- | --- | --- |
| 5-1 | `PATCH /tasks/:id` | `node --test --test-name-pattern='^(8\|9\|10\|11)\.' hono-tasks.test.mjs` | 4 個すべて |
| 5-2 | `DELETE /tasks/:id` | `node --test --test-name-pattern='^12\.' hono-tasks.test.mjs` | 1 個 |

```sh
$ node --test hono-tasks.test.mjs
```

ヒント1（使うもの）: ファイルの中の `POST /tasks`（JSON の読み方）と `GET /tasks/:id`（`parseId` と `NotFoundError`）、本文4節の後の表（`c.json`・`c.body(null, 204)`）。

ヒント2（手順）:

1. `POST` の中の「JSON か確かめて読む」部分を、`readJson(c)` という関数に出す。読めたら値を、読めなければ `send(c, 415)` か `send(c, 400)` の `Response` を返す
2. `POST` では `const body = await readJson(c); if (body instanceof Response) return body;` にする
3. `PATCH /tasks/:id`: `parseId` で id を読み（`null` なら `NotFoundError` を投げる）、`readJson(c)` でボディを読み、`c.json(service.update(id, body))`
4. `DELETE /tasks/:id`: id を読み、`service.remove(id)` して `c.body(null, 204)`

ヒント3（骨組み）:

```js
async function readJson(c) {
  if (!isJson(c.req.header('content-type'))) return send(c, 415);
  try {
    return await c.req.json();
  } catch {
    return send(c, 400);
  }
}

app.patch('/tasks/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  if (id === null) throw new NotFoundError(`タスク ${c.req.param('id')} はありません`);
  const body = await readJson(c);
  if (body instanceof Response) return body;
  return /* ? */;
});

app.delete('/tasks/:id', (c) => {
  /* ? id を読む・無ければ NotFoundError・service.remove・204 */
});
```

### 問題6 Fastify の JSON Schema で、入力と出力を決める

**目的**: Fastify の JSON Schema で、受け取ってよい項目と、返してよい項目を決めます。パスワードのハッシュを返してしまう・権限を勝手に決められる、を防ぎます。

**作るもの**: [fastify-users.mjs](fastify-users.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createApp({ users })` | 関数 | 入力と出力のスキーマを書いたルートを登録した Fastify の `app` を返す | する |

**関数の形**: `createApp({ users })` はユーザーの配列（`{ id, name, email, passwordHash, role }` が並んだもの。POST で足していく）を受け取り、Fastify の `app` を返します（**Promise ではない**）。テストは `app.inject` で確かめます。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `Fastify({ ajv: { customOptions: { removeAdditional: false } } })` | 問題3・本文3.2節 | 知らない項目を取り除かず、エラーにする |
| `{ type: 'string', pattern: '^[1-9][0-9]?$\|^100$' }` | 本文3.2節 | 数を「文字の形」で決める。`type: 'integer'` にすると `' 20'`・`'2e1'` も 20 に変えられてしまう。2回の指定は配列になり、`type: 'string'` に合わないので 400 |
| `schema.querystring`・`schema.params`・`schema.body`・`schema.response` | 本文3節 | クエリ・パス・ボディ・応答の形。`params` の `id` も `pattern` で書く |
| `format: 'email'` | 本文3.1節 | メールの形か |
| `const PublicUser = { type: 'object', properties: { id: { type: 'integer' }, name: { type: 'string' } } }` | 問題3 | 3つのルートの応答で使い回す形（値の定数） |
| `app.setErrorHandler((err, req, reply) => …)`・`err.validation`・`err.validationContext` | 本文3.3節 | スキーマに合わないときのエラーを、自分で応答にする。`validationContext` は `'body'`・`'params'`・`'querystring'` |

エラーの本文の形は自由です（模範解答は `{ error: 'invalid', where, detail }`）。スキーマのエラーでないもの（`err.statusCode` が 400 番台）はそのステータスで、それ以外は 500 で返します。`GET /users` の件数は、`limit` が無ければ 20 です。


[fastify-users.mjs](fastify-users.mjs) は、ユーザーの API です。スキーマを1つも書いていないので、`passwordHash` まで返してしまい、`role: "admin"` を送れば管理者のユーザーを作れてしまいます。JSON Schema を書いて、次のようにしてください。

- **出力**: `GET /users`・`GET /users/:id`・`POST /users` が返すユーザーは、`id` と `name` だけ。レスポンスのスキーマ（`schema.response`）に書いた項目だけが JSON になる、という Fastify の働きを使う
- **クエリ**: `limit` は 1〜100 の、数字だけの文字列。`' 20'`・`'2e1'`・`'0'`・`''`・2回の指定は 400。知らない名前（`page` など）も 400
- **パス**: `id` が正の整数の形でなければ 404
- **ボディ**: `name`（1〜50 文字）と `email`（メールの形）だけ。どちらも必須。知らない項目（`role` など）は 422
- **エラー**: スキーマに合わないとき（`err.validation`）、場所（`err.validationContext`）が `body` なら 422、`params` なら 404、ほかは 400

| リクエスト | ステータス |
| --- | --- |
| `GET /users?limit=2` | 200。`items` の各ユーザーは `{ id, name }` だけ |
| `GET /users?limit=100` | 200 |
| `GET /users?limit=0`・`101`・`2e1`・`%2020`（`' 20'`）・`abc`・空・`limit=1&limit=2` | 400 |
| `GET /users?page=2` | 400 |
| `GET /users/abc`・`/users/0` | 404 |
| `POST /users` `{"name":"carol","email":"carol@example.com"}` | 201 `{ id, name }` だけ |
| `POST /users` に `"role":"admin"` を足したもの | 422（作らない） |
| `POST /users` の `name` が無い・空・51 文字、`email` が `'carol'` | 422 |

段階に分けて進められます。

| 段階 | 作るもの | 確かめるテスト | 書く前の失敗 |
| --- | --- | --- | --- |
| 6-1 | 出力のスキーマ（`response`） | `node --test --test-name-pattern='^[12]\.' fastify-users.test.mjs` | 2 個すべて |
| 6-2 | `querystring`・`params` と `setErrorHandler` | `node --test --test-name-pattern='^[345]\.' fastify-users.test.mjs` | 3 個中 2 個 |
| 6-3 | `body` | `node --test --test-name-pattern='^[678]\.' fastify-users.test.mjs` | 3 個すべて |

Fastify の既定の設定では、`type: 'integer'` は `' 20'` を 20 に変え（`coerceTypes`）、`additionalProperties: false` は知らない項目を黙って取り除きます（`removeAdditional`）。テストが通らないときは、本文 3.2節を見てください。

```sh
$ node --test fastify-users.test.mjs
```

ヒント1（使うもの）: 本文3.1節の後の2つの表（`pattern`・`format: 'email'`・`querystring`・`params`・`setErrorHandler`）と、3.2節（`removeAdditional`・`coerceTypes`・`err.validationContext`）。

ヒント2（手順）:

1. `Fastify({ ajv: { customOptions: { removeAdditional: false } } })` にする
2. 出すユーザーの形 `PublicUser`（`id`・`name` だけ）を作り、3つのルートの `response` に使う（一覧は `{ items: { type: 'array', items: PublicUser } }`）
3. `querystring`: `limit` を `{ type: 'string', pattern: '^[1-9][0-9]?$|^100$' }` にし、`additionalProperties: false`
4. `params`: `id` を `{ type: 'string', pattern: '^[1-9][0-9]{0,8}$' }`
5. `body`: `name`（1〜50 文字）・`email`（`format: 'email'`）、`required` に2つ、`additionalProperties: false`
6. `setErrorHandler` で、`err.validation` があれば `validationContext` で 422・404・400 に分ける

ヒント3（骨組み）:

```js
const PublicUser = { type: 'object', properties: { id: { type: 'integer' }, name: { type: 'string' } }, required: ['id', 'name'] };

app.get(
  '/users',
  {
    schema: {
      querystring: { type: 'object', properties: { limit: /* ? */ }, additionalProperties: false },
      response: { 200: { type: 'object', properties: { items: { type: 'array', items: PublicUser } } } },
    },
  },
  async (req) => ({ items: users.slice(0, Number(req.query.limit ?? 20)) }),
);

app.setErrorHandler((err, req, reply) => {
  if (err.validation) {
    const status = /* ? body → 422、params → 404、ほか → 400 */;
    return reply.code(status).send({ error: 'invalid', where: err.validationContext });
  }
  if (err.statusCode >= 400 && err.statusCode < 500) return reply.code(err.statusCode).send({ error: err.code });
  reply.code(500).send({ error: 'internal' });
});
```

---

## 発展

### 問題7 Node.js の req・res と Web 標準をつなぐ

**目的**: Node.js の `req`・`res` と、Web 標準の `Request`・`Response` をつなぐアダプタを作ります。Hono の `@hono/node-server` がしていることです。

**作るもの**: [web-adapter.mjs](web-adapter.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `toWebRequest(req, res)` | 関数 | `req` から Web 標準の `Request` を作る（客が切れたら中止する `signal` 付き） | する |
| `sendWebResponse(res, response, { method } = {})` | 関数 | `Response` のステータス・ヘッダ・本文を `res` に書く（HEAD なら本文を送らない） | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `toWebRequest(req, res)` | Node.js の `req`、`res`（切れたことを知るため） | `Request`（**Promise ではない**） | 投げない |
| `sendWebResponse(res, response, { method })` | `res`、`Response`、メソッドの文字列 | **Promise**（本文を送り終えると `undefined` になる） | 失敗しない（本文の読み取りが失敗したら `res.destroy()`） |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `req.rawHeaders` | 本文5.3節 | `[名前, 値, 名前, 値, …]` の配列。`for (let i = 0; i < a.length; i += 2)` で2つずつ読む |
| `new Headers()`・`headers.append(名前, 値)` | 本文5.3節 | 同じ名前も足していける入れ物 |
| `new AbortController()`・`ac.abort()`・`res.once('close', …)`・`res.writableFinished` | 第12章8節・第17章 | 応答を終える前に `close` が来たら（`writableFinished` が `false`）客が切った |
| `new Request(url, { method, headers, body, duplex: 'half', signal })` | 本文5.3節 | 流れのボディを渡すときは `duplex: 'half'` が要る |
| `Readable.toWeb(req)`・`Readable.fromWeb(response.body)` | 本文5.3節（`import { Readable } from 'node:stream'`） | Node.js の流れと Web 標準の流れを取り替える |
| `for (const [name, value] of response.headers)`・`response.headers.getSetCookie()` | 本文5.3節 | ヘッダを1つずつ（名前は小さな文字）・`Set-Cookie` の配列。`res.writeHead` に `'set-cookie': 配列` を渡すと1行ずつ送られる |
| `res.writeHead(status, statusText, headers)` | 第17章 | `statusText` が空なら `undefined` を渡す |
| `await response.body?.cancel()` | 本文5.3節 | 読まない本文を捨てる（HEAD のとき） |
| `body.pipe(res)`・`body.destroy()`・`body.on('close', …)` | 第15章 | 流す・やめる。`new Promise((resolve) => { body.on('close', resolve); … })` で終わるまで待つ |

`Host` ヘッダが無いときは `localhost` を使います。`rawHeaders` の名前が `:` で始まるもの（HTTP/2 の `:path` など）は入れません。


Hono や Next.js のハンドラは、Web 標準の `Request` を受け取って `Response` を返します。Node.js の `http` サーバで動かすには、`req`・`res` との間をつなぐものが要ります。[web-adapter.mjs](web-adapter.mjs) の `toWebRequest(req, res)` と `sendWebResponse(res, response, { method })` を、次のようにしてください。今のひな形は、サンプルの [web-handler-tasks.mjs](../samples/web-handler-tasks.mjs) の `toNodeHandler` と同じ、いちばん簡単なものです。

**`toWebRequest`**

- URL は `http://` + `Host` ヘッダ + `req.url`（クエリも含む）。TLS の接続（`req.socket.encrypted`）なら `https://`
- ヘッダは `req.rawHeaders` から1つずつ `append` する（同じ名前のヘッダも両方入れる）
- GET・HEAD 以外は、ボディを流れのまま（`Readable.toWeb(req)`）渡す。全部ためない
- 客が応答の前に切ったら、`request.signal` を abort する

**`sendWebResponse`**

- ステータスと `statusText` を渡す
- `Set-Cookie` が複数あれば、1つずつの行で送る（`response.headers.getSetCookie()`）。`Object.fromEntries(response.headers)` では、最後の1つしか残らない
- 本文は、全部ためずに、届いたものから送る（`Readable.fromWeb(response.body)` と `pipe`）
- HEAD のときは本文を送らない。本文が無い（204 など）ときは、そのまま終える
- 客が途中で切ったら、本文を読むのをやめる（`ReadableStream` の `cancel` が呼ばれる）

使う書き方は、本文5.3節の後の表にあります。テストは、ファイルにある `toNodeHandler(handle)`（2つの関数をつないで `node:http` のハンドラにするもの）でサーバを起動して確かめます。`toNodeHandler` は書き換えなくてよい関数です。

段階に分けて進められます。

| 段階 | 作るもの | 確かめるテスト | 書く前の失敗 |
| --- | --- | --- | --- |
| 7-1 | `toWebRequest` | `node --test --test-name-pattern='^[126]\.' web-adapter.test.mjs` | 3 個中 1 個 |
| 7-2 | `sendWebResponse` | `node --test --test-name-pattern='^[3457]\.' web-adapter.test.mjs` | 4 個すべて |

```sh
$ node --test web-adapter.test.mjs
```

ヒント1（使うもの）: 本文5.3節の表と、その後の書き方の表（`req.rawHeaders`・`Headers`・`getSetCookie`・`Readable.toWeb`・`Readable.fromWeb`・`pipe`・`AbortController`）、`req.socket.encrypted`、`res.once('close')`・`res.writableFinished`。

ヒント2（手順）:

1. `toWebRequest`: `req.socket.encrypted` で `https`・`http` を決め、`` new URL(req.url, `${protocol}://${host}`) `` を作る
2. `rawHeaders` を2つずつ（名前・値）読んで `headers.append`
3. `AbortController` を作り、`res.once('close', …)` で「`res.writableFinished` でないなら `abort()`」
4. `new Request(url, { method, headers, body: GET・HEAD 以外なら Readable.toWeb(req), duplex: 'half', signal })`
5. `sendWebResponse`: `Set-Cookie` 以外のヘッダをオブジェクトに入れ、`getSetCookie()` の配列を `set-cookie` に入れて `res.writeHead(status, statusText, headers)`
6. 本文が無いか HEAD なら、`await response.body?.cancel()` して `res.end()`
7. そうでなければ `Readable.fromWeb(response.body)` を `pipe(res)`。`res` が途中で閉じたら `body.destroy()`。終わるまで `await`

ヒント3（骨組み）:

```js
export function toWebRequest(req, res) {
  const protocol = req.socket.encrypted ? 'https' : 'http';
  const url = new URL(req.url ?? '/', `${protocol}://${req.headers.host ?? 'localhost'}`);
  const headers = new Headers();
  for (let i = 0; i < req.rawHeaders.length; i += 2) /* ? */;
  const ac = new AbortController();
  res?.once('close', () => {
    if (!res.writableFinished) ac.abort();
  });
  const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
  return new Request(url, { method: req.method, headers, body: hasBody ? Readable.toWeb(req) : undefined, duplex: 'half', signal: ac.signal });
}

export async function sendWebResponse(res, response, { method } = {}) {
  const headers = {};
  for (const [name, value] of response.headers) if (name !== 'set-cookie') headers[name] = value;
  const cookies = response.headers.getSetCookie();
  if (cookies.length > 0) /* ? */;
  res.writeHead(response.status, response.statusText || undefined, headers);
  if (!response.body || method === 'HEAD') {
    await response.body?.cancel();
    res.end();
    return;
  }
  const body = Readable.fromWeb(response.body);
  res.once('close', () => {
    if (!res.writableFinished) body.destroy();
  });
  await new Promise((resolve) => {
    body.on('error', () => res.destroy()).on('close', resolve);
    /* ? */;
  });
}
```

### 問題8 Web 標準で動く小さなルーター

**目的**: Web 標準で動く小さなルーター（Hono の芯にあたるもの）を作ります。サーバを起動しなくても、`new Request(…)` を渡すだけで試せます。

**作るもの**: [web-router.mjs](web-router.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createRouter()` | 関数 | `get`・`use` などで登録でき、`fetch(request)` で `Response` を返すルーターを返す | する |
| `fetch(request)` | 関数 | ミドルウェアを順に通して（`next` で次へ）、最後に `route` を呼ぶ | しない（関数の中に書く） |
| `route(request, url)` | 関数 | パスとメソッドに合うハンドラを呼ぶ（HEAD は本文を外す、メソッドが違えば 405） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `createRouter()` | なし | `{ get, post, put, patch, delete, use, fetch }` を持つ `router`（**Promise ではない**）。`get` などと `use` は `router` を返す | 投げない |
| `router.fetch(request)` | `Request` | **Promise**（`await` すると `Response`） | 失敗しない（中で投げられたものは、すべて 500 の `Response` にする） |
| `route(request, url)` | `Request`、`new URL(request.url)` | **Promise**（`Response`） | ハンドラが投げたら、そのまま失敗する（`fetch` が 500 にする） |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `r.pattern.exec(url)`・`m.pathname.groups` | 本文5.3節の後の表（ひな形にあります） | パスが合えば結果、合わなければ `null`。`groups` は `%xx` のままの値 |
| `decodeURIComponent(v)` | 第18章 | `%xx` を戻す。壊れていれば `URIError` を投げる（`try`/`catch` で 400） |
| `new Set()`・`[...set].join(', ')` | 第11章7.4節 | パスが合ったルートのメソッドを集める（`Allow` の値） |
| `new Response(null, { status: response.status, headers: response.headers })` | 本文4.1節 | 本文だけを外した応答（HEAD） |
| `compose` の `dispatch(n)` | 第18章 練習問題8（Koa 風の `compose`） | `n` 番目のミドルウェアを `(request, () => dispatch(n + 1))` で呼ぶ。全部済んだら `route` を呼ぶ |

`middlewares` の配列は `routes` と並べて自分で作ります。応答の本文の文は自由です（模範解答は `'Method Not Allowed'`・`'Bad Request'`・`'Internal Server Error'`）。


[web-router.mjs](web-router.mjs) の `createRouter()` を完成させてください。Hono の芯にあたるもので、サーバを起動しなくても、`new Request(…)` を `router.fetch` に渡すだけでテストできます。

- `router.get(path, handler)`（`post`・`put`・`patch`・`delete` も）。`path` は URLPattern の書き方（`/tasks/:id`）。ハンドラは `(request, { params, url }) => Response`
- `params` の値は `%xx` を戻す。壊れた `%xx` は 400
- HEAD は GET のハンドラで答え、本文だけを捨てる（ステータスとヘッダはそのまま）
- パスはあるがメソッドが違えば 405 と `Allow`（GET があれば HEAD も入れる）。パスも無ければ 404
- ハンドラが投げたら 500。中の文は見せない
- `router.use(async (request, next) => Response)` のミドルウェア。登録した順に動き、`await next()` で後ろを全部待てる（Koa と同じ形。第4部 第18章の `compose`）。`next` を呼ばずに `Response` を返せば、そこで止まる

テストで登録するルート（`GET /tasks`・`POST /tasks`・`GET /tasks/:id`・`DELETE /tasks/:id`・`GET /files/:name`・`GET /boom`（投げる））に対して:

| リクエスト | 結果 |
| --- | --- |
| `GET /tasks/7` | 200 `{"id":"7"}`（`params.id` は文字列） |
| `PUT /tasks/7` | 405、`Allow: GET, HEAD, DELETE`（順番は問わない） |
| `GET /nothing` | 404 |
| `HEAD /tasks` | 200、本文は空 |
| `GET /files/%E7%89%9B` | `params.name` は `'牛'` |
| `GET /files/%zz` | 400 |
| `GET /boom` | 500。本文に `DB の接続が切れた` を出さない |
| ミドルウェア a・b（どちらも `await next()` の前後で記録） | 記録は `a1`・`b1`・`b2`・`a2` の順 |

段階に分けて進められます。

| 段階 | 作るもの | 確かめるテスト | 書く前の失敗 |
| --- | --- | --- | --- |
| 8-1 | 405 と `Allow` | `node --test --test-name-pattern='^[123]\.' web-router.test.mjs` | 3 個中 1 個 |
| 8-2 | HEAD・`%xx`・500 | `node --test --test-name-pattern='^[456]\.' web-router.test.mjs` | 3 個すべて |
| 8-3 | ミドルウェア | `node --test --test-name-pattern='^[78]\.' web-router.test.mjs` | 2 個すべて |

```sh
$ node --test web-router.test.mjs
```

考えてみてください: Express の `next()` は Promise を返さないので、`await next()` で後ろを待てませんでした（第24章 2.2節）。このルーターのミドルウェアで、かかった時間を `Server-Timing` ヘッダに入れるには、どう書けばよいでしょう。

ヒント1（使うもの）: 本文5.3節の後の表（`URLPattern`・`decodeURIComponent`）、第4部 第18章の `compose`（玉ねぎのミドルウェア）、`Set`、`try` / `catch`。

ヒント2（手順）:

1. 選ぶ処理を `route(request, url)` に分ける。ルートを1つずつ見て、パスが合えば、そのメソッドを `allowed` の Set に足す（GET なら HEAD も）
2. HEAD のリクエストは GET として探す。メソッドも合えば、`m.pathname.groups` の値を1つずつ `decodeURIComponent`（`URIError` なら 400）してハンドラを呼ぶ
3. HEAD なら、`new Response(null, { status, headers })` で本文だけを捨てる
4. 最後まで合わなければ、`allowed` があれば 405 と `Allow`、無ければ 404
5. `use(mw)` は配列に足す。`fetch` では `dispatch(n)` を作り、`n` 番目のミドルウェアに `() => dispatch(n + 1)` を `next` として渡す。ミドルウェアが尽きたら `route` を呼ぶ
6. 全体を `try` で囲み、投げたら 500 の決まった文

ヒント3（骨組み）:

```js
async function fetch(request) {
  const url = new URL(request.url);
  try {
    const dispatch = async (n) => {
      if (n < middlewares.length) return middlewares[n](request, () => dispatch(n + 1));
      return route(request, url);
    };
    return await dispatch(0);
  } catch {
    return new Response('Internal Server Error', { status: 500 });
  }
}

async function route(request, url) {
  const allowed = new Set();
  for (const r of routes) {
    const m = r.pattern.exec(url);
    if (!m) continue;
    allowed.add(r.method);
    if (r.method === 'GET') allowed.add('HEAD');
    const method = request.method === 'HEAD' ? 'GET' : request.method;
    if (r.method !== method) continue;
    const params = {};
    for (const [k, v] of Object.entries(m.pathname.groups)) {
      /* ? decodeURIComponent。URIError なら 400 */
    }
    const response = await r.handler(request, { params, url });
    return request.method === 'HEAD' ? /* ? */ : response;
  }
  if (allowed.size > 0) return new Response('Method Not Allowed', { status: 405, headers: { Allow: [...allowed].join(', ') } });
  return new Response('Not Found', { status: 404 });
}
```

