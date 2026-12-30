# 第68章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part13/ch68-implementation-api/exercises/` で行います（問題7だけは `~/dev/room-booking`）。最初に `cd ~/dev/part13/ch68-implementation-api/exercises` で移動してください。

| 問題 | 種類 | テーマ                                        | 使うファイル                                                                                 | 本文の節 |
| ---- | ---- | --------------------------------------------- | -------------------------------------------------------------------------------------------- | -------- |
| 1    | 基本 | データの層の予約を、API の形にする            | [to-booking.ts](to-booking.ts)、[to-booking.test.ts](to-booking.test.ts)                     | 5.2      |
| 2    | 基本 | 取り消せない理由を、ステータスと文にする      | [cancel-problem.ts](cancel-problem.ts)、[cancel-problem.test.ts](cancel-problem.test.ts)     | 3.2・5.2 |
| 3    | 基本 | 一覧のクエリを Zod で確かめる                 | [day-query.ts](day-query.ts)、[day-query.test.ts](day-query.test.ts)                         | 3.1・6.2 |
| 4    | 基本 | 考えて答える                                  | [predict.md](predict.md)                                                                     | 2〜6     |
| 5    | 応用 | 予約のデータの層を、メモリで作る              | [memory-bookings.ts](memory-bookings.ts)、[memory-bookings.test.ts](memory-bookings.test.ts) | 4.2      |
| 6    | 応用 | 役割を選べる `requireRole`                    | [require-role.ts](require-role.ts)、[require-role.test.ts](require-role.test.ts)             | 2.3      |
| 7    | 発展 | 予約の題名を変える API をアプリに足す         | [app-tests/edit-title.test.ts](app-tests/edit-title.test.ts)                                 | 3〜7     |
| 8    | 発展 | 会議室ごとの、その日の使われ方を SQL で数える | [usage-report.ts](usage-report.ts)、[usage-report.test.ts](usage-report.test.ts)             | 4.2      |

**発展**（7・8）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

問題4・7以外は、ファイルを書いて、`node --test ○○.test.ts` ですべてのテストが通れば完成です。書く前に失敗するテストの数は、それぞれの問題に書いてあります。模範解答で試すには、`MODULE=../solutions/○○.ts` を付けます（例: `MODULE=../solutions/to-booking.ts node --test to-booking.test.ts`）。

- [domain/](domain/) は本文の `src/domain/` の `time.ts`・`booking-rules.ts` の、[errors.ts](errors.ts) は `src/errors.ts` のコピーです。問題の中で import して使います。書き換えなくてかまいません。
- [http-problem.ts](http-problem.ts) と [express-user.d.ts](express-user.d.ts) は、問題6で使う小さな部品です（本文の `problem.ts` の `HttpProblem` と、`express.d.ts` の `req.user` を小さくしたもの）。
- 問題8のテストは、`~/dev/room-booking` の compose の PostgreSQL（127.0.0.1:5434）を使います。テストごとに新しいスキーマを作り、終わったら消します（[pg-test.ts](pg-test.ts)）。
- [typecheck.ts](typecheck.ts) と [pg-test.ts](pg-test.ts) は、テストの部品です。どのテストも最後に、書いたファイルに `tsc` のエラーが無いことを確かめます。

**[domain/](domain/) の関数**（どれも **Promise ではありません**。日付は日本の日付の文字列 `'YYYY-MM-DD'`、時刻は `Date`）:

| 名前                                      | ファイル           | 何を返すか                                                                                                                                                                           |
| ----------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `isDateString(s)`                         | `time.ts`          | `'YYYY-MM-DD'` の形で、本当にある日付なら `true`（`'2026-02-30'` は `false`）                                                                                                        |
| `tokyoParts(at)`                          | `time.ts`          | その瞬間の、日本での `{ date: 'YYYY-MM-DD', minutes: 0 時からの分 }`                                                                                                                 |
| `tokyoDateTime(date, minutes)`            | `time.ts`          | 日本での「`date` の 0 時から `minutes` 分」の瞬間（`Date`）                                                                                                                          |
| `addDays(date, n)`                        | `time.ts`          | `n` 日後（負なら前）の `'YYYY-MM-DD'`                                                                                                                                                |
| `dayRange(date)`                          | `time.ts`          | 日本での、その日の 0 時から翌日の 0 時まで `{ from, to }`（`to` は含まない）                                                                                                         |
| `hhmm(minutes)`                           | `time.ts`          | 分を `'HH:MM'` に（`480` → `'08:00'`）                                                                                                                                               |
| `RULES`                                   | `booking-rules.ts` | 決まりの数: `slotMinutes` 30・`openMinutes` 480（8:00）・`closeMinutes` 1260（21:00）・`minMinutes` 30・`maxMinutes` 180・`maxDaysAhead` 60・`maxUpcomingPerUser` 10・`titleMax` 100 |
| `checkBookingTime(startsAt, endsAt, now)` | `booking-rules.ts` | 時刻の決まり（30 分の区切り・長さ・8:00〜21:00・過去でない・60 日先まで）に外れる理由 `{ field, message }` の配列（合えば `[]`）                                                     |
| `canCancel(booking, actor, now)`          | `booking-rules.ts` | `'ok'`・`'forbidden'`（本人でも管理者でもない）・`'canceled'`・`'started'` のどれか（この順に確かめる）                                                                              |

---

## 基本

### 問題1 データの層の予約を、API の形にする

**目的**: データの層の予約（表の行の形）を、API で返す形にします。見る人が本人かどうかで、返すものを変えます。

**作るもの**: [to-booking.ts](to-booking.ts) に、次の1つを書きます。

| 名前                                                          | 種類 | 何をするか                  | export |
| ------------------------------------------------------------- | ---- | --------------------------- | ------ |
| `toBooking(record: BookingRecord, viewerId: number): Booking` | 関数 | API の形の `Booking` を返す | する   |

[to-booking.ts](to-booking.ts) に `toBooking(record, viewerId)` を書いてください（本文 5.2節）。

- `userId` と `canceledAt` は出さない
- 時刻は `toISOString()` の文字列（UTC の `…Z`）
- `mine` は、`viewerId` が予約した人なら `true`

例（`record` は `{ id: 7, roomId: 1, roomName: '大会議室', userId: 3, title: '定例', startsAt: 2026-12-10 10:00（日本）, endsAt: 11:00, canceledAt: null }`）:

| 呼び方                 | 戻り値                                                                                                                                            |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `toBooking(record, 3)` | `{ id: 7, roomId: 1, roomName: '大会議室', title: '定例', startsAt: '2026-12-10T01:00:00.000Z', endsAt: '2026-12-10T02:00:00.000Z', mine: true }` |
| `toBooking(record, 4)` | 同じで、`mine: false`                                                                                                                             |

```sh
$ node --test to-booking.test.ts       # 書く前は 2 個が失敗
```

ヒント1（使うもの）: オブジェクトを `{ 名前: 値, … }` で1つずつ書く、`Date` の `toISOString()`、`===`。

ヒント2（手順）:

1. `id`・`roomId`・`roomName`・`title` はそのまま写す
2. `startsAt`・`endsAt` は `toISOString()` で文字にする
3. `mine` は `record.userId === viewerId`
4. `userId`・`canceledAt` は書かない（`{ ...record }` で広げると、後で項目が増えたとき、出してはいけないものまで出てしまう）

ヒント3（骨組み）:

```ts
export function toBooking(record: BookingRecord, viewerId: number): Booking {
  return {
    id: record.id,
    roomId: record.roomId,
    roomName: record.roomName,
    title: record.title,
    startsAt: /* ? */,
    endsAt: /* ? */,
    mine: /* ? */,
  };
}
```

### 問題2 取り消せない理由を、ステータスと文にする

**目的**: 取り消せない理由を、HTTP のステータスと文にします。

**作るもの**: [cancel-problem.ts](cancel-problem.ts) に、次の1つを書きます。

| 名前                                                                                  | 種類 | 何をするか                                                              | export |
| ------------------------------------------------------------------------------------- | ---- | ----------------------------------------------------------------------- | ------ |
| `cancelProblem(result: CancelResult): { status: 403 \| 409; detail: string } \| null` | 関数 | 取り消せるなら `null`、だめなら `{ status: 403 \| 409, detail }` を返す | する   |

[cancel-problem.ts](cancel-problem.ts) に `cancelProblem(result)` を書いてください。`result` は第67章の `canCancel` の結果（`'ok' | 'forbidden' | 'started' | 'canceled'`）です。

| result        | 返すもの                                                        |
| ------------- | --------------------------------------------------------------- |
| `'ok'`        | `null`                                                          |
| `'forbidden'` | `{ status: 403, detail: '自分の予約だけを取り消せます' }`       |
| `'canceled'`  | `{ status: 409, detail: 'この予約は、もう取り消してあります' }` |
| `'started'`   | `{ status: 409, detail: '始まった予約は取り消せません' }`       |

```sh
$ node --test cancel-problem.test.ts   # 書く前は 3 個が失敗
```

ヒント1（使うもの）: `switch` と `case`（本文 5.2節）。戻り値の型を書いた関数で、`default` を書かずに全部の `case` で `return` すると、`canCancel` の結果が増えたときに `tsc` が「値を返さない道がある」と教えてくれます。

ヒント2（手順）:

1. 戻り値の型を `{ status: 403 | 409; detail: string } | null` にする
2. `switch (result)` で、表の4行を1つずつ `case` にして `return`
3. `default` は書かない

ヒント3（骨組み）:

```ts
export function cancelProblem(result: CancelResult): { status: 403 | 409; detail: string } | null {
  switch (result) {
    case 'ok':
      return null;
    case 'forbidden':
      return; /* ? */
    case 'canceled':
      return; /* ? */
    case 'started':
      return; /* ? */
  }
}
```

### 問題3 一覧のクエリを Zod で確かめる

**目的**: 一覧のクエリ（`date` と、足した `room`）を Zod で確かめます。

**作るもの**: [day-query.ts](day-query.ts) に、次の2個を書きます。

| 名前                                                                                                      | 種類           | 何をするか                                                                  | export |
| --------------------------------------------------------------------------------------------------------- | -------------- | --------------------------------------------------------------------------- | ------ |
| `Schema`                                                                                                  | Zod のスキーマ | クエリ（`date`・`room`）の Zod のスキーマ（知らない名前は断る）             | しない |
| `parseDayQuery(query: unknown): { ok: true; value: DayQuery } \| { ok: false; issues: ParameterIssue[] }` | 関数           | `{ ok: true, value }` か、名前ごとの間違いの `{ ok: false, issues }` を返す | する   |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

本文の `GET /api/bookings?date=…` に、会議室で絞り込む `room` を足すとします。[day-query.ts](day-query.ts) に `parseDayQuery(query)` を書いてください（本文 3.1節・6.2節）。`query` は Express の `req.query` です。

- `date`: 必須。本当にある日付（`'YYYY-MM-DD'`）
- `room`: 任意。1 以上の整数の文字列（`'0'`・`'01'`・`'1.5'`・`'a'` はだめ）。確かめた後は `number`
- 同じ名前が2回（`?date=…&date=…`。`req.query` では配列になる）もだめ
- 知らない名前があれば、その名前を `parameter` にした issue（`detail` は `'○○ は知らない名前です'`）
- 合わないところは全部 `issues` で返す。合っていれば `{ ok: true, value }`

例（`req.query` の形で渡す）:

| `query`                                  | 戻り値                                                                                                                               |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `{ date: '2026-12-10' }`                 | `{ ok: true, value: { date: '2026-12-10' } }`（`room` の項目は作らない）                                                             |
| `{ date: '2026-12-10', room: '3' }`      | `{ ok: true, value: { date: '2026-12-10', room: 3 } }`                                                                               |
| `{ date: '2026-02-30', room: '01' }`     | `{ ok: false, issues: [{ parameter: 'date', detail: 'YYYY-MM-DD の日付です' }, { parameter: 'room', detail: '1 以上の整数です' }] }` |
| `{ date: ['2026-12-10', '2026-12-11'] }` | `{ ok: false, issues: [{ parameter: 'date', detail: '1つだけ書いてください' }] }`                                                    |
| `{ date: '2026-12-10', sort: 'x' }`      | `{ ok: false, issues: [{ parameter: 'sort', detail: 'sort は知らない名前です' }] }`                                                  |

（`detail` の文は、模範解答のものです。テストは `parameter` と、知らない名前の文だけを確かめます。）

```sh
$ node --test day-query.test.ts        # 書く前は 4 個が失敗
```

ヒント1（使うもの）: `z.strictObject`（知らない名前は `code` が `'unrecognized_keys'`、`keys` に名前の配列の issue になる）、`z.string()`（配列を断る）・`.refine(isDateString, '文')`・`.regex(/^[1-9]\d*$/, '文')`・`.transform(Number)`・`.optional()`、`safeParse`、`flatMap`（1つの issue から、いくつもの issue を作る）。

ヒント2（手順）:

1. `date` と `room` のスキーマを `z.strictObject` で書く
2. `safeParse` が成功したら、`room` が `undefined` なら `{ date }` だけ、あれば `{ date, room }` を `value` にする
3. 失敗したら、issue ごとに: `unrecognized_keys` なら `keys` の名前ごとに `{ parameter: 名前, detail: '名前 は知らない名前です' }`、ほかは `{ parameter: path[0], detail: message }`

ヒント3（骨組み）:

```ts
const Schema = z.strictObject({
  date: z.string('1つだけ書いてください').refine(isDateString, 'YYYY-MM-DD の日付です'),
  room: z.string('1つだけ書いてください').regex(/* ? */, '1 以上の整数です').transform(Number).optional(),
});

const issues = r.error.issues.flatMap((i): ParameterIssue[] =>
  i.code === 'unrecognized_keys'
    ? i.keys.map((key) => (/* ? */))
    : [{ parameter: String(i.path[0] ?? ''), detail: i.message }],
);
```

### 問題4 考えて答える

**目的**: API の実装の考え方を、本文とアプリのコードを読んで説明します。

**作るもの**: predict.md の5つの答え

[predict.md](predict.md) の5つの問いに、本文とアプリのコードを読んで答えてください。道を書く順番、422 と 409、役割をセッションに覚えさせる書き方、取り消しの UPDATE の条件、同時の 11 件目、を考えます。

## 応用

### 問題5 予約のデータの層を、メモリで作る

**目的**: 予約のデータの層を、PostgreSQL のものと同じ形で、メモリで作ります。サービスのテストで使えます。

**作るもの**: [memory-bookings.ts](memory-bookings.ts) に、次の4個を書きます。

| 名前                                                  | 種類 | 何をするか                                                                                             | export                   |
| ----------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------ | ------------------------ |
| `copy(b: BookingRecord): BookingRecord`               | 関数 | 予約を写す（`Date` も写す）。中のものを外から書き換えられないように                                    | しない                   |
| `byStart(a: BookingRecord, b: BookingRecord)`         | 関数 | 始まりの早い順に並べる比べ方                                                                           | しない                   |
| `createMemoryBookingRepo(rooms: Map<number, string>)` | 関数 | `get`・`listBetween`・`listUpcomingOf`・`countUpcomingOf`・`insert`・`cancel` を持つオブジェクトを返す | する                     |
| `active()`                                            | 関数 | `createMemoryBookingRepo` の中で、取り消していない予約だけを返す                                       | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `createMemoryBookingRepo(rooms)` はオブジェクトを返します（Promise ではない）。6つのメソッドは、本物（PostgreSQL）と同じく、**どれも Promise** を返します（`async get(id) { … }` のように書く）。

| メソッド                                              | `await` すると                                                                            |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `get(id)`                                             | 予約の写し（取り消したものも）か、無ければ `null`                                         |
| `listBetween(from, to)`                               | `[from, to)` と重なる、取り消していない予約の写しの配列（始まりの順、同じなら会議室の順） |
| `listUpcomingOf(userId, now)`                         | その人の、取り消していない、`endsAt` が `now` より後の予約の写しの配列（始まりの順）      |
| `countUpcomingOf(userId, now)`                        | 同じものの数                                                                              |
| `insert({ roomId, userId, title, startsAt, endsAt })` | 振った id（数）。重なれば `ConflictError` で失敗（reject）                                |
| `cancel(id, by)`                                      | 取り消せたら `true`、無い・もう取り消してあれば `false`（`canceledAt` に今の時刻）        |

`roomName` は、引数の `rooms`（会議室の id → 名前）から `rooms.get(roomId) ?? ''` で入れます。2つの範囲 `[a, b)` と `[c, d)` が重なるのは `a < d && c < b` のときです。

[memory-bookings.ts](memory-bookings.ts) に、本文の `createPgBookingRepo` と同じ形（同じ関数・同じ動き）のものを、配列で書いてください（本文 4.2節）。サービスの単体テストで、PostgreSQL の代わりに使えます（第11部 第57章の偽物のリポジトリ）。

- `insert` の id は 1 から順。同じ会議室の、取り消していない予約と `[始まり, 終わり)` が重なれば `ConflictError`（接するだけならよい）
- `get`・`listBetween`・`listUpcomingOf` は、中のオブジェクトではなく写しを返す（返したものを書き換えても、中は変わらない）
- `listBetween` は始まりの順、同じなら会議室の順
- `cancel` は、無い・もう取り消してあれば `false`

```sh
$ node --test memory-bookings.test.ts  # 書く前は 6 個が失敗
```

ヒント1（使うもの）: 配列の `filter`・`find`・`some`・`toSorted`（元の配列を変えない。第8部 第42章）・`map`、`{ ...b }` と `new Date(…)`（`Date` も写す）。重なりの条件は「`a.startsAt < b.endsAt` かつ `b.startsAt < a.endsAt`」（第67章 5節の `&&`）。

ヒント2（手順）:

1. 中に `items` の配列を持つ。「取り消していないもの」を返す小さな関数 `active()` を作る
2. 写しを作る `copy(b)` を作る（`{ ...b }` だけだと、`startsAt` などの `Date` は同じものを指したまま）
3. `insert`: 同じ会議室の取り消していない予約と重なれば `ConflictError`。id は `items.length + 1`
4. `listBetween`・`listUpcomingOf`: 条件で `filter` → 始まり・会議室の順に `toSorted` → `map(copy)`
5. `cancel`: 無いか、もう取り消してあれば `false`。あれば `canceledAt` を入れて `true`

ヒント3（骨組み）:

```ts
const copy = (b: BookingRecord): BookingRecord => ({
  ...b,
  startsAt: new Date(b.startsAt),
  endsAt: new Date(b.endsAt),
  canceledAt: b.canceledAt === null ? null : /* ? */,
});

const byStart = (a: BookingRecord, b: BookingRecord) =>
  a.startsAt.getTime() - b.startsAt.getTime() || /* ? 会議室の順 */ || a.id - b.id;

async listBetween(from: Date, to: Date): Promise<BookingRecord[]> {
  return active()
    .filter((b) => /* ? 範囲に重なる */)
    .toSorted(byStart)
    .map(copy);
},
```

### 問題6 役割を選べる `requireRole`

**目的**: 通す役割を選べるミドルウェアを作ります。

**作るもの**: [require-role.ts](require-role.ts) に、次の1つを書きます。

| 名前                                            | 種類 | 何をするか                                                                                                   | export |
| ----------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------ | ------ |
| `requireRole(...roles: Role[]): RequestHandler` | 関数 | ログインしていなければ 401、役割が `roles` に無ければ 403 にするミドルウェアを返す（`roles` が空なら投げる） | する   |

本文 2.3節の `requireAdmin` は、管理者だけを通します。[require-role.ts](require-role.ts) に、通す役割を選べる `requireRole(...roles)` を書いてください。

- ログインしていない（`req.user` が無い）: `next(new HttpProblem(401, 'ログインしてください'))`
- 役割が `roles` に無い: 403。文は `ROLE_NAMES` の名前を `・` でつないで「だけが使えます」を付ける（`requireRole('admin')` なら `'管理者だけが使えます'`）
- `roles` が空: ミドルウェアを**作るとき**に `Error` を投げる

```sh
$ node --test require-role.test.ts     # 書く前は 5 個が失敗
```

テストは、小さな Express のアプリを `listen(0)` で起動して、HTTP で確かめます（第11部 第57章）。

ヒント1（使うもの）: `...roles`（残りの引数を配列で受け取る。第3部 第11章）、本文 2.3節の `requireAdmin`、`next(new HttpProblem(…))`、`includes`・`map`・`join('・')`。

ヒント2（手順）:

1. `roles` が空なら、すぐ `throw new Error(…)`（ミドルウェアを返す前に）
2. 403 の文を、作るときに1回だけ組み立てる（`ROLE_NAMES[r]` を `・` でつなぎ、`だけが使えます` を付ける）
3. 返すミドルウェアの中で: `req.user` が無ければ 401、役割が `roles` に無ければ 403、あれば `next()`

ヒント3（骨組み）:

```ts
export function requireRole(...roles: Role[]): RequestHandler {
  if (/* ? */) throw new Error('requireRole には役割を1つ以上書いてください');
  const detail = `${roles.map((r) => ROLE_NAMES[r]).join('・')}だけが使えます`;
  return (req, _res, next) => {
    if (req.user === undefined) return next(new HttpProblem(401, 'ログインしてください'));
    if (/* ? */) return next(new HttpProblem(403, detail));
    next();
  };
}
```

## 発展

### 問題7 予約の題名を変える API をアプリに足す

**目的**: 予約の題名を変える API を、下の層から順にアプリに足します。

**作るもの**: `~/dev/room-booking` の4つのファイル（下の表）に、次の5個を書きます。

| ファイル                          | 名前                                                                | 種類           | 何をするか                                                                                                                  | export                           |
| --------------------------------- | ------------------------------------------------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `src/domain/schemas.ts`           | `Title`                                                             | Zod のスキーマ | 題名の Zod のスキーマ（作るときと変えるときで共有する。`CreateBookingBody` の `title` もこれにする）                        | しない                           |
| `src/domain/schemas.ts`           | `UpdateBookingBody`                                                 | Zod のスキーマ | 変えるときのボディ（`title` だけ）の Zod のスキーマ                                                                         | する                             |
| `src/repositories/pg-bookings.ts` | `updateTitle(id: number, title: string): Promise<boolean>`          | メソッド       | `createPgBookingRepo` が返すオブジェクトに足すメソッド。取り消していなければ題名を変えて `true`                             | しない（返すオブジェクトに足す） |
| `src/services/bookings.ts`        | `rename(actor: Actor, id: number, title: string): Promise<Booking>` | メソッド       | `createBookingService` が返すオブジェクトに足すメソッド。本人だけ・取り消したもの・始まったものを確かめてから変える         | しない（返すオブジェクトに足す） |
| `src/routes/bookings.ts`          | `PATCH /api/bookings/:id`                                           | ルート         | `createBookingsRouter` の中に `router.patch('/:id', …)` で足す。`IdParam` と `UpdateBookingBody` で確かめて `rename` を呼ぶ | —                                |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**使うもの（思い出す）**（どれも `~/dev/room-booking` にもうあります。本文の `cancel` が見本です）:

| 名前                                               | ファイル                          | 何をするか                                                                        |
| -------------------------------------------------- | --------------------------------- | --------------------------------------------------------------------------------- |
| `NotFoundError`・`ForbiddenError`・`ConflictError` | `src/errors.ts`                   | サービスが投げると、ルートの外のエラーの処理が 404・403・409 にする               |
| `await bookings.get(id)`                           | `src/repositories/pg-bookings.ts` | **Promise**（予約か `null`）                                                      |
| `toBooking(record, actor)`                         | `src/services/bookings.ts`        | API の形の予約にする（Promise ではない）                                          |
| `now()`                                            | `src/services/bookings.ts` の引数 | 今の時刻（`Date`）                                                                |
| `await db.query(SQL, [値])` の `rowCount`          | 第6部 第32章                      | 変えた行の数。`UPDATE … WHERE id = $1 AND canceled_at IS NULL` で、0 なら `false` |
| `z.strictObject({ title: Title })`                 | 第7部 第38章                      | 知らない項目があれば失敗する（`{}` も、`title` が無いので失敗）                   |

`rename` で確かめる順番: 無い（404）→ 本人でない（403。管理者も）→ 取り消した・始まった（409）→ `updateTitle` が `false`（409）→ 変えた予約を返す。

「会議の名前を間違えたので直したい」という声が出たとします。`~/dev/room-booking` に、予約の題名を変える `PATCH /api/bookings/:id` を足してください。仕様は、テスト [app-tests/edit-title.test.ts](app-tests/edit-title.test.ts) に書いてあります。

| 場合                                                 | 応答                                                  |
| ---------------------------------------------------- | ----------------------------------------------------- |
| 本人が `{ "title": "…" }` を送る                     | 200。変えた後の予約（GET と同じ形）。前後の空白は取る |
| 本人でない（管理者も）                               | 403                                                   |
| 題名が空・101 文字以上・知らない項目がある・何も無い | 422                                                   |
| 取り消した予約・始まった予約                         | 409                                                   |
| 無い予約                                             | 404                                                   |
| ログインしていない・ほかのオリジン                   | 401・403                                              |

ブランチを作り、テストをアプリにコピーしてから始めます（第3章のブランチ）。

```sh
$ cd ~/dev/room-booking
$ git switch -c practice-edit-title
$ cp ~/dev/part13/ch68-implementation-api/exercises/app-tests/edit-title.test.ts test/http/
$ node --test test/http/edit-title.test.ts   # 書く前は 6 個のうち 5 個が失敗
```

本文の作る順番（1節）どおり、下の層から足していきます。

1. `src/domain/schemas.ts` に、ボディの形 `UpdateBookingBody`
2. `src/repositories/pg-bookings.ts` に、題名を変える関数
3. `src/services/bookings.ts` に、決まり（本人だけ・取り消したもの・始まったもの）を確かめる関数
4. `src/routes/bookings.ts` に、`router.patch('/:id', …)`

最後に `npm run check` が通ること（82 + 6 個）を確かめ、ブランチにコミットしてから `git switch main` で戻ってください。第69章は、題名を変えない `main` から続けます。

ヒント1（使うもの）: 本文 3.1節の `CreateBookingBody`（題名の決まりを変数 `Title` にして、両方で使う）、4.2節の `cancel` の `WHERE … AND canceled_at IS NULL`、5.2節の `create`・取り消しの確かめ方、6.2節のルート。

ヒント2（手順）:

1. `schemas.ts`: `const Title = z.string().trim().min(1, …).max(…)` を作り、`CreateBookingBody` と `UpdateBookingBody = z.strictObject({ title: Title })` の両方で使う
2. `pg-bookings.ts`: `updateTitle(id, title)` を、`UPDATE … SET title = $2 WHERE id = $1 AND canceled_at IS NULL` で書き、変えた行があれば `true`
3. `services/bookings.ts`: 「無い（404）→ 本人か（403）→ 取り消したか・始まったか（409）」の順に確かめる。本人でない人に状態を教えないよう、だれかを先に調べる
4. `routes/bookings.ts`: `router.patch('/:id', …)` で、パスを `IdParam`、ボディを `UpdateBookingBody` で確かめてから、サービスを呼ぶ

ヒント3（骨組み）:

```ts
async rename(actor: Actor, id: number, title: string): Promise<Booking> {
  const b = await bookings.get(id);
  if (b === null) throw new NotFoundError('予約がありません');
  if (/* ? */) throw new ForbiddenError('自分の予約だけを変えられます');
  if (b.canceledAt !== null) throw new ConflictError('取り消した予約は変えられません');
  if (/* ? 始まった */) throw new ConflictError('始まった予約は変えられません');
  if (!(await bookings.updateTitle(id, title))) throw new ConflictError('取り消した予約は変えられません');
  return toBooking({ ...b, title }, actor);
},
```

### 問題8 会議室ごとの、その日の使われ方を SQL で数える

**目的**: 会議室ごとの、その日の使われ方（件数と分）を、SQL の LEFT JOIN と集計で数えます。

**作るもの**: [usage-report.ts](usage-report.ts) に、次の1つを書きます。

| 名前                                                                | 種類 | 何をするか                                                                                        | export |
| ------------------------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------- | ------ |
| `usageReport(db: pg.ClientBase, date: string): Promise<UsageRow[]>` | 関数 | 会議室ごとの `{ roomId, roomName, count, minutes }` の配列を返す（予約の無い会議室も 0 で入れる） | する   |

管理者が「どの会議室がどれだけ使われているか」を見たいとします。[usage-report.ts](usage-report.ts) に `usageReport(db, date)` を書いてください。

- 使える会議室（`active`）ごとに `{ roomId, roomName, count, minutes }`（予約の数と、予約した分の合計）
- 取り消した予約、ほかの日（日本の日付で数える）の予約は数えない
- 予約が1件も無い会議室も `count: 0, minutes: 0` で出す
- 会議室の id の順。SQL は1回だけ（会議室ごとに SELECT しない）。`count` と `minutes` は `number`

```sh
$ node --test usage-report.test.ts     # 書く前は 4 個が失敗
```

テストは、必要な列だけの `rooms` と `bookings` をテストのスキーマに作って確かめます。

ヒント1（使うもの）: `LEFT JOIN`（予約の無い会議室も残す。予約の条件を `ON` と `WHERE` のどちらに書くかで結果が変わる。第6部 第30章 2節）、`GROUP BY`・`count(b.id)`・`sum`・`coalesce`、`extract(epoch FROM 終わり - 始まり) / 60`（差の分）、`::int`（pg が文字列で返す数を整数に。第6部 第32章 4節）、`domain/time.ts` の `dayRange(date)`（その日の 0:00〜次の日の 0:00）。

ヒント2（手順）:

1. `dayRange(date)` で、その日の始まりと終わりの瞬間を作る
2. `rooms` から `LEFT JOIN bookings` し、**`ON` の中に**「同じ会議室・取り消していない・その日に重なる」を全部書く（`WHERE` に書くと、予約の無い会議室が消える）
3. `WHERE r.active`、`GROUP BY r.id, r.name`、`ORDER BY r.id`
4. `count(b.id)`（予約が無い行の `b.id` は NULL なので 0 になる）と、`coalesce(sum(…), 0)` を `::int` にする
5. 列の名前（`room_id`）を、`roomId` の形にして返す

ヒント3（骨組み）:

```sql
SELECT r.id AS room_id, r.name AS room_name,
       count(b.id)::int AS count,
       coalesce(sum(/* ? 分 */), 0)::int AS minutes
FROM rooms r
LEFT JOIN bookings b
  ON b.room_id = r.id AND /* ? 取り消していない・$1〜$2 に重なる */
WHERE r.active
GROUP BY r.id, r.name
ORDER BY r.id
```
