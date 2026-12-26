# 第46章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part08/ch46-fullstack/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | `<script>` に入れられる JSON | [serialize.ts](serialize.ts)、[serialize.test.ts](serialize.test.ts) | 3.2 |
| 2 | 基本 | `<title>` と `<meta>` を作る | [head.ts](head.ts)、[head.test.ts](head.test.ts) | 2.4・5 |
| 3 | 基本 | URL からページを決める | [routes.ts](routes.ts)、[routes.test.ts](routes.test.ts) | 2.2 |
| 4 | 基本 | 予想して確かめる（調べる問題） | [predict.md](predict.md) | 1〜6 |
| 5 | 応用 | HTML とステータスを作る | [render.tsx](render.tsx)、[render.test.tsx](render.test.tsx) | 2・5 |
| 6 | 応用 | 食い違わない時刻の表示 | [LocalTime.tsx](LocalTime.tsx)、[LocalTime.test.tsx](LocalTime.test.tsx) | 4 |
| 7 | 応用 | タイムゾーンに左右されない日数 | [dueLabel.ts](dueLabel.ts)、[dueLabel.test.ts](dueLabel.test.ts) | 4.3 |
| 8 | 発展 | 遅い部分を後から送る | [stream.tsx](stream.tsx)、[stream.test.tsx](stream.test.tsx) | 6 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

第45章と同じです。`○○.tsx`（または `○○.ts`）を書き、`npx vitest run ○○.test.tsx` ですべてのテストが通れば完成です。模範解答は `MODULE=../solutions/○○.tsx npx vitest run ○○.test.tsx` で確かめられます。`npx tsc` と `npx eslint .` も通してください。

- 問題5・8のテストは、1行目に `@vitest-environment jsdom` がありません。ブラウザのかわり（jsdom）を使わず、サーバと同じ Node.js の中で動きます。`window` や `document` はありません。
- [pages.tsx](pages.tsx)（問題5で使うページ）は、書き換えなくてかまいません。

---

## 基本

### 問題1 `<script>` に入れられる JSON

**目的**: サーバが読んだデータを、`<script type="application/json">` に安全に入れる文字にします。`</script>` などで HTML が壊れないように `<` をエスケープします。

**作るもの**: [serialize.ts](serialize.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `serializeForScript(data: unknown): string` | 関数 | `JSON.stringify` した文字の `<`・`>`・`&`・U+2028・U+2029 を `\uXXXX` にして返す（JSON にできない値なら投げる） | する |

[serialize.ts](serialize.ts) の `serializeForScript(data)` を書いてください（本文3.2節）。サーバが読んだデータを、`<script type="application/json">` の中に入れるための文字を作ります。

- `JSON.stringify(data)` の結果の、`<`・`>`・`&` を、それぞれ `\u003c`・`\u003e`・`\u0026`（どれも6文字の文字）に変えます。JSON の文字列の中では同じ意味なので、`JSON.parse` すると元のデータに戻ります。
- 古い JavaScript では改行として扱われる2つの文字（U+2028・U+2029）も、`\u2028`・`\u2029`（6文字の文字）に変えます。コードの中では、この2つの文字は `'\u2028'`・`'\u2029'` と書きます（そのまま書くと、エディタで見えず、壊れやすいため）。
- `JSON.stringify` が `undefined` を返す値（`undefined` や関数）なら、`TypeError` を投げます。

| 呼び出し | 戻り値 |
| --- | --- |
| `serializeForScript({ title: '</script>' })` | `{"title":"\u003c/script\u003e"}` |
| `serializeForScript({ a: 'x & y' })` | `{"a":"x \u0026 y"}` |
| `serializeForScript({ n: 1, list: [null, true] })` | `{"n":1,"list":[null,true]}`（変える文字が無ければ `JSON.stringify` と同じ） |
| `serializeForScript(undefined)`・`serializeForScript(() => 1)` | `TypeError` を投げる（文は自由。テストは型だけを確かめる） |

- コードの中で、6文字の `\u003c` は `'\\u003c'` と書きます（`\` を2つ。`'\u003c'` だと `<` の1文字になってしまう）。
- 書く前は、4個のテストがすべて失敗します。

```sh
$ npx vitest run serialize.test.ts
      Tests  4 passed (4)
```

ヒント1（使うもの）: 本文3.2節（`node -p` で確かめた `replaceAll`）と、`JSON.stringify` が `undefined` を返すこと、`throw new TypeError(…)`（第3部 第11章）。

ヒント2（手順）:

1. `const json = JSON.stringify(data)`
2. `json === undefined` なら `TypeError` を投げる
3. `replaceAll` を5回つなぐ: `'<'` → `'\\u003c'`、`'>'` → `'\\u003e'`、`'&'` → `'\\u0026'`、`'\u2028'` → `'\\u2028'`、`'\u2029'` → `'\\u2029'`

ヒント3（骨組み）:

```ts
export function serializeForScript(data: unknown): string {
  const json = JSON.stringify(data);
  if (json === undefined) throw new TypeError('JSON にできない値です');
  return json
    .replaceAll('<', '\\u003c')
    .replaceAll('>', /* ? */)
    .replaceAll('&', /* ? */)
    .replaceAll('\u2028', '\\u2028')
    .replaceAll(/* ? */, /* ? */);
}
```

### 問題2 `<title>` と `<meta>` を作る

**目的**: サーバで作る HTML の `<head>`（`<title>` と `<meta>`）を、エスケープして組み立てます。

**作るもの**: [head.ts](head.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `escapeHtml(s: string): string` | 関数 | `& < > " '` をエスケープした文字を返す | する |
| `renderHead({ title, description, noindex = false }: Head): string` | 関数 | `<title>`・`<meta name="description">`・（`noindex` なら）`<meta name="robots">` の行をつないで返す | する |

[head.ts](head.ts) の `escapeHtml(s)` と `renderHead(head)` を書いてください（本文2.4・5節）。

- `escapeHtml`: `&` → `&amp;`、`<` → `&lt;`、`>` → `&gt;`、`"` → `&quot;`、`'` → `&#39;` にします（第4部 第21章）。`&` を最初に変えます。
- `renderHead({ title, description, noindex })`: 次の行を、改行（`\n`）でつないだ文字を返します。どの値もエスケープします。
  - `<title>題名</title>`
  - `description` があれば `<meta name="description" content="説明">`
  - `noindex` が `true` なら `<meta name="robots" content="noindex">`（検索エンジンに載せないでという印。本文5節）

| 呼び出し | 戻り値 |
| --- | --- |
| ``escapeHtml(`a & b < c > d "e" 'f'`)`` | `a &amp; b &lt; c &gt; d &quot;e&quot; &#39;f&#39;` |
| `escapeHtml('&lt;')` | `&amp;lt;`（`&` だけが変わる。`<` に戻したりしない） |
| `renderHead({ title: '牛乳 & パン' })` | `<title>牛乳 &amp; パン</title>` |
| `renderHead({ title: 'A', description: '説明', noindex: true })` | `<title>A</title>` 改行 `<meta name="description" content="説明">` 改行 `<meta name="robots" content="noindex">` |

- `description` を渡さなければ、その行を出しません。`noindex` の決まりの値は `false` です。
- 行の最後に改行は付けません（`join('\n')`）。
- 書く前は、4個のテストがすべて失敗します。

```sh
$ npx vitest run head.test.ts
      Tests  4 passed (4)
```

ヒント1（使うもの）: 本文5節の `<head>` の表、第4部 第21章の `escapeHtml`、配列の `push`・`join('\n')`、テンプレート文字列。

ヒント2（手順）:

1. `escapeHtml`: `replaceAll` を `&`・`<`・`>`・`"`・`'` の順につなぐ（`&` を最初に）
2. `renderHead`: 最初の行だけを入れた配列 `parts` を作る（`` `<title>${escapeHtml(title)}</title>` ``）
3. `description !== undefined` なら、`<meta name="description" …>` の行を `push`（`content` の値もエスケープ）
4. `noindex` なら、robots の行を `push`
5. `parts.join('\n')` を返す

ヒント3（骨組み）:

```ts
export function escapeHtml(s: string): string {
  return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')/* ? > " ' */;
}

export function renderHead({ title, description, noindex = false }: Head): string {
  const parts = [`<title>${escapeHtml(title)}</title>`];
  if (description !== undefined) parts.push(/* ? */);
  if (noindex) parts.push('<meta name="robots" content="noindex">');
  return /* ? */;
}
```

### 問題3 URL からページを決める

**目的**: URL からどのページを出すかを決める関数を作ります。サーバとブラウザの両方で同じ関数を使います。

**作るもの**: [routes.ts](routes.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `matchRoute(pathname: string): Route` | 関数 | `list`・`new`・`task`・`redirect`・`not-found` のどれかの `Route` を返す | する |

[routes.ts](routes.ts) の `matchRoute(pathname)` を書いてください（本文2.2節）。サーバでも、ブラウザでも使う関数です。

| パス | 返す値 |
| --- | --- |
| `/` | `{ name: 'list' }` |
| `/tasks/new` | `{ name: 'new' }` |
| `/tasks/3`（1 以上の整数。0 で始まらない、9 けたまで） | `{ name: 'task', id: 3 }` |
| `/` 以外で、最後が `/`（`/tasks/3/`） | `{ name: 'redirect', to: '/tasks/3' }`（最後の `/` を全部取る。全部取って空なら `'/'`） |
| それ以外 | `{ name: 'not-found' }` |

| パス | 返す値 |
| --- | --- |
| `/tasks/123456789` | `{ name: 'task', id: 123456789 }` |
| `/tasks/0`・`/tasks/03`・`/tasks/abc`・`/tasks`・`/tasks/3/edit`・`/about` | `{ name: 'not-found' }` |
| `/tasks//` | `{ name: 'redirect', to: '/tasks' }` |
| `//` | `{ name: 'redirect', to: '/' }` |

- 最後の `/` の確かめを、いちばん先にします（`/tasks/3/` を not-found にしないため）。
- 書く前は、11個のテストがすべて失敗します（表で回す10個と、redirect の1個）。

```sh
$ npx vitest run routes.test.ts
      Tests  11 passed (11)
```

ヒント1（使うもの）: 本文2.2節の `matchRoute`（`/^\/tasks\/([1-9][0-9]{0,8})$/.exec`）、`endsWith('/')`、`replace(/\/+$/, '')`（最後の `/` の並びを消す。第3部 第11章 10節）、`||`（左が空の文字なら右）。

ヒント2（手順）:

1. `pathname.length > 1 && pathname.endsWith('/')` なら、`{ name: 'redirect', to: pathname.replace(/\/+$/, '') || '/' }`
2. `/` なら list、`/tasks/new` なら new
3. 正規表現の `exec` が合えば `{ name: 'task', id: Number(m[1]) }`
4. どれでもなければ not-found

ヒント3（骨組み）:

```ts
export function matchRoute(pathname: string): Route {
  if (pathname.length > 1 && pathname.endsWith('/')) return { name: 'redirect', to: /* ? */ };
  if (pathname === '/') return { name: 'list' };
  if (/* ? */) return { name: 'new' };
  const m = /^\/tasks\/([1-9][0-9]{0,8})$/.exec(pathname);
  if (m) return /* ? */;
  return { name: 'not-found' };
}
```

### 問題4 予想して確かめる（調べる問題）

**目的**: SSR とハイドレーションの動きを、動かす前に予想します。

**作るもの**: predict.md の6つの予想と、確かめた結果

[predict.md](predict.md) の6つの問いについて、**先に予想を書いてから**、本文の `app` で確かめてください。テストはありません。答えと説明は [../solutions/README.md](../solutions/README.md) にあります。

---

## 応用

### 問題5 HTML とステータスを作る

**目的**: `renderToString` で、ページの HTML とステータスコードを作ります。無いタスクは本当の 404 にします。

**作るもの**: [render.tsx](render.tsx) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `render(pathname: string, tasks: Task[]): { status: number; html: string }` | 関数 | `{ status, html }` を返す（一覧・タスク・見つからないページ） | する |

[render.tsx](render.tsx) の `render(pathname, tasks)` を書いてください（本文2・5節）。`react-dom/server` の `renderToString` で、[pages.tsx](pages.tsx) のページを HTML の文字にして、ステータスと一緒に返します。

| パス | ステータス | HTML |
| --- | --- | --- |
| `/` | 200 | `<TaskListPage tasks={tasks} />` |
| `/tasks/:id`（その id のタスクがある） | 200 | `<TaskPage task={そのタスク} />` |
| `/tasks/:id`（無い）・それ以外 | 404 | `<NotFoundPage />` |

`:id` は、問題3と同じ決まりの数だけを受け付けます。

`tasks` が `[{ id: 1, title: '牛乳を買う', … }, { id: 2, title: '<本>を返す', … }]` のとき:

| 呼び出し | 戻り値 |
| --- | --- |
| `render('/', tasks)` | `{ status: 200, html: '<section><h1>タスク（<!-- -->2<!-- --> 件）</h1><ul>…</ul></section>' }` |
| `render('/tasks/2', tasks)` | `{ status: 200, html: '<h1>&lt;本&gt;を返す</h1>' }`（題名は React がエスケープする） |
| `render('/tasks/9', tasks)`・`render('/about', tasks)` | `{ status: 404, html: '<h1>ページが見つかりません</h1>' }` |

- `<!-- -->` は、React が文字のつなぎ目に入れる印です（本文2.5節）。テストは、これも含めた文字で比べます（自分で書く必要はなく、`renderToString` が入れます）。
- 書く前は、4個のテストがすべて失敗します。

```sh
$ npx vitest run render.test.tsx
      Tests  4 passed (4)
```

ヒント1（使うもの）: 本文2.3節の `render` と関数の表（`renderToString`）、問題3の正規表現、配列の `find`。

ヒント2（手順）:

1. `pathname === '/'` なら `{ status: 200, html: renderToString(<TaskListPage tasks={tasks} />) }`
2. 正規表現で id を取り出し、`tasks.find((t) => t.id === Number(m[1]))` で探す
3. 見つかれば `<TaskPage task={task} />` を 200 で
4. それ以外は `<NotFoundPage />` を 404 で

ヒント3（骨組み）:

```tsx
export function render(pathname: string, tasks: Task[]): { status: number; html: string } {
  if (pathname === '/') return { status: 200, html: renderToString(/* ? */) };
  const m = /^\/tasks\/([1-9][0-9]{0,8})$/.exec(pathname);
  const task = m ? tasks.find((t) => /* ? */) : undefined;
  if (task) return { status: 200, html: renderToString(<TaskPage task={task} />) };
  return /* ? */;
}
```

### 問題6 食い違わない時刻の表示

**目的**: サーバと最初の描画では同じ文字を出し、ハイドレーションの後でブラウザの時刻にします。食い違いの警告を出さない書き方です。

**作るもの**: [LocalTime.tsx](LocalTime.tsx) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `subscribe()` | 関数 | `useSyncExternalStore` に渡す、何もしない購読の関数（値は変わらないので、やめる関数も何もしない） | しない |
| `useHydrated(): boolean` | 関数 | ハイドレーションが終わっていれば `true` を返す | する |
| `formatUtc(iso: string): string` | 関数 | `'2026-12-10 03:04 UTC'` の形の文字を返す | する |
| `LocalTime({ iso }: { iso: string }): ReactNode` | コンポーネント | ハイドレーションの前は UTC、後はブラウザの時刻を出す `<time>` | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[LocalTime.tsx](LocalTime.tsx) の `useHydrated()`・`formatUtc(iso)`・`LocalTime({ iso })` を書いてください（本文4節）。サーバ（タイムゾーンは UTC のことが多い）とブラウザ（利用者のタイムゾーン）で、時刻の書き方が変わってしまうのを、ハイドレーションの食い違いにせずに出す部品です。

- `useHydrated()`: サーバで描くときと、ハイドレーションの間は `false`、その後は `true` を返すフックです。
- `formatUtc(iso)`: `'2026-11-11T16:10:38.925Z'` → `'2026-11-11 16:10 UTC'`。どこで動かしても同じ文字になる書き方です。
- `LocalTime({ iso })`: `<time dateTime={iso}>…</time>` を返します。中の文字は、`useHydrated()` が `false` なら `formatUtc(iso)`、`true` なら `new Date(iso).toLocaleString('ja-JP', { dateStyle: 'medium', timeStyle: 'short' })` です。

`iso` が `'2026-11-11T16:10:38.925Z'` のとき:

| 描く場所 | `useHydrated()` | 中の文字 |
| --- | --- | --- |
| サーバ（`renderToString`） | `false` | `2026-11-11 16:10 UTC` |
| ブラウザのハイドレーション | `false` | `2026-11-11 16:10 UTC`（サーバと同じなので食い違わない） |
| その直後の描き直し | `true` | 日本のブラウザなら `2026/11/12 1:10` |

- テストは、サーバの HTML を作ってから jsdom で `hydrateRoot` し、`onRecoverableError`（食い違い）が呼ばれないことを確かめます。
- 書く前は、3個のテストがすべて失敗します。

```sh
$ npx vitest run LocalTime.test.tsx
      Tests  3 passed (3)
```

ヒント1（使うもの）: 本文4.1節の `useSyncExternalStore` の表、4.3節の表（`slice`・`toLocaleString`）。

ヒント2（手順）:

1. 何も見張らない `const subscribe = () => () => {}` を部品の外に置く
2. `useHydrated`: `useSyncExternalStore(subscribe, () => true, () => false)` を返す
3. `formatUtc`: `` `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC` ``
4. `LocalTime`: `useHydrated()` で文字を選び、`<time dateTime={iso}>` に入れる

`useEffect` で `setState(true)` しても動きますが、ESLint の `set-state-in-effect`（第42章 4節）に当たります。

ヒント3（骨組み）:

```tsx
const subscribe = () => () => {};

export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, /* ? ブラウザ */, /* ? サーバ */);
}

export function formatUtc(iso: string): string {
  return `${iso.slice(0, 10)} ${/* ? */} UTC`;
}

export function LocalTime({ iso }: { iso: string }): ReactNode {
  const hydrated = useHydrated();
  const text = hydrated ? new Date(iso).toLocaleString('ja-JP', { dateStyle: 'medium', timeStyle: 'short' }) : /* ? */;
  return <time dateTime={iso}>{text}</time>;
}
```

### 問題7 タイムゾーンに左右されない日数

**目的**: タイムゾーンに左右されずに、締め切りまでの日数を数えます。

**作るもの**: [dueLabel.ts](dueLabel.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `todayIn(timeZone: string, now: Date): string` | 関数 | その時刻の、そのタイムゾーンでの日付（`'YYYY-MM-DD'`）を返す | する |
| `dayNumber(date: string): number` | 関数 | `'YYYY-MM-DD'` を、1970-01-01 から数えた日数にする（`Date.UTC` で数えるので時差の影響を受けない） | しない |
| `dueLabel(dueDate: string \| null, today: string): string` | 関数 | 「締め切りなし」「今日まで」「明日まで」「あと N 日」「N 日過ぎています」のどれかを返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[dueLabel.ts](dueLabel.ts) の `todayIn(timeZone, now)` と `dueLabel(dueDate, today)` を書いてください（本文4.3節）。

- `todayIn('Asia/Tokyo', now)`: `now` の時刻の、そのタイムゾーンでの日付を `'YYYY-MM-DD'` で返します（`Intl.DateTimeFormat` に `timeZone` を渡す）。
- `dueLabel(dueDate, today)`: どちらも `'YYYY-MM-DD'` の文字です。

| 締め切り | 返す文字 |
| --- | --- |
| `null` | `締め切りなし` |
| 今日 | `今日まで` |
| 明日 | `明日まで` |
| 2日以上後 | `あと 8 日` |
| 過ぎている | `3 日過ぎています` |

- 日数は、日付の文字だけから数えます。`new Date('2026-11-20')` と `new Date()` の差を 86,400,000 で割る書き方は、時刻やタイムゾーン、夏時間で1日ずれることがあります。

| 呼び出し | 戻り値 |
| --- | --- |
| `todayIn('Asia/Tokyo', new Date('2026-11-11T16:00:00Z'))` | `'2026-11-12'` |
| `todayIn('UTC', new Date('2026-11-11T16:00:00Z'))` | `'2026-11-11'` |
| `todayIn('Asia/Tokyo', new Date('2026-12-31T15:00:00Z'))` | `'2027-01-01'` |
| `dueLabel('2026-11-11', '2026-11-12')` | `'1 日過ぎています'` |
| `dueLabel('2027-01-01', '2026-11-12')` | `'あと 50 日'` |
| `dueLabel('2026-11-02', '2026-10-31')` | `'あと 2 日'` |

- 書く前は、10個のテストがすべて失敗します（`todayIn` 2個、`dueLabel` の表の7個、夏時間の1個）。

```sh
$ npx vitest run dueLabel.test.ts
      Tests  10 passed (10)
```

ヒント1（使うもの）: 本文4.3節の表（`Intl.DateTimeFormat` の `en-CA`・`Date.UTC`・日数の差）、`split('-').map(Number)`。

ヒント2（手順）:

1. `todayIn`: `new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)`
2. 日付の文字を日数にする関数を作る: `const [y, m, d] = date.split('-').map(Number)`、`Date.UTC(y, m - 1, d) / 86_400_000`
3. `dueLabel`: `null` なら「締め切りなし」。`diff = 日数(dueDate) - 日数(today)` を出す
4. `diff` が 0・1・2 以上・マイナスで、4つの文字を返す（マイナスは `-diff` 日）

ヒント3（骨組み）:

```ts
export function todayIn(timeZone: string, now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

function dayNumber(date: string): number {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  return Date.UTC(y, /* ? */, d) / 86_400_000;
}

export function dueLabel(dueDate: string | null, today: string): string {
  if (dueDate === null) return '締め切りなし';
  const diff = /* ? */;
  if (diff === 0) return '今日まで';
  if (diff === 1) return '明日まで';
  if (diff > 1) return `あと ${diff} 日`;
  return /* ? */;
}
```

`as [number, number, number]` は、`noUncheckedIndexedAccess`（第7部）で `y` が `number | undefined` にならないようにするためです。形が決まっている文字なので、ここだけ使います。

---

## 発展

### 問題8 遅い部分を後から送る

**目的**: 遅い集計を待たずにページを送り始め、終わったら後から送ります（`renderToPipeableStream` と `<Suspense>`）。

**作るもの**: [stream.tsx](stream.tsx) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `StatsView({ stats }: { stats: Promise<Stats> }): ReactNode` | コンポーネント | `use(stats)` で集計を待って出す部品 | しない |
| `Page({ stats }: { stats: Promise<Stats> }): ReactNode` | コンポーネント | 見出しと、`<Suspense>` で包んだ `StatsView` のページ | しない |
| `streamStats(stats: Promise<Stats>, out: Writable): void` | 関数 | `Page` を `renderToPipeableStream` で `out` に流す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[stream.tsx](stream.tsx) の `streamStats(stats, out)` を書いてください（本文6節）。`stats` は、集計（`{ total, done }`）が終わると値になる Promise、`out` は書き込み先（Node.js の Writable）です。

- `renderToPipeableStream` で、次の部品を `out` に流します。

  ```html
  <main><h1>集計</h1>（ここに Suspense）</main>
  ```

- Suspense の `fallback` は `<p>集計中…</p>`、中身は、`use(stats)` で集計を受け取って `<p>全部で 5 件、完了は 2 件</p>` を出す部品です。
- 集計を待たずに、見出しと「集計中…」を先に送ります（`onShellReady` で `pipe(out)`）。集計ができたら、残りが送られて、`out` が終わります。

| `stats` | `out` に最初に届くもの | 最後までに届くもの |
| --- | --- | --- |
| 後で `{ total: 5, done: 2 }` になる Promise | `<h1>集計</h1>` と `<p>集計中…</p>`（`全部で` はまだ無い） | `全部で 5 件、完了は 2 件` も届き、`out` が終わる |
| もう終わっている Promise（`Promise.resolve(…)`） | | 待たずに、全部が届く |

- テストは、`out` に Node.js の `PassThrough`（書いたものがそのまま読める Stream。第3部 第15章）を渡し、届いた文字を集めます。`全部で <!-- -->5<!-- --> 件` のように、React が入れる `<!-- -->` も含めて比べます。
- 書く前は、2個のテストがすべて失敗します。

```sh
$ npx vitest run stream.test.tsx
      Tests  2 passed (2)
```

ヒント1（使うもの）: 本文2.3節の `entry-server.tsx` の後半（`StatsView`・`StatsPage`・`renderStats`）と関数の表（`renderToPipeableStream`・`onShellReady`・`use`）。

ヒント2（手順）:

1. `StatsView({ stats })`: `const s = use(stats)` で受け取り、`<p>全部で {s.total} 件、完了は {s.done} 件</p>`
2. `Page({ stats })`: `<main><h1>集計</h1><Suspense fallback={<p>集計中…</p>}><StatsView stats={stats} /></Suspense></main>`
3. `streamStats`: `const { pipe } = renderToPipeableStream(<Page stats={stats} />, { onShellReady: () => pipe(out) })`

ヒント3（骨組み）:

```tsx
function StatsView({ stats }: { stats: Promise<Stats> }): ReactNode {
  const s = /* ? */;
  return <p>全部で {s.total} 件、完了は {s.done} 件</p>;
}

function Page({ stats }: { stats: Promise<Stats> }): ReactNode {
  return (
    <main>
      <h1>集計</h1>
      <Suspense fallback={/* ? */}>
        <StatsView stats={stats} />
      </Suspense>
    </main>
  );
}

export function streamStats(stats: Promise<Stats>, out: Writable): void {
  const { pipe } = renderToPipeableStream(<Page stats={stats} />, {
    onShellReady: () => /* ? */,
  });
}
```

