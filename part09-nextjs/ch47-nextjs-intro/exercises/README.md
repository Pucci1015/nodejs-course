# 第47章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part09/ch47-nextjs-intro/exercises/` で行います。最初に `cd exercises` で移動してください。

このフォルダ自体が、1つの Next.js のアプリです。問題ごとに、`app/` の中にページのファイルを作ります。

| 問題 | 種類 | テーマ | 作るファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | いちばん小さなページ | `app/hello/page.tsx` | 2・3 |
| 2 | 基本 | title とリンク | `app/about/page.tsx` | 3・4・8 |
| 3 | 基本 | URL のパラメータで挨拶する | `app/greet/[name]/page.tsx` ほか | 5.3・6 |
| 4 | 基本 | 予想して確かめる（調べる問題） | [predict.md](predict.md) | 2〜9 |
| 5 | 応用 | API のタスクを並べる | `app/tasks/page.tsx` ほか | 5 |
| 6 | 応用 | 1つのタスクのページと「見つからない」 | `app/tasks/[id]/page.tsx` | 6 |
| 7 | 応用 | 状態で絞り込む | `app/tasks/page.tsx` | 7 |
| 8 | 発展 | ページごとの title と、ページ送り | `app/tasks/[id]/page.tsx`、`app/pages/page.tsx` ほか | 6・7・8 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## 用意してあるもの（書き換えません）

| ファイル | 中身 |
| --- | --- |
| [app/layout.tsx](app/layout.tsx) | ルートのレイアウト。title の template は `'%s | 練習問題'` |
| [app/page.tsx](app/page.tsx) | `/` のページ |
| [app/not-found.tsx](app/not-found.tsx) | 「ページが見つかりません」 |
| [lib/api.ts](lib/api.ts) | 本文5.1節の `lib/api.ts` に、`listTasks` の `limit`（何件ずつ読むか）を足したもの |
| [next.config.ts](next.config.ts)・[tsconfig.json](tsconfig.json) | 本文2.1節と同じ設定 |
| [app.test.ts](app.test.ts) | テスト |

## テストの使い方

テストは、練習用の API（ポート 9516）と、このフォルダの Next.js の開発サーバ（ポート 9517）を**自分で起動して**、ページを HTTP で読んで確かめます。`npm run api` や `npx next dev` を動かしていなくても、動かしたままでも、使えます。

```sh
$ npx vitest run app.test.ts             # 全部の問題
$ npx vitest run app.test.ts -t 問題5    # 問題5だけ（-t は、名前に「問題5」が入るテストだけを動かすオプション）
```

- `npx vitest run` は、第8部で使った Vitest でテストを動かすコマンドです。最初は、作っていないページが 404 になるので、ほとんど失敗します。すべて成功すれば完成です。
- 起動に 10 秒ほど、ページを初めて開くときにも数秒かかります。
- 模範解答は `APP=../solutions npx vitest run app.test.ts` で確かめられます（`APP` で、テストする Next.js のアプリのフォルダを変えます）。
- 自分の目でも確かめるときは、1つ目のターミナルで `npm run api`（`~/dev/part09` で）、2つ目のターミナルで `npx next dev -p 9510`（このフォルダで）を動かし、`http://localhost:9510/hello` などを開きます。
- `npx tsc` と `npx eslint .` も通してください。

---

## 基本

### 問題1 いちばん小さなページ

**目的**: Next.js の、いちばん小さなページを作ります。フォルダの名前がそのまま URL になることを確かめます。

**作るもの**: `app/hello/page.tsx` に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `HelloPage()` | コンポーネント | `<h1>こんにちは、Next.js</h1>` を返すページ | する（`export default`） |

`/hello` を開くと、見出し（`<h1>`）に「こんにちは、Next.js」と出るページを作ってください（本文2・3節）。

- ファイルは `app/hello/page.tsx` の1つだけです。`export default` で部品を出します。
- テストは、HTML の中に `<h1>こんにちは、Next.js</h1>` があることを確かめます。

- 書く前は、1個のテストが失敗します。

```sh
$ npx vitest run app.test.ts -t 問題1
      Tests  1 passed | 12 skipped (13)
```

ヒント1（使うもの）: 本文2.2節の `app/page.tsx` と、3.1節の表（フォルダの名前が URL）。

ヒント2（手順）:

1. `app/hello/` のフォルダを作る
2. その中に `page.tsx` を作り、`export default function HelloPage()` で `<h1>` を返す

ヒント3（骨組み）:

```tsx
export default function HelloPage() {
  return /* ? */;
}
```

### 問題2 title とリンク

**目的**: ページの title を `metadata` で決め、`Link` でホームへ戻れるページを作ります。

**作るもの**: `app/about/page.tsx` に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `metadata` | 定数 | ページの title（`'このアプリについて'`） | する |
| `AboutPage()` | コンポーネント | 見出しと、「ホームへ」のリンクを出すページ | する（`export default`） |

`/about` のページを作ってください（本文3・4・8節）。

- ブラウザのタブの title が「このアプリについて | 練習問題」になる（レイアウトの template を使う）
- 「ホームへ」という文字の、`/` へのリンクがある（`next/link` の `Link` を使う）

| 確かめること | 期待 |
| --- | --- |
| `/about` の `<title>` | `このアプリについて \| 練習問題`（ページは `'このアプリについて'` だけを返し、` \| 練習問題` はレイアウトの template が足す） |
| リンク | `<a href="/">ホームへ</a>` |

- 書く前は、2個のテストが失敗します。

```sh
$ npx vitest run app.test.ts -t 問題2
      Tests  2 passed | 11 skipped (13)
```

ヒント1（使うもの）: 本文3.1節の `export const metadata`、8節の title の template、3.3節の `Link`。

ヒント2（手順）:

1. `app/about/page.tsx` で `export const metadata: Metadata = { title: … }`（` | 練習問題` は書かない）
2. 部品の中に `<Link href="/">ホームへ</Link>`

ヒント3（骨組み）:

```tsx
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: /* ? */ };

export default function AboutPage() {
  return (
    <>
      <h1>このアプリについて</h1>
      <p>{/* ? */}</p>
    </>
  );
}
```

### 問題3 URL のパラメータで挨拶する

**目的**: URL の一部（`[name]`）を `params` で受け取るページを作ります。`params` は Promise なので、待つ間に出す `loading.tsx` も置きます。

**作るもの**: `app/greet/[name]/page.tsx`・`app/greet/[name]/loading.tsx` に、次の2個を書きます。

| ファイル | 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- | --- |
| `app/greet/[name]/page.tsx` | `GreetPage({ params })` | コンポーネント | `await params` の `name` を元の文字に戻して挨拶するページ（`async`） | する（`export default`） |
| `app/greet/[name]/loading.tsx` | `Loading()` | コンポーネント | 待っている間に出す文 | する（`export default`） |

`/greet/alice` を開くと「こんにちは、alice さん」、`/greet/ねこ` を開くと「こんにちは、ねこ さん」と出るページを作ってください（本文5.3・6節）。

- `params` は Promise です。待つ間に出す `loading.tsx` も置きます（置かないと、開発サーバに `Next.js encountered runtime data during prerendering` と出ます）。
- `params` の値はエスケープされたままです（本文6.1節）。

| 開く URL | `await params` | 出す文 |
| --- | --- | --- |
| `/greet/alice` | `{ name: 'alice' }` | `こんにちは、alice さん` |
| `/greet/ねこ`（ブラウザは `/greet/%E3%81%AD%E3%81%93` を送る） | `{ name: '%E3%81%AD%E3%81%93' }` | `こんにちは、ねこ さん` |

- 文を出す要素は `<p>` でも `<h1>` でもかまいません（テストは文だけを見ます）。

- 書く前は、2個のテストが失敗します。

```sh
$ npx vitest run app.test.ts -t 問題3
      Tests  2 passed | 11 skipped (13)
```

ヒント1（使うもの）: 本文6.1節の表（`[id]` のフォルダ・`await params`・`PageProps`・`decodeURIComponent`）、5.3節の `loading.tsx`。

ヒント2（手順）:

1. `app/greet/[name]/page.tsx` を作る（フォルダの名前は `[name]`）
2. 部品を `async` にし、`const { name } = await params`
3. `decodeURIComponent(name)` を文に入れる
4. 同じフォルダに `loading.tsx`（`<p>読み込んでいます…</p>` を返すだけ）

ヒント3（骨組み）:

```tsx
export default async function GreetPage({ params }: PageProps<'/greet/[name]'>) {
  const { name } = /* ? */;
  return <p>こんにちは、{/* ? */} さん</p>;
}
```

`PageProps` が見つからないと `npx tsc` に言われたら、`npx next typegen` を先に打ちます（本文6.1節）。

### 問題4 予想して確かめる（調べる問題）

**目的**: Next.js のページの動きを、動かす前に予想します。

**作るもの**: predict.md の予想と、確かめた結果

[predict.md](predict.md) の問いに答えてください。

## 応用

### 問題5 API のタスクを並べる

**目的**: Server Component の中で API を `await` で読み、一覧のページを作ります。

**作るもの**: `app/tasks/page.tsx`・`app/tasks/loading.tsx` に、次の3個を書きます。

| ファイル | 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- | --- |
| `app/tasks/page.tsx` | `metadata` | 定数 | ページの title（`'タスクの一覧'`。テストは確かめないので、無くてもかまいません） | する |
| `app/tasks/page.tsx` | `TasksPage({ searchParams })` | コンポーネント | `listTasks()` で読んだタスクの題名を、リンクの `<li>` で並べるページ（`async`。`searchParams` は問題7で使う） | する（`export default`） |
| `app/tasks/loading.tsx` | `Loading()` | コンポーネント | 読み込んでいる間に出す文 | する（`export default`） |

**使うもの（思い出す）**（`lib/api.ts` の関数。API が 2xx を返さなければ、どれも Promise が `ApiError` で失敗します）:

| 呼び方 | 返すもの |
| --- | --- |
| `await listTasks({ status, cursor, limit })` | **Promise**（`await` すると `{ items: Task[], nextCursor: string \| null }`）。どの引数も省略できる |
| `await getTask(id)` | **Promise**（`await` するとタスクか、無ければ `null`） |

ページの部品を `async function` にすると、中で `await` できます（Server Component。本文5節）。リンクは `next/link` の `` <Link href={`/tasks/${t.id}`}> ``、並べるときは `key={t.id}`（第41章）。


`/tasks` を開くと、練習用の API のタスクの題名を、`<ul>` の中の `<li>` で並べるページを作ってください（本文5節）。

- 題名は、そのタスクのページ（`/tasks/1` など）へのリンクにします。
- `lib/api.ts` の `listTasks()` を使います。
- 読み込んでいる間に出す `loading.tsx` も置きます。
- テストの API には、例のタスクが5つ入っています（1 牛乳を買う・2 第9部を読む（作業中）・3 部屋の掃除・4 レポートを出す・5 本を返す）。

期待する HTML（`<ul>` の中だけ。`<li>` は5つ）:

```html
<ul>
  <li><a href="/tasks/1">牛乳を買う</a></li>
  <li><a href="/tasks/2">第9部を読む</a></li>
  …
  <li><a href="/tasks/5">本を返す</a></li>
</ul>
```

- テストは、ステータスが 200 で、`<li>` がちょうど5つあることを確かめます。ページのほかの所（メニューなど）に `<li>` を置かないでください。

- 書く前は、1個のテストが失敗します。

```sh
$ npx vitest run app.test.ts -t 問題5
      Tests  1 passed | 12 skipped (13)
```

ヒント1（使うもの）: 本文5.2節の `app/tasks/page.tsx` と、5.3節の `loading.tsx`。

ヒント2（手順）:

1. `app/tasks/page.tsx` を `async` の部品にし、`const { items } = await listTasks()`
2. `items.map` で `<li key={t.id}><Link href={…}>{t.title}</Link></li>`
3. `app/tasks/loading.tsx` を置く

ヒント3（骨組み）:

```tsx
import Link from 'next/link';
import { listTasks } from '../../lib/api.ts';

export default async function TasksPage() {
  const { items } = await listTasks();
  return (
    <ul>
      {items.map((t) => (
        <li key={t.id}>
          <Link href={/* ? */}>{t.title}</Link>
        </li>
      ))}
    </ul>
  );
}
```

### 問題6 1つのタスクのページと「見つからない」

**目的**: 1つのタスクのページを作り、無いタスクや正しくない id を `notFound()` で「見つからない」にします。

**作るもの**: `app/tasks/[id]/page.tsx` に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `loadTask(params)` | 関数 | id を確かめて（数字だけでなければ `notFound()`）タスクを読み、無ければ `notFound()`。問題8の `generateMetadata` でも使うので、関数にまとめておく | しない |
| `TaskPage({ params })` | コンポーネント | 題名の見出しと、状態の日本語を出すページ（`async`） | する（`export default`） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

`/tasks/2` を開くと、見出しにタスクの題名（「第9部を読む」）、その下に状態を日本語（「作業中」）で出すページを作ってください（本文6節）。

- 無いタスク（`/tasks/99`）、数字でない id（`/tasks/abc`・`/tasks/0`・`/tasks/1.5`）は、`notFound()` で「見つからない」にします。
- `lib/api.ts` の `getTask(id)` は、無ければ `null` を返します。

| 開く URL | 出るもの |
| --- | --- |
| `/tasks/2` | `<h1>第9部を読む</h1>` と、`作業中` の文 |
| `/tasks/99` | 「ページが見つかりません」（API が 404 → `getTask` が `null`） |
| `/tasks/abc`・`/tasks/0`・`/tasks/1.5` | 「ページが見つかりません」（API に聞く前に断る） |

- 状態の日本語は `lib/api.ts` の `STATUS_LABELS` を使います。

- 書く前は、2個のテストが失敗します。

```sh
$ npx vitest run app.test.ts -t 問題6
      Tests  2 passed | 11 skipped (13)
```

ヒント1（使うもの）: 本文6.1節の `app/tasks/[id]/page.tsx`（`loadTask`・正規表現 `/^[1-9][0-9]*$/`・`notFound()`）。

ヒント2（手順）:

1. `await params` で `id` を取り出す
2. 正規表現に合わなければ `notFound()`
3. `await getTask(Number(id))` が `null` なら `notFound()`
4. `<h1>{task.title}</h1>` と `STATUS_LABELS[task.status]`

ヒント3（骨組み）:

```tsx
async function loadTask(params: Promise<{ id: string }>) {
  const { id } = await params;
  if (!/^[1-9][0-9]*$/.test(id)) notFound();
  const task = await getTask(Number(id));
  if (/* ? */) notFound();
  return task;
}

export default async function TaskPage({ params }: PageProps<'/tasks/[id]'>) {
  const task = await loadTask(params);
  return (
    <>
      <h1>{task.title}</h1>
      <p>状態: {/* ? */}</p>
    </>
  );
}
```

### 問題7 状態で絞り込む

**目的**: `searchParams` で一覧を絞り込み、今の条件のリンクに `aria-current` を付けます。条件が URL にあるので、再読み込みしても残ります。

**作るもの**: 問題5の `app/tasks/page.tsx` を直す に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `TasksPage({ searchParams })` | コンポーネント | `?status=` を `isStatus` で確かめて `listTasks({ status })` で読み、上に4つの絞り込みのリンクを置く | する（`export default`） |

問題5の `/tasks` を、`?status=…` で絞り込めるようにしてください（本文7節）。

- `/tasks?status=doing` なら、作業中のタスクだけを並べます。知らない値（`?status=xyz`）は、絞り込まないのと同じにします。
- 一覧の上に、「全部」（`/tasks`）・「未着手」（`/tasks?status=todo`）・「作業中」・「完了」のリンクを置きます。
- 今の条件のリンクにだけ、`aria-current="page"` を付けます。

| 開く URL | 並ぶタスク | `aria-current="page"` が付くリンク |
| --- | --- | --- |
| `/tasks` | 5つ全部 | 全部 |
| `/tasks?status=doing` | 第9部を読む だけ | 作業中 |
| `/tasks?status=todo` | 作業中・完了でないもの | 未着手 |
| `/tasks?status=xyz` | 5つ全部 | 全部 |

- リンクの `href` は、`/tasks`・`/tasks?status=todo`・`/tasks?status=doing`・`/tasks?status=done` です。

- 書く前は、3個のテストが失敗します。

```sh
$ npx vitest run app.test.ts -t 問題7
      Tests  3 passed | 10 skipped (13)
```

ヒント1（使うもの）: 本文7節の `app/tasks/page.tsx`（`await searchParams`・`isStatus`・`aria-current`）と、その下の表。

ヒント2（手順）:

1. 部品の引数を `{ searchParams }: PageProps<'/tasks'>` にし、`const { status } = await searchParams`
2. `const current = isStatus(status) ? status : undefined`
3. `listTasks({ status: current })`
4. 「全部」と、`STATUSES.map` で3つのリンク。`aria-current={current === s ? 'page' : undefined}`

ヒント3（骨組み）:

```tsx
export default async function TasksPage({ searchParams }: PageProps<'/tasks'>) {
  const { status } = await searchParams;
  const current = isStatus(status) ? status : undefined;
  const { items } = await listTasks({ status: current });
  return (
    <>
      <nav aria-label="状態で絞り込む">
        <Link href="/tasks" aria-current={/* ? */}>全部</Link>
        {STATUSES.map((s) => (
          <Link key={s} href={`/tasks?status=${s}`} aria-current={/* ? */}>
            {STATUS_LABELS[s]}
          </Link>
        ))}
      </nav>
      {/* 問題5の <ul> */}
    </>
  );
}
```

## 発展

### 問題8 ページごとの title と、ページ送り

**目的**: タスクごとの title を `generateMetadata` で作り、`nextCursor` を使った「次へ」のページ送りを作ります。

**作るもの**: `app/tasks/[id]/page.tsx`（問題6に足す）・`app/pages/page.tsx`・`app/pages/loading.tsx` に、次の3個を書きます。

| ファイル | 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- | --- |
| `app/tasks/[id]/page.tsx` | `generateMetadata({ params })` | 関数 | 問題6の `loadTask` でタスクを読み、`{ title: task.title }` を返す（`async`） | する |
| `app/pages/page.tsx` | `PagesPage({ searchParams })` | コンポーネント | `listTasks({ limit: 3, cursor })` で3件ずつ並べ、`nextCursor` があれば「次へ」のリンクを出す（`async`） | する（`export default`） |
| `app/pages/loading.tsx` | `Loading()` | コンポーネント | 読み込んでいる間に出す文 | する（`export default`） |

2つ作ってください（本文6・7・8節）。

1. 問題6の `/tasks/[id]` のページの title を、「（タスクの題名） | 練習問題」にします（`/tasks/1` なら「牛乳を買う | 練習問題」）。
2. `/pages` を作ります。タスクを**3件ずつ**（`listTasks({ limit: 3 })`）、題名を `<li>` で並べます。API の応答の `nextCursor` が `null` でなければ、「次へ」という文字の、`/pages?cursor=（nextCursor）` へのリンクを置きます。`/pages?cursor=…` を開くと、その続きの3件（例のタスクなら2件）を出します。

| 開く URL | `<li>` | 「次へ」 |
| --- | --- | --- |
| `/pages` | 牛乳を買う・第9部を読む・部屋の掃除 | `/pages?cursor=eyJkIjp7…` へのリンク |
| 「次へ」の先 | レポートを出す・本を返す | 無い（`nextCursor` が `null`） |

- `nextCursor` は `eyJkIjp7InMiOi…` のような長い文字です（中身は気にしなくてよい。API が次の位置を覚えるための印）。
- `/pages?cursor=a&cursor=b` のように2回書かれたときは、カーソル無しと同じにしてかまいません。

- 書く前は、2個のテストが失敗します。

```sh
$ npx vitest run app.test.ts -t 問題8
      Tests  2 passed | 11 skipped (13)
```

ヒント1（使うもの）: 本文6.1節の `generateMetadata`、7節の `searchParams` の表（`typeof v === 'string'`）、`encodeURIComponent`（第2部 第7章）、`lib/api.ts` の `listTasks({ cursor, limit })`。

ヒント2（手順）:

1. `app/tasks/[id]/page.tsx` に `export async function generateMetadata({ params })` を足し、`loadTask(params)` の題名を `{ title }` で返す
2. `app/pages/page.tsx`: `const { cursor } = await searchParams`。文字のときだけ `listTasks` に渡し、`limit: 3`
3. `nextCursor !== null` なら「次へ」の `<Link>`。`href` は `` `/pages?cursor=${encodeURIComponent(nextCursor)}` ``
4. `app/pages/loading.tsx` も置く

ヒント3（骨組み）:

```tsx
export default async function PagesPage({ searchParams }: PageProps<'/pages'>) {
  const { cursor } = await searchParams;
  const { items, nextCursor } = await listTasks({ cursor: /* ? 文字のときだけ */, limit: 3 });
  return (
    <>
      <ul>
        {items.map((t) => (
          <li key={t.id}>{t.title}</li>
        ))}
      </ul>
      {nextCursor !== null && <Link href={/* ? */}>次へ</Link>}
    </>
  );
}
```

