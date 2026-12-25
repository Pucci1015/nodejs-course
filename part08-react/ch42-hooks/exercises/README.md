# 第42章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part08/ch42-hooks/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | 得点と履歴（更新関数） | [Score.tsx](Score.tsx)、[Score.test.tsx](Score.test.tsx) | 2 |
| 2 | 基本 | タブの題名を変えるフック | [useDocumentTitle.ts](useDocumentTitle.ts)、[useDocumentTitle.test.tsx](useDocumentTitle.test.tsx) | 3・7 |
| 3 | 基本 | 配列を変えずに新しい配列を作る | [updates.ts](updates.ts)、[updates.test.ts](updates.test.ts) | 2.4 |
| 4 | 基本 | 予想して確かめる（調べる問題） | [predict.md](predict.md) | 1〜6・8 |
| 5 | 応用 | ストップウォッチ | [Stopwatch.tsx](Stopwatch.tsx)、[Stopwatch.test.tsx](Stopwatch.test.tsx) | 3 |
| 6 | 応用 | localStorage に保存される state | [useLocalStorage.ts](useLocalStorage.ts)、[useLocalStorage.test.tsx](useLocalStorage.test.tsx) | 7 |
| 7 | 応用 | `useReducer` でタスクと絞り込み | [TaskApp.tsx](TaskApp.tsx)、[TaskApp.test.tsx](TaskApp.test.tsx) | 8 |
| 8 | 発展 | 少し待ってから絞り込む検索欄 | [TaskSearch.tsx](TaskSearch.tsx)、[TaskSearch.test.tsx](TaskSearch.test.tsx) | 3・5・7 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

第41章と同じです。`○○.tsx`（または `○○.ts`）を書き、`npx vitest run ○○.test.tsx` ですべてのテストが通れば完成です。模範解答は `MODULE=../solutions/○○.tsx npx vitest run ○○.test.tsx` で確かめられます。`npx tsc` で型を、`npx eslint .` で Hooks の決まりを守れているかも確かめてください（本文3.5節）。

- いくつかのテストは、コンポーネントを `<StrictMode>` で包んで描きます（本文3.4節）。後片付けを忘れていると、ここで見つかります。
- タイマーを使う問題（5・8）のテストは、偽物の時計で時間を進めます（本文9節）。

---

## 基本

### 問題1 得点と履歴（更新関数）

**目的**: 更新関数（`setScore((s) => s + n)`）で、同じ描画の中で何回呼んでも正しく足される state を書きます。

**作るもの**: [Score.tsx](Score.tsx) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `Score(): ReactNode` | コンポーネント | 得点と、足した履歴を出す部品 | する |
| `add(n: number)` | 関数 | `Score` の中で、得点に `n` を足し、履歴に新しい配列で足す。どのボタンも使うのでまとめる | しない（関数の中に書く） |
| `addOne()` | 関数 | `Score` の中で、`add(1)` を呼ぶ（「+1」のボタン用） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[Score.tsx](Score.tsx) の `Score()` を書いてください（本文2節）。

- `<h2>得点: 0</h2>` と、「+1」「+3」「0に戻す」の3つのボタン、押した履歴の `<ol>` を出します。
- 「+1」は1点足し、履歴の後ろに `+1` を足します。
- 「+3」は、**「+1」と同じ関数を3回呼んで**作ってください。履歴には `+1` が3つ並びます。
- 「0に戻す」は 0 点にし、履歴に `0に戻す` を足します（履歴は消しません）。

| 押したボタン | 得点 | 履歴（`<ol>` の `<li>`） |
| --- | --- | --- |
| （最初） | `得点: 0` | なし |
| 「+1」を2回 | `得点: 2` | `+1`・`+1` |
| 「+3」 | `得点: 5` | `+1` が5つ |
| 「0に戻す」 | `得点: 0` | `+1` が5つ・`0に戻す` |

- 履歴は足すだけで、並べ替えも削除もしないので、`key` は配列の番号でかまいません。
- 書く前は、4個のテストがすべて失敗します。

```sh
$ npx vitest run Score.test.tsx
      Tests  4 passed (4)
```

ヒント1（使うもの）: 本文2.3節の更新関数 `setScore((s) => s + 1)`、2.4節の表の `[...配列, 足すもの]`。

ヒント2（手順）:

1. state を2つ: `score`（`0`）と `history`（`useState<string[]>([])`）
2. 「+1」の関数 `addOne` を、更新関数で書く: `setScore((s) => s + 1)` と `setHistory((h) => [...h, '+1'])`
3. 「+3」の `onClick` で、`addOne()` を3回呼ぶ
4. 「0に戻す」は `setScore(0)` と、履歴に `'0に戻す'` を足す
5. `<ol>` に `history.map((h, i) => <li key={i}>{h}</li>)`

ヒント3（骨組み）:

```tsx
export function Score(): ReactNode {
  const [score, setScore] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  function addOne() {
    setScore(/* ? 更新関数 */);
    setHistory((h) => [...h, '+1']);
  }
  return (
    <section>
      <h2>得点: {score}</h2>
      <button type="button" onClick={addOne}>+1</button>
      <button type="button" onClick={() => { /* ? */ }}>+3</button>
      <button type="button" onClick={() => { /* ? */ }}>0に戻す</button>
      <ol>{history.map((h, i) => <li key={i}>{h}</li>)}</ol>
    </section>
  );
}
```

### 問題2 タブの題名を変えるフック

**目的**: `useEffect` と後片付けで、タブの題名を変えて、部品が消えたら元に戻すカスタムフックを作ります。

**作るもの**: [useDocumentTitle.ts](useDocumentTitle.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `useDocumentTitle(title: string): void` | 関数 | `document.title` を `title` にし、消えたら元の題名に戻す | する |

[useDocumentTitle.ts](useDocumentTitle.ts) の `useDocumentTitle(title)` を書いてください（本文3節・7節）。

- 描いた後、`document.title` を `title` にします。`title` が変わったら、題名も変えます。
- そのコンポーネントが画面から消えたら、**フックを使い始める前の題名**に戻します。
- `<StrictMode>` でも、同じように動くようにします。

使い方: `useDocumentTitle(`タスク（${tasks.length}件）`);`

| 場面 | `document.title` |
| --- | --- |
| 使う前 | `元の題名` |
| `useDocumentTitle('A')` を使う部品を描いた | `A` |
| 引数が `'B'` に変わった | `B` |
| 部品が画面から消えた | `元の題名` |
| `<StrictMode>` で描いた（Effect が「動かす → 後片付け → 動かす」） | `A`（元の題名に戻ってから、もう一度 `A`） |

- 戻り値はありません（`void`）。
- 書く前は、4個のテストがすべて失敗します。

```sh
$ npx vitest run useDocumentTitle.test.tsx
      Tests  4 passed (4)
```

ヒント1（使うもの）: 本文3.1節の `document.title` の Effect、3.2節の後片付け（関数を返す）、3.4節の StrictMode。

ヒント2（手順）:

1. `useEffect` の中で、まず今の題名を `const prev = document.title` に取っておく
2. `document.title = title`
3. 後片付けの関数で `document.title = prev` に戻す
4. 依存配列は `[title]`

ヒント3（骨組み）:

```ts
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    const prev = /* ? */;
    document.title = title;
    return () => {
      /* ? */
    };
  }, [/* ? */]);
}
```

### 問題3 配列を変えずに新しい配列を作る

**目的**: state の配列を変えずに、新しい配列を作る書き方を練習します。React の state は、この形で書き換えます。

**作るもの**: [updates.ts](updates.ts) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `toggle(tasks: readonly Task[], id: number): Task[]` | 関数 | `id` のタスクの `done` を逆にした新しい配列を返す | する |
| `rename(tasks: readonly Task[], id: number, title: string): Task[]` | 関数 | `id` のタスクの題名を変えた新しい配列を返す | する |
| `remove(tasks: readonly Task[], id: number): Task[]` | 関数 | `id` のタスクを除いた新しい配列を返す | する |
| `moveUp(tasks: readonly Task[], id: number): Task[]` | 関数 | `id` のタスクを1つ上と入れ替えた新しい配列を返す（先頭なら同じ並びの新しい配列） | する |

[updates.ts](updates.ts) の4つの関数を書いてください（本文2.4節）。どれも、**元の配列とオブジェクトを変えずに**、新しい配列を返します（テストは、元の配列を `Object.freeze` で凍らせて渡すので、書き換えると例外になります）。

| 関数 | 返すもの |
| --- | --- |
| `toggle(tasks, id)` | その id のタスクの `done` を反対にした配列 |
| `rename(tasks, id, title)` | その id のタスクの題名を変えた配列 |
| `remove(tasks, id)` | その id のタスクを除いた配列 |
| `moveUp(tasks, id)` | その id のタスクを1つ前と入れ替えた配列。先頭や、無い id なら、同じ並びの新しい配列 |

- 変えなかったタスクは、**同じオブジェクトのまま**新しい配列に入れます（コピーしない）。テストが `toBe` で確かめます。

例（`tasks` は `[A（id 1）, B（id 2）, C（id 3）]`）:

| 呼び出し | 戻り値 |
| --- | --- |
| `toggle(tasks, 2)` | `[A, B'（done が反対）, C]`。A と C は元と同じオブジェクト |
| `rename(tasks, 1, '牛乳')` | `[A'（題名が牛乳）, B, C]` |
| `remove(tasks, 2)` | `[A, C]` |
| `moveUp(tasks, 3)` | `[A, C, B]` |
| `moveUp(tasks, 1)`・`moveUp(tasks, 9)` | `[A, B, C]`（新しい配列。`tasks` とは別の配列） |

- 書く前は、5個のテストがすべて失敗します。

```sh
$ npx vitest run updates.test.ts
      Tests  5 passed (5)
```

ヒント1（使うもの）: 本文2.4節の表（`map` で1つだけ変える・`filter` で除く・`with`・`findIndex`）。

ヒント2（手順）:

1. `toggle`・`rename` は `tasks.map((t) => (t.id === id ? { ...t, 変える項目 } : t))`
2. `remove` は `filter`
3. `moveUp` は `findIndex` で番号 `i` を探し、`i <= 0`（先頭か、無い）なら `[...tasks]` を返す
4. そうでなければ、`tasks.with(i - 1, tasks[i]!).with(i, tasks[i - 1]!)`（`!` は「`undefined` ではない」と tsc に伝える。`noUncheckedIndexedAccess` のため。第35章）

ヒント3（骨組み）:

```ts
export function toggle(tasks: readonly Task[], id: number): Task[] {
  return tasks.map((t) => (t.id === id ? { ...t, done: /* ? */ } : t));
}
export function rename(tasks: readonly Task[], id: number, title: string): Task[] {
  /* ? */
}
export function remove(tasks: readonly Task[], id: number): Task[] {
  return tasks.filter(/* ? */);
}
export function moveUp(tasks: readonly Task[], id: number): Task[] {
  const i = tasks.findIndex((t) => t.id === id);
  if (i <= 0) return [...tasks];
  return tasks.with(i - 1, tasks[i]!).with(/* ? */);
}
```

### 問題4 予想して確かめる（調べる問題）

**目的**: 描画・state・`useEffect` の動きを、動かす前に予想します。

**作るもの**: predict.md の6つの予想と、確かめた結果

[predict.md](predict.md) の6つの問いについて、**先に予想を書いてから**、本文の `app` で確かめてください。テストはありません。答えと説明は [../solutions/README.md](../solutions/README.md) にあります。

---

## 応用

### 問題5 ストップウォッチ

**目的**: `useEffect` で `setInterval` を始め、後片付けで止めるストップウォッチを作ります。

**作るもの**: [Stopwatch.tsx](Stopwatch.tsx) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `Stopwatch(): ReactNode` | コンポーネント | 経った時間と、開始・停止・リセットのボタン | する |

[Stopwatch.tsx](Stopwatch.tsx) の `Stopwatch()` を書いてください（本文3節）。

- `<p>経過: 0 秒</p>` と、「開始」のボタン、「リセット」のボタンを出します。
- 「開始」を押すと、1秒ごとに1つ増えます。動いている間、ボタンの文字は「停止」になり、押すと止まります。もう一度「開始」を押すと、続きから進みます。
- 「リセット」で 0 秒に戻し、止めます。
- 動いている途中で画面から消えたら、タイマーも止めます（テストが、残っているタイマーの数を確かめます）。

| 操作（テストは時間を一気に進める） | 表示 | ボタン |
| --- | --- | --- |
| （最初） | `経過: 0 秒` | 開始・リセット |
| 「開始」→ 3 秒 | `経過: 3 秒` | 停止・リセット |
| 「停止」→ 2 秒 | `経過: 3 秒`（止まっている） | 開始 |
| 「開始」→ 1 秒 | `経過: 4 秒`（続きから） | 停止 |
| 「リセット」→ 2 秒 | `経過: 0 秒` | 開始 |

- 書く前は、5個のテストがすべて失敗します。

```sh
$ npx vitest run Stopwatch.test.tsx
      Tests  5 passed (5)
```

ヒント1（使うもの）: 本文3.2節の `useNow`（`setInterval` と後片付け）、2.3節の更新関数、3.3節の依存配列。

ヒント2（手順）:

1. state を2つ: `seconds`（`0`）と `running`（`false`）
2. `useEffect` の中で、`running` が `false` なら何もせず `return`
3. `running` なら `setInterval(() => setSeconds((s) => s + 1), 1000)` を始め、後片付けで `clearInterval`。依存配列は `[running]`（更新関数なので `seconds` は要らない）
4. 「開始」「停止」のボタンは `setRunning(!running)`、文字は `running ? '停止' : '開始'`
5. 「リセット」は `setRunning(false)` と `setSeconds(0)`

ヒント3（骨組み）:

```tsx
export function Stopwatch(): ReactNode {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => /* ? */, 1000);
    return () => clearInterval(id);
  }, [running]);

  return (
    <section>
      <p>経過: {seconds} 秒</p>
      <button type="button" onClick={() => setRunning(!running)}>{/* ? */}</button>
      <button type="button" onClick={() => { /* ? */ }}>リセット</button>
    </section>
  );
}
```

### 問題6 localStorage に保存される state

**目的**: `useState` と同じ形で使えて、値がブラウザに保存されるカスタムフックを作ります。

**作るもの**: [useLocalStorage.ts](useLocalStorage.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `read<T>(key: string, initial: T): T` | 関数 | `localStorage` から読んで JSON を戻す（無い・壊れているなら `initial`）。最初の値を作るときに使う | しない |
| `useLocalStorage<T>(key: string, initial: T): [T, (next: T \| ((prev: T) => T)) => void]` | 関数 | `[値, 変える関数]` を返し、変えた値を `localStorage` に書く | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[useLocalStorage.ts](useLocalStorage.ts) の `useLocalStorage(key, initial)` を書いてください（本文7節）。`useState` と同じ形の `[値, 変える関数]` を返し、値をブラウザの `localStorage`（第39章）に JSON で保存するフックです。

- 最初の値は、`localStorage.getItem(key)` を `JSON.parse` したものです。保存された値が無いときや、JSON として読めないときは `initial` です。
- 値が変わったら、`localStorage.setItem(key, JSON.stringify(値))` で保存します。
- 変える関数には、値も、更新関数（`(prev) => prev + 1`）も渡せます。

| `localStorage` の `'count'` | `useLocalStorage('count', 0)` の最初の値 | `set(5)` の後の `localStorage` |
| --- | --- | --- |
| 無い | `0` | `'5'` |
| `'7'` | `7` | `'5'` |
| `'{壊れた'`（JSON でない） | `0` | `'5'` |

- 戻り値の型は `[T, (next: T | ((prev: T) => T)) => void]` です（書いてあります）。`useState` の `set…` は、値も更新関数も受け取れるので、そのまま返せます。
- JSON として読めないときは、`JSON.parse` が `SyntaxError` を投げます。`try` / `catch` で受けて `initial` にします。
- 書く前は、5個のテストがすべて失敗します。

```sh
$ npx vitest run useLocalStorage.test.tsx
      Tests  5 passed (5)
```

ヒント1（使うもの）: 本文2.3節の `useState(() => …)`、3.1節の `useEffect`、7節のカスタムフック、`localStorage.getItem`・`setItem`、`JSON.parse`・`JSON.stringify`、`try` / `catch`。

ヒント2（手順）:

1. 読む関数 `read(key, initial)` を、フックの外に書く: `getItem(key)` が `null` なら `initial`、そうでなければ `JSON.parse`。投げたら `initial`
2. `const [value, setValue] = useState<T>(() => read(key, initial))`
3. `useEffect(() => { localStorage.setItem(key, JSON.stringify(value)); }, [key, value])`
4. `[value, setValue]` を返す

ヒント3（骨組み）:

```ts
function read<T>(key: string, initial: T): T {
  const text = localStorage.getItem(key);
  if (text === null) return initial;
  try {
    return JSON.parse(text) as T;
  } catch {
    return /* ? */;
  }
}

export function useLocalStorage<T>(key: string, initial: T): [T, (next: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => /* ? */);
  useEffect(() => {
    /* ? */
  }, [key, value]);
  return [value, setValue];
}
```

`JSON.parse` の戻り値は `any` なので、ここだけは `as T` で「この形のはず」と書きます（自分で書いた値を自分で読むので、Zod で確かめるほどではない、という判断です）。

### 問題7 `useReducer` でタスクと絞り込み

**目的**: 状態の変え方を `reducer` 1か所にまとめます。どの action で何が変わるかを、部品と別に確かめられます。

**作るもの**: [TaskApp.tsx](TaskApp.tsx) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `initialState` | 定数 | 最初の state（`{ tasks, filter }`） | する |
| `reducer(state: State, action: Action): State` | 関数 | 今の state と action から、新しい state を返す | する |
| `TaskApp(): ReactNode` | コンポーネント | `useReducer` で動く、追加・完了・絞り込みのできる一覧 | する |

[TaskApp.tsx](TaskApp.tsx) の `initialState`・`reducer`・`TaskApp` を書いてください（本文8節）。state は `{ tasks, filter }` で、action の型はファイルにあります。

| action | 次の state |
| --- | --- |
| `added` | 前後の空白を取った題名のタスク（id は一番大きい id + 1。無ければ 1、`done: false`）を後ろに足す |
| `toggled` | その id の `done` を反対にする |
| `renamed` | その id の題名を、前後の空白を取った題名にする |
| `deleted` | その id を除く |
| `cleared-done` | `done` のタスクを全部除く |
| `filter-changed` | `filter` を変える（タスクの配列は同じまま） |

- `added`・`renamed` で題名が空白だけなら、**受け取った state をそのまま**返します（React は、同じものが返ると描き直しません）。
- `initialState` は、タスク無し・`filter: 'all'` です。
- `TaskApp`: 「題名」という名前の入力欄と「追加」ボタンのフォーム、「すべて」「未完了」「完了」の3つの絞り込みボタン（選ばれているものに `aria-pressed="true"`）、`<label><input type="checkbox" />題名</label>` の一覧、「完了を消す」ボタンを出します。送ったら入力欄を空にします。

`reducer` の例（`state` は `{ tasks: [{ id: 1, title: 'A', done: true }, { id: 3, title: 'B', done: false }], filter: 'all' }`）:

| action | 戻り値 |
| --- | --- |
| `{ type: 'added', title: '  C ' }` | `tasks` の後ろに `{ id: 4, title: 'C', done: false }` |
| `{ type: 'added', title: '   ' }` | 受け取った `state` そのもの（`toBe` で同じ） |
| `{ type: 'renamed', id: 3, title: ' D ' }` | id 3 の題名が `'D'` |
| `{ type: 'cleared-done' }` | `tasks` は B だけ |
| `{ type: 'filter-changed', filter: 'done' }` | `filter` が `'done'`、`tasks` は同じ配列 |

絞り込みの値と文: `'all'` → すべて、`'active'` → 未完了（`done` でない）、`'done'` → 完了。

2つの段階に分けて確かめられます。書く前は、6個のテストがすべて失敗します。

| 段階 | 書くもの | 確かめるコマンド | 通る数 |
| --- | --- | --- | --- |
| 7-1 | `initialState`・`reducer` | `npx vitest run TaskApp.test.tsx -t 'reducer'` | 5 |
| 7-2 | `TaskApp` | `npx vitest run TaskApp.test.tsx -t 'TaskApp'` | 1 |

ヒント1（使うもの）: 本文8節の `tasksReducer` と `Board`（`useReducer`・`dispatch`）、第36章 2節の判別できるユニオンと `switch`、第41章の練習問題3（`aria-pressed` のボタン）。

ヒント2（手順）:

1. 7-1: `reducer` を `switch (action.type)` で6つに分ける。どれも `{ ...state, tasks: 新しい配列 }` か `{ ...state, filter }` を返す
2. `added`・`renamed` は、まず `action.title.trim()` が空なら `return state`
3. 7-2: `const [state, dispatch] = useReducer(reducer, initialState)` と、入力欄の `useState('')`
4. 見せるタスクは、描画の中で `state.filter` から `filter` で計算する（state にしない）
5. 絞り込みのボタンは `{ all: 'すべて', active: '未完了', done: '完了' }` の表から `map` で作る

ヒント3（骨組み）:

```tsx
export const initialState: State = { tasks: [], filter: 'all' };

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'added': {
      const title = action.title.trim();
      if (title === '') return state;
      const id = Math.max(0, ...state.tasks.map((t) => t.id)) + 1;
      return { ...state, tasks: [...state.tasks, { id, title, done: false }] };
    }
    case 'toggled':
      return { ...state, tasks: /* ? */ };
    case 'renamed': { /* ? */ }
    case 'deleted':
      return /* ? */;
    case 'cleared-done':
      return /* ? */;
    case 'filter-changed':
      return { ...state, filter: action.filter };
  }
}

export function TaskApp(): ReactNode {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [title, setTitle] = useState('');
  const shown = state.tasks.filter((t) => /* ? filter に合うか */);
  /* ? フォーム・3つのボタン・一覧・「完了を消す」 */
}
```

---

## 発展

### 問題8 少し待ってから絞り込む検索欄

**目的**: 打つたびではなく、少し待ってから絞り込む検索欄を作ります。`/` キーで検索欄に移れるようにもします。

**作るもの**: [TaskSearch.tsx](TaskSearch.tsx) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `useDebounce<T>(value: T, ms: number): T` | 関数 | `value` が `ms` の間変わらなかったら、その値を返す | する |
| `TaskSearch({ tasks }: { tasks: Task[] }): ReactNode` | コンポーネント | 検索欄と、絞り込んだ一覧 | する |
| `onKeyDown(e: KeyboardEvent)` | 関数 | `TaskSearch` の `useEffect` の中で、入力欄の外で `/` が押されたら検索欄にフォーカスする | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[TaskSearch.tsx](TaskSearch.tsx) の `useDebounce(value, ms)` と `TaskSearch({ tasks })` を書いてください（本文3・5・7節）。

- `useDebounce`: `value` が `ms` ミリ秒の間変わらなかったら、その値を返すフックです。それまでは前の値を返します。1文字打つたびに重い絞り込みや API の呼び出しをしないための道具で、第43章でも使います。
- `TaskSearch`:
  - 「検索」という名前の入力欄、`<p>3 件</p>`（見つかった数）、見つかったタスクの題名の `<ul>` を出します。
  - 打った文字を `useDebounce(…, 300)` に通してから、題名に含まれるかで絞り込みます。大文字と小文字は区別しません。前後の空白は無視します。
  - 入力欄で Escape を押すと、検索の文字を消します。
  - 入力欄の外で `/` を押すと、検索欄にフォーカスを移し、ブラウザの元の動き（`/` で始まるページ内検索など）を止めます（`preventDefault`）。入力欄の中の `/` は、ふつうに文字として入れます。画面から消えたら、`/` を見張るのをやめます。

`useDebounce(value, 300)` の動き:

| 時刻 | `value` | 戻り値 |
| --- | --- | --- |
| 0 ms | `''` | `''` |
| 0 ms | `'m'` に変わる | `''`（まだ） |
| 200 ms | `'mi'` に変わる | `''`（数え直し） |
| 499 ms | `'mi'` | `''` |
| 500 ms | `'mi'` | `'mi'`（`'mi'` になってから 300 ms たった） |

`TaskSearch` の例（`tasks` は `Milk`・`milk tea`・`本`）: 最初は `3 件`。`' MI '` と打って 300 ms たつと `2 件`（`Milk` と `milk tea`）。Escape で `3 件` に戻ります。

2つの段階に分けて確かめられます。書く前は、6個のテストがすべて失敗します。

| 段階 | 書くもの | 確かめるコマンド | 通る数 |
| --- | --- | --- | --- |
| 8-1 | `useDebounce` | `npx vitest run TaskSearch.test.tsx -t 'useDebounce'` | 1 |
| 8-2 | `TaskSearch` | `npx vitest run TaskSearch.test.tsx -t 'TaskSearch'` | 5 |

ヒント1（使うもの）: 本文3.2節の後片付け、5.1節の `useRef` とキーボードの表（`onKeyDown`・`window.addEventListener('keydown', …)`・`instanceof`・`preventDefault`・`toLowerCase`・`includes`）。

ヒント2（手順）:

1. 8-1: `useDebounce` は、`useState(value)` で「待った後の値」を持ち、`useEffect` で `setTimeout(() => set(value), ms)`、後片付けで `clearTimeout`。依存配列は `[value, ms]`（変わるたびに、前のタイマーが止まって数え直しになる）
2. 8-2: `query` を state に持ち、`const debounced = useDebounce(query, 300)`
3. `debounced.trim().toLowerCase()` を含む題名だけ `filter` する（描画の中で計算）
4. 入力欄の `onKeyDown` で、`e.key === 'Escape'` なら `setQuery('')`
5. `useEffect` で `window` に `keydown` を付ける。`e.key !== '/'` か、`e.target` が入力欄なら何もしない。そうでなければ `e.preventDefault()` と `inputRef.current?.focus()`。後片付けで外す。依存配列は `[]`

ヒント3（骨組み）:

```tsx
export function useDebounce<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => /* ? */, ms);
    return () => /* ? */;
  }, [value, ms]);
  return debounced;
}

export function TaskSearch({ tasks }: { tasks: Task[] }): ReactNode {
  const [query, setQuery] = useState('');
  const debounced = useDebounce(query, 300);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== '/') return;
      if (e.target instanceof HTMLInputElement) return;
      /* ? */
    }
    window.addEventListener('keydown', onKeyDown);
    return () => /* ? */;
  }, []);

  const q = debounced.trim().toLowerCase();
  const found = tasks.filter((t) => /* ? */);
  return (
    <section>
      <input ref={inputRef} aria-label="検索" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={/* ? */} />
      <p>{found.length} 件</p>
      <ul>{found.map((t) => <li key={t.id}>{t.title}</li>)}</ul>
    </section>
  );
}
```

