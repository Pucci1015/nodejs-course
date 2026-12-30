# 第34章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part06/ch34-redis/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | JSON・数・残りの秒数 | [kv.mjs](kv.mjs)、[kv.test.mjs](kv.test.mjs) | 1, 2 |
| 2 | 基本 | cache-aside の関数 | [cached.mjs](cached.mjs)、[cached.test.mjs](cached.test.mjs) | 3 |
| 3 | 基本 | 窓の中の回数を数える | [hit.mjs](hit.mjs)、[hit.test.mjs](hit.test.mjs) | 4 |
| 4 | 基本 | Redis に置くもの・置かないもの（調べる問題） | このページ | 0, 3, 6, 7 |
| 5 | 応用 | 使うたびに延びるセッション | [session-store.mjs](session-store.mjs)、[session-store.test.mjs](session-store.test.mjs) | 5 |
| 6 | 応用 | リポジトリにキャッシュをかぶせる | [cached-repo.mjs](cached-repo.mjs)、[cached-repo.test.mjs](cached-repo.test.mjs) | 3 |
| 7 | 応用 | Pub/Sub の部品 | [broadcaster.mjs](broadcaster.mjs)、[broadcaster.test.mjs](broadcaster.test.mjs) | 6 |
| 8 | 発展 | 回数の制限のミドルウェア（Redis 版） | [redis-rate-limit.mjs](redis-rate-limit.mjs)、[redis-rate-limit.test.mjs](redis-rate-limit.test.mjs) | 4.2, 5.2 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

- テストは Redis を使います。先に `docker compose up -d --wait` で動かしておきます。動いていないと、`Redis につながりません` というエラーになります。
- テストは、テストごとに、キーの頭に付ける文字列（`test:` で始まる。テストの中では `prefix`）を決め、関数にはその頭で始まるキーを渡します。テストが終わると、その頭で始まるキーを全部消します。本文で作ったキーには触りません（[redis-test.mjs](redis-test.mjs)。書き換えなくてよいファイルです）。
- テストが渡す `redis` は、本文2.1節の `createRedis()` が返すものと同じように使えます（`redis.get`・`redis.setEx`・`redis.multi()` …）。
- 問題4以外は、`○○.mjs` の「ここを書く」を埋め、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。最初は、どのテストもすべて失敗します（問題1 4個、2 5個、3 4個、5 5個、6 5個、7 4個、8 5個）。期限を確かめるテストは、1〜3 秒ほど待つので、少し時間がかかります。

---

## 基本

### 問題1 JSON・数・残りの秒数

**目的**: Redis に JSON・数・期限つきの値を置く関数を作ります。この章のほかの問題の部品です。

**作るもの**: [kv.mjs](kv.mjs) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `setJson(redis, key, value, ttlSec)` | 関数 | 値を JSON にして、期限つきで置く | する |
| `getJson(redis, key)` | 関数 | JSON を読んで値にする（無ければ `undefined`） | する |
| `countUp(redis, key)` | 関数 | 数を1増やして、増やした後の数を返す | する |
| `secondsLeft(redis, key)` | 関数 | 残りの秒数を返す（無ければ `null`、期限が無ければ `Infinity`） | する |

**関数の形**: 4つとも `async` で **Promise** を返します（`setJson` は `undefined`、ほかは上の表の値）。Redis につながらないときは Promise が失敗します（考えなくてよい）。

**使うもの（思い出す）**（本文1・2節の表）:

| 名前 | 何をするか |
| --- | --- |
| `await redis.set(key, 文字列)`・`await redis.setEx(key, 秒, 文字列)` | 置く・期限つきで置く |
| `await redis.get(key)` | 文字列。キーが無ければ `null`（`'null'` という文字列とは違う） |
| `await redis.incr(key)` | 1 増やし、増やした後の数（number）を返す。無ければ 0 から |
| `await redis.ttl(key)` | 残りの秒数。期限が無ければ `-1`、キーが無ければ `-2` |
| `JSON.stringify`・`JSON.parse` | 第11章 |


[kv.mjs](kv.mjs) に、4つの関数を書いてください（本文1・2節）。

| 関数 | 仕様 |
| --- | --- |
| `setJson(redis, key, value, ttlSec)` | `value` を JSON の文字列にして `key` に入れる。`ttlSec`（秒）が渡されたときだけ、期限を付ける |
| `getJson(redis, key)` | `key` の JSON を元の値に戻して返す。キーが無ければ **`undefined`**（`null` を入れたときと区別するため） |
| `countUp(redis, key)` | `key` の数を 1 増やし、増やした後の数を **number** で返す。無ければ `1` |
| `secondsLeft(redis, key)` | 消えるまでの秒数。期限が無ければ `Infinity`、キーが無ければ `null` |

| 呼び出し（続けて） | 戻り値 |
| --- | --- |
| `await setJson(redis, 'a', { id: 2 })` → `await getJson(redis, 'a')` | `{ id: 2 }` |
| `await setJson(redis, 'n', null, 30)` → `await getJson(redis, 'n')` | `null` |
| `await getJson(redis, 'zz')`（無いキー） | `undefined` |
| `await countUp(redis, 'c')` を2回 | `1`、`2`（number） |
| `await secondsLeft(redis, 'n')`・`'a'`・`'zz'` | `30`・`Infinity`・`null` |

```sh
$ node --test kv.test.mjs
ℹ pass 4
ℹ fail 0
```

ヒント1（使うもの）: 本文2.2節の node-redis の表（`set`・`setEx`・`get`・`incr`・`ttl`）と、1.1節の `TTL` の `-1`・`-2`。

ヒント2（手順）:

1. `setJson`: `ttlSec === undefined` なら `redis.set(key, JSON.stringify(value))`、そうでなければ `redis.setEx(key, ttlSec, …)` です。
2. `getJson`: `redis.get` が `null` ならキーが無いので `undefined` を返し、そうでなければ `JSON.parse` します（`null` を入れたときは `'null'` の文字列が返るので、区別できます）。
3. `countUp`: `redis.incr(key)` は、もう number で返ります。
4. `secondsLeft`: `redis.ttl` が `-2` なら `null`、`-1` なら `Infinity`、それ以外はその数です。

ヒント3（骨組み）:

```js
export async function getJson(redis, key) {
  const text = await redis.get(key);
  return text === null ? /* ? */ : JSON.parse(text);
}
export async function secondsLeft(redis, key) {
  const ttl = await redis.ttl(key);
  if (ttl === -2) return /* ? */;
  if (ttl === -1) return /* ? */;
  return ttl;
}
```

### 問題2 cache-aside の関数

**目的**: 「キャッシュにあればそれを、無ければ読んで入れる」（cache-aside）を、どんなものにも使える関数にします。

**作るもの**: [cached.mjs](cached.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `cached(redis, key, ttlSec, loader)` | 関数 | キャッシュにあればその値を、無ければ `loader()` の値を入れて返す | する |

**関数の形**: `cached(redis, key, ttlSec, loader)` は `async` で **Promise**（`await` すると値）を返します。`loader` は値か Promise を返す関数で、`await loader()` で値にします。`loader` の Promise が失敗したら、`cached` の Promise も同じエラーで失敗します（`try`/`catch` は要らない）。

**使うもの（思い出す）**: 問題1の `get`・`setEx` と `JSON`。「キャッシュがあるか」は `redis.get` の結果が `null` でないかで見ます（中身が `'0'`・`'null'` でも文字列なので、`if (hit)` ではなく `hit !== null`）。


本文3.1節の `listOpenTasks` を、どんなものにも使える関数にします。[cached.mjs](cached.mjs) の `cached(redis, key, ttlSec, loader)` を書いてください。

- `key` にキャッシュがあれば、それを（JSON から戻して）返します。`loader` は呼びません。
- 無ければ `await loader()` で値を作り、`ttlSec` 秒の期限付きで入れてから返します。
- `0`・`''`・`false`・`null` もキャッシュします（2回目は `loader` を呼びません）。
- `loader` が例外を投げたら、そのまま投げます。何もキャッシュしません。
- `loader` が `undefined` を返したら、キャッシュせずに `undefined` を返します。

```js
const tasks = await cached(redis, 'cache:tasks:open', 60, () => repo.list());
```

```sh
$ node --test cached.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文3.1節の cache-aside（`get` して無ければ作って `setEx`）、問題1の `getJson` の考え方。

ヒント2（手順）:

1. `redis.get(key)` が `null` でなければ、`JSON.parse` して返します。`null` をキャッシュしたときは `'null'` の文字列が入っているので、`null` は返りません。
2. 無ければ `const value = await loader();` で作ります。例外なら、そのまま外に出ます（`try` で囲まない）。
3. `value === undefined` なら、キャッシュせずに `undefined` を返します（`JSON.stringify(undefined)` は文字列ではなく `undefined` を返し、Redis に入れられません）。
4. `redis.setEx(key, ttlSec, JSON.stringify(value))` で入れてから、`value` を返します。

ヒント3（骨組み）:

```js
export async function cached(redis, key, ttlSec, loader) {
  const hit = await redis.get(key);
  if (hit !== null) return /* ? */;
  const value = await loader();
  if (value === undefined) return undefined;
  await redis.setEx(/* ? */);
  return value;
}
```

### 問題3 窓の中の回数を数える

**目的**: 決まった時間の窓の中の回数を数え、超えたかを返します。問題8の回数の制限の部品です。

**作るもの**: [hit.mjs](hit.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `hit(redis, key, { limit, windowSec })` | 関数 | 数を1増やし、`{ allowed, remaining, retryAfter }` を返す | する |

**関数の形**: `hit(redis, key, { limit, windowSec })` は `async` で **Promise**（`await` すると `{ allowed, remaining, retryAfter }`）を返します。

**使うもの（思い出す）**（本文4.2節）:

| 名前 | 何をするか |
| --- | --- |
| `await redis.multi().incr(key).expire(key, windowSec, 'NX').ttl(key).exec()` | 3つのコマンドを、ほかのものを間に入れずに続けて送り、結果を配列で返す（`[数, 付けたか, 残りの秒数]`。`const [count, , ttl] = …` で、2つ目を飛ばして受け取れる） |
| `expire(key, 秒, 'NX')` | 期限が無いときだけ付ける（来るたびに延ばさない。期限の無いキーが残っていても付く） |
| `Math.max(0, limit - count)` | 0 より下にしない（第11章） |


[hit.mjs](hit.mjs) の `hit(redis, key, { limit, windowSec })` を書いてください（本文4.2節）。`key` の数を 1 増やし、次のオブジェクトを返します。

| 項目 | 意味 |
| --- | --- |
| `allowed` | 窓の中で `limit` 回目までなら `true`、超えたら `false` |
| `remaining` | あと何回通せるか。`0` より下にはしない |
| `retryAfter` | 窓が終わるまでの秒数 |

- 窓は、その `key` の最初の1回から `windowSec` 秒です。来るたびに延ばしません。
- 同時に何回来ても、通すのはちょうど `limit` 回です。
- 前に期限を付けそこねて、期限の無いキーが残っていても、期限を付けます。

`limit: 3, windowSec: 10` で、続けて4回呼んだとき:

| 回 | 戻り値 |
| --- | --- |
| 1 | `{ allowed: true, remaining: 2, retryAfter: 10 }` |
| 2 | `{ allowed: true, remaining: 1, retryAfter: 10 }` |
| 3 | `{ allowed: true, remaining: 0, retryAfter: 10 }` |
| 4 | `{ allowed: false, remaining: 0, retryAfter: 10 }` |

```sh
$ node --test hit.test.mjs
ℹ pass 4
ℹ fail 0
```

ヒント1（使うもの）: 本文4.2節の `rate-limit-try.mjs` の `hit`（`multi()`・`incr`・`expire(…, 'NX')`・`ttl`・`exec()`）。

ヒント2（手順）:

1. `redis.multi().incr(key).expire(key, windowSec, 'NX').ttl(key).exec()` の結果を、`const [count, , ttl] = …` で受け取ります。
2. `'NX'` は「期限がまだ無いときだけ付ける」なので、来るたびに窓が延びず、期限の無いキーが残っていても、ここで付きます。
3. `allowed` は `count <= limit`、`remaining` は `Math.max(0, limit - count)`、`retryAfter` は `ttl` です。
4. `INCR` は Redis の中で1つずつ順に動くので、同時に何回来ても、`count` は 1, 2, 3, … と重ならず、通すのはちょうど `limit` 回です。

ヒント3（骨組み）:

```js
export async function hit(redis, key, { limit, windowSec }) {
  const [count, , ttl] = await redis.multi()
    .incr(key)
    .expire(/* ? */)
    .ttl(key)
    .exec();
  return { allowed: /* ? */, remaining: /* ? */, retryAfter: ttl };
}
```

### 問題4 Redis に置くもの・置かないもの（調べる問題）

**目的**: Redis に置くとよいもの・置いてはいけないものを考えます。

**作るもの**: 問いの答え（文章）

次の問いに、文章で答えてください（本文0・3・6・7節）。

1. 次のうち、Redis だけに置いてよいものはどれですか。それぞれ理由も書いてください。
   - A. タスクの一覧 API の結果（60 秒のキャッシュ）
   - B. ユーザーのパスワードのハッシュ
   - C. ログインを試した回数（1分ごと）
   - D. 注文の記録
   - E. ログインのセッション
2. 本文3.1節のキャッシュで、タスクの題名を変えたのに、キャッシュを消し忘れました。利用者には何が見えますか。それは、いつ直りますか。期限を付けていなかったら、どうなりますか。
3. 「ユーザーごとのタスクの一覧」を、キー `cache:tasks` 1つにキャッシュしてしまいました。何が起きますか。キーをどうすればよいでしょうか。
4. 本文6節の Pub/Sub で、「タスクができたらメールを送る」を作りました。メールを送るプロセスを、更新のために 30 秒止めている間にできたタスクのメールは、どうなりますか。どんな仕組みを使うべきでしょうか（本文6.2節）。
5. `docker compose exec redis redis-cli` で、`KEYS *` を打つと、キーが全部表示されます。本番の Redis で、このコマンドを使ってはいけないのはなぜですか。代わりに何を使いますか。
6. 本文5.2節のサーバで、Redis が止まると、ログインしている人はどうなりますか。回数の制限はどうなりますか。

ヒント1（使うもの）: 本文0節（Redis はメモリに置く）、3.2節の「キャッシュの決まり」、5.2節（セッションと回数の制限）、6.2節の「Pub/Sub の決まり」、1.2節の `KEYS` と `SCAN`、7節の注意。

ヒント2（手順）:

1. 問い1は、「Redis が消えたら困るか」「データベースから作り直せるか」で分けます。
2. 問い2は、キャッシュの期限が来るまで何が返るかを考えます。期限が無ければ、いつ直るかを考えます。
3. 問い3は、alice と bob が同じキーを読むと何が起きるかを考え、キーに何を入れるかを 3.2節の表で探します。
4. 問い4は、「知らせは、その瞬間に待っている人にだけ届く」ことから考えます。
5. 問い5は、Redis がコマンドを1つずつ順に動かすことから考えます。
6. 問い6は、セッションも回数もどこに置いてあるかを考えます（問題8の「Redis が使えないときは通す」も参考に）。

ヒント3（骨組み）:

```text
1. A: /* ? */  B: /* ? */  C: /* ? */  D: /* ? */  E: /* ? */（理由をそれぞれ）
2. 見えるもの: /* ? */  直る時: /* ? */  期限が無いと: /* ? */
3. 起きること: /* ? */  キー: cache:tasks:/* ? */
4. メール: /* ? */  使うべき仕組み: /* ? */
5. 理由: /* ? */  代わり: /* ? */
6. ログイン: /* ? */  回数の制限: /* ? */
```

---

## 応用

### 問題5 使うたびに延びるセッション

**目的**: セッションを Redis に置き、使うたびに期限を延ばし、保存と ID の取り替えもできるようにします。第10部のログインのセッションの考え方です。

**作るもの**: [session-store.mjs](session-store.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createSessionStore(redis, { ttlSec = 1800, prefix = 'sess:' } = {})` | 関数 | `create`・`get`・`save`・`regenerate` などのメソッドを持つセッションの保存場所を返す（メソッドは問題の表のとおり） | する |

**関数の形**: `createSessionStore(redis, options)` はオブジェクトを返します（Promise ではない）。メソッドはどれも `async` で **Promise** を返します（`create` は ID の文字列、`get` は中身か `null`、`save` は `true`・`false`、`destroy` は `undefined`、`regenerate` は新しい ID か `null`）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `crypto.randomBytes(32).toString('base64url')` | 第22章（本文5.1節。`import crypto from 'node:crypto'`） | 43 文字の推測できない ID |
| `typeof id === 'string' && id !== ''` | 第11章 | ID の形を先に確かめる（変なら Redis に何も送らない） |
| `await redis.multi().get(k).expire(k, ttlSec).exec()` | 問題3 | 読むのと延ばすのを続けて。`expire` は無いキーを作らない |
| `await redis.set(k, 文字列, { condition: 'XX', expiration: { type: 'EX', value: ttlSec } })` | （新しい書き方） | **あるときだけ**置き換え、期限も付け直す。置いたら `'OK'`、無ければ `null` を返す（先に `redis.exists(k)` で調べてから `setEx` してもよい） |
| `await redis.del(k)` | 本文1節 | 消す |
| `this.get(id)`・`this.create(data)`・`this.destroy(id)` | 第11章 4節 | 同じオブジェクトのほかのメソッドを呼ぶ（`regenerate` は、この3つを順に呼べば書ける） |


本文5.1節の `createSessionStore` は、作ってから 30 分で必ず切れます。使っている間は切れないように、使うたびに期限を延ばし、さらに `save` と `regenerate` を足してください（[session-store.mjs](session-store.mjs)）。

| メソッド | 仕様 |
| --- | --- |
| `create(data)` | 本文と同じ。推測できない ID（43 文字）を返す。キーは `prefix + ID`、期限は `ttlSec` 秒 |
| `get(id)` | 中身を返す。無い・期限切れ・ID が空や文字列でないなら `null`。**あったら、期限を `ttlSec` 秒に戻す**。無い ID のキーを作らない |
| `save(id, data)` | セッションがあれば、中身を `data` に置き換え、期限を `ttlSec` 秒に戻して `true`。**無ければ作らずに `false`** |
| `destroy(id)` | 消す。ID が変でも例外にしない |
| `regenerate(id)` | 中身はそのままで、新しい ID に移し、新しい ID を返す。古い ID は使えなくなる。無ければ `null`（第22章 6.2節の、ログインしたら ID を作り直す） |

段階: `--test-name-pattern='^create'` → `'^(get|期限)'` → `'^save'` → `'^regenerate'`（どれも、前の段階ができていれば通ります）。

```sh
$ node --test session-store.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文5.1節の `createSessionStore`（`randomBytes(32).toString('base64url')`・`setEx`）、4.2節の `multi()`、node-redis の `set` のオプション。

ヒント2（手順）:

1. `create` と `destroy` は本文と同じです。ID が文字列でない・空のときに、キーを作らないよう、先に確かめる小さな関数を作ると楽です。
2. `get` は、`redis.multi().get(キー).expire(キー, ttlSec).exec()` で、読むのと延ばすのを続けて送ります。無いキーへの `EXPIRE` は、何もしません（キーを作りません）。読んだ文字列が `null` なら `null`、あれば `JSON.parse` します。
3. `save` は「あるときだけ入れる」の `redis.set(キー, 値, { condition: 'XX', expiration: { type: 'EX', value: ttlSec } })`（`SET キー 値 XX EX 秒`）です。入れたら `'OK'`、入れなかったら `null` が返るので、`=== 'OK'` を返します。ログアウトで消えたセッションを、`save` がうっかり作り直さないようにするためです。
4. `regenerate` は、`this.get(id)` で中身を読み（無ければ `null`）、`this.create(中身)` で新しい ID を作り、`this.destroy(id)` で古いものを消して、新しい ID を返します。

ヒント3（骨組み）:

```js
async get(id) {
  if (!isValidId(id)) return null;
  const [text] = await redis.multi().get(prefix + id).expire(/* ? */).exec();
  return text === null ? null : JSON.parse(text);
},
async save(id, data) {
  if (!isValidId(id)) return false;
  const r = await redis.set(prefix + id, JSON.stringify(data), { condition: /* ? */, expiration: { type: 'EX', value: ttlSec } });
  return r === 'OK';
},
async regenerate(id) {
  const data = await this.get(id);
  if (data === null) return null;
  const newId = /* ? */;
  await this.destroy(id);
  return newId;
},
```

### 問題6 リポジトリにキャッシュをかぶせる

**目的**: リポジトリに Redis のキャッシュをかぶせ、読むときは速く、書いたら古いキャッシュを消すようにします。

**作るもの**: [cached-repo.mjs](cached-repo.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createCachedRepo(repo, redis, { prefix = 'cache:', ttlSec = 60 } = {})` | 関数 | `repo` と同じメソッドを持ち、読むものはキャッシュし、書いたら消すオブジェクトを返す | する |
| `read(key, load)` | 関数 | キャッシュにあればそれを、無ければ `load()` を呼んで入れる（`null` は入れない）。`list` と `get` の両方で使う | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `createCachedRepo` はオブジェクトを返します（Promise ではない）。メソッドはどれも **Promise** を返し、`repo` の同じメソッドと同じ値になります。`read(key, load)` も **Promise**（キャッシュの値か、`await load()` の値）です。

**使うもの（思い出す）**: 問題2の `cached` と同じ考え方（`get` が `null` でなければ `JSON.parse`、違えば読んで `setEx`）。違いは「`null` は入れない」ことです。キャッシュを消すのは `await redis.del(キー)`、2つまとめて消すときは `await redis.del([キー1, キー2])` と配列で渡せます。`repo` のメソッドの形は第31章 本文3節（`update` は `null` か変えた後のタスク、`remove` は `true`・`false`）。


第31〜33章のリポジトリ（`list`・`get`・`insert`・`update`・`remove`）に、Redis のキャッシュをかぶせる `createCachedRepo(repo, redis, { prefix, ttlSec })` を、[cached-repo.mjs](cached-repo.mjs) に書いてください（本文3節）。返すものも、同じ形のリポジトリです。

| メソッド | 仕様 |
| --- | --- |
| `list()` | キー `prefix + 'tasks'` にキャッシュ（`ttlSec` 秒）。あれば `repo.list()` を呼ばない |
| `get(id)` | キー `prefix + 'task:' + id` にキャッシュ。ただし `null`（無いタスク）はキャッシュしない |
| `insert(fields)` | `repo.insert` を呼び、一覧のキャッシュを消す |
| `update(id, fields, options)` | `repo.update` を呼び、変わったら（`null` でなければ）一覧と、そのタスクのキャッシュを消す |
| `remove(id, options)` | `repo.remove` を呼び、消えたら（`true` なら）一覧と、そのタスクのキャッシュを消す |

```sh
$ node --test cached-repo.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 問題2の `cached`、本文3.2節の「データを変えたら、そのキャッシュを消す（先にデータベースを変えてから）」、`redis.del([キー1, キー2])`。

ヒント2（手順）:

1. 「キャッシュを見て、無ければ読んで入れる」を、問題2のような小さな関数 `through(key, load)` にまとめます。`get` は `null` をキャッシュしないので、`load` の結果が `null` なら入れずに返します。
2. `list` は `through(prefix + 'tasks', () => repo.list())`、`get(id)` は `through(prefix + 'task:' + id, () => repo.get(id))` です。
3. `insert` は `await repo.insert(fields)` の**後**で、一覧のキーを消します。先に消すと、変える前に別の人が古いものを読んで、キャッシュに入れ直してしまうことがあります。
4. `update` は、結果が `null` でなければ、一覧とそのタスクのキーを `redis.del([…])` で消します。`remove` は、結果が `true` なら同じく消します。どれも `repo` の結果をそのまま返します。

ヒント3（骨組み）:

```js
export function createCachedRepo(repo, redis, { prefix, ttlSec }) {
  const listKey = prefix + 'tasks';
  const taskKey = (id) => prefix + 'task:' + id;
  async function through(key, load) {
    const hit = await redis.get(key);
    if (hit !== null) return JSON.parse(hit);
    const value = await load();
    if (value !== null) await redis.setEx(key, ttlSec, JSON.stringify(value));
    return value;
  }
  return {
    list: () => through(listKey, () => repo.list()),
    get: (id) => /* ? */,
    async insert(fields) {
      const task = await repo.insert(fields);
      await redis.del(/* ? */);
      return task;
    },
    async update(id, fields, options) {
      const task = await repo.update(id, fields, options);
      if (task !== null) await redis.del([/* ? */]);
      return task;
    },
    /* remove も同じ形 */
  };
}
```

### 問題7 Pub/Sub の部品

**目的**: Redis の Pub/Sub で、何台のサーバにも同じ知らせを配る部品を作ります。第27章の SSE のハブを、サーバが何台でも使えるようにするためのものです。

**作るもの**: [broadcaster.mjs](broadcaster.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createBroadcaster(redis, channel)` | 関数 | 知らせを送る・聞く（やめる関数を返す）メソッドを持つオブジェクトを返す（JSON でない知らせは捨てる） | する |

**関数の形**: `createBroadcaster(redis, channel)` はオブジェクトを返します（Promise ではない）。`publish(event)` は **Promise**（受け取った接続の数）、`subscribe(handler)` は **Promise**（`await` すると止める関数。止める関数も Promise を返す）です。

**使うもの（思い出す）**（本文6節）:

| 名前 | 何をするか |
| --- | --- |
| `await redis.publish(channel, 文字列)` | 配る。受け取った接続の数を返す |
| `const sub = redis.duplicate(); await sub.connect();` | 同じ設定の、新しい接続。`subscribe` した接続は、ほかのコマンドを送れなくなるので、聞く専用に別の接続を作る |
| `sub.on('error', (err) => console.error(…))` | 接続のエラーで、プログラムが止まらないように |
| `await sub.subscribe(channel, (message) => …)` | 知らせが来るたびに、文字列で呼ばれる |
| `await sub.unsubscribe(channel)`・`await sub.close()` | 聞くのをやめる・接続を閉じる |
| `try { JSON.parse(message) } catch { return; }` | JSON でなければ捨てる（第12章 5節） |


[broadcaster.mjs](broadcaster.mjs) の `createBroadcaster(redis, channel)` を書いてください（本文6節）。第27章の SSE のハブを、サーバが何台でも使えるようにするための部品です。

| メソッド | 仕様 |
| --- | --- |
| `publish(event)` | `event`（オブジェクト）を JSON にして `channel` に配り、受け取った接続の数を返す |
| `subscribe(handler)` | `channel` に来た知らせを、オブジェクトに戻して `handler(event)` に渡す。JSON でない知らせは捨てる。**止める関数**（`async`）を返す |

- `subscribe` した後も、渡された `redis` で、ふつうのコマンド（`get` など）を送れるようにします。
- 止める関数を呼んだら、もう `handler` を呼びません。`subscribe` のために作った接続は閉じます。

```sh
$ node --test broadcaster.test.mjs
ℹ pass 4
ℹ fail 0
```

ヒント1（使うもの）: 本文6.1節の `subscribe`・`publish`、6.2節の `redis.duplicate()`（subscribe した接続は待つ専用になる）、`JSON.parse` と `try … catch`。

ヒント2（手順）:

1. `publish(event)` は `redis.publish(channel, JSON.stringify(event))` を返すだけです。
2. `subscribe(handler)` は、`const sub = redis.duplicate();` で同じ設定の新しい接続を作り、`sub.on('error', …)` を付けてから `await sub.connect()` します。渡された `redis` は待つ専用にならないので、`get` などを送れるままです。
3. `await sub.subscribe(channel, (message) => { … })` の中で、`JSON.parse` を `try … catch` で囲み、JSON でなければ捨てます（`return`）。
4. 止めたかどうかを `let stopped = false;` で覚え、止めた後は `handler` を呼びません。
5. 止める関数（`async`）では、`stopped = true` にしてから、`await sub.unsubscribe(channel)` → `await sub.close()` です。

ヒント3（骨組み）:

```js
export function createBroadcaster(redis, channel) {
  return {
    publish: (event) => redis.publish(channel, JSON.stringify(event)),
    async subscribe(handler) {
      const sub = redis.duplicate();
      sub.on('error', (err) => console.error('Redis:', err.message));
      await sub.connect();
      let stopped = false;
      await sub.subscribe(channel, (message) => {
        if (stopped) return;
        let event;
        try { event = JSON.parse(message); } catch { return; }
        /* ? */
      });
      return async () => {
        stopped = true;
        /* ? */
      };
    },
  };
}
```

---

## 発展

### 問題8 回数の制限のミドルウェア（Redis 版）

**目的**: 第24章の練習問題5の回数の制限を、Redis に数えるミドルウェアにします。サーバが何台あっても、同じ数を数えられます。

**作るもの**: [redis-rate-limit.mjs](redis-rate-limit.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `redisRateLimit({ redis, limit, windowSec, prefix = 'rate:', key = (req) => req.ip })` | 関数 | Redis で数え、超えたら 429 を返すミドルウェアを返す（引数が正しくなければ `TypeError`） | する |

**関数の形**: `redisRateLimit(options)` はミドルウェア `async (req, res, next) => …` を返します（`redisRateLimit` 自体は **Promise ではない**。引数が違えばすぐ `TypeError`。文は自由）。ミドルウェアは、通すときは `next()` を呼び、超えたときは 429 を返して `next` を呼びません。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `redis.multi().incr(k).expire(k, windowSec, 'NX').ttl(k).exec()` | 問題3 | 数えて、窓の残りの秒数も読む |
| `try { … } catch (err) { console.error(…); return next(); }` | 第12章 5節 | Redis が失敗したら、知らせて通す（見出しも付けない） |
| `res.set('RateLimit-Limit', String(limit))`・`res.status(429).json({ … })` | 第23・24章 | 見出しは文字列にして付ける |
| `String(key(req) ?? 'unknown')` | 第24章 問題5 | `req.ip` が無いときも、キーにできる文字にする |


第24章の練習問題5の `rateLimit` は、メモリに数えていました。これを Redis に数える Express のミドルウェア `redisRateLimit(options)` にしてください（[redis-rate-limit.mjs](redis-rate-limit.mjs)。本文4.2・5.2節）。

```js
app.post('/login', redisRateLimit({ redis, limit: 5, windowSec: 60 }), login);
```

| `options` | 意味 |
| --- | --- |
| `redis` | Redis の接続 |
| `limit` | 窓の中で何回まで（正の整数） |
| `windowSec` | 窓の長さ（秒。正の整数） |
| `prefix` | キーの頭。決まりは `'rate:'` |
| `key` | 数える相手を決める関数。決まりは `(req) => req.ip`。キーは `prefix + key(req)` |

- `limit` か `windowSec` が正の整数でなければ、`redisRateLimit` を呼んだ時点で `TypeError` を投げます。
- 応答に、見出し `RateLimit-Limit`（`limit`）・`RateLimit-Remaining`（残り。0 より下にしない）・`RateLimit-Reset`（窓が終わるまでの秒数）を付けます（第24章と同じ）。
- `limit` を超えたら、後ろを動かさずに、**429** と `Retry-After`（秒）、本文 `{ "error": "too many requests" }` を返します。
- `OPTIONS` のリクエストは数えずに通します。
- サーバが2台でも（それぞれ別の接続でも）、合わせて数えます。
- **Redis が使えない**（コマンドが例外を投げる）ときは、`console.error` で知らせて、制限せずに通します。

`limit: 2, windowSec: 60` で、同じ IP から続けて3回 POST したときの応答:

| 回 | ステータス | 見出し |
| --- | --- | --- |
| 1 | 後ろの処理の応答（200 など） | `RateLimit-Limit: 2`・`RateLimit-Remaining: 1`・`RateLimit-Reset: 60` |
| 2 | 後ろの処理の応答 | `RateLimit-Remaining: 0` |
| 3 | 429、本文 `{"error":"too many requests"}` | `RateLimit-Remaining: 0`・`Retry-After: 60` |

```sh
$ node --test redis-rate-limit.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 問題3の `hit`（`multi()` の `incr`・`expire(…, 'NX')`・`ttl`）、第24章 5節の `rateLimit`（`RateLimit-*` の見出しと 429・`Retry-After`）、第23章の `res.set`・`res.status`・`res.json`。

ヒント2（手順）:

1. 最初に、`Number.isInteger(limit) && limit > 0` などで確かめ、合わなければ `TypeError` を投げます（ミドルウェアを返す前に）。
2. 返すミドルウェアは `async (req, res, next) => { … }` です。`req.method === 'OPTIONS'` なら、すぐ `next()` します。
3. `try` の中で `multi()…exec()` を送り、`count` と `ttl` を受け取ります。`catch` では `console.error` して `return next()`（制限せずに通す）です。Express 5 では、`await` の例外を自分で受け止めないと、エラーのハンドラ（500）に行くので、ここでは自分で受け止めます。
4. `res.set({ 'RateLimit-Limit': …, 'RateLimit-Remaining': …, 'RateLimit-Reset': … })` で見出しを付けます。
5. `count > limit` なら `res.set('Retry-After', String(ttl)).status(429).json({ error: 'too many requests' })` で終わり、そうでなければ `next()` です。
6. 数は Redis にあるので、サーバが2台でも、同じキーを `INCR` すれば合わせて数えられます。

ヒント3（骨組み）:

```js
export function redisRateLimit({ redis, limit, windowSec, prefix = 'rate:', key = (req) => req.ip }) {
  if (!Number.isInteger(limit) || limit <= 0) throw new TypeError('limit は正の整数です');
  if (/* ? */) throw new TypeError('windowSec は正の整数です');
  return async (req, res, next) => {
    if (req.method === 'OPTIONS') return next();
    let count, ttl;
    try {
      [count, , ttl] = await redis.multi().incr(prefix + key(req)).expire(/* ? */).ttl(/* ? */).exec();
    } catch (err) {
      console.error('回数の制限: Redis が使えないので、制限せずに通します', err.message);
      return next();
    }
    res.set({ 'RateLimit-Limit': String(limit), 'RateLimit-Remaining': /* ? */, 'RateLimit-Reset': String(ttl) });
    if (count > limit) return /* ? */;
    next();
  };
}
```

