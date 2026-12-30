# 第64章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part12/ch64-background-jobs/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | 再試行までの待ち時間と、再試行してよい失敗か | [backoff.ts](backoff.ts)、[backoff.test.ts](backoff.test.ts) | 4.1 |
| 2 | 基本 | 仕事のデータを Zod で確かめる | [job-schema.ts](job-schema.ts)、[job-schema.test.ts](job-schema.test.ts) | 5.4 |
| 3 | 基本 | 「毎日 8 時」の次の時刻と、その地域の日付 | [next-run.ts](next-run.ts)、[next-run.test.ts](next-run.test.ts) | 6 |
| 4 | 基本 | 考えて答える（調べる問題） | [predict.md](predict.md) | 1〜7 |
| 5 | 応用 | PostgreSQL の列に、待ってからの再試行とあきらめを足す | [pg-jobs.ts](pg-jobs.ts)、[pg-jobs.test.ts](pg-jobs.test.ts) | 3・4.1 |
| 6 | 応用 | 2回送らないメールの処理（BullMQ） | [mail-processor.ts](mail-processor.ts)、[mail-processor.test.ts](mail-processor.test.ts) | 4.2・5.3 |
| 7 | 応用 | 止める合図で、今の仕事を終えてから止まるループ | [run-worker.ts](run-worker.ts)、[run-worker.test.ts](run-worker.test.ts) | 3.2・7.1 |
| 8 | 発展 | 毎朝のお知らせを、1人1日1通だけ送る | [daily-digest.ts](daily-digest.ts)、[daily-digest.test.ts](daily-digest.test.ts) | 4.2・6 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

問題4以外は、ファイルを書いて、`node --test ○○.test.ts` ですべてのテストが通れば完成です。書く前に失敗するテストの数は、それぞれの問題に書いてあります。模範解答で試すには、`MODULE=../solutions/○○.ts` を付けます（例: `MODULE=../solutions/backoff.ts node --test backoff.test.ts`）。

- 問題5・8のテストは、第6部の compose の PostgreSQL（127.0.0.1:5433）を使います。テストごとに新しいスキーマ（`test_…`）を作り、終わったら消します（[pg-test.ts](pg-test.ts)）。本文で作った `ch64` のスキーマには触りません。
- 問題6のテストは、第6部の compose の Redis（127.0.0.1:6380）で、本物の BullMQ の列とワーカーを動かします。キーの頭を `test:…` にして、終わったら消します。
- 問題1・2・3・7は、データベースも Redis も使いません。
- [pg-test.ts](pg-test.ts) と [typecheck.ts](typecheck.ts) は、テストの部品です。書き換えなくてかまいません。どのテストも最後に、書いたファイルに `tsc` のエラーが無いことを確かめます。

---

## 基本

### 問題1 再試行までの待ち時間と、再試行してよい失敗か

**目的**: 失敗した仕事を、何ミリ秒待ってから再試行するかと、再試行してよい失敗かを決めます。問題5・7の列で使います。

**作るもの**: [backoff.ts](backoff.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `retryDelay(attempt: number, options: DelayOptions): number` | 関数 | `attempt` 回目の失敗の後に待つミリ秒（指数で延ばし、上限とゆらぎを付ける）を返す | する |
| `isRetryable(err: unknown): boolean` | 関数 | 再試行してよい失敗なら `true`（`PermanentError` などは `false`） | する |

[backoff.ts](backoff.ts) に、2つの関数を書いてください（本文 4.1節）。

**`retryDelay(attempt, { baseMs, maxMs, random })`**: `attempt` 回目（1 から数える）の失敗の後に、何ミリ秒待つかを返します。

- 上限 = `baseMs × 2^(attempt - 1)`。ただし `maxMs` を超えない
- 待ち時間 = 上限 × `random()` を切り捨てたもの（0 から上限の間のどこか。本文の「ジッター」）
- `attempt` が 1 以上の整数でなければ、`attempt` を含む文で例外

`retryDelay` の例（`baseMs: 1000`、`maxMs: 30000`）:

| `attempt` | 上限 | `random()` | 戻り値 |
| --- | --- | --- | --- |
| `1` | 1000 | `0.5` | `500` |
| `2` | 2000 | `0.5` | `1000` |
| `3` | 4000 | `0.999` | `3996` |
| `5` | 16000 | `0.5` | `8000` |
| `6` | 30000（32000 は上限を超える） | `0.5` | `15000` |
| `0` | — | — | 例外 `attempt は 1 以上の整数です: 0` |

**`isRetryable(err)`**: 再試行してよい失敗なら `true` を返します。上から順に調べます。

| 失敗 | 結果 |
| --- | --- |
| `PermanentError`（同じファイルにあるクラス）のインスタンス | `false` |
| オブジェクトでない（文字列など） | `true` |
| `name` が `'TimeoutError'`（`AbortSignal.timeout` の時間切れ） | `true` |
| `code` が `'ECONNREFUSED'`・`'ECONNRESET'`・`'ETIMEDOUT'`・`'EAI_AGAIN'` のどれか | `true` |
| `status`（HTTP の状態）が数 | 429 か 500 以上なら `true`、ほかは `false` |
| `responseCode`（SMTP の応答。第10部 第53章）が数 | 500 未満（4xx の「後でもう一度」）なら `true`、5xx なら `false` |
| それ以外（分からない失敗） | `true`（回数の上限で止まる） |

`isRetryable` の例:

| 引数 | 戻り値 | どの行に当たるか |
| --- | --- | --- |
| `new PermanentError('x')` | `false` | 1行目 |
| `'oops'` | `true` | 2行目 |
| `{ code: 'ECONNREFUSED' }` | `true` | 4行目 |
| `{ code: 'ENOENT' }` | `true` | 4行目に無い code なので、最後の行 |
| `{ status: 404 }` / `{ status: 429 }` / `{ status: 503 }` | `false` / `true` / `true` | 5行目 |
| `{ responseCode: 451 }` / `{ responseCode: 550 }` | `true` / `false` | 6行目 |
| `new Error('x')` | `true` | 最後の行 |

```sh
$ node --test backoff.test.ts       # 書く前は 8 個が失敗
```

ヒント1（使うもの）: `2 ** n`（2 の n 乗）、`Math.min`・`Math.floor`、`Number.isInteger`。`unknown` の絞り込みは `typeof err === 'object' && err !== null` と `'code' in err`（第7部 第36章）。

ヒント2（手順）:

1. `retryDelay`: `attempt` を確かめる → `cap = Math.min(maxMs, baseMs * 2 ** (attempt - 1))` → `Math.floor(cap * random())`
2. `isRetryable`: 表の上から順に `if` を書き、当たったらすぐ `return`
3. `code` は「文字列か」も確かめてから `includes` で4つのどれかを調べる。`status`・`responseCode` は「数か」を確かめる
4. どれにも当たらなければ `return true`

ヒント3（骨組み）:

```ts
const TEMPORARY_CODES = ['ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'EAI_AGAIN'];

export function isRetryable(err: unknown): boolean {
  if (err instanceof PermanentError) return /* ? */;
  if (typeof err !== 'object' || err === null) return true;
  if ('name' in err && err.name === 'TimeoutError') return true;
  if ('code' in err && typeof err.code === 'string' && /* ? */) return true;
  if ('status' in err && typeof err.status === 'number') return /* ? */;
  if ('responseCode' in err && typeof err.responseCode === 'number') return /* ? */;
  return true;
}
```

### 問題2 仕事のデータを Zod で確かめる

**目的**: 仕事のデータを、種類ごとの Zod のスキーマ（判別できるユニオン）で確かめます。

**作るもの**: [job-schema.ts](job-schema.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `JobSchema` | Zod のスキーマ | 3種類の仕事の `z.discriminatedUnion('name', …)` のスキーマ | する |
| `parseJob(name: string, data: unknown): { ok: true; job: JobData } \| { ok: false; error: string }` | 関数 | `{ ok: true, job }` か、どの項目が違うかを書いた `{ ok: false, error }` を返す | する |

[job-schema.ts](job-schema.ts) の `JobSchema` を、3種類の仕事の `z.discriminatedUnion('name', …)` にし（本文 5.4節）、`parseJob(name, data)` を書いてください。

| `name` | 項目 |
| --- | --- |
| `'send-mail'` | `to`（メールアドレス）、`subject`（1〜200 文字）、`text`（1 文字以上） |
| `'delete-file'` | `key`（`files/` で始まる文字列。`z.string().startsWith('files/')`） |
| `'daily-digest'` | `day`（`YYYY-MM-DD`。`z.iso.date()`。第5部 第25章） |

- 知らない項目があれば失敗（`z.strictObject`）
- `parseJob` は、`data` に `name` を足したオブジェクトを `safeParse` し、成功なら `{ ok: true, job }`、失敗なら `{ ok: false, error }` を返す。`error` は「最初の問題の項目の名前: メッセージ」（`to: Invalid email address` など）。名前は Zod の `issue.path` を `.` でつないだもの（知らない `name` なら `name`）。`path` が空（知らない項目があるなど）なら `(全体)`
- `data` がオブジェクトでなくても（`null`・文字列・`undefined`）例外にせず、`ok: false` を返す

`parseJob` の例:

| 呼び方 | 戻り値 |
| --- | --- |
| `parseJob('send-mail', { to: 'alice@example.com', subject: 'やあ', text: '本文' })` | `{ ok: true, job: { name: 'send-mail', to: 'alice@example.com', subject: 'やあ', text: '本文' } }` |
| `parseJob('send-mail', { to: 'alice', subject: 'やあ', text: '本文' })` | `{ ok: false, error: 'to: Invalid email address' }` |
| `parseJob('delete-file', { key: 'tmp/a.png' })` | `{ ok: false, error: 'key: Invalid string: must start with "files/"' }` |
| `parseJob('daily-digest', { day: '2026-11-18', extra: 1 })` | `{ ok: false, error: '(全体): Unrecognized key: "extra"' }` |
| `parseJob('resize', { key: 'files/a' })` | `{ ok: false, error: "name: Invalid discriminator value. Expected 'send-mail' \| 'delete-file' \| 'daily-digest'" }` |
| `parseJob('daily-digest', null)` | `{ ok: false, error: 'day: Invalid input: expected string, received undefined' }` |

メッセージの英語は Zod 4.6.7 のものです（テストは、項目の名前の部分だけを確かめます）。

```sh
$ node --test job-schema.test.ts    # 書く前は 7 個が失敗
```

ヒント1（使うもの）: `z.discriminatedUnion('name', [...])`・`z.strictObject`・`z.literal`・`z.email()`・`z.iso.date()`（本文 5.4節）、`safeParse` の `r.success`・`r.data`・`r.error.issues[0]`（`path` と `message`）。

ヒント2（手順）:

1. 3つの `z.strictObject({ name: z.literal('…'), … })` を配列にして `discriminatedUnion` に渡す
2. `parseJob`: `data` がオブジェクトなら `{ ...data, name }`、違えば `{ name }` を作る
3. `JobSchema.safeParse(input)`。成功なら `{ ok: true, job: r.data }`
4. 失敗なら最初の issue を取り、`path.join('.')` が空文字なら `'(全体)'` にして、`` `${where}: ${message}` ``

ヒント3（骨組み）:

```ts
export function parseJob(name: string, data: unknown) {
  const input = typeof data === 'object' && data !== null ? /* ? */ : { name };
  const r = JobSchema.safeParse(input);
  if (r.success) return { ok: true, job: r.data } as const;
  const issue = r.error.issues[0];
  const where = issue?.path.join('.') || /* ? */;
  return { ok: false, error: `${where}: ${issue?.message ?? '形が違います'}` } as const;
}
```

（`as const` の代わりに、戻り値の型をひな形のとおり書いてもかまいません。）

### 問題3 「毎日 8 時」の次の時刻と、その地域の日付

**目的**: 「毎日 8 時」の次の時刻と、その地域の日付を、自分で計算します。

**作るもの**: [next-run.ts](next-run.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `nextDailyRun(now: Date, at: DailyAt): Date` | 関数 | `now` より後で、いちばん近い「その地域の hour:minute」の時刻を返す | する |
| `localDay(time: Date, utcOffsetMinutes: number): string` | 関数 | その時刻が、その地域で何日か（`YYYY-MM-DD`）を返す | する |

[next-run.ts](next-run.ts) に、2つの関数を書いてください（本文 6節の `tz` を、自分で計算します）。

- `nextDailyRun(now, { hour, minute, utcOffsetMinutes })`: `now` より後（同じ時刻はふくまない）で、いちばん近い「その地域の `hour:minute`」を `Date` で返す。`utcOffsetMinutes` は UTC からのずれ（分。日本は `540`、UTC-5 は `-300`）
- `localDay(time, utcOffsetMinutes)`: その時刻が、その地域で何日か（`YYYY-MM-DD`）
- `hour` が 0〜23 の整数でなければ `hour` を含む文で、`minute` が 0〜59 の整数でなければ `minute` を含む文で例外

```sh
$ node --test next-run.test.ts      # 書く前は 7 個が失敗
```

例（`{ hour: 8, minute: 0, utcOffsetMinutes: 540 }`。日本の 8:00 は UTC の前の日の 23:00）:

| `now` | 日本時間では | `nextDailyRun` の戻り値 | `localDay(now, 540)` |
| --- | --- | --- | --- |
| `2026-11-17T22:30:00Z` | 11/18 07:30 | `2026-11-17T23:00:00.000Z`（その日の 8:00） | `'2026-11-18'` |
| `2026-11-17T23:00:00Z` | 11/18 08:00 ちょうど | `2026-11-18T23:00:00.000Z`（同じ時刻はふくまないので次の日） | `'2026-11-18'` |
| `2026-11-17T14:59:00Z` | 11/17 23:59 | `2026-11-17T23:00:00.000Z`（11/18 の 8:00） | `'2026-11-17'` |

UTC-5（`utcOffsetMinutes: -300`）で `now` が `2026-11-18T12:00:00Z`（その地域の 7:00）なら、次の 8:00 は `2026-11-18T13:00:00.000Z` です。`hour: 24` は例外 `hour は 0〜23 です: 24` です。

ヒント1（使うもの）: `date.getTime()`（1970 年からのミリ秒）、`Math.floor`、`new Date(ミリ秒)`、`toISOString().slice(0, 10)`（第8部 第46章）。

ヒント2（手順）:

1. `hour`・`minute` を確かめる
2. `local = now.getTime() + utcOffsetMinutes * 60_000`（その地域の時刻を、UTC のふりをした数）
3. `startOfDay = Math.floor(local / DAY) * DAY`（その地域の今日の 0:00）
4. `run = startOfDay + (hour * 60 + minute) * 60_000`。`run <= local` なら1日足す
5. ずれを引いて `new Date(run - offset)` を返す
6. `localDay` は、ずれを足した `Date` の `toISOString()` の先頭 10 文字

ヒント3（骨組み）:

```ts
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

export function nextDailyRun(now: Date, at: DailyAt): Date {
  // hour・minute を確かめる
  const offset = at.utcOffsetMinutes * MINUTE;
  const local = now.getTime() + offset;
  const startOfDay = /* ? */;
  let run = startOfDay + (at.hour * 60 + at.minute) * MINUTE;
  if (/* ? */) run += DAY;
  return new Date(/* ? */);
}
```

### 問題4 考えて答える

**目的**: バックグラウンドジョブの考え方を、言葉で説明します。

**作るもの**: predict.md の6つの答え

[predict.md](predict.md) の 6 つの問いに答えてください。問い4は、予想してから、本文のサンプルで試します。

---

## 応用

### 問題5 PostgreSQL の列に、待ってからの再試行とあきらめを足す

**目的**: PostgreSQL の仕事の列に、待ってからの再試行と、あきらめ（dead）を足します。

**作るもの**: [pg-jobs.ts](pg-jobs.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createPgJobs(pool: pg.Pool, schema: string): PgJobs` | 関数 | `setup`・`enqueue`・`claimNext`・`complete`・`fail`・`listDead` を持つオブジェクトを返す（`schema` の名前が正しくなければ投げる） | する |

**関数の形**: `createPgJobs(pool, schema)` はオブジェクトを返します（Promise ではない。`schema` が正しくなければ、ここで投げる）。6つのメソッドは、どれも SQL を送るので **Promise** です（`async setup() { … }` のように書く）。

| メソッド | `await` すると |
| --- | --- |
| `setup()` | `undefined` |
| `enqueue(kind, payload, { maxAttempts })` | 仕事の `id`（文字列） |
| `claimNext(lockSeconds)` | `{ id, kind, payload, attempts }` か、無ければ `undefined` |
| `complete(id)` | `undefined` |
| `fail(job, error, delayMs)` | `'retry'` か `'dead'` |
| `listDead()` | `{ id, kind, attempts, lastError }` の配列 |

SQL は `await pool.query(SQL, [値])` の `rows`（第6部 第32章）。`claimNext` は1つの文（`UPDATE … WHERE id = (SELECT … FOR UPDATE SKIP LOCKED LIMIT 1) RETURNING …`）なので、トランザクションは要りません（本文3.1節）。


[pg-jobs.ts](pg-jobs.ts) に、`createPgJobs(pool, schema)` を書いてください。本文 3.1節の `pg-queue.ts` を、`schema` の中の `jobs` の表を使うように変え、失敗の扱いを足します（コピーしてから直すと楽です）。

- `schema` が `/^[a-z_][a-z0-9_]*$/` に合わなければ、`schema` を含む文で例外（表の名前はプレースホルダにできないので、決まった形だけを SQL に埋め込む。第6部 第31章）
- `setup()`: 表を作る（`CREATE TABLE IF NOT EXISTS`。2回呼んでも失敗しない）。本文の列に、`max_attempts`（既定 5）と `dead_at`（あきらめた時刻）を足す
- `enqueue(kind, payload, { maxAttempts })`: 入れて、`id` を返す（`bigserial` の `id` は、pg では文字列になる。第6部 第32章）
- `claimNext(lockSeconds)`: 本文と同じ（`FOR UPDATE SKIP LOCKED`、`attempts` を 1 増やす、ロックの期限が切れたものも取る）。ただし、あきらめた仕事は取らない。戻り値は `{ id, kind, payload, attempts }` か `undefined`
- `complete(id)`: 終わったと書く
- `fail(job, error, delayMs)`: `last_error` を書き、ロックを外す。`attempts` が `max_attempts` より少なければ、`run_at` を `delayMs` 後にして `'retry'`。そうでなければ `dead_at` を書いて `'dead'`
- `listDead()`: あきらめた仕事を、新しいものから `{ id, kind, attempts, lastError }` の配列で

```sh
$ node --test pg-jobs.test.ts       # 書く前は 7 個が失敗
```

ヒント1（使うもの）: 本文 3.1節の `pg-queue.ts`（`CREATE TABLE`・`FOR UPDATE SKIP LOCKED` の `claimNext`）、SQL の `CASE WHEN … THEN … ELSE … END`・`make_interval(secs => $3)`・`RETURNING`・`AS "lastError"`。

ヒント2（手順）:

1. `schema` を正規表現で確かめ、表の名前 `` `${schema}.jobs` `` を作る
2. `setup`: 本文の `CREATE TABLE` に `max_attempts integer NOT NULL DEFAULT 5` と `dead_at timestamptz` を足す
3. `claimNext`: 本文の `WHERE` に `AND dead_at IS NULL` を足す
4. `fail`: 1つの `UPDATE` で `last_error`・`locked_until = NULL` と、`run_at`・`dead_at` を `CASE` で決める。`RETURNING dead_at IS NOT NULL AS dead` を見て `'dead'` か `'retry'`
5. `listDead`: `WHERE dead_at IS NOT NULL ORDER BY dead_at DESC, id DESC`

ヒント3（骨組み）:

```ts
async fail(job, error, delayMs) {
  const { rows } = await pool.query<{ dead: boolean }>(
    `UPDATE ${t}
        SET last_error = $2,
            locked_until = NULL,
            run_at  = CASE WHEN attempts < max_attempts THEN /* ? */ ELSE run_at END,
            dead_at = CASE WHEN attempts < max_attempts THEN NULL ELSE /* ? */ END
      WHERE id = $1
      RETURNING dead_at IS NOT NULL AS dead`,
    [job.id, error, /* ? 秒にする */],
  );
  return rows[0]?.dead ? 'dead' : 'retry';
},
```

### 問題6 2回送らないメールの処理（BullMQ）

**目的**: 2回動いても2通送らない、メールの仕事の処理（BullMQ の `Worker` に渡す関数）を作ります。

**作るもの**: [mail-processor.ts](mail-processor.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `MailData` | Zod のスキーマ | メールの仕事のデータ（`to`・`subject`・`text`）の Zod のスキーマ | しない |
| `createMailProcessor(options: ProcessorOptions): (job: MailJob) => Promise<'sent' \| 'skipped'>` | 関数 | 仕事を受け取って `'sent'` か `'skipped'`（もう送ってあった）を返す関数を返す（形が違えば `UnrecoverableError`） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[mail-processor.ts](mail-processor.ts) に、`createMailProcessor({ mailer, sent, afterSend })` を書いてください。BullMQ の `Worker` に渡す、処理の関数を返します（本文 4.2節・5.3節）。

- `job.data` を Zod で確かめる（`to` はメールアドレス、`subject` は 1 文字以上、`text` は文字列、知らない項目は失敗）。違えば **`UnrecoverableError`** を投げる（再試行しても直らないので）
- キーは `` `mail:${job.id}` ``。`await sent.has(key)` が `true` なら、送らずに次へ（戻り値 `'skipped'`）
- 送っていなければ `mailer.send(データ)` で送り、**すぐに** `sent.add(key)` で覚える（戻り値 `'sent'`）
- `mailer.send` の失敗の `responseCode` が 500 以上（SMTP の 5xx、宛先が無いなど）なら `UnrecoverableError` を投げる。ほかの失敗は、そのまま投げる（BullMQ が再試行する）
- 最後に、`afterSend` があれば `await afterSend(to)` を呼ぶ（送ったときも、送らなかったときも）

```sh
$ node --test mail-processor.test.ts   # 書く前は 5 個が失敗
```

テストは、本物の列に仕事を入れて（`attempts: 3`、待ち時間 50 ミリ秒）、終わるのを待ちます。`afterSend` が1回目だけ失敗するテストでは、2回目の実行で `'skipped'` になり、メールは1通だけになるはずです。

ヒント1（使うもの）: `UnrecoverableError`（`import { UnrecoverableError } from 'bullmq'`、本文 5.3節）、`z.strictObject`・`safeParse`、`sent.has`・`sent.add`（本文 4.2節「2回動いても困らない仕事」）。

ヒント2（手順）:

1. `job.data` を `safeParse`。失敗なら `throw new UnrecoverableError('…')`
2. `` key = `mail:${job.id}` ``、`result` を `'skipped'` で始める
3. `await sent.has(key)` が `false` なら、`try` で `mailer.send` → 失敗の `responseCode` が 500 以上なら `UnrecoverableError`、ほかはそのまま `throw err`
4. 送れたら、すぐ `await sent.add(key)`、`result = 'sent'`
5. `await options.afterSend?.(to)` → `return result`

ヒント3（骨組み）:

```ts
return async (job) => {
  const parsed = MailData.safeParse(job.data);
  if (!parsed.success) throw new UnrecoverableError('データの形が違います');
  const key = `mail:${job.id ?? ''}`;
  let result: 'sent' | 'skipped' = 'skipped';
  if (!(await options.sent.has(key))) {
    try {
      await options.mailer.send(parsed.data);
    } catch (err) {
      if (typeof err === 'object' && err !== null && 'responseCode' in err && /* ? */) {
        throw new UnrecoverableError('送れません');
      }
      throw err;
    }
    /* ? 覚える */
    result = 'sent';
  }
  /* ? afterSend */
  return result;
};
```

### 問題7 止める合図で、今の仕事を終えてから止まるループ

**目的**: 止める合図（`signal`）を受けたら、今の仕事を終えてから止まるループを作ります。

**作るもの**: [run-worker.ts](run-worker.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `idle(ms: number, signal: AbortSignal): Promise<void>` | 関数 | `ms` 待つ。`signal` が中止されたら、すぐ戻る（例外にしない） | しない |
| `runWorker<J>(deps: WorkerDeps<J>): Promise<WorkerStats>` | 関数 | 止める合図まで、仕事を取って処理し、数（`WorkerStats`）を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[run-worker.ts](run-worker.ts) に、`runWorker({ claim, handle, complete, fail, idleMs, signal })` を書いてください。本文 3.2節の `pg-worker.ts` のループを、データベースから切り離して、部品を受け取る形にしたものです。

- `signal.aborted` になるまで、`claim()` → `handle(job)` → `complete(job)` を繰り返す
- `handle` か `complete` が失敗したら、`fail(job, err)` を呼んで、次の仕事へ進む
- `claim()` が `undefined`（仕事が無い）なら、`idleMs` 待ってから聞き直す。**待っている間に `signal` が abort されたら、すぐ止まる**
- `claim()` そのものが失敗したら（データベースが止まった）、`idleMs` 待って続ける（ループを止めない）
- 処理中に止める合図が来ても、その仕事は最後まで終える。次は取らない
- 初めから abort されていたら、何も取らない
- 止まったら、`{ completed, failed }`（成功と失敗の数）を返す

```sh
$ node --test run-worker.test.ts    # 書く前は 6 個が失敗
```

ヒント1（使うもの）: `import { setTimeout as sleep } from 'node:timers/promises'` の `sleep(ms, undefined, { signal })`（第3部 第12章。abort されると `AbortError` で終わる）、`signal.aborted`、`try` / `catch`。

ヒント2（手順）:

1. 「abort されても例外にしない待ち」`idle(ms, signal)` を作る（`try { await sleep(…) } catch {}`）
2. `while (!signal.aborted)` のループ
3. `claim()` を `try` で呼ぶ。失敗したら `idle` して `continue`
4. `undefined` なら `idle` して `continue`
5. `try { handle → complete → completed += 1 } catch (err) { fail → failed += 1 }`
6. ループを抜けたら `{ completed, failed }` を返す

ヒント3（骨組み）:

```ts
async function idle(ms: number, signal: AbortSignal): Promise<void> {
  try {
    await sleep(ms, undefined, { signal });
  } catch {
    // abort された。ループの条件で止まる
  }
}

export async function runWorker<J>(deps: WorkerDeps<J>): Promise<WorkerStats> {
  const stats = { completed: 0, failed: 0 };
  while (/* ? */) {
    let job: J | undefined;
    try {
      job = await deps.claim();
    } catch {
      await idle(deps.idleMs, deps.signal);
      continue;
    }
    if (job === undefined) { /* ? */ }
    try {
      /* ? handle と complete */
      stats.completed += 1;
    } catch (err) {
      /* ? */
    }
  }
  return stats;
}
```

---

## 発展

### 問題8 毎朝のお知らせを、1人1日1通だけ送る

**目的**: 毎朝のお知らせを、2回動いても1人1日1通だけ送ります。

**作るもの**: [daily-digest.ts](daily-digest.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `sendDailyDigests(pool: pg.Pool, schema: string, mailer: Mailer, day: string): Promise<DigestResult>` | 関数 | 送った数・飛ばした数などの `DigestResult` を返す（`schema` の名前が正しくなければ投げる） | する |

**関数の形**: `sendDailyDigests(…)` は **Promise**（`await` すると `{ sent, skipped, failed }`）。`mailer.send(mail)` も **Promise** で、送れなければ失敗します（reject）。1人ずつ `try { await mailer.send(…) } catch { … }` で受け、失敗した人の `digest_log` の行を消して、次の人へ進みます。


[daily-digest.ts](daily-digest.ts) に、`sendDailyDigests(pool, schema, mailer, day)` を書いてください。成果物の毎朝のお知らせの中心です。表（`users`・`tasks`・`digest_log`）はテストが作ります。

```sql
CREATE TABLE users (id bigint PRIMARY KEY, email text NOT NULL);
CREATE TABLE tasks (id bigserial PRIMARY KEY, owner_id bigint NOT NULL REFERENCES users,
                    title text NOT NULL, status text NOT NULL, due_date date);
CREATE TABLE digest_log (user_id bigint NOT NULL, day date NOT NULL, sent_at timestamptz NOT NULL DEFAULT now(),
                         PRIMARY KEY (user_id, day));
```

- 期限（`due_date`）が `day` で、`status` が `'done'` でないタスクを持つ人ごとに、1通送る（人は ID の順）
- 件名は `今日が期限のタスク（N 件）`、本文は題名を1行ずつ `- 題名\n`（タスクの ID の順）
- **同じ日に2回動いても、2つのワーカーが同時に動いても、1人1日1通**。送る前に `digest_log` に `(user_id, day)` を入れ、入れられたときだけ送る。もう行があれば送らない（`skipped`）
- 送るのに失敗したら、`digest_log` のその行を消して、次に動いたときに送れるようにする（`failed`）。ほかの人には送り続ける
- 戻り値は `{ sent, skipped, failed }`
- `schema` は問題5と同じく、決まった形だけを受け付ける

```sh
$ node --test daily-digest.test.ts  # 書く前は 6 個が失敗
```

ヒント1（使うもの）: `array_agg(t.title ORDER BY t.id)` と `GROUP BY u.id, u.email`（第6部 第30章）、`INSERT … ON CONFLICT DO NOTHING RETURNING user_id` の `rowCount`（第6部 成果物の冪等キーと同じ形。主キーがあるので、2つのワーカーが同時に入れても片方だけが入る）、`DELETE`。

ヒント2（手順）:

1. `schema` を確かめる
2. 1つの `SELECT` で、人ごとに `user_id`・`email`・`titles`（配列）を、人の ID の順に取る
3. 人ごとに: `digest_log` に `INSERT … ON CONFLICT DO NOTHING RETURNING user_id`。`rowCount === 0` なら `skipped += 1` して次へ
4. `try` で `mailer.send`（件名に `titles.length`、本文は `` titles.map((t) => `- ${t}\n`).join('') ``）→ `sent += 1`
5. `catch` で `digest_log` のその行を `DELETE` → `failed += 1`

ヒント3（骨組み）:

```ts
const { rows } = await pool.query<{ user_id: string; email: string; titles: string[] }>(
  `SELECT u.id AS user_id, u.email, /* ? */ AS titles
     FROM ${schema}.tasks t JOIN ${schema}.users u ON u.id = t.owner_id
    WHERE t.due_date = $1 AND t.status <> 'done'
    GROUP BY /* ? */
    ORDER BY u.id`,
  [day],
);
const result = { sent: 0, skipped: 0, failed: 0 };
for (const r of rows) {
  const claim = await pool.query(
    `INSERT INTO ${schema}.digest_log (user_id, day) VALUES ($1, $2) /* ? */`,
    [r.user_id, day],
  );
  if (claim.rowCount === 0) { /* ? */ }
  try {
    await mailer.send({ to: r.email, subject: `今日が期限のタスク（${r.titles.length} 件）`, text: /* ? */ });
    result.sent += 1;
  } catch {
    /* ? 行を消す */
    result.failed += 1;
  }
}
return result;
```

