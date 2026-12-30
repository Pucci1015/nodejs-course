# 第38章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part07/ch38-ts-runtime/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | タスクのスキーマと型 | [schemas.ts](schemas.ts)、[schemas.test.ts](schemas.test.ts) | 2 |
| 2 | 基本 | 環境変数を Zod で読む | [config.ts](config.ts)、[config.test.ts](config.test.ts) | 6 |
| 3 | 基本 | 一覧のクエリを確かめる | [query.ts](query.ts)、[query.test.ts](query.test.ts) | 3・4 |
| 4 | 基本 | Zod の動きを予想する（調べる問題） | [predict.ts](predict.ts) | 2・6 |
| 5 | 応用 | ZodError を problem+json にする | [problem.ts](problem.ts)、[problem.test.ts](problem.test.ts) | 4 |
| 6 | 応用 | 型の付いたハンドラを作る `route` | [route.ts](route.ts)、[route.test.ts](route.test.ts) | 4.1・4.3 |
| 7 | 応用 | 応答を確かめるクライアント | [client.ts](client.ts)、[client.test.ts](client.test.ts) | 5 |
| 8 | 発展 | Zod で書く API | [app.ts](app.ts)、[app.test.ts](app.test.ts) | 3・4、第37章 練習問題8 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

第35〜37章と同じです。問題4以外は、`○○.ts` を書き、`node --test ○○.test.ts` ですべてのテストが通れば完成です。「型: tsc のエラーが無い」のテストは、`○○.ts`（と、あれば `○○.check.ts`）を tsc で確かめます。

この章の問題は、どれも `any` を使わずに書きます。`as` は、問題6で1回だけ使ってよく、ほかの問題では使いません（テストが確かめます）。**型はスキーマから作り**、同じ形を `type` で2回書かないようにします。

Zod の間違いの文を日本語にするには、ファイルの最初で `z.config(z.locales.ja());` を呼びます（本文2節）。テストは、間違いの文の中身は確かめないので、呼ばなくてもかまいません。

---

## 基本

### 問題1 タスクのスキーマと型

**目的**: Zod のスキーマを書き、そこから TypeScript の型を作ります。形の決まりを1か所に書けば、実行の時の確かめと型の両方に使えます。

**作るもの**: [schemas.ts](schemas.ts)（`Status` はひな形にある）に、次の7個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `Task` | Zod のスキーマ | タスクの形の Zod のスキーマ | する |
| `NewTask` | Zod のスキーマ | 作るときの入力のスキーマ（知らない項目は断る） | する |
| `TaskPatch` | Zod のスキーマ | 変えるときの入力のスキーマ（1つ以上の項目が要る） | する |
| `type Task` | 型 | `z.infer<typeof Task>` で作る型（スキーマと同じ名前） | する |
| `type NewTaskInput` | 型 | `z.input<typeof NewTask>`（確かめる前の入力の型） | する |
| `type NewTask` | 型 | `z.output<typeof NewTask>`（確かめた後の型） | する |
| `type TaskPatch` | 型 | `z.infer<typeof TaskPatch>` で作る型 | する |

[schemas.ts](schemas.ts) に、3つのスキーマと、そこから作る型を書いてください（本文2節）。`Status` は書いてあります。

| スキーマ | 項目 | 決まり |
| --- | --- | --- |
| `Task`（`z.object`） | `id` | 1 以上の整数 |
| | `title` | 1〜100文字の文字列 |
| | `status` | `Status` |
| | `dueDate` | `YYYY-MM-DD` の日付（`z.iso.date()`）か null |
| | `tags` | 文字列の配列 |
| | `createdAt` | ISO 8601 の日時（`z.iso.datetime()`。`'2026-11-11T09:00:00.000Z'`） |
| `NewTask`（`z.strictObject`） | `title` | 前後の空白を除いて、1〜100文字。必須 |
| | `status` | 省略なら `'todo'` |
| | `dueDate` | 日付か null。省略なら null |
| | `tags` | 前後の空白を除いて 1〜20文字の文字列を、5個まで。省略なら `[]` |
| `TaskPatch`（`z.strictObject`） | `title`・`status`・`dueDate` | `NewTask` と同じ決まり。どれも省略できる（決まりの値は無い）。`title: null` は間違い |
| | （全体） | 項目が1つも無ければ、`'変える項目が1つもありません'` の間違い |

型:

| 型 | 作り方 |
| --- | --- |
| `Task` | `Task` の通した後の型 |
| `NewTaskInput` | `NewTask` に入れてよい型（`z.input`） |
| `NewTask` | `NewTask` の通した後の型（`z.output`） |
| `TaskPatch` | `TaskPatch` の通した後の型 |

例:

| 呼び出し | 結果 |
| --- | --- |
| `NewTask.parse({ title: '  牛乳 ' })` | `{ title: '牛乳', status: 'todo', dueDate: null, tags: [] }` |
| `NewTask.safeParse({ title: ' ', memo: 1 })` | `success: false`。issue は2つ（`title` が短すぎる、知らない項目 `memo`） |
| `TaskPatch.safeParse({})` | `success: false`。message は `'変える項目が1つもありません'` |
| `TaskPatch.safeParse({ title: null })` | `success: false` |

書く前は、6個のテストがすべて失敗します。

```sh
$ node --test schemas.test.ts
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文2節の Zod の書き方（`z.object`・`z.strictObject`・`z.enum`・`.min`・`.max`・`.trim()`・`.nullable()`・`.optional()`・`.default(…)`・`z.iso.date()`・`z.iso.datetime()`）、`z.infer`・`z.input`・`z.output`、本文6節の `.refine`。

ヒント2（手順）:

1. `Task` は `z.object` で、表の6つの項目を書く（`id` は `z.number().int().positive()`）
2. `NewTask` は `z.strictObject`。`title` は `z.string().trim().min(1).max(100)`（`trim()` が先なので、空白だけは空と同じ）。決まりの値は `.default(…)`
3. `TaskPatch` は、3つの項目に `.optional()` を付け、最後に `.refine((patch) => Object.keys(patch).length > 0, { error: '変える項目が1つもありません' })`
4. 型は `export type Task = z.infer<typeof Task>;` のように、スキーマと同じ名前で作る（`NewTaskInput` は `z.input`）

ヒント3（骨組み）:

```ts
export const NewTask = z.strictObject({
  title: z.string().trim().min(1).max(100),
  status: Status.default('todo'),
  dueDate: z.iso.date().nullable().default(null),
  tags: z.array(/* ? */).max(5).default([]),
});

export const TaskPatch = z
  .strictObject({
    title: /* ? */,
    status: Status.optional(),
    dueDate: z.iso.date().nullable().optional(),
  })
  .refine(/* ? */, { error: '変える項目が1つもありません' });

export type NewTaskInput = z.input<typeof NewTask>;
export type NewTask = z.output<typeof NewTask>;
```

### 問題2 環境変数を Zod で読む

**目的**: 第37章の練習問題2の設定の読み込みを、Zod で書き直します。

**作るもの**: [config.ts](config.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `blank(v: unknown)` | 関数 | 空の文字（`PORT=`）を「無い」と同じにする（`z.preprocess` で使う） | しない |
| `loadConfig(env: NodeJS.ProcessEnv): Config` | 関数 | 環境変数を確かめて `Config` を返す（だめなら、間違った名前を集めた `ConfigError`） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: どちらも **Promise ではない**。`loadConfig` は、だめなら `new ConfigError(名前の配列)`（ひな形のクラス）を投げます。同じ名前は1回だけ入れます。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `z.preprocess(blank, スキーマ)` | 本文6節 | 確かめる前に `blank` で値を変える（`''` → `undefined`） |
| `z.string().regex(/^[0-9]{1,5}$/).transform(Number).pipe(z.number().min(1).max(65535)).default(9480)` | 本文6節・問題1 | 数字だけ → 数 → 範囲。無ければ 9480（`z.coerce` は `' 1'` も通すので使わない） |
| `z.enum([…]).default('info')`・`z.string().optional()` | 本文2節 | どれか・無くてもよい |
| `.refine((env) => env.NODE_ENV !== 'production' \|\| env.DATABASE_URL !== undefined, { path: ['DATABASE_URL'], error: '…' })` | 本文6節 | 2つの項目を見る決まり。`path` に書いた名前が `issue.path` になる。ほかの項目が全部通ったときだけ動く |
| `.transform((env) => ({ port: env.PORT, … }))` | 本文2節 | 環境変数の名前を、設定の項目の名前にする。`z.infer<typeof Env>` は変えた後の形 |
| `const r = Env.safeParse(env)`・`r.error.issues.map((i) => i.path.join('.'))` | 本文3節 | 投げずに確かめる・間違った場所の名前 |
| `[...new Set(names)]` | 第11章 7.4節 | 同じ名前を1つに |


[config.ts](config.ts) の `loadConfig(env)` を、Zod で書いてください（本文6節）。読む環境変数は、第37章の練習問題2と同じです（ポートの決まりの値だけ `9480` に変えました）。

| 環境変数 | 設定の項目 | 無いとき | 正しい値 |
| --- | --- | --- | --- |
| `PORT` | `port` | `9480` | 1〜65535 の整数（数字だけ） |
| `HOST` | `host` | `'127.0.0.1'` | 何でもよい |
| `LOG_LEVEL` | `logLevel` | `'info'` | `debug`・`info`・`warn`・`error` |
| `NODE_ENV` | `env` | `'development'` | `development`・`test`・`production` |
| `DATABASE_URL` | `databaseUrl` | `null` | 何でもよい。ただし `env` が `production` なら必須 |

- 空の文字列（`PORT=`）は、「無い」と同じに扱います。
- 正しくない値があれば、`ConfigError` を投げます。`problems` には、**間違っている環境変数の名前**を、スキーマに書いた順に入れます（例: `['PORT', 'LOG_LEVEL', 'NODE_ENV']`）。値そのものは、エラーの文に入れません。
- `Config` の型は、スキーマから作ります（`config.check.ts` が形を確かめます）。

例: `{ PORT: '99999', LOG_LEVEL: 'verbose', NODE_ENV: 'staging' }` → `problems` は `['PORT', 'LOG_LEVEL', 'NODE_ENV']`。`{ NODE_ENV: 'production' }` → `['DATABASE_URL']`。

書く前は、7個のテストがすべて失敗します。

```sh
$ node --test config.test.ts
ℹ pass 7
ℹ fail 0
```

ヒント1（使うもの）: 本文6節の `env.ts`（`z.preprocess` で空の文字列を `undefined` に、`regex` → `transform(Number)` → `pipe` で数に、`.refine` の `path`、`.transform` で名前を変える）、`safeParse` と `result.error.issues` の `path`。

ヒント2（手順）:

1. `const blank = (v: unknown) => (v === '' ? undefined : v);` を作り、項目ごとに `z.preprocess(blank, …)` で包む
2. `PORT` は `z.string().regex(/^[0-9]{1,5}$/).transform(Number).pipe(z.number().min(1).max(65535)).default(9480)`
3. `.refine((env) => env.NODE_ENV !== 'production' || env.DATABASE_URL !== undefined, { path: ['DATABASE_URL'], error: … })`
4. `.transform` で `{ port, host, logLevel, env, databaseUrl }` の形にし、`export type Config = z.infer<typeof Env>;`
5. `loadConfig` は `safeParse` して、だめなら `issue.path.join('.')` の名前を集め、重なりを除いて `ConfigError` に

ヒント3（骨組み）:

```ts
export function loadConfig(env: NodeJS.ProcessEnv): Config {
  const result = Env.safeParse(env);
  if (result.success) return result.data;
  const names = result.error.issues.map((issue) => /* ? */);
  throw new ConfigError([...new Set(names)]);
}
```

### 問題3 一覧のクエリを確かめる

**目的**: 一覧のクエリ（値は文字列か配列）を Zod で確かめます。`z.coerce` の落とし穴を避けて、数字だけの文字を数にします。

**作るもの**: [query.ts](query.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `digits(min: number, max: number)` | 関数 | 数字だけの文字を、`min`〜`max` の数にするスキーマを作る（`z.coerce` は `''` や `' 1'` も通すので使わない） | しない |
| `parseListQuery(query: unknown): ListQueryResult` | 関数 | `{ ok: true, value }` か `{ ok: false, errors }` を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[query.ts](query.ts) の `parseListQuery(query)` を書いてください（本文3・4節）。`query` には、Express の `req.query` のようなオブジェクトが渡されます（値は文字列か、`?a=1&a=2` なら配列）。

| 名前 | 決まり | 無いとき |
| --- | --- | --- |
| `status` | `todo`・`doing`・`done` | 無いまま |
| `dueBefore` | `YYYY-MM-DD` の日付 | 無いまま |
| `limit` | 1〜100 の整数（数字だけの文字列） | `20` |
| `offset` | 0〜10000 の整数（数字だけの文字列） | `0` |

- 合っていれば `{ ok: true, value: { status?, dueBefore?, limit, offset } }` を返します（`limit`・`offset` は数）。
- 間違いがあれば `{ ok: false, errors: [{ parameter: '名前', detail: '文' }, …] }` を返します。間違いは全部集めます。
- 知らない名前（`?sort=id`）も、2回の指定（`?status=todo&status=done`）も間違いです。知らない名前の `parameter` は、その名前にします。
- `z.coerce` は使いません（`''` や `' 5'` も数にしてしまうため。第5部 第25章 5.2節、問題4）。
- `ListQuery` の型は、スキーマから作ります。

例（`detail` の文は Zod が作るので、`parameter` だけを見てください）:

| `query` | 戻り値 |
| --- | --- |
| `{}` | `{ ok: true, value: { limit: 20, offset: 0 } }` |
| `{ status: 'done', limit: '50' }` | `{ ok: true, value: { status: 'done', limit: 50, offset: 0 } }` |
| `{ limit: '0', offset: ' 5' }` | `ok: false`。`parameter` は `'limit'`（範囲の外）と `'offset'`（数字だけでない） |
| `{ status: ['todo', 'done'], sort: 'id' }` | `ok: false`。`parameter` は `'status'`（配列）と `'sort'`（知らない名前） |

書く前は、6個のテストのうち5個が失敗します。

```sh
$ node --test query.test.ts
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文4節の `api.ts` の `limit`（`regex` → `transform(Number)` → `pipe`）、`z.strictObject`、`issue.code === 'unrecognized_keys'` のときの `issue.keys`（知らない名前の配列。`issue.path` は `[]`）。

ヒント2（手順）:

1. 数字だけの文字列を数にするスキーマを作る関数 `digits(min, max)` を作る
2. `z.strictObject({ status, dueBefore, limit, offset })`。`status`・`dueBefore` は `.optional()`、`limit`・`offset` は `.default(…)`
3. `safeParse` して、だめなら issue ごとに `{ parameter, detail }` を作る。`unrecognized_keys` は `issue.keys` の名前ごとに1つずつ
4. 配列（2回の指定）は、`z.enum` や `z.string()` が「文字列でない」として断るので、特別に書かなくてよい

ヒント3（骨組み）:

```ts
const digits = (min: number, max: number) =>
  z.string().regex(/^[0-9]{1,5}$/).transform(Number).pipe(z.number().min(min).max(max));

export function parseListQuery(query: unknown): ListQueryResult {
  const result = ListQuerySchema.safeParse(query);
  if (result.success) return { ok: true, value: result.data };
  const errors: QueryError[] = [];
  for (const issue of result.error.issues) {
    if (issue.code === 'unrecognized_keys') {
      for (const key of issue.keys) /* ? */;
    } else {
      errors.push({ parameter: issue.path.map(String).join('.'), detail: issue.message });
    }
  }
  return { ok: false, errors };
}
```

### 問題4 Zod の動きを予想する（調べる問題）

**目的**: Zod の動き（変換・既定の値・`refine`）の結果を、動かす前に予想します。

**作るもの**: ①〜⑪の予想と、確かめた結果

[predict.ts](predict.ts) を読んで、`node predict.ts` が①〜⑧で何と出力するかを、**動かす前に**紙に書いてください。それから動かして、答え合わせをします。⑨〜⑪は、動かさずに、エディタで型を見ます。答えと説明は [../solutions/README.md](../solutions/README.md) にあります。

```sh
$ node predict.ts
```

1. ①と②の違いは何ですか。API のボディを確かめるときは、どちらを使うのがよいでしょうか。
2. ③④で、`z.coerce.number()` が数にした文字列と、間違いにした文字列を分けてください。クエリの `limit` に使うと、何が困りますか。
3. ⑤⑥で、`z.coerce.boolean()` と `z.stringbool()` の結果が違うのは、どの文字列ですか。
4. ⑦⑧で、`default` が使われたのはどの値ですか。`null` のときに使われないのはなぜですか。
5. ⑨の `Opt` の型で、`optional()`・`nullable()`・`nullish()` は、それぞれ何を許しますか。
6. ⑩⑪の `LenIn` と `LenOut` は、それぞれ何の型ですか。

ヒント1（使うもの）: 本文2節（`parse` と `safeParse`）、6節（`z.coerce` の落とし穴、`z.stringbool`、`default` と `preprocess`）。

ヒント2（手順）:

1. 動かす前に、①〜⑧の1行ずつ、入れる値とスキーマを見て「通るか」「通ったら何になるか」を書く
2. `z.coerce.number()` は `Number(値)` をしてから確かめる。`Number('')` と `Number(' 5')` が何になるかを、`node -p` で確かめてもよい
3. `default` は、値が `undefined` のときだけ使われる

---

## 応用

### 問題5 ZodError を problem+json にする

**目的**: `ZodError` を problem+json の本文にする部品を作ります。問題8の API で使います。

**作るもの**: [problem.ts](problem.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `toPointer(path: readonly PropertyKey[]): string` | 関数 | `['tags', 1]` を `'/tags/1'` にする（`~` は `~0`、`/` は `~1`） | する |
| `toProblem(error: z.ZodError, status: 400 \| 422): Problem` | 関数 | `ZodError` から、`errors[].pointer` を持つ problem+json の本文を作る | する |
| `parseOrProblem<S extends z.ZodType>(schema: S, value: unknown, status: 400 \| 422 = 422): Result<z.output<S>, Problem>` | 関数 | スキーマで確かめ、通れば確かめた後の値、だめなら `Problem` の Result を返す（型は自分で書く） | する |

**関数の形**: 3つとも **Promise ではない**（投げない）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `String(key).replaceAll('~', '~0').replaceAll('/', '~1')` | 第11章 | `path` の中には数（配列の番号）もあるので、`String` で文字にしてから変える |
| `error.issues` と `issue.code`・`issue.path`・`issue.message` | 本文4節 | 1つずつの間違い |
| `issue.code === 'unrecognized_keys'` と `issue.keys` | 第5部 第25章 問題6 | 知らない項目の間違いは、1つの issue に名前の配列 `keys` が入り、`path` はそのオブジェクトの場所。項目ごとに `[...issue.path, key]` で場所を作る |
| `schema.safeParse(value)` と `result.data`・`result.error` | 本文3節 | 投げずに確かめる。`data` の型は `z.output<S>` |


[problem.ts](problem.ts) に、3つの関数を書いてください（本文4節）。型は書いてあります（`parseOrProblem` だけは、引数と戻り値の型も自分で書きます）。

| 関数 | 仕様 |
| --- | --- |
| `toPointer(path)` | `issue.path` を JSON Pointer にする。`[]` → `''`、`['tags', 1]` → `'/tags/1'`。名前の中の `~` は `~0`、`/` は `~1` にする（`['a/b']` → `'/a~1b'`）。`~` を先に変える |
| `toProblem(error, status)` | `ZodError` を `Problem` にする。`type` は `'about:blank'`、`title` は 400 なら `'Bad Request'`・422 なら `'Unprocessable Content'`、`detail` は `'入力が正しくありません'`。`errors` は issue ごとに `{ pointer, detail: issue.message }`。ただし知らない項目（`unrecognized_keys`）は、**項目ごとに** `{ pointer: その項目の場所, detail: '知らない項目です' }` にする |
| `parseOrProblem(schema, value, status)` | `schema` で `value` を確かめ、通れば `{ ok: true, value: 確かめた後の値 }`、だめなら `{ ok: false, error: Problem }`。`status` は 400 か 422 で、省略なら 422 |

`parseOrProblem` の型の要件（`problem.check.ts` が確かめます）:

```ts
parseOrProblem(z.object({ title: z.string() }), {})  // → Result<{ title: string }, Problem>
parseOrProblem(z.string().transform((s) => s.length), 'abc', 400)  // → Result<number, Problem>
parseOrProblem(NewTask, {}, 500)  // tsc のエラー
```

例: `toPointer(['m~x'])` → `'/m~0x'`。`z.strictObject({ title: z.string(), meta: z.strictObject({ a: z.string() }) })` で `{ title: 1, meta: { a: 'ok', b: 1 } }` を確かめると、`errors` は `[{ pointer: '/title', … }, { pointer: '/meta/b', detail: '知らない項目です' }]`。

書く前は、6個のテストのうち5個が失敗します。関数ごとに確かめられます。

| 段階 | 書くもの | `--test-name-pattern` | 通る数 |
| --- | --- | --- | --- |
| 5-1 | `toPointer` | `'^toPointer'` | 1 |
| 5-2 | `toProblem` | `'^toProblem'` | 2 |
| 5-3 | `parseOrProblem` | `'^parseOrProblem'` | 1 |

```sh
$ node --test problem.test.ts
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文4節の problem+json の `errors[].pointer`、`issue.path`・`issue.code`・`issue.keys`、`String(key)` と `replaceAll`、4節の `parse<S extends z.ZodType>` の形。

ヒント2（手順）:

1. 5-1 `toPointer`: 名前ごとに `~` → `~0`、`/` → `~1` の順で置き換え（`~` が先）、頭に `/` を付けてつなぐ。`[]` なら `''`
2. 5-2 `toProblem`: issue ごとに `{ pointer: toPointer(issue.path), detail: issue.message }`。`unrecognized_keys` は `issue.keys` の名前ごとに、`toPointer([...issue.path, key])` と `'知らない項目です'`
3. 5-3 `parseOrProblem`: `<S extends z.ZodType>(schema: S, value: unknown, status: 400 | 422 = 422): Result<z.output<S>, Problem>`。`safeParse` の結果で分ける

ヒント3（骨組み）:

```ts
export function toPointer(path: readonly PropertyKey[]): string {
  return path.map((key) => `/${String(key).replaceAll('~', '~0').replaceAll(/* ? */)}`).join('');
}

export function parseOrProblem<S extends z.ZodType>(schema: S, value: unknown, status: 400 | 422 = 422): Result<z.output<S>, Problem> {
  const result = schema.safeParse(value);
  return result.success ? { ok: true, value: result.data } : { ok: false, error: /* ? */ };
}
```

### 問題6 型の付いたハンドラを作る route

**目的**: スキーマとハンドラを受け取り、確かめてからハンドラを呼ぶ Express のハンドラを作ります。ハンドラの中では、確かめた後の型が付いた値だけを使えます。

**作るもの**: [route.ts](route.ts) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `type Schemas` | 型 | 確かめるもの（`params`・`query`・`body`。どれも省略できる）の型 | する |
| `type Out<S, K extends keyof Schemas>` | 型 | `S` に `K`（`'params'` など）のスキーマがあれば、その出力の型、無ければ `undefined`。`Input<S>` の中で使う | しない |
| `toErrors(error: z.ZodError): FieldError[]` | 関数 | `ZodError` を、`{ pointer, detail }` の配列にする | しない |
| `route<S extends Schemas>(schemas: S, handler: (input: Input<S>, req: Request) => Promise<Reply>): RequestHandler` | 関数 | 確かめてから `handler` を呼び、その戻り値（`Reply`）で応答する Express のハンドラを返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `route(schemas, handler)` は Express のハンドラ `async (req, res) => …` を返します（`route` 自体は **Promise ではない**）。`handler` は **Promise**（`Promise<Reply>`）を返す関数なので、`await handler(input, req)` で `Reply` を受け取ります。`handler` が失敗したら、何もしなくても Express 5 がエラーのミドルウェアに渡します。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `S extends { params: infer T extends z.ZodType } ? z.output<T> : undefined` | 本文5節（条件型と `infer`） | `S` に `params` があれば、そのスキーマの出力の型。`params`・`query`・`body` の3つで同じ形なので、模範解答は `type Out<S, K extends keyof Schemas>` という補助の型を1つ作って使い回している（`Out<S, 'params'>`） |
| `schema.safeParse(req.params)`・`req.query`・`req.body` | 本文3節 | スキーマがあるものだけ、params → query → body の順に確かめる |
| `` issue.path.map((p) => `/${String(p)}`).join('') `` | 問題5 | `pointer`（この問題では `~` の置き換えは要らない） |
| `res.status(…).type('application/problem+json').json({ type: 'about:blank', title, status, detail, errors })` | 第5部 第25章 | `detail` の文は自由（模範解答は 404 で `見つかりません`、ほかで `入力が正しくありません`） |
| `res.set(reply.headers)`・`res.end()`・`res.json(body)` | 第5部 第23章 | 応答 |

確かめた値を `Input<S>` の形に入れるところは、TypeScript が型を追いきれないので、模範解答は `as Input<S>` を1か所だけ使っています。


本文4節の `parse` は、ハンドラの中で1つずつ呼ぶ必要がありました。[route.ts](route.ts) に、スキーマとハンドラを受け取って、**確かめてからハンドラを呼ぶ** Express のハンドラを作る関数 `route` を書いてください。

```ts
app.post('/items', route({ body: NewItem }, async ({ body }) => {
  // body は NewItem を通した後の型
  return { status: 201, body: { …body }, headers: { location: '/items/7' } };
}));
```

| 決まり | 内容 |
| --- | --- |
| スキーマ | `{ params?, query?, body? }`。どれも省略できる |
| ハンドラが受け取るもの | `{ params, query, body }`。スキーマがあるものは確かめた後の値、無いものは `undefined`。2つ目の引数に `req` |
| 確かめる順 | params → query → body。だめなら、そこで problem+json を返し、ハンドラは呼ばない |
| だめなとき | params は 404（`title: 'Not Found'`、`errors` は付けない）、query は 400（`'Bad Request'`）、body は 422（`'Unprocessable Content'`）。400・422 は `errors: [{ pointer, detail }]` を付ける（`pointer` は `/name`・`/tags/0` の形） |
| ハンドラが返すもの | `{ status, body?, headers? }`。`headers` があれば付け、`body` が `undefined` ならボディ無し（`res.end()`）、あれば `res.json(body)` |
| ハンドラが投げたエラー | Express のエラーのミドルウェアに渡す（async の関数を返せば、Express 5 が渡す） |

**型が一番大事です**。`Input<S>` の型を、「`S` に `params` のスキーマがあれば、それを通した後の型、無ければ `undefined`」になるように書き直してください（`route.check.ts` が確かめます）。

書く前は、7個のテストのうち6個が失敗します。次の順に確かめられます。

| 段階 | 書くもの | `--test-name-pattern` | 通る数 |
| --- | --- | --- | --- |
| 6-1 | params を確かめてハンドラを呼び、`Reply` を返す | `'^params'` | 1 |
| 6-2 | query | `'^query'` | 1 |
| 6-3 | body（201・ヘッダ・ボディ無し） | `'^body'` | 2 |
| 6-4 | ハンドラが投げたエラー | `'^ハンドラ'` | 1 |

```sh
$ node --test route.test.ts
ℹ pass 7
ℹ fail 0
```

ヒント1（使うもの）: 本文4.3節の条件型と `infer`（`S extends { params: infer P extends z.ZodType } ? z.output<P> : undefined`）、4.1節の `RequestHandler`、`as const` の配列、`safeParse`。

ヒント2（手順）:

1. 型: キーの名前も引数にした `Out<S, K>` を作ると、params・query・body の3つを1つの型で書ける。`Input<S>` は `{ params: Out<S, 'params'>; query: …; body: … }`
2. `route` は `async (req, res) => { … }` を返す。`[['params', 404, req.params], ['query', 400, req.query], ['body', 422, req.body]] as const` を順に回し、スキーマがあれば `safeParse`。だめなら problem+json を返して `return`
3. 通った値を `values[key]` に入れ、最後に `{ params: values.params, … } as Input<S>`（ここだけ `as` を使ってよい）でハンドラを呼ぶ
4. 返ってきた `{ status, body, headers }` で応答する（`body === undefined` なら `res.end()`）

ヒント3（骨組み）:

```ts
type Out<S, K extends keyof Schemas> = S extends { [P in K]: infer T extends z.ZodType } ? z.output<T> : undefined;
export type Input<S extends Schemas> = { params: Out<S, 'params'>; query: Out<S, 'query'>; body: Out<S, 'body'> };

export function route<S extends Schemas>(schemas: S, handler: (input: Input<S>, req: Request) => Promise<Reply>): RequestHandler {
  return async (req, res) => {
    const checks = [['params', 404, req.params], ['query', 400, req.query], ['body', 422, req.body]] as const;
    const values: Record<string, unknown> = {};
    for (const [key, status, value] of checks) {
      const schema = schemas[key];
      if (schema === undefined) continue;
      const result = schema.safeParse(value);
      if (!result.success) {
        /* ? problem+json を返して return */
      }
      values[key] = result.data;
    }
    const reply = await handler({ params: values.params, query: values.query, body: values.body } as Input<S>, req);
    /* ? headers・status・body */
  };
}
```

### 問題7 応答を確かめるクライアント

**目的**: API の応答を Zod で確かめるクライアントを作ります。外の API から来るものも、型を信じずに確かめます。

**作るもの**: [client.ts](client.ts) に、次の5個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `type Task` | 型 | 応答のタスクの型（スキーマから作る） | する |
| `createTaskClient(baseUrl: string, fetchFn: typeof fetch = fetch)` | 関数 | タスクの API を呼ぶメソッドを持つオブジェクトを返す（失敗は種類つきの `UpstreamError`） | する |
| `send(path: string, init?: RequestInit): Promise<Response>` | 関数 | 送って応答を受け取る。つながらなければ `'network'` の `UpstreamError` | しない（関数の中に書く） |
| `fail(res: Response): never` | 関数 | 思っていないステータスのときに、`'status'` の `UpstreamError` を投げる | しない（関数の中に書く） |
| `read<S extends z.ZodType>(res: Response, schema: S): Promise<z.output<S>>` | 関数 | 応答の JSON を読んで `schema` で確かめる。読めない・形が違えば `'shape'` の `UpstreamError` | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `createTaskClient(…)` はオブジェクトを返します（Promise ではない）。3つのメソッドはどれも **Promise** を返し、うまくいかないときは Promise が失敗します（reject。`UpstreamError`）。`send` も **Promise**（`Response`）で、つながらなければ失敗します。`fail` は投げるだけの関数です（戻り値の型 `never`）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `z.number().int().positive()`・`z.iso.date().nullable()`・`z.iso.datetime()` | 本文2節 | 1 以上の整数・日付か `null`・ISO 8601 の日時（`'2026-11-11T09:00:00.000Z'` の形） |
| `await fetchFn(url, init)` を `try`/`catch` で包む | 本文5節 | つながらないと投げる。`throw new UpstreamError('network', null, '…', { cause: err })` |
| `res.status`・`res.ok` | 本文5節 | 状態コード・200〜299 か |
| `await res.json()` を `try`/`catch` で包む | 本文5節 | JSON として読めなければ投げる → `'shape'` |
| `schema.safeParse(body)` | 本文3節 | 形が違えば `'shape'`（`cause` に `result.error`） |
| `z.array(Task)` | 本文2節 | タスクの配列のスキーマ |

模範解答は、「JSON を読んで、スキーマで確かめる」を `read(res, schema)` という補助の関数（`async`。上の表に足しました）にまとめて、3つのメソッドで使っています。メッセージの文は自由です。


[client.ts](client.ts) に、タスクの API を呼ぶクライアントを書いてください（本文5節）。

1. `Task` のスキーマを書き、型をスキーマから作ります。

| 項目 | 決まり |
| --- | --- |
| `id` | 1 以上の整数 |
| `title` | 文字列 |
| `status` | `Status` |
| `dueDate` | `YYYY-MM-DD` の日付か null |
| `createdAt` | ISO 8601 の日時 |

2. `createTaskClient(baseUrl, fetchFn)` が、3つのメソッドを持つオブジェクトを返すようにします。`fetchFn` は、ふだんは `fetch` です（テストでは偽物を渡します）。

| メソッド | 送るもの | 返すもの |
| --- | --- | --- |
| `getTask(id: number)` | `GET 〈baseUrl〉/api/tasks/〈id〉` | 200 なら確かめた `Task`。404 なら `null` |
| `listTasks(status?: Status)` | `GET 〈baseUrl〉/api/tasks`（`status` があれば `?status=〈status〉`） | 200 なら確かめた `Task[]` |
| `createTask(input: NewTaskInput)` | `POST 〈baseUrl〉/api/tasks`。ボディは `JSON.stringify(input)`、`content-type: application/json` | 201 なら確かめた `Task` |

3. うまくいかないときは、書いてある `UpstreamError` を投げます。

| 場合 | `kind` | `status` | `cause` |
| --- | --- | --- | --- |
| `fetchFn` が投げた（つながらない） | `'network'` | `null` | `fetchFn` が投げたエラー |
| 思った状態コードでない（上の表以外） | `'status'` | 応答の状態コード | — |
| JSON として読めない・形が違う | `'shape'` | 応答の状態コード | 形が違うなら `ZodError` |

- 応答に知らない項目があっても、取り除いて返します（`z.object` の動き）。

書く前は、7個のテストのうち6個が失敗します。次の順に確かめられます。

| 段階 | 書くもの | `--test-name-pattern` | 通る数 |
| --- | --- | --- | --- |
| 7-1 | `Task`・`getTask` | `'^getTask'` | 1 |
| 7-2 | `listTasks` | `'^listTasks'` | 1 |
| 7-3 | `createTask` | `'^createTask'` | 1 |
| 7-4 | 形の違う応答（`shape`） | `'^形の違う'` | 1 |
| 7-5 | 状態コード（`status`）とつながらない（`network`） | `'^思った'` | 1 |

```sh
$ node --test client.test.ts
ℹ pass 7
ℹ fail 0
```

ヒント1（使うもの）: 本文5節の `getJson`（`fetch` の応答を Zod で確かめる）と `UpstreamError`、`res.json()` は JSON でなければ投げる、`z.array(Task)`、戻り値の型が `never` の関数（第36章 2節の `assertNever` と同じ考え方）。

ヒント2（手順）:

1. `send(path, init?)`: `fetchFn` を `try` で呼び、投げたら `UpstreamError('network', null, …, { cause })`
2. `read(res, schema)`: `res.json()` を `try` で読み（だめなら `'shape'`）、`safeParse` で確かめる（だめなら `'shape'` で `cause` に `result.error`）
3. `fail(res): never`: `UpstreamError('status', res.status, …)` を投げる
4. 3つのメソッドは、`send` → 状態コードを確かめる（`getTask` は 404 なら `null`、`createTask` は 201 だけ）→ `read` の順

ヒント3（骨組み）:

```ts
async function read<S extends z.ZodType>(res: Response, schema: S): Promise<z.output<S>> {
  let body: unknown;
  try {
    body = await res.json();
  } catch (err) {
    throw new UpstreamError('shape', res.status, '応答が JSON ではありません', { cause: err });
  }
  const result = schema.safeParse(body);
  if (!result.success) /* ? */;
  return result.data;
}

async getTask(id: number): Promise<Task | null> {
  const res = await send(`/api/tasks/${id}`);
  if (res.status === 404) return null;
  if (!res.ok) fail(res);
  return read(res, Task);
},
```

---

## 発展

### 問題8 Zod で書く API

**目的**: 第37章の練習問題8の API を、Zod で書き直します。手で書いた確かめが、スキーマでどれだけ短くなるかを比べます。

**作るもの**: [app.ts](app.ts)（`task-repo.ts`・`fake-repo.ts` は完成しているので変えない）に、次の22個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `digits(min: number, max: number)` | 関数 | 数字だけの文字を、`min`〜`max` の数にするスキーマを作る（問題3と同じ） | しない |
| `Status` | Zod のスキーマ | 状態（`todo`・`doing`・`done`）のスキーマ | しない |
| `Title` | Zod のスキーマ | 題名のスキーマ（前後の空白を除いて1〜100文字） | しない |
| `DueDate` | Zod のスキーマ | 締め切りのスキーマ（`YYYY-MM-DD` か `null`） | しない |
| `ListQuery` | Zod のスキーマ | 一覧のクエリのスキーマ（下の表の `ListQuery`。`digits` を使う） | しない |
| `NewTask` | Zod のスキーマ | 作るときのボディのスキーマ（下の表の `NewTask`） | しない |
| `TaskPatch` | Zod のスキーマ | 変えるときのボディのスキーマ（下の表の `TaskPatch`。1つ以上の項目が要る） | しない |
| `IdParam` | Zod のスキーマ | パスの id のスキーマ（文字を数にする） | しない |
| `IfMatch` | Zod のスキーマ | `If-Match` のスキーマ（`"3"` を `3` にする） | しない |
| `TaskOut` | Zod のスキーマ | 外に出すタスクのスキーマ（知らない項目は取り除く） | しない |
| `type TaskOut` | 型 | `z.output<typeof TaskOut>` | しない |
| `type FieldError` | 型 | problem+json の `errors[]` の1つ（`pointer` か `parameter` と `detail`） | しない |
| `TITLES` | 定数 | 状態コードから problem+json の `title` を引く表 | しない |
| `class HttpProblem` | クラス | problem+json で返すエラーのクラス | する |
| `pointerOf(path: readonly PropertyKey[])` | 関数 | Zod の `path` を JSON Pointer にする（問題5の `toPointer` と同じ） | しない |
| `parseBody<S extends z.ZodType>(schema: S, body: unknown): z.output<S>` | 関数 | ボディをスキーマで確かめる。だめなら 422（知らない項目は、その項目の場所を指す） | しない |
| `parseQuery<S extends z.ZodType>(schema: S, query: unknown): z.output<S>` | 関数 | クエリをスキーマで確かめる。だめなら 400（`errors` は名前で指す） | しない |
| `parseId(text: string): number` | 関数 | パスの id を確かめる。だめなら 404 | しない |
| `out(value: unknown): TaskOut` | 関数 | 外に出す前にタスクの形を確かめる（変な値なら、こちらのバグなので 500 にする） | しない |
| `etag(t: TaskOut)` | 関数 | タスクの `ETag` の値を返す | しない |
| `createApp(repo: TaskRepo): express.Express` | 関数 | ルートとエラーのミドルウェアを登録した `app` を返す | する |
| `problemHandler` | 関数 | `createApp` の中で作る、エラーを problem+json にして返すエラーのミドルウェア（`ErrorRequestHandler`） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[app.ts](app.ts) の `createApp(repo)` に、第37章の練習問題8の API を、Zod を使って書いてください。ルート・状態コード・problem+json・ETag・If-Match の決まりは、[第37章の練習問題8](../../ch37-ts-node/exercises/README.md) と同じです。[task-repo.ts](task-repo.ts)・[fake-repo.ts](fake-repo.ts) も第37章と同じものです。

第37章から変わる所:

| 所 | 第37章 | この問題 |
| --- | --- | --- |
| 入力の確かめ | 手で書いた `if` と型ガード | Zod のスキーマ（`from 'zod'` を使うことを、テストが確かめる） |
| `GET /api/tasks` のクエリ | `status`・`dueBefore` | `limit`（1〜100、無ければ 20）と `offset`（0〜10000、無ければ 0）を足す。問題3と同じ決まり。`repo.list` には `status`・`dueBefore` だけを渡し、結果を `offset` から `limit` 件に切り出す |
| クエリの間違い（400） | `errors` 無し | `errors: [{ parameter, detail }]`。知らない名前（`?sort=id`）も間違い |
| ボディの間違い（422） | `errors: [{ field, message }]` | `errors: [{ pointer, detail }]`（問題5と同じ。知らない項目は `/memo` のように、その場所を指す） |
| 出ていくデータ | そのまま返す | 外に出す形のスキーマを通してから返す。データの層が知らない項目を付けて返しても、外には出さない。形が違えば（題名が空など）、こちらのバグなので 500 |

500 のとき、`ZodError` の中身（どの項目が違ったか）も、応答には入れません。

書く前は、12個のテストのうち10個が失敗します。ルートごとに確かめられます。

| 段階 | 書くもの | `--test-name-pattern` | 通る数 |
| --- | --- | --- | --- |
| 8-1 | エラーのミドルウェア・`parseQuery`・一覧 | `'^GET 一覧'` | 2 |
| 8-2 | 1件 | `'^GET 1件'` | 1 |
| 8-3 | `parseBody`・`POST`・読めない JSON | `'^POST'` | 3 |
| 8-4 | `If-Match`・`PATCH` | `'^PATCH'` | 1 |
| 8-5 | `DELETE` | `'^DELETE'` | 1 |
| 8-6 | 出ていくデータのスキーマ | `'^出ていく'` | 1 |
| 8-7 | 思っていなかったエラーを 500 に | `'^思って'` | 1 |

```sh
$ node --test app.test.ts
ℹ pass 12
ℹ fail 0
```

ヒント1（使うもの）: 第37章 練習問題8の模範解答（ルートとエラーのミドルウェアの形）、この章の問題1（スキーマ）・問題3（クエリ）・問題5（`toProblem`）、本文4節の `parse`。

ヒント2（手順）:

1. 8-1: 問題3の `ListQuerySchema` と同じスキーマで `parseQuery`（だめなら 400 と `errors[].parameter`）を作り、一覧は `repo.list({ status, dueBefore })` の結果を `slice(offset, offset + limit)` する
2. 8-3: 問題1の `NewTask` に合わせたスキーマで `parseBody`（だめなら 422 と `errors[].pointer`。問題5の `toProblem` と同じ形）を作る
3. 8-4: `If-Match` を `z.string().regex(/^"[0-9]{1,9}"$/)` で確かめて版の数を取り出す。`repo.update` が `null` なら `repo.get` で 404 か 412 かを決める
4. 8-6: 外に出す形 `TaskOut`（`z.object`。知らない項目は取り除かれる）を作り、返す前に `TaskOut.parse(task)`。形が違えば投げた `ZodError` がエラーのミドルウェアに届くので、500 にする（`ZodError` の中身は応答に入れない）

ヒント3（骨組み）:

```ts
function parseBody<S extends z.ZodType>(schema: S, value: unknown): z.output<S> {
  const result = schema.safeParse(value);
  if (!result.success) throw new HttpProblem(422, '入力が正しくありません', /* ? errors[].pointer */);
  return result.data;
}

app.get('/api/tasks/:id', async (req: Request<{ id: string }>, res) => {
  const task = await repo.get(parseId(req.params.id));
  if (task === null) throw new HttpProblem(404, 'タスクが見つかりません');
  const out = TaskOut.parse(task); // 形が違えば ZodError → 500
  res.set('ETag', `"${out.version}"`).json(out);
});
```

