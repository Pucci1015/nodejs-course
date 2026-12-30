# 第30章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part06/ch30-sql-practice/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part06/ch30-sql-practice/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | JOIN でつないで読む | [join-queries.mjs](join-queries.mjs)、[join-queries.test.mjs](join-queries.test.mjs) | 1 |
| 2 | 基本 | GROUP BY で数える・足す | [group-queries.mjs](group-queries.mjs)、[group-queries.test.mjs](group-queries.test.mjs) | 2 |
| 3 | 基本 | インデックスを作る | [index-sql.mjs](index-sql.mjs)、[index-sql.test.mjs](index-sql.test.mjs) | 3 |
| 4 | 基本 | 結果の行の数を予想する（調べる問題） | このページ | 1, 2 |
| 5 | 応用 | タスクを終わらせて記録を残す（トランザクション） | [complete-task.mjs](complete-task.mjs)、[complete-task.test.mjs](complete-task.test.mjs) | 4 |
| 6 | 応用 | カーソルでページを分ける関数 | [keyset-page.mjs](keyset-page.mjs)、[keyset-page.test.mjs](keyset-page.test.mjs) | 6 |
| 7 | 発展 | 上書きと二重作成を防ぐ関数 | [safe-update.mjs](safe-update.mjs)、[safe-update.test.mjs](safe-update.test.mjs) | 4, 5 |
| 8 | 発展 | 集計の関数のバグを直す | [buggy-report.mjs](buggy-report.mjs)、[buggy-report.test.mjs](buggy-report.test.mjs) | 1, 2 |

**発展**（7・8）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

- 問題4以外は、`○○.mjs` の「ここを書く」を埋め（問題8はバグを直し）、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。最初に失敗する数は、問題1 4個、2 4個、3 3個（4個のうち）、5 5個、6 6個、7 6個、8 4個です。
- テストの名前は `openWithOwner: …` のように、SQL や関数の名前から始まります。1つだけ確かめたいときは `node --test --test-name-pattern='^openWithOwner' join-queries.test.mjs` のように、名前の頭を渡します。
- 問題1〜3は、SQL を JavaScript の文字列（`` `…` ``）の中に書きます。`-- ここを書く` の行は SQL のコメントなので、消して SQL を書いてください。
- 問題1・2の SQL は、テストの前に [run-query.mjs](run-query.mjs) で試せます。`node run-query.mjs join-queries.mjs openWithOwner` のように、ファイルと名前を渡すと、そのファイルの中の SQL を動かして、結果を表で見せます。`node run-query.mjs "SELECT …"` で、SQL を直接試すこともできます。
- テーブルは、どのテストでも、本文0節の users・tasks・tags・task_tags から始まります（[tasks-db.mjs](tasks-db.mjs)。書き換えなくてよいファイルです）。

---

## 基本

### 問題1 JOIN でつないで読む

**目的**: JOIN と LEFT JOIN で、いくつもの表をつないで読みます。

**作るもの**: `join-queries.mjs` の3つの定数 `openWithOwner`・`usersWithoutTasks`・`tagsOfTask` に、SQL の文字列を書く（関数は作らない）

[join-queries.mjs](join-queries.mjs) に、SELECT を3つ書いてください（本文1節）。

| 名前 | 選ぶもの | 取り出す列 | 並べ方 |
| --- | --- | --- | --- |
| `openWithOwner` | 終わっていない（`status` が `done` でない）タスクと、その持ち主 | タスクの `title`、人の `name` | タスクの `id` の順 |
| `usersWithoutTasks` | タスクを1つも持っていない人 | `name` | 決めなくてよい |
| `tagsOfTask4` | タスク 4（報告書を書く）に付いているタグ | タグの `name` | `name` の順 |

テストが期待する結果:

| 名前 | 結果 |
| --- | --- |
| `openWithOwner` | `本を返す` alice・`部屋の掃除` alice・`報告書を書く` bob・`歯医者の予約` bob・`旅行の計画` carol・`年賀状` carol |
| `usersWithoutTasks` | `dave`（carol のタスクを全部消した後なら `carol` と `dave`） |
| `tagsOfTask4` | `仕事`・`急ぎ` |

```sh
$ node run-query.mjs join-queries.mjs tagsOfTask4
┌─────────┬────────┐
│ (index) │ name   │
├─────────┼────────┤
│ 0       │ '仕事' │
│ 1       │ '急ぎ' │
└─────────┴────────┘
$ node --test join-queries.test.mjs
ℹ pass 4
ℹ fail 0
```

ヒント1（使うもの）: 本文1.1節の `JOIN … ON …`（`join.mjs` の1つ目と3つ目）と、1.2節の最後の `LEFT JOIN … WHERE 右の表.id IS NULL`。

ヒント2（手順）:

1. `openWithOwner` は、`join.mjs` の1つ目の `SELECT` の列を `t.title, u.name` にするだけです。
2. `usersWithoutTasks` は、`users` を左に `LEFT JOIN tasks` し、`WHERE t.id IS NULL` で相手の無かった人だけを残します。
3. `tagsOfTask4` は、`task_tags` を `tags` とつなぎ、`WHERE tt.task_id = 4` で絞り、`ORDER BY g.name` にします（`tasks` は要りません）。
4. `node run-query.mjs join-queries.mjs 名前` で表を見て、上の結果と比べます。

ヒント3（骨組み）:

```js
export const openWithOwner = `
  SELECT t.title, u.name FROM tasks AS t
  JOIN users AS u ON /* ? */
  WHERE /* ? */ ORDER BY t.id`;
export const usersWithoutTasks = `
  SELECT u.name FROM users AS u
  LEFT JOIN tasks AS t ON /* ? */
  WHERE /* ? */`;
export const tagsOfTask4 = `
  SELECT g.name FROM task_tags AS tt
  JOIN tags AS g ON /* ? */
  WHERE /* ? */ ORDER BY g.name`;
```

### 問題2 GROUP BY で数える・足す

**目的**: GROUP BY で、人ごと・タグごとに数えたり足したりします。

**作るもの**: `group-queries.mjs` の3つの定数 `countByUser`・`minutesByUser`・`popularTags` に、SQL の文字列を書く（関数は作らない）

[group-queries.mjs](group-queries.mjs) に、SELECT を3つ書いてください（本文2節）。

| 名前 | 1行に出すもの | 出す人・タグ | 並べ方 |
| --- | --- | --- | --- |
| `countByUser` | `name` と、その人の全部のタスクの数 `n` | タスクのある人だけ（dave は出なくてよい） | 人の `id` の順 |
| `minutesByUser` | `name` と、その人の終わっていない（todo か doing の）タスクの `minutes` の合計 `minutes` | 全員。タスクの無い人も、全部終わった人も `0` | 人の `id` の順 |
| `popularTags` | タグの `name` と、付いているタスクの数 `n` | 2つ以上のタスクに付いたタグだけ | `n` の多い順。同じなら `name` の順 |

テストが期待する結果:

| 名前 | 結果 |
| --- | --- |
| `countByUser` | alice 3・bob 3・carol 2 |
| `minutesByUser` | alice 80・bob 125・carol 135・dave 0（下の表） |
| `popularTags` | `家` 4・`急ぎ` 2（`買い物` 1・`仕事` 1 は出ない） |

```sh
$ node run-query.mjs group-queries.mjs minutesByUser
┌─────────┬─────────┬─────────┐
│ (index) │ name    │ minutes │
├─────────┼─────────┼─────────┤
│ 0       │ 'alice' │ 80      │
│ 1       │ 'bob'   │ 125     │
│ 2       │ 'carol' │ 135     │
│ 3       │ 'dave'  │ 0       │
└─────────┴─────────┴─────────┘
$ node --test group-queries.test.mjs
ℹ pass 4
ℹ fail 0
```

ヒント1（使うもの）: 本文2.1節の `group.mjs`（`GROUP BY u.id`・`count`・`coalesce(sum(…), 0)`・`HAVING`）と、2.2節の使い分けの表。

ヒント2（手順）:

1. `countByUser` は、タスクのある人だけでよいので `JOIN` で、`GROUP BY u.id` して `count(*) AS n` です。
2. `minutesByUser` は全員なので `LEFT JOIN` で、「終わっていない」は `ON` の側に書きます（`WHERE` に書くと、全部終わった人が消えます。1.2節）。合計は `coalesce(sum(t.minutes), 0)` で `NULL` を 0 にします。テストは、全部のタスクを done にしても `0` になるかを確かめます。
3. `popularTags` は、`tags` と `task_tags` をつないでタグごとにまとめ、「2つ以上」は、まとめた後の条件なので `HAVING count(*) >= 2` です。並べ方は `ORDER BY n DESC, g.name` です。

ヒント3（骨組み）:

```js
export const countByUser = `
  SELECT u.name, count(*) AS n FROM users AS u JOIN tasks AS t ON /* ? */
  GROUP BY u.id ORDER BY u.id`;
export const minutesByUser = `
  SELECT u.name, /* ? */ AS minutes FROM users AS u
  LEFT JOIN tasks AS t ON t.user_id = u.id AND /* ? */
  GROUP BY u.id ORDER BY u.id`;
export const popularTags = `
  SELECT g.name, count(*) AS n FROM tags AS g JOIN task_tags AS tt ON /* ? */
  GROUP BY g.id HAVING /* ? */ ORDER BY /* ? */`;
```

### 問題3 インデックスを作る

**目的**: よく使う SELECT がインデックスを使うように、`CREATE INDEX` を書きます。

**作るもの**: `index-sql.mjs` の定数 `createIndexes` に、`CREATE INDEX` の文を書く（関数は作らない）

[index-sql.mjs](index-sql.mjs) の `createIndexes` に、`CREATE INDEX` の文を書いてください（本文3節）。次の2つの SELECT が、どちらもインデックスを使う（`EXPLAIN QUERY PLAN` が `SCAN tasks` ではなく `SEARCH tasks USING … INDEX` になる）ようにします。

```sql
SELECT id FROM tasks WHERE user_id = ? AND status = ?
SELECT id FROM tasks WHERE due_date BETWEEN ? AND ?
```

- 1つ目は、`user_id` と `status` の**両方**でインデックスを使って絞ってください（計画に `(user_id=? AND status=?)` と出ます）。
- 文を2つ書くときは、それぞれの終わりに `;` を付けます。インデックスの名前は自由です。

```sh
$ node run-query.mjs "EXPLAIN QUERY PLAN SELECT id FROM tasks WHERE user_id = 1 AND status = 'todo'"
（インデックスを作る前なので、detail は 'SCAN tasks'）
$ node --test index-sql.test.mjs
ℹ pass 4
ℹ fail 0
```

ヒント1（使うもの）: 本文3.1節の `CREATE INDEX 名前 ON 表 (列)` と、3.2節の「2つの列のインデックス」（電話帳の話）と範囲の条件。

ヒント2（手順）:

1. 1つ目の SELECT は `user_id` と `status` の両方で絞るので、2つの列を並べた1つのインデックス `(user_id, status)` を作ります。
2. 2つ目の SELECT は `due_date` の範囲なので、`due_date` の列のインデックスを作ります。
3. 2つの文の終わりに、それぞれ `;` を付けます。
4. `run-query.mjs` は毎回インデックスの無いテーブルから始めるので、作った後の計画は、テストの失敗のメッセージで見ます。

ヒント3（骨組み）:

```js
export const createIndexes = `
  CREATE INDEX tasks_user_id_status ON tasks (/* ? */);
  CREATE INDEX tasks_due_date ON tasks (/* ? */);
`;
```

### 問題4 結果の行の数を予想する（調べる問題）

**目的**: JOIN と GROUP BY の結果が何行になるかを、動かす前に予想します。JOIN で行が増える落とし穴を確かめます。

**作るもの**: それぞれの SQL の行の数と `count` の値の予想と、理由

次の SQL を動かす**前に**、結果が何行になるか、`count` の値が何になるかを、本文0節の表を見て予想し、理由を書いてください。予想を書いた後で、`node run-query.mjs "…"` で動かして確かめます（本文1・2節）。

```sql
-- (1)
SELECT u.name, t.title FROM users AS u JOIN tasks AS t ON t.user_id = u.id;
-- (2)
SELECT u.name, t.title FROM users AS u LEFT JOIN tasks AS t ON t.user_id = u.id;
-- (3)
SELECT t.title, g.name FROM tasks AS t LEFT JOIN task_tags AS tt ON tt.task_id = t.id LEFT JOIN tags AS g ON g.id = tt.tag_id;
-- (4)
SELECT u.name, count(*) AS a, count(t.id) AS b FROM users AS u LEFT JOIN tasks AS t ON t.user_id = u.id AND t.status = 'todo' GROUP BY u.id;
-- (5)
SELECT u.name, count(*) AS n FROM users AS u LEFT JOIN tasks AS t ON t.user_id = u.id WHERE t.status = 'todo' GROUP BY u.id;
```

1. (1) と (2) は、それぞれ何行ですか。1行の違いは、誰の行ですか。
2. (3) は何行ですか。タスクは 8 個なのに、8 行にならない理由を書いてください。
3. (4) で、`a` と `b` が違う値になる人は誰で、それぞれ何になりますか。
4. (5) は (4) と何が違い、結果の人数はどうなりますか。(4) と同じ結果にするには、どこを直しますか。

ヒント1（使うもの）: 本文1.1節の最後（合う相手が2つあれば、左の行は2行になる）、1.2節（`ON` と `WHERE` の違い）、2.2節の表（`count(*)` と `count(列)`）。

ヒント2（手順）:

1. (1) と (2) は、`JOIN` は相手の無い人を消し、`LEFT JOIN` は残す、で考えます。タスクを持たない人は誰でしたか。
2. (3) は、タスクごとに「付いているタグの数」を数えます。タグが0個のタスクも、`LEFT JOIN` なので1行です。タグが2つのタスクは2行です。
3. (4) は、`todo` のタスクが無い人の行を考えます。`count(*)` は行を数え、`count(t.id)` は `NULL` を数えません。
4. (5) は、`WHERE t.status = 'todo'` が JOIN の後に動くことを考えます。相手の無い人の `t.status` は `NULL` です。

ヒント3（骨組み）:

```text
(1) タスクの数 = /* ? */ 行          (2) (1) + タスクの無い人 /* ? */ 人
(3) Σ（タスクごとに max(タグの数, 1)） = /* ? */
(4) todo の無い人: a = /* ? */, b = /* ? */
(5) WHERE を ON の側に移す → /* ? */
```

---

## 応用

### 問題5 タスクを終わらせて記録を残す（トランザクション）

**目的**: 「タスクを終わらせる」と「記録を残す」を1つのトランザクションにして、片方だけが残らないようにします。

**作るもの**: [complete-task.mjs](complete-task.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `completeTask(db, id, at)` | 関数 | トランザクションの中で、タスクを終わらせて記録を足す（無い・終わっていれば、何も変えずにエラー） | する |

**関数の形**: `completeTask(db, id, at)` は、データベース・数の id・日時の文字列を受け取り、何も返しません（**Promise ではない**）。うまくいかないときは `Error` を投げます（タスクが無い・もう `done`・記録が足せない）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `db.exec('BEGIN')`・`db.exec('COMMIT')`・`db.exec('ROLLBACK')` | 本文4.1節 | 始める・確定する・取り消す。`try { …; COMMIT } catch (err) { ROLLBACK; throw err; }` の形にすると、失敗したときも開いたまま残らない |
| `UPDATE … SET status = 'done', version = version + 1 WHERE id = ? AND status <> 'done'` | 本文5.1節 | 終わっていないものだけを変える。`<>` は「等しくない」 |
| `run(…).changes === 0` | 第29章 4.1節 | 1行も変わらなかった（無い・もう終わっている）。そのときは自分で `throw new Error(…)` する |


[complete-task.mjs](complete-task.mjs) の `completeTask(db, id, at)` を書いてください（本文4節）。`EVENTS_SQL`（書いてあります）は、タスクに起きたことの記録の表 `task_events` を作ります。テストは、この表を作ってから関数を呼びます。

`completeTask(db, id, at)` は、次の2つを、**1つのトランザクションで**します。

1. タスク `id` の `status` を `'done'` にし、`version` を 1 増やす。
2. `task_events` に、`task_id` が `id`、`kind` が `'completed'`、`at` が引数の `at` の行を1つ足す。

- タスクが無いときと、もう `done` のときは、例外を投げ、何も変えない。
- 2. が失敗したら（テストは、`task_events` の表を消して失敗させます）、1. も取り消して、例外を投げる。
- 失敗した後も、次の `completeTask` が使える（トランザクションが開いたまま残らない）。
- 戻り値は決めません（何も返さなくてよい）。例外のメッセージも決めません。模範解答は `タスク 99 は無いか、もう終わっています` です。

| 呼び出し（本文0節の表から） | 結果 |
| --- | --- |
| `completeTask(db, 2, '2026-11-11T09:00:00Z')` | タスク 2 が `done`・version 2。`task_events` に `(2, 'completed', '2026-11-11T09:00:00Z')` が1行 |
| `completeTask(db, 99, …)` | 例外。何も変わらない |
| `completeTask(db, 1, …)`（もう `done`） | 例外。version も記録も変わらない |
| `task_events` を消してから `completeTask(db, 3, …)` | 例外。タスク 3 は `doing` のまま |

```sh
$ node --test complete-task.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文4.1節の最後の「いつもの形」（`BEGIN` → `try` → `COMMIT`、`catch` で `ROLLBACK` して `throw err`）と、第29章の `run(…).changes`。

ヒント2（手順）:

1. `db.exec('BEGIN')` の後の `try` の中で、`UPDATE tasks SET status = 'done', version = version + 1 WHERE id = ? AND status <> 'done'` を動かします。
2. その `changes` が 0 なら、タスクが無いか、もう `done` です。`throw new Error('…')` で `catch` に飛ばします。
3. `INSERT INTO task_events (task_id, kind, at) VALUES (?, 'completed', ?)` を動かします。表が無ければ、ここで例外になり、`catch` に飛びます。
4. 最後に `COMMIT`。`catch` では `ROLLBACK` してから、受け取った例外を投げ直します。

ヒント3（骨組み）:

```js
export function completeTask(db, id, at) {
  db.exec('BEGIN');
  try {
    const r = db.prepare(/* ? */).run(id);
    if (r.changes === 0) throw new Error(`タスク ${id} は無いか、もう終わっています`);
    db.prepare(/* ? */).run(id, at);
    db.exec(/* ? */);
  } catch (err) {
    db.exec(/* ? */);
    throw err;
  }
}
```

### 問題6 カーソルでページを分ける関数

**目的**: 「何件目から」ではなく「どの値の次から」で、締め切りの順にページを分けます（第25章のキーセットの SQL の版）。

**作るもの**: [keyset-page.mjs](keyset-page.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `listByDueDate(db, { limit, after = null })` | 関数 | そのページの `items` と、次のページの位置 `next` を返す | する |

**関数の形**: `listByDueDate(db, { limit, after })` は `{ items, next }` を返します（**Promise ではない**。投げない）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `WHERE due_date IS NOT NULL AND (due_date, id) > (?, ?)`・`ORDER BY due_date, id`・`LIMIT ?` | 本文6.1節 | 「最後に見た行より後」を、締め切り → id の順に比べて選ぶ。1ページ目は `(…) > (?, ?)` の無い SQL を使う |
| `LIMIT` に `limit + 1` を渡す | 本文6.1節「次のページがあるかを知る」 | 返った行が `limit` より多ければ次のページがある。余りの1行は捨てる（`rows.slice(0, limit)`） |
| `items.at(-1)` | 第11章 | 最後のもの |


[keyset-page.mjs](keyset-page.mjs) の `listByDueDate(db, { limit, after })` を書いてください（本文6節）。締め切り（`due_date`）のあるタスクを、締め切りの早い順（同じなら `id` の順）に、`limit` 個ずつ返します。

| 引数・戻り値 | 内容 |
| --- | --- |
| `limit` | 1ページの数 |
| `after` | 前のページの `next`。1ページ目では `null`（書かなければ `null`） |
| 戻り値 `items` | `{ id, title, dueDate }` の配列（列の名前 `due_date` を `dueDate` にする） |
| 戻り値 `next` | 次のページがあれば、このページの最後のタスクの `{ dueDate, id }`。無ければ `null` |

```js
listByDueDate(db, { limit: 3 });
// → { items: [{ id: 1, title: '牛乳を買う', dueDate: '2026-11-01' }, { id: 6, … }, { id: 4, … }],
//     next: { dueDate: '2026-11-10', id: 4 } }
listByDueDate(db, { limit: 3, after: { dueDate: '2026-11-10', id: 4 } });
// → items は id 2, 3, 7。next は { dueDate: '2026-12-01', id: 7 }
```

```sh
$ node --test keyset-page.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文6.1節の `keyset.mjs` の2つの SELECT（`(due_date, id) > (?, ?)`）と、6.1節の最後の「`LIMIT` に欲しい数 + 1」。

ヒント2（手順）:

1. `after` が `null` なら1ページ目の SELECT、そうでなければ `after.dueDate`・`after.id` を `?` に渡す SELECT を使います。どちらも `LIMIT ?` に `limit + 1` を渡します。
2. 返ってきた行が `limit` より多ければ、次のページがあります。`rows.slice(0, limit)` で余った1行を捨てます。
3. `items` は、行を `{ id, title, dueDate: row.due_date }` に写します。
4. 次のページがあれば、`next` は `items` の最後の `{ dueDate, id }`、無ければ `null` です。7 個を `limit: 7` で読むと、`next` は `null` になります（空の2ページ目を作らない）。

ヒント3（骨組み）:

```js
export function listByDueDate(db, { limit, after = null }) {
  const rows = after === null
    ? db.prepare(/* 1ページ目の SELECT */).all(limit + 1)
    : db.prepare(/* 続きの SELECT */).all(after.dueDate, after.id, limit + 1);
  const hasMore = /* ? */;
  const items = rows.slice(0, limit).map((r) => ({ /* ? */ }));
  const last = items.at(-1);
  return { items, next: hasMore ? { /* ? */ } : null };
}
```

---

## 発展

### 問題7 上書きと二重作成を防ぐ関数

**目的**: `version` で上書きの事故を防ぐ関数と、冪等キーで二重に作らない関数を作ります。第5部の 412 と冪等キーを、データベースで書く形です。

**作るもの**: [safe-update.mjs](safe-update.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `renameTask(db, id, title, expectedVersion)` | 関数 | `version` が合うときだけ題名を変え、`{ ok: true, task }` か `{ ok: false, reason }`（`'conflict'`・`'not_found'`）を返す | する |
| `createTaskOnce(db, key, { userId, title, minutes })` | 関数 | 同じキーなら前に作ったタスクの id を、初めてなら作って `{ id, created }` を返す | する |

**関数の形**（どちらも **Promise ではない**）:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `renameTask(db, id, title, expectedVersion)` | データベース、数の id、新しい題名、読んだときの version | `{ ok: true, task }` か `{ ok: false, reason }` | 投げない |
| `createTaskOnce(db, key, { userId, title, minutes })` | データベース、キーの文字列、作るタスクの値 | `{ id, created }` | タスクが作れなければ、`node:sqlite` のエラーをそのまま投げる（その前に `ROLLBACK`） |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `UPDATE … SET title = ?, version = version + 1 WHERE id = ? AND version = ?` | 本文5.1節 | version が合うときだけ変える |
| `SELECT 1 FROM tasks WHERE id = ?` | 本文5.1節 | 変わらなかったとき、「無い」のか「version が違う」のかを調べる（`get` が `undefined` なら無い） |
| `… RETURNING id, title, version` | （新しい書き方） | `UPDATE`・`INSERT` の最後に付けると、変えた・足した行を `get(…)` で受け取れる（合う行が無ければ `undefined`）。使わずに、`run(…).changes` と、`SELECT id, title, version FROM tasks WHERE id = ?` で読み直してもよい。`INSERT` の id は `Number(run(…).lastInsertRowid)` でも取れる（第29章 4.1節） |
| `{ ...row }` | 第29章 問題5 | `get` の行をふつうのオブジェクトにする |
| `BEGIN`・`COMMIT`・`ROLLBACK` と `try`/`catch` | 本文4.1節・問題5 | キーを調べる → タスクを足す → キーを足す、を1つにまとめる。前に使ったキーのときも `COMMIT` してから返す |


[safe-update.mjs](safe-update.mjs) に、2つの関数を書いてください（本文4・5節）。`KEYS_SQL`（書いてあります）は、冪等キーの表 `idempotency_keys` を作ります。

**`renameTask(db, id, title, expectedVersion)`**: タスクの題名を変える。

| 場合 | 戻り値 |
| --- | --- |
| タスクがあり、`version` が `expectedVersion` と同じ | 題名を変え、`version` を 1 増やし、`{ ok: true, task: { id, title, version } }`（変えた後の値） |
| タスクはあるが、`version` が違う | 何も変えず、`{ ok: false, reason: 'conflict' }` |
| タスクが無い | `{ ok: false, reason: 'not_found' }` |

**`createTaskOnce(db, key, { userId, title, minutes })`**: 冪等キー `key` を使って、タスクを1つ作る。

| 場合 | 戻り値 |
| --- | --- |
| 初めてのキー | タスクを作り、キーとタスクの id を `idempotency_keys` に覚え、`{ id, created: true }` |
| 前に使ったキー | 作らずに、そのとき作ったタスクの id で `{ id, created: false }` |

- タスクが作れなかったとき（テストは `minutes: 0` で `CHECK` に失敗させます）は、例外を投げ、キーも残さない（次に同じキーで、正しい値なら作れる）。

段階に分けて作れます。

| 段階 | 作るもの | 確かめ方 | 通るテスト |
| --- | --- | --- | --- |
| 1 | `renameTask` | `node --test --test-name-pattern='^renameTask' safe-update.test.mjs` | 3 |
| 2 | `createTaskOnce` | `node --test --test-name-pattern='^createTaskOnce' safe-update.test.mjs` | 3 |

```sh
$ node --test safe-update.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文5.1節の `version-lock.mjs`（`UPDATE … WHERE id = ? AND version = ? RETURNING …`・`SELECT 1`・`ON CONFLICT`）、5.1節の `INSERT … RETURNING id`、4.1節の「いつもの形」。

ヒント2（手順）:

1. `renameTask`: `version-lock.mjs` の UPDATE を `get(title, id, expectedVersion)` で動かします。行が返れば `{ ok: true, task: { ...行 } }` です（`RETURNING` の行は `[Object: null prototype]` なので、`{ ...行 }` でふつうのオブジェクトにします）。
2. `get()` が `undefined` のときだけ、`SELECT 1 FROM tasks WHERE id = ?` で、行があれば `conflict`、無ければ `not_found` です。
3. `createTaskOnce`: `BEGIN` の後、`SELECT task_id FROM idempotency_keys WHERE key = ?` で探します。あれば `COMMIT` してから `{ id: 行.task_id, created: false }` を返します（`BEGIN` したままにしない）。
4. 無ければ `INSERT INTO tasks (user_id, title, minutes) VALUES (?, ?, ?) RETURNING id` で作り、`INSERT INTO idempotency_keys (key, task_id) VALUES (?, ?)` で覚えて、`COMMIT` してから `{ id, created: true }` を返します。
5. `catch` では `ROLLBACK` して投げ直します。タスクが作れなかったときは、キーも取り消されます。

ヒント3（骨組み）:

```js
export function renameTask(db, id, title, expectedVersion) {
  const row = db.prepare(/* version-lock.mjs の UPDATE */).get(title, id, expectedVersion);
  if (row) return { ok: true, task: { ...row } };
  const exists = db.prepare('SELECT 1 FROM tasks WHERE id = ?').get(id);
  return { ok: false, reason: /* ? */ };
}

export function createTaskOnce(db, key, { userId, title, minutes }) {
  db.exec('BEGIN');
  try {
    const seen = db.prepare(/* ? */).get(key);
    if (seen) { db.exec('COMMIT'); return { id: /* ? */, created: false }; }
    const { id } = db.prepare(/* ? */).get(userId, title, minutes);
    db.prepare(/* ? */).run(key, id);
    db.exec('COMMIT');
    return { id, created: true };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
```

### 問題8 集計の関数のバグを直す

**目的**: 集計の関数の5か所のバグを、仕様と照らし合わせて見つけて直します。

**作るもの**: 直した [buggy-report.mjs](buggy-report.mjs)（4つの関数の中を直す。関数は増やさない）

[buggy-report.mjs](buggy-report.mjs) の4つの関数には、合わせて 5 か所のバグがあります。次の仕様に合わせて直してください（本文1・2節）。どの関数も、`{ name, … }` の配列（または名前の配列）を、人の `id` の順に返します。

| 関数 | 仕様 |
| --- | --- |
| `tasksPerUser(db)` | 全員の `{ name, n }`。`n` はタスクの数で、無い人は `0` |
| `openMinutes(db)` | 全員の `{ name, minutes }`。`minutes` は終わっていないタスクの `minutes` の合計で、無い人は `0` |
| `busyUsers(db, min)` | 終わっていないタスクが `min` 個以上ある人の `name` の配列 |
| `taggedMinutes(db)` | タグが1つ以上付いたタスクの `minutes` の合計 `{ name, minutes }`。そういうタスクのある人だけ。タグが2つあっても、そのタスクの `minutes` は1回だけ足す |

直す前の結果と、期待する結果（本文0節の表のとき）:

| 関数 | 直す前 | 期待する結果 |
| --- | --- | --- |
| `tasksPerUser(db)` | dave が `1` | alice 3・bob 3・carol 2・dave **0** |
| `openMinutes(db)` | dave がいない | alice 80・bob 125・carol 135・**dave 0** |
| `busyUsers(db, 2)` | `['bob', 'carol']` | `['alice', 'bob', 'carol']` |
| `taggedMinutes(db)` | bob が `275` | alice 90・bob **155**・carol 45 |

```sh
$ node --test buggy-report.test.mjs
ℹ pass 4
ℹ fail 0
```

ヒント1（使うもの）: 本文2.2節の表（`WHERE` と `HAVING`、`count(*)` と `count(列)`）、1.2節（LEFT JOIN の `ON` と `WHERE`）、2.1節の `coalesce`、2.3節（JOIN で行が増える・`IN` のサブクエリ）。

ヒント2（手順）:

1. 上の表を見て、関数ごとに「どの注意に当たるか」を決めます。バグは `tasksPerUser` 1・`openMinutes` 2・`busyUsers` 1・`taggedMinutes` 1 の5か所です。
2. `tasksPerUser`: dave が 1 になるのは、相手の無い1行も `count(*)` が数えるからです。
3. `openMinutes`: dave が消えるのは、右の表の列の条件を `WHERE` に書いたからです。それを直すと、dave が `null` になるので、もう1つ直します。
4. `busyUsers`: `t.status` は1行ごとの条件なので、`HAVING` ではなく `WHERE` に書きます。
5. `taggedMinutes`: タスク 4 は2つのタグで2行になり、120 が2回足されています。`task_tags` とつながず、`t.id IN (SELECT task_id FROM task_tags)` で絞ります。
6. 関数の SQL を `node run-query.mjs "…"` で動かし、`GROUP BY` を外して、まとめる前の行を見ると、どこで数がずれるかが分かります。

ヒント3（骨組み）:

```sql
-- tasksPerUser
SELECT u.name, count(/* ? */) AS n …
-- openMinutes
SELECT u.name, /* ? */ AS minutes FROM users AS u
LEFT JOIN tasks AS t ON t.user_id = u.id AND /* ? */
GROUP BY u.id ORDER BY u.id
-- busyUsers
… WHERE /* ? */ GROUP BY u.id HAVING count(*) >= ? …
-- taggedMinutes
SELECT u.name, sum(t.minutes) AS minutes FROM users AS u
JOIN tasks AS t ON t.user_id = u.id
WHERE t.id IN (/* ? */)
GROUP BY u.id ORDER BY u.id
```

