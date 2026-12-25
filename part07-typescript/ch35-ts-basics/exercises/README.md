# 第35章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part07/ch35-ts-basics/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | 関数に型を付ける | [basics.ts](basics.ts)、[basics.test.ts](basics.test.ts) | 3 |
| 2 | 基本 | オブジェクトの型 | [task.ts](task.ts)、[task.test.ts](task.test.ts) | 4 |
| 3 | 基本 | 型のエラーを読んでバグを直す | [fix-me.ts](fix-me.ts)、[fix-me.test.ts](fix-me.test.ts) | 1.2, 2, 5 |
| 4 | 基本 | エラーを予想する（調べる問題） | [read-errors.ts](read-errors.ts) | 1.2, 5, 6 |
| 5 | 応用 | 無いかもしれない値 | [find.ts](find.ts)、[find.test.ts](find.test.ts) | 5 |
| 6 | 応用 | リテラル型で状態を表す | [status.ts](status.ts)、[status.test.ts](status.test.ts) | 7 |
| 7 | 応用 | JavaScript のファイルを TypeScript にする | [stats.mjs](stats.mjs)、[stats.test.ts](stats.test.ts) | 3〜6 |
| 8 | 発展 | タスクのファイルを読む CLI | [report.ts](report.ts)、[report.test.ts](report.test.ts)、[tasks.txt](tasks.txt) | 1〜8 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

- 問題4以外は、`○○.ts` を書き、`node --test ○○.test.ts` ですべてのテストが通れば完成です。
- テストは、関数の動きに加えて、**型**も確かめます。「型: tsc のエラーが無い」というテストが、`○○.ts` と `○○.check.ts`（型の要件を書いたファイル。本文9節）を tsc で確かめます。失敗すると、tsc のエラーがテストの出力に出ます。
- 型だけを確かめたいときは、このフォルダで `npx tsc` を動かしてもかまいません。ただし、まだ書いていない問題のエラーも全部出ます。
- `typecheck.ts`（テストの中から tsc を動かす部品）と `type-assert.ts`（本文9節）は、書き換えなくてよいファイルです。

---

## 基本

### 問題1 関数に型を付ける

**目的**: 関数の引数と戻り値に型を付け、`tsc` に間違いを見つけてもらう、いちばん基本の形を練習します。

**作るもの**: [basics.ts](basics.ts) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `add(a: number, b: number): number` | 関数 | 2つの数を足す | する |
| `average(nums: number[]): number` | 関数 | 数の配列の平均を返す（空なら 0） | する |
| `formatPrice(yen: number, withTax?: boolean): string` | 関数 | 金額を `100円` か `110円（税込）` の文字にする | する |
| `line(char: string, width = 10): string` | 関数 | `char` を `width` 個並べた文字を返す | する |

[basics.ts](basics.ts) の4つの関数に、引数と戻り値の型を付けて、中身を書いてください（本文3節）。今は引数に型が無いので、`npx tsc` が `TS7006` を出します。

| 関数 | 仕様 |
| --- | --- |
| `add(a, b)` | 2つの数を足して返す |
| `average(nums)` | 数の配列の平均を返す。空の配列なら `0` |
| `formatPrice(yen, withTax)` | `withTax` は渡さなくてもよい（true か false）。`1000` → `'1000円'`。`withTax` が true なら 1.1 倍して `Math.round` で四捨五入し、`'1100円（税込）'` |
| `line(char, width)` | `char`（文字列）を `width` 個つなげた文字列。`width` を渡さなければ 10 個 |

例:

| 呼び出し | 戻り値 |
| --- | --- |
| `add(2, 3)` | `5` |
| `average([1, 2, 3, 4])`・`average([])` | `2.5`・`0` |
| `formatPrice(1000)`・`formatPrice(1000, true)`・`formatPrice(980, true)` | `'1000円'`・`'1100円（税込）'`・`'1078円（税込）'` |
| `line('-', 3)`・`line('=')` | `'---'`・`'=========='` |

書く前は、5個のテストがすべて失敗します（4つの関数と「型: tsc のエラーが無い」）。

```sh
$ node --test basics.test.ts
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文3節の引数と戻り値の型（`(a: number, b: number): number`）、3.1節の「渡さなくてもよい引数」（`withTax?: boolean`）と決まりの値（`width = 10`）、`'-'.repeat(3)`（文字列を n 回つなげる）。

ヒント2（手順）:

1. `add` と `average` に型を付ける。`average` は `nums.length === 0` なら `0` を先に返す
2. `formatPrice` は `withTax?: boolean` にし、`withTax` が true のときだけ `Math.round(yen * 1.1)` にして `（税込）` を付ける
3. `line` は `width = 10` と決まりの値を書く。tsc は、この引数を `width?: number` と見ます（`basics.check.ts` はそれを確かめます）
4. `node --test basics.test.ts`

ヒント3（骨組み）:

```ts
export function average(nums: number[]): number {
  if (nums.length === 0) return 0;
  let sum = 0;
  for (const n of nums) sum += n;
  return /* ? */;
}

export function formatPrice(yen: number, withTax?: boolean): string {
  if (withTax) return `${/* ? */}円（税込）`;
  return `${yen}円`;
}

export function line(char: string, width = 10): string {
  return char.repeat(/* ? */);
}
```

### 問題2 オブジェクトの型

**目的**: オブジェクトの型（`type`）を書き、それを受け取る・返す関数を作ります。

**作るもの**: [task.ts](task.ts) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `type Task` | 型 | タスクの形の型（項目は問題の表のとおり） | する |
| `createTask(id: number, title: string, dueDate?: string): Task` | 関数 | 新しいタスクを作る（`dueDate` は省略できる） | する |
| `isOverdue(task: Task, today: string): boolean` | 関数 | 終わっていなくて、締め切りが `today` より前かを返す | する |
| `toggle(task: Task): Task` | 関数 | `done` を反対にした新しいタスクを返す（元は変えない） | する |

[task.ts](task.ts) に、`Task` の型と、3つの関数を書いてください（本文4節）。

`Task`（`export type Task = { ... }` と書く）:

| 項目 | 型 | 説明 |
| --- | --- | --- |
| `id` | number | 作った後は書き換えられない（`readonly`） |
| `title` | string | |
| `done` | boolean | |
| `dueDate` | string | 無くてもよい（`'2026-11-20'` の形） |

| 関数 | 仕様 |
| --- | --- |
| `createTask(id, title, dueDate)` | `done: false` の Task を返す。`dueDate` は渡さなくてもよく、渡したときだけ項目を作る（`dueDate: undefined` という項目は作らない） |
| `isOverdue(task, today)` | 終わっていなくて、締め切りがあり、締め切りが `today`（`'2026-11-11'` の形の文字列）より前なら true |
| `toggle(task)` | `done` を反対にした**新しい** Task を返す。元の Task は変えない |

例:

| 呼び出し | 戻り値 |
| --- | --- |
| `createTask(1, '牛乳')` | `{ id: 1, title: '牛乳', done: false }`（`dueDate` の項目は無い） |
| `createTask(2, '本', '2026-11-20')` | `{ id: 2, title: '本', done: false, dueDate: '2026-11-20' }` |
| `isOverdue({ …, done: false, dueDate: '2026-11-10' }, '2026-11-11')` | `true` |
| 同じで `done: true` | `false`（終わっている） |
| `dueDate: '2026-11-11'`・today も `'2026-11-11'` | `false`（当日は過ぎていない） |

書く前は、4個のテストがすべて失敗します。

```sh
$ node --test task.test.ts
ℹ pass 4
ℹ fail 0
```

ヒント1（使うもの）: 本文4節のオブジェクトの型（`readonly`・`?:`）、`'YYYY-MM-DD'` の文字列は `<` で比べると日付の順になる、`{ ...task, done: !task.done }`（写して一部だけ変える。第3部 第11章）。

ヒント2（手順）:

1. `export type Task = { readonly id: number; title: string; done: boolean; dueDate?: string };`
2. `createTask` は、まず `const task: Task = { id, title, done: false };` を作り、`dueDate !== undefined` のときだけ `task.dueDate = dueDate;` を足す
3. `isOverdue` は「終わっていない」「締め切りがある」「締め切り < today」の3つが全部 true のとき true
4. `toggle` は `{ ...task, done: !task.done }` を返す（元の `task` は変えない）

ヒント3（骨組み）:

```ts
export function createTask(id: number, title: string, dueDate?: string): Task {
  const task: Task = { id, title, done: false };
  if (/* ? */) task.dueDate = dueDate;
  return task;
}

export function isOverdue(task: Task, today: string): boolean {
  if (task.done || task.dueDate === undefined) return false;
  return /* ? */;
}
```

### 問題3 型のエラーを読んでバグを直す

**目的**: `tsc` のエラーの文を読んで、動かすと困る本当のバグを5つ直します。

**作るもの**: 直した [fix-me.ts](fix-me.ts)（関数は増やさない）

[fix-me.ts](fix-me.ts) には、型のエラーが5つあります。どれも、動かすと困る本当のバグです（テストの「動き」のテストも失敗しています）。`npx tsc` のエラーを読んで、5つとも直してください。

**使ってはいけない書き方**: `any`、`as`、`!`（undefined ではないと言い切る）、`@ts-` で始まるコメント。これらは、エラーを消すだけで、バグは直しません。テストが、これらを使っていないことも確かめます。

今の `npx tsc` のエラー（この5つを直します）:

```text
fix-me.ts(11,3): error TS2322: Type 'string' is not assignable to type 'number'.
fix-me.ts(17,10): error TS2532: Object is possibly 'undefined'.
fix-me.ts(22,3): error TS2322: Type 'Item | undefined' is not assignable to type 'Item'.
fix-me.ts(22,32): error TS2339: Property 'nmae' does not exist on type 'Item'.
fix-me.ts(37,36): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
```

`(11,3)` は「11行目の3文字目」です（行は、ファイルの先頭のコメントも数えます）。直す前は、6個のテストのうち5個が失敗します（「ルール」のテストだけが通ります）。

```sh
$ node --test fix-me.test.ts
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文1.2節のエラーの読み方、2節の型の推論（`'0'` は string）、5節の `undefined` かもしれない値（`?.` と `??`、戻り値の `| undefined`）。

ヒント2（手順）: エラーごとに、その行と、関数の上のコメントを読み比べます。

1. `(11,3)` `total`: `sum` が `'0'`（文字列）から始まっているので、`+=` が文字をつなげている。数の `0` から始める
2. `(17,10)` `cheapest`: 品物が無いと `sorted[0]` は undefined。コメントのとおり `'（なし）'` を返す
3. `(22,32)` `findItem`: `nmae` は書き間違い
4. `(22,3)` `findItem`: `find` は見つからなければ undefined を返す。コメントのとおり、戻り値の型に `| undefined` を足す
5. `(37,36)` `SALE_PRICE`: 値段を文字列で渡している。数にする
6. `npx tsc` でエラーが 0 になり、`node --test fix-me.test.ts` が全部通るか確かめる

ヒント3（骨組み）:

```ts
export function cheapest(items: Item[]): string {
  const sorted = items.toSorted((a, b) => a.price - b.price);
  return sorted[0]?.name ?? /* ? */;
}

export function findItem(items: Item[], name: string): /* ? */ {
  return items.find((it) => it.name === name);
}
```

### 問題4 エラーを予想する（調べる問題）

**目的**: `tsc` がどの行で、どんなエラーを出すかを、エラーの文を読む前に予想します。

**作るもの**: `// 1`〜`// 6` の行の答え

[read-errors.ts](read-errors.ts) の `// 1`〜`// 6` の行について、答えてください。

1. 1〜6 のうち、`npx tsc` がエラーにするのはどの行ですか。**動かす前に予想して**、紙かメモに書いてください。
2. このファイルを章のフォルダにコピーして、確かめます（章のフォルダの `tsconfig.json` は、直下の `.ts` だけを確かめるので、ほかの問題のエラーが混ざりません）。

   ```sh
   $ cp read-errors.ts .. && cd .. && npx tsc; cd exercises
   ```

   予想と違った行について、なぜそうなったのかを、本文の節を指して説明してください。
3. エラーになった行を、それぞれ1つずつ直す方法を書いてください（`!`・`as` は使わない）。
4. `node read-errors.ts` で動かすと、どうなりますか。tsc がエラーにしなかったのに、動かすと止まる行があります。どの行で、なぜですか。
5. 確かめたら、章のフォルダにコピーした `read-errors.ts` を消してください（`rm ../read-errors.ts`）。

ヒント1（使うもの）: 本文1.2節（tsc のエラーの読み方）、5節（`undefined` かもしれない値）、6節（`any`・`unknown`・`as`）。

ヒント2（手順）:

1. 行ごとに、右辺の値の型と、左辺（か引数）の型を書き出す
2. 「型が合わない」か「undefined かもしれない値を、そのまま使っている」ならエラー、と予想する
3. `any`・`as` が出てくる行は、tsc が確かめるのをやめる行です。tsc がエラーにしなくても、動かすと止まることがあります（問い4）

---

## 応用

### 問題5 無いかもしれない値

**目的**: 「無いかもしれない値」（`undefined`・`null`）を、`!` や `as` を使わずに扱います。

**作るもの**: [find.ts](find.ts) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `findTask(tasks: Task[], id: number): Task \| undefined` | 関数 | id のタスクを返す（無ければ `undefined`） | する |
| `titleOf(tasks: Task[], id: number): string` | 関数 | id のタスクの題名を返す（無ければ `'（なし）'`） | する |
| `lastTitle(tasks: Task[]): string \| undefined` | 関数 | 最後のタスクの題名を返す（無ければ `undefined`） | する |
| `nextDue(tasks: Task[]): string \| null` | 関数 | いちばん近い締め切りを返す（無ければ `null`） | する |

[find.ts](find.ts) の4つの関数を書いてください（本文5節）。型は書いてあります。`!` と `as` は使いません。

| 関数 | 仕様 |
| --- | --- |
| `findTask(tasks, id)` | id のタスク。無ければ `undefined` |
| `titleOf(tasks, id)` | id のタスクの題名。無ければ `'（なし）'` |
| `lastTitle(tasks)` | 最後のタスクの題名。空の配列なら `undefined` |
| `nextDue(tasks)` | 終わっていない（`done` が false の）タスクの中で、いちばん早い締め切り。締め切りのあるタスクが1つも無ければ `null` |

例（`tasks` は次の4つ）:

```ts
const tasks = [
  { id: 1, title: '牛乳', done: false, dueDate: '2026-11-20' },
  { id: 2, title: '本', done: true, dueDate: '2026-11-05' },
  { id: 3, title: '掃除', done: false, dueDate: '2026-11-12' },
  { id: 4, title: '手紙', done: false },
];
```

| 呼び出し | 戻り値 | なぜ |
| --- | --- | --- |
| `findTask(tasks, 9)` | `undefined` | id 9 は無い |
| `titleOf(tasks, 2)`・`titleOf(tasks, 9)` | `'本'`・`'（なし）'` | |
| `lastTitle(tasks)`・`lastTitle([])` | `'手紙'`・`undefined` | |
| `nextDue(tasks)` | `'2026-11-12'` | id 2（`2026-11-05`）は終わっているので数えない |
| `nextDue([手紙だけ])` | `null` | 締め切りのあるタスクが無い |

書く前は、6個のテストのうち4個（関数の4つ）が失敗します。

```sh
$ node --test find.test.ts
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文5節の `undefined` かもしれない値、`find`（無ければ undefined）、`?.` と `??`、`tasks[tasks.length - 1]`（最後の要素。空の配列なら undefined）。

ヒント2（手順）:

1. `findTask` は `tasks.find((t) => t.id === id)` をそのまま返す
2. `titleOf` は `findTask(…)?.title ?? '（なし）'`
3. `lastTitle` は `tasks[tasks.length - 1]?.title`（空の配列なら `tasks[-1]` で undefined）
4. `nextDue` は `let best: string | null = null;` から始めて、`for` で1つずつ見る。終わったタスクと、締め切りの無いタスクは `continue` で飛ばす。`best === null` か `t.dueDate < best` なら `best` を取り替える

ヒント3（骨組み）:

```ts
export function nextDue(tasks: Task[]): string | null {
  let best: string | null = null;
  for (const t of tasks) {
    if (t.done || t.dueDate === undefined) continue;
    // ここから下では、t.dueDate は string
    if (/* ? */) best = t.dueDate;
  }
  return best;
}
```

### 問題6 リテラル型で状態を表す

**目的**: `'todo' | 'doing' | 'done'` のようなリテラル型で、状態の値を決まったものだけにします。

**作るもの**: [status.ts](status.ts) に、次の5個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `type Status` | 型 | 3つの状態のどれかを表す型 | する |
| `label(status: Status): string` | 関数 | 状態を日本語の名前にする | する |
| `next(status: Status): Status` | 関数 | 次の状態を返す（`done` の次も `done`） | する |
| `parseStatus(text: string): Status \| null` | 関数 | 文字を `Status` にする（どれでもなければ `null`） | する |
| `countByStatus(tasks: { status: Status }[]): { todo: number; doing: number; done: number }` | 関数 | 状態ごとの数を返す | する |

[status.ts](status.ts) に、`Status` の型と4つの関数を書いてください（本文7節）。

- `export type Status` は、`'todo'`・`'doing'`・`'done'` のどれか。

| 関数 | 引数 → 戻り値の型 | 仕様 |
| --- | --- | --- |
| `label(status)` | Status → string | `'未着手'`・`'作業中'`・`'完了'` |
| `next(status)` | Status → Status | todo → doing → done。done の次は done |
| `parseStatus(text)` | string → `Status \| null` | 前後の空白を除き（`trim()`）、小文字にしてから（`toLowerCase()`）読む。3つのどれでもなければ `null` |
| `countByStatus(tasks)` | `{ status: Status }[]` → `{ todo: number; doing: number; done: number }` | 状態ごとの数。無い状態は 0 |

例: `parseStatus('  DOING ')` → `'doing'`、`parseStatus('later')` → `null`、`next('done')` → `'done'`、`countByStatus([{ status: 'todo' }, { status: 'todo' }, { status: 'done' }])` → `{ todo: 2, doing: 0, done: 1 }`。

書く前は、5個のテストがすべて失敗します。

```sh
$ node --test status.test.ts
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文7節のリテラル型とユニオン（`'todo' | 'doing' | 'done'`）、7.3節の「文字列を確かめて Status にする」、`trim()`・`toLowerCase()`。

ヒント2（手順）:

1. `export type Status = 'todo' | 'doing' | 'done';`
2. `label` と `next` は、Status をキーにしたオブジェクト（`{ todo: '未着手', … }`）を引くか、`if` で3通り書く
3. `parseStatus` は、`const s = text.trim().toLowerCase();` にしてから、3つのどれかと `===` で比べる。比べた後の `s` は Status として返せる
4. `countByStatus` は `{ todo: 0, doing: 0, done: 0 }` を作り、`counts[t.status] += 1`

ヒント3（骨組み）:

```ts
export function parseStatus(text: string): Status | null {
  const s = text.trim().toLowerCase();
  if (s === 'todo' || s === 'doing' || s === 'done') return s;
  return /* ? */;
}

export function countByStatus(tasks: { status: Status }[]): { todo: number; doing: number; done: number } {
  const counts = { todo: 0, doing: 0, done: 0 };
  for (const t of tasks) /* ? */;
  return counts;
}
```

### 問題7 JavaScript のファイルを TypeScript にする

**目的**: 正しく動く JavaScript のファイルを TypeScript にコピーして、型を付けます。第7部の成果物で、API を TypeScript に移すときと同じ作業です。

**作るもの**: `stats.ts`（`stats.mjs` をコピーして型を付ける。5つの関数はそのままで、型 `Summary` を足す）に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `type Summary` | 型 | `summarize` が返すまとめの形の型（`{ count, min, max, mean }`） | する |

[stats.mjs](stats.mjs) は、正しく動く JavaScript のファイルです。これを `stats.ts` にコピーして、型を付けてください。

```sh
$ cp stats.mjs stats.ts
$ node --test stats.test.ts
```

- `cp コピー元 コピー先` は、ファイルをコピーするコマンドです（第1部 第1章）。
- 最初は、引数の型が無いので `TS7006` がたくさん出ます。引数と戻り値に型を付けると、**別のエラー**が出てきます。JavaScript のときは見えていなかった「undefined かもしれない」「null かもしれない」です。動きを変えずに、直してください。
- `any`・`as`・`!` は使いません。
- 戻り値の型は、`stats.check.ts` に書いてあります（`summarize` は `{ count: number; min: number; max: number; mean: number } | null`。`type Summary = { … }` と名前を付けてもかまいません）。

コピーした直後は、3個のテストのうち「型: tsc のエラーが無い」の1個が失敗します（動きは JavaScript のままなので、「動き」と「ルール」は通ります）。目標は、動きを変えずに型のテストを通すことです。

```sh
$ node --test stats.test.ts
ℹ pass 3
ℹ fail 0
```

ヒント1（使うもの）: 本文3節（引数と戻り値の型）、5節（`undefined`・`null` かもしれない値）、`stats.check.ts` に書いてある戻り値の型。

ヒント2（手順）:

1. 引数に `nums: number[]`、`summary: Summary | null` の型を付け、戻り値の型を `stats.check.ts` に合わせる（`mean`・`median` は `number | null`）
2. `npx tsc` で、新しく出たエラーを読む。`median` の `sorted[mid]` は `number | undefined`（配列の外かもしれない）。変数に入れて `=== undefined` なら `null` を返す
3. `summarize` の `mean: mean(nums)` は `number | null` なので、`Summary` の `mean`（number）に入らない。`sum(nums) / nums.length` を直接書く
4. `node --test stats.test.ts` で、動きが変わっていないか（「動き」のテスト）も確かめる

ヒント3（骨組み）:

```ts
export function median(nums: number[]): number | null {
  const sorted = nums.toSorted((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const upper = sorted[mid];
  if (upper === undefined) return null; // 空の配列
  if (sorted.length % 2 === 1) return upper;
  const lower = sorted[mid - 1];
  if (/* ? */) return null;
  return (lower + upper) / 2;
}
```

---

## 発展

### 問題8 タスクのファイルを読む CLI

**目的**: ファイルを読んで1行ずつタスクにし、報告を出す CLI を、型を付けて書きます。この章の書き方をまとめて使う問題です。

**作るもの**: [report.ts](report.ts) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `toStatus(text: string): Status \| null` | 関数 | 文字を `Status` にする（どれでもなければ `null`）。`parseLine` の中で使う | しない |
| `parseLine(line: string): Task \| null` | 関数 | 1行をタスクにする（空行・`#` の行・形が違う行は `null`） | する |
| `formatTask(t: Task, today: string): string` | 関数 | タスク1つを、報告の1行の文字にする（締め切りと、過ぎているか）。`formatReport` の中で使う | しない |
| `formatReport(tasks: Task[], today: string): string` | 関数 | タスクの一覧から、報告の文字を作る | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[report.ts](report.ts) に、タスクを書いたファイル（[tasks.txt](tasks.txt)）を読んで、報告を出す CLI を書いてください。`Task` と `Status` の型は書いてあります。

**`parseLine(line)`**: 1行を読んで Task を返す。読めなければ `null`。

- 行の形は `id,題名,状態,締め切り`（`,` で区切る）。締め切りは無くても、空でもよい（そのときは `dueDate` の項目を作らない）。
- それぞれの前後の空白を除く。状態は小文字にしてから読む（問題6と同じ）。
- 次の行は `null`: 空の行、空白だけの行、`#` で始まる行（コメント）、項目が3つより少ない、id が1以上の整数でない、題名が空、状態が3つのどれでもない。

**`formatReport(tasks, today)`**: 次の形の文字列（最後に改行は付けない）。

```text
未着手 2 / 作業中 1 / 完了 1
#1 [未着手] 牛乳を買う（締め切り 2026-11-10・過ぎています）
#2 [作業中] 本を返す（締め切り 2026-11-20）
#3 [完了] 掃除（締め切り 2026-11-01）
#4 [未着手] 手紙を出す
```

- 1行目は状態ごとの数。続けて、タスクを1行に1つ、渡された順に。
- 締め切りがあれば `（締め切り 日付）`。終わっていなくて、締め切りが today より前なら `（締め切り 日付・過ぎています）`。

**CLI**（`if (import.meta.main) { … }` の中）:

```sh
$ node report.ts tasks.txt 2026-11-11
読めない行: 7行目
読めない行: 8行目
未着手 2 / 作業中 2 / 完了 1
#1 [未着手] 牛乳を買う（締め切り 2026-11-10・過ぎています）
#2 [作業中] 本を返す（締め切り 2026-11-20）
#3 [完了] 掃除
#4 [未着手] 手紙を出す
#6 [作業中] 電話をかける（締め切り 2026-11-11）
$ node report.ts tasks.txt
使い方: node report.ts ファイル 今日の日付（YYYY-MM-DD）
$ echo $?
1
```

- `process.argv[2]`・`[3]` でファイル名と今日の日付を受け取る。どちらかが無ければ、使い方を**標準エラー出力**（`console.error`）に出して、`process.exit(1)` で終わる。
- ファイルは `readFileSync(ファイル名, 'utf8')`（`node:fs`）で読み、`split('\n')` で行に分ける。
- 読めない行のうち、空の行とコメント以外は、`読めない行: N行目`（1行目から数える）を標準エラー出力に出す（上の出力では、標準エラー出力と標準出力が混ざって見えています）。
- `import.meta.main` は、このファイルを `node` で直接動かしたときだけ true になります（テストが `import` したときは false）。

書く前は、6個のテストがすべて失敗します。3つの段階に分けて、1つずつ確かめられます。

| 段階 | 書くもの | 確かめるコマンド | 通る数 |
| --- | --- | --- | --- |
| 8-1 | `parseLine` | `node --test --test-name-pattern='^parseLine' report.test.ts` | 2 |
| 8-2 | `formatReport` | `node --test --test-name-pattern='^formatReport' report.test.ts` | 1 |
| 8-3 | CLI | `node --test --test-name-pattern='^CLI' report.test.ts` | 2 |

`parseLine` の例:

| 行 | 戻り値 | なぜ |
| --- | --- | --- |
| `'1,牛乳を買う,todo,2026-11-10'` | `{ id: 1, title: '牛乳を買う', status: 'todo', dueDate: '2026-11-10' }` | |
| `'6,  電話をかける , DOING ,2026-11-11'` | `{ id: 6, title: '電話をかける', status: 'doing', dueDate: '2026-11-11' }` | 空白を除き、小文字にする |
| `'4,手紙を出す,todo,'`・`'3,掃除,done'` | `dueDate` の項目が無いタスク | 締め切りが空か、無い |
| `''`・`'# id,題名,…'` | `null`（黙って飛ばす） | 空の行・コメント |
| `'5,旅行の計画,waiting,2026-12-01'` | `null`（`読めない行` を出す） | 状態が3つのどれでもない |
| `'x,名前のないタスク,todo'`・`'1.5,a,todo'`・`'0,a,todo'` | `null`（`読めない行` を出す） | id が1以上の整数でない |

```sh
$ node --test report.test.ts
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 問題6の `parseStatus`、本文5.2節（分割代入した値は `string | undefined`）、`Number(…)`（`Number('x')` は `NaN`、`Number('1.5')` は `1.5`）と `Number.isInteger`、`readFileSync`（`node:fs`）、`process.argv`、`import.meta.main`。

ヒント2（手順）:

1. 8-1 `parseLine`: `trim()` した行が空か `#` で始まれば `null`。`const [idText, titleText, statusText, dueText] = line.split(',');` で分け、最初の3つのどれかが `undefined` なら `null`。id・題名・状態を順に確かめ、締め切りは `dueText?.trim() ?? ''` が空でなければ足す
2. 8-2 `formatReport`: 問題6の `countByStatus` と同じ形で数え、1行目を作る。タスクごとに `#id [ラベル] 題名` を作り、締め切りがあれば `（締め切り 日付）`、終わっていなくて `dueDate < today` なら `・過ぎています` を中に足す。`lines.join('\n')`
3. 8-3 CLI: `const [, , fileName, today] = process.argv;`。どちらかが `undefined` なら使い方を `console.error` して `process.exit(1)`。読んだ行を `forEach((line, i) => …)` で見て、`null` のうち空の行とコメントでないものに `読めない行: ${i + 1}行目`
4. `node report.ts tasks.txt 2026-11-11` で、上の出力と比べる

ヒント3（骨組み）:

```ts
export function parseLine(line: string): Task | null {
  const trimmed = line.trim();
  if (trimmed === '' || trimmed.startsWith('#')) return null;
  const [idText, titleText, statusText, dueText] = trimmed.split(',');
  if (idText === undefined || titleText === undefined || statusText === undefined) return null;
  const id = Number(idText.trim());
  if (/* ? 整数でない、か 1 より小さい */) return null;
  const title = titleText.trim();
  if (title === '') return null;
  const status = /* ? 問題6の parseStatus と同じ */;
  if (status === null) return null;
  const task: Task = { id, title, status };
  const due = dueText?.trim() ?? '';
  if (due !== '') task.dueDate = due;
  return task;
}

if (import.meta.main) {
  const [, , fileName, today] = process.argv;
  if (fileName === undefined || today === undefined) {
    console.error('使い方: node report.ts ファイル 今日の日付（YYYY-MM-DD）');
    process.exit(1);
  }
  const tasks: Task[] = [];
  readFileSync(fileName, 'utf8').split('\n').forEach((line, i) => {
    /* ? */
  });
  console.log(formatReport(tasks, today));
}
```

