# 第36章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part07/ch36-ts-types/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | 値の種類で絞り込む | [describe.ts](describe.ts)、[describe.test.ts](describe.test.ts) | 1 |
| 2 | 基本 | タスクのイベント | [events.ts](events.ts)、[events.test.ts](events.test.ts) | 2 |
| 3 | 基本 | ジェネリクスの関数 | [generics.ts](generics.ts)、[generics.test.ts](generics.test.ts) | 4 |
| 4 | 基本 | 推論された型を予想する（調べる問題） | [predict.ts](predict.ts) | 第35章 2・7節、4・7節 |
| 5 | 応用 | Task から型を作る | [task-types.ts](task-types.ts)、[task-types.test.ts](task-types.test.ts) | 5 |
| 6 | 応用 | 型ガード | [guards.ts](guards.ts)、[guards.test.ts](guards.test.ts) | 3 |
| 7 | 応用 | Result 型 | [result.ts](result.ts)、[result.test.ts](result.test.ts) | 6 |
| 8 | 発展 | 型の付いたイベントエミッタ | [emitter.ts](emitter.ts)、[emitter.test.ts](emitter.test.ts) | 4, 5 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

第35章と同じです。問題4以外は、`○○.ts` を書き、`node --test ○○.test.ts` ですべてのテストが通れば完成です。「型: tsc のエラーが無い」のテストは、`○○.ts` と `○○.check.ts`（型の要件。本文9節の書き方も使う）を tsc で確かめます。

この章の問題は、どれも `as` と `any` を使わずに書きます（テストが確かめます）。型を正しく書けば、要りません。

---

## 基本

### 問題1 値の種類で絞り込む

**目的**: いくつもの型のどれかを受け取る値を、`typeof`・`instanceof`・`Array.isArray` で絞り込んでから使います。

**作るもの**: [describe.ts](describe.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `describe(value: string \| number \| boolean \| string[] \| Date \| null \| undefined): string` | 関数 | 値の種類に合わせた説明の文字を返す | する |

[describe.ts](describe.ts) の `describe(value)` を書いてください（本文1節）。引数の型は書いてあります。

| value | 戻り値の例 |
| --- | --- |
| `null`・`undefined` | `'（なし）'` |
| 文字列 | `'文字列「ねこ」（2文字）'` |
| 整数 | `'整数 42'` |
| 整数でない数 | `'小数 0.5'` |
| `true`・`false` | `'はい'`・`'いいえ'` |
| 配列 | `'2個: 家, 急ぎ'`（`', '` でつなぐ）。空なら `'0個'` |
| `Date` | `'日付 2026-11-11'`（`toISOString()` の最初の10文字） |

書く前は、5個のテストのうち3個が失敗します（「型」と「ルール」のテストは、書く前から通ります）。

```sh
$ node --test describe.test.ts
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文1節の `typeof`・`Array.isArray`・`instanceof` で絞り込む書き方、`Number.isInteger`、`join(', ')`、`toISOString().slice(0, 10)`。

ヒント2（手順）:

1. 最初に `value === null || value === undefined` を確かめる（`if (!value)` は `false`・`0`・`''` も入ってしまう。本文1.1節の表の最後の行）
2. `typeof value === 'string'`・`'number'`・`'boolean'` の順に確かめる。それぞれの `if` の中では、value がその型になっている
3. 残りは配列か Date。`Array.isArray(value)` で配列を確かめる。最後に残るのは Date だけなので、そのまま `toISOString()` が使える

ヒント3（骨組み）:

```ts
export function describe(value: string | number | boolean | string[] | Date | null | undefined): string {
  if (value === null || value === undefined) return '（なし）';
  if (typeof value === 'string') return `文字列「${value}」（${value.length}文字）`;
  if (typeof value === 'number') return /* ? 整数か小数か */;
  if (typeof value === 'boolean') return value ? 'はい' : 'いいえ';
  if (Array.isArray(value)) return /* ? 空なら '0個' */;
  return `日付 ${value.toISOString().slice(0, 10)}`;
}
```

### 問題2 タスクのイベント

**目的**: 判別できるユニオン（`type` の項目で種類が分かる型）で、イベントの種類ごとの処理を、漏れなく書きます。

**作るもの**: [events.ts](events.ts)（`TaskEvent` の型と `assertNever` はひな形にある）に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `eventText(e: TaskEvent): string` | 関数 | イベントの説明の文字を返す | する |
| `applyEvent(tasks: Task[], e: TaskEvent): Task[]` | 関数 | イベントを当てた、新しいタスクの配列を返す（元は変えない） | する |

[events.ts](events.ts) の2つの関数を書いてください（本文2節）。`TaskEvent` の型と `assertNever` は書いてあります。

| 関数 | 仕様 |
| --- | --- |
| `eventText(e)` | created → `'#3 を作りました: 掃除'`、renamed → `'#1 の題名を「豆乳を買う」にしました'`、completed → `'#2 を完了にしました'`、deleted → `'#2 を消しました'` |
| `applyEvent(tasks, e)` | イベントを当てた**新しい**配列を返す。created は最後に足す、renamed は題名を変える、completed は done を true に、deleted は除く。無い id なら何も変えない。元の配列とタスクは変えない |

- どちらも `switch (e.type)` で書き、`default:` で `return assertNever(e);` を呼んでください（テストが確かめます）。
- 型を無視して `{ type: 'archived' }` が渡されたら、`assertNever` が投げる Error になります。

例（`tasks` は `[{ id: 1, title: '牛乳を買う', done: false }, { id: 2, title: '本を返す', done: false }]`）:

| イベント `e` | `applyEvent(tasks, e)` の結果 |
| --- | --- |
| `{ type: 'renamed', id: 1, title: '豆乳を買う' }` | id 1 の題名だけが `'豆乳を買う'` の、新しい配列 |
| `{ type: 'completed', id: 2 }` | id 2 の `done` だけが `true` |
| `{ type: 'deleted', id: 2 }` | id 1 だけの配列 |
| `{ type: 'deleted', id: 9 }` | 中身は同じ（無い id なので何も変えない） |

書く前は、5個のテストのうち4個が失敗します。

```sh
$ node --test events.test.ts
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文2節の判別できるユニオンと `switch (e.type)`、`never` と `assertNever`、`[...tasks, x]`・`map`・`filter`、`{ ...t, title: e.title }`。

ヒント2（手順）:

1. `eventText` は `switch (e.type)` の `case` ごとにテンプレート文字列を返す。`case 'created':` の中では `e.task` が、`case 'renamed':` の中では `e.id`・`e.title` が使える
2. `applyEvent` は、created → `[...tasks, e.task]`、renamed・completed → `map` の中で id が同じものだけ写して変える、deleted → `filter`
3. どちらも `default: return assertNever(e);`。4つの `case` を全部書けば、`default` の中の `e` は `never` になり、tsc のエラーが出ない

ヒント3（骨組み）:

```ts
export function applyEvent(tasks: Task[], e: TaskEvent): Task[] {
  switch (e.type) {
    case 'created':
      return [...tasks, e.task];
    case 'renamed':
      return tasks.map((t) => (t.id === e.id ? { ...t, title: e.title } : t));
    case 'completed':
      return /* ? */;
    case 'deleted':
      return /* ? */;
    default:
      return assertNever(e);
  }
}
```

### 問題3 ジェネリクスの関数

**目的**: ジェネリクスで、どんな型の配列にも使える関数を、型を自分で書いて作ります。

**作るもの**: [generics.ts](generics.ts) に、次の5個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `last<T>(items: T[]): T \| undefined` | 関数 | 最後の要素を返す（無ければ `undefined`） | する |
| `pluck<T, K extends keyof T>(items: T[], key: K): T[K][]` | 関数 | 各要素の `key` の値の配列を返す | する |
| `groupBy<T>(items: T[], keyOf: (item: T) => string): Map<string, T[]>` | 関数 | `keyOf` の結果ごとにまとめた Map を返す | する |
| `indexBy<T, K extends keyof T>(items: T[], key: K): Map<T[K], T>` | 関数 | `key` の値から要素を引ける Map を返す | する |
| `chunk<T>(items: T[], size: number): T[][]` | 関数 | `size` 個ずつに分けた配列を返す（`size` が正の整数でなければ `RangeError`） | する |

[generics.ts](generics.ts) に、5つの関数を書いてください（本文4節）。**引数と戻り値の型も自分で書きます**。どんな型の配列にも使えるように、ジェネリクスにします。

| 関数 | 仕様 | 呼んだときの戻り値の型（`Task` の配列 `tasks` の場合） |
| --- | --- | --- |
| `last(items)` | 最後の要素。空なら undefined | `last(tasks)` → `Task \| undefined` |
| `pluck(items, key)` | 各要素の key の値の配列 | `pluck(tasks, 'title')` → `string[]` |
| `groupBy(items, keyOf)` | `keyOf(要素)`（文字列を返す関数）の結果ごとに分けた `Map`。キーの順は最初に出てきた順 | `groupBy(tasks, (t) => t.status)` → `Map<string, Task[]>` |
| `indexBy(items, key)` | key の値から要素を引く `Map`。同じ値があれば後のもの | `indexBy(tasks, 'id')` → `Map<number, Task>` |
| `chunk(items, size)` | size 個ずつに分けた配列の配列。size が1以上の整数でなければ `RangeError` を投げる | `chunk(['a', 'b', 'c'], 2)` → `string[][]` |

例（動きの例。`tasks` の型を気にしなければ、JavaScript と同じです）:

| 呼び出し | 戻り値 |
| --- | --- |
| `last([1, 2, 3])`・`last([])` | `3`・`undefined` |
| `pluck([{ id: 1, title: 'a' }, { id: 2, title: 'b' }], 'title')` | `['a', 'b']` |
| `groupBy(['ant', 'bee', 'ape'], (w) => w[0] ?? '')` | `Map { 'a' => ['ant', 'ape'], 'b' => ['bee'] }` |
| `indexBy([{ id: 1, v: 'x' }, { id: 1, v: 'y' }], 'id')` | `Map { 1 => { id: 1, v: 'y' } }`（後のもの） |
| `chunk(['a', 'b', 'c'], 2)`・`chunk([1], 0)` | `[['a', 'b'], ['c']]`・`RangeError` |

書く前は、7個のテストのうち6個が失敗します。

```sh
$ node --test generics.test.ts
ℹ pass 7
ℹ fail 0
```

ヒント1（使うもの）: 本文4節のジェネリクス（`<T>`）、4.1節の `pluck` の `<T, K extends keyof T>` と戻り値の `T[K][]`、`new Map<string, T[]>()`、`map.get(key)` の型は `T[] | undefined`、`slice`、`throw new RangeError('…')`（範囲の外の値を受け取ったことを表すエラー。第3部 第12章）。

ヒント2（手順）:

1. `last<T>(items: T[]): T | undefined` は `items[items.length - 1]`
2. `pluck` は4.1節と同じ形。`indexBy` も `<T, K extends keyof T>` で、戻り値は `Map<T[K], T>`
3. `groupBy` は、`get` で取って `undefined` なら `set(key, [item])`、あれば `push`
4. `chunk` は、先に size を確かめて `RangeError`。`for (let i = 0; i < items.length; i += size)` で `items.slice(i, i + size)` を集める

ヒント3（骨組み）:

```ts
export function groupBy<T>(items: T[], keyOf: (item: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    const group = groups.get(key); // T[] | undefined
    if (group === undefined) groups.set(key, [item]);
    else /* ? */;
  }
  return groups;
}

export function indexBy<T, K extends keyof T>(items: T[], key: K): Map<T[K], T> {
  const index = new Map<T[K], T>();
  for (const item of items) /* ? */;
  return index;
}
```

### 問題4 推論された型を予想する（調べる問題）

**目的**: `tsc` が推論する型を、エディタで見る前に予想します。

**作るもの**: 問いの答え（予想と、確かめた結果）

[predict.ts](predict.ts) を読んで、答えてください。

1. 変数 a〜h の型を、**予想して**書いてください（例: `string[]`、`'todo' | null`）。
2. VS Code で `~/dev/part07` を開き、[predict.ts](predict.ts) の変数にマウスを乗せて、本当の型を確かめてください（エディタが使えなければ、`const x: number = a;` のように、わざと違う型に入れて `npx tsc` のエラーを読む方法もあります）。予想と違ったものは、なぜそうなるのかを、本文の節を指して説明してください。
3. `setStatus(c)` の行は、`npx tsc` でエラーになります（このフォルダで `npx tsc` を動かすと、ほかの問題のエラーと一緒に出ます）。なぜエラーになるのかを説明し、`c` の宣言の行を変えて直す方法を、**3つ**書いてください（`as Status` 以外で）。

ヒント1（使うもの）: 第35章 2節（推論）・7節（リテラル型、`as const`）、本文4節・7節。

ヒント2（手順）:

1. `const` と `let` で、推論される型が変わるか（`e` と `d`）を考える
2. オブジェクトの項目（`c.status`）は、後で書き換えられるので、どちらの型になるかを考える
3. 問3は、`c.status` の型と `Status` を比べる。直し方は「`c` に型を書く」「`as const` を付ける」「`satisfies`（本文7節）を使う」などの方向で考える

---

## 応用

### 問題5 Task から型を作る

**目的**: ユーティリティ型（`Omit`・`Partial`・`Pick`・`Record`）で、`Task` から新しい型を作ります。型を書き写さずに、元の型から作ると、`Task` が変わったときに一緒に変わります。

**作るもの**: [task-types.ts](task-types.ts) に、次の7個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `type NewTask` | 型 | サーバが付ける4つの項目を除いた、作るときの入力の型 | する |
| `type TaskPatch` | 型 | 変えられる4つの項目を、どれも省略できるようにした型 | する |
| `type TaskSummary` | 型 | `id`・`title`・`status` だけの型 | する |
| `type StatusCounts` | 型 | 状態ごとの数の型 | する |
| `applyPatch(task: Task, patch: TaskPatch, now: string): Task` | 関数 | `patch` を当てて、`updatedAt` を変えた新しいタスクを返す | する |
| `toSummary(task: Task): TaskSummary` | 関数 | タスクから `TaskSummary` を作る（ほかの項目は付けない） | する |
| `countStatuses(tasks: Task[]): StatusCounts` | 関数 | 状態ごとの数を返す | する |

[task-types.ts](task-types.ts) に、`Task` から4つの型を作り、3つの関数を書いてください（本文5節）。

| 型（`export type`） | 中身 | 作り方 |
| --- | --- | --- |
| `NewTask` | title・status・dueDate・tags | `Omit` か `Pick` |
| `TaskPatch` | NewTask の4つが、どれも無くてよい | `Partial` |
| `TaskSummary` | id・title・status | `Pick` |
| `StatusCounts` | todo・doing・done の数 | `Record` |

| 関数 | 仕様 |
| --- | --- |
| `applyPatch(task, patch, now)` | patch の項目だけ変えた**新しい** Task。`updatedAt` を now（文字列）に、`version` を 1 増やす。patch の値が `undefined` の項目は無視する（`null` は「締め切りを消す」なので使う） |
| `toSummary(task)` | id・title・status の3つだけを持つオブジェクト |
| `countStatuses(tasks)` | 状態ごとの数 |

例（`task` は `title: '牛乳を買う'`・`dueDate: '2026-11-20'`・`version: 1`・`updatedAt: '2026-11-01T00:00:00.000Z'`）:

| `applyPatch(task, patch, '2026-11-11T09:00:00.000Z')` の patch | 結果 |
| --- | --- |
| `{ title: '豆乳を買う' }` | 題名だけ変わり、`updatedAt` は `'2026-11-11T09:00:00.000Z'`、`version` は 2 |
| `{ title: undefined }` | 題名は `'牛乳を買う'` のまま（`updatedAt`・`version` は変わる） |
| `{ dueDate: null }` | `dueDate` が `null` になる（締め切りを消す） |
| `{}` | 項目は変わらず、`updatedAt`・`version` だけが変わる |

書く前は、7個のテストがすべて失敗します。

```sh
$ node --test task-types.test.ts
ℹ pass 7
ℹ fail 0
```

ヒント1（使うもの）: 本文5節のユーティリティ型（`Omit`・`Pick`・`Partial`・`Record`）、`{ ...task, updatedAt: now }`。

ヒント2（手順）:

1. `NewTask = Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'version'>`、`TaskPatch = Partial<NewTask>`、`TaskSummary = Pick<Task, …>`、`StatusCounts = Record<Status, number>`
2. `applyPatch` は、`{ ...task, updatedAt: now, version: task.version + 1 }` を作ってから、patch の項目ごとに `if (patch.title !== undefined) next.title = patch.title;`（`{ ...task, ...patch }` にすると、`{ title: undefined }` で題名が消える）
3. `dueDate` は `null` も「入れる値」なので、`!== undefined` だけで確かめる
4. `toSummary` は3つの項目だけで新しいオブジェクトを作る。`countStatuses` は第35章 問題6と同じ

ヒント3（骨組み）:

```ts
export function applyPatch(task: Task, patch: TaskPatch, now: string): Task {
  const next: Task = { ...task, updatedAt: now, version: /* ? */ };
  if (patch.title !== undefined) next.title = patch.title;
  /* ? status・dueDate・tags も同じ形で */
  return next;
}
```

### 問題6 型ガード

**目的**: `unknown` の値を確かめて型を決める「型ガード」を作ります。外から来た JSON を、確かめてから使う形です（第38章で Zod にします）。

**作るもの**: [guards.ts](guards.ts) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `isStatus(value: unknown): value is Status` | 関数 | 値が `Status` のどれかかを返す（`value is Status`） | する |
| `isTask(value: unknown): value is Task` | 関数 | 値が `Task` の形かを、項目ごとに確かめて返す | する |
| `assertTask(value: unknown): asserts value is Task` | 関数 | `Task` の形でなければ `TypeError` を投げる（`asserts value is Task`） | する |
| `parseTasks(json: string): Task[]` | 関数 | JSON の文字を読み、タスクの配列として確かめて返す（違えば `TypeError`） | する |

[guards.ts](guards.ts) の4つの関数を書いてください（本文3節）。型は書いてあります。

| 関数 | 仕様 |
| --- | --- |
| `isStatus(value)` | `'todo'`・`'doing'`・`'done'` のどれかなら true |
| `isTask(value)` | 次を全部満たすオブジェクトなら true（余分な項目はあってもよい）: id は1以上の整数、title は空でない文字列、status は isStatus、dueDate は文字列か null（項目は必ずある）、tags は文字列の配列 |
| `assertTask(value)` | isTask でなければ `TypeError` を投げる |
| `parseTasks(json)` | JSON の文字列を読んで `Task[]` を返す。配列でなければ `TypeError('配列ではありません')`。形の違う要素があれば `TypeError('3番目の要素がタスクの形ではありません')`（1から数える）。JSON として読めなければ、`JSON.parse` の `SyntaxError` のまま |

例:

| 値 | `isTask` | なぜ |
| --- | --- | --- |
| `{ id: 1, title: 'a', status: 'todo', dueDate: null, tags: [] }` | `true` | |
| 同じで `memo: 'x'` も持つ | `true` | 余分な項目はあってもよい |
| `id: 0`・`id: 1.5`・`id: '1'` | `false` | 1以上の整数でない |
| `title: ''` | `false` | |
| `status: 'later'` | `false` | |
| `dueDate` の項目が無い | `false` | 項目は必ずある（値が null はよい） |
| `tags: ['a', 1]` | `false` | 中身も文字列だけ |
| `null`・`[]`・`'task'` | `false` | オブジェクトでない（配列も除く） |

`parseTasks('{"id":1}')` → `TypeError('配列ではありません')`、`parseTasks('[正しいタスク, 正しいタスク, {}]')` → `TypeError('3番目の要素がタスクの形ではありません')`、`parseTasks('[')` → `SyntaxError`（`JSON.parse` のもの）。

書く前は、8個のテストのうち6個が失敗します。

```sh
$ node --test guards.test.ts
ℹ pass 8
ℹ fail 0
```

ヒント1（使うもの）: 本文3節の型ガード（`value is Task`）と `asserts value is Task`、`'id' in value`（項目があるか）、`Array.isArray`、`every`、`const data: unknown = JSON.parse(json);`（any のまま使わない）。

ヒント2（手順）:

1. `isStatus` は3つの文字列と `===` で比べる
2. `isTask` は、まず「`null` でないオブジェクトで、配列でない」を確かめる。続けて項目ごとに `'id' in value && typeof value.id === 'number' && …` を確かめ、合わなければ `return false`
3. `tags` は `Array.isArray(value.tags)` の後で `value.tags.every((tag: unknown) => typeof tag === 'string')`（`Array.isArray` の後の型は `any[]` なので、`tag` に `unknown` と書いておく）
4. `assertTask` は `if (!isTask(value)) throw new TypeError(…)`
5. `parseTasks` は `unknown` の変数に入れて、配列か確かめ、`forEach((item: unknown, i) => …)` で1つずつ `isTask`。番号は `i + 1`

ヒント3（骨組み）:

```ts
export function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  if (!('id' in value) || typeof value.id !== 'number' || !Number.isInteger(value.id) || value.id < 1) return false;
  if (!('title' in value) || typeof value.title !== 'string' || value.title === '') return false;
  if (!('status' in value) || !isStatus(value.status)) return false;
  if (/* ? dueDate は文字列か null */) return false;
  if (!('tags' in value) || !Array.isArray(value.tags)) return false;
  return /* ? */;
}
```

### 問題7 Result 型

**目的**: 失敗を `throw` ではなく、戻り値の Result 型（`{ ok: true, value }` か `{ ok: false, error }`）で返します。

**作るもの**: [result.ts](result.ts) に、次の7個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `type Result` | 型 | 成功か失敗かを表す型 | する |
| `ok<T>(value: T): { ok: true; value: T }` | 関数 | 成功の Result を作る | する |
| `err<E>(error: E): { ok: false; error: E }` | 関数 | 失敗の Result を作る | する |
| `parseLimit(text: string \| undefined): Result<number>` | 関数 | `limit` を確かめる（無ければ 20、1〜100 の整数でなければ失敗） | する |
| `parseDueDate(text: string): Result<string>` | 関数 | `YYYY-MM-DD` の形で、本当にある日かを確かめる | する |
| `parseNewTask(input: { title?: string; dueDate?: string }): Result<{ title: string; dueDate: string \| null }, string[]>` | 関数 | 題名と締め切りを確かめ、間違いを全部集めた失敗か、成功を返す | する |
| `unwrapOr<T, E>(result: Result<T, E>, fallback: T): T` | 関数 | 成功なら値を、失敗なら `fallback` を返す | する |

[result.ts](result.ts) に、Result 型と6つの関数を書いてください（本文6節）。**`throw` は使いません**。

- `export type Result<T, E = string>`: 本文6.1節と同じ。

| 関数 | 引数 → 戻り値 | 仕様 |
| --- | --- | --- |
| `ok(value)` | T → `{ ok: true; value: T }` | |
| `err(error)` | E → `{ ok: false; error: E }` | |
| `parseLimit(text)` | `string \| undefined` → `Result<number>` | undefined なら 20。整数でない（空の文字列も）→ `'limit は整数です'`。1〜100 でない → `'limit は 1〜100 です'` |
| `parseDueDate(text)` | string → `Result<string>` | `YYYY-MM-DD` の形でなければ `'締め切りは YYYY-MM-DD の形です'`。形は合うが無い日付なら `'2026-02-30 という日はありません'` |
| `parseNewTask(input)` | `{ title?: string; dueDate?: string }` → `Result<{ title: string; dueDate: string \| null }, string[]>` | 題名は前後の空白を除く。空なら `'題名は必須です'`、101文字以上なら `'題名は100文字までです'`。dueDate があれば parseDueDate で確かめ、無ければ null。**間違いは全部集めて**、配列で返す |
| `unwrapOr(result, fallback)` | `Result<T, E>`, T → T | ok なら value、そうでなければ fallback |

例:

| 呼び出し | 戻り値 |
| --- | --- |
| `parseLimit(undefined)`・`parseLimit('50')` | `{ ok: true, value: 20 }`・`{ ok: true, value: 50 }` |
| `parseLimit('')`・`parseLimit('1.5')`・`parseLimit('abc')` | `{ ok: false, error: 'limit は整数です' }` |
| `parseLimit('0')`・`parseLimit('101')` | `{ ok: false, error: 'limit は 1〜100 です' }` |
| `parseDueDate('2026-11-20')` | `{ ok: true, value: '2026-11-20' }` |
| `parseDueDate('2026/11/20')` | `{ ok: false, error: '締め切りは YYYY-MM-DD の形です' }` |
| `parseDueDate('2026-02-30')` | `{ ok: false, error: '2026-02-30 という日はありません' }` |
| `parseNewTask({ title: '  牛乳 ' })` | `{ ok: true, value: { title: '牛乳', dueDate: null } }` |
| `parseNewTask({ title: ' ', dueDate: '2026-02-30' })` | `{ ok: false, error: ['題名は必須です', '2026-02-30 という日はありません'] }` |

書く前は、8個のテストがすべて失敗します。関数ごとに確かめられます。

| 段階 | 書くもの | `--test-name-pattern` | 通る数 |
| --- | --- | --- | --- |
| 7-1 | `ok`・`err`・`parseLimit` | `'^(ok\|parseLimit)'` | 2 |
| 7-2 | `parseDueDate` | `'^parseDueDate'` | 1 |
| 7-3 | `parseNewTask` | `'^parseNewTask'` | 2 |
| 7-4 | `unwrapOr` | `'^unwrapOr'` | 1 |

```sh
$ node --test result.test.ts
ℹ pass 8
ℹ fail 0
```

ヒント1（使うもの）: 本文6節の Result 型（`{ ok: true; value: T } | { ok: false; error: E }`）、正規表現 `/^\d{4}-\d{2}-\d{2}$/`（数字4つ・`-`・数字2つ・`-`・数字2つ。第3部 第11章 10節）、`new Date('…T00:00:00Z')` と `toISOString().slice(0, 10)`。

ヒント2（手順）:

1. `ok` と `err` はオブジェクトを返すだけ（`<T>`・`<E>` を付ける）
2. `parseLimit`: `undefined` なら `ok(20)`。`Number('')` は `0` になるので、空の文字列（`trim()` して空）は先に「整数です」の間違いにする。`Number.isInteger` → 範囲の順に確かめる
3. `parseDueDate`: 形を正規表現で確かめる。`new Date('2026-02-30T00:00:00Z')` はエラーにならず3月2日になるので、`toISOString().slice(0, 10)` が元の文字列と同じかで「本当にある日か」を確かめる
4. `parseNewTask`: `const errors: string[] = [];` に間違いを足していき、最後に `errors.length > 0 ? err(errors) : ok({ … })`。`dueDate` は `parseDueDate` の結果の `r.ok` で分ける
5. `unwrapOr` は `result.ok ? result.value : fallback`

ヒント3（骨組み）:

```ts
export function parseDueDate(text: string): Result<string> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return err('締め切りは YYYY-MM-DD の形です');
  const d = new Date(`${text}T00:00:00Z`);
  if (/* ? 文字列に戻すと違う */) return err(`${text} という日はありません`);
  return ok(text);
}

export function parseNewTask(input: { title?: string; dueDate?: string }): Result<{ title: string; dueDate: string | null }, string[]> {
  const errors: string[] = [];
  const title = input.title?.trim() ?? '';
  if (title === '') errors.push('題名は必須です');
  else if (title.length > 100) errors.push('題名は100文字までです');
  let dueDate: string | null = null;
  if (input.dueDate !== undefined) {
    const r = parseDueDate(input.dueDate);
    /* ? r.ok なら dueDate に、そうでなければ errors に */
  }
  return errors.length > 0 ? err(errors) : ok({ title, dueDate });
}
```

---

## 発展

### 問題8 型の付いたイベントエミッタ

**目的**: イベントの名前と、渡す値の型を結び付けたエミッタを作ります。名前を打ち間違えたり、違う値を渡したりすると、`tsc` が教えてくれます。

**作るもの**: [emitter.ts](emitter.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `type Listener` | 型 | 値を1つ受け取る、聞き手の関数の型 | する |
| `type Emitter` | 型 | `on`・`off`・`emit` などのメソッドを持つエミッタの型 | する |
| `createEmitter<Events>(): Emitter<Events>` | 関数 | エミッタを作って返す | する |

**関数の形**（どれも **Promise ではない**。投げない）: 4つのメソッドは、イベントの名前 `name` を `K extends keyof Events`（`Events` のキーのどれか）にし、渡す値の型を `Events[K]` にします。

| メソッド | 型 |
| --- | --- |
| `on` | `on<K extends keyof Events>(name: K, listener: Listener<Events[K]>): () => void` |
| `once` | `on` と同じ形 |
| `emit` | `emit<K extends keyof Events>(name: K, payload: Events[K]): number` |
| `listenerCount` | `listenerCount(name: keyof Events): number` |

`Listener<P>` は `(payload: P) => void` です。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `keyof Events`・`Events[K]` | 本文4.1節 | キーの名前のユニオン・そのキーの値の型 |
| `{ [K in keyof Events]?: { listener: Listener<Events[K]> }[] }` | 本文5.2節（マップ型） | 名前ごとの登録の一覧を入れておくオブジェクトの型。登録は `{ listener }` のオブジェクトに包むと、同じ関数を2回 `on` しても別々に外せる |
| `registry[name] = [...list, entry]`・`.filter((e) => e !== entry)` | 第11章 | 足すとき・外すときに新しい配列を作る。`emit` は始めたときの配列を回すので、途中で変えられても困らない |
| `const off = on(name, (payload) => { off(); listener(payload); })` | 第11章 3節 | `once` は `on` を使って書ける（そのため、模範解答は `on` を `createEmitter` の中の関数にしてから、返すオブジェクトに入れている） |


第3部 第13章の `EventEmitter` は、イベントの名前も渡す値も、型が決まっていませんでした。[emitter.ts](emitter.ts) に、**イベントの名前と、渡す値の型を結び付けた**エミッタを書いてください。

```ts
type TaskEvents = { created: Task; deleted: { id: number } };
const em = createEmitter<TaskEvents>();
em.on('created', (task) => console.log(task.title)); // task は Task
em.emit('deleted', { id: 1 });   // OK
em.emit('deleted', { id: '1' }); // tsc のエラー
em.on('updated', () => {});      // tsc のエラー（知らない名前）
```

`Emitter<Events>` の型に、4つのメソッドの型を書き、`createEmitter` を書きます。

| メソッド | 仕様 |
| --- | --- |
| `on(name, listener)` | listener を登録し、**登録をやめる関数**を返す（やめる関数は2回呼んでもよい）。同じ関数を2回 on したら、別々の登録として数える |
| `once(name, listener)` | 1回呼ばれたら、自分で登録をやめる。on と同じく、やめる関数を返す |
| `emit(name, payload)` | その名前の listener を、登録した順に呼び、呼んだ数を返す。emit の途中で on・off されても、emit を始めたときの一覧で呼ぶ |
| `listenerCount(name)` | 登録されている数 |

書く前は、7個のテストのうち6個が失敗します。次の順に、1つずつ確かめられます。

| 段階 | 書くもの | `--test-name-pattern` | 通る数 |
| --- | --- | --- | --- |
| 8-1 | `Emitter` の型・`on`・`emit`・やめる関数 | `'^on '`（`on` の後に空白） | 2 |
| 8-2 | 同じ関数を2回 `on` | `'^同じ'` | 1 |
| 8-3 | `once` | `'^once'` | 1 |
| 8-4 | `emit` の途中で変えても、始めたときの一覧で | `'^emit の途中'` | 1 |

```sh
$ node --test emitter.test.ts
ℹ pass 7
ℹ fail 0
```

ヒント1（使うもの）: 本文4.1節の `<K extends keyof Events>` と `Events[K]`、5.2節のマップ型 `{ [K in keyof Events]?: … }`、`[...list, entry]`・`filter`（新しい配列を作る）。

ヒント2（手順）:

1. 8-1: `Emitter<Events>` の型に4つのメソッドを書く（`on<K extends keyof Events>(name: K, listener: Listener<Events[K]>): () => void;` など）。登録の一覧 `registry` は、名前ごとに `{ listener }` の配列を持つオブジェクト。`on` は `{ listener }` を作って新しい配列で足し、その `entry` を `filter` で除く関数を返す。`emit` は一覧を順に呼び、数を返す
2. 8-2: 一覧に関数そのものではなく `{ listener }` のオブジェクトを入れていれば、同じ関数を2回 `on` しても別々に消せる
3. 8-3: `once` は、`on` で「自分の登録をやめてから listener を呼ぶ関数」を登録し、その `off` を返す
4. 8-4: `on`・やめる関数で、いつも新しい配列に取り替えていれば、`emit` は始めに読んだ古い配列を最後まで読める

ヒント3（骨組み）:

```ts
export function createEmitter<Events>(): Emitter<Events> {
  const registry: { [K in keyof Events]?: { listener: Listener<Events[K]> }[] } = {};

  function on<K extends keyof Events>(name: K, listener: Listener<Events[K]>): () => void {
    const entry = { listener };
    registry[name] = [...(registry[name] ?? []), entry];
    return () => {
      registry[name] = /* ? entry を除いた新しい配列 */;
    };
  }

  return {
    on,
    once(name, listener) {
      const off = on(name, (payload) => {
        /* ? */
      });
      return off;
    },
    emit(name, payload) {
      const list = registry[name] ?? [];
      for (const { listener } of list) listener(payload);
      return list.length;
    },
    listenerCount(name) {
      return /* ? */;
    },
  };
}
```

