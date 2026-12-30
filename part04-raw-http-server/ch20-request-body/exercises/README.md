# 第20章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part04/ch20-request-body/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part04/ch20-request-body/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 | ポート |
| --- | --- | --- | --- | --- | --- |
| 1 | 基本 | Content-Type の種類を取り出す | [media-type.mjs](media-type.mjs)、[media-type.test.mjs](media-type.test.mjs) | 3 | — |
| 2 | 基本 | フォームのボディを決めた形にする | [form-fields.mjs](form-fields.mjs)、[form-fields.test.mjs](form-fields.test.mjs) | 5 | — |
| 3 | 基本 | 受け取った JSON を確かめ、決めたキーだけ取り出す | [validate-message.mjs](validate-message.mjs)、[validate-message.test.mjs](validate-message.test.mjs) | 6, 7 | — |
| 4 | 基本 | フォームと JSON の読み方の結果を予想する（調べる問題） | [predict-body.mjs](predict-body.mjs) | 5, 6, 7 | — |
| 5 | 応用 | ボディを上限付きで読む `readBody`・`readJson`・`readForm` | [body.mjs](body.mjs)、[body.test.mjs](body.test.mjs) | 2〜6 | 空いている番号 |
| 6 | 応用 | 受け取った JSON を安全に混ぜる `safeMerge`、選ぶ `pick` | [merge.mjs](merge.mjs)、[merge.test.mjs](merge.test.mjs) | 7 | — |
| 7 | 発展 | アップロードされた画像を安全に保存する `saveImage` | [upload.mjs](upload.mjs)、[upload.test.mjs](upload.test.mjs) | 8 | 空いている番号 |
| 8 | 発展 | お問い合わせフォームと JSON の API のバグを直す | [buggy-contact.mjs](buggy-contact.mjs)、[check-contact.sh](check-contact.sh) | 2〜7 | 9205 |

**発展**（7・8）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

- 問題1〜3・5〜7: `○○.mjs` の「ここを書く」を埋め、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。問題7のテストは、OS の一時フォルダに保存して、最後に消します。
- 前の章の部品（`createApp`・`HttpError` など）は、`'#ch17/app.mjs'` のように `#` で始まる名前で読みます。自分の解答で動かしたいときは、[部の README の「切り替え表」](../../README.md)のとおり、`~/dev/part04/package.json` の行を書き換えます。自分で書くファイルでも、前の章の部品は `#` の名前で読んでください（場所で読むと、`HttpError` が2つになり、`instanceof` が合わずに 500 になります）。
- 問題8は `bash check-contact.sh` で確かめます。模範解答は、問題5・6の解答を使います。

---

## 基本

### 問題1 Content-Type の種類を取り出す

**目的**: `Content-Type` のヘッダから種類（`application/json` など）を取り出し、JSON かフォームかを判定します。ボディの読み方を選ぶための部品です。

**作るもの**: [media-type.mjs](media-type.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `mediaTypeOf(header)` | 関数 | ヘッダの値から、種類の部分だけを小文字で返す（`; charset=…` などは取る。ヘッダが無ければ `''`） | する |
| `isJson(header)` | 関数 | JSON の種類かを返す | する |
| `isForm(header)` | 関数 | フォーム（`application/x-www-form-urlencoded`）かを返す | する |

**関数の形**（どれも **Promise ではない**。投げない）:

| 呼び方 | 受け取るもの | 返すもの |
| --- | --- | --- |
| `mediaTypeOf(header)` | `req.headers['content-type']` の値（文字列か `undefined`） | 小文字の文字列（文字列でなければ `''`） |
| `isJson(header)`・`isForm(header)` | 同じ | `true`・`false` |


[media-type.mjs](media-type.mjs) に、3つの関数を作ってください（本文3節）。

- **`mediaTypeOf(header)`**: `Content-Type` ヘッダの値から、`;` より前を、前後の空白を取って小文字にして返す。ヘッダが無い（`undefined`）ときは `''`
  - `'application/json; charset=utf-8'` → `'application/json'`
  - `' Application/JSON ;charset=UTF-8'` → `'application/json'`
- **`isJson(header)`**: 種類が `application/json` なら `true`
- **`isForm(header)`**: 種類が `application/x-www-form-urlencoded` なら `true`

書く前は、6 個のテストがすべて失敗します。

```sh
$ node --test media-type.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文5.1節の `form-server.mjs` の `(req.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase()`、`typeof`。

ヒント2（手順）:

1. `mediaTypeOf`: `typeof header !== 'string'` なら `''` を返す
2. `header.split(';')[0]` で `;` より前を取り、`trim()` で前後の空白を取り、`toLowerCase()` で小文字にする
3. `isJson`・`isForm` は、`mediaTypeOf(header)` が決まった文字列と同じかを返すだけ（1行）

ヒント3（骨組み）:

```js
export function mediaTypeOf(header) {
  if (typeof header !== 'string') return '';
  return /* ? */;
}

export const isJson = (header) => mediaTypeOf(header) === 'application/json';
export const isForm = (header) => /* ? */;
```

### 問題2 フォームのボディを決めた形にする

**目的**: フォームから届いたボディの文字を、決まった形のオブジェクトにします。チェックボックスのように、同じ名前が何個も来る値の扱いを確かめます。

**作るもの**: [form-fields.mjs](form-fields.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `readContactForm(bodyText)` | 関数 | フォームのボディの文字から、決まった形のオブジェクトを返す | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `readContactForm(bodyText)` | フォームのボディの文字列（`'name=alice&…'`） | `{ name, message, tags, agree }`（**Promise ではない**） | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `new URLSearchParams(文字列)` | 本文2.2節 | `+` を空白に、`%xx` を文字に戻して読む。`.get(名前)`（最初の1つ。無ければ `null`）・`.getAll(名前)`（全部の配列）・`.has(名前)` |
| `値 ?? ''` | 第11章 | 値が `null` か `undefined` なら `''` |


お問い合わせのフォーム（名前、本文、タグのチェックボックス、「同意する」のチェックボックス）から届いたボディの文字列を、決まった形のオブジェクトにする関数 `readContactForm(bodyText)` を [form-fields.mjs](form-fields.mjs) に作ってください。

```js
readContactForm('name=alice&message=hello&tags=js&tags=node&agree=on');
// → { name: 'alice', message: 'hello', tags: ['js', 'node'], agree: true }
readContactForm('');
// → { name: '', message: '', tags: [], agree: false }
```

- `name`・`message`: 最初の1つの値を、前後の空白を取って。無ければ `''`
- `tags`: 全部の値の配列。無ければ `[]`
- `agree`: `agree` という名前があれば（値が何でも）`true`。無ければ `false`
- `+` は空白、`%xx` は文字に戻す

書く前は、6 個のテストがすべて失敗します。

```sh
$ node --test form-fields.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文5.1節の表の `new URLSearchParams`・`get`・`getAll`・`has`、`??`、`trim`。

ヒント2（手順）:

1. `new URLSearchParams(bodyText)` で読む（`+` と `%xx` は戻してくれる）
2. `name`・`message` は `get(…) ?? ''` を `trim()` する（無いときの `null` を `''` にしてから）
3. `tags` は `getAll('tags')`、`agree` は `has('agree')`
4. 4つをオブジェクトにして返す

ヒント3（骨組み）:

```js
export function readContactForm(bodyText) {
  const form = new URLSearchParams(bodyText);
  return {
    name: (form.get('name') ?? '').trim(),
    message: /* ? */,
    tags: /* ? */,
    agree: /* ? */,
  };
}
```

### 問題3 受け取った JSON を確かめ、決めたキーだけ取り出す

**目的**: 受け取った JSON の値を確かめ、決めたキーだけを取り出します。客が送った値をそのまま使わない、という決まりの練習です（第5部 第25章で Zod にします）。

**作るもの**: [validate-message.mjs](validate-message.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `validateMessage(data)` | 関数 | 値を確かめ、正しければ決めたキーだけのオブジェクトを返す。間違いは問題の表のエラーにする | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `validateMessage(data)` | `JSON.parse` した後の値（何でもよい） | `{ ok: true, value }` か `{ ok: false, errors: 文字列の配列 }`（**Promise ではない**） | 投げない（間違いも、オブジェクトで返す） |


伝言の API に届いた JSON（`JSON.parse` した後の値）を確かめる関数 `validateMessage(data)` を [validate-message.mjs](validate-message.mjs) に作ってください。

- `data` がオブジェクトでない（`null`・配列・文字列・数など）ときは `{ ok: false, errors: ['オブジェクトで送ってください'] }`
- `name` は、前後の空白を取って 1〜20 文字（文字の数は `.length` で数えてよい）。違えば `'name は 1〜20 文字で書いてください'`
- `text` は、前後の空白を取って 1〜200 文字。違えば `'text は 1〜200 文字で書いてください'`
- 文字列でない `name`・`text` は、無いのと同じ（間違い）
- 間違いは、`name`・`text` の順に全部まとめて `{ ok: false, errors: [...] }` で返す
- 正しければ `{ ok: true, value: { name, text } }`。`value` には、前後の空白を取った `name` と `text` **だけ**を入れる（`id` や `isAdmin` などが送られてきても入れない）

書く前は、6 個のテストがすべて失敗します。

```sh
$ node --test validate-message.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文6.3節の `json-server.mjs` の「ふつうのオブジェクトでない」の確かめ方（`typeof data === 'object' && data !== null && !Array.isArray(data)`）、本文7.1節の `pick-keys.mjs`（決めたキーだけで新しく作る）、`typeof`・`trim`・`length`。

ヒント2（手順）:

1. オブジェクトでなければ、すぐに `{ ok: false, errors: ['オブジェクトで送ってください'] }`
2. `name` が文字列なら `trim()` したもの、そうでなければ `''` にする。`text` も同じ
3. `errors` を空の配列で始め、`name` の長さが 1〜20 でなければ、`text` の長さが 1〜200 でなければ、決まった文を `push`
4. `errors` があれば `{ ok: false, errors }`、無ければ `{ ok: true, value: { name, text } }`（`{ ...data }` で広げない）

ヒント3（骨組み）:

```js
export function validateMessage(data) {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return { ok: false, errors: ['オブジェクトで送ってください'] };
  }
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const text = /* ? */;
  const errors = [];
  if (name.length < 1 || name.length > 20) errors.push('name は 1〜20 文字で書いてください');
  if (/* ? */) errors.push('text は 1〜200 文字で書いてください');
  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: { name, text } };
}
```

### 問題4 フォームと JSON の読み方の結果を予想する（調べる問題）

**目的**: `URLSearchParams` と `JSON.parse` の結果を、実行する前に予想します。

**作るもの**: 15個の式の予想と、外れたものの理由

[predict-body.mjs](predict-body.mjs) に 15 個の式があります。**実行する前に**結果を予想して書き出してから、`node predict-body.mjs` で確かめてください。

特に、次の3つは理由を説明してください。

- 4番: `q=1=1` を自分で `split('=')` して読むと、値はどうなるか
- 6番: `Object.fromEntries` でフォームをオブジェクトにすると、何が消えるか
- 13番と14番: `__proto__` は、`JSON.parse` の結果に入っているのか、いないのか。それなのに、7.2節では何が起きたのか

ヒント1（使うもの）: 本文5.1節（フォームの決まりと `URLSearchParams`）、6.2節（`JSON.parse` の決まり）、7.2節（`__proto__`）。

ヒント2（手順）: フォームの式は「`+` と `%xx` を誰が戻すか」「同じ名前が2回あるとき、何が残るか」を、JSON の式は「`JSON.parse` の結果のキーに何があるか」と「代入したとき何が起きるか」を分けて考えます。

---

## 応用

### 問題5 ボディを上限付きで読む

**目的**: リクエストのボディを、上限を決めて読む部品を作ります。上限が無いと、大きなボディでメモリが足りなくなります。第4部の成果物と、第5部の Express の `express.json()` が同じことをしています。

**作るもの**: [body.mjs](body.mjs) に、次の9個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `tooLarge(limit)` | 関数 | 413 の `HttpError`（`Connection: close` 付き）を作る。`Content-Length` で断るときと、読んでいる途中で超えたときの2か所で使う | しない |
| `readBody(req, { limit = 1024 * 1024 } = {})` | 関数 | ボディを上限まで読んで、Buffer で返す | する |
| `mediaType(req)` | 関数 | リクエストの `Content-Type` を `{ type, params }` にする | する |
| `requireType(req, accept, label)` | 関数 | `Content-Type` の種類と文字コード（UTF-8）を確かめ、違えば 415 を投げる。`readText`・`readJson`・`readForm` で使う | しない |
| `decoder()` | 関数 | 正しくない UTF-8 で失敗する `TextDecoder` を作る | しない |
| `toText(buf)` | 関数 | Buffer を UTF-8 の文字にする。読めなければ 400 を投げる | しない |
| `readText(req, options)` | 関数 | テキストのボディを文字で返す | する |
| `readJson(req, options)` | 関数 | JSON のボディを読んで、値で返す（読めなければ 400） | する |
| `readForm(req, options)` | 関数 | フォームのボディを読んで、`URLSearchParams` で返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `await readBody(req, { limit })` | `req`: リクエスト（読むストリーム）。`limit`: 上限のバイト数（既定 `1024 * 1024`） | **Promise**（`await` すると、ボディ全部の `Buffer`） | Promise が失敗する（reject）: 413 の `HttpError`、客が途中で切ったら `Error`、`req` の `'error'` ならそのエラー |
| `mediaType(req)` | `req` | `{ type, params }`（**Promise ではない**）。例: `{ type: 'text/plain', params: { charset: 'utf-8' } }` | 投げない |
| `await readText(req, { limit })` | `readBody` と同じ | **Promise**（`await` すると文字列） | Promise が失敗する: 415・400 の `HttpError`、`readBody` の失敗 |
| `await readJson(req, { limit })` | 同じ | **Promise**（`await` すると `JSON.parse` した値） | 同上 |
| `await readForm(req, { limit })` | 同じ | **Promise**（`await` すると `URLSearchParams`） | 同上 |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `HttpError(status, message, { headers })` | 第17章 問題5（`#ch17/app.mjs`） | 投げると、`createApp` がそのステータスとヘッダで返す |
| `new Promise((resolve, reject) => { … })` | 第12章3.3節、本文4.4節 | `req` は結果を**イベント**（`'data'`・`'end'`・`'close'`）で知らせる。イベントを待って1つの結果にするには、`new Promise` を作って返し、終わったら `resolve(値)`、失敗したら `reject(エラー)` を呼ぶ。`readBody` は、この Promise をそのまま `return` する（`async` を付けなくてよい） |
| `Promise.reject(エラー)` | 第12章3.3節の表 | 「最初から失敗している Promise」。`async` でない関数で、Promise を返す約束を守ったまま失敗を知らせる（`throw` すると、呼んだ側の `await` ではなく、その場で例外になる） |
| `req.on`・`req.off`・`req.once`・`req.pause()`・`req.complete` | 本文4.4節の表 | 表のとおり |
| `Buffer.concat(配列, 合計の長さ)` | 本文2節 | チャンクの配列を1つの `Buffer` にする |
| `new TextDecoder('utf-8', { fatal: true }).decode(buf)` | 本文3節 | UTF-8 として読む。正しくないバイト列なら例外を投げる |

[body.mjs](body.mjs) に、5つの関数を作ってください。どれも `limit`（バイト数。既定 1MB）のオプションを受け取ります。

**`readBody(req, { limit })`**: ボディを全部読んで `Buffer` で返す。

- `Content-Length` が `limit` を超えていたら、**読まずに** `HttpError(413)` を投げる。ヘッダに `Connection: close` を付ける（`{ headers: { Connection: 'close' } }`）
- 読みながら数え、`limit` を超えたら、そこで読むのをやめて、同じ 413 を投げる（chunked で送られてきたとき）。**`for await` の途中で `throw` しない**こと（本文4.4節）
- 客が送り終える前に切ったら、`new Error('客が、ボディを送り終える前に切りました')` で失敗する（いつまでも待たない。ヒント: `req` の `'close'` と `req.complete`）
- `req` の `'error'` が来たら、そのエラーで失敗する
- 成功・失敗のどちらでも、最後に `req.off('data', …)` で `'data'` の関数を外す。成功・失敗は1回だけ（`done` の変数で覚える。本文4.4節の最後）

**`mediaType(req)`**: `Content-Type` を `{ type, params }` に分ける。`;` で区切り、最初が `type`、残りが `名前=値` のパラメータ。`type` とパラメータの名前は小文字にし、前後の空白を取る。値の `"..."` は外す（値は小文字にしない）。`=` の無いパラメータは無視する。ヘッダが無ければ `{ type: '', params: {} }`。

**`readText(req, options)`**: `text/plain` のボディを文字列で返す。

**`readJson(req, options)`**: `application/json`、または `application/○○+json` のボディを `JSON.parse` して返す。

**`readForm(req, options)`**: `application/x-www-form-urlencoded` のボディを `URLSearchParams` で返す。

3つの `read○○` に共通の決まり:

| こういうとき | 投げるもの |
| --- | --- |
| `Content-Type` が違う（無いときも） | `HttpError(415)`（先に確かめる。ボディは読まない） |
| `charset` があり、UTF-8 以外（大文字・小文字は区別せず、`utf-8` と `utf8` は UTF-8。`charset` が無ければ UTF-8 とみなす） | `HttpError(415)` |
| UTF-8 として正しくないバイト列（ヒント: `new TextDecoder('utf-8', { fatal: true })`） | `HttpError(400)` |
| JSON として読めない。空（空白だけも空とみなす。`text.trim() === ''`） | `HttpError(400)` |

```sh
$ node --test body.test.mjs
```

最初は 13 個のうち 8 個が失敗します。すべて通れば完成です。

投げる `HttpError` の文は、たとえば次のようにします（テストはステータスだけを確かめます）。

| こういうとき | ステータス | 文の例 |
| --- | --- | --- |
| 上限を超えた | 413 | `ボディが大きすぎます（上限 1048576 バイト）` |
| Content-Type が違う | 415 | `Content-Type は application/json にしてください` |
| charset が UTF-8 以外 | 415 | `文字コードは UTF-8 にしてください` |
| UTF-8 として読めない | 400 | `UTF-8 として読めません` |
| 空のボディ（JSON） | 400 | `ボディが空です` |
| JSON として読めない | 400 | `JSON として読めません` |

テストの名前は関数の名前で始まるので、1つずつ確かめられます。

| 段階 | 書く関数 | 確かめるコマンド |
| --- | --- | --- |
| 5-1 | `readBody` | `node --test --test-name-pattern='readBody' body.test.mjs` |
| 5-2 | `mediaType` | `--test-name-pattern='mediaType'` |
| 5-3 | `readText`（415・400 の決まりもここで書く） | `--test-name-pattern='readText'` |
| 5-4 | `readJson` | `--test-name-pattern='readJson'` |
| 5-5 | `readForm` | `--test-name-pattern='readForm'` |

ヒント1（使うもの）: 本文4.4節の表（`new Promise`・`req.on`・`req.off`・`req.once`・`req.pause`・`req.complete`）、2節の `Buffer.concat`、3節の `TextDecoder` の表、本文6節（400・415）、`new URLSearchParams`、正規表現 `/^application\/[\w.+-]+\+json$/`（`+json`）。

ヒント2（手順）: 上の段階の表の順に書きます。

1. （5-1）`readBody`: 先に `Content-Length` を見て、上限を超えれば 413 で失敗する Promise を返す。そうでなければ `new Promise` の中で `'data'` を数え、超えたら `req.pause()` して 413。`'end'` で `Buffer.concat`、`'close'` で `req.complete` が `false` なら失敗
2. （5-2）`mediaType`: `split(';')` で種類とパラメータに分け、パラメータは `indexOf('=')` で名前と値に分ける。値が `"…"` なら外す
3. （5-3）種類を確かめる `requireType(req, 確かめる関数, 名前)`（違えば 415、charset が UTF-8 でなければ 415）と、バイト列を文字にする `toText(buf)`（`TextDecoder` の `fatal: true`、失敗は 400）を作り、`readText` はこの2つと `readBody` で書く
4. （5-4）`readJson`: 種類は `application/json` か `+json`。文字にした後、空なら 400、`JSON.parse` の失敗も 400
5. （5-5）`readForm`: 種類を確かめて、`new URLSearchParams(文字)`

ヒント3（骨組み）:

```js
const tooLarge = (limit) =>
  new HttpError(413, `ボディが大きすぎます（上限 ${limit} バイト）`, { headers: { Connection: 'close' } });

export function readBody(req, { limit = 1024 * 1024 } = {}) {
  const declared = req.headers['content-length'];
  if (declared !== undefined && Number(declared) > limit) return Promise.reject(tooLarge(limit));
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let done = false;
    const finish = (err, value) => {
      if (done) return;
      done = true;
      req.off('data', onData);
      if (err) reject(err);
      else resolve(value);
    };
    const onData = (chunk) => {
      size += chunk.length;
      if (size > limit) {
        /* ? 読むのを止めて、413 で終える */
        return;
      }
      chunks.push(chunk);
    };
    req.on('data', onData);
    req.once('end', () => finish(null, /* ? */));
    req.once('error', (err) => finish(err));
    req.once('close', () => {
      if (/* ? */) finish(new Error('客が、ボディを送り終える前に切りました'));
    });
  });
}

export async function readJson(req, options) {
  requireType(req, (t) => t === 'application/json' || /^application\/[\w.+-]+\+json$/.test(t), 'application/json');
  const text = toText(await readBody(req, options));
  if (text.trim() === '') throw new HttpError(400, 'ボディが空です');
  try {
    return JSON.parse(text);
  } catch {
    /* ? */
  }
}
```

### 問題6 受け取った JSON を安全に混ぜる・選ぶ

**目的**: 設定の一部だけを変える API のために、受け取った JSON を安全に混ぜる関数と、決めたキーだけを選ぶ関数を作ります。`__proto__` などで、思わぬものが書き換わるのを防ぎます。

**作るもの**: [merge.mjs](merge.mjs) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `isPlainObject(v)` | 関数 | 値がふつうのオブジェクト（`null`・配列でない）かを返す | しない |
| `safeMerge(target, patch, { maxDepth = 10 } = {})` | 関数 | JSON Merge Patch の決まりで、`target` に `patch` を混ぜた新しいオブジェクトを返す | する |
| `merge(t, p, depth)` | 関数 | `safeMerge` の中で、1段ずつ混ぜて、中のオブジェクトには自分自身を呼ぶ関数 | しない（関数の中に書く） |
| `pick(obj, keys)` | 関数 | `keys` にあるキーだけを取り出したオブジェクトを返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `safeMerge(target, patch, { maxDepth })` | 元のオブジェクト、混ぜる値（`JSON.parse` した後のもの）、オプション | 新しいオブジェクト（**Promise ではない**）。`patch` がオブジェクトでなければ、`patch` のコピーをそのまま返す | `` HttpError(400, `使えないキーです: ${key}`) ``、`` HttpError(400, `入れ子が深すぎます（${maxDepth} 段まで）`) `` を投げる |
| `merge(t, p, depth)` | 今の段の元の値、混ぜる値、段の数（`patch` そのものが 1） | 混ぜた値 | 同じ |
| `pick(obj, keys)` | オブジェクト、キーの配列 | 新しいオブジェクト | 投げない |
| `isPlainObject(v)` | 何でも | `true`・`false` | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `HttpError(status, message)` | 第17章 問題5（`#ch17/app.mjs`） | 400 にする |
| `Object.keys(o)`・`Object.hasOwn(o, key)` | 第11章 | 自分のキーの配列・自分のキーか（プロトタイプの先は見ない） |
| `structuredClone(値)` | 本文6節 | 値を深くコピーする（配列の中まで） |
| `Object.defineProperty(o, key, { value, enumerable: true, writable: true, configurable: true })` | 本文6節 | `__proto__` のような名前でも、ふつうのキーとして入れる（ふつうの代入 `o[key] = …` は、名前によってはプロトタイプを変えてしまう） |


設定の一部だけを変える API（`PATCH /api/settings` に `{"notifications":{"email":false}}` を送る）を作るつもりで、[merge.mjs](merge.mjs) に2つの関数を作ってください。

**`safeMerge(target, patch, { maxDepth = 10 })`**: JSON Merge Patch（RFC 7396）の決まりで混ぜた、**新しい**オブジェクトを返す。`target` は書き換えない。

- `patch` の値がオブジェクトなら、中まで混ぜる
- 値が `null` なら、そのキーを消す
- それ以外（配列も）は置き換える（コピーして入れる。結果を書き換えても `patch` が変わらないように）
- `__proto__`・`constructor`・`prototype` というキーがあれば（どの深さでも）、`HttpError(400)`
- 入れ子が `maxDepth` 段より深ければ、`HttpError(400)`。段は、`patch` そのものを 1 段目として、オブジェクトの中のオブジェクトに入るたびに 1 増やす（`{ a: { b: { c: 1 } } }` は3段。`maxDepth: 2` なら 400）。配列や値は段に数えない
- `target` のプロトタイプの先にあるもの（自分のキーでないもの）は、拾わない

例:

```js
safeMerge({ a: 1, b: { c: 2, d: 3 }, list: [1] }, { b: { c: null, e: 4 }, list: [9], z: 'x' });
// → { a: 1, b: { d: 3, e: 4 }, list: [9], z: 'x' }   （c は null なので消え、list は置き換え）
safeMerge({ a: 1 }, JSON.parse('{"__proto__":{"isAdmin":true}}'));
// → HttpError(400)「使えないキーです: __proto__」
pick({ name: 'alice', isAdmin: true }, ['name', 'text']);
// → { name: 'alice' }
```

**`pick(obj, keys)`**: `obj` の自分のキー（`Object.hasOwn`）のうち、`keys` にあるものだけを取り出した新しいオブジェクト。`obj` がオブジェクトでなければ（`null`・配列も）空のオブジェクト。

```sh
$ node --test merge.test.mjs
```

[merge.mjs](merge.mjs) には `proto-demo.mjs` と同じ「よくある書き方」が入っています。最初は 8 個すべてが失敗します（`Object.prototype` が汚されたことも、テストが見つけます）。すべて通れば完成です。

ヒント1（使うもの）: 本文7.2節の表（`Object.keys`・`Object.hasOwn`・`structuredClone`・`Object.defineProperty`・`Set`）、関数の中で自分を呼ぶ（再帰。第11章 練習問題の `deepEqual` と同じ形）。

ヒント2（手順）:

1. 「ふつうのオブジェクトか」を返す小さな関数 `isPlainObject(v)` を作る（`null` と配列は違う）
2. `safeMerge` の中に、`merge(t, p, depth)` という関数を作る。`p` がふつうのオブジェクトでなければ、`structuredClone(p)` を返す（置き換え）
3. `depth > maxDepth` なら 400。新しい空のオブジェクト `result` に、`t` の自分のキー（`Object.keys`）を写す
4. `p` の自分のキーを1つずつ見る。断るキーなら 400。値が `null` なら `delete result[key]`。それ以外は `merge(今の値, 値, depth + 1)` を `Object.defineProperty` で入れる（`result[key] = …` だと、`__proto__` のときにプロトタイプが変わるため）
5. `pick`: ふつうのオブジェクトでなければ `{}`。`keys` を1つずつ見て、`Object.hasOwn(obj, key)` のものだけ写す

ヒント3（骨組み）:

```js
const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);
const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

export function safeMerge(target, patch, { maxDepth = 10 } = {}) {
  function merge(t, p, depth) {
    if (!isPlainObject(p)) return structuredClone(p);
    if (depth > maxDepth) throw new HttpError(400, `入れ子が深すぎます（${maxDepth} 段まで）`);
    const result = {};
    if (isPlainObject(t)) {
      for (const key of Object.keys(t)) result[key] = t[key];
    }
    for (const key of Object.keys(p)) {
      if (/* ? */) throw new HttpError(400, `使えないキーです: ${key}`);
      const value = p[key];
      if (value === null) {
        /* ? */
      } else {
        const current = Object.hasOwn(result, key) ? result[key] : undefined;
        Object.defineProperty(result, key, { value: merge(current, value, depth + 1), enumerable: true, writable: true, configurable: true });
      }
    }
    return result;
  }
  return merge(target, patch, 1);
}
```

---

## 発展

### 問題7 アップロードされた画像を安全に保存する

**目的**: アップロードされた画像を、名前ではなく中身（先頭のバイト）で種類を調べてから、安全な名前で保存します。第12部のファイルの保存で同じ考え方を使います。

**作るもの**: [upload.mjs](upload.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `ascii(bytes, start, end)` | 関数 | バイト列の一部を文字にする（`RIFF`・`WEBP` のような印を比べるため） | しない |
| `detectImageType(bytes)` | 関数 | 先頭のバイトから `{ type, ext }` を返す（知らない種類なら `null`） | する |
| `saveImage(file, dir, { maxBytes = 1024 * 1024 } = {})` | 関数 | 種類と大きさを確かめ、ランダムな名前で保存して、`{ id, path, type, size, originalName }` を返す（だめなら 400・413・415 の `HttpError`） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `detectImageType(bytes)` | `Uint8Array` | `{ type, ext }` か `null`（**Promise ではない**） | 投げない |
| `saveImage(file, dir, { maxBytes })` | `File`（そうでないものも来る）、保存するフォルダ、オプション | **Promise**（`await` すると `{ id, path, type, size, originalName }`） | Promise が失敗する（reject）: 400・413・415 の `HttpError`。書き込みの失敗はそのまま |
| `ascii(bytes, start, end)` | バイト列、始まり、終わり（含まない） | 文字列（`String.fromCharCode(...bytes.subarray(start, end))`） | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `HttpError(status, message)` | 第17章 問題5（`#ch17/app.mjs`） | 400・413・415 にする |
| `x instanceof File`・`file.size`・`file.name`・`await file.arrayBuffer()` | 本文7節 | `File` か・バイト数・客が付けた名前・中身（Promise。`new Uint8Array(…)` で包む） |
| `crypto.randomUUID()`・`path.join` | 第17章・第15章 | ランダムな ID・パスをつなぐ |
| `fs.writeFile(p, bytes, { flag: 'wx' })` | 本文7節 | 書く（Promise）。`wx` は、同じ名前があれば失敗する |
| `文字列.replace(/[\u0000-\u001f\u007f]/g, '')`・`[...s].slice(0, 100).join('')` | 第11章10節・1.6節 | 制御文字を消す・絵文字も1文字と数えて 100 文字までにする |


[upload.mjs](upload.mjs) に、2つの関数を作ってください。

**`detectImageType(bytes)`**: `Uint8Array` の先頭のバイトから、画像の種類を `{ type, ext }` で返す。知らない種類なら `null`。

| 種類 | 先頭のバイト | `type` | `ext` |
| --- | --- | --- | --- |
| PNG | `89 50 4E 47 0D 0A 1A 0A` | `image/png` | `.png` |
| JPEG | `FF D8 FF` | `image/jpeg` | `.jpg` |
| GIF | `GIF87a` または `GIF89a`（文字） | `image/gif` | `.gif` |
| WebP | 0〜3 バイト目が `RIFF`、8〜11 バイト目が `WEBP` | `image/webp` | `.webp` |

**`saveImage(file, dir, { maxBytes = 1MB })`**: `formData()` で受け取った `File` を `dir` に保存し、`{ id, path, type, size, originalName }` を返す。

- 上から順に確かめる: `file` が `File` でない（文字の項目、`null`）→ `HttpError(400, 'ファイルを選んでください')`。空（`size` が 0）→ `HttpError(400, '空のファイルです')`。`maxBytes` を超える → `` HttpError(413, `ファイルが大きすぎます（上限 ${maxBytes} バイト）`) ``
- 種類は**中身で**決める（`detectImageType`）。分からなければ `HttpError(415, 'PNG・JPEG・GIF・WebP の画像を選んでください')`。`file.type` や名前の拡張子は使わない
- 保存する名前は `crypto.randomUUID()` + 中身から決めた拡張子。`id` は その UUID、`path` は `path.join(dir, 名前)`、`size` は中身のバイト数。`file.name` はパスに使わない。同じ名前のファイルがあっても上書きしない（ヒント: `flag: 'wx'`）
- `originalName` は表示のためだけに残す。`file.name` から制御文字（`\u0000`〜`\u001f`、`\u007f`）を除き、100 文字までにする（文字は `[...s]` で数える）

```sh
$ node --test upload.test.mjs
```

最初は 7 個すべてが失敗します。すべて通れば完成です。最後のテストは、`../samples/form-data.mjs` の `readFormData` で受け取った `File` を、そのまま `saveImage` に渡しています。

考えてみてください: 保存した画像を、第19章の `serveStatic` で配信するとき、ほかに何を付けると安全でしょう（ヒント: 第19章3.2節）。

ヒント1（使うもの）: 本文8.1節の表（`File`・`arrayBuffer`・`Uint8Array`）、8.2節の「信じない」の表、本文8節の終わりの表（`every`・`subarray`・`String.fromCharCode`・`writeFile` の `flag: 'wx'`・制御文字の `replace`）、`crypto.randomUUID`（第17章6節の表）、`path.join`。

ヒント2（手順）:

1. `detectImageType`: 4つの種類の「先頭のバイトが合うか」を、それぞれ関数にして表（配列）に並べ、`find` で最初に合ったものを返す。無ければ `null`
2. `saveImage`: `file instanceof File` でなければ 400、`file.size` が 0 なら 400、`maxBytes` を超えれば 413
3. `new Uint8Array(await file.arrayBuffer())` で中身を読み、`detectImageType` で種類を決める。`null` なら 415
4. `crypto.randomUUID() + 拡張子` を名前にして、`path.join(dir, 名前)` に `flag: 'wx'` で書く
5. `originalName` は、`file.name` から制御文字を消し、`[...文字列].slice(0, 100).join('')`

ヒント3（骨組み）:

```js
const ascii = (bytes, start, end) => String.fromCharCode(...bytes.subarray(start, end));

const SIGNATURES = [
  { type: 'image/png', ext: '.png', test: (b) => [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((x, i) => b[i] === x) },
  { type: 'image/jpeg', ext: '.jpg', test: (b) => /* ? */ },
  { type: 'image/gif', ext: '.gif', test: (b) => ['GIF87a', 'GIF89a'].includes(ascii(b, 0, 6)) },
  { type: 'image/webp', ext: '.webp', test: (b) => /* ? */ },
];

export function detectImageType(bytes) {
  const sig = SIGNATURES.find((s) => s.test(bytes));
  return sig ? { type: sig.type, ext: sig.ext } : null;
}

export async function saveImage(file, dir, { maxBytes = 1024 * 1024 } = {}) {
  if (!(file instanceof File)) throw new HttpError(400, 'ファイルを選んでください');
  /* ? 空・大きすぎる */
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = detectImageType(bytes);
  if (!kind) throw new HttpError(415, 'PNG・JPEG・GIF・WebP の画像を選んでください');
  const id = crypto.randomUUID();
  const saved = path.join(dir, id + kind.ext);
  await fs.writeFile(saved, bytes, { flag: 'wx' });
  return { id, path: saved, type: kind.type, size: bytes.length, originalName: /* ? */ };
}
```

### 問題8 お問い合わせフォームと JSON の API のバグを直す

**目的**: お問い合わせのフォームと JSON の API のバグを、確認スクリプトの `[NG]` を手がかりに見つけて直します。

**作るもの**: 直した [buggy-contact.mjs](buggy-contact.mjs)。模範解答は、直すときに補助の関数を5個足しています。名前を見ると直し方のヒントになってしまうので、一覧は模範解答で見てください。関数を足さずに直してもかまいません。

[buggy-contact.mjs](buggy-contact.mjs) は、お問い合わせのフォーム（`POST /contact`）と、同じことをする JSON の API（`POST /api/messages`）です。確認スクリプトを動かすと、18 個のうち 17 個が失敗します。

```sh
$ bash check-contact.sh
```

| メソッドとパス | すること |
| --- | --- |
| `GET /` | フォーム（名前・メール・内容・話題のチェックボックス） |
| `POST /contact` | フォームを受け取る。正しければ保存して **303** で `/thanks` へ。間違いがあれば **422** で、入力した値と間違いの説明を入れたフォームを表示する |
| `POST /api/messages` | JSON を受け取る。正しければ保存して **201** と `Location`。間違いがあれば **422** と `{ errors: [...] }` |
| `GET /api/messages` | 保存したものの一覧（確認スクリプトが使う） |

入力の決まり: 名前は前後の空白を除いて 1〜50 文字、メールは `何か@何か`、内容は 1〜1000 文字、話題は `node`・`flask` の配列（無くてもよい）。ボディの上限は 10KB です。保存するのは `id`（サーバが決める）・`name`・`email`・`message`・`topics` だけです。

確認スクリプトの 9 は、JSON の中の「い」の途中でチャンクが切れるように、2回に分けて送ります。12・13 は、`id` と `isAdmin` を付けた JSON を送ります。

直し方は自由です。問題5・6の関数と、第18章の Router を使って書き直してもかまいません（模範解答はそうしています）。

ヒント1（使うもの）: 問題5の `readJson`・`readForm`（上限と文字の境目）、問題3の確かめ方と問題6の `pick`（決めたキーだけ）、本文5.2節（303 と 422）、第18章の `Router`。

ヒント2（手順）:

1. `bash check-contact.sh` の `[NG]` を上から読み、「ボディの読み方」「上限」「415」「確かめ方」「保存するキー」「303・422」のどれかに分ける
2. ボディは、問題5の `readForm`（フォーム）と `readJson`（JSON）で、上限 10KB を付けて読む（文字の境目と上限が一度に直る）
3. 入力を確かめる関数を1つ作り、フォームと JSON の両方から呼ぶ。間違いの一覧を返す
4. 保存するときは `{ id, name, email, message, topics }` と新しく作る（客の `id`・`isAdmin` は入れない）
5. フォームは、正しければ 303 で `/thanks`、間違いなら 422 で、入力した値を入れたフォームをもう一度返す。JSON は 201 と `Location`、間違いは 422 と `{ errors }`

ヒント3（骨組み）:

```js
function validate({ name, email, message, topics }) {
  const errors = [];
  if (name.length < 1 || name.length > 50) errors.push('名前は 1〜50 文字で書いてください');
  if (!/^[^\s@]+@[^\s@]+$/.test(email)) errors.push('メールの形が正しくありません');
  /* ? 内容・話題 */
  return errors;
}

router.post('/api/messages', async (req, res) => {
  const data = await readJson(req, { limit: 10 * 1024 });
  const input = { name: String(data?.name ?? '').trim(), /* ? */ };
  const errors = validate(input);
  if (errors.length > 0) return sendJson(res, 422, { errors });
  const saved = { id: nextId++, ...input };
  messages.push(saved);
  sendJson(res, 201, saved, { Location: `/api/messages/${saved.id}` });
});
```

