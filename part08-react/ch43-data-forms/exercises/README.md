# 第43章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part08/ch43-data-forms/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | API の間違いを項目ごとに分ける | [fieldErrors.ts](fieldErrors.ts)、[fieldErrors.test.ts](fieldErrors.test.ts) | 5.3 |
| 2 | 基本 | 読み込みの状態ごとに出し分ける | [TaskListView.tsx](TaskListView.tsx)、[TaskListView.test.tsx](TaskListView.test.tsx) | 2.2 |
| 3 | 基本 | 一覧の条件から URL を作る | [tasksPath.ts](tasksPath.ts)、[tasksPath.test.ts](tasksPath.test.ts) | 1.3 |
| 4 | 基本 | 予想して確かめる（調べる問題） | [predict.md](predict.md) | 2〜7 |
| 5 | 応用 | useEffect でタスクを1つ読む | [useTask.ts](useTask.ts)、[useTask.test.tsx](useTask.test.tsx) | 2 |
| 6 | 応用 | TanStack Query で読む・作る | [taskQueries.ts](taskQueries.ts)、[taskQueries.test.tsx](taskQueries.test.tsx) | 3・4.1 |
| 7 | 応用 | 確かめて送るフォーム | [TaskForm.tsx](TaskForm.tsx)、[TaskForm.test.tsx](TaskForm.test.tsx) | 5 |
| 8 | 発展 | 楽観的な更新と、失敗したときの巻き戻し | [useToggleDone.ts](useToggleDone.ts)、[useToggleDone.test.tsx](useToggleDone.test.tsx) | 4.2 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

第42章と同じです。`○○.tsx`（または `○○.ts`）を書き、`npx vitest run ○○.test.tsx` ですべてのテストが通れば完成です。模範解答は `MODULE=../solutions/○○.tsx npx vitest run ○○.test.tsx` で確かめられます。`npx tsc` と `npx eslint .` も通してください。

- テストは、本物の API を使いません。`fetch` を偽物に替えて、決めた応答を返します（本文8節）。API を動かしていなくても通ります。
- 次のファイルは、問題で使う道具です。書き換えなくてかまいません。
  - [api.ts](api.ts): `ApiError` と `request(パス, init)`（本文1.2節の `api.ts` の前半と同じ）
  - [schemas.ts](schemas.ts): `TaskSchema`・`PageSchema`・`TaskInputSchema`（本文の `schemas.ts` と同じ）
  - [test-helpers.tsx](test-helpers.tsx): テストの道具（偽物の `fetch`、テスト用の `QueryClient`）

---

## 基本

### 問題1 API の間違いを項目ごとに分ける

**目的**: API の 422 の `errors[].pointer` を、フォームの項目ごとの文に分けます。問題7のフォームで、間違いを項目の横に出すのに使います。

**作るもの**: [fieldErrors.ts](fieldErrors.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `toFieldErrors(problem: Problem): Record<string, string>` | 関数 | 「項目の名前 → 文」のオブジェクトを返す | する |

[fieldErrors.ts](fieldErrors.ts) の `toFieldErrors(problem)` を書いてください（本文5.3節）。API の problem+json の `errors` を、「項目の名前 → 文」のオブジェクトにします。

```ts
toFieldErrors({ errors: [{ pointer: '#/dueDate', detail: '締め切りが過ぎています' }] });
// → { dueDate: '締め切りが過ぎています' }
```

- `pointer` があれば、`#/` を除いた**最初の部分**を名前にします（`#/title` → `title`、`#/tags/0` → `tags`）。
- `pointer` が無く `parameter` があれば、それを名前にします（クエリの間違い）。
- どちらも無ければ、名前は空の文字 `''` です（フォーム全体の間違い）。
- 同じ名前が2つ以上あれば、最初の文を使います。`errors` が無ければ `{}` です。

| `problem.errors` | 戻り値 |
| --- | --- |
| `[{ pointer: '#/title', detail: 'A' }, { pointer: '#/dueDate', detail: 'B' }]` | `{ title: 'A', dueDate: 'B' }` |
| `[{ parameter: 'limit', detail: 'C' }]` | `{ limit: 'C' }` |
| `[{ detail: 'D' }]` | `{ '': 'D' }` |
| `[{ pointer: '#/tags/0', detail: 'E' }, { pointer: '#/tags/1', detail: 'F' }]` | `{ tags: 'E' }` |
| 無い | `{}` |

- 書く前は、5個のテストがすべて失敗します。

```sh
$ npx vitest run fieldErrors.test.ts
      Tests  5 passed (5)
```

ヒント1（使うもの）: 本文5.2節の `fieldErrors.ts`（`replace(/^#\//, '')` と `??=`）、`split('/')`（第3部 第11章）。

ヒント2（手順）:

1. `const out: Record<string, string> = {}` を作り、`problem.errors ?? []` を `for … of` で回す
2. 名前を決める: `pointer` があれば `#/` を除いて `split('/')[0]`、無ければ `parameter`、それも無ければ `''`
3. `out[name] ??= e.detail`（まだ無いときだけ入れる）
4. `out` を返す

ヒント3（骨組み）:

```ts
export function toFieldErrors(problem: Problem): Record<string, string> {
  const out: Record<string, string> = {};
  for (const e of problem.errors ?? []) {
    const name = e.pointer !== undefined ? (e.pointer.replace(/^#\//, '').split('/')[0] ?? '') : /* ? */;
    out[name] ??= /* ? */;
  }
  return out;
}
```

### 問題2 読み込みの状態ごとに出し分ける

**目的**: 読み込みの3つの状態（判別できるユニオン）を、1つの部品で出し分けます。

**作るもの**: [TaskListView.tsx](TaskListView.tsx) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `TaskListView({ load, onRetry }: { load: Load; onRetry: () => void }): ReactNode` | コンポーネント | 読み込み中・失敗（やり直すボタン）・一覧（空なら文）を出し分ける | する |

[TaskListView.tsx](TaskListView.tsx) の `TaskListView({ load, onRetry })` を書いてください（本文2.2節）。`load` は、ファイルにある `Load` 型（3つの状態のユニオン）です。

| `load.status` | 出すもの |
| --- | --- |
| `'pending'` | `<p role="status">読み込み中…</p>` |
| `'error'` | `role="alert"` の箱の中に、`読み込めませんでした: （error.message）` と「再試行」ボタン（押すと `onRetry()`） |
| `'success'` | 題名の `<ul>`。タスクが無ければ、`<ul>` のかわりに `<p>タスクはありません</p>` |

- `role="status"` は「今の様子の知らせ」の印です。スクリーンリーダーが、手が空いたときに読み上げます（第45章）。
- `'error'` の箱は `<div role="alert">` にし、その中に `<p>` の文と `<button type="button">再試行</button>` を置きます。テストは、`role="alert"` の要素の文字に `読み込めませんでした: HTTP 500` が含まれるかを見ます（`error` は `new Error('HTTP 500')`）。
- 書く前は、4個のテストがすべて失敗します。

```sh
$ npx vitest run TaskListView.test.tsx
      Tests  4 passed (4)
```

ヒント1（使うもの）: 本文2.1節の `PlainList` の出し分け、第36章 2節の判別できるユニオンと `switch`。

ヒント2（手順）:

1. `switch (load.status)` で3つに分け、それぞれ JSX を `return` する
2. `'error'` は `<div role="alert">` の中に文と「再試行」のボタン（`onClick={onRetry}`）
3. `'success'` は、`load.tasks.length === 0` なら `<p>タスクはありません</p>`、そうでなければ `<ul>`

ヒント3（骨組み）:

```tsx
export function TaskListView({ load, onRetry }: { load: Load; onRetry: () => void }): ReactNode {
  switch (load.status) {
    case 'pending':
      return /* ? */;
    case 'error':
      return (
        <div role="alert">
          <p>読み込めませんでした: {load.error.message}</p>
          <button type="button" onClick={onRetry}>再試行</button>
        </div>
      );
    case 'success':
      if (/* ? */) return <p>タスクはありません</p>;
      return <ul>{load.tasks.map((t) => /* ? */)}</ul>;
  }
}
```

### 問題3 一覧の条件から URL を作る

**目的**: 一覧の条件から、API のパスとクエリを作ります。既定の値はクエリに書きません。

**作るもの**: [tasksPath.ts](tasksPath.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `tasksPath({ statuses = [], sort = '-createdAt', dueBefore = null, limit = 20 }: ListOptions = {}): string` | 関数 | `/tasks` か `/tasks?…` の文字列を返す | する |

[tasksPath.ts](tasksPath.ts) の `tasksPath(options)` を書いてください（本文1.3節）。API の一覧のパスとクエリ（第25章）を作ります。

```ts
tasksPath({ statuses: ['doing'], sort: 'dueDate', limit: 100 }); // → '/tasks?status=doing&sort=dueDate&limit=100'
tasksPath();                                                      // → '/tasks'
```

- クエリは `status`・`sort`・`due_before`・`limit` の順にします。`URLSearchParams` を使うと、エスケープ（`,` → `%2C`）もしてくれます。
- API が決めている値（`statuses` が空、`sort` が `-createdAt`、`dueBefore` が `null` か空、`limit` が 20）や、指定されていないものは付けません。`?` も、クエリが1つも無ければ付けません。
- `status` は、`todo`・`doing`・`done` の順にそろえ、同じものは1つにして、カンマでつなぎます。選んだ順で URL が変わると、同じ一覧が別のキャッシュになってしまうからです。

| `options` | 戻り値 |
| --- | --- |
| `{}` | `'/tasks'` |
| `{ sort: '-createdAt', limit: 20, statuses: [], dueBefore: '' }` | `'/tasks'`（全部 API の決まりの値） |
| `{ statuses: ['done', 'todo', 'done'] }` | `'/tasks?status=todo%2Cdone'` |
| `{ limit: 50, dueBefore: '2026-12-01', sort: 'title', statuses: ['doing'] }` | `'/tasks?status=doing&sort=title&due_before=2026-12-01&limit=50'` |

- 書く前は、5個のテストがすべて失敗します。

```sh
$ npx vitest run tasksPath.test.ts
      Tests  5 passed (5)
```

ヒント1（使うもの）: 本文1.3節の `URLSearchParams`（`set`・文字の中に入れる）、引数の分割代入と既定値、`配列.filter`・`includes`・`join(',')`。

ヒント2（手順）:

1. 引数を `{ statuses = [], sort = '-createdAt', dueBefore = null, limit = 20 }: ListOptions = {}` と受け取る（既定の値は API の決まりの値）
2. `['todo', 'doing', 'done'].filter((s) => statuses.includes(s))` で、順をそろえて重なりを消す。空でなければ `q.set('status', list.join(','))`
3. `sort`・`dueBefore`・`limit` は、既定の値と違うときだけ `set` する（この順に）
4. `q.toString()` が空なら `'/tasks'`、そうでなければ `` `/tasks?${s}` ``

ヒント3（骨組み）:

```ts
export function tasksPath({ statuses = [], sort = '-createdAt', dueBefore = null, limit = 20 }: ListOptions = {}): string {
  const q = new URLSearchParams();
  const order: Status[] = ['todo', 'doing', 'done'];
  const list = order.filter((s) => /* ? */);
  if (list.length > 0) q.set('status', list.join(','));
  if (sort !== '-createdAt') q.set('sort', sort);
  if (/* ? 空でも null でもない */) q.set('due_before', dueBefore);
  if (/* ? */) q.set('limit', String(limit));
  const s = q.toString();
  return /* ? */;
}
```

### 問題4 予想して確かめる（調べる問題）

**目的**: データの読み込みと TanStack Query の動きを、動かす前に予想します。

**作るもの**: predict.md の6つの予想と、確かめた結果

[predict.md](predict.md) の6つの問いについて、**先に予想を書いてから**、本文の `app` で確かめてください。テストはありません。答えと説明は [../solutions/README.md](../solutions/README.md) にあります。

---

## 応用

### 問題5 useEffect でタスクを1つ読む

**目的**: TanStack Query を使わずに、`useEffect` と `AbortController` でタスクを1つ読むフックを作ります。TanStack Query が何を代わりにしてくれるかが分かります。

**作るもの**: [useTask.ts](useTask.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `useTask(id: number \| null): TaskLoad` | 関数 | 読み込みの状態（`idle`・`pending`・`error`・`success`）を返す | する |

**関数の形**: `useTask(id)` はフック（**Promise ではない**）で、描くたびに今の状態のオブジェクトを返します（投げない）。`request(path, { signal })`（[api.ts](api.ts)）は **Promise**（`await` すると JSON の値。`unknown`）で、2xx でなければ `ApiError` で失敗します。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `useEffect(() => { …; return () => controller.abort(); }, [id])` | 第42章 3節・本文2節 | `id` が変わるたびに読み、前の読み込みを止める |
| `request(…).then((body) => TaskSchema.parse(body)).then(成功, 失敗)` | 第12章 3節 | Effect の関数は `async` にできないので、`.then` でつなぐ（中で `async` の関数を作って呼んでもよい） |
| `controller.signal.aborted` | 第12章 8節 | 止めた読み込みの失敗（`AbortError`）は、state に入れない |
| `useState<{ id: number; load: TaskLoad } \| null>(null)` | 第42章 | 結果を「どの id の結果か」と一緒に覚える。描くときに `result?.id === id` でなければ `{ status: 'pending' }` を返すと、id が変わった直後に前のタスクを出さない（Effect の中で `setState('pending')` しなくてよい） |


[useTask.ts](useTask.ts) の `useTask(id)` を書いてください（本文2節）。TanStack Query を使わずに、`useEffect` で `GET /api/tasks/:id` を読むフックです。

- `id` が `null` なら `{ status: 'idle' }` を返し、fetch しません。
- 読み込み中は `{ status: 'pending' }`、読めたら `{ status: 'success', task }`（`TaskSchema` で確かめる）、失敗したら `{ status: 'error', error }` です。API の失敗は、`request` が投げる `ApiError` をそのまま `error` に入れます。
- `id` が変わったら、**すぐに** `pending` を返します（前の id のタスクを出したままにしない）。
- 前の `id` の応答が後から届いても、今の `id` の結果を消さないようにします。

| 場面 | 戻り値 |
| --- | --- |
| `useTask(null)` | `{ status: 'idle' }`（`fetch` は呼ばれない） |
| `useTask(3)` の直後 | `{ status: 'pending' }` |
| `/api/tasks/3` が `{ id: 3, … }` を返した | `{ status: 'success', task: { id: 3, … } }` |
| `/api/tasks/9` が 404 を返した | `{ status: 'error', error }`（`error` は `status` 404 の `ApiError`） |
| `useTask(3)` が success の後、`useTask(4)` に変わった直後 | `{ status: 'pending' }`（id 3 のタスクは出さない） |

- `fetch` は [api.ts](api.ts) の `request(`/tasks/${id}`, { signal })` で呼びます（`request` が頭に `/api` を付けます）。
- 書く前は、5個のテストがすべて失敗します。

```sh
$ npx vitest run useTask.test.tsx
      Tests  5 passed (5)
```

ヒント1（使うもの）: 本文2.1節の `PlainList`（`AbortController`・`then` の2つの関数・「どの条件の結果か」を覚える）、2.3節の表、[api.ts](api.ts) の `request`。

ヒント2（手順）:

1. `useState<{ id: number; load: TaskLoad } | null>(null)` で、結果と id を一緒に持つ
2. `useEffect` の中: `id === null` なら何もせず `return`。そうでなければ `AbortController` を作って `request(…, { signal })` を呼ぶ
3. `.then((body) => TaskSchema.parse(body))` で確かめ、成功なら `setResult({ id, load: { status: 'success', task } })`、失敗なら（止めたのでなければ）`error`
4. 後片付けで `controller.abort()`。依存配列は `[id]`
5. 返すとき: `id === null` なら `idle`、`result?.id === id` なら `result.load`、そうでなければ `pending`

ヒント3（骨組み）:

```ts
export function useTask(id: number | null): TaskLoad {
  const [result, setResult] = useState<{ id: number; load: TaskLoad } | null>(null);

  useEffect(() => {
    if (id === null) return;
    const controller = new AbortController();
    request(`/tasks/${id}`, { signal: controller.signal })
      .then((body) => TaskSchema.parse(body))
      .then(
        (task) => setResult(/* ? */),
        (error: unknown) => {
          if (controller.signal.aborted) return;
          setResult({ id, load: { status: 'error', error: error instanceof Error ? error : new Error(String(error)) } });
        },
      );
    return () => /* ? */;
  }, [id]);

  if (id === null) return { status: 'idle' };
  return /* ? */;
}
```

### 問題6 TanStack Query で読む・作る

**目的**: TanStack Query で一覧を読み、作ったら一覧を読み直すフックを作ります。

**作るもの**: [taskQueries.ts](taskQueries.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `taskKeys` | 定数 | キャッシュのキーを作るオブジェクト（`all`・`list(status)`） | する |
| `useTasks(status: Status \| 'all')` | 関数 | 状態で絞った一覧を読む `useQuery` | する |
| `useCreateTask()` | 関数 | タスクを作り、一覧のキャッシュを古いことにする `useMutation` | する |

**関数の形**: `useTasks`・`useCreateTask` はフックで、`useQuery`・`useMutation` の戻り値をそのまま返します（**Promise ではない**）。`queryFn`・`mutationFn` は **Promise** を返す関数（`async`）にし、中で `await request(…)` します。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `useQuery({ queryKey, queryFn: async ({ signal }) => … })` | 本文3節 | `queryFn` の戻り値が `data` になる。`signal` を `request` に渡すと、要らなくなった読み込みを止められる |
| `new URLSearchParams({ sort: 'dueDate', limit: '100' })`・`q.set('status', status)`・`` `/tasks?${q}` `` | 第2部 第10章 | クエリを組み立てる |
| `PageSchema.parse(値).items` | 第38章 | 形を確かめる（違えば `ZodError` を投げ、`isError` になる） |
| `useMutation({ mutationFn, onSuccess })`・`const queryClient = useQueryClient()`・`queryClient.invalidateQueries({ queryKey: taskKeys.all })` | 本文4.1節 | 作る・作ったら一覧を古いことにする |
| `['tasks', 'list', status] as const` | 第36章 7節 | キーの配列の型を、そのまま固定する |


[taskQueries.ts](taskQueries.ts) の `taskKeys`・`useTasks(status)`・`useCreateTask()` を書いてください（本文3・4.1節）。

- `taskKeys.all` は `['tasks']`、`taskKeys.list(status)` は `['tasks', 'list', status]` です。
- `useTasks(status)`: キー `taskKeys.list(status)` で、`/tasks?sort=dueDate&limit=100`（`status` が `'all'` でなければ `&status=…` も）を `request` で読み、`PageSchema` で確かめた `items` を返す `useQuery` です。
- `useCreateTask()`: `mutate(input)` で、`input` を JSON にして `POST /tasks` し（`Content-Type: application/json`）、`TaskSchema` で確かめたタスクを返す `useMutation` です。成功したら、`taskKeys.all` で始まるキャッシュを古いことにして、一覧を読み直させます。

- 応答の形が `PageSchema` と違えば、`queryFn` で `ZodError` が投げられ、`isError` が `true` になります（テストが確かめます）。
- 失敗した `POST` は、`request` が投げる `ApiError` がそのまま `mutation.error` に入ります。

2つの段階に分けて確かめられます。書く前は、6個のテストがすべて失敗します。

| 段階 | 書くもの | 確かめるコマンド | 通る数 |
| --- | --- | --- | --- |
| 6-1 | `taskKeys`・`useTasks` | `npx vitest run taskQueries.test.tsx -t '^(taskKeys\|useTasks)'` | 4 |
| 6-2 | `useCreateTask` | `npx vitest run taskQueries.test.tsx -t '^useCreateTask'` | 2 |

ヒント1（使うもの）: 本文3.2節の `queries.ts`（`taskKeys`・`useTasks`・`useCreateTask`）と 1.2節の `listTasks`・`createTask`。ここでは `api.ts` の関数の代わりに、[api.ts](api.ts) の `request` を直接呼びます。

ヒント2（手順）:

1. `taskKeys` は本文と同じ
2. `useTasks`: `queryFn: async ({ signal }) => { … }` の中で、本文の `listTasks` の中身（`URLSearchParams` で `sort`・`limit`、`'all'` でなければ `status`）を書き、`PageSchema.parse(await request(…, { signal })).items` を返す
3. `useCreateTask`: `useQueryClient()` を受け取り、`mutationFn` で `request('/tasks', { method: 'POST', headers, body: JSON.stringify(input) })` を `TaskSchema.parse`
4. `onSuccess: () => queryClient.invalidateQueries({ queryKey: taskKeys.all })`（Promise を返すと、読み直しが終わるまで `isPending` のまま）

ヒント3（骨組み）:

```ts
export const taskKeys = {
  all: ['tasks'] as const,
  list: (status: Status | 'all') => /* ? */,
};

export function useTasks(status: Status | 'all') {
  return useQuery({
    queryKey: taskKeys.list(status),
    queryFn: async ({ signal }) => {
      const q = new URLSearchParams({ sort: 'dueDate', limit: '100' });
      if (status !== 'all') q.set('status', status);
      return /* ? */;
    },
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: TaskInput) =>
      TaskSchema.parse(await request('/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: /* ? */ })),
    onSuccess: () => /* ? */,
  });
}
```

### 問題7 確かめて送るフォーム

**目的**: Zod で確かめてから送るフォームを作ります。送り先は親が決めるので、追加にも変更にも使えます。

**作るもの**: [TaskForm.tsx](TaskForm.tsx) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `TaskForm({ onSubmit, submitLabel = '追加' }: Props): ReactNode` | コンポーネント | 題名と締め切りのフォーム（間違いは項目の横に出す） | する |
| `handleSubmit(e: FormEvent<HTMLFormElement>)` | 関数 | `TaskForm` の中で、送られたときに確かめて `onSubmit` を呼び、API の 422 を項目の横に出す | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `TaskForm` はコンポーネント（**Promise ではない**）。`onSubmit(値)` は **Promise** を返す関数で、失敗すると `ApiError` などで失敗します。`handleSubmit` は `async` の関数です。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `e.preventDefault()` | 第39章 5節 | 送ってもページを読み直さない |
| `TaskInputSchema.safeParse(values)`・`issue.path[0]`・`issue.message` | 第38章・本文5節 | 確かめる。項目の名前ごとに最初の文を `{ title: '…' }` の形に集める（`fe[名前] ??= 文`） |
| `try { await onSubmit(r.data); …空に戻す } catch (error) { … } finally { setSending(false); }` | 第12章 5節 | 送る・失敗を受ける・どちらでもボタンを戻す |
| `error instanceof ApiError && error.status === 422 && error.problem.errors` | 本文5節・[api.ts](api.ts) | 422 の `errors` の `pointer`（`'#/dueDate'`）から `#/` を外したものが項目の名前（`.replace(/^#\//, '')`） |
| `errors['']` | — | フォーム全体の間違いを入れておく場所（名前は自由） |
| `<input aria-invalid={errors.title !== undefined} />`・`{errors.title && <p role="alert">…</p>}` | 第41章・本文5節 | 間違いの印と文 |


[TaskForm.tsx](TaskForm.tsx) の `TaskForm({ onSubmit, submitLabel })` を書いてください（本文5節）。どの API に送るかは、親が `onSubmit` で決めます（追加にも、編集にも使えるように）。

- 「題名」と「締め切り」（`type="date"`）の入力欄と、`submitLabel`（決まりは「追加」）のボタンを出します。
- 送られたら、`TaskInputSchema` で確かめます。間違いがあれば、その項目の下に `<p role="alert">` で文を出し、その入力欄に `aria-invalid="true"`（ほかは `"false"`）を付けて、`onSubmit` は呼びません。
- 確かめた値で `await onSubmit(値)` を呼びます。待っている間は、ボタンを「送信中…」にして押せなくします。
  - 成功したら、入力欄を空に戻します。
  - `ApiError` の 422 なら、`errors` の `pointer` を使って、項目ごとに文を出します（入力は残す）。
  - そのほかの失敗（409 など）は、エラーの `message` を、フォーム全体の間違いとして `<p role="alert">` で出します。

| 場面 | 出るもの | `onSubmit` |
| --- | --- | --- |
| 題名 空のまま送る | 題名の下に `題名を入れてください`、題名の欄は `aria-invalid="true"` | 呼ばない |
| 題名 `' 洗濯 '`、締め切り 空 | 間違いなし。送った後、2つの欄が空に戻る | `{ title: '洗濯', dueDate: null }` |
| `onSubmit` がまだ終わらない | ボタンが `送信中…` で押せない | |
| `onSubmit` が 422（`#/dueDate`・`締め切りが過ぎています`）で失敗 | 締め切りの下にその文。入力は残る | |
| `onSubmit` が 409（`detail` が `同じ題名の、終わっていないタスクがあります`）で失敗 | その文を `<p role="alert">` で | |

- 項目ごとの文の決まり（`題名を入れてください` など）は、[schemas.ts](schemas.ts) の `TaskInputSchema` が持っています。自分で書く必要はありません。
- `onSubmit` は Promise を返すので、`async function handleSubmit` の中で `await` します。`<form onSubmit={(e) => void handleSubmit(e)}>` と書くと、ESLint の `no-misused-promises` に当たりません（第37章 6節）。

2つの段階に分けて確かめられます。書く前は、5個のテストがすべて失敗します。

| 段階 | 書くもの | 確かめるコマンド | 通る数 |
| --- | --- | --- | --- |
| 7-1 | 入力欄・画面での確かめ・成功 | `npx vitest run TaskForm.test.tsx -t '^(空\|確かめた\|送って)'` | 3 |
| 7-2 | 失敗のときの文（422・そのほか） | `npx vitest run TaskForm.test.tsx -t '^(API\|そのほか)'` | 2 |

ヒント1（使うもの）: 本文5.2節の `NewTaskForm`（`safeParse` と `issue.path[0]`・`aria-invalid`・`noValidate`）と 5.3節の `toFieldErrors`（問題1）、`try` / `catch` / `finally`。

ヒント2（手順）:

1. state を3つ: `values`（`{ title: '', dueDate: '' }`）・`errors`（`{}`）・`sending`（`false`）
2. `handleSubmit` を `async` にし、`preventDefault` の後で `TaskInputSchema.safeParse(values)`。失敗なら項目ごとの文を `setErrors` して `return`
3. 7-1: `setSending(true)`、`try { await onSubmit(r.data); setValues(empty); }`、`finally { setSending(false); }`
4. 7-2: `catch (error)` の中で、`error instanceof ApiError && error.status === 422` なら `problem.errors` を項目ごとに、そうでなければ `{ '': error.message }`
5. ボタンは `disabled={sending}`、文字は `sending ? '送信中…' : submitLabel`

ヒント3（骨組み）:

```tsx
export function TaskForm({ onSubmit, submitLabel = '追加' }: Props): ReactNode {
  const [values, setValues] = useState<TaskFormValues>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const r = TaskInputSchema.safeParse(values);
    if (!r.success) {
      const fe: Record<string, string> = {};
      for (const issue of r.error.issues) fe[String(issue.path[0])] ??= issue.message;
      setErrors(fe);
      return;
    }
    setErrors({});
    setSending(true);
    try {
      await onSubmit(r.data);
      /* ? */
    } catch (error) {
      if (error instanceof ApiError && error.status === 422 && error.problem.errors) {
        /* ? 項目ごとに */
      } else {
        setErrors({ '': error instanceof Error ? error.message : '送れませんでした' });
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} noValidate>
      {/* ? 題名・締め切りの label と input（aria-invalid）、その下の文、全体の文、ボタン */}
    </form>
  );
}
```

### 問題8 楽観的な更新と、失敗したときの巻き戻し

**目的**: 押したらすぐ画面を変え（楽観的な更新）、失敗したら元に戻す `useMutation` を作ります。

**作るもの**: [useToggleDone.ts](useToggleDone.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `flip(t: Task): Task` | 関数 | タスクの状態を `done` ↔ `todo` にした新しいタスクを返す。キャッシュの書き換えで使う | しない |
| `useToggleDone(listKey: readonly unknown[])` | 関数 | `mutate(task)` で完了と未着手を切り替える `useMutation` | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `useToggleDone(listKey)` は `useMutation` の戻り値を返すフック（**Promise ではない**）。`mutationFn` は **Promise**（変えた後のタスク）を返し、412 などで失敗します。`flip` は Promise ではありません。

**使うもの（思い出す）**（本文4.2節）:

| 名前 | 何をするか |
| --- | --- |
| `onMutate: async (task) => { await queryClient.cancelQueries({ queryKey: listKey }); const previous = queryClient.getQueryData<Task[]>(listKey); queryClient.setQueryData<Task[]>(listKey, (tasks) => …); return { previous }; }` | 送る前に動く。読み込み中のものを止め、今の一覧を取っておき、キャッシュを書き換える。返したものが `context` になる |
| `onError: (_error, _task, context) => { … setQueryData(listKey, context.previous) }` | 失敗したら、取っておいた一覧に戻す |
| `onSettled: () => queryClient.invalidateQueries({ queryKey: ['tasks'] })` | 成功しても失敗しても、最後に読み直させる |
| `tasks?.map((t) => (t.id === task.id ? flip(t) : t))` | 元の配列を変えずに、新しい配列を作る（第42章 問題3） |


[useToggleDone.ts](useToggleDone.ts) の `useToggleDone(listKey)` を書いてください（本文4.2節）。`mutate(task)` で、タスクの完了と未着手を切り替える `useMutation` です。

- `PATCH /tasks/:id` に `{ status }`（`done` なら `todo`、それ以外は `done`）を JSON で送ります。`If-Match` ヘッダに `"（task.version）"` を入れます。
- **応答を待たずに**、キャッシュ `listKey` の一覧の、そのタスクの `status` を変えます（元の配列やオブジェクトは変えない）。
- 失敗したら、キャッシュを変える前の一覧に戻します。
- 成功しても失敗しても、最後に `['tasks']` で始まるキャッシュを古いことにします。

キャッシュ `listKey` の中身の変わり方（タスク id 1 が `todo`・version 3 のとき）:

| 時 | キャッシュの id 1 の `status` | 送られたもの |
| --- | --- | --- |
| `mutate(task)` の直後（応答を待っている） | `done` | `PATCH /api/tasks/1`、`If-Match: "3"`、本文 `{"status":"done"}` |
| 応答が 200 | （読み直しで、サーバの値になる） | |
| 応答が 412 などで失敗 | `todo`（元に戻る） | |

- 書く前は、4個のテストがすべて失敗します。

```sh
$ npx vitest run useToggleDone.test.tsx
      Tests  4 passed (4)
```

ヒント1（使うもの）: 本文4.2節の `useToggleDone` と表（`onMutate`・`onError`・`onSettled`、`cancelQueries`・`getQueryData`・`setQueryData`）、1.2節の `updateTask`（`If-Match`）。

ヒント2（手順）:

1. 反対の状態にする小さな関数 `flip(t)` を書く（`done` なら `todo`、それ以外は `done` の新しいオブジェクト）
2. `mutationFn`: `request(`/tasks/${task.id}`, { method: 'PATCH', headers: { …, 'If-Match': … }, body })` を `TaskSchema.parse`
3. `onMutate`: `await cancelQueries({ queryKey: listKey })`、`previous = getQueryData(listKey)`、`setQueryData(listKey, (tasks) => tasks?.map(…))`、`return { previous }`
4. `onError`: 3つ目の引数 `context` の `previous` があれば `setQueryData(listKey, context.previous)`
5. `onSettled`: `invalidateQueries({ queryKey: ['tasks'] })`

ヒント3（骨組み）:

```ts
const flip = (t: Task): Task => ({ ...t, status: /* ? */ });

export function useToggleDone(listKey: readonly unknown[]) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (task: Task) =>
      TaskSchema.parse(
        await request(`/tasks/${task.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', 'If-Match': /* ? */ },
          body: JSON.stringify({ status: flip(task).status }),
        }),
      ),
    onMutate: async (task) => {
      await queryClient.cancelQueries({ queryKey: listKey });
      const previous = queryClient.getQueryData<Task[]>(listKey);
      queryClient.setQueryData<Task[]>(listKey, (tasks) => /* ? */);
      return { previous };
    },
    onError: (_error, _task, context) => {
      /* ? */
    },
    onSettled: () => /* ? */,
  });
}
```

---

この章の練習問題は、このフォルダの外の API を使いません。`npm run api` を動かしていなくても、テストは通ります。
