# 第48章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part09/ch48-server-client/exercises/` で行います。最初に `cd exercises` で移動してください。

このフォルダは、第47章の練習問題と同じく、1つの Next.js のアプリです。問題1〜3・6〜8 は `components/` の部品を、問題5 は `app/` のページを作ります。

| 問題 | 種類 | テーマ | 作るファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | 押すと増えるボタン | `components/LikeButton.tsx` | 2 |
| 2 | 基本 | 今のページが分かるリンク | `components/NavLink.tsx` | 6.1 |
| 3 | 基本 | 押すと答えが見える部品 | `components/Spoiler.tsx` | 3.2 |
| 4 | 基本 | 予想して確かめる（調べる問題） | [predict.md](predict.md) | 2〜6 |
| 5 | 応用 | 2つの部分を別々に流すページ | `app/overview/page.tsx` | 5.1・5.2 |
| 6 | 応用 | 状態を選んで URL を変える | `components/StatusFilter.tsx` | 6.2 |
| 7 | 応用 | Promise を use で待つ | `components/TaskTotal.tsx` | 5.3 |
| 8 | 発展 | API の知らせでページを読み直す | `components/LiveRefresh.tsx` | 6.3 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## 用意してあるもの（書き換えません）

| ファイル | 中身 |
| --- | --- |
| [app/layout.tsx](app/layout.tsx)・[app/page.tsx](app/page.tsx)・[app/not-found.tsx](app/not-found.tsx) | 第47章の練習問題と同じ。title の template は `'%s | 練習問題'` |
| [lib/api.ts](lib/api.ts) | 本文4.1節の `lib/api.ts`（`import 'server-only'` 付き） |
| `components/` の6つのファイル | 問題の部品の「形」だけ。中身は `throw new Error('まだ書いていません')` |
| [next.config.ts](next.config.ts)・[tsconfig.json](tsconfig.json) | 第47章と同じ設定 |
| `*.test.tsx` | 問題1〜3・6〜8 のテスト（部品を、ブラウザの代わりの jsdom で描いて確かめる。第8部と同じ） |
| [app.test.ts](app.test.ts) | 問題5 のテスト（API と Next.js を起動して、ページを HTTP で読む。第47章と同じ） |
| [check-use-client.ts](check-use-client.ts) | テストで使う道具（ファイルの1行目が `'use client'` かを確かめる） |

## テストの使い方

```sh
$ npx vitest run LikeButton.test.tsx     # 問題1（ほかの問題も、ファイルの名前を替える）
$ npx vitest run app.test.ts             # 問題5（API をポート 9526、Next.js をポート 9527 で、自分で起動する）
```

- 最初は、部品が `まだ書いていません` のエラーを投げるので、すべて失敗します。すべて成功すれば完成です。
- 問題1〜3・6〜8 のテストは、ファイルの1行目が `'use client';` かも確かめます。
- 問題2・6・8 のテストは、`next/navigation` の `usePathname`・`useSearchParams`・`useRouter` を、テストの中で偽物に替えています（`vi.mock`）。ブラウザも Next.js も無いところで、「今の URL」や「`router.replace` が呼ばれたか」を決めたり調べたりするためです。
- 模範解答は、`MODULE=../solutions/components/LikeButton.tsx npx vitest run LikeButton.test.tsx`、問題5は `APP=../solutions npx vitest run app.test.ts` で確かめられます。
- 自分の目でも確かめるときは、部品を `app/page.tsx` 以外の、自分で作ったページ（例えば `app/try/page.tsx`）に置いて、`npx next dev -p 9520` で開きます（`npm run api` も動かしておく）。
- `npx tsc` も通してください。

---

## 基本

### 問題1 押すと増えるボタン

**目的**: `useState` を使う、いちばん小さな Client Component を作ります。`'use client'` の境界を確かめます。

**作るもの**: `components/LikeButton.tsx` に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `LikeButton()` | コンポーネント | 押すたびに「いいね N」の数が増えるボタン（1行目は `'use client'`） | する |

`components/LikeButton.tsx` に、`LikeButton` という部品を書いてください（本文2節）。

- 最初は「いいね 0」という文字のボタン（`<button type="button">`）で、押すたびに「いいね 1」「いいね 2」…と増えます。
- `useState` を使うので、Client Component にします。

| 操作 | ボタンの文字 |
| --- | --- |
| 最初 | `いいね 0` |
| 1回押す | `いいね 1` |
| 3回押す | `いいね 3` |

- 書く前は、3個のテストがすべて失敗します（1つは「1行目が `'use client'`」の確かめ）。

```sh
$ npx vitest run LikeButton.test.tsx
      Tests  3 passed (3)
```

ヒント1（使うもの）: 本文2.1節の `Counter`（`'use client'`・`useState`・更新関数 `(c) => c + 1`）。

ヒント2（手順）:

1. 1行目に `'use client';`
2. `const [likes, setLikes] = useState(0)`
3. `<button type="button" onClick={…}>いいね {likes}</button>`

ヒント3（骨組み）:

```tsx
'use client';
import { useState } from 'react';

export function LikeButton() {
  const [likes, setLikes] = useState(0);
  return (
    <button type="button" onClick={() => setLikes(/* ? */)}>
      いいね {likes}
    </button>
  );
}
```

### 問題2 今のページが分かるリンク

**目的**: `usePathname()` で今のパスを読み、今のページのリンクに `aria-current` を付けます。

**作るもの**: `components/NavLink.tsx` に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `NavLink({ href, children })` | コンポーネント | `Link` で作るリンク（今のページなら `aria-current="page"`） | する |

`components/NavLink.tsx` に、`NavLink` という部品を書いてください（本文6.1節）。`<NavLink href="/about">このアプリについて</NavLink>` のように使います。

- `next/link` の `Link` で、`href` へのリンクを作り、`children` を中に入れます。
- 今のページなら、リンクに `aria-current="page"` を付けます。今のページでなければ、`aria-current` を付けません（`undefined` を渡す）。
- 「今のページ」は、URL のパス（`usePathname()`）が `href` と同じか、`href` の下の階層（`href` が `/tasks` なら `/tasks/3` も）のときです。ただし `/tasks-old` は `/tasks` の下ではありません。また、`href` が `/` のリンクは、パスがちょうど `/` のときだけ今のページです。

| `href` | 今のパス（`usePathname()`） | `aria-current` |
| --- | --- | --- |
| `/about` | `/about` | `"page"` |
| `/about` | `/tasks` | 付けない |
| `/tasks` | `/tasks/3` | `"page"` |
| `/tasks` | `/tasks-old` | 付けない |
| `/` | `/` | `"page"` |
| `/` | `/tasks` | 付けない |

- 書く前は、6個のテストがすべて失敗します（1つは「1行目が `'use client'`」の確かめ）。

```sh
$ npx vitest run NavLink.test.tsx
      Tests  6 passed (6)
```

ヒント1（使うもの）: 本文6.1節の `NavLinksView`（`current` の式）と、6.2節の後の表（`usePathname`）。

ヒント2（手順）:

1. 1行目に `'use client';`、`const pathname = usePathname()`
2. `href === '/'` なら `pathname === '/'`、そうでなければ「`pathname === href`」か「`pathname` が `` `${href}/` `` で始まる（`startsWith`）」
3. `<Link href={href} aria-current={current ? 'page' : undefined}>{children}</Link>`

ヒント3（骨組み）:

```tsx
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const pathname = usePathname();
  const current = href === '/' ? /* ? */ : pathname === href || /* ? */;
  return (
    <Link href={href} aria-current={current ? 'page' : undefined}>
      {children}
    </Link>
  );
}
```

`startsWith` に `` `${href}/` `` と `/` まで付けて渡すのは、`/tasks-old` を `/tasks` の下にしないためです。

### 問題3 押すと答えが見える部品

**目的**: Server Component から渡された `children` を、Client Component で開いたり閉じたりします。

**作るもの**: `components/Spoiler.tsx` に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `Spoiler({ children })` | コンポーネント | 「答えを見る」ボタンと、`children` を入れた `<div>`（`aria-expanded`・`aria-controls`・`hidden`） | する |

`components/Spoiler.tsx` に、`Spoiler` という部品を書いてください（本文3.2節）。`<Spoiler><p>答えは 42</p></Spoiler>` のように使います。

- 「答えを見る」という文字のボタンと、`children` を入れた `<div>` を出します。最初は `<div>` に `hidden` を付けて隠します。
- ボタンを押すと答えが見え、ボタンの文字は「答えを隠す」になります。もう一度押すと、元に戻ります。
- ボタンには、開いているかを表す `aria-expanded` と、答えの `<div>` の `id` を指す `aria-controls` を付けます。`id` は、同じ部品を2つ置いてもぶつからないように作ります。

| 操作 | ボタンの文字 | `aria-expanded` | 答えの `<div>` |
| --- | --- | --- | --- |
| 最初 | `答えを見る` | `"false"` | `hidden` |
| 1回押す | `答えを隠す` | `"true"` | 見える |
| もう1回押す | `答えを見る` | `"false"` | `hidden` |

- 書く前は、5個のテストがすべて失敗します（1つは「1行目が `'use client'`」の確かめ）。

```sh
$ npx vitest run Spoiler.test.tsx
      Tests  5 passed (5)
```

ヒント1（使うもの）: 本文3.2節の `Collapsible` と、その後の表（`useId`・`aria-expanded`・`aria-controls`・`hidden`）。

ヒント2（手順）:

1. 1行目に `'use client';`。`const [open, setOpen] = useState(false)`、`const id = useId()`
2. ボタン: `aria-expanded={open}`・`aria-controls={id}`・押したら `setOpen((o) => !o)`。文字は `open` で選ぶ
3. `<div id={id} hidden={!open}>{children}</div>`

ヒント3（骨組み）:

```tsx
export function Spoiler({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        {/* ? */}
      </button>
      <div id={id} hidden={/* ? */}>
        {children}
      </div>
    </div>
  );
}
```

### 問題4 予想して確かめる（調べる問題）

**目的**: Server Component と Client Component の動きを、動かす前に予想します。

**作るもの**: predict.md の予想と、確かめた結果

[predict.md](predict.md) の問いに答えてください。

## 応用

### 問題5 2つの部分を別々に流すページ

**目的**: ページの2つの部分を別々の `<Suspense>` に入れ、遅いほうを待たずに先に送ります。

**作るもの**: `app/overview/page.tsx` に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `metadata` | 定数 | ページの title（`'概要'`） | する |
| `Doing()` | コンポーネント | 作業中のタスクを読んで `<ul>` で並べる部品（`async`。1つ目の `<Suspense>` の中に置く） | しない |
| `TodoCount()` | コンポーネント | 未着手のタスクを読んで「未着手: N 件」を出す部品（`async`。2つ目の `<Suspense>` の中に置く） | しない |
| `OverviewPage()` | コンポーネント | 見出しと、2つの `<Suspense>` を並べるページ | する（`export default`） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**使うもの（思い出す）**（`lib/api.ts` の関数。API が 2xx を返さなければ、どれも Promise が `ApiError` で失敗します）:

| 呼び方 | 返すもの |
| --- | --- |
| `await listTasks({ status, cursor, limit })` | **Promise**（`await` すると `{ items: Task[], nextCursor: string \| null }`）。どの引数も省略できる |
| `await getTask(id)` | **Promise**（`await` するとタスクか、無ければ `null`） |


`/overview` のページ（`app/overview/page.tsx`）を作ってください（本文5.1・5.2節）。

- title は「概要 | 練習問題」、見出し（`<h1>`）は「概要」です。見出しは、API を待たずに出します。
- 見出しの下に、2つの部分を置きます。それぞれを、別々の `<Suspense>` に入れます。
  1. 作業中のタスクの題名を `<ul>` と `<li>` で並べる部分。待つ間の `fallback` は `<p>作業中のタスクを読んでいます…</p>`
  2. 未着手のタスクの数を `<p>未着手: 4 件</p>` の形で出す部分。待つ間の `fallback` は `<p>未着手を数えています…</p>`
- `lib/api.ts` の `listTasks({ status: 'doing' })` のように、状態で絞って読めます。
- テストの API には、例のタスクが5つ入っています（1 牛乳を買う・2 第9部を読む（作業中）・3 部屋の掃除・4 レポートを出す・5 本を返す）。
- テストは、最初に送られる HTML に、2つの `fallback` の文が入っていることも確かめます（`<Suspense>` を使わずに、ページ全体で `await` すると、入りません）。

| 確かめること | 期待 |
| --- | --- |
| `<title>` | `概要 \| 練習問題` |
| 見出し | `<h1>概要</h1>` |
| 作業中の一覧 | `<li>第9部を読む</li>` |
| 未着手の数 | `未着手: 4 件`（React が `未着手: <!-- -->4<!-- --> 件` のように印を入れるが、テストは、タグと印を除いた文字で比べる） |
| 最初の HTML | `作業中のタスクを読んでいます…` と `未着手を数えています…` が入っている（本文5.2節の `curl` と同じ） |

- 書く前は、3個のテストがすべて失敗します。

```sh
$ npx vitest run app.test.ts
      Tests  3 passed (3)
```

ヒント1（使うもの）: 本文5.2節の `DashboardPage`（`async` の小さな部品を、それぞれ `<Suspense>` で包む）と、第47章 3.1節の `metadata`。

ヒント2（手順）:

1. `export const metadata: Metadata = { title: '概要' }`
2. `async function Doing()`: `listTasks({ status: 'doing' })` の題名を `<ul>` に
3. `async function TodoCount()`: `listTasks({ status: 'todo' })` の `items.length` を `<p>未着手: … 件</p>` に
4. ページの部品（`async` にしない）: `<h1>概要</h1>` と、2つの `<Suspense fallback={…}>`

ヒント3（骨組み）:

```tsx
async function Doing() {
  const { items } = await listTasks({ status: 'doing' });
  return <ul>{items.map((t) => <li key={t.id}>{t.title}</li>)}</ul>;
}

async function TodoCount() {
  const { items } = await listTasks(/* ? */);
  return <p>未着手: {items.length} 件</p>;
}

export default function OverviewPage() {
  return (
    <>
      <h1>概要</h1>
      <Suspense fallback={<p>作業中のタスクを読んでいます…</p>}>
        <Doing />
      </Suspense>
      <Suspense fallback={/* ? */}>
        <TodoCount />
      </Suspense>
    </>
  );
}
```

### 問題6 状態を選んで URL を変える

**目的**: `useSearchParams()` と `router.replace` で、選んだ状態を URL の `?status=` にします。

**作るもの**: `components/StatusFilter.tsx` に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `OPTIONS` | 定数 | 選択肢の `[値, 文字]` の配列（「すべて」は `''`） | しない |
| `StatusFilter()` | コンポーネント | 「状態」の `<select>`（選ぶと URL を変える） | する |
| `choose(status: string)` | 関数 | `StatusFilter` の中で、今の検索パラメータの `status` を変えて（`''` なら消して）`router.replace` を呼ぶ | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

`components/StatusFilter.tsx` に、`StatusFilter` という部品を書いてください（本文6.2節）。

- 「状態」という文字の `<label>` の中に、`<select>` を置きます。選択肢は、順に「すべて」（値 `''`）・「未着手」（`todo`）・「作業中」（`doing`）・「完了」（`done`）です。
- 最初に選ばれているのは、今の URL の `?status=` の値です（無ければ「すべて」）。`useSearchParams()` で読みます。
- 選ぶと、`router.replace` で、今のパスの `?status=` を選んだ値に変えます（`/tasks` で「完了」を選ぶと `/tasks?status=done`）。
- `?q=本` など、ほかのパラメータは残します。「すべて」を選ぶと、`?status=` を消します（`/tasks?status=todo` で選ぶと `/tasks`）。

| 今の URL | 選ぶもの | `router.replace` に渡す URL |
| --- | --- | --- |
| `/tasks` | 完了 | `/tasks?status=done` |
| `/tasks?q=%E6%9C%AC&status=todo`（`q` は「本」） | 作業中 | `/tasks?q=%E6%9C%AC&status=doing`（`q` は残る） |
| `/tasks?status=todo` | すべて | `/tasks`（`?` を付けない） |

- テストは、`usePathname` が `/tasks` を、`useSearchParams` がテストで決めた検索パラメータを返す偽物に替えて、`router.replace` に渡された文字を確かめます。

- 書く前は、7個のテストがすべて失敗します（1つは「1行目が `'use client'`」の確かめ）。

```sh
$ npx vitest run StatusFilter.test.tsx
      Tests  7 passed (7)
```

ヒント1（使うもの）: 本文6.2節の `SearchBox` と、その後の表（`useRouter`・`usePathname`・`useSearchParams`・`URLSearchParams` の `set`・`delete`・`toString`）。

ヒント2（手順）:

1. 3つの Hooks で `router`・`pathname`・`searchParams` を取る
2. 選んだときの関数: `new URLSearchParams(searchParams)` でコピーし、`''` なら `delete('status')`、そうでなければ `set('status', 値)`
3. `params.toString()` が空なら `pathname`、そうでなければ `` `${pathname}?${query}` `` を `router.replace` に渡す
4. `<label>状態 <select value={searchParams.get('status') ?? ''} onChange={…}>` に4つの `<option>`

ヒント3（骨組み）:

```tsx
function choose(status: string) {
  const params = new URLSearchParams(searchParams);
  if (status === '') params.delete('status');
  else params.set('status', status);
  const query = params.toString();
  router.replace(/* ? */);
}

return (
  <label>
    状態{' '}
    <select value={/* ? */} onChange={(e) => choose(e.target.value)}>
      <option value="">すべて</option>
      {/* ? 未着手・作業中・完了 */}
    </select>
  </label>
);
```

### 問題7 Promise を use で待つ

**目的**: Server Component から渡された Promise を、Client Component の中で `use` で待ちます。

**作るもの**: `components/TaskTotal.tsx` に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `TaskTotal({ total })` | コンポーネント | `use(total)` で待った数を「タスクの数: N」で出す | する |

`components/TaskTotal.tsx` に、`TaskTotal` という部品を書いてください（本文5.3節）。

- props の `total` は、数を返す Promise です。`use` で待って、`<p>タスクの数: 7</p>` の形で出します。
- 待っている間は、外の `<Suspense>` の `fallback` が出ます（部品の側では何もしなくてよい）。

| `total` | 出るもの |
| --- | --- |
| まだ終わっていない Promise | 外の `<Suspense>` の `fallback`（テストでは `<p>数えています…</p>`） |
| `Promise.resolve(7)` | `<p>タスクの数: 7</p>` |

- 書く前は、3個のテストがすべて失敗します（1つは「1行目が `'use client'`」の確かめ）。

```sh
$ npx vitest run TaskTotal.test.tsx
      Tests  3 passed (3)
```
- できたら、問題5の `/overview` に、`<Suspense>` に包んだ `<TaskTotal total={listTasks().then((p) => p.items.length)} />` を足して、ブラウザでも確かめてみましょう（テストはしません）。

ヒント1（使うもの）: 本文5.3節の `TaskCount`（`use`）。

ヒント2（手順）:

1. 1行目に `'use client';`
2. `import { use } from 'react'`
3. `<p>タスクの数: {use(total)}</p>` を返す

ヒント3（骨組み）:

```tsx
'use client';
import { use } from 'react';

export function TaskTotal({ total }: { total: Promise<number> }) {
  return <p>タスクの数: {/* ? */}</p>;
}
```

## 発展

### 問題8 API の知らせでページを読み直す

**目的**: API の SSE の知らせを受けたら `router.refresh()` で、ページの Server Component を作り直してもらいます。

**作るもの**: `components/LiveRefresh.tsx` に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `TYPES` | 定数 | 受け取る知らせの種類（`task.created`・`task.updated`・`task.deleted`）の配列 | しない |
| `LiveRefresh({ url })` | コンポーネント | 画面には何も出さず（`null`）、`useEffect` で `EventSource` につなぐ部品 | する |
| `onChange()` | 関数 | `useEffect` の中で、知らせが来たら `router.refresh()` を呼ぶ（3つの種類に同じ関数を登録する） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

`components/LiveRefresh.tsx` に、`LiveRefresh` という部品を書いてください（本文6.3節、第39章 7.1節の `EventSource`、第42章の `useEffect` の後片付け）。`<LiveRefresh url="http://localhost:9500/api/events" />` のように使います。

- 画面には何も出しません（`null` を返す）。
- 画面に出たら、`url` に `EventSource` でつなぎます。
- `task.created`・`task.updated`・`task.deleted` の知らせを受けるたびに、`router.refresh()` を呼んで、ページの Server Component を作り直してもらいます。ほかの知らせ（`shutdown` など）では呼びません。
- 画面から消えたら、つながりを閉じます。StrictMode でも、開いたままのつながりが1つだけになるようにします。

| 起きたこと | `router.refresh()` |
| --- | --- |
| `task.created`・`task.updated`・`task.deleted` の知らせ | 1回ずつ呼ぶ（3つ来たら3回） |
| `shutdown` などほかの知らせ | 呼ばない |
| 画面から消えた | つながりの `close()` を呼ぶ |

- テストは、`EventSource` を偽物に替え、作られた数・`addEventListener` で登録された関数・`close()` を数えます。偽物に知らせを送るのはテストです。

- 書く前は、6個のテストがすべて失敗します（1つは「1行目が `'use client'`」の確かめ）。

```sh
$ npx vitest run LiveRefresh.test.tsx
      Tests  6 passed (6)
```
- できたら、本文の `web` の `/tasks` に置き、`curl` でタスクを足すと（本文6.3節）、ボタンを押さなくても一覧が増えることを確かめてみましょう（テストはしません）。
  - このときは、API を `CORS_ORIGINS=http://localhost:9520 npm run api` で動かします。`EventSource` はブラウザから API（ポート 9500）に直接つなぐので、`localhost:9520` のページからつなぐことを API に許してもらう必要があります（第2部 第9章の CORS）。第49章では、Next.js の側に中継の入り口を作り、CORS 無しでつなぎます。

ヒント1（使うもの）: 第39章 7.1節の `EventSource` と `addEventListener`、第42章 3.2節の `useEffect` の後片付け、本文6.3節の `router.refresh()`。

ヒント2（手順）:

1. 1行目に `'use client';`、`const router = useRouter()`
2. `useEffect(() => { … }, [url, router])` の中で `const source = new EventSource(url)`
3. 3つの名前それぞれに `source.addEventListener(名前, () => router.refresh())`
4. 後片付けで `source.close()`（StrictMode で2回つないでも、1つ目はここで閉じる）
5. 部品は `null` を返す

ヒント3（骨組み）:

```tsx
'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const TYPES = ['task.created', 'task.updated', 'task.deleted'];

export function LiveRefresh({ url }: { url: string }) {
  const router = useRouter();
  useEffect(() => {
    const source = new EventSource(url);
    const onChange = () => router.refresh();
    for (const type of TYPES) source.addEventListener(type, onChange);
    return () => /* ? */;
  }, [url, router]);
  return /* ? */;
}
```

