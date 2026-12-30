# 第58章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part11/ch58-frontend-testing/exercises/` で行います。最初に `cd exercises` で移動してください。問題7は Playwright のブラウザ（本文8.1節の `npx playwright install chromium`）を使います。

| 問題 | 種類 | 書くもの | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- | --- |
| 1 | 基本 | テスト | 期限つきのタスクの行 | [TaskCard.tsx](TaskCard.tsx)、[TaskCard.test.tsx](TaskCard.test.tsx) | 2・3 |
| 2 | 基本 | テスト | 題名を直すフォーム（user-event） | [EditTitleForm.tsx](EditTitleForm.tsx)、[EditTitleForm.test.tsx](EditTitleForm.test.tsx) | 3・4 |
| 3 | 基本 | コード | テストが探せる部品を作る | [TaskFilter.tsx](TaskFilter.tsx)、[TaskFilter.test.tsx](TaskFilter.test.tsx) | 3 |
| 4 | 基本 | 答え | 考えて答える | [predict.md](predict.md) | 3・5・6・8 |
| 5 | 応用 | テスト | API を読む部品の、書き換えと失敗 | [TaskListPanel.tsx](TaskListPanel.tsx)、[TaskListPanel.test.tsx](TaskListPanel.test.tsx)、[test-helpers.tsx](test-helpers.tsx) | 5 |
| 6 | 応用 | テスト | ときどき失敗するテストを直す | [flaky.test.tsx](flaky.test.tsx)、[check-flaky.ts](check-flaky.ts) | 7 |
| 7 | 応用 | テスト | 画面から API まで通す E2E | [e2e/tasks.spec.ts](e2e/tasks.spec.ts)、[playwright.config.ts](playwright.config.ts)、[check-e2e.ts](check-e2e.ts) | 8 |
| 8 | 発展 | テスト | 自動で保存するフックの、時間の動き | [useAutoSave.ts](useAutoSave.ts)、[useAutoSave.test.ts](useAutoSave.test.ts) | 6 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

- **テストを書く問題（1・2・5・8）**は、第56・57章と同じです。`○○.test.tsx` の `// ここを書く` にテストを書き足し、`node ../../tools/check-tests.ts ○○.test.tsx --vitest` で「すべて成功しました」と出れば完成です（`--vitest` は、`node --test` ではなく Vitest で動かす、の意味）。ミュータントは [mutants/](mutants/) にあります。最初は、問題1で7個、問題2で7個、問題5で6個、問題8で6個の確認が失敗します。
- テストだけを動かすときは `npx vitest run ○○.test.tsx` です。この練習問題のフォルダには Vitest の設定ファイルが無いので、テストのファイルの1行目の `// @vitest-environment jsdom` で jsdom を選んでいます（第8部と同じ）。
- **コードを書く問題（3）**は、`TaskFilter.tsx` を書き、`npx vitest run TaskFilter.test.tsx` ですべて通れば完成です。模範解答は `MODULE=../solutions/TaskFilter.tsx npx vitest run TaskFilter.test.tsx` で試せます。
- 問題6・7は、専用の確認の道具（`check-flaky.ts`・`check-e2e.ts`）を使います。
- このフォルダの [api.ts](api.ts)・[AddTaskForm.tsx](AddTaskForm.tsx)・[TaskItem.tsx](TaskItem.tsx)・[TaskListPanel.tsx](TaskListPanel.tsx)・[test-helpers.tsx](test-helpers.tsx) は、本文の samples のコピーです。どれも書き換えなくてかまいません。

---

## 基本

### 問題1 期限つきのタスクの行

**目的**: 部品の決まりを、役割と名前で探して確かめるテストを書きます。

**作るもの**: [TaskCard.test.tsx](TaskCard.test.tsx) に足すテスト

[TaskCard.tsx](TaskCard.tsx) は、本文の `TaskItem` に期限を足した部品です。決まりを確かめるテストを、[TaskCard.test.tsx](TaskCard.test.tsx) に書き足してください。今日の日付は props の `today`（`'YYYY-MM-DD'`）で受け取ります。

| 決まり | |
| --- | --- |
| チェックボックス | 名前は題名。`done` ならチェックが付く。押すと `onToggle(id, 反対の値)` |
| 「消す」ボタン | 名前は `「題名」を消す`。押すと `onDelete(id)` |
| 期限 | `dueDate` が `null` なら「期限なし」、あれば「期限: 2026-12-24」 |
| 期限切れ | 未完了で、期限が今日より前なら「期限切れ」と出す。今日・明日・完了のタスクには出さない |

```sh
$ npx vitest run TaskCard.test.tsx
$ node ../../tools/check-tests.ts TaskCard.test.tsx --vitest
```

確かめることを、ミュータント（わざと壊した版）が壊すものと並べると、次の表になります。表の1行が、テスト1つ（か `test.each` の1行）です。

| 確かめること | 見逃すと残るミュータント |
| --- | --- |
| 完了ならチェックが付く | 完了でもチェックが付かない |
| 押すと `onToggle(id, 反対の値)`（未完了 → `true`、完了 → `false` の両方） | 今の `done` をそのまま渡す |
| 「消す」の名前が `「牛乳を買う」を消す` | 名前に題名が無い |
| 「消す」を押すと `onDelete(id)`（id は 1 以外、たとえば 5 にする） | id ではなく 0 を渡す |
| 期限が無ければ「期限なし」 | 何も出さない |
| 期限が昨日なら「期限切れ」、今日・明日・完了なら出ない | 今日も出す・完了でも出す |

ヒント1（使うもの）: `userEvent.setup()` と `await user.click(…)`（本文4節）、`vi.fn()` と `toHaveBeenCalledExactlyOnceWith(…)`（本文4節）、`getByRole('button', { name })`・`getByText`・`queryByText`（本文3節。無いことを確かめるのは `queryBy…` で、無ければ `null`）、`test.each([...])`（第56章 3節。Vitest でも同じ形で、名前の `$done` などに値が入る）。

ヒント2（手順）:

1. 見本のテストをまねて「完了なら、チェックが付く」を書く（`card({ done: true })`）。
2. `onToggle` を `vi.fn()` で作り、`card({ id: 5, done })` を描いてチェックボックスを押し、`(5, 反対の値)` で1回だけ呼ばれたことを確かめる。`done` が `false` と `true` の2行を `test.each` で回す。
3. 同じ形で「消す」を押し、`onDelete` が `(5)` で呼ばれたことを確かめる。ボタンは名前 `「牛乳を買う」を消す` で探す（名前が違えば、探す所で失敗する）。
4. 期限の表（`dueDate`・`done`・期限切れが出るか）を `test.each` で回す。今日は `TODAY` の `2026-12-10` なので、昨日は `2026-12-09`、明日は `2026-12-11`。「期限: …」の文も一緒に確かめる。
5. `dueDate: null` のテストで「期限なし」を確かめる。

ヒント3（骨組み）:

```tsx
test.each([
  { done: false, expected: true },
  { done: true, expected: false },
])('done が $done のとき押すと、onToggle(id, $expected)', async ({ done, expected }) => {
  const user = userEvent.setup();
  const onToggle = vi.fn();
  render(<TaskCard task={card({ id: 5, done })} today={TODAY} onToggle={onToggle} onDelete={vi.fn()} />);

  await user.click(screen.getByRole('checkbox', { name: /* ? */ }));

  expect(onToggle).toHaveBeenCalledExactlyOnceWith(/* ? */, /* ? */);
});

test.each([
  { dueDate: '2026-12-09', done: false, overdue: true },
  /* ? 今日・明日・完了の3行 */
])('期限 $dueDate・done $done → 期限切れ: $overdue', ({ dueDate, done, overdue }) => {
  render(<TaskCard task={card({ dueDate, done })} today={TODAY} onToggle={vi.fn()} onDelete={vi.fn()} />);

  expect(screen.getByText(`期限: ${dueDate}`)).toBeDefined();
  expect(screen.queryByText('期限切れ') !== null).toBe(/* ? */);
});
```

### 問題2 題名を直すフォーム

**目的**: user-event で打ったり押したりして、フォームの決まりを確かめるテストを書きます。

**作るもの**: [EditTitleForm.test.tsx](EditTitleForm.test.tsx) に足すテスト（`setup` はひな形にある）

[EditTitleForm.tsx](EditTitleForm.tsx) は、タスクの題名を直すフォームです。決まりを確かめるテストを、[EditTitleForm.test.tsx](EditTitleForm.test.tsx) に書き足してください。

| 決まり | |
| --- | --- |
| 最初 | 欄（名前「題名」）に `initialTitle` が入っている |
| 保存 | 「保存」か Enter で、前後の空白を除いた題名を `onSave` に渡す |
| 空 | 空（空白だけ）なら `onSave` を呼ばず、「題名を入れてください」を `role="alert"` で出し、欄を `aria-invalid="true"` にする |
| 変わっていない | 前後の空白を除いて `initialTitle` と同じなら、`onSave` を呼ばずに `onCancel` を呼ぶ |
| 保存の途中 | ボタンが「保存中…」になり、押せない（`disabled`）。終わったら「保存」に戻る |
| 失敗 | `onSave` が例外なら、その `message` を `role="alert"` で出し、打った題名を残す |
| やめる | Escape キーか「やめる」ボタンで `onCancel` を呼ぶ |

**確かめる部品の形**: props の `onSave(title)` は **Promise** を返す関数です（部品は `await onSave(…)` して、終わるまで「保存中…」を出す）。偽物は `vi.fn(async () => {})`、失敗させるなら `vi.fn(async () => { throw new Error('理由') })`。「保存の途中」を確かめるには、ひな形の `deferred()` の `promise` を返す偽物を渡し、確かめてから `resolve()` します。打つ・押すは `await user.type(欄, '…')`・`await user.click(ボタン)`・`await user.keyboard('{Escape}')`（どれも **Promise**。本文4節）。


```sh
$ npx vitest run EditTitleForm.test.tsx
$ node ../../tools/check-tests.ts EditTitleForm.test.tsx --vitest
```

ミュータントは7つです（[mutants/README.md](mutants/README.md)）。前後の空白を除かない・空でも `onSave` を呼ぶ・変わっていなくても呼ぶ・保存の途中も押せる・失敗の理由を出さない・Escape で `onCancel` を呼ばない・理由を `role="alert"` で出さない。表の1行ごとに、テストを1つ書けば全部見つかります。

ヒント1（使うもの）: `user.clear(欄)`（欄を空にする）と `user.type(欄, '文字{Enter}')`（`{Enter}` は Enter キー、`{Escape}` は Escape キー。本文4.1節）、`getByRole('alert')`（`role="alert"` の要素。文は `.textContent`）、`getAttribute('aria-invalid')`、`getByRole<HTMLButtonElement>('button', { name: '保存中…' }).disabled`、ひな形の `deferred()`（本文4.3節。`resolve()`・`reject(new Error('…'))` を呼ぶまで、保存が終わらない）、`findByRole`（出てくるまで待つ）。

ヒント2（手順）:

1. 描いて `user` と欄を返す小さな関数 `setup(onSave)` を作ると、毎回の準備が1行になる（`onSave` と `onCancel` は `vi.fn` で作り、返す）。
2. 空白: `clear` してから `'  パンを買う  {Enter}'` と打ち、`onSave` が `'パンを買う'` で呼ばれたことを確かめる。
3. 空: `clear` して `'   {Enter}'`。`onSave` が呼ばれず、`alert` の文が `題名を入れてください`、欄の `aria-invalid` が `'true'`。
4. 変わっていない: 欄はそのままで「保存」を押す。`onSave` は呼ばれず、`onCancel` が1回。
5. 途中: `onSave` に `() => saving.promise` を渡し、打って Enter。「保存中…」のボタンが `disabled`。`saving.resolve()` の後、「保存」のボタンが出てくるまで `findByRole` で待つ。
6. 失敗: 同じように打ってから `saving.reject(new Error('同じ題名のタスクがあります'))`。`findByRole('alert')` の文と、欄の値が打ったまま残っていることを確かめる。
7. やめる: `user.keyboard('{Escape}')`（か `user.type(欄, '{Escape}')`）と「やめる」ボタンの両方で、`onCancel` が呼ばれることを確かめる。

ヒント3（骨組み）:

```tsx
function setup(onSave: (title: string) => Promise<void> = async () => {}) {
  const user = userEvent.setup();
  const save = vi.fn(onSave);
  const onCancel = vi.fn();
  render(<EditTitleForm initialTitle="牛乳を買う" onSave={save} onCancel={onCancel} />);
  const input = screen.getByRole<HTMLInputElement>('textbox', { name: '題名' });
  return { user, input, save, onCancel };
}

test('保存している間は、ボタンが「保存中…」で押せない', async () => {
  const saving = deferred();
  const { user, input } = setup(() => saving.promise);

  await user.type(input, '！{Enter}');

  expect(screen.getByRole<HTMLButtonElement>('button', { name: /* ? */ }).disabled).toBe(true);
  saving./* ? */();
  expect((await screen.findByRole<HTMLButtonElement>('button', { name: '保存' })).disabled).toBe(/* ? */);
});
```

### 問題3 テストが探せる部品を作る

**目的**: 先にあるテストが、役割と名前で探せるように部品を作ります。

**作るもの**: [TaskFilter.tsx](TaskFilter.tsx) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `TaskFilter({ tasks, filter, onChange }: Props): ReactNode` | コンポーネント | `<fieldset>` と `<legend>` で囲んだ、件数つきの3つのラジオボタン | する |

今度は逆に、テスト（[TaskFilter.test.tsx](TaskFilter.test.tsx)）が先にあります。テストが役割と名前で探せるように、[TaskFilter.tsx](TaskFilter.tsx) を書いてください。

- 「すべて」「未完了」「完了」の3つのラジオボタンを、`<fieldset>` と `<legend>表示するタスク</legend>` で囲む
- ラジオボタンの名前は、件数つきで `すべて (3)` `未完了 (2)` `完了 (1)`。`value` は `all`・`open`・`done`。`filter` と同じものだけチェックが付く。選ぶと `onChange(値)`
- 3つは同じ `name` を持つ（矢印キーで動けるひとまとまりになる）。同じ画面に2つ置いても `name` がぶつからないように、`useId()` で作る（第8部 第45章）
- 件数のまとめを `role="status"` で出す。`3 件中 1 件完了`、タスクが無ければ `タスクはありません`

```sh
$ npx vitest run TaskFilter.test.tsx
```

最初は 9 個のテストがすべて失敗します。

テストが探すものと、そのための HTML を並べると次の表になります。

| テストが探すもの | 書く HTML |
| --- | --- |
| `getByRole('group', { name: '表示するタスク' })` | `<fieldset>` + `<legend>表示するタスク</legend>`（fieldset の役割は `group`、名前は legend の文） |
| `getByRole('radio', { name: 'すべて (3)' })` | `<label><input type="radio" … />すべて (3)</label>`（label で包むと、その文が名前になる） |
| `checked` が付くのは1つだけ | `checked={filter === o.value}` |
| 選ぶと `onChange('open')` | `onChange={() => onChange(o.value)}` |
| 2つ置いても `name` が別 | `const name = useId();` を `name={name}` に |
| `getByRole('status')` の文 | `<p role="status">3 件中 1 件完了</p>`（0 件なら `タスクはありません`） |

ヒント1（使うもの）: 本文3節の「役割と名前の決まり方」の表、`useId()`（第8部 第45章。部品ごとに違う文字列を返す）、`tasks.filter((t) => t.done).length`（完了の数）、`map` で3つのラジオボタンを作る（`key` を付ける）。

ヒント2（手順）:

1. 完了の数 `doneCount` と、3つの選び肢の配列（`value`・`label`・`count`）を作る。未完了の数は `tasks.length - doneCount`。
2. `<fieldset>` と `<legend>` の中で、配列を `map` して `<label><input type="radio" /> 名前 (数)</label>` を並べる。
3. `name` は `useId()` で作った値。`checked` と `onChange` を付ける。
4. fieldset の外に `role="status"` の `<p>` を置き、件数のまとめを出す。
5. `npx vitest run TaskFilter.test.tsx` で9個通るまで直す。

ヒント3（骨組み）:

```tsx
export function TaskFilter({ tasks, filter, onChange }: Props): ReactNode {
  const name = /* ? */;
  const doneCount = tasks.filter((t) => t.done).length;
  const options: { value: Filter; label: string; count: number }[] = [
    { value: 'all', label: 'すべて', count: tasks.length },
    /* ? 未完了・完了 */
  ];
  return (
    <div>
      <fieldset>
        <legend>表示するタスク</legend>
        {options.map((o) => (
          <label key={o.value}>
            <input type="radio" name={name} value={o.value} checked={/* ? */} onChange={() => onChange(o.value)} />
            {o.label} ({o.count})
          </label>
        ))}
      </fieldset>
      <p role="status">{/* ? 0 件なら「タスクはありません」 */}</p>
    </div>
  );
}
```

### 問題4 考えて答える

**目的**: 画面のテストの考え方を、言葉で説明します。

**作るもの**: predict.md の4つの答え

[predict.md](predict.md) の4つの問いに答えてください。

---

## 応用

### 問題5 API を読む部品の、書き換えと失敗

**目的**: 偽物の API を使って、読み込み・書き換え・失敗のときの画面を確かめるテストを書きます。

**作るもの**: [TaskListPanel.test.tsx](TaskListPanel.test.tsx) に足すテスト

本文の [TaskListPanel.tsx](TaskListPanel.tsx) のうち、本文で確かめていない所のテストを、[TaskListPanel.test.tsx](TaskListPanel.test.tsx) に書き足してください。道具は本文5節の [test-helpers.tsx](test-helpers.tsx) です。

| 決まり | |
| --- | --- |
| 空の一覧 | 「タスクはまだありません」と出し、一覧（`list`）は出さない |
| チェック | `PATCH /api/tasks/:id` に `{ "done": true }` を送り、一覧を読み直して、完了として出す（件数も変わる） |
| 消す | `DELETE /api/tasks/:id` を送り、一覧を読み直して、そのタスクを出さない |
| 足すのに失敗 | API が 422 を返したら、その理由（`errors[0].detail`）をフォーム（名前「タスクを足す」）の中に `role="alert"` で出す |
| 変えるのに失敗 | チェック・消すが失敗したら、「変更できませんでした: 理由」を `role="alert"` で出す |

**使うもの（思い出す）**（[test-helpers.tsx](test-helpers.tsx)。本文5節）:

| 呼び方 | 返すもの |
| --- | --- |
| `fakeTaskApi(seed, override?)` | `{ tasks, requests, fetchMock }`。`tasks` は今のデータ、`requests` は届いたリクエストの `{ method, url, body }` の配列。`override(method, url)` が `Response` を返すと、そちらを返す（失敗のまね） |
| `jsonResponse(本文, 状態)` | 偽の `Response`（`override` の中で使う） |
| `createWrapper()` | TanStack Query の入れ物。`render(<TaskListPanel />, { wrapper: createWrapper() })` |
| `await screen.findByRole(…)`・`await screen.findByText(…)` | **Promise**。出てくるまで待って、要素を返す（読み込みの後に出るものはこちら） |
| `screen.queryByRole(…)` | 無ければ `null`（「出さない」を確かめる） |


```sh
$ npx vitest run TaskListPanel.test.tsx
$ node ../../tools/check-tests.ts TaskListPanel.test.tsx --vitest
```

道具（[test-helpers.tsx](test-helpers.tsx)、本文5節）の使い方は次のとおりです。

| 道具 | 何をするか | 引数 | 戻り値 |
| --- | --- | --- | --- |
| `fakeTaskApi(seed, override?)` | `fetch` を、メモリにタスクを覚える偽の API に取り替える | 最初のタスクの配列、`(method, url) => Response \| undefined`（`undefined` ならふつうに答える） | `{ requests }`（届いたリクエスト `{ method, url, body }` の配列） |
| `mockFetch(fn)` | `fetch` を、自分で書いた関数に取り替える | `(url, init) => Response` | なし |
| `jsonResponse(body, status = 200)` | JSON の応答を作る | 中身、ステータス | `Response` |

ミュータントは6つで、表の5行に対応します（チェックの後に読み直さない・`done` を反対にして送る・消した後に読み直さない・空の文を出さない・変更の失敗を出さない・足す失敗をフォームに届けない）。

ヒント1（使うもの）: 上の表の3つ、`findByRole`・`findByText`（出てくるまで待つ。本文5.2節）、`within(要素)`（その中だけで探す）、`getByRole('form', { name: 'タスクを足す' })`（名前のある `<form>` の役割は `form`）、`expect(…).toEqual({ method: 'PATCH', url: '/api/tasks/1', body: { done: true } })`。

ヒント2（手順）:

1. 空の一覧: `fakeTaskApi([])` で描き、`findByText('タスクはまだありません')` で待ち、`queryByRole('list', { name: 'タスク' })` が `null`。
2. チェック: タスク1つで描き、`findByRole('checkbox', …)` を押す。`findByText('1 件中 1 件完了')` で読み直しを待ち、チェックが付いたことと `api.requests[1]` の中身を確かめる（0 番目は最初の GET）。
3. 消す: タスク2つで描き、片方の「消す」を押す。残りの件数の文が出るまで待ち、消したほうが `queryBy…` で `null`。`api.requests` を `` `${r.method} ${r.url}` `` の配列にして `['GET /api/tasks', 'DELETE /api/tasks/2', 'GET /api/tasks']` と比べる。
4. 足す失敗: `override` で POST にだけ `jsonResponse({ title: '…', errors: [{ pointer: '/title', detail: '同じ題名のタスクがあります' }] }, 422)` を返す。題名を打って Enter、フォームの中の `alert` の文を確かめる。
5. 変更の失敗: `mockFetch` で、`init.method === 'PATCH'` なら 500（`{ title: 'サーバのエラー' }`）、ほかは一覧を返す。チェックを押し、`alert` の文が `変更できませんでした: サーバのエラー`。

ヒント3（骨組み）:

```tsx
test('足すのに失敗したら（422）、理由をフォームに出す', async () => {
  const user = userEvent.setup();
  fakeTaskApi([{ id: 1, title: '牛乳を買う', done: false }], (method) =>
    method === /* ? */
      ? jsonResponse({ title: '入力が正しくありません', errors: [{ pointer: '/title', detail: '同じ題名のタスクがあります' }] }, /* ? */)
      : undefined,
  );
  renderPanel();
  await screen.findByRole('list', { name: 'タスク' });

  await user.type(screen.getByRole('textbox', { name: '新しいタスク' }), '牛乳を買う{Enter}');

  const form = screen.getByRole('form', { name: /* ? */ });
  expect((await within(form).findByRole('alert')).textContent).toBe(/* ? */);
});
```

### 問題6 ときどき失敗するテストを直す

**目的**: ときどき失敗するテストを、時間や順番に頼らない書き方に直します。

**作るもの**: 直した [flaky.test.tsx](flaky.test.tsx)（4つのテスト）

[flaky.test.tsx](flaky.test.tsx) の4つのテストは、`npx vitest run flaky.test.tsx` で動かすと、たいてい通ります。ところが、偽物の API の応答を遅らせたり、テストの順番を変えたりすると、失敗します。[check-flaky.ts](check-flaky.ts) は、遅れ（0ms・150ms）と順番（4通り）を変えて、8回動かします。

```sh
$ node check-flaky.ts flaky.test.tsx
[OK] 遅れ 0ms・順番 1: すべて通った
[OK] 遅れ 0ms・順番 2: すべて通った
[NG] 遅れ 0ms・順番 3: 失敗 → 最初は「読み込み中…」、読めたら「タスクはまだありません」 / Enter で1回だけ送る
[OK] 遅れ 0ms・順番 4: すべて通った
[NG] 遅れ 150ms・順番 1: 失敗 → 一覧に題名が出る
[NG] 遅れ 150ms・順番 2: 失敗 → 一覧に題名が出る
[NG] 遅れ 150ms・順番 3: 失敗 → 一覧に題名が出る / Enter で1回だけ送る
[NG] 遅れ 150ms・順番 4: 失敗 → 一覧に題名が出る
5 個の確認が失敗しました
```

8回すべて通るように、`flaky.test.tsx` を直してください。決まり: テストの名前と、確かめていること（`expect` の中身）は変えません。部品（`TaskListPanel`・`AddTaskForm`）も変えません。

3つの原因と、どの確認で見つかるかは次のとおりです（どれも本文7節の表にあります）。

| 原因 | 失敗が出る条件 | 直し方 |
| --- | --- | --- |
| `setTimeout(…, 50)` で決まった時間だけ待ってから `getBy…` | 遅れ 150ms のとき、いつも | `await screen.findBy…`（出てくるまで待つ） |
| `QueryClient` をファイルで1つ作り、テストの間で共有 | 順番 3 のとき（前のテストで読んだ一覧が残り、「読み込み中…」が出ない） | テストごとに作る（`createWrapper()`） |
| `onAdd = vi.fn(…)` をファイルで1つ作り、共有 | 順番 3 のとき（前のテストで呼ばれた回数が残る） | テストの中で作る |

ヒント1（使うもの）: 本文7節の表、`screen.findByRole`、[test-helpers.tsx](test-helpers.tsx) の `createWrapper()`（新しい `QueryClient` と `wrapper` を返す）。1つの条件だけを試すには、`FAKE_DELAY_MS=150 npx vitest run flaky.test.tsx`（遅れ）と `npx vitest run flaky.test.tsx --sequence.shuffle --sequence.seed=3`（順番）。

ヒント2（手順）:

1. `FAKE_DELAY_MS=150` で動かし、失敗したテストの名前（「一覧に題名が出る」）を見る。その中の `setTimeout` を消し、`getByRole` を `await screen.findByRole` にする。
2. `--sequence.seed=3` で動かし、失敗した2つのテストを見る。ファイルの上のほうで1回だけ作っているもの（`const queryClient = …`、`const onAdd = …`）を探す。
3. `renderPanel()` の中で `createWrapper()` を呼び、`render(<TaskListPanel />, { wrapper })` にする。使わなくなった `QueryClient` の import は消す。
4. `onAdd` を、それぞれのテストの中で作る。
5. `node check-flaky.ts flaky.test.tsx` で8回すべて `[OK]` になるか確かめる。

ヒント3（骨組み）:

```tsx
function renderPanel() {
  const { wrapper } = /* ? */;
  return render(<TaskListPanel />, { wrapper });
}

test('一覧に題名が出る', async () => {
  /* … 準備はそのまま … */
  expect(await screen./* ? */('checkbox', { name: '牛乳を買う' })).toBeDefined();
});

test('Enter で1回だけ送る', async () => {
  const onAdd = /* ? テストの中で作る */;
  /* … */
});
```

### 問題7 画面から API まで通す E2E

**目的**: 本物のブラウザで、画面から API まで通す E2E のテストを書きます。

**作るもの**: [e2e/tasks.spec.ts](e2e/tasks.spec.ts) に足すテスト

本文の画面（`../samples/app`）を本物のブラウザで動かし、[e2e/tasks.spec.ts](e2e/tasks.spec.ts) に E2E のテストを書き足してください。API と画面は、[playwright.config.ts](playwright.config.ts) が 9723・9724 で起動します。データは、テストごとに「牛乳を買う」（未完了）と「第58章を読む」（完了）に戻ります。

| 確かめること | |
| --- | --- |
| 完了にする | 「牛乳を買う」にチェックを付けると、チェックが付いて「2 件中 2 件完了」と出る。読み込み直しても、チェックが付いている |
| 未完了に戻す | 「第58章を読む」のチェックを外すと「2 件中 0 件完了」と出る。読み込み直しても、外れている |
| 消す | 「牛乳を買う」を消すと、一覧が1つになる。読み込み直しても、戻らない |

```sh
$ npx playwright test e2e/tasks.spec.ts
$ node check-e2e.ts e2e/tasks.spec.ts
```

[check-e2e.ts](check-e2e.ts) は、テストを、正しい API と、わざと壊した3つの API（[mutants/api-1.ts](mutants/api-1.ts) など。画面は同じ）で動かします。最初は、3つのミュータントを見逃して、3 個の確認が失敗します。1回に 30 秒ほどかかります。

ミュータントの API は3つで、表の3行に1つずつ対応します。どれも、押した直後の画面は正しく見えます。**読み込み直した後**（`page.reload()`）を確かめないと見つかりません。

| ミュータント | 押した直後 | 読み込み直した後 |
| --- | --- | --- |
| PATCH に答えるが保存しない | 完了に見える | 未完了に戻る |
| DELETE に 204 を返すが消さない | 消えて見える | 戻ってくる |
| PATCH でいつも `done: true` | （完了を外す操作で）外れない | 外れていない |

ヒント1（使うもの）: `page.goto('/')`、`page.getByRole('checkbox', { name: '牛乳を買う' })`、`click()`（`check()` は使わない。練習問題4の問3）、`await expect(…).toBeChecked()`・`.not.toBeChecked()`・`toHaveCount(1)`・`toBeVisible()`（そうなるまで待つ。本文8節）、`page.reload()`、ボタンの名前 `「牛乳を買う」を消す`。

ヒント2（手順）:

1. 完了にする: 開いてチェックボックスを `click()`。`toBeChecked()` と「2 件中 2 件完了」を待つ。`page.reload()` の後、もう一度チェックボックスを探して `toBeChecked()`。
2. 未完了に戻す: 「第58章を読む」で同じことを、`not.toBeChecked()` と「2 件中 0 件完了」で。
3. 消す: 「消す」を押し、`listitem` が `toHaveCount(1)`。読み込み直しても 1。
4. `node check-e2e.ts e2e/tasks.spec.ts` で、3つのミュータントがすべて見つかるか確かめる（1回 30 秒ほど）。

ヒント3（骨組み）:

```ts
test('チェックを付けると完了になり、読み込み直しても完了のまま', async ({ page }) => {
  await page.goto('/');
  const checkbox = page.getByRole('checkbox', { name: '牛乳を買う' });

  await checkbox./* ? check() ではない */();

  await expect(checkbox).toBeChecked();
  await expect(page.getByText(/* ? */)).toBeVisible();
  await page./* ? */();
  await expect(page.getByRole('checkbox', { name: '牛乳を買う' }))./* ? */();
});
```

---

## 発展

### 問題8 自動で保存するフックの、時間の動き

**目的**: フェイクタイマーで時間を進め、自動で保存するフックの状態の移り変わりを確かめるテストを書きます。

**作るもの**: [useAutoSave.test.ts](useAutoSave.test.ts) に足すテストを書きます（`setup` はひな形にあります）。模範解答は、補助の関数を2つ足しています。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `advance(ms: number)` | 関数 | `act` の中で `vi.advanceTimersByTime(ms)` を呼ぶ（state の更新を `result` まで届かせる） | しない |
| `deferred()` | 関数 | 後で解決・失敗させられる Promise と、その `resolve`・`reject` を返す（保存している途中を確かめるため） | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**確かめるフックの形**: `useAutoSave(value, save, delayMs)` は状態の文字列を返します（Promise ではない）。`save(value)` は **Promise** を返す関数です（解決で `saved`、失敗で `error`）。`renderHook` の `rerender({ value })` で値を変え、`result.current` で今の状態を読みます。フェイクタイマーは `vi.useFakeTimers()`（`afterEach` で `vi.useRealTimers()`）。Promise が解決した後の state の更新は、`await act(async () => { d.resolve(); })` のように `act` の中で待ちます（本文6節）。


[useAutoSave.ts](useAutoSave.ts) の `useAutoSave(value, save, delayMs)` は、打つのが止まったら自動で保存するフックです。戻り値は今の状態（`'idle'`・`'pending'`・`'saving'`・`'saved'`・`'error'`）です。決まりを確かめるテストを、フェイクタイマーと `renderHook`（本文6節）で、[useAutoSave.test.ts](useAutoSave.test.ts) に書き足してください。

| 決まり | |
| --- | --- |
| 最初 | 最初の値は保存しない。状態は `idle` |
| 待つ | 値が変わると `pending`。最後に変わってから `delayMs` ミリ秒たったら、最新の値で `save` を1回だけ呼び、`saving` |
| 続けて変わる | 待っている間にまた変わったら、そこから数え直す（途中の値は保存しない） |
| 終わり | `save` の Promise が解決したら `saved`、失敗したら `error` |
| アンマウント | 待っている間にアンマウントされたら、待たずに、すぐ最新の値で `save` を呼ぶ。待っているものが無ければ呼ばない |

```sh
$ npx vitest run useAutoSave.test.ts
$ node ../../tools/check-tests.ts useAutoSave.test.ts --vitest
```

ミュータントは7つです（最初の値も保存する・前のタイマーを止めない・半分の時間で保存する・アンマウントで保存しない・`saved` にならない・失敗でも `saved`・`pending` にならない）。見本のテストが「最初の値を保存する」を見つけるので、最初に失敗するのは6個です。

| 書き方 | 何をするか |
| --- | --- |
| `rerender({ value: 'ab' })` | フックに新しい値を渡して描き直す（打ったのと同じ） |
| `act(() => { vi.advanceTimersByTime(999); })` | 偽の時計を 999 ミリ秒進める（`act` の中で進めると、その間の state の更新も画面に入る） |
| `result.current` | 今の戻り値（`'pending'` など） |
| `await act(async () => d.resolve())` | 保存の Promise を解決し、その後の state の更新まで待つ |
| `unmount()` | 部品を外す（後片付けが動く） |
| `vi.fn().mockReturnValueOnce(p1).mockReturnValueOnce(p2)` | 1回目は `p1`、2回目は `p2` を返す偽物 |

ヒント1（使うもの）: 上の表、ひな形の `setup(save)`、問題2の `deferred()`（このファイルには無いので、問題2のひな形からコピーする）、`toHaveBeenCalledExactlyOnceWith('ab')`・`toHaveBeenCalledTimes(1)`・`not.toHaveBeenCalled()`。

ヒント2（手順）:

1. 時計を進める小さな関数 `advance(ms)` を作る（`act` の中で `vi.advanceTimersByTime(ms)`）。
2. 待つ: `rerender({ value: 'ab' })` の直後に `pending`。`advance(999)` でまだ呼ばれない、`advance(1)` で `'ab'` を1回、`saving`。
3. 続けて変わる: `'ab'` → 500ms → `'abc'` → 999ms でまだ呼ばれない → 1ms で `'abc'` を1回だけ（`'ab'` では呼ばれていない）。
4. 終わり: `deferred` を2つ作り、`mockReturnValueOnce` で順に返す。1回目を `resolve` して `saved`、値を変えて 1000ms 進め、2回目を `reject` して `error`。
5. アンマウント: 値を変えて 300ms 進めてから `unmount()`。すぐ `'ab'` で1回。その後 5000ms 進めても1回のまま。値を変えずに `unmount()` したら呼ばれない。

ヒント3（骨組み）:

```ts
function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

test('変わると pending になり、1000ms たったら最新の値を1回だけ保存する', () => {
  const { result, rerender, save } = setup();

  rerender({ value: 'ab' });
  expect(result.current).toBe(/* ? */);
  advance(/* ? */);
  expect(save).not.toHaveBeenCalled();
  advance(1);

  expect(save).toHaveBeenCalledExactlyOnceWith(/* ? */);
  expect(result.current).toBe(/* ? */);
});
```

