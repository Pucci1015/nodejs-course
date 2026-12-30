# 第8部の成果物 タスク管理アプリの画面（React + TypeScript）

第7部で、タスク管理 API（`~/dev/task-api`）を TypeScript にしました。第8部のまとめとして、**この API を使う画面を、React と TypeScript で作ります**。

第39〜46章で学んだことを組み合わせます。Vite とプロキシ（第40章）、コンポーネントと state（第41・42章）、TanStack Query・フォーム・412・SSE（第43章）、ルーティングと URL の条件（第44章）、CSS とアクセシビリティ（第45章）、日付の表示（第46章）です。完成例のテスト（19 個）が通り、`npm run check`（`tsc` と ESLint とテスト）がエラー 0 で終われば完成です。

| 項目 | 内容 |
| --- | --- |
| 所要時間の目安 | 2〜3時間（0節の「短く進める」。全部を自分で作ると 8〜12時間） |
| 前提 | 第7部の成果物（`~/dev/task-api` のブランチ `part07-typescript`）、第39〜46章 |
| 作るもの | `~/dev/task-api/web/`。`npm run dev` で `http://localhost:5173/` に開く画面。`/api` は、第7部の API（`127.0.0.1:9490`）に中継する |
| 確かめ方 | `npm run check`。テストは完成例の [solutions/test/app.test.tsx](solutions/test/app.test.tsx)（19 個） |

| フォルダ | 中身 |
| --- | --- |
| [starter/](starter/) | ひな形。完成例のうち、0節で自分で書く3つの部品だけを空にしたもの |
| [solutions/](solutions/) | 完成例（`task-web` パッケージ）。偽の API で画面全体を確かめるテスト付き |

> **読み方**
> - 作業は、第7部で作った `~/dev/task-api` の中に `web/` というフォルダを作って行います。API と画面を、1つのリポジトリで管理します（1節）。
> - テストは、本物の API を使いません。`fetch` を偽の API（`solutions/test/fake-api.ts`）に置きかえて、画面だけを確かめます。だから、テストのときは PostgreSQL も API も要りません。
> - 画面を目で確かめるとき（4.2節）だけ、第7部の API を動かします。
> - テストは、ボタンや入力欄を**画面に出ている名前**で探します（第45章 5.3節）。2.1節の表の名前を、そのとおりに付けてください。
> - 一度に全部を書かず、3.2節の順番で、1つのページができるたびに `npm run dev` で開いて確かめてください。

## この成果物で身につくことを、後でどこで使うか

| 身につくこと | 後で使う場面 |
| --- | --- |
| API の応答を Zod で確かめ、型の付いた関数にまとめる | 第9部（Next.js のサーバ側からも、同じように API を呼ぶ） |
| 一覧・詳しい画面・作る・直す・消すの画面を、URL で分ける | 第9部（Next.js では、フォルダの形が URL になる） |
| 412・409・422 を、利用者に分かる言葉にする | 第10部（ログインが切れた 401 も、同じように画面で扱う） |
| 画面全体のテストを、偽の API で書く | 第11部（テストの層を分ける。E2E のテストでは本物の API を使う） |
| `npm run build` で、配るファイルを作る | 第12部（ビルドした画面を、API と一緒にデプロイする） |

---

## 0. 短く進める（ひな形を使う）

早く次の部に進みたい人は、この節だけで終わりにしてかまいません。完成例の画面を `web/` にコピーし、**一覧の1行・一覧のページ・新しいタスクのページの3つの部品**だけを自分で書きます。API を呼ぶ関数と TanStack Query のフック（`src/api/`）、ルート、枠、フォーム（`TaskForm`）、1つのタスクのページ、知らせる部品は、完成したものを使います。1〜7節は、全部を自分で作りたい人のための詳しい説明です（仕様を調べるときに見ます）。

### 0.1 ひな形を用意する

```sh
$ cd ~/dev/task-api
$ git status                                                   # 書きかけが無いこと（nothing to commit）を確かめる
$ git switch part07-typescript                                 # 第7部のブランチから
$ git switch -c part08-web
$ mkdir web && cd web
$ cp -R ~/dev/part08/project-task-web/solutions/. .            # 画面の完成例をコピー
$ cp -R ~/dev/part08/project-task-web/starter/files/. .        # 書く3つの部品を空にしたファイルで上書き
$ npm ci
$ cd .. && git add -A && git commit -m "第8部のひな形" && cd web
$ npx vitest run                                               # 書く前は 19 個のうち 13 個が失敗する
```

- `cp -R 元/. 先` は、「元」のフォルダの**中身**（`.gitignore` も）を「先」にコピーし、同じ名前のファイルを上書きします
- 空にした部品は、`// ここを書く（短く進める ①…）` の後に `throw new Error('まだ書いていません')` だけが書いてあります。この行を消して、`return ( … )` の JSX を書きます。ファイルの上の `import` は、使うものがもう書いてあります
- テストは偽の API を使うので、PostgreSQL も API も要りません。目で確かめるときだけ、1.3節のとおり API を動かして `npm run dev` で開きます

### 0.2 書く3つの部品

**目的**: タスクの画面の、一覧の1行・一覧のページ・新しいタスクのページの3つの部品を書きます。データの読み込み（TanStack Query）の3つの状態と、作った後に移る流れを、もうある部品（`FilterBar`・`TaskForm` など）を組み合わせて作るのが目的です。

**作るもの**: 下の表の3個です（種類はどれもコンポーネントで、`export` する）。どれも、ひな形のファイルに名前・引数・`export` がもう書いてあり、中身だけを書きます。新しい関数やファイルを足す必要はありません。 模範解答の `NewTaskPage` は、`TaskForm` に渡す `onSubmit` をその場のアロー関数で書いています。

| | ファイル | 部品 | すること | 仕様とヒント | 確かめるテスト |
| --- | --- | --- | --- | --- | --- |
| ① | `src/components/TaskItem.tsx` | `TaskItem({ task, today, onToggle })` | 一覧の1行の `<li>`。チェックボックス「完了（題名）」、題名のリンク（`/tasks/:id`）、状態、締め切りまでの日数（`dueInfo`。終わったタスクには出さない） | 2.1節の表の `/` の行、2.2節 | ②まで書いてから |
| ② | `src/pages/TaskListPage.tsx` | `TaskListPage()` | 見出し「タスク一覧」、新しいタスクへのリンク、`FilterBar`、読み込み中・失敗（「もう一度読む」）・0件（「タスクはありません」）・`TaskItem` の並び、「もっと読む」 | 2.2節、3.3節、3.9節の段階2・3 | `npx vitest run -t '^一覧'`（8個） |
| ③ | `src/pages/NewTaskPage.tsx` | `NewTaskPage()` | 見出し「新しいタスク」と、`TaskForm`（ボタン「作る」）。作れたら知らせて `/tasks/:id` へ移る。冪等キーは、この画面で1つ | 2.3節、3.9節の段階4 | `npx vitest run -t '^新しいタスク'`（3個） |

**使うもの（思い出す）**（どれも、もうあるファイルにあります。3つの部品は、どれも **Promise ではない** ふつうのコンポーネントです）:

| 名前 | どこ | 呼ぶと返すもの |
| --- | --- | --- |
| `const [filters, setFilters] = useFilters()` | `src/useFilters.ts` | URL の条件 `{ status, sort, q, … }` と、それを変える関数（`FilterBar` の `filters`・`onChange` にそのまま渡す） |
| `const list = useTaskList(filters)` | `src/api/queries.ts` | `useInfiniteQuery` の戻り値。`list.data?.pages`（ページの配列。各ページの `items` がタスクの配列）、`list.isPending`・`list.isError`・`list.error`・`list.isFetching`、`list.refetch()`・`list.fetchNextPage()`（どちらも **Promise** を返すので、ボタンでは `() => void list.refetch()`）、`list.hasNextPage`・`list.isFetchingNextPage` |
| `const toggle = useToggleDone()` | 同上 | `toggle.mutate(task, { onSuccess: (updated) => … })` で完了・未着手を切り替える。`toggle.isError`・`toggle.error` |
| `const create = useCreateTask()` | 同上 | `await create.mutateAsync({ input, key })` は **Promise**（`await` すると作ったタスク。失敗すると `ApiError` で失敗し、`TaskForm` が項目の横に出す） |
| `const announce = useAnnounce()` | `src/components/Announcer.tsx` | `announce('文')` で、画面の読み上げの場所に知らせる |
| `const navigate = useNavigate()` | 第44章 | `await navigate('/tasks/7')`（Promise を返すので `await` するか `void` を付ける） |
| `<TaskForm submitLabel="作る" onSubmit={async (input) => { … }} />` | `src/components/TaskForm.tsx` | `onSubmit` は **Promise** を返す関数にする。失敗したら `TaskForm` が知らせる |
| `todayIn('Asia/Tokyo')`・`dueInfo(task.dueDate, today)` | `src/lib/dates.ts` | 今日の `'YYYY-MM-DD'`・`{ label, overdue }` か `null` |
| `errorMessage(err)` | `src/lib/errors.ts` | エラーを、画面に出す文にする |
| `(list.data?.pages ?? []).flatMap((p) => p.items).filter((t) => t.title.toLowerCase().includes(q))` | 第11章 | ページをつなぎ、題名で絞る（`q` は `filters.q.trim().toLowerCase()`） |

②で知らせる文は、切り替えたら `「題名」を完了にしました` か `「題名」を未着手に戻しました`、③で作ったら `「題名」を作りました` です（2.2・2.3節）。切り替えが失敗したら、`toggle.error` の `errorMessage` を `<p role="alert">` で一覧の上に出します。

ヒント1（使うもの）: JSX・props・`map` と `key`・出し分け（第41章）、`useState` の初めの値を関数で（第42章）、`useTaskList`・`useToggleDone`・`useCreateTask`（`src/api/queries.ts`。中身は第43章 3・4節と 3.3節）、`useFilters`（`src/useFilters.ts`）、`useAnnounce`（`src/components/Announcer.tsx`）、`useNavigate`・`Link`（第44章）、`PageTitle`（見出しの部品）、`dueInfo`・`todayIn`（`src/lib/dates.ts`）、`errorMessage`（`src/lib/errors.ts`）、`STATUS_LABELS`（`src/api/schemas.ts`）。

ヒント2（手順）: ②は「`useFilters()` → `useTaskList(filters)` → 読み込んだページを `flatMap` でつなぎ、題名で `filter` → `list.isPending`・`list.isError`・0件・並び、の順に出し分け → `list.hasNextPage` なら「もっと読む」」。③は「`useCreateTask()` と `useState(() => crypto.randomUUID())` の冪等キー → `TaskForm` の `onSubmit` で `create.mutateAsync({ input, key })` → `announce(…)` → `navigate(…)`」。名前（「完了（題名）」など）は、テストが探す名前なので、2.1節の表のとおりに書きます。

ヒント3（骨組み）:

```tsx
// ① src/components/TaskItem.tsx
export function TaskItem({ task, today, onToggle }: Props): ReactNode {
  const due = task.status === 'done' ? null : dueInfo(task.dueDate, today);
  return (
    <li className={styles.item}>
      <input type="checkbox" checked={/* ? */} onChange={() => onToggle(task)} aria-label={`完了（${task.title}）`} />
      <Link to={/* ? */}>{task.title}</Link>
      <span className={styles.meta}>{STATUS_LABELS[task.status]}</span>
      {due && <span className={styles.meta}>{due.label}</span>}
    </li>
  );
}

// ③ src/pages/NewTaskPage.tsx
export function NewTaskPage(): ReactNode {
  const create = useCreateTask();
  const navigate = useNavigate();
  const announce = useAnnounce();
  const [key] = useState(() => crypto.randomUUID());
  return (
    <>
      <PageTitle>新しいタスク</PageTitle>
      <TaskForm
        submitLabel="作る"
        onSubmit={async (input) => {
          const task = await create.mutateAsync(/* ? */);
          announce(`「${task.title}」を作りました`);
          await navigate(/* ? */);
        }}
      />
    </>
  );
}
```

### 0.3 確かめる

```sh
$ npm run check                                    # tsc → ESLint → 19 個のテスト。エラー 0 で終われば完成
$ cd .. && git add -A && git commit -m "一覧と作るページを書いた"
```

書けたら、[solutions/src/components/TaskItem.tsx](solutions/src/components/TaskItem.tsx)・[solutions/src/pages/TaskListPage.tsx](solutions/src/pages/TaskListPage.tsx)・[solutions/src/pages/NewTaskPage.tsx](solutions/src/pages/NewTaskPage.tsx) と見比べます。目で確かめるときは、1.3節で API を動かしてから `npm run dev` で `http://localhost:5173/` を開きます。

## 1. 準備

### 1.1 ブランチを作る

第7部の完成した形を残しておくため、新しいブランチで作業します（第1部 第3章）。

```sh
$ cd ~/dev/task-api
$ git status                         # 書きかけが無いこと（nothing to commit）を確かめる
$ git switch part07-typescript       # 第7部のブランチに移る（main に入れたなら git switch main）
$ git switch -c part08-web           # 新しいブランチを作って、そこに移る
```

### 1.2 web フォルダと、設定のファイル

画面のパッケージは、API とは別の `package.json` を持ちます。API は Node.js で動き、画面はブラウザで動くので、要るパッケージも `tsconfig.json` の設定（第40章 6節）も違うからです。

設定のファイルは、完成例からコピーします。`P=~/dev/part08` としておくと、短く書けます。

```sh
$ mkdir web
$ cd web
$ P=~/dev/part08/project-task-web/solutions
$ cp $P/package.json $P/package-lock.json $P/tsconfig.json $P/eslint.config.js $P/vite.config.ts $P/index.html $P/.gitignore .
$ npm ci
```

- `mkdir web` は、`web` というフォルダを作るコマンドです。
- `npm ci` は、`package-lock.json` に書かれたとおりの版を入れるコマンドです（第3部 第14章）。版は、第8部の章で使ったものと同じです。

コピーしたファイルの中身は、次のとおりです。どれも、章で書いたものと同じ形です。

| ファイル | 中身 |
| --- | --- |
| `package.json` | `scripts` に `dev`・`build`・`preview`・`typecheck`・`lint`・`test`・`check`。`check` は、`tsc` → ESLint → テストの順に動かす |
| `tsconfig.json` | 第8部の `tsconfig.base.json` と同じ設定に、`"include": ["src", "test", "vite.config.ts"]` を足したもの |
| `eslint.config.js` | 第42章 3.5節と同じ（Hooks の決まりを見張る） |
| `vite.config.ts` | `/api` を `127.0.0.1:9490`（第7部の API）に中継する（第40章 5節）。`API_TARGET=… npm run dev` で、中継先を変えられる |
| `index.html` | `<div id="root">` と、`/src/main.tsx` を読む `<script>` |
| `.gitignore` | `node_modules/` と `dist/`（ビルドしたもの）をコミットしない |

`src/` と `test/` は、自分で作ります。

```sh
$ mkdir -p src/api src/components src/pages src/lib test
```

- `mkdir -p` は、途中のフォルダもまとめて作るオプションです。

### 1.3 API を動かす

画面を目で確かめるときは、第7部の API を動かしておきます。ターミナルをもう1つ開いて、次を打ちます。

```sh
$ (cd ~/dev/part06 && docker compose up -d --wait)   # PostgreSQL
$ cd ~/dev/task-api
$ npm start                                          # http://127.0.0.1:9490/api/tasks
```

- 止めるときは `Ctrl+C` です。PostgreSQL は `(cd ~/dev/part06 && docker compose stop)` で止めます。
- データベースを使わずに試したいときは、第8部の練習用の API（`~/dev/part08` で `npm run api`。`127.0.0.1:9500`）を使い、画面を `API_TARGET=http://127.0.0.1:9500 npm run dev` で動かします。

---

## 2. 要件

### 2.1 ページと、画面に出す名前

テストは、ここに書いた名前で探します。名前は、`<label>` の文字・ボタンの文字・`aria-label` で付けます（第45章 5.3節・6.1節）。

| URL | ページ | 要るもの（名前） |
| --- | --- | --- |
| どのページにも | 枠 | リンク「本文へ」（`href="#main"`）、`<nav aria-label="メニュー">` の中にリンク「一覧」「新しいタスク」、`<main id="main">`、知らせる場所（`role="status"`） |
| `/` | 一覧 | 見出し（`h1`）「タスク一覧」。`<fieldset>` の `<legend>` が「状態」で、チェックボックス「未着手」「作業中」「完了」。選ぶ欄「並べ方」（選ぶものは「締め切りが近い順」「新しい順」「古い順」「題名順」）。検索の欄「題名で絞り込む」（`type="search"`）。タスクごとに `<li>` で、チェックボックス「完了（題名）」と、題名のリンク（`/tasks/:id` へ）。続きがあればボタン「もっと読む」。1つも無ければ「タスクはありません」 |
| `/tasks/new` | 作る | 見出し「新しいタスク」。入力欄「題名」「締め切り」（`type="date"`）、ボタン「作る」 |
| `/tasks/:id` | 1つのタスク | 見出しはタスクの題名。選ぶ欄「状態」（「未着手」「作業中」「完了」）。入力欄「題名」「締め切り」、ボタン「保存」。ボタン「消す」 |
| ほか（無いタスク・`/tasks/abc` も） | 見つからない | 見出し「ページが見つかりません」 |

### 2.2 一覧

- 第7部の API の `GET /api/tasks` で、20 件ずつ読む。`nextCursor` があれば「もっと読む」で続きを足す（3.3節）
- 状態・並べ方・題名の絞り込みは、URL の検索パラメータに置く（第44章 4節）。`/?status=todo,doing&sort=title&q=牛乳` のように書き、開いたときも URL の条件で出す。知らない値は捨てる
  - 並べ方の既定は「締め切りが近い順」（`dueDate`）。URL には書かないが、API にはいつも `sort` を送る（API の既定は `-createdAt` で、違うので）
  - API に送る順は `status`・`sort`・`limit`・`cursor`（例: `/api/tasks?status=done&sort=title&limit=20`）
  - 題名の絞り込みは、API に無いので、読み込んだものの中から探す。大文字と小文字は区別しない
- 終わっていないタスクには、締め切りまでの日数を出す: 「今日まで」「明日まで」「あと N 日」「N 日過ぎています」。「今日」は日本の日付（第46章 4.3節）
- 「完了（題名）」のチェックで、完了と未着手を切り替える。応答を待たずにチェックを変え（楽観的な更新。第43章 4.2節）、失敗したら戻して、理由を `role="alert"` で出す。成功したら「「題名」を完了にしました」か「「題名」を未着手に戻しました」と知らせる（第45章 7節）

### 2.3 作る

- 送る前に、Zod で確かめる（第43章 5.1節）。題名が空なら送らず、題名の横に「題名を入れてください」と出し、`aria-invalid` と `aria-describedby` でつなぐ（第45章 6.2節）
- 送るときは `Idempotency-Key` に `crypto.randomUUID()` を入れる（2回押しても、タスクは1つ）
- API が 422 を返したら、その項目の横に、API の文を出す（第43章 5.3節。締め切りが過ぎた日付など）
- 作れたら、そのタスクのページに移り、「「題名」を作りました」と知らせる

### 2.4 1つのタスク

- 作った日時・変えた日時（完了していれば完了した日時も）を、日本の時刻で出す
- 「状態」を変えたら、すぐに送る。API が断ったら（409。作業中は3個まで、など）、理由を `role="alert"` で出し、選ぶ欄は元のまま
- 「保存」は、**変わった項目だけ**を送る（締め切りが過ぎたタスクでも、題名だけなら直せるように）
- 変えるときも消すときも、`If-Match` に、読んだときの `version` を入れる。ほかの人が先に変えていたら（412）、「ほかの人が先に変えました」と出し、ボタン「読み直す」で新しい中身にする（第43章 6節）
- 「消す」は、ダイアログ（「「題名」を消しますか」）で確かめてから消す。ダイアログを開いたら、フォーカスは「キャンセル」に置く（第45章 8節）。消したら一覧に戻り、「「題名」を消しました」と知らせる
- 無いタスク（404）・数字でない id は、「ページが見つかりません」

### 2.5 どのページにも

- ほかのタブや人が変えたら、SSE（`/api/events`）で知らせてもらい、読み直す（第43章 7節）
- ページを移ったら、そのページの `h1` にフォーカスを移す（3.6節）
- 色は CSS 変数にまとめ、OS の設定が暗い色なら暗い色にする（第45章 3節）。フォーカスの枠を消さない（第45章 5.4節）

### 2.6 型とコード

- `npm run typecheck`（`tsc`）と `npm run lint`（ESLint）が、エラー 0 で終わる
- `src/` に `any` を書かない。API の応答は、Zod で確かめてから使う
- `src/routes.tsx` が、URL とページの対応表を `export const routes: RouteObject[]` で出す（テストが `createMemoryRouter(routes)` で使う。3.7節）
- 知らせる場所（`AnnouncerProvider`）は、対応表の一番外のページ（枠）の中に置く。テストは、`QueryClientProvider` と `RouterProvider` だけで包むので

---

## 3. 作り方のヒント

### 3.1 ファイルの分け方

```text
web/
├── package.json  tsconfig.json  eslint.config.js  vite.config.ts  index.html
├── src/
│   ├── main.tsx              … 入り口。QueryClient・ルーター・StrictMode
│   ├── routes.tsx            … URL とページの対応表
│   ├── Layout.tsx            … 枠。「本文へ」・メニュー・<main>・知らせる場所・SSE
│   ├── index.css             … 全体の CSS（CSS 変数）
│   ├── filters.ts            … 一覧の条件と、URL の行き来
│   ├── useFilters.ts         … 条件を URL に持つフック
│   ├── api/
│   │   ├── schemas.ts        … Task・Page・フォームの決まり（Zod）
│   │   ├── client.ts         … API を呼ぶ関数と ApiError
│   │   └── queries.ts        … TanStack Query のフック
│   ├── lib/   dates.ts  errors.ts
│   ├── components/  TaskForm.tsx  TaskItem.tsx（+ .module.css）  FilterBar.tsx  ConfirmDialog.tsx  Announcer.tsx  PageTitle.tsx
│   └── pages/  TaskListPage.tsx  NewTaskPage.tsx  TaskDetailPage.tsx  NotFoundPage.tsx  ErrorPage.tsx
└── test/
    ├── fake-api.ts           … 完成例からコピー
    └── app.test.tsx          … 完成例からコピー
```

章の練習問題で書いたものが、そのまま使えます。

| ファイル | 元にするもの |
| --- | --- |
| `api/schemas.ts`・`api/client.ts` | 第43章の `schemas.ts`・`api.ts`。`Task` に `createdAt`・`updatedAt`・`completedAt`・`version` を足す（第7部の `types.ts` と同じ形） |
| `filters.ts`・`useFilters.ts` | 第44章 4節・練習問題1 |
| `components/ConfirmDialog.tsx`・`Announcer.tsx` | 第45章 練習問題6・5 |
| `components/TaskForm.tsx` | 第43章 5.2節と、第45章 6.2節・練習問題3 |
| `lib/dates.ts` | 第46章 練習問題7（`todayIn`・日数の差） |

### 3.2 進める順番

1. `api/schemas.ts` → `api/client.ts`（ここまでは画面が無いので、`npx tsc` で確かめる）
2. `routes.tsx`・`Layout.tsx`・`main.tsx`・`pages/NotFoundPage.tsx` → `npm run dev` で開いて、メニューで移れること
3. `filters.ts` → `api/queries.ts` の一覧 → `pages/TaskListPage.tsx`（まずは1ページ目だけ）
4. 「もっと読む」と、チェックで完了（楽観的な更新）
5. `components/TaskForm.tsx` → `pages/NewTaskPage.tsx`
6. `pages/TaskDetailPage.tsx`（状態 → 保存 → 412 → 消す）
7. SSE・見出しへのフォーカス・CSS
8. `npm run check`（4節）

テストは、最初にコピーしておくと、手順ごとに確かめられます（4.1節の `cp` を先に打つ）。次の3.9節の表のコマンドで、その手順のテストだけを動かします。

### 3.3 「もっと読む」: useInfiniteQuery

第43章の `useQuery` は、1つのキーに1つの応答でした。続きを足していく一覧には、`useInfiniteQuery` を使います。

```ts
export function useTaskList(filters: Filters) {
  return useInfiniteQuery({
    queryKey: ['tasks', 'list', { statuses: filters.statuses, sort: filters.sort }],
    queryFn: ({ pageParam, signal }) => listTasks(filters, pageParam, signal),
    initialPageParam: null as string | null,    // 1ページ目は、カーソル無し
    getNextPageParam: (last: Page) => last.nextCursor, // null なら「もう無い」
  });
}
```

- `data.pages` は、読んだページの配列です。`data.pages.flatMap((p) => p.items)` で、1つの配列にします。
- `hasNextPage` が `true` のときだけ「もっと読む」を出し、押したら `fetchNextPage()` を呼びます。
- キーに `q`（題名の絞り込み）を入れないのは、API に送らないからです。入れると、1文字打つたびに読み直します。

### 3.4 楽観的な更新を、全部の一覧に

条件ごとに一覧のキャッシュがあるので（`['tasks', 'list', {…}]` がいくつも）、第43章 4.2節の `getQueryData`・`setQueryData` の代わりに、キーの頭が合うもの全部を扱う `getQueriesData`・`setQueriesData` を使います。

```ts
onMutate: async (task) => {
  await queryClient.cancelQueries({ queryKey: ['tasks', 'list'] });
  const previous = queryClient.getQueriesData<InfiniteData<Page>>({ queryKey: ['tasks', 'list'] }); // [キー, データ] の配列
  queryClient.setQueriesData<InfiniteData<Page>>({ queryKey: ['tasks', 'list'] }, (data) => /* そのタスクだけ置きかえる */);
  return { previous };
},
onError: (_error, _task, context) => {
  for (const [key, data] of context?.previous ?? []) queryClient.setQueryData(key, data); // 全部戻す
},
```

### 3.5 412 と「読み直す」

- 保存が 412 で失敗したら、`useMutation` の `error` が `ApiError`（`status === 412`）になります。そのときだけ「読み直す」を出し、押したら `useTask` の `refetch()` を呼びます。
- 読み直すと、`version` が変わります。フォームを `key={task.version}` で包むと、`version` が変わったときにフォームが作り直され、入力欄が新しい中身で始まります（第41章 4節の key と同じ働き）。
- 422 はフォームが項目の横に出し、412・409 はページの上の `role="alert"` に出す、のように、どこに出すかを決めておきます。

### 3.6 ページを移ったら、見出しにフォーカス

ふつうのリンクでは、ブラウザがページを読み直すので、スクリーンリーダーは新しいページの名前を読みます。React Router はページを読み直さないので、そのままでは、目の見えない人に「ページが替わった」ことが伝わりません。そこで、見出しの部品を作り、ページを移ってきたら、そこにフォーカスを移します。

```tsx
export function PageTitle({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { pathname, key } = useLocation();
  useEffect(() => {
    if (key !== 'default') ref.current?.focus(); // 最初に開いたページの key は 'default'
  }, [pathname]); // 同じページで条件（?status=…）を変えたときは、動かさない
  return <h1 ref={ref} tabIndex={-1}>{children}</h1>; // tabIndex={-1}: Tab では止まらないが、focus() はできる
}
```

ESLint（`react-hooks/exhaustive-deps`）は「`key` が依存配列に無い」と注意します。ここは、わざと `pathname` だけにしているので、理由をコメントに書いて、その行だけ注意を止めます（完成例の `components/PageTitle.tsx`）。

### 3.7 テストのしくみ

`test/app.test.tsx` は、ページごとに次のように描きます。

```tsx
const api = createFakeApi([{ title: '牛乳を買う', dueDate: '2026-12-10' }]); // 偽の API と、最初のタスク
vi.stubGlobal('fetch', vi.fn(api.fetch));                                   // fetch を偽の API にする
const router = createMemoryRouter(routes, { initialEntries: ['/tasks/1'] }); // URL を決めて開く（アドレスバーの代わり）
render(<QueryClientProvider client={queryClient}><RouterProvider router={router} /></QueryClientProvider>);
```

- `createMemoryRouter` は、ブラウザの URL を使わず、メモリの上に URL を持つルーターです。テストのたびに、好きな URL から始められます。
- 「今日」は、`vi.setSystemTime` で 2026年12月10日（日本の時刻）に決めています。
- jsdom（第42章）には、`EventSource` と、ダイアログの `showModal` がありません。テストの最初で、何もしない偽物を置いています。

### 3.8 よく出るエラーと直し方

| エラー | 理由 | 直し方 |
| --- | --- | --- |
| 画面に `Failed to fetch`、ターミナルに `ECONNREFUSED 127.0.0.1:9490` | API が動いていない | 1.3節。練習用の API なら `API_TARGET` を付ける |
| テストが `Unable to find role="checkbox" and name "完了（牛乳を買う）"` | 名前が違う（全角の括弧、空白など） | 2.1節の表のとおりにする。`screen.debug()` で、テストの中の画面を出せる |
| 一覧の並びが、テストの期待と違う | API に `sort` を送っていない（API の既定は新しい順） | 2.2節。`listTasks` で、いつも `sort` を送る |
| 状態を変えた後に保存すると、いつも 412 | 古い `version` で送っている | 成功したら、返ってきたタスク（新しい `version`）で、キャッシュを置きかえる（`setQueryData`） |
| ESLint `Promises must be awaited`（`onClick={() => list.fetchNextPage()}`） | Promise を捨てている | 待たないなら `void list.fetchNextPage()` と書く（第37章 6節） |
| ESLint `Calling setState synchronously within an effect` | エフェクトの中で state を作っている | 描画の中で計算する（第42章 4節） |

### 3.9 段階ごとの仕様とヒント

`-t` の後の文字は、テストの名前（「一覧（/） タスクを、…」のように、`describe` の名前と `test` の名前を空白でつないだもの）に合う正規表現です（第3部 第11章 10節）。合ったテストだけが動き、ほかは skipped になります。書く前は、テストのファイルそのものが失敗します（`Failed to resolve import "../src/routes.tsx"`・`Tests  no tests`。`src/routes.tsx` が無いので、読み込む所で止まる）。段階1の `routes.tsx` ができると、19個のテストが動くようになります。

| 段階 | 3.2節の手順 | 確かめるコマンド | 通る数 |
| --- | --- | --- | --- |
| 1 | 2（ルート・枠・見つからない） | `npx vitest run -t '(abc\|nothing) は'` | 2 |
| 2 | 3（一覧の1ページ目） | `npx vitest run -t '^一覧（/） (タスク\|状態\|URL)'` | 4 |
| 3 | 4（もっと読む・絞り込み・完了） | `npx vitest run -t '^一覧（/） (20\|題名\|チェック\|完了に)'` | 4 |
| 4 | 5（作る） | `npx vitest run -t '^新しいタスク'` | 3 |
| 5 | 6（1つのタスク） | `npx vitest run -t '^タスクの画面（/tasks/:id） (題名\|ほかの\|状態\|「消す」\|/tasks/99)'` | 5 |
| 6 | 7（見出しへのフォーカス） | `npx vitest run -t '^枠'` | 1 |

テストは、偽の API（`test/fake-api.ts`）が最初に持つタスクを `seed` で決めます。id は 1 から順に付き、`version` は 1、`status` の決まりは `todo` です。「今日」は 2026-12-10 です。

#### 段階1 ルート・枠・見つからない

| 開く URL | 出るもの |
| --- | --- |
| `/tasks/abc` | 見出し（`h1`）「ページが見つかりません」 |
| `/nothing` | 見出し「ページが見つかりません」 |

- `routes` は、`path: '/'` の枠（`Layout`）の `children` に、`index: true`（一覧）・`tasks/new`・`tasks/:id`・`*`（見つからない）を並べます（第44章 2節）。
- `/tasks/abc` は `tasks/:id` に合うので、ページの部品の中で `:id` を確かめ、数字でなければ `NotFoundPage` を返します（第44章 3節）。

ヒント1（使うもの）: 第44章 2節の `RouteObject[]`・`<Outlet />`・`errorElement`・`*`、3節の `useParams` と正規表現、2.1節の表（枠に要るもの）。

ヒント2（手順）:

1. `pages/NotFoundPage.tsx`: `<h1>ページが見つかりません</h1>` と一覧へのリンク
2. `Layout.tsx`: 「本文へ」・`<nav aria-label="メニュー">`・`<main id="main"><Outlet /></main>` を、`AnnouncerProvider` で包む
3. `routes.tsx`: 枠の `children` に4つのページ（作っていないページは、仮に `<h1>…</h1>` だけの部品でよい）
4. `pages/TaskDetailPage.tsx`: `useParams().id` が `/^[1-9][0-9]*$/` に合わなければ `<NotFoundPage />`

ヒント3（骨組み）:

```tsx
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <TaskListPage /> },
      { path: 'tasks/new', element: /* ? */ },
      { path: 'tasks/:id', element: <TaskDetailPage /> },
      { path: /* ? */, element: <NotFoundPage /> },
    ],
  },
];
```

#### 段階2 一覧の1ページ目

| 場面 | 確かめること |
| --- | --- |
| タスクが「牛乳を買う（12/10）」「本を返す（12/08）」「部屋の掃除（無し）」 | 並びが「本を返す」「牛乳を買う」「部屋の掃除」（締め切りが近い順。無いものは最後）。「本を返す」の行に `2 日過ぎています`、「牛乳を買う」の行に `今日まで`。「牛乳を買う」のリンクは `/tasks/1` |
| タスクが無い | `タスクはありません` |
| チェックボックス「完了」を押し、「並べ方」で「題名順」を選ぶ | URL の検索パラメータが `?status=done&sort=title`。最後の API の呼び出しが `/api/tasks?status=done&sort=title&limit=20` |
| `/?status=doing,xyz&sort=nope` を開く | 最初の呼び出しが `/api/tasks?status=doing&sort=dueDate&limit=20`。チェックボックス「作業中」に印 |

ヒント1（使うもの）: 第44章 4節の `filters.ts`・`useFilters.ts`（練習問題1）、第43章 3節の `useQuery` と `taskKeys`、上の3.3節（一覧のキー）、第46章 練習問題7の `todayIn`・`dueLabel`、第45章 6.1節の `fieldset`・`legend`。

ヒント2（手順）:

1. `api/schemas.ts`: 第43章の `TaskSchema` に `createdAt`・`updatedAt`・`completedAt`・`version` を足し、`PageSchema = z.object({ items: z.array(TaskSchema), nextCursor: z.string().nullable() })`
2. `api/client.ts`: `listTasks(filters, cursor, signal)`。`toSearchParams` で `status` を作り、`sort` はいつも `set`、`limit` は `'20'`
3. `api/queries.ts`: 一覧のフック（段階3で `useInfiniteQuery` にするので、最初から3.3節の形で書いてもよい）
4. `pages/TaskListPage.tsx`: `PageTitle` に「タスク一覧」、`FilterBar`（状態のチェックボックス・並べ方・検索の欄）、`<ul>` に `TaskItem`
5. `components/TaskItem.tsx`: 題名の `<Link>`（`to` は `` `/tasks/${task.id}` ``）と、終わっていなければ `dueLabel(task.dueDate, todayIn('Asia/Tokyo', new Date()))` の文（完成例の `lib/dates.ts` は、過ぎているかも返す形に広げている）

ヒント3（骨組み）:

```ts
export async function listTasks(filters: Filters, cursor: string | null, signal?: AbortSignal): Promise<Page> {
  const q = toSearchParams({ ...filters, q: '' }); // q は API に送らない
  q.set('sort', /* ? */);
  q.set('limit', '20');
  if (cursor !== null) q.set('cursor', cursor);
  return PageSchema.parse(await request(`/tasks?${q}`, { signal }));
}
```

#### 段階3 もっと読む・絞り込み・完了

| 場面 | 確かめること |
| --- | --- |
| タスクが 25 個 | 最初は 20 行。「もっと読む」を押すと 25 行になり、ボタンが消える |
| 「Buy milk」「本を返す」があり、「題名で絞り込む」に `MILK` と打つ | 「本を返す」が消え、「Buy milk」が残る（API は呼び直さない） |
| 「完了（牛乳を買う）」を押す | すぐに印が付く。知らせる場所が `「牛乳を買う」を完了にしました`。PATCH の `If-Match` は `"1"` |
| 偽の API が次に 409「今は変えられません」を返すようにして押す | `role="alert"` に `今は変えられません`。チェックは外れた状態に戻る |

ヒント1（使うもの）: 上の3.3節（`useInfiniteQuery`）・3.4節（`getQueriesData`・`setQueriesData`）、第43章 4.2節の楽観的な更新、第45章 練習問題5の `useAnnounce`、`toLowerCase` と `includes`。

ヒント2（手順）:

1. 一覧のフックを `useInfiniteQuery` にし、`data.pages.flatMap((p) => p.items)` で1つの配列にする
2. `hasNextPage` のときだけ「もっと読む」。`onClick={() => void list.fetchNextPage()}`
3. 題名の絞り込みは、描画の中で `items.filter((t) => t.title.toLowerCase().includes(q.toLowerCase()))`
4. 完了の切り替えは `useMutation` で、`onMutate` で全部の一覧を書き換え、`onError` で戻す（3.4節）。成功したら `announce(…)`、失敗したら `role="alert"` に `error.message`

ヒント3（骨組み）:

```tsx
const list = useTaskList(filters);
const items = (list.data?.pages ?? []).flatMap((p) => p.items);
const q = filters.q.toLowerCase();
const shown = q === '' ? items : items.filter((t) => /* ? */);
// …
{list.hasNextPage && (
  <button type="button" onClick={() => void list.fetchNextPage()} disabled={list.isFetchingNextPage}>
    もっと読む
  </button>
)}
```

#### 段階4 作る

| 場面 | 確かめること |
| --- | --- |
| 何も打たずに「作る」 | 入力欄「題名」が `aria-invalid="true"`、`aria-describedby` の先の文が `題名を入れてください`。POST は送らない |
| 「題名」に `  牛乳を買う `（前後に空白）と打って「作る」 | 送る本文が `{ title: '牛乳を買う', dueDate: null }`。`Idempotency-Key` が36文字の UUID。`/tasks/1` に移り、見出しが「牛乳を買う」、知らせる場所が `「牛乳を買う」を作りました` |
| 締め切りに `2026-12-01`（今日より前） | 偽の API が 422 を返し、入力欄「締め切り」が `aria-invalid="true"`、`締め切りが過ぎています` が出る |

ヒント1（使うもの）: 第43章 5節（Zod のフォーム、`''` → `null`、422 を `pointer` で項目ごとに）、第45章 6.2節・練習問題3（`TextField`）、`crypto.randomUUID()`、第44章 5節の `useNavigate`。

ヒント2（手順）:

1. `components/TaskForm.tsx`: 第43章のフォームを `TextField` で書き直す。`onSubmit` が 422 の `ApiError` を投げたら、`toFieldErrors(err.problem)` を項目ごとの間違いにする
2. `pages/NewTaskPage.tsx`: 冪等キーは `useState(() => crypto.randomUUID())` で1回だけ作る
3. 作れたら、`announce` で「「題名」を作りました」と知らせ、`navigate` でそのタスクの URL（`` `/tasks/${task.id}` ``）に移る（`navigate` は Promise を返すので `await`）

ヒント3（骨組み）:

```tsx
export function NewTaskPage(): ReactNode {
  const create = useCreateTask();
  const navigate = useNavigate();
  const announce = useAnnounce();
  const [key] = useState(() => crypto.randomUUID()); // 2回押しても同じキー
  return (
    <>
      <PageTitle>新しいタスク</PageTitle>
      <TaskForm
        submitLabel="作る"
        onSubmit={async (input) => {
          const task = await create.mutateAsync({ input, key });
          announce(/* ? */);
          await navigate(/* ? */);
        }}
      />
    </>
  );
}
```

#### 段階5 1つのタスク

| 場面 | 確かめること |
| --- | --- |
| 題名を `豆乳を買う` にして「保存」 | PATCH の本文が `{ title: '豆乳を買う' }`（締め切りは送らない）。見出しが変わり、`「豆乳を買う」を保存しました` |
| 開いた後でほかの人が題名を変え、こちらで保存 | `role="alert"` に `ほかの人が先に変えました`。「読み直す」を押すと、見出しも入力欄も新しい題名になり、alert が消える |
| 作業中が3個あるときに、「状態」を「作業中」にする | `role="alert"` に `作業中のタスクは 3 個までです`。選ぶ欄は `todo` のまま。「完了」なら `done` に変わる |
| 「消す」を押す | ダイアログ「「牛乳を買う」を消しますか」が開き、フォーカスは「キャンセル」。中の「消す」で `/` に戻り、`「牛乳を買う」を消しました` |
| `/tasks/99`（無いタスク） | 見出し「ページが見つかりません」（API の 404） |

ヒント1（使うもの）: 上の3.5節（412 と `key={task.version}`）、第43章 6節（`If-Match`）、第45章 練習問題6の `ConfirmDialog`、`Object.keys(patch).length`。

ヒント2（手順）:

1. `useTask(id)` で読む。`isError` で 404 なら `NotFoundPage`
2. 中身は別の部品にし、`key={query.data.version}` で包む
3. 保存は、フォームの値とタスクを比べて、違う項目だけを `patch` に入れる。空なら送らない
4. `update.error` が 412 なら「読み直す」（`query.refetch()`）、409 などは文だけ。422 はフォームに投げ返す
5. 「消す」は `ConfirmDialog` を開き、`onConfirm` で消して `navigate('/')`

ヒント3（骨組み）:

```tsx
onSubmit={async (input) => {
  const patch: TaskPatch = {};
  if (input.title !== task.title) patch.title = input.title;
  if (/* ? */) patch.dueDate = input.dueDate;
  if (Object.keys(patch).length === 0) return;
  await save(patch).catch((err: unknown) => {
    if (err instanceof ApiError && err.status === 422) throw err; // 422 だけはフォームが項目の横に出す
  });
}}
```

#### 段階6 見出しへのフォーカス

| 場面 | 確かめること |
| --- | --- |
| `/` を開く | リンク「本文へ」の `href` が `#main`。メニューの「一覧」に `aria-current="page"` |
| 「牛乳を買う」のリンクを押す | 見出し「牛乳を買う」にフォーカスが移る |

ヒント1（使うもの）: 上の3.6節の `PageTitle`、第44章 5節の `NavLink`（`end`）。

ヒント2（手順）:

1. どのページの `h1` も `PageTitle` で書く
2. メニューは `NavLink`。「一覧」は `end` を付ける（`/tasks/1` で「一覧」を今のページにしない）

ヒント3（骨組み）: `PageTitle` は3.6節のコードがそのまま使えます。メニューは次の形です。

```tsx
<nav aria-label="メニュー">
  <NavLink to="/" /* ? 「/」ぴったりのときだけ今のページ */>
    一覧
  </NavLink>{' '}
  <NavLink to="/tasks/new">新しいタスク</NavLink>
</nav>
```

---

## 4. 確かめ方

### 4.1 テスト

完成例のテストをコピーして、`npm run check` を動かします。

```sh
$ cp ~/dev/part08/project-task-web/solutions/test/fake-api.ts ~/dev/part08/project-task-web/solutions/test/app.test.tsx test/
$ npm run check
```

`npm run check` は、`tsc` → ESLint → テストの順に動き、どれかが失敗したら、そこで止まります。完成例では、次のように終わります。

```text
 Test Files  1 passed (1)
      Tests  19 passed (19)
```

### 4.2 目で確かめる

API を動かして（1.3節）、`npm run dev` で `http://localhost:5173/` を開き、次のことを確かめます。

- [ ] タスクを作る → 一覧に出る。締め切りに過ぎた日付を入れると、締め切りの横に理由が出る
- [ ] 状態の条件と並べ方を変える → URL が変わる。その URL を新しいタブで開いても、同じ一覧になる。戻るボタンで、前の条件に戻る
- [ ] タブを2つ開き、片方で完了にする → もう片方も変わる（SSE）
- [ ] 2つのタブで同じタスクを開き、片方で題名を変えて保存 → もう片方で（SSE で読み直される前に）保存すると「ほかの人が先に変えました」が出ることがある。「読み直す」で新しい題名になる
- [ ] 作業中を4つにしようとすると、理由が出る
- [ ] マウスを使わず、Tab・Shift+Tab・Enter・Space・Esc だけで、作る・完了にする・消すができる。フォーカスの枠が見える
- [ ] DevTools の Lighthouse（第45章 10節）の Accessibility で、指摘が無い
- [ ] `npm run build` → `npm run preview` で `http://localhost:4173/` を開いても動く。`/tasks/1` を直接開いても動く（第44章 2.4節）

終わったら、コミットします（`web/` で打っても、リポジトリ全体が対象です）。

```sh
$ git add -A
$ git commit -m "画面を作る"
```

## 5. もっとやるなら

- 一覧に「締め切りが過ぎたものだけ」を足す。API の `due_before` を使う（`/api/tasks?due_before=2026-12-10`）
- 題名の絞り込みを API でできるようにする（第7部の API に `q` を足し、SQL の `ILIKE`）。画面は、打ち終わってから送るように、第42章 練習問題8の `useDebounce` を使う
- タスクの画面の右上に「前のタスク」「次のタスク」のリンクを付ける。キャッシュにある一覧から探す
- `@tanstack/react-query-devtools` を入れて、キャッシュの中身を見る
- 第45章の `ThemePicker` を付け、明るい色・暗い色を自分で選べるようにする
- `TaskListPage` を `React.lazy` で分けて、ビルドしたファイルが2つに分かれることを確かめる（第40章 7.2節）

## 6. Python で作るなら

Flask で同じ画面を作るなら、Jinja2 のテンプレートで、サーバが HTML を作ります。

| この成果物 | Python（Flask） |
| --- | --- |
| React の部品 | Jinja2 のテンプレートと `{% include %}`・`{% macro %}` |
| URL とページの対応表（`routes.tsx`） | `@app.route('/tasks/<int:id>')`。ページを移るたびに、サーバが HTML を返す |
| TanStack Query のキャッシュ | 無い（毎回サーバが読む）。部分だけ変えたいなら htmx |
| 楽観的な更新・SSE | htmx の `hx-swap`・`sse` の拡張 |
| Zod でフォームを確かめる | WTForms・pydantic。画面とサーバで同じ決まりを使うのは、Python だけでは難しい（ブラウザで Python が動かないので） |
| 偽の API でテスト | Flask の `app.test_client()` と、データの層を偽物にする |

## 7. 次の部へ

- 第9部: Next.js で、この画面をサーバでも描けるようにします（第46章で自分で作った SSR を、フレームワークに任せる）
- 第10部: ログインを足します。画面は、401 のときにログインのページへ移ります
- 第11部: この画面のテストと API のテストを、GitHub Actions で、プッシュのたびに動かします。ブラウザを動かす E2E のテストも書きます
- 第12部: `npm run build` した画面を、API と一緒にデプロイします

---

前の章: [第46章 フルスタックフレームワークの考え方](../ch46-fullstack/README.md) ／ 第8部の目次: [../README.md](../README.md)
