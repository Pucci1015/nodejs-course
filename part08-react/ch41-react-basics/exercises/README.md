# 第41章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part08/ch41-react-basics/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | タスク1つ分のカード | [TaskCard.tsx](TaskCard.tsx)、[TaskCard.test.tsx](TaskCard.test.tsx) | 2・3・5 |
| 2 | 基本 | 見出し付きの一覧 | [TaskTable.tsx](TaskTable.tsx)、[TaskTable.test.tsx](TaskTable.test.tsx) | 4・5 |
| 3 | 基本 | 状態で絞り込むボタン | [StatusTabs.tsx](StatusTabs.tsx)、[StatusTabs.test.tsx](StatusTabs.test.tsx) | 3・4・6 |
| 4 | 基本 | 予想して確かめる（調べる問題） | [predict.md](predict.md) | 2〜6 |
| 5 | 応用 | 数を増やし減らしする `Stepper` | [Stepper.tsx](Stepper.tsx)、[Stepper.test.tsx](Stepper.test.tsx) | 6.1 |
| 6 | 応用 | 題名と締め切りのフォーム | [NewTaskForm.tsx](NewTaskForm.tsx)、[NewTaskForm.test.tsx](NewTaskForm.test.tsx) | 6.2 |
| 7 | 応用 | 追加・完了・削除ができる一覧 | [TaskBoard.tsx](TaskBoard.tsx)、[TaskBoard.test.tsx](TaskBoard.test.tsx) | 6・7 |
| 8 | 発展 | 見出しで並べ替える表 | [SortableTable.tsx](SortableTable.tsx)、[SortableTable.test.tsx](SortableTable.test.tsx) | 4・6 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

第40章と同じです。`○○.tsx` を書き、`npx vitest run ○○.test.tsx` ですべてのテストが通れば完成です。模範解答は `MODULE=../solutions/○○.tsx npx vitest run ○○.test.tsx` で確かめられます。`npx tsc` で型も確かめてください。

- テストは、本文8節の Testing Library で、ボタンの文字・ラベル・役割で要素を探します。**ボタンの文字やラベルは、問題に書いたとおりに**してください。
- 問題のファイルの関数には、戻り値の型 `ReactNode`（React が描けるもの: JSX・文字・数・`null` など）が書いてあります。書きかけの関数が `throw` だけでも、テストの `<TaskCard … />` が tsc のエラーにならないようにするためです。中身を書いたら、そのままにしておいても、消してもかまいません。
- タスクの型は [types.ts](types.ts) にあります（書き換えなくてよい）。

---

## 基本

### 問題1 タスク1つ分のカード

**目的**: React で、タスク1つ分のカードの部品を作ります。props で受け取ったものを JSX に出す、いちばん基本の形です。

**作るもの**: [TaskCard.tsx](TaskCard.tsx) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `TaskCard({ task }: { task: Task })` | コンポーネント | タスク1つ分のカード（題名・状態・締め切り） | する |

[TaskCard.tsx](TaskCard.tsx) の `TaskCard({ task })` を書いてください（本文2・3・5節）。

```html
<li class="task" data-status="doing">
  <span class="title">牛乳を買う</span> <span class="badge">作業中</span><small> 締め切り: 2026-11-20</small>
</li>
```

- `class` は `task`。状態が `done` なら `task done` です。`data-status` に状態を入れます（JSX では `data-status={…}` とそのまま書けます）。
- バッジの文は、`todo` → 未着手、`doing` → 作業中、`done` → 完了です。
- 締め切りが `null` なら、`<small>` を作りません。

| `task` | 出るもの |
| --- | --- |
| `{ id: 1, title: '牛乳を買う', status: 'doing', dueDate: '2026-11-20' }` | 上の HTML |
| `{ id: 2, title: '<b>A</b>', status: 'done', dueDate: null }` | `<li class="task done" data-status="done"><span class="title">&lt;b&gt;A&lt;/b&gt;</span> <span class="badge">完了</span></li>` |

- 書く前は、5個のテストがすべて失敗します。

```sh
$ npx vitest run TaskCard.test.tsx
      Tests  5 passed (5)
```

ヒント1（使うもの）: 本文3.1節の `TaskItem`（props の分割代入・`className` の3項演算子・`&&`）、7.1節の表の `Record<Status, string>`。

ヒント2（手順）:

1. 関数の外に `const LABELS: Record<Status, string> = { todo: '未着手', doing: '作業中', done: '完了' };` を書く
2. `<li>` に `className`（`done` なら `'task done'`、ほかは `'task'`）と `data-status={task.status}` を付ける
3. 中に `<span className="title">{task.title}</span>`、空白1つ、`<span className="badge">{LABELS[task.status]}</span>`
4. `task.dueDate !== null && <small> 締め切り: {task.dueDate}</small>`

ヒント3（骨組み）:

```tsx
const LABELS: Record<Status, string> = { todo: '未着手', doing: /* ? */, done: /* ? */ };

export function TaskCard({ task }: { task: Task }) {
  return (
    <li className={/* ? */} data-status={task.status}>
      <span className="title">{task.title}</span> <span className="badge">{/* ? */}</span>
      {/* ? 締め切り */}
    </li>
  );
}
```

### 問題2 見出し付きの一覧

**目的**: 配列を `map` と `key` で一覧にし、空のときの出し分けもします。

**作るもの**: [TaskTable.tsx](TaskTable.tsx) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `TaskTable({ title, tasks }: { title: string; tasks: Task[] })` | コンポーネント | 見出しとタスクの表（空なら「ありません」の文） | する |

[TaskTable.tsx](TaskTable.tsx) の `TaskTable({ title, tasks })` を書いてください（本文4・5節）。

- `<section>` の中に、`<h2>今日（2 件）</h2>`（`title` と数）を出します。
- タスクがあれば、`<ul>` に題名の `<li>` を並べます。`key` を付けて、Console に警告が出ないようにします（テストが確かめます）。
- タスクが無ければ、`<ul>` は出さずに `<p>タスクはありません</p>` を出します。

| `title` | `tasks` | 出るもの |
| --- | --- | --- |
| `'今日'` | 2つ（A・B） | `<section><h2>今日（2 件）</h2><ul><li>A</li><li>B</li></ul></section>` |
| `'明日'` | `[]` | `<section><h2>明日（0 件）</h2><p>タスクはありません</p></section>` |

- 書く前は、4個のテストがすべて失敗します。

```sh
$ npx vitest run TaskTable.test.tsx
      Tests  4 passed (4)
```

ヒント1（使うもの）: 本文4.1節の `map` と `key`、5節の3項演算子。

ヒント2（手順）:

1. `<section>` の中に `<h2>{title}（{tasks.length} 件）</h2>`
2. `tasks.length === 0 ? <p>…</p> : <ul>…</ul>` で出し分ける
3. `<ul>` の中は `tasks.map((t) => <li key={t.id}>{t.title}</li>)`

ヒント3（骨組み）:

```tsx
export function TaskTable({ title, tasks }: { title: string; tasks: Task[] }) {
  return (
    <section>
      <h2>{title}（{tasks.length} 件）</h2>
      {tasks.length === 0 ? (
        <p>タスクはありません</p>
      ) : (
        <ul>{tasks.map((t) => /* ? key を付けた <li> */)}</ul>
      )}
    </section>
  );
}
```

### 問題3 状態で絞り込むボタン

**目的**: 選ばれているものを親から受け取り、押されたら親に知らせるボタンの列を作ります。state を持ち上げる形です。

**作るもの**: [StatusTabs.tsx](StatusTabs.tsx) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `StatusTabs({ value, onChange }: { value: Filter; onChange: (next: Filter) => void })` | コンポーネント | 状態で絞り込むボタンの列（選ばれているものに `aria-pressed`） | する |

[StatusTabs.tsx](StatusTabs.tsx) の `StatusTabs({ value, onChange })` を書いてください（本文3・4・6節）。

- 「すべて」「未着手」「作業中」「完了」の4つのボタンを、この順に並べます。値は `'all'`・`'todo'`・`'doing'`・`'done'` です。
- 押されたら、`onChange(そのボタンの値)` を呼びます。どれが選ばれているかの state は、`StatusTabs` では持ちません（親が `value` で渡す）。
- 選ばれている（`value` と同じ）ボタンには `aria-pressed="true"`、ほかには `"false"` を付けます（JSX では `aria-pressed={真偽値}`）。押されているかを、目の見えない人にも伝えるための属性です（第45章）。
- ボタンは `type="button"` にします（フォームの中に置かれても、フォームを送らないように）。

`value="doing"` のときに出るもの:

```html
<div>
  <button type="button" aria-pressed="false">すべて</button><button type="button" aria-pressed="false">未着手</button
  ><button type="button" aria-pressed="true">作業中</button><button type="button" aria-pressed="false">完了</button>
</div>
```

「完了」を押すと `onChange('done')` が1回呼ばれます。`StatusTabs` は state を持たないので、親が `value` を変えない限り、`aria-pressed="true"` は「作業中」のままです。

- 書く前は、4個のテストがすべて失敗します。

```sh
$ npx vitest run StatusTabs.test.tsx
      Tests  4 passed (4)
```

ヒント1（使うもの）: 本文3.1節の props（関数を受け取る `onToggle`）、4.1節の `map` と `key`、8節の表の `aria-pressed`。

ヒント2（手順）:

1. 関数の外に、4つのボタンの表 `const TABS: { value: Filter; label: string }[] = [{ value: 'all', label: 'すべて' }, …]` を書く
2. `TABS.map` で `<button>` を作る。`key={tab.value}`・`type="button"`・`aria-pressed={tab.value === value}`
3. `onClick={() => onChange(tab.value)}`

ヒント3（骨組み）:

```tsx
const TABS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'すべて' },
  /* ? 残りの3つ */
];

export function StatusTabs({ value, onChange }: { value: Filter; onChange: (next: Filter) => void }) {
  return (
    <div>
      {TABS.map((tab) => (
        <button key={tab.value} type="button" aria-pressed={/* ? */} onClick={/* ? */}>
          {tab.label}
        </button>
      ))}
    </div>
  );
}
```

### 問題4 予想して確かめる（調べる問題）

**目的**: React の描画と state の動きを、動かす前に予想します。

**作るもの**: predict.md の6つの予想と、確かめた結果

[predict.md](predict.md) の6つの問いについて、**先に予想を書いてから**、本文の `app` で確かめてください。テストはありません。答えと説明は [../solutions/README.md](../solutions/README.md) にあります。

---

## 応用

### 問題5 数を増やし減らしする `Stepper`

**目的**: `useState` で数を持ち、ボタンで増やし減らしする部品を作ります。

**作るもの**: [Stepper.tsx](Stepper.tsx) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `Stepper({ min = 0, max = 10, initial = min, label }: Props)` | コンポーネント | `min`〜`max` の数と、増やす・減らすボタン | する |

[Stepper.tsx](Stepper.tsx) の `Stepper({ min, max, initial, label })` を書いてください（本文6.1節）。

```html
<button aria-label="人数を減らす">−</button><output aria-label="人数">3</output><button aria-label="人数を増やす">+</button>
```

- 最初の数は `initial`（無ければ `min`）です。`−` で1減り、`+` で1増えます。
- 数が `min` なら `−` を、`max` なら `+` を押せないようにします（`disabled`）。
- ボタンの名前（`aria-label`）は「（label）を減らす」「（label）を増やす」、数を出す `<output>` の名前は `label` です。`−` や `+` の記号だけでは、何のボタンか伝わらないためです。

| props | 最初 | 操作 | 結果 |
| --- | --- | --- | --- |
| `min={1} max={3} initial={2} label="人数"` | `2` | `+` | `3`、`+` が押せなくなる |
| 同じ | `2` | `−` を2回 | 1回目で `1`、`−` が押せなくなるので2回目は何も起きない |
| `min={0} max={5} label="個数"` | `0`（`initial` が無いので `min`） | | `−` が押せない |

- `min` と `max` が無いときは、`0` と `10` にします（書いてあります）。
- 書く前は、4個のテストがすべて失敗します。

```sh
$ npx vitest run Stepper.test.tsx
      Tests  4 passed (4)
```

ヒント1（使うもの）: 本文6.1節の `Counter`（`useState` と `onClick`）、6.2節の `disabled={式}`、8節の表の `aria-label`、引数の既定値（`initial = min`）。

ヒント2（手順）:

1. `const [value, setValue] = useState(initial);`
2. `−` のボタン: `aria-label` は、テンプレート文字列で「（label）を減らす」にする・`disabled={value <= min}`・`onClick={() => setValue(value - 1)}`
3. `<output aria-label={label}>{value}</output>`
4. `+` のボタンも同じ形（`max` と `+ 1`）

ヒント3（骨組み）:

```tsx
export function Stepper({ min = 0, max = 10, initial = min, label }: Props) {
  const [value, setValue] = useState(initial);
  return (
    <div>
      <button type="button" aria-label={`${label}を減らす`} disabled={/* ? */} onClick={() => setValue(value - 1)}>
        −
      </button>
      <output aria-label={label}>{value}</output>
      <button type="button" aria-label={/* ? */} disabled={/* ? */} onClick={/* ? */}>
        +
      </button>
    </div>
  );
}
```

### 問題6 題名と締め切りのフォーム

**目的**: 制御されたフォームで、題名と締め切りを入力し、確かめてから親に渡します。

**作るもの**: [NewTaskForm.tsx](NewTaskForm.tsx) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `NewTaskForm({ onAdd }: Props)` | コンポーネント | 題名と締め切りのフォーム（送ると `onAdd` を呼び、入力を空にする） | する |
| `handleSubmit(event: FormEvent<HTMLFormElement>)` | 関数 | `NewTaskForm` の中で、送られたときに確かめて `onAdd` を呼ぶ | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[NewTaskForm.tsx](NewTaskForm.tsx) の `NewTaskForm({ onAdd })` を書いてください（本文6.2節）。

- 「題名」と「締め切り」（`type="date"`）の2つの入力欄を、`<label>題名<input … /></label>` の形で作ります（ラベルの文字が、入力欄の名前になります）。どちらも制御されたコンポーネントにします。
- 「追加」のボタンか Enter で送られたら、題名の前後の空白を取って確かめます。
  - 空なら、`<p role="alert">題名を入れてください</p>` を出して、`onAdd` は呼びません。101 文字以上なら「題名は 100 文字までです」です。
  - よければ、`onAdd({ title, dueDate })` を呼び（締め切りが空なら `null`）、2つの入力欄と間違いの文を空にします。
- `role="alert"` は、「大事な知らせ」の印です。スクリーンリーダーが、すぐに読み上げます。

| 入れるもの | 送ったときに起きること |
| --- | --- |
| 題名 `'  洗濯 '`、締め切り 空 | `onAdd({ title: '洗濯', dueDate: null })`、2つの欄が空になる |
| 題名 `'洗濯'`、締め切り `2026-11-20` | `onAdd({ title: '洗濯', dueDate: '2026-11-20' })` |
| 題名 `'   '` | `onAdd` は呼ばない。`<p role="alert">題名を入れてください</p>` が出る |
| その後、題名 `'洗濯'` で送り直す | `onAdd` が呼ばれ、`role="alert"` の `<p>` は消える |
| 題名 `'あ'` を 101 個 | `onAdd` は呼ばない。「題名は 100 文字までです」 |

- 間違いの文は、state（`useState('')`）に持ち、空でないときだけ `<p role="alert">` を出します。
- 書く前は、5個のテストがすべて失敗します。

```sh
$ npx vitest run NewTaskForm.test.tsx
      Tests  5 passed (5)
```

ヒント1（使うもの）: 本文6.2節の `TaskForm`（制御されたコンポーネント・`FormEvent`・`preventDefault`）、5節の `&&`。

ヒント2（手順）:

1. state を3つ作る: `title`・`dueDate`（どちらも `''` から）・`error`（`''` から）
2. `<label>題名<input value={title} onChange={…} /></label>` と、`type="date"` の締め切りの `<label>` を書く
3. `handleSubmit` で `preventDefault`、`title.trim()` を確かめ、間違いなら `setError(…)` して `return`
4. よければ `onAdd({ title: t, dueDate: dueDate === '' ? null : dueDate })` を呼び、3つの state を `''` に戻す
5. `{error !== '' && <p role="alert">{error}</p>}`

ヒント3（骨組み）:

```tsx
export function NewTaskForm({ onAdd }: Props) {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const t = title.trim();
    if (t === '') {
      setError('題名を入れてください');
      return;
    }
    /* ? 100 文字より長いとき */
    onAdd({ title: t, dueDate: /* ? */ });
    /* ? 3つを空に */
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        題名
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      {/* ? 締め切り */}
      <button>追加</button>
      {error !== '' && <p role="alert">{error}</p>}
    </form>
  );
}
```

### 問題7 追加・完了・削除ができる一覧

**目的**: タスクの配列を state に持ち、追加・完了・削除を新しい配列で書き換えます。

**作るもの**: [TaskBoard.tsx](TaskBoard.tsx) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `TaskBoard({ initialTasks }: { initialTasks: Task[] })` | コンポーネント | 追加のフォームと、完了・削除のボタンが付いた一覧 | する |
| `add(event: FormEvent<HTMLFormElement>)` | 関数 | `TaskBoard` の中で、フォームが送られたときにタスクを足す | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[TaskBoard.tsx](TaskBoard.tsx) の `TaskBoard({ initialTasks })` を書いてください（本文6・7節）。タスクの配列は、`TaskBoard` の state に持ちます（最初は `initialTasks`）。

- `<p>残り 2 件</p>`（`done` 以外の数）を出します。
- 名前が「新しいタスク」の入力欄（`aria-label="新しいタスク"`）と「追加」のボタンのフォーム。送ると、前後の空白を取った題名のタスク（状態 `todo`、締め切り `null`、id は今の一番大きい id + 1）を後ろに足し、入力欄を空にします。空白だけなら足しません。
- 一覧の `<li>` には、`<label><input type="checkbox" />題名</label>` と、「（題名）を削除」という名前の「削除」ボタンを置きます。チェックで `done` と `todo` が切り替わり、削除ボタンで消えます。
- `initialTasks` の配列やタスクのオブジェクトは、書き換えません（テストが確かめます）。

`initialTasks` が `[{ id: 1, title: 'A', status: 'todo' }, { id: 2, title: 'B', status: 'done' }]`（締め切りは `null`）のとき:

| 操作 | 「残り」 | 一覧 |
| --- | --- | --- |
| 最初 | `残り 1 件` | ☐ A・☑ B |
| 「新しいタスク」に `' C '` と打って「追加」 | `残り 2 件` | ☐ A・☑ B・☐ C（id 3） |
| A のチェックを押す | `残り 1 件` | ☑ A・☑ B・☐ C |
| 「C を削除」を押す | `残り 0 件` | ☑ A・☑ B |

- 削除のボタンの名前は、`aria-label` で「（題名）を削除」にします（`A を削除` ではなく `Aを削除`。間に空白を入れない）。
- 書く前は、5個のテストがすべて失敗します。

```sh
$ npx vitest run TaskBoard.test.tsx
      Tests  5 passed (5)
```

ヒント1（使うもの）: 本文7.1節の `App.tsx`（`addTask`・`toggleTask`・`left`）と表の `Math.max`・`filter`、6.2節の制御されたフォーム。

ヒント2（手順）:

1. state を2つ: `tasks`（`useState(initialTasks)`）と、入力欄の `title`
2. `left` は `tasks.filter((t) => t.status !== 'done').length`（state にしない）
3. `add`: `preventDefault`、空白だけなら `return`、新しい id を `Math.max(0, ...tasks.map((x) => x.id)) + 1` で作り、`setTasks([...tasks, 新しいタスク])`、`setTitle('')`
4. `toggle`・`remove` は、`map`・`filter` で新しい配列を作って `setTasks`
5. 一覧の `<li>` に、チェックボックスの `<label>` と、`aria-label` をテンプレート文字列で「（題名）を削除」にした `<button type="button">削除</button>`

ヒント3（骨組み）:

```tsx
export function TaskBoard({ initialTasks }: { initialTasks: Task[] }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [title, setTitle] = useState('');
  const left = /* ? */;

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const t = title.trim();
    if (t === '') return;
    const id = Math.max(0, ...tasks.map((x) => x.id)) + 1;
    setTasks(/* ? */);
    setTitle('');
  }
  const toggle = (id: number) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, status: /* ? */ } : t)));
  const remove = (id: number) => setTasks(/* ? */);

  return (
    <div>
      <p>残り {left} 件</p>
      <form onSubmit={add}>
        <input aria-label="新しいタスク" value={title} onChange={(e) => setTitle(e.target.value)} />
        <button>追加</button>
      </form>
      <ul>
        {tasks.map((t) => (
          <li key={t.id}>
            {/* ? チェックボックスの label と、削除のボタン */}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

---

## 発展

### 問題8 見出しで並べ替える表

**目的**: 見出しを押すと並べ替わる表を作ります。並べ替えは純粋な関数に分けて、部品と別に確かめます。

**作るもの**: [SortableTable.tsx](SortableTable.tsx) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `compare(a: string \| null, b: string \| null): number` | 関数 | 2つの値を小さい順で比べる（`null` は最後）。どの列でも使うのでまとめる | しない |
| `sortTasks(tasks: Task[], sort: Sort): Task[]` | 関数 | 並べ替えた新しい配列を返す（同じなら `id` の順） | する |
| `SortableTable({ tasks }: { tasks: Task[] })` | コンポーネント | 見出しのボタンで並べ替える表 | する |
| `clickHeader(key: Key)` | 関数 | `SortableTable` の中で、同じ見出しなら向きを変え、違う見出しなら小さい順にする | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[SortableTable.tsx](SortableTable.tsx) の `sortTasks(tasks, sort)` と `SortableTable({ tasks })` を書いてください（本文4・6節）。

- `sortTasks`: `sort.key`（`'title'` か `'dueDate'`）の値で並べた**新しい配列**を返します。`sort.dir` が `'asc'` なら小さい順、`'desc'` なら大きい順です。値が同じなら id の小さい順にします。締め切りが `null` のものは、どちらの順でも最後にします。元の配列は変えません。
- `SortableTable`: `<table>` の `<thead>` に「題名」「締め切り」の2つの見出し（`<th>` の中の `<button>`）、`<tbody>` に1タスク1行（題名・締め切り。`null` なら `—`）を出します。
  - 最初は題名の小さい順です。
  - 見出しを押すと、その列の小さい順に。並べている列の見出しをもう1回押すと、大きい順に。また押すと小さい順に戻ります。
  - 並べている列のボタンの文字の後ろに ` ▲`（小さい順）か ` ▼`（大きい順）を付けます（`締め切り ▲`）。
  - 並べている列の `<th>` には `aria-sort="ascending"` か `"descending"`、ほかの列には `"none"` を付けます。

`sortTasks` の例（`tasks` は id 1「B」2026-11-20・id 2「A」締め切りなし・id 3「A」2026-11-10）:

| `sort` | 戻り値の id の順 |
| --- | --- |
| `{ key: 'title', dir: 'asc' }` | 2, 3, 1（「A」が2つで、同じなので id の順） |
| `{ key: 'title', dir: 'desc' }` | 1, 2, 3（「B」が先。「A」どうしは、やはり id の順） |
| `{ key: 'dueDate', dir: 'asc' }` | 3, 1, 2（null の2が最後） |
| `{ key: 'dueDate', dir: 'desc' }` | 1, 3, 2（大きい順でも null は最後） |

見出しの押し方と表示:

| 押したもの | 並べ方 | ボタンの文字 | `aria-sort` |
| --- | --- | --- | --- |
| （最初） | 題名の小さい順 | `題名 ▲`・`締め切り` | 題名 `ascending`・締め切り `none` |
| 「締め切り」 | 締め切りの小さい順 | `題名`・`締め切り ▲` | `none`・`ascending` |
| 「締め切り」をもう1回 | 締め切りの大きい順 | `締め切り ▼` | `none`・`descending` |
| 「題名」 | 題名の小さい順 | `題名 ▲` | `ascending`・`none` |

2つの段階に分けて確かめられます。書く前は、4個のテストがすべて失敗します。

| 段階 | 書くもの | 確かめるコマンド | 通る数 |
| --- | --- | --- | --- |
| 8-1 | `sortTasks` | `npx vitest run SortableTable.test.tsx -t '^sortTasks'` | 2 |
| 8-2 | `SortableTable` | `npx vitest run SortableTable.test.tsx -t '^(最初\|見出し)'` | 2 |

ヒント1（使うもの）: 本文7.1節の表の `toSorted`（比べる関数の返す値）、6.1節の `useState`、4.1節の `map` と `key`、7.1節の「計算できるものは state にしない」。

ヒント2（手順）:

1. 8-1: 2つの値を比べる `compare(a, b)` を書く。同じなら `0`、`a` が `null` なら `1`（後ろ）、`b` が `null` なら `-1`、それ以外は `a < b ? -1 : 1`
2. `sortTasks` は `tasks.toSorted((x, y) => …)`。`compare` が `0` なら `x.id - y.id`、どちらかが `null` なら `compare` の結果のまま、それ以外は `dir` が `'desc'` なら符号を逆に
3. 8-2: `useState<Sort>({ key: 'title', dir: 'asc' })` で並べ方だけを持ち、`const rows = sortTasks(tasks, sort)` を描くたびに計算する
4. 見出しのボタンを押したら、同じ列なら `dir` を逆に、違う列なら `{ key, dir: 'asc' }` にする
5. `<th aria-sort={…}>` とボタンの文字の ` ▲`・` ▼` は、`sort.key === c.key` と `sort.dir` から決める

ヒント3（骨組み）:

```tsx
function compare(a: string | null, b: string | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return /* ? */;
  return a < b ? -1 : 1;
}

export function sortTasks(tasks: Task[], sort: Sort): Task[] {
  return tasks.toSorted((x, y) => {
    const r = compare(x[sort.key], y[sort.key]);
    if (r === 0) return /* ? */;
    if (x[sort.key] === null || y[sort.key] === null) return r;
    return sort.dir === 'asc' ? r : /* ? */;
  });
}

export function SortableTable({ tasks }: { tasks: Task[] }) {
  const [sort, setSort] = useState<Sort>({ key: 'title', dir: 'asc' });
  const rows = sortTasks(tasks, sort);
  function clickHeader(key: Key) {
    setSort(sort.key === key ? /* ? */ : { key, dir: 'asc' });
  }
  /* ? <table> の <thead> と <tbody> */
}
```

