# 第31章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part06/ch31-node-db/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part06/ch31-node-db/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | 値を `?` で渡して探す | [find-tasks.mjs](find-tasks.mjs)、[find-tasks.test.mjs](find-tasks.test.mjs) | 1.1 |
| 2 | 基本 | 並べ方を許可リストで選ぶ | [order-by.mjs](order-by.mjs)、[order-by.test.mjs](order-by.test.mjs) | 1.2 |
| 3 | 基本 | マイグレーションを足す | [add-migration.mjs](add-migration.mjs)、[add-migration.test.mjs](add-migration.test.mjs) | 5 |
| 4 | 基本 | 安全な書き方を見分ける（調べる問題） | このページ | 1, 2, 4 |
| 5 | 応用 | リポジトリにメソッドを足す | [task-repo.mjs](task-repo.mjs)、[task-repo.test.mjs](task-repo.test.mjs) | 2, 3 |
| 6 | 応用 | 何件もまとめて「全部か、何もしないか」 | [bulk-tasks.mjs](bulk-tasks.mjs)、[bulk-tasks.test.mjs](bulk-tasks.test.mjs) | 4 |
| 7 | 応用 | 制約のエラーを、分かる文にする | [db-problem.mjs](db-problem.mjs)、[db-problem.test.mjs](db-problem.test.mjs) | 6 |
| 8 | 発展 | ETag と If-Match で守るタスクの API | [task-app.mjs](task-app.mjs)、[task-app.test.mjs](task-app.test.mjs) | 3, 6, 7 |
| 9 | 発展 | リポジトリのバグを直す | [buggy-repo.mjs](buggy-repo.mjs)、[buggy-repo.test.mjs](buggy-repo.test.mjs) | 1〜4 |

**発展**（8・9）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

- 問題4以外は、`○○.mjs` の「ここを書く」を埋め（問題9はバグを直し）、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。最初に失敗する数は、問題1 4個（5個のうち）、2 4個、3 5個、5 4個（5個のうち）、6 4個（5個のうち）、7 6個、8 6個、9 5個です。
- テストの名前は `findByStatus: …` のように、関数・メソッド・ルートの名前から始まるものが多いです。1つだけ確かめたいときは `node --test --test-name-pattern='^findByStatus' find-tasks.test.mjs` のように、名前の頭を渡します。
- テーブルは、どのテストでも、本文0節の5つのタスクから始まります（[task-db.mjs](task-db.mjs)。書き換えなくてよいファイルです）。
- [with-transaction.mjs](with-transaction.mjs)（本文4節）と [sqlite-errors.mjs](sqlite-errors.mjs)（本文6節）は、本文と同じ部品です。書き換えなくてよいファイルです。
- 関数を少し試したいときは、`node -e` で呼べます（`-e` は、続く文字列を JavaScript として動かすオプション）。

  ```sh
  $ node -e "import('./find-tasks.mjs').then(async (f) => { const { createTaskDb } = await import('./task-db.mjs'); console.log(f.findByStatus(createTaskDb(), 'todo')); })"
  ```

---

## 基本

### 問題1 値を `?` で渡して探す

**目的**: 値を `?` か `$名前` で渡して探す関数を書きます。SQL の文字に値を書き込まないことが、SQL インジェクションを防ぐいちばんの方法です。

**作るもの**: [find-tasks.mjs](find-tasks.mjs) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `findByStatus(db, status)` | 関数 | その状態のタスクの題名の配列を返す | する |
| `searchTitle(db, word)` | 関数 | 題名に `word` を含むタスクを返す | する |
| `dueBetween(db, from, to)` | 関数 | 締め切りが `from`〜`to` のタスクを返す | する |
| `overdue(db, { date, limit })` | 関数 | `date` より前が締め切りの、終わっていないタスクの題名を返す | する |

**関数の形**: 4つとも、データベース（`node:sqlite` の `db`）と探す値を受け取り、配列を返します（**Promise ではない**。投げない。合うものが無ければ `[]`）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `` db.prepare('… WHERE title LIKE ?').all(`%${word}%`) `` | 本文1.1節 | 「含む」。`%` は値の側に付ける |
| `db.prepare('… due_date < $date LIMIT $limit').all({ date, limit })` | 本文1.1節 | `$名前` で渡す（`$` を付けずに、オブジェクトのキーにする） |
| `BETWEEN ? AND ?`・`status <> 'done'`・`ORDER BY due_date, id` | 第29章 5.1節・第30章 | 以上・以下、等しくない、並べる順 |
| `.map((r) => r.title)`・`.map((r) => ({ ...r }))` | 第11章・第29章 問題5 | 1つの列だけの配列にする・ふつうのオブジェクトにする |

締め切りの無いタスク（`due_date` が `NULL`）は、`<`・`BETWEEN` のどちらにも合わないので、何もしなくても出ません。


[find-tasks.mjs](find-tasks.mjs) に、タスクを探す関数を4つ書いてください（本文1.1節）。どの関数も、値を `?` か `$名前` で渡します。SQL の文字列に `${…}` で値を書き込むと、テストの最後の1つが失敗します。

| 関数 | 返すもの |
| --- | --- |
| `findByStatus(db, status)` | `status` が同じタスクの `title` の配列（`id` の順） |
| `searchTitle(db, word)` | `title` に `word` を含むタスクの `{ id, title }` の配列（`id` の順）。`word` に `'` があっても動く |
| `dueBetween(db, from, to)` | `due_date` が `from` 以上 `to` 以下のタスクの `id` の配列（`due_date` の順、同じなら `id` の順） |
| `overdue(db, { date, limit })` | 終わっていなくて（`done` でない）、`due_date` が `date` より前のタスクの `title` の配列（`due_date` の順に、`limit` 個まで）。`$date` と `$limit` の名前で渡す |

本文0節の5つのタスク（id 1 `牛乳を買う` done 11-01、2 `本を返す` todo 11-12、3 `部屋の掃除` doing 11-15、4 `Let's ストレッチ` todo 締め切りなし、5 `報告書を書く` todo 11-10）での例:

| 呼び出し | 戻り値 |
| --- | --- |
| `findByStatus(db, 'todo')` | `['本を返す', "Let's ストレッチ", '報告書を書く']` |
| `searchTitle(db, "Let's")` | `[{ id: 4, title: "Let's ストレッチ" }]` |
| `dueBetween(db, '2026-11-10', '2026-11-20')` | `[5, 2, 3]` |
| `overdue(db, { date: '2026-11-13', limit: 5 })` | `['報告書を書く', '本を返す']`（牛乳を買うは done なので出ない） |

```sh
$ node --test find-tasks.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文1.1節の `quote.mjs`（「よい書き方」の `LIKE ?` と `%` の付け方、`$名前` とオブジェクト）、第30章 3.2節の `BETWEEN a AND b`。

ヒント2（手順）:

1. `findByStatus` は `WHERE status = ? ORDER BY id` を `all(status)` で読み、`map((r) => r.title)` で題名だけにします。
2. `searchTitle` は `WHERE title LIKE ?` に `` `%${word}%` `` を渡し、`{ ...row }` でふつうのオブジェクトにして返します（`${…}` は値の側だけに使います）。
3. `dueBetween` は `WHERE due_date BETWEEN ? AND ? ORDER BY due_date, id` で、`id` の配列にします。`due_date` が `NULL` のタスクは、比べると「分からない」になり、選ばれません。
4. `overdue` は `WHERE status <> 'done' AND due_date < $date ORDER BY due_date LIMIT $limit` を、`all({ date, limit })` で読みます。

ヒント3（骨組み）:

```js
export function findByStatus(db, status) {
  return db.prepare('SELECT title FROM tasks WHERE status = ? ORDER BY id').all(status).map((r) => r.title);
}
export function searchTitle(db, word) {
  return db.prepare(/* ? */).all(`%${word}%`).map((r) => ({ ...r }));
}
export function dueBetween(db, from, to) {
  return db.prepare(/* ? */).all(from, to).map((r) => r.id);
}
export function overdue(db, { date, limit }) {
  return db.prepare(/* $date と $limit を使う SQL */).all({ /* ? */ }).map((r) => r.title);
}
```

### 問題2 並べ方を許可リストで選ぶ

**目的**: `?sort=-dueDate` のような指定を、決めた表（許可リスト）から選んで `ORDER BY` にします。列の名前は `?` で渡せないので、この方法で守ります。

**作るもの**: [order-by.mjs](order-by.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `orderByClause(sort = 'id')` | 関数 | `ORDER BY` の後ろに書く文字を返す（知らない項目なら `RangeError`） | する |
| `listIds(db, sort)` | 関数 | その並べ方で、タスクの id の配列を返す | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `orderByClause(sort)` | 文字列（省略すると `'id'`） | 文字列（**Promise ではない**） | 表に無い名前なら `RangeError` を投げる（文は自由。模範解答は `並べ替えに使えない項目です: owner`） |
| `listIds(db, sort)` | データベース、文字列 | id の配列 | `orderByClause` の `RangeError` がそのまま出る |

**使うもの（思い出す）**: 外の名前 → 列の名前 の表（`{ id: 'id', title: 'title', dueDate: 'due_date', createdAt: 'created_at' }`）、`sort.startsWith('-')`・`sort.slice(1)`（第11章）、`Object.hasOwn(表, key)`（本文1.2節。`'toString'` を通さない）。


一覧の API の `?sort=-dueDate` のような指定を、`ORDER BY` の後ろに書く文字列に直す関数 `orderByClause(sort)` と、それを使う `listIds(db, sort)` を、[order-by.mjs](order-by.mjs) に書いてください（本文1.2節）。

| `sort` | 戻り値 |
| --- | --- |
| `'dueDate'` | `'due_date ASC, id ASC'` |
| `'-createdAt'`（`-` が付くと大きい順） | `'created_at DESC, id ASC'` |
| `'title'` | `'title ASC, id ASC'` |
| `'id'`・`'-id'` | `'id ASC'`・`'id DESC'`（id のときは、後ろに id を付けない） |
| `undefined`（書かない） | `'id ASC'` |
| それ以外（`'owner'`・`'due_date'`・`'title desc'`・`''`・`'toString'` など） | `RangeError` を投げる |

`listIds(db, sort)` は、`` `SELECT id FROM tasks ORDER BY ${orderByClause(sort)}` `` で、全部のタスクの id を返します。

```sh
$ node --test order-by.test.mjs
ℹ pass 4
ℹ fail 0
```

ヒント1（使うもの）: 本文1.2節の `SORTABLE` の表と `Object.hasOwn`、文字列の `startsWith`・`slice`、引数の既定値。

ヒント2（手順）:

1. 使える名前 `id`・`title`・`dueDate`・`createdAt` を、列の名前に直す表 `SORTABLE` を作ります。
2. `sort` が `-` で始まれば（`sort.startsWith('-')`）向きを `DESC` にし、`sort.slice(1)` で `-` を除いた名前を取り出します。そうでなければ `ASC` で、名前はそのまま。
3. `Object.hasOwn(SORTABLE, 名前)` が `false` なら `RangeError` を投げます（`'toString'` も、`''` も、ここで断られます）。
4. 名前が `id` なら `id 向き` だけ、そうでなければ `列 向き, id ASC` を返します。`sort` を書かないときは、引数の既定値で `'id'` にします。
5. `listIds` は、`orderByClause` の結果を SQL に入れて `id` の配列を返します。`RangeError` は、そのまま外に出てかまいません。

ヒント3（骨組み）:

```js
const SORTABLE = { id: 'id', title: 'title', dueDate: 'due_date', createdAt: 'created_at' };

export function orderByClause(sort = 'id') {
  const desc = sort.startsWith('-');
  const key = desc ? /* ? */ : sort;
  if (!Object.hasOwn(SORTABLE, key)) throw new RangeError(`並べ替えに使えない項目です: ${sort}`);
  const dir = desc ? 'DESC' : 'ASC';
  return key === 'id' ? /* ? */ : /* ? */;
}
```

### 問題3 マイグレーションを足す

**目的**: マイグレーション（表の形を変える手順）を、後ろに足します。前の手順は書き換えない、という決まりを確かめます。

**作るもの**: `add-migration.mjs` の `MIGRATIONS` の後ろに足す2つの手順（関数は作らない）

[add-migration.mjs](add-migration.mjs) には、本文5節の `MIGRATIONS`（手順 1〜3）と `migrate` が入っています。後ろに、手順を2つ足してください（本文5節）。1〜3 と `migrate` は書き換えません。

| 手順 | すること |
| --- | --- |
| 4 | `tasks` に `priority` の列を足す。整数で、`NULL` は許さず、書かなければ `2`。`1`〜`3` 以外は断る |
| 5 | `WHERE status = ? ORDER BY due_date` が、探すのにも並べるのにもインデックスを使えるように、インデックスを作る |

**使うもの（思い出す）**（本文5節の表）: 手順は SQL の文字列を配列の後ろに足すだけです。`ALTER TABLE tasks ADD COLUMN priority INTEGER NOT NULL DEFAULT 2 CHECK (priority BETWEEN 1 AND 3)`（`NOT NULL` の列を足すときは `DEFAULT` が要る）、`CREATE INDEX 名前 ON tasks (status, due_date)`（第30章 3.2節。「`=` で探す列」を先に、「並べる列」を後に書く）。


```sh
$ node --test add-migration.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文5.1節の `ALTER TABLE … ADD COLUMN` とその注意（`NOT NULL` の列には `DEFAULT` が要る）、第29章 5節の `CHECK`、第30章 3.2節の複数の列のインデックス。

ヒント2（手順）:

1. 手順4は1つの `ALTER TABLE tasks ADD COLUMN priority …` の文です。列の後ろに `INTEGER NOT NULL DEFAULT 2 CHECK (…)` を並べます。今ある行には `DEFAULT` の 2 が入ります。
2. 手順5は `CREATE INDEX … ON tasks (status, due_date)` です。`status` で絞った後、`due_date` の順に並んでいるので、並べ替えの手間（`USE TEMP B-TREE FOR ORDER BY`）が要りません。
3. 配列の後ろに2つの文字列を足すだけで、`migrate` は書き換えません。テストは、版 3 まで進んだデータベースに行を入れてから、4・5 を足す場合も確かめます。

ヒント3（骨組み）:

```js
export const MIGRATIONS = [
  // 1〜3 はそのまま
  …,
  // 4
  `ALTER TABLE tasks ADD COLUMN priority INTEGER NOT NULL DEFAULT /* ? */ CHECK (/* ? */)`,
  // 5
  `CREATE INDEX tasks_status_due_date ON tasks (/* ? */)`,
];
```

### 問題4 安全な書き方を見分ける（調べる問題）

**目的**: データの層のコードが安全か危ないかを見分け、危ないものの直し方を考えます。

**作るもの**: (A)〜(F) の答え（安全か危ないか、何が起きるか、直し方）

次の (A)〜(F) は、どれも Web アプリのデータの層に書かれていたコードです。`req.query.word`・`req.query.sort`・`req.body` は、利用者が送ってきた値です。それぞれ「安全」か「危ない」かを答え、危ないものは、何が起きるかと、どう直すかを書いてください（本文1・2・4節）。

```js
// (A)
db.prepare(`SELECT * FROM tasks WHERE title LIKE '%${req.query.word}%'`).all();
// (B)
db.prepare('SELECT * FROM tasks WHERE title LIKE ?').all(`%${req.query.word}%`);
// (C)
db.prepare(`SELECT * FROM tasks ORDER BY ${req.query.sort}`).all();
// (D)
const col = { title: 'title', dueDate: 'due_date' }[req.query.sort] ?? 'id';
db.prepare(`SELECT * FROM tasks ORDER BY ${col}`).all();
// (E)
db.prepare('INSERT INTO tasks (title, due_date, created_at, updated_at) VALUES (?, ?, ?, ?)')
  .run(req.body.title, req.body.dueDate, new Date(), new Date());
// (F)
await withTransaction(db, async () => {
  const task = await repo.insert({ /* … */ });
  await repo.update(task.id, { /* … */ });
});
```

1. (A)〜(F) のそれぞれについて、「安全」か「危ない」かと、その理由。
2. (D) では、`{ … }[req.query.sort]` に、`req.query.sort` が `'toString'` のときは何が入りますか。それで困ることはありますか（`?? 'id'` の働きも考えてください）。
3. (A) を見つけたとき、「`'` を取り除いてから入れれば安全」という直し方は、なぜよくないのでしょうか。

ヒント1（使うもの）: 本文1.1節（値を書き込むと壊れる）、1.2節（列の名前は `?` にできない・許可リスト・`Object.hasOwn`）、2.1節の型の表（`Date` を1つ目に渡すと `NULL`）、4.1節（`withTransaction` の `fn` は同期）。

ヒント2（手順）:

1. それぞれのコードで、利用者の値が「SQL の文字列」に入っているか、「`?` の値」として渡っているかを見ます。
2. (C) と (D) は、`ORDER BY` の後ろに何が入りうるかを考えます。(D) は、表に無い名前なら `?? 'id'` でどうなるか、自分で書いた名前ならどうなるか、`toString` のように、どのオブジェクトも持っている名前ならどうなるか、を分けて考えます。
3. (E) は、`?` に渡している値の型を、2.1節の表と見比べます。
4. (F) は、`withTransaction` に渡した関数が `async` だと、`fn()` が何を返し、いつ `COMMIT` されるかを考えます。

ヒント3（骨組み）:

```text
(A) 危ない/安全: /* ? */   理由: /* ? */   直し方: /* ? */
…
2. ({ title: …, dueDate: … })['toString'] は /* ? */ → ?? 'id' は /* ? */（null・undefined のときだけ働く）→ SQL は /* ? */
3. '' を取り除く直し方の穴: /* ? */
```

---

## 応用

### 問題5 リポジトリにメソッドを足す

**目的**: 本文3節のリポジトリに、メソッドを3つ足します。データの層を「決まったメソッドを持つオブジェクト」にしておくと、第32・33章で中身を取り替えられます。

**作るもの**: [task-repo.mjs](task-repo.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createSqliteTaskRepo(db)` | 関数 | 3つのメソッドを足したリポジトリのオブジェクトを返す（メソッドは問題の表のとおり） | する |

**関数の形**: `createSqliteTaskRepo(db)` はオブジェクトを返します（Promise ではない）。足す3つのメソッドは、ほかのメソッドと同じく `async` にします。

| 呼び方 | 返すもの | うまくいかないとき |
| --- | --- | --- |
| `await repo.findByStatus(status)` | **Promise**（`await` するとタスクの配列） | 失敗しない |
| `await repo.countByStatus()` | **Promise**（`{ todo, doing, done }`） | 失敗しない |
| `await repo.listPage({ limit, after })` | **Promise**（`{ items, nextAfter }`） | 失敗しない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `toTask(row)` | 同じファイル | 列の名前の行を、キャメルケースのタスクにする（`.map(toTask)` で使える） |
| `SELECT status, count(*) AS n FROM tasks GROUP BY status` | 第30章 2.1節 | 状態ごとの数。行の無い状態は出てこないので、先に `{ todo: 0, doing: 0, done: 0 }` を作っておき、出てきたものだけ入れ替える |
| `WHERE id > ? ORDER BY id LIMIT ?` に `limit + 1` | 第30章 6.1節 | 1つ多く読み、余りがあれば次のページがある。`nextAfter` は、返すページの最後の `id` |


[task-repo.mjs](task-repo.mjs) は、本文3節のリポジトリです。ここに、メソッドを3つ足してください（本文2・3節）。どのメソッドも、タスクの形（`dueDate` などキャメルケース。本文の `toTask`）で返します。

| メソッド | 返すもの |
| --- | --- |
| `findByStatus(status)` | `status` が同じタスクの配列（`id` の順） |
| `countByStatus()` | `{ todo: 数, doing: 数, done: 数 }`。1つも無い status も `0` |
| `listPage({ limit, after })` | `id` が `after` より大きいタスクを `id` の順に `limit` 個と、次のページの `after` に渡す値。`{ items, nextAfter }`。次が無ければ `nextAfter` は `null`。1ページ目では `after` を書かない（`0` として扱う） |

`countByStatus()` は、本文0節の5つのタスクなら `{ todo: 3, doing: 1, done: 1 }` です。

```js
await repo.listPage({ limit: 2 });            // → { items: [タスク1, タスク2], nextAfter: 2 }
await repo.listPage({ limit: 2, after: 2 });  // → { items: [タスク3, タスク4], nextAfter: 4 }
await repo.listPage({ limit: 2, after: 4 });  // → { items: [タスク5], nextAfter: null }
```

```sh
$ node --test task-repo.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文3.1節の `createSqliteTaskRepo`（`prepare` と `toTask` の `map`）、第30章 2節の `GROUP BY status`、第30章 6.1節の「`LIMIT` に欲しい数 + 1」。

ヒント2（手順）:

1. `findByStatus`: `SELECT * FROM tasks WHERE status = ? ORDER BY id` を `all(status).map(toTask)` にします。
2. `countByStatus`: 先に `{ todo: 0, doing: 0, done: 0 }` を作り、`SELECT status, count(*) AS n FROM tasks GROUP BY status` の行ごとに `counts[row.status] = row.n` と入れていきます。結果に出てこない status は 0 のままです。
3. `listPage`: `after` の既定値を 0 にし、`WHERE id > ? ORDER BY id LIMIT ?` に `limit + 1` を渡します。返った行が `limit` より多ければ次があり、`nextAfter` は `items` の最後の `id`、無ければ `null` です。

ヒント3（骨組み）:

```js
async findByStatus(status) {
  return db.prepare(/* ? */).all(status).map(toTask);
},
async countByStatus() {
  const counts = { todo: 0, doing: 0, done: 0 };
  for (const row of db.prepare(/* ? */).all()) counts[row.status] = row.n;
  return counts;
},
async listPage({ limit, after = 0 }) {
  const rows = db.prepare('SELECT * FROM tasks WHERE id > ? ORDER BY id LIMIT ?').all(after, /* ? */);
  const items = rows.slice(0, limit).map(toTask);
  return { items, nextAfter: rows.length > limit ? /* ? */ : null };
},
```

### 問題6 何件もまとめて「全部か、何もしないか」

**目的**: 何件もの変更を、1つのトランザクションで「全部か、何もしないか」にします。

**作るもの**: [bulk-tasks.mjs](bulk-tasks.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `importTasks(db, titles, now)` | 関数 | 題名の配列から全部のタスクを作り、id の配列を返す（1件でも失敗したら全部取り消す） | する |
| `completeMany(db, ids, now)` | 関数 | 全部のタスクを終わらせ、件数を返す（1件でも無い・終わっていれば全部取り消す） | する |

**関数の形**（どちらも **Promise ではない**）:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `importTasks(db, titles, now)` | データベース、題名の配列、日時の文字列 | 作った id の配列 | 1件でも作れなければ `Error` を投げる（メッセージに `N 件目`） |
| `completeMany(db, ids, now)` | データベース、id の配列、日時の文字列 | 変えた数 | 1件でも変えられなければ `Error` を投げる |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `withTransaction(db, fn)` | 本文4節（`./with-transaction.mjs`） | `fn()` を1つのトランザクションで動かし、`fn` の戻り値を返す。`fn` が投げたら取り消して、そのエラーを投げ直す（Promise ではない。`fn` も `async` にしない） |
| `titles.map((title, i) => …)` | 第11章 | `i` は 0 から。メッセージには `i + 1` を使う |
| `` try { … } catch (err) { throw new Error(`${i + 1} 件目（${title}）が作れません: ${err.message}`, { cause: err }); } `` | 本文5節 | 元のエラーに、何件目かを足して投げ直す |
| `INSERT … RETURNING id` の `.get(…).id`、または `Number(.run(…).lastInsertRowid)` | 第30章 問題7・第29章 4.1節 | 足した行の id |
| `UPDATE … WHERE id = ? AND status <> 'done'` の `.run(…).changes === 0` | 第30章 問題5 | 無い・もう終わっている |


[bulk-tasks.mjs](bulk-tasks.mjs) に、2つの関数を書いてください。どちらも、本文4節の `withTransaction` を使います。

| 関数 | すること |
| --- | --- |
| `importTasks(db, titles, now)` | `titles`（題名の配列）のタスクを全部作り（`created_at`・`updated_at` は `now`、ほかは既定の値）、作った id の配列を返す。1つでも作れなければ、1つも作らずに例外。例外のメッセージには、何件目（1 から数える）で失敗したかを `2 件目` のように入れる |
| `completeMany(db, ids, now)` | `ids` のタスクを全部 `done` にし（`completed_at`・`updated_at` は `now`、`version` は 1 増やす）、変えた数を返す。無い id や、もう `done` のものが1つでもあれば、何も変えずに例外 |

| 呼び出し（本文0節の5つのタスクから） | 結果 |
| --- | --- |
| `importTasks(db, ['a', 'b'], now)` | `[6, 7]` |
| `importTasks(db, ['a', '', 'c'], now)` | 例外。メッセージに `2 件目` を含む（模範解答は `2 件目（）が作れません: CHECK constraint failed: …`）。タスクは5つのまま |
| `completeMany(db, [2, 3], now)` | `2`。タスク 2・3 が `done` で version 2 |
| `completeMany(db, [2, 99], now)` | 例外（メッセージは決めない）。タスク 2 も `todo` のまま |

```sh
$ node --test bulk-tasks.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文4.1節の `withTransaction`（中では `prepare` した文を直接使う）、`new Error('…', { cause: err })`（本文5.1節の表）、第30章 練習問題5の `changes` が 0 なら例外。

ヒント2（手順）:

1. `importTasks`: `INSERT INTO tasks (title, created_at, updated_at) VALUES (?, ?, ?) RETURNING id` を `prepare` しておきます。
2. `withTransaction(db, () => titles.map((title, i) => { … }))` の中で、1つの INSERT を `try`・`catch` で囲みます。`catch` では `` throw new Error(`${i + 1} 件目（${title}）が作れません: ${err.message}`, { cause: err }) `` と投げ直します。`i` は 0 から数えるので `+ 1` します。
3. `withTransaction` が ROLLBACK して投げ直すので、1つも作られません。`map` の戻り値（id の配列）が、そのまま返ります。
4. `completeMany`: `UPDATE tasks SET status = 'done', completed_at = ?, updated_at = ?, version = version + 1 WHERE id = ? AND status <> 'done'` を、`ids` の1つずつに動かし、`changes` が 0 なら例外にします。最後に `ids.length` を返します。
5. テストは、外側の `withTransaction` の中で2つの関数を呼び、外側が失敗したら、全部取り消されるかも確かめます（`withTransaction` が外側に加わるので、何もしなくても通ります）。

ヒント3（骨組み）:

```js
export function importTasks(db, titles, now) {
  const insert = db.prepare(/* ? */);
  return withTransaction(db, () =>
    titles.map((title, i) => {
      try {
        return insert.get(title, now, now).id;
      } catch (err) {
        throw new Error(/* ? */, { cause: err });
      }
    }),
  );
}
export function completeMany(db, ids, now) {
  const complete = db.prepare(/* ? */);
  return withTransaction(db, () => {
    for (const id of ids) {
      if (complete.run(now, now, id).changes === 0) /* ? */;
    }
    return ids.length;
  });
}
```

### 問題7 制約のエラーを、分かる文にする

**目的**: データベースの制約のエラーを、どの制約で断られたかで分かる文とステータスにします。

**作るもの**: [db-problem.mjs](db-problem.mjs)（`sqlite-errors.mjs` は完成しているので変えない）に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `toProblem(err)` | 関数 | 制約のエラーなら `{ status, detail }` を、そうでなければ `null` を返す | する |

**関数の形**: `toProblem(err)` は、何でも（エラーでなくても）受け取り、`{ status, detail }` か `null` を返します（**Promise ではない**。投げない）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `err?.code === 'ERR_SQLITE_ERROR'` | 本文6節 | データベースのエラーか（`null`・`undefined` でも `?.` なら投げない） |
| `err.errcode` と `SQLITE.CONSTRAINT_UNIQUE`・`CONSTRAINT_PRIMARYKEY`・`CONSTRAINT_CHECK`・`CONSTRAINT_NOTNULL`・`CONSTRAINT_FOREIGNKEY` | 本文6節（`import { SQLITE } from './sqlite-errors.mjs'`） | どの制約で断られたかの数。`switch (err.errcode) { case SQLITE.CONSTRAINT_UNIQUE: … }` で分ける |
| `err.message.includes('tasks.title')` | 第11章 | メッセージに、その文字を含むか |
| `/NOT NULL constraint failed: \w+\.(\w+)/.exec(msg)` | 第11章10節 | `tasks.` の後ろの列の名前を `m[1]` で取り出す（取れなければ `送られていない値があります`） |


本文7節のサーバは、データベースのエラーを「ほかのデータとぶつかりました」のような、おおまかな文で返しました。[db-problem.mjs](db-problem.mjs) の `toProblem(err)` を、どの制約で断られたかで文を変えるように書いてください（本文6節）。

| エラー | 戻り値 |
| --- | --- |
| UNIQUE で、`err.message` に `tasks.title` を含む | `{ status: 409, detail: '同じ題名の、終わっていないタスクがあります' }` |
| UNIQUE（ほか）・PRIMARY KEY | `{ status: 409, detail: 'ほかのデータとぶつかりました' }` |
| CHECK で、`err.message` に `length(title)` を含む | `{ status: 422, detail: 'title は 1〜100 文字です' }` |
| CHECK で、`err.message` に `status IN` を含む | `{ status: 422, detail: 'status は todo・doing・done のどれかです' }` |
| CHECK（ほか） | `{ status: 422, detail: '送られた値が決まりに合いません' }` |
| NOT NULL（`err.message` は `NOT NULL constraint failed: tasks.列`） | `{ status: 422, detail: '列 は必ず送ってください' }`（`列` は、その列の名前。例: `title は必ず送ってください`） |
| 外部キー | `{ status: 422, detail: 'つながる先のデータがありません' }` |
| ほかのデータベースのエラー | `{ status: 500, detail: 'サーバの中でエラーが起きました' }` |
| データベースのエラーでない（`null`・`undefined` も） | `null` |

```sh
$ node --test db-problem.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文6.1節の `statusForDbError`（`err.code === 'ERR_SQLITE_ERROR'` と `switch (err.errcode)`）と [sqlite-errors.mjs](sqlite-errors.mjs) の `SQLITE`、文字列の `includes`、第11章 10節の正規表現と `exec`。

ヒント2（手順）:

1. `err?.code !== 'ERR_SQLITE_ERROR'` なら `null` を返します（`null`・`undefined` も、`?.` でここに入ります）。
2. `switch (err.errcode)` で分けます。UNIQUE は `err.message.includes('tasks.title')` で文を変え、PRIMARY KEY は UNIQUE（ほか）と同じ文です。
3. CHECK は `includes('length(title)')`・`includes('status IN')` で文を変え、どちらでもなければ決まりの文です。
4. NOT NULL は `/NOT NULL constraint failed: \w+\.(\w+)/.exec(err.message)` の `m[1]` が列の名前です（`\w+` は英数字と `_` の並び、`\.` は `.` そのもの、`( … )` で囲んだ所が `m[1]` に入ります）。
5. どの `case` にも合わなければ（`default`）、500 と決めた文です。`err.message` は入れません。

ヒント3（骨組み）:

```js
export function toProblem(err) {
  if (err?.code !== 'ERR_SQLITE_ERROR') return null;
  const msg = err.message;
  switch (err.errcode) {
    case SQLITE.CONSTRAINT_UNIQUE:
      if (/* ? */) return { status: 409, detail: '同じ題名の、終わっていないタスクがあります' };
    // falls through
    case SQLITE.CONSTRAINT_PRIMARYKEY:
      return { status: 409, detail: 'ほかのデータとぶつかりました' };
    case SQLITE.CONSTRAINT_CHECK:
      /* ? */
    case SQLITE.CONSTRAINT_NOTNULL: {
      const m = /NOT NULL constraint failed: \w+\.(\w+)/.exec(msg);
      return { status: 422, detail: `${/* ? */} は必ず送ってください` };
    }
    case SQLITE.CONSTRAINT_FOREIGNKEY:
      /* ? */
    default:
      return { status: 500, detail: 'サーバの中でエラーが起きました' };
  }
}
```

`// falls through` は、`return` しなかったときに次の `case` に続けて進む、という印のコメントです（`switch` は、`return` か `break` が無いと、下の `case` に進みます）。

---

## 発展

### 問題8 ETag と If-Match で守るタスクの API

**目的**: `ETag` と `If-Match` で上書きの事故を防ぐタスクの API を、SQLite のリポジトリの上に作ります。第5部 第25章の決まりを、データベースと組み合わせる問題です。

**作るもの**: [task-app.mjs](task-app.mjs) に、次の5個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createTaskApp(db)` | 関数 | 4つのルートを足した Express の `app` を返す | する |
| `mustMatch(req, current)` | 関数 | `If-Match: "3"` から 3 を取り出し、今のタスクの `version` と比べる。無ければ 428、形が違えば 400、違えば 412 の `HttpError` | しない（関数の中に書く） |
| `mustBeString(value, name, { nullable = false } = {})` | 関数 | ボディの値が文字列か（`nullable` なら `null` も）を確かめ、違えば 422 の `HttpError` | しない（関数の中に書く） |
| `mustGet(idText)` | 関数 | id のタスクを返す。無ければ 404 の `HttpError` | しない（関数の中に書く） |
| `etag(task)` | 関数 | `createTaskApp` の中で、タスクの `ETag` の値（`"3"` の形）を返す | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `createTaskApp(db)` | データベース | Express の `app`（Promise ではない） | 投げない |
| `etag(task)` | タスク | `'"3"'` の形の文字列 | 投げない |
| `mustMatch(req, current)` | `req`、今のタスク | 何も返さない（Promise ではない） | `HttpError(428)`・`HttpError(400)`・`HttpError(412)` を投げる |
| `mustBeString(value, name, { nullable })` | 値、項目の名前、`null` を許すか | 値をそのまま返す（Promise ではない） | `` HttpError(422, `${name} は文字列で送ってください`) `` を投げる |
| `await mustGet(idText)` | パスの id の文字列 | **Promise**（`await` するとタスク） | 失敗する（reject）: 形が違う・無い id は `` HttpError(404, `タスク ${idText} はありません`) `` |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `HttpError(status, detail)`・`parseId(s)` | 同じファイル | 投げるとエラーのミドルウェアが problem+json にする・数か `null` |
| `await repo.get(id)` | 本文3節（`task-repo.mjs`） | **Promise**。タスクか `null`（`id` が `null` でも `null`） |
| `await repo.insert(fields)` | 本文3節 | **Promise**。作ったタスク。`fields` は `{ title, status: 'todo', dueDate, createdAt, updatedAt, completedAt: null, version: 1 }` のように全部の項目を渡す。制約に合わなければ失敗する（ミドルウェアが 409・422 にする） |
| `await repo.update(id, fields, { expectedVersion })` | 本文3節 | **Promise**。変えた後のタスクか、version が合わなければ `null`（そのときは 412） |
| `await repo.remove(id, { expectedVersion })` | 本文3節 | **Promise**。消せたら `true`、version が合わなければ `false`（412） |
| `req.get('If-Match')`・`/^"(\d{1,9})"$/.exec(header)` | 第25章・第11章10節 | ヘッダ（無ければ `undefined`）・`"数"` の形か |
| `res.status(201).location(…).set('ETag', …).json(task)`・`res.sendStatus(204)` | 第23章 | 応答 |
| `new Date().toISOString()` | 第11章 1.7節 | 今の日時の文字列（`createdAt`・`updatedAt`・`completedAt`） |

PATCH の順番は「`mustGet`（404）→ `mustMatch`（428・400・412）→ 送られた項目だけ `mustBeString`（422）→ `repo.update`」です。`title`・`status` のうち送られなかったものは変えません。`dueDate` を書かない POST は `null` にします（`req.body?.dueDate ?? null`）。`detail` の文は、`mustBeString`・`mustGet` のもの以外は自由です。


[task-app.mjs](task-app.mjs) の `createTaskApp(db)` に、ルートを4つ足してください（本文6・7節、第5部 第25章）。本文の `server.mjs` は、ボディの `version` で上書きの事故を防ぎました。この問題では、第25章と同じく、`ETag` と `If-Match` のヘッダで防ぎます。ETag は、タスクの `version` を `"` で囲んだもの（version が 3 なら `"3"`）にします。

| ルート | 返すもの |
| --- | --- |
| `GET /api/tasks/:id` | 200 とタスク。`ETag` ヘッダ。無ければ 404 |
| `POST /api/tasks`（ボディ `{ title, dueDate }`） | 201 と作ったタスク。`Location: /api/tasks/id` と `ETag: "1"`。`title` が文字列でない・`dueDate` が文字列でも `null` でもない（書かないのは可）なら 422。題名が重なれば 409、長さが合わなければ 422（データベースの制約。エラーのミドルウェアが読み替える） |
| `PATCH /api/tasks/:id`（ボディ `{ title, status }` のどれか） | 無ければ 404。`If-Match` が無ければ 428、`"数"` の形でなければ 400、今の ETag と違えば 412。合えば変えて（`updatedAt` を今に、`version` を 1 増やし、`status` が `done` なら `completedAt` を今に、そうでなければ `null` に）、200 とタスクと新しい `ETag` |
| `DELETE /api/tasks/:id` | 無ければ 404。`If-Match` は PATCH と同じ（428・400・412）。合えば消して 204 |

エラーは、どれも Problem Details（`application/problem+json`）で返します。ファイルの下の方にあるエラーのミドルウェアは書いてあるので、`throw new HttpError(404, '…')` のように投げれば、その形で返ります。データベースの制約のエラーは、`throw` しなくても（そのまま例外が出れば）、ミドルウェアが 409・422 に読み替えます。

```sh
$ node --test task-app.test.mjs
ℹ pass 6
ℹ fail 0
```

段階に分けて作れます（テストの名前の頭で確かめます）。

| 段階 | 作るもの | 確かめ方 | 通るテスト |
| --- | --- | --- | --- |
| 1 | GET | `node --test --test-name-pattern='^GET' task-app.test.mjs` | 1 |
| 2 | POST | `node --test --test-name-pattern='^POST' task-app.test.mjs` | 2 |
| 3 | `If-Match` を確かめる関数と PATCH | `node --test --test-name-pattern='^PATCH' task-app.test.mjs` | 2 |
| 4 | DELETE（3の関数を使う） | `node --test --test-name-pattern='^DELETE' task-app.test.mjs` | 1 |

自分で試すときは、`node task-app.mjs` で、ポート 9428 で動かせます（ファイルの最後の `if (import.meta.main)` は、「`node task-app.mjs` のように直接動かしたときだけ」の意味です。テストから `import` したときは、サーバを立てません）。

```sh
$ curl -i http://127.0.0.1:9428/api/tasks/2
$ curl -i -X PATCH -H 'content-type: application/json' -H 'If-Match: "1"' -d '{"status":"done"}' http://127.0.0.1:9428/api/tasks/2
```

`-i` は、応答のヘッダも出すオプションです。

ヒント1（使うもの）: 本文7.1節の `server.mjs`（`HttpError`・`parseId`・`mustBeString`・`repo.update` の `expectedVersion`）、第5部 第25章の ETag・`If-Match`・428・412、第23章の `req.get`・`res.set`・`res.location`。

ヒント2（手順）:

1. ETag を作る小さな関数 `etagOf(task)`（`` `"${task.version}"` ``）を作り、GET・POST・PATCH の応答で `res.set('ETag', etagOf(task))` します。
2. GET は `repo.get(parseId(req.params.id))` が `null` なら 404 です。
3. POST は `mustBeString` で `title`・`dueDate`（`null` 可、書かなければ `null`）を確かめ、`repo.insert` で作って、201・`Location`・`ETag` を返します。重なりと長さは、データベースの制約とエラーのミドルウェアに任せます。
4. PATCH と DELETE で同じ確かめを関数にします: タスクを読み、無ければ 404 → `If-Match` が無ければ 428 → `/^"(\d{1,9})"$/` に合わなければ 400 → 数が今の `version` と違えば 412 → 合えばタスクと version を返す。
5. PATCH は、`fields` に `updatedAt`・`version: version + 1` と、送られた `title`・`status`（`status` なら `completedAt` も）を入れ、`repo.update(id, fields, { expectedVersion: version })` します。`null` が返ったら（確かめた後で、ほかの人が変えた）412 です。
6. DELETE は `repo.remove(id, { expectedVersion: version })` が `false` なら 412、`true` なら 204 です。

ヒント3（骨組み）:

```js
const etagOf = (task) => `"${task.version}"`;

async function checkIfMatch(req) {
  const id = parseId(req.params.id);
  const task = await repo.get(id);
  if (!task) throw new HttpError(404, `タスク ${req.params.id} はありません`);
  const header = req.get('If-Match');
  if (header === undefined) throw new HttpError(428, /* ? */);
  const m = /^"(\d{1,9})"$/.exec(header);
  if (!m) throw new HttpError(400, /* ? */);
  if (Number(m[1]) !== task.version) throw new HttpError(412, /* ? */);
  return { id, version: task.version };
}

app.patch('/api/tasks/:id', async (req, res) => {
  const { id, version } = await checkIfMatch(req);
  const fields = { updatedAt: new Date().toISOString(), version: version + 1 };
  /* title・status を確かめて fields に入れる */
  const task = await repo.update(id, fields, { expectedVersion: version });
  if (!task) throw new HttpError(412, /* ? */);
  res.set('ETag', etagOf(task)).json(task);
});
```

### 問題9 リポジトリのバグを直す

**目的**: リポジトリの5か所のバグを、仕様と照らし合わせて見つけて直します。

**作るもの**: 直した [buggy-repo.mjs](buggy-repo.mjs)（`createBuggyRepo` の中を直す。関数は増やさない）

[buggy-repo.mjs](buggy-repo.mjs) の `createBuggyRepo(db)` には、合わせて 5 か所のバグがあります。次の仕様に合わせて直してください（本文1〜4節）。

| メソッド | 仕様 |
| --- | --- |
| `findByTitle(title)` | 題名がちょうど `title` のタスク（いちばん小さい id のもの）。無ければ `null`。`'` を含む題名でも探せる |
| `insert({ title, dueDate, now })` | タスクを作り、タスクの形（`dueDate` などキャメルケース）で返す |
| `update(id, fields, { expectedVersion })` | `fields` の名前（`dueDate` などキャメルケース）の列を変え、変えた後のタスクを返す。知らない名前があれば例外。`expectedVersion` を渡されたら、今の version が同じときだけ変え、違えば `null` |
| `completeAll(ids, now)` | 全部を `done` にして数を返す。1つでも失敗したら、全部取り消して例外。失敗の後も、次の呼び出しが動く |

直す前のテストの失敗と、その意味:

| テスト | 失敗のメッセージ | 何が起きているか |
| --- | --- | --- |
| `findByTitle` | `near "s": syntax error` | `Let's` の `'` が SQL の区切りとして読まれた（本文1.1節） |
| `insert` | `+ [Object: null prototype] { completed_at: …, due_date: … }` | 行をそのまま返していて、タスクの形になっていない（本文2.1節） |
| `update`（1つ目） | `no such column: dueDate` | キャメルケースの名前を、列の名前に直さずに SQL に入れた（本文3.1節） |
| `update`（2つ目） | `null` のはずが、変えたタスクが返る | `expectedVersion` を見ていない（第30章 5節） |
| `completeAll` | `トランザクションが開いたままです`（`expected: false`・`actual: true`） | 失敗したときに `ROLLBACK` していないので、`db.isTransaction` が `true` のまま（本文4.1節） |

```sh
$ node --test buggy-repo.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 上の「直す前のテストの失敗」の表、本文1.1節（`?`）、2.1節（`toTask`）、3.1節（`COLUMNS` と `column(key)`、`expectedVersion`）、4.1節（`withTransaction` の `catch` で `ROLLBACK`）。

ヒント2（手順）:

1. `findByTitle`: `'${title}'` を `?` にし、`get(title)` で渡します。
2. `insert`: 最後に読んだ行を `toTask(…)` に通して返します。
3. `update`: `COLUMNS` はあるのに、名前を直す関数がありません。本文3.1節の `column(key)` を足し、`` `${column(k)} = ?` `` にします（知らない名前は、ここで例外になります）。
4. `update`: `expectedVersion` が `undefined` でなければ、SQL に `AND version = ?` を足し、値の最後に `expectedVersion` を足します。
5. `completeAll`: `catch` で投げ直す前に `db.exec('ROLLBACK')` を足します。

ヒント3（骨組み）:

```js
function column(key) {
  if (!Object.hasOwn(COLUMNS, key)) throw new Error(`知らない項目です: ${key}`);
  return COLUMNS[key];
}

async update(id, fields, { expectedVersion } = {}) {
  const keys = Object.keys(fields);
  const sets = keys.map((k) => `${/* ? */} = ?`).join(', ');
  const values = keys.map((k) => fields[k]);
  let sql = `UPDATE tasks SET ${sets} WHERE id = ?`;
  values.push(id);
  if (expectedVersion !== undefined) {
    /* ? */
  }
  return toTask(db.prepare(`${sql} RETURNING *`).get(...values));
},
```

