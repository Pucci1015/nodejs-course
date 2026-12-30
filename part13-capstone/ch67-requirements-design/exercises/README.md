# 第67章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part13/ch67-requirements-design/exercises/` で行います。最初に `cd ~/dev/part13/ch67-requirements-design/exercises` で移動してください。

| 問題 | 種類 | テーマ                                       | 使うファイル                                                                             | 本文の節 |
| ---- | ---- | -------------------------------------------- | ---------------------------------------------------------------------------------------- | -------- |
| 1    | 基本 | 時刻を 30 分の区切りに切り下げる・切り上げる | [slot-round.ts](slot-round.ts)、[slot-round.test.ts](slot-round.test.ts)                 | 6.1      |
| 2    | 基本 | 日付の曜日と、週末か                         | [weekday.ts](weekday.ts)、[weekday.test.ts](weekday.test.ts)                             | 6.1      |
| 3    | 基本 | 予約の長さと、その表し方                     | [booking-length.ts](booking-length.ts)、[booking-length.test.ts](booking-length.test.ts) | 6.2      |
| 4    | 基本 | 考えて答える                                 | [predict.md](predict.md)                                                                 | 3〜6     |
| 5    | 応用 | 1つの会議室の、その日の空いている時間        | [free-ranges.ts](free-ranges.ts)、[free-ranges.test.ts](free-ranges.test.ts)             | 6.3      |
| 6    | 応用 | 予約を入れられる、いちばん早い始まり         | [next-free.ts](next-free.ts)、[next-free.test.ts](next-free.test.ts)                     | 6.2・6.3 |
| 7    | 応用 | 会議室を使えない時間の表（EXCLUDE 制約）     | [room-closures.sql](room-closures.sql)、[room-closures.test.ts](room-closures.test.ts)   | 5        |
| 8    | 発展 | 毎週の予約を1回ずつに広げて確かめる          | [recurring.ts](recurring.ts)、[recurring.test.ts](recurring.test.ts)                     | 6.2      |

**発展**（8）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

問題4以外は、ファイルを書いて、`node --test ○○.test.ts` ですべてのテストが通れば完成です。書く前に失敗するテストの数は、それぞれの問題に書いてあります。模範解答で試すには、`MODULE=../solutions/○○.ts` を付けます（例: `MODULE=../solutions/slot-round.ts node --test slot-round.test.ts`）。問題7だけは `SQL=../solutions/room-closures.sql` です。

- [domain/](domain/) は、本文で書いた `src/domain/` の `time.ts`・`booking-rules.ts` のコピーです。問題の中で import して使います。書き換えなくてかまいません。
- 問題7のテストは、`~/dev/room-booking` の compose の PostgreSQL（127.0.0.1:5434）を使います。テストごとに新しいスキーマ（`test_…`）を作り、終わったら消します（[pg-test.ts](pg-test.ts)）。アプリの表には触りません。
- [typecheck.ts](typecheck.ts) と [pg-test.ts](pg-test.ts) は、テストの部品です。書き換えなくてかまいません。どのテストも最後に、書いたファイルに `tsc` のエラーが無いことを確かめます。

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

### 問題1 時刻を 30 分の区切りに切り下げる・切り上げる

**目的**: 時刻を、予約の区切り（30 分）に切り下げる・切り上げる関数を作ります。予約の画面と確かめで使う、いちばん小さな部品です。

**作るもの**: [slot-round.ts](slot-round.ts) に、次の2個を書きます。

| 名前                          | 種類 | 何をするか                                                  | export |
| ----------------------------- | ---- | ----------------------------------------------------------- | ------ |
| `floorToSlot(at: Date): Date` | 関数 | 30 分の区切りに切り下げた時刻を返す                         | する   |
| `ceilToSlot(at: Date): Date`  | 関数 | 30 分の区切りに切り上げた時刻を返す（ちょうどなら同じ時刻） | する   |

[slot-round.ts](slot-round.ts) に、2つの関数を書いてください（本文 6.1節）。

| 関数              | 返すもの                            | 例（日本の時刻）                     |
| ----------------- | ----------------------------------- | ------------------------------------ |
| `floorToSlot(at)` | `at` の前（か同じ）の 30 分の区切り | 10:17 → 10:00、10:30 → 10:30         |
| `ceilToSlot(at)`  | `at` の後（か同じ）の 30 分の区切り | 10:17 → 10:30、23:45 → 次の日の 0:00 |

- 引数の `Date` は書き換えず、新しい `Date` を返します

```sh
$ node --test slot-round.test.ts       # 書く前は 3 個が失敗
```

ヒント1（使うもの）: `getTime()`（ミリ秒の数）、`Math.floor`・`Math.ceil`、`new Date(ミリ秒)`。30 分は `30 * 60_000` ミリ秒です。

ヒント2（手順）:

1. 30 分のミリ秒を定数にする
2. `at.getTime()` をそれで割り、`floor`（切り下げ）か `ceil`（切り上げ）で整数にする
3. 掛け直して、新しい `Date` を作る（日本と UTC の差は 9 時間ちょうどなので、UTC で区切れば日本でも区切れている）

ヒント3（骨組み）:

```ts
const SLOT_MS = 30 * 60_000;

export function floorToSlot(at: Date): Date {
  return new Date(Math.floor(at.getTime() / SLOT_MS) * SLOT_MS);
}

export function ceilToSlot(at: Date): Date {
  return new Date(/* ? */);
}
```

### 問題2 日付の曜日と、週末か

**目的**: 日付の文字（`YYYY-MM-DD`）から、曜日と週末かを決めます。

**作るもの**: [weekday.ts](weekday.ts) に、次の2個を書きます。

| 名前                               | 種類 | 何をするか                                           | export |
| ---------------------------------- | ---- | ---------------------------------------------------- | ------ |
| `weekdayOf(date: string): Weekday` | 関数 | `'日'`〜`'土'` を返す（日付でなければ `RangeError`） | する   |
| `isWeekend(date: string): boolean` | 関数 | 土曜か日曜なら `true`                                | する   |

[weekday.ts](weekday.ts) に、`weekdayOf(date)`（`'日'`〜`'土'`）と `isWeekend(date)`（土曜か日曜なら `true`）を書いてください。

- `date` が本当にある日付（`'YYYY-MM-DD'`）でなければ、`RangeError`（文にその文字を含める）
- [domain/time.ts](domain/time.ts) の `isDateString` を使ってかまいません

例:

| 呼び方                                               | 戻り値                                         |
| ---------------------------------------------------- | ---------------------------------------------- |
| `weekdayOf('2026-12-10')`                            | `'木'`                                         |
| `weekdayOf('2026-12-12')`・`isWeekend('2026-12-12')` | `'土'`・`true`                                 |
| `isWeekend('2026-12-10')`                            | `false`                                        |
| `weekdayOf('2026-02-30')`                            | `RangeError`: `日付ではありません: 2026-02-30` |

```sh
$ node --test weekday.test.ts          # 書く前は 4 個が失敗
```

ヒント1（使うもの）: `domain/time.ts` の `isDateString`、``new Date(`${date}T00:00:00Z`).getUTCDay()``（日曜が 0。UTC で読んで UTC の曜日を使えば、Mac のタイムゾーンに左右されない）、`new RangeError(文)`。

ヒント2（手順）:

1. `isDateString(date)` が `false` なら `RangeError`
2. `['日', '月', '火', '水', '木', '金', '土']` の配列を、`getUTCDay()` の番号で引く
3. `isWeekend` は `weekdayOf` の結果が `'土'` か `'日'` か

ヒント3（骨組み）:

```ts
const WEEKDAYS: readonly Weekday[] = ['日', '月', '火', '水', '木', '金', '土'];

export function weekdayOf(date: string): Weekday {
  if (/* ? */) throw new RangeError(`日付ではありません: ${date}`);
  const day = WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];
  if (day === undefined) throw new Error('ここには来ない'); // noUncheckedIndexedAccess のため
  return day;
}
```

### 問題3 予約の長さと、その表し方

**目的**: 予約の長さ（分）と、その表し方（「1 時間 30 分」など）を決めます。

**作るもの**: [booking-length.ts](booking-length.ts) に、次の2個を書きます。

| 名前                                                  | 種類 | 何をするか                                                                                 | export |
| ----------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------ | ------ |
| `lengthMinutes(startsAt: Date, endsAt: Date): number` | 関数 | 始まりから終わりまでの分を返す（終わりが前なら `RangeError`）                              | する   |
| `formatLength(minutes: number): string`               | 関数 | 「30 分」「1 時間」「1 時間 30 分」の形の文字を返す（1 以上の整数でなければ `RangeError`） | する   |

[booking-length.ts](booking-length.ts) に、2つの関数を書いてください。

| 関数                              | 返すもの                                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------------------------- |
| `lengthMinutes(startsAt, endsAt)` | 始まりから終わりまでの分。終わりが始まりより前なら `RangeError`                                   |
| `formatLength(minutes)`           | `30` → `'30 分'`、`60` → `'1 時間'`、`90` → `'1 時間 30 分'`。1 以上の整数でなければ `RangeError` |

例:

| 呼び方                                        | 戻り値                                                           |
| --------------------------------------------- | ---------------------------------------------------------------- |
| `lengthMinutes(10:00 の Date, 11:30 の Date)` | `90`                                                             |
| `lengthMinutes(11:00, 10:00)`                 | `RangeError`: `終わりが始まりより前です`                         |
| `formatLength(180)`・`formatLength(5)`        | `'3 時間'`・`'5 分'`                                             |
| `formatLength(0)`・`formatLength(1.5)`        | `RangeError`: `長さは 1 以上の整数の分です: 0`（`1.5` も同じ形） |

（テストは、`RangeError` であることだけを確かめます。文は例です。）

```sh
$ node --test booking-length.test.ts   # 書く前は 3 個が失敗
```

ヒント1（使うもの）: `getTime()` の差、`Number.isInteger`、`Math.floor(minutes / 60)` と `minutes % 60`（割った余り）。

ヒント2（手順）:

1. `lengthMinutes`: 差のミリ秒が負なら `RangeError`、そうでなければ `60_000` で割る
2. `formatLength`: 1 以上の整数かを確かめる
3. 時間 `h` と分 `m` に分け、`h` が 0 なら「分」だけ、`m` が 0 なら「時間」だけ、両方あれば `h 時間 m 分`

ヒント3（骨組み）:

```ts
export function formatLength(minutes: number): string {
  if (/* ? */) throw new RangeError(`長さは 1 以上の整数の分です: ${minutes}`);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} 分`;
  return m === 0 ? /* ? */ : /* ? */;
}
```

### 問題4 考えて答える

**目的**: 要件と設計の考え方を、言葉で説明します。

**作るもの**: predict.md の5つの答え

[predict.md](predict.md) の5つの問いに答えてください。

---

## 応用

### 問題5 1つの会議室の、その日の空いている時間

**目的**: 1つの会議室の、その日の空いている時間を、予約の一覧から求めます。

**作るもの**: [free-ranges.ts](free-ranges.ts) に、次の2個を書きます。

| 名前                                                       | 種類 | 何をするか                                                                         | export                   |
| ---------------------------------------------------------- | ---- | ---------------------------------------------------------------------------------- | ------------------------ |
| `freeRanges(date: string, bookings: Timed[]): FreeRange[]` | 関数 | 空いている時間（`{ start, end }` の `HH:MM`）の配列を、早い順に返す                | する                     |
| `label(t: number)`                                         | 関数 | `freeRanges` の中で、時刻（ミリ秒）を `HH:MM` にする（始まりと終わりの両方に使う） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[free-ranges.ts](free-ranges.ts) に、`freeRanges(date, bookings)` を書いてください。1つの会議室の予約（`{ startsAt, endsAt }` の配列）から、その日の 8:00〜21:00 のうち、どの予約とも重ならない時間を、`{ start: 'HH:MM', end: 'HH:MM' }` の配列で早い順に返します。

- `bookings` は早い順とは限りません。接している予約・重なっている予約の間には、空きを作りません
- 営業時間の外にはみ出した部分や、ほかの日の予約は無視します
- 空きが無ければ空の配列

例（日付は `'2026-12-10'`。予約は日本の時刻で書いた）:

| `bookings`                                                                          | 戻り値                                                                                                   |
| ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `[]`                                                                                | `[{ start: '08:00', end: '21:00' }]`                                                                     |
| 13:00〜14:00、9:00〜10:00、10:00〜10:30、13:30〜15:00、20:30〜22:00（並んでいない） | `[{ start: '08:00', end: '09:00' }, { start: '10:30', end: '13:00' }, { start: '15:00', end: '20:30' }]` |
| 7:00〜21:30（1日中）                                                                | `[]`                                                                                                     |

2つ目では、10:00 で接する2つの予約の間にも、重なる 13:00〜14:00 と 13:30〜15:00 の間にも、空きを作っていません。22:00 まではみ出した予約は、21:00 で切ります。

```sh
$ node --test free-ranges.test.ts      # 書く前は 5 個が失敗
```

ヒント1（使うもの）: `domain/` の `RULES`・`tokyoDateTime`・`hhmm`、`Math.max`・`Math.min`、`filter`・`toSorted`（第8部 第42章）。

ヒント2（手順）:

1. その日の 8:00 と 21:00 を、`tokyoDateTime` でミリ秒にする
2. 予約を `{ s: max(始まり, 8:00), e: min(終わり, 21:00) }` に切り詰め、`s < e` のものだけ残し（ほかの日・営業時間の外は消える）、`s` の早い順に並べる
3. 「まだ見ていない所の始まり」`cursor` を 8:00 に置く
4. 予約を1つずつ見て、`s > cursor` なら `cursor`〜`s` が空き。`cursor = max(cursor, e)` で右へ進める（重なっている予約で戻らないように）
5. 最後に `cursor < 21:00` なら、`cursor`〜21:00 も空き。ミリ秒は `hhmm(8 * 60 + (t - open) / 60_000)` で `'HH:MM'` にする

ヒント3（骨組み）:

```ts
const open = tokyoDateTime(date, RULES.openMinutes).getTime();
const close = tokyoDateTime(date, RULES.closeMinutes).getTime();
const busy = bookings
  .map((b) => ({ s: Math.max(b.startsAt.getTime(), open), e: /* ? */ }))
  .filter((b) => b.s < b.e)
  .toSorted((a, b) => a.s - b.s);

const label = (t: number) => hhmm(RULES.openMinutes + (t - open) / 60_000);
const out: FreeRange[] = [];
let cursor = open;
for (const b of busy) {
  if (/* ? */) out.push({ start: label(cursor), end: label(b.s) });
  cursor = /* ? */;
}
if (cursor < close) out.push({ start: label(cursor), end: label(close) });
return out;
```

### 問題6 予約を入れられる、いちばん早い始まり

**目的**: 決まりに合い、ほかの予約とぶつからない、いちばん早い始まりを探します。

**作るもの**: [next-free.ts](next-free.ts) に、次の1つを書きます。

| 名前                                                                                      | 種類 | 何をするか                                                                         | export |
| ----------------------------------------------------------------------------------------- | ---- | ---------------------------------------------------------------------------------- | ------ |
| `findNextFree(date: string, bookings: Timed[], minutes: number, now: Date): Date \| null` | 関数 | 見つかれば始まりの時刻、無ければ `null`（長さが決まりに合わなければ `RangeError`） | する   |

[next-free.ts](next-free.ts) に、`findNextFree(date, bookings, minutes, now)` を書いてください。次の全部に合う、いちばん早い始まりの `Date` を返します。無ければ `null` です。

- 始まりは 30 分の区切り（8:00、8:30、…）で、`now` より後（ちょうど `now` は過ぎたとする）
- 終わり（始まり + `minutes`）は 21:00 まで
- `bookings` のどれとも重ならない（接するのはよい）
- `minutes` が 30 分〜3 時間の、30 分の区切りでなければ `RangeError`

例（日付は `'2026-12-10'`、予約は 8:00〜9:00 と 10:00〜11:00）:

| `minutes`        | `now`（日本の時刻） | 戻り値（日本の時刻）                                          | なぜ                                                |
| ---------------- | ------------------- | ------------------------------------------------------------- | --------------------------------------------------- |
| `60`             | 7:00                | 9:00                                                          | 8:00 は予約と重なる。9:00〜10:00 は両方と接するだけ |
| `90`             | 7:00                | 11:00                                                         | 9:00〜10:30 は 10:00〜11:00 と重なる                |
| `60`             | 9:00                | 11:00                                                         | 9:00 ちょうどは過ぎたとする                         |
| `60`（予約なし） | 20:10               | `null`                                                        | 20:30 から 60 分は 21:00 を超える                   |
| `45`             | —                   | `RangeError`: `長さは 30 分〜3 時間の、30 分の区切りです: 45` |                                                     |

```sh
$ node --test next-free.test.ts        # 書く前は 5 個が失敗
```

ヒント1（使うもの）: `RULES`（`openMinutes`・`closeMinutes`・`slotMinutes`・`minMinutes`・`maxMinutes`）、`tokyoDateTime`、`some`、`%`（割った余り）。2つの範囲 `[a, b)` と `[c, d)` が重なるのは、`a < d` かつ `c < b` のとき（本文 5節の `&&` と同じ）。

ヒント2（手順）:

1. `minutes` が 30 の倍数で、30〜180 の間かを確かめる
2. `m` を 8:00 の分から 30 分ずつ増やし、`m + minutes` が 21:00 の分以下の間だけ回す
3. 始まりと終わりを `tokyoDateTime(date, m)` で作る。始まりが `now` 以前なら飛ばす
4. どの予約とも重ならなければ、その始まりを返す
5. 最後まで見つからなければ `null`

ヒント3（骨組み）:

```ts
for (let m = RULES.openMinutes; /* ? */; m += RULES.slotMinutes) {
  const start = tokyoDateTime(date, m);
  const end = tokyoDateTime(date, m + minutes);
  if (start.getTime() <= now.getTime()) continue;
  const clash = bookings.some((b) => /* ? */);
  if (!clash) return start;
}
return null;
```

### 問題7 会議室を使えない時間の表（EXCLUDE 制約）

**目的**: 会議室を使えない時間の表を、EXCLUDE 制約で重ならないように作ります。

**作るもの**: [room-closures.sql](room-closures.sql) の `CREATE TABLE`

工事や点検で、会議室を使えない時間を記録する表 `room_closures` を、[room-closures.sql](room-closures.sql) に `CREATE TABLE` で書いてください（本文 5節）。

| 列        | 型・決まり                                                                                                |
| --------- | --------------------------------------------------------------------------------------------------------- |
| `id`      | 自動で振る整数の主キー                                                                                    |
| `room_id` | 整数。NULL はだめ（この問題では外部キーは付けない）                                                       |
| `reason`  | 文字。NULL はだめ。1〜100 文字（制約の名前は `room_closures_reason_check`）                               |
| `during`  | `tstzrange`（時刻の範囲）。NULL はだめ。空の範囲（始まり = 終わり）はだめ（`room_closures_during_check`） |

- 同じ会議室で `during` が重なる行は入れられない（`room_closures_no_overlap`。接するのはよい）

```sh
$ node --test room-closures.test.ts    # 書く前は 5 個が失敗（PostgreSQL が要る）
```

ヒント1（使うもの）: 本文 5.1節の `CREATE TABLE … EXCLUDE USING gist (… WITH =, … WITH &&)`、`GENERATED ALWAYS AS IDENTITY`（自動で振る主キー。第6部 第32章）、`CONSTRAINT 名前 CHECK (…)`、`length(…)`・`isempty(…)`（PostgreSQL の公式ドキュメント「Range Functions」）。

ヒント2（手順）:

1. 4つの列を型と `NOT NULL` で書く
2. `reason` と `during` に、決まった名前の `CHECK` を付ける（`length(reason) BETWEEN 1 AND 100`、`NOT isempty(during)`）
3. 表の最後に、名前を付けた `EXCLUDE` 制約を書く。列そのものが `tstzrange` なので、`during WITH &&` と書ける
4. `btree_gist`（`integer` の `=` を GiST に入れるもの）は、テストが先に入れておきます

ヒント3（骨組み）:

```sql
CREATE TABLE room_closures (
  id      integer   GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  room_id integer   NOT NULL,
  reason  text      NOT NULL CONSTRAINT room_closures_reason_check CHECK (/* ? */),
  during  tstzrange NOT NULL CONSTRAINT room_closures_during_check CHECK (/* ? */),
  CONSTRAINT room_closures_no_overlap EXCLUDE USING gist (/* ? */)
);
```

---

## 発展

### 問題8 毎週の予約を1回ずつに広げて確かめる

**目的**: 毎週の予約を1回ずつに広げ、どの回も決まりに合うかを確かめます。後で「毎週の予約」を作るときの準備です。

**作るもの**: [recurring.ts](recurring.ts) に、次の2個を書きます。

| 名前                                                        | 種類 | 何をするか                                                              | export |
| ----------------------------------------------------------- | ---- | ----------------------------------------------------------------------- | ------ |
| `parseHhmm(s: string): number`                              | 関数 | `'HH:MM'` を 0 時からの分にする（形が違えば `RangeError`）              | しない |
| `expandWeekly(input: WeeklyInput, now: Date): Occurrence[]` | 関数 | 1回ずつの予約（`Occurrence`。決まりに合わない回は理由つき）の配列を返す | する   |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

要件の S8（毎週同じ時間を一度に予約したい）は、この版では作りません。その準備として、[recurring.ts](recurring.ts) に `expandWeekly(input, now)` を書いてください。

- `input` は `{ date, start: 'HH:MM', minutes, weeks }`。最初の回の日付から 7 日ずつ、`weeks` 回分の `{ date, startsAt, endsAt, issues }` を返します
- `issues` は、その回を [domain/booking-rules.ts](domain/booking-rules.ts) の `checkBookingTime` で確かめた結果の `message` の配列（合えば空）
- 入力の形が正しくなければ `RangeError`: `date` が日付でない、`start` が `'00:00'`〜`'23:59'` の形でない、`weeks` が 1〜12 の整数でない

例（`now` は 2026-12-09 9:00）:

| `input`                                                          | 戻り値                                                                     |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `{ date: '2026-12-10', start: '10:00', minutes: 60, weeks: 3 }`  | 12/10・12/17・12/24 の 10:00〜11:00。どれも `issues: []`                   |
| `{ date: '2026-12-10', start: '10:00', minutes: 60, weeks: 10 }` | 10 回。最後の 2027-02-11 だけ `issues: ['予約できるのは 60 日先までです']` |
| `{ date: '2026-12-10', start: '20:30', minutes: 60, weeks: 3 }`  | 3 回とも `issues: ['予約できるのは 08:00〜21:00 です']`                    |
| `date: '2026-13-01'`                                             | `RangeError`: `日付ではありません: 2026-13-01`                             |
| `start: '9:00'`（2 桁でない）                                    | `RangeError`: `'HH:MM' の時刻ではありません: 9:00`                         |
| `weeks: 13`                                                      | `RangeError`: `回数は 1〜12 です: 13`                                      |

```sh
$ node --test recurring.test.ts        # 書く前は 5 個が失敗
```

ヒント1（使うもの）: `domain/` の `checkBookingTime`・`addDays`・`isDateString`・`tokyoDateTime`、正規表現 `/^([01]\d|2[0-3]):([0-5]\d)$/`（第3部 第11章 10節）と `exec`、`Array.from({ length: n }, (_, i) => …)`。

ヒント2（手順）:

1. 「入力の形の間違い」を先に全部調べて、`RangeError` を投げる（`date`・`weeks`・`start`）
2. `start` を正規表現で時と分に分け、0 時からの分にする
3. `i = 0, 1, …, weeks - 1` について、`addDays(date, i * 7)` の日付で、始まりと終わりを `tokyoDateTime` で作る
4. その回を `checkBookingTime` で確かめ、`message` だけの配列を `issues` にする（決まりに合わない回は、例外にせずデータとして返す）

ヒント3（骨組み）:

```ts
function parseHhmm(s: string): number {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(s);
  if (m === null) throw new RangeError(`'HH:MM' の時刻ではありません: ${s}`);
  return /* ? */;
}

export function expandWeekly(input: WeeklyInput, now: Date): Occurrence[] {
  // date と weeks を確かめる
  const startMinutes = parseHhmm(input.start);
  return Array.from({ length: input.weeks }, (_, i) => {
    const date = addDays(input.date, /* ? */);
    const startsAt = tokyoDateTime(date, startMinutes);
    const endsAt = tokyoDateTime(date, startMinutes + input.minutes);
    const issues = /* ? */;
    return { date, startsAt, endsAt, issues };
  });
}
```
