# 第54章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part10/ch54-oauth-oidc/exercises/` で行います。最初に `cd exercises` で移動してください。テストは、必要なら練習用の IdP を自分で起動するので、`npm run idp` を動かしておく必要はありません（問題4の一部を除く）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | 戻りの URL を読む | [callback.ts](callback.ts)、[callback.test.ts](callback.test.ts) | 3.2・5 |
| 2 | 基本 | アプリの Basic 認証 | [basic-auth.ts](basic-auth.ts)、[basic-auth.test.ts](basic-auth.test.ts) | 3.3 |
| 3 | 基本 | JWKS から鍵を選ぶ | [pick-key.ts](pick-key.ts)、[pick-key.test.ts](pick-key.test.ts) | 2・4 |
| 4 | 基本 | 考えて答える（調べる問題） | [predict.md](predict.md) | 3〜8 |
| 5 | 応用 | ID トークンを確かめて、理由を値で返す | [verify-id-token.ts](verify-id-token.ts)、[verify-id-token.test.ts](verify-id-token.test.ts) | 4 |
| 6 | 応用 | コードをトークンに取り替える関数 | [exchange.ts](exchange.ts)、[exchange.test.ts](exchange.test.ts) | 3.3・3.4 |
| 7 | 応用 | 外のログインとユーザーを結びつける | [link-account.ts](link-account.ts)、[link-account.test.ts](link-account.test.ts) | 6 |
| 8 | 発展 | 設定を IdP から読むログインのアプリ | [client-app.ts](client-app.ts)、[client-app.test.ts](client-app.test.ts) | 2・5・8 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

第51章と同じです。問題4以外は、`○○.ts` の `// ここを書く` の所を書き、`node --test ○○.test.ts` ですべてのテストが通れば完成です。最初は、「型: tsc のエラーが無い」以外のテストが失敗します。

- 模範解答で試すには `MODULE=../solutions/callback.ts node --test callback.test.ts` のように、`MODULE` に模範解答のファイルを指定します。
- [id-token.ts](id-token.ts) は本文4節のサンプルのコピーです（問題8で使います）。[keys.ts](keys.ts) は、テストのために RSA の鍵を作り、JWT に署名する部品です。どちらも書き換えなくてかまいません。
- [typecheck.ts](typecheck.ts) は、テストの中から tsc を動かす部品です。

---

## 基本

### 問題1 戻りの URL を読む

**目的**: IdP から戻ってきた URL を読み、`state` を確かめて認可コードを取り出します。

**作るもの**: [callback.ts](callback.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `parseCallback(url: string, expectedState: string): CallbackResult` | 関数 | `{ ok: true, code }` か、`state`・`denied`・`error`・`missing_code` のどれかの `{ ok: false, reason }` を返す | する |

[callback.ts](callback.ts) に、`parseCallback(url, expectedState)` を書いてください。IdP から戻ってきた URL（3.2節）と、セッションに覚えておいた `state` を受け取り、次の値を返します。

| URL | 返す値 |
| --- | --- |
| `state` が `expectedState` と違う・無い。または `expectedState` が `''` | `{ ok: false, reason: 'state' }`（`error` や `code` は見ない） |
| `error=access_denied` | `{ ok: false, reason: 'denied', error: 'access_denied' }` |
| ほかの `error` | `{ ok: false, reason: 'error', error: その値 }` |
| `code` が無い・空 | `{ ok: false, reason: 'missing_code' }` |
| それ以外 | `{ ok: true, code }` |

- `%2B` などは、元の文字（`+`）に戻してから比べる・返す（`new URL(url).searchParams.get(…)` は戻してくれます）

```sh
$ node --test callback.test.ts
```

例（`expectedState` は `'s1'`、URL の頭 `http://127.0.0.1:9647/auth/callback` は省きます）:

| URL の `?` の後ろ | 戻り値 |
| --- | --- |
| `code=abc&state=s1` | `{ ok: true, code: 'abc' }` |
| `code=abc&state=s2`・`code=abc` | `{ ok: false, reason: 'state' }` |
| `error=access_denied&state=s1` | `{ ok: false, reason: 'denied', error: 'access_denied' }` |
| `error=server_error&state=s1` | `{ ok: false, reason: 'error', error: 'server_error' }` |
| `error=access_denied&state=s2` | `{ ok: false, reason: 'state' }`（`state` を先に見る） |
| `state=s1`・`code=&state=s1` | `{ ok: false, reason: 'missing_code' }` |
| `code=a%2Bb&state=s1` | `{ ok: true, code: 'a+b' }` |
| `expectedState` が `''` で `state=` | `{ ok: false, reason: 'state' }` |

- 書く前は、6 個のうち 5 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 6` と出ます。

ヒント1（使うもの）: 本文3.2節（`state` と `error`）、`new URL(url).searchParams.get(名前)`（無ければ `null`。第2部 第9章）。

ヒント2（手順）:

1. `const params = new URL(url).searchParams`。
2. `expectedState === ''` か、`params.get('state') !== expectedState` なら `reason: 'state'`。
3. `error` が `'access_denied'` なら `denied`、ほかの値（`null` でない）なら `error`。
4. `code` が `null` か `''` なら `missing_code`。それ以外は `{ ok: true, code }`。

ヒント3（骨組み）:

```ts
export function parseCallback(url: string, expectedState: string): CallbackResult {
  const params = new URL(url).searchParams;
  if (/* ? */) return { ok: false, reason: 'state' };
  const error = params.get('error');
  if (error === 'access_denied') return { ok: false, reason: 'denied', error };
  if (/* ? */) return { ok: false, reason: 'error', error };
  const code = params.get('code');
  if (/* ? */) return { ok: false, reason: 'missing_code' };
  return { ok: true, code };
}
```

### 問題2 アプリの Basic 認証

**目的**: トークンの窓口に送る Basic 認証のヘッダを、作る・読む関数を書きます。

**作るもの**: [basic-auth.ts](basic-auth.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `formEncode(value: string)` | 関数 | フォームの形で1つの値を符号にする（空白は `+`）。id と秘密の両方に使う | しない |
| `basicAuthHeader(clientId: string, clientSecret: string): string` | 関数 | `Basic …` のヘッダの値を返す | する |
| `parseBasicAuth(header: string): { clientId: string; clientSecret: string } \| null` | 関数 | `{ clientId, clientSecret }` を返す（形が違えば `null`） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[basic-auth.ts](basic-auth.ts) に、2つの関数を書いてください（3.3節の「Basic 認証の注意」）。

- `basicAuthHeader(clientId, clientSecret)`: `Basic ` + base64（`フォームの形の clientId` + `:` + `フォームの形の clientSecret`）
  - `basicAuthHeader('task-app', 'dev-only-client-secret')` → `'Basic dGFzay1hcHA6ZGV2LW9ubHktY2xpZW50LXNlY3JldA=='`
  - 空白は `+`、`:` は `%3A`、`ねこ` は `%E3%81%AD%E3%81%93` になる
- `parseBasicAuth(header)`: 逆に、`{ clientId, clientSecret }` を返す。IdP の側の処理です
  - `Basic` は大文字小文字を問わない（`basic …` も読む）
  - 次のときは `null`: `Basic ` で始まらない、base64 の文字（`A-Z`・`a-z`・`0-9`・`+`・`/`、最後に `=` が0〜2個）でない、戻した文字列に `:` が無い、`clientId` が空

```sh
$ node --test basic-auth.test.ts
```

| 呼び方 | 戻り値 |
| --- | --- |
| `basicAuthHeader('task-app', 'dev-only-client-secret')` | `'Basic dGFzay1hcHA6ZGV2LW9ubHktY2xpZW50LXNlY3JldA=='` |
| `basicAuthHeader('a b', 'x:y')` | base64 の中身が `a+b:x%3Ay` |
| `parseBasicAuth('Basic dGFzay1hcHA6ZGV2LW9ubHktY2xpZW50LXNlY3JldA==')` | `{ clientId: 'task-app', clientSecret: 'dev-only-client-secret' }` |
| `parseBasicAuth('basic …')`（小文字） | 同じように読む |
| `parseBasicAuth(basicAuthHeader('a b', 'x:y'))` | `{ clientId: 'a b', clientSecret: 'x:y' }`（元に戻る） |
| `'Bearer abc'`・`'Basic !!!'`・中身に `:` が無い・`clientId` が空 | `null` |

- 書く前は、6 個のうち 5 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 6` と出ます。

ヒント1（使うもの）: 本文3.3節の「Basic 認証の注意」と `node -e` の例、`Buffer.from(s).toString('base64')`・`Buffer.from(b64, 'base64').toString('utf8')`、正規表現の `i` フラグと `exec`（第3部 第11章 10節）、`indexOf`・`slice`。

ヒント2（手順）:

1. `formEncode = (v) => new URLSearchParams({ v }).toString().slice(2)` を作る。
2. `basicAuthHeader` は ``Basic ${Buffer.from(`${formEncode(id)}:${formEncode(secret)}`).toString('base64')}``。
3. `parseBasicAuth` は `/^Basic ([A-Za-z0-9+/]+={0,2})$/i` で base64 の部分を取り出す。合わなければ `null`。
4. 戻した文字列の最初の `:` の位置を `indexOf(':')` で探す（無ければ `null`）。左と右に分ける。
5. ``new URLSearchParams(`id=${左}&secret=${右}`)`` に読ませると、`+` が空白に、`%XX` が文字に戻る。`id` が空なら `null`。

ヒント3（骨組み）:

```ts
const formEncode = (value: string) => new URLSearchParams({ v: value }).toString().slice(2);

export function parseBasicAuth(header: string): { clientId: string; clientSecret: string } | null {
  const m = /^Basic ([A-Za-z0-9+/]+={0,2})$/i.exec(header);
  if (m?.[1] === undefined) return null;
  const decoded = Buffer.from(m[1], 'base64').toString('utf8');
  const colon = /* ? */;
  if (colon === -1) return null;
  const form = new URLSearchParams(`id=${decoded.slice(0, colon)}&secret=${/* ? */}`);
  const clientId = form.get('id') ?? '';
  if (/* ? */) return null;
  return { clientId, clientSecret: form.get('secret') ?? '' };
}
```

### 問題3 JWKS から鍵を選ぶ

**目的**: JWKS の鍵の配列から、ID トークンのヘッダの `kid` に合う鍵を選びます。

**作るもの**: [pick-key.ts](pick-key.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `pickKey(keys: readonly JsonWebKey[], header: JwtHeader): KeyObject \| null` | 関数 | 合う鍵の `KeyObject` を返す（`alg` が RS256 でない・無い・壊れていれば `null`） | する |

[pick-key.ts](pick-key.ts) に、`pickKey(keys, header)` を書いてください。JWKS の `keys` の配列と、ID トークンのヘッダ（`{ alg, kid }`）を受け取り、署名を確かめる公開鍵（`createPublicKey({ key: jwk, format: 'jwk' })` の結果）を返します。使えなければ `null` です。

- `header.alg` が `'RS256'` でなければ `null`（`'none'`・`'HS256'`・無い）
- 使える鍵は、`kty` が `'RSA'`、`use` が無いか `'sig'`、`alg` が無いか `'RS256'` のもの
- `header.kid` があれば、`kid` が同じ鍵。無ければ、使える鍵がちょうど1つのときだけ、その鍵
- `createPublicKey` が例外を投げたら（`n` が無いなど）、`null`

```sh
$ node --test pick-key.test.ts
```

| `keys` | `header` | 戻り値 |
| --- | --- | --- |
| 鍵 `k1`（RSA） | `{ alg: 'RS256', kid: 'k1' }` | `k1` の公開鍵 |
| `k1`・`k2` | `{ alg: 'RS256', kid: 'k2' }` | `k2` の公開鍵 |
| `k1` だけ | `{ alg: 'RS256' }`（`kid` 無し） | `k1` の公開鍵（使える鍵が1つ） |
| `k1`・`k2` | `{ alg: 'RS256' }` | `null`（どちらか決められない） |
| `k1` | `{ alg: 'none', kid: 'k1' }`・`'HS256'`・`alg` 無し | `null` |
| `use: 'enc'` の鍵・`kty: 'EC'` の鍵・`alg: 'RS512'` の鍵 | その `kid` | `null`（使える鍵でない） |
| `n` の無い RSA の鍵 | その `kid` | `null`（`createPublicKey` が投げる） |

- 書く前は、7 個のうち 6 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 7` と出ます。

ヒント1（使うもの）: 本文4節の表の 1〜2 と 4.1節の関数の表（`createPublicKey`）、配列の `filter`・`find`、`try` / `catch`。

ヒント2（手順）:

1. `header.alg !== 'RS256'` なら `null`。
2. `filter` で使える鍵（`kty`・`use`・`alg` の3つの条件）だけにする。
3. `header.kid` が `undefined` なら「使える鍵がちょうど1つならそれ」、そうでなければ `find` で `kid` が同じもの。
4. 見つからなければ `null`。見つかれば `try` の中で `createPublicKey({ key: jwk, format: 'jwk' })`、投げたら `null`。

ヒント3（骨組み）:

```ts
export function pickKey(keys: readonly JsonWebKey[], header: JwtHeader): KeyObject | null {
  if (header.alg !== 'RS256') return null;
  const usable = keys.filter((k) => k.kty === 'RSA' && (/* ? use */) && (/* ? alg */));
  const jwk = header.kid === undefined ? (/* ? */) : usable.find((k) => k.kid === header.kid);
  if (jwk === undefined) return null;
  try {
    return createPublicKey({ key: jwk, format: 'jwk' });
  } catch {
    return null;
  }
}
```

### 問題4 考えて答える

**目的**: OAuth 2.0 と OpenID Connect の考え方を、言葉で説明します。

**作るもの**: predict.md の6つの答え

[predict.md](predict.md) の6つの問いに答えてください。(2) は、本文の練習用の IdP（`npm run idp`）を動かして確かめます。

---

## 応用

### 問題5 ID トークンを確かめて、理由を値で返す

**目的**: ID トークンを確かめ、だめな理由を値で返します。第52章の `verifyJwt` と同じ形です。

**作るもの**: [verify-id-token.ts](verify-id-token.ts) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `isRecord(value: unknown): value is Record<string, unknown>` | 関数 | 配列でも `null` でもないオブジェクトかを返す型ガード（第52章 練習問題2と同じ） | しない |
| `decodePart(text: string): Record<string, unknown> \| null` | 関数 | base64url の JSON を読む（第52章 練習問題2と同じ） | しない |
| `pickKey(keys: readonly JsonWebKey[], header: JwtHeader): KeyObject \| null` | 関数 | `kid` に合う鍵を選ぶ（問題3と同じ） | しない |
| `verifyIdToken(idToken: string, keys: readonly JsonWebKey[], options: IdTokenOptions): IdTokenResult` | 関数 | `{ ok: true, claims }` か、`malformed`・`alg`・`key`・`signature`・`iss`・`aud`・`expired`・`iat`・`nonce` のどれかの `{ ok: false, error }` を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `verifyIdToken(…)` は **Promise ではありません**。`{ ok: true, claims }` か `{ ok: false, error }` を返し、投げません（読めないトークンでも `malformed` を返す）。鍵は引数の `keys` で受け取るので、`fetch` はしません。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `createPublicKey({ key: jwk, format: 'jwk' })` | 本文4節・問題3 | JWKS の1つの鍵を `KeyObject` にする（Promise ではない） |
| ``verify('sha256', Buffer.from(`ヘッダ.中身`), key, Buffer.from(署名, 'base64url'))`` | 本文4節（`node:crypto`） | RS256 の署名が合うかを `true`・`false` で返す（Promise ではない） |
| `Math.floor(now / 1000)` | 本文4節 | `exp`・`iat` は秒なので、ミリ秒の `now` を秒にしてから比べる |


[verify-id-token.ts](verify-id-token.ts) に、`verifyIdToken(idToken, keys, options)` を書いてください。本文4節の `verifyIdToken` を、例外ではなく、第52章 練習問題6 と同じように結果を値で返す形にします。上から順に確かめ、最初に見つかった理由を返します。

| 順 | 確かめること | 失敗のとき |
| --- | --- | --- |
| 1 | `.` で3つに分かれ、ヘッダと中身が base64url の JSON のオブジェクト、署名が base64url の文字だけ | `malformed` |
| 2 | ヘッダの `alg` が `RS256` | `alg` |
| 3 | 問題3の決まりで鍵が見つかる | `key` |
| 4 | 署名が合う | `signature` |
| 5 | `iss` が `options.issuer` | `iss` |
| 6 | `aud` が文字列なら `clientId`、配列なら `clientId` を含む。配列が2つ以上なら、`azp` が `clientId` | `aud` |
| 7 | `exp` が数で、`exp + leewaySec` が今（秒）より後 | `expired` |
| 8 | `iat` が数で、`iat - leewaySec` が今より後でない（未来に発行されたことになっていない） | `iat` |
| 9 | `nonce` が `options.nonce` | `nonce` |

- `options.now` はミリ秒（既定 `Date.now()`）、`options.leewaySec` は時計のずれを許す秒数（既定 60）
- 成功なら `{ ok: true, claims: 中身のオブジェクト }`

```sh
$ node --test verify-id-token.test.ts
```

例（正しい ID トークンは `iat` が今、`exp` が今 + 300 秒。`leewaySec` は既定の 60）:

| ID トークン | 戻り値 |
| --- | --- |
| 正しいもの | `{ ok: true, claims: { iss, sub: 'u-1001', aud: 'task-app', … } }` |
| `.` が2つでない・ヘッダが JSON でない | `{ ok: false, error: 'malformed' }` |
| ヘッダが `alg: 'HS256'` | `error: 'alg'` |
| ヘッダの `kid` が JWKS に無い | `error: 'key'` |
| 中身を書き換えた（署名はそのまま） | `error: 'signature'` |
| `iss` が別の IdP | `error: 'iss'` |
| `aud: 'other-app'`・`aud: ['task-app', 'other']` で `azp` が無い | `error: 'aud'` |
| `now` が `exp` の 60 秒後（59 秒後なら通る。時計のずれを 60 秒まで許すため）・`exp` が無い | `error: 'expired'` |
| `leewaySec: 0` で、`now` が `exp` の 1 秒後 | `error: 'expired'` |
| `iat` が今の 120 秒後（未来。30 秒後なら通る） | `error: 'iat'` |
| `nonce` が違う | `error: 'nonce'` |

- 書く前は、10 個のうち 9 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 10` と出ます。

ヒント1（使うもの）: 本文4節の表と 4.1節の `verifyIdToken`（[../samples/id-token.ts](../samples/id-token.ts)）、問題3の `pickKey`、第52章 練習問題2の `decodePart`、`Math.floor(now / 1000)`（ミリ秒を秒に）、`Array.isArray`・`includes`。

ヒント2（手順）:

1. `split('.')` が3つでなければ `malformed`。ヘッダ・中身を `decodePart`、署名を `/^[A-Za-z0-9_-]+$/` で確かめ、だめなら `malformed`。
2. `alg` → `pickKey` → `verify` の順に確かめる（本文4.1節と同じ）。
3. `iss` を比べる。
4. `aud` を配列にそろえる（文字列なら `[aud]`、配列ならそのまま、それ以外は `[]`）。`clientId` を含まなければ `aud`。2つ以上で `azp !== clientId` も `aud`。
5. `nowSec = Math.floor(now / 1000)`。`exp` が数でないか `exp + leewaySec <= nowSec` なら `expired`。`iat` が数でないか `iat - leewaySec > nowSec` なら `iat`。
6. `nonce` を比べ、最後に `{ ok: true, claims }`。

ヒント3（骨組み）:

```ts
const aud = claims.aud;
const audList = typeof aud === 'string' ? [aud] : Array.isArray(aud) ? aud : [];
if (!audList.includes(clientId)) return { ok: false, error: 'aud' };
if (audList.length > 1 && /* ? */) return { ok: false, error: 'aud' };
const nowSec = Math.floor(now / 1000);
if (typeof claims.exp !== 'number' || /* ? */) return { ok: false, error: 'expired' };
if (typeof claims.iat !== 'number' || /* ? */) return { ok: false, error: 'iat' };
if (claims.nonce !== nonce) return { ok: false, error: 'nonce' };
return { ok: true, claims };
```

### 問題6 コードをトークンに取り替える関数

**目的**: 認可コードを、トークンの窓口でトークンに取り替える関数を作ります。応答も Zod で確かめます。

**作るもの**: [exchange.ts](exchange.ts)（`TokenSet`・`OAuthError` はひな形にある）に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `ErrorBody` | Zod のスキーマ | 窓口が断ったときの本文（`error`・`error_description`）のスキーマ | しない |
| `exchangeCode(params: ExchangeParams, fetchFn: FetchLike = fetch): Promise<TokenSet>` | 関数 | 確かめた `TokenSet` を返す（断られたら `OAuthError` を投げる） | する |
| `form(v: string)` | 関数 | `exchangeCode` の中で、Basic 認証のために1つの値をフォームの形で符号にする（問題2の `formEncode` と同じ） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `exchangeCode(params, fetchFn)` は **Promise**（`await` すると `TokenSet`）を返します。窓口が 2xx 以外を返したとき・ボディの形が違うときは、`OAuthError` で Promise が失敗します（reject）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `await fetchFn(url, { method: 'POST', headers, body })` | 本文3.3節（第12章の `fetch`） | **Promise**（`await` すると `Response`）。テストでは偽物が渡される |
| `await res.json()` | 第12章 | **Promise**（`await` するとボディの値）。読めなければ失敗する（`.catch(() => null)` で受けてもよい） |
| `res.ok` | 第12章 | 状態コードが 2xx なら `true` |
| `new URLSearchParams({ … })` | 本文3.3節 | フォームの形のボディ（`body` にそのまま渡せる） |
| `Schema.safeParse(値)` | 第38章 | 形を確かめる |


[exchange.ts](exchange.ts) に、`exchangeCode(params, fetchFn)` を書いてください。本文3.3節の `exchange.ts` を、アプリから呼べる関数にしたものです。テストは、本物の `fetch` の代わりに、決めた応答を返す `fetchFn` を渡します。

- `params.tokenEndpoint` に `POST` する。`Authorization` は問題2の Basic 認証、`Content-Type` は `application/x-www-form-urlencoded`、ボディは `grant_type=authorization_code`・`code`・`redirect_uri`・`code_verifier` の4つだけ（`client_secret` をボディに入れない）
- 成功（2xx）で、ボディが次の形なら、そのオブジェクトを返す: `access_token`（空でない文字列）、`token_type`（大文字小文字を問わず `bearer`）、`id_token`（空でない文字列）、`expires_in`（正の整数、無くてもよい）、`scope`（文字列、無くてもよい）
- 失敗のときは `OAuthError` を投げる（クラスは書いてあります）

| 応答 | 投げるもの |
| --- | --- |
| 2xx でない、ボディが `{ error, error_description? }` | `new OAuthError(status, error, error_description)` |
| 2xx でない、ボディが JSON でない・形が違う（502 の HTML など） | `new OAuthError(status, 'server_error')` |
| 2xx だが、ボディが JSON でない・上の形でない | `new OAuthError(status, 'invalid_response', …)` |

```sh
$ node --test exchange.test.ts
```

| 偽の応答（`fetchFn` が返すもの） | 結果 |
| --- | --- |
| 200 `{"access_token":"at","token_type":"Bearer","id_token":"it","expires_in":3600}` | そのオブジェクト |
| 200 で `token_type` が `bearer`（小文字） | そのオブジェクト |
| 400 `{"error":"invalid_grant","error_description":"コードはもう使われています"}` | `OAuthError`（`status` 400、`error` `'invalid_grant'`、メッセージ `invalid_grant: コードはもう使われています`） |
| 502 で本文が HTML | `OAuthError`（`status` 502、`error` `'server_error'`） |
| 200 で `id_token` が無い・`token_type` が `mac` | `OAuthError`（`error` `'invalid_response'`） |

テストは、`fetchFn` が受け取った URL・`method`・`Authorization`・`Content-Type`・ボディ（4つの項目だけ）も確かめます。

- 書く前は、6 個のうち 5 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 6` と出ます。

ヒント1（使うもの）: 本文3.3節の `exchange.ts` と「送るもの」の表、問題2の Basic 認証、Zod の `z.object`・`optional`・`refine`・`safeParse`（第7部 第38章）、`res.ok`（2xx なら `true`）。

ヒント2（手順）:

1. `fetchFn(params.tokenEndpoint, { method: 'POST', headers, body })` を呼ぶ。ボディは `URLSearchParams` の4つの項目を `toString()` したもの。
2. `try { body = await res.json() } catch { body = undefined }` で、JSON でないときも先へ進めるようにする。
3. `res.ok` でなければ、`{ error, error_description? }` の形なら `new OAuthError(status, error, description)`、違えば `new OAuthError(status, 'server_error')` を投げる。
4. 2xx なら、トークンの形のスキーマで `safeParse`。だめなら `invalid_response`、通れば `data` を返す。

ヒント3（骨組み）:

```ts
const TokenSet = z.object({
  access_token: z.string().min(1),
  token_type: z.string().refine((t) => /* ? */),
  id_token: z.string().min(1),
  expires_in: z.number().int().positive().optional(),
  scope: z.string().optional(),
});
const ErrorBody = z.object({ error: z.string(), error_description: z.string().optional() });

// exchangeCode の中、fetchFn を呼んだ後
let body: unknown;
try {
  body = await res.json();
} catch {
  body = undefined;
}
if (!res.ok) {
  const e = ErrorBody.safeParse(body);
  if (e.success) throw new OAuthError(/* ? */);
  throw new OAuthError(res.status, 'server_error');
}
const tokens = TokenSet.safeParse(body);
if (!tokens.success) throw new OAuthError(res.status, 'invalid_response', '応答の形が違います');
return tokens.data;
```

### 問題7 外のログインとユーザーを結びつける

**目的**: 外のログイン（IdP の `sub`）と、アプリのユーザーを結びつけます。確認されていないメールアドレスでは、勝手に結びつけません。

**作るもの**: [link-account.ts](link-account.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createAccounts(initialUsers: LocalUser[] = [])` | 関数 | `signIn(profile)` を持つオブジェクトを返す（`existing`・`linked`・`created`・`conflict` のどれか） | する |
| `keyOf(provider: string, sub: string)` | 関数 | `createAccounts` の中で、IdP と `sub` の組を1つの文字のキーにする | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `createAccounts(…)` は `{ signIn }` を返します。`signIn(profile)` は **Promise ではありません**（メモリの `Map` を見るだけ）。結びつき（`keyOf(provider, sub)` → userId）は `createAccounts` の中の `Map` に、ユーザーは配列か `Map` に置きます。


[link-account.ts](link-account.ts) の `createAccounts(initialUsers)` に、`signIn(profile)` を書いてください。本文6節の判断を関数にします。`profile` は IdP から来た `{ provider, sub, email, emailVerified }` です。

| 場合 | 返す値 |
| --- | --- |
| 前に同じ `provider` と `sub` でログインしたことがある（メールアドレスが変わっていても） | `{ kind: 'existing', userId }` |
| 同じメールアドレスのユーザーがいて、`profile.emailVerified` も、そのユーザーの `emailVerified` も `true` | 結びつけて `{ kind: 'linked', userId }`。次からは `existing` |
| 同じメールアドレスのユーザーがいるが、どちらかが確認されていない | `{ kind: 'conflict' }`（何も変えない） |
| それ以外 | 新しいユーザーを作って `{ kind: 'created', userId }`。id は今いちばん大きい id + 1 |

- メールアドレスは、前後の空白を取り、小文字にしてから比べる・保存する
- `sub` は IdP ごと。`provider` が違えば、同じ `sub` でも別の人
- `profile.email` が `undefined` なら、新しいユーザーの `email` は `''`、`emailVerified` は `false`

```sh
$ node --test link-account.test.ts
```

例（最初のユーザーは `{ id: 1, email: 'alice@example.com', emailVerified: true }` と `{ id: 2, email: 'bob@example.com', emailVerified: false }`）:

| `signIn` に渡す `profile` | 戻り値 |
| --- | --- |
| `{ provider: 'idp', sub: 'u-1001', email: ' Alice@Example.com ', emailVerified: true }` | `{ kind: 'linked', userId: 1 }` |
| もう一度、同じもの（`email` が変わっていても） | `{ kind: 'existing', userId: 1 }` |
| `{ provider: 'idp', sub: 'u-1002', email: 'bob@example.com', emailVerified: true }` | `{ kind: 'conflict' }`（bob の側が確認されていない） |
| `{ provider: 'github', sub: 'u-1001', email: 'carol@example.com', emailVerified: true }` | `{ kind: 'created', userId: 3 }`（`provider` が違うので別の人） |
| `email: undefined` | `{ kind: 'created', … }`、`getUser(id)` は `email: ''`・`emailVerified: false` |

- 書く前は、7 個のうち 6 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 7` と出ます。

ヒント1（使うもの）: 本文6節の判断の表、`Map`、`JSON.stringify([provider, sub])`、`trim()`・`toLowerCase()`、`?.`（`undefined` なら先を呼ばない）、`[...users.values()].find(…)`、`Math.max(0, ...ids)`。

ヒント2（手順）:

1. `createAccounts` の中に、`users`（id → ユーザー）・`identities`（組のキー → id）・`nextId` を作る。
2. `signIn` は、まず `identities` を引く。あれば `existing`。
3. メールアドレスをそろえ（`undefined` ならそのまま）、同じアドレスのユーザーを探す。
4. いれば、両方 `true` のときだけ `identities` に足して `linked`。そうでなければ `conflict`（何も足さない）。
5. いなければ、新しいユーザーを作り、`identities` にも足して `created`。

ヒント3（骨組み）:

```ts
const users = new Map<number, LocalUser>(initialUsers.map((u) => [u.id, { ...u }]));
const identities = new Map<string, number>();
let nextId = Math.max(0, ...initialUsers.map((u) => u.id)) + 1;
const keyOf = (provider: string, sub: string) => JSON.stringify([provider, sub]);

// signIn の中
const key = keyOf(profile.provider, profile.sub);
const known = identities.get(key);
if (known !== undefined) return { kind: 'existing', userId: known };
const email = profile.email?.trim().toLowerCase();
const sameEmail = email === undefined ? undefined : [...users.values()].find((u) => u.email === email);
if (sameEmail !== undefined) {
  if (/* ? */) {
    identities.set(key, sameEmail.id);
    return { kind: 'linked', userId: sameEmail.id };
  }
  return { kind: 'conflict' };
}
const user: LocalUser = { id: nextId++, email: email ?? '', emailVerified: /* ? */ };
/* ? users と identities に足す */
return { kind: 'created', userId: user.id };
```

---

## 発展

### 問題8 設定を IdP から読むログインのアプリ

**目的**: IdP の設定（Discovery）を読んでから動く、ログインのアプリを作ります。

**作るもの**: [client-app.ts](client-app.ts)（`Discovery`・`Jwks`・`TokenResponse`・`random` はひな形にある）に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `safeReturnTo(value: unknown): string` | 関数 | 自分のサイトの中のパスなら、そのまま返す（違えば `'/'`） | する |
| `createClientApp(config: ClientConfig)` | 関数 | `GET /auth/login`・`GET /auth/callback`・`GET /api/me`・`POST /auth/logout` を登録した `app` を返す | する |
| `discover()` | 関数 | `createClientApp` の中で、IdP の設定と JWKS を1回だけ読んで覚えておく（`issuer` が違えば投げる） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `createClientApp(config)` は `app` を返します（Promise ではない）。`discover()` は **Promise**（`await` すると `{ meta, keys }`）を返します。1回だけ読むために、Promise そのものを変数に覚えておき（`discovered ??= (async () => { … })()`）、失敗したら変数を `undefined` に戻してから投げ直します。ルートの関数は `async (req, res) => { … }` にします。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `await fetch(url, { signal: AbortSignal.timeout(5000) })`・`await res.json()` | 第12章 | どちらも **Promise**。設定・JWKS・トークンの窓口を読む |
| `verifyIdToken(idToken, keys, { issuer, clientId, nonce })` | `exercises/id-token.ts`（本文4節） | 確かめた中身（`sub`・`email`・`name`）を返す。だめなら**投げる**（Promise ではない）。ここでは `try` / `catch` で 502 にする |
| `randomBytes(32).toString('base64url')`・`createHash('sha256').update(verifier).digest('base64url')` | 本文3.1節 | `state`・`nonce`・`verifier` と、`code_challenge` を作る（ひな形の `random()`） |
| `` `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}` `` | 本文3.3節 | トークンの窓口に送る `Authorization` |
| `req.session.regenerate((err) => { … })`・`req.session.destroy(() => { … })` | 第52章 2.1節 | セッションを作り直す・消す。**コールバックの形**（応答はコールバックの中で返す） |
| `delete req.session.oidc` | 本文5節 | 戻りの URL を2回目に開いたら 400 になるように、読んだらすぐ消す |

callback で確かめる順番: `state` が合わない（セッションに `oidc` が無いときも）→ 400、`error=access_denied` → 303 `/?login=denied`、ほかの `error` か `code` が無い → 400、IdP とのやり取り（`discover`・トークンの窓口・`verifyIdToken`）のどこかで失敗 → 502、成功 → `regenerate` して 303。


[client-app.ts](client-app.ts) の `createClientApp(config)` を書いてください。本文5節の `oidc-client.ts` を、次のように広げたものです。`config` は `{ issuer, clientId, clientSecret, redirectUri }` で、テストは練習用の IdP を空いているポートで起動して、ブラウザの代わりに `fetch` でログインの流れを最後まで動かします。

- IdP の URL は書かず、`${issuer}/.well-known/openid-configuration`（2節）から `authorization_endpoint`・`token_endpoint`・`jwks_uri` を読む。設定と JWKS は、最初に使うときに1回だけ読んで覚えておく
- `GET /auth/login?returnTo=…`: 本文と同じく `state`・`nonce`・`verifier` を作り、`returnTo` も一緒にセッションに覚えて、IdP へ 302
- `GET /auth/callback`:
  - `state` が合わなければ 400（別のブラウザで開いた、2回目に開いた）
  - `error=access_denied` なら `303` で `/?login=denied`
  - 成功したら、セッションを作り直して `{ sub, email, name }` を覚え、`303` で覚えた `returnTo` へ
  - IdP とのやり取りや ID トークンの確かめが失敗したら 502
- `GET /api/me`: ログインしていれば `{ sub, email, name }`、していなければ 401
- `POST /auth/logout`: セッションを消して 204
- `safeReturnTo(value)` も export する。`/` で始まり、`//` で始まらず、`` ` を含まない文字列ならそのまま、それ以外は  ``'/'`（第2部 第9章の `safeRedirectPath`）

```sh
$ node --test client-app.test.ts
```

| リクエスト | 応答 |
| --- | --- |
| `GET /auth/login?returnTo=/tasks/3` | 302、`Location` は IdP の `authorization_endpoint`（ディスカバリで読んだもの）に 3.1節のパラメータ |
| IdP で alice → `GET /auth/callback?code=…&state=…` | 303、`Location: /tasks/3` |
| その後 `GET /api/me` | 200 `{"sub":"u-1001","email":"alice@example.com","name":"alice"}` |
| `returnTo=//other.example/x`・`https://other.example/`・`/\other.example` | ログインの後 `Location: /` |
| IdP で「断る」 | 303、`Location: /?login=denied`。`/api/me` は 401 |
| 戻りの URL を、Cookie を持たない客で開く・同じ URL を2回目に開く | 400 |
| `POST /auth/logout` → `GET /api/me` | 204 → 401 |

- 書く前は、8 個のうち 7 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 8` と出ます。

ヒント1（使うもの）: 本文2.1節のディスカバリ、5.1節の `oidc-client.ts`（[../samples/oidc-client.ts](../samples/oidc-client.ts)）と「書き方 | 理由」の表、`exercises/id-token.ts` の `verifyIdToken`、`??=`（左が `undefined` か `null` のときだけ代入する）、第2部 第9章の `safeRedirectPath`。

ヒント2（手順）:

1. `safeReturnTo` を書く: 文字列で、`/` で始まり、`//` で始まらず、`\` を含まないときだけそのまま、それ以外は `'/'`（`'//other.example/x'` はブラウザでは別のサイトの意味。`\` もブラウザは `/` として読みます）。
2. `discover()` を書く: `discovered ??= (async () => { … })()` の中で、設定を読んで Zod で確かめ、`jwks_uri` から鍵を読む。Promise を覚えるので、同時に2つ来ても読むのは1回。
3. express-session を `sameSite: 'lax'` で付ける。
4. `/auth/login`: `oidc-client.ts` と同じく3つの値を作り、`returnTo: safeReturnTo(req.query.returnTo)` も `req.session.oidc` に入れて、`authorization_endpoint` へ。
5. `/auth/callback`: `delete req.session.oidc` を最初に → `state` → `access_denied` は `/?login=denied` → `try` の中でトークンを取り替えて確かめる（失敗は 502） → `regenerate` してユーザーを覚え、`saved.returnTo` へ 303。
6. `/api/me` と `/auth/logout`（`req.session.destroy`）。

ヒント3（骨組み）:

```ts
export function safeReturnTo(value: unknown): string {
  if (typeof value !== 'string' || /* ? */) return '/';
  return value;
}

// createClientApp の中
let discovered: Promise<{ meta: Meta; keys: JsonWebKey[] }> | undefined;
function discover() {
  discovered ??= (async () => {
    const metaRes = await fetch(`${config.issuer}/.well-known/openid-configuration`);
    const meta = Discovery.parse(await metaRes.json());
    const jwksRes = await fetch(/* ? */);
    return { meta, keys: Jwks.parse(await jwksRes.json()).keys };
  })();
  return discovered;
}

app.get('/auth/callback', async (req, res) => {
  const saved = req.session.oidc;
  delete req.session.oidc;
  const { state, code, error } = req.query;
  if (saved === undefined || typeof state !== 'string' || state !== saved.state) return res.status(400).json({ detail: 'ログインをやり直してください' });
  if (error === 'access_denied') return res.redirect(303, /* ? */);
  // … try { トークンを取り替える → verifyIdToken } catch { 502 }
  req.session.regenerate((err) => {
    if (err) return res.status(500).json({ detail: 'ログインできませんでした' });
    req.session.user = { sub: claims.sub, email: claims.email, name: claims.name };
    res.redirect(303, /* ? */);
  });
});
```

