# 第69章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part13/ch69-implementation-web/exercises/` で行います（問題7だけは `~/dev/room-booking`）。最初に `cd ~/dev/part13/ch69-implementation-web/exercises` で移動してください。

| 問題 | 種類 | テーマ                                 | 使うファイル                                                                     | 本文の節 |
| ---- | ---- | -------------------------------------- | -------------------------------------------------------------------------------- | -------- |
| 1    | 基本 | 予約のダイアログの「長さ」の選択肢     | [lengths.ts](lengths.ts)、[lengths.test.ts](lengths.test.ts)                     | 4.1      |
| 2    | 基本 | 自分の予約の1行の「いつ・どこ」        | [when.ts](when.ts)、[when.test.ts](when.test.ts)                                 | 2.1・5.1 |
| 3    | 基本 | 表示する日付と、前後の日               | [day-nav.ts](day-nav.ts)、[day-nav.test.ts](day-nav.test.ts)                     | 3.2      |
| 4    | 基本 | 考えて答える                           | [predict.md](predict.md)                                                         | 2〜8     |
| 5    | 応用 | 表のセルの作り方を純粋な関数にする     | [grid-cells.ts](grid-cells.ts)、[grid-cells.test.ts](grid-cells.test.ts)         | 3.1      |
| 6    | 応用 | 予約を日本の日付ごとにまとめる         | [group-by-day.ts](group-by-day.ts)、[group-by-day.test.ts](group-by-day.test.ts) | 4.3・5.1 |
| 7    | 発展 | 自分の予約を、日付ごとに分けて表示する | [app-tests/my-bookings-by-day.test.tsx](app-tests/my-bookings-by-day.test.tsx)   | 5・7     |
| 8    | 発展 | 自分の予約を iCalendar（.ics）にする   | [to-ics.ts](to-ics.ts)、[to-ics.test.ts](to-ics.test.ts)                         | 4.2      |

**発展**（7・8）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

問題4・7以外は、ファイルを書いて、`node --test ○○.test.ts` ですべてのテストが通れば完成です。画面の部品の中身を、React を使わない純粋な関数にして練習するので、Vitest も jsdom も要りません。模範解答で試すには、`MODULE=../solutions/○○.ts` を付けます（例: `MODULE=../solutions/lengths.ts node --test lengths.test.ts`）。

- [domain/](domain/) は本文の `src/domain/` の `time.ts`・`booking-rules.ts`・`slots.ts` のコピーです（画面の `web/src/domain/` と同じもの）。書き換えなくてかまいません。
- [typecheck.ts](typecheck.ts) はテストの部品です。どのテストも最後に、書いたファイルに `tsc` のエラーが無いことを確かめます。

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
| `slotsOfDay(date)`                        | `slots.ts`         | その日の 30 分の枠 `{ start, end, label }` の配列（8:00〜21:00 なら 26 個）                                                                                                          |
| `markBusy(slots, bookings)`               | `slots.ts`         | 枠ごとに、重なる予約か `null` の配列                                                                                                                                                 |

---

## 基本

### 問題1 予約のダイアログの「長さ」の選択肢

**目的**: 予約のダイアログの「長さ」の選択肢を、純粋な関数で作ります。

**作るもの**: [lengths.ts](lengths.ts) に、次の3個を書きます。

| 名前                                                         | 種類 | 何をするか                                                                 | export |
| ------------------------------------------------------------ | ---- | -------------------------------------------------------------------------- | ------ |
| `lengthsFrom(startMinutes: number): number[]`                | 関数 | その始まりから選べる長さ（分）の配列を返す（閉まる時刻と最長の決まりまで） | する   |
| `lengthLabel(minutes: number): string`                       | 関数 | 「30 分」「1 時間」「1 時間 30 分」の形の文字を返す                        | する   |
| `optionLabel(startMinutes: number, minutes: number): string` | 関数 | 「1 時間（〜11:00）」の形の、選択肢の文字を返す                            | する   |

本文 4.1節のダイアログの「長さ」を、[lengths.ts](lengths.ts) の3つの関数で作ってください。引数の `startMinutes` は 0 時からの分（10:00 なら 600）です。

| 関数                                 | 例                                                                               |
| ------------------------------------ | -------------------------------------------------------------------------------- |
| `lengthsFrom(startMinutes)`          | 10:00 → `[30, 60, 90, 120, 150, 180]`、19:00 → `[30, 60, 90, 120]`、21:00 → `[]` |
| `lengthLabel(minutes)`               | 30 → `'30 分'`、60 → `'1 時間'`、90 → `'1 時間 30 分'`                           |
| `optionLabel(startMinutes, minutes)` | 14:00 と 90 → `'1 時間 30 分（〜15:30）'`                                        |

- 30・180・21:00 は書かずに、`RULES`（[domain/booking-rules.ts](domain/booking-rules.ts)）の数を使う

もう少しの例: 20:30（`1230`）→ `[30]`（21:00 までなので）。`lengthsFrom` は、30 分から 30 分ずつ増やし、「3 時間以内」と「終わりが 21:00 以内」の両方に合う間だけ足します。

```sh
$ node --test lengths.test.ts          # 書く前は 3 個が失敗
```

ヒント1（使うもの）: `RULES` の `minMinutes`・`maxMinutes`・`slotMinutes`・`closeMinutes`、`hhmm`、第67章 練習問題3の `formatLength` と同じ分け方（`Math.floor(m / 60)`・`m % 60`）。

ヒント2（手順）:

1. `lengthsFrom`: `m` を 30 から 30 ずつ増やし、`m <= 180` かつ `startMinutes + m <= 21:00 の分` の間だけ配列に足す
2. `lengthLabel`: 時間と分に分けて、「時間が 0」「分が 0」「両方」の3つで文を作る
3. `optionLabel`: `lengthLabel(minutes)` と `（〜${hhmm(startMinutes + minutes)}）` をつなぐ

ヒント3（骨組み）:

```ts
export function lengthsFrom(startMinutes: number): number[] {
  const out: number[] = [];
  for (let m = RULES.minMinutes; /* ? 2つの条件 */; m += RULES.slotMinutes) out.push(m);
  return out;
}

export function optionLabel(startMinutes: number, minutes: number): string {
  return `${lengthLabel(minutes)}（〜${/* ? */}）`;
}
```

### 問題2 自分の予約の1行の「いつ・どこ」

**目的**: 自分の予約の1行の「いつ・どこ」の文字を作ります。

**作るもの**: [when.ts](when.ts) に、次の2個を書きます。

| 名前                                                                      | 種類 | 何をするか                                            | export |
| ------------------------------------------------------------------------- | ---- | ----------------------------------------------------- | ------ |
| `formatDay(date: string): string`                                         | 関数 | `'12/10（木）'` の形の文字を返す                      | する   |
| `when(b: { startsAt: string; endsAt: string; roomName: string }): string` | 関数 | `'12/10（木） 10:00〜11:00 会議室A'` の形の文字を返す | する   |

[when.ts](when.ts) に、2つの関数を書いてください（本文 2.1節・5.1節）。

- `formatDay('2026-12-10')` → `'12/10（木）'`（月と日の頭に 0 を付けない）
- `when({ startsAt, endsAt, roomName })` → `'12/10（木） 10:00〜11:00 会議室A'`。時刻は API の ISO 8601 の文字列で、出すのは日本の時刻と日付

例:

| 呼び方                                                                                            | 戻り値                                                                          |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `formatDay('2026-12-10')`                                                                         | `'12/10（木）'`                                                                 |
| `formatDay('2027-01-01')`                                                                         | `'1/1（金）'`                                                                   |
| `when({ startsAt: '2026-12-09T23:00:00Z', endsAt: '2026-12-10T00:30:00Z', roomName: '会議室A' })` | `'12/10（木） 08:00〜09:30 会議室A'`（UTC の 12/9 23:00 は、日本の 12/10 8:00） |

```sh
$ node --test when.test.ts             # 書く前は 3 個が失敗
```

ヒント1（使うもの）: ``new Date(`${date}T00:00:00Z`)`` と `getUTCMonth()`（0 から数える）・`getUTCDate()`・`getUTCDay()`、`domain/time.ts` の `tokyoParts`・`hhmm`。

ヒント2（手順）:

1. `formatDay`: 日付を UTC の 0 時として読み、`月 + 1`・日・曜日（`['日', '月', …]` の配列を引く）で `M/D（曜）` を作る
2. `when`: 始まりと終わりを `tokyoParts(new Date(…))` にする（日本の日付と分）
3. `formatDay(始まりの日付) + ' ' + hhmm(始まりの分) + '〜' + hhmm(終わりの分) + ' ' + 会議室` にする

ヒント3（骨組み）:

```ts
const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

export function formatDay(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  return `${/* ? */}/${d.getUTCDate()}（${WEEKDAYS[d.getUTCDay()] ?? ''}）`;
}

export function when(b: { startsAt: string; endsAt: string; roomName: string }): string {
  const s = tokyoParts(new Date(b.startsAt));
  const e = /* ? */;
  return `${formatDay(s.date)} ${hhmm(s.minutes)}〜${hhmm(e.minutes)} ${b.roomName}`;
}
```

### 問題3 表示する日付と、前後の日

**目的**: その日の表で、表示する日付と前後の日を決める部分を、純粋な関数にします。

**作るもの**: [day-nav.ts](day-nav.ts) に、次の3個を書きます。

| 名前                                                                                    | 種類 | 何をするか                                                                 | export |
| --------------------------------------------------------------------------------------- | ---- | -------------------------------------------------------------------------- | ------ |
| `pickDate(asked: string \| null, today: string): string`                                | 関数 | URL の日付が正しければそれを、そうでなければ今日を返す                     | する   |
| `searchFor(date: string, today: string): Record<string, string>`                        | 関数 | 今日なら `{}`、そうでなければ `{ date }`（URL に書く検索パラメータ）を返す | する   |
| `dayNav(date: string, today: string): { prev: string; next: string; isToday: boolean }` | 関数 | 前の日・次の日・今日か（`{ prev, next, isToday }`）を返す                  | する   |

本文 3.2節の `DayPage` の、日付を決める所を [day-nav.ts](day-nav.ts) の3つの関数にしてください。

| 関数                     | 返すもの                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------- |
| `pickDate(asked, today)` | `?date=` の値（無ければ `null`）が本当にある日付ならそれ。無い・正しくなければ `today` |
| `searchFor(date, today)` | 今日なら `{}`、ほかの日なら `{ date }`（`setSearchParams` に渡すもの）                 |
| `dayNav(date, today)`    | `{ prev, next, isToday }`（前の日・次の日・今日か）                                    |

例（`today` は `'2026-12-10'`）:

| 呼び方                                                   | 戻り値                                                                  |
| -------------------------------------------------------- | ----------------------------------------------------------------------- |
| `pickDate('2026-12-12', today)`                          | `'2026-12-12'`                                                          |
| `pickDate('2026-02-30', today)`・`pickDate(null, today)` | `'2026-12-10'`                                                          |
| `searchFor('2026-12-10', today)`                         | `{}`                                                                    |
| `searchFor('2026-12-12', today)`                         | `{ date: '2026-12-12' }`                                                |
| `dayNav('2027-01-01', today)`                            | `{ prev: '2026-12-31', next: '2027-01-02', isToday: false }`            |
| `dayNav('2028-03-01', '2028-03-01')`                     | `{ prev: '2028-02-29', next: '2028-03-02', isToday: true }`（うるう年） |

```sh
$ node --test day-nav.test.ts          # 書く前は 3 個が失敗
```

ヒント1（使うもの）: `domain/time.ts` の `isDateString`・`addDays`（月・年・うるう年をまたぐ計算は、これに任せる）。

ヒント2（手順）:

1. `pickDate`: `asked` が `null` でなく、`isDateString` が `true` ならそれ、違えば `today`
2. `searchFor`: `date === today` なら `{}`、違えば `{ date }`
3. `dayNav`: `addDays(date, -1)`・`addDays(date, 1)`・`date === today`

ヒント3（骨組み）:

```ts
export function pickDate(asked: string | null, today: string): string {
  return /* ? */ ? asked : today;
}

export function dayNav(date: string, today: string): { prev: string; next: string; isToday: boolean } {
  return { prev: /* ? */, next: /* ? */, isToday: date === today };
}
```

### 問題4 考えて答える

**目的**: 画面の実装の考え方を、本文とアプリのコードを読んで説明します。

**作るもの**: predict.md の5つの答え

[predict.md](predict.md) の5つの問いに、本文とアプリのコードを読んで答えてください。知らせの中身、描画の中の「今」、送る前に確かめても起きる 409、リマインドが2通届くとき、E2E で明日を開く理由、を考えます。

## 応用

### 問題5 表のセルの作り方を純粋な関数にする

**目的**: その日の表のセルを、「予約の最初・覆われている・過ぎた・空き」に分ける部分を純粋な関数にします。

**作るもの**: [grid-cells.ts](grid-cells.ts) に、次の1つを書きます。

| 名前                                                                     | 種類 | 何をするか                                                         | export |
| ------------------------------------------------------------------------ | ---- | ------------------------------------------------------------------ | ------ |
| `gridCells<T>(slots: Slot[], busy: (T \| null)[], now: Date): Cell<T>[]` | 関数 | 枠ごとの `Cell`（`booked`・`covered`・`past`・`free`）の配列を返す | する   |

本文 3.1節の `DayGrid` は、描画の中で「このセルは予約の最初か、覆われているか、過ぎたか、空きか」を決めていました。この判断を、[grid-cells.ts](grid-cells.ts) の `gridCells(slots, busy, now)` に取り出してください。`busy` は `markBusy` の結果（枠ごとの予約か `null`）です。

| セル                                | いつ                                                     |
| ----------------------------------- | -------------------------------------------------------- |
| `{ kind: 'booked', booking, span }` | 予約の最初の枠。`span` は、同じ予約（`===`）が続く枠の数 |
| `{ kind: 'covered' }`               | 上の `booked` が覆っている枠                             |
| `{ kind: 'past' }`                  | 予約が無く、枠の始まりが `now` 以前                      |
| `{ kind: 'free' }`                  | それ以外                                                 |

- 始まった予約も `booked` のまま（過ぎていても予約は見せる）
- 題名が同じでも、別の予約なら別のセル

例: 枠が 8:00・9:00・10:00・11:00・12:00 の5つ、`now` が 9:10、`A` と `B` は題名が同じ別の予約で、`busy` が `[null, A, A, B, null]` のとき:

| 枠    | セル                                      | なぜ                                                      |
| ----- | ----------------------------------------- | --------------------------------------------------------- |
| 8:00  | `{ kind: 'past' }`                        | 予約が無く、8:00 は `now` より前                          |
| 9:00  | `{ kind: 'booked', booking: A, span: 2 }` | 上と違う予約。下に `A` が1つ続く。始まっていても `booked` |
| 10:00 | `{ kind: 'covered' }`                     | 上が同じ `A`                                              |
| 11:00 | `{ kind: 'booked', booking: B, span: 1 }` | 題名は同じでも `B` は別のオブジェクト（`A !== B`）        |
| 12:00 | `{ kind: 'free' }`                        | 予約が無く、`now` より後                                  |

```sh
$ node --test grid-cells.test.ts       # 書く前は 4 個が失敗
```

こうしておくと、`DayGrid` は `gridCells` の結果を `switch` でセルにするだけになり、rowSpan の計算を React 無しでテストできます。

ヒント1（使うもの）: 本文 3.1節の `DayGrid` の判断、`slots.map((slot, i): Cell<T> => …)`、`===`（同じオブジェクトか）、`while`、判別できるユニオン（第7部 第36章 2節）。

ヒント2（手順）:

1. `busy[i] ?? null` が `null` なら、枠の始まりが `now` 以前かで `past` か `free`
2. 上の枠（`busy[i - 1]`）が同じ予約なら `covered`
3. そうでなければ、`span = 1` から、`busy[i + span]` が同じ予約の間 `span` を増やし、`booked` を返す

ヒント3（骨組み）:

```ts
export function gridCells<T>(slots: Slot[], busy: (T | null)[], now: Date): Cell<T>[] {
  return slots.map((slot, i): Cell<T> => {
    const booking = busy[i] ?? null;
    if (booking === null) return /* ? past か free */;
    if (i > 0 && /* ? */) return { kind: 'covered' };
    let span = 1;
    while (/* ? */) span++;
    return { kind: 'booked', booking, span };
  });
}
```

### 問題6 予約を日本の日付ごとにまとめる

**目的**: 予約を、日本の日付ごとにまとめます。問題7で使います。

**作るもの**: [group-by-day.ts](group-by-day.ts) に、次の1つを書きます。

| 名前                                                                                | 種類 | 何をするか                                     | export |
| ----------------------------------------------------------------------------------- | ---- | ---------------------------------------------- | ------ |
| `groupByDay<T extends { startsAt: string }>(bookings: readonly T[]): DayGroup<T>[]` | 関数 | `{ date, items }` の配列を、日付の早い順に返す | する   |

[group-by-day.ts](group-by-day.ts) に `groupByDay(bookings)` を書いてください。問題7で使います。

- 始まりの日本の日付ごとに `{ date, items }`。日付の早い順、同じ日の中は始まりの早い順（同じなら元の順）
- 引数の配列を並べ替えない

例:

```ts
groupByDay([
  { id: 1, startsAt: '2026-12-11T01:00:00Z' }, // 日本の 12/11 10:00
  { id: 2, startsAt: '2026-12-10T05:00:00Z' }, // 12/10 14:00
  { id: 3, startsAt: '2026-12-10T16:00:00Z' }, // 12/11 1:00（UTC では 12/10）
  { id: 4, startsAt: '2026-12-10T01:00:00Z' }, // 12/10 10:00
]);
// → [{ date: '2026-12-10', items: [id 4, id 2] }, { date: '2026-12-11', items: [id 3, id 1] }]
```

```sh
$ node --test group-by-day.test.ts     # 書く前は 3 個が失敗
```

ヒント1（使うもの）: `toSorted`（元の配列を変えない。同じ値の順番も変えない）、`Date.parse(文字列)`（ミリ秒）、本文 4.3節の `Map.groupBy`（`Map` は、キーを入れた順に回る）、`tokyoParts`、`[...map]`（`Map` を `[キー, 値]` の配列に）。

ヒント2（手順）:

1. 始まりの早い順に並べた写しを作る
2. `Map.groupBy(並べた写し, (x) => 日本の日付)` で日付ごとに分ける（早い順に並べてから分けたので、日付も早い順に入る）
3. `[...byDay].map(([date, items]) => ({ date, items }))`

ヒント3（骨組み）:

```ts
export function groupByDay<T extends { startsAt: string }>(bookings: readonly T[]): DayGroup<T>[] {
  const sorted = bookings.toSorted(/* ? */);
  const byDay = Map.groupBy(sorted, (x) => /* ? */);
  return [...byDay].map(([date, items]) => ({ date, items }));
}
```

## 発展

### 問題7 自分の予約を、日付ごとに分けて表示する

**目的**: 「自分の予約」のページを、日付ごとに見出しを付けて分けます。

**作るもの**: `~/dev/room-booking` の `web/src/pages/MyBookingsPage.tsx`（と、テストの1行）に、次の3個を書きます。

| 名前                                            | 種類           | 何をするか                                                                     | export |
| ----------------------------------------------- | -------------- | ------------------------------------------------------------------------------ | ------ |
| `timeAndRoom(b: Booking): string`               | 関数           | 日付を除いた `'10:00〜11:00 会議室A'` を返す                                   | しない |
| `byDay(list: Booking[]): [string, Booking[]][]` | 関数           | 予約を日本の日付ごとにまとめる（問題6の `groupByDay` と同じ考え方）            | しない |
| `MyBookingsPage`                                | コンポーネント | 日付ごとに `h2` と `ul`（名前は `aria-labelledby` で見出し）を出すように変える | する   |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

予約が増えると、「自分の予約」の1行ごとに日付が並んで読みにくくなります。日付ごとに見出しを付けて分けることにしました。仕様は、テスト [app-tests/my-bookings-by-day.test.tsx](app-tests/my-bookings-by-day.test.tsx) に書いてあります。

- 日付ごとに見出し（`h2`、`'12/10（木）'`）。日付の早い順
- 見出しの下に、その日の予約の一覧（`ul`）。一覧の名前は見出し（`aria-labelledby`）
- 行は `'10:00〜11:00 会議室A 「定例」'`（日付は見出しにあるので書かない）
- その日の最後の予約を取り消したら、その日の見出しも消える

ブランチを作り、テストを画面のプロジェクトにコピーしてから始めます。

```sh
$ cd ~/dev/room-booking
$ git switch -c practice-mine-by-day
$ cp ~/dev/part13/ch69-implementation-web/exercises/app-tests/my-bookings-by-day.test.tsx web/test/
$ (cd web && npx vitest run test/my-bookings-by-day.test.tsx)   # 書く前は 4 個のうち 3 個が失敗
```

`web/src/pages/MyBookingsPage.tsx` を直してください。仕様が変わったので、`web/test/booking.test.tsx` の「自分の予約（/mine）」のテストの1行（行の文字に日付を含むか）も、新しい仕様に合わせて直す必要があります。どの1行かは、テストを動かすと分かります。最後に `(cd web && npm run check)` が通ることを確かめ、ブランチにコミットしてから `git switch main` で戻ってください。

ヒント1（使うもの）: 問題6の `groupByDay`（`web/src/lib/` にコピーしてよい）か `Map.groupBy`、問題2の `formatDay`、`<Fragment key={…}>`（複数の要素を `map` で返すとき。第8部 第41章）、`useId`・`aria-labelledby`（第8部 第45章 5節）。

ヒント2（手順）:

1. `MyBookingsPage.tsx` で、読み込んだ予約を日付ごとにまとめる
2. 日付ごとに `<h2 id={…}>12/10（木）</h2>` と `<ul aria-labelledby={同じ id}>` を出す。`id` は日付から作るとよい（`day-2026-12-10` など）
3. 行の文字から日付を外す（`10:00〜11:00 会議室A 「定例」`）
4. テストを動かし、`booking.test.tsx` の失敗した1行を、新しい行の文字に直す
5. 取り消して予約が0件になった日は、まとめた結果に出てこないので、見出しも自然に消える（特別な処理は要らない）

ヒント3（骨組み）:

```tsx
{
  groupByDay(bookings).map(({ date, items }) => (
    <Fragment key={date}>
      <h2 id={`day-${date}`}>{formatDay(date)}</h2>
      <ul aria-labelledby={/* ? */}>
        {items.map((b) => (
          <li key={b.id}>{/* ? 時刻・会議室・「題名」と、取り消すボタン */}</li>
        ))}
      </ul>
    </Fragment>
  ));
}
```

### 問題8 自分の予約を iCalendar（.ics）にする

**目的**: 自分の予約を、カレンダーのアプリに取り込める iCalendar（.ics）の文字にします。

**作るもの**: [to-ics.ts](to-ics.ts) に、次の4個を書きます。

| 名前                                                                          | 種類 | 何をするか                                                                 | export |
| ----------------------------------------------------------------------------- | ---- | -------------------------------------------------------------------------- | ------ |
| `stamp(d: Date)`                                                              | 関数 | `2026-12-10T01:00:00.000Z` を `20261210T010000Z` にする                    | しない |
| `text(s: string)`                                                             | 関数 | TEXT の値の `\`・`;`・`,`・改行をエスケープする（RFC 5545 3.3.11）         | しない |
| `fold(line: string): string[]`                                                | 関数 | 75 バイトで折り返す（RFC 5545 3.1。日本語を途中で切らない）                | しない |
| `toIcs(bookings: IcsBooking[], options: { now: Date; host: string }): string` | 関数 | `BEGIN:VCALENDAR` から `END:VCALENDAR` までの、`\r\n` で区切った文字を返す | する   |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

自分の予約を、カレンダーのアプリ（macOS のカレンダーなど）に取り込めるようにしたい、という声が出たとします。カレンダーのアプリは iCalendar（RFC 5545）の形のファイルを読めます。[to-ics.ts](to-ics.ts) に `toIcs(bookings, { now, host })` を書いてください。この問題で使う決まりは、[to-ics.ts](to-ics.ts) のコメントに全部書いてあります。

```text
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//room-booking//JA
BEGIN:VEVENT
UID:booking-7@rooms.example.com
DTSTAMP:20261209T000000Z
DTSTART:20261210T010000Z
DTEND:20261210T020000Z
SUMMARY:定例
LOCATION:会議室A
END:VEVENT
END:VCALENDAR
```

- 行の終わりは CRLF（`\r\n`）。最後の行の後にも
- `SUMMARY`・`LOCATION` の `\`・`;`・`,`・改行は、`\\`・`\;`・`\,`・`\n` にする
- 75 バイト（UTF-8）より長い行は、続きの行を空白1つで始めて折り返す。日本語の文字（3 バイト）を途中で切らない

エスケープと折り返しの例:

| 入力                                              | 出る行                                                                                                             |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| 題名 `定例; 確認, 来週`                           | `SUMMARY:定例\; 確認\, 来週`                                                                                       |
| 題名 `あ` × 30（`SUMMARY:` と合わせて 98 バイト） | 1行目 `SUMMARY:` + `あ` × 22（74 バイト。23 文字目を足すと 77 バイトで超える）、2行目 空白 + `あ` × 8（25 バイト） |

```sh
$ node --test to-ics.test.ts           # 書く前は 4 個が失敗
```

ヒント1（使うもの）: `toISOString()` と `replace(/[-:]/g, '')`・`replace(/\.\d{3}/, '')`（日時の形）、`replaceAll`（**`\` を最初に**置き換える）、`for (const ch of 文字列)`（1文字ずつ）と `Buffer.byteLength(ch)`（その文字のバイト数。第3部 第15章）、`flatMap`。

ヒント2（手順）:

1. 日時: `toISOString()` の `2026-12-10T01:00:00.000Z` から `-`・`:`・`.000` を取って `20261210T010000Z`
2. 文字: `\` → `\\`、`;` → `\;`、`,` → `\,`、改行 → `\n` の順に置き換える
3. 行の配列を作る（`BEGIN:VCALENDAR` … 予約ごとの `VEVENT` … `END:VCALENDAR`）
4. 折り返す関数 `fold(line)`: 1文字ずつバイト数を足し、足すと 75 を超えるなら、そこまでを1行にして、続きを空白 1 つ（1 バイトと数える）で始める
5. `lines.flatMap(fold)` の全部の行に `\r\n` を付けてつなぐ

ヒント3（骨組み）:

```ts
function fold(line: string): string[] {
  const out: string[] = [];
  let current = '';
  let bytes = 0;
  for (const ch of line) {
    const size = Buffer.byteLength(ch);
    if (/* ? */) {
      out.push(current);
      current = ' ';
      bytes = /* ? */;
    }
    current += ch;
    bytes += size;
  }
  out.push(current);
  return out;
}
```
