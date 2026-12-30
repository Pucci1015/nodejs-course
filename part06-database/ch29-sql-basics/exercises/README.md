# 第29章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part06/ch29-sql-basics/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part06/ch29-sql-basics/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | SELECT で選ぶ | [select-queries.mjs](select-queries.mjs)、[select-queries.test.mjs](select-queries.test.mjs) | 3 |
| 2 | 基本 | INSERT・UPDATE・DELETE で変える | [change-queries.mjs](change-queries.mjs)、[change-queries.test.mjs](change-queries.test.mjs) | 4 |
| 3 | 基本 | 制約のあるテーブルを作る | [create-table.mjs](create-table.mjs)、[create-table.test.mjs](create-table.test.mjs) | 5 |
| 4 | 基本 | 1つの表を分ける（調べる問題） | このページ | 6 |
| 5 | 応用 | `?` を使って本を足す・探す関数 | [book-store.mjs](book-store.mjs)、[book-store.test.mjs](book-store.test.mjs) | 2, 3, 4 |
| 6 | 応用 | タスク管理のテーブルを外部キーでつなぐ | [schema.mjs](schema.mjs)、[schema.test.mjs](schema.test.mjs) | 5, 6 |
| 7 | 発展 | タスクを SQLite に保存する CLI | [todo-db.mjs](todo-db.mjs)、[todo-db.test.mjs](todo-db.test.mjs) | 2〜4 |
| 8 | 発展 | 一覧と更新の関数のバグを直す | [buggy-report.mjs](buggy-report.mjs)、[buggy-report.test.mjs](buggy-report.test.mjs) | 3, 4 |

**発展**（7・8）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

- 問題4以外は、`○○.mjs` の「ここを書く」を埋め（問題8はバグを直し）、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。最初は、どのテストもすべて失敗します（問題1 4個、2 4個、3 6個、5 5個、6 6個、7 7個、8 6個）。
- テストの名前は `unread: …` のように、関数や SQL の名前から始まります。1つだけ確かめたいときは `node --test --test-name-pattern='^unread' select-queries.test.mjs` のように、名前の頭を渡します。
- 問題1〜3・6は、SQL を JavaScript の文字列（`` `…` ``）の中に書きます。`-- ここを書く` の行は、SQL のコメント（`--` から行の終わりまで）なので、消して SQL を書いてください。
- 問題1・2の SQL は、テストの前に [run-query.mjs](run-query.mjs) で試せます。`node run-query.mjs select-queries.mjs unread` のように、ファイルと名前を渡すと、そのファイルの中の SQL を `books` に投げて、結果を表で見せます。
- `books` のテーブルは、どのテストでも、本文3節の 10 冊から始まります（[books.mjs](books.mjs)。書き換えなくてよいファイルです）。

---

## 基本

### 問題1 SELECT で選ぶ

**目的**: 決まった条件で行を選ぶ SELECT を書きます。この部のすべての問題の土台です。

**作るもの**: `select-queries.mjs` の4つの定数 `unread`・`recent`・`aboutSql`・`thickTech` に、SQL の文字列を書く（関数は作らない）

[select-queries.mjs](select-queries.mjs) に、`books` から選ぶ SELECT を4つ書いてください（本文3節）。

| 名前 | 選ぶもの | 取り出す列 | 並べ方・数 |
| --- | --- | --- | --- |
| `unread` | 未読（`read_at` が無い）の本 | `title` | `title` の順 |
| `recent` | 2020 年以降に出た本 | `title`、`year` | 新しい順に 3 冊 |
| `aboutSql` | `title` に `SQL` を含む本 | `id`、`title` | `id` の順 |
| `thickTech` | `genre` が `tech` で、`pages` が 300 以上の本 | `title`、`pages` | `pages` の多い順 |

テストが期待する結果（`books` の 10 冊のとき）:

| 名前 | 結果 |
| --- | --- |
| `unread` | `Node.js 入門`・`SQL の練習帳`・`Web の仕組み`・`パンの教科書`・`海の地図` |
| `recent` | `SQL の練習帳` 2024・`Node.js 入門` 2023・`Web の仕組み` 2022 |
| `aboutSql` | 1 `はじめての SQL`・8 `SQL の練習帳` |
| `thickTech` | `Node.js 入門` 350・`Web の仕組み` 330・`やさしい統計` 310 |

`unread` の順が五十音順でないのは、文字列の `ORDER BY` が文字の番号の順（英字 → カタカナ → 漢字）だからです（本文3.1節）。

```sh
$ node run-query.mjs select-queries.mjs recent
┌─────────┬────────────────┬──────┐
│ (index) │ title          │ year │
├─────────┼────────────────┼──────┤
│ 0       │ 'SQL の練習帳' │ 2024 │
│ 1       │ 'Node.js 入門' │ 2023 │
│ 2       │ 'Web の仕組み' │ 2022 │
└─────────┴────────────────┴──────┘
$ node --test select-queries.test.mjs
ℹ pass 4
ℹ fail 0
```

ヒント1（使うもの）: 本文3.1節の `SELECT 列 FROM books WHERE … ORDER BY … LIMIT …` と、その下の表（`IS NULL`・`LIKE '%…%'`・`AND`・`DESC`）。

ヒント2（手順）:

1. 名前ごとに、表の「取り出す列」を `SELECT` の後に、「選ぶもの」を `WHERE` に、「並べ方・数」を `ORDER BY`・`LIMIT` に書きます。
2. 「2020 年以降」は 2020 を含むので `>=`、「無い」は `IS NULL` です。`= NULL` では1冊も選ばれません。
3. `node run-query.mjs select-queries.mjs 名前` で表を見て、上の「期待する結果」と比べます。

ヒント3（骨組み）:

```js
export const unread = `SELECT title FROM books WHERE /* ? */ IS NULL ORDER BY /* ? */`;
export const recent = `SELECT title, year FROM books WHERE year /* ? */ 2020 ORDER BY year /* ? */ LIMIT /* ? */`;
export const aboutSql = `SELECT id, title FROM books WHERE title LIKE /* ? */ ORDER BY id`;
export const thickTech = `SELECT title, pages FROM books WHERE genre = 'tech' /* ? */ pages >= 300 ORDER BY /* ? */`;
```

### 問題2 INSERT・UPDATE・DELETE で変える

**目的**: 行を足す・変える・消す SQL を書きます。

**作るもの**: `change-queries.mjs` の4つの定数 `addBook`・`markRead`・`rateRead`・`removeOld` に、SQL の文字列を書く（関数は作らない）

[change-queries.mjs](change-queries.mjs) に、`books` を変える SQL を4つ書いてください（本文4節）。値は SQL の中に直接書きます（`?` は使いません）。

| 名前 | すること |
| --- | --- |
| `addBook` | 題名 `庭づくり`、著者 `eve`、2026 年、150 ページ、ジャンル `hobby` の本を足す（`read_at` と `rating` は書かない） |
| `markRead` | id が 2 の本の `read_at` を `'2026-11-01'` にする |
| `rateRead` | 読み終わっていて（`read_at` がある）、`rating` が無い本の `rating` を 3 にする |
| `removeOld` | 1990 年より前に出た本を消す |

テストが確かめること: `addBook` は id 11 の行が増え `read_at`・`rating` は `NULL`、`markRead` は id 2 だけ、`rateRead` は id 5（`やさしい統計`。読んだが評価が無い）だけ、`removeOld` は id 4・9 の2冊だけが変わる（消える）。ほかの行が変わったら失敗です。

```sh
$ node run-query.mjs change-queries.mjs removeOld
{ changes: 2, lastInsertRowid: 10 }
実行した後の books:
…（id 4 と 9 の無い表）
$ node --test change-queries.test.mjs
ℹ pass 4
ℹ fail 0
```

ヒント1（使うもの）: 本文4.1節の表（`INSERT INTO … (列) VALUES (値)`・`UPDATE … SET … WHERE …`・`DELETE FROM … WHERE …`）と、3.1節の `IS NULL`・`IS NOT NULL`・`AND`。

ヒント2（手順）:

1. 文字列の値は `'…'` で囲み、数は囲みません。
2. `addBook` は、渡す列を `(title, author, year, pages, genre)` と5つ並べ、`VALUES` に同じ順で値を書きます。書かなかった `read_at`・`rating` は `NULL` になります。
3. `rateRead` の条件は2つ（`read_at IS NOT NULL` と `rating IS NULL`）を `AND` でつなぎます。
4. `UPDATE`・`DELETE` は、書いたら先に同じ `WHERE` を `node run-query.mjs "SELECT id FROM books WHERE …"` で試し、変わる行を確かめます。

ヒント3（骨組み）:

```js
export const addBook = `INSERT INTO books (title, author, year, pages, genre) VALUES ('庭づくり', /* ? */)`;
export const markRead = `UPDATE books SET read_at = /* ? */ WHERE /* ? */`;
export const rateRead = `UPDATE books SET rating = 3 WHERE /* ? */ AND /* ? */`;
export const removeOld = `DELETE FROM books WHERE /* ? */`;
```

### 問題3 制約のあるテーブルを作る

**目的**: 制約（NOT NULL・UNIQUE・CHECK）で、正しくないデータを表に入れられないようにします。

**作るもの**: `create-table.mjs` の定数 `createMembers` に、`CREATE TABLE` の文を書く（関数は作らない）

会員のテーブル `members` を作る `CREATE TABLE` を、[create-table.mjs](create-table.mjs) の `createMembers` に書いてください（本文5節）。

| 列 | 型 | 決まり |
| --- | --- | --- |
| `id` | 整数 | 主キー（値を渡さなければ自動で付く） |
| `email` | 文字列 | 必ずある。同じ値の会員を2人作れない |
| `name` | 文字列 | 必ずある。1〜20 文字 |
| `age` | 整数 | 無くてもよい。あれば 0 以上 |
| `plan` | 文字列 | 必ずある。`free` か `pro`。渡さなければ `free` |

**使うもの（思い出す）**（本文5.1節の表）: `INTEGER PRIMARY KEY`（値を渡さなければ自動で番号）、`NOT NULL`、`UNIQUE`、`DEFAULT 'free'`、`CHECK (条件)`。条件には `length(name) BETWEEN 1 AND 20`（文字数が 1 以上 20 以下）、`age >= 0`、`plan IN ('free', 'pro')` が書けます。`CHECK` は値が `NULL` のときは通る（`age` が無いのは許される）ので、必ずある列には `NOT NULL` も書きます。


テストが入れてみる値と、期待する結果:

| 入れる値 | 結果 |
| --- | --- |
| `email` `a@example.com`、`name` `alice`（ほかは渡さない） | 入る。`id` 1、`age` `NULL`、`plan` `free` |
| 同じ `email` の2人目、`email` が `NULL` | 断る（`UNIQUE`・`NOT NULL`） |
| `name` が `NULL`・`''`・21 文字 | 断る。20 文字は入る |
| `age` が `-1` | 断る。`0` は入る |
| `plan` が `gold` | 断る |

```sh
$ node --test create-table.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文5.1節の `constraints.mjs` の `users` テーブルと、制約の表（`NOT NULL`・`UNIQUE`・`CHECK`・`DEFAULT`）。

ヒント2（手順）:

1. `users` テーブルの4列をそのまま写し、テーブルの名前を `members` にします。
2. `email` と `name` の間などに、`age INTEGER CHECK (age >= 0)` を足します。`NOT NULL` は付けません。
3. `CHECK (age >= 0)` は、`age` が `NULL` のときは通ります（`NULL` との比べは「分からない」になり、`CHECK` は「偽」のときだけ断るため）。なので「無くてもよい、あれば 0 以上」は、これだけで書けます。

ヒント3（骨組み）:

```js
export const createMembers = `
  CREATE TABLE members (
    id    INTEGER /* ? */,
    email TEXT NOT NULL /* ? */,
    name  TEXT NOT NULL CHECK (/* ? */),
    age   INTEGER CHECK (/* ? */),
    plan  TEXT NOT NULL DEFAULT /* ? */ CHECK (plan IN (/* ? */))
  )
`;
```

### 問題4 1つの表を分ける（調べる問題）

**目的**: 1つの表に何でも書くと困ることを確かめ、表を分ける（正規化）方法を考えます。

**作るもの**: 分けた表の設計と、問いの答え

ある本屋の注文を、1つの表で記録していました。

| order_id | ordered_at | customer_name | customer_email | book_title | book_price | quantity |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-11-01 | alice | alice@example.com | はじめての SQL | 2400 | 1 |
| 1 | 2026-11-01 | alice | alice@example.com | 星の図鑑 | 1800 | 2 |
| 2 | 2026-11-03 | bob | bob@example.com | はじめての SQL | 2400 | 1 |
| 3 | 2026-11-05 | alice | alice@example.com | パンの教科書 | 1500 | 1 |

次の問いに、文章で答えてください（本文6節）。

1. alice のメールアドレスが変わりました。この表では、何行を直す必要がありますか。1行だけ直し忘れると、何が起きますか。
2. 「はじめての SQL」の値段が 2600 円に変わりました。過去の注文の行の `book_price` も 2600 に直してよいでしょうか。直すと何が困りますか。
3. まだ一度も注文していないお客さんや、まだ一度も売れていない本は、この表に書けますか。
4. この表を、`customers`・`books`・`orders`・`order_items` の4つのテーブルに分けます。それぞれのテーブルの列を書き、どの列が主キーで、どの列が外部キーかを示してください。2. の答えを踏まえて、値段をどこに持つかも決めてください。

ヒント1（使うもの）: 本文6.1節（同じことを2回書くと、直し忘れが起きる）と 6.3節（多対多は間にテーブルを置く）。

ヒント2（手順）:

1. 問い1は、alice が出てくる行を数えます。直し忘れた行があると、同じ人のメールが2つある状態になります。
2. 問い2は、「注文したときの値段」と「今の値段」が別のものか、を考えます。過去の売上を計算し直すとどうなるかを想像します。
3. 問い3は、1行が「注文の中の1冊」なので、注文が無い人や本を書く行があるかを考えます。
4. 問い4は、「人」「本」「注文（だれが・いつ）」「注文の中身（どの本を・何冊・いくらで）」に分け、それぞれ主キーの `id` を持たせ、ほかを指す列を外部キーにします。

ヒント3（骨組み）:

```text
customers   (id 主キー, name, email UNIQUE)
books       (id 主キー, title, price  ← 今の値段)
orders      (id 主キー, customer_id → customers.id, ordered_at)
order_items (order_id → orders.id, book_id → books.id, quantity, /* ? */  ← 何を足すか)
            主キーは /* ? */
```

---

## 応用

### 問題5 `?` を使って本を足す・探す関数

**目的**: 値を `?` で渡して SQL を動かす関数を、Node.js から書きます。第31章の SQL インジェクション対策の準備です。

**作るもの**: [book-store.mjs](book-store.mjs) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `addBook(db, { title, author, year, pages, genre })` | 関数 | 本を1冊足して、新しい `id` を返す | する |
| `findByAuthor(db, author)` | 関数 | その著者の本の一覧を返す | する |
| `markRead(db, id, date)` | 関数 | 読み終わった日を入れ、1行変わったら `true` を返す | する |
| `countUnread(db)` | 関数 | まだ読んでいない本の数を返す | する |

**関数の形**（どれも **Promise ではない**。`node:sqlite` は待たずに結果を返すので、`await` は要りません）:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `addBook(db, { … })` | データベース、本の5つの項目 | 足した本の id（数） | 制約に合わなければ、`node:sqlite` が投げるエラーがそのまま出る（考えなくてよい） |
| `findByAuthor(db, author)` | データベース、著者の名前 | 配列 | 投げない |
| `markRead(db, id, date)` | データベース、数の id、`'YYYY-MM-DD'` の文字列 | `true`・`false` | 投げない |
| `countUnread(db)` | データベース | 数 | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `db.prepare(SQL).run(値1, 値2, …)` | 本文4.1節 | `?` に順に値を入れて動かす。`{ changes, lastInsertRowid }` を返す（`changes` は変わった行の数） |
| `Number(r.lastInsertRowid)` | 本文4.1節 | 足した行の id を数にする（`BigInt` のことがあるため） |
| `db.prepare(SQL).all(値)`・`.get()` | 本文2.1・2.2節 | 全部の行の配列・最初の1行（`SELECT count(*) AS n …` なら `{ n }`） |
| `ORDER BY year`・`WHERE read_at IS NULL` | 本文3.1節 | 古い順・まだ値が無い（`= NULL` では比べられない） |


[book-store.mjs](book-store.mjs) に、`books` を使う関数を4つ作ってください（本文2〜4節）。どの関数も、1つ目の引数にデータベース（`createBooksDb()` が返したもの）を受け取ります。値は必ず `?` で渡してください。

| 関数 | すること | 返すもの |
| --- | --- | --- |
| `addBook(db, { title, author, year, pages, genre })` | 本を1冊足す | 足した本の id（数） |
| `findByAuthor(db, author)` | その著者の本を、`year` の古い順に | `[{ id, title, year }, …]`（ふつうのオブジェクトの配列。無ければ `[]`） |
| `markRead(db, id, date)` | その本の `read_at` を `date` にする | 変えたら `true`、その id が無ければ `false` |
| `countUnread(db)` | 未読の冊数を数える | 数 |

入力と戻り値の例（`books` の 10 冊から始めたとき）:

| 呼び出し | 戻り値 |
| --- | --- |
| `addBook(db, { title: '庭づくり', author: 'eve', year: 2026, pages: 150, genre: 'hobby' })` | `11` |
| `findByAuthor(db, 'carol')` | `[{ id: 7, title: '星の図鑑', year: 2008 }, { id: 3, title: 'ねこと暮らす', year: 2015 }]` |
| `findByAuthor(db, 'zoe')` | `[]` |
| `markRead(db, 2, '2026-11-01')` | `true` |
| `markRead(db, 99, '2026-11-01')` | `false` |
| `countUnread(db)`（何もしていないとき） | `5` |

```sh
$ node --test book-store.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文2.2節の `get()`（1行だけ受け取る）と `count(*) AS n`、4.1節の `?` と `run(…)` の結果（`changes`・`lastInsertRowid`）、3.1節の `ORDER BY`。

ヒント2（手順）:

1. `addBook`: `INSERT … VALUES (?, ?, ?, ?, ?)` を `run(title, author, year, pages, genre)` で動かし、`Number(r.lastInsertRowid)` を返します（`BigInt` で返ることがあるため）。
2. `findByAuthor`: `SELECT id, title, year FROM books WHERE author = ? ORDER BY year` を `all(author)` で読み、`map((row) => ({ ...row }))` でふつうのオブジェクトに写します（`...row` は、`row` の項目を全部、新しいオブジェクトに入れる書き方。第3部 第11章）。
3. `markRead`: `UPDATE … SET read_at = ? WHERE id = ?` の `run(date, id)` の `changes` が 1 なら `true`、0 なら `false` です。
4. `countUnread`: `get()` で `{ n }` を受け取り、`n` を返します。
5. 題名に `'` が入った本（`eve's garden`）のテストは、`?` で渡していれば何もしなくても通ります。

ヒント3（骨組み）:

```js
export function addBook(db, { title, author, year, pages, genre }) {
  const r = db.prepare('INSERT INTO books (title, author, year, pages, genre) VALUES (?, ?, ?, ?, ?)').run(/* ? */);
  return Number(/* ? */);
}
export function findByAuthor(db, author) {
  return db.prepare(/* ? */).all(author).map((row) => ({ ...row }));
}
export function markRead(db, id, date) {
  return db.prepare('UPDATE books SET read_at = ? WHERE id = ?').run(/* ? */).changes === /* ? */;
}
export function countUnread(db) {
  const { n } = db.prepare(/* ? */).get();
  return n;
}
```

### 問題6 タスク管理のテーブルを外部キーでつなぐ

**目的**: タスク管理の4つの表を、外部キーでつなぎます。第6部の成果物のデータの形の元になります。

**作るもの**: `schema.mjs` の定数 `schema` に、4つの表を作る SQL を書く（関数は作らない）

[schema.mjs](schema.mjs) の `schema` に、4つのテーブルを作る SQL を書いてください（本文5・6節）。テストは、`PRAGMA foreign_keys = ON` をしてから、この SQL を `db.exec` で実行します。

| テーブル | 列と決まり |
| --- | --- |
| `users` | `id`（主キー）、`email`（必ずある、同じ値は不可） |
| `tasks` | `id`（主キー）、`user_id`（必ずある、`users.id` を指す。人が消えたらタスクも消える）、`title`（必ずある、1〜100 文字）、`status`（必ずある、`todo`・`doing`・`done` のどれか、既定は `todo`） |
| `tags` | `id`（主キー）、`name`（必ずある、同じ値は不可） |
| `task_tags` | `task_id`（`tasks.id` を指す）と `tag_id`（`tags.id` を指す）。どちらも必ずある。2つの組が主キー。タスクかタグが消えたら、その組も消える |

**使うもの（思い出す）**（本文5.1節・6.2節の表）: `REFERENCES users (id) ON DELETE CASCADE`（指す先が消えたら、この行も消す）、2つの列の組の主キーは表の最後に `PRIMARY KEY (task_id, tag_id)`。いくつもの `CREATE TABLE` は `;` で区切って1つの文字列に書けます（`db.exec` が順に動かす）。指される表（`users`・`tags`）を先に作ります。


```sh
$ node --test schema.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文6.2節の `foreign-key.mjs`（`REFERENCES …`・`ON DELETE CASCADE`）、6.3節の組の主キー `PRIMARY KEY (task_id, tag_id)`、5.1節の `CHECK`・`DEFAULT`。

ヒント2（手順）:

1. 4つの `CREATE TABLE` を `;` で区切って、1つの文字列に並べます。指される側（`users`・`tags`）を先に作ります。
2. `tasks.user_id` は `INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE` です。
3. `title` の 1〜100 文字は `CHECK (length(title) BETWEEN 1 AND 100)`、`status` は `DEFAULT 'todo' CHECK (status IN (…))` です。
4. `task_tags` は、2つの列のどちらにも `REFERENCES … ON DELETE CASCADE` を付け、最後に `PRIMARY KEY (task_id, tag_id)` の行を書きます。

ヒント3（骨組み）:

```js
export const schema = `
  CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE);
  CREATE TABLE tasks (
    id      INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) /* ? */,
    title   TEXT NOT NULL CHECK (/* ? */),
    status  TEXT NOT NULL DEFAULT /* ? */ CHECK (/* ? */)
  );
  CREATE TABLE tags (/* ? */);
  CREATE TABLE task_tags (
    task_id INTEGER NOT NULL REFERENCES /* ? */,
    tag_id  INTEGER NOT NULL REFERENCES /* ? */,
    PRIMARY KEY (/* ? */)
  );
`;
```

---

## 発展

### 問題7 タスクを SQLite に保存する CLI

**目的**: タスクを SQLite のファイルに保存するコマンドを作ります。第3部 第16章の CLI の書き方と、この章の SQL を組み合わせる問題です。

**作るもの**: [todo-db.mjs](todo-db.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `main()` | 関数 | 引数のサブコマンド（`add`・`list` など）を見て SQL を動かし、終了コードを返す | しない |
| `usage()` | 関数 | 使い方を標準エラー出力に出し、終了コード 2 を返す。引数が足りないときに何度も使うのでまとめる | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**（どちらも **Promise ではない**）:

| 呼び方 | 受け取るもの | 返すもの |
| --- | --- | --- |
| `main()` | なし（`process.argv`・`process.env.TODO_DB` を読む） | 終了コードの数（0・1・2）。最後に `process.exitCode = main();` |
| `usage()` | なし | 2（使い方を `console.error` に出してから） |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `new DatabaseSync(ファイル名)`・`db.close()` | 本文2.2節（`import { DatabaseSync } from 'node:sqlite'`） | 開く（無ければ作る）・閉じる。`try { … } finally { db.close(); }` で、どこで `return` しても閉じる |
| `CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0)` | 本文2.2節 | 無ければ作る（列の形は自由。終わったかは 0・1 で持つとよい） |
| `const [command, arg] = process.argv.slice(2)` | 第15章・第16章 | サブコマンドと、その後ろの1つ |
| `process.env.TODO_DB ?? 'todo.db'` | 第15章 | 環境変数が無ければ既定の名前 |
| `r.changes === 0` | 本文4.1節 | `UPDATE`・`DELETE` で合う行が無かった（その番号のタスクが無い） |
| `console.log`・`console.error`・`process.exitCode` | 第16章 | 標準出力・標準エラー出力・終了コード（`process.exit()` は使わない） |

`使い方: …` の後ろの説明の文は自由です（模範解答は `使い方: node todo-db.mjs add 題名 | list | done 番号 | rm 番号`）。番号は、受け取った文字列のまま `?` に渡し、出力にもそのまま書きます。


[todo-db.mjs](todo-db.mjs) に、タスクを SQLite のファイルに保存するコマンドを作ってください（本文2〜4節、第3部 第16章）。データベースのファイルは、環境変数 `TODO_DB` があればその名前、無ければ今いるフォルダの `todo.db` です。

| コマンド | 標準出力 | 終了コード |
| --- | --- | --- |
| `node todo-db.mjs add 題名` | `追加しました: 番号 題名` | 0 |
| `node todo-db.mjs list` | 番号の順に `[ ] 番号 題名`（終わったものは `[x]`）。1つも無ければ `タスクはありません` | 0 |
| `node todo-db.mjs done 番号` | `完了にしました: 番号` | 0 |
| `node todo-db.mjs rm 番号` | `消しました: 番号` | 0 |

- `done`・`rm` で、その番号のタスクが無ければ、標準エラー出力に `タスク 番号 はありません` と出し、終了コード 1
- コマンドが無い・知らない、`add`・`done`・`rm` の後ろに何も無いときは、標準エラー出力に `使い方: …` で始まる説明を出し、終了コード 2
- テーブルが無ければ作る。何回動かしても、前のタスクが残っている

段階に分けて作れます。段階ごとに、テストの名前の頭で確かめます。

| 段階 | 作るもの | 確かめ方 | 通るテスト |
| --- | --- | --- | --- |
| 1 | テーブルを作る、`add`・`list` | `node --test --test-name-pattern='^(add\|list)' todo-db.test.mjs` | 3 |
| 2 | ファイルに残る、題名の `'` | `node --test --test-name-pattern='^(ファイル\|題名)' todo-db.test.mjs` | 2（段階1ができていれば通る） |
| 3 | `done`・`rm` と無い番号 | `node --test --test-name-pattern='^done' todo-db.test.mjs` | 1 |
| 4 | 使い方の間違い | `node --test --test-name-pattern='^使い方' todo-db.test.mjs` | 1 |

```sh
$ node todo-db.mjs add 牛乳を買う
追加しました: 1 牛乳を買う
$ node todo-db.mjs add 本を返す
追加しました: 2 本を返す
$ node todo-db.mjs done 1
完了にしました: 1
$ node todo-db.mjs list
[x] 1 牛乳を買う
[ ] 2 本を返す
$ node todo-db.mjs rm 9; echo $?
タスク 9 はありません
1
$ node --test todo-db.test.mjs
ℹ pass 7
ℹ fail 0
```

ヒント1（使うもの）: 本文2.2節の `file-db.mjs`（`new DatabaseSync(ファイル)`・`CREATE TABLE IF NOT EXISTS`）、4.1節の `run` の `changes`（「無い番号」は `changes` が 0）、第3部 第16章の `process.exitCode` と `console.error`。

ヒント2（手順）:

1. `main()` という関数を作り、終了コードを `return` で返します。最後に `process.exitCode = main();` と書きます。
2. `main` の最初にデータベースを開き、`try { … } finally { db.close(); }` で囲みます。途中で `return` しても、必ず閉じられます。
3. `try` の中で `CREATE TABLE IF NOT EXISTS tasks (id …, title …, done INTEGER NOT NULL DEFAULT 0)` を実行します。
4. `command` で分けます。`add` は `INSERT … VALUES (?)`、`list` は `SELECT … ORDER BY id`（0 行なら `タスクはありません`）、`done` は `UPDATE … SET done = 1 WHERE id = ?`、`rm` は `DELETE … WHERE id = ?`。
5. `done`・`rm` で `changes` が 0 なら、`console.error` に `タスク 番号 はありません` を出して 1 を返します。
6. 知らないコマンドと、`add`・`done`・`rm` で `arg` が無いときは、`console.error('使い方: …')` を出して 2 を返します。

ヒント3（骨組み）:

```js
const USAGE = '使い方: node todo-db.mjs add 題名 | list | done 番号 | rm 番号';
function usage() { console.error(USAGE); return 2; }

function main() {
  const db = new DatabaseSync(dbFile);
  try {
    db.exec(`CREATE TABLE IF NOT EXISTS tasks (/* ? */)`);
    if (command === 'add') {
      if (!arg) return usage();
      const r = db.prepare('INSERT INTO tasks (title) VALUES (?)').run(arg);
      console.log(`追加しました: ${/* ? */} ${arg}`);
      return 0;
    }
    if (command === 'list') { /* ? */ }
    if (command === 'done' || command === 'rm') {
      if (!arg) return usage();
      const r = db.prepare(/* ? */).run(arg);
      if (r.changes === 0) { /* ? */ }
      /* ? */
    }
    return usage();
  } finally {
    db.close();
  }
}
process.exitCode = main();
```

### 問題8 一覧と更新の関数のバグを直す

**目的**: 一覧と更新の関数の6か所のバグを、仕様と照らし合わせて見つけて直します。

**作るもの**: 直した [buggy-report.mjs](buggy-report.mjs)（6つの関数の中を直す。関数は増やさない）

[buggy-report.mjs](buggy-report.mjs) の6つの関数には、合わせて 6 か所のバグがあります。次の仕様に合わせて直してください（本文3・4節）。

| 関数 | 仕様 |
| --- | --- |
| `unreadTitles(db)` | 未読の本の題名の配列を、id の順に |
| `newestFirst(db, limit)` | `{ id, title, year }` を新しい順に `limit` 冊。同じ年なら id の小さい順 |
| `techOrScience(db, minPages)` | `genre` が `tech` か `science` で、`pages` が `minPages` 以上の本の id の配列（id の順） |
| `page(db, n, size)` | id の順に並べて、`n` ページ目（1 から数える）の id の配列。1 ページは `size` 冊 |
| `addBook(db, book)` | 本を1冊足し、id を返す |
| `markAuthorRead(db, author, date)` | その著者の、まだ読んでいない本の `read_at` を `date` にし、変えた冊数を返す |

直す前に動かしたときの症状と、期待する値（`books` の 10 冊のとき）:

| 関数 | 直す前 | 期待する値 |
| --- | --- | --- |
| `unreadTitles(db)` | `[]` | `['Node.js 入門', '海の地図', 'パンの教科書', 'SQL の練習帳', 'Web の仕組み']` |
| `newestFirst(db, 2)` | 古い 1979・1988 の2冊 | id 8（2024）・2（2023） |
| `techOrScience(db, 300)` | id 1・2・5・8・10（300 ページ未満の tech も入る） | `[2, 5, 10]` |
| `page(db, 1, 3)` | `[4, 5, 6]`（2ページ目） | `[1, 2, 3]` |
| `addBook(…)` で `year: 2026, pages: 150` | `year` が 150、`pages` が 2026 | `year` 2026、`pages` 150 |
| `markAuthorRead(db, 'bob', '2026-11-01')` | 10（全部の本が変わる） | 2 |

```sh
$ node --test buggy-report.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文3.1節の表の注意（`NULL` は `=` で比べられない、`AND` は `OR` より先に結びつく、`LIMIT … OFFSET …`、`ORDER BY a DESC, b`）と、4.1節の注意（`WHERE` の付け忘れ）、`?` には前から順に値が入ること。

ヒント2（手順）:

1. 上の症状の表を見て、関数ごとに「どの書き方の注意に当たるか」を決めます。6つの関数に1つずつです。
2. `unreadTitles` は `= NULL`、`newestFirst` は並ぶ向きと同じ年のときの順、`techOrScience` は `OR` と `AND` の結びつき、`page` は飛ばす数（1ページ目は 0 冊飛ばす）を見ます。
3. `addBook` は、SQL の列の並びと `run(…)` の値の並びを見比べます。`markAuthorRead` は `WHERE` を見ます。
4. 直したら、`node run-query.mjs "SQL"` で関数の中の SQL を直接試し、上の「期待する値」と比べます。

ヒント3（骨組み）:

```js
'SELECT title FROM books WHERE read_at /* ? */ ORDER BY id'
'SELECT id, title, year FROM books ORDER BY year /* ? */, id LIMIT ?'
`SELECT id FROM books WHERE (/* ? */) AND pages >= ? ORDER BY id`
.all(size, /* ? */)                     // n ページ目の前に何冊あるか
.run(title, author, /* ? */, /* ? */, genre)
'UPDATE books SET read_at = ? WHERE /* ? */ AND /* ? */'
```

