# 第22章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part04/ch22-cookie-session/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part04/ch22-cookie-session/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 | ポート |
| --- | --- | --- | --- | --- | --- |
| 1 | 基本 | Cookie ヘッダから1つの値を取り出す、`Set-Cookie` の値を作る | [cookie-value.mjs](cookie-value.mjs)、[cookie-value.test.mjs](cookie-value.test.mjs) | 2, 3 | — |
| 2 | 基本 | 次の1回だけの知らせ（flash）を入れる・取り出す | [flash.mjs](flash.mjs)、[flash.test.mjs](flash.test.mjs) | 7 | — |
| 3 | 基本 | CSRF トークンを作る・持つ・確かめる | [csrf.mjs](csrf.mjs)、[csrf.test.mjs](csrf.test.mjs) | 4.1, 5, 8 | — |
| 4 | 基本 | Cookie と乱数の結果を予想する（調べる問題） | [predict-cookie.mjs](predict-cookie.mjs) | 3, 4 | — |
| 5 | 応用 | Cookie を決まりどおりに読む・書く | [cookie.mjs](cookie.mjs)、[cookie.test.mjs](cookie.test.mjs) | 2, 3 | — |
| 6 | 応用 | 署名付きの値と、鍵の取り替え | [signed.mjs](signed.mjs)、[signed.test.mjs](signed.test.mjs) | 5 | — |
| 7 | 発展 | セッションの保存場所と `withSession` | [session.mjs](session.mjs)、[session.test.mjs](session.test.mjs) | 4, 6 | 空いている番号 |
| 8 | 発展 | ログインのあるサイトの、セッションのバグを直す | [buggy-login.mjs](buggy-login.mjs)、[check-login.sh](check-login.sh) | 4〜8 | 9225 |

**発展**（7・8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

- 問題1〜3・5〜7: `○○.mjs` の「ここを書く」を埋め、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。
- 前の章の部品（`createApp`・`HttpError` など）は、`'#ch17/app.mjs'` のように `#` で始まる名前で読みます。自分の解答で動かしたいときは、[部の README の「切り替え表」](../../README.md)のとおり、`~/dev/part04/package.json` の行を書き換えます。自分で書くファイルでも、前の章の部品は `#` の名前で読んでください（場所で読むと、`HttpError` が2つになり、`instanceof` が合わずに 500 になります）。
- 問題8は `bash check-login.sh` で確かめます。模範解答は、問題5〜7の解答を使います。
- この章の練習問題は、どれも**自分の Mac の中で動かしているサーバ**だけを相手にします。確認スクリプトが「知らない ID」や「CSRF トークンの無いフォーム」を送るのは、自分のサーバがそれを正しく断るかを確かめるためです。

---

## 基本

### 問題1 Cookie ヘッダから1つの値を取り出す、`Set-Cookie` の値を作る

**目的**: `Cookie` ヘッダから1つの値を取り出し、`Set-Cookie` の値を作ります。セッションの部品の最初の2つです。

**作るもの**: [cookie-value.mjs](cookie-value.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `getCookie(header, name)` | 関数 | `Cookie` ヘッダから、`name` の値を返す（無ければ `null`） | する |
| `cookieLine(name, value, maxAge)` | 関数 | 決まった属性を付けた `Set-Cookie` の値を作る | する |

**関数の形**（どちらも **Promise ではない**。投げない）:

| 呼び方 | 受け取るもの | 返すもの |
| --- | --- | --- |
| `getCookie(header, name)` | `req.headers.cookie` の値（文字列か `undefined`）、名前 | 値の文字列か `null` |
| `cookieLine(name, value, maxAge)` | 名前、値、秒の数 | `Set-Cookie` に入れる文字列 |


[cookie-value.mjs](cookie-value.mjs) に、2つの関数を作ってください（本文2・3節）。

- **`getCookie(header, name)`**: `Cookie` ヘッダの値（`'a=1; theme=dark'`）から、`name` の値を取り出す
  - 無ければ `null`。ヘッダが無い（`undefined`）ときも `null`
  - 値は `decodeURIComponent` で戻す。`100%` のように戻せないもの（例外になるもの）は、そのまま返す
  - `;` で区切り、それぞれを最初の `=` で名前と値に分ける。名前と値の前後の空白は取る。`=` の無い部分は飛ばす
  - 同じ名前が2つあれば、最初のもの。`xsid=1` は `sid` ではない（名前がまるごと同じものだけ）
- **`cookieLine(name, value, maxAge)`**: `Set-Cookie` に入れる値を作る
  - `cookieLine('visits', '3', 60)` → `'visits=3; Path=/; Max-Age=60; HttpOnly; SameSite=Lax'`
  - 値は `encodeURIComponent` でエンコードする

| 呼び方 | 戻り値 |
| --- | --- |
| `getCookie('a=1; theme=dark', 'theme')` | `'dark'` |
| `getCookie('a=1', 'theme')`・`getCookie(undefined, 'a')` | `null` |
| `getCookie('name=%E3%81%82', 'name')` | `'あ'` |
| `getCookie('p=100%', 'p')` | `'100%'`（戻せないので、そのまま） |
| `getCookie('sid=1; sid=2', 'sid')` | `'1'`（最初のもの） |
| `getCookie('xsid=1', 'sid')` | `null` |
| `getCookie('t=abc==', 't')` | `'abc=='`（最初の `=` で分ける） |
| `cookieLine('theme', 'ダーク', 60)` | `'theme=%E3%83%80%E3%83%BC%E3%82%AF; Path=/; Max-Age=60; HttpOnly; SameSite=Lax'` |

書く前は、6 個すべてが失敗します。

```sh
$ node --test cookie-value.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文3節の表（`indexOf`・`slice`・`decodeURIComponent`・`encodeURIComponent`）と `samples/cookie-basic.mjs` の `parseCookies`。例外を受け止める `try { … } catch { … }`（第3部 第11章9.1節）。

ヒント2（手順）:

1. `getCookie`: ヘッダが文字列でなければ `null` を返す。
2. `header.split(';')` で1つずつ回し、`part.indexOf('=')` で最初の `=` を探す。`-1` なら次へ。
3. `=` の前を `trim()` したものが `name` と**まるごと同じ**でなければ次へ（`xsid` は `sid` ではない）。
4. 同じなら、`=` の後ろを `trim()` して `decodeURIComponent` で戻し、すぐ `return`。例外なら戻す前の値を `return`。
5. 最後まで見つからなければ `null`。
6. `cookieLine`: テンプレート文字列で、表の形どおりに1行を作る。

ヒント3（骨組み）:

```js
export function getCookie(header, name) {
  if (typeof header !== 'string') return null;
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i === -1) continue;
    if (/* ? 名前の部分 */ !== name) continue;
    const value = /* ? 値の部分 */;
    try {
      return decodeURIComponent(value);
    } catch {
      return /* ? */;
    }
  }
  return null;
}

export function cookieLine(name, value, maxAge) {
  return `${name}=${/* ? */}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax`;
}
```

### 問題2 次の1回だけの知らせ（flash）を入れる・取り出す

**目的**: 次の1回だけ見せる知らせ（flash。「保存しました」など）を、セッションに入れる・取り出す関数を作ります。

**作るもの**: [flash.mjs](flash.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `addFlash(session, message)` | 関数 | セッションの知らせの配列に、1つ足す | する |
| `takeFlash(session)` | 関数 | 知らせの配列を取り出し、セッションからは消す | する |

**関数の形**（どちらも **Promise ではない**。投げない）:

| 呼び方 | 受け取るもの | 返すもの |
| --- | --- | --- |
| `addFlash(session, message)` | セッションの中身のオブジェクト、文 | 何も返さない（`session` を書き換える） |
| `takeFlash(session)` | 同じ | 文の配列（`session.flash` が配列でなければ `[]`） |


本文7節の flash を、いくつでも入れられる形にします。セッションの中身（ふつうのオブジェクト）を受け取る2つの関数を、[flash.mjs](flash.mjs) に作ってください。

- **`addFlash(session, message)`**: `session.flash` という配列の後ろに `message` を足す。配列がまだ無ければ作る
- **`takeFlash(session)`**: `session.flash` の配列を返し、セッションから `flash` を消す（`delete`）。無ければ `[]`

```js
const session = { userId: 1 };
addFlash(session, 'ログインしました');
addFlash(session, '保存しました');
takeFlash(session); // → ['ログインしました', '保存しました']
takeFlash(session); // → []（1回だけ）
session;            // → { userId: 1 }
```

```sh
# 書く前は 6 個のうち 5 個が失敗します
$ node --test flash.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文7節の表（`delete`・`Array.isArray`・`push`）。

ヒント2（手順）:

1. `addFlash`: `session.flash` が配列でなければ `[]` を入れる。それから `push(message)`。
2. `takeFlash`: `session.flash` が配列ならそれ、でなければ `[]` を変数に取っておく。
3. `delete session.flash` でキーを消し、取っておいた配列を返す（`session.flash = []` だとキーが残り、テストが落ちます）。

ヒント3（骨組み）:

```js
export function addFlash(session, message) {
  if (!Array.isArray(session.flash)) /* ? */;
  session.flash.push(message);
}

export function takeFlash(session) {
  const messages = /* ? 配列ならそれ、でなければ [] */;
  delete session.flash;
  return messages;
}
```

### 問題3 CSRF トークンを作る・持つ・確かめる

**目的**: CSRF トークンを作り、セッションに持ち、フォームで送られたものと比べる部品を作ります。別のサイトから勝手にフォームを送られるのを防ぎます。

**作るもの**: [csrf.mjs](csrf.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `newToken()` | 関数 | 32 バイトの乱数から、43 文字のトークンを作る | する |
| `ensureCsrf(session)` | 関数 | セッションにトークンが無ければ作って入れ、そのトークンを返す | する |
| `checkCsrf(session, sent)` | 関数 | 送られたトークンが、セッションのものと同じかを（`timingSafeEqual` で）比べる | する |

**関数の形**（どれも **Promise ではない**。投げない）:

| 呼び方 | 受け取るもの | 返すもの |
| --- | --- | --- |
| `newToken()` | なし | 43 文字の文字列 |
| `ensureCsrf(session)` | セッションの中身 | トークンの文字列（`session.csrf` が文字列でなければ作り直して入れる） |
| `checkCsrf(session, sent)` | セッションの中身、送られた値 | `true`・`false` |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `crypto.randomBytes(32).toString('base64url')` | 本文4.1節 | 推測できない 32 バイトを、43 文字にする |
| `Buffer.from(文字列)` | 第15章 | 文字列をバイト列にする（`timingSafeEqual` はバイト列を比べる） |
| `crypto.timingSafeEqual(a, b)` | 本文5節 | 同じ長さのバイト列を、かかる時間を変えずに比べる。**長さが違うと例外を投げる** |


本文8節の CSRF トークンの部品を、[csrf.mjs](csrf.mjs) に作ってください。

- **`newToken()`**: 推測できないトークン。32 バイトの乱数を base64url にした 43 文字（本文4.1節）
- **`ensureCsrf(session)`**: `session.csrf` が無ければ `newToken()` で作って入れる。あれば作り直さない。どちらも `session.csrf` を返す
- **`checkCsrf(session, sent)`**: フォームから送られてきた `sent` が `session.csrf` と同じなら `true`
  - どちらかが文字列でない（無い）ときは `false`
  - 比べるときは `crypto.timingSafeEqual` を使う（本文5節）。長さが違うときは、その前に `false`

| 呼び方 | 戻り値 |
| --- | --- |
| `newToken()` | `'T8LjoQo0PBFV7IW0lxZ-pQzwm2KrzZtxEE-cojpBJ14'` のような 43 文字（毎回違う） |
| `ensureCsrf({})` | 新しいトークン。渡したオブジェクトの `csrf` にも入る |
| `ensureCsrf({ csrf: 'abc' })` | `'abc'`（作り直さない） |
| `checkCsrf({ csrf: 'abc' }, 'abc')` | `true` |
| `checkCsrf({ csrf: 'abc' }, 'abd')`・`(…, 'ab')` | `false` |
| `checkCsrf({ csrf: 'abc' }, undefined)`・`checkCsrf({}, 'abc')` | `false` |

書く前は、6 個のうち 5 個が失敗します。

```sh
$ node --test csrf.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文4節の表（`crypto.randomBytes(32).toString('base64url')`）と、本文5節の表（`Buffer.from`・`timingSafeEqual` は長さが違うと例外）。

ヒント2（手順）:

1. `newToken`: 32 バイトの乱数を base64url にして返す。
2. `ensureCsrf`: `session.csrf` が無ければ `newToken()` を入れる。最後に `session.csrf` を返す。
3. `checkCsrf`: `session.csrf` と `sent` のどちらかが文字列でなければ `false`。
4. 両方を `Buffer.from` で Buffer にし、`length` が違えば `false`。
5. 同じ長さなら `crypto.timingSafeEqual(a, b)` の結果を返す。

ヒント3（骨組み）:

```js
export function newToken() {
  return crypto.randomBytes(/* ? */).toString('base64url');
}

export function ensureCsrf(session) {
  if (!session.csrf) session.csrf = /* ? */;
  return session.csrf;
}

export function checkCsrf(session, sent) {
  if (typeof session.csrf !== 'string' || typeof sent !== 'string') return false;
  const a = Buffer.from(session.csrf);
  const b = Buffer.from(sent);
  if (/* ? */) return false;
  return crypto.timingSafeEqual(a, b);
}
```

サーバでは、フォームを返すときに `ensureCsrf(req.session)` の値を `<input type="hidden" name="csrf" value="…">` に入れ、POST を受け取ったら `checkCsrf(req.session, form.get('csrf'))` が `false` なら 403 を返します。

### 問題4 Cookie と乱数の結果を予想する（調べる問題）

**目的**: Cookie と乱数の式の結果を、実行する前に予想します。

**作るもの**: 14個の式の予想と、外れたものの理由

[predict-cookie.mjs](predict-cookie.mjs) に 14 個の式があります。[../samples/cookie-basic.mjs](../samples/cookie-basic.mjs) を読んでから、**実行する前に**結果を予想して書き出し、`node predict-cookie.mjs` で確かめてください。

特に、次の3つは理由を説明してください。

- 3番: ブラウザが同じ名前の Cookie を2つ送ってくるのは、どんなときか（ヒント: `Path`）
- 10〜12番: 同じ 32 バイトなのに、長さが違うのはなぜか。Cookie に入れるとき、11番より 12番が向いているのはなぜか
- 14番: `Math.random()` で作った文字列を、セッション ID に使ってはいけないのはなぜか

ヒント1（使うもの）: `samples/cookie-basic.mjs`、本文3節の表、本文4節の表、本文4.1節の「なぜこの出力になるか」（43 文字・44 文字の理由）。

ヒント2（手順）: 1つずつ、`parseCookies` なら「`;` で分ける → 最初の `=` で分ける → 同じ名前は最初 → `%xx` を戻す」の順に、手で追って結果を書きます。長さの問題は「1文字が何ビットか」（16 進数は 4 ビット、base64 は 6 ビット）で割り算します。

---

## 応用

### 問題5 Cookie を決まりどおりに読む・書く

**目的**: Cookie を決まり（名前に使える文字・`SameSite=None` には `Secure` など）どおりに読む・書く・消す関数にします。

**作るもの**: [cookie.mjs](cookie.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `parseCookies(header = '')` | 関数 | `Cookie` ヘッダを、名前と値のオブジェクトにする | する |
| `serializeCookie(name, value, { maxAge, expires, domain, path = '/', httpOnly = true, secure = false, sameSite = 'Lax' } = {})` | 関数 | `Set-Cookie` の値を作る（決まりに合わなければ `TypeError`） | する |
| `clearCookie(name, { path = '/', domain, secure = false, sameSite = 'Lax' } = {})` | 関数 | Cookie を消すための `Set-Cookie` の値を作る | する |

**関数の形**（どれも **Promise ではない**）:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `parseCookies(header)` | ヘッダの値（`undefined` でもよい。文字列でなければ `String(header)` で文字にする） | `{ 名前: 値 }` のオブジェクト | 投げない |
| `serializeCookie(name, value, options)` | 名前、値（`String(value)` で文字にする）、オプション | 文字列 | 表の `TypeError`・`RangeError` |
| `clearCookie(name, options)` | 名前、`path`・`domain`・`secure`・`sameSite` | 文字列（`serializeCookie(name, '', { maxAge: 0, expires: new Date(0), … })` の結果） | `serializeCookie` と同じ |


[cookie.mjs](cookie.mjs) の3つの関数を、次の決まりどおりにしてください。

**`parseCookies(header)`**

- `;` で区切る。前後の空白は取る（`;` の後の空白が無くても、多くても読む）
- 最初の `=` で名前と値に分ける。値の中の `=` はそのまま。`=` の無いものは無視
- 名前に使えない文字（空白、`;`、`=`、`"` など。RFC 6265 の token 以外）を含むもの、空の名前は無視
- 同じ名前は、最初のものを使う
- 値が `"…"` で囲まれていたら外す。`%xx` を戻す。戻せないもの（`100%` など）は、例外にせずそのまま

**`serializeCookie(name, value, options)`**: 次の順に書く。`名前=値; Max-Age; Expires; Domain; Path; HttpOnly; Secure; SameSite`

| こういうとき | どうする |
| --- | --- |
| 値 | `encodeURIComponent` でエンコードする |
| `maxAge` | 0 以上の整数（秒）。違えば `RangeError`。`0` も書く |
| `expires` | `Date`。`toUTCString()` の形で書く。正しくない `Date` は `TypeError` |
| `domain` | 英数字と `.` `-` だけ。違えば `TypeError` |
| `path` | 既定 `/`。`/` で始まり、`;` や空白を含まない。違えば `TypeError` |
| `httpOnly` | 既定 `true` |
| `sameSite` | 既定 `'Lax'`。大文字小文字を問わず `strict`・`lax`・`none` を受け取り、`Strict`・`Lax`・`None` と書く。それ以外は `TypeError`。`null` なら書かない |
| `SameSite=None` で `secure` が無い | `TypeError`（ブラウザが受け付けない） |
| 名前が `__Secure-` で始まる | `secure` が要る。無ければ `TypeError` |
| 名前が `__Host-` で始まる | `secure`、`path` が `/`、`domain` 無し。違えば `TypeError` |
| 名前に使えない文字 | `TypeError`（いちばん先に確かめる） |
| `maxAge`・`expires`・`domain` が `undefined` | その属性を書かない |

**`clearCookie(name, options)`**: Cookie を消す `Set-Cookie`。値は空、`Max-Age=0` と `Expires=Thu, 01 Jan 1970 00:00:00 GMT`。消すときは、作ったときと同じ `path`・`domain` でないと、ブラウザは別の Cookie だと思って消しません。

例外の種類は表のとおりです（テストは種類だけを確かめます）。メッセージは、模範解答では `Cookie の名前に使えない文字があります: "a b"`、`Max-Age は 0 以上の整数（秒）です: 1.5`、`SameSite=None には Secure が要ります` のようにしています。

| 呼び方 | 結果 |
| --- | --- |
| `parseCookies('a=1;b=2;  c=3')` | `{ a: '1', b: '2', c: '3' }` |
| `parseCookies('a=1; a=2; bad name=3; noequal; t="x%20y"')` | `{ a: '1', t: 'x y' }` |
| `parseCookies(undefined)`・`parseCookies('')` | `{}` |
| `serializeCookie('a', 'x y')` | `'a=x%20y; Path=/; HttpOnly; SameSite=Lax'` |
| `serializeCookie('a', 'x', { maxAge: 0, secure: true, sameSite: 'strict' })` | `'a=x; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Strict'` |
| `serializeCookie('a', 'x', { sameSite: null })` | `'a=x; Path=/; HttpOnly'` |
| `serializeCookie('a', 'x', { maxAge: 1.5 })` | `RangeError` |
| `serializeCookie('__Host-sid', 'x', { secure: true, path: '/app' })` | `TypeError` |
| `clearCookie('sid')` | `'sid=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/; HttpOnly; SameSite=Lax'` |

名前が token か（使える文字だけか）は、正規表現（第3部 第11章10節）で調べます。RFC 6265 の token は、英数字と `` !#$%&'*+-.^_`|~ `` の記号です。

3つの関数を、1つずつ作って確かめます。`--test-name-pattern` は、テストの名前が合うものだけを動かします（第2部 第7章）。

| 段階 | 作るもの | 確かめるコマンド | 書く前の失敗 |
| --- | --- | --- | --- |
| 5-1 | `parseCookies` | `node --test --test-name-pattern='^parseCookies' cookie.test.mjs` | 5 個のうち 4 個 |
| 5-2 | `serializeCookie` | `node --test --test-name-pattern='^serializeCookie' cookie.test.mjs` | 5 個すべて |
| 5-3 | `clearCookie`（`serializeCookie` を呼ぶだけ） | `node --test --test-name-pattern='^clearCookie' cookie.test.mjs` | 1 個 |

```sh
$ node --test cookie.test.mjs
```

最初は 11 個のうち 10 個が失敗します。すべて通れば完成です。

ヒント1（使うもの）: 本文3節の表、`samples/cookie-basic.mjs`、正規表現の `test`（第3部 第11章10.1節）、`Number.isInteger`（第18章）、`toUTCString`・`getTime`・`isNaN`（第19章6.2節）、`startsWith`・`toLowerCase`。

ヒント2（手順）:

1. 名前の決まりを、正規表現 `` const TOKEN = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/; `` にする（空の名前も合わない）。
2. `parseCookies`: `cookie-basic.mjs` の形のまま、`!name` の代わりに `!TOKEN.test(name)` で飛ばす。値が2文字以上で `"` で始まり `"` で終われば `slice(1, -1)` で外してから戻す。
3. `serializeCookie`: 名前を確かめる → `名前=エンコードした値` → `maxAge`（`Number.isInteger` と `>= 0`）→ `expires`（`instanceof Date` と `getTime()` が `NaN` でない）→ `domain`（`/^[A-Za-z0-9.-]+$/`）→ `path`（`/^\/[^;\s]*$/`）→ `HttpOnly` → `Secure` → `SameSite` の順に `s += …` で足す。
4. `SameSite` は `{ strict: 'Strict', lax: 'Lax', none: 'None' }` の表を `String(sameSite).toLowerCase()` で引く。無ければ `TypeError`。`None` で `secure` が無ければ `TypeError`。
5. 最後に `__Secure-`・`__Host-` の決まりを確かめる。
6. `clearCookie`: `serializeCookie(name, '', { maxAge: 0, expires: new Date(0), path, domain, secure, sameSite })`。

ヒント3（骨組み）:

```js
const SAME_SITE = { strict: 'Strict', lax: 'Lax', none: 'None' };

export function serializeCookie(name, value, { maxAge, expires, domain, path = '/', httpOnly = true, secure = false, sameSite = 'Lax' } = {}) {
  if (!TOKEN.test(name)) throw new TypeError(`Cookie の名前に使えない文字があります: ${JSON.stringify(name)}`);
  let s = `${name}=${encodeURIComponent(String(value))}`;
  if (maxAge !== undefined) {
    if (/* ? 整数でない、または負 */) throw new RangeError(`Max-Age は 0 以上の整数（秒）です: ${maxAge}`);
    s += `; Max-Age=${maxAge}`;
  }
  // expires・domain・path・HttpOnly・Secure を同じ形で
  if (sameSite !== undefined && sameSite !== null) {
    const v = SAME_SITE[/* ? */];
    if (!v) throw new TypeError(`SameSite は Strict・Lax・None のどれか: ${sameSite}`);
    if (v === 'None' && !secure) throw new TypeError('SameSite=None には Secure が要ります');
    s += `; SameSite=${v}`;
  }
  if (name.startsWith('__Secure-') && !secure) throw new TypeError(/* ? */);
  if (name.startsWith('__Host-') && (/* ? 3つの条件 */)) throw new TypeError(/* ? */);
  return s;
}
```

### 問題6 署名付きの値と、鍵の取り替え

**目的**: HMAC で、書き換えられたら分かる値を作り、鍵を取り替えても前の鍵の値を読めるようにします。署名付きの Cookie の仕組みです。

**作るもの**: [signed.mjs](signed.mjs) に、次の6個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `checkSecret(secret)` | 関数 | 鍵が 32 文字以上の文字列かを確かめ、違えば `TypeError` を投げる | しない |
| `mac(value, secret)` | 関数 | 値の HMAC（SHA-256）を base64url で返す。`sign` と `unsign` の両方で使う | しない |
| `sign(value, secrets)` | 関数 | 値の後ろに `.` と署名を付ける（鍵の配列なら最初の鍵で） | する |
| `unsign(signed, secrets)` | 関数 | 署名を確かめ、正しければ元の値を、だめなら `null` を返す（鍵の配列ならどれかで合えばよい） | する |
| `signJson(data, secrets, { now = Date.now } = {})` | 関数 | データと時刻（`iat`）を JSON にして署名する | する |
| `unsignJson(token, secrets, { maxAgeMs, now = Date.now } = {})` | 関数 | 署名と期限を確かめ、正しければデータを、だめなら `null` を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**（どれも **Promise ではない**）:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `sign(value, secrets)` | 値（`String(value)` で文字にして署名する）、鍵か鍵の配列 | `値.署名` の文字列 | 最初の鍵が 32 文字より短い・文字列でなければ `` TypeError(`鍵は 32 文字以上の文字列にしてください`) `` |
| `unsign(signed, secrets)` | 署名付きの文字列（文字列でなければ `null`）、鍵か鍵の配列 | 値の文字列か `null` | 鍵の**どれか**が短ければ `TypeError` |
| `signJson(data, secrets, { now })` | JSON にできる値、鍵、今の時刻（ミリ秒）を返す関数 | 署名付きの文字列 | 同じ |
| `unsignJson(token, secrets, { maxAgeMs, now })` | 署名付きの文字列、鍵、オプション（`maxAgeMs` が無ければ期限を見ない） | `data` か `null` | 同じ（読めないものは `null`） |
| `checkSecret(secret)`・`mac(value, secret)` | 鍵・値と鍵 | 何も返さない・43 文字の署名 | `checkSecret` は `TypeError` |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `crypto.createHmac('sha256', 鍵).update(値).digest('base64url')` | 本文5節（第8章） | HMAC の署名を 43 文字で |
| `[secrets].flat()` | 第11章 | 文字列でも配列でも、配列にそろえる（`['k']`・`['k1', 'k2']`） |
| `文字列.lastIndexOf('.')` | 第11章 | 最後の `.` の位置（無ければ `-1`） |
| `Buffer.from(JSON.stringify(x)).toString('base64url')`・`Buffer.from(s, 'base64url').toString('utf8')` | 第15章 | base64url にする・戻す |
| `crypto.timingSafeEqual` | 問題3 | 長さが同じときだけ比べる |


[signed.mjs](signed.mjs) の4つの関数を作ってください（本文5節）。

**`sign(value, secrets)`**: `値.署名` を返す。署名は HMAC-SHA256 を base64url にしたもの。`secrets` は鍵の文字列か、鍵の配列（**最初の鍵**で署名する）。

**`unsign(signed, secrets)`**: 署名が正しければ値を、正しくなければ `null` を返す。

- 値の中に `.` があってもよい（**最後の** `.` で分ける）。`.` が無い、`.` の前が空（`'.abc'`）、`signed` が文字列でないときは `null`
- `secrets` が配列なら、どの鍵で署名したものでも通す（鍵を取り替えた直後のため）
- 比べるときは `crypto.timingSafeEqual` を使う（長さが違うと例外を投げるので、先に長さを比べる）

**`signJson(data, secrets, { now })`**: `{ d: data, iat: いまの時刻 }` を JSON にし、base64url にしてから署名する。

**`unsignJson(token, secrets, { maxAgeMs, now })`**: 署名を確かめ、`data` を返す。署名が正しくない・JSON として読めない・`iat` が数でない・`maxAgeMs` より古い（`now() - iat > maxAgeMs`）ときは `null`。

どの関数も、鍵が 32 文字より短ければ `TypeError` を投げます。

| 呼び方（`K1`・`K2` は 32 文字以上の鍵） | 戻り値 |
| --- | --- |
| `sign('user=1', K1)` | `'user=1.'` + 43 文字の署名 |
| `unsign(sign('user=1', K1), K1)` | `'user=1'` |
| `unsign(sign('user=1', K1), K2)` | `null`（鍵が違う） |
| `unsign('user=2.' + 署名, K1)`（署名は `user=1` のもの） | `null`（中身が違う） |
| `unsign('user=1', K1)` | `null`（`.` が無い） |
| `unsign(sign('a.b', K1), K1)` | `'a.b'`（最後の `.` で分ける） |
| `sign('x', 'short')` | `TypeError` |
| `sign('u', [K2, K1])` | `sign('u', K2)` と同じ（最初の鍵） |
| `unsign(sign('u', K1), [K2, K1])` | `'u'`（前の鍵でも通す） |
| `signJson({ id: 1 }, K1, { now: () => 1000 })` | `'eyJkIjp7ImlkIjoxfSwiaWF0IjoxMDAwfQ.'` + 署名（`.` の前は `{"d":{"id":1},"iat":1000}` の base64url） |
| `unsignJson(上, K1, { maxAgeMs: 60000, now: () => 61001 })` | `null`（60001 ミリ秒たった） |
| `unsignJson(上, K1, { maxAgeMs: 60000, now: () => 61000 })` | `{ id: 1 }` |
| `unsignJson('ただの文字列', K1)` | `null`（例外にしない） |

| 段階 | 作るもの | 確かめるコマンド | 書く前の失敗 |
| --- | --- | --- | --- |
| 6-1 | 鍵1つの `sign`・`unsign` と、鍵の長さ | `node --test --test-name-pattern='^(sign\|unsign\|値の中\|鍵は)' signed.test.mjs` | 7 個のうち 6 個 |
| 6-2 | 鍵の配列 | `node --test --test-name-pattern='鍵の取り替え' signed.test.mjs` | 1 個 |
| 6-3 | `signJson`・`unsignJson` | `node --test --test-name-pattern='Json' signed.test.mjs` | 3 個すべて |

`|` は「または」です。6-1 は、名前が `sign`・`unsign`・`値の中`・`鍵は` で始まるテストを動かします（`signJson` で始まるものも入ります。6-3 で通ります）。

```sh
$ node --test signed.test.mjs
```

最初は 8 個のうち 7 個が失敗します。すべて通れば完成です。`timingSafeEqual` を使っているかは、テストでは確かめられません。自分で読んで確かめてください。

ヒント1（使うもの）: 本文5節の `my-sign.mjs` と、その後ろの表（`createHmac`・`lastIndexOf`・`timingSafeEqual`・base64url と JSON・`[x].flat()`）。

ヒント2（手順）:

1. 鍵を確かめる関数 `checkSecret(secret)` を作る（文字列で 32 文字以上でなければ `TypeError`）。
2. `sign`: `const [current] = [secrets].flat();` で最初の鍵を取り、確かめてから `値.HMAC` を返す。
3. `unsign`: `const list = [secrets].flat();` の全部を確かめる。`signed` が文字列でなければ `null`。`lastIndexOf('.')` で分ける（`0` 以下なら `null`）。
4. `list` の鍵を1つずつ使って署名を計算し、長さが同じで `timingSafeEqual` が `true` なら値を返す。どれも違えば `null`。
5. `signJson`: `{ d: data, iat: now() }` を `JSON.stringify` → `Buffer.from(…).toString('base64url')` → `sign`。base64url にするのは、JSON の中の `.` で署名の区切りがずれないようにするためです。
6. `unsignJson`: `unsign` → `null` ならそのまま `null`。`Buffer.from(…, 'base64url').toString('utf8')` を `JSON.parse`（`try` で、例外なら `null`）。`iat` が数でなければ `null`。`maxAgeMs` があり、`now() - iat > maxAgeMs` なら `null`。最後に `d` を返す。

ヒント3（骨組み）:

```js
const mac = (value, secret) => crypto.createHmac('sha256', secret).update(value).digest('base64url');

export function unsign(signed, secrets) {
  const list = [secrets].flat();
  list.forEach(checkSecret);
  if (typeof signed !== 'string') return null;
  const i = signed.lastIndexOf('.');
  if (i <= 0) return null;
  const value = signed.slice(0, i);
  const given = Buffer.from(signed.slice(i + 1));
  for (const secret of list) {
    const expected = Buffer.from(/* ? */);
    if (/* ? 長さが同じ */ && crypto.timingSafeEqual(given, expected)) return value;
  }
  return null;
}
```

---

## 発展

### 問題7 セッションの保存場所と `withSession`

**目的**: セッションの保存場所と、ハンドラを包んで `req.session` を使えるようにする `withSession` を作ります。第4部の成果物の掲示板のログインで使います。

**作るもの**: [session.mjs](session.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `newSessionId()` | 関数 | 32 バイトの乱数から、43 文字のセッション ID を作る | する |
| `class SessionStore` | クラス | セッションの中身と期限を持つ保存場所（`create`・`get`・`set`・`destroy` などのメソッドは問題の表のとおり） | する |
| `withSession(handler, store, { cookieName = 'sid', secure = false } = {})` | 関数 | ハンドラを包み、Cookie からセッションを読み、終わったら保存する | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `newSessionId()` | なし | 43 文字の文字列（Promise ではない） | 投げない |
| `new SessionStore({ ttlMs, now })` | 期限のミリ秒（既定 30 分）、今の時刻を返す関数（既定 `Date.now`） | 保存場所 | 投げない |
| `store.create(data = {})`・`get(id)`・`set(id, data)`・`destroy(id)`・`regenerate(oldId, data = {})`・`prune()` | 上の表 | ID・中身か `null`・何も返さない・何も返さない・新しい ID・消した数（どれも **Promise ではない**） | 投げない |
| `store.size`・`store.ttlMs` | （getter。ひな形は `ttlMs` をふつうのプロパティで持っています） | 数 | — |
| `withSession(handler, store, options)` | ハンドラ、`SessionStore`、オプション | 新しいハンドラ `(req, res) => handler(req, res) の戻り値`（`withSession` 自身は Promise ではない） | 投げない |
| `req.regenerateSession()`・`req.destroySession()` | なし | 何も返さない | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `parseCookies`・`serializeCookie`・`clearCookie` | 問題5 | Cookie を読む・`Set-Cookie` を作る・消す `Set-Cookie` を作る |
| `Map` の `set`・`get`・`delete`・`size`、`for (const [id, entry] of map)` | 第11章7.4節 | 保存・取り出す・消す・数・全部を見る（見ている途中で `delete` してよい） |
| `res.writeHead` を包む | 本文4.4節 | `const writeHead = res.writeHead; res.writeHead = function (...args) { …; return writeHead.apply(this, args); }`。`res.end` だけで返すときも、Node.js の中で `writeHead` が呼ばれる |
| `res.getHeader('Set-Cookie')`・`res.hasHeader(名前)` | 本文4.4節の表 | もう付いているヘッダ（無ければ `undefined`。1つなら文字列、いくつもなら配列） |


[session.mjs](session.mjs) に、セッションの仕組みを作ってください。Cookie の関数は、問題5の自分の解答か `../solutions/cookie.mjs` を `import` し直して使ってください（問題のファイルは、いまはサンプルの簡単な版を読んでいます）。

**`newSessionId()`**: 32 バイトの乱数を base64url にしたもの（43 文字）。

**`SessionStore`**（`new SessionStore({ ttlMs, now })`）: セッションの中身をメモリの `Map` に置く。

| メソッド | すること |
| --- | --- |
| `create(data)` | 新しい ID（`newSessionId()`）で、期限を「いまから `ttlMs`」にして保存し、ID を返す |
| `get(id)` | 中身を返す。無い・期限切れ（期限の時刻が `now()` と同じか前）なら `null`（期限切れなら消す） |
| `set(id, data)` | 保存し、期限を「いまから `ttlMs`」に延ばす |
| `destroy(id)` | 消す |
| `regenerate(oldId, data)` | 古い ID を消し、新しい ID で `data` を保存して、新しい ID を返す |
| `prune()` | 期限切れを全部消し、消した数を返す |
| `size` | いくつ保存しているか |

**`withSession(handler, store, { cookieName = 'sid', secure = false })`**: ハンドラを包み、次のようにする。

- Cookie の ID が `store` にあれば、その中身を `req.session` に入れる。**無い ID（期限切れ、作っていない ID）は使わない**。そのときは `req.session = {}` で始め、新しい ID は保存するときに作る
- `req.regenerateSession()`: 今のセッションを消し、`req.session = {}` にする。新しい ID は保存するときに作る（ログインのとき使う）
- `req.destroySession()`: 今のセッションを消し、Cookie も消す（ログアウトのとき使う）
- レスポンスのヘッダを書く直前（`res.writeHead` を包む）に保存して、`Set-Cookie` を付ける。属性は `HttpOnly`・`SameSite=Lax`・`Path=/`・`Max-Age`（`ttlMs` を秒にしたもの）。`Cache-Control: no-store` も付ける
- 中身が空で、ID も無いセッションは保存せず、Cookie も送らない（ページを見に来ただけの客ごとに保存しないため）。ただし `req.destroySession()` を呼んでいて、リクエストに Cookie の ID が付いていたなら、`clearCookie(cookieName, { secure })` の行を送る
- それ以外は、ID があれば `store.set(id, req.session)`、無ければ `store.create(req.session)` で新しい ID を作り、`serializeCookie(cookieName, id, { maxAge: Math.ceil(store.ttlMs / 1000), httpOnly: true, secure, sameSite: 'Lax' })` の行を送る。`Cache-Control` は、ハンドラが付けていなければ `no-store` を付ける
- ハンドラが先に `Set-Cookie` を付けていたら、消さずに、その後ろに足す（`setHeader('Set-Cookie', [前のもの…, 足すもの])`）
- 包んだ `writeHead` は1回だけ動けばよい（中で `res.writeHead` を元に戻す）

| 段階 | 作るもの | 確かめるコマンド | 書く前の失敗 |
| --- | --- | --- | --- |
| 7-1 | `newSessionId` | `node --test --test-name-pattern='^newSessionId' session.test.mjs` | 1 個 |
| 7-2 | `SessionStore`（中身と期限を `{ data, expires }` で持つ） | `node --test --test-name-pattern='^SessionStore' session.test.mjs` | 4 個のうち 3 個 |
| 7-3 | `withSession` | `node --test --test-name-pattern='^withSession' session.test.mjs` | 6 個すべて |

`withSession` が送る `Set-Cookie` の例（`ttlMs` が 30 分のとき）: `sid=（43 文字）; Max-Age=1800; Path=/; HttpOnly; SameSite=Lax`。ログアウトでは `clearCookie('sid')` の行を送ります。

```sh
$ node --test session.test.mjs
```

最初は 11 個のうち 10 個が失敗します。すべて通れば完成です。

ヒント1（使うもの）: 本文4節の `my-session.mjs`（`Map`）、本文4.2節（期限）、本文4.4節の `hook-writehead.mjs` と表（`writeHead` を包む・`getHeader`・`Object.keys(…).length`）、問題5の `serializeCookie`・`clearCookie`。クラスの `#` の付いたフィールドは第3部 第11章5.2節です。

ヒント2（手順）:

1. 7-1: `newSessionId` を `randomBytes(32)` の base64url にする。
2. 7-2: `Map` には `{ data, expires: now() + ttlMs }` を入れる。`get` は、無ければ `null`、`expires <= now()` なら消して `null`、それ以外は `data`。`set` は期限を延ばして入れ直す。`regenerate` は `destroy(oldId)` してから `create(data)`。`prune` は `for (const [id, entry] of map)` で切れたものを消して数える。
3. 7-3: Cookie の ID を読み、`store.get` で中身があるときだけ `id` にする（無い ID は使わない）。`req.session` は中身か `{}`。
4. `req.regenerateSession`: `id` があれば `store.destroy(id)`、`id = null`、`req.session = {}`。`req.destroySession` も同じで、「消した」印を立てる。
5. `res.writeHead` を包む。中で: 中身が空で `id` も無いなら保存しない（消した印があり、Cookie が来ていたなら `clearCookie` を送る）。そうでなければ `id` があれば `store.set`、無ければ `id = store.create(req.session)`。`serializeCookie` で Cookie を作り、`Cache-Control: no-store` を付ける。
6. ハンドラが先に入れた `Set-Cookie` を消さないように、`getHeader('Set-Cookie')` と合わせた配列で `setHeader` する。最後に、もとの `writeHead` を呼ぶ。

ヒント3（骨組み）:

```js
export function withSession(handler, store, { cookieName = 'sid', secure = false } = {}) {
  return (req, res) => {
    const cookieId = parseCookies(req.headers.cookie)[cookieName];
    const existing = cookieId ? store.get(cookieId) : null;
    let id = existing ? cookieId : null;
    let destroyed = false;
    req.session = existing ?? {};
    req.regenerateSession = () => { /* ? */ };
    req.destroySession = () => { /* ? destroyed = true も */ };

    const writeHead = res.writeHead;
    res.writeHead = function (...args) {
      res.writeHead = writeHead;
      const cookies = [];
      const empty = Object.keys(req.session).length === 0;
      if (empty && !id) {
        if (destroyed && cookieId) cookies.push(clearCookie(cookieName, { secure }));
      } else {
        if (id) store.set(id, req.session);
        else id = /* ? */;
        cookies.push(serializeCookie(cookieName, id, { maxAge: Math.ceil(store.ttlMs / 1000), httpOnly: true, secure, sameSite: 'Lax' }));
        this.setHeader('Cache-Control', 'no-store');
      }
      if (cookies.length) {
        const prev = this.getHeader('Set-Cookie');
        this.setHeader('Set-Cookie', [...(prev === undefined ? [] : [prev].flat()), ...cookies]);
      }
      return writeHead.apply(this, args);
    };
    return handler(req, res);
  };
}
```

`store.ttlMs` を読めるように、`SessionStore` に `get ttlMs() { return this.#ttlMs; }` を足します（ひな形のように `this.ttlMs` に入れてあるなら、そのままで読めます）。

### 問題8 ログインのあるサイトの、セッションのバグを直す

**目的**: ログイン・ログアウトのあるサイトの、セッションのバグを確認スクリプトの `[NG]` を手がかりに見つけて直します。

**作るもの**: 直した [buggy-login.mjs](buggy-login.mjs)。模範解答は、直すときに補助の関数を5個足しています。名前を見ると直し方のヒントになってしまうので、一覧は模範解答で見てください。関数を足さずに直してもかまいません。

[buggy-login.mjs](buggy-login.mjs) は、ログイン・ログアウトのあるサイトです。確認スクリプトを動かすと、22 個のうち 14 個が失敗します。

```sh
$ bash check-login.sh
```

確認スクリプトが確かめること（直す前に `[NG]` になるものに ✗）と、直すときに使う部品です。

| 番号 | 確かめること | 直す前 | 使う部品 |
| --- | --- | --- | --- |
| 1・2 | ID は 43 文字の base64url、客ごとに別 | ✗・○ | 本文4.1節、問題7の `newSessionId` |
| 3・4 | Cookie に `HttpOnly`・`SameSite=Lax` | ✗・✗ | 問題5の `serializeCookie` |
| 5 | 知らない ID（`my-own-made-up-id`）は使わない | ✗ | 問題7の `withSession` |
| 6・17 | CSRF トークンの無いログイン・ログアウトは 403 | ✗・✗ | 問題3の `ensureCsrf`・`checkCsrf` |
| 7・8・10 | 失敗は 303 で `/login`、知らせは「ユーザー名かパスワードが違います」、無いユーザーでも同じ | ○・✗・✗ | 本文6.4節 |
| 9 | 知らせは1回だけ | ✗ | 問題2の `addFlash`・`takeFlash` |
| 11〜13 | 正しければ 303 で `/`、ID が変わる、新しい ID で `/me` は 200 | ○・✗・○ | `req.regenerateSession()`（本文6.2節） |
| 14 | `/me` に `Cache-Control: no-store` | ✗ | `withSession` |
| 15・16 | ログイン前の ID・Cookie 無しでは 401 | ✗・○ | 古い ID を消す（`regenerate`） |
| 18・19 | ログアウトは 303 で `/login`、その ID はもう使えない | ○・✗ | `req.destroySession()`（本文6.3節） |
| 20・21 | 期限の前は 200、最後に使ってから 1.5 秒で 401 | ○・✗ | `SessionStore` の `ttlMs` |
| 22 | サーバが動いている | ○ | |

| メソッドとパス | すること |
| --- | --- |
| `GET /` | ログインしていれば名前とログアウトのボタン、していなければログインへのリンク |
| `GET /login` | ログインのフォーム（CSRF トークンを隠して入れる） |
| `POST /login` | 正しければ 303 で `/`、違えば 303 で `/login` と知らせ（flash） |
| `POST /logout` | セッションを消して、303 で `/login` |
| `GET /me` | ログインしていれば `200 {"name":"…"}`、していなければ 401 |

ユーザーは `alice` / `dev-only-password` と `bob` / `another-dev-password` です（この練習用のもの）。確認スクリプトは、期限を確かめるため、環境変数 `SESSION_TTL_MS=1500`（1.5 秒）でサーバを起動します。

直し方は自由です。問題5〜7の関数と、第17〜21章の部品を使って書き直してもかまいません（模範解答はそうしています）。パスワードも、本文6.1節のとおりハッシュで持つようにしてください（確認スクリプトでは確かめられません）。

ヒント1（使うもの）: 上の「確認スクリプトが確かめること」の表の「使う部品」の列。問題5〜7の自分の解答（か `../solutions/` の `cookie.mjs`・`session.mjs`・`csrf.mjs`・`flash.mjs`）、第17章の `createApp`・`HttpError`、第18章の `Router`、第20章の `readForm`、第21章の `html` タグ。

ヒント2（手順）:

1. まず `bash check-login.sh` で、どの番号が `[NG]` かを見る。
2. 自作の `parseCookies`・`sessions`・`nextId` をやめ、`const store = new SessionStore({ ttlMs: TTL_MS })` と `withSession(handler, store)` に置き換える（1〜5・14・20・21 が直る）。
3. `GET /login` で `ensureCsrf(req.session)` をフォームに入れ、`POST /login`・`POST /logout` の最初で `checkCsrf` が `false` なら 403（6・17）。
4. ログインの失敗は、ユーザーがいてもいなくても `addFlash(req.session, 'ユーザー名かパスワードが違います')` して 303。`GET /login` で `takeFlash` して表示する（8〜10）。
5. 成功したら `req.regenerateSession()` してから `req.session.user = name`、303 で `/`（12・15）。
6. ログアウトは `req.destroySession()` してから 303 で `/login`（19）。
7. パスワードを本文6.1節のとおり scrypt のハッシュにする（`samples/login-demo.mjs` が見本）。

ヒント3（骨組み）:

```js
const store = new SessionStore({ ttlMs: TTL_MS });

async function handler(req, res) {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'POST' && url.pathname === '/login') {
    const form = await readForm(req);
    if (!checkCsrf(req.session, form.get('csrf'))) return sendText(res, 403, 'フォームが古いか、別のページから送られました');
    const name = form.get('name') ?? '';
    if (!(await verifyPassword(name, form.get('password') ?? ''))) {
      addFlash(req.session, /* ? */);
      return redirect(res, '/login', 303);
    }
    req.regenerateSession();
    req.session.user = name;
    return redirect(res, '/', 303);
  }
  // GET /・GET /login・POST /logout・GET /me も同じように
}

http.createServer(withSession(handler, store)).listen(PORT, '127.0.0.1');
```

`sendText`・`redirect` は第17章の `solutions/send.mjs`、`verifyPassword` は `login-demo.mjs` の形で自分で書きます。

