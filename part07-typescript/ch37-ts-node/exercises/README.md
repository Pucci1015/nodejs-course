# 第37章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part07/ch37-ts-node/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | JavaScript のプログラムに型を付ける | [wordcount.mjs](wordcount.mjs) → `wordcount.ts`、[wordcount.test.ts](wordcount.test.ts) | 3 |
| 2 | 基本 | 環境変数から設定を読む | [config.ts](config.ts)、[config.test.ts](config.test.ts) | 3 |
| 3 | 基本 | 型の付いた Express のルータ | [routes.ts](routes.ts)、[routes.test.ts](routes.test.ts) | 5 |
| 4 | 基本 | 型の除去で動かない書き方（調べる問題） | [strip-try.ts](strip-try.ts) | 1 |
| 5 | 応用 | メモリのリポジトリ | [memory-repo.ts](memory-repo.ts)、[memory-repo.test.ts](memory-repo.test.ts) | 4.1・4.2 |
| 6 | 応用 | PostgreSQL のリポジトリ | [pg-repo.ts](pg-repo.ts)、[pg-repo.test.ts](pg-repo.test.ts) | 4.3 |
| 7 | 応用 | ESLint が見つけたバグを直す | [lint-fix.ts](lint-fix.ts)、[lint-fix.test.ts](lint-fix.test.ts) | 6 |
| 8 | 発展 | 型の付いた API（problem+json・If-Match） | [app.ts](app.ts)、[app.test.ts](app.test.ts) | 5、第5部 第25章 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

第35・36章と同じです。問題4以外は、`○○.ts` を書き、`node --test ○○.test.ts` ですべてのテストが通れば完成です。「型: tsc のエラーが無い」のテストは、`○○.ts`（と、あれば `○○.check.ts`）を tsc で確かめます。

この章の問題は、どれも `any` を使わずに書きます。問題8以外は `as` も使いません（テストが確かめます）。

書き換えなくてよい、問題で使うファイル:

| ファイル | 中身 |
| --- | --- |
| [task-repo.ts](task-repo.ts) | 問題3・5・6・8 で使う型。`Task`（`dueDate`・`updatedAt`・`version` がある）・`NewTask`・`TaskPatch`・`TaskFilter`・`interface TaskRepo`。本文の `todo-api` の `task.ts` より項目が多い |
| [fake-repo.ts](fake-repo.ts) | テストで使う、`TaskRepo` の偽物（呼ばれた順を `calls` に残す） |
| `typecheck.ts`・`type-assert.ts`・`○○.check.ts` | テストが型を確かめるための部品（第35章と同じ） |

---

## 基本

### 問題1 JavaScript のプログラムに型を付ける

**目的**: Node.js の API を使う JavaScript の CLI を TypeScript にコピーして、型を付けます。`@types/node` の型が使われることを確かめます。

**作るもの**: `wordcount.ts`（`wordcount.mjs` をコピーして型を付ける。関数はそのまま）

[wordcount.mjs](wordcount.mjs) は、テキストのファイルの行・語・文字の数と、よく出る語を数える CLI です。これを `wordcount.ts` にコピーして、型を付けてください（本文3節）。

```sh
$ cp wordcount.mjs wordcount.ts
$ npx tsc
（略）
wordcount.ts:5:27 - error TS7006: Parameter 'text' implicitly has an 'any' type.
（略）
```

- `cp 元 先` は、ファイルをコピーするコマンドです（第1部 第1章）。
- `npx tsc` は、このフォルダの `tsconfig.json` を使って、フォルダの中を全部確かめます。`wordcount.check.ts` のエラーも出ますが、`wordcount.ts` の型を正しく付ければ消えます。ほかの問題のファイルのエラーは、気にしなくてかまいません。

| 関数 | 引数 | 戻り値 |
| --- | --- | --- |
| `countText` | `text`（文字列） | `{ lines: number; words: number; chars: number }` |
| `topWords` | `text`（文字列）、`n`（数） | `{ word: string; count: number }[]` |
| `main` | `argv`（文字列の配列） | 終了コードの数の Promise |

コピーした直後の `node --test wordcount.test.ts` は、5個のテストのうち「型: tsc のエラーが無い」の1個だけが失敗します（動きは JavaScript のままなので、ほかは通ります）。

戻り値の型も、関数に書いてください。

```sh
$ node wordcount.ts sample.txt 2
3行 17語 58文字
4 the
2 on
$ node --test wordcount.test.ts
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文3節（Node.js の API の型。`process.argv` は `string[]`、`readFile` は `Promise<string>`）、第35章 3節（引数と戻り値の型）、第36章 4節（`new Map<キーの型, 値の型>()`）。

ヒント2（手順）:

1. 関数の引数に、上の表の型を書く（`text: string`、`n: number`、`argv: string[]`）
2. 戻り値の型を書く（`main` は `Promise<number>`）
3. `npx tsc` で、まだ残るエラーを読む。`wordcount.check.ts` の `topWords` の行が残るなら、`new Map()` を `new Map<string, number>()` にする（中身を渡さずに作った Map は `Map<any, any>` になるため）
4. `node wordcount.ts sample.txt 2` と `node --test wordcount.test.ts`

ヒント3（骨組み）:

```ts
export function topWords(text: string, n: number): { word: string; count: number }[] {
  const counts = new Map</* ? */>();
  /* ? 元の wordcount.mjs のまま */
}

export async function main(argv: string[]): Promise<number> {
  /* ? 元のまま */
}
```

### 問題2 環境変数から設定を読む

**目的**: 環境変数から設定を読み、間違いを全部集めてから起動を止めます。第5部 第26章の設定の読み込みを、型を付けて書きます。

**作るもの**: [config.ts](config.ts)（型と `ConfigError` はひな形にある）に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `isLogLevel(text: string): text is LogLevel` | 関数 | 文字が `LogLevel` のどれかか（`text is LogLevel`） | しない |
| `isAppEnv(text: string): text is AppEnv` | 関数 | 文字が `AppEnv` のどれかか（`text is AppEnv`） | しない |
| `read(env: NodeJS.ProcessEnv, name: string): string \| undefined` | 関数 | 環境変数を読む。無いか空なら `undefined` | しない |
| `loadConfig(env: NodeJS.ProcessEnv): Config` | 関数 | 設定を読んで `Config` を返す（間違いがあれば全部集めて `ConfigError`） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: 4つとも **Promise ではない**（同期の関数）です。`loadConfig` は、間違いが1つでもあれば `new ConfigError(problems)`（`problems` は文の配列。ひな形のクラス）を投げます。間違いの文は、上の表の順（PORT → LOG_LEVEL → NODE_ENV → DATABASE_URL）に入れます。

**使うもの（思い出す）**: `env[name]`（`string | undefined`）、`/^\d+$/.test(s)` と `Number(s)`（第11章 10節）、型ガード `text is LogLevel`（第36章 3節。`return text === 'debug' || …` で書ける）、`problems.push(…)`。`DATABASE_URL` の決まりは、`NODE_ENV` が正しく `production` と読めたときだけ確かめます。


[config.ts](config.ts) の `loadConfig(env)` を書いてください（本文3節）。型と `ConfigError` は書いてあります。`env` には、ふだんは `process.env` を渡します（テストでは、ふつうのオブジェクトを渡します）。

| 環境変数 | 設定の項目 | 無いとき | 正しい値 |
| --- | --- | --- | --- |
| `PORT` | `port` | `9470` | 1〜65535 の整数 |
| `HOST` | `host` | `'127.0.0.1'` | 何でもよい |
| `LOG_LEVEL` | `logLevel` | `'info'` | `debug`・`info`・`warn`・`error` |
| `NODE_ENV` | `env` | `'development'` | `development`・`test`・`production` |
| `DATABASE_URL` | `databaseUrl` | `null` | 何でもよい。ただし `env` が `production` なら必須 |

- 空の文字列（`PORT=`）は、「無い」と同じに扱います。
- 正しくない値があれば、`ConfigError` を投げます。**間違いを全部集めて**、`problems` に、次の文で入れます（`（）` の中は、渡された値）。

```text
PORT は 1〜65535 の整数です（99999）
LOG_LEVEL は debug・info・warn・error のどれかです（verbose）
NODE_ENV は development・test・production のどれかです（staging）
production では DATABASE_URL が必須です
```

例:

| `env` | 戻り値か、投げる `ConfigError` の `problems` |
| --- | --- |
| `{}` | `{ port: 9470, host: '127.0.0.1', logLevel: 'info', env: 'development', databaseUrl: null }` |
| `{ PORT: '' }` | 上と同じ（空は「無い」） |
| `{ PORT: '99999', LOG_LEVEL: 'verbose' }` | `['PORT は 1〜65535 の整数です（99999）', 'LOG_LEVEL は debug・info・warn・error のどれかです（verbose）']` |
| `{ NODE_ENV: 'production' }` | `['production では DATABASE_URL が必須です']` |

書く前は、7個のテストのうち5個が失敗します。

```sh
$ node --test config.test.ts
ℹ pass 7
ℹ fail 0
```

ヒント1（使うもの）: 本文3節の表（`NodeJS.ProcessEnv` の値は `string | undefined`）、第36章 3節の型ガード（`function isLogLevel(text: string): text is LogLevel`）、`Number(…)` と `Number.isInteger`（`Number('1.5')` は `1.5`、`Number('abc')` は `NaN`）。

ヒント2（手順）:

1. 「無いか空なら `undefined`」を返す小さな関数 `read(env, name)` を作る
2. `const problems: string[] = [];` に、間違いの文を足していく
3. PORT: あれば `Number` にし、整数で 1〜65535 でなければ問題の文を足す
4. LOG_LEVEL・NODE_ENV: `read(…) ?? '決まりの値'` を型ガードで確かめる
5. `env` が `production` で `databaseUrl` が `null` なら問題を足す
6. 最後に `problems.length > 0` なら `throw new ConfigError(problems)`、そうでなければ `Config` を返す

ヒント3（骨組み）:

```ts
function isLogLevel(text: string): text is LogLevel {
  return text === 'debug' || text === 'info' || text === 'warn' || text === 'error';
}

function read(env: NodeJS.ProcessEnv, name: string): string | undefined {
  const value = env[name];
  return value === undefined || value === '' ? undefined : value;
}

export function loadConfig(env: NodeJS.ProcessEnv): Config {
  const problems: string[] = [];
  const portText = read(env, 'PORT');
  let port = 9470;
  if (portText !== undefined) {
    const n = Number(portText);
    if (/* ? */) port = n;
    else problems.push(`PORT は 1〜65535 の整数です（${portText}）`);
  }
  const levelText = read(env, 'LOG_LEVEL') ?? 'info';
  let logLevel: LogLevel = 'info';
  if (isLogLevel(levelText)) logLevel = levelText;
  else problems.push(/* ? */);
  /* ? NODE_ENV・DATABASE_URL・HOST */
  if (problems.length > 0) throw new ConfigError(problems);
  return { port, host, logLevel, env: appEnv, databaseUrl };
}
```

### 問題3 型の付いた Express のルータ

**目的**: `TaskRepo` を受け取る Express のルータに、型を付けて書きます。`req.query` や `req.params` が、型の上では何になっているかを確かめます。

**作るもの**: [routes.ts](routes.ts)（`task-repo.ts`・`fake-repo.ts` は完成しているので変えない）に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `isStatus(value: unknown): value is Status` | 関数 | 値が `Status` のどれかか（`value is Status`） | しない |
| `parseId(text: string): number \| null` | 関数 | パスの id を数にする（1 以上の整数の形でなければ `null`） | しない |
| `createTaskRouter(repo: TaskRepo): express.Router` | 関数 | 3つのルートを登録した `express.Router()` を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `createTaskRouter(repo)` は `express.Router()` を返します（Promise ではない）。ハンドラは `async (req, res) => …` にします。`repo` のメソッド（[task-repo.ts](task-repo.ts) の `TaskRepo`）は、どれも **Promise** を返します（`list` は `Promise<Task[]>`、`get` は `Promise<Task | null>`、`create` は `Promise<Task>`、`update` は `Promise<Task | null>`（無い・版が違う）、`remove` は `Promise<boolean>`）。使うときは `await` します。

**使うもの（思い出す）**: `req.query.status`（型は `string | string[] | ParsedQs | …` なので、`isStatus` で絞る。2つ以上あると配列になり、`isStatus` が `false` になるので 400）、`/^[1-9]\d{0,8}$/.test(text)`（`01`・`0` を通さない）、`res.status(400).json({ error: '…' })` の後は `return` する、`res.status(204).end()`（第23章）。


[routes.ts](routes.ts) の `createTaskRouter(repo)` に、3つのルートを書いてください（本文5節）。`repo` は [task-repo.ts](task-repo.ts) の `TaskRepo` です。テストは、このルータを `app.use('/api/tasks', …)` に付けて確かめます。`express.Router()` は、第5部 第24章で使ったものと同じです。

| メソッドとパス | 動き |
| --- | --- |
| `GET /` | `repo.list()` の結果を返す。`?status=done` なら `repo.list({ status: 'done' })` |
| `GET /:id` | `repo.get(id)` のタスクを返す |
| `DELETE /:id` | `repo.remove(id)` で消して、204（ボディ無し） |

エラーは、どれも `{ "error": "…" }` の JSON で返します。

| 場合 | 状態コード | error |
| --- | --- | --- |
| `status` が `todo`・`doing`・`done` のどれでもない。`?status=todo&status=done` のように2つ以上ある | 400 | `status は todo・doing・done のどれかです` |
| id のタスクが無い。id が 1 以上の整数の形でない（`abc`・`0`・`1.5`・`01`） | 404 | `タスクが見つかりません` |

書く前は、6個のテストのうち4個が失敗します。

```sh
$ node --test routes.test.ts
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文5節の Express の型（`Request<{ id: string }>`・`Response<…>`）、5.1節の表（`req.query.status` は文字列とは限らない。`?status=todo&status=done` なら配列）、型ガード、正規表現 `/^[1-9]\d*$/`（1〜9 で始まり、数字だけが続く。第3部 第11章 10節）。

ヒント2（手順）:

1. `isStatus(value: unknown): value is Status` を作る（配列や undefined なら false になる）
2. `parseId(text)` は、正規表現に合えば `Number(text)`、合わなければ `null`
3. `GET /`: `status` が無ければ `repo.list()`。あって `isStatus` でなければ 400。そうでなければ `repo.list({ status })`
4. `GET /:id`・`DELETE /:id`: `parseId` が `null`、または `repo.get` が `null`（`repo.remove` が `false`）なら 404
5. `res.status(400).json(…)` の後は `return;` で抜ける（続けて `res.json` を呼ばないため）

ヒント3（骨組み）:

```ts
type ErrorBody = { error: string };

router.get('/', async (req: Request, res: Response<Task[] | ErrorBody>) => {
  const status = req.query.status;
  if (status === undefined) {
    res.json(await repo.list());
    return;
  }
  if (!isStatus(status)) {
    res.status(400).json({ error: 'status は todo・doing・done のどれかです' });
    return;
  }
  res.json(await repo.list({ status }));
});

router.delete('/:id', async (req: Request<{ id: string }>, res: Response<ErrorBody>) => {
  const id = parseId(req.params.id);
  if (/* ? 形が違うか、消せなかった */) {
    res.status(404).json({ error: 'タスクが見つかりません' });
    return;
  }
  res.status(204).end();
});
```

### 問題4 型の除去で動かない書き方（調べる問題）

**目的**: Node.js の型の除去で動かない書き方（enum など）を、動かして確かめます。

**作るもの**: 問いの答え

[strip-try.ts](strip-try.ts) は、Node.js の型の除去では動かない書き方を3種類使っています（本文1.1節の表）。次のコマンドを動かして、問いに答えてください。答えは [../solutions/README.md](../solutions/README.md) にあります。

```sh
$ node strip-try.ts
$ npx tsx strip-try.ts
$ npx tsc
```

1. `node strip-try.ts` は、どの書き方でエラーになりましたか。その書き方をコメントにして（行の先頭に `//` を付けて）動かし直すと、次はどの書き方でエラーになりますか。3つ全部について、エラーの文（`TypeScript … is not supported in strip-only mode`）を書き出してください。終わったら、コメントを外して元に戻します。
2. `npx tsx strip-try.ts` は何と出力しましたか。`Size.M` が `1`、`Size[2]` が `'L'` になる理由を考えてください。
3. `npx tsc` は、`strip-try.ts` に何個のエラー（`TS1294`）を出しましたか。書き方は3種類なのに、その数になるのはなぜですか。どの tsconfig の設定が、このエラーを出していますか（第7部の [tsconfig.base.json](../../tsconfig.base.json) を読む）。
4. 3つの書き方を、この教材の書き方（型の除去で動く書き方）に書き直すと、どうなりますか。紙かエディタで書いてみてください（テストはありません）。

ヒント1（使うもの）: 本文1.1節の「型の除去で動かない書き方」の表、第7部の [tsconfig.base.json](../../tsconfig.base.json) の `erasableSyntaxOnly`。

ヒント2（手順）:

1. `node strip-try.ts` のエラーの文から、どの書き方かを読む。その行を `//` でコメントにして、次のエラーを見る
2. `tsx` は型を消すだけでなく、enum などを JavaScript に変えて動かす道具（本文1節）。enum が JavaScript ではどんなオブジェクトになるかを考える（数から名前も引ける）
3. tsc のエラーは、書き方ごとではなく、その書き方が出てくる場所ごとに出る

---

## 応用

### 問題5 メモリのリポジトリ

**目的**: `TaskRepo` の型どおりに、メモリにタスクを持つリポジトリを作ります。型が合っていれば、PostgreSQL のリポジトリと取り替えられます。

**作るもの**: [memory-repo.ts](memory-repo.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createMemoryTaskRepo(now: () => Date = () => new Date()): TaskRepo` | 関数 | `TaskRepo` のメソッドを持つオブジェクトを返す（返すタスクはコピーにする） | する |
| `copy(t: Task): Task` | 関数 | `createMemoryTaskRepo` の中で、タスクを写す（中のオブジェクトをそのまま返さないため） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `createMemoryTaskRepo(now)` はオブジェクトを返します（Promise ではない）。メソッドは型 `TaskRepo` どおりに、どれも `async` にして **Promise** を返します（`async get(id) { … return null; }` と書けば、`Promise<Task | null>` になる）。投げるメソッドはありません。

**使うもの（思い出す）**: `new Map<number, Task>()`（第11章 7.4節。入れた順に回るので、id の小さい順になる）、`let nextId = 1`（消しても戻さない）、`{ ...t }`（写し）、`patch.dueDate !== undefined`（`dueDate: null` を「消す」として扱うには、`undefined` と比べる）、`'YYYY-MM-DD'` の文字列は `<` で日付の順に比べられる（`dueDate` が `null` のものは `dueBefore` で外す）。


[memory-repo.ts](memory-repo.ts) の `createMemoryTaskRepo(now)` を書いてください（本文4.1・4.2節）。戻り値は [task-repo.ts](task-repo.ts) の `TaskRepo` です。各メソッドの決まりは、`task-repo.ts` のコメントにも書いてあります。

| メソッド | 動き |
| --- | --- |
| `create(input)` | id は 1, 2, 3, … の順（消した id は使い回さない）。`status` は省略なら `'todo'`、`dueDate` は省略なら `null`。`createdAt`・`updatedAt` は `now().toISOString()`、`version` は 1 |
| `get(id)` | 無ければ `null` |
| `list(filter)` | id の小さい順。`status` で絞り込む。`dueBefore` は「`dueDate` がその日より前」（`dueDate` が `null` のものは入らない）。両方あれば両方 |
| `update(id, patch, options)` | `patch` に**ある**項目だけ変える（`dueDate: null` は「締め切りを消す」）。`version` を 1 増やし、`updatedAt` を `now()` に。無いか、`options.expectedVersion` が今の `version` と違えば `null` で、何も変えない |
| `remove(id)` | 消したら `true`、無ければ `false` |

- 引数の `now` は、今の時刻を返す関数です。テストでは、決まった時刻を返す関数を渡します。
- 返したタスクを、呼んだ側が書き換えても、中のデータが変わらないようにします（写しを返す。`{ ...t }`）。

例（`now` はいつも `2026-11-11T09:00:00.000Z` を返す）:

| 呼び出し | 戻り値 |
| --- | --- |
| `create({ title: '牛乳を買う' })` | `{ id: 1, title: '牛乳を買う', status: 'todo', dueDate: null, createdAt: '2026-11-11T09:00:00.000Z', updatedAt: 同じ, version: 1 }` |
| `update(1, { status: 'done' })` | `status: 'done'`・`version: 2` のタスク |
| `update(1, { title: 'x' }, { expectedVersion: 1 })`（今は版 2） | `null`（何も変えない） |
| `list({ dueBefore: '2026-11-15' })` | `dueDate` が `'2026-11-15'` より前のものだけ（`null` は入らない） |
| `remove(1)` を2回 | `true`、次は `false` |

書く前は、8個のテストのうち6個が失敗します。

```sh
$ node --test memory-repo.test.ts
ℹ pass 8
ℹ fail 0
```

ヒント1（使うもの）: 本文4.1・4.2節（`interface TaskRepo` と、メモリの実装）、`Map<number, Task>`、`{ ...t }`（写しを作る）、`'YYYY-MM-DD'` の文字列は `<` で日付の順に比べられる。

ヒント2（手順）:

1. `const tasks = new Map<number, Task>();` と `let nextId = 1;` を、`createMemoryTaskRepo` の中に置く
2. `create`: `now().toISOString()` を1回だけ呼んで `createdAt`・`updatedAt` に入れ、`nextId++` で id を付ける。`status ?? 'todo'`・`dueDate ?? null`
3. `get`・`list`: 返すときは、いつも `{ ...t }` の写しにする。`list` は `filter` を2回かけて、id の順に並べる
4. `update`: 無い・版が違うなら `null`。`{ ...current, updatedAt, version: current.version + 1 }` を作ってから、`patch` の項目ごとに `!== undefined` なら入れる（`dueDate: null` は入れる）
5. `remove`: `tasks.delete(id)` は、あれば `true` を返す

ヒント3（骨組み）:

```ts
async update(id, patch, options = {}) {
  const current = tasks.get(id);
  if (current === undefined) return null;
  if (options.expectedVersion !== undefined && /* ? */) return null;
  const next: Task = { ...current, updatedAt: now().toISOString(), version: current.version + 1 };
  if (patch.title !== undefined) next.title = patch.title;
  /* ? status・dueDate */
  tasks.set(id, next);
  return { ...next };
},
```

### 問題6 PostgreSQL のリポジトリ

**目的**: PostgreSQL の行（snake_case）に型を付け、`Task` の形に直すリポジトリを作ります。

**作るもの**: [pg-repo.ts](pg-repo.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `type TaskRow` | 型 | `tasks` の表の1行の型（列の名前は snake_case） | する |
| `toTask(row: TaskRow): Task` | 関数 | `TaskRow` を `Task` にする | する |
| `createPgTaskRepo(db: Queryable): TaskRepo` | 関数 | `TaskRepo` のメソッドを、SQL で書いたオブジェクトを返す | する |

**関数の形**: `toTask(row)` は **Promise ではない**。`createPgTaskRepo(db)` はオブジェクトを返し、メソッドは `TaskRepo` どおり `async` で **Promise** を返します。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `const { rows, rowCount } = await db.query<TaskRow>(SQL, values)` | 本文4.3節・第6部 第32章 | `rows` は `TaskRow[]`。`rowCount` は `number \| null` なので、`(rowCount ?? 0) > 0` |
| `const row = rows[0]` | 第35章（`noUncheckedIndexedAccess`） | `noUncheckedIndexedAccess` なので `TaskRow \| undefined`。`row === undefined ? null : toTask(row)` |
| 条件の配列 `where: string[]` と値の配列 `values: unknown[]` に足していき、`` `$${values.length}` `` で番号を付ける | 第6部 第32章 8.2節 | `list`・`update` の SQL を組み立てる。条件があるときだけ `' WHERE ' + where.join(' AND ')` |
| `row.created_at.toISOString()` | 第6部 第32章 4.2節 | `Date` を文字列に |


[pg-repo.ts](pg-repo.ts) に、PostgreSQL の `tasks` の表を使うリポジトリを書いてください（本文4.3節）。テストは本物のデータベースを使わず、`Queryable`（`query` を持つもの）の偽物を渡して、**送った SQL の文字列と値**を確かめます。

表の列（第6部と同じ形）:

| 列 | PostgreSQL の型 | pg から来る値 |
| --- | --- | --- |
| `id` | integer | number |
| `title` | text | string |
| `status` | text | `'todo'`・`'doing'`・`'done'` |
| `due_date` | date | `'YYYY-MM-DD'` の文字列か null |
| `created_at`・`updated_at` | timestamptz | `Date` |
| `version` | integer | number |

1. 1行の型 `TaskRow` と、行を `Task` にする `toTask(row)` を書いて、`export` します（`created_at` → `createdAt` は `toISOString()` で文字列に）。
2. `createPgTaskRepo(db)` を書きます。`db.query<TaskRow>(SQL, 値の配列)` を使い、**値は必ず `$1`・`$2` で渡します**（第6部 第31・32章）。テストが確かめる SQL は次のとおりです（空白1つまで同じにします）。

| メソッド | SQL（値） |
| --- | --- |
| `get(1)` | `SELECT * FROM tasks WHERE id = $1`（`[1]`） |
| `list()` | `SELECT * FROM tasks ORDER BY id`（`[]`） |
| `list({ status: 'done' })` | `SELECT * FROM tasks WHERE status = $1 ORDER BY id`（`['done']`） |
| `list({ dueBefore: '2026-12-01' })` | `SELECT * FROM tasks WHERE due_date < $1 ORDER BY id`（`['2026-12-01']`） |
| `list({ status: 'todo', dueBefore: '2026-12-01' })` | `SELECT * FROM tasks WHERE status = $1 AND due_date < $2 ORDER BY id`（`['todo', '2026-12-01']`） |
| `create({ title: 'x', status: 'doing' })` | `INSERT INTO tasks (title, status, due_date) VALUES ($1, $2, $3) RETURNING *`（`['x', 'doing', null]`）。省略は `'todo'` と `null` |
| `update(1, { status: 'done', dueDate: null })` | `UPDATE tasks SET status = $1, due_date = $2, version = version + 1, updated_at = now() WHERE id = $3 RETURNING *`（`['done', null, 1]`） |
| `update(1, { title: 'b' }, { expectedVersion: 2 })` | `UPDATE tasks SET title = $1, version = version + 1, updated_at = now() WHERE id = $2 AND version = $3 RETURNING *`（`['b', 1, 2]`） |
| `update(1, {})` | `UPDATE tasks SET version = version + 1, updated_at = now() WHERE id = $1 RETURNING *`（`[1]`） |
| `remove(1)` | `DELETE FROM tasks WHERE id = $1`（`[1]`）。`rowCount` が 1 以上なら `true` |

- `update` の SET の順は、`title`・`status`・`due_date` の順です。
- `get` と `update` は、行が無ければ `null` を返します。

書く前は、7個のテストのうち5個（メソッドの5つ）が失敗します。メソッドごとに確かめられます。

| 段階 | 書くもの | `--test-name-pattern` | 通る数 |
| --- | --- | --- | --- |
| 6-1 | `TaskRow`・`toTask`・`get` | `'^get'` | 1 |
| 6-2 | `list` | `'^list'` | 1 |
| 6-3 | `create` | `'^create'` | 1 |
| 6-4 | `update` | `'^update'` | 1 |
| 6-5 | `remove` | `'^remove'` | 1 |

```sh
$ node --test pg-repo.test.ts
ℹ pass 7
ℹ fail 0
```

`pg-repo.check.ts` は、本物の `pg.Pool` と、トランザクションの `pg.PoolClient`（第6部 第32章）を、あなたの `createPgTaskRepo` に渡せるかを確かめます。

ヒント1（使うもの）: 本文4.3節（`db.query<Row>(…)` と行の型）、第6部 第31・32章（`$1` のプレースホルダ、`RETURNING *`）、`rows[0]` は `TaskRow | undefined`（第35章の `noUncheckedIndexedAccess`）、`rowCount` は `number | null`。

ヒント2（手順）:

1. `TaskRow` に上の表の列を書き、`toTask(row)` で `due_date` → `dueDate`、`created_at.toISOString()` → `createdAt` などにする
2. `get`: `rows[0]` が `undefined` なら `null`、そうでなければ `toTask`
3. `list`: `const where: string[] = []; const values: unknown[] = [];` に、条件があるたびに `values.push(…)` してから `` `status = $${values.length}` `` を足す。最後に `WHERE … AND …` をつなぐ
4. `update`: SET の部分を `title`・`status`・`due_date` の順に、ある項目だけ作る。その後に `version = version + 1, updated_at = now()`、`WHERE id = $n`、`expectedVersion` があれば `AND version = $m`
5. 表の SQL と、空白1つまで同じか見比べる（テストは文字列で比べます）

ヒント3（骨組み）:

```ts
async list(filter = {}) {
  const where: string[] = [];
  const values: unknown[] = [];
  if (filter.status !== undefined) {
    values.push(filter.status);
    where.push(`status = $${values.length}`);
  }
  if (filter.dueBefore !== undefined) {
    /* ? due_date < $n */
  }
  const sql = `SELECT * FROM tasks${where.length > 0 ? ` WHERE ${where.join(' AND ')}` : ''} ORDER BY id`;
  const { rows } = await db.query<TaskRow>(sql, values);
  return rows.map(toTask);
},
```

### 問題7 ESLint が見つけたバグを直す

**目的**: ESLint が見つけた、Promise の扱いの本当のバグ（`await` の付け忘れなど）を直します。

**作るもの**: 直した [lint-fix.ts](lint-fix.ts)（4つの関数の中を直す。関数は増やさない）

[lint-fix.ts](lint-fix.ts) は、tsc のエラーはありませんが、ESLint が8つのエラーを出します。エラーのある4つの関数は、どれも**本当に間違った動き**をします。関数の上のコメントの動きになるように直してください（本文6節）。

```sh
$ cd ../..                                      # 第7部のフォルダ（eslint.config.js のある所）
$ npx eslint ch37-ts-node/exercises/lint-fix.ts
$ cd ch37-ts-node/exercises
$ node --test lint-fix.test.ts
ℹ pass 7
ℹ fail 0
```

書く前は、7個のテストのうち6個が失敗します。

`cd ../..` は、2つ上のフォルダに移るコマンドです。`npx eslint` は、どのフォルダで動かしても `eslint.config.js` を探して使いますが、第7部のフォルダで動かすと確実です。

| 関数 | 今の間違い | 直した後の動き |
| --- | --- | --- |
| `sendAll` | `send` を待たずに `0` を返す | 1つずつ順番に送り、全部終わってから数を返す。途中で失敗したら、そのエラーで reject する |
| `loadAll` | 結果がそろう前に、空の配列を返す | 全部を待ち、ids の順に並べて返す |
| `every` | `job` の失敗を、だれも受け取らない | 失敗を `onError` に渡す |
| `valueOf` | `value` が数でも返してしまう（any） | `value` が文字列のときだけ返し、そうでなければ `null` |

- `// eslint-disable…` のコメントでエラーを消すのは禁止です（テストが確かめます）。
- ESLint の出力の右端の名前（`@typescript-eslint/no-floating-promises` など）で、本文6節の表や、参考資料の typescript-eslint のページを調べてください。

ヒント1（使うもの）: 本文6節の表（`no-floating-promises`・`no-misused-promises`・`no-unsafe-…`）、`for … of` と `await`（1つずつ待つ）、`Promise.all`（全部を同時に待つ。結果は渡した順）、`.catch(onError)`、`unknown` と絞り込み（第36章 1節）。

ヒント2（手順）:

1. `npx eslint ch37-ts-node/exercises/lint-fix.ts` で、エラーの行と右端のルールの名前を見る
2. `sendAll`: `forEach(async …)` を `for (const m of messages) { await send(m); sent += 1; }` にする
3. `loadAll`: `return Promise.all(ids.map((id) => load(id)));`
4. `every`: `setInterval(() => { job().catch(onError); }, ms)`（`setInterval` に async の関数をそのまま渡さない）
5. `valueOf`: `const data: unknown = JSON.parse(json);` にして、オブジェクトで `value` があり、文字列のときだけ返す

ヒント3（骨組み）:

```ts
export function valueOf(json: string): string | null {
  const data: unknown = JSON.parse(json);
  if (typeof data === 'object' && data !== null && 'value' in data && /* ? */) return data.value;
  return null;
}
```

---

## 発展

### 問題8 型の付いた API（problem+json・If-Match）

**目的**: 第5部 第25章の API の決まり（problem+json・ETag・If-Match）を、型を付けて書きます。この章の書き方をまとめて使う問題です。

**作るもの**: [app.ts](app.ts)（`task-repo.ts` は完成しているので変えない）に、次の8個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `class HttpProblem` | クラス | problem+json で返すエラーのクラス（`status` と `errors` を持つ） | する |
| `isStatus(value: unknown): value is Status` | 関数 | 値が `Status` のどれかか（`value is Status`） | しない |
| `isPlainObject(value: unknown): value is Record<string, unknown>` | 関数 | 値がふつうのオブジェクトか（`value is Record<string, unknown>`） | しない |
| `parseId(text: string): number` | 関数 | パスの id を数にする（形が違えば 404 の `HttpProblem` を投げる） | しない |
| `parseFields(body: unknown, mode: 'create' \| 'patch'): TaskPatch` | 関数 | ボディの項目を確かめて `TaskPatch` を返す（`'create'` なら title が必須、`'patch'` なら1つ以上が必須。間違いは全部集めて 422） | しない |
| `parseIfMatch(header: string \| undefined): number \| undefined` | 関数 | `If-Match: "3"` を 3 にする（無ければ `undefined`、形が違えば 412） | しない |
| `etag(t: Task)` | 関数 | タスクの `ETag` の値（`"version"`）を返す | しない |
| `createApp(repo: TaskRepo): express.Express` | 関数 | ルートとエラーのミドルウェアを登録した `app` を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**（`createApp` のハンドラ以外は、どれも **Promise ではない**）:

| 呼び方 | 返すもの | うまくいかないとき |
| --- | --- | --- |
| `new HttpProblem(status, detail, errors?)` | `Error` を継ぐクラス。`status`・`message`（= `detail`）・`errors`（`{ field, message }[]` か `undefined`）を持つ | — |
| `parseId(text)` | 数（**`null` は返さない**） | 形が違えば `HttpProblem(404, 'タスクが見つかりません')` を投げる |
| `parseFields(body, mode)` | `TaskPatch`（確かめた項目だけ。`title` は前後の空白を除いたもの） | オブジェクトでない・間違いがある・PATCH で項目が無いなら `HttpProblem(422, '入力が正しくありません', errors)` を投げる |
| `parseIfMatch(header)` | 数か `undefined` | `"数"` の形でなければ `HttpProblem(412, …)` |
| `etag(t)` | `'"4"'` の形の文字列 | — |
| `createApp(repo)` | `app`。ハンドラは `async` | 投げたものは、最後のエラーのミドルウェアが problem+json にする |

`repo` のメソッド（[task-repo.ts](task-repo.ts) の `TaskRepo`）は、どれも **Promise** を返します（`list` は `Promise<Task[]>`、`get` は `Promise<Task | null>`、`create` は `Promise<Task>`、`update` は `Promise<Task | null>`（無い・版が違う）、`remove` は `Promise<boolean>`）。使うときは `await` します。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `class HttpProblem extends Error { readonly status: number; … constructor(…) { super(detail); … } }` | 第36章 8節 | 引数のプロパティ（`constructor(readonly status …)`）は型の除去で動かないので、フィールドを書いて代入する |
| `typeof v === 'object' && v !== null && !Array.isArray(v)` | 第11章 | ふつうのオブジェクトか |
| `Object.keys(body)` | 第11章 | 知らない項目を先に探す（`errors` の最初に入る）。続けて title → status → dueDate の順に確かめる |
| `const problemHandler: ErrorRequestHandler = (err, _req, res, _next) => { … }`・`app.use(problemHandler)` | 本文5節・第24章 | エラーのミドルウェア（引数4つ）。最後に登録する |
| `err instanceof SyntaxError && 'status' in err && err.status === 400` | 第25章 | `express.json()` が読めない JSON に投げるエラー → 400 |
| `res.status(…).type('application/problem+json').json({ type: 'about:blank', title, status, detail, errors })` | 第25章 | `errors` は、あるときだけ入れる |
| `app.use(() => { throw new HttpProblem(404, …) })` | 第24章 | どのルートにも合わないとき |

PATCH の順番: `parseId` → `parseIfMatch` → `parseFields` → `repo.update`。`update` が `null` のときは、`repo.get(id)` で読み直して、無ければ 404、あれば 412 にします。`detail` の文は、`parseId` と `parseFields` のもの以外は自由です。


[app.ts](app.ts) の `createApp(repo)` に、タスクの API を書いてください。`repo` は [task-repo.ts](task-repo.ts) の `TaskRepo` です。第5部 第25章の API の決まり（problem+json・ETag・If-Match）を、型を付けて書く問題です。

ルート:

| メソッドとパス | 成功 | 決まり |
| --- | --- | --- |
| `GET /api/tasks` | 200、タスクの配列 | `?status=`（`todo`・`doing`・`done`）と `?dueBefore=`（`YYYY-MM-DD`）で絞り込む。形が違えば 400 |
| `GET /api/tasks/:id` | 200、タスク。`ETag: "version"`（例: `"4"`） | 無い・id の形が違う（`abc`）なら 404 |
| `POST /api/tasks` | 201、タスク。`Location: /api/tasks/新しいid`・`ETag` | ボディを確かめて `repo.create` |
| `PATCH /api/tasks/:id` | 200、タスク。新しい `ETag` | ボディを確かめて `repo.update`。`If-Match: "4"` があれば `expectedVersion: 4` |
| `DELETE /api/tasks/:id` | 204 | 無ければ 404 |
| それ以外の URL | — | 404 |

ボディ（POST と PATCH）の決まり:

| 項目 | 正しい値 | POST | PATCH |
| --- | --- | --- | --- |
| `title` | 前後の空白を除いて 1〜100文字の文字列。除いたものを保存する | 必須 | 省略できる（`null` は間違い） |
| `status` | `todo`・`doing`・`done` | 省略できる | 省略できる |
| `dueDate` | `YYYY-MM-DD` の形の文字列か `null` | 省略できる | 省略できる |
| ほかの項目 | 知らない項目は間違い | | |

- ボディがオブジェクトでない（配列など）なら 422。PATCH で項目が1つも無ければ 422。
- 間違いは**全部集めて** 422 にし、`errors: [{ "field": "title", "message": "…" }, …]` に入れます（`field` は項目の名前）。
- JSON として読めないボディは 400 です。
- PATCH で、id のタスクが無ければ 404、`If-Match` の版が今の `version` と違えば 412 です。`If-Match` が無ければ、版を確かめずに変えます。

エラーは、どれも problem+json（`Content-Type: application/problem+json`）で返します。

```json
{ "type": "about:blank", "title": "Not Found", "status": 404, "detail": "タスクが見つかりません" }
```

| status | title |
| --- | --- |
| 400 | `Bad Request` |
| 404 | `Not Found` |
| 412 | `Precondition Failed` |
| 422 | `Unprocessable Content` |
| 500 | `Internal Server Error` |

思っていなかったエラー（`repo` が投げたエラーなど）は 500 にし、エラーの文は応答に**入れません**（`console.error` でログにだけ書く）。データベースの接続文字列などが、外に漏れないようにするためです。`detail` は `サーバでエラーが起きました` のような、決まった文にします。

書く前は、10個のテストのうち8個が失敗します。ルートごとに確かめられます。

| 段階 | 書くもの | `--test-name-pattern` | 通る数 |
| --- | --- | --- | --- |
| 8-1 | `HttpProblem`・エラーのミドルウェア・`GET` の2つ | `'^GET'` | 2 |
| 8-2 | ボディを確かめる関数・`POST`・読めない JSON | `'^POST'` | 3 |
| 8-3 | `If-Match`・`PATCH` | `'^PATCH'` | 1 |
| 8-4 | `DELETE` | `'^DELETE'` | 1 |
| 8-5 | 思っていなかったエラーを 500 に | `'^思って'` | 1 |

422 の例: `POST` に `{ "title": " ", "status": "later", "memo": "x" }` → `errors` は `memo`（知らない項目）・`title`（1〜100文字）・`status`（3つのどれか）の3つ。

```sh
$ node --test app.test.ts
ℹ pass 10
ℹ fail 0
```

ヒント1（使うもの）: 本文5.1節の `todo-api` の `HttpError` とエラーのミドルウェア（`ErrorRequestHandler`）、第5部 第25章の problem+json と If-Match、`res.set('ETag', …)`・`res.location(…)`・`res.type('application/problem+json')`。

ヒント2（手順）:

1. 8-1: `class HttpProblem extends Error` に `status` と `errors` を持たせる。エラーのミドルウェアは、`HttpProblem` ならそのまま、そうでなければ 500 にして、problem+json の形で返す。`GET` の2つは、間違いがあれば `throw new HttpProblem(400, …)`（Express 5 は async の中の throw もミドルウェアに届く）
2. 8-2: `parseFields(body, 'create' | 'patch')` を作る。オブジェクトか確かめ、知らない項目・title・status・dueDate を1つずつ確かめて `errors` に集め、1つでもあれば 422 を投げる。読めない JSON は、`err instanceof SyntaxError && 'status' in err && err.status === 400` を 400 に
3. 8-3: `If-Match: "4"` を `/^"(\d+)"$/` で読んで `expectedVersion` に。`repo.update` が `null` なら `repo.get(id)` で 404 か 412 かを決める
4. 8-4・8-5: `DELETE` は `repo.remove` が `false` なら 404。500 のときは `console.error(err)` だけにして、応答の `detail` は決まった文にする

ヒント3（骨組み）:

```ts
const problemHandler: ErrorRequestHandler = (err: unknown, _req, res, _next) => {
  let problem: HttpProblem;
  if (err instanceof HttpProblem) problem = err;
  else if (err instanceof SyntaxError && 'status' in err && err.status === 400) problem = new HttpProblem(400, 'JSON として読めません');
  else {
    console.error(err);
    problem = new HttpProblem(500, /* ? 決まった文 */);
  }
  res
    .status(problem.status)
    .type('application/problem+json')
    .json({ type: 'about:blank', title: TITLES[problem.status] ?? 'Error', status: problem.status, detail: problem.message /* ? errors があれば足す */ });
};
app.use(problemHandler);
```

