# 第39章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part08/ch39-vanilla-api/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | タスク1つ分の `<li>` | [task-item.js](task-item.js)、[task-item.test.js](task-item.test.js) | 2 |
| 2 | 基本 | 一覧を作り直す・数える | [task-list.js](task-list.js)、[task-list.test.js](task-list.test.js) | 2・4 |
| 3 | 基本 | API を呼ぶ関数 | [api.js](api.js)、[api.test.js](api.test.js) | 3・5・6 |
| 4 | 基本 | 予想して確かめる（調べる問題） | [predict.md](predict.md) | 2〜7 |
| 5 | 応用 | フォームを読んで確かめる | [form.js](form.js)、[form.test.js](form.test.js) | 5 |
| 6 | 応用 | 3つの状態を画面にする | [view.js](view.js)、[view.test.js](view.test.js) | 4 |
| 7 | 応用 | 状態を1か所に置く `createStore` | [store.js](store.js)、[store.test.js](store.test.js) | 4・8 |
| 8 | 発展 | SSE のイベントを一覧に当てる | [live.js](live.js)、[live.test.js](live.test.js) | 7 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

この部のテストは、**Vitest** という道具で動かします。第3部から使ってきた `node --test` と同じ「テストを動かす道具」ですが、ブラウザ用のコード（DOM・JSX・CSS の import）も動かせます。

```sh
$ npx vitest run task-item.test.js
 ✓ task-item.test.js (5 tests) 12ms

 Test Files  1 passed (1)
      Tests  5 passed (5)
```

- `npx vitest run ファイル` は、そのテストのファイルを1回だけ動かします。`run` を付けないと、ファイルを保存するたびに動かし直す「見張る」モードになります（止めるのは `q`）。
- テストのファイルの1行目の `// @vitest-environment jsdom` は、「このテストでは **jsdom** を使う」という意味です。jsdom は、ブラウザの `document` や `HTMLElement` を、Node.js の中でまねする道具です。本物のブラウザを開かずに、DOM を作るコードを確かめられます。
- 最初はほとんど失敗します（中身が `throw new Error('まだ書いていません')` だから）。問題ごとに、書く前に何個失敗するかを書いてあります。すべて通れば完成です。
- 失敗したテストは `× テストの名前` と、`expected 'A' to be 'B'`（`A` が実際の値、`B` が期待した値）の形で理由が出ます。
- 模範解答を確かめるときは、`MODULE=../solutions/task-item.js npx vitest run task-item.test.js` です。

---

## 基本

### 問題1 タスク1つ分の `<li>`

**目的**: タスク1つ分の `<li>` を、`textContent` で安全に作ります。問題2の一覧と、本文の `app.html` で使う部品です。

**作るもの**: [task-item.js](task-item.js) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `renderTask(task)` | 関数 | タスクの `<li>`（`data-id`・題名・状態・締め切り）を作って返す | する |

[task-item.js](task-item.js) の `renderTask(task)` を書いてください（本文2節）。

| 作るもの | 決まり |
| --- | --- |
| `<li>` | `data-id`（id の文字列）と `data-status`（status）を付ける。status が `'done'` なら `class` に `done` を足す |
| `<span class="title">` | 題名を**文字として**入れる。`<li>` の中の最初 |
| `<small>` | 締め切りがあれば `締め切り: 2026-11-20` の文で、`<span>` の後ろに足す。`null` なら作らない |

例:

| `task` | 作られる HTML |
| --- | --- |
| `{ id: 1, title: '牛乳を買う', status: 'todo', dueDate: '2026-11-20' }` | `<li data-id="1" data-status="todo"><span class="title">牛乳を買う</span> <small>締め切り: 2026-11-20</small></li>` |
| `{ id: 2, title: '<b>太字</b>', status: 'done', dueDate: null }` | `<li data-id="2" data-status="done" class="done"><span class="title">&lt;b&gt;太字&lt;/b&gt;</span></li>` |

- 考えなくてよいこと: 属性の順番（テストは属性ごとに見ます）、`<span>` と `<small>` の間の空白の有無。
- 書く前は、5個のテストがすべて失敗します。

```sh
$ npx vitest run task-item.test.js
      Tests  5 passed (5)
```

ヒント1（使うもの）: 本文2.1節の表（`createElement`・`textContent`・`append`・`dataset`・`className`・`classList.add`）。

ヒント2（手順）:

1. `<li>` を作り、`li.dataset.id = String(task.id)` と `li.dataset.status = task.status` を付ける
2. `task.status === 'done'` なら `li.classList.add('done')`
3. `<span>` を作り、`className` を `'title'` に、`textContent` を題名にして、`li.append(span)`
4. `task.dueDate !== null` なら `<small>` を作って文を入れ、`li.append(' ', small)`
5. `li` を返す

ヒント3（骨組み）:

```js
export function renderTask(task) {
  const li = document.createElement('li');
  li.dataset.id = /* ? */;
  li.dataset.status = task.status;
  if (/* ? */) li.classList.add('done');
  const title = document.createElement('span');
  title.className = 'title';
  title./* ? */ = task.title;
  li.append(title);
  if (task.dueDate !== null) {
    const small = document.createElement('small');
    small.textContent = `締め切り: ${/* ? */}`;
    li.append(' ', small);
  }
  return li;
}
```

### 問題2 一覧を作り直す・数える

**目的**: 一覧の `<ul>` を、渡された配列で作り直す関数と、状態ごとの数を数える関数を作ります。データが変わるたびに「全部作り直す」やり方です。

**作るもの**: [task-list.js](task-list.js) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `renderList(ul, tasks)` | 関数 | `ul` の中を `tasks` の `<li>` だけにし、作った数を返す | する |
| `countByStatus(tasks)` | 関数 | 状態ごとの数のオブジェクトを返す（無い状態も 0） | する |

[task-list.js](task-list.js) の2つの関数を書いてください（本文2・4節）。

- `renderList(ul, tasks)`: `ul` の中身を、タスクごとの `<li>`（中身は題名の文字、`data-id` 付き）で**置き換え**、出した数を返します。`tasks` が空なら、`<li class="empty">タスクはありません</li>` を1つだけ入れて、`0` を返します。
- `countByStatus(tasks)`: `{ todo: 2, doing: 0, done: 1 }` のような、状態ごとの数を返します。1つも無い状態も `0` で入れます。

例:

| 呼び出し | 結果 |
| --- | --- |
| `renderList(ul, [{ id: 1, title: 'A' }, { id: 2, title: 'B' }])` | `ul` の中が `<li data-id="1">A</li><li data-id="2">B</li>` だけになり、`2` を返す |
| `renderList(ul, [])` | `ul` の中が `<li class="empty">タスクはありません</li>` だけになり、`0` を返す |
| `countByStatus([{ status: 'todo' }, { status: 'done' }, { status: 'todo' }])` | `{ todo: 2, doing: 0, done: 1 }` |

- 考えなくてよいこと: `todo`・`doing`・`done` 以外の状態（来ません）。
- 書く前は、4個のテストがすべて失敗します。

```sh
$ npx vitest run task-list.test.js
      Tests  4 passed (4)
```

ヒント1（使うもの）: 本文2.1節の `replaceChildren(...要素)` と `map`、`for … of`。

ヒント2（手順）:

1. `renderList`: `tasks.length === 0` なら、`<li class="empty">` を1つ作って `ul.replaceChildren(li)` し、`0` を返す
2. そうでなければ、`tasks.map` で `<li>`（`data-id` と題名）の配列を作り、`ul.replaceChildren(...配列)` して `tasks.length` を返す
3. `countByStatus`: `{ todo: 0, doing: 0, done: 0 }` から始め、`for (const t of tasks)` で `counts[t.status] += 1`

ヒント3（骨組み）:

```js
export function renderList(ul, tasks) {
  if (tasks.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'タスクはありません';
    ul.replaceChildren(li);
    return 0;
  }
  ul.replaceChildren(...tasks.map((task) => {
    const li = document.createElement('li');
    /* ? data-id と題名 */
    return li;
  }));
  return /* ? */;
}

export function countByStatus(tasks) {
  const counts = { todo: 0, doing: 0, done: 0 };
  for (const t of tasks) /* ? */;
  return counts;
}
```

### 問題3 API を呼ぶ関数

**目的**: API を呼ぶ部品を1か所にまとめます。失敗の応答（problem+json）を `ApiError` にして投げるので、画面の側は `try` / `catch` で受け取れます。

**作るもの**: [api.js](api.js) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `class ApiError` | クラス | 失敗の応答の状態コードと problem+json の中身を持つエラー | する |
| `createApi(base, fetchFn = fetch)` | 関数 | `list`・`create`・`update`・`remove` のメソッドを持つオブジェクトを返す | する |
| `request(path, options = {})` | 関数 | `createApi` の中で、`fetchFn` を呼び、失敗なら `ApiError` を投げ、204 なら `null`、それ以外は JSON を返す。どのメソッドも使うのでまとめる | しない（関数の中に書く） |
| `json(method, body, headers = {})` | 関数 | `createApi` の中で、JSON の本文を送る `fetch` のオプションを作る（`create` と `update` で使う） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `new ApiError(status, problem)` | 状態コード、本文のオブジェクト | `Error` を継ぐクラス（`status`・`problem`・`message`） | — |
| `createApi(base, fetchFn)` | オリジンの文字列、`fetch` の代わり | `{ list, create, update, remove }`（**Promise ではない**） | 投げない |
| `api.list()`・`create`・`update`・`remove` | 上の表 | どれも **Promise**（`await` すると、上の表の「返すもの」） | 2xx でなければ、Promise が失敗する（reject。`ApiError`） |
| `request(path, options)` | パス、`fetch` のオプション | **Promise**（JSON の値か、204 なら `null`） | 2xx でなければ `ApiError` で失敗する |
| `json(method, body, headers)` | メソッド、送る値、足すヘッダ | `{ method, headers, body }` のオブジェクト（Promise ではない） | — |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `const res = await fetchFn(url, options)`・`res.ok`・`res.status` | 本文3節 | 送る・2xx か・状態コード |
| `await res.json()` | 本文3節 | 本文を JSON として読む **Promise**。読めなければ失敗する |
| `await res.json().catch(() => ({}))` | 第12章 | 失敗したら `{}` にする（`try`/`catch` でもよい） |
| `class ApiError extends Error { constructor(status, problem) { super(文); this.status = status; … } }` | 第11章 4節 | エラーのクラス |
| `` problem.detail ?? problem.title ?? `HTTP ${status}` `` | 第11章 | 有るものを順に使う |
| `{ 'Content-Type': 'application/json', ...headers }` | 第11章 | ヘッダを足す |


[api.js](api.js) の `createApi(base, fetchFn)` と `ApiError` を書いてください（本文3・5・6節）。`fetchFn` は、ふつうはブラウザの `fetch` で、テストでは偽物が渡されます。

| メソッド | 送るもの | 返すもの |
| --- | --- | --- |
| `list()` | `GET base + '/api/tasks?limit=100'` | 応答の `items` |
| `create(input)` | `POST base + '/api/tasks'`、`Content-Type: application/json`、本文は `JSON.stringify(input)` | 作られたタスク |
| `update(task, changes)` | `PATCH base + '/api/tasks/' + id`、`If-Match: "version"`、本文は `changes` の JSON | 変えた後のタスク |
| `remove(task)` | `DELETE`、`If-Match: "version"` | なし（204） |

- 応答が 2xx でなければ、`ApiError` を投げます。`err.status` はステータス、`err.problem` は本文の JSON（読めなければ `{}`）、`err.message` は `problem.detail`、無ければ `problem.title`、それも無ければ `HTTP 404` のような文です。
- `headers` は、`{ 'Content-Type': 'application/json', 'If-Match': '"4"' }` のような、ふつうのオブジェクトで渡してください（テストは `options.headers['If-Match']` を見ます）。

`ApiError` の例:

| 応答 | `err.status` | `err.message` | `err.problem` |
| --- | --- | --- | --- |
| 412、`{ "title": "Precondition Failed", "detail": "版が違います" }` | `412` | `'版が違います'` | 本文のオブジェクト |
| 404、`{ "title": "Not Found" }` | `404` | `'Not Found'` | 本文のオブジェクト |
| 500、本文が空（JSON でない） | `500` | `'HTTP 500'` | `{}` |

- `remove` の戻り値は `undefined` か `null` のどちらでもかまいません。
- 考えなくてよいこと: つながらないときの `TypeError`（そのまま投げてよい）、`list` の2ページ目。
- 書く前は、6個のテストがすべて失敗します。

```sh
$ npx vitest run api.test.js
      Tests  6 passed (6)
```

ヒント1（使うもの）: 本文3.1節の `request` 関数と `ApiError`、表の `res.ok`・`res.json().catch(() => ({}))`・`JSON.stringify`、6.1節の `If-Match`。

ヒント2（手順）:

1. `ApiError` は、本文3.1節のクラスに `export` を付けたもの（`this.status`・`this.problem`）
2. `createApi` の中に `request(path, options)` を書く。本文との違いは、`fetch` の代わりに `fetchFn`、`API` の代わりに `base` を使うことだけ
3. `list` は `request('/api/tasks?limit=100')` の `items` を返す
4. `create`・`update` は `method`・`headers`・`body` を持つ `options` を渡す。`update` の `headers` に、版を `"` で囲んだ文字列（版が 4 なら `"4"`）を `If-Match` として足す
5. `remove` は `method: 'DELETE'` と `If-Match` だけ（本文は無し）

ヒント3（骨組み）:

```js
export class ApiError extends Error {
  constructor(status, problem) {
    super(/* ? detail、無ければ title、無ければ `HTTP ${status}` */);
    this.status = status;
    this.problem = problem;
  }
}

export function createApi(base, fetchFn = fetch) {
  async function request(path, options = {}) {
    const res = await fetchFn(base + path, options);
    if (!res.ok) {
      const problem = await res.json().catch(() => ({}));
      throw new ApiError(/* ? */);
    }
    return res.status === 204 ? null : res.json();
  }
  return {
    async list() { const page = await request('/api/tasks?limit=100'); return /* ? */; },
    create(input) {
      return request('/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: /* ? */ });
    },
    update(task, changes) { /* ? PATCH と If-Match */ },
    async remove(task) { /* ? DELETE と If-Match */ },
  };
}
```

### 問題4 予想して確かめる（調べる問題）

**目的**: ブラウザの中で何が起きているかを、動かす前に予想します。

**作るもの**: predict.md の6つの予想と、確かめた結果

[predict.md](predict.md) の6つの問いについて、**先に予想を書いてから**、本文の `app.html` をブラウザと DevTools で動かして確かめてください。テストはありません。答えと説明は [../solutions/README.md](../solutions/README.md) にあります。

---

## 応用

### 問題5 フォームを読んで確かめる

**目的**: フォームの値を読み、送る前に画面で確かめます。間違いは項目の横に出します。

**作るもの**: [form.js](form.js) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `readTaskForm(form)` | 関数 | `{ values, errors }` を返す（締め切りが空なら `dueDate: null`） | する |
| `showErrors(form, errors)` | 関数 | 項目の横にエラーの文を出し（無ければ消し）、エラーがあれば `true` を返す | する |

[form.js](form.js) の2つの関数を書いてください（本文5節）。API に送る前に画面で確かめると、間違いをすぐに出せます（API でも必ず確かめます。画面の確かめは、利用者のための親切です）。

- `readTaskForm(form)`: `{ values, errors }` を返します。
  - `values.title` は前後の空白を取った題名、`values.dueDate` は日付の文字列（空なら `null`）
  - 題名が空なら `errors.title = '題名を入れてください'`、101 文字以上なら `'題名は 100 文字までです'`
  - 日付が空でなく、`YYYY-MM-DD` の形でなければ `errors.dueDate = '日付は YYYY-MM-DD です'`
- `showErrors(form, errors)`: フォームの中の `data-error-for="title"` のような要素に、その名前の間違いの文を入れます。間違いの無い項目の要素は、空にします。間違いが1つでもあれば `true` を返します。

例（フォームの入力 → `readTaskForm` の戻り値）:

| `title` の入力 | `dueDate` の入力 | 戻り値 |
| --- | --- | --- |
| `'  洗濯  '` | `'2026-11-20'` | `{ values: { title: '洗濯', dueDate: '2026-11-20' }, errors: {} }` |
| `'洗濯'` | `''` | `{ values: { title: '洗濯', dueDate: null }, errors: {} }` |
| `'   '` | `''` | `errors` は `{ title: '題名を入れてください' }` |
| `'あ'` を 101 個 | `''` | `errors` は `{ title: '題名は 100 文字までです' }` |
| `'洗濯'` | `'11/20'` | `errors` は `{ dueDate: '日付は YYYY-MM-DD です' }` |

- 「YYYY-MM-DD の形」は、`/^\d{4}-\d{2}-\d{2}$/` に合うこととします（第3部 第11章 10節の正規表現）。`2026-13-45` のような、ありえない日付は考えなくてかまいません（API が断ります）。
- 書く前は、5個のテストがすべて失敗します。

```sh
$ npx vitest run form.test.js
      Tests  5 passed (5)
```

ヒント1（使うもの）: 本文5.1節の `new FormData(form)` と `data.get('title')`、2.1節の表の `querySelectorAll`・`dataset.errorFor`、第3部 第11章の `trim()` と正規表現の `test`。

ヒント2（手順）:

1. `readTaskForm`: `data.get('title')` を `String(…)` にして `trim()`、`data.get('dueDate')` も `String(…)` にする
2. 題名が空なら `errors.title = '題名を入れてください'`、そうでなく 100 文字より長ければ `'題名は 100 文字までです'`
3. 日付が `''` でなく、`/^\d{4}-\d{2}-\d{2}$/.test(due)` が `false` なら `errors.dueDate`
4. `values.dueDate` は、日付が `''` なら `null`
5. `showErrors`: `form.querySelectorAll('[data-error-for]')` を回し、`el.textContent = errors[el.dataset.errorFor] ?? ''`。最後に `Object.keys(errors).length > 0` を返す

ヒント3（骨組み）:

```js
export function readTaskForm(form) {
  const data = new FormData(form);
  const title = String(data.get('title') ?? '').trim();
  const due = String(data.get('dueDate') ?? '');
  const errors = {};
  if (title.length === 0) errors.title = '題名を入れてください';
  else if (/* ? */) errors.title = '題名は 100 文字までです';
  if (due !== '' && /* ? */) errors.dueDate = '日付は YYYY-MM-DD です';
  return { values: { title, dueDate: /* ? */ }, errors };
}

export function showErrors(form, errors) {
  for (const el of form.querySelectorAll('[data-error-for]')) {
    el.textContent = /* ? */;
  }
  return /* ? */;
}
```

### 問題6 3つの状態を画面にする

**目的**: 「読み込み中・失敗・成功」の3つの状態を、1つの関数で画面にします。

**作るもの**: [view.js](view.js) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `renderView(root, state, { onRetry = () => {} } = {})` | 関数 | `root` の中身を `state` に合わせて置き換える（知らない状態なら投げる） | する |

[view.js](view.js) の `renderView(root, state, { onRetry })` を書いてください（本文4節）。`root` の中身を、`state` に合わせて置き換えます。

| `state.status` | `root` の中身 |
| --- | --- |
| `'loading'` | `<p class="loading">読み込み中…</p>` だけ |
| `'error'` | `<p class="error">読み込めませんでした: （state.message）</p>` と `<button>もう一度</button>`。ボタンを押すと `onRetry()` |
| `'success'` | `<ul>` に、`state.tasks` の題名を文字として入れた `<li>` |
| それ以外 | `Error` を投げる |

- 毎回、`root` の中身を**置き換え**ます（前の状態の要素を残さない）。
- `onRetry` は、ボタンを押したときだけ呼びます（描いたときには呼ばない）。
- 書く前は、4個のテストのうち3個が失敗します（「知らない状態は Error を投げる」は、`まだ書いていません` のエラーでも通ってしまうため）。

```sh
$ npx vitest run view.test.js
      Tests  4 passed (4)
```

ヒント1（使うもの）: 本文4.1節の `render` と、表の `switch`、2.1節の `createElement`・`className`・`replaceChildren`、5.1節の `addEventListener`。

ヒント2（手順）:

1. `switch (state.status)` で4つに分ける
2. `'loading'`: `<p class="loading">` を作って `root.replaceChildren(p)`
3. `'error'`: `<p class="error">` と `<button>` を作り、ボタンに `addEventListener('click', () => onRetry())`、`root.replaceChildren(p, button)`
4. `'success'`: `<ul>` を作り、`state.tasks` を回して `<li>` を `ul.append`、`root.replaceChildren(ul)`
5. `default:` で `throw new Error(…)`

ヒント3（骨組み）:

```js
export function renderView(root, state, { onRetry = () => {} } = {}) {
  switch (state.status) {
    case 'loading': {
      const p = document.createElement('p');
      p.className = 'loading';
      p.textContent = '読み込み中…';
      root.replaceChildren(p);
      return;
    }
    case 'error': {
      /* ? <p class="error"> と「もう一度」のボタン */
      return;
    }
    case 'success': {
      /* ? <ul> と <li> */
      return;
    }
    default:
      throw new Error(`知らない状態です: ${state.status}`);
  }
}
```

### 問題7 状態を1か所に置く `createStore`

**目的**: 状態を1か所に置き、変わったら知らせる小さな入れ物を作ります。第42章の `useReducer`・第44章の状態の置き場所の考え方の元になります。

**作るもの**: [store.js](store.js) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createStore(initial)` | 関数 | `getState`・`setState`・`subscribe` を持つオブジェクトを返す | する |

[store.js](store.js) の `createStore(initial)` を書いてください（本文4・8節）。本文の `let state` と `setState` を、どの画面でも使えるように部品にしたものです。

| メソッド | すること |
| --- | --- |
| `getState()` | 今の状態を返す |
| `setState(patch)` | `patch` はオブジェクトか、「今の状態を受け取ってオブジェクトを返す関数」。`{ ...今, ...patch }` の**新しい**オブジェクトにし、登録された関数を全部呼ぶ。ただし、`patch` のどの項目も今と同じ（`Object.is`）なら、何もしない |
| `subscribe(listener)` | 変わったら `listener(新しい状態)` を呼ぶように登録する。登録をやめる関数を返す |

例（`const store = createStore({ count: 0, name: 'a' })` から）:

| 呼び出し | `getState()` | 登録された関数 |
| --- | --- | --- |
| `store.setState({ count: 1 })` | `{ count: 1, name: 'a' }`（前とは別のオブジェクト） | `{ count: 1, name: 'a' }` で呼ばれる |
| `store.setState((s) => ({ count: s.count + 1 }))` | `{ count: 2, name: 'a' }` | 呼ばれる |
| `store.setState({ name: 'a' })` | 変わらない（同じオブジェクトのまま） | 呼ばれない |
| `const off = store.subscribe(fn); off();` の後で `setState` | 変わる | `fn` は呼ばれない |

- 書く前は、5個のテストがすべて失敗します。

```sh
$ npx vitest run store.test.js
      Tests  5 passed (5)
```

ヒント1（使うもの）: 本文4.1節の `setState` と、表の `typeof`・`Object.is`・`Set`・`Object.keys`、`配列.some`（7.1節の表）。

ヒント2（手順）:

1. `let state = initial;` と `const listeners = new Set();` を、`return` の前に置く（クロージャ。第3部 第11章）
2. `getState` は `state` を返す
3. `setState`: `patch` が関数なら `patch(state)` を呼んで、オブジェクトにする（`p`）
4. `Object.keys(p).some((k) => !Object.is(state[k], p[k]))` が `false` なら、何もせず終わる
5. `state = { ...state, ...p }` にして、`listeners` を全部 `fn(state)` で呼ぶ
6. `subscribe`: `listeners.add(listener)` して、`() => listeners.delete(listener)` を返す

ヒント3（骨組み）:

```js
export function createStore(initial) {
  let state = initial;
  const listeners = new Set();
  return {
    getState: () => state,
    setState(patch) {
      const p = typeof patch === 'function' ? /* ? */ : patch;
      const changed = Object.keys(p).some((k) => /* ? */);
      if (!changed) return;
      state = /* ? */;
      for (const fn of listeners) fn(state);
    },
    subscribe(listener) {
      listeners.add(listener);
      return /* ? */;
    },
  };
}
```

---

## 発展

### 問題8 SSE のイベントを一覧に当てる

**目的**: サーバから届く SSE のイベントで一覧を新しくします。ほかの画面での変更が、読み直さずに映ります。

**作るもの**: [live.js](live.js) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `applyEvent(tasks, type, task)` | 関数 | イベントの種類ごとに、当てた新しい配列を返す（元の配列は変えない） | する |
| `connectLive(url, store, { reload, EventSourceImpl = EventSource })` | 関数 | SSE につなぎ、イベントを `store` の `tasks` に当てる。やめる関数を返す | する |

[live.js](live.js) の2つの関数を書いてください（本文7節）。

- `applyEvent(tasks, type, task)`: **新しい配列**を返します（元の配列は変えない）。
  - `'task.created'`: 後ろに足す。同じ id がもうあれば、足さずに置き換える（同じ知らせが2回届いても、1つ）
  - `'task.updated'`: 同じ id のものを置き換える。ただし、届いた `task.version` が今のもの以下なら、古い知らせなので無視する
  - `'task.deleted'`: 同じ id のものを外す
  - それ以外: 受け取った `tasks` をそのまま返す
- `connectLive(url, store, { reload, EventSourceImpl })`: `new EventSourceImpl(url)` でつなぎ、3つのイベントが来たら `store.setState((s) => ({ tasks: applyEvent(s.tasks, type, task) }))`、`reset` が来たら `reload()` を呼びます。やめる関数（中で `close()`）を返します。

`applyEvent` の例（`tasks` は `[{ id: 1, version: 2, title: 'A' }]`）:

| `type` | `task` | 戻り値 |
| --- | --- | --- |
| `'task.created'` | `{ id: 2, version: 1, title: 'B' }` | `[A（id 1）, B（id 2）]` |
| `'task.created'` | `{ id: 1, version: 2, title: 'A' }` | `[A]`（同じ id なので足さない） |
| `'task.updated'` | `{ id: 1, version: 3, title: 'A2' }` | `[A2]` |
| `'task.updated'` | `{ id: 1, version: 2, title: '古い' }` | `[A]`（版が今と同じなので無視） |
| `'task.deleted'` | `{ id: 1, version: 2 }` | `[]` |
| `'ping'` | なんでも | 受け取った `tasks` そのもの |

- `e.data` は JSON の文字列です。`JSON.parse(e.data)` でタスクにします。
- 書く前は、5個のテストがすべて失敗します。`--test-name-pattern` の代わりに、Vitest では `-t` で名前を絞れます。`npx vitest run live.test.js -t '^(created|updated|deleted|元)'` で `applyEvent` の4個だけ、`-t 'connectLive'` で残りの1個を確かめられます。

```sh
$ npx vitest run live.test.js
      Tests  5 passed (5)
```

ヒント1（使うもの）: 本文7.1節のコードと表（`addEventListener`・`JSON.parse(e.data)`・`some`・`map`・`filter`・`[...配列, task]`）、練習問題7の `setState(関数)`。

ヒント2（手順）:

1. `applyEvent` を `switch (type)` で4つに分ける
2. `'task.created'`: `tasks.some((t) => t.id === task.id)` なら `map` で置き換え、そうでなければ `[...tasks, task]`
3. `'task.updated'`: `map` で、`t.id === task.id && task.version > t.version` のときだけ `task` に替える
4. `'task.deleted'`: `filter` で `t.id !== task.id` だけ残す。`default:` は `tasks` をそのまま返す
5. `connectLive`: `const es = new EventSourceImpl(url)`。`['task.created', 'task.updated', 'task.deleted']` を `for … of` で回して、それぞれ `es.addEventListener(type, …)` を付ける
6. `es.addEventListener('reset', () => reload())` を付け、`() => es.close()` を返す

ヒント3（骨組み）:

```js
export function applyEvent(tasks, type, task) {
  switch (type) {
    case 'task.created':
      return tasks.some((t) => t.id === task.id) ? /* ? */ : [...tasks, task];
    case 'task.updated':
      return tasks.map((t) => (/* ? */ ? task : t));
    case 'task.deleted':
      return /* ? */;
    default:
      return tasks;
  }
}

export function connectLive(url, store, { reload, EventSourceImpl = EventSource }) {
  const es = new EventSourceImpl(url);
  for (const type of ['task.created', 'task.updated', 'task.deleted']) {
    es.addEventListener(type, (e) => {
      const task = JSON.parse(e.data);
      store.setState((s) => ({ tasks: /* ? */ }));
    });
  }
  /* ? reset */
  return () => es.close();
}
```

