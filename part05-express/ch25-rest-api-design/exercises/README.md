# 第25章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part05/ch25-rest-api-design/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part05/ch25-rest-api-design/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 | ポート |
| --- | --- | --- | --- | --- | --- |
| 1 | 基本 | Problem Details の本文を作る | [problem-json.mjs](problem-json.mjs)、[problem-json.test.mjs](problem-json.test.mjs) | 4 | — |
| 2 | 基本 | タスクを作るときの入力を zod で書く | [task-schema.mjs](task-schema.mjs)、[task-schema.test.mjs](task-schema.test.mjs) | 5 | — |
| 3 | 基本 | `limit` を確かめ、次のページの URL を作る | [limit.mjs](limit.mjs)、[limit.test.mjs](limit.test.mjs) | 5.2, 6 | — |
| 4 | 基本 | API の設計をレビューして、直す（調べる問題） | [review-api.md](review-api.md) | 2, 3, 4 | — |
| 5 | 応用 | エラーを Problem Details の形にそろえる `problemHandler` | [problem.mjs](problem.mjs)、[problem.test.mjs](problem.test.mjs) | 4 | 空いている番号 |
| 6 | 応用 | 一覧のクエリを zod で確かめる `parseListQuery` | [query.mjs](query.mjs)、[query.test.mjs](query.test.mjs) | 5, 6 | — |
| 7 | 発展 | カーソルでページを分ける `paginate` | [cursor.mjs](cursor.mjs)、[cursor.test.mjs](cursor.test.mjs) | 6 | — |
| 8 | 発展 | `If-Match`・`If-None-Match` を正しく確かめる | [preconditions.mjs](preconditions.mjs)、[preconditions.test.mjs](preconditions.test.mjs) | 7 | — |
| 9 | 発展 | ステータスコードと応答の形のバグを直す | [buggy-api.mjs](buggy-api.mjs)、[check-design.sh](check-design.sh) | 3, 4, 5 | 9329 |

**発展**（7〜9）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

- 問題1〜3・5〜8: `○○.mjs` の「ここを書く」を埋め、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。最初は、問題1・2・3が 6 個すべて、問題5が 12 個中 11 個、問題6が 10 個中 9 個、問題7が 9 個すべて、問題8が 12 個中 9 個失敗します。
- 問題9は `bash check-design.sh` で確かめます（最初は 20 個中 17 個失敗）。
- 問題6・9は、`../samples/http-problem.mjs` と `../samples/tasks-db.mjs` を使います。問題7は、第4部で作った `../../lib/signed.mjs` を使います。

---

## 基本

### 問題1 Problem Details の本文を作る

**目的**: エラーの本文を Problem Details（RFC 9457）の形で作る部品を作ります。この部の API のエラーは、すべてこの形にそろえます。

**作るもの**: [problem-json.mjs](problem-json.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `problem(status, { detail, instance } = {})` | 関数 | ステータスから `type`・`title`・`status` と、渡された `detail`・`instance` を持つ本文のオブジェクトを返す | する |
| `toErrors(issues)` | 関数 | zod の `issues` を、`errors` の配列（項目ごとの場所とメッセージ）にする | する |

**関数の形**（どちらも **Promise ではない**。投げない）:

| 呼び方 | 受け取るもの | 返すもの |
| --- | --- | --- |
| `problem(status, { detail, instance })` | ステータスの数、オプション（省略できる） | 本文のオブジェクト（`title` は `http.STATUS_CODES[status]`、無ければ `'Error'`） |
| `toErrors(issues)` | zod の `error.issues` の配列 | `{ pointer, detail }` の配列 |

**使うもの（思い出す）**: `http.STATUS_CODES`（`import http from 'node:http'`。`http.STATUS_CODES[404]` は `'Not Found'`）、配列の `map`・`join('/')`、zod の `issue.path`（`['tags', 1]`）と `issue.message`（本文5.1節の表）。


[problem-json.mjs](problem-json.mjs) に、2つの関数を作ってください（本文4.1節）。

- **`problem(status, { detail, instance })`**: Problem Details の本文のオブジェクトを返す
  - `problem(404)` → `{ type: 'about:blank', title: 'Not Found', status: 404 }`
  - `title` はステータスの名前（`http.STATUS_CODES[status]`）
  - `detail`・`instance` は、渡されたときだけ入れる（無ければキーごと入れない）
- **`toErrors(issues)`**: zod の `issues`（`[{ path: ['tags', 1], message: '…' }, …]`）を、`[{ pointer: '#/tags/1', detail: '…' }, …]` にする
  - `pointer` は `'#/'` の後に、`path` を `/` でつないだもの

| 呼び出し | 戻り値 |
| --- | --- |
| `problem(404)` | `{ type: 'about:blank', title: 'Not Found', status: 404 }` |
| `problem(422, { detail: 'title を入力してください', instance: '/api/tasks' })` | `{ type: 'about:blank', title: 'Unprocessable Entity', status: 422, detail: 'title を入力してください', instance: '/api/tasks' }` |
| `toErrors([{ path: ['title'], message: 'a' }, { path: ['tags', 1], message: 'b' }])` | `[{ pointer: '#/title', detail: 'a' }, { pointer: '#/tags/1', detail: 'b' }]` |

考えなくてよいこと: `path` の中の `~`・`/` のエスケープ（問題5で扱います）。

```sh
$ node --test problem-json.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文4.1節の `sendProblem` の中身（`http.STATUS_CODES`）、配列の `map`・`join`（第11章）。

ヒント2（手順）:

1. `problem` は、まず `{ type, title, status }` のオブジェクトを作る
2. `detail` が `undefined` でなければ `body.detail = detail`、`instance` も同じ
3. `toErrors` は、`issues.map` で1つずつ `{ pointer: '#/' + issue.path.join('/'), detail: issue.message }` にする

ヒント3（骨組み）:

```js
import http from 'node:http';

export function problem(status, { detail, instance } = {}) {
  const body = { type: 'about:blank', title: /* ? */, status };
  if (detail !== undefined) /* ? */;
  if (instance !== undefined) /* ? */;
  return body;
}

export function toErrors(issues) {
  return issues.map((issue) => ({ pointer: /* ? */, detail: issue.message }));
}
```

### 問題2 タスクを作るときの入力を zod で書く

**目的**: `POST /api/tasks` の入力の形を zod のスキーマで書きます。形の決まりを1か所に書き、確かめる処理を何度も書かないようにします。

**作るもの**: `task-schema.mjs` から export する zod のスキーマ `CreateTask`（関数は作らない）

`POST /api/tasks` の入力の形を、zod のスキーマ `CreateTask` にして、[task-schema.mjs](task-schema.mjs) から `export` してください（本文5.1節）。

| 項目 | 決まり |
| --- | --- |
| `title` | 文字列。前後の空白を取って 1〜100 文字。空のときの文は `title を入力してください` |
| `status` | `todo`・`doing`・`done` のどれか。無ければ `todo` |
| `dueDate` | 無くてよい。あれば `YYYY-MM-DD` の正しい日付 |
| `tags` | 空でない文字列の配列で、5 個まで。前後の空白は取る。無ければ `[]` |
| ほかの項目 | 間違い（知らない項目は断る） |

**使うもの（思い出す）**（どれも本文5.1節の表にあります）:

| 書き方 | 何をするか |
| --- | --- |
| `z.strictObject({ … })` | 決めた項目だけのオブジェクト（知らない項目は間違い） |
| `z.string().trim().min(1, '文').max(100, '文')` | 前後の空白を取ってから長さを確かめる。第2引数は間違いの文 |
| `z.enum([...]).default('todo')` | どれか1つ。無ければ既定の値 |
| `z.iso.date().optional()` | `YYYY-MM-DD` の正しい日付。無くてよい |
| `z.array(スキーマ).max(5).default([])` | 配列の1つずつをスキーマで確かめる。5個まで。無ければ `[]` |


| 入力 | `CreateTask.safeParse(入力)` の結果 |
| --- | --- |
| `{ title: ' 牛乳 ' }` | 合格。`data` は `{ title: '牛乳', status: 'todo', tags: [] }` |
| `{ title: 'a', dueDate: '2026-02-30' }` | 間違い（`path` は `['dueDate']`。2月30日は無い） |
| `{ title: 'a', tags: ['x', ' '] }` | 間違い（`path` は `['tags', 1]`。空白を取ると空） |
| `{ title: 'a', tags: ['1', '2', '3', '4', '5', '6'] }` | 間違い（`path` は `['tags']`。6 個は多すぎ） |
| `{ title: 'a', id: 1 }` | 間違い（知らない項目 `id`） |

```sh
$ node --test task-schema.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文5.1節の `zod-try.mjs` の `CreateTask` と、書き方の表（`z.iso.date()`・`.optional()`・`.default()`・`z.strictObject`）。

ヒント2（手順）:

1. 本文の `CreateTask` をそのまま写す（`title`・`status`・`tags`）
2. `dueDate: z.iso.date().optional()` を足す
3. 知らない項目を断るので、`z.object` ではなく `z.strictObject` になっているか確かめる

ヒント3（骨組み）:

```js
import { z } from 'zod';

export const CreateTask = z.strictObject({
  title: z.string().trim().min(1, 'title を入力してください').max(100),
  status: /* ? */,
  dueDate: /* ? */,
  tags: z.array(/* ? */).max(5).default([]),
});
```

### 問題3 `limit` を確かめ、次のページの URL を作る

**目的**: 一覧の `?limit=` を確かめる関数と、次のページの URL を作る関数を作ります。第25章のページ分けの部品です。

**作るもの**: [limit.mjs](limit.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `parseLimit(value)` | 関数 | `limit` を確かめ、`{ ok: true, value }`（無ければ 20）か `{ ok: false }` を返す | する |
| `nextLink(pathname, query, nextCursor)` | 関数 | 今のクエリに `cursor` を足した次のページの URL を返す（次が無ければ `null`） | する |

**関数の形**（どちらも **Promise ではない**。投げない）:

| 呼び方 | 受け取るもの | 返すもの |
| --- | --- | --- |
| `parseLimit(value)` | `req.query.limit`（`undefined`・文字列・配列） | `{ ok: true, value: 数 }` か `{ ok: false }` |
| `nextLink(pathname, query, nextCursor)` | パス、`req.query` の形のオブジェクト、文字列か `null` | URL の文字列か `null` |

**使うもの（思い出す）**: 正規表現 `/^[1-9][0-9]{0,2}$/`（1〜3桁で先頭が 0 でない）と `Number`、`new URLSearchParams(オブジェクト)`・`set('cursor', …)`・テンプレート文字列の中の `${params}`（`toString()` で `a=1&b=2` の形。値はエンコードされる。第20章）。


一覧の API で使う2つの関数を、[limit.mjs](limit.mjs) に作ってください（本文5.2節・6節）。

- **`parseLimit(value)`**: `req.query.limit` を確かめる
  - 無い（`undefined`）なら `{ ok: true, value: 20 }`
  - `'1'`〜`'100'` の整数の形なら `{ ok: true, value: 数 }`
  - それ以外（`'0'`、`'101'`、`''`、`' 20'`、`'2e1'`、`'05'`、配列など）は `{ ok: false }`
- **`nextLink(pathname, query, nextCursor)`**: 次のページの URL を作る
  - `nextCursor` が `null` なら `null`（次のページが無い）
  - それ以外は、今のクエリ（`query`）を残したまま、`cursor` を `nextCursor` にした URL
  - `nextLink('/api/tasks', { status: 'todo', limit: '20' }, 'abc')` → `'/api/tasks?status=todo&limit=20&cursor=abc'`

| 呼び出し | 戻り値 |
| --- | --- |
| `parseLimit(undefined)` | `{ ok: true, value: 20 }` |
| `parseLimit('1')`・`parseLimit('100')` | `{ ok: true, value: 1 }`・`{ ok: true, value: 100 }` |
| `parseLimit('0')`・`('101')`・`('')`・`(' 20')`・`('2e1')`・`('05')`・`(['1', '2'])` | どれも `{ ok: false }` |
| `nextLink('/api/tasks', { cursor: 'old' }, 'new')` | `'/api/tasks?cursor=new'`（前の `cursor` は置き換える） |
| `nextLink('/api/tasks', { q: '牛乳 卵' }, 'a.b')` | `'/api/tasks?q=%E7%89%9B%E4%B9%B3+%E5%8D%B5&cursor=a.b'`（値はエンコードされる） |
| `nextLink('/api/tasks', {}, null)` | `null` |

```sh
$ node --test limit.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文5.2節の正規表現 `/^[1-9][0-9]{0,2}$/`、`URLSearchParams` の `set`（第2部 第10章）、テンプレート文字列。

ヒント2（手順）:

1. `parseLimit`: `undefined` なら既定の 20
2. 文字列でない（配列など）か、正規表現に合わなければ `{ ok: false }`（`typeof value !== 'string'` を先に見る）
3. `Number(value)` が 100 以下なら `{ ok: true, value: 数 }`、それ以外は `{ ok: false }`
4. `nextLink`: `nextCursor === null` なら `null`
5. `new URLSearchParams(query)` を作り、`set('cursor', nextCursor)`。`` `${pathname}?${params}` `` を返す

ヒント3（骨組み）:

```js
export function parseLimit(value) {
  if (value === undefined) return { ok: true, value: 20 };
  if (typeof value !== 'string' || !/* ? */.test(value)) return { ok: false };
  const n = Number(value);
  return n <= 100 ? /* ? */ : { ok: false };
}

export function nextLink(pathname, query, nextCursor) {
  if (nextCursor === null) return null;
  const params = new URLSearchParams(query);
  /* ? */;
  return `${pathname}?${params}`;
}
```

### 問題4 API の設計をレビューして、直す（調べる問題）

**目的**: コードを書く前に、API の設計書を読んで、URL・メソッド・ステータスコードの問題を見つけます。

**作るもの**: 見つけた問題と、直した設計（`review-api.md` に書き足す）

[review-api.md](review-api.md) は、ある人が書いた「タスク管理 API」の設計書です。コードを書く前に、設計だけを読んで問題を見つけます。

1. 問題点を、少なくとも 10 個挙げてください。それぞれ「何が困るのか」（使う人・ブラウザ・キャッシュ・プロキシ・セキュリティのどれにとって）も書きます
2. 直した設計を、同じ表の形で書いてください。メソッド・URL・成功のときのステータス・主なエラーのステータスを入れます
3. エラーの本文の例を、Problem Details（本文 4節）の形で1つ書いてください

ヒント1（使うもの）: 本文2節（リソースと URL）、3節（メソッドとステータスコード、安全と冪等の表）、4節（エラーの形）の表。

ヒント2（手順）: 設計書の表を1行ずつ読み、「URL に動詞が入っていないか」「メソッドは安全・冪等の表に合うか」「成功のステータスは 3.2節の表に合うか」「エラーの形はそろっているか」の4つを確かめます。特に `GET /deleteTask` は、「誰が、いつ、そのリクエストを送るか」（ブラウザの先読み、クローラ、キャッシュ）を考えてみてください。

---

## 応用

### 問題5 エラーを Problem Details の形にそろえる

**目的**: どんなエラーも `application/problem+json` で返すように、エラーのクラスと、404・エラーのミドルウェアを完成させます。成果物の API のエラーの形になります。

**作るもの**: [problem.mjs](problem.mjs) に、次の5個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `class HttpProblem` | クラス | ステータス・`title`・`detail`・`errors` を持つエラーのクラス（`status` が 400〜599 でなければ `RangeError`） | する |
| `toPointer(path)` | 関数 | zod の `path`（`['tags', 1]`）を JSON Pointer（`#/tags/1`）にする（`~` と `/` はエスケープ） | する |
| `send(res, status, { type = 'about:blank', title, detail, instance, errors } = {})` | 関数 | problem+json の本文を作って送る（`undefined` の項目は出さない）。`notFound` と `problemHandler` の両方で使う | しない |
| `notFound()` | 関数 | 404 を problem+json で返すミドルウェアを返す | する |
| `problemHandler({ log = console.error } = {})` | 関数 | エラーを problem+json にするエラーのミドルウェアを返す（`HttpProblem`・zod のエラー・読めない JSON・思わぬエラーを分ける） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `new HttpProblem(status, { type, title, detail, errors, headers })` | ステータス、オプション（省略できる） | `Error` の仲間。`message` は `detail ?? title ?? 'HTTP ' + status` | `status` が 400〜599 の整数でなければ `RangeError` |
| `toPointer(path)` | `['tags', 1]` | `'#/tags/1'`（**Promise ではない**） | 投げない |
| `notFound()` | なし | ミドルウェア `(req, res) => …` | 投げない |
| `problemHandler({ log })` | 500 のときに呼ぶ関数（既定 `console.error`） | エラーのミドルウェア `(err, req, res, next) => …`（引数4つ） | 投げない |
| `send(res, status, { … })` | `res`、ステータス、本文の項目 | 何も返さない。`res.status(status).type('application/problem+json').send(JSON.stringify(本文))` で送る（`res.json` は Content-Type を `application/json` にしてしまうため） | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `ZodError`・`err.issues` | 本文5.1節（もう import してあります） | zod の `parse` が投げるエラー・間違いの配列 |
| `err.type`（`express.json()` のエラー） | 本文4.3節 | 壊れた JSON は `'entity.parse.failed'`、大きすぎれば `'entity.too.large'`、知らない charset は `'charset.unsupported'`、知らない圧縮は `'encoding.unsupported'`（415）、途中で切れたら `'request.aborted'`（400） |
| `res.set(オブジェクト)` | 第23章 | ヘッダをまとめて付ける |
| 問題1の `problem`・`toErrors` | 問題1 | 本文の形。ここでは `title` を `TITLES` の表から決める |


[problem.mjs](problem.mjs) の `HttpProblem`・`notFound`・`problemHandler` を完成させて、どんなエラーも `application/problem+json`（RFC 9457）で返すようにしてください。サンプルの [http-problem.mjs](../samples/http-problem.mjs) は簡単な形なので、それを、実際に使える形にします。

- 本文は `{ type, title, status, detail?, instance, errors? }`。`type` の既定は `about:blank`、`title` の既定はステータスの名前（表に無ければ `Error`）、`instance` は `req.originalUrl`。値の無い項目は出さない
- `HttpProblem` の `status` は 400〜599 の整数だけ。それ以外は作る時点で `RangeError`。`headers` を渡したら、応答に付ける
- `notFound()` は、どのルートにもないリクエストに 404 を返すミドルウェア。`detail` は `GET /nothing はありません` の形
- zod の `ZodError` は 422。`errors` を `[{ pointer, detail }]` にする。`pointer` は JSON Pointer（RFC 6901）で、`['tags', 1]` なら `#/tags/1`。名前の中の `~` は `~0`、`/` は `~1` にする
- `express.json()` の失敗は `err.type` で見分ける: 壊れた JSON は 400、大きすぎると 413、知らない charset は 415
- Express やパッケージが付けた 400 番台（壊れた `%xx` など）は、そのステータスで返す。ただし、文は自分で書いたものではないので `detail` に出さない
- それ以外の例外は 500。`detail` を出さない。`log(err)` に渡すのは 500 のときだけ（客の間違いでログをうめない）
- もう途中まで送っていたら、自分で返さずに `next(err)`（Express が接続を切る）

`problemHandler` が受け取るものと返すもの（上から順に調べます）:

| 受け取った `err` | 見分け方 | ステータス | `detail` | `log(err)` |
| --- | --- | --- | --- | --- |
| （もう送り始めている） | `res.headersSent` が `true` | — （`next(err)`） | — | しない |
| `HttpProblem` | `err instanceof HttpProblem` | `err.status` | `err.detail`（`err.headers` があれば `res.set(err.headers)`） | しない |
| zod の間違い | `err instanceof ZodError` | 422 | 無し。`errors` に `[{ pointer, detail: issue.message }]` | しない |
| 壊れた JSON | `err.type === 'entity.parse.failed'` | 400 | 自分で書いた文（例: `JSON の形が正しくありません`） | しない |
| 大きすぎるボディ | `err.type === 'entity.too.large'` | 413 | 自分で書いた文 | しない |
| 知らない charset | `err.type === 'charset.unsupported'` | 415 | 自分で書いた文 | しない |
| 知らない圧縮 | `err.type === 'encoding.unsupported'` | 415 | 自分で書いた文 | しない |
| 途中で切れた | `err.type === 'request.aborted'` | 400 | 自分で書いた文 | しない |
| ほかの 400 番台 | `err.status`（か `err.statusCode`）が 400〜499 | そのまま | 無し | しない |
| それ以外 | — | 500 | 無し | する |

`title` は、`HttpProblem` で決めたものがあればそれ、無ければファイルの上の `TITLES` の表（422 は `Unprocessable Content`）、表にも無ければ `Error` です。`pointer` の例: `['title']` → `#/title`、`['tags', 1]` → `#/tags/1`、`[]` → `#`、`['a/b', 'c~d']` → `#/a~1b/c~0d`。

段階に分けて進められます。

| 段階 | 作るもの | 確かめるテスト | 書く前の失敗 |
| --- | --- | --- | --- |
| 5-1 | 本文を送る関数と、`HttpProblem`（status の確かめ・`title` の既定） | `node --test --test-name-pattern='^(1\|2\|11\|12)\.' problem.test.mjs` | 4 個すべて |
| 5-2 | `notFound()` | `node --test --test-name-pattern='^3\.' problem.test.mjs` | 1 個 |
| 5-3 | `ZodError` と JSON Pointer | `node --test --test-name-pattern='^(4\|5)\.' problem.test.mjs` | 2 個すべて |
| 5-4 | `express.json()` の失敗と、ほかの 400 番台 | `node --test --test-name-pattern='^(6\|7)\.' problem.test.mjs` | 2 個すべて |
| 5-5 | 500・ログ・送り始めた後 | `node --test --test-name-pattern='^(8\|9\|10)\.' problem.test.mjs` | 3 個中 2 個 |

```sh
$ node --test problem.test.mjs
```

ヒント1（使うもの）: 本文4.2節の表、`instanceof`、`res.headersSent`（第17章）、`res.set(オブジェクト)`、`String#replaceAll`、`Number.isInteger`。

ヒント2（手順）:

1. `HttpProblem` の `constructor` の最初で、`Number.isInteger(status)` かつ 400〜599 でなければ `throw new RangeError(…)`（`super` より前に書いてよい）
2. `send(res, status, { type, title, detail, instance, errors })` という関数を1つ作る。`title ?? TITLES[status] ?? 'Error'` で既定を決め、`undefined` の項目は入れず、`res.status(status).type('application/problem+json').send(JSON.stringify(body))`
3. `notFound()` は、`send(res, 404, …)` で、`detail` に `` `${req.method} ${req.path} はありません` ``、`instance` に `req.originalUrl` を入れる
4. `toPointer(path)` を作る: 1つずつ `String(p)` にして `~` → `~0`、`/` → `~1` の順に置き換え、前に `/` を付けてつなぎ、頭に `#`
5. `problemHandler` の中は、上の表の順に `if` を並べる。`log(err)` は最後の 500 のときだけ

ヒント3（骨組み）:

```js
export function toPointer(path) {
  return `#${path.map((p) => `/${String(p).replaceAll('~', '~0').replaceAll('/', '~1')}`).join('')}`;
}

function send(res, status, { type = 'about:blank', title, detail, instance, errors } = {}) {
  const body = { type, title: /* ? */, status };
  if (detail !== undefined) body.detail = detail;
  /* ? instance と errors も同じ */
  res.status(status).type('application/problem+json').send(JSON.stringify(body));
}

const BODY_ERRORS = {
  'entity.parse.failed': [400, 'JSON の形が正しくありません'],
  'entity.too.large': [413, 'ボディが大きすぎます'],
  'charset.unsupported': [415, 'この文字コードは使えません。UTF-8 で送ってください'],
};

export function problemHandler({ log = console.error } = {}) {
  return (err, req, res, next) => {
    if (res.headersSent) return next(err);
    const instance = req.originalUrl;
    if (err instanceof HttpProblem) {
      if (err.headers) res.set(err.headers);
      return send(res, err.status, { /* ? */ });
    }
    if (err instanceof ZodError) {
      const errors = err.issues.map((i) => ({ pointer: toPointer(i.path), detail: i.message }));
      return send(res, 422, { instance, errors });
    }
    if (BODY_ERRORS[err.type]) {
      const [status, detail] = BODY_ERRORS[err.type];
      return send(res, status, { detail, instance });
    }
    const status = err.status ?? err.statusCode;
    if (/* ? 400〜499 の整数 */) return send(res, status, { instance });
    log(err);
    send(res, 500, { instance });
  };
}
```

### 問題6 一覧のクエリを zod で確かめる

**目的**: 一覧のクエリ（絞り込み・並べ方・件数・日付）を zod で確かめ、間違いを全部集めて 400 にします。

**作るもの**: [query.mjs](query.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `one(schema)` | 関数 | 同じ名前のクエリが2回来て配列になったら断る、という確かめを `schema` に足したスキーマを返す（Express 5 の `req.query` の値は文字列か配列のため） | しない |
| `parseListQuery(query)` | 関数 | `req.query` を確かめて使える形にする。間違いはすべて集めて 400 の `HttpProblem` を投げる | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `parseListQuery(query)` | `req.query`（`undefined` なら `{}` として読む） | 上の表のオブジェクト（**Promise ではない**） | 間違いがあれば `HttpProblem(400, { title: 'クエリが正しくありません', errors })` を投げる |
| `one(schema)` | zod のスキーマ | 新しいスキーマ: 値が文字列でなければ間違い（配列なら「1回だけ指定してください」）。文字列なら `schema` で確かめる | — |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `HttpProblem` | 本文4.2節（`../samples/http-problem.mjs`。もう import してあります） | `new HttpProblem(400, { title, errors })` |
| `z.string({ error: (issue) => 文 })` | 本文5.1節 | 間違いの文を関数で決める。`issue.input` が受け取った値（`Array.isArray(issue.input)` で配列か分かる） |
| `.transform(関数)`・`.pipe(スキーマ)`・`.regex(re, 文)`・`.default(値)`・`.optional()` | 本文5.1節の表 | 変える・変えた後をもう一度確かめる・正規表現・既定・無くてよい |
| `z.strictObject({…}).transform(({ … }) => ({ … }))` | 本文5.1節 | 確かめた後、返す形（`sort` を `{ field, desc }` に、`due_before` を `dueBefore` に）に作り直す |
| `issue.code === 'unrecognized_keys'`・`issue.keys` | 本文5.1節の表 | 知らない項目の間違い。`issue.keys` に知らない名前の配列が入る（`path` は `[]`） |
| `issue.path[0]` | 同じ | 間違いのあった名前（`'limit'` など） |
| `[...new Set(list)]` | 第11章7.4節 | 同じものを1つにする |


[query.mjs](query.mjs) の `ListQuery` と `parseListQuery(query)` を直して、`GET /api/tasks?status=todo,doing&sort=-dueDate&limit=50&due_before=2026-11-30` のようなクエリを、安全に読めるようにしてください。

| 名前 | 形 | 既定 | 返す値 |
| --- | --- | --- | --- |
| `status` | `todo`・`doing`・`done` をカンマで区切る（同じものは1つに） | なし | `['todo', 'doing']` |
| `sort` | `createdAt`・`dueDate`・`title`（前に `-` で逆順） | `-createdAt` | `{ field: 'createdAt', desc: true }` |
| `limit` | 1〜100 の、数字だけの文字列（`020`・`2e1`・` 20` はだめ） | 20 | `50` |
| `cursor` | 1〜512 文字 | なし | そのまま |
| `due_before` | `YYYY-MM-DD` | なし | `dueBefore: '2026-11-30'` |

- 知らない名前は 400。名前ごとに1つずつ `{ parameter, detail }` を入れる
- `?limit=1&limit=2` のように同じ名前が2回あると、Express 5 では配列になる。これも 400
- 間違いは最初の1つで止めず、すべて集めてから、まとめて `HttpProblem(400, { errors })` を投げる。`parameter` と `detail` がまったく同じものは1つにまとめる（`status=todo,x,y` で同じ文が2回出るため）

| `query`（`req.query` の形） | 結果 |
| --- | --- |
| `{}` | `{ status: undefined, sort: { field: 'createdAt', desc: true }, limit: 20, cursor: undefined, dueBefore: undefined }` |
| `{ status: 'todo,doing,todo', sort: 'title', limit: '50' }` | `status: ['todo', 'doing']`、`sort: { field: 'title', desc: false }`、`limit: 50` |
| `{ limit: '020' }`・`{ limit: '101' }` | 400。`errors` に `{ parameter: 'limit', detail: … }` |
| `{ status: 'todo,later' }` | 400（`parameter: 'status'`） |
| `{ sort: 'password' }` | 400（`parameter: 'sort'`） |
| `{ limit: ['1', '2'] }` | 400（`parameter: 'limit'`。配列は「1回だけ」の間違い） |
| `{ page: '2', 'a[b]': '1' }` | 400。`errors` は `[{ parameter: 'page', … }, { parameter: 'a[b]', … }]` の2つ |
| `{ limit: 'x', sort: 'y' }` | 400。`errors` は `limit` と `sort` の2つ（最初の1つで止めない） |

`detail` の文はテストでは確かめません。自分で分かる文にしてください。考えなくてよいこと: `cursor` の中身が正しいか（問題7）、`due_before` が過去か未来か。

段階に分けて進められます。

| 段階 | 直すもの | 確かめるテスト | 書く前の失敗 |
| --- | --- | --- | --- |
| 6-1 | 1つずつの値の形（`status`・`sort`・`limit`・`due_before`） | `node --test --test-name-pattern='^[1-6]\.' query.test.mjs` | 6 個中 5 個 |
| 6-2 | 知らない名前・配列・間違いを集める | `node --test --test-name-pattern='^([7-9]\|10)\.' query.test.mjs` | 4 個すべて |

```sh
$ node --test query.test.mjs
```

ヒント1（使うもの）: 本文5.1〜5.2節の zod の表（`.regex`・`.transform`・`.pipe`・`{ error }`・`issue.code`・`issue.keys`）、`new Set`（第11章 7.4節）。

ヒント2（手順）:

1. 「1回だけの文字列」を作る関数 `one(schema)` を書く: `z.string({ error: … })` で配列なら「1回だけ」の文にし、`.pipe(schema)` で中身を確かめる
2. `status`: `z.string().transform((s) => s.split(','))` で配列にし、`.pipe(z.array(z.enum([…])))`、最後に `.transform((list) => [...new Set(list)])` で同じものを1つに
3. `sort`: `z.enum(SORTS)`、`limit`: 本文5.2節の `Limit` と同じ形、`due_before`: `z.iso.date()`
4. それぞれを `one(…)` で包み、`.optional()` か `.default(…)` を付ける。全体は `z.strictObject`
5. `parseListQuery` では `r.error.issues` を1つずつ見て、`code === 'unrecognized_keys'` なら `issue.keys` の名前ごとに1つ、それ以外は `{ parameter: String(issue.path[0]), detail: issue.message }` を集める

ヒント3（骨組み）:

```js
const one = (schema) =>
  z.string({ error: (i) => (Array.isArray(i.input) ? '1回だけ指定してください' : '文字列で指定してください') }).pipe(schema);

export const ListQuery = z
  .strictObject({
    status: one(z.string().transform((s) => s.split(',')).pipe(/* ? */).transform((list) => [...new Set(list)])).optional(),
    sort: one(/* ? */).default('-createdAt'),
    limit: one(z.string().regex(/^[1-9][0-9]{0,2}$/).transform(Number).pipe(z.number().max(100))).default(20),
    cursor: one(z.string().min(1).max(512)).optional(),
    due_before: one(/* ? */).optional(),
  })
  .transform(/* ひな形のまま（status は split しなくてよくなる） */);

export function parseListQuery(query) {
  const r = ListQuery.safeParse(query ?? {});
  if (r.success) return r.data;
  const errors = [];
  for (const issue of r.error.issues) {
    if (issue.code === 'unrecognized_keys') {
      for (const key of issue.keys) errors.push(/* ? */);
    } else {
      errors.push({ parameter: String(issue.path[0] ?? ''), detail: issue.message });
    }
  }
  throw new HttpProblem(400, { title: 'クエリが正しくありません', errors });
}
```

---

## 発展

### 問題7 カーソルでページを分ける

**目的**: 「何件目から」ではなく「どの値の次から」でページを分ける、キーセット・ページネーションを作ります。署名したカーソルで、書き換えられた続きの位置を断ります。第6部で SQL にします。

**作るもの**: [cursor.mjs](cursor.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `cmp(a, b)` | 関数 | 並べ方の値（`null` を含む）とid で、2つのタスクの順番を -1・0・1 で返す | しない |
| `paginate(items, { sort = '-createdAt', limit = 20, cursor, secret })` | 関数 | そのページの `items` と、次のページの `nextCursor` を返す（カーソルが壊れていれば `CursorError`） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `paginate(items, { sort, limit, cursor, secret })` | タスクの配列（`{ id, title, createdAt, … }`）、並べ方、件数、前のページの `nextCursor`（無ければ `undefined`）、署名の鍵 | `{ items, nextCursor }`（**Promise ではない**） | `limit` が違えば `RangeError('limit は 1〜100 の整数です')`。カーソルがだめなら `CursorError`（`new CursorError()`、`sort` が違うときは `new CursorError('このカーソルは、別の並べ方で作られたものです')`） |
| `cmp(a, b)` | 2つの値 | `a < b` なら -1、`a > b` なら 1、ほかは 0 | 投げない |
| `CursorError` | （もう書いてあります） | — | — |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `signJson(data, secret)`・`unsignJson(token, secret)` | 第22章 問題6（`../../lib/signed.mjs`。もう import してあります） | 署名付きの文字列を作る・確かめて `data` を返す（書き換え・別の鍵なら `null`。投げない） |
| `[...items].sort((a, b) => …)` | 第11章7.2節 | コピーしてから並べる（元の配列は変えない）。比べる関数の `a || b` は「`a` が 0 なら `b`」 |
| `filter`・`slice(0, limit)`・`at(-1)` | 第11章 | 続きだけ・先頭から `limit` 件・最後の1つ |
| 「1件多く見る」 | 本文6.2節 | 残りが `limit` より多ければ次のページがある |


[cursor.mjs](cursor.mjs) の `paginate(items, { sort, limit, cursor, secret })` を、キーセット・ページネーション（本文 6.2節）にしてください。今のひな形は「先頭から `limit` 件」を返すだけです。

- `sort` は `'-createdAt'`（新しい順）・`'createdAt'`（古い順）・`'title'` のように、項目の名前と向き。値が同じものは `id` で並べる（向きは `sort` と同じ）
- 返すものは `{ items, nextCursor }`。次のページが無ければ `nextCursor` は `null`。ちょうど割り切れるときに、空のページを作らない
- カーソルには「前のページの最後の項目の、並べ替えの値と `id`」と `sort` を入れ、`lib/signed.mjs` の `signJson` で署名する。次のページは「その値より後ろ」から始める（位置ではなく値で探すので、前に増えても、その項目が消されても、ずれない）
- 書き換えたカーソル、別の鍵のカーソル（`unsignJson` が `null`）、中身がオブジェクトでない・最後の値が無い・`id` が整数でないカーソル、別の `sort` で作ったカーソルは `CursorError`
- `limit` は 1〜100 の整数。それ以外は `RangeError`。元の配列を並べ替えない

テストで使う 7 件（`createdAt` は分だけ書きます。id 3・4・5 は同じ時刻）と、`limit: 3` で最後までたどったときの id:

| id | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `title` | c | a | b | b | e | d | f |
| `createdAt`（分） | 1 | 2 | 3 | 3 | 3 | 4 | 5 |

| `sort` | 1ページ目 | 2ページ目 | 3ページ目 |
| --- | --- | --- | --- |
| `'-createdAt'` | 7, 6, 5 | 4, 3, 2 | 1（`nextCursor` は `null`） |
| `'createdAt'` | 1, 2, 3 | 4, 5, 6 | 7 |
| `'title'` | 2, 3, 4 | 1, 6, 5 | 7 |

`'-createdAt'` の1ページ目の `nextCursor` の中身（`signJson` に渡すもの）は `{ s: '-createdAt', v: '2026-11-05T00:03:00.000Z', id: 5 }` です（名前は自由ですが、並べ方・最後の値・最後の id の3つを入れます）。

段階に分けて進められます。

| 段階 | 作るもの | 確かめるテスト | 書く前の失敗 |
| --- | --- | --- | --- |
| 7-1 | 並べ方（同じ値は id）とカーソルを作る・読む | `node --test --test-name-pattern='^[1-4]\.' cursor.test.mjs` | 4 個すべて |
| 7-2 | 位置ではなく値で続きを探す | `node --test --test-name-pattern='^[56]\.' cursor.test.mjs` | 2 個すべて |
| 7-3 | 正しくないカーソルは `CursorError` | `node --test --test-name-pattern='^[78]\.' cursor.test.mjs` | 2 個すべて |
| 7-4 | `limit` の確かめ、元の配列を変えない | `node --test --test-name-pattern='^9\.' cursor.test.mjs` | 1 個 |

```sh
$ node --test cursor.test.mjs
```

考えてみてください: カーソルに署名をしないと、何が起きますか。カーソルの中身は客に見られても困りませんが、作り変えられると困るのはなぜでしょう（データベースを使う第6部では、カーソルの値がそのまま SQL の条件になります）。

ヒント1（使うもの）: 本文6.2節（キーセット）、`signJson`・`unsignJson`（第22章 練習問題6。`unsignJson` は正しくなければ `null`）、配列の `sort`・`filter`・`slice`・`at(-1)`。

ヒント2（手順）:

1. `limit` を確かめる（`Number.isInteger` と 1〜100）
2. 比べる関数 `order(a, b)` を作る: まず `field` の値、同じなら `id` で比べ、`desc` なら符号を逆にする
3. `[...items].sort(order)` で、コピーを並べる
4. `cursor` があれば `unsignJson(cursor, secret)` で読む。`null` や形が違えば `CursorError`、`s` が今の `sort` と違えば `CursorError`
5. 読んだ値から「最後の項目の代わり」`{ [field]: v, id }` を作り、`sorted.filter((x) => order(x, last) > 0)` で、それより後ろだけにする
6. 先頭から `limit` 件を取り、残りが `limit` より多いときだけ、取った最後の項目から `nextCursor` を作る

ヒント3（骨組み）:

```js
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

export function paginate(items, { sort = '-createdAt', limit = 20, cursor, secret }) {
  if (/* ? */) throw new RangeError('limit は 1〜100 の整数です');
  const desc = sort.startsWith('-');
  const field = desc ? sort.slice(1) : sort;
  const dir = desc ? -1 : 1;
  const order = (a, b) => dir * (cmp(a[field], b[field]) || /* ? */);
  const sorted = [...items].sort(order);

  let rest = sorted;
  if (cursor !== undefined) {
    const pos = unsignJson(cursor, secret);
    if (!pos || typeof pos !== 'object' || !Number.isInteger(pos.id)) throw new CursorError();
    if (/* ? */) throw new CursorError('このカーソルは、別の並べ方で作られたものです');
    const last = { [field]: pos.v, id: pos.id };
    rest = sorted.filter((x) => /* ? */);
  }

  const page = rest.slice(0, limit);
  const tail = page.at(-1);
  const nextCursor = rest.length > limit ? signJson({ s: sort, v: tail[field], id: tail.id }, secret) : null;
  return { items: page, nextCursor };
}
```

### 問題8 `If-Match`・`If-None-Match` を正しく確かめる

**目的**: `If-Match`・`If-None-Match` を、HTTP の仕様（RFC 9110）どおりの比べ方と順番で確かめます。同時に2人が書き換えたときに、片方の変更が消えるのを防ぎます。

**作るもの**: [preconditions.mjs](preconditions.mjs) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `parseEntityTags(header)` | 関数 | ヘッダの値を、ETag の配列（`*` なら `'*'`、無ければ `[]`）にする | する |
| `strongMatch(a, b)` | 関数 | 強い比べ方: どちらも強い ETag（`W/` が無い）で、中身が同じか（`If-Match` で使う） | しない |
| `weakMatch(a, b)` | 関数 | 弱い比べ方: `W/` を気にせず、中身が同じか（`If-None-Match` で使う） | しない |
| `evaluatePreconditions({ method, ifMatch, ifNoneMatch, etag, exists, requireIfMatch = false })` | 関数 | `'proceed'`・304・412・428 のどれかを返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**（どれも **Promise ではない**。投げない）:

| 呼び方 | 受け取るもの | 返すもの |
| --- | --- | --- |
| `parseEntityTags(header)` | ヘッダの値（文字列・`undefined`・`null`） | `'*'` か `{ weak, tag }` の配列 |
| `strongMatch(a, b)`・`weakMatch(a, b)` | `{ weak, tag }` を2つ | `true`・`false` |
| `evaluatePreconditions({ … })` | メソッド、2つのヘッダ（無ければ `undefined`）、今の ETag（`'"3"'` の形）、今あるか、`If-Match` を求めるか | `'proceed'`・`304`・`412`・`428` |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| 正規表現のフラグ `y`（sticky） | ここで初めて使う | `g` と同じく `lastIndex` から探すが、**ちょうど `lastIndex` の位置から**あてはまるときだけ見つかる（途中を飛ばさない）。`while (re.lastIndex < s.length && (m = re.exec(s)))` で、前から1つずつ取り出し、形が崩れた所で止まる |
| `/\s*(W\/)?"([\x21\x23-\x7e\x80-\xff]*)"\s*(?:,\|$)/y` | 第11章10節（グループ・`?`・`[…]`） | 「空白、あれば `W/`、`"` と中身（`"` 以外の見える文字）と `"`、空白、`,` か終わり」を1つ。グループ1が `W/`、グループ2が中身 |
| 今の ETag を `{ weak, tag }` にする | この問題 | `exists && etag ? parseEntityTags(etag)[0] : undefined` |


サンプルの [etag-demo.mjs](../samples/etag-demo.mjs) は、`If-Match` を「文字列が同じか」で比べました。ふつうの使い方では動きますが、HTTP の仕様（RFC 9110 13.1・13.2.2）どおりではありません。[preconditions.mjs](preconditions.mjs) の2つの関数を、仕様どおりにしてください。

- `parseEntityTags(header)`: `'"a", W/"b"'` を `[{ weak: false, tag: 'a' }, { weak: true, tag: 'b' }]` に、`'*'` を `'*'` にする。ETag の中には `,` を書けるので、`split(',')` では読めない。形の正しくないものは入れない
- `evaluatePreconditions({ method, ifMatch, ifNoneMatch, etag, exists, requireIfMatch })` は `'proceed'`・`304`・`412`・`428` のどれかを返す
  1. `requireIfMatch` で、GET・HEAD 以外なのに `If-Match` も `If-None-Match` も無ければ 428
  2. `If-Match` があれば、**強い比べ方**（`W/` が付いたものは、どちらにあってもあてはまらない）で、どれか1つが今の ETag と同じなら進む。`*` は「今あるなら」。あてはまらなければ 412
  3. `If-None-Match` があれば、**弱い比べ方**（`W/` を気にしない）で比べる。`*` は「今あるなら」。あてはまったら、GET・HEAD は 304、それ以外は 412
  4. どれにも引っかからなければ `'proceed'`

| 呼び出し | 戻り値 |
| --- | --- |
| `parseEntityTags('"a", W/"b"')` | `[{ weak: false, tag: 'a' }, { weak: true, tag: 'b' }]` |
| `parseEntityTags('"a,b"')` | `[{ weak: false, tag: 'a,b' }]` |
| `parseEntityTags('abc')`・`parseEntityTags(undefined)` | `[]` |

| `method` | `ifMatch` | `ifNoneMatch` | 今の `etag`・`exists` | 戻り値 |
| --- | --- | --- | --- | --- |
| PATCH | `"3"` | | `"3"`・true | `'proceed'` |
| PATCH | `"2"` | | `"3"`・true | 412 |
| PATCH | `W/"3"` | | `"3"`・true | 412（強い比べ方では `W/` はあてはまらない） |
| PATCH | `"1", "3"` | | `"3"`・true | `'proceed'`（どれか1つ） |
| PATCH | `*` | | 無し・false | 412 |
| GET | | `W/"3"` | `"3"`・true | 304（弱い比べ方） |
| GET | | `"2"` | `"3"`・true | `'proceed'` |
| PUT | | `*` | 無し・false | `'proceed'`（まだ無いので作ってよい） |
| PUT | | `*` | `"1"`・true | 412 |
| PATCH（`requireIfMatch: true`） | | | `"3"`・true | 428 |
| GET（`requireIfMatch: true`） | | | `"3"`・true | `'proceed'` |

段階に分けて進められます。

| 段階 | 作るもの | 確かめるテスト | 書く前の失敗 |
| --- | --- | --- | --- |
| 8-1 | `parseEntityTags` | `node --test --test-name-pattern='^[123]\.' preconditions.test.mjs` | 3 個すべて |
| 8-2 | `If-Match`（強い比べ方・`*`） | `node --test --test-name-pattern='^[456]\.' preconditions.test.mjs` | 3 個中 2 個 |
| 8-3 | `If-None-Match`（弱い比べ方・`*`・304 と 412） | `node --test --test-name-pattern='^[789]\.' preconditions.test.mjs` | 3 個すべて |
| 8-4 | 順番と 428 | `node --test --test-name-pattern='^1[012]\.' preconditions.test.mjs` | 3 個中 1 個 |

```sh
$ node --test preconditions.test.mjs
```

考えてみてください: `PUT /api/tasks/7` を「まだ無いときだけ作る」には、どのヘッダを送ればよいでしょう。また、Express の自動の ETag（本文から作る弱い ETag）を `If-Match` に使えないのはなぜでしょう。

ヒント1（使うもの）: 本文7節、正規表現の `y` フラグと `lastIndex`・`exec`（第11章10節。`y` は「`lastIndex` の位置からちょうど始まるものだけ」に合う）、配列の `some`。

ヒント2（手順）:

1. `parseEntityTags`: 正規表現 `/\s*(W\/)?"([^"]*)"\s*(?:,|$)/y` で、前から1つずつ取り出す。合わなくなったら止める（`exec` が `null`）。`m[1]` があれば弱い ETag
2. 今の ETag（`etag`）も `parseEntityTags(etag)[0]` で `{ weak, tag }` にする（`exists` が false なら無し）
3. 強い比べ方 `(a, b) => !a.weak && !b.weak && a.tag === b.tag`、弱い比べ方 `(a, b) => a.tag === b.tag` を作る
4. 428 → If-Match → If-None-Match の順に調べる（問題文の 1〜4）

ヒント3（骨組み）:

```js
export function parseEntityTags(header) {
  if (header === undefined || header === null) return [];
  const s = String(header).trim();
  if (s === '*') return '*';
  const list = [];
  const re = /\s*(W\/)?"([^"]*)"\s*(?:,|$)/y;
  let m;
  while (re.lastIndex < s.length && (m = re.exec(s))) list.push({ weak: /* ? */, tag: m[2] });
  return list;
}

const strongMatch = (a, b) => !a.weak && !b.weak && a.tag === b.tag;
const weakMatch = (a, b) => a.tag === b.tag;

export function evaluatePreconditions({ method, ifMatch, ifNoneMatch, etag, exists, requireIfMatch = false }) {
  const current = exists && etag ? parseEntityTags(etag)[0] : undefined;
  const safe = method === 'GET' || method === 'HEAD';
  if (requireIfMatch && !safe && ifMatch === undefined && ifNoneMatch === undefined) return 428;
  if (ifMatch !== undefined) {
    const tags = parseEntityTags(ifMatch);
    const ok = tags === '*' ? exists : current !== undefined && tags.some((t) => /* ? */);
    if (!ok) return 412;
  }
  if (ifNoneMatch !== undefined) {
    const tags = parseEntityTags(ifNoneMatch);
    const matched = /* ? */;
    if (matched) return safe ? 304 : 412;
  }
  return 'proceed';
}
```

### 問題9 ステータスコードと応答の形のバグを直す

**目的**: タスクの API の、HTTP の決まりごととしての9か所の間違いを、仕様と照らし合わせて見つけて直します。

**作るもの**: 直した [buggy-api.mjs](buggy-api.mjs)。模範解答は、直すときに補助の関数を2個足しています。名前を見ると直し方のヒントになってしまうので、一覧は模範解答で見てください。関数を足さずに直してもかまいません。

[buggy-api.mjs](buggy-api.mjs) は、タスクの API です。どのルートも「動く」のですが、HTTP の決まりごととしては 9 か所が間違っています（足りないものも含みます）。次の仕様に合わせて直してください。

| メソッドと URL | 成功 | 主なエラー |
| --- | --- | --- |
| `GET /api/tasks?limit=1〜100` | 200 `{ items }` | 400（limit の間違い） |
| `GET /api/tasks/:id` | 200 | 404 |
| `POST /api/tasks` | 201、`Location: /api/tasks/:id` | 415（JSON でない）、422（中身の間違い） |
| `PATCH /api/tasks/:id` | 200 | 404、415、422（知らない項目、値の間違い） |
| `DELETE /api/tasks/:id` | 204（本文なし） | 404 |
| どれにもないパス | — | 404 |

- エラーはすべて `application/problem+json`。本文の `status` は、HTTP のステータスと同じ
- 422 の `errors` は `[{ pointer: '#/title', detail }]` の形
- 500 のときも、サーバの中の文（例外の文や、zod の中の言葉）を客に見せない
- 問題5の解答（`../solutions/problem.mjs`）や、自分で書いた `problem.mjs` を使ってかまいません

```sh
$ bash check-design.sh
```

| 失敗する確認 | 直す場所（`buggy-api.mjs`） |
| --- | --- |
| 1・2 | `GET /api/tasks` の `Number(req.query.limit ?? 20)` |
| 4〜6 | `GET /api/tasks/:id`（無いときも 200 で返している） |
| 7・8 | `POST` の `res.json(task)`（ステータスと Location） |
| 9・10・12 | 最後のエラーハンドラ（`ZodError` が 500 になり、`err.message` を見せている） |
| 11 | `POST`・`PATCH` の前に JSON かを確かめる所が無い |
| 14・15 | `UpdateTask` の作り方と、`tasks.update(…, req.body)` |
| 16 | `PATCH` の `res.status(400)` |
| 18・19 | `DELETE`（無くても 200、消したら本文あり） |
| 20 | どのルートにもないときの処理が無い |

確認14・15を特によく見てください。`PATCH` で `{"id":1}` を送ると、何が起きていたでしょう。zod で確かめたのに、なぜ防げなかったのでしょう。

ヒント1（使うもの）: 問題5の `HttpProblem`・`notFound`・`problemHandler`、問題3の `limit` の確かめ方、第24章 練習問題2の `requireJson`（`req.is('application/json')`）、本文5.4節。

ヒント2（手順）:

1. 問題5の解答を `import` し、最後のエラーハンドラを `app.use(notFound()); app.use(problemHandler());` に替える（確認9・10・12・20）
2. `CreateTask`・`UpdateTask` を `z.strictObject` にし、`PATCH` は `UpdateTask.parse(req.body)` の戻り値だけを `tasks.update` に渡す（確認14・15・16）
3. 「無ければ 404 を投げる」関数 `findTask(req)` を作り、GET・PATCH・DELETE で使う（確認4〜6・19）
4. `POST` は `res.status(201).location(…)`、`DELETE` は `res.status(204).end()`（確認7・8・18）
5. `limit` を問題3と同じ形で確かめて、だめなら 400（確認1・2）
6. `POST`・`PATCH` の前に JSON かを確かめるミドルウェアを置き、違えば 415（確認11）

ヒント3（骨組み）:

```js
import { HttpProblem, notFound, problemHandler } from '../solutions/problem.mjs';

function findTask(req) {
  const task = tasks.get(Number(req.params.id));
  if (!task) throw new HttpProblem(404, { detail: `タスク ${req.params.id} はありません` });
  return task;
}

function requireJson(req, res, next) {
  if (!req.is('application/json')) return next(new HttpProblem(/* ? */));
  next();
}

app.patch('/api/tasks/:id', requireJson, (req, res) => {
  const current = findTask(req);
  const data = UpdateTask.parse(req.body);
  res.json(tasks.update(current.id, /* ? */));
});

app.delete('/api/tasks/:id', (req, res) => {
  const current = findTask(req);
  tasks.remove(current.id);
  /* ? */;
});

app.use(notFound());
app.use(problemHandler());
```

