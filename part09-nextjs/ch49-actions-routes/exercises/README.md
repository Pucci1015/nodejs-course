# 第49章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part09/ch49-actions-routes/exercises/` で行います。最初に `cd exercises` で移動してください。

このフォルダは、第48章の練習問題と同じく、1つの Next.js のアプリです。

| 問題 | 種類 | テーマ | 作るファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | いちばん小さな Route Handler | `app/api/hello/route.ts` | 2.1・2.3 |
| 2 | 基本 | JSON を確かめる Route Handler | `app/api/sum/route.ts` | 2.3 |
| 3 | 基本 | いちばん小さな Server Action | `app/greet/actions.ts` | 3.1・3.2 |
| 4 | 基本 | 予想して確かめる（調べる問題） | [predict.md](predict.md) | 2〜6 |
| 5 | 応用 | 題名を変える Server Action | `app/tasks/[id]/actions.ts` | 3.2・3.3・3.4・4 |
| 6 | 応用 | useActionState のフォーム | `components/RenameForm.tsx` | 3.2 |
| 7 | 応用 | useOptimistic のチェックボックス | `components/DoneToggle.tsx` | 3.4 |
| 8 | 発展 | 消す入り口と If-Match | `app/api/tasks/[id]/route.ts` | 2.3・2.4 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## 用意してあるもの（書き換えません）

| ファイル | 中身 |
| --- | --- |
| [app/layout.tsx](app/layout.tsx)・[app/page.tsx](app/page.tsx)・[app/not-found.tsx](app/not-found.tsx) | 第48章の練習問題と同じ |
| [lib/api.ts](lib/api.ts)・[lib/status.ts](lib/status.ts) | 本文2.2節と同じ |
| 問題の6つのファイル | 形だけ。中身は `throw new Error('まだ書いていません')` |
| [next.config.ts](next.config.ts)・[tsconfig.json](tsconfig.json) | 第47章と同じ設定 |
| [app.test.ts](app.test.ts) | 問題1・2・8 のテスト（API をポート 9536、Next.js をポート 9537 で起動して、HTTP で呼ぶ） |
| [actions.test.ts](actions.test.ts) | 問題3・5 のテスト（Server Action を、ふつうの関数として呼ぶ。問題5は API をポート 9538 で起動する） |
| `RenameForm.test.tsx`・`DoneToggle.test.tsx` | 問題6・7 のテスト（jsdom で描く。第48章と同じ） |
| [check-directive.ts](check-directive.ts) | テストで使う道具（ファイルの1行目が `'use server'`・`'use client'` かを確かめる） |

## テストの使い方

```sh
$ npx vitest run app.test.ts -t 問題1       # 問題1（-t で、名前に「問題1」が入るテストだけ）
$ npx vitest run actions.test.ts -t 問題3   # 問題3
$ npx vitest run RenameForm.test.tsx        # 問題6
$ npx vitest run                             # 全部
```

- 最初は、ほとんど失敗します。すべて成功すれば完成です。
- `actions.test.ts` は、Next.js の外で Server Action を呼ぶので、`redirect`・`refresh` などを偽物に替えています（`vi.mock`）。`refresh()` は「呼ばれたか」だけを確かめます。
- 模範解答は、`APP=../solutions npx vitest run app.test.ts`（`actions.test.ts` も同じ）、`MODULE=../solutions/components/RenameForm.tsx npx vitest run RenameForm.test.tsx` で確かめられます。
- `curl` で確かめるときは、1つ目のターミナルで `npm run api`（`~/dev/part09` で）、2つ目で `npx next dev -p 9530`（このフォルダで）を動かします。
- `npx tsc` も通してください。

---

## 基本

### 問題1 いちばん小さな Route Handler

**目的**: いちばん小さな Route Handler（`app/api/…/route.ts`）を作り、JSON を返します。

**作るもの**: `app/api/hello/route.ts` に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `GET(request: Request)` | 関数 | `?name=` があれば名前入りの、無ければ「こんにちは」の `{ message }` を JSON で返す | する |

`GET /api/hello` で、JSON を返す入り口を作ってください（本文2.1・2.3節）。

- `{ "message": "こんにちは" }` を返します。
- `?name=alice` が付いていれば、`{ "message": "こんにちは、alice さん" }` を返します。名前の前後の空白は取ります。取った後に空なら、名前が無いのと同じにします。

| 呼び方 | 返す JSON（ステータスは 200） |
| --- | --- |
| `GET /api/hello` | `{"message":"こんにちは"}` |
| `GET /api/hello?name=alice` | `{"message":"こんにちは、alice さん"}` |
| `GET /api/hello?name=%20ねこ%20`（前後に空白） | `{"message":"こんにちは、ねこ さん"}` |
| `GET /api/hello?name=%20`（空白だけ） | `{"message":"こんにちは"}` |

- `%20` は、URL の中の空白です（第7章）。
- 書く前は、3個のテストがすべて失敗します（ひな形が投げるので、500 になる）。

```sh
$ npx vitest run app.test.ts -t 問題1
      Tests  3 passed | 14 skipped (17)
```

- テストは Next.js の開発サーバを起動するので、まれに `ECONNRESET` で全部が skipped になることがあります。そのときは、もう一度動かしてください。

ヒント1（使うもの）: `new URL(request.url).searchParams.get('name')`（本文2.3節の表）、文字の `trim()`、`Response.json(値)`（本文2.1節の表）。

ヒント2（手順）:

1. 関数の引数に `request: Request` を足す。
2. `name` を読む。無ければ `null` なので、`?.trim()` と `?? ''` で「空の文字」にそろえる。
3. `name === ''` なら `'こんにちは'`、そうでなければ `` `こんにちは、${name} さん` `` を `message` にして、`Response.json({ message })` で返す。

ヒント3（骨組み）:

```ts
export function GET(request: Request) {
  const name = new URL(/* ? */).searchParams.get(/* ? */)?.trim() ?? '';
  return Response.json({ message: /* ? */ });
}
```

### 問題2 JSON を確かめる Route Handler

**目的**: 送られた JSON を Zod で確かめてから使う Route Handler を作ります。だめなら 400 の problem+json で断ります。

**作るもの**: `app/api/sum/route.ts` に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `InputSchema` | Zod のスキーマ | ボディの形（`numbers` は1〜100個の数の配列）の Zod のスキーマ | しない |
| `POST(request: Request)` | 関数 | ボディを確かめて、合計の `{ sum }` を返す（`async`） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

`POST /api/sum` で、送られた数の合計を返す入り口を作ってください（本文2.3節）。

- `{ "numbers": [1, 2, 3.5] }` を受け取り、`{ "sum": 6.5 }` を返します。
- `numbers` は、1〜100 個の数の配列です。JSON でない・`numbers` が無い・数でないものが入っている・0 個・101 個以上なら、400 で、`Content-Type` が `application/problem+json` の、`title`（文字）を持つ JSON を返します。
- Zod で確かめます。`GET` は作りません（405 になる）。

| 送る本文 | ステータス | 返す JSON |
| --- | --- | --- |
| `{"numbers":[1,2,3.5]}` | 200 | `{"sum":6.5}` |
| 2 が 100 個 | 200 | `{"sum":200}` |
| `あいう`（JSON でない） | 400 | `{"title":"…"}`（文はなんでもよい。例: `numbers は、1〜100 個の数の配列です`） |
| `{}` | 400 | 同じ |
| `{"numbers":[1,"2"]}` | 400 | 同じ |
| `{"numbers":[]}` | 400 | 同じ |
| 1 が 101 個 | 400 | 同じ |

- 400 のときは、`Content-Type: application/problem+json` にします。
- 書く前は、8個のうち7個のテストが失敗します（「GET は 405」は、ひな形が `GET` を export していないので、最初から通ります）。

```sh
$ npx vitest run app.test.ts -t 問題2
      Tests  8 passed | 9 skipped (17)
```

ヒント1（使うもの）: `await request.json().catch(() => undefined)`・`safeParse`（本文2.3節の表）、Zod の `z.object`・`z.array(z.number()).min(1).max(100)`（第7部 第38章）、配列の `reduce`（第3部 第11章）、`Response.json(値, { status, headers })`。

ヒント2（手順）:

1. 本文を `await request.json().catch(() => undefined)` で読む（JSON でなければ `undefined`）。
2. `InputSchema.safeParse(body)` で確かめる。`success` が `false` なら、400 の problem+json を返す。
3. `parsed.data.numbers.reduce((a, b) => a + b, 0)` で合計し、`Response.json({ sum })` で返す。

ヒント3（骨組み）:

```ts
import { z } from 'zod';

const InputSchema = z.object({ numbers: /* ? */ });

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => undefined);
  const parsed = InputSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ title: /* ? */ }, { status: 400, headers: { 'Content-Type': /* ? */ } });
  }
  return Response.json({ sum: /* ? */ });
}
```

### 問題3 いちばん小さな Server Action

**目的**: `useActionState` から呼ばれる形の、いちばん小さな Server Action を作ります。

**作るもの**: `app/greet/actions.ts` に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `greetAction(_prev: string, formData: FormData): Promise<string>` | 関数 | フォームの名前から挨拶の文を返す（1行目は `'use server'`） | する |

`app/greet/actions.ts` に、`greetAction` を書いてください（本文3.1・3.2節）。`useActionState` から呼ぶ形（`(前の結果, FormData)`）で、挨拶の文を返します。

- ファイルを Server Action のファイルにします（1行目）。
- フォームの `name` の値の前後の空白を取り、`'こんにちは、alice さん'` を返します。
- 空なら `'名前を入れてください'`、21 文字以上なら `'名前は 20 文字までです'` を返します。

| フォームの `name` | 返す文字 |
| --- | --- |
| `alice` | `こんにちは、alice さん` |
| `  alice  ` | `こんにちは、alice さん`（前後の空白を取る） |
| 無い・空・空白だけ | `名前を入れてください` |
| `あ` が 20 文字 | `こんにちは、ああ…あ さん` |
| `あ` が 21 文字 | `名前は 20 文字までです` |

- 1つ目の引数（前の結果）は使いません。
- 書く前は、4個のテストがすべて失敗します（1つは「1行目が `'use server'`」の確かめ）。

```sh
$ npx vitest run actions.test.ts -t 問題3
      Tests  4 passed | 7 skipped (11)
```

ヒント1（使うもの）: `'use server'`（本文3.1節）、`formData.get('name')`（本文3.2節の表）、`typeof value === 'string'`、`trim()`・`length`。

ヒント2（手順）:

1. ファイルの1行目に `'use server';` を書く（コメントより前）。
2. `formData.get('name')` を読む。文字でなければ（`null` か File）、空の文字にする。
3. 前後の空白を取り、空なら・21 文字以上なら、それぞれの文を返す。
4. どちらでもなければ、挨拶の文を返す。

ヒント3（骨組み）:

```ts
'use server';

export async function greetAction(_prev: string, formData: FormData): Promise<string> {
  const value = formData.get(/* ? */);
  const name = typeof value === 'string' ? /* ? */ : '';
  if (/* ? */) return '名前を入れてください';
  if (/* ? */) return '名前は 20 文字までです';
  return /* ? */;
}
```

できたら、`app/greet/page.tsx` と、`useActionState` を使う Client Component のフォームを作って、ブラウザでも確かめてみましょう（テストはしません）。

### 問題4 予想して確かめる（調べる問題）

**目的**: Route Handler と Server Action の動きを、動かす前に予想します。

**作るもの**: predict.md の予想と、確かめた結果

[predict.md](predict.md) の問いに答えてください。

## 応用

### 問題5 題名を変える Server Action

**目的**: 題名を変える Server Action を作ります。`bind` で決めた値もブラウザから届くので、確かめてから API に頼みます。

**作るもの**: `app/tasks/[id]/actions.ts`（`RenameState` の型はひな形にある）に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `TitleSchema` | Zod のスキーマ | 題名の Zod のスキーマ（前後の空白を除いて1〜100文字。エラーの文も決める） | しない |
| `isPositiveInt(n: number)` | 関数 | 正の整数かを返す（`id` と `version` の両方を確かめるのでまとめる） | しない |
| `renameTaskAction` | 関数 | 確かめて `updateTask` を呼び、`RenameState`（エラーの文と題名）を返す（`async`） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `renameTaskAction(id, version, prev, formData)` は `async` で **Promise**（`await` すると `RenameState`）を返します。失敗しても投げずに、`{ error: 文, title }` を返します（API が 404・412 などで失敗したときも、`ApiError` を `catch` して文にする）。

**使うもの（思い出す）**（`lib/api.ts` の関数。API が 2xx を返さなければ、どれも Promise が `ApiError` で失敗します）:

| 呼び方 | 返すもの |
| --- | --- |
| `await listTasks({ status, cursor, limit })` | **Promise**（`await` すると `{ items: Task[], nextCursor: string \| null }`）。どの引数も省略できる |
| `await getTask(id)` | **Promise**（`await` するとタスクか、無ければ `null`） |
| `await createTask({ title, dueDate })` | **Promise**（作ったタスク） |
| `await updateTask(task, patch)` | **Promise**（変えた後のタスク）。`task` は `{ id, version }`。版が違えば 412、無ければ 404 の `ApiError` で失敗する（reject） |
| `await deleteTask(task)` | **Promise**（`undefined`）。失敗は `updateTask` と同じ |
| `err instanceof ApiError`・`err.status`・`err.problem` | 失敗した応答の状態コードと、problem+json の中身（`lib/api.ts` の `ApiError`） |
| `toFieldErrors(problem)` | **Promise ではない**。`errors` を `{ 項目の名前: 文 }` にする |
| `formData.get('title')` | `string \| File \| null`（`typeof v === 'string'` で絞る） |
| `TitleSchema.safeParse(v)`・`r.error.issues[0]?.message` | 第38章。最初の間違いの文 |


`app/tasks/[id]/actions.ts` に、`renameTaskAction(id, version, 前の結果, FormData)` を書いてください（本文3.2〜3.4・4節）。ページでは、`renameTaskAction.bind(null, task.id, task.version)` として使う関数です。

- 結果の形は `{ error: エラーの文か null, title: 題名 }` です（ファイルの `RenameState`）。
- `id`・`version` が正の整数でなければ、API を呼ばずに `'送られた値が正しくありません'` を返します。
- フォームの `title` の前後の空白を取り、空なら `'題名を入れてください'`、101 文字以上なら `'題名は 100 文字までです'` を返します（API は呼ばない）。このとき `title` には、打ったままの値を返します。
- `lib/api.ts` の `updateTask` で題名を変えます。変えられたら、`refresh()` を呼び、`{ error: null, title: 新しい題名 }` を返します。
- API が 404・409・412 で断ったら、`refresh()` を呼び、API の理由（`ApiError` の `message`）と、打った題名を返します。それ以外の失敗は、投げ直します。

| `id`・`version`・フォームの `title` | API | `refresh()` | 返す値 |
| --- | --- | --- | --- |
| 正しい id と version、`  変えた題名 ` | 題名が `変えた題名` になる | 呼ぶ | `{ error: null, title: '変えた題名' }` |
| 正しい、`  `（空白だけ） | 呼ばない | 呼ばない | `{ error: '題名を入れてください', title: '  ' }` |
| 正しい、`あ` が 101 文字 | 呼ばない | 呼ばない | `{ error: '題名は 100 文字までです', title: （101 文字のまま） }` |
| id が `0`・`1.5`・`NaN`、または version が `-1` | 呼ばない | 呼ばない | `{ error: '送られた値が正しくありません', title: （打った値） }` |
| version が古い | 412 で断る | 呼ぶ | `{ error: 'ほかの人が先に変えました。読み直してください', title: （打った値） }` |
| 完了したタスク | 409 で断る | 呼ぶ | `{ error: '完了したタスクは変えられません。先に status を戻してください', … }` |
| 無いタスク | 404 で断る | 呼ぶ | `{ error: （API の理由）, … }` |

- 412・409 の文は、練習用の API が返す理由（`ApiError` の `message`）です。自分で書く必要はありません。
- 書く前は、7個のうち6個のテストが失敗します（「1行目が `'use server'`」は、ひな形にもう書いてあるので通ります）。

```sh
$ npx vitest run actions.test.ts -t 問題5
      Tests  7 passed | 4 skipped (11)
```

ヒント1（使うもの）: `Number.isInteger`（本文4節の表）、Zod の `z.string().trim().min(1, …).max(100, …)` と `safeParse`、`updateTask`・`ApiError`（本文2.2節）、`refresh()`（本文3.4節の表）。本文3.2節の `setStatusAction` とほとんど同じ形です。

ヒント2（手順）:

1. `formData.get('title')` を読み、文字でなければ空の文字にする（これを `raw` とする。エラーのときは、これを返す）。
2. `id`・`version` が「整数で、0 より大きい」かを確かめる。違えば、API を呼ばずに返す。
3. `TitleSchema.safeParse(raw)` で確かめる。失敗なら `parsed.error.issues[0]?.message` を返す。
4. `try` の中で `await updateTask({ id, version }, { title: parsed.data })`。
5. `catch` で、`err instanceof ApiError` かつ `[404, 409, 412].includes(err.status)` なら、`refresh()` を呼んで `{ error: err.message, title: raw }` を返す。ほかは `throw err`。
6. 成功したら `refresh()` を呼び、`{ error: null, title: parsed.data }` を返す。

ヒント3（骨組み）:

```ts
'use server';
import { refresh } from 'next/cache';
import { z } from 'zod';
import { ApiError, updateTask } from '../../../lib/api.ts';

export type RenameState = { error: string | null; title: string };

const TitleSchema = z.string().trim().min(1, '題名を入れてください').max(100, '題名は 100 文字までです');
const isPositiveInt = (n: number) => /* ? */;

export async function renameTaskAction(id: number, version: number, _prev: RenameState, formData: FormData): Promise<RenameState> {
  const value = formData.get('title');
  const raw = typeof value === 'string' ? value : '';
  if (/* ? */) return { error: '送られた値が正しくありません', title: raw };
  const parsed = TitleSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? '題名が正しくありません', title: raw };
  try {
    await updateTask({ id, version }, { title: parsed.data });
  } catch (err) {
    if (/* ? */) {
      refresh();
      return /* ? */;
    }
    throw err;
  }
  refresh();
  return /* ? */;
}
```

### 問題6 useActionState のフォーム

**目的**: `useActionState` で Server Action の結果を持ち、`useFormStatus` で送っている間を出すフォームを作ります。

**作るもの**: `components/RenameForm.tsx` に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `SubmitButton()` | コンポーネント | `useFormStatus()` の `pending` で、送っている間は押せなくするボタン（`useFormStatus` は `<form>` の中の部品でしか使えないので、部品に分ける） | しない |
| `RenameForm` | コンポーネント | 題名の入力欄・ボタン・エラーの文のフォーム | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

`components/RenameForm.tsx` に、`RenameForm` を書いてください（本文3.2節）。`<RenameForm title={task.title} action={renameTaskAction.bind(null, task.id, task.version)} />` のように使います。

- 「題名」という名前（`<label>`）の、`name="title"` の入力欄を出します。最初は、props の `title` が入っています。
- `useActionState` で `action` を呼び、返ってきた `error` があれば `role="alert"` の要素で出します。入力欄には、返ってきた `title` を入れます。
- 送るボタンは「変える」です。送っている間は「変えています…」になり、押せません（`useFormStatus`）。

| いつ | 入力欄 | ボタン | `role="alert"` |
| --- | --- | --- | --- |
| 最初（`title` が `本を返す`） | `本を返す` | `変える`（押せる） | 無い |
| `本を読む` にして送っている間 | `本を読む` | `変えています…`（押せない） | 無い |
| `action` が `{ error: '題名を入れてください', title: '' }` を返した | 空 | `変える` | `題名を入れてください` |
| `action` が `{ error: null, title: '本を読む' }` を返した | `本を読む` | `変える` | 無い |

- 1行目は `'use client'` にします（Hook を使うため）。
- テストは、偽の `action`（`vi.fn`）を渡して、`action` に届いた FormData の `title` を確かめます。
- 書く前は、5個のテストがすべて失敗します（1つは「1行目が `'use client'`」の確かめ）。

```sh
$ npx vitest run RenameForm.test.tsx
      Tests  5 passed (5)
```

ヒント1（使うもの）: `useActionState`・`useFormStatus`（本文3.2節の表）。本文3.2節の `TaskForm` と `SubmitButton` が、ほとんどそのままの見本です。

ヒント2（手順）:

1. `useFormStatus` を使う `SubmitButton` を、別の部品として作る（`<form>` の中で使う決まり）。
2. `RenameForm` で `useActionState(action, { error: null, title })` を呼ぶ。最初の結果の `title` は、props の `title`。
3. `<form action={formAction} key={state.title}>` の中に、`<label>題名 <input name="title" defaultValue={state.title} /></label>` と `<SubmitButton />` を置く。
4. `state.error` があれば `<p role="alert">` で出す。

ヒント3（骨組み）:

```tsx
'use client';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import type { RenameState } from '../app/tasks/[id]/actions.ts';

function SubmitButton() {
  const { pending } = /* ? */;
  return (
    <button type="submit" disabled={pending}>
      {pending ? /* ? */ : /* ? */}
    </button>
  );
}

export function RenameForm({ title, action }: { title: string; action: (prev: RenameState, formData: FormData) => Promise<RenameState> }) {
  const [state, formAction] = useActionState(/* ? */, /* ? */);
  return (
    <form action={formAction} key={state.title}>
      <label>
        題名 <input name="title" defaultValue={/* ? */} />
      </label>{' '}
      <SubmitButton />
      {/* ? state.error があれば role="alert" で出す */}
    </form>
  );
}
```

### 問題7 useOptimistic のチェックボックス

**目的**: `useOptimistic` で、返事を待たずにチェックを変え、失敗したら元に戻るチェックボックスを作ります。

**作るもの**: `components/DoneToggle.tsx` に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `DoneToggle` | コンポーネント | 「完了」のチェックボックスと、エラーの文 | する |
| `toggle(next: boolean)` | 関数 | `DoneToggle` の中で、`startTransition` の中でチェックを先に変えてから `action` を呼ぶ | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

`components/DoneToggle.tsx` に、`DoneToggle` を書いてください（本文3.4節）。`<DoneToggle done={task.status === 'done'} action={…} />` のように使います。

- 「完了」という名前の（`<label>` で包んだ）チェックボックスを出します。props の `done` が `true` ならチェックを付けます。
- 押したら、返事を待たずにチェックを変え（`useOptimistic`）、`action(新しい値)` を呼びます。
- `action` が返した `error` があれば、`role="alert"` の要素で出します。そのとき、チェックは props の `done`（変わっていない値）に戻ります。

| いつ | チェック | `action` の呼ばれ方 | `role="alert"` |
| --- | --- | --- | --- |
| 最初（`done` が `false`） | 外れている | — | 無い |
| 押した直後（返事を待っている間） | 付いている（仮の値） | `action(true)` | 無い |
| 成功して、作り直したページから `done: true` が届き、`action` が `{ error: null }` を返した | 付いている（新しい props の `done`） | — | 無い |
| `action` が `{ error: 'ほかの人が先に変えました' }` を返した | 外れている（props の `done`） | — | `ほかの人が先に変えました` |
| 最初が `done: true` で押す | 外れる（仮の値） | `action(false)` | 無い |

- 書く前は、5個のテストがすべて失敗します（1つは「1行目が `'use client'`」の確かめ）。

```sh
$ npx vitest run DoneToggle.test.tsx
      Tests  5 passed (5)
```

ヒント1（使うもの）: `useOptimistic`・`useTransition`（本文3.4節の表）、`useState`、チェックボックスの `checked` と `onChange`（`e.target.checked` が新しい値。第41章）。本文3.4節の `StatusButtons` が見本です。

ヒント2（手順）:

1. `const [optimistic, setOptimistic] = useOptimistic(done)`、`const [, startTransition] = useTransition()`、`const [error, setError] = useState<string | null>(null)`。
2. `toggle(next)` の中で `startTransition(async () => { … })` を呼び、その中で `setOptimistic(next)` → `await action(next)` → `setError(result.error)`。
3. `<label><input type="checkbox" checked={optimistic} onChange={(e) => toggle(e.target.checked)} /> 完了</label>` を出す。
4. `error` があれば `<p role="alert">` で出す。

ヒント3（骨組み）:

```tsx
'use client';
import { useOptimistic, useState, useTransition } from 'react';

export function DoneToggle({ done, action }: { done: boolean; action: (done: boolean) => Promise<{ error: string | null }> }) {
  const [optimistic, setOptimistic] = useOptimistic(/* ? */);
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle(next: boolean) {
    startTransition(async () => {
      /* ? 仮の値を決める */
      const result = await /* ? */;
      setError(result.error);
    });
  }

  return (
    <div>
      <label>
        <input type="checkbox" checked={/* ? */} onChange={(e) => toggle(/* ? */)} /> 完了
      </label>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
```

## 発展

### 問題8 消す入り口と If-Match

**目的**: タスクを読む・消す Route Handler を作ります。消すときは `If-Match` を確かめ、上書きの事故を防ぎます。

**作るもの**: `app/api/tasks/[id]/route.ts` に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `problem(status: number, title: string, detail?: string)` | 関数 | problem+json の `Response` を作る（何か所でも返すのでまとめる） | しない |
| `toId(id: string)` | 関数 | URL の id が正の整数なら数を、そうでなければ `null` を返す（`GET` と `DELETE` で使う） | しない |
| `GET` | 関数 | タスクを JSON で返す（無ければ 404） | する |
| `DELETE` | 関数 | `If-Match` を確かめて `deleteTask` を呼び、204 を返す（428・400・API の 404・412 など） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `GET`・`DELETE` は `async (request, ctx) => Response`（**Promise** を返す）。`ctx.params` も **Promise** なので `const { id } = await ctx.params` で読みます（本文2.4節の `RouteContext`）。`problem`・`toId` は Promise ではありません。

**使うもの（思い出す）**（`lib/api.ts` の関数。API が 2xx を返さなければ、どれも Promise が `ApiError` で失敗します）:

| 呼び方 | 返すもの |
| --- | --- |
| `await listTasks({ status, cursor, limit })` | **Promise**（`await` すると `{ items: Task[], nextCursor: string \| null }`）。どの引数も省略できる |
| `await getTask(id)` | **Promise**（`await` するとタスクか、無ければ `null`） |
| `await createTask({ title, dueDate })` | **Promise**（作ったタスク） |
| `await updateTask(task, patch)` | **Promise**（変えた後のタスク）。`task` は `{ id, version }`。版が違えば 412、無ければ 404 の `ApiError` で失敗する（reject） |
| `await deleteTask(task)` | **Promise**（`undefined`）。失敗は `updateTask` と同じ |
| `err instanceof ApiError`・`err.status`・`err.problem` | 失敗した応答の状態コードと、problem+json の中身（`lib/api.ts` の `ApiError`） |
| `toFieldErrors(problem)` | **Promise ではない**。`errors` を `{ 項目の名前: 文 }` にする |
| `request.headers.get('if-match')` | 文字列か `null` |
| `Response.json(値, { status, headers })`・`new Response(null, { status: 204 })` | 本文2.1節。JSON の応答・本文なしの応答 |


`app/api/tasks/[id]/route.ts` に、`GET` と `DELETE` を書いてください（本文2.3・2.4節、第43章 6節の If-Match）。

- `GET`: 本文2.4節と同じ。タスクを返し、無い・数字でない id なら 404 の problem+json を返します。
- `DELETE`: 次の順に確かめます。
  1. id が正の整数でなければ 404。
  2. `If-Match` ヘッダが無ければ 428。
  3. `If-Match` が `"3"` のような形（`"` で囲んだ正の整数）でなければ 400。
  4. `lib/api.ts` の `deleteTask` で消します。API が 4xx で断ったら（無い 404・古い 412）、同じステータスで problem+json を返します。
  5. 消せたら、本文の無い 204 を返します（`new Response(null, { status: 204 })`）。
- 失敗は、どれも `Content-Type: application/problem+json` で、`title` を持つ JSON です。
- `request.headers.get('If-Match')` で、ヘッダの値を読めます（無ければ `null`）。

| 呼び方 | ステータス | 本文 |
| --- | --- | --- |
| `GET /api/tasks/2` | 200 | タスクの JSON |
| `GET /api/tasks/abc`・`GET /api/tasks/999`（無い） | 404 | `{"title":"タスクが見つかりません"}` など |
| `DELETE /api/tasks/2`（`If-Match` 無し） | 428 | `{"title":"…"}` |
| `DELETE /api/tasks/2`、`If-Match: 3`（`"` が無い） | 400 | `{"title":"…"}` |
| `DELETE /api/tasks/2`、`If-Match: "99"`（古い・違う） | 412 | API の problem+json の `title`・`detail` |
| `DELETE /api/tasks/2`、`If-Match: "1"`（正しい） | 204 | 無し（API からも消える） |
| `DELETE /api/tasks/999`、`If-Match: "1"` | 404 | API の problem+json の `title`・`detail` |
| `DELETE /api/tasks/abc` | 404 | `{"title":"…"}`（API を呼ばない） |

- 失敗の `title` の文は、なんでもかまいません（テストは「文字か」だけを確かめます）。
- 書く前は、6個のテストがすべて失敗します。

```sh
$ npx vitest run app.test.ts -t 問題8
      Tests  6 passed | 11 skipped (17)
```

ヒント1（使うもの）: `RouteContext<'/api/tasks/[id]'>` と `await params`（本文2.4節）、`request.headers.get('If-Match')`、正規表現の `exec` とグループ（第3部 第11章 10節）、`getTask`・`deleteTask`・`ApiError`（本文2.2節）、`new Response(null, { status: 204 })`（本文2.1節の表）。

ヒント2（手順）:

1. problem+json を作る小さな関数 `problem(status, title, detail?)` を作る（本文2.3節の `problem` と同じ考え方）。
2. URL の id を数にする関数 `toId(id)` を作る。`/^[1-9][0-9]*$/` に合えば `Number(id)`、合わなければ `null`。
3. `GET`: `toId` が `null` か、`getTask` が `null` なら 404。そうでなければ `Response.json(task)`。
4. `DELETE`: 番号付きの順（id → If-Match が有るか → 形）に確かめる。形は `/^"([1-9][0-9]*)"$/.exec(ifMatch)` で、合えば `m[1]` が数の部分。
5. `try` で `await deleteTask({ id, version: Number(m[1]) })`。`catch` で `err instanceof ApiError && err.status < 500` なら、`problem(err.status, err.problem.title ?? '…', err.problem.detail)` を返す。ほかは投げ直す。
6. 最後に、本文の無い 204 を返す。

ヒント3（骨組み）:

```ts
import { ApiError, deleteTask, getTask } from '../../../../lib/api.ts';

const problem = (status: number, title: string, detail?: string) =>
  Response.json({ title, detail }, { status, headers: { 'Content-Type': 'application/problem+json' } });
const toId = (id: string) => (/* ? */ ? Number(id) : null);

export async function GET(_request: Request, { params }: RouteContext<'/api/tasks/[id]'>) {
  const id = toId((await params).id);
  const task = id === null ? null : /* ? */;
  if (task === null) return problem(404, 'タスクが見つかりません');
  return Response.json(task);
}

export async function DELETE(request: Request, { params }: RouteContext<'/api/tasks/[id]'>) {
  const id = toId((await params).id);
  if (id === null) return problem(404, 'タスクが見つかりません');
  const ifMatch = request.headers.get('If-Match');
  if (ifMatch === null) return problem(/* ? */, 'If-Match に、読んだときの ETag を入れて送ってください');
  const m = /^"([1-9][0-9]*)"$/.exec(ifMatch);
  if (m === null) return problem(/* ? */, 'If-Match は "1" のような形です');
  try {
    await deleteTask({ id, version: /* ? */ });
  } catch (err) {
    if (/* ? */) return problem(err.status, err.problem.title ?? 'API が断りました', err.problem.detail);
    throw err;
  }
  return /* ? */;
}
```
