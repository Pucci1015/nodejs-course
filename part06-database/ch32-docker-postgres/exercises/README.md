# 第32章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part06/ch32-docker-postgres/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | `$1` で値を渡して探す | [pg-queries.mjs](pg-queries.mjs)、[pg-queries.test.mjs](pg-queries.test.mjs) | 4 |
| 2 | 基本 | PostgreSQL の型で表を作る | [comments-sql.mjs](comments-sql.mjs)、[comments-sql.test.mjs](comments-sql.test.mjs) | 3 |
| 3 | 基本 | 接続を借りて必ず返す | [with-client.mjs](with-client.mjs)、[with-client.test.mjs](with-client.test.mjs) | 5, 6.1 |
| 4 | 基本 | Docker と Compose（調べる問題） | このページ | 1, 2 |
| 5 | 応用 | タスクにタグを付ける（多対多・配列） | [task-tags.mjs](task-tags.mjs)、[task-tags.test.mjs](task-tags.test.mjs) | 4.2, 6.1 |
| 6 | 応用 | 仕事を取り合わない列（`SKIP LOCKED`） | [job-queue.mjs](job-queue.mjs)、[job-queue.test.mjs](job-queue.test.mjs) | 6.2 |
| 7 | 応用 | エラーを、制約の名前で分かる文に | [pg-problem.mjs](pg-problem.mjs)、[pg-problem.test.mjs](pg-problem.test.mjs) | 7 |
| 8 | 発展 | 同時に起動しても安全なマイグレーション | [safe-migrate.mjs](safe-migrate.mjs)、[safe-migrate.test.mjs](safe-migrate.test.mjs) | 8.1 |
| 9 | 発展 | PostgreSQL を使う関数のバグを直す | [buggy-store.mjs](buggy-store.mjs)、[buggy-store.test.mjs](buggy-store.test.mjs) | 4〜6 |

**発展**（8・9）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

- テストは PostgreSQL を使います。先に `docker compose up -d --wait` で動かしておきます（`docker compose ps` で `healthy` なら大丈夫です）。動いていないと、`PostgreSQL につながりません` というエラーになります。
- テストは、テストごとに PostgreSQL の中に新しい**スキーマ**（テーブルを入れる箱。`test_` で始まる名前）を作り、そこに本文3節と同じ5つのタスクを入れてから、関数を呼びます。テストが終わると、スキーマごと消します。本文で作った `tasks` には触りません（[pg-test.mjs](pg-test.mjs)。書き換えなくてよいファイルです）。
- 問題4以外は、`○○.mjs` の「ここを書く」を埋め（問題9はバグを直し）、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。最初に失敗する数は、問題1 4個、2 5個、3 4個（5個のうち）、5 5個、6 3個、7 5個、8 4個、9 5個です。
- テストの名前は `findByStatus: …` のように、関数の名前から始まるものが多いです。1つだけ確かめたいときは `node --test --test-name-pattern='^findByStatus' pg-queries.test.mjs` のように、名前の頭を渡します。
- [with-transaction.mjs](with-transaction.mjs)（本文6.1節）と [pg-errors.mjs](pg-errors.mjs)（本文7節）は、本文と同じ部品です。

---

## 基本

### 問題1 `$1` で値を渡して探す

**目的**: 第31章の練習問題1を、PostgreSQL の `pool.query` と `$1` で書き直します。SQLite との違い（`$1`・`async`・型）を確かめます。

**作るもの**: [pg-queries.mjs](pg-queries.mjs) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `findByStatus(pool, status)` | 関数 | その状態のタスクの題名の配列を返す | する |
| `searchTitle(pool, word)` | 関数 | 題名に `word` を含むタスクの行を返す | する |
| `countByStatus(pool)` | 関数 | 状態ごとの数のオブジェクトを返す（`count` は文字列で返るので数にする） | する |
| `overdue(pool, { date, limit })` | 関数 | `date` より前が締め切りの、終わっていないタスクの題名を返す | する |

**関数の形**: 4つとも `async` で、**Promise** を返します（`await` すると配列か、数のオブジェクト）。SQL が間違っていれば、Promise が失敗します（考えなくてよい）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `const { rows } = await pool.query(SQL, [値1, 値2])` | 本文4節 | `$1`・`$2` に配列の順に値を入れる。`rows` は行の配列（ふつうのオブジェクトなので `{ ...r }` は要らない） |
| `title ILIKE $1` に `` `%${word}%` `` | （新しい書き方） | `LIKE` と同じく「含む」で、英字の大文字と小文字を区別しない（PostgreSQL だけの書き方） |
| `count(*)::int AS n` | 本文4.2節 | `count(*)` は文字列で返るので、`::int` で数にする（`Number(r.n)` でもよい） |
| 先に `{ todo: 0, doing: 0, done: 0 }` を作って入れ替える | 第31章 問題5 | 行の無い状態も 0 にする |


[pg-queries.mjs](pg-queries.mjs) に、タスクを探す関数を4つ書いてください（本文4節）。第31章の練習問題1を、PostgreSQL で書き直す問題です。どの関数も `async` で、`pool.query` を使います。

| 関数 | 返すもの |
| --- | --- |
| `findByStatus(pool, status)` | `status` が同じタスクの `title` の配列（`id` の順） |
| `searchTitle(pool, word)` | `title` に `word` を含むタスクの `{ id, title }` の配列（`id` の順）。英字の大文字と小文字は区別しない（`'let'` で `Let's ストレッチ` が見つかる） |
| `countByStatus(pool)` | `{ todo: 数, doing: 数, done: 数 }`。数は number。1つも無い status も `0` |
| `overdue(pool, { date, limit })` | 終わっていなくて、`due_date` が `date` より前のタスクの `title` の配列（`due_date` の順に、`limit` 個まで） |

本文3節の5つのタスクでの例:

| 呼び出し | 戻り値 |
| --- | --- |
| `await findByStatus(pool, 'todo')` | `['本を返す', "Let's ストレッチ", '報告書を書く']` |
| `await searchTitle(pool, 'let')` | `[{ id: 4, title: "Let's ストレッチ" }]` |
| `await countByStatus(pool)` | `{ todo: 3, doing: 1, done: 1 }`（`'3'` ではなく数の `3`） |
| `await overdue(pool, { date: '2026-11-13', limit: 5 })` | `['報告書を書く', '本を返す']` |

```sh
$ node --test pg-queries.test.mjs
ℹ pass 4
ℹ fail 0
```

ヒント1（使うもの）: 本文4.1節の `pool.query(SQL, [値])` と `result.rows`、4.2節の型の表（`count(*)` は文字列、`::int`）、第31章 練習問題1の SQL。

ヒント2（手順）:

1. 第31章の SQL の `?` を `$1`・`$2` にし、値は配列で渡します。名前付き（`$date`）は使えないので、`overdue` は `$1`・`$2` にします。
2. `searchTitle` の `LIKE` を `ILIKE`（英字の大文字・小文字を区別しない `LIKE`）にします。PostgreSQL の `LIKE` は区別します（SQLite とは違います）。
3. `countByStatus` は `SELECT status, count(*)::int AS n FROM tasks GROUP BY status` を読み、先に作った `{ todo: 0, doing: 0, done: 0 }` に入れます。
4. `pool.query` の結果の行は、ふつうのオブジェクトなので、`{ id, title }` の行は `rows` をそのまま返せます。

ヒント3（骨組み）:

```js
export async function findByStatus(pool, status) {
  const { rows } = await pool.query('SELECT title FROM tasks WHERE status = $1 ORDER BY id', [status]);
  return rows.map((r) => r.title);
}
export async function searchTitle(pool, word) {
  const { rows } = await pool.query(/* ILIKE を使う SQL */, [`%${word}%`]);
  return rows;
}
export async function countByStatus(pool) {
  const counts = { todo: 0, doing: 0, done: 0 };
  const { rows } = await pool.query(/* ? */);
  for (const r of rows) counts[r.status] = r.n;
  return counts;
}
export async function overdue(pool, { date, limit }) {
  const { rows } = await pool.query(/* $1 と $2 */, [date, limit]);
  return rows.map((r) => r.title);
}
```

### 問題2 PostgreSQL の型で表を作る

**目的**: PostgreSQL の型（`bigint`・`timestamptz`・`text` など）で、コメントの表を作ります。

**作るもの**: `comments-sql.mjs` の定数 `COMMENTS_SQL` に、表を作る SQL を書く（関数は作らない）

タスクに付けるコメントの表 `comments` を作る SQL を、[comments-sql.mjs](comments-sql.mjs) の `COMMENTS_SQL` に書いてください（本文3節）。テストは、`tasks` がある所で、この SQL を動かします。

| 列 | 決まり |
| --- | --- |
| `id` | 1, 2, 3, … と自動で付く主キー |
| `task_id` | `tasks` の `id` を指す外部キー。`NULL` は不可。タスクを消したら、そのコメントも消える |
| `body` | 文字列。`NULL` は不可。1〜500 文字 |
| `created_at` | タイムゾーンつきの時刻。`NULL` は不可。書かなければ今の時刻 |

**使うもの（思い出す）**（本文3節の表）: `integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY`、`REFERENCES tasks (id) ON DELETE CASCADE`、`text NOT NULL CHECK (length(body) BETWEEN 1 AND 500)`、`timestamptz NOT NULL DEFAULT now()`、`CREATE INDEX 名前 ON comments (task_id, created_at)`（第30章 3.2節）。2つの文は `;` で区切って1つの文字列に書きます。


加えて、「あるタスクのコメントを、古い順に」読むためのインデックスを、`(task_id, created_at)` の順で作ってください。

```sh
$ node --test comments-sql.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文3.1節の `schema.sql`（`GENERATED ALWAYS AS IDENTITY`・`text`・`timestamptz`・`DEFAULT now()`）と、第29章 6節の外部キー（`REFERENCES … ON DELETE CASCADE`）、第30章 3.2節の複数の列のインデックス。

ヒント2（手順）:

1. `CREATE TABLE comments (…)` に4つの列を書きます。`id` は `integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY` です。
2. `task_id` は `integer NOT NULL REFERENCES tasks (id) ON DELETE CASCADE` です。PostgreSQL では、外部キーは最初から守られます（`PRAGMA` は要りません）。
3. `body` は `text NOT NULL CHECK (length(body) BETWEEN 1 AND 500)`、`created_at` は `timestamptz NOT NULL DEFAULT now()` です。
4. 続けて `CREATE INDEX … ON comments (task_id, created_at)` を書きます。2つの文の終わりに `;` を付けます。
5. テストは、断られたときのエラーコード（`23503`・`23514`・`23502`）も確かめます（本文7節の表）。

ヒント3（骨組み）:

```js
export const COMMENTS_SQL = `
  CREATE TABLE comments (
    id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    task_id    integer NOT NULL REFERENCES /* ? */,
    body       text NOT NULL CHECK (/* ? */),
    created_at timestamptz NOT NULL DEFAULT /* ? */
  );
  CREATE INDEX comments_task_id_created_at ON comments (/* ? */);
`;
```

### 問題3 接続を借りて必ず返す

**目的**: プールから接続を借りて、何があっても返す関数と、それを使うトランザクションの関数を作ります。返し忘れると、接続が足りなくなってアプリが止まります。

**作るもの**: [with-client.mjs](with-client.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `withClient(pool, fn)` | 関数 | 接続を借りて `fn(client)` を呼び、終わったら（失敗しても）必ず返す | する |
| `withTransaction(pool, fn)` | 関数 | `withClient` の中で BEGIN し、成功なら COMMIT、失敗なら ROLLBACK する | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `withClient(pool, fn)` | プール、`async (client) => …` | **Promise**（`await` すると `fn` の戻り値） | `fn` が失敗したら、接続を返してから、同じエラーで失敗する |
| `withTransaction(pool, fn)` | プール、`async (client) => …` | **Promise**（`fn` の戻り値） | `fn` が失敗したら、`ROLLBACK` してから同じエラーで失敗する |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `const client = await pool.connect()`・`client.release()` | 本文5節 | 接続を借りる・返す |
| `try { return await fn(client); } finally { client.release(); }` | 第12章 5節 | 成功しても失敗しても返す。`await` を付けないと、`fn` が終わる前に返してしまう |
| `await client.query('BEGIN')`・`'COMMIT'`・`'ROLLBACK'` | 本文6.1節 | 同じ接続でトランザクション（第31章の `withTransaction` の PostgreSQL 版。どれも `await` が要る） |


[with-client.mjs](with-client.mjs) に、2つの関数を書いてください（本文5・6.1節）。

| 関数 | すること |
| --- | --- |
| `withClient(pool, fn)` | プールから接続を1本借りて `fn(client)` を呼び、その戻り値を返す。`fn` が成功しても失敗しても（例外を投げても）、接続を返す |
| `withTransaction(pool, fn)` | `withClient` を使って接続を借り、`BEGIN` → `fn(client)` → `COMMIT`。`fn` が失敗したら `ROLLBACK` して、同じ例外を投げ直す。`fn` の戻り値を返す |

段階に分けて確かめられます: `node --test --test-name-pattern='^withClient' with-client.test.mjs`（3個。1つは最初から通る）→ `node --test --test-name-pattern='^withTransaction' with-client.test.mjs`（2個）。

```sh
$ node --test with-client.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文5.2節の `pool.connect()` と `client.release()`（`finally` で返す）、6.1節の `with-transaction.mjs`。

ヒント2（手順）:

1. `withClient`: `const client = await pool.connect();` の後、`try { return await fn(client); } finally { client.release(); }` とします。
2. `return fn(client)` と `return await fn(client)` は、`try … finally` の中では意味が違います。`await` が無いと、`fn` が終わる前に `finally` に進み、使っている途中の接続を返してしまいます。テストの3つ目が、それを確かめます。
3. `withTransaction`: `withClient(pool, async (client) => { … })` の中で、`BEGIN` → `fn(client)` → `COMMIT` とし、`catch` で `ROLLBACK` して投げ直します。接続を返すのは `withClient` に任せます。
4. テストは、接続が1本しかないプールで、失敗の後にもう一度借りられるか（返し忘れていないか）を確かめます。

ヒント3（骨組み）:

```js
export async function withClient(pool, fn) {
  const client = await pool.connect();
  try {
    return /* ? */;
  } finally {
    /* ? */
  }
}

export function withTransaction(pool, fn) {
  return withClient(pool, async (client) => {
    await client.query('BEGIN');
    try {
      const result = await fn(client);
      await client.query(/* ? */);
      return result;
    } catch (err) {
      await client.query(/* ? */);
      throw err;
    }
  });
}
```

### 問題4 Docker と Compose（調べる問題）

**目的**: Docker と Compose で何が起きているかを、`compose.yaml` を見ながら説明します。

**作るもの**: 問いの答え（文章）

次の問いに、文章で答えてください（本文1・2節）。[../../compose.yaml](../../compose.yaml) を見ながら考えます。

1. `docker compose stop`・`docker compose down`・`docker compose down -v` を、それぞれ動かした後、`docker compose up -d --wait` で動かし直しました。本文3節で作った `tasks` の行は、それぞれ残っていますか。理由も書いてください。
2. `ports:` を `"5433:5432"`（`127.0.0.1:` を付けない）にすると、何が変わりますか。パスワードが `dev-only-password` のままだと、どんな心配がありますか。
3. `docker/postgres-init/01-databases.sql` に、`CREATE DATABASE ch35 OWNER app;` の行を足して `docker compose up -d --wait` しましたが、`\l` に `ch35` が出ません。なぜでしょうか。`ch35` を作るには、どうすればよいでしょうか（データを消さない方法と、消す方法の2つ）。
4. Node.js のプログラムは `127.0.0.1:5433` につなぎますが、PostgreSQL はコンテナの中で `5432` 番で待っています。どこで番号が変わっていますか。
5. `compose.yaml` に `healthcheck` が無いと、`docker compose up -d` の直後に `node first-pg.mjs` を動かしたとき、何が起きることがありますか。`--wait` は何を待っていますか。

ヒント1（使うもの）: 本文1.1節（イメージ・コンテナ・ボリューム）、2.1節の `compose.yaml` の読み方（`ports`・`volumes`・`healthcheck`）、2.2節のコマンドの表と注意（`docker/postgres-init` はボリュームが空のときだけ動く）。

ヒント2（手順）:

1. 問い1は、データがどこに置かれているか（コンテナの中か、ボリュームか）と、それぞれのコマンドが何を消すかを、2.2節の表で比べます。
2. 問い2は、`127.0.0.1:` が「どこからの接続を受けるか」を決めていることを考えます。同じ Wi-Fi のほかの人から見えるかどうかです。
3. 問い3は、2.2節の最後の注意を読み直します。データを消さない方法は、psql で SQL を1つ動かすことです（`psql -c`、本文8.1節）。
4. 問い4は、`ports:` の `"127.0.0.1:5433:5432"` の左右を読みます。
5. 問い5は、コンテナが「動き始めた」ことと、PostgreSQL が「つなげる状態になった」ことの違いを考えます。

ヒント3（骨組み）:

```text
1. stop → /* ? */（理由: /* ? */）  down → /* ? */  down -v → /* ? */
2. 変わること: /* ? */   心配: /* ? */
3. 出ない理由: /* ? */   消さない方法: docker compose exec postgres psql -U app -d app -c '/* ? */'   消す方法: /* ? */
4. /* ? */
5. 起きること: /* ? */   --wait が待つもの: /* ? */
```

---

## 応用

### 問題5 タスクにタグを付ける（多対多・配列）

**目的**: タスクとタグを、多対多の表と配列で結び付けます。

**作るもの**: [task-tags.mjs](task-tags.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `setTags(pool, taskId, names)` | 関数 | タスクのタグを、`names` のとおりに付け直し、付いたタグの名前を返す | する |
| `tagsOf(pool, taskId)` | 関数 | タスクのタグの名前を返す | する |
| `tasksWithTags(pool)` | 関数 | タスクと、そのタグの配列の一覧を返す | する |

**関数の形**: 3つとも `async` で **Promise** を返します（`await` すると名前の配列か、タスクの配列）。`setTags` は、タスクが無ければ Promise が失敗します（reject。`pg` のエラーで `err.code` が `'23503'`。自分で投げなくても、`task_tags` に足すときに PostgreSQL が断る）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `withTransaction(pool, async (client) => { … })` | 問題3・本文6.1節（`./with-transaction.mjs`。もう import してあります） | 外す・作る・付けるを、1つのトランザクションにする（失敗したらタグも作らない） |
| `[...new Set(names)]` | 第11章 7.4節 | 同じ名前を1つにする |
| `DELETE FROM task_tags WHERE task_id = $1` | 第29章 4.1節 | 前のタグを外す（`tags` の行は残す） |
| `INSERT INTO tags (name) VALUES ($1) ON CONFLICT (name) DO NOTHING` | 第30章 5.1節 | 無ければ作る。もうあれば何もしない |
| `INSERT INTO task_tags (task_id, tag_id) SELECT $1, id FROM tags WHERE name = $2` | （新しい書き方） | `VALUES` の代わりに `SELECT` の結果を足す。名前から id を調べて、そのまま足せる（先に `SELECT id FROM tags WHERE name = $1` で id を読んでから足してもよい） |
| `JOIN`・`LEFT JOIN`・`ORDER BY g.name` | 第30章 1節 | つないで読む |
| `array_agg`・`FILTER`・`coalesce` | ヒント2 | まとめた行を配列にする（JavaScript でまとめてもよい） |

`setTags` の戻り値は、最後に `tagsOf(pool, taskId)` で読み直すと、名前の順になります。


[task-tags.mjs](task-tags.mjs) に、タスクにタグを付ける関数を3つ書いてください（本文4.2・6.1節、第29章 6節、第30章 1・5節）。テストは、`TAGS_SQL`（書いてあります。`tags` と `task_tags` の表）を動かしてから呼びます。

| 関数 | すること |
| --- | --- |
| `setTags(pool, taskId, names)` | タスク `taskId` のタグを `names` に**置き換える**（前のタグは外す）。無いタグは `tags` に作る。同じ名前が2回あっても1つにする。付いたタグの名前の配列（名前の順）を返す。タスクが無ければ、例外（`23503`）を投げ、タグも作らない |
| `tagsOf(pool, taskId)` | タスク `taskId` のタグの名前の配列（名前の順）。無ければ `[]` |
| `tasksWithTags(pool)` | 全部のタスクの `{ id, title, tags }` の配列（`id` の順）。`tags` は名前の配列（名前の順）。タグが無ければ `[]` |

| 呼び出し（本文3節の5つのタスクから） | 結果 |
| --- | --- |
| `await setTags(pool, 2, ['b', 'a', 'b'])` | `['a', 'b']`（`tags` に a・b ができる） |
| 続けて `await setTags(pool, 2, ['c'])` | `['c']`（a・b はタスク 2 から外れる。`tags` の行は残る） |
| `await setTags(pool, 99, ['a'])` | 例外（`err.code` が `'23503'`） |
| `await tagsOf(pool, 3)` | `[]` |
| `await tasksWithTags(pool)` | `[{ id: 1, title: '牛乳を買う', tags: [] }, { id: 2, title: '本を返す', tags: ['c'] }, …]` |

段階: `--test-name-pattern='^setTags'`（3個）→ `'^tagsOf'`（1個）→ `'^tasksWithTags'`（1個）。

```sh
$ node --test task-tags.test.mjs
ℹ pass 5
ℹ fail 0
```

  - SQL で: PostgreSQL の `array_agg(列 ORDER BY 列)` は、`GROUP BY` でまとめた行の値を、**配列**にします。`pg` は、それを JavaScript の配列で返します。タグの無いタスクは、LEFT JOIN で名前が `NULL` の1行になるので、`array_agg(g.name ORDER BY g.name) FILTER (WHERE g.name IS NOT NULL)` で `NULL` を除きます。何も残らないと `NULL` になるので、`coalesce(…, '{}')`（`'{}'` は空の配列）で囲みます。
  - JavaScript で: LEFT JOIN の結果の行（タスク1つにつき、タグの数だけ行がある）を、`id` ごとにまとめます。

ヒント1（使うもの）: 本文6.1節の `withTransaction`、第30章 5節の `INSERT … ON CONFLICT DO NOTHING`、第30章 1節の LEFT JOIN、本文8.1節の `Set`、第29章 6節の多対多。

ヒント2（手順）:

1. `setTags` は `withTransaction(pool, async (client) => { … })` の中で、まず `DELETE FROM task_tags WHERE task_id = $1` で前のタグを外します。
2. `[...new Set(names)]` で重なりを除き、名前ごとに `INSERT INTO tags (name) VALUES ($1) ON CONFLICT (name) DO NOTHING` でタグを作ります（あれば何もしない）。
3. 組は `INSERT INTO task_tags (task_id, tag_id) SELECT $1, id FROM tags WHERE name = $2` で入れます（`VALUES` の代わりに `SELECT` の結果を入れる書き方）。無いタスクなら、ここで外部キーの 23503 になり、`withTransaction` が全部取り消します。
4. 最後に `tagsOf` と同じ SQL を `client` で読んで返します（`pool` を使うと、まだ COMMIT していないので見えません）。
5. `tagsOf` は `task_tags` と `tags` をつなぎ、`ORDER BY g.name` で名前だけの配列にします。
6. `tasksWithTags` は2通りの書き方があります。SQL なら `array_agg(g.name ORDER BY g.name)`（まとめた行の値を配列にする関数。`pg` は JavaScript の配列で返す）を使い、タグの無いタスクの `NULL` を `FILTER (WHERE g.name IS NOT NULL)` で除き、何も残らないときの `NULL` を `coalesce(…, '{}')`（`'{}'` は空の配列）で `[]` にします。JavaScript なら、LEFT JOIN の結果の行を `id` ごとにまとめます。

ヒント3（骨組み）:

```js
const TAGS_OF = `SELECT g.name FROM task_tags AS tt JOIN tags AS g ON g.id = tt.tag_id WHERE tt.task_id = $1 ORDER BY g.name`;

export function setTags(pool, taskId, names) {
  return withTransaction(pool, async (client) => {
    await client.query(/* 前のタグを外す */, [taskId]);
    for (const name of [...new Set(names)]) {
      await client.query(/* 無ければ作る */, [name]);
      await client.query(/* 組を入れる */, [taskId, name]);
    }
    const { rows } = await client.query(TAGS_OF, [taskId]);
    return rows.map((r) => r.name);
  });
}

export async function tasksWithTags(pool) {
  const { rows } = await pool.query(`
    SELECT t.id, t.title,
           coalesce(array_agg(g.name ORDER BY g.name) FILTER (WHERE g.name IS NOT NULL), '{}') AS tags
    FROM tasks AS t
    LEFT JOIN task_tags AS tt ON /* ? */
    LEFT JOIN tags AS g ON /* ? */
    GROUP BY t.id ORDER BY t.id`);
  return rows;
}
```

### 問題6 仕事を取り合わない列（`SKIP LOCKED`）

**目的**: 何人もの作業者が、同じ仕事を取り合わずに1つずつ取る列を、`FOR UPDATE SKIP LOCKED` で作ります。第12部のバックグラウンドの仕事で使う考え方です。

**作るもの**: [job-queue.mjs](job-queue.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `enqueue(pool, kind)` | 関数 | 仕事を1つ「待ち」で足して、id を返す | する |
| `claimNext(pool, worker)` | 関数 | 待っている仕事を1つ取って自分のものにし、その行を返す（無ければ `null`） | する |
| `finish(pool, id)` | 関数 | 仕事を終わりにして、1行変わったら `true` を返す | する |

**関数の形**: 3つとも `async` で **Promise** を返します（`await` すると id の数・`{ id, kind }` か `null`・`true` か `false`）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `INSERT … RETURNING id` と `rows[0].id` | 本文4節 | 足した行の id |
| `withTransaction(pool, async (client) => …)` | 問題3（`./with-transaction.mjs`。もう import してあります） | 選ぶ → 変える、を1つにする。ロックは `COMMIT` まで続く |
| `SELECT id, kind FROM jobs WHERE status = 'waiting' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED` | 本文6.2節 | ほかの人がロックしている行を飛ばして、1つ取ってロックする。`rows.length === 0` なら `null` |
| `UPDATE … SET status = 'done', finished_at = now() WHERE id = $1 AND status = 'running'` と `r.rowCount === 1` | 本文4節 | `running` のものだけ終わらせ、変わったかを見る |


メールの送信のような、時間のかかる仕事を、表に「待ち」として入れておき、何人もの作業者（ワーカー）が1つずつ取って片付ける仕組みを、**仕事の列**（ジョブキュー）と呼びます。[job-queue.mjs](job-queue.mjs) に、3つの関数を書いてください（本文6.2節）。テストは `JOBS_SQL`（書いてあります）で表を作ってから呼びます。

| 関数 | すること |
| --- | --- |
| `enqueue(pool, kind)` | 仕事を1つ足し、`id` を返す（`status` は `waiting`） |
| `claimNext(pool, worker)` | `waiting` の仕事のうち、`id` のいちばん小さいものを1つ取り、`status` を `running`、`worker` を `worker` にして、`{ id, kind }` を返す。無ければ `null`。**何人が同時に呼んでも、同じ仕事を2人に渡さない** |
| `finish(pool, id)` | `running` の仕事を `done` にし、`finished_at` を今の時刻にして `true`。`running` でなければ（無い・待ち・もう終わった）`false` |

```sh
$ node --test job-queue.test.mjs
ℹ pass 3
ℹ fail 0
```

ヒント1（使うもの）: 本文6.2節の最後の `SELECT … FOR UPDATE SKIP LOCKED` と、6.1節の `withTransaction`、`RETURNING`（第30章 5節）、`result.rowCount`（本文4.1節）。

ヒント2（手順）:

1. `enqueue` は `INSERT INTO jobs (kind) VALUES ($1) RETURNING id` の `rows[0].id` を返します（`status` は表の `DEFAULT` で `waiting`）。
2. `claimNext` は `withTransaction` の中で、`SELECT id, kind FROM jobs WHERE status = 'waiting' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED` で1行選んでロックします。行が無ければ `null` を返します。
3. 選んだ行を `UPDATE jobs SET status = 'running', worker = $2 WHERE id = $1` で変えて、`{ id, kind }` を返します。`FOR UPDATE` を付けないと、2人が同時に同じ行を選び、同じ仕事を2回してしまいます。テストの3つ目（8人が同時に取る）が、それを確かめます。
4. `finish` は1つの `UPDATE jobs SET status = 'done', finished_at = now() WHERE id = $1 AND status = 'running'` で書け、`rowCount === 1` で変わったかが分かります。

ヒント3（骨組み）:

```js
export function claimNext(pool, worker) {
  return withTransaction(pool, async (client) => {
    const { rows } = await client.query(/* FOR UPDATE SKIP LOCKED の SELECT */);
    if (rows.length === 0) return null;
    const { id, kind } = rows[0];
    await client.query(/* running にする UPDATE */, [id, worker]);
    return { id, kind };
  });
}
export async function finish(pool, id) {
  const r = await pool.query(/* ? */, [id]);
  return r.rowCount === 1;
}
```

### 問題7 エラーを、制約の名前で分かる文に

**目的**: PostgreSQL のエラーを、制約の名前（`err.constraint`）で分かる文とステータスにします（第31章の練習問題7の PostgreSQL 版）。

**作るもの**: [pg-problem.mjs](pg-problem.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `toProblem(err)` | 関数 | データベースのエラーなら `{ status, detail }` を、そうでなければ `null` を返す | する |

**関数の形**: `toProblem(err)` は、何でも受け取り、`{ status, detail }` か `null` を返します（**Promise ではない**。投げない）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `err instanceof pg.DatabaseError` | 本文7節（`import pg from 'pg'`。もう import してあります） | PostgreSQL のエラーか（`null` でも投げない） |
| `err.code` と `PG.UNIQUE_VIOLATION`（`'23505'`）・`CHECK_VIOLATION`・`NOT_NULL_VIOLATION`・`FOREIGN_KEY_VIOLATION`・`INVALID_TEXT_REPRESENTATION`（`'22P02'`）・`INVALID_DATETIME_FORMAT`・`DATETIME_FIELD_OVERFLOW` | 本文7節（`./pg-errors.mjs` の `PG`） | どのエラーかの文字列。`switch (err.code)` で分ける |
| `err.constraint`・`err.column` | 本文7節 | 制約の名前・列の名前 |
| `{ tasks_open_title: '…' }[err.constraint] ?? '…'` | 第11章 | 制約の名前 → 文 の表を作っておくと、`if` を並べずに書ける |


[pg-problem.mjs](pg-problem.mjs) の `toProblem(err)` を書いてください（本文7節）。第31章の練習問題7の、PostgreSQL 版です。PostgreSQL のエラーは、制約の名前（`err.constraint`）や列の名前（`err.column`）が分かれて入っているので、エラーの文を探さずに見分けられます。

| エラー | 戻り値 |
| --- | --- |
| `23505` で、制約が `tasks_open_title` | `{ status: 409, detail: '同じ題名の、終わっていないタスクがあります' }` |
| `23505`（ほか） | `{ status: 409, detail: 'ほかのデータとぶつかりました' }` |
| `23514` で、制約が `tasks_title_check` | `{ status: 422, detail: 'title は 1〜100 文字です' }` |
| `23514` で、制約が `tasks_status_check` | `{ status: 422, detail: 'status は todo・doing・done のどれかです' }` |
| `23514`（ほか） | `{ status: 422, detail: '送られた値が決まりに合いません' }` |
| `23502` | `{ status: 422, detail: '列 は必ず送ってください' }`（`列` は `err.column`） |
| `23503` | `{ status: 422, detail: 'つながる先のデータがありません' }` |
| `22P02`・`22007`・`22008` | `{ status: 422, detail: '値の形が違います（日付は YYYY-MM-DD）' }` |
| ほかの PostgreSQL のエラー | `{ status: 500, detail: 'サーバの中でエラーが起きました' }` |
| PostgreSQL のエラーでない | `null` |

```sh
$ node --test pg-problem.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文7.1節の `PG`・`statusForPgError` と、`err.code`・`err.constraint`・`err.column`、第3部 第11章の `instanceof`。

ヒント2（手順）:

1. 「PostgreSQL のエラーか」は、`err instanceof pg.DatabaseError` で調べます（`instanceof` は、そのクラスから作られたかを調べる演算子）。`err.code` だけで調べると、`code` を持つほかのエラー（`ECONNREFUSED` など）を取り違えます。テストは、それも確かめます。違えば `null` を返します。
2. 制約の名前から文を引く表を2つ作ります（UNIQUE 用 `{ tasks_open_title: '…' }`、CHECK 用 `{ tasks_title_check: '…', tasks_status_check: '…' }`）。
3. `switch (err.code)` で分け、UNIQUE は `UNIQUE_TEXT[err.constraint] ?? 'ほかのデータとぶつかりました'` のように、表に無ければ決まりの文にします。
4. NOT NULL は `` `${err.column} は必ず送ってください` ``、`22P02`・`22007`・`22008` は同じ文、`default` は 500 です。

ヒント3（骨組み）:

```js
import pg from 'pg';
import { PG } from './pg-errors.mjs';

const UNIQUE_TEXT = { tasks_open_title: '同じ題名の、終わっていないタスクがあります' };
const CHECK_TEXT = { /* ? */ };

export function toProblem(err) {
  if (!(err instanceof pg.DatabaseError)) return null;
  switch (err.code) {
    case PG.UNIQUE_VIOLATION:
      return { status: 409, detail: UNIQUE_TEXT[err.constraint] ?? 'ほかのデータとぶつかりました' };
    case PG.CHECK_VIOLATION:
      return { status: 422, detail: /* ? */ };
    case PG.NOT_NULL_VIOLATION:
      return /* ? */;
    case PG.FOREIGN_KEY_VIOLATION:
      return /* ? */;
    case PG.INVALID_TEXT_REPRESENTATION:
    case PG.INVALID_DATETIME_FORMAT:
    case PG.DATETIME_FIELD_OVERFLOW:
      return { status: 422, detail: '値の形が違います（日付は YYYY-MM-DD）' };
    default:
      return { status: 500, detail: 'サーバの中でエラーが起きました' };
  }
}
```

---

## 発展

### 問題8 同時に起動しても安全なマイグレーション

**目的**: 2つのサーバが同時に起動しても、マイグレーションを二重に動かさず、書き換えられたファイルにも気付く `migrate` を作ります。第6部の成果物で使います。

**作るもの**: [safe-migrate.mjs](safe-migrate.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `sha256(text)` | 関数 | マイグレーションのファイルの中身のチェックサム（SHA-256 の16進数）を返す。動かした後で書き換えられていないかを確かめるのに使う | しない |
| `migrate(pool, dir)` | 関数 | アドバイザリロックを取ってから、まだのファイルを順に動かし、動かしたファイルの名前を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `sha256(text)` | 文字列 | 64 文字の16進数の文字列（**Promise ではない**） | 投げない |
| `migrate(pool, dir)` | プール、`.sql` のファイルがあるフォルダ | **Promise**（`await` すると、動かしたファイルの名前の配列。何も無ければ `[]`） | 失敗する（reject）: 書き換えられたファイルがある・SQL が失敗した（どちらも `Error`、メッセージにファイルの名前） |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `crypto.createHash('sha256').update(text).digest('hex')` | 第2部 第8章（`import crypto from 'node:crypto'`） | 中身のハッシュ |
| `await fs.readdir(dir)`・`.filter((f) => f.endsWith('.sql')).sort()`・`await fs.readFile(path.join(dir, f), 'utf8')` | 第15章・本文8.1節 | ファイルの名前を名前の順に・中身を読む |
| `const client = await pool.connect()` … `finally { client.release(); }` | 問題3 | 最初から最後まで、同じ1本の接続を使う（ロックは接続に付くので） |
| `await client.query('SELECT pg_advisory_lock($1)', [番号])`・`'SELECT pg_advisory_unlock($1)'` | 本文8.1節の最後 | 番号でロックを取る（取れるまで待つ）・外す。番号は自分で決めた整数（模範解答は `320008`） |
| `CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())` | 本文8.1節 | 記録の表（`checksum` を足したもの） |
| `new Map(rows.map((r) => [r.name, r.checksum]))` | 第11章 7.4節 | 動かした名前 → ハッシュ |
| `BEGIN` → `client.query(sql)` → 記録の `INSERT` → `COMMIT`、失敗したら `ROLLBACK` して `` throw new Error(`${file} に失敗しました: ${err.message}`, { cause: err }) `` | 本文8.1節・第31章 5節 | ファイルごとのトランザクション |

順番: ロックを取る → 表を作る → 記録を読む → 全部のファイルを読んで、動かしたものの中身が変わっていないかを先に確かめる（変わっていれば、何も動かさずに投げる）→ まだのものを1つずつ動かす → ロックを外す（`finally`）→ 接続を返す（`finally`）。


本文8.1節の `migrate` には、2つの弱い所があります。

- サーバを2台同時に起動すると、2台が同時に同じファイルを動かそうとして、エラーになります。
- 動かした後でファイルを書き換えても、気付きません（第31章 5節「配った手順は書き換えない」）。

[safe-migrate.mjs](safe-migrate.mjs) の `migrate(pool, dir)` を、次のように書いてください。

| 決まり | 内容 |
| --- | --- |
| 動かすもの | `dir` の中の `.sql` のファイルを名前の順に。まだ動かしていないものだけ。動かしたファイルの名前の配列を返す |
| 1つずつトランザクション | ファイルごとに `BEGIN`・`COMMIT`。失敗したら `ROLLBACK` し、ファイルの名前を入れたメッセージの例外を投げる（それより前のファイルは残る） |
| 同時に1つだけ | 最初から最後まで、アドバイザリロック（`pg_advisory_lock`）を持つ。ほかの `migrate` は、終わるまで待つ |
| 書き換えに気付く | `schema_migrations` に、ファイルの名前と一緒に、中身のハッシュ（`checksum` の列）を覚える。動かしたファイルの中身が変わっていたら、何も動かさずに、ファイルの名前を入れたメッセージの例外を投げる |
| 片付け | 成功しても失敗しても、ロックを外し、接続を返す |

例外のメッセージは、ファイルの名前（`002_add.sql` など）を含めば、文は決めません。テストは4つで、上から順に作ると、1つずつ通ります。

| 段階 | 作るもの | 確かめ方 |
| --- | --- | --- |
| 1 | 接続を借りる・表を作る・読んで動かす・記録する | `node --test --test-name-pattern='^名前の順' safe-migrate.test.mjs` |
| 2 | アドバイザリロック | `node --test --test-name-pattern='^3つ同時' safe-migrate.test.mjs` |
| 3 | チェックサムで書き換えに気付く | `node --test --test-name-pattern='^動かした後で' safe-migrate.test.mjs` |
| 4 | 失敗したファイルの ROLLBACK と続き | `node --test --test-name-pattern='^途中' safe-migrate.test.mjs` |

```sh
$ node --test safe-migrate.test.mjs
ℹ pass 4
ℹ fail 0
```

ヒント1（使うもの）: 本文8.1節の `migrate`（`readdir`・`.sort()`・`schema_migrations`）、5.2節の `pool.connect()` と `release`、6.2節の最後のアドバイザリロックの説明、第3部 第15章の `crypto.createHash`。

ヒント2（手順）:

1. `pool.connect()` で1本借ります。アドバイザリロックは**接続ごと**に持つので、最初から最後まで、その接続で SQL を送ります（`pool.query` だと、別の接続で動くかもしれません）。
2. `SELECT pg_advisory_lock(320008)` でロックを取ります（番号は自分で決めた整数）。その後で `CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, checksum text NOT NULL, …)` をします。ロックの前にすると、同時に2つが表を作ろうとして、エラーになることがあります。
3. `dir` の `.sql` を名前の順に全部読み、`crypto.createHash('sha256').update(中身).digest('hex')` でハッシュを作ります。同じ中身なら、いつも同じ 64 文字になります。
4. 記録にある名前で、ハッシュが違うものが1つでもあれば、何も動かさずに例外にします（先に全部比べてから動かし始める）。
5. まだのファイルを1つずつ `BEGIN` → 中身 → `INSERT INTO schema_migrations` → `COMMIT`。失敗したら `ROLLBACK` して、ファイルの名前を入れて投げ直します。
6. `try … finally` を2つ重ねると、取りこぼしません（外側の `finally` で `release`、内側の `finally` で `pg_advisory_unlock(320008)`）。

ヒント3（骨組み）:

```js
const LOCK_ID = 320008;
export async function migrate(pool, dir) {
  const client = await pool.connect();
  try {
    await client.query('SELECT pg_advisory_lock($1)', [LOCK_ID]);
    try {
      await client.query(/* CREATE TABLE IF NOT EXISTS schema_migrations … */);
      const files = (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort();
      const sources = /* ファイルごとに { name, sql, checksum } */;
      const done = new Map((await client.query('SELECT name, checksum FROM schema_migrations')).rows.map((r) => [r.name, r.checksum]));
      for (const f of sources) {
        if (done.has(f.name) && done.get(f.name) !== f.checksum) throw new Error(/* ? */);
      }
      const ran = [];
      for (const f of sources.filter((f) => !done.has(f.name))) {
        await client.query('BEGIN');
        try {
          /* 中身を動かし、記録して COMMIT */
          ran.push(f.name);
        } catch (err) {
          await client.query('ROLLBACK');
          throw new Error(`${f.name} に失敗しました: ${err.message}`, { cause: err });
        }
      }
      return ran;
    } finally {
      await client.query('SELECT pg_advisory_unlock($1)', [LOCK_ID]);
    }
  } finally {
    client.release();
  }
}
```

### 問題9 PostgreSQL を使う関数のバグを直す

**目的**: PostgreSQL を使う関数の5か所のバグを、仕様と照らし合わせて見つけて直します。

**作るもの**: 直した [buggy-store.mjs](buggy-store.mjs)（`createTaskStore` の中を直す。関数は増やさない）

[buggy-store.mjs](buggy-store.mjs) の `createTaskStore(pool)` には、合わせて 5 か所のバグがあります。次の仕様に合わせて直してください（本文4〜6節）。

| メソッド | 仕様 |
| --- | --- |
| `countOpen()` | 終わっていないタスクの数（number） |
| `search(word)` | `title` に `word` を含むタスクの `id` の配列（`id` の順）。英字の大文字と小文字は区別しない |
| `rename(id, title, expectedVersion)` | version が合えば題名を変えて version を 1 増やし、`{ id, title, version }`。合わなければ `null` |
| `completeMany(ids)` | 全部を `done` にして数を返す。1つでも失敗したら、全部取り消して例外 |
| `firstTodo()` | `todo` のタスクのうち `id` のいちばん小さいものの `{ id, title }`。無ければ `null`。何回呼んでも、接続を返す |

直す前のテストの失敗と、その意味:

| テスト | 失敗のメッセージ | 何が起きているか |
| --- | --- | --- |
| `countOpen` | `expected: 4`・`actual: '4'` | `count(*)` は `bigint` なので、文字列で返っている（本文4.2節） |
| `search` | `[]`（`[4]` のはず） | `LIKE` は英字の大文字・小文字を区別する |
| `rename` | `bind message supplies 3 parameters, but prepared statement "" requires 2` | 値は3つ渡しているのに、SQL は `$1`・`$2` しか使っていない（番号の付け間違い） |
| `completeMany` | 2つが `done` のまま | `fn` の中で `pool.query` を使い、トランザクションの外で動いた（本文6.1節） |
| `firstTodo` | `timeout exceeded when trying to connect` | 無いときに `return null` して、借りた接続を返していない（本文5.2節） |

```sh
$ node --test buggy-store.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 上の「直す前のテストの失敗」の表、本文4.2節（`count(*)` の型・`::int`）、問題1（`ILIKE`）、4.1節（`$1`・`$2` の番号）、5.2節（`release` は `finally` で）、6.1節（`fn` の中では `client`）。

ヒント2（手順）:

1. `countOpen`: `count(*)::int` にします（`Number(…)` で直してもよい）。
2. `search`: `LIKE` を `ILIKE` にします。
3. `rename`: 値の配列は `[title, id, expectedVersion]` なので、SQL は `title = $1`・`id = $2`・`version = $3` です。
4. `completeMany`: `fn` の中の `pool.query` を、渡された `client.query` にします。
5. `firstTodo`: `try { … } finally { client.release(); }` で囲み、`return null` のときも返すようにします。

ヒント3（骨組み）:

```js
async firstTodo() {
  const client = await pool.connect();
  try {
    const { rows } = await client.query(/* ? */);
    return rows[0] ?? null;
  } finally {
    /* ? */
  }
},
```

