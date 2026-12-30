# 第65章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part12/ch65-cdn-cache/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | 応答の種類ごとに Cache-Control を決める | [cache-policy.ts](cache-policy.ts)、[cache-policy.test.ts](cache-policy.test.ts) | 4.1 |
| 2 | 基本 | Cache-Control を分ける（`"…"` の中のカンマも） | [parse-cache-control.ts](parse-cache-control.ts)、[parse-cache-control.test.ts](parse-cache-control.test.ts) | 2.2 |
| 3 | 基本 | 年齢と、新鮮か・古いか | [freshness.ts](freshness.ts)、[freshness.test.ts](freshness.test.ts) | 3.2〜3.4 |
| 4 | 基本 | 考えて答える（調べる問題） | [predict.md](predict.md) | 1〜9 |
| 5 | 応用 | CDN が覚えてよい応答か | [storable.ts](storable.ts)、[storable.test.ts](storable.test.ts) | 4.2 |
| 6 | 応用 | 名前にハッシュを入れて、HTML を書き換える | [hash-assets.ts](hash-assets.ts)、[hash-assets.test.ts](hash-assets.test.ts) | 5.1 |
| 7 | 応用 | ビルドした画面を配るアプリ | [spa-app.ts](spa-app.ts)、[spa-app.test.ts](spa-app.test.ts) | 6 |
| 8 | 発展 | 印で消せる、アプリの中のキャッシュ | [tag-cache.ts](tag-cache.ts)、[tag-cache.test.ts](tag-cache.test.ts) | 3・7 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

問題4以外は、ファイルを書いて、`node --test ○○.test.ts` ですべてのテストが通れば完成です。書く前に失敗するテストの数は、それぞれの問題に書いてあります。模範解答で試すには、`MODULE=../solutions/○○.ts` を付けます（例: `MODULE=../solutions/cache-policy.ts node --test cache-policy.test.ts`）。

- どの問題も、オリジンや CDN を起動しておく必要はありません。問題7のテストは、一時フォルダに `dist` を作り、空いているポートでアプリを動かします。
- [typecheck.ts](typecheck.ts) は、テストの部品です。書き換えなくてかまいません。どのテストも最後に、書いたファイルに `tsc` のエラーが無いことを確かめます。

---

## 基本

### 問題1 応答の種類ごとに Cache-Control を決める

**目的**: 応答の種類ごとに付ける `Cache-Control` を、本文の表どおりに決める関数を作ります。

**作るもの**: [cache-policy.ts](cache-policy.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `cacheControlFor(method: string, pathname: string, status: number): string` | 関数 | `method`・`pathname`・`status` から、付ける `Cache-Control` の値を返す | する |

[cache-policy.ts](cache-policy.ts) に、`cacheControlFor(method, pathname, status)` を書いてください。本文 4.1節の表を、関数にします。上から順に調べて、最初に当てはまったものを返します。

| 条件 | 返す値 |
| --- | --- |
| `method` が `GET`・`HEAD` でない | `no-store` |
| `status` が 200・304 でない | `no-store` |
| `/assets/` で始まり、名前の最後が「`-` か `.` + 英数字・`_`・`-` が 8 文字 + `.js`・`.css`・`.woff2`・`.png`・`.svg`」 | `public, max-age=31536000, immutable` |
| `/assets/` で始まる、ほかの名前 | `public, max-age=0` |
| `/api/public/` で始まる | `public, max-age=0, s-maxage=60, stale-while-revalidate=300` |
| `/api` か、`/api/` で始まる | `private, no-store` |
| 最後の `/` の後に `.` が無い（`/`、`/tasks/12`） | `no-cache` |
| それ以外（`/robots.txt`、`/index.html`） | `public, max-age=0` |

例:

| 呼び方 | 戻り値 | 当たった行 |
| --- | --- | --- |
| `cacheControlFor('GET', '/assets/index-C4mP8sLa.js', 200)` | `public, max-age=31536000, immutable` | 3行目（`-` + 8 文字 + `.js`） |
| `cacheControlFor('GET', '/assets/logo.png', 200)` | `public, max-age=0` | 4行目（ハッシュが無い） |
| `cacheControlFor('GET', '/api/public/stats', 200)` | `public, max-age=0, s-maxage=60, stale-while-revalidate=300` | 5行目 |
| `cacheControlFor('GET', '/api/publicity', 200)` | `private, no-store` | 6行目（`/api/public/` ではない） |
| `cacheControlFor('GET', '/', 304)` | `no-cache` | 7行目 |
| `cacheControlFor('GET', '/robots.txt', 200)` | `public, max-age=0` | 8行目 |
| `cacheControlFor('POST', '/api/tasks', 201)` | `no-store` | 1行目 |
| `cacheControlFor('GET', '/tasks/12', 404)` | `no-store` | 2行目 |

```sh
$ node --test cache-policy.test.ts       # 書く前は 7 個が失敗
```

ヒント1（使うもの）: `startsWith`、正規表現の `test`（第3部 第11章 10節）、`split('/').at(-1)`（最後の部分）、`includes('.')`。

ヒント2（手順）:

1. `method`、次に `status` を調べて `no-store`
2. `/assets/` で始まるなら、正規表現でハッシュ付きか調べて、2つのどちらかを返す
3. `/api/public/`（`/` まで）→ `/api` か `/api/` の順に調べる
4. 最後の `/` の後ろを取り、`.` が無ければ `no-cache`、あれば `public, max-age=0`

ヒント3（骨組み）:

```ts
const HASHED = /[.-][A-Za-z0-9_-]{8}\.(js|css|woff2|png|svg)$/;

export function cacheControlFor(method: string, pathname: string, status: number): string {
  if (method !== 'GET' && method !== 'HEAD') return 'no-store';
  if (/* ? */) return 'no-store';
  if (pathname.startsWith('/assets/')) {
    return HASHED.test(pathname) ? /* ? */ : 'public, max-age=0';
  }
  if (pathname.startsWith('/api/public/')) return 'public, max-age=0, s-maxage=60, stale-while-revalidate=300';
  if (/* ? */) return 'private, no-store';
  const last = pathname.split('/').at(-1) ?? '';
  return /* ? */;
}
```

### 問題2 Cache-Control を分ける（`"…"` の中のカンマも）

**目的**: `Cache-Control` の値を、`"…"` の中のカンマに気を付けて分け、CDN が覚えてよい秒数を求めます。

**作るもの**: [parse-cache-control.ts](parse-cache-control.ts) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `splitOutsideQuotes(value: string): string[]` | 関数 | `"…"` の外にあるカンマで分ける | しない |
| `parseCacheControl(value: string \| undefined): Map<string, string>` | 関数 | 名前（小文字）→ 値（無ければ `''`）の `Map` を返す | する |
| `seconds(cc: Map<string, string>, name: string): number \| undefined` | 関数 | その名前の値が数字だけなら数を返す（`s-maxage` と `max-age` で使う） | しない |
| `sharedLifetime(value: string \| undefined): number \| undefined` | 関数 | CDN が新鮮とみなしてよい秒数を返す（覚えてはいけないなら `undefined`） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[parse-cache-control.ts](parse-cache-control.ts) に、2つの関数を書いてください。本文 2.2節の `parse` を、正しく直したものです。

**`parseCacheControl(value)`**: 名前（小文字）→ 値の `Map` を返します。

- `"…"` で囲まれた値の中のカンマでは切らない（`no-cache="Set-Cookie, X-Foo"`）。値の囲みの `"` は取る
- 名前と値は、**最初の** `=` で分ける（`private="a=b"` の値は `a=b`）
- 名前と値のまわりの空白は取る。値が無ければ `''`
- 空の部分（`,,`）は飛ばす。同じ名前が2回あれば、最初のものを使う
- `undefined` や `''` なら、空の `Map`

**`sharedLifetime(value)`**: CDN が新鮮とみなしてよい秒数を返します。

- `no-store` か `private` があれば `undefined`（覚えてはいけない）
- `no-cache` があれば `0`
- それ以外は、`s-maxage`、無ければ `max-age` の値を数にしたもの。どちらも無いか、値が数字だけでない（`-1`、`1.5`、空）なら、無いものとして扱う

例:

| `value` | `parseCacheControl` の中身 | `sharedLifetime` |
| --- | --- | --- |
| `'public, max-age=60'` | `public` → `''`、`max-age` → `'60'` | `60` |
| `'no-cache="Set-Cookie, X-Foo", max-age=10'` | `no-cache` → `'Set-Cookie, X-Foo'`、`max-age` → `'10'` | `0`（`no-cache`） |
| `'private="a=b"'` | `private` → `'a=b'` | `undefined`（`private`） |
| `'max-age=10, max-age=20'` | `max-age` → `'10'`（最初のもの） | `10` |
| `' , ,s-maxage = 5 '` | `s-maxage` → `'5'`（空の部分は飛ばす） | `5` |
| `'max-age=0, s-maxage=60'` | `max-age` → `'0'`、`s-maxage` → `'60'` | `60`（`s-maxage` が先） |
| `'max-age=1.5'` | `max-age` → `'1.5'` | `undefined`（数字だけでない） |
| `'public'` | `public` → `''` | `undefined`（秒数が無い） |
| `undefined` | 空の `Map` | `undefined` |

```sh
$ node --test parse-cache-control.test.ts    # 書く前は 7 個が失敗
```

ヒント1（使うもの）: `for (const ch of value)`（1文字ずつ）、`indexOf('=')`・`slice`・`trim`・`toLowerCase`、`Map` の `has`・`set`、`/^\d+$/.test(v)`、`??`。

ヒント2（手順）:

1. 「`"` の外のカンマで分ける」関数を作る: `inQuote` を `"` のたびに切り替え、外のカンマで区切る
2. 部分ごとに、最初の `=` の位置で名前と値に分け、空白を取り、名前を小文字にする
3. 値が `"` で始まって `"` で終わるなら、両端を取る
4. 名前が空か、もう `Map` にあれば飛ばす
5. `sharedLifetime`: `no-store`・`private` → `undefined`、`no-cache` → `0`、ほかは「数字だけなら数にする」関数で `s-maxage` ?? `max-age`

ヒント3（骨組み）:

```ts
function splitOutsideQuotes(value: string): string[] {
  const parts: string[] = [];
  let current = '';
  let inQuote = false;
  for (const ch of value) {
    if (ch === '"') inQuote = !inQuote;
    if (ch === ',' && /* ? */) {
      parts.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  parts.push(current);
  return parts;
}

// parseCacheControl の中で、部分ごとに:
const eq = part.indexOf('=');
const name = (eq === -1 ? part : part.slice(0, eq)).trim().toLowerCase();
let arg = eq === -1 ? '' : /* ? */;
```

### 問題3 年齢と、新鮮か・古いか

**目的**: 覚えた応答の年齢と、新鮮か・古いかを決めます。本文で CDN がしていたことを、自分で計算します。

**作るもの**: [freshness.ts](freshness.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `ageOf(info: StoredInfo, now: number): number` | 関数 | 覚えた応答の今の年齢（秒）を返す（2つの関数で使う） | しない |
| `cacheState(info: StoredInfo, now: number): CacheState` | 関数 | `{ age, state }`（`fresh`・`stale-while-revalidate`・`stale`）を返す | する |
| `ageHeader(info: StoredInfo, now: number): string` | 関数 | 返すときの `Age` ヘッダの値（文字）を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[freshness.ts](freshness.ts) に、2つの関数を書いてください（本文 3.2〜3.4節で CDN がしていたこと）。

- `cacheState({ storedAt, initialAge, lifetime, swr }, now)`: `{ age, state }` を返す
  - `age`（秒）= `initialAge` + 覚えてから過ぎた秒（`(now - storedAt) / 1000` を切り捨て）。負なら 0
  - `age < lifetime` なら `'fresh'`、`age < lifetime + swr` なら `'stale-while-revalidate'`、それ以外は `'stale'`
- `ageHeader(info, now)`: 返すときの `Age` ヘッダの値（`age` を文字列にしたもの）

例（`{ storedAt: 0, initialAge: 0, lifetime: 10, swr: 30 }`。`now` はミリ秒）:

| `now` | `cacheState` | `ageHeader` |
| --- | --- | --- |
| `0` | `{ age: 0, state: 'fresh' }` | `'0'` |
| `9999` | `{ age: 9, state: 'fresh' }`（9.999 秒は切り捨てて 9） | `'9'` |
| `10000` | `{ age: 10, state: 'stale-while-revalidate' }`（10 は `10 未満` でない） | `'10'` |
| `39999` | `{ age: 39, state: 'stale-while-revalidate' }` | `'39'` |
| `40000` | `{ age: 40, state: 'stale' }` | `'40'` |
| `-5000`（時計が戻った） | `{ age: 0, state: 'fresh' }`（負なら 0） | `'0'` |

`initialAge: 8` で `now` が `3000` なら、`age` は 8 + 3 = 11 で `'stale-while-revalidate'` です。

```sh
$ node --test freshness.test.ts          # 書く前は 7 個が失敗
```

`initialAge` は、オリジンの応答にもう `Age` が付いていたとき（オリジンの手前に、もう1つキャッシュがある）の値です。それも足すので、2段のキャッシュでも、合わせて `lifetime` を超えて新鮮にはなりません。

ヒント1（使うもの）: `Math.floor`・`Math.max`、`String(数)`。

ヒント2（手順）:

1. 年齢を求める関数を1つ作る: `Math.max(0, initialAge + Math.floor((now - storedAt) / 1000))`
2. `cacheState`: 年齢を `lifetime`、`lifetime + swr` と順に比べる
3. `ageHeader`: 同じ関数の結果を `String` にする

ヒント3（骨組み）:

```ts
function ageOf(info: StoredInfo, now: number): number {
  return Math.max(0, /* ? */);
}

export function cacheState(info: StoredInfo, now: number): CacheState {
  const age = ageOf(info, now);
  if (age < info.lifetime) return { age, state: 'fresh' };
  if (/* ? */) return { age, state: 'stale-while-revalidate' };
  return { age, state: 'stale' };
}
```

### 問題4 考えて答える

**目的**: CDN とキャッシュの動きを、動かす前に予想します。

**作るもの**: predict.md の6つの答え

[predict.md](predict.md) の 6 つの問いに答えてください。問い4は、予想してから、本文の練習用の CDN で試します。

---

## 応用

### 問題5 CDN が覚えてよい応答か

**目的**: CDN が覚えてよい応答かを、本文の表の順に調べ、だめなら理由を返します。

**作るもの**: [storable.ts](storable.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `directives(value: string \| undefined): Map<string, string>` | 関数 | `Cache-Control` を名前 → 値の `Map` にする（本文 2.2節の分け方） | しない |
| `whyNotStore(req: CachedRequest, res: CachedResponse): Reason \| undefined` | 関数 | 覚えてよければ `undefined`、だめなら理由（`method`・`status`・`no-store` など）を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[storable.ts](storable.ts) に、`whyNotStore(req, res)` を書いてください。本文 4.2節の表を関数にします。上から順に調べて、最初に当てはまった理由を返し、どれにも当てはまらなければ `undefined` を返します。ヘッダの名前は小文字で渡されます。

| 条件 | 理由 |
| --- | --- |
| `req.method` が `GET` でない | `'method'` |
| `res.status` が 200・203・204・300・301・308・404・405・410・414・501 のどれでもない | `'status'` |
| `Cache-Control` に `no-store` | `'no-store'` |
| `Cache-Control` に `private` | `'private'` |
| `set-cookie` がある | `'set-cookie'` |
| `vary` の中に `*` がある（`Accept-Encoding, *` も） | `'vary-star'` |
| 頼みに `authorization` があり、`Cache-Control` に `public` も `s-maxage` も無い | `'authorization'` |
| `Cache-Control` に `s-maxage`・`max-age`・`no-cache` のどれも無い | `'no-freshness'` |

例（`cache-control` だけを書いたものは、ほかのヘッダが無い）:

| 頼み | 応答 | 戻り値 |
| --- | --- | --- |
| `POST` | 200、`max-age=60` | `'method'` |
| `GET` | 500、`max-age=60` | `'status'` |
| `GET` | 404、`max-age=60` | `undefined`（404 は覚えてよい番号） |
| `GET` | 200、`private, max-age=60` | `'private'` |
| `GET` | 200、`max-age=60`、`set-cookie: a=1` | `'set-cookie'` |
| `GET` | 200、`max-age=60`、`vary: Accept-Encoding, *` | `'vary-star'` |
| `GET`、`authorization: Bearer x` | 200、`max-age=60` | `'authorization'` |
| `GET`、`authorization: Bearer x` | 200、`public, max-age=60` | `undefined`（`public` がある） |
| `GET` | 200、ヘッダなし | `'no-freshness'` |

```sh
$ node --test storable.test.ts           # 書く前は 7 個が失敗
```

`Cache-Control` を分けるのは、本文 2.2節の `parse` の形で十分です（このテストには `"…"` の値は出てきません）。

ヒント1（使うもの）: 本文 2.2節の `parse`（`split(',')`・`split('=')`）、配列の `includes`、`split(',').some((v) => v.trim() === '*')`、`!== undefined`。

ヒント2（手順）:

1. 覚えてよい番号を配列 `[200, 203, 204, …]` にする
2. `res.headers['cache-control']` を分けて `Map` にする（無ければ空の文字列から）
3. 表の上から順に `if` で調べ、当たったら理由を `return`
4. 最後まで当たらなければ `return undefined`

ヒント3（骨組み）:

```ts
const STORABLE_STATUS = [200, 203, 204, 300, 301, 308, 404, 405, 410, 414, 501];

export function whyNotStore(req: CachedRequest, res: CachedResponse): Reason | undefined {
  const cc = directives(res.headers['cache-control']);
  if (req.method !== 'GET') return 'method';
  if (!STORABLE_STATUS.includes(res.status)) return 'status';
  if (cc.has('no-store')) return 'no-store';
  if (cc.has('private')) return 'private';
  if (/* ? */) return 'set-cookie';
  if (res.headers['vary']?.split(',').some(/* ? */)) return 'vary-star';
  if (req.headers['authorization'] !== undefined && /* ? */) return 'authorization';
  if (/* ? */) return 'no-freshness';
  return undefined;
}
```

### 問題6 名前にハッシュを入れて、HTML を書き換える

**目的**: ビルドしたファイルの名前に中身のハッシュを入れ、HTML の参照を書き換えます。

**作るもの**: [hash-assets.ts](hash-assets.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `hashedName(fileName: string, content: string): string` | 関数 | 名前にハッシュを入れた名前を返す（フォルダつきの名前にも使える） | しない |
| `hashAssets(html: string, assets: Record<string, string>): HashResult` | 関数 | 書き換えた `html`・新しい名前のファイル（`files`）・元の名前 → 新しい名前（`manifest`）を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[hash-assets.ts](hash-assets.ts) に、`hashAssets(html, assets)` を書いてください。本文 5.1節の `hashedName` を使って、ビルドの道具がしていることを自分で作ります。

- `assets` は `{ 'assets/app.js': 中身, … }`。それぞれ、中身の SHA-256 の先頭 8 文字を、拡張子の前に入れた名前にする（`assets/app.b603d946.js`）。名前に `.` がいくつあっても、最後の `.` の前に入れる（`noto.sans.woff2` → `noto.sans.（8 文字）.woff2`）
- 戻り値は `{ html, files, manifest }`
  - `files`: 新しい名前 → 中身（HTML で使われていないファイルも入れる）
  - `manifest`: 元の名前 → 新しい名前
  - `html`: `"/assets/app.js"`（`"` で囲まれた、`/` で始まる、ちょうどその名前）を、すべて `"/assets/app.（8 文字）.js"` に書き換えたもの。似た名前（`"/assets/app.jsx"`）や、`"` で囲まれていない文字はそのまま

例:

```ts
hashAssets('<script src="/assets/app.js"></script><a href="/assets/app.jsx">/assets/app.js</a>', {
  'assets/app.js': 'console.log(1);\n',
  'assets/noto.sans.woff2': 'x',
});
```

| 項目 | 値 |
| --- | --- |
| `html` | `<script src="/assets/app.b603d946.js"></script><a href="/assets/app.jsx">/assets/app.js</a>`（書き換わるのは `"` で囲まれた1つ目だけ） |
| `files` | `{ 'assets/app.b603d946.js': 'console.log(1);\n', 'assets/noto.sans.2d711642.woff2': 'x' }` |
| `manifest` | `{ 'assets/app.js': 'assets/app.b603d946.js', 'assets/noto.sans.woff2': 'assets/noto.sans.2d711642.woff2' }` |

`b603d946` は、本文 5.1節の `hashedName('app.js', 'console.log(1);\n')` と同じです。

```sh
$ node --test hash-assets.test.ts        # 書く前は 7 個が失敗
```

ヒント1（使うもの）: 本文 5.1節の `hashedName`（`createHash('sha256')`・`path.extname`・`path.basename`）、`path.posix.dirname`・`path.posix.join`（第3部 第15章。`/` でつなぐ）、`Object.entries`、`replaceAll`。

ヒント2（手順）:

1. `hashedName` を、フォルダの付いた名前に使えるようにする（フォルダ・拡張子・拡張子を除いた名前に分けてから、`join` でつなぐ）
2. `Object.entries(assets)` で、名前と中身を1つずつ取り出す
3. 新しい名前を作り、`files`・`manifest` に入れる
4. `html` の `"/元の名前"` を `"/新しい名前"` に `replaceAll` する

ヒント3（骨組み）:

```ts
function hashedName(fileName: string, content: string): string {
  const hash = crypto.createHash('sha256').update(content).digest('hex').slice(0, 8);
  const ext = path.posix.extname(fileName);
  const dir = path.posix.dirname(fileName);
  return path.posix.join(dir, /* ? */);
}

export function hashAssets(html: string, assets: Record<string, string>): HashResult {
  const files: Record<string, string> = {};
  const manifest: Record<string, string> = {};
  let out = html;
  for (const [name, content] of Object.entries(assets)) {
    const hashed = hashedName(name, content);
    /* ? files と manifest */
    out = out.replaceAll(/* ? */, /* ? */);
  }
  return { html: out, files, manifest };
}
```

### 問題7 ビルドした画面を配るアプリ

**目的**: ビルドした画面を、ファイルの種類ごとに正しい `Cache-Control` で配るアプリを作ります。

**作るもの**: [spa-app.ts](spa-app.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createSpaApp(distDir: string): express.Express` | 関数 | `distDir` の `index.html` と `assets/` を配る Express のアプリを返す（`listen` はしない） | する |

[spa-app.ts](spa-app.ts) に、`createSpaApp(distDir)` を書いてください。本文 6.1節の `spa-server.ts` を、`listen` しない関数にして、次を足します。

- `/assets/` のファイル: 本文と同じ（1年・`immutable`、無ければ 404）
- `/api` の下: JSON の 404
- `/index.html` は `/` へ **301**（同じページを2つの URL にしない）
- 名前の変わらないファイル（`robots.txt`）: `public, max-age=0`
- 画面の中の URL（拡張子なし）: `index.html` を `no-cache` で
- **404 の応答には、すべて `Cache-Control: no-store`**（`/assets` の無いファイル、`/api`、拡張子のある無いファイル）
- すべての応答に `X-Content-Type-Options: nosniff`（第4部 第19章）。`X-Powered-By` は出さない（`app.disable('x-powered-by')`。第10部 第55章）
- ETag で 304 が返る（`express.static` と `res.sendFile` が自分でする）

応答の表（`distDir` に `index.html`・`robots.txt`・`assets/app.abcd1234.js` があるとき）:

| 頼み | ステータス | `Cache-Control` |
| --- | --- | --- |
| `GET /` | 200（`index.html`） | `no-cache` |
| `GET /tasks/12` | 200（`index.html`） | `no-cache` |
| `GET /index.html` | 301、`Location: /` | — |
| `GET /assets/app.abcd1234.js` | 200 | `public, max-age=31536000, immutable` |
| `GET /assets/nothing.js` | 404 | `no-store` |
| `GET /api/anything` | 404（JSON） | `no-store` |
| `GET /robots.txt` | 200 | `public, max-age=0` |
| `GET /nothing.png` | 404 | `no-store` |

どの応答にも `X-Content-Type-Options: nosniff` が付き、`X-Powered-By` はありません。

```sh
$ node --test spa-app.test.ts            # 書く前は 7 個が失敗
```

ヒント1（使うもの）: 本文 6.1節の `spa-server.ts`（`express.static` の `immutable`・`maxAge`・`fallthrough`・`index`、`'/{*rest}'`、`res.sendFile`、エラーのミドルウェア）、`app.disable('x-powered-by')`、`res.redirect(301, '/')`、`res.setHeader`。

ヒント2（手順）:

1. `app.disable('x-powered-by')` と、`nosniff` を付けて `next()` するミドルウェアを、いちばん最初に置く
2. 本文と同じ順に `/assets`・`/api` を置き、`/api` の 404 に `no-store` を足す
3. `express.static(distDir, …)` の**前に** `app.get('/index.html', …)` で 301 を返す（後ろだと、static がファイルを返してしまう）
4. 残りの GET は本文と同じ。拡張子のある 404 に `no-store` を足す
5. 最後のエラーのミドルウェアにも `no-store` を足し、`app` を返す（`listen` しない）

ヒント3（骨組み）:

```ts
export function createSpaApp(distDir: string): express.Express {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    /* ? */
  });
  app.use('/assets', express.static(path.join(distDir, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
  app.use('/api', (_req, res) => {
    res.status(404).setHeader('Cache-Control', /* ? */).json({ title: 'Not Found' });
  });
  app.get('/index.html', (_req, res) => {
    /* ? */
  });
  app.use(express.static(distDir, { index: false, maxAge: 0 }));
  // 残りの GET と、エラーのミドルウェア（本文 6.1節 + no-store）
  return app;
}
```

---

## 発展

### 問題8 印で消せる、アプリの中のキャッシュ

**目的**: CDN の「印で消す」を、アプリの中のキャッシュで作ります。同じキーを同時に読みに行くのは1回にまとめます。

**作るもの**: [tag-cache.ts](tag-cache.ts) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createTagCache<T>(options: { now?: () => number } = {}): TagCache<T>` | 関数 | `get(key, load)`・`purgeTag(tag)`・`stats()` を持つオブジェクトを返す | する |
| `genOf(key: string): number` | 関数 | `createTagCache` の中で、そのキーの世代（消すたびに増える数）を返す | しない（関数の中に書く） |
| `startLoad(key: string, load: () => Promise<Loaded<T>>): Promise<T>` | 関数 | `createTagCache` の中で、読みに行き、世代が変わっていなければ覚える（同時の読み込みは1回） | しない（関数の中に書く） |
| `purgeKey(key: string): void` | 関数 | `createTagCache` の中で、1つのキーを消して世代を増やす | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `get(key, load)` は **Promise**（`await` すると値）、`load()` も **Promise**（`await` すると `{ value, ttlMs, swrMs?, tags? }`）。`purgeKey`・`purgeTag`・`stats` は Promise ではありません。

覚えておく形の例: `Map<key, { value, storedAt, ttlMs, swrMs, tags }>`（覚えたもの）、`Map<key, Promise<T>>`（読み込み中。終わったら `finally` で消す）、`Map<key, 世代の数>`（消すたびに 1 増やす。読み込みを始めたときの世代と、終わったときの世代が違えば覚えない）。「後ろで `load`」は、`startLoad(…)` を `await` せずに呼び、`.catch(() => {})` で失敗を捨てます。


[tag-cache.ts](tag-cache.ts) に、`createTagCache<T>({ now })` を書いてください。CDN が本文 3・7節でしていたことを、アプリの中のメモリでします（データベースへの重い問い合わせの結果を覚える、など）。

`get(key, load)` は、`key` の値を返します。`load()` は `{ value, ttlMs, swrMs?, tags? }` を返す関数です。

| 覚えているものの状態 | すること | 数える |
| --- | --- | --- |
| 覚えてから `ttlMs` 未満 | 覚えているものを返す。`load` は呼ばない | `hit` |
| `ttlMs + swrMs` 未満 | 覚えているもの（古い）をすぐ返し、後ろで `load` して覚え直す。後ろの `load` が失敗しても、外に例外を出さず、古いものを持ち続ける | `stale` |
| 覚えていない・それより古い | `load` を待って、覚えて返す。失敗したら、その例外で失敗し、覚えない | `miss` |

- **同じ `key` の `load` が動いている間は、新しく `load` を呼ばず、その結果を待つ**（本文 3.5節の COLLAPSED。後ろの取り直しも同じ）
- `purgeKey(key)`・`purgeTag(tag)`: 覚えているものを消す。**読み込み中に消された `key` は、その読み込みの結果を覚えない**（待っている人には返す）。消す前に始まった読み込みは、消す前のデータを読んだかもしれないからです
- `stats()`: `{ hit, stale, miss }` の数
- 時刻は `now()`（既定は `Date.now`）で読む

```sh
$ node --test tag-cache.test.ts          # 書く前は 7 個が失敗
```

ヒント1（使うもの）: `Map`（覚えているもの・読み込み中の `Promise`・`key` ごとの番号）、`Promise` の `then`・`finally`・`catch(() => {})`、本文 3.4節（STALE）・3.5節（COLLAPSED）・7節（印で消す）。

ヒント2（手順）:

1. 3つの `Map` を用意する: `entries`（`{ value, storedAt, ttlMs, swrMs, tags }`）、`loading`（`key` → `Promise<T>`）、`generation`（`key` → 消した回数）
2. `startLoad(key, load)`: `loading` にあればそれを返す。無ければ、今の番号を覚えてから `load()` し、終わったときに番号が同じなら `entries` に入れる。`finally` で `loading` から消す
3. `get`: 覚えているものの年齢を見て、新鮮なら `hit`、`ttlMs + swrMs` 未満なら `stale`（`startLoad(…).catch(() => {})` で後ろで取り直し、古いものを返す）、ほかは `miss` で `startLoad` を待つ
4. `purgeKey`: `entries` から消し、番号を 1 増やし、`loading` からも消す
5. `purgeTag`: `entries` を回し、印を持つ `key` を `purgeKey`

ヒント3（骨組み）:

```ts
function startLoad(key: string, load: () => Promise<Loaded<T>>): Promise<T> {
  const running = loading.get(key);
  if (running) return running;
  const gen = genOf(key);
  const p = load()
    .then((loaded) => {
      if (/* ? 消されていない */) {
        entries.set(key, { value: loaded.value, storedAt: now(), ttlMs: loaded.ttlMs, swrMs: loaded.swrMs ?? 0, tags: loaded.tags ?? [] });
      }
      return loaded.value;
    })
    .finally(() => {
      if (loading.get(key) === p) loading.delete(key);
    });
  loading.set(key, p);
  return p;
}
```

`loading.get(key) === p` と確かめるのは、消した後に始まった別の読み込みを、消さないためです。

