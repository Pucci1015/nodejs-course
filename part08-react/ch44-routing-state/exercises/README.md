# 第44章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part08/ch44-routing-state/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | URL の検索パラメータと条件の行き来 | [listParams.ts](listParams.ts)、[listParams.test.ts](listParams.test.ts) | 4 |
| 2 | 基本 | 今のページが分かるメニュー | [Nav.tsx](Nav.tsx)、[Nav.test.tsx](Nav.test.tsx) | 5.2 |
| 3 | 基本 | URL の `:id` を読むページ | [TaskIdPage.tsx](TaskIdPage.tsx)、[TaskIdPage.test.tsx](TaskIdPage.test.tsx) | 3 |
| 4 | 基本 | 予想して確かめる（調べる問題） | [predict.md](predict.md) | 2〜7 |
| 5 | 応用 | 何ページ目かを URL に持つ | [Pager.tsx](Pager.tsx)、[Pager.test.tsx](Pager.test.tsx) | 4 |
| 6 | 応用 | Context で配る「暗い色」 | [theme.tsx](theme.tsx)、[theme.test.tsx](theme.test.tsx) | 7 |
| 7 | 応用 | URL とページの対応表 | [AppRoutes.tsx](AppRoutes.tsx)、[AppRoutes.test.tsx](AppRoutes.test.tsx) | 2・8 |
| 8 | 発展 | 離れた部品で「選んだタスク」を共有する | [selection.tsx](selection.tsx)、[selection.test.tsx](selection.test.tsx) | 7.3 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

第43章と同じです。`○○.tsx`（または `○○.ts`）を書き、`npx vitest run ○○.test.tsx` ですべてのテストが通れば完成です。模範解答は `MODULE=../solutions/○○.tsx npx vitest run ○○.test.tsx` で確かめられます。`npx tsc` と `npx eslint .` も通してください。

- ルーターを使う問題のテストは、ブラウザのアドレス欄のかわりに、メモリの中の URL を使う `MemoryRouter` で包んで描きます（本文8節）。
- [types.ts](types.ts)（状態の型）と [pages.tsx](pages.tsx)（問題7で使うページ）は、書き換えなくてかまいません。

---

## 基本

### 問題1 URL の検索パラメータと条件の行き来

**目的**: 一覧の条件（状態・ページ・検索の文字）を URL の検索パラメータに持ち、読み書きする純粋な関数を作ります。URL に置くと、再読み込みや共有をしても条件が残ります。

**作るもの**: [listParams.ts](listParams.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `parseListParams(params: URLSearchParams): ListParams` | 関数 | 検索パラメータを確かめて `ListParams` にする（知らない値は捨て、既定の値にする） | する |
| `toListParams({ statuses, page, q }: ListParams): URLSearchParams` | 関数 | `ListParams` を検索パラメータにする（既定の値は書かない） | する |

[listParams.ts](listParams.ts) の `parseListParams(params)` と `toListParams(p)` を書いてください（本文4節）。本文の `filters.ts` と同じ考え方で、状態を**いくつも**選べ、ページの番号もある一覧の条件を扱います。

```ts
parseListParams(new URLSearchParams('status=done,todo&page=2&q=牛乳'));
// → { statuses: ['todo', 'done'], page: 2, q: '牛乳' }
```

- `parseListParams`:
  - `status` はカンマで区切ります。知らない値は捨て、同じものは1つにして、`todo`・`doing`・`done` の順にそろえます。無ければ `[]`。
  - `page` は、1 以上の整数の文字（`03` のように 0 で始まるものは除く。6 けたまで）だけを数にします。ほかは 1。
  - `q` は前後の空白を除きます。無ければ `''`。
- `toListParams`: 逆向きです。`status`・`page`・`q` の順に入れ、決まりの値（空の配列・1・空白だけの文字）は入れません。`status` も、`todo`・`doing`・`done` の順にそろえます。

| 呼び出し | 戻り値 |
| --- | --- |
| `parseListParams(new URLSearchParams(''))` | `{ statuses: [], page: 1, q: '' }` |
| `parseListParams(new URLSearchParams('status=done,later,todo,done'))` | `statuses: ['todo', 'done']`（`later` は捨てる） |
| `parseListParams(new URLSearchParams('page=0'))`・`'page=03'`・`'page=2.5'`・`'page=-1'` | `page: 1` |
| `parseListParams(new URLSearchParams('q=%20牛乳%20'))` | `q: '牛乳'` |
| `toListParams({ statuses: ['done', 'doing'], page: 2, q: ' a ' }).toString()` | `'status=doing%2Cdone&page=2&q=a'` |
| `toListParams({ statuses: [], page: 1, q: '  ' }).toString()` | `''` |

- 書く前は、6個のテストがすべて失敗します。

```sh
$ npx vitest run listParams.test.ts
      Tests  6 passed (6)
```

ヒント1（使うもの）: 本文4.2節の `filters.ts`（`parseFilters`・`toSearchParams`）、[types.ts](types.ts) の `STATUSES`、`split(',')`・`filter`・`includes`・`join(',')`・正規表現の `test`（第3部 第11章 10節）。

ヒント2（手順）:

1. `parseListParams`: `(params.get('status') ?? '').split(',')` で配列にし、`STATUSES.filter((s) => raw.includes(s))` で、知らない値を捨て・重なりを消し・順をそろえる（`STATUSES` の順に1回ずつ調べるので、3つが一度にできる）
2. `page` は `/^[1-9][0-9]{0,5}$/` に合えば `Number(…)`、そうでなければ `1`
3. `q` は `(params.get('q') ?? '').trim()`
4. `toListParams`: 新しい `URLSearchParams` に、決まりの値でないものだけを `status`・`page`・`q` の順に `set`

ヒント3（骨組み）:

```ts
export function parseListParams(params: URLSearchParams): ListParams {
  const raw = (params.get('status') ?? '').split(',');
  const statuses = STATUSES.filter((s) => /* ? */);
  const p = params.get('page') ?? '';
  const page = /^[1-9][0-9]{0,5}$/.test(p) ? Number(p) : 1;
  return { statuses, page, q: /* ? */ };
}

export function toListParams({ statuses, page, q }: ListParams): URLSearchParams {
  const out = new URLSearchParams();
  const list = STATUSES.filter((s) => statuses.includes(s));
  if (list.length > 0) out.set('status', /* ? */);
  if (/* ? */) out.set('page', String(page));
  if (q.trim() !== '') out.set('q', q.trim());
  return out;
}
```

### 問題2 今のページが分かるメニュー

**目的**: `NavLink` で、今のページが分かるメニューを作ります。

**作るもの**: [Nav.tsx](Nav.tsx) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `Nav({ items }: { items: NavItem[] }): ReactNode` | コンポーネント | `<nav>` のリンクの列（今のページに `aria-current="page"`） | する |

[Nav.tsx](Nav.tsx) の `Nav({ items })` を書いてください（本文5.2節）。

- `aria-label="メニュー"` の `<nav>` の中の `<ul>` に、`items` の順に `NavLink` を `<li>` で並べます。
- 今のページのリンクには、`aria-current="page"`（`NavLink` が付ける）と `class="active"` を付けます。ほかのリンクには `class` を付けません。
- `/` のリンクは、URL が `/` ぴったりのときだけ、今のページとします。

`items` が `[{ to: '/', label: 'ホーム' }, { to: '/tasks', label: 'タスク' }]` で、今の URL が `/tasks/3` のとき:

```html
<nav aria-label="メニュー">
  <ul>
    <li><a href="/">ホーム</a></li>
    <li><a href="/tasks" aria-current="page" class="active">タスク</a></li>
  </ul>
</nav>
```

- `/tasks/3` は `/tasks` の下なので、「タスク」が今のページです（`NavLink` は、URL の先頭が合えば今のページとする）。「ホーム」は `end` を付けたので、`/` ぴったりのときだけです。
- 書く前は、4個のテストがすべて失敗します。

```sh
$ npx vitest run Nav.test.tsx
      Tests  4 passed (4)
```

ヒント1（使うもの）: 本文5.2節の `NavLink` と、3節の後の表（`end`・`className={({ isActive }) => …}`）、第41章 4.1節の `map` と `key`。

ヒント2（手順）:

1. `<nav aria-label="メニュー"><ul>…</ul></nav>` を作る
2. `items.map` で `<li key={item.to}>` を作り、中に `<NavLink to={item.to}>{item.label}</NavLink>`
3. `end={item.to === '/'}` を付ける
4. `className={({ isActive }) => (isActive ? 'active' : undefined)}`（`undefined` なら `class` を付けない）

ヒント3（骨組み）:

```tsx
export function Nav({ items }: { items: NavItem[] }): ReactNode {
  return (
    <nav aria-label="メニュー">
      <ul>
        {items.map((item) => (
          <li key={item.to}>
            <NavLink to={item.to} end={/* ? */} className={({ isActive }) => /* ? */}>
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
```

### 問題3 URL の `:id` を読むページ

**目的**: URL の `:id` を `useParams` で読み、正しい数でなければ「見つかりません」にします。URL は利用者が書き換えられるので、必ず確かめます。

**作るもの**: [TaskIdPage.tsx](TaskIdPage.tsx) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `parseId(s: string \| undefined): number \| null` | 関数 | 正しい id の文字なら数を、そうでなければ `null` を返す | する |
| `TaskIdPage(): ReactNode` | コンポーネント | `:id` を読んで見出しを出すページ | する |

[TaskIdPage.tsx](TaskIdPage.tsx) の `parseId(s)` と `TaskIdPage()` を書いてください（本文3節）。

- `parseId`: 1 以上の整数の文字（0 で始まらない、9 けたまで）なら数を、それ以外（`undefined` を含む）なら `null` を返します。
- `TaskIdPage`: `/tasks/:id` のルートの部品です。`:id` が数なら `<h1>タスク 3</h1>`、そうでなければ `<h1>ページが見つかりません</h1>` を出します。

| `parseId` の引数 | 戻り値 |
| --- | --- |
| `'3'`・`'123456789'` | `3`・`123456789` |
| `'0'`・`'03'`・`'1234567890'`（10 けた）・`'abc'`・`'3.0'`・`undefined` | `null` |

- 書く前は、3個のテストがすべて失敗します。

```sh
$ npx vitest run TaskIdPage.test.tsx
      Tests  3 passed (3)
```

ヒント1（使うもの）: 本文3節の `TaskDetailPage`（`useParams` と `/^[1-9][0-9]{0,8}$/`）。

ヒント2（手順）:

1. `parseId(s)`: `s !== undefined` で、正規表現に合えば `Number(s)`、そうでなければ `null`
2. `TaskIdPage`: `const id = parseId(useParams().id)`
3. `id === null` なら「ページが見つかりません」の `<h1>`、そうでなければ `<h1>タスク {id}</h1>`

ヒント3（骨組み）:

```tsx
export function parseId(s: string | undefined): number | null {
  return s !== undefined && /* ? */ ? Number(s) : null;
}

export function TaskIdPage(): ReactNode {
  const id = parseId(/* ? */);
  if (id === null) return <h1>ページが見つかりません</h1>;
  return /* ? */;
}
```

### 問題4 予想して確かめる（調べる問題）

**目的**: ルーティングと state の置き場所の動きを、動かす前に予想します。

**作るもの**: predict.md の6つの予想と、確かめた結果

[predict.md](predict.md) の6つの問いについて、**先に予想を書いてから**、本文の `app` で確かめてください。テストはありません。答えと説明は [../solutions/README.md](../solutions/README.md) にあります。

---

## 応用

### 問題5 何ページ目かを URL に持つ

**目的**: 何ページ目かを URL の `?page=` に持つフックと、前後のページのボタンを作ります。

**作るもの**: [Pager.tsx](Pager.tsx) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `read(params: URLSearchParams)` | 関数 | 検索パラメータから `page` を読む（正しくなければ 1）。`usePage` の中で使う | しない |
| `usePage(): [number, (page: number) => void]` | 関数 | `[今のページ, ページを変える関数]` を返す | する |
| `setPage(page: number)` | 関数 | `usePage` の中で、`?page=` を書き換える（1 なら消す） | しない（関数の中に書く） |
| `Pager({ hasNext }: { hasNext: boolean }): ReactNode` | コンポーネント | 前・次のボタンと今のページ | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[Pager.tsx](Pager.tsx) の `usePage()` と `Pager({ hasNext })` を書いてください（本文4節）。

- `usePage()`: `[今のページ, ページを変える関数]` を返すフックです。ページは、検索パラメータの `page` を問題1と同じ決まりで読みます。ページを変えるときは、**ほかのパラメータ（`status` など）を残し**、1 ページ目なら `page` を URL から消します。
- `Pager`: `aria-label="ページ"` の `<nav>` に、「前へ」ボタン・`3 ページ目` の文・「次へ」ボタンを並べます。1 ページ目では「前へ」を、`hasNext` が `false` なら「次へ」を押せなくします。

| 今の URL の検索パラメータ | 操作 | 次の URL の検索パラメータ | 文 |
| --- | --- | --- | --- |
| （無し） | | | `1 ページ目`、「前へ」は押せない |
| `page=abc` | | | `1 ページ目` |
| `status=done` | 「次へ」 | `status=done&page=2` | `2 ページ目` |
| `status=done&page=2` | 「前へ」 | `status=done`（`page` を消す） | `1 ページ目` |

- `page` の読み方は、問題1と同じ（6 けたまでの、0 で始まらない整数）です。
- 書く前は、5個のテストがすべて失敗します。

```sh
$ npx vitest run Pager.test.tsx
      Tests  5 passed (5)
```

ヒント1（使うもの）: 本文4.3節の `useFilters`（`useSearchParams` と更新関数の形）、`new URLSearchParams(prev)`（コピーを作る）、`set`・`delete`、第41章 6.1節の `disabled`。

ヒント2（手順）:

1. `usePage`: `const [params, setParams] = useSearchParams()`。今のページは、問題1と同じ正規表現で `params.get('page')` を読む
2. 変える関数 `setPage(page)`: `setParams((prev) => { const next = new URLSearchParams(prev); … return next; })`
3. その中で、`page <= 1` なら `next.delete('page')`、そうでなければ `next.set('page', String(page))`
4. `Pager`: `usePage()` を呼び、`<nav aria-label="ページ">` に「前へ」（`disabled={page <= 1}`）・文・「次へ」（`disabled={!hasNext}`）

ヒント3（骨組み）:

```tsx
export function usePage(): [number, (page: number) => void] {
  const [params, setParams] = useSearchParams();
  function setPage(page: number) {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (page <= 1) /* ? */;
      else next.set('page', String(page));
      return next;
    });
  }
  return [/* ? 今のページ */, setPage];
}

export function Pager({ hasNext }: { hasNext: boolean }): ReactNode {
  const [page, setPage] = usePage();
  return (
    <nav aria-label="ページ">
      <button type="button" disabled={/* ? */} onClick={() => setPage(page - 1)}>前へ</button>
      <span> {page} ページ目 </span>
      <button type="button" disabled={/* ? */} onClick={/* ? */}>次へ</button>
    </nav>
  );
}
```

### 問題6 Context で配る「暗い色」

**目的**: Context で、離れた部品に「暗い色」の設定を配ります。Provider の外で使ったら、すぐに分かるエラーを投げます。

**作るもの**: [theme.tsx](theme.tsx) に、次の5個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `ThemeContext` | Context | `createContext<ThemeValue \| null>(null)` で作る Context（既定は `null`） | しない |
| `ThemeProvider({ initial = 'light', children }: { initial?: Theme; children: ReactNode }): ReactNode` | コンポーネント | テーマと切り替える関数を配る部品 | する |
| `toggle()` | 関数 | `ThemeProvider` の中で、`light` と `dark` を切り替える | しない（関数の中に書く） |
| `useTheme(): ThemeValue` | 関数 | Context の値を返す（Provider の外なら投げる） | する |
| `ThemeToggle(): ReactNode` | コンポーネント | テーマを切り替えるボタン | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[theme.tsx](theme.tsx) の `ThemeProvider`・`useTheme`・`ThemeToggle` を書いてください（本文7節）。

- `ThemeProvider({ initial, children })`: テーマ（`'light'` か `'dark'`。最初は `initial`、無ければ `'light'`）を state に持ち、`{ theme, toggle }` を Context で配ります。`toggle()` で `light` と `dark` が入れ替わります。
- `useTheme()`: Context の値を返します。`ThemeProvider` の外で使われたら、`useTheme は <ThemeProvider> の中で使ってください` という文の `Error` を投げます。
- `ThemeToggle()`: 「暗い色」という名前のボタンです。押すと `toggle()` を呼びます。`dark` のときは `aria-pressed="true"`、`light` のときは `"false"` です。

- `ThemeProvider` を2つ置くと、それぞれが別の state を持ちます（片方のボタンを押しても、もう片方は変わらない。テストが確かめます）。
- Context の作り方は、本文7.2節の `settings.tsx` と同じです（決まりの値を `null` にし、`useTheme` で確かめて投げる）。
- 書く前は、4個のテストがすべて失敗します。

```sh
$ npx vitest run theme.test.tsx
      Tests  4 passed (4)
```

ヒント1（使うもの）: 本文7.2節の `settings.tsx`（`createContext<型 | null>(null)`・`<Context value>`・`useContext` と、`null` のときに投げる）と表。

ヒント2（手順）:

1. `const ThemeContext = createContext<ThemeValue | null>(null);`
2. `ThemeProvider`: `useState<Theme>(initial)` と、`setTheme((t) => (t === 'light' ? 'dark' : 'light'))` を呼ぶ `toggle` を作り、`<ThemeContext value={{ theme, toggle }}>{children}</ThemeContext>`
3. `useTheme`: `useContext(ThemeContext)` が `null` なら、問題の文の `Error` を投げる
4. `ThemeToggle`: `useTheme()` を呼び、`aria-pressed={theme === 'dark'}` のボタン

ヒント3（骨組み）:

```tsx
const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ initial = 'light', children }: { initial?: Theme; children: ReactNode }): ReactNode {
  const [theme, setTheme] = useState<Theme>(initial);
  const toggle = () => setTheme(/* ? */);
  return <ThemeContext value={/* ? */}>{children}</ThemeContext>;
}

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext);
  if (value === null) throw new Error(/* ? */);
  return value;
}

export function ThemeToggle(): ReactNode {
  const { theme, toggle } = useTheme();
  return <button type="button" aria-pressed={/* ? */} onClick={toggle}>暗い色</button>;
}
```

### 問題7 URL とページの対応表

**目的**: URL とページの対応表を、`<Routes>` と `<Route>` で書きます。

**作るもの**: [AppRoutes.tsx](AppRoutes.tsx) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `AppRoutes(): ReactNode` | コンポーネント | URL ごとのページの対応表 | する |

[AppRoutes.tsx](AppRoutes.tsx) の `AppRoutes()` を、`<Routes>` と `<Route>` で書いてください（本文2・8節）。ページの部品は [pages.tsx](pages.tsx) にあります。

| URL | 出すページ |
| --- | --- |
| `/` | `Home` |
| `/tasks` | `TaskIndex` |
| `/tasks/new` | `NewTask` |
| `/tasks/:id` | `TaskPage` |
| `/home` | `/` に移す（`<Navigate to="/" replace />`） |
| それ以外 | `NotFound` |

- どのページも、`Layout`（メニューと `<Outlet />` がある）の中に出します。
- `/tasks` で始まる3つは、`<Route path="tasks">` の子にまとめてください。

- `/tasks/1/x` のように、表に無い形の URL も `NotFound` です（`*` のルート）。
- `/home` を開いたら、URL が `/` になり、「戻る」で `/home` に戻らないようにします（`replace`）。テストは、`useLocation()` で今の URL を確かめます。
- 書く前は、9個のテストがすべて失敗します（URL と見出しの6つの組み合わせ・メニュー・`/home`・リンクで移る）。

```sh
$ npx vitest run AppRoutes.test.tsx
      Tests  9 passed (9)
```

ヒント1（使うもの）: 本文2.2節の `createBrowserRouter` の表（`children`・`index: true`・`path: '*'`）、8節の `<Routes>`・`<Route>`、3節の後の表の `<Navigate to="/" replace />`。

ヒント2（手順）:

1. いちばん外を `<Route path="/" element={<Layout />}>` にし、その子に全部を書く
2. `<Route index element={<Home />} />` と `<Route path="home" element={<Navigate to="/" replace />} />`
3. `<Route path="tasks">` の子に、`index`（`TaskIndex`）・`new`・`:id` の3つ
4. 最後に `<Route path="*" element={<NotFound />} />`

ヒント3（骨組み）:

```tsx
export function AppRoutes(): ReactNode {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="home" element={/* ? */} />
        <Route path="tasks">
          {/* ? index・new・:id */}
        </Route>
        <Route path="*" element={/* ? */} />
      </Route>
    </Routes>
  );
}
```

---

## 発展

### 問題8 離れた部品で「選んだタスク」を共有する

**目的**: 離れた部品（一覧のチェックボックスと、上のバー）で、「選んだタスク」を共有します。値と変える関数を別の Context に分けます。

**作るもの**: [selection.tsx](selection.tsx) に、次の7個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `selectionReducer(selected: number[], action: Action): number[]` | 関数 | 選んだ id の配列と action から、新しい配列を返す | する |
| `SelectedContext` | Context | 選んだ id の配列を配る Context（既定は `null`） | しない |
| `DispatchContext` | Context | `dispatch` を配る Context（既定は `null`） | しない |
| `SelectionProvider({ children }: { children: ReactNode }): ReactNode` | コンポーネント | `useReducer` で持った選択を、2つの Context で配る部品 | する |
| `useSelection()` | 関数 | 選んだ id と、選ぶ・外す・全部選ぶなどの関数を返す（Provider の外なら投げる） | する |
| `SelectableItem({ id, title }: { id: number; title: string }): ReactNode` | コンポーネント | 1つのタスクのチェックボックス | する |
| `SelectionBar({ allIds }: { allIds: number[] }): ReactNode` | コンポーネント | 選んだ数と、全部選ぶ・外すボタンのバー | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[selection.tsx](selection.tsx) の5つを書いてください（本文7.3節）。一覧のチェックボックスと、画面の上のバーという、離れた部品で「選んだタスクの id の配列」を共有します。

- `selectionReducer(selected, action)`:
  - `toggled`: その id が無ければ後ろに足し、あれば除く。
  - `all-selected`: `ids` を足す（もうあるものは足さない）。
  - `cleared`: 空にする。もともと空なら、受け取った配列をそのまま返す。
  - どれも、元の配列を変えません。
- `SelectionProvider`: `useReducer(selectionReducer, [])` を持ち、中の部品に配ります。
- `useSelection()`: `{ selected, isSelected(id), toggle(id), selectAll(ids), clear() }` を返します。Provider の外では、`useSelection は <SelectionProvider> の中で使ってください` の `Error` を投げます。
- `SelectableItem({ id, title })`: `<li><label><input type="checkbox" />題名</label></li>`。選ばれていればチェックが付き、押すと切り替わります。
- `SelectionBar({ allIds })`: 「すべて選ぶ」ボタン（`allIds` を全部選ぶ）。1つ以上選ばれていれば、`<span role="status">2 件選択中</span>` と「選択を解除」ボタンも出します。

`selectionReducer` の例:

| `selected` | action | 戻り値 |
| --- | --- | --- |
| `[1, 2]` | `{ type: 'toggled', id: 3 }` | `[1, 2, 3]` |
| `[1, 2, 3]` | `{ type: 'toggled', id: 2 }` | `[1, 3]` |
| `[3]` | `{ type: 'all-selected', ids: [1, 2, 3] }` | `[3, 1, 2]` |
| `[1]` | `{ type: 'cleared' }` | `[]` |
| `[]`（ある配列 `a`） | `{ type: 'cleared' }` | `a` そのもの（`toBe` で同じ） |

2つの段階に分けて確かめられます。書く前は、8個のテストがすべて失敗します。

| 段階 | 書くもの | 確かめるコマンド | 通る数 |
| --- | --- | --- | --- |
| 8-1 | `selectionReducer` | `npx vitest run selection.test.tsx -t 'selectionReducer'` | 4 |
| 8-2 | `SelectionProvider`・`useSelection`・`SelectableItem`・`SelectionBar` | `npx vitest run selection.test.tsx -t 'SelectionProvider'` | 4 |

ヒント1（使うもの）: 第42章 8節の `useReducer`、本文7.2節の Context と 7.3節（値と関数を別の Context に）、`new Set([...a, ...b])` で重なりを消す（第3部 第11章 7.4節）。

ヒント2（手順）:

1. 8-1: `selectionReducer` を `switch (action.type)` で書く。`toggled` は `includes` で調べて `filter` か `[...selected, id]`、`all-selected` は `[...new Set([...selected, ...action.ids])]`、`cleared` は空なら `selected` のまま
2. 8-2: Context を2つ作る（`number[] | null` と `Dispatch<Action> | null`）。`SelectionProvider` で `useReducer(selectionReducer, [])` を持ち、2つの Context で包む
3. `useSelection`: 2つを `useContext` で読み、どちらかが `null` なら投げる。`isSelected`・`toggle`・`selectAll`・`clear` を作って返す
4. `SelectableItem` はチェックボックス、`SelectionBar` はボタンと `selected.length > 0 &&` の部分

ヒント3（骨組み）:

```tsx
export function selectionReducer(selected: number[], action: Action): number[] {
  switch (action.type) {
    case 'toggled':
      return selected.includes(action.id) ? /* ? */ : [...selected, action.id];
    case 'all-selected':
      return /* ? */;
    case 'cleared':
      return selected.length === 0 ? selected : [];
  }
}

const SelectedContext = createContext<number[] | null>(null);
const DispatchContext = createContext<Dispatch<Action> | null>(null);

export function SelectionProvider({ children }: { children: ReactNode }): ReactNode {
  const [selected, dispatch] = useReducer(selectionReducer, []);
  return (
    <SelectedContext value={selected}>
      <DispatchContext value={dispatch}>{children}</DispatchContext>
    </SelectedContext>
  );
}

export function useSelection() {
  const selected = useContext(SelectedContext);
  const dispatch = useContext(DispatchContext);
  if (selected === null || dispatch === null) throw new Error('useSelection は <SelectionProvider> の中で使ってください');
  return {
    selected,
    isSelected: (id: number) => /* ? */,
    toggle: (id: number) => dispatch({ type: 'toggled', id }),
    selectAll: (ids: number[]) => /* ? */,
    clear: () => /* ? */,
  };
}
```

