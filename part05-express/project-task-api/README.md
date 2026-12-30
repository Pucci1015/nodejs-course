# 第5部の成果物 タスク管理 REST API

第5部のまとめとして、**Express でタスク管理の REST API を作ります**。データはまだメモリに置きます（サーバを止めると消えます）。

第23〜28章で作った部品を、すべて組み合わせます。problem+json のエラー・ページ分け・クエリの確かめ・ETag と If-Match（第25章）、3つの層と設定・ログ・止め方（第26章）、SSE（第27章）、書き換えの回数の上限（第24章）です。そして、外から HTTP だけで確かめるテスト（第28章 6節）で、要件を満たしているかを確かめます。

この API は、ここから第12部まで育て続けます。第6部でデータを PostgreSQL に移し、第7部で TypeScript にし、第8部で React の画面をつなぎ、第10部でログインを足します。そのときに、ルートとサービスをほとんど変えずに済むように、層を分けて作ります。

| 項目 | 内容 |
| --- | --- |
| 所要時間の目安 | 2〜3時間（0節の「短く進める」。全部を自分で作ると 10〜15時間） |
| 前提 | 第23〜28章（特に、各章の練習問題の模範解答） |
| 作るもの | `~/dev/task-api` の Git リポジトリ。`npm start` で `http://127.0.0.1:9360/api/tasks` に API が立ち上がるもの |
| 確かめ方 | 完成例のテスト（[solutions/test/api.test.mjs](solutions/test/api.test.mjs)、25 個）を、自分の API に対して動かす。curl でも試す |

| フォルダ | 中身 |
| --- | --- |
| [starter/](starter/) | ひな形。完成例のうち、0節で自分で書く5つの所だけを空にしたもの |
| [solutions/](solutions/) | 完成例（`task-api` パッケージ）。外から HTTP で確かめるテスト付き |

> **読み方**
> - 作るのは、新しいフォルダ `~/dev/task-api` です（1節で作ります）。自分のコードはここに書きます。
> - 部品と完成例は、第23章で `setup-part05.sh` を動かして作った `~/dev/part05` の中にあります。1.1節では、そこから部品をコピーします。
> - 完成例を動かしてみるときは、[solutions/README.md](solutions/README.md) のとおり `~/dev/task-api-example` にコピーしてから動かします。
> - 一度に全部作ろうとせず、3.2節の順番で1つずつ作って、そのつど curl で確かめてください。

## この成果物で身につくことを、後でどこで使うか

| 身につくこと | 後で使う場面 |
| --- | --- |
| 第23〜28章の部品を組み合わせて、層に分けた API にする | 第6部（データの層を PostgreSQL に替える）、第7部（TypeScript にする） |
| ETag と If-Match、冪等キー、ページ分け | 第6部 第30章（同時の書き換え）、第8部（画面から使う） |
| SSE でタスクの変化を配る | 第8部（React の一覧を新しくする） |
| 設定・ログ・ヘルスチェック・止め方 | 第12部（Docker・PaaS で本番に出す） |
| 外から HTTP だけで確かめるテスト | 第6部からのすべての部（中を作り替えても同じかを確かめる） |

---

## 0. 短く進める（ひな形を使う）

早く次の部に進みたい人は、この節だけで終わりにしてかまいません。完成例をコピーし、**ルートの層（`src/routes/tasks.mjs`）の5つの所**だけを自分で書きます。設定・ログ・サービス（タスクの決まり）・データの層・ページ分け・冪等キー・SSE は、完成したものを使います。1〜7節は、全部を自分で作りたい人のための詳しい説明です（仕様を調べるときに見ます）。

ここで作る `~/dev/task-api` は、第6部から第12部まで育て続けます。

### 0.1 ひな形を用意する

```sh
$ mkdir -p ~/dev/task-api && cd ~/dev/task-api
$ git init
$ cp -R ~/dev/part05/project-task-api/solutions/. .         # 完成例をまるごとコピー（.gitignore・.env.example も）
$ cp -R ~/dev/part05/project-task-api/starter/files/. .     # 書く5つの所を空にしたファイルで上書き
$ npm ci                                                    # package-lock.json のとおりにパッケージを入れる
$ cp .env.example .env
$ git add -A && git commit -m "ひな形"
$ npm test                                                  # 書く前は 25 個のうち 15 個が失敗する
```

- `cp -R 元/. 先` は、「元」のフォルダの**中身**（`.` で始まるファイルも）を「先」にコピーします。2回目の `cp` は、同じ名前のファイルを上書きします
- 空にした所は、`// ここを書く（短く進める ①…）` の後に `throw new Error('まだ書いていません')` だけが書いてあります。この行を消して、中身を書きます。同じファイルの `GET /`（一覧）・`parseId`・`etagOf`・`methodNotAllowed` は、書いてあるものを使います

### 0.2 書く5つの所（どれも `src/routes/tasks.mjs`）

**目的**: タスクの API の、1つのタスクを作る・見る・変える・消すルートを書きます。入力を確かめ、サービスを呼び、ステータスとヘッダ（`Location`・`ETag`・`If-Match`）を決める、というルートの層の仕事を身につけるのが目的です。この API は第12部まで育てます。

**作るもの**: 下の表の5個です。どれも、ひな形のファイルに名前・引数・`export` がもう書いてあり、中身だけを書きます。新しい関数やファイルを足す必要はありません。 ③の `expectedVersion` は、ルートの関数の中に書いてある補助の関数（`export` しない）で、④と⑤が使います。

| | 所 | すること | 仕様とヒント |
| --- | --- | --- | --- |
| ① | `router.post('/', …)` | ボディを `CreateBody.parse` で確かめ、`service.create` を呼び、201・`Location`・`ETag` を付けて返す | 3.7節の段階2の表と、ヒント3の骨組み |
| ② | `router.get('/:id', …)` | `parseId` → `service.get`。`ETag`・`Cache-Control: no-cache` を付け、`If-None-Match` が同じなら 304 | 3.7節の段階4の表の1行目と、ヒント2の4 |
| ③ | `expectedVersion(req, id)` | `If-Match` を確かめる。無ければ 428、違えば 412、通れば今の `version` を返す | 3.7節の段階4のヒント3の骨組み |
| ④ | `router.patch('/:id', …)` | `parseId` → ③ → `UpdateBody.parse` → `service.update(id, body, { expectedVersion })` → `ETag` を付けて返す | 3.7節の段階4のヒント2の2 |
| ⑤ | `router.delete('/:id', …)` | `parseId` → ③ → `service.remove(id, { expectedVersion })` → 204 | 同上 |

**関数の形**（書く所で使うものと、書くものの形）:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| ③ `await expectedVersion(req, id)` | `req`、数の id | **Promise**（`await` すると、今のタスクの `version` の数） | 失敗する（reject）: 無いタスクは `NotFoundError`（`service.get` が投げる → 404）、`If-Match` が無ければ `HttpProblem(428)`、違えば `HttpProblem(412, { headers: { ETag: 今の ETag } })` |
| ①②④⑤ のハンドラ | `req`、`res` | **Promise**（`async` 関数。Express 5 は失敗を `problemHandler` に渡す） | 投げたもの（`HttpProblem`・`ZodError`・サービスのエラー）は、そのまま投げてよい |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `parseId(req)` | 同じファイル | `req.params.id` を数にする。形が違えば `HttpProblem(404)` を投げる（Promise ではない） |
| `CreateBody.parse(req.body)`・`UpdateBody.parse(req.body)` | 同じファイル（第25章） | 形を確かめた値を返す。違えば `ZodError` を投げ、`problemHandler` が 422 にする |
| `etagOf(task)` | 同じファイル | `'"3"'` の形の ETag の文字列 |
| `await service.create(body)`・`service.get(id)`・`service.update(id, body, { expectedVersion })`・`service.remove(id, { expectedVersion })` | `src/services/tasks.mjs`（第26章） | どれも **Promise**。作った・見つけた・変えた後のタスク（`remove` は `undefined`）。無いタスクは `NotFoundError`、決まりの違反は `ValidationError`・`ConflictError`、version が違えば `PreconditionFailedError` で失敗する |
| `evaluatePreconditions({ method, ifMatch, ifNoneMatch, etag, exists: true, requireIfMatch })` | `src/lib/preconditions.mjs`（第25章 練習問題8） | `'proceed'`・`304`・`412`・`428` のどれかを返す（Promise ではない）。`ifMatch`・`ifNoneMatch` には `req.get('if-match')`・`req.get('if-none-match')`（無ければ `undefined`）をそのまま渡す。③は `requireIfMatch: true`、②は付けない |
| `new HttpProblem(status, { detail, headers })` | `src/middleware/problem.mjs`（第25章） | 投げると、problem+json の応答になる。`detail` の文は自由 |
| `` res.status(201).location(`${req.baseUrl}/${task.id}`).set('ETag', …).json(task) `` | 第23章 | `req.baseUrl` は `/api/tasks`。つなげて書ける |
| `res.status(304).end()`・`res.sendStatus(204)` | 第23章 | 本文なしで返す |

②の順番: タスクを読む（無ければ 404）→ `ETag` と `Cache-Control: no-cache` を先に付ける → `evaluatePreconditions` が `304` なら `res.status(304).end()`、`412` なら `HttpProblem(412)` を投げる → それ以外は `res.json(task)`。③は `service.get(id)` で今のタスクを読んでから比べます（無いタスクは、`If-Match` より先に 404）。

段階ごとに確かめます（3.7節の表の段階2と段階4）。

```sh
$ node --test --test-name-pattern='^([2-7]|13)\.' test/api.test.mjs      # ①②を書いたら（7個）
$ node --test --test-name-pattern='^([89]|1[012])\.' test/api.test.mjs   # ③④⑤を書いたら（5個）
$ npm test                                                              # 25 個すべて
```

ヒント1（使うもの）: 同じファイルの `CreateBody`・`UpdateBody`（Zod）・`parseId`・`etagOf`・`HttpProblem`・`evaluatePreconditions`、Express の `res.status()`・`res.location()`・`res.set()`・`res.json()`・`res.sendStatus()`（第23章）、`req.get('if-match')`・`req.baseUrl`。

ヒント2（手順）: どのハンドラも「入力を確かめる（`parseId`・`parse`）→ サービスを呼ぶ → 応答のヘッダとステータスを決めて返す」の3つだけです。タスクの決まり（題名の長さ、同じ題名、作業中は3個まで）はサービスが確かめ、`mapDomainErrors` が 404・409・422 にするので、ルートでは書きません。

ヒント3（骨組み）:

```js
router.patch('/:id', requireJson, async (req, res) => {
  const id = parseId(req);
  const version = await expectedVersion(req, id);
  const body = UpdateBody.parse(req.body);
  const task = await service.update(id, body, { expectedVersion: /* ? */ });
  res.set('ETag', /* ? */).json(task);
});
```

### 0.3 確かめて、使う

```sh
$ npm test                                      # 25 個すべてが通れば完成
$ npm start                                     # 別のターミナルで、3.6節の curl を試す
$ git add -A && git commit -m "ルートを書いた"
```

書けたら、[solutions/src/routes/tasks.mjs](solutions/src/routes/tasks.mjs) と見比べます。

## 1. 準備

作業は `~/dev/task-api` で行い、Git で管理します（教材のフォルダは見本として残しておくため、そこには書きません）。

```sh
$ mkdir -p ~/dev/task-api && cd ~/dev/task-api
$ git init
$ npm init -y                     # "type": "commonjs" になるので、"module" に直す
$ mise use node@24                # このフォルダの Node.js を固定する（第1部 第2章6.3節）
$ npm install --save-exact express@5.3.0 zod@4.6.7 pino@10.4.0 cors@2.8.6
$ mkdir -p src/{lib,middleware,routes,services,repositories} test
$ printf 'node_modules/\n.env\n' > .gitignore   # .env（自分の設定）はコミットしない
```

- `mkdir -p`・`git init`・`npm init -y`・`printf … > .gitignore` は、第4部の成果物（掲示板）の1節と同じです。`src/{lib,middleware,…}` の `{}` は、中の名前を1つずつ当てはめて、いくつものフォルダをまとめて作る書き方です。
- `mise use node@24` は、このフォルダで使う Node.js を 24 に決めて、`mise.toml` に書きます。
- `npm install パッケージ@バージョン` は、決まったバージョンのパッケージを入れます。

> バージョンは、執筆時点で教材を確かめたものです。新しいものを入れてもかまいませんが、動きが違ったら、まずこのバージョンで試してください。`--save-exact` は、`package.json` に `^` を付けずに書く指定です（第3部 第14章）。

`package.json` の `scripts` は、次のようにします。

```json
{
  "type": "module",
  "scripts": {
    "start": "node --env-file-if-exists=.env src/server.mjs",
    "dev": "node --watch --env-file-if-exists=.env src/server.mjs",
    "test": "node --test \"test/*.test.mjs\""
  },
  "engines": { "node": ">=24" }
}
```

- `--env-file-if-exists=.env` は、`.env` があれば環境変数として読み、無ければ何もしない指定です（第26章 5.3節）。`--env-file` だと、ファイルが無いときに起動できません
- `--watch` は、ファイルを保存するたびにサーバを起動し直します

設定の例を、[solutions/.env.example](solutions/.env.example) からコピーしておきます。

### 1.1 自分の部品を持ってくる

第22〜27章の練習問題で作った関数を、コピーします。自分の解答でも、教材の模範解答でもかまいません。コピーしたら、ファイルの先頭の `import` のパスを直します（例: `'../../lib/signed.mjs'` → `'./signed.mjs'`）。

| コピーするもの | 元の場所 | 完成例での名前 |
| --- | --- | --- |
| `problemHandler`・`notFound`・`HttpProblem` | `part05-express/lib/problem.mjs`（第25章 練習問題5） | `src/middleware/problem.mjs` |
| `parseListQuery` | 第25章 `solutions/query.mjs`（練習問題6） | `src/routes/list-query.mjs` |
| `paginate` | 第25章 `solutions/cursor.mjs`（練習問題7） | `src/lib/cursor.mjs` |
| `signJson`・`unsignJson` | `part05-express/lib/signed.mjs`（第22章 練習問題6） | `src/lib/signed.mjs` |
| `evaluatePreconditions` | 第25章 `solutions/preconditions.mjs`（練習問題8） | `src/lib/preconditions.mjs` |
| `rateLimit` | 第24章 `solutions/rate-limit.mjs`（練習問題5） | `src/middleware/rate-limit.mjs` |
| `loadConfig` | 第26章 `solutions/config.mjs`（練習問題5） | `src/config.mjs` |
| エラーのクラス | 第26章 `solutions/errors.mjs` | `src/errors.mjs` |
| `createTaskService` | 第26章 `solutions/task-service.mjs`（練習問題6） | `src/services/tasks.mjs` |
| `createMemoryTaskRepo` | 第26章 `solutions/memory-task-repo.mjs` | `src/repositories/memory-tasks.mjs` |
| `requestLogger` | 第26章 `solutions/request-logger.mjs`（練習問題7。第24章の `accessLog` の代わりに使う） | `src/middleware/request-logger.mjs` |
| `createTasksRouter`・`mapDomainErrors` | 第26章 `solutions/tasks-routes.mjs`（練習問題8） | `src/routes/tasks.mjs` |
| `formatEvent` | 第27章 `solutions/sse-format.mjs`（練習問題5） | `src/lib/sse-format.mjs` |
| `createEventHub`・`sseRoute` | 第27章 `solutions/event-hub.mjs`（練習問題6） | `src/lib/event-hub.mjs` |

```sh
$ N=~/dev/part05                 # 第23章で作った、第5部のコピー
$ cp $N/lib/problem.mjs src/middleware/problem.mjs
$ cp $N/ch25-rest-api-design/solutions/cursor.mjs src/lib/
$ cp $N/ch26-app-structure/solutions/task-service.mjs src/services/tasks.mjs
# …残りも同じように
```

コピーしたものの多くは、そのままでは要件に足りません。何をどう足すかは、2節の要件と3節のヒントで考えてください。完成例では、足した所に `// 追加（成果物）:`、変えた所に `// 変更（成果物）:` のコメントを付けてあります。

## 2. 要件

### 2.1 URL

| メソッドとパス | すること | 成功したとき |
| --- | --- | --- |
| `GET /healthz` | 生きているか | 200 `{ "status": "ok" }` |
| `GET /readyz` | リクエストを受けられるか。止める途中なら 503 | 200 `{ "status": "ready" }` |
| `GET /api/tasks` | 一覧（2.3節） | 200 `{ "items": [...], "nextCursor": "…" か null }` |
| `POST /api/tasks` | 作る。ボディは `{ "title", "dueDate"? }` | 201、`Location`、`ETag`、作ったタスク |
| `GET /api/tasks/:id` | 1件 | 200、`ETag`、タスク |
| `PATCH /api/tasks/:id` | 変える。ボディは `{ "title"?, "status"?, "dueDate"? }`。`If-Match` が要る | 200、新しい `ETag`、変えた後のタスク |
| `DELETE /api/tasks/:id` | 消す。`If-Match` が要る | 204（本文なし） |
| `GET /api/events` | 変わったことを SSE で知らせる（2.6節） | 200 `text/event-stream` |

- 無いタスクは 404。`/api/tasks/abc`・`/api/tasks/0`・`/api/tasks/01` のように、id が正の整数の形でないときも 404
- パスはあるがメソッドが違う（`PUT /api/tasks/1`、`DELETE /api/tasks`）ときは 405 と `Allow`。パスも無ければ 404

### 2.2 タスクの形と決まり

```json
{
  "id": 1,
  "title": "牛乳を買う",
  "status": "todo",
  "dueDate": "2026-12-01",
  "createdAt": "2026-11-05T09:00:00.000Z",
  "updatedAt": "2026-11-05T09:00:00.000Z",
  "completedAt": null,
  "version": 1
}
```

| 項目 | 決まり | 違うとき |
| --- | --- | --- |
| `title` | 前後の空白を取って 1〜100 文字 | 422 |
| `title` | 終わっていない（`done` でない）ほかのタスクと同じ題名は不可 | 409 |
| `status` | `todo`・`doing`・`done`。作ったときは `todo` | 422 |
| `status` | `doing` は同時に 3 個まで（`MAX_DOING`） | 409 |
| `dueDate` | `YYYY-MM-DD` か `null`。日本の今日より前は不可（同じ値のまま、ほかの項目を変えるのはよい） | 422 |
| `completedAt` | `done` にした時刻。`done` でなくなったら `null` | — |
| `version` | 作ったときは 1。何かが変わるたびに 1 増える。何も変わらない PATCH では増えない | — |
| 終わったタスク | `status` を戻すこと以外（題名・締め切り）は変えられない | 409 |
| ボディ | 知らない項目（`id`・`version`・`done` など）は不可。オブジェクトでない（配列など）も不可 | 422 |

これは、第26章 練習問題6の決まりと同じです。

### 2.3 一覧のクエリ

| クエリ | 意味 | 既定 |
| --- | --- | --- |
| `status` | `todo`・`doing`・`done` をカンマで区切って（`status=todo,doing`） | すべて |
| `due_before` | その日より前の締め切りのものだけ（`YYYY-MM-DD`）。締め切りの無いものは入らない | — |
| `sort` | `createdAt`・`dueDate`・`title`。前に `-` で逆の順 | `-createdAt` |
| `limit` | 1〜100 の、数字だけの文字列 | 20 |
| `cursor` | 前のページの `nextCursor` | — |

- 間違い（知らない名前、2回の指定、`limit=' 20'`、`limit=2e1` など）は 400。本文の `errors` に、`{ "parameter": "limit", "detail": "…" }` の形で、どれが違うかを入れる（第25章 練習問題6）
- ページ分けはカーソル（第25章 6.2節）。カーソルは署名して、作り変えられたら 400。別の `sort` で作ったカーソルも 400
- 並べる値が同じものは `id` の順。**締め切りの無いもの（`null`）は、昇順のときいちばん後ろ**（降順では前）
- 途中でタスクが足されたり消されたりしても、カーソルで読み進めて、重なりや抜けが出ない

### 2.4 ETag と If-Match（第25章 7節）

- `GET`・`POST`・`PATCH` の応答には、`version` から作った強い ETag（`"3"`）を付ける。Express の自動の ETag は止める
- `GET /api/tasks/:id` で `If-None-Match` が今の ETag と同じなら 304（本文なし）
- `PATCH`・`DELETE` は、`If-Match` が無ければ 428、今の ETag とあてはまらなければ 412（`W/"3"` のような弱い ETag もあてはまらない）。無いタスクは、`If-Match` より先に 404

### 2.5 Idempotency-Key（第25章 8節）

- `POST /api/tasks` に `Idempotency-Key`（英数字と `-` で 8〜64 文字）が付いていたら、1回目の応答（ステータス・本文・`Location`・`ETag`）を覚える
- 同じキーと同じ中身なら、作らずに同じ応答を返し、`Idempotent-Replayed: true` を付ける
- 同じキーで別の中身なら 422。キーの形が違えば 400。1回目がまだ終わっていなければ 409
- 失敗した応答（400 番台・500 番台）は覚えない（直して、同じキーで送り直せるように）
- 覚えておくのは 24 時間まで。数にも上限を決める

### 2.6 SSE（第27章 5節）

- `GET /api/events` は `text/event-stream`。最初に `retry:` を送る
- タスクを作った・変えた・消したら、`task.created`・`task.updated`・`task.deleted` のイベントを配る。`data` はタスクの JSON（消したときは、消す前のタスク）、`id` は 1, 2, 3, … と増える数
- `Last-Event-ID` ヘッダ（無ければ `?lastEventId=`）があれば、それより後のものを送り直す。送り直せない（覚えている範囲より古い、今より後、数でない）ときは `reset` のイベントを1つ送る
- 心拍のコメント（`: ping`）を `SSE_HEARTBEAT_MS` ごとに送る
- 客が切ったら、ハブから外し、タイマーを止める

### 2.7 エラー

すべてのエラーは problem+json（RFC 9457、第25章 4節）で返します。`Content-Type: application/problem+json`、本文には少なくとも `type`・`title`・`status` を入れます。

| ステータス | 主なとき |
| --- | --- |
| 400 | 壊れた JSON、クエリの間違い、カーソルの間違い、`Idempotency-Key` の形 |
| 404 | 無いタスク、無いパス |
| 405 | パスはあるが、メソッドが違う（`Allow` を付ける） |
| 409 | 題名が重なる、`doing` が多すぎる、終わったタスクを変える、同じキーを処理中 |
| 412 | `If-Match` があてはまらない |
| 413 | ボディが 16KB を超える |
| 415 | `POST`・`PATCH` のボディが JSON でない |
| 422 | ボディの中身の間違い。`errors` に `{ "pointer": "#/title", "detail": "…" }` |
| 428 | `PATCH`・`DELETE` に `If-Match` が無い |
| 429 | 書き換えが多すぎる（`Retry-After` を付ける） |
| 500 | 思っていなかったエラー。中の文（`err.message` やスタック）は見せない。ログには書く |

### 2.8 そのほか

- **CORS**: `CORS_ORIGINS` に書いたオリジンだけに許す（完全に同じかで比べる）。`ETag`・`Location` などのヘッダを、画面の JavaScript から読めるようにする（`Access-Control-Expose-Headers`）。プリフライトでは `If-Match`・`Idempotency-Key` を許す
- **書き換えの回数**: `POST`・`PATCH`・`DELETE` を、1つの IP から1分に `RATE_LIMIT_PER_MINUTE` 回まで。超えたら 429。読むだけのもの（一覧・SSE）は数えない
- **ヘッダ**: どの応答にも `X-Content-Type-Options: nosniff`。`X-Request-Id`（届いたものが英数字と `._-` で 64 文字までならそれを、違えば作ったもの）
- **ログ**: 1行1つの JSON（pino）。リクエストごとに、応答の後に1行（メソッド・URL・ステータス・時間・`reqId`）。秘密の値（`Authorization`・`Cookie`、クエリの `token` など）は書かない（第26章 6節）

### 2.9 設定

```sh
$ npm start                                  # http://127.0.0.1:9360/api/tasks
$ PORT=9300 LOG_LEVEL=debug npm start
```

| 環境変数 | 既定 | 意味 |
| --- | --- | --- |
| `NODE_ENV` | `development` | `development`・`test`・`production` |
| `HOST` | `127.0.0.1` | 待つアドレス |
| `PORT` | `9360` | 待つポート |
| `LOG_LEVEL` | `info`（`test` のときは `silent`） | ログの量 |
| `CORS_ORIGINS` | 空 | 許すオリジン。カンマで区切る |
| `CURSOR_SECRET` | 起動のたびに乱数で作る | カーソルに署名する鍵（32 文字以上）。**`production` では必須** |
| `RATE_LIMIT_PER_MINUTE` | `120` | 書き換えの上限。`0` で数えない |
| `MAX_DOING` | `3` | `doing` にできる数 |
| `SSE_HEARTBEAT_MS` | `15000` | SSE の心拍 |
| `SHUTDOWN_DELAY_MS` | `0` | 止める合図から、新しい接続を断るまで |
| `SHUTDOWN_TIMEOUT_MS` | `10000` | それでも終わらないとき、あきらめるまで |
| `SESSION_SECRET` | — | まだ使わない（第10部）。`production` では必須（第26章 練習問題5のまま） |

- 起動するときに1回だけ確かめ、間違っていたら、**名前と理由だけ**（値は書かない）を書いて、終了コード 1 で終わる

### 2.10 止め方

- SIGTERM・SIGINT で、`/readyz` を 503 にし、`SHUTDOWN_DELAY_MS` 待ってから、新しい接続を断る
- SSE の接続には `shutdown` のイベントを送ってから閉じる（閉じないと、`server.close()` が時間切れまで終わらない）
- 受け付け中のリクエストが終わったら、終了コード 0。`SHUTDOWN_TIMEOUT_MS` を過ぎたら、終了コード 1

## 3. 作り方のヒント

### 3.1 ファイルの分け方

第26章 9節の形にします。

| ファイル | 中身 |
| --- | --- |
| `src/server.mjs` | 起動（コンポジションルート）: `loadConfig` → logger → repo → hub → service → app → listen → shutdown |
| `src/app.mjs` | `createApp({ service, sse, logger, config, isReady })`。ミドルウェアの順番を決める |
| `src/config.mjs` | `loadConfig` |
| `src/errors.mjs` | `NotFoundError`・`ConflictError`・`ValidationError`・`PreconditionFailedError` |
| `src/routes/tasks.mjs` | `createTasksRouter({ service, cursorSecret })` と `mapDomainErrors` |
| `src/routes/list-query.mjs` | `parseListQuery` |
| `src/services/tasks.mjs` | `createTaskService({ repo, clock, maxDoing, publish })` |
| `src/repositories/memory-tasks.mjs` | `createMemoryTaskRepo()` |
| `src/middleware/` | `problem`・`requestLogger`・`rateLimit`・`idempotency` |
| `src/lib/` | HTTP にも Express にも頼らない部品（`paginate`・`signJson`・`evaluatePreconditions`・`formatEvent`・`createEventHub`） |

### 3.2 進める順番

1. `server.mjs`・`app.mjs`・`config.mjs` で、`/healthz` が答えるところまで。ログもここで入れる
2. 第26章のルート・サービス・データの層をつないで、作る・見る・変える・消すを動かす。エラーは problem+json
3. 一覧のクエリとカーソル
4. ETag・`If-None-Match`・`If-Match`（3.3節）
5. `Idempotency-Key`
6. SSE（3.4節）と、止め方
7. CORS・書き換えの回数・ヘッダ
8. 完成例のテストを動かして、通らないところを直す

### 3.3 版の確かめは、データの層で

`If-Match` を確かめるとき、「今の版を読む → 同じか比べる → 変える」の3つの間に `await` があると、その間にほかのリクエストが同じタスクを変えるかもしれません（第26章のデータの層は、メモリでも `async` です）。

完成例では、ルートで `If-Match` の形（`*`、並び、弱い ETag）を確かめて「客が見ていた版」を決め、それを `service.update(id, changes, { expectedVersion })` に渡します。データの層の `update` も `expectedVersion` を受け取り、**今の版が同じときだけ変える**（違えば `null` を返す）ようにしています。

```js
// repositories/memory-tasks.mjs
async update(id, fields, { expectedVersion } = {}) {
  const t = rows.get(id);
  if (!t) return null;
  if (expectedVersion !== undefined && t.version !== expectedVersion) return null;
  // …
}
```

これは、SQL の `UPDATE tasks SET … WHERE id = $1 AND version = $2` と同じ形です。第6部で PostgreSQL に移すときに、そのまま置き換えられます。

### 3.4 サービスは SSE を知らない

「タスクが変わったら知らせる」は、どこに書けばよいでしょう。ルートに書くと、ルートが増えるたびに書き忘れが起きます。サービスに `hub` を渡すと、サービスが SSE という HTTP の仕組みを知ることになります。

完成例では、サービスに `publish(type, task)` という**関数だけ**を渡し、変え終わった後に呼んでいます。何が起きたかを知らせるのはサービスの仕事、それをどう届けるか（SSE、第12部のキューなど）は、組み立てる `server.mjs` が決めます。

```js
// server.mjs
const service = createTaskService({ repo, clock: () => new Date(), publish: (type, task) => hub.publish(type, task) });
```

### 3.5 ミドルウェアの順番

`app.mjs` の順番には、それぞれ理由があります。

1. `requestLogger`: いちばん前。後ろで何が起きても、1行書かれる
2. ヘッダ（`nosniff`）と CORS: エラーの応答にも付くように、ルートより前
3. `/healthz`・`/readyz`: 回数の上限やボディの読み取りより前（ロードバランサが何度も呼ぶので）
4. 書き換えの回数: ボディを読む前（数えすぎたリクエストのボディを、読まずに断る）
5. `express.json({ limit: '16kb' })`
6. ルート
7. `notFound` → `mapDomainErrors` → `problemHandler`

### 3.6 curl で試す

```sh
$ B=http://127.0.0.1:9360/api/tasks
$ curl -si -X POST -H 'Content-Type: application/json' -d '{"title":"牛乳"}' $B
$ curl -si $B/1
$ curl -si -X PATCH -H 'Content-Type: application/json' -H 'If-Match: "1"' -d '{"status":"doing"}' $B/1
$ curl -sN http://127.0.0.1:9360/api/events     # 別のターミナルで。-N はためずに表示する
```

### 3.7 段階ごとの仕様とヒント

4節の完成例のテスト（25 個）は、名前の頭に番号が付いています。3.2節の順番に合わせて、段階ごとに `--test-name-pattern` で選んで確かめられます。テストを `test/` にコピーした後（4節）、`~/dev/task-api` で次のように打ちます。

```sh
$ node --test --test-name-pattern='^(1|22|25)\.' test/api.test.mjs    # 段階1
```

まだ書いていない段階のテストは失敗してかまいません。段階ごとに、そのテストだけが通ることを目標にします。

テストは1つのサーバを続けて使うので、前のテストで作ったタスクを後のテストが使うことがあります。テスト 15 は「タスクが7個以上ある」ことを前提に、段階2のテストが作ったタスクを使います。テスト 16 は、作業中（`doing`）と終わった（`done`）のタスクがあることを前提にするので、`PATCH` を作る段階4の後でないと通りません。そのため、段階3は段階2のテストと一緒に動かし、テスト 16 は段階4の後でまとめて確かめます（完成例で、表の数だけ通ることを確かめました）。

| 段階 | 作るもの | 確かめるテストの名前（`--test-name-pattern`） | 数 |
| --- | --- | --- | --- |
| 1 | 起動・設定・ログ・`/healthz`・ヘッダ | `'^(1\|22\|25)\.'` | 3 |
| 2 | 作る・見る・形の間違い・405 | `'^([2-7]\|13)\.'` | 7 |
| 3 | 一覧のクエリとカーソル | `'^([2-7]\|1[345])\.'`（段階2と一緒に） | 9 |
| 4 | ETag・`If-None-Match`・`If-Match`、変える・消す | `'^([89]\|1[012])\.'` | 5 |
| 3・4 の確かめ直し | テスト 16 を足して、段階2〜4をまとめて | `'^([2-9]\|1[0-6])\.'` | 15 |
| 5 | `Idempotency-Key` | `'^17\.'` | 1 |
| 6 | SSE と止め方 | `'^(1[89]\|20\|24)\.'` | 4 |
| 7 | CORS と書き換えの回数 | `'^(21\|23)\.'` | 2 |

#### 段階1 起動・設定・ログ

| 確かめること | 期待 |
| --- | --- |
| `GET /healthz` | 200 `{"status":"ok"}` |
| どの応答にも | `X-Content-Type-Options: nosniff`、`X-Request-Id`（送った `abc-123` はそのまま、`a b` は作り直す） |
| `PORT=abc npm start`・`NODE_ENV=production`（`CURSOR_SECRET` 無し） | 終了コード 1。ログに名前（`PORT`・`CURSOR_SECRET`）は出るが、値（`abc` など）は出ない |

ヒント1（使うもの）: 第26章 練習問題5の `loadConfig`（2.9節の表の名前を足す）、練習問題7の `requestLogger`、練習問題2の `/healthz`・`/readyz`、練習問題9の `server.mjs` の形。

ヒント2（手順）:

1. 第26章の `config.mjs` を `src/config.mjs` にコピーし、`PORT` の既定を 9360 にして、`CURSOR_SECRET`（32 文字以上、本番で必須、開発では `crypto.randomBytes(32).toString('base64url')` で作る）・`RATE_LIMIT_PER_MINUTE`・`MAX_DOING`・`SSE_HEARTBEAT_MS` を足す
2. `src/app.mjs` に `createApp({ … })` を作り、3.5節の順番の 1〜3（ログ・ヘッダ・ヘルスチェック）と、最後の `notFound`・`problemHandler` を書く
3. `src/server.mjs` で `loadConfig` → `pino` → `createApp` → `listen`。設定が間違っていたら、第26章 練習問題9と同じく JSON の1行を書いて終了コード 1

ヒント3（骨組み）:

```js
// src/server.mjs
let config;
try {
  config = loadConfig(process.env);
} catch (e) {
  console.error(JSON.stringify({ level: 60, msg: e.message }));
  process.exit(1);
}
const logger = pino({ level: config.logLevel, redact: ['req.headers.authorization', 'req.headers.cookie'] });
let ready = true;
const app = createApp({ /* ? service・sse は段階2・6で足す */ logger, config, isReady: () => ready });
const server = app.listen(config.port, config.host, () => logger.info({ port: config.port }, 'listening'));
```

#### 段階2 作る・見る・形の間違い・405

| リクエスト | 期待 |
| --- | --- |
| `POST /api/tasks` `{"title":"  牛乳 "}` | 201、`Location: /api/tasks/1`、`ETag: "1"`、`title` は `牛乳`、`status` は `todo`、`version` は 1 |
| `Content-Type: text/plain`・壊れた JSON・17KB のボディ | 415・400・413 |
| `{"title":""}`・`{"title":"a","id":5}`・`[]` | 422。`errors` に `{ "pointer": "#/title", … }` などの場所 |
| 同じ題名の、`done` でないタスクがある | 409 |
| `GET /api/tasks/1`・`/api/tasks/99`・`/api/tasks/abc` | 200・404・404 |
| `PUT /api/tasks/1`・`DELETE /api/tasks` | 405、`Allow: GET, HEAD, PATCH, DELETE`・`Allow: GET, HEAD, POST` |

ヒント1（使うもの）: 第26章 練習問題6のサービス・練習問題8のルートと `mapDomainErrors`、第25章 練習問題5の `problemHandler`・`notFound`、第23章の `resource`（405 と `Allow`）。

ヒント2（手順）:

1. 第26章の `memory-task-repo.mjs`・`task-service.mjs`・`tasks-routes.mjs`・`errors.mjs` を `src/` の3.1節の場所にコピーする
2. `server.mjs` で `repo` → `service` を作り、`createApp` に渡す。`app.mjs` で `app.use(express.json({ limit: '16kb' }))` と `app.use('/api/tasks', createTasksRouter({ service }))`、エラーハンドラは `notFound` → `mapDomainErrors` → `problemHandler` の順
3. ルートの最後に `router.all('/', …)`・`router.all('/:id', …)` で 405 と `Allow` を返す
4. 作ったときに `ETag` を付ける（`"${task.version}"`）

ヒント3（骨組み）:

```js
const etagOf = (task) => `"${task.version}"`;
const methodNotAllowed = (methods) => (req, res, next) =>
  next(new HttpProblem(405, { detail: `${req.method} は使えません`, headers: { Allow: methods.join(', ') } }));

router.post('/', requireJson, async (req, res) => {
  const task = await service.create(CreateBody.parse(req.body));
  res.status(201).location(`${req.baseUrl}/${task.id}`).set('ETag', /* ? */).json(task);
});
router.all('/', methodNotAllowed(['GET', 'HEAD', 'POST']));
router.all('/:id', methodNotAllowed(/* ? */));
```

#### 段階3 一覧のクエリとカーソル

| リクエスト | 期待 |
| --- | --- |
| `GET /api/tasks?limit=2` で、5件あるとき | `items` は2件、`nextCursor` は文字列。それを `cursor=` に入れて、最後まで重なりも抜けもなく読める。最後のページの `nextCursor` は `null` |
| `?limit=0`・`?limit=2e1`・`?page=2`・`?limit=1&limit=2`・作り変えたカーソル | 400。`errors` に `{ "parameter": "limit", … }` など |
| `?status=todo,doing`・`?due_before=2026-12-01` | 絞り込む（締め切りの無いものは `due_before` で入らない） |
| `?sort=dueDate` | 締め切りの早い順、締め切りの無いものは最後 |

ヒント1（使うもの）: 第25章 練習問題6の `parseListQuery`・練習問題7の `paginate`、第22章の `signJson`（`lib/` にコピー）。

ヒント2（手順）:

1. `parseListQuery` を `src/routes/list-query.mjs` にコピーする
2. サービスの `list` に `statuses`・`dueBefore` の絞り込みを足す
3. `paginate` を `src/lib/cursor.mjs` にコピーし、締め切りの `null` を「昇順でいちばん後ろ」にする比べ方を足す
4. ルートの `GET /` で、`parseListQuery` → `service.list` → `paginate`。`CursorError` は 400 の `{ parameter: 'cursor' }` にする

ヒント3（骨組み）:

```js
router.get('/', async (req, res) => {
  const q = parseListQuery(req.query);
  const items = await service.list({ statuses: q.status, dueBefore: q.dueBefore });
  try {
    res.json(paginate(items, { sort: q.sort, limit: q.limit, cursor: q.cursor, secret: cursorSecret }));
  } catch (err) {
    if (err instanceof CursorError) throw new HttpProblem(400, { errors: [{ parameter: 'cursor', detail: err.message }] });
    throw err;
  }
});
```

#### 段階4 ETag と If-Match

| リクエスト | 期待 |
| --- | --- |
| `GET /api/tasks/1`（`If-None-Match: "1"`） | 304、本文なし |
| `PATCH /api/tasks/1`（`If-Match` 無し）・（`If-Match: "9"`）・（`If-Match: W/"1"`） | 428・412・412 |
| `PATCH /api/tasks/1`（`If-Match: "1"`、`{"status":"done"}`） | 200、`ETag: "2"`、`completedAt` が入る。その後の `{"title":"x"}` は 409 |
| `doing` が 3 個あるときに 4 個目を `doing` に | 409 |
| `DELETE /api/tasks/1`（`If-Match` が今のもの） | 204。その後の `GET` は 404 |

ヒント1（使うもの）: 第25章 練習問題8の `evaluatePreconditions`（`lib/` にコピー）、3.3節（版の確かめはデータの層で）。

ヒント2（手順）:

1. `expectedVersion(req, id)` を作る: `service.get(id)`（無ければ 404）→ `evaluatePreconditions({ …, requireIfMatch: true })` → 428・412 なら `HttpProblem`、通れば `task.version`
2. `PATCH`・`DELETE` は、`expectedVersion` を `service.update(id, body, { expectedVersion })`・`service.remove(id, { expectedVersion })` に渡す
3. サービスとデータの層に `expectedVersion` を通し、データの層で「今の版が同じときだけ変える」（3.3節）。違えば `PreconditionFailedError` → 412
4. `GET /:id` で `If-None-Match` を確かめて 304

ヒント3（骨組み）:

```js
async function expectedVersion(req, id) {
  const task = await service.get(id);
  const r = evaluatePreconditions({ method: req.method, ifMatch: req.get('if-match'), ifNoneMatch: req.get('if-none-match'), etag: etagOf(task), exists: true, requireIfMatch: true });
  if (r === 428) throw new HttpProblem(428, { detail: 'If-Match に、読んだときの ETag を入れて送ってください' });
  if (r === 412) throw /* ? */;
  return task.version;
}
```

#### 段階5 Idempotency-Key

| リクエスト | 期待 |
| --- | --- |
| 同じ `Idempotency-Key` と同じボディで `POST` を2回 | 2回とも 201 と同じ本文。2回目に `Idempotent-Replayed: true`。タスクは1つだけ |
| 同じキーで別のボディ | 422 |
| `Idempotency-Key: a b` | 400 |

ヒント1（使うもの）: 本文 第25章 8.2節の表と [samples/idempotency-demo.mjs](../ch25-rest-api-design/samples/idempotency-demo.mjs)、`crypto.createHash('sha256')`。

ヒント2（手順）: `src/middleware/idempotency.mjs` に、キーごとに `{ hash, status, body, headers }` を覚える `Map` と、それを使うミドルウェアを作ります。キーの形を確かめ → 覚えていれば、ハッシュ（メソッド・URL・ボディ）が同じか比べて同じ応答を返す → 初めてなら「処理中」の印を置き、`res.json` を包んで、2xx の応答だけを覚えます。`POST /` のルートで `requireJson` の後にはさみます。

ヒント3（骨組み）:

```js
export function idempotency(store) {
  return (req, res, next) => {
    const key = req.get('idempotency-key');
    if (key === undefined) return next();
    if (!/^[A-Za-z0-9-]{8,64}$/.test(key)) return next(new HttpProblem(400, { detail: 'Idempotency-Key の形が正しくありません' }));
    const hash = crypto.createHash('sha256').update(`${req.method} ${req.originalUrl} ${JSON.stringify(req.body)}`).digest('hex');
    const saved = store.get(key);
    if (saved) {
      if (saved.hash !== hash) return next(new HttpProblem(422, { detail: '同じキーで、別の中身が送られました' }));
      if (saved.pending) return next(new HttpProblem(409));
      return res.status(saved.status).set(saved.headers).set('Idempotent-Replayed', 'true').json(saved.body);
    }
    store.set(key, { hash, pending: true });
    const json = res.json.bind(res);
    res.json = (body) => {
      /* ? 2xx なら status・body・Location・ETag を覚える。そうでなければ store.delete(key) */
      return json(body);
    };
    next();
  };
}
```

#### 段階6 SSE と止め方

| 確かめること | 期待 |
| --- | --- |
| `GET /api/events` をつないだまま、作る・変える・消す | `event: task.created`・`task.updated`・`task.deleted`、`data` はタスクの JSON、`id` は 1, 2, 3 |
| `Last-Event-ID: 1` でつなぎ直す | 2 と 3 が先に届く。古すぎる id には `event: reset` |
| `SSE_HEARTBEAT_MS=50` のとき | `: ping` が届く |
| SSE をつないだまま SIGTERM | `event: shutdown` が届いて閉じ、すぐに終了コード 0 |

ヒント1（使うもの）: 第27章 練習問題6の `createEventHub`・`sseRoute`、3.4節（サービスは `publish` だけを受け取る）、第26章 8節の止め方。

ヒント2（手順）:

1. `lib/` に `sse-format.mjs`・`event-hub.mjs` をコピーし、`sseRoute` につながっている `res` を覚える `Set` と、全員に `shutdown` を書いて閉じる `closeAll()` を足す
2. サービスに `publish` を渡し、作る・変える・消すの最後に `publish('task.created', task)` などを呼ぶ
3. `server.mjs` で `hub` と `sse = sseRoute(hub, …)` を作り、`createApp` に渡す。`app.get('/api/events', sse)`
4. `shutdown` の中で、`server.close()` の前に `sse.closeAll()` を呼ぶ

ヒント3（骨組み）:

```js
// lib/event-hub.mjs の sseRoute に足すもの
const open = new Set();
function handler(req, res) {
  /* 第27章と同じ。最後に open.add(res)、close で open.delete(res) */
}
handler.closeAll = () => {
  for (const res of open) res.end(formatEvent({ event: 'shutdown', data: '{"reason":"server is shutting down"}' }));
};

// server.mjs の shutdown の中
setTimeout(() => {
  sse.closeAll();
  server.close(() => {
    /* ? */
  });
}, config.shutdownDelayMs);
```

#### 段階7 CORS と書き換えの回数

| 確かめること | 期待 |
| --- | --- |
| `CORS_ORIGINS=http://localhost:5173` で、`Origin: http://localhost:5173` の GET | `Access-Control-Allow-Origin: http://localhost:5173`、`Access-Control-Expose-Headers` に `ETag` |
| `Origin: http://example.com` | `Access-Control-Allow-Origin` が付かない |
| プリフライト（`OPTIONS`、`Access-Control-Request-Headers: if-match`） | 許すヘッダに `If-Match` |
| `RATE_LIMIT_PER_MINUTE=2` で `POST` を3回 | 3回目は 429 と `Retry-After`。その間も `GET` は 200 |

ヒント1（使うもの）: 第24章の `cors` の表と練習問題5の `rateLimit`、3.5節の順番。

ヒント2（手順）: 3.5節の 2 に `cors({ origin: [...config.corsOrigins], allowedHeaders: [...], exposedHeaders: [...] })` を、4 に「GET・HEAD・OPTIONS 以外だけを数える」`rateLimit` を置きます。

ヒント3（骨組み）:

```js
app.use(cors({
  origin: [...config.corsOrigins],
  methods: ['GET', 'HEAD', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'If-Match', 'If-None-Match', 'Idempotency-Key', 'Last-Event-ID'],
  exposedHeaders: [/* ? ETag・Location など */],
}));

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const limiter = rateLimit({ windowMs: 60_000, limit: config.rateLimitPerMinute });
app.use('/api', (req, res, next) => (SAFE_METHODS.has(req.method) ? next() : limiter(req, res, next)));
```

## 4. 確かめ方

完成例のテストをコピーして、自分の API に対して動かします。テストは、サーバを別のプロセスで起動し（`127.0.0.1:9361`、一部のテストは `9362`）、HTTP だけで確かめます。中の作りが完成例と違っていても、2節の要件を満たしていれば通ります。

```sh
$ cp $N/project-task-api/solutions/test/api.test.mjs test/
$ npm test
```

完成例は 25 個のテストがすべて通ります。テストが確かめていないこと（ログの中身、同時に2つの PATCH が来たとき、`SHUTDOWN_TIMEOUT_MS` の時間切れ）は、curl やログを見て確かめてください。

## 5. もっとやるなら

- `GET /api/tasks` にも ETag を付けて、`If-None-Match` で 304 を返す（一覧の ETag は、何から作ればよいでしょう）
- `?q=` で題名を検索する（大文字と小文字、全角と半角をどう扱うか）
- OpenAPI（第25章 9.2節）で、この API の説明書を書き、Swagger UI などで表示する
- 書き換えの回数を、IP ではなく、`Idempotency-Key` やユーザー（第10部）ごとに数える
- SSE の代わりに、第27章のロングポーリングでも知らせられるようにする

## 6. Flask で作るなら

Flask では、Flask-RESTful や flask-smorest のような拡張を使って、リソースごとのクラスに `get`・`post` を書くことが多いです。入力の確かめは marshmallow や pydantic、ログは `logging`、止め方は Gunicorn が受け持ちます。

| この成果物 | Flask |
| --- | --- |
| `createTasksRouter`（Router） | Blueprint |
| zod（`CreateBody`・`parseListQuery`） | marshmallow・pydantic |
| `problemHandler` | `@app.errorhandler` |
| `requestLogger`（pino） | `logging` と、`before_request`・`after_request` |
| `loadConfig` | `app.config.from_prefixed_env()`、pydantic-settings |
| `sseRoute` | ジェネレータを返す `Response`（第27章 6節） |
| SIGTERM で止める | Gunicorn がする（`graceful_timeout`） |
| `createApp({ … })` | アプリケーションファクトリ（`create_app()`） |

Flask のアプリケーションファクトリ（`create_app()` という関数でアプリを作る書き方）は、`createApp` と同じ考え方です。テストのたびに、設定を変えた新しいアプリを作れます。

## 7. 次の部へ

- 第6部: `repositories/memory-tasks.mjs` を、PostgreSQL のものに取り替えます。`list`・`get`・`insert`・`update`（`expectedVersion` つき）・`remove` の形を変えなければ、サービスもルートも、ほぼそのままです。絞り込みとページ分けは、SQL の `WHERE` と `ORDER BY … LIMIT` に移します。冪等キーも、データベースの表に置きます
- 第7部: TypeScript にします。zod のスキーマから型を作ります（第38章）
- 第8部: React の画面から、この API と SSE を使います。CORS の設定は、そのためのものです

---

前の章: [第28章 他のフレームワークの地図](../ch28-framework-map/README.md) ／ 第5部の目次: [../README.md](../README.md)
