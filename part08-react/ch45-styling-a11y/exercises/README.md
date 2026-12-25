# 第45章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part08/ch45-styling-a11y/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | 条件で付けるクラスの名前をつなぐ | [classNames.ts](classNames.ts)、[classNames.test.ts](classNames.test.ts) | 2.3 |
| 2 | 基本 | アイコンだけのボタンに名前を付ける | [IconButton.tsx](IconButton.tsx)、[IconButton.test.tsx](IconButton.test.tsx) | 5.3 |
| 3 | 基本 | ラベル・説明・間違いがつながった入力欄 | [TextField.tsx](TextField.tsx)、[TextField.test.tsx](TextField.test.tsx) | 6.1, 6.2 |
| 4 | 基本 | 予想して確かめる（調べる問題） | [predict.md](predict.md) | 2〜8・10 |
| 5 | 応用 | どこからでも知らせられる場所 | [announcer.tsx](announcer.tsx)、[announcer.test.tsx](announcer.test.tsx) | 7 |
| 6 | 応用 | 確かめるダイアログ | [ConfirmDialog.tsx](ConfirmDialog.tsx)、[ConfirmDialog.test.tsx](ConfirmDialog.test.tsx) | 8 |
| 7 | 応用 | OS の設定にも合わせるテーマ | [useColorScheme.ts](useColorScheme.ts)、[useColorScheme.test.tsx](useColorScheme.test.tsx) | 3, 3.1 |
| 8 | 発展 | キーボードで動かせるタブ | [Tabs.tsx](Tabs.tsx)、[Tabs.test.tsx](Tabs.test.tsx) | 9 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

第44章と同じです。`○○.tsx`（または `○○.ts`）を書き、`npx vitest run ○○.test.tsx` ですべてのテストが通れば完成です。模範解答は `MODULE=../solutions/○○.tsx npx vitest run ○○.test.tsx` で確かめられます。`npx tsc` と `npx eslint .` も通してください。

- この章のテストは、見た目（色や大きさ）ではなく、**役割・名前・説明・フォーカス**を確かめます。テストの jsdom は CSS を読まないからです。見た目は、本文の `app` でブラウザを使って確かめます。

---

## 基本

### 問題1 条件で付けるクラスの名前をつなぐ

**目的**: 条件に合わせて `className` の文字を作る関数を作ります。

**作るもの**: [classNames.ts](classNames.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `classNames(...values: ClassValue[]): string` | 関数 | 文字・オブジェクト・配列から、空でないクラスの名前を重ならずに空白でつないで返す | する |

[classNames.ts](classNames.ts) の `classNames(...values)` を書いてください（本文2.3節）。React の `className` に渡す文字を、条件に合わせて作る関数です。

```ts
classNames('card', done && 'done', { urgent: dueSoon, selected: false }); // done と dueSoon が true なら 'card done urgent'
```

- 文字は、空白で区切って1つずつの名前にします（余分な空白は入れない）。
- `false`・`null`・`undefined`・空の文字は飛ばします。
- オブジェクトは、値が `true` の名前だけを使います。
- 同じ名前は1つにします（最初に出た順）。何も無ければ `''` です。

| 呼び出し | 戻り値 |
| --- | --- |
| `classNames('card', 'done')` | `'card done'` |
| `classNames('card', false, null, undefined, '')` | `'card'` |
| `classNames({ urgent: true, selected: false })` | `'urgent'` |
| `classNames('  card   big ')` | `'card big'` |
| `classNames('card', 'card', { card: true })` | `'card'` |
| `classNames()` | `''` |

- 引数の型は `ClassValue`（[classNames.ts](classNames.ts) にある。文字・`false`・`null`・`undefined`・オブジェクト）です。数や配列は考えなくてかまいません。
- 書く前は、6個のテストがすべて失敗します。

```sh
$ npx vitest run classNames.test.ts
      Tests  6 passed (6)
```

ヒント1（使うもの）: 本文2.3節の表（`split(/\s+/)`・`filter`・`Object.entries`・`[...new Set(…)]`・`join(' ')`）と、`typeof v === 'string'`（第3部 第11章 1節）。

ヒント2（手順）:

1. 名前を集める配列 `out` を作る
2. `for (const v of values)` で1つずつ見る。`!v` なら（`false`・`null`・`undefined`・`''`）飛ばす
3. 文字なら `v.split(/\s+/)` から空の文字を除いて `out.push(...)`
4. オブジェクトなら `Object.entries(v)` を回し、値が真のキーだけ `out.push(name)`
5. `[...new Set(out)].join(' ')` を返す

ヒント3（骨組み）:

```ts
export function classNames(...values: ClassValue[]): string {
  const out: string[] = [];
  for (const v of values) {
    if (!v) continue;
    if (typeof v === 'string') {
      out.push(...v.split(/\s+/).filter((s) => /* ? */));
    } else {
      for (const [name, on] of Object.entries(v)) if (/* ? */) out.push(name);
    }
  }
  return /* ? */;
}
```

### 問題2 アイコンだけのボタンに名前を付ける

**目的**: アイコンだけのボタンにも、読み上げで分かる名前を付けます。

**作るもの**: [IconButton.tsx](IconButton.tsx) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `IconButton({ icon, label, onClick, pressed, disabled = false }: Props): ReactNode` | コンポーネント | `aria-label` と（押されている状態があれば）`aria-pressed` を持つボタン | する |

[IconButton.tsx](IconButton.tsx) の `IconButton({ icon, label, onClick, pressed, disabled })` を書いてください（本文5.3節）。

```html
<button type="button" aria-label="「牛乳を買う」を削除" title="「牛乳を買う」を削除"><span aria-hidden="true">🗑</span></button>
```

- ボタンの名前は `label` です（`aria-label`）。マウスを乗せたときにも出るように、`title` にも入れます。
- アイコンの文字は `<span aria-hidden="true">` に入れ、読み上げないようにします。
- `pressed` を渡したときだけ、`aria-pressed` を付けます（`true` か `false`）。渡さなければ、属性を付けません。
- `disabled` なら押せなくします。

| props | ボタンの HTML |
| --- | --- |
| `icon="🗑" label="「牛乳を買う」を削除"` | 上の HTML（`aria-pressed` 無し） |
| 上に `pressed={true}` | `aria-pressed="true"` が付く |
| 上に `pressed={false}` | `aria-pressed="false"` が付く |
| 上に `disabled` | `disabled` が付き、押しても `onClick` は呼ばれない |

- `type="button"` を付けます（フォームの中に置いても、送信しないように）。
- 書く前は、3個のテストがすべて失敗します。

```sh
$ npx vitest run IconButton.test.tsx
      Tests  3 passed (3)
```

ヒント1（使うもの）: 本文5.3節の表（`aria-label`・`aria-hidden`・`aria-pressed`・`title`）と、その下の「`undefined` なら属性を出さない」の表。

ヒント2（手順）:

1. `<button type="button">` を返す
2. `aria-label={label}` と `title={label}` を付ける
3. `aria-pressed={pressed}` をそのまま渡す（渡さなければ `undefined` なので付かない）
4. `disabled={disabled}` と `onClick={onClick}`
5. 中は `<span aria-hidden="true">{icon}</span>`

ヒント3（骨組み）:

```tsx
export function IconButton({ icon, label, onClick, pressed, disabled = false }: Props): ReactNode {
  return (
    <button type="button" aria-label={/* ? */} title={/* ? */} aria-pressed={/* ? */} disabled={disabled} onClick={onClick}>
      <span aria-hidden="true">{/* ? */}</span>
    </button>
  );
}
```

### 問題3 ラベル・説明・間違いがつながった入力欄

**目的**: ラベル・説明・間違いが、読み上げでも分かるようにつながった入力欄を作ります。

**作るもの**: [TextField.tsx](TextField.tsx) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `TextField({ label, value, onChange, hint, error, required = false }: Props): ReactNode` | コンポーネント | `useId` でつないだラベル・入力欄・説明・間違いの文（`aria-describedby`・`aria-invalid`） | する |

[TextField.tsx](TextField.tsx) の `TextField({ label, value, onChange, hint, error, required })` を書いてください（本文6節）。

- `<label>` と `<input>` を、`useId` で作った id と `htmlFor` でつなぎます（ラベルの文字が、入力欄の名前になる）。
- `hint` があれば、入力欄の下に `<p>` で出し、`aria-describedby` でつなぎます。
- `error` があれば、その下に `<p>` で出し、`aria-describedby` に足します（`hint` の id、`error` の id の順に、空白で区切る）。入力欄に `aria-invalid="true"` を付けます。
- `hint` も `error` も無ければ、`aria-describedby` を付けません。`error` が無ければ、`aria-invalid` も付けません。
- `required` なら、入力欄に `required` を付け、ラベルの文字の後ろに ` *` を `<span aria-hidden="true">` で付けます（`required` は読み上げられるので、`*` は目で見る人のための印）。

`label="題名" hint="100 文字まで" error="題名を入れてください" required` のときの HTML（`ID` のところには、`useId` が作った値が入ります）:

```html
<div>
  <label for="ID">題名<span aria-hidden="true"> *</span></label>
  <input id="ID" required aria-invalid="true" aria-describedby="ID-hint ID-error" value="" />
  <p id="ID-hint">100 文字まで</p>
  <p id="ID-error" class="error">題名を入れてください</p>
</div>
```

| props | `aria-describedby` | `aria-invalid` |
| --- | --- | --- |
| `hint` も `error` も無い | 付けない | 付けない |
| `hint` だけ | `…-hint` | 付けない |
| `error` だけ | `…-error` | `"true"` |
| 両方 | `…-hint …-error` | `"true"` |

- 打った文字は `onChange(打った後の文字)` で親に渡します（入力欄の値は、いつも `value`。制御されたフォーム、第41章）。
- テストは、ラベルの文字（`getByLabelText('題名')`）で入力欄を探し、`aria-describedby` の id の要素の文字を順に集めて確かめます。部品を2つ置いたとき、id が重ならないことも確かめます。
- 書く前は、5個のテストがすべて失敗します。

```sh
$ npx vitest run TextField.test.tsx
      Tests  5 passed (5)
```

ヒント1（使うもの）: 本文6.2節の `NewTaskForm`（`useId`・`htmlFor`・`aria-describedby`・`aria-invalid`）と、5.3節の「`undefined` なら属性を出さない」、問題1の `filter(Boolean)`・`join(' ')`。

ヒント2（手順）:

1. `const id = useId()`。説明の id は `` `${id}-hint` ``、間違いの id は `` `${id}-error` ``
2. 説明の id を `[hint && hintId, error && errorId].filter(Boolean).join(' ')` でつなぐ。空の文字なら `undefined` にする
3. `<label htmlFor={id}>` に `label` と、`required` なら `<span aria-hidden="true"> *</span>`
4. `<input>` に `id`・`value`・`onChange={(e) => onChange(e.target.value)}`・`required`・`aria-invalid={error ? true : undefined}`・`aria-describedby`
5. `hint` があれば `<p id={hintId}>`、`error` があれば `<p id={errorId} className="error">`

ヒント3（骨組み）:

```tsx
export function TextField({ label, value, onChange, hint, error, required = false }: Props): ReactNode {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ');
  return (
    <div>
      <label htmlFor={id}>
        {label}
        {required && /* ? */}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        aria-invalid={/* ? */}
        aria-describedby={describedBy === '' ? undefined : describedBy}
      />
      {hint && <p id={hintId}>{hint}</p>}
      {/* ? error の <p> */}
    </div>
  );
}
```

### 問題4 予想して確かめる（調べる問題）

**目的**: スタイルとアクセシビリティの動きを、動かす前に予想します。

**作るもの**: predict.md の6つの予想と、確かめた結果

[predict.md](predict.md) の6つの問いについて、**先に予想を書いてから**、本文の `app` で確かめてください。テストはありません。答えと説明は [../solutions/README.md](../solutions/README.md) にあります。

---

## 応用

### 問題5 どこからでも知らせられる場所

**目的**: どの部品からでも、読み上げに知らせられる場所（`role="status"`）を作ります。

**作るもの**: [announcer.tsx](announcer.tsx) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `AnnounceContext` | Context | 知らせる関数を配る Context（既定は `null`） | しない |
| `AnnouncerProvider({ children, clearAfterMs = 5000 }: { children: ReactNode; clearAfterMs?: number }): ReactNode` | コンポーネント | `role="status"` の場所を置き、知らせる関数を配る部品（`clearAfterMs` で文を消す） | する |
| `useAnnounce(): (message: string) => void` | 関数 | 知らせる関数を返す（Provider の外なら投げる） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[announcer.tsx](announcer.tsx) の `AnnouncerProvider` と `useAnnounce` を書いてください（本文7節）。本文の `App.tsx` の「知らせる場所」を、どの部品からでも使えるように、Context（第44章 7節）にしたものです。

- `AnnouncerProvider({ children, clearAfterMs })`: `children` の後ろに、`role="status"`・`aria-live="polite"`・`class="visually-hidden"` の `<div>` を**いつも**置きます。中の文は、最初は空です。
- `useAnnounce()`: 文を受け取って、その `<div>` の中に入れる関数を返します。Provider の外では、`useAnnounce は <AnnouncerProvider> の中で使ってください` の `Error` を投げます。
- 入れた文は、`clearAfterMs` ミリ秒（決まりは 5000）たったら消します。その前に別の文が入ったら、その文から数え直します。

| 時刻 | 起きたこと（`clearAfterMs={1000}`） | 知らせる場所の文 |
| --- | --- | --- |
| 0 | `announce('1つ目')` | `1つ目` |
| 800 | `announce('2つ目')` | `2つ目`（ここから数え直す） |
| 1600 | | `2つ目`（まだ 800 しかたっていない） |
| 1800 | | `''` |

- テストは `vi.useFakeTimers()` で時計を止め、`vi.advanceTimersByTime(ミリ秒)` で進めます。
- 書く前は、4個のテストがすべて失敗します。

```sh
$ npx vitest run announcer.test.tsx
      Tests  4 passed (4)
```

ヒント1（使うもの）: 第44章 7節の Context（`createContext(null)`・`<Context value>`・`useContext` で確かめて投げる）、第42章の `useDebounce`（`useEffect` の中の `setTimeout` と、後片付けの `clearTimeout`）、本文7節の `role="status"`。

ヒント2（手順）:

1. `const AnnounceContext = createContext<((message: string) => void) | null>(null)`
2. `AnnouncerProvider`: `const [message, setMessage] = useState('')`。`<AnnounceContext value={setMessage}>` で包み、`children` の後ろに `<div role="status" aria-live="polite" className="visually-hidden">{message}</div>`
3. `useEffect` の依存配列を `[message, clearAfterMs]` にし、`message` が空でなければ `setTimeout(() => setMessage(''), clearAfterMs)`。後片付けで `clearTimeout`（新しい文が来ると、前のタイマーが消えて数え直しになる）
4. `useAnnounce`: `useContext` の値が `null` なら `Error` を投げ、そうでなければ返す

ヒント3（骨組み）:

```tsx
const AnnounceContext = createContext<((message: string) => void) | null>(null);

export function AnnouncerProvider({ children, clearAfterMs = 5000 }: { children: ReactNode; clearAfterMs?: number }): ReactNode {
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (message === '') return;
    const id = setTimeout(/* ? */, clearAfterMs);
    return () => /* ? */;
  }, [message, clearAfterMs]);
  return (
    <AnnounceContext value={setMessage}>
      {children}
      <div role="status" aria-live="polite" className="visually-hidden">
        {/* ? */}
      </div>
    </AnnounceContext>
  );
}

export function useAnnounce(): (message: string) => void {
  const announce = useContext(AnnounceContext);
  if (announce === null) throw new Error(/* ? */);
  return announce;
}
```

### 問題6 確かめるダイアログ

**目的**: `<dialog>` の `showModal` で、確かめるダイアログを作ります。開いたらキャンセルにフォーカスし、閉じたら元の場所に戻します。

**作るもの**: [ConfirmDialog.tsx](ConfirmDialog.tsx) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `ConfirmDialog({ open, title, children, confirmLabel = 'OK', onConfirm, onCancel }: Props): ReactNode` | コンポーネント | 題名・本文・確かめるボタン・キャンセルを持つダイアログ | する |

[ConfirmDialog.tsx](ConfirmDialog.tsx) の `ConfirmDialog({ open, title, children, confirmLabel, onConfirm, onCancel })` を書いてください（本文8節）。

- `<dialog>` を使い、`open` が `true` になったら `showModal()` で開き、`false` になったら `close()` で閉じます。
- `<h2>` に `title` を出し、ダイアログの名前にします（`aria-labelledby`）。その下に `children` と、「キャンセル」「（confirmLabel。決まりは OK）」の2つのボタンを、この順に置きます。押すと、それぞれ `onCancel()`・`onConfirm()` を呼びます。
- Esc キーで閉じようとしたとき（`cancel` のイベント）は、`preventDefault()` でブラウザに閉じさせず、`onCancel()` を呼びます。開け閉めは、いつも親が `open` で決めます。
- 開いたら「キャンセル」にフォーカスを置きます。閉じたら、開く前にフォーカスのあった要素に戻します。

テストの親の部品は、次のように使います（「削除」を押すと開き、`onConfirm`・`onCancel` で `open` を `false` にする）。

```tsx
<ConfirmDialog open={open} title="「牛乳を買う」を削除しますか？" confirmLabel="削除する" onConfirm={…} onCancel={() => setOpen(false)}>
  <p>元に戻せません。</p>
</ConfirmDialog>
```

| 操作 | `dialog.open` | フォーカス | 呼ばれるもの |
| --- | --- | --- | --- |
| 最初 | `false` | | |
| 「削除」を押す | `true` | 「キャンセル」 | `showModal()` |
| 「削除する」を押す | `false` | 「削除」に戻る | `onConfirm()` |
| もう一度開いて Esc | `false` | 「削除」に戻る | `onCancel()`（`cancel` のイベントは `defaultPrevented`） |

- テストは `<StrictMode>` の中で動かします（第42章 3.4節。Effect が2回動いても、開いたまま・フォーカスも正しいこと）。
- 書く前は、5個のテストがすべて失敗します。

```sh
$ npx vitest run ConfirmDialog.test.tsx
      Tests  5 passed (5)
```

ヒント1（使うもの）: 本文8節の `DeleteDialog` と、その後の表（`showModal`・`close`・`dialog.open`・`onCancel` と `preventDefault`・`document.activeElement`・`focus`・`instanceof HTMLElement`）、`useRef`（第42章 5.1節）・`useId`。

ヒント2（手順）:

1. `ref`（`<dialog>`）と `cancelRef`（「キャンセル」）の2つの `useRef`、`titleId = useId()`
2. `useEffect(…, [open])` の中で、`open` が `false` なら何もしない
3. `open` が `true` なら、`const before = document.activeElement` を覚え、`dialog.showModal()`、`cancelRef.current?.focus()`
4. 後片付けで、`dialog.open` なら `dialog.close()`。`before instanceof HTMLElement` なら `before.focus()`（`open` が `false` になると、この後片付けが動く）
5. `<dialog ref aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); onCancel(); }}>` の中に `<h2 id={titleId}>`・`children`・2つのボタン

ヒント3（骨組み）:

```tsx
export function ConfirmDialog({ open, title, children, confirmLabel = 'OK', onConfirm, onCancel }: Props): ReactNode {
  const ref = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    const before = document.activeElement;
    dialog.showModal();
    /* ? 「キャンセル」にフォーカス */
    return () => {
      if (dialog.open) dialog.close();
      if (/* ? */) before.focus();
    };
  }, [open]);

  return (
    <dialog ref={ref} aria-labelledby={titleId} onCancel={(e) => { /* ? */ }}>
      <h2 id={titleId}>{title}</h2>
      {children}
      <div>
        <button ref={cancelRef} type="button" onClick={onCancel}>キャンセル</button>{' '}
        <button type="button" onClick={onConfirm}>{/* ? */}</button>
      </div>
    </dialog>
  );
}
```

`<StrictMode>` では Effect が「動く → 後片付け → また動く」となりますが、後片付けで閉じて、また開くので、最後は開いた状態で「キャンセル」にフォーカスがあります。

### 問題7 OS の設定にも合わせるテーマ

**目的**: 「明るい・暗い・OS に合わせる」の選択から、今の色を決めるフックを作ります。OS の設定が変わったら追いかけます。

**作るもの**: [useColorScheme.ts](useColorScheme.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `QUERY` | 定数 | `'(prefers-color-scheme: dark)'`（`matchMedia` に渡す文字） | しない |
| `useColorScheme(choice: ThemeChoice): 'light' \| 'dark'` | 関数 | `'light'` か `'dark'` を返す | する |
| `onChange(e: MediaQueryListEvent)` | 関数 | `useColorScheme` の `useEffect` の中で、OS の設定が変わったら state を変える | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[useColorScheme.ts](useColorScheme.ts) の `useColorScheme(choice)` を書いてください（本文3節）。

- `choice` が `'light'` か `'dark'` なら、それを返します。`'system'` なら、`window.matchMedia('(prefers-color-scheme: dark)').matches` が `true` なら `'dark'`、そうでなければ `'light'` を返します。
- OS の設定が変わったら（`matchMedia(…)` の `change` のイベント）、合わせて変わります。画面から消えたら、見張るのをやめます。
- 返す値を、`document.documentElement.dataset.theme`（`<html data-theme="…">`）に入れます。

| `choice` | OS の設定 | 戻り値・`data-theme` |
| --- | --- | --- |
| `'dark'` | どちらでも | `'dark'` |
| `'light'` | どちらでも | `'light'` |
| `'system'` | 暗い色 | `'dark'` |
| `'system'` | 明るい色 → 途中で暗い色に変わる | `'light'` → `'dark'` |

- 本文3節の `ThemeProvider` と違い、`'system'` のときも属性を消さず、`'light'`・`'dark'` を入れます。`localStorage` は使いません。
- テストの jsdom には `matchMedia` が無いので、テストのファイルが偽物を入れます（`matches` と `addEventListener`・`removeEventListener` だけ）。画面から消えたとき、見張っている関数が0個になることも確かめます。
- 書く前は、4個のテストがすべて失敗します。

```sh
$ npx vitest run useColorScheme.test.tsx
      Tests  4 passed (4)
```

ヒント1（使うもの）: 本文3.1節の `matchMedia` の表（`matches`・`addEventListener('change')`・`removeEventListener`）、3節の `root.dataset.theme = …`、第42章 3.2節（`useEffect` と後片付け）。

ヒント2（手順）:

1. `const [systemDark, setSystemDark] = useState(() => window.matchMedia(QUERY).matches)`（最初の値は関数で、1回だけ読む）
2. `useEffect(…, [])` で `mql.addEventListener('change', onChange)`。`onChange` は `(e) => setSystemDark(e.matches)`。後片付けで `removeEventListener`
3. `const scheme = choice === 'system' ? (systemDark ? 'dark' : 'light') : choice`
4. もう1つの `useEffect(…, [scheme])` で `document.documentElement.dataset.theme = scheme`
5. `scheme` を返す

ヒント3（骨組み）:

```ts
const QUERY = '(prefers-color-scheme: dark)';

export function useColorScheme(choice: ThemeChoice): 'light' | 'dark' {
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(QUERY).matches);
  useEffect(() => {
    const mql = window.matchMedia(QUERY);
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mql.addEventListener('change', onChange);
    return () => /* ? */;
  }, []);
  const scheme = choice === 'system' ? /* ? */ : choice;
  useEffect(() => {
    /* ? */
  }, [scheme]);
  return scheme;
}
```

---

## 発展

### 問題8 キーボードで動かせるタブ

**目的**: WAI-ARIA の「タブ」の決まりどおりに、矢印キーで動かせるタブを作ります。

**作るもの**: [Tabs.tsx](Tabs.tsx) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `Tabs({ label, tabs }: { label: string; tabs: Tab[] }): ReactNode` | コンポーネント | タブの列と、選んだタブのパネル | する |
| `select(i: number)` | 関数 | `Tabs` の中で、`i` 番目のタブを選んでフォーカスする | しない（関数の中に書く） |
| `onKeyDown(e: KeyboardEvent)` | 関数 | `Tabs` の中で、矢印・Home・End のキーで次に選ぶタブを決める | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[Tabs.tsx](Tabs.tsx) の `Tabs({ label, tabs })` を書いてください（本文9節）。WAI-ARIA の「タブ」の決まりどおりに動く部品です。

```html
<div role="tablist" aria-label="状態">
  <button role="tab" id="…-tab-0" aria-selected="true" aria-controls="…-panel-0" tabindex="0">未着手</button>
  <button role="tab" id="…-tab-1" aria-selected="false" aria-controls="…-panel-1" tabindex="-1">作業中</button>
</div>
<div role="tabpanel" id="…-panel-0" aria-labelledby="…-tab-0" tabindex="0">…</div>
<div role="tabpanel" id="…-panel-1" aria-labelledby="…-tab-1" tabindex="0" hidden>…</div>
```

- 最初は1つ目のタブが選ばれています。選ばれたタブだけ `aria-selected="true"`・`tabindex="0"`、ほかは `"false"`・`-1` です。パネルは、選ばれたもの以外に `hidden` を付けます。
- タブを押すと、そのタブが選ばれます。
- タブにフォーカスがあるとき、→ で次、← で前（端では反対の端へ回る）、Home で最初、End で最後のタブを選び、そのタブにフォーカスを移します。
- Tab キーでは、選ばれたタブの次は、パネルに移ります（`tabindex="0"`）。

タブが「未着手」「作業中」「完了」の3つで、「作業中」が選ばれているとき:

| 押すキー | 選ばれるタブ（フォーカスも移る） |
| --- | --- |
| → | 完了 |
| ←  | 未着手 |
| End | 完了 |
| Home | 未着手 |
| 「完了」で → | 未着手（端から反対の端へ） |
| 「未着手」で ← | 完了 |

- ほかのキー（Enter・Space・↑・↓ など）は何もしません。
- `tabs` の数は、画面にある間は変わらないとしてかまいません（`label` は重ならないので `key` に使えます）。

3つの段階に分けて確かめられます。書く前は、5個のテストがすべて失敗します。

| 段階 | 書くもの | 確かめるコマンド | 通る数 |
| --- | --- | --- | --- |
| 8-1 | 役割・名前・id のつながり・最初の選ばれたタブ・選ばれていないパネルの `hidden` | `npx vitest run Tabs.test.tsx -t '^(名前の付いた\|タブとパネル)'` | 2 |
| 8-2 | 押して選ぶ・`tabIndex` | `npx vitest run Tabs.test.tsx -t '^(押した\|Tab キー)'` | 2 |
| 8-3 | 矢印キー・Home・End | `npx vitest run Tabs.test.tsx -t '^矢印'` | 1 |

ヒント1（使うもの）: 本文9節の2つの表（役割と属性・roving tabindex、`onKeyDown`・`e.key`・`preventDefault`・関数の ref）、`useId`・`useState`・`useRef`。

ヒント2（手順）:

1. 8-1: `const [selected, setSelected] = useState(0)`、`const id = useId()`。`<div role="tablist" aria-label={label}>` の中に `tabs.map` で `<button role="tab">` を作る。`id` は `` `${id}-tab-${i}` ``、`aria-controls` は `` `${id}-panel-${i}` ``、`aria-selected={i === selected}`。その後ろに `tabs.map` で `<div role="tabpanel">`（`id` は `` `${id}-panel-${i}` ``、`aria-labelledby` はタブの id）。選ばれていないパネルには `hidden={i !== selected}`
2. 8-2: タブに `tabIndex={i === selected ? 0 : -1}` と `onClick={() => setSelected(i)}`（8-3 で `select(i)` に変える）。パネルに `tabIndex={0}`
3. 8-3: `refs = useRef<(HTMLButtonElement | null)[]>([])` と、タブの `ref={(el) => { refs.current[i] = el; }}`。`select(i)` は `setSelected(i)` と `refs.current[i]?.focus()`
4. `tablist` に `onKeyDown`。`e.key` から次の番号を決め（→ は `selected === last ? 0 : selected + 1` など）、決まらなければ何もしない。決まれば `e.preventDefault()` して `select(next)`

ヒント3（骨組み）:

```tsx
export function Tabs({ label, tabs }: { label: string; tabs: Tab[] }): ReactNode {
  const [selected, setSelected] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  function select(i: number) {
    setSelected(i);
    refs.current[i]?.focus();
  }

  function onKeyDown(e: KeyboardEvent) {
    const last = tabs.length - 1;
    const next =
      e.key === 'ArrowRight' ? (selected === last ? 0 : selected + 1)
      : e.key === 'ArrowLeft' ? /* ? */
      : e.key === 'Home' ? 0
      : e.key === 'End' ? /* ? */
      : null;
    if (next === null) return;
    e.preventDefault();
    select(next);
  }

  return (
    <div>
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {tabs.map((t, i) => (
          <button
            key={t.label}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={/* ? */}
            aria-controls={`${id}-panel-${i}`}
            tabIndex={/* ? */}
            onClick={() => select(i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div key={t.label} role="tabpanel" id={/* ? */} aria-labelledby={/* ? */} hidden={/* ? */} tabIndex={0}>
          {t.content}
        </div>
      ))}
    </div>
  );
}
```

`KeyboardEvent` は React の型です（`import { type KeyboardEvent } from 'react'`。DOM の `KeyboardEvent` とは別）。

