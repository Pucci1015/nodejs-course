# 第57章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part11/ch57-api-db-testing/exercises/` で行います。最初に `cd exercises` で移動してください。問題3・6・8 は PostgreSQL（第6部の compose、5433）を使います。

| 問題 | 種類 | 書くもの | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- | --- |
| 1 | 基本 | テスト | タスクの API の HTTP のテスト | [app.ts](app.ts)、[app.test.ts](app.test.ts) | 2・3 |
| 2 | 基本 | コード | テストで API を呼ぶ部品 | [api-client.ts](api-client.ts)、[api-client.test.ts](api-client.test.ts) | 2・3 |
| 3 | 基本 | コード | 偽物を、本物と同じ約束に合わせる | [memory-users.ts](memory-users.ts)、[memory-users.test.ts](memory-users.test.ts) | 5・6 |
| 4 | 基本 | 答え | 考えて答える | [predict.md](predict.md) | 3・5・6・9 |
| 5 | 応用 | テスト | サービスの単体テスト | [service.ts](service.ts)、[service.test.ts](service.test.ts) | 4 |
| 6 | 応用 | コード | 題名で探す SQL を、本物のデータベースで確かめる | [pg-search.ts](pg-search.ts)、[pg-search.test.ts](pg-search.test.ts) | 5 |
| 7 | 応用 | コード | 外の API を覚えておいて使う | [holiday-client.ts](holiday-client.ts)、[holiday-client.test.ts](holiday-client.test.ts) | 8 |
| 8 | 発展 | コード | テストで書いたものを、必ず取り消す部品 | [with-rollback.ts](with-rollback.ts)、[with-rollback.test.ts](with-rollback.test.ts) | 7 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

- **テストを書く問題（1・5）**は、第56章と同じです。`○○.test.ts` の `// ここを書く` にテストを書き足し、`node ../../tools/check-tests.ts ○○.test.ts` で「すべて成功しました」と出れば完成です（ミュータントは [mutants/](mutants/)）。最初は、問題1で6個、問題5で6個の確認が失敗します。
- **コードを書く問題（2・3・6・7・8）**は、`○○.ts` の `// ここを書く` を書き、`node --test ○○.test.ts` ですべて通れば完成です。模範解答は `MODULE=../solutions/○○.ts node --test ○○.test.ts` で試せます。
- このフォルダの [types.ts](types.ts)・[service.ts](service.ts)・[app.ts](app.ts)・[memory-repo.ts](memory-repo.ts)・[pg-repo.ts](pg-repo.ts)・[start-app.ts](start-app.ts)・[holidays.ts](holidays.ts)・[repo-contract.ts](repo-contract.ts) は、本文の samples のコピーです。[test-db.ts](test-db.ts) は、samples のものに、ほかの表も作れる引数 `extraSql` を足したものです。どれも書き換えなくてかまいません。
- [users.ts](users.ts)・[pg-users.ts](pg-users.ts)・[users-contract.ts](users-contract.ts) は、問題3で使うユーザーの形・本物・約束のテストです。

---

## 基本

### 問題1 タスクの API の HTTP のテスト

**目的**: テストの中でアプリを起動し、HTTP で頼んで、本文で確かめていない道を確かめます。

**作るもの**: [app.test.ts](app.test.ts) に足すテスト（起動と片付け、`api`・`send`・`createTask` はひな形にある）

[app.ts](app.ts) の API のうち、本文で確かめていない所のテストを、[app.test.ts](app.test.ts) に書き足してください。アプリの起動と片付け（`beforeEach`・`afterEach`）と、頼むための関数（`api`・`send`・`createTask`）は、もう書いてあります。

| 道 | 決まり |
| --- | --- |
| `GET /api/tasks` | 200 と `{ items: [タスク, …] }`（作った順） |
| `PUT /api/tasks/:id/status` | 本文 `{ "status": "todo" \| "doing" \| "done" }`。変えたタスクを 200 で返す。無いタスクは 404。知らない状態は 422（`errors[].pointer` が `/status`）で、タスクは変わらない。`doing` が3つあるときに4つ目を `doing` にすると 409 |
| `DELETE /api/tasks/:id` | 204 で本文は空。その後 `GET /api/tasks/:id` は 404。無いタスクは 404 |

**ひな形の関数の形**: `api(path, init)` と `send(method, path, body)` は **Promise**（`await` すると `Response`。`res.status`・`await res.json()`・`await res.text()` で読む）、`createTask(title)` は **Promise**（作ったタスク）。テストは `async` にして `await` します。


```sh
$ node --test app.test.ts
$ node ../../tools/check-tests.ts app.test.ts
```

- 最初（ひな形のまま）は、6 個の確認が失敗します。

ヒント1（使うもの）: 本文2.3節の `http.test.ts`、3節の「応答を、必要なだけ確かめる」の表、`assert.partialDeepStrictEqual`、ひな形の `send`・`createTask`。

ヒント2（手順）:

1. `GET /api/tasks`: 2つ作ってから読み、`{ items: [1つ目, 2つ目] }` と `deepEqual`。
2. `PUT …/status`: 無い id（`/api/tasks/99/status`）で 404。
3. 知らない状態（`{ status: 'later' }`）で 422 と `errors[0].pointer` が `/status`。その後 `GET /api/tasks/:id` の `status` が `todo` のまま。
4. `doing` の上限: 4つ作って3つを `doing` にし、4つ目を `doing` にすると 409。
5. `DELETE`: 204 で `await res.text()` が `''`、その後の `GET` が 404。無い id の `DELETE` も 404。

ヒント3（骨組み）:

```ts
test('知らない状態は 422 で、タスクは変わらない', async () => {
  const task = await createTask('牛乳を買う');
  const res = await send('PUT', `/api/tasks/${task.id}/status`, { status: 'later' });
  assert.equal(res.status, 422);
  assert.partialDeepStrictEqual(await res.json(), { errors: [{ pointer: /* ? */ }] });
  const after = await api(`/api/tasks/${task.id}`);
  assert.deepEqual(await after.json(), /* ? */);
});

test('DELETE は 204 で本文が空。その後は 404', async () => {
  const task = await createTask('牛乳を買う');
  const res = await api(`/api/tasks/${task.id}`, { method: 'DELETE' });
  assert.equal(res.status, 204);
  assert.equal(await res.text(), /* ? */);
  assert.equal((await api(`/api/tasks/${task.id}`)).status, /* ? */);
});
```

### 問題2 テストで API を呼ぶ部品

**目的**: テストで API を短く呼べる部品を作ります。毎回 `fetch` と `res.json()` を書かずにすみます。

**作るもの**: [api-client.ts](api-client.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createClient(base: string, { timeoutMs = 5000 }: { timeoutMs?: number } = {}): Client` | 関数 | `get`・`post`・`put`・`delete` を持つオブジェクトを返す | する |
| `request(method: string, path: string, body?: unknown): Promise<ApiResponse>` | 関数 | `createClient` の中で、4つのメソッドの共通の部分（送って、`{ status, headers, body }` にする） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

テストの中で、`fetch` と `res.json()` を毎回書くのは手間です。[api-client.ts](api-client.ts) に、`createClient(base, { timeoutMs })` を書いてください。

- `get(path)`・`post(path, body)`・`put(path, body)`・`delete(path)` を持つオブジェクトを返す。どれも `{ status, headers, body }` を返す Promise
- `post`・`put` は、本文を JSON にし、`content-type: application/json` を付けて送る。`get`・`delete` は本文を送らない
- 応答の `body` は、本文が空なら `undefined`、`content-type` に `json` を含めば（`application/json`・`application/problem+json`）`JSON.parse` した値、ほかは文字列
- どのリクエストにも `AbortSignal.timeout(timeoutMs)` を付ける（既定 5000）

```sh
$ node --test api-client.test.ts
```

最初は 6 個のテストのうち 5 個が失敗します。

| 呼び方（`client = createClient(base)`） | `{ status, body }` |
| --- | --- |
| `await client.post('/api/tasks', { title: '牛乳を買う' })` | `status: 201`、`body: { id: 1, title: '牛乳を買う', status: 'todo', dueDate: null }` |
| `await client.post('/api/tasks', { title: '' })` | `status: 422`、`body` は problem+json を読んだオブジェクト |
| `await client.delete('/api/tasks/1')` | `status: 204`、`body: undefined` |
| `text/plain` で `hello` を返す道 | `body: 'hello'` |

ヒント1（使うもの）: 本文2.3節の `api`・`post`、`AbortSignal.timeout`、`res.text()`（本文を文字列で1回だけ読む）、`res.headers.get('content-type')`、`JSON.parse`。

ヒント2（手順）:

1. 中に `async function request(method, path, body?)` を1つ作る。
2. `body` が `undefined` でなければ、`headers` と `body: JSON.stringify(body)` を付ける。どのときも `signal: AbortSignal.timeout(timeoutMs)`。
3. `const text = await res.text()` で本文を1回だけ読み、空なら `undefined`、`content-type` が `json` を含めば `JSON.parse(text)`、ほかは `text`。
4. `get`・`post`・`put`・`delete` は、`request` を呼ぶ1行ずつ。

ヒント3（骨組み）:

```ts
async function request(method: string, path: string, body?: unknown): Promise<ApiResponse> {
  const init: RequestInit = { method, signal: AbortSignal.timeout(timeoutMs) };
  if (body !== undefined) {
    init.headers = { 'content-type': 'application/json' };
    init.body = /* ? */;
  }
  const res = await fetch(`${base}${path}`, init);
  const text = await res.text();
  const type = res.headers.get('content-type') ?? '';
  let parsed: unknown;
  if (text === '') parsed = undefined;
  else if (/* ? */) parsed = JSON.parse(text);
  else parsed = text;
  return { status: res.status, headers: res.headers, body: parsed };
}
return {
  get: (path) => request('GET', path),
  post: (path, body) => /* ? */,
  put: (path, body) => request('PUT', path, body),
  delete: (path) => request('DELETE', path),
};
```

### 問題3 偽物を、本物と同じ約束に合わせる

**目的**: 本物（PostgreSQL）と同じ約束の、メモリの偽物を作ります。同じ契約テストを両方に通すので、偽物が本物とずれません。

**作るもの**: [memory-users.ts](memory-users.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createMemoryUsers(): UserRepo` | 関数 | `UserRepo` のメソッドを持つオブジェクトを返す | する |
| `copy(user: User): User` | 関数 | `createMemoryUsers` の中で、ユーザーを写す（中のオブジェクトをそのまま返さないため） | しない（関数の中に書く） |
| `find(email: string)` | 関数 | `createMemoryUsers` の中で、メールアドレス（小文字にそろえる）でユーザーを探す | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `UserRepo` のメソッドは、本物（PostgreSQL）に合わせて、**どれも Promise** を返します（[users.ts](users.ts) の型）。メモリの偽物でも `async create(…) { … }` のように書きます。`ConflictError` は `throw` すると、Promise が失敗します（reject）。`ConflictError` は `users.ts` から import します。


[users.ts](users.ts) の `UserRepo` の、メモリの偽物を [memory-users.ts](memory-users.ts) に書いてください。約束は、[users-contract.ts](users-contract.ts) のテストです。テスト [memory-users.test.ts](memory-users.test.ts) は、同じ約束を、まず本物（[pg-users.ts](pg-users.ts)）に、次にあなたの偽物に動かします。

| メソッド | 約束 |
| --- | --- |
| `create({ email, name })` | `email` は小文字にして覚える。大文字・小文字だけが違う同じアドレスがあれば `ConflictError`。id は 1, 2, 3, … |
| `findByEmail(email)` | 大文字・小文字を区別せずに探す。無ければ `undefined` |
| `rename(id, name)` | 名前だけ変えて、変えたユーザーを返す。無い id は `undefined` |
| `list()` | id の順に、全部 |
| どれも | 返したユーザーを呼んだ側が書き換えても、中のデータは変わらない |

```sh
$ node --test memory-users.test.ts
```

最初は、本物の 6 個は通り、偽物の 6 個が失敗します。

| 操作 | 結果 |
| --- | --- |
| `create({ email: 'Alice@Example.com', name: 'alice' })` | `{ id: 1, email: 'alice@example.com', name: 'alice' }` |
| もう一度 `create({ email: 'ALICE@example.com', name: 'x' })` | `ConflictError` |
| `findByEmail('ALICE@EXAMPLE.COM')` | id 1 のユーザー。無いアドレスは `undefined` |
| `rename(1, 'アリス')` → `rename(99, 'x')` | 名前の変わったユーザー → `undefined` |
| `const u = await findByEmail(…); u.name = 'x'` の後に `list()` | 中の名前は変わっていない |

ヒント1（使うもの）: 本文6節の契約テスト、[../samples/memory-repo.ts](../samples/memory-repo.ts)、`Map`、`toLowerCase()`、スプレッド `{ ...user }`（第3部 第11章 8節の「参照とコピー」）。

ヒント2（手順）:

1. `Map<number, User>` と `nextId = 1` を用意する。
2. 「アドレスで探す」小さな関数 `find(email)` を、`email.toLowerCase()` と比べる形で作る。
3. `create` は、`find` で見つかれば `ConflictError`、なければ小文字にして覚える。
4. どのメソッドも、返すときは `{ ...user }` でコピーする（`list` は `map` で全部コピー）。

ヒント3（骨組み）:

```ts
export function createMemoryUsers(): UserRepo {
  const users = new Map<number, User>();
  let nextId = 1;
  const copy = (user: User): User => ({ ...user });
  const find = (email: string) => [...users.values()].find((user) => /* ? */);
  return {
    async create({ email, name }) {
      if (find(email) !== undefined) throw new ConflictError(`登録済みのアドレスです: ${email}`);
      const user: User = { id: nextId++, email: /* ? */, name };
      users.set(user.id, user);
      return copy(user);
    },
    async findByEmail(email) {
      const user = find(email);
      return user && copy(user);
    },
    // rename・list
  };
}
```

### 問題4 考えて答える

**目的**: API とデータベースのテストの考え方を、言葉で説明します。

**作るもの**: predict.md の4つの答え

[predict.md](predict.md) の4つの問いに答えてください。

---

## 応用

### 問題5 サービスの単体テスト

**目的**: データはメモリの偽物、「今」は決まった日にして、サービスの決まりを単体テストで確かめます。

**作るもの**: [service.test.ts](service.test.ts) に足すテストを書きます（`aTask` はひな形にあります）。模範解答は、準備の補助の関数を1つ足しています。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `withDoing(count: number)` | 関数 | 作業中のタスクを `count` 個入れたリポジトリと、それを使うサービスを返す（同時に進める数の決まりのテストで使う） | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**確かめる関数の形**: `service.create(input)` は **Promise**（作ったタスク）、`service.changeStatus(id, status)` は **Promise**（変えたタスクか `undefined`）。決まりに外れると、Promise が `ValidationError`・`ConflictError` で失敗します。失敗は `await assert.rejects(service.create({ … }), ValidationError)` で確かめます（第56章 本文2節。`assert.throws` ではない）。


[service.ts](service.ts) の `createTaskService` の決まりを確かめるテストを、[service.test.ts](service.test.ts) に書き足してください。データはメモリの偽物、「今」は決まった日にします（本文4節）。

| 決まり | |
| --- | --- |
| 題名 | 前後の空白を除いて、1〜100 文字。外れたら `ValidationError` |
| 期限 | 日本時間の「今日」より前なら `ValidationError`。今日は作れる |
| `changeStatus(id, 'doing')` | `doing` が `maxDoing`（既定 3）個あれば `ConflictError` で、タスクは変わらない。ただし、すでに `doing` のタスクを `doing` にするときは、数に入れない |
| `changeStatus` で無いタスク | `undefined` を返す（例外にしない） |

```sh
$ node ../../tools/check-tests.ts service.test.ts
```

- 最初（ひな形のまま）は、6 個の確認が失敗します。

ヒント1（使うもの）: 本文4.1節の `service.test.ts`（`createMemoryRepo([...])` の seed と `aTask`）、`assert.rejects(…, クラス)`、第56章 5節の「今を決める」。

ヒント2（手順）:

1. 題名の境目: `''`・`'   '`（空白だけ）・101 文字は `ValidationError`、100 文字・`' a '`（空白を除くと1文字）は作れる。
2. 期限の境目: `now` を `2026-12-09T15:30:00Z`（日本時間 12-10 の 0 時 30 分）にし、`'2026-12-10'` は作れる・`'2026-12-09'` は `ValidationError`。
3. `doing` の上限: seed で `doing` を3つ作り、4つ目は `ConflictError` で `todo` のまま。2つなら3つ目は通る。
4. すでに `doing` のものを `doing` にしても、3つのままで断られない。
5. 無い id の `changeStatus` は `undefined`。

ヒント3（骨組み）:

```ts
test('すでに doing なら、数に入れずに通す', async () => {
  const repo = createMemoryRepo([
    aTask({ id: 1, title: 'a', status: 'doing' }),
    aTask({ id: 2, title: 'b', status: 'doing' }),
    aTask({ id: 3, title: 'c', status: 'doing' }),
  ]);
  const service = createTaskService({ repo, now });
  assert.equal((await service.changeStatus(1, 'doing'))?.status, /* ? */);
});

test('日本時間の今日は作れる（UTC ではまだ前の日）', async () => {
  const service = createTaskService({ repo: createMemoryRepo(), now: () => new Date(/* ? */) });
  await service.create({ title: 'a', dueDate: '2026-12-10' });
});
```

### 問題6 題名で探す SQL を、本物のデータベースで確かめる

**目的**: 題名で探す SQL を書き、本物のデータベースで確かめます。`%` や `_` を含む言葉でも、その文字のまま探します。

**作るもの**: [pg-search.ts](pg-search.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `escapeLike(text: string): string` | 関数 | `LIKE` で特別な意味を持つ `\`・`%`・`_` の前に `\` を付ける | しない |
| `searchTasks(db: Db, text: string): Promise<Task[]>` | 関数 | 題名に `text` を含むタスクを、id の順に返す（空なら `[]`） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `escapeLike(text)` は文字列を返します（Promise ではない）。`searchTasks(db, text)` は **Promise**（`await` すると `Task[]`）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `const { rows } = await db.query<Row>(SQL, [値])` | 第6部 第32章 | **Promise**。`rows` は行の配列（列の名前は `due_date` のようにスネークケース） |
| `to_char(due_date, 'YYYY-MM-DD') AS due_date` | 第6部 第32章 4.2節 | 日付の列を文字列で受け取る（Date にすると日本時間で1日ずれる） |
| `title ILIKE '%' \|\| $1 \|\| '%'` | 第6部 第32章 | 「含む」を、大文字・小文字を区別せずに。`\|\|` は文字をつなぐ |
| `text.replaceAll('\\', '\\\\')` | 第11章 | `\` を `\\` に（JavaScript の文字列では `\` を2つ重ねて書く）。`%`・`_` も同じように前に `\` を付ける。`\` を最初に置き換える |


[pg-search.ts](pg-search.ts) に、`searchTasks(db, text)` を書いてください。

- 題名に `text` を含むタスクを、id の順に、`Task` の形（`dueDate` は `'YYYY-MM-DD'` か `null`）で返す
- 大文字・小文字を区別しない（PostgreSQL の `ILIKE`）
- `text` の前後の空白は除く。除いて空なら、SQL を送らずに空の配列を返す
- `text` は必ずプレースホルダ（`$1`）で渡す。`'` を含んでもよい
- `%` と `_` と `\` は、ふつうの文字として探す

```sh
$ node --test pg-search.test.ts
```

最初は 7 個のテストのうち 6 個が失敗します。

| 表のタスクの題名 | `searchTasks(db, …)` | 結果の題名 |
| --- | --- | --- |
| `牛乳を買う`・`Milk tea`・`50% off` ・`file_name`・`a\b` | `'milk'` | `['Milk tea']`（大文字・小文字を区別しない） |
| 同じ | `'  牛乳 '` | `['牛乳を買う']`（前後の空白を除く） |
| 同じ | `'%'` | `['50% off']`（`%` はふつうの文字） |
| 同じ | `'_'` | `['file_name']` |
| 同じ | `'   '` | `[]`（SQL を送らない） |

ヒント1（使うもの）: 本文5節の `test-db.ts`、第6部 第31・32章のプレースホルダ `$1`、`to_char(due_date, 'YYYY-MM-DD')`、`replaceAll`。

| SQL の書き方 | 意味 |
| --- | --- |
| `title ILIKE パターン` | 大文字・小文字を区別せずに、パターンに合うか |
| `%`・`_`（パターンの中） | 「何文字でも」・「どれか1文字」 |
| `\%`・`\_`・`\\` | ふつうの `%`・`_`・`\` |
| `'%' \|\| $1 \|\| '%'` | 前後に `%` を付けた文字列（`\|\|` は文字列をつなぐ） |

ヒント2（手順）:

1. `text.trim()` が空なら `return []`。
2. `escapeLike(text)` を書く: `\` を先に `\\` にし、それから `%` を `\%`、`_` を `\_` にする。
3. `db.query<Row>(SQL, [escapeLike(words)])` で探し、`ORDER BY id`。
4. 行を `Task` の形に変える（`due_date` → `dueDate`）。

ヒント3（骨組み）:

```ts
function escapeLike(text: string): string {
  return text.replaceAll('\\', '\\\\').replaceAll('%', /* ? */).replaceAll('_', /* ? */);
}

export async function searchTasks(db: Db, text: string): Promise<Task[]> {
  const words = text.trim();
  if (words === '') return [];
  const { rows } = await db.query<Row>(
    `SELECT id, title, status, to_char(due_date, 'YYYY-MM-DD') AS due_date
       FROM tasks WHERE title ILIKE /* ? */ ORDER BY id`,
    [escapeLike(words)],
  );
  return rows.map((row) => ({ id: row.id, title: row.title, status: row.status, dueDate: /* ? */ }));
}
```

### 問題7 外の API を覚えておいて使う

**目的**: 外の API の結果を覚えておき（キャッシュ）、古くなったら取り直します。取り直しに失敗したら、古いものを使います。

**作るもの**: [holiday-client.ts](holiday-client.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createHolidayClient({ baseUrl, ttlMs = 24 * 60 * 60 * 1000, now = Date.now, timeoutMs }: HolidayClientOptions): HolidayClient` | 関数 | `get(year)` を持つオブジェクトを返す | する |
| `refresh(year: number): Promise<Holiday[]>` | 関数 | `createHolidayClient` の中で、API から取り直して覚える（失敗して古いものがあれば、それを返す） | しない（関数の中に書く） |
| `get(year: number): Promise<Holiday[]>` | 関数 | `createHolidayClient` の中で、新しければ覚えたものを、古ければ `refresh` を返す（同時の呼び出しは1回にまとめる） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `createHolidayClient(…)` は `{ get }` を返します（Promise ではない）。`get(year)` と `refresh(year)` は **Promise**（`await` すると `Holiday[]`）。`fetchHolidays(year, { baseUrl, timeoutMs })` も **Promise** で、失敗すると `UpstreamError` で reject します。

覚えておく形の例: `Map<年, { holidays, fetchedAt }>`（読めた一覧と時刻）と、`Map<年, Promise<Holiday[]>>`（頼んでいる途中の Promise。終わったら `finally` で消す）。


休みの日の API は、1年分の一覧がめったに変わりません。毎回頼むのは無駄なので、覚えておいて（**キャッシュ**して）使う部品を、[holiday-client.ts](holiday-client.ts) に書いてください。API を呼ぶのは、本文の [holidays.ts](holidays.ts) の `fetchHolidays` です。

| `get(year)` の決まり | |
| --- | --- |
| 覚える | 読んだ一覧を、年ごとに覚える。読んでから `ttlMs` ミリ秒の間は、もう一度は頼まない（`now()` で時刻を読む） |
| 同時 | 同じ年を同時に頼まれても、API には1回だけ頼む（頼んでいる途中の Promise を共有する） |
| 失敗 | 頼み直しが `UpstreamError` になったら、覚えている古い一覧を返す。一度も読めていなければ、その例外を投げる（次に頼まれたら、もう一度頼む） |
| `isHoliday(date)` | `'YYYY-MM-DD'` の年の一覧に、その日があれば `true` |

```sh
$ node --test holiday-client.test.ts
```

最初は 8 個のテストのうち 7 個が失敗します。テストの中で、偽物の API のサーバが動いています（本文8節）。

| 操作（`ttlMs` は 1000、時計は偽物） | API に頼んだ回数 |
| --- | --- |
| `get(2026)` を2回（間に 500ms） | 1 |
| `get(2026)` → 1000ms 進める → `get(2026)` | 2 |
| `get(2026)` を同時に2つ（`Promise.all`） | 1 |
| 読めた後、時間を進めて API を 500 にして `get(2026)` | 2。戻り値は古い一覧 |
| 一度も読めていないときに API が 500 | `UpstreamError` を投げる。次の `get` で、また頼む |
| `isHoliday('2026-01-01')`（一覧に元日がある） | `true` |

ヒント1（使うもの）: 本文8節の `fetchHolidays` と `UpstreamError`、`Map` を2つ、`try` / `catch` / `finally`、第3部 第12章の「Promise は何回 `await` してもよい」。

ヒント2（手順）:

1. `cache`（年 → `{ holidays, fetchedAt }`）と `inFlight`（年 → 頼んでいる途中の Promise）の2つの `Map` を作る。
2. `refresh(year)`: `try` で `fetchHolidays` → `cache` に入れて返す。`catch` で、`UpstreamError` かつ `cache` に古いものがあれば、それを返す。それ以外は投げ直す。`finally` で `inFlight.delete(year)`。
3. `get(year)`: `cache` にあり `now() - fetchedAt < ttlMs` ならそれを返す。そうでなければ `inFlight` を見て、無ければ `refresh(year)` を入れる。その Promise を返す。
4. `isHoliday(date)`: `Number(date.slice(0, 4))` の年を `get` して、`some` で探す。

ヒント3（骨組み）:

```ts
async function get(year: number): Promise<Holiday[]> {
  const entry = cache.get(year);
  if (entry !== undefined && /* ? */) return entry.holidays;
  let pending = inFlight.get(year);
  if (pending === undefined) {
    pending = refresh(year);
    inFlight.set(year, pending);
  }
  return pending;
}
```

---

## 発展

### 問題8 テストで書いたものを、必ず取り消す部品

**目的**: テストで書いたものを、必ず取り消す部品を作ります。テストが失敗しても、データベースに何も残りません。

**作るもの**: [with-rollback.ts](with-rollback.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `withRollback<T>(pool: Pool, fn: (client: PoolClient) => Promise<T>): Promise<T>` | 関数 | `BEGIN` して `fn(接続)` を呼び、最後に必ず `ROLLBACK` して接続を返す（`fn` の戻り値を返す） | する |

本文7節の「テストごとにトランザクションを取り消す」を、部品にします。[with-rollback.ts](with-rollback.ts) に、`withRollback(pool, fn)` を書いてください。

- プールから接続を1つ借り（`pool.connect()`）、`BEGIN` し、`fn(接続)` を呼ぶ
- 最後に**必ず** `ROLLBACK` し、接続を返す（`release()`）
- `fn` の戻り値を返す。`fn` が例外を投げたら、取り消して返した後、**同じ例外**を投げる

```ts
// 使い方の例: この中で書いたものは、終わると消えている
await withRollback(pool, async (client) => {
  const repo = createPgRepo(client);
  await repo.insert({ title: '牛乳を買う', dueDate: null });
});
```

```sh
$ node --test with-rollback.test.ts
```

最初は 5 個のテストのうち 3 個が失敗します。

| 呼び方 | 結果 |
| --- | --- |
| `await withRollback(pool, async (c) => { await createPgRepo(c).insert(…); return 'ok'; })` | `'ok'`。その後、表に行は無い |
| `fn` が `new Error('壊れた')` を投げる | 同じ `Error`（`message` が `'壊れた'`）を投げる。表に行は無く、接続は返されている |
| 10 回続けて呼ぶ（プールの `max` は 4） | どれも終わる（接続の返し忘れが無い） |

- 最初は 5 個のテストのうち 3 個が失敗します（「型: tsc のエラーが無い」などは最初から通ります）。

ヒント1（使うもの）: 本文7節のトランザクションの形と「気を付けること」の表、第6部 第32章 5節の `pool.connect()` と `release()`、`try` / `finally`、ジェネリクス `<T>`（第7部 第36章）。

ヒント2（手順）:

1. `const client = await pool.connect()`。
2. `try` の中で `BEGIN` → `return await fn(client)`。
3. `finally` の中で、さらに `try { ROLLBACK } finally { client.release() }`。

**なぜ `return await` か**: `return fn(client)` だと、`fn` の Promise が終わるのを待たずに `finally` が動き、`fn` の途中で `ROLLBACK` して接続を返してしまいます。`await` を付けると、`fn` が終わってから（例外なら投げられてから）`finally` が動きます。

ヒント3（骨組み）:

```ts
export async function withRollback<T>(pool: Pool, fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    return /* ? */;
  } finally {
    try {
      await client.query(/* ? */);
    } finally {
      /* ? */;
    }
  }
}
```

