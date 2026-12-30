# 第6部の成果物 タスク管理 API を PostgreSQL で

第5部で作ったタスク管理 API（`~/dev/task-api`）は、データをメモリに置いていたので、サーバを止めると消えました。第6部のまとめとして、**データの層を PostgreSQL に取り替えます**。

第29〜34章で学んだことを組み合わせます。表の設計と制約（第29章）、キーセットのページ分けと version（第30章）、リポジトリの形をそろえる・制約のエラーを読み替える（第31章）、`pg` のプール・マイグレーション・アドバイザリロック（第32章）です。第5部の 25 個のテストがそのまま通り、さらに「同時に来ても正しい」「止めても残る」を確かめる 5 個のテストが通れば完成です。

| 項目 | 内容 |
| --- | --- |
| 所要時間の目安 | 1〜2時間（0節の「短く進める」。全部を自分で作ると 6〜10時間） |
| 前提 | 第5部の成果物（`~/dev/task-api`）、第29〜32章（特に、第32章の練習問題8の模範解答） |
| 作るもの | `~/dev/task-api` の新しいブランチ。`npm start` で、PostgreSQL に保存する API が `http://127.0.0.1:9460/api/tasks` に立ち上がるもの |
| 確かめ方 | 完成例のテスト（[solutions/test/api.test.mjs](solutions/test/api.test.mjs)、30 個）を、自分の API に対して動かす |

| フォルダ | 中身 |
| --- | --- |
| [starter/](starter/) | ひな形。完成例のうち、0節で自分で書く5つのメソッドだけを空にしたもの |
| [solutions/](solutions/) | 完成例（`task-api` パッケージ）。外から HTTP で確かめるテスト付き |

> **読み方**
> - 作業は、第5部で作った `~/dev/task-api` で行います。1節で、Git のブランチを作ってから始めます。
> - PostgreSQL は、第6部の `compose.yaml` のものを使います（`~/dev/part06` で `docker compose up -d --wait`）。データベース `taskapi` は、最初に作ってあります。
> - 第33章の Drizzle は使いません。第32章の `pg` で、SQL を自分で書きます（SQL を読み書きできることを優先するため。第33章 8節）。
> - 一度に全部を替えようとせず、3.2節の順番で1つずつ替えて、そのつどテストを動かしてください。

## この成果物で身につくことを、後でどこで使うか

| 身につくこと | 後で使う場面 |
| --- | --- |
| データの層だけを取り替える（形をそろえておく効き目） | 第7部（TypeScript で、データの層の型を決める）、第11部 第57章（テストで偽物に取り替える） |
| 起動のときのマイグレーションと、止めるときの `pool.end()` | 第12部（Docker・PaaS で本番に出す。マネージドの PostgreSQL） |
| 同時に来たときの正しさを、データベースで守る | 第10部（ログインした人ごとのデータ）、第12部（サーバを複数台にする） |
| テストごとにスキーマを分ける | 第11部 第57章（データベースを使うテスト） |

---

## 0. 短く進める（ひな形を使う）

早く次の部に進みたい人は、この節だけで終わりにしてかまいません。第6部の完成例を自分のリポジトリにコピーし、**データの層（`src/repositories/pg-tasks.mjs`）の SQL を書く5つのメソッド**だけを自分で書きます。表を作るマイグレーション、プール、一覧のキーセットの SQL（`listPage`）、`insert`、冪等キーの表は、完成したものを使います。1〜7節は、全部を自分で作りたい人のための詳しい説明です（仕様を調べるときに見ます）。

### 0.1 ひな形を用意する

```sh
$ cd ~/dev/part06 && docker compose up -d --wait               # PostgreSQL を動かす（1.2節）
$ cd ~/dev/task-api
$ git status                                                  # 書きかけが無いこと（nothing to commit）を確かめる
$ git switch -c part06-postgres                               # 第5部の形を残して、新しいブランチで
$ cp -R ~/dev/part06/project-task-api/solutions/. .           # 第6部の完成例をコピー（第5部のファイルを上書きする）
$ cp -R ~/dev/part06/project-task-api/starter/files/. .       # 書く5つのメソッドを空にしたファイルで上書き
$ git rm -q src/repositories/memory-tasks.mjs                 # 第6部では使わない（完成例にも無い）
$ npm ci
$ cp .env.example .env                                        # PORT が 9460 になる
$ git add -A && git commit -m "第6部のひな形"
$ npm test                                                    # 書く前は 30 個のうち 18 個が失敗する
```

- `cp -R 元/. 先` は、「元」のフォルダの**中身**を「先」にコピーし、同じ名前のファイルを上書きします。第5部で自分で書いたルートも、第6部の完成例のもの（中身はほとんど同じ）に置き換わります。何が変わったかは `git diff main --stat` で見られます
- `git rm -q ファイル` は、ファイルを消して、消したことを Git に伝えます（`-q` は表示を少なくする）。間違えても `git switch main` で第5部の形に戻れます
- 空にしたメソッドは、`// ここを書く（短く進める ①…）` の後に `throw new Error('まだ書いていません')` だけが書いてあります。同じファイルの `toTask`・`column`・`rethrow`・`insert`・`listPage` は、書いてあるものを使います（特に `insert` は、④を書くときの見本になります）

### 0.2 書く5つのメソッド（どれも `src/repositories/pg-tasks.mjs`）

**目的**: データの層を PostgreSQL に替えるために、タスクを読む・探す・数える・変える・消す SQL を書きます。プレースホルダ（第31・32章）と、版が同じときだけ変える `WHERE version = $n`（第30章）を使うのが目的です。

**作るもの**: 下の表の5個です。どれも `createPgTaskRepo(pool)` が返すオブジェクトのメソッドで、ひな形に名前と引数がもう書いてあります。中で使う `toTask`・`rethrow` も、同じファイルに書いてあります。新しい関数を足す必要はありません。

| | メソッド | すること | 戻り値 | 仕様とヒント |
| --- | --- | --- | --- | --- |
| ① | `get(id)` | `id` の1行を読む | タスク（`toTask(行)`）。無ければ `null` | 3.7節 段階1のヒント3の骨組み |
| ② | `findOpenByTitle(title, exceptId = null)` | 終わっていない（`status <> 'done'`）タスクから、題名が `title` で、id が `exceptId` でないものを1つ | タスクか `null` | 3.7節 段階2のヒント2の1とヒント3 |
| ③ | `countByStatus(status)` | その状態のタスクを数える | 数（`::int` で数にする） | 3.7節 段階2のヒント2の2 |
| ④ | `update(id, fields, { expectedVersion } = {})` | `fields` の列だけを変える。`expectedVersion` があれば `AND version = $n` を付け、版が違えば何も変えない | 変えたタスク。変えられなければ `null`。エラーは `rethrow(err)` に渡す | 3.7節 段階1の表とヒント3の骨組み、3.3節 |
| ⑤ | `remove(id, { expectedVersion } = {})` | ④と同じく、版が同じときだけ消す | 消せたら `true`（`result.rowCount > 0`） | 3.7節 段階1の表 |

**関数の形**: 5つとも `async` のメソッドで、**Promise** を返します（`await` すると、上の表の「戻り値」）。①②③⑤は失敗しません（SQL が正しければ）。④だけは、題名がぶつかると Promise が失敗します（reject。`rethrow(err)` が `ConflictError` にして投げる）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `const { rows, rowCount } = await db.query(SQL, [値…])` | 第32章 4節 | `$1`・`$2` に順に値を入れる。`rows` は行の配列、`rowCount` は返った・変わった行の数 |
| `toTask(rows[0])` | 同じファイル | 行をタスクにする。`rows[0]` が `undefined`（行が無い）なら `null` を返す |
| `id IS DISTINCT FROM $2` | （新しい書き方） | `$2` が `null` でも正しく比べる `<>`。`id <> NULL` はいつも真にならないので、`exceptId` が `null` のときに1行も合わなくなる |
| `count(*)::int AS n` と `rows[0].n` | 第32章 問題1 | 数を number で |
| `column(k)` | 同じファイル | `dueDate` → `due_date`。知らない名前なら投げる |
| `try { … } catch (err) { rethrow(err); }` | 同じファイル | 23505（同じ題名）を `ConflictError` にし、ほかはそのまま投げ直す |
| `DELETE FROM tasks WHERE id = $1 AND version = $2` | 第30章 問題7 | ⑤も④と同じく、`expectedVersion` が `undefined` なら `AND version` を付けない |

①②③を先に書きます（タスクを作るときに、サービスが②で同じ題名を探すため）。書いたら確かめます。

```sh
$ node --test --test-name-pattern='^([2-7]|13)\.' test/api.test.mjs          # ①②③を書いたら（作る・見る。7個）
$ node --test --test-name-pattern='^([89]|1[012]|2[67])\.' test/api.test.mjs  # ④⑤を書いたら（変える・消す・同時。7個）
$ npm test                                                                 # 30 個すべて
```

ヒント1（使うもの）: `db.query(SQL, 値の配列)` と、その結果の `rows`・`rowCount`（第32章 3節）、`$1`・`$2` のプレースホルダ（第31章 1節）、`RETURNING *`（第31章 3節）、同じファイルの `toTask`（行をタスクにする）・`column`（`dueDate` → `due_date` のように、決めた表から列の名前を選ぶ）・`rethrow`（23505 を `ConflictError` にする）。

ヒント2（手順）: ④は、すぐ上の `insert` と同じく「`Object.keys(fields)` → 列の名前と `$番号` を並べる → 値の配列を作る」の後に、`WHERE id = $n` と（あれば）`AND version = $m` を足し、`try` / `catch` で `rethrow` します。版が違うと UPDATE は0行になり、`rows[0]` が `undefined` なので、`toTask` が `null` を返します（それをサービスが 412 にします）。

ヒント3（骨組み）:

```js
async update(id, fields, { expectedVersion } = {}) {
  const keys = Object.keys(fields).filter((k) => k !== 'id');
  if (keys.length === 0) return this.get(id);
  const values = keys.map((k) => fields[k]);
  const sets = keys.map((k, i) => `${column(k)} = $${i + 1}`).join(', ');
  values.push(id);
  let sql = `UPDATE tasks SET ${sets} WHERE id = $${values.length}`;
  if (expectedVersion !== undefined) {
    /* ? 値を足して、AND version = $n を足す */
  }
  try {
    const { rows } = await db.query(`${sql} RETURNING *`, values);
    return /* ? */;
  } catch (err) {
    rethrow(err);
  }
},
```

### 0.3 確かめて、使う

```sh
$ npm test                                         # 30 個すべてが通れば完成
$ npm start                                        # 起動し直しても、作ったタスクが残ることを curl で確かめる
$ git add -A && git commit -m "データの層の SQL を書いた"
```

書けたら、[solutions/src/repositories/pg-tasks.mjs](solutions/src/repositories/pg-tasks.mjs) と見比べます。

## 1. 準備

### 1.1 ブランチを作る

第5部の完成した形を残しておくため、新しいブランチで作業します（第1部 第3章）。

```sh
$ cd ~/dev/task-api
$ git status                     # 書きかけが無いこと（nothing to commit）を確かめる
$ git switch -c part06-postgres  # 新しいブランチを作って、そこに移る
$ npm install --save-exact pg@8.23.1
$ mkdir -p src/db migrations
```

- `git switch -c 名前` は、今のコミットから新しいブランチを作って、そちらに移るコマンドです。うまくいかなくなったら、`git switch main`（第5部の最後の形）に戻れます。
- `pg` は、第32章で使ったものと同じバージョンです。

`package.json` の `scripts` に、マイグレーションだけを動かす `migrate` を足します。

```json
"migrate": "node --env-file-if-exists=.env src/db/migrate.mjs",
```

### 1.2 PostgreSQL を動かす

```sh
$ cd ~/dev/part06 && docker compose up -d --wait && cd ~/dev/task-api
$ (cd ~/dev/part06 && docker compose exec postgres psql -U app -d taskapi -c 'SELECT 1')
```

（`( … )` で囲むと、中の `cd` は、その中だけで効きます。終わった後も `~/dev/task-api` にいます。）

### 1.3 部品を持ってくる

第32章の部品を、コピーします。`N=~/dev/part06` としておくと、短く書けます。

```sh
$ N=~/dev/part06
$ cp $N/ch32-docker-postgres/solutions/safe-migrate.mjs src/db/migrate.mjs     # 練習問題8の模範解答
$ cp $N/ch32-docker-postgres/samples/pg-task-repo.mjs src/repositories/pg-tasks.mjs
```

コピーしたものは、そのままでは要件に足りません。何を足すかは、2節の要件と3節のヒントで考えてください。完成例では、第6部で足した所に `// 追加（第6部）:`、変えた所に `// 変更（第6部）:` のコメントを付けてあります。

## 2. 要件

第5部の成果物の要件（[../../part05-express/project-task-api/README.md](../../part05-express/project-task-api/README.md) の2節）は、**全部そのまま**です。URL・タスクの形・エラー・ETag・Idempotency-Key・SSE・止め方は変わりません。次のことを足します。

### 2.1 データを PostgreSQL に置く

- タスクは、PostgreSQL の表 `tasks` に置きます。サーバを止めて起動し直しても、残っています。
- Idempotency-Key で覚えた応答も、表に置きます。サーバを止めて起動し直しても、送り直しを見分けます。
- 書き換えの回数の上限（第24章）と、SSE のハブ（第27章）は、メモリのままでかまいません。

### 2.2 マイグレーション

- 表は、`migrations/` の SQL のファイル（`001_create_tasks.sql` など）で作ります。サーバの起動のとき、`listen` の前に、まだのものを動かします。`npm run migrate` でも動かせます。
- 2台のサーバが同時に起動しても、同じファイルを2回動かしません（アドバイザリロック。第32章 練習問題8）。
- 動かした後で書き換えられたファイルがあれば、何も動かさずに、起動をやめます（終了コード 1）。

### 2.3 同時に来ても正しい

| 場面 | 結果 |
| --- | --- |
| 同じ `If-Match` の PATCH が同時に3つ | 1つだけ 200、ほかは 412。version は1つだけ上がる |
| 同じ題名の POST が同時に5つ | 1つだけ 201、ほかは 409（problem+json） |
| 同じデータベースを使う2台のサーバに、同じ Idempotency-Key の POST が同時に | タスクは1つだけできる（ほかは、1回目と同じ 201 か、処理中の 409） |

### 2.4 設定

| 環境変数 | 意味 | 無いとき |
| --- | --- | --- |
| `DATABASE_URL` | つなぎ先（`postgres://ユーザー:パスワード@ホスト:ポート/データベース`） | 開発とテストでは `postgres://app:dev-only-password@127.0.0.1:5433/taskapi`。**本番（`NODE_ENV=production`）では起動しない** |
| `DATABASE_SCHEMA` | テーブルを置くスキーマ（英小文字・数字・`_`）。テストが使う | `public` |
| `DATABASE_POOL_MAX` | プールの接続の数（1〜100） | `10` |
| `PORT` | 待つポート | `9460`（第5部は 9360） |

- データベースにつなげないときは、ログに理由を書いて、終了コード 1 で止まります。ログに書く URL のパスワードは `***` に隠します。

### 2.5 止め方

- SIGTERM で止めるとき、第5部の手順の最後（リクエストが全部終わった後）に、`pool.end()` でプールの接続を閉じます。

## 3. 作り方のヒント

### 3.1 ファイルの分け方

第5部の形に、`db/` と `migrations/` が増えます。

```text
task-api/
├── migrations/
│   ├── 001_create_tasks.sql            表 tasks・部分ユニークインデックス・並べ方の索引
│   └── 002_create_idempotency_keys.sql 表 idempotency_keys
└── src/
    ├── config.mjs                      DATABASE_URL などを足す
    ├── server.mjs                      プール → migrate → repo。止めるときに pool.end()
    ├── db/
    │   ├── pool.mjs                    createPool（date を文字列で）・redactUrl
    │   └── migrate.mjs                 第32章 練習問題8
    ├── repositories/
    │   ├── pg-tasks.mjs                memory-tasks.mjs の代わり
    │   └── pg-idempotency.mjs          冪等キーの store
    ├── middleware/idempotency.mjs      store を async に
    ├── services/tasks.mjs              データの層への頼み方を少し変える
    ├── routes/tasks.mjs                一覧を listPage に
    └── lib/cursor.mjs                  作る・読むだけに
```

### 3.2 進める順番

1. `migrations/001_create_tasks.sql` を書く。第5部のタスクの形（`id`・`title`・`status`・`dueDate`・`createdAt`・`updatedAt`・`completedAt`・`version`）を列にし、題名の長さと status は `CHECK`、終わっていないタスクの題名は部分ユニークインデックスにする（第31章 0・6節、第32章 8.1節）。
2. `src/db/pool.mjs` と `src/db/migrate.mjs` を書き、`npm run migrate` で表ができることを psql で確かめる。
3. `config.mjs` に 2.4節の設定を足す。
4. `src/repositories/pg-tasks.mjs` を、`memory-tasks.mjs` と同じ形（`list`・`get`・`insert`・`update`・`remove`）で書き、`server.mjs` で取り替える。**ここで `npm test` を動かす**（テストの準備は4節）。第5部の 25 個のうち、ほとんどが通るはずです。
5. サービスの「全部を読んで探す」所（題名の重なり、作業中の数、一覧）を、データの層の問い合わせに替える（3.3節）。
6. 一覧のページ分けを SQL にする（3.4節）。
7. 冪等キーを表に置く（3.5節）。
8. 止めるときの `pool.end()`、つなげないときの終了コード 1（パスワードを隠す）。

### 3.3 サービスは「全部を読む」をやめる

第5部のサービスは、`repo.list()` で全部を読んでから、JavaScript で探していました。タスクが1万個あると、POST のたびに1万行を読むことになります。データの層に、目的ごとの問い合わせを足します。

| 第5部 | 第6部 |
| --- | --- |
| `(await repo.list()).some((x) => … x.title === title)` | `repo.findOpenByTitle(title, exceptId)`（`WHERE status <> 'done' AND title = $1`） |
| `(await repo.list()).filter((t) => t.status === 'doing').length` | `repo.countByStatus('doing')`（`SELECT count(*)::int …`） |
| `service.list()` → ルートの `paginate` | `service.listPage(…)` → `repo.listPage(…)`（3.4節） |

それでも、同じ題名の POST が**同時に**来ると、2つとも「重なっていない」と確かめてから INSERT することがあります。そのときは、部分ユニークインデックスが2つ目の INSERT を 23505 で止めます。データの層で、制約の名前（`err.constraint === 'tasks_open_title'`）を見て、サービスの言葉の `ConflictError` に読み替えると、ルートはそのまま 409 にします（第31章 6節、第32章 7節）。

### 3.4 一覧を1つの SQL に

第5部の `paginate`（`lib/cursor.mjs`）は、全部を並べ替えてから、カーソルの後ろを切り出していました。これを、第30章 6節のキーセットの SQL にします。

```sql
SELECT * FROM tasks
WHERE status = ANY($1::text[])                                -- ?status=todo,doing（あれば）
  AND due_date < $2                                           -- ?due_before=…（あれば）
  AND (created_at > $3 OR (created_at = $3 AND id > $4))      -- カーソル（前のページの最後）より後ろ（あれば）
ORDER BY created_at ASC, id ASC
LIMIT $5                                                      -- limit + 1
```

- `status = ANY($1::text[])` は、「配列 `$1` の中のどれか」です。`pg` は、JavaScript の配列を PostgreSQL の配列として渡します。
- 並べる列は、利用者の文字列をそのまま SQL に入れず、`{ createdAt: 'created_at', … }` のように自分で書いた表から選びます（第31章 練習問題2）。
- `-createdAt`（大きい順）なら、`>` を `<` に、`ASC` を `DESC` にします。
- **締め切り（`due_date`）には `NULL` がある**ので、カーソルの条件に気をつけます。PostgreSQL は、`ORDER BY due_date ASC` では `NULL` を最後に、`DESC` では最初に並べます（第5部の `cmp` と同じ並べ方です）。前のページの最後が `NULL` のときと、そうでないときで、条件が変わります。テスト 16 は、`NULL` を含む並べ方で、カーソルで最後まで重なりも抜けもなく読めるかを確かめます。
- `title` で並べるときは、`title COLLATE "C"` にします。データベースの決まりの並べ方は、言語ごとの辞書の順なので、テストが JavaScript の `sort()` で作る順と変わることがあります。`COLLATE "C"` は、文字の番号の順です。
- `lib/cursor.mjs` には、カーソルを作る（`encodeCursor`）と読む（`decodeCursor`）だけが残ります。

### 3.5 冪等キーを表に置く

第5部の `idempotency` ミドルウェアは、`store.get(key)` で探して、無ければ `store.set(key, running)` していました。データベースに置くと、2台のサーバが同時に `get` して、両方が「無い」と思うことがあります。「無ければ自分のものにする」を、1つの SQL にします。

```sql
INSERT INTO idempotency_keys (key, fingerprint, status, expires_at)
VALUES ($1, $2, 'running', now() + interval '24 hours')
ON CONFLICT (key) DO NOTHING
RETURNING key
```

1行返れば自分のもの、返らなければ、もうだれかのものです（`SELECT` で読んで、第5部と同じく 422・409・送り直しを決めます）。データベースの store のメソッドは `async` になるので、ミドルウェアも `await` で呼ぶように変えます。期限の切れたものは、ときどき `DELETE … WHERE expires_at <= now()` で消します。

### 3.6 server.mjs の順番

```text
loadConfig → logger → createPool → migrate（失敗したら pool.end() して終了コード 1）
  → createPgTaskRepo・createPgIdempotencyStore → hub → service → app → listen
SIGTERM → … → server.close → pool.end()
```

- `pool.on('error', …)` を付けます。使っていない接続が、データベースの再起動などで切れたときのエラーで、受け取らないとプロセスが落ちます。
- ログに URL を書くときは、`url.replace(/:[^:@/]*@/, ':***@')` でパスワードを隠します。

### 3.7 段階ごとの仕様とヒント

4節の完成例のテスト（30 個）は、名前の頭に番号が付いています。3.2節の順番に合わせて、段階ごとに `--test-name-pattern` で選んで確かめられます。テストを `test/` にコピーした後（4節）、`~/dev/task-api` で次のように打ちます。

```sh
$ node --test --test-name-pattern='^(6|1[01]|27)\.' test/api.test.mjs    # 段階2
```

テストは1つのサーバを続けて使うので、前のテストで作ったタスクを後のテストが使うことがあります（テスト 15 は「タスクが7個以上ある」、テスト 16 は「作業中と終わったタスクがある」ことを前提にします）。そのため段階3は、前のテストと一緒に動かす形にしてあります。下の表の数だけ通ることを、完成例で確かめました。

| 段階 | 作るもの（3.2節の番号） | 確かめるテストの名前（`--test-name-pattern`） | 数 |
| --- | --- | --- | --- |
| 1 | 表・プール・マイグレーション・データの層の取り替え（1〜4） | `'^([1-57-9]\|1[23])\.'` と `'^(1[89]\|2[0-3])\.'` | 10 と 6 |
| 2 | 目的ごとの問い合わせ（5、3.3節） | `'^(6\|1[01]\|27)\.'` | 4 |
| 3 | 一覧を1つの SQL に（6、3.4節） | `'^([2-9]\|1[0-6])\.'` | 15 |
| 4 | 冪等キーを表に（7、3.5節） | `'^(17\|29)\.'` | 2 |
| 5 | 止め方・つなげないとき・同時の書き換え（8、3.6節） | `'^(2[4-68]\|30)\.'` | 5 |

#### 段階1 表・プール・マイグレーション・データの層の取り替え

| 確かめること | 期待 |
| --- | --- |
| `npm run migrate`（1回目） | `動かしました: 001_create_tasks.sql, 002_create_idempotency_keys.sql` |
| `npm run migrate`（2回目） | `もう最新です` |
| psql の `\dt` | `tasks`・`idempotency_keys`・`schema_migrations` の3つの表 |
| `due_date` を読む | `'2026-11-12'` の文字列（Date ではない。第32章 4.2節） |
| `created_at` などを返す | 第5部と同じ ISO 8601 の文字列（`toISOString()`） |
| テスト 1〜5・7〜9・12・13 と 18〜23 | すべて通る（第5部から動きは変わらない） |

`createPgTaskRepo(db)` の形（第5部の `memory-tasks.mjs` と同じ名前のメソッド）:

| メソッド | 何をするか | 戻り値 |
| --- | --- | --- |
| `get(id)` | 1件を読む | タスク。無ければ `null` |
| `insert(fields)` | 1件を足す（`id` はデータベースが付ける） | 足したタスク |
| `update(id, fields, { expectedVersion })` | `expectedVersion` があれば、版が同じときだけ変える | 変えたタスク。版が違う・無いなら `null` |
| `remove(id, { expectedVersion })` | 消す | 消せたら `true` |

ヒント1（使うもの）: 第32章 8.1節のマイグレーションの SQL と 8.2節の `pg-task-repo.mjs`、第32章 練習問題8の `safe-migrate.mjs`（`src/db/migrate.mjs` にコピー）、第32章 4.2節の `setTypeParser`、第31章 2節の行とタスクの変換（`toTask`）。

ヒント2（手順）:

1. `migrations/001_create_tasks.sql` に表 `tasks` を書く。列は `id`（`GENERATED ALWAYS AS IDENTITY`）・`title`・`status`・`due_date`（`date`）・`created_at`・`updated_at`・`completed_at`（`timestamptz`）・`version`。`CHECK` に名前を付け、部分ユニークインデックス `tasks_open_title` も作る。`002_create_idempotency_keys.sql` は 3.5節の列（`key` が主キー、`fingerprint`・`status`・`response`（`jsonb`）・`expires_at`）
2. `src/db/pool.mjs` に `createPool({ url, schema, max })` を書く。`schema` があれば `options: '-c search_path=' + schema`（4節のテストが使う）
3. `src/db/migrate.mjs` を書き、`npm run migrate` を2回打って、上の表の出力になるか確かめる
4. `pg-tasks.mjs` に、上の表の4つと、今まで通りの一覧（いったん `SELECT * FROM tasks ORDER BY id` で全部を読む `list()`）を書き、`server.mjs` で `createMemoryTaskRepo()` を取り替える
5. 段階1のテストを動かす

ヒント3（骨組み）:

```js
// src/repositories/pg-tasks.mjs
const iso = (d) => (d === null ? null : d.toISOString());
function toTask(row) {
  if (!row) return null;
  return { id: row.id, title: row.title, status: row.status, dueDate: row.due_date, createdAt: iso(row.created_at), /* ? updatedAt・completedAt・version */ };
}

export function createPgTaskRepo(db) {
  return {
    async get(id) {
      return toTask((await db.query('SELECT * FROM tasks WHERE id = $1', [id])).rows[0]);
    },
    async update(id, fields, { expectedVersion } = {}) {
      // SET の列は、自分で書いた表（{ title: 'title', dueDate: 'due_date', … }）から選ぶ（第31章 練習問題2）
      let sql = `UPDATE tasks SET /* ? 列 = $1, … */ WHERE id = $n`;
      if (expectedVersion !== undefined) sql += ' AND version = $m'; // 版が違えば 0 行 → null
      const { rows } = await db.query(`${sql} RETURNING *`, /* ? 値の配列 */);
      return toTask(rows[0]);
    },
    /* ? list・insert・remove */
  };
}
```

#### 段階2 目的ごとの問い合わせ

| 確かめること | 期待 |
| --- | --- |
| `repo.findOpenByTitle('牛乳')`（終わっていない「牛乳」がある） | そのタスク |
| `repo.findOpenByTitle('牛乳', 3)`（あるのは id 3 だけ） | `null`（自分自身は数えない。題名を変えずに PATCH したとき） |
| `repo.countByStatus('doing')`（作業中が2つ） | `2`（数。文字列ではない） |
| 同じ題名の POST が5つ同時（テスト 27） | 201 が1つ、409 が4つ |

ヒント1（使うもの）: 3.3節の表、第32章 7節のエラーコード（23505 と `err.constraint`）、第31章 6節の「データベースのエラーをサービスの言葉に」。

ヒント2（手順）:

1. `findOpenByTitle(title, exceptId = null)` を書く。`id IS DISTINCT FROM $2` は「`$2` が `null` でも正しく比べる `<>`」です（`id <> NULL` は、いつも真にならない）
2. `countByStatus(status)` を書く。`count(*)` は `pg` では文字列で来るので、SQL で `::int` にする（第32章 4.1節）
3. サービスの `(await repo.list()).some(…)`・`.filter(…).length` を、この2つに取り替える
4. `insert`・`update` で 23505 かつ `err.constraint === 'tasks_open_title'` なら `ConflictError` を投げる（ルートが 409 にする）

ヒント3（骨組み）:

```js
async findOpenByTitle(title, exceptId = null) {
  const { rows } = await db.query(
    "SELECT * FROM tasks WHERE status <> 'done' AND title = $1 AND id IS DISTINCT FROM $2 LIMIT 1",
    [title, exceptId],
  );
  return toTask(rows[0]);
},
async countByStatus(status) {
  const { rows } = await db.query(/* ? count(*)::int AS n */, [status]);
  return rows[0].n;
},

function rethrow(err) {
  if (err.code === '23505' && err.constraint === /* ? */) {
    throw new ConflictError('同じ題名の、終わっていないタスクがあります', { cause: err });
  }
  throw err;
}
```

#### 段階3 一覧を1つの SQL に

`repo.listPage(q)` の引数と戻り値:

| 名前 | 型 | 意味 |
| --- | --- | --- |
| `q.statuses` | 文字列の配列か `undefined` | `?status=todo,doing` |
| `q.dueBefore` | `'YYYY-MM-DD'` か `undefined` | `?due_before=` |
| `q.sort` | `'createdAt'`・`'-createdAt'`・`'dueDate'`・`'-dueDate'`・`'title'`・`'-title'` | 並べ方。`-` は大きい順 |
| `q.limit` | 数 | 1ページの数 |
| `q.after` | `{ v, id }` か `undefined` | カーソルの中身（前のページの最後の、並べる列の値と id） |
| 戻り値 | `{ items, hasMore }` | `limit + 1` 件読んで、あふれたら `hasMore: true` |

締め切りで並べるときのカーソルの条件（`NULL` は小さい順では最後、大きい順では最初）:

| 並べ方 | 前のページの最後の値 | 次のページの条件 |
| --- | --- | --- |
| 小さい順 | 値がある（`v`） | `due_date > v OR (due_date = v AND id > after.id) OR due_date IS NULL` |
| 小さい順 | `NULL` | `due_date IS NULL AND id > after.id` |
| 大きい順 | 値がある（`v`） | `due_date < v OR (due_date = v AND id < after.id)` |
| 大きい順 | `NULL` | `(due_date IS NULL AND id < after.id) OR due_date IS NOT NULL` |

ヒント1（使うもの）: 3.4節の SQL、第30章 6節のキーセット（`limit + 1`）、第31章 練習問題2の「列は表から選ぶ」、`status = ANY($1::text[])`。

ヒント2（手順）:

1. 並べ方の表 `{ createdAt: 'created_at', dueDate: 'due_date', title: 'title COLLATE "C"' }` を作り、`sort` の頭の `-` を外して引く。表に無ければ例外
2. 値を配列に足して `$n` を返す小さな関数 `$(v)` を作り、`WHERE` の条件を配列 `where` に足していく
3. `after` があれば、上の表の条件を足す（`createdAt`・`title` には `NULL` が無いので、「値がある」の行だけが使われる）
4. `ORDER BY 列 ASC, id ASC`（大きい順なら両方 `DESC`）、`LIMIT $(limit + 1)`
5. ルートは `repo.listPage` の結果から、最後のタスクで `nextCursor` を作る（`lib/cursor.mjs` の `encodeCursor`）

ヒント3（骨組み）:

```js
async listPage({ statuses, dueBefore, sort, limit, after }) {
  const desc = sort.startsWith('-');
  const col = SORT_COLUMNS[desc ? sort.slice(1) : sort];
  const values = [];
  const $ = (v) => {
    values.push(v);
    return `$${values.length}`;
  };
  const where = [];
  if (statuses && statuses.length > 0) where.push(`status = ANY(${$(statuses)}::text[])`);
  if (dueBefore !== undefined) where.push(/* ? */);
  if (after !== undefined) {
    /* ? 上の表の4通り */
  }
  const dir = desc ? 'DESC' : 'ASC';
  const sql = `SELECT * FROM tasks ${where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY ${col} ${dir}, id ${dir} LIMIT ${$(limit + 1)}`;
  const { rows } = await db.query(sql, values);
  return { items: rows.slice(0, limit).map(toTask), hasMore: /* ? */ };
},
```

#### 段階4 冪等キーを表に

`createPgIdempotencyStore(db)` の形（第5部のメモリの store と同じ役目。どれも `async`）:

| メソッド | 何をするか | 戻り値 |
| --- | --- | --- |
| `claim(key, fingerprint)` | 無ければ `running` で入れて自分のものにする | 自分のものにできたら `null`。あれば覚えているもの `{ fingerprint, status, response }` |
| `complete(key, response)` | 応答を覚えて `done` にする | なし |
| `delete(key)` | 消す（処理が失敗したとき） | なし |
| `purgeExpired()` | 期限の切れたものをまとめて消す | 消した数 |

| 確かめること | 期待 |
| --- | --- |
| 同じキーの POST を2回（テスト 17） | 2回目は1回目と同じ 201 の応答。タスクは1つ |
| 2台のサーバに、同じキーの POST が同時に（テスト 29） | できるタスクは1つ |

ヒント1（使うもの）: 3.5節の `INSERT … ON CONFLICT DO NOTHING RETURNING`、第30章 7節の冪等キー、第5部の `middleware/idempotency.mjs`。

ヒント2（手順）:

1. `claim` で、まず期限の切れた同じキーを消す（`DELETE … WHERE key = $1 AND expires_at <= now()`）
2. `INSERT … ON CONFLICT (key) DO NOTHING RETURNING key` を動かし、1行返れば `null` を返す
3. 返らなければ `SELECT fingerprint, status, response …` で読んで返す
4. ミドルウェアの `store.get` と `store.set` の2回を、`await store.claim(key, fingerprint)` の1回に替える。ほかの store の呼び出しにも `await` を付ける
5. `response` は `jsonb` の列なので、入れるときは `JSON.stringify(response)`、読むと（`pg` が）オブジェクトに戻す

ヒント3（骨組み）:

```js
async claim(key, fingerprint) {
  await db.query('DELETE FROM idempotency_keys WHERE key = $1 AND expires_at <= now()', [key]);
  const inserted = await db.query(
    `INSERT INTO idempotency_keys (key, fingerprint, status, expires_at)
     VALUES ($1, $2, 'running', now() + interval '24 hours')
     ON CONFLICT (key) DO NOTHING
     RETURNING key`,
    [key, fingerprint],
  );
  if (inserted.rowCount === 1) return null; // 自分のもの
  const { rows } = await db.query(/* ? */, [key]);
  return rows[0];
},
```

#### 段階5 止め方・つなげないとき・同時の書き換え

| 確かめること | 期待 |
| --- | --- |
| 同じ `ETag` で PATCH が3つ同時（テスト 26） | 200 が1つ、412 が2つ。`version` は 2 |
| サーバを止めて起動し直す（テスト 28） | タスクも冪等キーも残っている |
| `DATABASE_URL=postgres://app:秘密@127.0.0.1:1/taskapi` で起動（テスト 30） | 終了コード 1。ログに `app:***@127.0.0.1:1` は出るが、`秘密` は出ない |
| SIGTERM（テスト 24） | SSE に `shutdown` を送り、`pool.end()` してから終了コード 0 |

ヒント1（使うもの）: 3.6節の順番、第26章の止め方、`redactUrl`（`url.replace(/:[^:@/]*@/, ':***@')`）、第32章 5節の `pool.end()`。

ヒント2（手順）:

1. テスト 26 は、段階1の `update` の `AND version = $m` が正しければ通る（データベースが1つずつ版を比べる）
2. `server.mjs` で `migrate(pool)` を `try` で囲み、失敗したら `logger.fatal({ err, database: redactUrl(url) }, …)` → `await pool.end()` → `process.exit(1)`
3. `pool.on('error', …)` を付ける
4. `server.close` の後で `await pool.end()` する

ヒント3（骨組み）:

```js
// src/server.mjs
const pool = createPool({ url: config.databaseUrl, schema: config.databaseSchema, max: config.databasePoolMax });
pool.on('error', (err) => logger.error({ err }, 'データベースの接続が切れました'));
try {
  await migrate(pool);
} catch (err) {
  logger.fatal({ err, database: /* ? */ }, 'データベースを準備できませんでした');
  await pool.end();
  process.exit(1);
}
```

## 4. 確かめ方

完成例のテストをコピーして、自分の API に対して動かします。テストは、サーバを起動するたびに、データベース `taskapi` の中に新しいスキーマを作り、`DATABASE_SCHEMA` で渡します。自分のサーバは、`DATABASE_SCHEMA` を受け取って、プールの `options: '-c search_path=スキーマ'` に渡し、起動のときにマイグレーションを動かせば、テストのたびに空の表から始まります（第32章の練習問題のテストと同じ仕組みです）。

```sh
$ cp ~/dev/part06/project-task-api/solutions/test/api.test.mjs test/
$ npm test
```

完成例は 30 個のテストがすべて通ります。1〜25 は第5部と同じ、26〜30 は 2節で足した要件です。終わったら、コミットします。

```sh
$ git add -A
$ git commit -m "データを PostgreSQL に置く"
```

ブランチを `main` に入れるかどうかは、自分で決めてください（GitHub を使っているなら、プルリクエストにして見比べると、変えた所がよく分かります）。

## 5. もっとやるなら

- 作業中（`doing`）の数の上限は、同時に変えられると超えることがあります（サービスが数えてから変えるまでの間に、ほかの人も変えられる）。トランザクションの中で `SELECT … FOR UPDATE` するか、アドバイザリロックをかけて、1つずつにしてみる（第32章 6節）
- 書き換えの回数の上限を、Redis に数える（第34章 練習問題8）。2台のサーバで、合わせて数えられるようになる
- SSE のハブを、Redis の Pub/Sub でサーバの間につなぐ（第34章 練習問題7）。2台目で変えたタスクも、1台目につながっている画面に届くようになる
- `GET /api/tasks/:id` に Redis のキャッシュをかぶせる（第34章 練習問題6）。まず、遅いかどうかを測ってから
- `/readyz` で、データベースにつながるか（`SELECT 1`）も確かめる。つながらない間は、ロードバランサがリクエストを送らないようにできる（第12部）
- 第33章の Drizzle で、データの層をもう1つ書いてみる。`createPgTaskRepo` と同じ形にすれば、`server.mjs` の1行で取り替えられる

## 6. Flask で作るなら

| この成果物 | Flask |
| --- | --- |
| `pg` の `Pool` | Flask-SQLAlchemy の `db`（中で SQLAlchemy の接続のプールを持つ） |
| `migrations/*.sql` と `migrate.mjs` | Flask-Migrate（Alembic）の `flask db upgrade` |
| `createPgTaskRepo`（SQL を自分で書く） | `db.session.execute(db.select(Task).where(…))`、か `text('SELECT …')` |
| `UPDATE … WHERE version = $n` | SQLAlchemy の `version_id_col`（版の確かめを ORM がする） |
| `INSERT … ON CONFLICT DO NOTHING` | `sqlalchemy.dialects.postgresql.insert(…).on_conflict_do_nothing()` |
| テストごとのスキーマ | pytest のフィクスチャで、テストごとにトランザクションを始めて、最後に ROLLBACK する、が多い |

## 7. 次の部へ

- 第7部: TypeScript にします。データの層の形（`listPage`・`get`・`insert` …）を、型（`interface TaskRepo`）として書きます。SQL の結果の行にも型を付けます
- 第8部: React の画面から、この API を使います。データが残るので、画面を作り直しても、前のタスクが見えます
- 第10部: ログインを足し、タスクを「だれのものか」で分けます（表に `user_id` を足すマイグレーション）

---

前の章: [第34章 キャッシュと Redis 入門](../ch34-redis/README.md) ／ 第6部の目次: [../README.md](../README.md) ／ 次: [第35章 TypeScript の基礎](../../part07-typescript/ch35-ts-basics/README.md)
