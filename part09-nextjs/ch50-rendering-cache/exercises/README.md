# 第50章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part09/ch50-rendering-cache/exercises/` で行います。最初に `cd exercises` で移動してください。

このフォルダは、第49章の練習問題と同じく、1つの Next.js のアプリです。問題ごとに、`app/` の中にページを作ります。

| 問題 | 種類 | テーマ | 作るファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | ビルドのときに1回だけ作る | `app/built/page.tsx` | 2.1・3.1 |
| 2 | 基本 | 開くたびに作る | `app/now/page.tsx` | 2.1・2.2 |
| 3 | 基本 | URL の値ごとのページを前もって作る | `app/fruits/[name]/page.tsx` | 6 |
| 4 | 基本 | 予想して確かめる（調べる問題） | [predict.md](predict.md) | 2〜7 |
| 5 | 応用 | 数を覚えておく | `lib/count.ts` の `getTaskCount`、`app/count/page.tsx` | 3 |
| 6 | 応用 | 知らせを受けて捨てる | `app/api/revalidate/route.ts` | 4.2 |
| 7 | 応用 | 自分で足したら、すぐ捨てる | `app/count/actions.ts` | 4.1 |
| 8 | 発展 | 2秒ごとに新しくなる数 | `lib/count.ts` の `getFreshCount`、`app/fresh/page.tsx` | 2.1・5 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## 用意してあるもの（書き換えません）

| ファイル | 中身 |
| --- | --- |
| [app/layout.tsx](app/layout.tsx)・[app/page.tsx](app/page.tsx)・[app/not-found.tsx](app/not-found.tsx) | 第49章の練習問題と同じ |
| [lib/api.ts](lib/api.ts)・[lib/status.ts](lib/status.ts) | 第49章 2.2節と同じ |
| [lib/fruits.ts](lib/fruits.ts) | 問題3で使う、くだものの一覧（`apple`・`banana`・`cherry`） |
| [lib/count.ts](lib/count.ts)・[app/count/actions.ts](app/count/actions.ts) | 問題5・7・8 の関数の形だけ。中身は `throw new Error('まだ書いていません')` |
| [next.config.ts](next.config.ts)・[tsconfig.json](tsconfig.json) | 第47章と同じ設定 |
| [app.test.ts](app.test.ts) | 問題1・2・3・5・6・8 のテスト |
| [actions.test.ts](actions.test.ts) | 問題7 のテスト（第49章と同じく、Server Action を関数として呼ぶ） |
| [check-directive.ts](check-directive.ts) | テストで使う道具（第49章と同じ） |

## テストの使い方

```sh
$ npx vitest run app.test.ts -t 問題1    # 問題1
$ npx vitest run actions.test.ts         # 問題7
$ npx vitest run                          # 全部
```

- `app.test.ts` は、API（ポート 9546）を起動し、このフォルダを**ビルドしてから**（`next build`）、本番のサーバ（`next start`、ポート 9547）で動かして確かめます。キャッシュは、本番のサーバでしか本番と同じに動かないからです（本文7節）。始まるまで 30 秒ほどかかります。
- ビルドは、このフォルダの全部のページで行います。どれか1つのページでビルドが失敗すると、`app.test.ts` のテストは全部失敗し、`next build が失敗しました` の後に、ビルドのエラーが出ます。まず、それを直します。
- `-t 問題1` を付けても、ビルドは全部のページで行います。作りかけで、ビルドが通らないページがあるときは、そのファイルの名前を一時的に変えておく（`page.tsx` → `page-wip.tsx` など。`page.tsx` 以外の名前のファイルは、ページにならない）と、ほかの問題を確かめられます。
- 問題5・6・8 は、つながっています。問題6・8 のテストは、問題5 のページも使います。
- 模範解答は、`APP=../solutions npx vitest run app.test.ts`（`actions.test.ts` も同じ）で確かめられます。
- 何も書いていない今のフォルダで `npx vitest run app.test.ts` を動かすと、11 個のうち 9 個が失敗します（問題3の「一覧に無いくだもの」と問題8の「`/count` のほうは変わらない」は、ページが無くても 404 になる・数が出ないので、最初から通ります）。全部できると `Tests  11 passed (11)` です。
- テストは Next.js のビルドとサーバを起動するので、まれに全部が skipped になることがあります。そのときは、もう一度動かしてください。
- 自分の目で確かめるときは、API を `npm run api` で動かし、このフォルダで `npx next build` → `npx next start -p 9540` を動かします。
- `npx tsc` も通してください。

---

## 基本

### 問題1 ビルドのときに1回だけ作る

**目的**: `'use cache'` と `cacheLife('max')` で、ビルドのときに1回だけ作る部分を作ります。

**作るもの**: `app/built/page.tsx` に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `BuiltAt()` | コンポーネント | `'use cache'` と `cacheLife('max')` を書き、作った時刻を出す部品（`async`。キャッシュする部分を部品に分ける） | しない |
| `BuiltPage()` | コンポーネント | 見出しと `BuiltAt` を出すページ | する（`export default`） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

`/built` のページを作ってください（本文2.1・3.1節）。

- 「ビルドした時刻: 2026-11-12T03:04:05.678Z」のように、`new Date().toISOString()` の時刻を出します。
- 何度開いても、同じ時刻（ビルドしたときの時刻）を出します。`'use cache'` と `cacheLife('max')` を使った部品に、時刻を出させます。

| 確かめること | 期待 |
| --- | --- |
| `/built` の文字 | `ビルドした時刻: 2026-12-15T03:04:05.678Z` の形（時刻はビルドしたとき） |
| 1秒あけて、もう一度開く | 同じ時刻 |
| 見出し | なんでもよい（模範解答は `ビルド`） |

- テストは、1つ目の問題で、1個です。書く前は失敗します（ページが無いので 404）。

```sh
$ npx vitest run app.test.ts -t 問題1
      Tests  1 passed | 10 skipped (11)
```

ヒント1（使うもの）: `'use cache'`・`cacheLife('max')`（本文2.1節の表の A）、`new Date().toISOString()`。

ヒント2（手順）:

1. `app/built/page.tsx` を作る（`mkdir -p app/built`）。
2. 時刻を出す `async` の部品を作り、最初の行に `'use cache';`、次に `cacheLife('max');` を書く。
3. ページの関数（`export default`）で、見出しとその部品を出す。

ヒント3（骨組み）:

```tsx
import { cacheLife } from 'next/cache';

async function BuiltAt() {
  /* ? 2行 */
  return <p>ビルドした時刻: {new Date().toISOString()}</p>;
}

export default function BuiltPage() {
  return (
    <>
      <h1>ビルド</h1>
      {/* ? */}
    </>
  );
}
```

### 問題2 開くたびに作る

**目的**: `connection()` で、リクエストが来てから作る部分を作ります。

**作るもの**: `app/now/page.tsx` に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `OpenedAt()` | コンポーネント | `await connection()` の後で、開いた時刻を出す部品（`async`。`<Suspense>` に入れる部分を部品に分ける） | しない |
| `NowPage()` | コンポーネント | 見出しと、`<Suspense>` に入れた `OpenedAt` を出すページ | する（`export default`） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

`/now` のページを作ってください（本文2.1・2.2節）。

- 見出し（`<h1>`）は「今」です。
- 「開いた時刻: 2026-11-12T03:04:05.678Z」のように、開いた時刻（`new Date().toISOString()`）を出します。開くたびに変わります。
- `connection()` を使います。`<Suspense>` に入れるのを忘れると、ビルドが失敗します。

| 確かめること | 期待 |
| --- | --- |
| 見出し | `<h1>今</h1>` |
| `/now` の文字 | `開いた時刻: 2026-12-15T03:04:05.678Z` の形 |
| 1秒あけて、もう一度開く | 違う時刻 |

- 書く前は、1個のテストが失敗します。

```sh
$ npx vitest run app.test.ts -t 問題2
      Tests  1 passed | 10 skipped (11)
```

ヒント1（使うもの）: `await connection()`（`next/server`。本文2.1節の表の C）、`<Suspense fallback={…}>`（`react`）、本文2.2節のエラー。

ヒント2（手順）:

1. 時刻を出す `async` の部品を作り、最初に `await connection();` を書いてから、時刻の `<p>` を返す。
2. ページでは、見出しの下で、その部品を `<Suspense>` で囲む。`fallback` は `<p>開いた時刻: …</p>` など。

ヒント3（骨組み）:

```tsx
import { connection } from 'next/server';
import { Suspense } from 'react';

async function OpenedAt() {
  /* ? */
  return <p>開いた時刻: {new Date().toISOString()}</p>;
}

export default function NowPage() {
  return (
    <>
      <h1>今</h1>
      <Suspense fallback={/* ? */}>
        <OpenedAt />
      </Suspense>
    </>
  );
}
```

### 問題3 URL の値ごとのページを前もって作る

**目的**: `generateStaticParams` で、URL の値ごとのページをビルドのときに前もって作ります。

**作るもの**: `app/fruits/[name]/page.tsx`（`lib/fruits.ts` は完成しているので変えない）に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `generateStaticParams()` | 関数 | `FRUITS` の名前ごとに `{ name }` の配列を返す | する |
| `FruitPage({ params })` | コンポーネント | くだものの名前と色を出すページ（無ければ `notFound()`。`async`） | する（`export default`） |

`/fruits/apple` のようなページを作ってください（本文6節）。

- `lib/fruits.ts` の `findFruit(name)` で、くだものを探します。見出し（`<h1>`）に `label`（「りんご」）、その下に「色: 赤」のように `color` を出します。
- 一覧に無い名前（`/fruits/durian`）なら、`notFound()` にします。
- `generateStaticParams` で、`FRUITS` の3つのページを、ビルドのときに作ります。テストは、ビルドの結果のフォルダ（`.next-test/server/app/fruits/`）に、`apple.html` などがあるかを確かめます。

| URL | 出るもの |
| --- | --- |
| `/fruits/apple` | `<h1>りんご</h1>` と `色: 赤` |
| `/fruits/banana` | `<h1>バナナ</h1>` と `色: 黄` |
| `/fruits/cherry` | `<h1>さくらんぼ</h1>` と `色: 赤` |
| `/fruits/durian` | 404 の「ページが見つかりません」（`app/not-found.tsx`） |

- `generateStaticParams` が返す値は、`[{ name: 'apple' }, { name: 'banana' }, { name: 'cherry' }]` です（フォルダの名前が `[name]` なので、キーは `name`）。
- テストは3個です。書く前は、2個が失敗します（「一覧に無いくだもの」は、ページが無くても 404 なので通ります）。

```sh
$ npx vitest run app.test.ts -t 問題3
      Tests  3 passed | 8 skipped (11)
```

ヒント1（使うもの）: `generateStaticParams`（本文6節の表）、`PageProps<'/fruits/[name]'>` と `await params`（第47章 6節）、`notFound()`、`lib/fruits.ts` の `FRUITS`・`findFruit`。

ヒント2（手順）:

1. `mkdir -p 'app/fruits/[name]'` でフォルダを作る。
2. `generateStaticParams` で、`FRUITS.map((f) => ({ name: f.name }))` を返す。
3. ページで `findFruit((await params).name)` を探す。`undefined` なら `notFound()`。
4. 見つかったら、`label` の見出しと `色: {color}` を出す。

ヒント3（骨組み）:

```tsx
import { notFound } from 'next/navigation';
import { FRUITS, findFruit } from '../../../lib/fruits.ts';

export function generateStaticParams() {
  return /* ? */;
}

export default async function FruitPage({ params }: PageProps<'/fruits/[name]'>) {
  const fruit = findFruit(/* ? */);
  if (fruit === undefined) /* ? */;
  return (
    <>
      <h1>{fruit.label}</h1>
      <p>色: {/* ? */}</p>
    </>
  );
}
```

### 問題4 予想して確かめる（調べる問題）

**目的**: レンダリングとキャッシュの動きを、動かす前に予想します。

**作るもの**: predict.md の予想と、確かめた結果

[predict.md](predict.md) の問いに答えてください。

## 応用

### 問題5 数を覚えておく

**目的**: `'use cache'`・`cacheLife`・`cacheTag` で、タスクの数を覚えておきます。

**作るもの**: `lib/count.ts` の `getTaskCount`・`app/count/page.tsx` に、次の2個を書きます。

| ファイル | 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- | --- |
| `lib/count.ts` | `getTaskCount(): Promise<number>` | 関数 | 名札 `'tasks'` を付けて、1時間覚えておくタスクの数（`async`） | する |
| `app/count/page.tsx` | `CountPage()` | コンポーネント | 覚えておいた数を出すページ（`async`） | する（`export default`） |

2つ作ってください（本文3節）。

1. `lib/count.ts` の `getTaskCount()`: `lib/api.ts` の `listTasks()` でタスクを読み、数を返します。`'use cache'` で覚えておきます。長さは `cacheLife('hours')`、名札は `cacheTag('tasks')` です。
2. `/count` のページ: `getTaskCount()` の数を、「タスクは 5 件」の形で出します。

ビルドのときに読んだ数（テストの API では 5）が、そのまま出続けます。テストは、API に直接タスクを足しても、数が変わらないことを確かめます。

| いつ | `/count` の文字 |
| --- | --- |
| ビルドした後に開く（API には例のタスクが5つ） | `タスクは 5 件` |
| API に直接1つ足してから開く | `タスクは 5 件`（覚えた数のまま） |

| 関数 | 引数 | 戻り値 | 中で使うもの |
| --- | --- | --- | --- |
| `getTaskCount()` | なし | `Promise<number>`（タスクの数） | `'use cache'`・`cacheLife('hours')`・`cacheTag('tasks')`・`listTasks()` の `items.length` |

- 書く前は、問題5の2個のテストが失敗します。

```sh
$ npx vitest run app.test.ts -t '問題5:'   # 「:」まで書く（「問題5・6」のまとまりの名前に合わないように）
      Tests  2 passed | 9 skipped (11)
```

ヒント1（使うもの）: `'use cache'`・`cacheLife`・`cacheTag`（本文3.1節の `getStats`）、`lib/api.ts` の `listTasks()`（`{ items }` を返す）。

ヒント2（手順）:

1. `lib/count.ts` の上に `import { cacheLife, cacheTag } from 'next/cache';` を足す。
2. `getTaskCount` の最初に `'use cache';`、続けて `cacheLife('hours');`・`cacheTag('tasks');`。
3. `const { items } = await listTasks();` で読み、`items.length` を返す。
4. `app/count/page.tsx` を作り、`await getTaskCount()` の数を `タスクは {count} 件` で出す。

ヒント3（骨組み）:

```ts
// lib/count.ts
import { cacheLife, cacheTag } from 'next/cache';
import { listTasks } from './api.ts';

export async function getTaskCount(): Promise<number> {
  'use cache';
  /* ? 長さと名札 */
  const { items } = await listTasks();
  return /* ? */;
}
```

```tsx
// app/count/page.tsx
import { getTaskCount } from '../../lib/count.ts';

export default async function CountPage() {
  const count = /* ? */;
  return (
    <>
      <h1>数</h1>
      <p>タスクは {count} 件</p>
    </>
  );
}
```

### 問題6 知らせを受けて捨てる

**目的**: 外から知らせを受けたら、名札 `'tasks'` の覚えておいたものを古いことにする入り口を作ります。

**作るもの**: `app/api/revalidate/route.ts` に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `SECRET` | 定数 | 合言葉（`REVALIDATE_SECRET`、無ければ `'dev-only-revalidate-secret'`） | しない |
| `POST(request: Request)` | 関数 | 合言葉が合えば `revalidateTag('tasks', 'max')` を呼んで `{ revalidated: true }`、違えば 401 | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

`POST /api/revalidate` の入り口を作ってください（本文4.2節）。

- `Authorization` ヘッダが `Bearer dev-only-revalidate-secret` でなければ、401 の problem+json を返します（合言葉は、環境変数 `REVALIDATE_SECRET` で変えられるようにします）。
- 合っていれば、`revalidateTag('tasks', 'max')` を呼び、`{ "revalidated": true }` を返します。

テストは、知らせた後に `/count` を何度か開き、新しい数になることを確かめます。

| 送るもの | ステータス | 本文 |
| --- | --- | --- |
| `Authorization: Bearer dev-only-revalidate-secret` | 200 | `{"revalidated":true}` |
| `Authorization: Bearer xyz`（違う） | 401 | `Content-Type: application/problem+json` の `{"title":"…"}` |

- 書く前は、問題6の2個のテストが失敗します（問題5ができていないと、2つ目も通りません）。

```sh
$ npx vitest run app.test.ts -t '問題6:'   # 「:」まで書く（「問題5・6」のまとまりの名前に合わないように）
      Tests  2 passed | 9 skipped (11)
```

ヒント1（使うもの）: 本文4.2節の `app/api/revalidate/route.ts`（ほとんどそのまま）。`request.headers.get('Authorization')`、`revalidateTag('tasks', 'max')`、`process.env.REVALIDATE_SECRET ?? '…'`。

ヒント2（手順）:

1. `mkdir -p app/api/revalidate` で、`route.ts` を作る。
2. 合言葉を `process.env.REVALIDATE_SECRET ?? 'dev-only-revalidate-secret'` で決める。
3. `POST` で、ヘッダが `` `Bearer ${SECRET}` `` と違えば、401 の problem+json を返す。
4. 合えば `revalidateTag('tasks', 'max')` を呼んで、`{ revalidated: true }` を返す。

ヒント3（骨組み）:

```ts
import { revalidateTag } from 'next/cache';

const SECRET = process.env.REVALIDATE_SECRET ?? 'dev-only-revalidate-secret';

export function POST(request: Request) {
  if (/* ? */) {
    return Response.json({ title: '合言葉が違います' }, { status: 401, headers: { 'Content-Type': 'application/problem+json' } });
  }
  /* ? */
  return Response.json({ revalidated: true });
}
```

### 問題7 自分で足したら、すぐ捨てる

**目的**: 自分でタスクを足したら、覚えておいた数をすぐに捨てる Server Action を作ります。

**作るもの**: `app/count/actions.ts` に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `addTaskAction` | 関数 | 題名を確かめて `createTask` を呼び、`updateTag('tasks')` の後で `/count` へ送る（だめならエラーの文を返す） | する |

`app/count/actions.ts` に、`addTaskAction(前の結果, FormData)` を書いてください（本文4.1節、第49章 3.2節）。

- フォームの `title` の前後の空白を取り、空なら `'題名を入れてください'`、101 文字以上なら `'題名は 100 文字までです'` を返します。
- `lib/api.ts` の `createTask` でタスクを作ります（締め切りは `null`）。API が 4xx で断ったら、その理由（`ApiError` の `message`）を返します。
- 作れたら、`updateTag('tasks')` を呼んでから、`redirect('/count')` します。

| フォームの `title` | API | `updateTag('tasks')` | 結果 |
| --- | --- | --- | --- |
| `  ねこにごはん `（新しい題名） | 作る（題名は `ねこにごはん`） | 呼ぶ | `redirect('/count')`（値は返さない） |
| `   `（空白だけ） | 呼ばない | 呼ばない | `'題名を入れてください'` を返す |
| `あ` が 101 文字 | 呼ばない | 呼ばない | `'題名は 100 文字までです'` を返す |
| `牛乳を買う`（終わっていない同じ題名がある） | 409 で断る | 呼ばない | `'同じ題名の、終わっていないタスクがあります'`（API の理由）を返す |

- テストでは `redirect` を偽物にしてあり、呼ぶと `REDIRECT /count` というエラーを投げます（本物と同じく、そこで止まる）。テストは、`updateTag` が `redirect` より**先に**呼ばれたかも確かめます。
- 書く前は、4個のうち3個のテストが失敗します（「1行目が `'use server'`」は、ひな形にもう書いてあるので通ります）。

```sh
$ npx vitest run actions.test.ts
      Tests  4 passed (4)
```

ヒント1（使うもの）: `updateTag`（`next/cache`。本文4.1節）、`redirect`（`next/navigation`）、`createTask`・`ApiError`（`lib/api.ts`）、第49章の練習問題3・5と同じ `formData.get`・`trim`。

ヒント2（手順）:

1. `title` を読み、文字でなければ空にし、前後の空白を取る。
2. 空・101 文字以上なら、それぞれの文を返す。
3. `try` で `await createTask({ title, dueDate: null })`。`catch` で `err instanceof ApiError && err.status < 500` なら `err.message` を返す。ほかは投げ直す。
4. `try` の**外で**、`updateTag('tasks')` → `redirect('/count')` の順に呼ぶ（`redirect` はエラーを投げるので、`try` の中だと `catch` に捕まる）。

ヒント3（骨組み）:

```ts
'use server';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { ApiError, createTask } from '../../lib/api.ts';

export async function addTaskAction(_prev: string | null, formData: FormData): Promise<string | null> {
  const value = formData.get('title');
  const title = typeof value === 'string' ? /* ? */ : '';
  if (/* ? */) return '題名を入れてください';
  if (/* ? */) return '題名は 100 文字までです';
  try {
    await createTask({ title, dueDate: null });
  } catch (err) {
    if (/* ? */) return err.message;
    throw err;
  }
  /* ? 名札を捨てる */
  redirect('/count');
}
```

できたら、`/count` のページに、`useActionState` でこの Server Action を使うフォームを足し、`next start` で、足した数がすぐに出ることを確かめてみましょう（テストはしません）。

## 発展

### 問題8 2秒ごとに新しくなる数

**目的**: 2秒ごとに新しくなる数を作り、とても短いキャッシュは前もって作る HTML に入らないことを確かめます。

**作るもの**: `lib/count.ts` の `getFreshCount`・`app/fresh/page.tsx` に、次の3個を書きます。

| ファイル | 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- | --- |
| `lib/count.ts` | `getFreshCount(): Promise<number>` | 関数 | 2秒より古ければ作り直すタスクの数（`async`） | する |
| `app/fresh/page.tsx` | `FreshCount()` | コンポーネント | `getFreshCount()` の数を出す部品（`async`。`<Suspense>` に入れる部分を部品に分ける） | しない |
| `app/fresh/page.tsx` | `FreshPage()` | コンポーネント | 見出しと、`<Suspense>` に入れた `FreshCount` を出すページ | する（`export default`） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

2つ作ってください（本文2.1・5節）。

1. `lib/count.ts` の `getFreshCount()`: `getTaskCount()` と同じくタスクの数を返しますが、覚えておく長さを `cacheLife({ revalidate: 2, expire: 60 })`（2秒より古ければ作り直す）にします。名札は付けません。
2. `/fresh` のページ: 見出しの下に、「タスクは 6 件」の形で数を出します。

テストは、API に直接タスクを足した後、知らせなくても、数秒のうちに新しい数になることを確かめます。ビルドが失敗したら、エラーの文と、本文5節の「とても短いキャッシュ」の説明を読み比べてください。

| いつ | `/fresh` の文字 | `/count` の文字 |
| --- | --- | --- |
| 開く（API のタスクが6つ） | `タスクは 6 件` | 覚えた数のまま（知らせていなければ） |
| API に直接1つ足す | 数秒のうちに `タスクは 7 件` | 変わらない |

- 数はテストの順番で変わります（問題5・6で足したぶん）。テストは、API の本当の数と比べます。
- 書く前は、問題8の2個のうち1個が失敗します（「`/count` のほうは変わらない」は、`/count` が無くても通ります）。

```sh
$ npx vitest run app.test.ts -t 問題8
      Tests  2 passed | 9 skipped (11)
```

ヒント1（使うもの）: `cacheLife({ revalidate: 2, expire: 60 })`（本文5節）、本文5節の「revalidate が 0 か、expire が 5 分より短いと、とても短いキャッシュ」、`<Suspense>`（本文2.1節の D）。

ヒント2（手順）:

1. `getFreshCount` を `getTaskCount` と同じ形で書き、`cacheLife` だけを `{ revalidate: 2, expire: 60 }` にする（`cacheTag` は書かない）。
2. expire が 60 秒（5分より短い）なので、とても短いキャッシュになり、前もって作る HTML には入りません。だから、数を出す部品を `<Suspense>` の中に置きます（置かないとビルドが失敗します）。
3. `app/fresh/page.tsx` で、見出しと、`<Suspense>` に包んだ「数を出す部品」を出す。

ヒント3（骨組み）:

```ts
// lib/count.ts に足す
export async function getFreshCount(): Promise<number> {
  'use cache';
  cacheLife(/* ? */);
  const { items } = await listTasks();
  return items.length;
}
```

```tsx
// app/fresh/page.tsx
import { Suspense } from 'react';
import { getFreshCount } from '../../lib/count.ts';

async function FreshCount() {
  const count = await getFreshCount();
  return <p>タスクは {count} 件</p>;
}

export default function FreshPage() {
  return (
    <>
      <h1>新しい数</h1>
      {/* ? FreshCount を Suspense で包む */}
    </>
  );
}
```
