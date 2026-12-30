# 第52章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part10/ch52-session-token/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | 環境変数から Cookie の設定を作る | [cookie-options.ts](cookie-options.ts)、[cookie-options.test.ts](cookie-options.test.ts) | 2・3 |
| 2 | 基本 | base64url の JSON を作る・読む | [base64url.ts](base64url.ts)、[base64url.test.ts](base64url.test.ts) | 6.1 |
| 3 | 基本 | ログインしている人を探すミドルウェア | [require-auth.ts](require-auth.ts)、[require-auth.test.ts](require-auth.test.ts) | 2.3・4.1 |
| 4 | 基本 | 考えて答える（調べる問題） | [predict.md](predict.md) | 1〜7 |
| 5 | 応用 | `Origin` が無いときは `Referer` で | [origin-check.ts](origin-check.ts)、[origin-check.test.ts](origin-check.test.ts) | 5 |
| 6 | 応用 | JWT を確かめて、理由を値で返す | [verify-jwt.ts](verify-jwt.ts)、[verify-jwt.test.ts](verify-jwt.test.ts) | 6・7 |
| 7 | 応用 | 使っていない時間・ログインしてからの時間 | [timeout.ts](timeout.ts)、[timeout.test.ts](timeout.test.ts) | 4.2 |
| 8 | 発展 | すべての端末からログアウト | [logout-all.ts](logout-all.ts)、[logout-all.test.ts](logout-all.test.ts) | 2・8 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

第51章と同じです。問題4以外は、`○○.ts` の `// ここを書く` の所を書き、`node --test ○○.test.ts` ですべてのテストが通れば完成です。最初は、「型: tsc のエラーが無い」以外のテストが失敗します。

```sh
$ node --test cookie-options.test.ts
```

- 書きかけの関数は `throw new Error('まだ書いていません…')` になっています。書くときに、この行を消してください。`void x;` の行は、書き終えたら消してかまいません。
- 模範解答で試すには `MODULE=../solutions/cookie-options.ts node --test cookie-options.test.ts` のように、`MODULE` に模範解答のファイルを指定します。
- [client.ts](client.ts) は、テストの部品です。アプリを空いているポートで起動し、ブラウザの代わりに Cookie を覚えて送ります（本文2.2節の `curl -c`・`-b` と同じこと）。書き換えなくてかまいません。
- [password.ts](password.ts) は、第51章 3節の `password.ts` のコピーです。問題8で使います。
- [typecheck.ts](typecheck.ts) は、テストの中から tsc を動かす部品です（第7部と同じ）。

---

## 基本

### 問題1 環境変数から Cookie の設定を作る

**目的**: 環境変数から、セッションの Cookie の設定を作ります。本番では `Secure` と `__Host-` を必ず付けます。

**作るもの**: [cookie-options.ts](cookie-options.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `cookieOptions(env: Env): SessionCookie` | 関数 | `SessionCookie`（名前と Cookie の属性）を返す（`SESSION_DAYS` が正しくなければ投げる） | する |

[cookie-options.ts](cookie-options.ts) に、`cookieOptions(env)` を書いてください。`env` は `process.env` と同じ形（名前 → 文字列か `undefined`）です。`{ name, cookie }` を返し、`session({ name, cookie, … })` にそのまま渡せる形にします。

| 項目 | 値 |
| --- | --- |
| `name` | `NODE_ENV` が `production` なら `__Host-sid`、それ以外（無い・`test`・`development`）は `sid` |
| `cookie.httpOnly` | `true` |
| `cookie.sameSite` | `'lax'` |
| `cookie.secure` | `NODE_ENV` が `production` のときだけ `true` |
| `cookie.path` | `'/'` |
| `cookie.maxAge` | `SESSION_DAYS` 日（ミリ秒）。無ければ 7 日 |

- `SESSION_DAYS` が 1〜30 の整数を表す文字列（`'1'`〜`'30'`）でなければ、メッセージに `SESSION_DAYS` を含む `Error` を投げる。`''`・`' 3'`・`'1.5'`・`'1e1'`・`'-2'` も断る
- なぜ本番だけ `__Host-` にするのか、ファイルのコメントに1行で書く（本文3.1節）

```sh
$ node --test cookie-options.test.ts
```

| `env` | 結果 |
| --- | --- |
| `{}` | `{ name: 'sid', cookie: { httpOnly: true, sameSite: 'lax', secure: false, path: '/', maxAge: 604800000 } }`（7 日） |
| `{ NODE_ENV: 'production' }` | `name: '__Host-sid'`、`secure: true` |
| `{ NODE_ENV: 'test' }`・`{ NODE_ENV: 'development' }` | `name: 'sid'`、`secure: false` |
| `{ SESSION_DAYS: '1' }` | `maxAge: 86400000` |
| `{ SESSION_DAYS: '30' }` | `maxAge: 2592000000` |
| `{ SESSION_DAYS: '0' }`・`'31'`・`''`・`' 3'`・`'1.5'`・`'1e1'`・`'-2'` | `Error`（メッセージに `SESSION_DAYS` を含む。例: `SESSION_DAYS は 1〜30 の整数にしてください`） |

- 書く前は、6 個のうち 5 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 6` と出ます。

ヒント1（使うもの）: 本文2.1節の `session({ name, cookie })` の表と3.1節の Cookie の属性、正規表現の `test`（第3部 第11章 10節）、`Number`。`Number('')` は `0`、`Number(' 3 ')` は `3`、`Number('1e1')` は `10` になるので、`Number` だけでは断れません。

ヒント2（手順）:

1. `production` を `env.NODE_ENV === 'production'` で決める。
2. `env.SESSION_DAYS ?? '7'` を、まず `/^[0-9]+$/` で「数字だけか」確かめる。違えば投げる。
3. `Number` にして、1〜30 でなければ投げる。
4. `{ name, cookie }` を返す。`maxAge` は `days * 24 * 60 * 60 * 1000`。

ヒント3（骨組み）:

```ts
const DAY_MS = 24 * 60 * 60 * 1000;

export function cookieOptions(env: Env): SessionCookie {
  const production = env.NODE_ENV === 'production';
  const daysText = env.SESSION_DAYS ?? '7';
  if (/* ? */) throw new Error('SESSION_DAYS は 1〜30 の整数にしてください');
  const days = Number(daysText);
  if (/* ? */) throw new Error('SESSION_DAYS は 1〜30 の整数にしてください');
  // __Host- は Secure・Path=/・Domain 無しのときだけ使える名前（本文3.1節）。http の開発では使えない
  return {
    name: /* ? */,
    cookie: { httpOnly: true, sameSite: 'lax', secure: production, path: '/', maxAge: /* ? */ },
  };
}
```

### 問題2 base64url の JSON を作る・読む

**目的**: JWT の1つ目と2つ目の部分（base64url の JSON）を作る・読む関数を書きます。問題6で使います。

**作るもの**: [base64url.ts](base64url.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `encodePart(value: Record<string, unknown>): string` | 関数 | オブジェクトを JSON にして、base64url にする | する |
| `decodePart(text: string): Record<string, unknown> \| null` | 関数 | `encodePart` の逆（読めない・オブジェクトでなければ `null`） | する |
| `isRecord(value: unknown): value is Record<string, unknown>` | 関数 | 配列でも `null` でもないオブジェクトかを返す型ガード | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[base64url.ts](base64url.ts) に、JWT の1つ目と2つ目の部分を作る・読む関数を書いてください（本文6.1節）。

| 関数 | すること |
| --- | --- |
| `encodePart(value)` | オブジェクトを JSON にして、base64url の文字列にする |
| `decodePart(text)` | `encodePart` の逆。オブジェクト（配列でない）を返す。次のどれかなら `null` |

`decodePart` が `null` を返すもの:

- 空の文字列、または `A`〜`Z`・`a`〜`z`・`0`〜`9`・`-`・`_` 以外の文字（`=`・`+`・`/`・空白など）がある。`Buffer.from(text, 'base64url')` は知らない文字を黙って飛ばすので、先に確かめます
- 長さを 4 で割って 1 余る（base64url は 4 文字で 3 バイトを表すので、この長さはどのバイト列からも作られない）
- JSON として読めない
- 読めたが、オブジェクトでない（配列・数・`null`・文字列）

```sh
$ node --test base64url.test.ts
```

| 呼び方 | 結果 |
| --- | --- |
| `encodePart({ alg: 'HS256', typ: 'JWT' })` | `'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9'`（本文6.1節の1つ目の部分と同じ） |
| `encodePart({ sub: '1' })` | `'eyJzdWIiOiIxIn0'` |
| `decodePart('eyJzdWIiOiIxIn0')` | `{ sub: '1' }` |
| `decodePart('')`・`decodePart('eyJ=')`・`decodePart('ab cd')` | `null`（使わない文字） |
| `decodePart('abcde')`（5 文字。4 で割って 1 余る） | `null` |
| `decodePart('YWJj')`（`abc` を表す。JSON でない） | `null` |
| `decodePart('WzEsMl0')`（`[1,2]`）・`decodePart('bnVsbA')`（`null`） | `null`（オブジェクトでない） |

- 書く前は、7 個のうち 6 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 7` と出ます。

ヒント1（使うもの）: 本文6.1節の `encode` と表（`toString('base64url')`・`Buffer.from(…, 'base64url')`）、`JSON.parse` と `try` / `catch`、型ガード（第7部 第36章 3節）。

ヒント2（手順）:

1. `encodePart` は、本文の `encode` と同じ1行。
2. `decodePart` は、`/^[A-Za-z0-9_-]+$/` に合わなければ `null`（空の文字も合わない）。
3. `text.length % 4 === 1` なら `null`。
4. `try` の中で `JSON.parse(Buffer.from(text, 'base64url').toString('utf8'))`。投げたら `null`。
5. 型ガード `isRecord(value)` で「オブジェクトで、`null` でも配列でもない」を確かめる。

ヒント3（骨組み）:

```ts
export function decodePart(text: string): Record<string, unknown> | null {
  if (!/^[A-Za-z0-9_-]+$/.test(text)) return null;
  if (/* ? */) return null;
  let value: unknown;
  try {
    value = JSON.parse(Buffer.from(text, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  return isRecord(value) ? value : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && /* ? */ && /* ? */;
}
```

### 問題3 ログインしている人を探すミドルウェア

**目的**: セッションの id からユーザーを探し、`res.locals.user` に入れるミドルウェアを作ります。

**作るもの**: [require-auth.ts](require-auth.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `requireAuth(findUser: (id: number) => User \| undefined): RequestHandler` | 関数 | ユーザーが見つかれば `res.locals.user` に入れて `next()`、見つからなければ（セッションを消して）401 を返すミドルウェアを返す | する |

**関数の形**: `requireAuth(findUser)` はミドルウェア `(req, res, next) => void` を返します（Promise ではない）。`findUser(id)` も Promise ではありません（ユーザーか `undefined`）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `req.session.destroy((err) => { … })` | 本文2.1節 | セッションを消す。**Promise ではなく、終わるとコールバックが呼ばれる**。応答はコールバックの中で返す。`err` があれば `next(err)` |
| `res.clearCookie('sid')` | 本文2.1節 | ブラウザの Cookie を消させる |


[require-auth.ts](require-auth.ts) に、本文4.1節の `requireAuth` を広げた `requireAuth(findUser)` を書いてください。`findUser` は「id からユーザーを探す関数」で、見つからなければ `undefined` を返します。`requireAuth(findUser)` は、ミドルウェアを返します。

- `req.session.userId` が無ければ、401 と `{ "detail": "ログインしてください" }`
- `findUser(userId)` が `undefined`（ユーザーが消された）なら、`req.session.destroy` でセッションを消し、`res.clearCookie('sid')` をして、同じ 401 を返す
- 見つかれば、`res.locals.user` にユーザーを入れて `next()`

```sh
$ node --test require-auth.test.ts
```

テストは、本物の express-session を使う小さなアプリ（テストの中の `makeApp`）に、あなたの `requireAuth` をつないで確かめます。「消されたセッションの Cookie は、ユーザーが戻っても使えない」のテストは、セッションを消し忘れると失敗します。

| 場面 | 応答 | セッション |
| --- | --- | --- |
| Cookie を送らない（ログインしていない） | 401 `{"detail":"ログインしてください"}` | — |
| ログインしていて、`findUser(1)` が alice を返す | `next()`。後のルートは `res.locals.user` で alice を使える | そのまま |
| ログインしていたが、`findUser(1)` が `undefined`（消されたユーザー） | 401 `{"detail":"ログインしてください"}` と、`sid` を消す `Set-Cookie` | 保存場所から消える。ユーザーが戻っても、その Cookie では入れない |

- 書く前は、5 個のうち 4 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 5` と出ます。

ヒント1（使うもの）: 本文4.1節の `requireAuth`、2.1節の表の `req.session.destroy(cb)`・`res.clearCookie('sid')`、`res.locals`（そのリクエストの間だけ値を置ける場所。第5部 第24章）。

ヒント2（手順）:

1. `requireAuth(findUser)` は、ミドルウェア（`(req, res, next) => { … }`）を**返す**関数にする。
2. `req.session.userId` が無ければ 401。
3. `findUser(id)` が `undefined` なら、`req.session.destroy((err) => { … })` の中で、`clearCookie` と 401 を返す（`err` があれば `next(err)`）。
4. 見つかれば `res.locals.user = user` と `next()`。

ヒント3（骨組み）:

```ts
export function requireAuth(findUser: (id: number) => User | undefined): RequestHandler {
  return (req, res, next) => {
    const id = req.session.userId;
    if (id === undefined) {
      res.status(401).json(UNAUTHORIZED);
      return;
    }
    const user = findUser(id);
    if (user === undefined) {
      req.session.destroy((err) => {
        if (err) {
          next(err);
          return;
        }
        /* ? Cookie を消して 401 */
      });
      return;
    }
    /* ? */
    next();
  };
}
```

### 問題4 考えて答える

**目的**: セッションとトークンの考え方を、言葉で説明します。

**作るもの**: predict.md の6つの答え

[predict.md](predict.md) の6つの問いに答えてください。Cookie の中身、`saveUninitialized`、`SameSite`、JWT の中身と取り消し、401 と 403 についての問いです。

---

## 応用

### 問題5 `Origin` が無いときは `Referer` で

**目的**: 別のサイトからの書き込みのリクエストを、`Origin`（無ければ `Referer`）で断ります。判断の部分を純粋な関数に分けて、テストしやすくします。

**作るもの**: [origin-check.ts](origin-check.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `isAllowedRequest(method: string, headers: FromHeaders, allowed: readonly string[]): boolean` | 関数 | 安全なメソッドか、`Origin`・`Referer` のオリジンが `allowed` にあれば `true` | する |
| `requireSameOrigin(allowed: readonly string[]): RequestHandler` | 関数 | `isAllowedRequest` が `false` なら 403 を返すミドルウェアを返す | する |

[origin-check.ts](origin-check.ts) に、本文5.2節の `requireSameOrigin` を広げたものを書いてください。判断の部分は、テストしやすいように、ふつうの関数 `isAllowedRequest(method, headers, allowed)` に分けます。

`isAllowedRequest` の決まり:

1. メソッドが `GET`・`HEAD`・`OPTIONS` なら `true`（小文字で来ても同じに扱う）
2. `headers.origin` があれば、それが `allowed` に入っているかだけで決める（`Referer` は見ない）
3. `headers.origin` が無く、`headers.referer` があれば、その URL のオリジン（`new URL(…).origin`。第2部 第9章）が `allowed` に入っているかで決める。URL として読めなければ `false`
4. どちらも無ければ `false`

`requireSameOrigin(allowed)` は、`req.get('Origin')`・`req.get('Referer')` を `isAllowedRequest` に渡し、`false` なら 403 と `{ "detail": "このサイトからのリクエストは受け付けません" }` を返すミドルウェアです。

```sh
$ node --test origin-check.test.ts
```

> `Referer` の前方一致（`startsWith('http://localhost:5173')`）で比べると、`http://localhost:5173.other.example/` も通ってしまいます。テストに、この例が入っています。

`allowed` が `['http://localhost:5173']` のとき:

| `method` | `headers` | 結果 |
| --- | --- | --- |
| `'GET'`・`'get'`・`'HEAD'`・`'OPTIONS'` | `{}` | `true` |
| `'POST'` | `{ origin: 'http://localhost:5173' }` | `true` |
| `'POST'` | `{ origin: 'https://other.example' }` | `false` |
| `'POST'` | `{ origin: 'https://other.example', referer: 'http://localhost:5173/tasks' }` | `false`（`Origin` があれば `Referer` は見ない） |
| `'POST'` | `{ referer: 'http://localhost:5173/tasks/1' }` | `true` |
| `'POST'` | `{ referer: 'http://localhost:5173.other.example/' }` | `false`（オリジンは `http://localhost:5173.other.example`） |
| `'POST'` | `{ referer: 'not a url' }` | `false` |
| `'POST'` | `{}` | `false` |

- 書く前は、7 個のうち 6 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 7` と出ます。

ヒント1（使うもの）: 本文5.2節の `requireSameOrigin`、`new URL(文字).origin`（第2部 第9章。URL でなければ投げる）、`toUpperCase`、`try` / `catch`。

ヒント2（手順）:

1. `SAFE` に `method.toUpperCase()` が入っていれば `true`。
2. `headers.origin` があれば `allowed.includes(headers.origin)` を返す。
3. `headers.referer` が無ければ `false`。あれば `try` の中で `new URL(headers.referer).origin` を作って `includes`。`catch` なら `false`。
4. `requireSameOrigin` は、`req.get('Origin')`・`req.get('Referer')` を渡して、`false` なら 403。

ヒント3（骨組み）:

```ts
export function isAllowedRequest(method: string, headers: FromHeaders, allowed: readonly string[]): boolean {
  if (SAFE.has(/* ? */)) return true;
  if (headers.origin !== undefined) return /* ? */;
  if (headers.referer === undefined) return false;
  try {
    return allowed.includes(/* ? */);
  } catch {
    return false;
  }
}
```

### 問題6 JWT を確かめて、理由を値で返す

**目的**: JWT を確かめ、だめな理由を値（`{ ok: false, error }`）で返します。投げずに返すと、呼ぶ側が理由ごとに分けられます。

**作るもの**: [verify-jwt.ts](verify-jwt.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `isRecord(value: unknown): value is Record<string, unknown>` | 関数 | 問題2と同じ型ガード | しない |
| `decodePart(text: string): Record<string, unknown> \| null` | 関数 | 問題2の `decodePart` と同じ | しない |
| `verifyJwt(token: string, secret: string, options: VerifyOptions = {}): VerifyResult` | 関数 | `{ ok: true, claims }` か、`malformed`・`alg`・`signature`・`claim`・`expired`・`not_yet_valid` のどれかの `{ ok: false, error }` を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[verify-jwt.ts](verify-jwt.ts) に、本文6.1節の `verifyJwt` を、次のように変えたものを書いてください。

- 例外を投げずに、`{ ok: true, claims }` か `{ ok: false, error }` を返す（第7部 第36章 6節の Result 型）
- `options` で `now`（ミリ秒）・`issuer`・`audience`・`leewaySec`（時計のずれとして許す秒。既定 0）を受け取る

上から順に確かめ、最初に当てはまった理由を `error` にします。

| `error` | 当てはまるとき |
| --- | --- |
| `malformed` | `.` で3つに分かれない。1つ目・2つ目が問題2の `decodePart` で読めない。3つ目が空か、base64url で使わない文字がある |
| `alg` | ヘッダの `alg` が `HS256` でない（無いときも） |
| `signature` | 署名が合わない（`timingSafeEqual` で比べる） |
| `claim` | `exp` が無い・数でない。`nbf` があって数でない |
| `expired` | `exp + leewaySec` が今の秒以下 |
| `not_yet_valid` | `nbf - leewaySec` が今の秒より大きい |
| `claim` | `issuer` を指定したのに `iss` が違う。`audience` を指定したのに `aud` が違う（`aud` は文字列か、文字列の配列。配列なら、その中にあればよい） |

（表の `claim` は2か所にあります。`exp` を見る前と、`nbf` の後です。）

```sh
$ node --test verify-jwt.test.ts
```

テストは、本文6.1節の `signJwt` で作ったトークンを使います（鍵は `dev-only-jwt-secret-at-least-32-bytes!`）。

| トークン・`options` | 結果 |
| --- | --- |
| 期限の前に `verifyJwt(token, 鍵, { now })` | `{ ok: true, claims: { sub: '1', …, iat, exp } }` |
| `'abc'`・`'a.b'`・`'a.b.c.d'` | `{ ok: false, error: 'malformed' }` |
| ヘッダが `{"alg":"none"}`・`{"alg":"HS512"}`・`{"typ":"JWT"}`（`alg` が無い） | `error: 'alg'` |
| 違う鍵・中身を書き換えた | `error: 'signature'` |
| `exp` が無い（署名は正しい） | `error: 'claim'` |
| `now` が `exp` ちょうど | `error: 'expired'`（`leewaySec: 30` なら、30 秒過ぎるまで `ok`） |
| `nbf` が今より先 | `error: 'not_yet_valid'` |
| `iss: 'https://api.example.test'`・`aud: ['task-web', 'task-cli']` のトークンを `{ issuer: 'https://api.example.test', audience: 'task-cli' }` で | `ok: true` |
| 同じトークンを `{ issuer: 'https://other.example.test' }`・`{ audience: 'admin' }` で | `error: 'claim'` |
| `aud: 'task-web'`（文字列）を `{ audience: 'task-web' }` で | `ok: true`（`aud` が無ければ `claim`） |

- 書く前は、9 個のうち 8 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 9` と出ます。

ヒント1（使うもの）: 本文6.1節の `verifyJwt`（`split('.')`・`createHmac`・`timingSafeEqual`）、問題2の `decodePart`（このファイルにコピーしてよい）、Result 型（第7部 第36章 6節）、`Array.isArray`。

ヒント2（手順）:

1. `options` から `now`・`issuer`・`audience`・`leewaySec` を、既定の値つきで取り出す。
2. 3つに分け、1つ目・2つ目を `decodePart` で読む。3つ目が base64url の文字だけか確かめる。どれか駄目なら `malformed`。
3. `header.alg !== 'HS256'` なら `alg`。
4. 署名を計算して比べる（長さが違えば先に `signature`）。**ここまで、中身の `exp` などは見ない。**
5. 今の秒 `Math.floor(now / 1000)` を作り、表の順に `exp` → `nbf` → `iss` → `aud` を確かめる。

ヒント3（骨組み）:

```ts
export function verifyJwt(token: string, secret: string, options: VerifyOptions = {}): VerifyResult {
  const { now = Date.now(), issuer, audience, leewaySec = 0 } = options;
  const parts = token.split('.');
  if (parts.length !== 3) return { ok: false, error: 'malformed' };
  const [h = '', p = '', s = ''] = parts;
  const header = decodePart(h);
  const claims = decodePart(p);
  if (header === null || claims === null || /* ? */) return { ok: false, error: 'malformed' };
  if (/* ? */) return { ok: false, error: 'alg' };
  const expected = createHmac('sha256', secret).update(`${h}.${p}`).digest();
  const actual = Buffer.from(s, 'base64url');
  if (/* ? */) return { ok: false, error: 'signature' };
  const nowSec = Math.floor(now / 1000);
  if (typeof claims.exp !== 'number') return { ok: false, error: 'claim' };
  if (/* ? */) return { ok: false, error: 'expired' };
  /* ? nbf・issuer・audience */
  return { ok: true, claims };
}
```

### 問題7 使っていない時間・ログインしてからの時間

**目的**: 「使っていない時間」と「ログインしてからの時間」の2つで、セッションを終わらせます。

**作るもの**: [timeout.ts](timeout.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `checkTimes(times: Times, now: number, { idleMs, absoluteMs }: Limits): TimeState` | 関数 | `'ok'`・`'idle'`・`'absolute'` のどれかを返す | する |
| `sessionTimeouts({ idleMs, absoluteMs, now = Date.now }: Limits & { now?: () => number }): RequestHandler` | 関数 | 時間を過ぎたセッションを消して 401 を返し、そうでなければ `lastSeenAt` を新しくするミドルウェアを返す | する |

**関数の形**: `checkTimes(…)` は文字列を返します（Promise ではない）。`sessionTimeouts(…)` はミドルウェア `(req, res, next) => void` を返します。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `req.session.destroy((err) => { … })` | 本文2.1節 | セッションを消す。**Promise ではなく、終わるとコールバックが呼ばれる**。応答はコールバックの中で返す。`err` があれば `next(err)` |
| `res.clearCookie('sid')` | 本文2.1節 | ブラウザの Cookie を消させる |


[timeout.ts](timeout.ts) に、本文4.2節の2つの時間でセッションを終わらせる部品を書いてください。ログインの処理が、`req.session.createdAt`・`req.session.lastSeenAt` にログインした時刻（ミリ秒）を入れている前提です。

| 関数 | すること |
| --- | --- |
| `checkTimes(times, now, { idleMs, absoluteMs })` | `now - createdAt` が `absoluteMs` 以上なら `'absolute'`、そうでなく `now - lastSeenAt` が `idleMs` 以上なら `'idle'`、どちらでもなければ `'ok'` |
| `sessionTimeouts({ idleMs, absoluteMs, now })` | ミドルウェアを返す。`now` は今の時刻を返す関数（既定 `Date.now`。テストで時計を進めるため） |

`sessionTimeouts` のミドルウェアの決まり:

- ログインしていない（`req.session.userId` が無い）なら、何もせずに `next()`
- `createdAt`・`lastSeenAt` が無ければ、今の時刻とみなす
- `checkTimes` が `'ok'` でなければ、セッションを消し、`res.clearCookie('sid')` をして、401 と `{ "detail": "もう一度ログインしてください" }`
- `'ok'` なら、`lastSeenAt` を今の時刻にして（`createdAt` が無かったら、それも入れて）`next()`

```sh
$ node --test timeout.test.ts
```

テストと同じ `idleMs: 1000`・`absoluteMs: 5000`（ミリ秒）のとき（`createdAt` はログインした時刻 0）:

| `checkTimes` の呼び方 | 結果 |
| --- | --- |
| `{ createdAt: 0, lastSeenAt: 3000 }`、`now` 3999 | `'ok'` |
| `{ createdAt: 0, lastSeenAt: 1000 }`、`now` 2000（ちょうど 1000 たった） | `'idle'`（ちょうども切れる） |
| `{ createdAt: 0, lastSeenAt: 4900 }`、`now` 5000 | `'absolute'` |
| `{ createdAt: 0, lastSeenAt: 0 }`、`now` 9000（両方切れている） | `'absolute'`（先に確かめる） |

| ミドルウェアの場面 | 結果 |
| --- | --- |
| `idleMs` より短い間隔で使い続ける | `idleMs` をこえても続く（使うたびに `lastSeenAt` が新しくなる） |
| `idleMs` 使わずに開く | 401 `{"detail":"もう一度ログインしてください"}` と `sid` を消す `Set-Cookie` |
| 使い続けても、ログインから `absoluteMs` | 401 |
| ログインしていない | 何もしない（`next()`） |

- 書く前は、8 個のうち 7 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 8` と出ます。

ヒント1（使うもの）: 本文4.2節の2つの時間、2.1節の表の `req.session.destroy`・`res.clearCookie`、問題3と同じ形のミドルウェア、引数の `now()`（第51章 練習問題6と同じ）。

ヒント2（手順）:

1. `checkTimes` は、`absolute` → `idle` の順に、`>=` で比べる。
2. ミドルウェアは、`userId` が無ければすぐ `next()`。
3. `t = now()`。`createdAt`・`lastSeenAt` は、無ければ `t`。
4. `checkTimes` が `'ok'` でなければ、`destroy` の中で `clearCookie` と 401。
5. `'ok'` なら `req.session.createdAt = createdAt`・`req.session.lastSeenAt = t` にして `next()`。

ヒント3（骨組み）:

```ts
export function checkTimes(times: Times, now: number, { idleMs, absoluteMs }: Limits): TimeState {
  if (/* ? */) return 'absolute';
  if (/* ? */) return 'idle';
  return 'ok';
}

export function sessionTimeouts({ idleMs, absoluteMs, now = Date.now }: Limits & { now?: () => number }): RequestHandler {
  return (req, res, next) => {
    if (req.session.userId === undefined) {
      next();
      return;
    }
    const t = now();
    const createdAt = req.session.createdAt ?? t;
    const lastSeenAt = /* ? */;
    if (checkTimes({ createdAt, lastSeenAt }, t, { idleMs, absoluteMs }) !== 'ok') {
      /* ? destroy → clearCookie → 401 */
      return;
    }
    req.session.createdAt = createdAt;
    req.session.lastSeenAt = /* ? */;
    next();
  };
}
```

---

## 発展

### 問題8 すべての端末からログアウト

**目的**: store のセッションを、ユーザーごとに覚えておき、「すべての端末からログアウト」とパスワードの変更で全部消せるようにします。

**作るもの**: [logout-all.ts](logout-all.ts) に、次の7個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `Login` | Zod のスキーマ | ログインのボディのスキーマ | しない |
| `ChangePassword` | Zod のスキーマ | パスワードを変えるボディのスキーマ | しない |
| `createApp()` | 関数 | ログイン・自分・ログアウト・すべての端末からログアウト・パスワードの変更のルートを登録した `app` を返す | する |
| `remember(userId: number, sid: string)` | 関数 | `createApp` の中で、そのユーザーのセッションの id を覚えておく | しない（関数の中に書く） |
| `destroySid(sid: string)` | 関数 | `createApp` の中で、`store.destroy` を Promise にして待てるようにする | しない（関数の中に書く） |
| `destroyAllOf(userId: number, keep?: string)` | 関数 | `createApp` の中で、そのユーザーのセッションを、`keep` 以外すべて消す | しない（関数の中に書く） |
| `currentUser(req: express.Request)` | 関数 | `createApp` の中で、セッションの `userId` のユーザーを返す（いなければ `undefined`） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `createApp()` は **Promise**（`await createApp()` で Express の `app`）を返します。最初の2人のパスワードのハッシュを `await hashPassword(…)` で作るため、`async function` にします（ひな形も `async`）。`destroySid`・`destroyAllOf` も **Promise**（`await` すると `undefined`）を返します。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `await hashPassword(password)` | `exercises/password.ts`（本文3.1節） | **Promise**（`await` すると PHC 文字列 `$argon2id$v=19$m=…`） |
| `await verifyPassword(stored, password)` | `exercises/password.ts`（本文3.1節） | **Promise**（`await` すると `true` か `false`）。引数は「保存してあるハッシュ」が先 |
| `req.session.destroy((err) => { … })` | 本文2.1節 | セッションを消す。**Promise ではなく、終わるとコールバックが呼ばれる**。応答はコールバックの中で返す。`err` があれば `next(err)` |
| `res.clearCookie('sid')` | 本文2.1節 | ブラウザの Cookie を消させる |
| `req.session.regenerate((err) => { … })` | 本文2.1節 | 新しい ID のセッションに取り替える。コールバックの形。中で `req.session.userId = …` を入れ、`req.sessionID`（新しい ID）を覚える |
| `store.destroy(sid, (err) => { … })` | 本文8.1節 | store から、その ID のセッションを消す。コールバックの形なので、`new Promise((resolve, reject) => …)` で包んで `await` できるようにする（第12章 3節） |


[logout-all.ts](logout-all.ts) の `createApp()` に、次の API を書いてください。alice（`neko-to-inu-to-tori`）と bob（`inu-to-saru-to-kiji`）は、最初から登録されています。セッションの保存場所 `store` は、本文8.1節と同じく自分で作って渡してあります。

| API | すること |
| --- | --- |
| `POST /api/login` | `{ email, password }`。本文2.1節と同じ（形が違えば 400、違えば 401、合えば `regenerate` して `userId` を入れ、200 と `{ id, email }`）。メールアドレスは前後の空白を除いて小文字にそろえる |
| `GET /api/me` | ログインしていれば 200 と `{ id, email }`、していなければ 401 |
| `POST /api/logout` | 今のセッションを消して 204（本文2.1節） |
| `POST /api/logout-all` | ログインしている人の**すべての**セッション（今の端末も含む）を消して 204。ログインしていなければ 401 |
| `POST /api/password` | `{ currentPassword, newPassword }`。ログインしていなければ 401、形が違えば（`newPassword` が 12 文字未満など）400、`currentPassword` が違えば 401。合えば新しいハッシュを保存し、**今の端末以外の**セッションを消して 204 |

- どの人がどのセッションを持っているかは、本文8.1節と同じく `Map<ユーザーの id, Set<セッションの ID>>` で覚えます。ID は `regenerate` の**後**の `req.sessionID` です
- ログアウトしたセッションは、`Set` から除いておきます（除かなくても、消えているセッションを `store.destroy` しても失敗はしません）
- 失敗した変更（401・400）では、どのセッションも消さない

```sh
$ node --test logout-all.test.ts
```

| 場面 | 結果 |
| --- | --- |
| alice が「パソコン」と「スマートフォン」でログインし、bob もログイン。パソコンで `POST /api/logout-all` | 204。パソコン・スマートフォンの `/api/me` は 401、bob は 200 のまま |
| ログインしていないで `POST /api/logout-all` | 401 |
| パソコンで `POST /api/password` `{"currentPassword":"neko-to-inu-to-tori","newPassword":"tori-to-sakana-to-kame"}` | 204。スマートフォンは 401、パソコンは 200 のまま。古いパスワードではログインできない |
| `currentPassword` が違う | 401（どのセッションも消さない） |
| `newPassword` が `short` | 400（同じ） |
| スマートフォンでログアウトしてから、パソコンで `logout-all` | 204（消えているセッションがあっても失敗しない） |

- 書く前は、7 個のうち 6 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 7` と出ます。

ヒント1（使うもの）: 本文2.1節の `session-app.ts`（ログイン・`/api/me`・ログアウト）、8.1節の `store`・`sessionsOf`・`destroySid`（`store.destroy` を Promise に包む）、`req.sessionID`、`for … of` と `await`。

ヒント2（手順）:

1. `remember(userId, sid)` で、`Map<number, Set<string>>` に ID を足す。ログインの `regenerate` の**中**（新しい ID ができた後）で呼ぶ。
2. `destroyAllOf(userId, keep?)` で、`keep` 以外の ID を1つずつ `await destroySid(sid)` して、`Set` からも除く。
3. `/api/logout` は、`Set` から今の ID を除いてから、`req.session.destroy`。
4. `/api/logout-all` は、`destroyAllOf(user.id)` の後、今のリクエストの `req.session.destroy` も呼ぶ（`store` から消しても、今の `req.session` はメモリに残っていて、応答のときに保存し直されてしまうため）。
5. `/api/password` は、ログイン → 形 → 今のパスワードの順に確かめ、新しいハッシュを保存してから `destroyAllOf(user.id, req.sessionID)`。

ヒント3（骨組み）:

```ts
async function destroyAllOf(userId: number, keep?: string) {
  const set = sessionsOf.get(userId) ?? new Set<string>();
  for (const sid of set) {
    if (sid === keep) continue;
    await destroySid(sid);
    /* ? */
  }
}

app.post('/api/logout-all', async (req, res) => {
  const user = currentUser(req);
  if (user === undefined) return res.status(401).json({ detail: 'ログインしてください' });
  await destroyAllOf(/* ? */);
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ detail: 'ログアウトできませんでした' });
    res.clearCookie('sid');
    res.status(204).end();
  });
});
```

