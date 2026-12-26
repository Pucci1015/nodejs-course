# 第11章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part03/ch11-js-refresher/exercises/` で行います。最初に `cd exercises` で移動してください（`cd` だけを打つとホームに戻ってしまうので、`cd ~/dev/part03/ch11-js-refresher/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | カウンタに機能を足す | [counter.mjs](counter.mjs)、[counter.test.mjs](counter.test.mjs) | 3.2 |
| 2 | 基本 | 配列のメソッドでタスクを集計する（2-1〜2-4） | [tasks.mjs](tasks.mjs)、[tasks.test.mjs](tasks.test.mjs) | 6.3, 7.1, 7.2 |
| 3 | 基本 | コピーし忘れのバグを直す | [buggy-receipt.mjs](buggy-receipt.mjs)、[receipt.test.mjs](receipt.test.mjs) | 6.2, 7.2, 8 |
| 4 | 基本 | 結果を予想して、理由を説明する（調べる問題） | [predict.mjs](predict.mjs) | 1〜8 |
| 5 | 基本 | 正規表現で、形を確かめて取り出す（5-1〜5-4） | [regex-basics.mjs](regex-basics.mjs)、[regex-basics.test.mjs](regex-basics.test.mjs) | 10.1〜10.5 |
| 6 | 応用 | 正規表現で、全部を探して置き換える（6-1〜6-3） | [regex-tools.mjs](regex-tools.mjs)、[regex-tools.test.mjs](regex-tools.test.mjs) | 7.4, 10.4〜10.7 |
| 7 | 応用 | this のバグを直す | [buggy-stopwatch.mjs](buggy-stopwatch.mjs)、[stopwatch.test.mjs](stopwatch.test.mjs) | 3.5, 4 |
| 8 | 応用 | アクセスログを集計する（8-1〜8-5） | [log-summary.mjs](log-summary.mjs)、[log-summary.test.mjs](log-summary.test.mjs) | 1.7, 6, 7, 10.4 |
| 9 | 応用 | 深い比較と、イミュータブルな更新（9-1〜9-5） | [deep.mjs](deep.mjs)、[deep.test.mjs](deep.test.mjs) | 1.4, 5.1, 7.4, 8 |
| 10 | 発展 | 関数を返す関数（once・memoize・debounce・pipe。10-1〜10-6） | [functions.mjs](functions.mjs)、[functions.test.mjs](functions.test.mjs) | 3.5, 4, 7.4 |
| 11 | 発展 | LRU キャッシュのクラスを作る（11-1〜11-4） | [lru.mjs](lru.mjs)、[lru.test.mjs](lru.test.mjs) | 5.2, 5.4, 7.4 |

**発展**（10・11）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

関数やクラスを作る問題は、`○○.mjs` の「ここを書く」を埋め、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。

```sh
$ node --test counter.test.mjs
✔ 引数なしなら 0 から 1 ずつ増える (0.6ms)
...
ℹ pass 5
ℹ fail 0
```

`node --test ファイル名` は、Node.js に組み込まれたテストの仕組みで、ファイルの中の `test(...)` を1つずつ実行します（第2部 第7章で使いました。第11部で詳しく学びます）。失敗したテストには、期待した値（expected）と実際の値（actual）が表示されます。

**段階に分けた問題**（2・5・6・8〜11）は、テストの名前の頭に `8-1` のような段階の番号が付いています。`--test-name-pattern` を付けると、その段階のテストだけを動かせます。1つの段階が通ってから、次の段階に進んでください。

```sh
$ node --test --test-name-pattern='8-1' log-summary.test.mjs     # 8-1 のテストだけ
```

`'8-1'` を `'^8-'` のように書き換える必要はありません。名前のどこかに `8-1` が入っているテストが動きます。

---

## 基本

### 問題1 カウンタに機能を足す

**目的**: クロージャで状態を持つ関数を、引数で動きを変えられるように広げます。第4部のハンドラや第5部のミドルウェアは、この「関数が変数を覚えている」形で書きます。

**作るもの**: [counter.mjs](counter.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `makeCounter(start = 0, step = 1)` | 関数 | 始めの数と増やす幅を決めたカウンタ（4つの関数を入れたオブジェクト）を返す | する |

本文3.2節の `makeCounter` を広げます。[counter.mjs](counter.mjs) の `makeCounter` を完成させてください。

| 関数 | 引数 | 戻り値 |
| --- | --- | --- |
| `makeCounter(start = 0, step = 1)` | `start`: 最初の値（数）、`step`: 1回に増やす・減らす量（数） | 下の4つの関数を入れたオブジェクト |

| 返すオブジェクトの関数 | すること | 戻り値 |
| --- | --- | --- |
| `increment()` | 値を `step` だけ増やす | 増やした後の値 |
| `decrement()` | 値を `step` だけ減らす | 減らした後の値 |
| `reset()` | 値を `start` に戻す | 戻した後の値（`start`） |
| `get()` | 何も変えない | 今の値 |

例:

| コード | 結果 |
| --- | --- |
| `const c = makeCounter(); c.increment(); c.increment()` | `2` |
| `const d = makeCounter(10, 5); d.decrement()` | `5` |
| `d.reset()` | `10` |
| `const e = makeCounter(); e.count = 100; e.get()` | `0`（外から書き換えても変わらない） |

考えなくてよいこと: `start`・`step` に数でないものが渡されたとき。

書く前は、5個のテストがすべて失敗します。

ヒント1（使うもの）:
- 本文3.2節のクロージャ（`let count` を関数の中に置く）と、`start = 0` のような既定の引数（3.4節）。

ヒント2（手順）:
1. 本文の `makeCounter` をコピーして、`let count = 0` を `let count = start` にする。
2. `increment` の `count + 1` を `count + step` にする。
3. 同じ形で `decrement`・`reset` を足す。

ヒント3（骨組み）:

```js
export function makeCounter(start = 0, step = 1) {
  let count = /* ? */;
  return {
    increment: () => {
      count = count + step;
      return count;
    },
    decrement: () => { /* ? */ },
    reset: () => { /* ? */ },
    get: () => count,
  };
}
```

### 問題2 配列のメソッドでタスクを集計する

**目的**: `filter`・`map`・`reduce`・`toSorted` で、元の配列を書き換えずに集計します。後の部で、API の一覧や画面の表示を作るときの基本の書き方です。

**作るもの**: [tasks.mjs](tasks.mjs) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `undoneTitles(tasks)` | 関数 | 終わっていないタスクの題名の配列を返す | する |
| `totalMinutes(tasks, onlyDone = false)` | 関数 | 見積もりの分を合計する（`onlyDone` なら終わったものだけ） | する |
| `countByTag(tasks)` | 関数 | タグごとの数のオブジェクトを返す | する |
| `sortByMinutes(tasks)` | 関数 | 分の少ない順に並べた新しい配列を返す | する |

本文7.1節の `tasks-summary.mjs` を、関数にまとめます。[tasks.mjs](tasks.mjs) の4つの関数を、2-1 から順に完成させてください。どれも、受け取った `tasks` を**書き換えない**でください。

タスクは `{ id, title, done, tags, minutes }` の形です（`tags` は文字列の配列、`minutes` は数）。テストのデータは本文7.1節と同じ4つのタスクです。

| 段階 | 関数 | 戻り値 | 例（本文の4つのタスクで） | テスト |
| --- | --- | --- | --- | --- |
| 2-1 | `undoneTitles(tasks)` | 未完了（`done` が `false`）のタスクの `title` の配列。元の順番のまま | `['牛乳を買う', '練習問題を解く']` | 2個 |
| 2-2 | `totalMinutes(tasks, onlyDone = false)` | `minutes` の合計（数）。`onlyDone` が `true` なら、完了したものだけを足す | `225`、`onlyDone` が `true` なら `95` | 3個 |
| 2-3 | `countByTag(tasks)` | タグ → 数 のオブジェクト。タグが2つあるタスクは、両方に1ずつ数える | `{ 買い物: 2, 勉強: 2, 'Node.js': 1 }` | 2個 |
| 2-4 | `sortByMinutes(tasks)` | `minutes` の短い順に並べた**新しい**配列。`minutes` が同じなら `id` の小さい順 | id が `4, 1, 2, 3` の順 | 2個 |

空の配列を渡したときは、それぞれ `[]`・`0`・`{}`・`[]` を返します。

書く前は、9個のうち8個のテストが失敗します（2-4 の「渡した配列の順番は変えない」だけは、何も書かなくても通ります）。

ヒント1（使うもの）:
- 2-1: `filter`・`map`（7.1節）。2-2: `filter`・`reduce`（7.1節）。2-3: `for...of` と `??`（6.3節）。2-4: `toSorted` と比較関数（7.2節）。

ヒント2（手順）:
1. 2-1 は、本文の `todoTitles` の1行をそのまま `return` する。
2. 2-2 は、`onlyDone` が `true` のときだけ `filter((t) => t.done)` で絞ってから、`reduce` で足す。
3. 2-3 は、空のオブジェクト `counts` を作り、タスクごと・タグごとの2重の `for...of` で、`counts[tag]` に1を足す。`counts[tag]` がまだ無いときは `undefined` なので、`(counts[tag] ?? 0) + 1` と書く。
4. 2-4 は、`toSorted` に「`minutes` の差、それが 0 なら `id` の差」を返す比較関数を渡す。

ヒント3（骨組み）:

```js
export function totalMinutes(tasks, onlyDone = false) {
  const target = onlyDone ? tasks.filter(/* ? */) : tasks;
  return target.reduce((sum, t) => /* ? */, 0);
}

export function countByTag(tasks) {
  const counts = {};
  for (const task of tasks) {
    for (const tag of task.tags) {
      counts[tag] = /* ? */;
    }
  }
  return counts;
}

export function sortByMinutes(tasks) {
  return tasks.toSorted((a, b) => a.minutes - b.minutes || /* ? */);
}
```

### 問題3 コピーし忘れのバグを直す

**目的**: オブジェクトを「コピーしたつもり」で共有してしまうバグを、参照とコピーの違い（本文6節）から直します。

**作るもの**: 直した [buggy-receipt.mjs](buggy-receipt.mjs)（関数 `makeReceipt` の中を直す。関数は増やさない）

[buggy-receipt.mjs](buggy-receipt.mjs) は、商品の一覧からレシートの行を作る関数です。

| 関数 | 引数 | 戻り値 |
| --- | --- | --- |
| `makeReceipt(items, overrides = {})` | `items`: `{ name, price, count }` の配列、`overrides`: `DEFAULT_OPTIONS`（`{ taxRate: 0.1, totalLabel: '合計' }`）のうち、変えたいものだけを入れたオブジェクト | レシートの行（文字列）の配列。商品は名前の順に並べる |

求める動き:
- `overrides` を渡しても、次に渡さずに呼んだときは、既定の設定（税率 10%・「合計」）に戻る。
- `DEFAULT_OPTIONS` は変わらない。
- 渡した `items` の順番は変わらない。

```sh
$ node buggy-receipt.mjs
```

1. 実行して、ファイルの先頭に書いた「期待する出力」と比べる。2枚目は「ペン」ではなく「ノート」になり、3枚目は「お会計」のまま、最後の「元の items の順番」も `ノート, ペン` に変わっています。
2. 原因は「コピーしたつもりで、元のものを書き換えている」所が**2つ**あることです。どの行が、何を書き換えているかを説明する。
3. コピーして `receipt.mjs` を作り、直す。

   ```sh
   $ cp buggy-receipt.mjs receipt.mjs
   $ node --test receipt.test.mjs
   ℹ pass 5
   ℹ fail 0
   ```

直す前は、5個のうち3個のテストが失敗します。

ヒント1（使うもの）:
- `Object.assign` とスプレッド（6.2節）、`sort` と `toSorted` の違い（7.2節）。

ヒント2（手順）:
1. `const options = DEFAULT_OPTIONS;` の行を見る。`options` と `DEFAULT_OPTIONS` は、同じオブジェクトを指しています（8.1節）。次の行の `Object.assign(options, overrides)` は、そのオブジェクトに書き込みます。
2. `items.sort(...)` の行を見る。`sort` は呼んだ配列そのものを並べ替えます。
3. 1は「既定の設定と `overrides` をまとめた**新しい**オブジェクト」を作るように、2は「並べた**新しい**配列」を作るように直す。

ヒント3（骨組み）:

```js
const options = { /* ? */, /* ? */ }; // 後に書いたものが勝つ
const sorted = items./* ? */((a, b) => a.name.localeCompare(b.name, 'ja'));
```

### 問題4 結果を予想して、理由を説明する（調べる問題）

**目的**: 型の変換・比較・`this` などの式の結果を、実行する前に予想し、本文の規則で説明できるようにします。

**作るもの**: 15個の式の予想と、外れたものの理由

[predict.mjs](predict.mjs) には15個の小さな式があります。**実行する前に**、それぞれの結果（エラーになるものはエラーの種類）を予想して書き出してください。その後で `node predict.mjs` で確かめ、予想と違ったものについて、本文のどの節の規則でそうなるのかを説明します。

```sh
$ node predict.mjs       # すべて
$ node predict.mjs 2     # 2番だけ
```

特に、次の3つは「なぜそうなるか」を丁寧に説明してください。

- 2番 `[1, 2, 3].map(parseInt)`
  - ヒント: `map` はコールバックに `(要素, 位置, 配列)` の3つの引数を渡します。`parseInt(文字列, 基数)` の2つ目の引数は「何進数として読むか」で、`0` なら10進数、`1` は使えない基数なので `NaN`、`2` なら2進数です。`parseInt(3, 2)` は、2進数に `3` という数字が無いので `NaN` です。
- 3番
  - ヒント: `let` のループの変数は、繰り返しごとに「新しい変数に、前の回の最後の値をコピーして」作られます（3.3節）。ループの中の `i++` が、いつの `i` を変えるかを追ってください。
- 14番
  - ヒント: `{}` のプロトタイプ（5.1節）は `Object.prototype` で、そこには `constructor` という名前のプロパティ（関数）があります。`counts['constructor']` は何を返すでしょう。直し方を2通り答えてください（`Object.hasOwn` を使う、7.4節の `Map` を使う）。

---

### 問題5 正規表現で、形を確かめて取り出す

**目的**: 正規表現で「形が正しいか」を確かめ、必要な部分を取り出します。後の章で、URL のパスやヘッダの値を読むときに使います。

**作るもの**: [regex-basics.mjs](regex-basics.mjs) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `isPositiveInt(text)` | 関数 | 正の整数の文字列か | する |
| `isPostalCode(text)` | 関数 | 郵便番号（`123-4567`）の形か | する |
| `parseTime(text)` | 関数 | `HH:MM` の文字列を `{ hour, minute }` にする（形が違えば `null`） | する |
| `words(text)` | 関数 | 空白（スペース・タブ・改行）で分けた単語の配列を返す | する |

本文10.1〜10.5節の書き方を使います。[regex-basics.mjs](regex-basics.mjs) の4つの関数を、5-1 から順に、正規表現を使って完成させてください。

| 段階 | 関数 | 戻り値 | テスト |
| --- | --- | --- | --- |
| 5-1 | `isPositiveInt(text)` | 1以上の整数の文字列なら `true`、そうでなければ `false` | 2個 |
| 5-2 | `isPostalCode(text)` | 郵便番号の形（数字3桁・ハイフン・数字4桁。ハイフンは無くてもよい）なら `true` | 2個 |
| 5-3 | `parseTime(text)` | `'HH:MM'`（2桁:2桁）を `{ hour: 数, minute: 数 }` にする。形が違う・時が 24 以上・分が 60 以上なら `null` | 3個 |
| 5-4 | `words(text)` | 空白（スペース・タブ・改行）で分けた単語の配列 | 2個 |

入力と戻り値の例:

| 呼び出し | 戻り値 | なぜ |
| --- | --- | --- |
| `isPositiveInt('10')` | `true` | |
| `isPositiveInt('0')`・`isPositiveInt('007')` | `false` | 0 は1以上でない。先頭に `0` を付けたものは認めない |
| `isPositiveInt(' 3')`・`isPositiveInt('1e2')`・`isPositiveInt('3.0')` | `false` | 数字以外の文字がある |
| `isPostalCode('123-4567')`・`isPostalCode('1234567')` | `true` | |
| `isPostalCode('12-34567')`・`isPostalCode('123-45678')` | `false` | ハイフンの位置・桁が違う |
| `parseTime('09:05')` | `{ hour: 9, minute: 5 }` | 値は数にする |
| `parseTime('9:05')`・`parseTime('09-05')` | `null` | 形が違う |
| `parseTime('24:00')`・`parseTime('12:60')` | `null` | 範囲の外 |
| `words('  a  b\tc\n')` | `['a', 'b', 'c']` | 空白がいくつ続いても1つの区切り。前後の空白は無視 |
| `words('   ')`・`words('')` | `[]` | |

考えなくてよいこと: 文字列以外が渡されたとき。全角の数字。

書く前は、9個のテストがすべて失敗します。

ヒント1（使うもの）:
- 5-1・5-2: `^…$` と `test`（10.1節）、`\d`・`[1-9]`（10.2節）、`*`・`?`・`{3}`（10.3節）。本文10.3節の最後に、5-1 と同じ正規表現があります。
- 5-3: `match` とグループ（10.4節）、`Number`。
- 5-4: `trim()`（前後の空白を取り除いた新しい文字列を返す）と `split(/\s+/)`（10.5節）。

ヒント2（手順）:
1. どれも、まず REPL で正規表現だけを試してから関数にします（`/^\d{3}-?\d{4}$/.test('1234567')` など）。
2. 5-3 は、本文10.4節の `parseDate` と同じ形にする。グループを2つ（時と分）作り、合わなければ `null`。合ったら `Number` で数にし、`hour > 23 || minute > 59` なら `null`。範囲を正規表現で書くより、数にしてから比べるほうが読みやすくなります。
3. 5-4 は、`trim()` した結果が空文字列なら `[]` を返し、そうでなければ `split(/\s+/)`。REPL で `''.split(/\s+/)` を打つと `['']` になる（空の配列ではない）ことを確かめてください。

ヒント3（骨組み）:

```js
export function isPositiveInt(text) {
  return /^[1-9]/* ? */$/.test(text);
}

export function parseTime(text) {
  const m = text.match(/^(\d{2}):(/* ? */)$/);
  if (m === null) return null;
  const hour = Number(m[1]);
  const minute = /* ? */;
  if (/* ? */) return null;
  return { hour, minute };
}

export function words(text) {
  const trimmed = text.trim();
  if (trimmed === '') return /* ? */;
  return trimmed.split(/* ? */);
}
```

## 応用

### 問題6 正規表現で、全部を探して置き換える

**目的**: 正規表現で、文の中の全部を探したり置き換えたりします（`g` フラグ・`matchAll`・`replace` に関数）。

**作るもの**: [regex-tools.mjs](regex-tools.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `hashtags(text)` | 関数 | 文の中のハッシュタグの名前を、出てきた順に（同じものは1回だけ）配列で返す | する |
| `japaneseDates(text)` | 関数 | 文の中の `YYYY-MM-DD` を、すべて `YYYY年M月D日` にした文を返す | する |
| `highlight(text, word)` | 関数 | 文の中の `word` を、大文字と小文字を区別せずにすべて `【】` で囲んだ文を返す | する |

本文10.4〜10.7節の書き方を使います。[regex-tools.mjs](regex-tools.mjs) の3つの関数を、6-1 から順に完成させてください。

| 段階 | 関数 | 戻り値 | テスト |
| --- | --- | --- | --- |
| 6-1 | `hashtags(text)` | 文章の中のハッシュタグの名前（`#` の後ろ）の配列。出てきた順、同じものは1回だけ | 3個 |
| 6-2 | `japaneseDates(text)` | 文章の中の `YYYY-MM-DD` をすべて `YYYY年M月D日` にした文字列 | 2個 |
| 6-3 | `highlight(text, word)` | 文章の中の `word` を、大文字と小文字を区別せずにすべて探し、`【】` で囲んだ文字列 | 4個 |

細かい決まり:
- 6-1: 名前は、空白・`#`・`、`・`。` の手前で終わります。`#` の直後が空白などで、名前が1文字も無いものは数えません。1つも無ければ `[]`。
- 6-2: 月と日の先頭の `0` は取ります。形の違うもの（`2026/11/04`、`2026-1-4`）はそのまま残します。
- 6-3: 囲む中身は、文章に書かれていたとおりにします（`'NODE'` なら `【NODE】`）。`word` に `+` や `.` があっても、記号そのものとして探します。`word` が空文字列なら `text` をそのまま返します。

入力と戻り値の例:

| 呼び出し | 戻り値 |
| --- | --- |
| `hashtags('#仕事、#家。#趣味#旅行')` | `['仕事', '家', '趣味', '旅行']` |
| `hashtags('#a #b #a # と #')` | `['a', 'b']` |
| `japaneseDates('締め切りは 2026-11-04、予備日は 2026-11-10')` | `'締め切りは 2026年11月4日、予備日は 2026年11月10日'` |
| `japaneseDates('2026/11/04 と 2026-1-4')` | `'2026/11/04 と 2026-1-4'`（そのまま） |
| `highlight('Node.js と NODE', 'node')` | `'【Node】.js と 【NODE】'` |
| `highlight('1+1=2', '1+1')` | `'【1+1】=2'` |
| `highlight('abc', '')` | `'abc'` |

考えなくてよいこと: 名前に絵文字を含むハッシュタグ。存在しない日付（`2026-02-30`）を見分けること（形だけを見ます）。

書く前は、9個のテストがすべて失敗します。

ヒント1（使うもの）:
- 6-1: `matchAll` と `g`（10.6節）、`[^…]+`（10.2・10.3節）、`includes`（7.1節）か `Set`（7.4節）。
- 6-2: `replace` に関数を渡す書き方（10.5節の最後の例）、`Number('04')` は `4`。
- 6-3: `new RegExp`・`RegExp.escape`（10.7節）、フラグ `g` と `i`（10.6節）、`replace` の `$&`（合った部分の全体。`$1` の仲間）か、関数を渡す書き方。

ヒント2（手順）:
1. 6-1 は、`#` の後ろの「空白・`#`・`、`・`。` 以外の文字が1つ以上」をグループにした正規表現を作る（`[^\s#、。]+`）。`matchAll` で1つずつ取り出し、`m[1]` を、まだ入れていなければ配列に足す。
2. 6-2 は、`(\d{4})-(\d{2})-(\d{2})` に `g` を付け、`replace` に `(all, y, m, d) => …` を渡す。`2026-1-4` は `\d{2}` に合わないので、自然にそのまま残ります。
3. 6-3 は、最初に `word === ''` なら `text` を返す。そうでなければ `new RegExp(RegExp.escape(word), 'gi')` を作り、`replace` で合った部分を `【】` で囲む。`word` が空のまま進むと何が起きるかは、REPL で `'abc'.replace(/(?:)/g, '|')` を打って確かめてください（`(?:)` は「何も無い」に合う正規表現です）。

ヒント3（骨組み）:

```js
export function hashtags(text) {
  const names = [];
  for (const m of text.matchAll(/#(/* ? */)/g)) {
    if (!names.includes(m[1])) names.push(/* ? */);
  }
  return names;
}

export function japaneseDates(text) {
  return text.replace(/(\d{4})-(\d{2})-(\d{2})/g, (all, y, m, d) => /* ? */);
}

export function highlight(text, word) {
  if (word === '') return text;
  const re = new RegExp(/* ? */, /* ? */);
  return text.replace(re, (found) => /* ? */);
}
```

### 問題7 this のバグを直す

**目的**: メソッドを関数として渡すと `this` が変わってしまうバグを、本文4節の規則で見つけて直します。

**作るもの**: 直した [buggy-stopwatch.mjs](buggy-stopwatch.mjs)（クラスの中を直す。関数は増やさない）

[buggy-stopwatch.mjs](buggy-stopwatch.mjs) は、100ミリ秒ごとに時間を数えるストップウォッチです。キーボードの代わりに、`EventEmitter`（第15章で詳しく学びます）を使います。ここで使うのは次の2つだけです。

| 書き方 | すること |
| --- | --- |
| `keyboard.on('l', 関数)` | `'l'` という名前の知らせが来たら、関数を呼ぶように登録する。呼ぶときは `関数()` の形で、`this` を決めずに呼ぶ |
| `keyboard.emit('l')` | `'l'` の知らせを出す（登録した関数が呼ばれる） |

`Stopwatch` のメソッド:

| メソッド | すること |
| --- | --- |
| `start()` | `setInterval`（3.5節）で 100ms ごとに `tick()` を呼び始める |
| `tick()` | `this.elapsed` を 100 増やす |
| `stop()` | `clearInterval` で止める |
| `lap()` | 今の `elapsed` を `this.laps` に足す |
| `bindKeys(keyboard)` | `'l'` で `lap`、`'q'` で `stop` を呼ぶように登録する |
| `summary()` | `['ラベル 1: 300ms', …]` の形の配列を返す |

```sh
$ node buggy-stopwatch.mjs
TypeError: Cannot read properties of undefined (reading 'push')
    at EventEmitter.lap (...)
```

1. `this` の扱いに関する問題が**3つ**あります。それぞれ、そのメソッドが呼ばれたときに `this` が何になっているかを、本文4.1節の表を使って説明する。
2. `buggy-stopwatch.mjs` をコピーして `stopwatch.mjs` を作り、直す。

   ```sh
   $ cp buggy-stopwatch.mjs stopwatch.mjs
   $ node --test stopwatch.test.mjs
   ℹ pass 6
   ℹ fail 0
   $ node stopwatch.mjs
   elapsed: 1000
   laps: [ 300, 700 ]
   [ 'ストップウォッチ 1: 300ms', 'ストップウォッチ 2: 700ms' ]
   ```

3. 直し方は複数あります（アロー関数で包む、`bind`、クラスのフィールドにアロー関数を入れる）。それぞれの長所と短所を書く。

直す前は、6個のテストがすべて失敗します。

ヒント1（使うもの）:
- 4.1節の表（「メソッドを関数として渡すと `this` が失われる」）、4.2節（コールバックの中の `function` とアロー関数）、`bind`。

ヒント2（手順）:
1. メソッドを**関数として渡している所**を探す。`setInterval(this.tick, 100)`、`keyboard.on('l', this.lap)`、`keyboard.on('q', this.stop)` の3か所です。`setInterval` も `on` も、後で `関数()` の形で呼ぶので、`this` は `Stopwatch` になりません。
2. エラーにならずに**静かに間違った動きをする**ものが1つあります。`start()` の後で `sw.elapsed` と `sw.timer.elapsed` を表示すると分かります（`setInterval` は、呼ぶ関数の `this` をタイマーのオブジェクトにするため、`elapsed` がタイマーの側に作られます）。
3. `summary()` の中の `map(function (ms, i) { … this.label … })` は、コールバックが `function` なので `this` が `undefined` です。これで3つ目です（エラーは `lap` を直した後に出ます）。
4. 渡す所を `() => this.tick()` か `this.tick.bind(this)` に、`summary` のコールバックをアロー関数にする。

ヒント3（骨組み）:

```js
start() {
  if (this.timer) return;
  this.timer = setInterval(() => /* ? */, 100);
}

bindKeys(keyboard) {
  keyboard.on('l', /* ? */);
  keyboard.on('q', /* ? */);
}

summary() {
  return this.laps.map((ms, i) => /* ? */);
}
```

### 問題8 アクセスログを集計する

**目的**: 第1章で `awk` と `sort | uniq -c` で集計したアクセスログを、JavaScript の関数で集計します。正規表現・配列のメソッド・Map をまとめて使う問題です。

**作るもの**: [log-summary.mjs](log-summary.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `parseLine(line)` | 関数 | ログの1行を、項目のオブジェクトにする（形が違えば `null`） | する |
| `summarize(entries, { top = 3 } = {})` | 関数 | `parseLine` の結果の配列から、数・合計・多いパスなどをまとめる | する |

第1部 第1章で `awk` や `sort | uniq -c` で集計したアクセスログ（同じものを [access.log](access.log) にコピーしてあります。80行）を、今度は JavaScript で集計します。[log-summary.mjs](log-summary.mjs) の2つの関数を、8-1 から順に完成させてください。

ログの1行は、次の形です（Common Log Format）。

```
203.0.113.5 - - [04/Nov/2026:09:03:15 +0900] "GET /static/style.css HTTP/1.1" 200 911
```

| 位置 | 例 | 意味 |
| --- | --- | --- |
| 1 | `203.0.113.5` | 客の IP アドレス |
| 2・3 | `-` `-` | 使わない |
| 4 | `[04/Nov/2026:09:03:15 +0900]` | 日・月の英語の略・年・時・分・秒・タイムゾーン |
| 5 | `"GET /static/style.css HTTP/1.1"` | メソッド・パス（クエリ文字列を含むことがある）・HTTP の版 |
| 6 | `200` | ステータスコード |
| 7 | `911` | 送ったバイト数（送っていなければ `-`） |

#### 8-1 parseLine（時刻以外）

| 関数 | 引数 | 戻り値 |
| --- | --- | --- |
| `parseLine(line)` | ログの1行（文字列） | `{ ip, time, hour, method, path, status, bytes }`。形が違えば `null` |

| 項目 | 型 | 例 | 決まり |
| --- | --- | --- | --- |
| `ip` | 文字列 | `'203.0.113.5'` | |
| `hour` | 文字列 | `'09'` | ログに書かれた時刻の「時」をそのまま |
| `method` | 文字列 | `'GET'` | |
| `path` | 文字列 | `'/search'` | `?` から後ろ（クエリ文字列）を取り除く |
| `status` | 数 | `200` | |
| `bytes` | 数 | `911` | `-` なら `0` |
| `time` | `Date` | | 8-2 で作る。8-1 の間は `null` のままでよい |

`null` を返す行: 空の行、形が違う行（`"GET /"` のように HTTP の版が無いものなど）、月が `Jan`〜`Dec` のどれでもない行（`Foo`）。

8-1 のテストは4個（80行がすべて読めること、を含む）です。

#### 8-2 parseLine の time

`time` は、タイムゾーンを正しく扱った `Date` にします。

| ログの時刻 | `time.toISOString()` |
| --- | --- |
| `04/Nov/2026:09:03:15 +0900` | `'2026-11-04T00:03:15.000Z'` |
| `31/Dec/2026:23:59:59 -0500` | `'2027-01-01T04:59:59.000Z'` |

8-2 のテストは1個です。

#### 8-3〜8-5 summarize

| 関数 | 引数 | 戻り値 |
| --- | --- | --- |
| `summarize(entries, { top = 3 } = {})` | `entries`: `parseLine` の結果（`null` でないもの）の配列、`top`: `topPaths` の件数 | 下の項目を持つオブジェクト。`entries` は書き換えない |

| 段階 | 項目 | 型 | 第1部のログでの値 | 決まり |
| --- | --- | --- | --- | --- |
| 8-3 | `total` | 数 | `80` | 行の数 |
| 8-3 | `byStatusClass` | オブジェクト | `{ '2xx': 43, '3xx': 13, '4xx': 17, '5xx': 7 }` | ステータスの100の位 + `'xx'` ごとの数 |
| 8-3 | `byMethod` | オブジェクト | `{ GET: 67, POST: 12, DELETE: 1 }` | メソッドごとの数 |
| 8-3 | `byHour` | オブジェクト | `{ '09': 17, 10: 14, 11: 18, 12: 15, 13: 16 }` | `hour` ごとの数 |
| 8-3 | `uniqueIps` | 数 | `6` | IP アドレスの種類の数 |
| 8-3 | `bytesTotal` | 数 | `373903` | `bytes` の合計 |
| 8-4 | `topPaths` | 配列 | `[{ path: '/tasks', count: 18 }, { path: '/static/app.js', count: 12 }, { path: '/', count: 11 }]` | 回数の多い順に `top` 件。同じ回数なら `path` の文字コードの順（`'/a'` が `'/b'` より前） |
| 8-5 | `serverErrorRate` | 数 | `0.088` | 5xx の数 ÷ `total` を、小数第3位に丸める（7 ÷ 80 = 0.0875 → 0.088）。`total` が 0 なら `0` |
| 8-5 | `first`・`last` | `Date` | `2026-11-04T00:03:15.000Z`・`2026-11-04T04:56:47.000Z` | いちばん早い・遅い `time`。空なら `null` |

空の配列なら、`total` は `0`、`topPaths` は `[]`、ほかの数え上げは `{}`・`0` です。テストは 8-3 が1個、8-4 が2個、8-5 が3個です。

書く前は、11個のテストがすべて失敗します。

ヒント1（使うもの）:
- 8-1: 名前付きのグループ（10.4節）、`\S`（空白以外。10.2節）、`split('?')`、`Number`、`in`（オブジェクトにキーがあるか）。
- 8-2: `new Date('…+09:00')`・`padStart`（1.7節）。
- 8-3: `reduce` か `for...of` と `??`（問題2の `countByTag` と同じ形）、`new Set(…).size`（7.4節）。
- 8-4: `Object.entries`（7.4節）、`map`、`toSorted`（7.2節）、`slice(0, top)`。
- 8-5: `filter`、`Math.round`、`getTime`・`Math.min(...)`（1.7節）。

ヒント2（手順）:
1. 8-1: 1行全体に合う正規表現を、左から少しずつ作る。最初は `^(?<ip>\S+) \S+ \S+ \[` だけを REPL で試し、合ったら `(?<day>\d{2})\/(?<mon>[A-Z][a-z]{2})\/…` と足していく。月の略は `const MONTHS = { Jan: 0, Feb: 1, …, Dec: 11 }` の表にし、`!(m.groups.mon in MONTHS)` なら `null`。
2. 8-2: グループから `'2026-11-04T09:03:15+09:00'` の形の文字列を作って `new Date` に渡す。月は `MONTHS[mon] + 1` を `padStart(2, '0')`、タイムゾーンの `+0900` は `tz.slice(0, 3) + ':' + tz.slice(3)` で `+09:00` にする。
3. 8-3: 「キーを決める関数」を受け取って数えるオブジェクトを返す小さな関数 `countBy(keyFn)` を作ると、`byStatusClass`・`byMethod`・`byHour` を同じ形で書ける。ステータスの区分は `` `${Math.floor(status / 100)}xx` ``。
4. 8-4: `countBy((e) => e.path)` の結果を `Object.entries` で `[path, count]` の配列にし、`{ path, count }` に `map` して、`toSorted` で「`count` の大きい順、同じなら `path` の順」に並べ、`slice(0, top)`。文字列の大小は `a.path < b.path` で比べられます（`localeCompare` は使いません。文字コードの順ではないため）。
5. 8-5: `Math.round(x * 1000) / 1000` で小数第3位に丸める。`first`・`last` は、`time.getTime()` の配列の `Math.min(...)`・`Math.max(...)` を `new Date` に戻す。

ヒント3（骨組み）:

```js
const MONTHS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
const LINE = /^(?<ip>\S+) \S+ \S+ \[(?<day>\d{2})\/(?<mon>[A-Z][a-z]{2})\/(?<year>\d{4}):(?<hh>\d{2}):(?<mm>\d{2}):(?<ss>\d{2}) (?<tz>[+-]\d{4})\] "(?<method>[A-Z]+) (?<target>\S+) HTTP\/[\d.]+" (?<status>\d{3}) (?<bytes>/* ? */)$/;

export function parseLine(line) {
  const m = line.match(LINE);
  if (m === null || !(m.groups.mon in MONTHS)) return null;
  const g = m.groups;
  const month = String(MONTHS[g.mon] + 1).padStart(2, '0');
  const iso = `${g.year}-${month}-${g.day}T${g.hh}:${g.mm}:${g.ss}${/* ? */}`;
  return {
    ip: g.ip,
    time: new Date(iso),
    hour: g.hh,
    method: g.method,
    path: /* ? */,
    status: Number(g.status),
    bytes: /* ? */,
  };
}

export function summarize(entries, { top = 3 } = {}) {
  const countBy = (keyFn) => {
    const counts = {};
    for (const e of entries) {
      const k = keyFn(e);
      counts[k] = (counts[k] ?? 0) + 1;
    }
    return counts;
  };
  const topPaths = Object.entries(countBy((e) => e.path))
    .map(([path, count]) => ({ path, count }))
    .toSorted((a, b) => b.count - a.count || (a.path < b.path ? -1 : 1))
    .slice(0, top);
  const times = entries.map((e) => e.time.getTime());
  return {
    total: entries.length,
    byStatusClass: countBy((e) => /* ? */),
    // byMethod・byHour・uniqueIps・bytesTotal・serverErrorRate も同じように
    topPaths,
    first: entries.length === 0 ? null : new Date(Math.min(...times)),
    last: /* ? */,
  };
}
```

できたら、次の問いにも答えてください。

1. 結果を `console.log` すると、`byHour` のキーは `'10', '11', '12', '13', '09'` の順に表示されます。なぜ `'09'` だけが最後になるのか（本文7.4節の最後）。順番が大事な集計には、何を使えばよいか。
2. `for` 文で書いた場合と比べて、`reduce` で書く長所と短所を挙げる。

### 問題9 深い比較と、イミュータブルな更新

**目的**: 入れ子のオブジェクトを「中身で」比べる関数と、元を書き換えずに深い場所の値だけを変える関数を作ります。第8部の React の state の更新と同じ考え方です。

**作るもの**: [deep.mjs](deep.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `deepEqual(a, b)` | 関数 | 2つの値を、入れ子の中まで中身で比べる | する |
| `equal(a, b, seen)` | 関数 | `deepEqual` の中で、自分自身を呼んで入れ子をたどる関数。`seen` に比べている途中の組を覚え、循環していても止まらないようにする | しない |
| `setIn(obj, path, value)` | 関数 | `path` の場所の値だけを変えた、新しいオブジェクトを返す（元は書き換えない） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[deep.mjs](deep.mjs) の2つの関数を、9-1 から順に完成させてください。

| 関数 | 引数 | 戻り値 |
| --- | --- | --- |
| `deepEqual(a, b)` | 比べる2つの値（何でもよい） | 中身として等しければ `true`、違えば `false` |
| `setIn(obj, path, value)` | `obj`: 元のオブジェクト、`path`: キーの配列（文字列か数）、`value`: 入れる値 | `obj` の `path` の場所を `value` にした**新しい**オブジェクト。`obj` は変えない |

| 段階 | 扱うこと | 例 → 戻り値 | テスト |
| --- | --- | --- | --- |
| 9-1 | プリミティブ（`NaN` 同士、`0` と `-0` は等しい。型が違えば違う）。オブジェクトと配列（キーの順番は関係ない。キーの数と名前も同じ。配列は長さと順番も）。**プロトタイプ**が違えば違う（配列とオブジェクト、別のクラス） | `deepEqual({ a: 1, b: [1, 2] }, { b: [1, 2], a: 1 })` → `true`、`deepEqual({ a: 1 }, { a: 1, b: undefined })` → `false`、`deepEqual([], {})` → `false`、`deepEqual(1, '1')` → `false` | 4個 |
| 9-2 | `Date` は時刻、`RegExp` は `source`（`/` の中の文字列）と `flags`、`Map` はキーと値（値は `deepEqual` で）、`Set` は要素（要素は `has` で） | `deepEqual(new Date(0), new Date(1))` → `false`、`deepEqual(/a/g, /a/i)` → `false`、`deepEqual(new Set([1, 2, 3]), new Set([3, 2, 1]))` → `true` | 2個 |
| 9-3 | 自分自身を指すオブジェクト（循環）でも、止まらずに答える | `a.self = a`、`b.self = b`（中身は同じ）→ `true` | 1個 |
| 9-4 | `setIn` の基本: 新しいオブジェクトを返し、通り道のオブジェクト・配列だけを作り直す（配列は配列のまま）。それ以外は**同じものを使い回す**。`path` が空なら `value` を返す | 下の表 | 4個 |
| 9-5 | `setIn` で、値が変わらないなら `obj` をそのまま返す。途中が無ければ作る（次のキーが数なら配列、そうでなければオブジェクト） | `setIn(state, ['user', 'name'], 'alice')` → `state` そのもの、`setIn({}, ['a', 0, 'c'], 1)` → `{ a: [{ c: 1 }] }` | 2個 |

`setIn` の例（`state = { user: { name: 'alice', settings: { theme: 'light' } }, tasks: [...] }`）:

| 呼び出し | 結果 |
| --- | --- |
| `const next = setIn(state, ['user', 'settings', 'theme'], 'dark')` | `next.user.settings.theme` は `'dark'`、`state` は変わらない |
| `next === state`・`next.user === state.user`・`next.user.settings === state.user.settings` | どれも `false`（通り道は作り直す） |
| `next.tasks === state.tasks` | `true`（通り道でないものは同じもの） |

考えなくてよいこと: シンボルのキー、`Set` の中のオブジェクトを中身で比べること、ゲッターや `#private`。

書く前は、13個のテストがすべて失敗します。

ヒント1（使うもの）:
- 9-1: `Number.isNaN`（1.3・1.4節）、`typeof`（1.2節）、`Object.getPrototypeOf`（5.1節）、`Object.keys`・`Object.hasOwn`、`every`（7.1節）、自分自身を呼ぶ（再帰）。
- 9-2: `instanceof`（5.1節）、`getTime`（1.7節）、`Map` の `size`・`has`・`get`・`for...of`、`Set` の `has`（7.4節）。
- 9-3: 「比べている途中の組」を覚える `Map`（7.4節）。
- 9-4・9-5: 分割代入 `[key, ...rest]`（6.1節）、スプレッドの浅いコピー（6.2・8.2節）、`Array.isArray`、`Object.is`（1.4節）、`?.`・`??`（6.3節）。

ヒント2（手順）:
1. 9-1: `a === b` か、両方 `NaN` なら `true`。どちらかがオブジェクトでない（`typeof` が `'object'` でない、か `null`）なら `false`。プロトタイプが違えば `false`。最後に、`Object.keys` の数が同じで、`a` のすべてのキーについて `b` も同じキーを持ち、値が `deepEqual` なら `true`。配列も、キーが `'0'`・`'1'`… のオブジェクトとして同じ処理で比べられます。
2. 9-2: プロトタイプの比較の後、キーの比較の前に、`a instanceof Date` なら時刻を、`RegExp` なら `source` と `flags` を比べて、すぐ `return`。`Map`・`Set` は `size` を比べてから、1つずつ確かめる。
3. 9-3: 本体を `equal(a, b, seen)` という別の関数にし、`deepEqual` は `equal(a, b, new Map())` を呼ぶだけにする。オブジェクトの比較を始めるときに `seen.get(a) === b` なら `true` を返し（今比べている途中の組なので、違いがあれば別の所で見つかる）、そうでなければ `seen.set(a, b)` してから比べる。
4. 9-4: `path` が空なら `value` を返す。そうでなければ `[key, ...rest] = path` に分け、子の新しい値 `nextChild` を `setIn(obj[key], rest, value)` で作り（`rest` が空なら `value`）、`obj` を浅くコピーして（配列なら `[...obj]`、そうでなければ `{ ...obj }`）、`copy[key] = nextChild` にして返す。
5. 9-5: `obj[key]` が無いときは、`rest[0]` が数なら `[]`、そうでなければ `{}` を子にする。コピーする前に `Object.is(obj[key], nextChild)` なら、何も変わらないので `obj` を返す。

ヒント3（骨組み）:

```js
export function deepEqual(a, b) {
  return equal(a, b, new Map());
}

function equal(a, b, seen) {
  if (a === b || (Number.isNaN(a) && Number.isNaN(b))) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Object.getPrototypeOf(a) !== /* ? */) return false;
  if (seen.get(a) === b) return true; // 9-3
  seen.set(a, b);
  if (a instanceof Date) return /* ? */;
  // RegExp・Map・Set も同じように（9-2）
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((key) => Object.hasOwn(b, key) && equal(/* ? */, /* ? */, seen));
}

export function setIn(obj, path, value) {
  if (path.length === 0) return value;
  const [key, ...rest] = path;
  const current = obj?.[key];
  const child = current ?? (typeof rest[0] === 'number' ? [] : {}); // 9-5
  const nextChild = rest.length === 0 ? value : setIn(/* ? */, /* ? */, value);
  if (obj != null && Object.is(current, nextChild) && Object.hasOwn(obj, key)) return obj; // 9-5
  const base = obj ?? (typeof key === 'number' ? [] : {});
  const copy = Array.isArray(base) ? /* ? */ : /* ? */;
  copy[key] = nextChild;
  return copy;
}
```

できたら、次の問いにも答えてください。

1. `setIn` で「それ以外は同じものを使い回す」と、何がうれしいのか（ヒント: 何が変わったかを `===` だけで調べられる。第8部の React）。
2. Node.js の `assert.deepStrictEqual` と、あなたの `deepEqual` の違いを1つ調べる（ヒント: `0` と `-0`）。

---

## 発展

### 問題10 関数を返す関数（once・memoize・debounce・pipe）

**目的**: 「関数を受け取って、新しい関数を返す」関数を4つ作ります。クロージャで状態を持つ書き方を、実際によく使う道具で練習します。

**作るもの**: [functions.mjs](functions.mjs) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `once(fn)` | 関数 | 1回目だけ `fn` を呼び、2回目からは1回目の結果を返す関数を返す | する |
| `memoize(fn, { key = (...args) => JSON.stringify(args), maxSize = Infinity } = {})` | 関数 | 同じ引数の結果を覚えて使い回す関数を返す | する |
| `debounce(fn, ms)` | 関数 | 呼ばれ続けている間は待ち、`ms` だけ呼ばれなくなったら1回だけ `fn` を呼ぶ関数を返す | する |
| `pipe(...fns)` | 関数 | 関数を左から順につないだ1つの関数を返す | する |

[functions.mjs](functions.mjs) の4つの関数を、10-1 から順に完成させてください。どれも「関数を受け取って、新しい関数を返す」関数で、クロージャで状態を持ちます。本文3.5節の `countCalls` と同じ形です。

| 段階 | 関数 | 返す関数がすること | テスト |
| --- | --- | --- | --- |
| 10-1 | `once(fn)` | 1回目だけ `fn` を呼び、その結果を返す。2回目からは `fn` を呼ばず、1回目の結果を返す | 4個 |
| 10-2 | `memoize(fn, { key, maxSize })` | 引数ごとに結果を覚え、同じ引数なら `fn` を呼ばずに覚えた結果を返す | 6個 |
| 10-3 | （`memoize` の続き） | 覚えた数が `maxSize` を超えたら、いちばん長く使われていないものを捨てる | 1個 |
| 10-4 | `debounce(fn, ms)` | 続けて呼ばれたとき、最後の呼び出しから `ms` ミリ秒たってから、最後の引数で1回だけ `fn` を呼ぶ | 2個 |
| 10-5 | （`debounce` の続き） | 返す関数に `cancel()`（待っている呼び出しを取り消す）と `flush()`（待っている呼び出しを今すぐ実行する。待っていなければ何もしない）を付ける | 2個 |
| 10-6 | `pipe(...fns)` | 関数を左から順に通した結果を返す | 4個 |

細かい決まり:

| 関数 | 決まり |
| --- | --- |
| `once` | `this` と引数は、そのまま `fn` に渡す。`fn` が例外を投げたら結果を覚えず、次の呼び出しでもう一度 `fn` を呼ぶ。`fn` が `undefined` を返しても、2回目は呼ばない |
| `memoize` | キーは、既定では `JSON.stringify(args)`（すべての引数の配列を文字列にしたもの。`1` と `'1'` は `'[1]'` と `'["1"]'` で区別される）。`key` の関数を渡すと、`key(...args)` の戻り値をキーにする。`maxSize` の既定は `Infinity`（無制限）。`fn` が例外を投げたら覚えない。返す関数に `clear()`（覚えたものを全部消す）を付ける。`this` はそのまま `fn` に渡す |
| `debounce` | `this` はそのまま渡す（最後の呼び出しの `this`） |
| `pipe` | 最初の関数にはすべての引数を、2つ目からは前の関数の戻り値を1つ渡す。関数が1つも無ければ、最初の引数をそのまま返す関数を返す。関数でないものが混ざっていたら、**`pipe` を呼んだとき**に `TypeError` を投げる（メッセージは `pipe には関数を渡してください: 値`） |

例:

| コード | 結果 |
| --- | --- |
| `const init = once(() => { console.log('準備'); return 42; }); init(); init()` | `準備` は1回だけ表示。戻り値はどちらも `42` |
| `const sq = memoize((n) => n * n); sq(3); sq(3)` | `fn` は1回だけ呼ばれる |
| `const save = debounce((t) => console.log(t), 300); save('あ'); save('あい')` | 300ms 後に `あい` が1回だけ表示 |
| `pipe((s) => s.trim(), (s) => s.toUpperCase())('  hi ')` | `'HI'` |
| `pipe(1)` | `TypeError: pipe には関数を渡してください: 1` |

考えなくてよいこと: `memoize` で `JSON.stringify` できない引数（関数や循環するオブジェクト）、`debounce` が返す値（`undefined` でよい）、`async` の関数。

`debounce` のテストは、本当には待たずに、テストの道具（`t.mock.timers`）で時間を進めます。`setTimeout`・`clearTimeout` をそのまま使えば、自然に動きます。

書く前は、19個のテストがすべて失敗します。

ヒント1（使うもの）:
- 10-1・10-2: `function wrapped(...args)` と `fn.apply(this, args)`、関数にプロパティを付ける（3.5節）。返す関数を**アロー関数にしない**（4.2節。`this` を受け取れないため）。`Map`（7.4節）。
- 10-3: 「消して入れ直すと後ろに移る」「先頭のキーは `map.keys().next().value`」（7.4節）。
- 10-4・10-5: `setTimeout`・`clearTimeout`（3.5節）。
- 10-6: 残りの引数 `...fns`、`typeof f !== 'function'`、`reduce`（7.1節）。

ヒント2（手順）:
1. 10-1: 「もう呼んだか」を `let done = false`、結果を `let result` で覚える。`done` を結果と別に持つのは、結果が `undefined` のこともあるからです。`fn.apply(this, args)` の**後で** `done = true` にすると、例外のときは `done` が `false` のまま残ります。
2. 10-2: `const cache = new Map()`。`const k = key(...args)` を作り、`cache.has(k)` なら `cache.get(k)` を返す。無ければ `fn.apply(this, args)` を呼び、`cache.set(k, 結果)` してから返す。`memoized.clear = () => cache.clear()` を付ける。
3. 10-3: 覚えていた結果を返すときに、`delete` して `set` し直して後ろへ移す。新しく `set` した後で `cache.size > maxSize` なら、先頭のキーを `delete` する。
4. 10-4: `let timer = null` と、最後の呼び出しの `this` と引数を `let pending = null` に覚える。返す関数では、`pending` を更新し、`clearTimeout(timer)` で前の予約を取り消し、`timer = setTimeout(run, ms)` で予約し直す。`run` は `pending` の `this` と引数で `fn` を呼ぶ。
5. 10-5: `cancel` は `clearTimeout` して `pending = null`。`flush` は、`pending` が無ければ何もしない。あれば `clearTimeout` してから `run()`。
6. 10-6: 最初に `for...of` で全部が関数か確かめる。関数が無ければ `(x) => x` を返す。あれば `[first, ...rest] = fns` に分け、`(...args) => rest.reduce((value, f) => f(value), first(...args))` を返す。

ヒント3（骨組み）:

```js
export function once(fn) {
  let done = false;
  let result;
  return function (...args) {
    if (!done) {
      result = /* ? */;
      done = true;
    }
    return result;
  };
}

export function memoize(fn, { key = (...args) => JSON.stringify(args), maxSize = Infinity } = {}) {
  const cache = new Map();
  function memoized(...args) {
    const k = key(...args);
    if (cache.has(k)) {
      const value = cache.get(k);
      cache.delete(k);
      cache.set(k, value); // 10-3: 後ろへ移す
      return value;
    }
    const value = /* ? */;
    cache.set(k, value);
    if (cache.size > maxSize) cache.delete(/* ? */); // 10-3
    return value;
  }
  memoized.clear = /* ? */;
  return memoized;
}

export function debounce(fn, ms) {
  let timer = null;
  let pending = null; // { thisArg, args }
  function run() {
    const { thisArg, args } = pending;
    pending = null;
    timer = null;
    fn.apply(thisArg, args);
  }
  function debounced(...args) {
    pending = { thisArg: this, args };
    clearTimeout(timer);
    timer = /* ? */;
  }
  debounced.cancel = () => { /* ? */ };
  debounced.flush = () => { /* ? */ };
  return debounced;
}
```

できたら、次の問いにも答えてください。

1. `once` と `memoize` の中で、返す関数をアロー関数ではなく `function` で書く必要があるのはなぜか。
2. 既定のキーを `args[0]` にすると、どんな問題が起きるか。`JSON.stringify(args)` でも区別できない引数の例を1つ挙げる。

### 問題11 LRU キャッシュのクラスを作る

**目的**: 決まった数までしか覚えないキャッシュ（LRU）を、クラスと Map で作ります。第6部のキャッシュ、第12部の CDN の「何を捨てるか」の考え方の元になります。

**作るもの**: [lru.mjs](lru.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `class LRUCache` | クラス | `get`・`set` などのメソッドを持つ、LRU キャッシュのクラス（メソッドは問題の表のとおり） | する |

**LRU キャッシュ**（Least Recently Used）は、決まった数までしか覚えず、いっぱいになったら「いちばん長く使われていないもの」から捨てるキャッシュです。データベースの結果や、計算に時間がかかるものを覚えておくのに使います（第6部 第34章のキャッシュの考え方につながります）。[lru.mjs](lru.mjs) に `LRUCache` クラスを、11-1 から順に作ってください。

| 段階 | 書くもの | テスト |
| --- | --- | --- |
| 11-1 | `constructor`・`get`・`set`・`has`・`delete`・`clear`・`size`。中身は `#` のフィールドの `Map` に入れる | 7個 |
| 11-2 | 「使ったこと」を順番に反映し、容量を超えたらいちばん長く使われていないものを捨てる。`peek` | 3個 |
| 11-3 | 捨てたときに `onEvict` を呼ぶ | 1個 |
| 11-4 | `for...of` と `keys()` で、最近使った順に取り出す | 1個 |

| メンバー | 引数 | 戻り値 | 「使ったこと」にするか |
| --- | --- | --- | --- |
| `new LRUCache(capacity, { onEvict } = {})` | `capacity`: 1以上の整数か `Infinity`。`onEvict(key, value)`: 捨てたときに呼ぶ関数（省略できる） | — | — |
| `get(key)` | キー | 値（無ければ `undefined`） | する |
| `peek(key)` | キー | 値（無ければ `undefined`） | しない |
| `has(key)` | キー | `true` / `false`（値が `undefined` でも、入れたなら `true`） | しない |
| `set(key, value)` | キーと値 | `this`（`c.set('a', 1).set('b', 2)` とつなげられる） | する |
| `delete(key)` | キー | 消したら `true`、無ければ `false` | — |
| `clear()` | なし | なし | — |
| `size` | （ゲッター） | 入っている数 | — |
| `[Symbol.iterator]()` | なし | `[キー, 値]` を最近使った順に出すイテレータ | しない |
| `keys()` | なし | キーを最近使った順に出すイテレータ | しない |

エラー: `capacity` が1以上の整数でも `Infinity` でもないとき（`0`・`-1`・`1.5`・`NaN`・`'2'`・`undefined`）は、`RangeError` を投げる。メッセージは `容量は1以上の整数にしてください: 値`。

`onEvict` は、容量を超えて捨てたときだけ呼びます。`delete`・`clear`・既にあるキーへの `set`（上書き）では呼びません。

例（容量2）:

| 操作 | 中身（古い → 新しい） | 捨てたもの |
| --- | --- | --- |
| `set('a', 1)` → `set('b', 2)` | `a, b` | |
| `get('a')` | `b, a` | |
| `set('c', 3)` | `a, c` | `b`（`onEvict('b', 2)`） |
| `peek('a')` | `a, c`（変わらない） | |
| `[...c]` | | `[['c', 3], ['a', 1]]`（新しい順） |

考えなくてよいこと: `capacity` を後から変えること、値の大きさで数えること。

書く前は、12個のテストがすべて失敗します。

ヒント1（使うもの）:
- 11-1: クラス・`#` のフィールド・ゲッター（5.2節）、`Map`（7.4節）、`Number.isInteger`、`throw new RangeError(...)`（9.1節）。
- 11-2: 「消して入れ直すと後ろに移る」「先頭は `map.keys().next().value`」（7.4節）。
- 11-4: `*[Symbol.iterator]()` と `yield*`、`*keys()`（5.4節）、`toReversed`（7.1節）。

ヒント2（手順）:
1. 11-1: `#map = new Map()`・`#capacity`・`#onEvict` のフィールドを作る。`constructor` で `capacity` を確かめる（`Number.isInteger(capacity) || capacity === Infinity` で、かつ `capacity >= 1`）。`get`・`set`・`has`・`delete`・`clear`・`size` は、`#map` の同じ名前のものを呼ぶだけで、まず 11-1 のテストを通す。
2. 11-2: 「使った」ときに後ろへ移す、`#touch(key, value)`（`delete` してから `set`）を作り、`get`（キーがあるときだけ）と `set` で使う。`set` の後で `#map.size > #capacity` なら、先頭のキーを消す。Map の先頭が「いちばん長く使われていないもの」、最後尾が「最近使ったもの」になります。`peek` は `#map.get` だけ。
3. 11-3: 先頭を消すときに、先頭の `[キー, 値]` を `this.#map.entries().next().value` で取り、消した後に `this.#onEvict(キー, 値)` を呼ぶ。
4. 11-4: `*[Symbol.iterator]()` で、`[...this.#map].toReversed()` を `yield*` する（最近使ったものが先）。`*keys()` は、`for (const [key] of this) yield key;`。

ヒント3（骨組み）:

```js
export class LRUCache {
  #map = new Map();
  #capacity;
  #onEvict;

  constructor(capacity, { onEvict = () => {} } = {}) {
    if (!(Number.isInteger(capacity) || capacity === Infinity) || capacity < 1) {
      throw new RangeError(/* ? */);
    }
    this.#capacity = capacity;
    this.#onEvict = onEvict;
  }

  get size() {
    return this.#map.size;
  }

  get(key) {
    if (!this.#map.has(key)) return undefined;
    const value = this.#map.get(key);
    this.#touch(key, value);
    return value;
  }

  set(key, value) {
    this.#touch(key, value);
    if (this.#map.size > this.#capacity) {
      const [oldestKey, oldestValue] = /* ? */;
      this.#map.delete(oldestKey);
      /* ? */
    }
    return this;
  }

  // has・peek・delete・clear・*[Symbol.iterator]・*keys を書く

  #touch(key, value) {
    /* ? */
  }
}
```

できたら、次の問いにも答えてください。`get` が「使ったことにする」ための処理の計算量は、キャッシュの大きさに比例するか。配列で同じものを作った場合と比べる。
