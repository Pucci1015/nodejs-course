# 第33章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part06/ch33-orm-drizzle/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | コメントの表のスキーマを書く | [comments-schema.mjs](comments-schema.mjs)、[comments-schema.test.mjs](comments-schema.test.mjs) | 2 |
| 2 | 基本 | クエリビルダで探す | [builder-queries.mjs](builder-queries.mjs)、[builder-queries.test.mjs](builder-queries.test.mjs) | 4.2 |
| 3 | 基本 | あるものだけ条件を付ける | [list-query.mjs](list-query.mjs)、[list-query.test.mjs](list-query.test.mjs) | 4.2 |
| 4 | 基本 | Drizzle が止めてくれないこと（調べる問題） | このページ | 4.2, 5 |
| 5 | 応用 | タスクにタグを付ける（トランザクション・`with`） | [task-tags.mjs](task-tags.mjs)、[task-tags.test.mjs](task-tags.test.mjs) | 5, 6 |
| 6 | 応用 | N+1 を直す | [tag-report.mjs](tag-report.mjs)、[tag-report.test.mjs](tag-report.test.mjs) | 5 |
| 7 | 応用 | ページ分け・完了・題名の変更 | [task-actions.mjs](task-actions.mjs)、[task-actions.test.mjs](task-actions.test.mjs) | 4.2, 6 |
| 8 | 発展 | 列を足すマイグレーションを作る | [app-schema.mjs](app-schema.mjs)、[app-schema.test.mjs](app-schema.test.mjs)、[drizzle.config.js](drizzle.config.js)、[drizzle/](drizzle/) | 3 |

**発展**（8）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

- テストは PostgreSQL を使います。先に `docker compose up -d --wait` で動かしておきます。動いていないと、`PostgreSQL につながりません` というエラーになります。
- テストは、テストごとに PostgreSQL の中に新しい**スキーマ**（`test_` で始まる名前）を作り、そこに `tasks`・`tags`・`task_tags` と、本文 4.1節と同じ5つのタスク・2つのタグ（タスク 2・3 に「家」、5 に「急ぎ」）を入れてから、関数を呼びます。終わるとスキーマごと消します。本文で作った表には触りません（[drizzle-test.mjs](drizzle-test.mjs)。書き換えなくてよいファイルです）。
- テストが渡す `db` は、本文 4.1節の `db` と同じように使えます（`db.select()`・`db.transaction()`・`db.query.tasks` …）。
- 表の形は、本文2節と同じ [schema.mjs](schema.mjs) を `import` して使います。[pg-errors.mjs](pg-errors.mjs) は、本文7.2節と同じ部品です。
- 問題4以外は、`○○.mjs` の「ここを書く」を埋め（問題8は手順に従い）、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。最初に失敗する数は、問題1 5個、2 4個（5個のうち）、3 5個、5 5個、6 3個、7 6個、8 4個（5個のうち）です。
- テストの名前は `findByStatus: …` のように、関数の名前から始まるものが多いです。1つだけ確かめたいときは `node --test --test-name-pattern='^findByStatus' builder-queries.test.mjs` のように、名前の頭を渡します。

---

## 基本

### 問題1 コメントの表のスキーマを書く

**目的**: 第32章で SQL で書いた表を、Drizzle のスキーマで書きます。

**作るもの**: `comments-schema.mjs` から export する `comments`（`pgTable(…)` の値。関数は作らない）

第32章の練習問題2で SQL で書いた `comments` の表を、Drizzle のスキーマで [comments-schema.mjs](comments-schema.mjs) に書いてください（本文2節）。`export const comments = pgTable(…)` にします。

| JavaScript の名前 | 列の名前 | 決まり |
| --- | --- | --- |
| `id` | `id` | 1, 2, 3, … と自動で付く主キー |
| `taskId` | `task_id` | 整数。空にできない。`tasks` の `id` を指す。タスクを消すと、そのコメントも消える |
| `body` | `body` | 文字列。空にできない。1〜500 文字（制約の名前は `comments_body_check`） |
| `createdAt` | `created_at` | タイムゾーン付きの日時。空にできない。入れなければ今の時刻 |

**使うもの（思い出す）**（本文2.1節の表。どれも import してあります）: `pgTable('comments', { 列 }, (t) => [check(…)])`、`integer().primaryKey().generatedAlwaysAsIdentity()`、`integer('task_id').notNull().references(() => tasks.id, { onDelete: 'cascade' })`（`tasks` は `./schema.mjs` から import してあります）、`text().notNull()`、`timestamp('created_at', { withTimezone: true }).notNull().defaultNow()`、`` check('comments_body_check', sql`length(${t.body}) BETWEEN 1 AND 500`) ``。JavaScript の名前と列の名前が同じなら、`text()` のように名前を省けます。


```sh
$ node --test comments-schema.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文2.1節の `schema.mjs`（`pgTable`・`integer().generatedAlwaysAsIdentity()`・`text`・`timestamp(…, { withTimezone: true })`・`.notNull()`・`.defaultNow()`・`.references(() => …, { onDelete: 'cascade' })`・`check`）。

ヒント2（手順）:

1. `pgTable('comments', { … }, (t) => [ … ])` の形にします。1つ目の引数が表の名前、2つ目が列、3つ目が制約です。
2. 列は、JavaScript の名前をキーに、`integer('task_id')` のように列の名前を引数に書きます。本文2節の `taskTags` の `taskId` が、ほぼそのまま使えます。
3. `body` の 1〜500 文字は、3つ目の引数で `` check('comments_body_check', sql`length(${t.body}) BETWEEN 1 AND 500`) `` です。
4. テストは、書いたスキーマから drizzle-kit に `CREATE TABLE` の SQL を作らせ、テスト用のスキーマで動かしてから、行を入れて確かめます。

ヒント3（骨組み）:

```js
import { sql } from 'drizzle-orm';
import { check, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { tasks } from './schema.mjs';

export const comments = pgTable(
  'comments',
  {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    taskId: integer('task_id').notNull().references(/* ? */),
    body: text('body')/* ? */,
    createdAt: timestamp('created_at', { withTimezone: true })/* ? */,
  },
  (t) => [check('comments_body_check', sql`/* ? */`)],
);
```

### 問題2 クエリビルダで探す

**目的**: 第32章の練習問題1を、Drizzle のクエリビルダで書き直します。SQL の文字を書かずに、同じ問い合わせを作ります。

**作るもの**: [builder-queries.mjs](builder-queries.mjs) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `findByStatus(db, status)` | 関数 | その状態のタスクの題名の配列を返す | する |
| `searchTitle(db, word)` | 関数 | 題名に `word` を含むタスクの `{ id, title }` を返す | する |
| `countByStatus(db)` | 関数 | 状態ごとの数のオブジェクトを返す | する |
| `overdue(db, { date, limit })` | 関数 | `date` より前が締め切りの、終わっていないタスクの題名を返す | する |

**関数の形**: 4つとも `async` で **Promise** を返します（第32章 問題1と同じ値）。

**使うもの（思い出す）**（本文4.2節。どれも import してあります）:

| 名前 | 何をするか |
| --- | --- |
| `db.select({ title: tasks.title }).from(tasks).where(…).orderBy(asc(tasks.id)).limit(n)` | 選ぶ列を `{ 名前: 列 }` で書く。`await` すると、そのキーのオブジェクトの配列 |
| `eq(列, 値)`・`ne(列, 値)`・`lt(列, 値)`・`` ilike(列, `%${word}%`) ``・`and(条件1, 条件2)` | `=`・`<>`・`<`・`ILIKE`（第32章 問題1）・`AND` |
| `count()` と `.groupBy(tasks.status)` | 状態ごとの数。`count()` は number で返る |


第32章の練習問題1の4つの関数を、[builder-queries.mjs](builder-queries.mjs) に、Drizzle のクエリビルダで書いてください（本文4.2節）。SQL を文字列で書かず、`sql` のタグ付きテンプレートや `db.execute` も使いません。

| 関数 | 返すもの |
| --- | --- |
| `findByStatus(db, status)` | `status` が同じタスクの `title` の配列（`id` の順） |
| `searchTitle(db, word)` | `title` に `word` を含むタスクの `{ id, title }` の配列（`id` の順）。英字の大文字と小文字は区別しない |
| `countByStatus(db)` | `{ todo: 数, doing: 数, done: 数 }`。数は number。1つも無い status も `0` |
| `overdue(db, { date, limit })` | 終わっていなくて、`dueDate` が `date`（`'2026-11-13'` のような文字列）より前のタスクの `title` の配列（`dueDate` の順に、`limit` 個まで） |

戻り値は第32章の練習問題1と同じです（`findByStatus(db, 'todo')` → `['本を返す', "Let's ストレッチ", '報告書を書く']`、`searchTitle(db, 'let')` → `[{ id: 4, title: "Let's ストレッチ" }]`、`countByStatus(db)` → `{ todo: 3, doing: 1, done: 1 }`、`overdue(db, { date: '2026-11-13', limit: 5 })` → `['報告書を書く', '本を返す']`）。

```sh
$ node --test builder-queries.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文4.2節の表（`db.select({ … }).from(…)`・`eq`・`ne`・`lt`・`ilike`・`and`・`asc`・`count()`・`groupBy`・`limit`）。

ヒント2（手順）:

1. `findByStatus`: `db.select({ title: tasks.title }).from(tasks).where(eq(tasks.status, status)).orderBy(asc(tasks.id))` の結果を `.map((r) => r.title)` で配列にします。
2. `searchTitle`: `select({ id: tasks.id, title: tasks.title })` に `` ilike(tasks.title, `%${word}%`) `` で絞ります。
3. `countByStatus`: `select({ status: tasks.status, n: count() })` に `.groupBy(tasks.status)` を付け、先に作った `{ todo: 0, doing: 0, done: 0 }` に入れます。Drizzle の `count()` は number で返ります。
4. `overdue`: `and(ne(tasks.status, 'done'), lt(tasks.dueDate, date))` で絞り、`orderBy(asc(tasks.dueDate))`・`limit(limit)` です。

ヒント3（骨組み）:

```js
export async function searchTitle(db, word) {
  return db.select({ id: tasks.id, title: tasks.title }).from(tasks)
    .where(/* ? */).orderBy(asc(tasks.id));
}
export async function countByStatus(db) {
  const counts = { todo: 0, doing: 0, done: 0 };
  for (const r of await db.select({ status: tasks.status, n: count() }).from(tasks)/* ? */) counts[r.status] = r.n;
  return counts;
}
export async function overdue(db, { date, limit }) {
  const rows = await db.select({ title: tasks.title }).from(tasks)
    .where(and(/* ? */, /* ? */)).orderBy(/* ? */).limit(limit);
  return rows.map((r) => r.title);
}
```

### 問題3 あるものだけ条件を付ける

**目的**: 来た条件だけで絞り込む一覧の問い合わせを、クエリビルダで組み立てます。

**作るもの**: [list-query.mjs](list-query.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `listQuery(db, { status, q, dueBefore, sort = 'id', order = 'asc', limit = 20 } = {})` | 関数 | 渡された条件だけで絞り込んだタスクの一覧を返す（知らない並べ方などは `RangeError`） | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `listQuery(db, options)` | `db`、条件（どれも省略できる） | `await` する前のクエリ（**`listQuery` は Promise を返す関数ではない**。返ったものを `await` すると行の配列になる） | `sort`・`order`・`limit` が決まりに合わなければ、すぐに `RangeError` を投げる |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `Object.hasOwn(SORTABLE, sort)` | 第31章 問題2 | 表にある名前か（`'toString'` を通さない） |
| `Number.isInteger(limit)` | 第11章 | 整数か |
| 条件の配列 `conditions` に `push` して `and(...conditions)` | 本文4.2節 | 渡された条件だけを足す。配列が空だと `and()` は `undefined` を返し、`.where(undefined)` は `WHERE` を付けない |
| `const direction = order === 'asc' ? asc : desc;`・`.orderBy(direction(SORTABLE[sort]), asc(tasks.id))` | 本文4.2節 | 関数を変数に入れて選ぶ。最後にいつも id の順 |


一覧の API で、URL の `?status=todo&q=本&sort=dueDate` のように、来た条件だけで絞り込むことがよくあります。[list-query.mjs](list-query.mjs) の `listQuery(db, options)` を書いてください（本文4.2節）。

- 返すのは、**`await` する前のクエリ**です（関数は `async` にしません）。テストは、返ったものを `await` して結果を見たり、`.toSQL()` で SQL を見たりします。
- 結果の行は `{ id, title, status, dueDate }` です。

| `options` | 意味 | 渡されなければ |
| --- | --- | --- |
| `status` | `status` が同じもの | 絞らない |
| `q` | `title` に `q` を含むもの（大文字と小文字を区別しない） | 絞らない |
| `dueBefore` | `dueDate` が `dueBefore` より前のもの | 絞らない |
| `sort` | 並べる列。`SORTABLE`（書いてあります）の名前だけ使える。同じ値なら `id` の順 | `'id'` |
| `order` | `'asc'`（小さい順）か `'desc'`（大きい順） | `'asc'` |
| `limit` | 1〜100 の整数 | `20` |

- 何も渡されなければ、SQL に `WHERE` を付けません。
- `sort`・`order`・`limit` が決まりに合わなければ、データベースに何も送らずに `RangeError` を投げます。`sort` が `'toString'` のときも `RangeError` です。メッセージは決めません。

返ったクエリの `.toSQL()` の例（模範解答。`select "id", "title", "status", "due_date" from "tasks"` の所は `SELECT … FROM tasks` と短くしました）:

| `options` | `sql` | `params` |
| --- | --- | --- |
| `{}` | `SELECT … FROM tasks order by "tasks"."id" asc, "tasks"."id" asc limit $1` | `[20]` |
| `{ status: 'todo', q: '本' }` | `SELECT … FROM tasks where ("tasks"."status" = $1 and "tasks"."title" ilike $2) order by … limit $3` | `['todo', '%本%', 20]` |
| `{ dueBefore: '2026-11-13', sort: 'dueDate', order: 'desc', limit: 5 }` | `SELECT … FROM tasks where "tasks"."due_date" < $1 order by "tasks"."due_date" desc, "tasks"."id" asc limit $2` | `['2026-11-13', 5]` |
| `{ sort: 'toString' }`・`{ order: 'up' }`・`{ limit: 0 }` | `RangeError`（送らない） | |

`sort` が `id` のときに `id` が2回並ぶのは、「同じ値なら id の順」をいつも足しているからで、害はありません。

```sh
$ node --test list-query.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文4.2節の表と「気をつけること」（`and()` は条件が1つも無ければ `undefined` を返し、`.where(undefined)` は `WHERE` を付けない）、第31章 1.2節の許可リストと `Object.hasOwn`。

ヒント2（手順）:

1. 引数の既定値で `{ status, q, dueBefore, sort = 'id', order = 'asc', limit = 20 } = {}` と受け取ります。
2. 先に確かめます: `Object.hasOwn(SORTABLE, sort)` でなければ、`order` が `'asc'`・`'desc'` でなければ、`limit` が 1〜100 の整数（`Number.isInteger`）でなければ `RangeError` です。`'toString'` は、どのオブジェクトも元から持っている名前なので、`Object.hasOwn` で断られます。
3. 条件の配列 `conditions` を作り、`status !== undefined` なら `eq(…)` を、`q` なら `ilike(…)` を、`dueBefore` なら `lt(…)` を `push` します。
4. `const direction = order === 'asc' ? asc : desc;`（`asc` と `desc` は関数なので、変数に入れて呼べる）。
5. `db.select({ … }).from(tasks).where(and(...conditions)).orderBy(direction(SORTABLE[sort]), asc(tasks.id)).limit(limit)` を、`await` せずに返します。

ヒント3（骨組み）:

```js
export function listQuery(db, { status, q, dueBefore, sort = 'id', order = 'asc', limit = 20 } = {}) {
  if (!Object.hasOwn(SORTABLE, sort)) throw new RangeError(`並べ替えに使えない名前です: ${sort}`);
  if (/* ? */) throw new RangeError(`order は asc か desc です: ${order}`);
  if (/* ? */) throw new RangeError(`limit は 1〜100 の整数です: ${limit}`);
  const conditions = [];
  if (status !== undefined) conditions.push(eq(tasks.status, status));
  /* q と dueBefore */
  const direction = order === 'asc' ? asc : desc;
  return db
    .select({ id: tasks.id, title: tasks.title, status: tasks.status, dueDate: tasks.dueDate })
    .from(tasks)
    .where(/* ? */)
    .orderBy(/* ? */, asc(tasks.id))
    .limit(limit);
}
```

### 問題4 Drizzle が止めてくれないこと（調べる問題）

**目的**: Drizzle が止めてくれないこと（知らないキー・条件の無い UPDATE など）を、`.toSQL()` で確かめます。

**作るもの**: 問いの答え（文章と、確かめた SQL）

次の問いに、文章で答えてください（本文4.2・5節）。確かめるときは、クエリに `.toSQL()` を付けて、**送らずに** SQL を見ます。`~/dev/part06/ch33-orm-drizzle` に、次のようなファイル `try4.mjs` を作って動かします。

```js
import { and, eq } from 'drizzle-orm';
import { closeDb, db } from './db.mjs';
import { tasks } from './schema.mjs';

console.log(db.update(tasks).set({ title: 'x' }).toSQL());
// ここに、確かめたいクエリを足す（await しない。.toSQL() を付ける）
await closeDb();
```

1. `db.update(tasks).set({ title: 'x' })` を `await` すると、何が起きますか。`toSQL()` の SQL を見て答えてください。
2. 次の関数で、`ids` に `[]` が渡されると、何が起きますか。直すには、どうすればよいでしょうか。

   ```js
   async function removeMany(db, ids) {
     const conditions = ids.map((id) => eq(tasks.id, id));
     await db.delete(tasks).where(or(...conditions)); // or も and と同じく、空なら undefined を返す
   }
   ```

3. `db.update(tasks).set({ titel: '図書館に本を返す' }).where(eq(tasks.id, 2))` の `toSQL()` は、どうなりますか。本文7.1節のリポジトリで `pickColumns` を書いたのはなぜですか。
4. 本文5節の `relations.mjs` の1つ目の書き方で、タスクが 1000 個、1回の SQL の往復に 2 ミリ秒かかるとき、一覧を作るのに SQL の往復だけで何秒かかりますか。2つ目の書き方ならどうですか。
5. `db.transaction(async (tx) => { … })` の中で、うっかり `tx` ではなく `db` を使って INSERT すると、トランザクションが ROLLBACK したとき、その行はどうなりますか。理由も書いてください。

ヒント1（使うもの）: 本文4.2節の「気をつけること」（`.where()` の付け忘れ、`.where(undefined)`、知らない列の名前は黙って捨てる）、5.1節の N+1、6.1節の「中では `tx` を使う」、7.1節の `pickColumns`。

ヒント2（手順）:

1. 問い1は、`toSQL()` の `sql` に `where` があるかを見ます。
2. 問い2は、`ids.map` が空の配列を返し、`or()` に何も渡らないとどうなるかを、`.where(undefined)` と合わせて考えます。直し方は、空なら SQL を送らずに戻ることです。
3. 問い3は、`toSQL()` の `set` の所に `title` が出るかを見ます。出ないなら、`titel` はどうなったのかを考えます。
4. 問い4は、1つ目は 1 + N 回、2つ目は 1 回の往復で計算します。
5. 問い5は、`db` と `tx` が別の接続を使うこと（第32章 6.1節）から考えます。

ヒント3（骨組み）:

```text
1. SQL: /* ? */ → 起きること: /* ? */
2. or() の戻り値: /* ? */ → .where(/* ? */) → 起きること: /* ? */  直し方: if (ids.length === 0) /* ? */
3. SQL: /* ? */ → pickColumns が要る理由: /* ? */
4. 1つ目: (1 + 1000) × 2 ms = /* ? */ 秒   2つ目: /* ? */
5. 行は /* ? */（理由: /* ? */）
```

---

## 応用

### 問題5 タスクにタグを付ける

**目的**: 第32章の練習問題5を、Drizzle のトランザクションと `with` で書き直します。

**作るもの**: [task-tags.mjs](task-tags.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `setTags(db, taskId, names)` | 関数 | トランザクションの中で、タスクのタグを付け直し、付いたタグの名前を返す | する |
| `tagsOf(db, taskId)` | 関数 | タスクのタグの名前を返す | する |
| `tasksWithTags(db)` | 関数 | タスクと、そのタグ（名前の順）の配列の一覧を返す | する |

**関数の形**: 3つとも `async` で **Promise** を返します（名前の配列か、タスクの配列）。`setTags` は、無いタスクなら Promise が失敗します（reject。Drizzle のエラーで、`err.cause.code` が `'23503'`。自分で投げなくても、`task_tags` に足すときに PostgreSQL が断る）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `db.transaction(async (tx) => { … })` | 本文6.1節 | 中では `db` の代わりに `tx` を使う。中で失敗すると全部取り消し、同じエラーで失敗する。戻り値は中の関数の戻り値 |
| `tx.delete(taskTags).where(eq(taskTags.taskId, taskId))` | 本文4.2節 | 前のタグを外す |
| `tx.insert(tags).values([{ name }, …]).onConflictDoNothing()` | 本文4.2節 | まとめて足す。もうある名前は何もしない（`values` に空の配列は渡せないので、`names` が空なら先に `[]` を返す） |
| `inArray(tags.name, 名前の配列)` | 本文4.2節 | `IN (…)`。足した（またはもうあった）タグの id をまとめて読む |
| `db.select(…).from(taskTags).innerJoin(tags, eq(tags.id, taskTags.tagId))` | 本文5.1節 | つないで読む |
| `db.query.tasks.findMany({ columns, with, orderBy })` | 本文5.1節 | タスクと、つながったタグを2回の SQL で読む。`with: { taskTags: { columns: {}, with: { tag: { columns: { name: true } } } } }` で、`t.taskTags[i].tag.name` になる。タグの順は `.sort()` で並べる |
| `[...new Set(names)]` | 第11章 7.4節 | 同じ名前を1つに |


第32章の練習問題5の3つの関数を、[task-tags.mjs](task-tags.mjs) に、Drizzle で書いてください（本文5・6節）。テストの表には、最初からタグ「家」「急ぎ」があります。

| 関数 | 仕様 |
| --- | --- |
| `setTags(db, taskId, names)` | タスク `taskId` のタグを、`names`（タグの名前の配列）に**置き換える**。無いタグは作る。同じ名前が2回あっても1つ。付いたタグの名前を、名前の順に返す。無いタスクなら例外を投げ、タグも作らない |
| `tagsOf(db, taskId)` | タスク `taskId` のタグの名前の配列（名前の順）。無ければ `[]` |
| `tasksWithTags(db)` | 全部のタスクの `{ id, title, tags }` の配列（`id` の順）。`tags` はタグの名前の配列（名前の順）。**SQL は 2 回まで** |

| 呼び出し（テストの最初のデータから） | 結果 |
| --- | --- |
| `await setTags(db, 4, ['b', 'a', 'b'])` | `['a', 'b']`（タグ a・b ができる） |
| `await setTags(db, 2, ['急ぎ'])` | `['急ぎ']`（タスク 2 から「家」が外れる） |
| `await setTags(db, 99, ['新しいタグ'])` | 例外（`(err.cause ?? err).code` が `'23503'`）。「新しいタグ」も作られない |
| `await tagsOf(db, 3)` | `['家']` |
| `await tasksWithTags(db)` | `[{ id: 1, title: '牛乳を買う', tags: [] }, { id: 2, title: '本を返す', tags: ['家'] }, …]` |

段階: `--test-name-pattern='^setTags'`（3個）→ `'^tagsOf'`（1個）→ `'^tasksWithTags'`（1個）。

```sh
$ node --test task-tags.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文6.1節の `db.transaction` と `tx`・`.onConflictDoNothing()`、4.2節の `inArray`・`eq`、5.1節の `db.query.tasks.findMany` の `with`（か JOIN）、第32章 練習問題5の手順。

ヒント2（手順）:

1. `setTags` は `db.transaction(async (tx) => { … })` の中で、すべて `tx` を使います。
2. `tx.delete(taskTags).where(eq(taskTags.taskId, taskId))` で今のタグを外します。
3. `const unique = [...new Set(names)]`。空なら、ここで `[]` を返します（空の配列を `values()` に渡すとエラーになります）。
4. `tx.insert(tags).values(unique.map((name) => ({ name }))).onConflictDoNothing()` でタグを作り、`tx.select().from(tags).where(inArray(tags.name, unique))` で id を読みます。
5. `tx.insert(taskTags).values(読んだタグ.map((g) => ({ taskId, tagId: g.id })))` で組を入れます。無いタスクなら、ここで外部キーの 23503 になり、全部取り消されます。
6. 名前の順に並べて返します（`tagsOf` を `tx` で呼ぶか、`toSorted()`）。
7. `tasksWithTags` は、本文5.1節の3つ目（`db.query.tasks.findMany` の `with`）を写し、タグの名前を並べ替えます。

ヒント3（骨組み）:

```js
export function setTags(db, taskId, names) {
  return db.transaction(async (tx) => {
    await tx.delete(taskTags).where(/* ? */);
    const unique = [...new Set(names)];
    if (unique.length === 0) return [];
    await tx.insert(tags).values(/* ? */).onConflictDoNothing();
    const found = await tx.select().from(tags).where(inArray(tags.name, unique));
    await tx.insert(taskTags).values(/* ? */);
    return found.map((g) => g.name).toSorted();
  });
}
```

### 問題6 N+1 を直す

**目的**: タグの数だけ SQL を送ってしまう N+1 を、少ない回数で同じ結果を返すように直します。

**作るもの**: [tag-report.mjs](tag-report.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `fastReport(db)` | 関数 | `slowReport` と同じ結果を、決まった少ない回数の SQL で返す | する |

**関数の形**: `fastReport(db)` は `async` で、**Promise**（`await` すると `slowReport` と同じ配列）を返します。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `db.select({ tag: tags.name, title: tasks.title, status: tasks.status }).from(tags).leftJoin(taskTags, …).leftJoin(tasks, …).orderBy(asc(tags.name), asc(tasks.id))` | 本文5.1節・第30章 1.2節 | 1回の SQL で、タグとタスクの組を全部読む。タスクの無いタグも、`title` が `null` の1行で出る |
| `new Map()` で、タグの名前ごとに `{ tag, total, open }` をまとめる | 第11章 7.4節 | `Map` は入れた順を覚えるので、名前の順のまま `[...byTag.values()]` で配列にできる |


[tag-report.mjs](tag-report.mjs) の `slowReport(db)` は、タグごとに、付いているタスクの数と、終わっていないタスクの題名を返します。正しく動きますが、タグが N 個あると SQL を 1 + N 回送ります。同じ結果を返す `fastReport(db)` を、**SQL 2 回まで**で書いてください（本文5節）。

```js
[
  { tag: '家', total: 2, open: ['本を返す', '部屋の掃除'] },
  { tag: '急ぎ', total: 1, open: ['報告書を書く'] },
]
```

- タグの名前の順。`open` は、タスクの `id` の順です。
- タスクの付いていないタグも、`{ tag: '空', total: 0, open: [] }` のように入ります。
- `slowReport` は書き換えないでください（テストが、答え合わせに使います）。

```sh
$ node --test tag-report.test.mjs
ℹ pass 3
ℹ fail 0
```

ヒント1（使うもの）: 本文5.1節の2つ目の書き方（`.leftJoin` で1回に読み、JavaScript でまとめる）、第30章 1節の LEFT JOIN、第11章の `Map`。

ヒント2（手順）:

1. `db.select({ tag: tags.name, title: tasks.title, status: tasks.status, taskId: tasks.id }).from(tags)` に、`.leftJoin(taskTags, eq(taskTags.tagId, tags.id))` と `.leftJoin(tasks, eq(tasks.id, taskTags.taskId))` を付けます。
2. `.orderBy(asc(tags.name), asc(tasks.id))` で、タグの名前の順、その中はタスクの id の順にします。これで SQL は 1 回です。
3. 行を順に見て、`Map`（タグの名前 → `{ tag, total: 0, open: [] }`）に入れます。`Map` は入れた順を覚えているので、`[...map.values()]` もタグの名前の順になります。
4. `title` が `null` の行（タスクの付いていないタグ）は、入れ物を作るだけで数えません。そうでなければ `total` を 1 増やし、`status !== 'done'` なら `open` に題名を足します。

ヒント3（骨組み）:

```js
export async function fastReport(db) {
  const rows = await db
    .select({ tag: tags.name, title: tasks.title, status: tasks.status })
    .from(tags)
    .leftJoin(taskTags, /* ? */)
    .leftJoin(tasks, /* ? */)
    .orderBy(asc(tags.name), asc(tasks.id));
  const map = new Map();
  for (const r of rows) {
    if (!map.has(r.tag)) map.set(r.tag, { tag: r.tag, total: 0, open: [] });
    if (r.title === null) continue;
    const entry = map.get(r.tag);
    /* ? */
  }
  return [...map.values()];
}
```

### 問題7 ページ分け・完了・題名の変更

**目的**: キーセットのページ分け・`version` を確かめる完了・制約のエラーを読む題名の変更を、Drizzle で書きます。

**作るもの**: [task-actions.mjs](task-actions.mjs)（`pg-errors.mjs` は完成しているので変えない）に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `listPage(db, { after = 0, limit })` | 関数 | そのページの `items` と、次の位置 `next` を返す | する |
| `complete(db, id, { expectedVersion })` | 関数 | `version` が合うときだけ終わらせ、変えた行を返す（合わなければ `null`） | する |
| `rename(db, id, title)` | 関数 | 題名を変え、`{ ok: true, task }` か `{ ok: false, reason }`（`'not-found'`・`'duplicate'`・`'invalid'`）を返す | する |

**関数の形**: 3つとも `async` で **Promise** を返します。`rename` だけは、決めた3つの理由に入らないエラー（NOT NULL など）なら、Promise が失敗します（reject。受け取ったエラーをそのまま投げ直す）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `gt(tasks.id, after)` | （新しい関数。import してあります） | `>`（`lt` の逆） |
| `.limit(limit + 1)` | 第30章 6.1節 | 1つ多く読み、続きがあるかを知る |
| `db.update(tasks).set({ … }).where(…).returning({ id: tasks.id, … })` | 本文4.2節 | 変えた行の配列を返す。合う行が無ければ `[]`（`const [row] = …` で `undefined`。`row ?? null`） |
| `` version: sql`${tasks.version} + 1` `` | 本文4.2節 | 今の値に 1 を足す |
| `completedAt: new Date()` | 第32章 4.2節 | `timestamptz` の列には `Date` を渡し、`Date` で返る |
| `try { … } catch (err) { const code = err.cause?.code; … }` と `PG.UNIQUE_VIOLATION`・`PG.CHECK_VIOLATION` | 本文6.1節（`./pg-errors.mjs`） | Drizzle はエラーを包むので、PostgreSQL のコードは `err.cause.code` にある |


[task-actions.mjs](task-actions.mjs) に、3つの関数を書いてください（本文4.2・6節）。

| 関数 | 仕様 |
| --- | --- |
| `listPage(db, { after = 0, limit })` | `id` が `after` より大きいタスクの `{ id, title }` を、`id` の順に `limit` 個。返すのは `{ items, next }`。続きがあれば `next` は `items` の最後の `id`、無ければ `null`。SQL は 1 回 |
| `complete(db, id, { expectedVersion })` | version が `expectedVersion` のときだけ、`status` を `'done'`、`completedAt` と `updatedAt` を今の時刻にし、version を 1 増やす。変えたら `{ id, status, version, completedAt }`（`completedAt` は Date）、version が違う・タスクが無いなら `null` |
| `rename(db, id, title)` | 題名を変える。変えたら `{ ok: true, task: { id, title } }`。タスクが無ければ `{ ok: false, reason: 'not-found' }`、終わっていない同じ題名があれば `'duplicate'`、題名が決まり（1〜100 文字）に合わなければ `'invalid'`。ほかのエラーは投げ直す |

| 呼び出し（テストの最初のデータから） | 戻り値 |
| --- | --- |
| `await listPage(db, { limit: 2 })` | `{ items: [{ id: 1, … }, { id: 2, … }], next: 2 }` |
| `await listPage(db, { after: 4, limit: 2 })` | `{ items: [{ id: 5, title: '報告書を書く' }], next: null }` |
| `await complete(db, 2, { expectedVersion: 1 })` | `{ id: 2, status: 'done', version: 2, completedAt: Date }` |
| `await complete(db, 2, { expectedVersion: 1 })`（もう一度） | `null` |
| `await rename(db, 3, '本を返す')` | `{ ok: false, reason: 'duplicate' }` |
| `await rename(db, 3, '')` | `{ ok: false, reason: 'invalid' }` |
| `await rename(db, 99, 'x')` | `{ ok: false, reason: 'not-found' }` |
| `await rename(db, 2, null)` | 例外（NOT NULL の 23502 は、決めた理由に入らないので投げ直す） |

段階: `--test-name-pattern='^listPage'`（1個）→ `'^complete'`（2個）→ `'^rename'`（3個）。

```sh
$ node --test task-actions.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 第30章 6節（キーセットと `limit + 1`）、本文4.2節の `` sql`${tasks.version} + 1` `` と `.returning({ … })`、6.1節の `err.cause`、[pg-errors.mjs](pg-errors.mjs) の `PG`。

ヒント2（手順）:

1. `listPage`: `gt(tasks.id, after)` で絞り、`orderBy(asc(tasks.id))`・`limit(limit + 1)` で読みます。`limit` より多ければ続きがあり、`next` は `items` の最後の `id` です。
2. `complete`: `` db.update(tasks).set({ status: 'done', completedAt: now, updatedAt: now, version: sql`${tasks.version} + 1` }) `` に `and(eq(tasks.id, id), eq(tasks.version, expectedVersion))` の `where` を付け、`.returning({ id, status, version, completedAt })` の1つ目（無ければ `null`）を返します。
3. `rename`: `try` の中で `update … set({ title }) … returning({ id, title })` します。行が無ければ `not-found` です。
4. `catch (err)` では `err.cause?.code` を見て、`PG.UNIQUE_VIOLATION` なら `duplicate`、`PG.CHECK_VIOLATION` なら `invalid`、それ以外は `throw err` です。

ヒント3（骨組み）:

```js
export async function rename(db, id, title) {
  try {
    const [task] = await db.update(tasks).set({ title }).where(eq(tasks.id, id))
      .returning({ id: tasks.id, title: tasks.title });
    return task ? { ok: true, task } : { ok: false, reason: 'not-found' };
  } catch (err) {
    const code = err.cause?.code;
    if (code === PG.UNIQUE_VIOLATION) return /* ? */;
    if (code === PG.CHECK_VIOLATION) return /* ? */;
    throw err;
  }
}
```

---

## 発展

### 問題8 列を足すマイグレーションを作る

**目的**: スキーマに列を足し、drizzle-kit でマイグレーションを作ります。本番に当てたマイグレーションは書き換えず、新しく足す、という決まりの練習です。

**作るもの**: 列を足した `app-schema.mjs` と、`npx drizzle-kit generate` で作る新しいマイグレーション（関数は作らない）

[app-schema.mjs](app-schema.mjs) には、`tasks` の表のスキーマがあり、[drizzle/](drizzle/) には、それを作る最初のマイグレーション `0000_create_tasks.sql` があります（本番のデータベースに、もう当ててあるつもりで考えます）。この表に**優先度**の列を足し、drizzle-kit でマイグレーションを作ってください（本文3節）。

| JavaScript の名前 | 列の名前 | 決まり |
| --- | --- | --- |
| `priority` | `priority` | 整数。空にできない。入れなければ `2`。1〜3 だけ（制約の名前は `tasks_priority_check`） |

**使うもの（思い出す）**（本文2.1節・3節）: 列は `priority: integer().notNull().default(2)`、制約は表の3つ目の引数の配列に `` check('tasks_priority_check', sql`${t.priority} BETWEEN 1 AND 3`) `` を足します（今ある `check` の並びと同じ形）。`npx drizzle-kit generate --name 名前` は、スキーマと `drizzle/meta/` の記録を比べて、違いだけの SQL を作ります。


手順:

1. `app-schema.mjs` の「ここに … を足す」の2か所を書きます。
2. `exercises/` で、次のコマンドを打ちます。`exercises/` の [drizzle.config.js](drizzle.config.js) が読まれます（この問題では、データベースにはつなぎません）。

   ```sh
   $ npx drizzle-kit generate --name add_priority
   [✓] Your SQL migration file ➜ drizzle/0001_add_priority.sql 🚀
   ```

3. できた `drizzle/0001_add_priority.sql` を読み、何をする SQL かを確かめます。
4. テストを動かします。テストは、`0000` を当てて行を入れてから `0001` を当て、今ある行の `priority` が `2` になることも確かめます。

```sh
$ node --test app-schema.test.mjs
ℹ pass 5
ℹ fail 0
```

- `drizzle/` の中のファイルは、手で書き換えないでください。
- まちがえて作ってしまったとき（名前を付け忘れた、2回作った など）は、`npx drizzle-kit drop` で、最後に作ったマイグレーションを選んで消してから、作り直します（`drop` は、ファイルと `drizzle/meta/` の記録を一緒に消すコマンドです。まだどこにも当てていないものにだけ使います）。

ヒント1（使うもの）: 本文2.1節の `integer`・`.notNull()`・`.default(…)`・`` check('名前', sql`…`) ``、3.1節の `npx drizzle-kit generate --name …`、3.3節の表の形を変える手順、第31章 5.1節の「`NOT NULL` の列を足すときは `DEFAULT` が要る」。

ヒント2（手順）:

1. `app-schema.mjs` の列のところに `priority: integer('priority').notNull().default(2)` を足します。
2. 3つ目の引数の配列に `` check('tasks_priority_check', sql`${t.priority} BETWEEN 1 AND 3`) `` を足します。
3. `exercises/` で `npx drizzle-kit generate --name add_priority` を打ちます。スキーマを書き換えた後に `generate` を忘れると、テストの「スキーマを最後に変えた後で generate してある」が失敗します。
4. できた `drizzle/0001_add_priority.sql` に、`ALTER TABLE "tasks" ADD COLUMN "priority" integer DEFAULT 2 NOT NULL` と `ADD CONSTRAINT "tasks_priority_check" CHECK (…)` があることを確かめます。

ヒント3（骨組み）:

```js
export const tasks = pgTable(
  'tasks',
  {
    // …今ある列…
    priority: integer('priority')/* ? */,
  },
  (t) => [
    // …今ある制約…
    check('tasks_priority_check', sql`/* ? */`),
  ],
);
```

