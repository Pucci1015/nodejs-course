# 第40章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part08/ch40-build-tools/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | 開発サーバとプレビューの設定 | [proxy.config.ts](proxy.config.ts)、[proxy.config.test.ts](proxy.config.test.ts) | 5・7 |
| 2 | 基本 | `import.meta.env` を確かめる | [env.ts](env.ts)、[env.test.ts](env.test.ts) | 4 |
| 3 | 基本 | API の URL を組み立てる | [api-url.ts](api-url.ts)、[api-url.test.ts](api-url.test.ts) | 5 |
| 4 | 基本 | 予想して確かめる（調べる問題） | [predict.md](predict.md) | 4〜7 |
| 5 | 応用 | 読み込みを1回だけにする `once` | [once.ts](once.ts)、[once.test.ts](once.test.ts) | 7 |
| 6 | 応用 | 型の付いた、要素を作る関数 `h` | [h.ts](h.ts)、[h.test.ts](h.test.ts) | 6 |
| 7 | 応用 | `virtual:build-info` のプラグイン | [build-info.ts](build-info.ts)、[build-info.test.ts](build-info.test.ts) | 8 |
| 8 | 発展 | 第39章の画面を TypeScript で | [mount.ts](mount.ts)、[mount.test.ts](mount.test.ts) | 5・6、第39章 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

第39章と同じです。`○○.ts` を書き、`npx vitest run ○○.test.ts` ですべてのテストが通れば完成です。模範解答は `MODULE=../solutions/○○.ts npx vitest run ○○.test.ts` で確かめられます。
この章からは TypeScript で書くので、`npx tsc` で型も確かめてください（このフォルダの `tsconfig.json` は、問題とテストのファイルを全部確かめます）。`any` と `as` は使いません。

---

## 基本

### 問題1 開発サーバとプレビューの設定

**目的**: Vite の開発サーバのプロキシとプレビューの設定を書きます。画面から `/api` を呼ぶと、練習用の API に中継されるようにします。

**作るもの**: proxy.config.ts の `defineConfig({ … })` の中の設定（関数は書きません）

[proxy.config.ts](proxy.config.ts) の `defineConfig({ … })` の中に、次の設定を書いてください（本文5・7節）。アプリのフォルダでは、このファイルを `vite.config.ts` という名前で置きます。

| 設定 | 値 |
| --- | --- |
| 開発サーバのポート | 5173。使われていたら、別の番号にせず止まる |
| プロキシ | `/api` で始まるものを `http://127.0.0.1:9500` に中継する |
| プレビューのポート | 4173。使われていたら、別の番号にせず止まる |

- 書く前は、3個のテストがすべて失敗します。テストは、`export default` の設定のオブジェクトの `server.port`・`server.strictPort`・`server.proxy['/api']`・`preview.port`・`preview.strictPort` を見ます。
- プロキシの値は、本文5.1節の文字列（`'/api': 'http://127.0.0.1:9500'`）でも、`{ target: 'http://127.0.0.1:9500' }` のオブジェクトでもかまいません。

```sh
$ npx vitest run proxy.config.test.ts
      Tests  3 passed (3)
```

ヒント1（使うもの）: 本文5.1節の `vite.config.ts`（`server.port`・`strictPort`・`proxy`）、7.1節の `vite preview`。

ヒント2（手順）:

1. 本文5.1節の `server: { … }` を、そのまま書く
2. 同じ形で `preview: { port: 4173, strictPort: true }` を足す
3. `npx vitest run proxy.config.test.ts` と `npx tsc`

ヒント3（骨組み）:

```ts
export default defineConfig({
  server: {
    port: 5173,
    strictPort: /* ? */,
    proxy: { '/api': /* ? */ },
  },
  preview: { /* ? */ },
});
```

### 問題2 `import.meta.env` を確かめる

**目的**: `import.meta.env` の値を、起動するときに Zod で1回だけ確かめます。

**作るもの**: [env.ts](env.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `readEnv(env: Record<string, unknown>): AppEnv` | 関数 | 環境変数を確かめて `AppEnv` を返す（だめなら、間違った名前を集めた `EnvError` を投げる） | する |

[env.ts](env.ts) の `readEnv(env)` を書いてください（本文4節、第38章 6節）。アプリでは `readEnv(import.meta.env)` と呼び、起動するときに1回だけ確かめます。

| 名前 | 決まり | 無いとき | 返す項目 |
| --- | --- | --- | --- |
| `VITE_API_BASE` | 空の文字列か、オリジンだけの URL（`http://127.0.0.1:9500`。パスや最後の `/` はだめ） | `''` | `apiBase`（文字列） |
| `VITE_POLL_MS` | 1000〜600000 の整数の文字列 | `5000` | `pollMs`（数） |
| `VITE_FEATURE_STATS` | `'true'`・`'false'` など（`z.stringbool()`） | `false` | `featureStats`（真偽値） |

決まりに合わない名前があれば、`EnvError`（書いてあります）を投げます。`names` には、合わなかった名前を、重ならないように全部入れます。ほかの名前（`MODE` など）は無視します。

例:

| `env` | 戻り値か、投げる `EnvError` の `names` |
| --- | --- |
| `{}` | `{ apiBase: '', pollMs: 5000, featureStats: false }` |
| `{ VITE_API_BASE: 'http://127.0.0.1:9500', VITE_POLL_MS: '2000', VITE_FEATURE_STATS: 'true' }` | `{ apiBase: 'http://127.0.0.1:9500', pollMs: 2000, featureStats: true }` |
| `{ VITE_API_BASE: 'http://127.0.0.1:9500/' }` | `['VITE_API_BASE']`（最後の `/` があるので、オリジンだけではない） |
| `{ VITE_POLL_MS: '500' }` | `['VITE_POLL_MS']`（1000 より小さい） |
| `{ VITE_POLL_MS: '1.5', VITE_API_BASE: '/api' }` | `['VITE_API_BASE', 'VITE_POLL_MS']` の2つ（順番は問わない） |

- `EnvError` の `message` は、書いてある `constructor` が作るので、考えなくてかまいません。
- 考えなくてよいこと: 名前の大文字と小文字の違い、`VITE_POLL_MS` の前後の空白。
- 書く前は、5個のテストがすべて失敗します。

```sh
$ npx vitest run env.test.ts
      Tests  5 passed (5)
```

ヒント1（使うもの）: 第38章 6節の環境変数のスキーマ（`regex`・`transform(Number)`・`pipe`・`default`・`z.stringbool()`・`refine`）、`z.union([z.literal(''), …])`（「空の文字列か、…」）、`safeParse` の `error.issues` の `path`。

ヒント2（手順）:

1. オリジンだけの URL のスキーマを作る: `z.string().refine((s) => { try { return new URL(s).origin === s; } catch { return false; } })`
2. `z.object({ VITE_API_BASE: …, VITE_POLL_MS: …, VITE_FEATURE_STATS: … })` を作る。`VITE_POLL_MS` は「数字だけの文字列 → 数 → 1000〜600000」の順
3. `safeParse(env)` して、失敗なら `r.error.issues` の `path[0]` を集め、`new Set` で重なりを消して `EnvError` に渡す
4. 成功なら、名前を `apiBase`・`pollMs`・`featureStats` に変えて返す

ヒント3（骨組み）:

```ts
const origin = z.string().refine((s) => {
  try {
    return /* ? */;
  } catch {
    return false;
  }
});

const Env = z.object({
  VITE_API_BASE: z.union([z.literal(''), origin]).default(''),
  VITE_POLL_MS: z.string().regex(/^[0-9]+$/).transform(Number).pipe(/* ? */).default(5000),
  VITE_FEATURE_STATS: /* ? */,
});

export function readEnv(env: Record<string, unknown>): AppEnv {
  const r = Env.safeParse(env);
  if (!r.success) throw new EnvError([...new Set(r.error.issues.map((i) => String(/* ? */)))]);
  return { apiBase: r.data.VITE_API_BASE, pollMs: /* ? */, featureStats: /* ? */ };
}
```

### 問題3 API の URL を組み立てる

**目的**: プロキシを使うとき（`base` が `''`）と、API のオリジンを直接書くときの両方で使える、URL を組み立てる関数を作ります。

**作るもの**: [api-url.ts](api-url.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `apiUrl(base: string, path: string, query: Query = {}): string` | 関数 | `base`・`path`・クエリをつないだ URL の文字列を返す | する |

[api-url.ts](api-url.ts) の `apiUrl(base, path, query)` を書いてください（本文5節）。`base` が `''` ならプロキシ用の `/api/…`、`'http://127.0.0.1:9500'` なら、そのオリジンの URL になります。

```ts
apiUrl('', '/api/tasks');                                    // '/api/tasks'
apiUrl('http://127.0.0.1:9500/', '/api/tasks', { limit: 20 }); // 'http://127.0.0.1:9500/api/tasks?limit=20'
apiUrl('', '/api/tasks', { status: undefined, all: true });  // '/api/tasks?all=true'
```

- `base` の最後の `/` は取ります。
- `query` の値が `undefined` か `null` の項目は付けません。数と真偽値は、文字にします。付ける項目が無ければ、`?` も付けません。
- 値に `&` や空白があれば、エスケープします（`{ q: 'a&b c' }` → `q=a%26b+c`。`URLSearchParams` が `+` にする）。
- 書く前は、4個のテストがすべて失敗します。

```sh
$ npx vitest run api-url.test.ts
      Tests  4 passed (4)
```

ヒント1（使うもの）: `new URLSearchParams()` の `set(名前, 値)` と `toString()`（第2部 第10章）、`Object.entries(obj)`（`[名前, 値]` の配列）、`replace(/\/+$/, '')`（最後の `/` を取る。第3部 第11章 10節）。

ヒント2（手順）:

1. `const params = new URLSearchParams()` を作る
2. `for (const [k, v] of Object.entries(query))` で回し、`v` が `undefined` でも `null` でもなければ `params.set(k, String(v))`
3. `const q = params.toString()`
4. `base` の最後の `/` を取り、`path` をつなぎ、`q` が空でなければ `?` と `q` をつなぐ

ヒント3（骨組み）:

```ts
export function apiUrl(base: string, path: string, query: Query = {}): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (/* ? */) params.set(k, String(v));
  }
  const q = params.toString();
  return `${base.replace(/\/+$/, '')}${path}${/* ? */}`;
}
```

### 問題4 予想して確かめる（調べる問題）

**目的**: Vite の動き（HMR・ビルド・環境変数）を、動かす前に予想します。

**作るもの**: predict.md の6つの予想と、確かめた結果

[predict.md](predict.md) の6つの問いについて、**先に予想を書いてから**、本文の `tasks-app` と `hello` で確かめてください。テストはありません。答えと説明は [../solutions/README.md](../solutions/README.md) にあります。

---

## 応用

### 問題5 読み込みを1回だけにする `once`

**目的**: `import()` で分けたファイルを、何回呼ばれても1回だけ読み込む部品を作ります。

**作るもの**: [once.ts](once.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `once<T>(loader: () => Promise<T>): () => Promise<T>` | 関数 | 何回呼んでも `loader` を1回だけ呼ぶ関数を返す（失敗したら、次はもう一度呼ぶ） | する |

[once.ts](once.ts) の `once(loader)` を書いてください（本文7節）。`import()` で分けたファイルを、何回ボタンを押されても1回だけ読み込むために使います。

```ts
const loadStats = once(() => import('./stats.ts'));
button.addEventListener('click', async () => {
  const { summarize } = await loadStats(); // 2回目からは、同じ Promise
});
```

- `once` を呼んだだけでは、`loader` は動かしません。返した関数が初めて呼ばれたときに動かします。
- 読み込み中にもう一度呼ばれても、同じ Promise を返します（`loader` は1回）。
- `loader` が失敗したら、それを覚えずに、次に呼ばれたときにやり直します（ネットワークが一時的に切れていただけかもしれないので）。

| 呼び出しの順 | `loader` が動く回数 | 返るもの |
| --- | --- | --- |
| `const f = once(loader)` だけ | 0 | なし |
| `f()`、終わってから `f()` | 1 | 2回とも、同じ Promise（同じ値） |
| `f()` と、終わる前にもう一度 `f()` | 1 | 同じ Promise |
| 1回目の `loader` が失敗 → `f()` | 2 | 1回目は失敗した Promise、2回目は新しく動かした結果 |

- 書く前は、3個のテストがすべて失敗します。

```sh
$ npx vitest run once.test.ts
      Tests  3 passed (3)
```

ヒント1（使うもの）: 第3部 第11章のクロージャ（関数の外の `let` を覚えておく）、第12章の `.catch` で受けて `throw` で投げ直す、`??=`（左が `undefined` か `null` のときだけ代入する）。

ヒント2（手順）:

1. `let pending: Promise<T> | undefined;` を、返す関数の外に置く
2. 返す関数の中で、`pending` が無ければ `loader()` を呼んで、その Promise を `pending` に入れる
3. その Promise に `.catch((err: unknown) => { pending = undefined; throw err; })` を付けておく（失敗を覚えない）
4. `pending` を返す

ヒント3（骨組み）:

```ts
export function once<T>(loader: () => Promise<T>): () => Promise<T> {
  let pending: Promise<T> | undefined;
  return () => {
    pending ??= loader().catch((err: unknown) => {
      /* ? */
      throw err;
    });
    return pending;
  };
}
```

### 問題6 型の付いた、要素を作る関数 `h`

**目的**: 型の付いた、要素を作る関数を作ります。`tag` から戻り値の型が決まるので、`as` を書かずに使えます。

**作るもの**: [h.ts](h.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props \| null = null, ...children: Child[]): HTMLElementTagNameMap[K]` | 関数 | 属性と子を持つ要素を作って返す | する |
| `$<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T` | 関数 | 要素を探して返す（無ければ投げる） | する |

[h.ts](h.ts) の `h(tag, props, ...children)` と `$(selector, root)` を書いてください（本文6節、第39章 2節）。`document.createElement` を毎回書く代わりに、1回の呼び出しで、属性と中身の付いた要素を作ります。

```ts
const li = h('li', { className: 'task', dataset: { id: '1' } }, h('span', null, '牛乳'), ' ', 2);
// <li class="task" data-id="1"><span>牛乳</span> 2</li>
const input = h('input'); // 型は HTMLInputElement（input.value が使える）
```

| `props` の項目 | すること |
| --- | --- |
| `className`・`id` | そのまま入れる |
| `dataset` | `{ id: '1' }` → `data-id="1"` |
| `attrs` | `{ 'aria-label': '牛乳' }` → `setAttribute` |
| `onClick` | クリックで呼ぶ |

- `children` は、要素か、文字か、数です。`null`・`undefined`・`false` は飛ばします（`cond && h(…)` と書けるように）。文字は、**文字として**入れます。
- `$` は、`root`（省略なら `document`）の中で探し、無ければ、セレクタを含む文の `Error` を投げます。
- `$` の型は、本文6.2節の `$` に `root` の引数（型は `ParentNode`。`document` も要素も入る）を足したものです。エラーの文は `#nope がありません` のように、`${selector} がありません` にします。
- 書く前は、5個のテストがすべて失敗します。`npx tsc` で、`h('input')` の戻り値が `HTMLInputElement` になっていることも確かめます。

```sh
$ npx vitest run h.test.ts
      Tests  5 passed (5)
```

`el.append(…)` は、文字を渡すと文字として入れます。数は `String(…)` にしてから渡します。

ヒント1（使うもの）: 本文6.2節の `$` 関数（`querySelector<T>` と `null` の確かめ）、`HTMLElementTagNameMap`（タグの名前 → 要素の型の表）、`keyof`（第36章 5節）、第39章 2.1節の表（`className`・`dataset`・`append`）、`setAttribute(名前, 値)`、残りの引数 `...children`（第3部 第11章 3.5節）。

ヒント2（手順）:

1. 型の引数を `K extends keyof HTMLElementTagNameMap` にし、戻り値の型を `HTMLElementTagNameMap[K]` にする
2. `document.createElement(tag)` で作る（戻り値の型は、もう `HTMLElementTagNameMap[K]`）
3. `props` があれば、`className`・`id` を入れ、`dataset`・`attrs` は `Object.entries` で回して入れる
4. `onClick` があれば、`addEventListener('click', …)`。`el` のままだと型が決まらないので、`const base: HTMLElement = el;` に入れてから付ける
5. `children` を回し、`null`・`undefined`・`false` は `continue`、数は `String(c)` にして `el.append(…)`
6. `$` は本文6.2節の `$` に、`root: ParentNode = document` の引数を足し、`root.querySelector<T>(selector)` で探す

ヒント3（骨組み）:

```ts
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props | null = null, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (props?.className !== undefined) el.className = props.className;
  /* ? id */
  for (const [k, v] of Object.entries(props?.dataset ?? {})) el.dataset[k] = v;
  /* ? attrs は setAttribute */
  if (props?.onClick) {
    const base: HTMLElement = el;
    base.addEventListener('click', props.onClick);
  }
  for (const c of children) {
    if (/* ? */) continue;
    el.append(typeof c === 'number' ? String(c) : c);
  }
  return el;
}

export function $<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T {
  const el = root.querySelector<T>(selector);
  if (el === null) throw new Error(/* ? */);
  return el;
}
```

### 問題7 `virtual:build-info` のプラグイン

**目的**: Vite のプラグインを書き、`virtual:build-info` という、ビルドしたときの情報を持つモジュールを作ります。

**作るもの**: build-info.ts の `buildInfo({ now })` が返すオブジェクトのフック（`resolveId`・`load`）

[build-info.ts](build-info.ts) の `buildInfo({ now })` が返すプラグインに、フックを書いてください（本文8節）。アプリから次のように使えるようにします。

```ts
import { builtAt, mode } from 'virtual:build-info';
// builtAt: '2026-11-20T09:00:00.000Z'（ビルドした時刻の ISO 8601）、mode: 'production'
```

| フック | すること |
| --- | --- |
| `configResolved(config)` | `config.mode` を覚える |
| `resolveId(id)` | `id` が `'virtual:build-info'` なら `'\0virtual:build-info'` を返す。それ以外は `undefined` |
| `load(id)` | `id` が `'\0virtual:build-info'` なら、`builtAt` と `mode` を `export const` するコードの文字列を返す。それ以外は `undefined` |

- `builtAt` は `now().toISOString()` です。テストは `now` に決まった時刻を返す関数を渡します。
- 文字列をコードに埋め込むときは、`JSON.stringify(値)` にすると、`"` で囲まれ、中の `"` などもエスケープされます。

`load` が返す文字列の例（`now` が `2026-11-20T09:00:00.000Z`、`config.mode` が `'production'`）:

```js
export const builtAt = "2026-11-20T09:00:00.000Z";
export const mode = "production";
```

- `configResolved` が呼ばれる前に `load` が呼ばれたときの `mode` は、`'development'` にしておきます。
- `name` は `'build-info'` にします（書いてあります）。
- 書く前は、4個のテストのうち3個が失敗します（`name` のテストは、最初から通ります）。

```sh
$ npx vitest run build-info.test.ts
      Tests  4 passed (4)
```

ヒント1（使うもの）: 本文8.1節の `greeting` のプラグイン（`resolveId`・`load` と `\0`）と、フックの表の `configResolved`、`JSON.stringify`。

ヒント2（手順）:

1. `let mode = 'development';` を、返すオブジェクトの外に置く
2. `configResolved(config)` で `mode = config.mode`
3. `resolveId(id)`: `id === 'virtual:build-info'` なら `'\0virtual:build-info'`、そうでなければ `undefined`
4. `load(id)`: `id` が `'\0virtual:build-info'` でなければ `undefined`。そうなら、`export const builtAt = …;` と `export const mode = …;` の2行の文字列を返す（値は `JSON.stringify` で）

ヒント3（骨組み）:

```ts
export function buildInfo({ now = () => new Date() }: { now?: () => Date } = {}): Plugin {
  let mode = 'development';
  return {
    name: 'build-info',
    configResolved(config) {
      /* ? */
    },
    resolveId(id) {
      return id === ID ? RESOLVED : undefined;
    },
    load(id) {
      if (id !== RESOLVED) return undefined;
      return `export const builtAt = ${/* ? */};\nexport const mode = ${/* ? */};\n`;
    },
  };
}
```

---

## 発展

### 問題8 第39章の画面を TypeScript で

**目的**: 第39章の画面を TypeScript で書き直します。型があると、要素の種類やエラーの扱いの間違いを `tsc` が見つけます。

**作るもの**: [mount.ts](mount.ts) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K]` | 関数 | 要素を作り、クラスと文字を入れて返す（`document.createElement` を何回も書くのでまとめる） | しない |
| `messageOf(err: unknown)` | 関数 | `catch` で受けた値をエラーの文にする（`unknown` なので `Error` かどうかを確かめる） | しない |
| `mountApp(root: HTMLElement, api: TaskApi): Promise<void>` | 関数 | `root` の中にフォーム・状態の文・一覧を作り、一覧を読み終えたら解決する | する |
| `load(): Promise<void>` | 関数 | `mountApp` の中で、一覧を読み直して画面に出す。最初と、作った後の両方で呼ぶのでまとめる | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[mount.ts](mount.ts) の `mountApp(root, api)` を書いてください（本文5・6節、第39章 3〜5節）。`api` は `TaskApi`（`list` と `create` を持つもの）で、テストでは偽物が渡されます。

`root` の中身を、次の3つに置き換えます。

```html
<form><input name="title" /><button>追加</button><p class="form-error"></p></form>
<p class="status"></p>
<ul></ul>
```

- 作ったらすぐ一覧を読み、`p.status` を「読み込み中…」→「2 件」にし、`<ul>` に題名の `<li>` を並べます。読めなければ「読み込めませんでした: （エラーの message）」です。`mountApp` の Promise は、最初の一覧を読み終えたら解決します。
- フォームが送られたら（`submit`）、題名の前後の空白を取り、空なら `p.form-error` に「題名を入れてください」を出して送りません。空でなければ、`api.create({ title, dueDate: null })` を呼び、成功したら入力を空にして一覧を読み直します。失敗したら、エラーの `message` を `p.form-error` に出します。

| 場面 | `p.status` | `p.form-error` | `api` の呼び出し |
| --- | --- | --- | --- |
| `mountApp` の直後（`list` がまだ終わらない） | `読み込み中…` | 空 | `list()` 1回 |
| `list` が2件で終わった | `2 件` | 空 | |
| `list` が `new Error('HTTP 500')` で失敗 | `読み込めませんでした: HTTP 500` | 空 | |
| 題名 `'  洗濯  '` で送る | 読み直して `3 件` | 空 | `create({ title: '洗濯', dueDate: null })`、`list()` もう1回 |
| 題名 `'   '` で送る | 変わらない | `題名を入れてください` | 呼ばない |
| `create` が `new Error('題名が重なっています')` で失敗 | 変わらない | `題名が重なっています` | |

- 書く前は、6個のテストがすべて失敗します。`-t '^読'` で、一覧の3個（読み終えた・読んでいる間・読めなければ）だけを先に確かめられます（Vitest の `-t` は、名前を正規表現で絞ります。第39章の練習問題8）。その後で `-t '^(送|空|create)'` で、フォームの3個を確かめます。

```sh
$ npx vitest run mount.test.ts
      Tests  6 passed (6)
```

ヒント1（使うもの）: 第39章 4.1節の `load`（読み込み中 → 成功・失敗）と 5.1節の `submit`、問題6の `h`（使わずに `createElement` でもよい）、`.then`・`.catch`・`.finally`（第3部 第12章）、第37章 6節の `no-misused-promises`。

ヒント2（手順）:

1. `form`・`input`（`name = 'title'`）・`button`・`p.form-error`・`p.status`・`ul` を作り、`root.replaceChildren(form, status, list)`
2. `async function load()` を書く: `status` を「読み込み中…」にし、`await api.list()`。成功なら `<li>` を並べて `${tasks.length} 件`、失敗なら「読み込めませんでした: …」
3. `form.addEventListener('submit', (event) => { … })` は `async` を付けずに書き、`event.preventDefault()`、`input.value.trim()` が空なら `p.form-error` に文を入れて `return`
4. 空でなければ `api.create({ title, dueDate: null }).then(async () => { input.value = ''; await load(); }).catch((err: unknown) => { … })`
5. 最後に `await load()`（これで `mountApp` の Promise は、最初の一覧を読み終えたら解決する）

ヒント3（骨組み）:

```ts
const messageOf = (err: unknown) => (err instanceof Error ? err.message : String(err));

export async function mountApp(root: HTMLElement, api: TaskApi): Promise<void> {
  /* ? 要素を作って root に入れる */

  async function load(): Promise<void> {
    status.textContent = '読み込み中…';
    try {
      const tasks = await api.list();
      /* ? 一覧と件数 */
    } catch (err) {
      status.textContent = `読み込めませんでした: ${messageOf(err)}`;
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const title = input.value.trim();
    if (title === '') {
      /* ? */
      return;
    }
    formError.textContent = '';
    api
      .create({ title, dueDate: null })
      .then(async () => {
        /* ? */
      })
      .catch((err: unknown) => {
        formError.textContent = messageOf(err);
      });
  });

  await load();
}
```

