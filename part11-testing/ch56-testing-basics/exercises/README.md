# 第56章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part11/ch56-testing-basics/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | 書くもの | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- | --- |
| 1 | 基本 | テスト | スラッグを作る関数のテスト | [slug.ts](slug.ts)、[slug.test.ts](slug.test.ts) | 1〜3・9 |
| 2 | 基本 | コード | 「今」を引数で受け取る形に直す | [due-label.ts](due-label.ts)、[due-label.test.ts](due-label.test.ts) | 5 |
| 3 | 基本 | テスト | パスワードの決まりの境界を表で | [password-rules.ts](password-rules.ts)、[password-rules.test.ts](password-rules.test.ts) | 3 |
| 4 | 基本 | 答え | 考えて答える | [predict.md](predict.md) | 2・7〜9 |
| 5 | 応用 | テスト | 偽物の関数で、送った相手を確かめる | [digest.ts](digest.ts)、[digest.test.ts](digest.test.ts) | 6 |
| 6 | 応用 | テスト | タイマーを進めて確かめる | [debounce.ts](debounce.ts)、[debounce.test.ts](debounce.test.ts) | 5.3 |
| 7 | 応用 | テスト | カバレッジを 100% にする | [discount.ts](discount.ts)、[discount.test.ts](discount.test.ts) | 8 |
| 8 | 発展 | テスト | 回数の制限を、偽物の時計で確かめる | [limiter.ts](limiter.ts)、[limiter.test.ts](limiter.test.ts) | 5・9 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストを書く問題の確かめ方（1・3・5・6・8）

この章の問題の多くは、**コード（`○○.ts`）は正しく書けていて、テスト（`○○.test.ts`）を書く**問題です。`○○.ts` は書き換えないでください。

1. `○○.test.ts` の `// ここを書く` の所に、テストを書き足します
2. `node --test ○○.test.ts` で、自分のテストがすべて通ることを確かめます
3. 本文9節の道具で、[mutants/](mutants/) の「わざと壊した実装」をすべて見つけられるかを確かめます

```sh
$ node ../../tools/check-tests.ts slug.test.ts
[OK] 正しい実装（slug.ts）で、すべてのテストが通る
[NG] ミュータント1（小文字にしない）を見逃した（すべてのテストが通ってしまう）
…
7 個の確認が失敗しました
```

最後に「すべて成功しました」と出れば完成です。最初（ひな形のまま）は、問題1で7個、問題3で6個、問題5で4個、問題6で6個、問題8で6個の確認が失敗します。

- `[NG] 正しい実装で、通らないテストがあります` と出たら、テストの期待する値が、問題文の決まりと違っています
- ミュータントの中身は [mutants/](mutants/) で読めます。ただし、**先に読まずに**、問題文の決まりからテストを考えてください。どれかを見逃したときに、そのミュータントを読んで「どんな入力なら結果が変わるか」を考えます
- 模範解答のテストは `node ../../tools/check-tests.ts ../solutions/slug.test.ts` で確かめられます

コードを書く問題（2）は、第10部までと同じく `node --test due-label.test.ts` ですべて通れば完成です。模範解答は `MODULE=../solutions/due-label.ts node --test due-label.test.ts` で試せます。[typecheck.ts](typecheck.ts) は、テストの中から tsc を動かす部品です（第7部と同じ）。

---

## 基本

### 問題1 スラッグを作る関数のテスト

**目的**: 決まりを1つずつ、例で確かめるテストを書きます。関数は完成しているので、書くのはテストだけです。正しい実装で通り、まちがった実装（ミュータント）で落ちれば完成です。

**作るもの**: [slug.test.ts](slug.test.ts) の `test(…)`（決まりごとに1つ以上）

[slug.ts](slug.ts) の `toSlug(title)` は、タスクの題名から URL の一部に使う文字列（**スラッグ**）を作ります。決まりは次のとおりです。[slug.test.ts](slug.test.ts) に、決まりを1つずつ確かめるテストを書いてください。

| 決まり | 例 |
| --- | --- |
| 全角の英数字は半角にする | `ＡＢＣ１２３` → `abc123` |
| 大文字は小文字にする | `Buy Milk` → `buy-milk` |
| 空白と `_` は `-` にする | `buy_milk` → `buy-milk` |
| 英小文字・数字・`-` のほかは消す | `牛乳 (milk)!` → `milk` |
| `-` が続いたら1つにする | |
| 最初と最後の `-` は消す | |
| 長くても 50 文字まで。切ったところが `-` なら、それも消す | |
| 使える文字が残らなければ `null` | `牛乳` → `null` |

```sh
$ node --test slug.test.ts
$ node ../../tools/check-tests.ts slug.test.ts
```

- 最初（ひな形のまま）は、7 個の確認が失敗します。全部見つけると「すべて成功しました」と出ます。

ヒント1（使うもの）: 本文1.1節の `test` と `assert.equal`、本文2節の表、本文9節の `check-tests.ts` の読み方、`'a'.repeat(60)`（同じ文字を 60 個並べる）。

ヒント2（手順）:

1. 決まりの表の1行ごとに、`test` を1つ書く。名前は決まりの文にする（`'大文字は小文字にする'` など）。
2. 例の列が空の行は、自分で入力を作る。`-` が続く入力は `'a  b'`（空白2つ）や `'a - b'`、最初と最後の `-` は `' a '` や `'(a)'`。
3. 50 文字の決まりは2つ確かめる: `'a'.repeat(60)` が `'a'.repeat(50)` になること、50 文字目のすぐ後ろで切ると `-` が最後に来る入力（`'a'.repeat(49) + ' b'`）で、最後の `-` も消えて 49 文字になること。
4. `check-tests.ts` を動かし、`[NG]` が出たミュータントの名前から、どの決まりのテストが足りないかを考える。

ヒント3（骨組み）:

```ts
test('全角の英数字は半角にする', () => {
  assert.equal(toSlug('ＡＢＣ１２３'), /* ? */);
});
test('最初と最後の - は消す', () => {
  assert.equal(toSlug(/* ? */), 'a');
});
test('長くても 50 文字まで。切ったところが - なら、それも消す', () => {
  assert.equal(toSlug('a'.repeat(60)), 'a'.repeat(50));
  assert.equal(toSlug('a'.repeat(49) + ' b'), /* ? */);
});
```

### 問題2 「今」を引数で受け取る形に直す

**目的**: 中で「今」を読む関数を、「今」を引数で受け取る形に直します。テストで日付を決められるようになります。

**作るもの**: [due-label.ts](due-label.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `dueLabel(due: string \| null, now: Date): string` | 関数 | `now` の日を「今日」として、期限までの文を返す | する |

[due-label.ts](due-label.ts) の `dueLabel(due)` は、中で `new Date()` を読んでいるので、テストで「今日」を決められません。本文5.1節のように、**`dueLabel(due, now)` の形に直し**、決まりを次のように変えてください。日数は、本文と同じく日本時間（`Asia/Tokyo`）の日付で数えます。

| 期限まで | 返す文 |
| --- | --- |
| 期限なし（`null`） | `期限なし` |
| 過ぎている（N 日前） | `N 日過ぎ` |
| 0 日 | `今日まで` |
| 1 日 | `明日まで` |
| 2〜6 日 | `あと N 日` |
| 7 日以上 | `M月D日まで`（`12月17日まで`、`1月5日まで`。先頭の 0 は付けない） |

```sh
$ node --test due-label.test.ts
```

最初は 11 個のテストのうち 10 個が失敗します。

| 呼び方（`now` は `new Date('2026-12-10T00:00:00Z')` = 日本時間 12月10日 9時） | 戻り値 |
| --- | --- |
| `dueLabel(null, now)` | `'期限なし'` |
| `dueLabel('2026-12-08', now)` | `'2 日過ぎ'` |
| `dueLabel('2026-12-10', now)` | `'今日まで'` |
| `dueLabel('2026-12-11', now)` | `'明日まで'` |
| `dueLabel('2026-12-16', now)` | `'あと 6 日'` |
| `dueLabel('2026-12-17', now)` | `'12月17日まで'` |
| `dueLabel('2027-01-05', now)` | `'1月5日まで'` |

ヒント1（使うもの）: 本文5.1節の `daysUntil`（`Intl.DateTimeFormat('en-CA', { timeZone })` で日本時間の日付）、`split('-')`、`Number()`（`Number('05')` は `5`）。

ヒント2（手順）:

1. 引数に `now: Date` を足し、`new Date()` の代わりに `now` を使う。
2. 日数 `days` を出したら、上の表の上から順に `if` で返す（0 → 1 → 2〜6 → 7 以上、負の数）。
3. 7 日以上なら、`due.split('-')` で月と日を取り出し、`Number` で 0 を消してから `${月}月${日}日まで`。

ヒント3（骨組み）:

```ts
export function dueLabel(due: string | null, now: Date): string {
  if (due === null) return '期限なし';
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo' }).format(now);
  const days = (Date.parse(due) - Date.parse(today)) / DAY_MS;
  if (days < 0) return `${-days} 日過ぎ`;
  if (days === 0) return '今日まで';
  if (/* ? */) return '明日まで';
  if (days < 7) return /* ? */;
  const [, month = '', day = ''] = due.split('-');
  return `${Number(month)}月${/* ? */}日まで`;
}
```

### 問題3 パスワードの決まりの境界を表で

**目的**: パスワードの決まりの境界（11文字と12文字など）を、表で回すテストを書きます。

**作るもの**: [password-rules.test.ts](password-rules.test.ts) のテスト（表と、表で回す `for`）

[password-rules.ts](password-rules.ts) の `checkPassword(password, email)` は、問題の配列を返します（第10部 第51章 4節を小さくしたもの）。

| 問題 | 決まり |
| --- | --- |
| `too_short` | 12 文字より少ない。文字の数は、絵文字も1文字と数える（`[...password].length`） |
| `too_long` | 64 文字より多い |
| `contains_email` | メールアドレスの `@` より前（3文字以上のときだけ）を、大文字・小文字を区別せずに含む |
| `common` | よく使われるもの（`password1234`・`qwertyuiop12`・`123456789012`）と、大文字・小文字を区別せずに同じ |

[password-rules.test.ts](password-rules.test.ts) の表 `cases` に、行を足してください。境目の内側と外側を、どちらも入れます。

```sh
$ node ../../tools/check-tests.ts password-rules.test.ts
```

- 最初（ひな形のまま）は、6 個の確認が失敗します。

ヒント1（使うもの）: 本文3.1節の「境界を表にする」、`'a'.repeat(n)`、`[...文字列].length`（絵文字の 🍣 は `'🍣'.length` が 2 だが、`[...'🍣'].length` は 1）。

ヒント2（手順）:

1. 長さの境目を4行足す: 11 文字（`too_short`）・12 文字（`[]`）・64 文字（`[]`）・65 文字（`too_long`）。
2. 絵文字を混ぜた行を足す: `'🍣'.repeat(12)` は、`length` では 24 でも、決まりでは 12 文字なので `[]`。`'🍣'.repeat(11)` は `too_short`。
3. `contains_email`: `alice` を含む・`ALICE` を含む（大文字・小文字を区別しない）。
4. `common`: `password1234` と `PASSWORD1234`。
5. `@` より前が 3 文字の境目は、`EMAIL` と違うアドレスが要るので、表の外に `test` を足す（`'bob@example.com'` で `bob` を含むもの → `contains_email`、`'al@example.com'` で `al` を含むもの → `[]`）。

ヒント3（骨組み）:

```ts
const cases: [string, string, Problem[]][] = [
  ['ふつうのパスワード', 'correct horse battery', []],
  ['11 文字は短い', 'a'.repeat(11), ['too_short']],
  ['12 文字ならよい', /* ? */, []],
  ['絵文字は1文字と数える（12 個）', '🍣'.repeat(12), /* ? */],
  ['メールアドレスの名前を、大文字でも含む', 'xxxxALICExxxx', /* ? */],
  // …
];

test('@ より前が 3 文字なら調べる', () => {
  assert.deepEqual(checkPassword('xxxxbobxxxxx', 'bob@example.com'), /* ? */);
});
```

### 問題4 考えて答える

**目的**: テストの考え方を、言葉で説明します。

**作るもの**: predict.md の4つの答え

[predict.md](predict.md) の4つの問いに答えてください。

---

## 応用

### 問題5 偽物の関数で、送った相手を確かめる

**目的**: 偽物の関数（`t.mock.fn`）を渡して、だれに何を送ったかを確かめるテストを書きます。

**作るもの**: [digest.test.ts](digest.test.ts) のテストを書きます。模範解答は、偽物を作る補助の関数を1つ足しています。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `fakes(t: TestContext, tasksOf: Record<number, Task[]>, failFor: string[] = [])` | 関数 | 偽物の `listTasks`（人ごとのタスクを返す）と `send`（`failFor` の相手には失敗する）を作って返す。どのテストでも使うのでまとめる | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**確かめる関数の形**:

| 呼び方 | 返すもの |
| --- | --- |
| `await sendDigest(users, { now, listTasks, send })` | **Promise**（`await` すると、送れなかった人の id の配列） |
| `listTasks(userId)`（偽物を渡す） | **Promise**（`await` するとタスクの配列）。偽物は `t.mock.fn(async (userId: number) => …)` |
| `send(to, count)`（偽物を渡す） | **Promise**（`await` すると `undefined`）。`to` はメールアドレス、`count` は数えた数。失敗させる偽物は `async` の中で `throw` する |

**使うもの（思い出す）**（本文6.1節）: `send.mock.callCount()`（呼ばれた回数）、`send.mock.calls[0]?.arguments`（1回目の引数の配列。`['alice@example.com', 2]` と `assert.deepEqual` で比べる）。日付は「日本時間の今日」から数えるので、`now` は `new Date('2026-12-10T00:00:00Z')` のように決めて、期限を `'2026-12-13'`（3日後）・`'2026-12-14'`（4日後）のように置きます。


[digest.ts](digest.ts) の `sendDigest(users, { now, listTasks, send })` は、人ごとにタスクを読み、決まりに合うタスクの数を、その人に1通だけ知らせます。

- 数えるのは、終わっていない（`done` でない）、期限があり、期限まで **3日以内**のタスク。期限を**過ぎたものも数える**
- 数が 0 の人には送らない
- `send` が失敗した人がいても、残りの人には送る。失敗した人の id の配列を返す

[digest.test.ts](digest.test.ts) に、`t.mock.fn` で `listTasks` と `send` の偽物を作り、だれに・何回・どんな引数で送ったかを確かめるテストを書き足してください（本文6節）。

```sh
$ node ../../tools/check-tests.ts digest.test.ts
```

- 最初（ひな形のまま）は、4 個の確認が失敗します。

ヒント1（使うもの）: 本文6.1節の `t.mock.fn` と `send.mock.calls`、6.2節の失敗する偽物、本文5.1節の「今」を引数で渡す形。

ヒント2（手順）:

1. 「数える・数えない」の境目のテストを書く: 期限が今日から3日後（`2026-12-13`）は数える、4日後（`2026-12-14`）は数えない、過ぎたもの（`2026-12-01`）は数える、`done`・期限なし（`null`）は数えない。
2. 数が 0 の人には `send` を呼ばない（`callCount()` が 0）。
3. 2人分のタスクを `userId` ごとに返す偽物の `listTasks` を作り、`send` がそれぞれの人のアドレスと数で呼ばれることを確かめる。
4. alice への `send` だけ失敗させ、bob には送られ、戻り値が `[1]` になることを確かめる。

ヒント3（骨組み）:

```ts
test('失敗した人がいても、残りの人には送る', async (t) => {
  const byUser: Record<number, Task[]> = {
    1: [{ id: 1, status: 'todo', dueDate: '2026-12-11' }],
    2: [{ id: 2, status: 'todo', dueDate: '2026-12-12' }],
  };
  const listTasks = t.mock.fn(async (userId: number) => byUser[userId] ?? []);
  const send = t.mock.fn(async (to: string, _count: number) => {
    if (to === 'alice@example.com') throw new Error('つながらない');
  });

  const failed = await sendDigest([alice, bob], { now, listTasks, send });

  assert.deepEqual(failed, /* ? */);
  assert.deepEqual(send.mock.calls.map((c) => c.arguments[0]), /* ? */);
});
```

### 問題6 タイマーを進めて確かめる

**目的**: 偽物のタイマー（`t.mock.timers`）で時間を進め、`debounce` の動きを確かめるテストを書きます。

**作るもの**: [debounce.test.ts](debounce.test.ts) のテストを書きます。模範解答は、準備の補助の関数を1つ足しています。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `setup(t: TestContext)` | 関数 | 偽物のタイマーを始め、`save`（`t.mock.fn`）・`debounced`・`tick` を返す。どのテストでも使うのでまとめる | しない |
| `tick(ms: number)` | 関数 | `setup` の中で、`t.mock.timers.tick(ms)` を呼ぶ（短く書くため） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**確かめる関数の形**: `debounce(fn, ms)` も `debounced(…)`・`cancel()`・`flush()` も **Promise ではありません**（`setTimeout` を使うだけ）。テストは `async` でなくてかまいません。

**使うもの（思い出す）**（本文5.3節）: `t.mock.timers.enable({ apis: ['setTimeout'] })` で `setTimeout` を偽物にし、`t.mock.timers.tick(ms)` で時間を進めます（その間に時刻が来たタイマーが、その場で動く）。`save` は `t.mock.fn()`、呼ばれた回数は `save.mock.callCount()`、引数は `save.mock.calls[0]?.arguments`。


[debounce.ts](debounce.ts) の `debounce(fn, ms)` は、本文5.3節のものに2つのメソッドを足したものです。

| | すること |
| --- | --- |
| `debounced(…)` | 最後に呼ばれてから `ms` たったら、最後の引数で1回だけ `fn` を呼ぶ |
| `debounced.cancel()` | 待っている呼び出しを取り消す |
| `debounced.flush()` | 待っている呼び出しがあれば、待たずに今すぐ呼ぶ（その後、時間がたっても、もう一度は呼ばない）。無ければ何もしない |

[debounce.test.ts](debounce.test.ts) に、`t.mock.timers` で時間を進めて確かめるテストを書き足してください。

```sh
$ node ../../tools/check-tests.ts debounce.test.ts
```

- 最初（ひな形のまま）は、6 個の確認が失敗します。

ヒント1（使うもの）: 本文5.3節の `t.mock.timers.enable({ apis: ['setTimeout'] })` と `tick`、`t.mock.fn`、`mock.calls[0]?.arguments`、`import { type TestContext } from 'node:test'`。

ヒント2（手順）:

1. 準備をまとめる関数 `setup(t)` を作る（`enable`・`mock.fn`・`debounce(save, 300)` を返す）。
2. 境目: `tick(299)` で 0 回、もう `tick(1)` で 1 回。
3. 続けて呼ぶと、最後の引数で1回だけ（本文5.3節）。
4. `cancel()` の後、時間を進めても 0 回。
5. `flush()` で、待たずにすぐ1回、最後の引数で。その後 `tick(300)` しても 1 回のまま。待っているものが無いときの `flush()` は 0 回。

ヒント3（骨組み）:

```ts
import { test, type TestContext } from 'node:test';

function setup(t: TestContext) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const save = t.mock.fn((_text: string) => {});
  return { save, debounced: debounce(save, 300) };
}

test('flush は待たずに呼び、その後は呼ばない', (t) => {
  const { save, debounced } = setup(t);
  debounced('a');
  debounced.flush();
  assert.equal(save.mock.callCount(), /* ? */);
  t.mock.timers.tick(300);
  assert.equal(save.mock.callCount(), /* ? */);
});
```

### 問題7 カバレッジを 100% にする

**目的**: カバレッジの表を見て、まだ通っていない行と分かれ道のテストを足し、100% にします。

**作るもの**: [discount.test.ts](discount.test.ts) に足すテスト

[discount.ts](discount.ts) の `total(lines, coupon)` は、注文の合計をクーポンを使って計算します。[discount.test.ts](discount.test.ts) のテストは2つだけです。カバレッジの表を見ながら、行と分かれ道のカバレッジが **どちらも 100%** になるまで、テストを書き足してください。足すテストにも、必ず `assert` で正しい値を確かめる行を入れます（問題4の問3）。

```sh
$ node --test --experimental-test-coverage --test-coverage-include='**/discount.ts' \
    --test-coverage-lines=100 --test-coverage-branches=100 discount.test.ts
```

（`\` は「次の行に続く」という意味です。1行で打ってもかまいません。）

最初は、表の `uncovered lines` に 17-23 と出て、最後に次のように出ます。終了ステータスは 1 です。

```
ℹ Error: 70.83% line coverage does not meet threshold of 100%.
ℹ Error: 66.67% branch coverage does not meet threshold of 100%.
```

この2行が消え、終了ステータスが 0 になれば完成です。

**なぜ 17-23 が通っていないか**: 今の2つのテストは、クーポンなしと `HALF` だけなので、`OFF` で始まるときの行（17〜21 行目）と、最後の「知らないクーポン」の行（23 行目）を一度も通っていません。`quantity <= 0` の `throw` も、「はい」の道を通っていません。

ヒント1（使うもの）: 本文8.1節のカバレッジの表の読み方、本文2節の `assert.throws`（関数を呼ばずに渡す）、`RangeError`。

ヒント2（手順）:

1. `discount.ts` の `if` を上から見て、「はい」と「いいえ」の両方の道を書き出す。
2. まだ通っていない道ごとに `test` を足す: `OFF100`（701 - 100 = 601）、`OFF1000`（0 円より下にしない → 0）、`OFF`・`OFF-5`・`OFF1.5`（例外）、`COUPON`（例外）、`quantity: 0`（`RangeError`）。
3. 例外の道は `assert.throws(() => total(…), /知らないクーポン/)` のように確かめる。
4. カバレッジのコマンドで、2行の `Error` が消えたか見る。

ヒント3（骨組み）:

```ts
test('OFF で始まれば、その円だけ引く', () => {
  assert.equal(total(lines, 'OFF100'), /* ? */);
});
test('引きすぎても 0 円より下にはしない', () => {
  assert.equal(total(lines, 'OFF1000'), /* ? */);
});
test('OFF の後が正の整数でなければ例外', () => {
  for (const coupon of ['OFF', 'OFF-5', 'OFF1.5']) {
    assert.throws(() => total(lines, coupon), /* ? */);
  }
});
test('quantity が 0 以下なら RangeError', () => {
  assert.throws(() => total([{ price: 100, quantity: 0 }]), /* ? */);
});
```

---

## 発展

### 問題8 回数の制限を、偽物の時計で確かめる

**目的**: 「今」を返す関数を偽物の時計にして、回数の制限の窓が切り替わるところを確かめるテストを書きます。

**作るもの**: [limiter.test.ts](limiter.test.ts) のテストを書きます。模範解答は、準備の補助の関数を1つ足しています。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `setup(limit = 2)` | 関数 | 偽物の時計 `clock`（`clock.now` を書き換えて時間を進める）と、それを使う `limiter` を返す。どのテストでも使うのでまとめる | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**確かめる関数の形**: `createLimiter(…)` は `{ hit }` を返します。`hit(key)` は **Promise ではありません**（`{ allowed, remaining, retryAfterMs }` をそのまま返す）。結果は `assert.deepEqual(limiter.hit('a'), { allowed: true, remaining: 1, retryAfterMs: 0 })` のように比べます。


[limiter.ts](limiter.ts) の `createLimiter({ limit, windowMs, now })` は、第5部 第24章 5節の「固定の窓」の数え方を、関数だけにしたものです。`now` には「今」をミリ秒で返す関数を渡せます。

| `hit(key)` の決まり | |
| --- | --- |
| 窓 | 時刻を `windowMs` ごとに区切る（`windowMs` が 1000 なら、0〜999・1000〜1999 …）。窓が変わったら数え直す |
| 許す | その窓で、そのキーが `limit` 回目まで。`{ allowed: true, remaining: あと何回か, retryAfterMs: 0 }` |
| 断る | `{ allowed: false, remaining: 0, retryAfterMs: 次の窓が始まるまでのミリ秒 }`。断った呼び出しは数えない |
| キー | キーごとに別に数える |

[limiter.test.ts](limiter.test.ts) に、テストを書き足してください。「今」は、自分で書き換えられる偽物の時計で決めます。

```ts
const clock = { now: 0 };
const limiter = createLimiter({ limit: 2, windowMs: 1000, now: () => clock.now });
clock.now = 999; // 「今」を進める
```

```sh
$ node ../../tools/check-tests.ts limiter.test.ts
```

- 最初（ひな形のまま）は、6 個の確認が失敗します。

ヒント1（使うもの）: 本文5.1節の「今を外から渡す」、問題文の偽物の時計 `clock`、`assert.deepEqual`（3つの項目をまとめて確かめる）。

ヒント2（手順）:

1. `limit: 2, windowMs: 1000` で、1回目・2回目の `remaining`（1・0）と、3回目が断られること（`allowed: false`）を確かめる。
2. 窓の途中（`clock.now = 700`）で断られたときの `retryAfterMs` が 300 であること。
3. 窓の境目: `clock.now = 999` ではまだ断られ、`clock.now = 1000` では数え直して許されること。
4. 断った呼び出しは数えない: 3回目・4回目を断られた後、次の窓で2回許される。
5. キーごと: alice が使い切っても、bob は許される。

ヒント3（骨組み）:

```ts
test('窓の途中で断ると、次の窓までの時間を返す', () => {
  const clock = { now: 0 };
  const limiter = createLimiter({ limit: 2, windowMs: 1000, now: () => clock.now });
  limiter.hit('alice');
  limiter.hit('alice');
  clock.now = 700;
  assert.deepEqual(limiter.hit('alice'), { allowed: false, remaining: 0, retryAfterMs: /* ? */ });
});
test('窓が変わると数え直す', () => {
  // 999 ではまだ断られ、1000 では許される
});
```

