# 第22章 Cookie とセッションを自作する

HTTP は、1回のリクエストと1回のレスポンスで話が終わる決まりです。サーバは、さっき来た人と今来た人が同じ人かを、何もしなければ知りません（第2部 第7章）。
「ログインしたまま」「カートに入れたまま」を作るには、ブラウザに小さな札（**Cookie**）を持たせ、リクエストのたびに見せてもらいます。その札とサーバの記録を結び付けたものが**セッション**です。
この章では、Flask の `session` がしてくれていたことを、Cookie の読み書き、推測できない ID、署名、ログインとログアウトの順に、自分で作って確かめます。

| 項目 | 内容 |
| --- | --- |
| 所要時間の目安 | 5〜6時間 |
| 前提 | 第17章（`createApp`、`HttpError`）、第18章（Router）、第20章（`readForm`、PRG の 303）、第21章（`html` タグ）、第2部 第7章（Cookie とセッションの考え方）、第3部 第15章（Buffer）・第16章（環境変数） |
| この章のゴール | `Set-Cookie` の属性（`HttpOnly`・`Secure`・`SameSite`・`Path`・`Max-Age`）の意味を説明できる / 推測できないセッション ID を作り、中身をサーバに置ける / 署名付きの値の仕組みと、暗号化との違いを説明できる / ログインで ID を作り直し、ログアウトでサーバからも消せる / flash と CSRF トークンを作れる |

| フォルダ | 中身 |
| --- | --- |
| [samples/](samples/) | 本文で書くプログラムの完成形（`visits.mjs`・`my-session.mjs`・`random-id.mjs`・`hook-writehead.mjs`・`my-sign.mjs`）と、Cookie のやりとり、セッション、署名、ログインを確かめるプログラム |
| [exercises/](exercises/) | 練習問題 |
| [solutions/](solutions/) | 模範解答（練習問題5・7の `cookie.mjs`・`session.mjs` は、成果物の掲示板でも使います） |

> **読み方**
> - この章のコマンドは、`~/dev/part04/ch22-cookie-session/` で実行します（第17章で第4部のフォルダを `~/dev/part04` にコピーしてあります）。
>
>   ```sh
>   $ cd ~/dev/part04/ch22-cookie-session
>   ```
>
> - 「**手を動かす**」の所は、新しいファイルに書いて動かしてください。ファイルの完成形は `samples/` にあります。「中身は読まなくてよい」と書いたサンプルは、動かして結果を見るだけで十分です。
> - 「手を動かす」のサーバは 9226 番を使います。次のサーバを動かす前に `Ctrl+C` で止めてください。
> - サンプルと練習問題の一部は、第17〜21章の模範解答とサンプルを `import` して使います。外部のパッケージは使わないので、`npm install` は不要です。
> - この章のプログラムと練習問題は、どれも自分の Mac の中で動かしているサーバだけを相手にします。

## この章で学ぶことを、後でどこで使うか

| この章で学ぶこと | 後で使う場面 |
| --- | --- |
| `Set-Cookie` と属性（2・3節） | 第4部の成果物（ログイン）、第5部の `res.cookie` |
| Cookie には ID だけ、中身はサーバ（4節） | 第4部の成果物、第6部（セッションをデータベースに置く） |
| 署名（HMAC）と `timingSafeEqual`（5節） | 第7部・第10部（トークン、JWT） |
| ログインとログアウト、パスワードのハッシュ（6節） | 第4部の成果物、第10部 第51章 |
| flash と CSRF トークン（7・8節） | 第4部の成果物、第10部 第55章 |

---

## 1. Flask がしてくれていたこと

Flask では、次のように書きました。

```python
app.secret_key = os.environ['SECRET_KEY']

@app.post('/login')
def login():
    user = find_user(request.form['name'], request.form['password'])
    if user is None:
        flash('ユーザー名かパスワードが違います')
        return redirect(url_for('login_form'))
    session['user_id'] = user.id
    return redirect(url_for('index'))
```

ここで Flask がしていたことを、順に整理します。

- `session` は、辞書のように使える「この人のための入れ物」です。次のリクエストでも、同じ人なら同じ中身が入っています
- Flask の `session` は、中身を**サーバに置かず**、JSON にして、**署名**を付けて、Cookie に入れてブラウザに持たせていました。署名には `secret_key` を使います（中で使われている itsdangerous というライブラリの仕事です）。署名があるので、ブラウザ側で中身を書き換えると、Flask は「正しくない」と気づいて、その Cookie を捨てます
- ただし、中身は**暗号化されていません**。Cookie の値の前半は base64 で、だれでも元に戻して読めます（5節）
- `flash()` は「次のページで1回だけ表示する知らせ」で、これも `session` の中に入れていました
- `Set-Cookie` には、`HttpOnly` などの属性を、Flask の設定（`SESSION_COOKIE_HTTPONLY` など）に従って付けていました

Node.js の `node:http` には、Cookie を読む関数も、セッションも入っていません。この章では、Flask の方法（署名付き Cookie）と、もう1つのよくある方法（Cookie には ID だけ、中身はサーバ）の両方を作ります。

## 2. Cookie の仕組み

サーバは、レスポンスの `Set-Cookie` ヘッダで、Cookie を渡します。ブラウザはそれを覚えておき、同じサイトへのリクエストに `Cookie` ヘッダで付けて送ります。

```
HTTP/1.1 200 OK
Set-Cookie: visits=1; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax
Set-Cookie: theme=%E3%83%80%E3%83%BC%E3%82%AF; Path=/; SameSite=Lax

GET / HTTP/1.1
Cookie: visits=1; theme=%E3%83%80%E3%83%BC%E3%82%AF
```

- `Set-Cookie` は、Cookie 1つにつき1行です。Node.js では `res.setHeader('Set-Cookie', [1つ目, 2つ目])` のように配列で渡します
- ブラウザが送ってくる `Cookie` には、名前と値しかありません。属性（いつまで、など）は送られてきません

[samples/cookie-demo.mjs](samples/cookie-demo.mjs) で確かめてください。

```sh
$ node samples/cookie-demo.mjs   # ブラウザで http://127.0.0.1:9220/ を何度か開く（中身は読まなくてよい）
```

### 2.1 属性

| 属性 | 意味 | 付けないと |
| --- | --- | --- |
| `Max-Age=秒` / `Expires=日時` | いつまで覚えておくか。`Max-Age=0` で消す | ブラウザを閉じると消える（セッション Cookie） |
| `Path=/` | このパスより下へのリクエストにだけ送る | `Set-Cookie` を返したページのパスで決まり、分かりにくい。いつも `Path=/` を付ける |
| `Domain=example.com` | サブドメイン（`a.example.com`）にも送る | 返したホストにだけ送る（こちらのほうが狭くて安全） |
| `HttpOnly` | ページの JavaScript（`document.cookie`）から読めない | ページの JavaScript から読める |
| `Secure` | HTTPS のときだけ送る | HTTP でも送る（途中で読まれる） |
| `SameSite=Lax` | 別のサイトから来たリクエストには、ふつうのリンクで移動するとき以外は送らない（8節） | ブラウザによって違う。Chromium は `Lax` とみなす |

`cookie-demo.mjs` のページでは、`HttpOnly` の付いた `visits` は `document.cookie` に出てこず、付けていない `theme` だけが出てきます。**セッションの Cookie には、必ず `HttpOnly` を付けます。** 第21章のエスケープの付け忘れがあっても、ページの JavaScript からセッションの ID を読まれずに済みます。

`Secure` は、HTTPS で公開するときには必ず付けます。この教材のサーバは `http://127.0.0.1` で動かすので、`Secure` を付けると Cookie が保存されないブラウザがあります（Chromium と Firefox は `localhost`・`127.0.0.1` を例外として扱いますが、Safari は扱いが異なります）。そのため、この章では `secure` をオプションにして、既定を `false` にしています。HTTPS の仕組みは第2部 第8章で見ました。HTTPS で公開するのは第12部です。

### 2.2 名前の頭の決まり

名前が `__Host-` で始まる Cookie は、`Secure` が付いていて、`Path=/` で、`Domain` が無いときだけ、ブラウザが受け付けます。サブドメインや別のパスから、同じ名前の Cookie を上書きされないための決まりです。HTTPS で公開するなら、セッションの Cookie の名前は `__Host-sid` のようにするのがおすすめです。

### 2.3 Cookie は利用者のもの

Cookie はブラウザの中にあるので、利用者は DevTools でいつでも見られ、書き換えられます。`cookie-demo.mjs` の訪問回数は、利用者が好きな数にできます。**Cookie の値は、ボディやクエリと同じ「客から来たもの」です。** 「ログインしている」「管理者だ」のような大事なことを、そのまま Cookie に書いてはいけません。それを解決するのが、4節（中身をサーバに置く）と5節（署名する）です。

## 3. Cookie を読む・書く

[samples/cookie-basic.mjs](samples/cookie-basic.mjs) に、いちばん簡単な関数があります。

```js
parseCookies('a=1; b=hello%20world')        // { a: '1', b: 'hello world' }
serializeCookie('visits', '3', { maxAge: 60 })  // 'visits=3; Path=/; Max-Age=60; HttpOnly; SameSite=Lax'
```

| 書き方 | 何をするか | 例 → 結果 |
| --- | --- | --- |
| `parseCookies(ヘッダ)` | `Cookie` ヘッダの文字列を、名前 → 値のオブジェクトにする。ヘッダが無ければ `{}` | `parseCookies('a=1; b=x')` → `{ a: '1', b: 'x' }` |
| `serializeCookie(名前, 値, { maxAge, path, httpOnly, secure, sameSite })` | `Set-Cookie` に入れる1行を作る。既定は `Path=/`・`HttpOnly`・`SameSite=Lax` | 上の例の2行目 |
| `encodeURIComponent(文字列)` | `;`・空白・日本語などを `%xx` にする | `encodeURIComponent('a b;c')` → `'a%20b%3Bc'` |
| `decodeURIComponent(文字列)` | `%xx` を文字に戻す。読めないと `URIError` を投げる | `decodeURIComponent('100%')` → `URIError: URI malformed` |
| `str.indexOf('=')` と `slice` | 最初の `=` の位置で、名前と値に分ける（第18章） | `'t=ab=='.indexOf('=')` → `1` |
| `Object.hasOwn(obj, 名前)` | もう入れた名前か（第19章） | 2つ目の同じ名前を飛ばすのに使う |

- 値は `encodeURIComponent` でエンコードしておきます。Cookie の値には、`;`・空白・`,`・`"`・日本語をそのまま入れられないからです。読むときは `decodeURIComponent` で戻します
- 同じ名前の Cookie が2つ来たら、最初のものを使います。`Path` が違う同じ名前の Cookie があると、両方が送られてくるからです（練習問題4）
- `decodeURIComponent` は、`100%` のような、`%xx` として読めないものに例外を投げます。Cookie ヘッダは客が自由に送れるので、例外でサーバが 500 にならないようにします

**手を動かす**: この2つの関数を使って、訪問回数を Cookie に入れるサーバ `visits.mjs` を作ります。関数は `samples/cookie-basic.mjs` から読み込みます（完成形は [samples/visits.mjs](samples/visits.mjs)）。

```js
import http from 'node:http';
import { parseCookies, serializeCookie } from './samples/cookie-basic.mjs';

const PORT = 9226;

const server = http.createServer((req, res) => {
  const cookies = parseCookies(req.headers.cookie);
  console.log('届いた Cookie:', cookies);

  const visits = (Number(cookies.visits) || 0) + 1;
  res.setHeader('Set-Cookie', serializeCookie('visits', String(visits), { maxAge: 60 * 60 * 24 * 30 }));
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(`${visits} 回目の訪問です\n`);
});

server.listen(PORT, '127.0.0.1', () => console.log(`http://127.0.0.1:${PORT}/ で待っています（Ctrl+C で止める）`));
```

```sh
$ node visits.mjs
# 別のターミナルで
$ curl -i http://127.0.0.1:9226/
HTTP/1.1 200 OK
Set-Cookie: visits=1; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax
...
1 回目の訪問です
$ curl -H 'Cookie: visits=41' http://127.0.0.1:9226/
42 回目の訪問です
```

**なぜこの出力になるか**:

- 1回目: `Cookie` ヘッダが無いので `cookies` は `{}`、`cookies.visits` は `undefined`。`Number(undefined)` は `NaN`、`NaN || 0` は `0` なので、`0 + 1` で「1 回目」です。`Set-Cookie` の `Max-Age=2592000` は `60 * 60 * 24 * 30`（30 日）を計算した数です。
- 2回目: `-H 'Cookie: visits=41'` で、ブラウザのふりをして `visits=41` を送りました。`Number('41') || 0` は `41`、`+ 1` で「42 回目」です。サーバは、この 41 が本当か確かめようがありません（2.3節）。

| 書き方 | 何をするか | 例 → 結果 |
| --- | --- | --- |
| `Number(x) \|\| 0` | 数にできれば数、できなければ 0 | `Number('41') \|\| 0` → `41`、`Number('abc') \|\| 0` → `0` |
| `res.setHeader('Set-Cookie', 値)` | Cookie を渡す。2つ以上なら配列 | `res.setHeader('Set-Cookie', ['a=1', 'b=2'])` |
| `curl -H 'ヘッダ: 値'` | 好きなヘッダを付けて送る | `-H 'Cookie: visits=41'` |

- curl は Cookie を覚えないので、何度打っても「1 回目」です。`-H 'Cookie: …'` で、ブラウザが送る `Cookie` ヘッダを手で付けました。好きな数にできることが分かります（2.3節）。
- ブラウザで http://127.0.0.1:9226/ を開き直すと、回数が増えていきます。サーバのターミナルに、届いた Cookie が出ます。
- `Number(cookies.visits) || 0` は、Cookie が無い（`undefined`）ときや数でないときに `0` にする書き方です（`Number(undefined)` は `NaN` で、`NaN || 0` は `0`）。
- `60 * 60 * 24 * 30` は 30 日を秒にしたものです。
- `import` のパスは、そのファイルから見た場所です。自分の `visits.mjs` は `./samples/cookie-basic.mjs`、完成形の `samples/visits.mjs` は同じフォルダなので `./cookie-basic.mjs` と書いています。

名前の確かめや、属性の決まり（`SameSite=None` には `Secure` が要る、など）を足した版は、練習問題5で作ります。

## 4. セッション: Cookie には ID だけを入れる

いちばんよく使われる方法は、Cookie には**ランダムな ID だけ**を入れ、中身は**サーバに**置くことです。

**手を動かす**: `my-session.mjs` を作ります。`Map` にセッションを置き、Cookie の `sid` で引きます（完成形は [samples/my-session.mjs](samples/my-session.mjs)）。

```js
import http from 'node:http';
import crypto from 'node:crypto';
import { parseCookies, serializeCookie } from './samples/cookie-basic.mjs';

const PORT = 9226;
const sessions = new Map(); // ID → セッションの中身

const server = http.createServer((req, res) => {
  const sid = parseCookies(req.headers.cookie).sid;
  let session = sessions.get(sid);

  if (!session) {
    // ID が無い、またはサーバの知らない ID なら、新しく作る
    const newSid = crypto.randomBytes(32).toString('base64url');
    session = { count: 0 };
    sessions.set(newSid, session);
    res.setHeader('Set-Cookie', serializeCookie('sid', newSid));
    console.log('新しいセッション:', newSid);
  }

  session.count += 1;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(`このセッションで ${session.count} 回目です（サーバにあるセッション: ${sessions.size} 個）\n`);
});

server.listen(PORT, '127.0.0.1', () => console.log(`http://127.0.0.1:${PORT}/ で待っています（Ctrl+C で止める）`));
```

```sh
$ node my-session.mjs
# 別のターミナルで
$ curl -c cookies.txt -b cookies.txt http://127.0.0.1:9226/
このセッションで 1 回目です（サーバにあるセッション: 1 個）
$ curl -c cookies.txt -b cookies.txt http://127.0.0.1:9226/
このセッションで 2 回目です（サーバにあるセッション: 1 個）
$ curl -H 'Cookie: sid=abc' http://127.0.0.1:9226/
このセッションで 1 回目です（サーバにあるセッション: 2 個）
$ rm cookies.txt
```

**なぜこの出力になるか**:

- 1行目: `cookies.txt` はまだ無いので、Cookie を送っていません。`sid` が無い → `sessions.get(undefined)` は `undefined` → 新しい ID を作って `Map` に入れ、`Set-Cookie: sid=…` を返しました。`-c` で、その Cookie が `cookies.txt` に保存されます。
- 2行目: `-b cookies.txt` で同じ `sid` を送ったので、`sessions.get(sid)` が1行目のセッションを返し、`count` が `2` になりました。`Map` の数は 1 のままです。
- 3行目: `sid=abc` は、サーバが作っていない ID です。`sessions.get('abc')` は `undefined` なので、`abc` は使わずに新しいセッションを作りました。だから「1 回目」で、`Map` は 2 個になります。

| 書き方 | 何をするか | 例 → 結果 |
| --- | --- | --- |
| `new Map()` | 「キー → 値」の入れ物（第11章7.4節） | `const sessions = new Map()` |
| `map.set(キー, 値)`・`map.get(キー)` | 入れる・取り出す。無ければ `undefined` | `m.set('id1', { count: 0 })` の後 `m.get('id1')` → `{ count: 0 }`、`m.get('zz')` → `undefined` |
| `map.size` | いくつ入っているか | `1` |
| `crypto.randomBytes(32)` | 暗号に使える乱数を 32 バイトの Buffer で返す | 毎回違う |
| `buf.toString('base64url')` | Buffer を Cookie・URL に入れられる文字にする | 32 バイト → 43 文字 |
| `curl -c ファイル`・`-b ファイル` | 受け取った Cookie を保存する・ファイルの Cookie を送る | 両方付けるとブラウザのように振る舞う |

- `curl -c ファイル` は、受け取った Cookie をファイルに保存します。`-b ファイル` は、ファイルの Cookie を送ります。2つを付けると、ブラウザのように Cookie を覚えて送り返します。
- `crypto.randomBytes(32).toString('base64url')` は、推測できない 43 文字の ID を作ります（4.1節）。
- `sid=abc` のような、サーバの知らない ID が来たら、使わずに新しく作ります。6.2節の「知らない ID は使わない」です。
- 最後に `rm` で、練習で作った `cookies.txt` を消しています。

期限（4.2節）も付けたサンプルが [samples/session-demo.mjs](samples/session-demo.mjs) です（中身は読まなくてよい）。

```sh
$ node samples/session-demo.mjs   # ブラウザで http://127.0.0.1:9221/。シークレットウィンドウでも開いてみる
```

Cookie に入っているのは `sid=Xk3…`（43 文字）だけで、回数はサーバのメモリにあります。利用者が ID を書き換えても、それは「サーバが知らない ID」になるだけです。

### 4.1 ID は推測できないものに

セッションの ID を知っている人は、その人として振る舞えます。だから ID は、**他の人に推測されないこと**が何より大事です。

| 作り方 | 使ってよいか |
| --- | --- |
| 連番（`1`、`2`、`3`…） | だめ。次の人の ID が分かる |
| 時刻、時刻 + 名前のハッシュ | だめ。時刻はおおよそ分かる |
| `Math.random()` | だめ。速さのための乱数で、推測されないことを約束していない |
| `crypto.randomBytes(32)`（256 ビット） | よい。OS が用意する、暗号に使える乱数 |
| `crypto.randomUUID()` | よい（122 ビットの乱数）。少し短い |

32 バイトの乱数を base64url にすると、43 文字です。base64url は、`+` `/` の代わりに `-` `_` を使い、最後の `=` を付けない base64 です。Cookie や URL に、そのまま入れられます。

**手を動かす**: `random-id.mjs` を作り、3つの作り方を比べます。サーバは起動しません（完成形は [samples/random-id.mjs](samples/random-id.mjs)）。

```js
import crypto from 'node:crypto';

console.log('Math.random     :', Math.random().toString(36).slice(2));

const id = crypto.randomBytes(32).toString('base64url');
console.log('randomBytes(32) :', id, `（${id.length} 文字）`);

console.log('randomUUID      :', crypto.randomUUID());
```

```sh
$ node random-id.mjs
Math.random     : 8n4iqzgkqpg
randomBytes(32) : T8LjoQo0PBFV7IW0lxZ-pQzwm2KrzZtxEE-cojpBJ14 （43 文字）
randomUUID      : 2c51e51c-a656-4c09-85c0-a0404a4fec9a
```

**なぜこの出力になるか**:

- 1行目: `Math.random()` は `0.33…` のような小数です。`toString(36)` で `0.c3k…` のような 36 進数の文字にし、`slice(2)` で頭の `0.` を外しました。長さは 10〜12 文字ほどで、毎回少し変わります。
- 2行目: 32 バイト = 256 ビット。base64url は 6 ビットで1文字なので、`256 ÷ 6 = 42.67…` を切り上げて 43 文字です（ふつうの base64 だと最後に `=` が付いて 44 文字）。
- 3行目: UUID は 16 進数 32 文字と `-` 4つで、いつも 36 文字です。そのうち 122 ビットが乱数です。

- 動かすたびに違う値になります。上は一例です。
- `Math.random().toString(36)` は、乱数を 36 進数（0〜9 と a〜z）の文字にします。見た目はランダムでも、推測されないことは約束されていません。

### 4.2 期限

セッションは、いつか切らなければいけません。ブラウザの Cookie の期限（`Max-Age`）は利用者が変えられるので、**サーバの側でも**期限を持ちます。

- **最後に使ってからの期限**（例: 30 分）: 使うたびに延ばす。`session-demo.mjs` と練習問題7はこちら
- **作ってからの期限**（例: 最長 7 日）: 延ばさない。銀行のサイトのように、使い続けていても一定の時間でログインし直してもらう

切れたセッションは、`get` のときに消すほか、ときどきまとめて掃除します（`prune`）。

### 4.3 メモリに置く限界

`Map` に置いたセッションは、サーバを止めると全部消えます。サーバを2台にすると、1台目で作ったセッションを2台目は知りません。本物のアプリでは、データベースや Redis にセッションを置きます。第6部でデータベースを使うときに、置き場所を取り替えます。そのため、練習問題7では、置き場所を `SessionStore` というクラスに分けておきます。

### 4.4 手を動かす: ヘッダを書く直前に割り込む

練習問題7の `withSession` は、ハンドラが `req.session` に入れた中身を、レスポンスを返す**直前**に保存して `Set-Cookie` を付けます。「直前」をつかまえるには、`res.writeHead` を自分の関数で包みます。`res.end()` だけを呼んだときも、Node.js は中で `res.writeHead()` を呼ぶので、どちらでも割り込めます。

**手を動かす**: `hook-writehead.mjs` を作ります（完成形は [samples/hook-writehead.mjs](samples/hook-writehead.mjs)）。

```js
import http from 'node:http';

const PORT = 9226;

const server = http.createServer((req, res) => {
  const original = res.writeHead; // もとの関数を取っておく
  res.writeHead = function (...args) {
    res.writeHead = original; // 1回だけ割り込む
    console.log('ヘッダを書く直前:', args);
    this.setHeader('X-Saved', 'yes'); // ここでセッションを保存し、Set-Cookie を足す
    return original.apply(this, args);
  };

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('ok\n'); // writeHead を呼んでいないのに、中で呼ばれる
});

server.listen(PORT, '127.0.0.1', () => console.log(`http://127.0.0.1:${PORT}/ で待っています（Ctrl+C で止める）`));
```

```sh
$ node hook-writehead.mjs
ヘッダを書く直前: [ 200 ]                  # curl を打つと、サーバのターミナルに出る
# 別のターミナルで
$ curl -i http://127.0.0.1:9226/
HTTP/1.1 200 OK
Content-Type: text/plain; charset=utf-8
X-Saved: yes
...
ok
```

**なぜこの出力になるか**:

- ハンドラは `res.end('ok\n')` しか呼んでいません。Node.js は、ヘッダをまだ送っていないとき、`end` の中で `this.writeHead(this.statusCode)` を呼びます。そこが自分の関数に入れ替わっているので、`console.log` が動き、`args` は `[ 200 ]`（ステータスだけ）でした。
- 自分の関数の中で `setHeader('X-Saved', 'yes')` を足してから、もとの `writeHead` を呼んだので、応答のヘッダに `X-Saved: yes` が入りました。

| 書き方 | 何をするか | 例 → 結果 |
| --- | --- | --- |
| `const original = res.writeHead` | もとの関数を変数に取っておく | 後で呼ぶため |
| `res.writeHead = function (...args) { … }` | メソッドを自分の関数に入れ替える。`...args` は渡された引数を全部配列で受け取る（第11章3.5節） | `args` → `[ 200 ]` |
| `this` | `function` の中では、メソッドを呼んだもの（ここでは `res`）。アロー関数にすると `res` にならないので `function` で書く（第11章4.1・4.2節） | `this.setHeader(…)` |
| `original.apply(this, args)` | もとの関数を、`this` と引数の配列を渡して呼ぶ（第11章3.5節） | もとの `writeHead(200)` が動く |
| `res.writeHead = original`（中で最初に） | 1回だけ割り込むように、すぐ戻す | 2回保存しない |
| `res.getHeader('Set-Cookie')` | もう入れたヘッダを読む。無ければ `undefined`。配列のこともある | ハンドラが入れた Cookie を消さずに足すのに使う |
| `Object.keys(obj).length` | キーの数。`0` なら空のオブジェクト | `Object.keys({}).length` → `0` |

## 5. 署名付きの値

Flask の `session` のように、中身を Cookie そのものに入れる方法もあります。そのままでは利用者が書き換えられるので、**署名**を付けます。

**手を動かす**: `my-sign.mjs` を作り、値に署名して、確かめます。サーバは起動しません（完成形は [samples/my-sign.mjs](samples/my-sign.mjs)）。

```js
import crypto from 'node:crypto';

const SECRET = 'dev-only-secret-change-me'; // 練習用。本物の鍵は環境変数から読む

function mac(value) {
  return crypto.createHmac('sha256', SECRET).update(value).digest('base64url');
}

function sign(value) {
  return `${value}.${mac(value)}`;
}

function unsign(signed) {
  const i = signed.lastIndexOf('.');
  if (i === -1) return null;
  const value = signed.slice(0, i);
  const sent = Buffer.from(signed.slice(i + 1));
  const expected = Buffer.from(mac(value));
  if (sent.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(sent, expected)) return null;
  return value;
}

const signed = sign('theme=dark');
console.log('署名した値     :', signed);
console.log('確かめる       :', unsign(signed));
console.log('中身を変えると :', unsign(signed.replace('dark', 'light')));
console.log('署名が無いと   :', unsign('theme=dark'));
```

```sh
$ node my-sign.mjs
署名した値     : theme=dark.i-Xp6PS-umGSz53fl0BzQmjKV3GjJe8GxmghV-9f518
確かめる       : theme=dark
中身を変えると : null
署名が無いと   : null
```

**なぜこの出力になるか**:

- 1行目: `sign` は、`theme=dark` に `.` と署名（43 文字）をつなげました。署名は、値と鍵が同じなら毎回同じです。
- 2行目: `unsign` は、最後の `.` の前（`theme=dark`）からもう一度署名を計算しました。送られてきた署名と同じなので、値が返りました。
- 3行目: `replace` で値を `theme=light` に変えました。署名は `dark` のときのままなので、`light` から計算した署名と合わず `null` です。
- 4行目: `.` が無いので `lastIndexOf('.')` が `-1` になり、すぐ `null` を返しました。

| 書き方 | 何をするか | 例 → 結果 |
| --- | --- | --- |
| `crypto.createHmac('sha256', 鍵).update(値).digest('base64url')` | 値と鍵から署名（43 文字）を作る | 同じ値と鍵なら、いつも同じ |
| `str.lastIndexOf('.')` | 最後の `.` の位置。無ければ `-1` | `'a.b.c'.lastIndexOf('.')` → `3` |
| `str.slice(0, i)`・`str.slice(i + 1)` | `i` の前・後ろ | `'a.b.c'.slice(0, 3)` → `'a.b'`、`slice(4)` → `'c'` |
| `Buffer.from(文字列)` | 文字列を Buffer にする（第15章） | |
| `crypto.timingSafeEqual(a, b)` | 2つの Buffer が同じなら `true`。かかる時間は中身によらない。**長さが違うと例外**（`ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH`） | 先に `a.length !== b.length` を確かめる |
| `Buffer.from(JSON.stringify(x)).toString('base64url')` | オブジェクトを、`.` を含まない文字にする（練習問題6） | `{ d: 1, iat: 5 }` → `'eyJkIjoxLCJpYXQiOjV9'` |
| `Buffer.from(文字, 'base64url').toString('utf8')` | 上の逆 | `'eyJkIjoxLCJpYXQiOjV9'` → `'{"d":1,"iat":5}'` |
| `[x].flat()` | `flat()` は、配列の中の配列を1段だけ平らにする。`x` が配列ならその中身、1つならそれだけの配列になる | `['k'].flat()` → `['k']`、`[['k1', 'k2']].flat()` → `['k1', 'k2']` |

- `crypto.createHmac('sha256', 鍵).update(値).digest('base64url')` が、値と鍵から署名を作ります。
- `unsign` は、最後の `.` で値と署名に分け、値からもう一度署名を計算して比べます。中身を `light` に変えると、署名が合わなくなり `null` になりました。
- `SECRET` は練習用の値です。本物のアプリでは、鍵をコードに書きません（下の箇条書き）。

鍵が違うときや、中身が読めることも確かめるサンプルが [samples/signed-demo.mjs](samples/signed-demo.mjs) です（中身は読まなくてよい）。

```sh
$ node samples/signed-demo.mjs
```

**HMAC** は、秘密の鍵を使って作るハッシュです。同じ値と同じ鍵からは同じ署名ができ、鍵を知らなければ、正しい署名は作れません。サーバは、受け取った `値.署名` の値から、もう一度署名を計算して、送られてきた署名と比べます。同じなら「この値は、鍵を持っている自分が作ったもの」と分かります。

- 比べるときは `===` ではなく `crypto.timingSafeEqual` を使います。`===` は、違う文字が見つかった時点で止まるので、何文字目まで合っていたかが、かかった時間に少しだけ表れます
- 鍵はコードに書かず、環境変数から読みます（第3部 第16章の `.env`）。鍵が漏れたら、だれでも正しい署名を作れます
- **署名は暗号化ではありません。** `signed-demo.mjs` の最後のように、中身はだれでも読めます。パスワードや、人に見られて困るものは入れません

### 5.1 どちらを使うか

| | Cookie には ID、中身はサーバ（4節） | 中身を署名して Cookie に（Flask の方法） |
| --- | --- | --- |
| サーバに置くもの | セッションの中身 | 鍵だけ |
| 中身の大きさ | いくらでも | Cookie 1つは約 4KB まで。毎回のリクエストで送られる |
| 中身が見られるか | 見られない | 見られる（暗号化しない限り） |
| ログアウト・強制的に切る | サーバから消せばすぐ使えなくなる | 期限まで有効のまま。止めるには、鍵を変える（全員がログアウトになる）か、サーバで「使えない一覧」を持つ |
| サーバが複数台 | 置き場所を共有する必要がある | 鍵を同じにすれば済む |

この教材では、ログインには「ID とサーバの中身」を使います（ログアウトですぐ切れるため）。署名は、「中身を見られてもよいが、書き換えられては困る」小さな値（画面の設定、CSRF トークンの元など）に向いています。練習問題6では、鍵を取り替えるときの工夫と、署名に時刻を入れて期限を持たせる方法を作ります。

## 6. ログインとログアウト

[samples/login-demo.mjs](samples/login-demo.mjs) は、ここまでの部品を合わせたログインのサンプルです。

```sh
$ node samples/login-demo.mjs   # ブラウザで http://127.0.0.1:9222/（alice / dev-only-password）。全体は読まなくてよい
```

### 6.1 パスワードは、ハッシュで持つ

パスワードを、そのままサーバに持ってはいけません。データが漏れたとき、そのまま使われてしまいます（同じパスワードを他のサイトでも使っている人は多い）。`login-demo.mjs` は、パスワードから **scrypt** で作ったハッシュだけを持ちます。

```js
const salt = crypto.randomBytes(16);
const hash = await scrypt(password, salt, 32);  // 保存するのは salt と hash
// ログインのとき: 同じ salt で計算し直して、timingSafeEqual で比べる
```

- **salt** は、人ごとに違う乱数です。同じパスワードでも、人が違えばハッシュが違うようにします
- scrypt は、わざと計算に時間とメモリがかかるように作られたハッシュです。SHA-256 のような速いハッシュは、総当たりで試されやすいので、パスワードには使いません

パスワードの扱いは、第10部 第51章でくわしく扱います（bcrypt・argon2 との比べ、強さの調整）。

### 6.2 ログインしたら、ID を作り直す

ログインの前から持っていたセッションの ID を、ログインの後もそのまま使うと、困ることがあります。もし、ログインの前の ID を他の人が知っていたら（たとえば、その人が前もって決めた ID を、何かの方法で使わせていたら）、ログインした後のセッションまで、その人に使われてしまいます。これを**セッション固定化**と呼びます。

守り方は2つです。

1. **知らない ID は使わない**: サーバが作っていない ID が送られてきたら、使わずに新しい ID を作る
2. **ログインしたら ID を作り直す**: ログインに成功したら、古いセッションを消し、新しい ID で始める

`login-demo.mjs` の `regenerate` と、練習問題7の `req.regenerateSession()` が 2 です。Flask の `session` は中身を Cookie に入れる方式なので、この問題の形が少し違いますが、Flask-Login のようなライブラリは、ログインのときに同じような手当てをしています。

### 6.3 ログアウトは、サーバからも消す

ログアウトで、ブラウザの Cookie を消す（`Max-Age=0`）だけでは足りません。サーバにセッションが残っていると、ID を控えていた人は、まだ使えます。サーバの記録を消し、そのうえで Cookie も消します。

### 6.4 失敗の知らせは同じにする

ログインに失敗したとき、「そのユーザーはいません」と「パスワードが違います」を言い分けると、他の人が「このユーザー名は使われている」と調べられます。どちらも「ユーザー名かパスワードが違います」にします。`login-demo.mjs` は、無いユーザーのときも、ダミーのハッシュで scrypt を計算して、かかる時間もそろえています。

## 7. flash: 次の1回だけの知らせ

「保存しました」「ログインしました」のような知らせは、POST の後の 303 で移動した先のページで表示したいものです（第20章の PRG）。でも、移動した先のページは別のリクエストなので、知らせを渡す方法が要ります。

Flask の `flash()` と同じく、セッションに入れておき、次のページで**読んだら消します**。

```js
req.session.flash = 'ログインしました';   // POST の処理の中で
// 次の GET で
const f = req.session.flash;
delete req.session.flash;                 // 消し忘れると、ページを開き直すたびに出る
```

| 書き方 | 何をするか | 例 → 結果 |
| --- | --- | --- |
| `delete obj.キー` | オブジェクトからキーを消す。`obj.キー = undefined` と違い、キーそのものが無くなる | `const s = { a: 1, flash: ['x'] }; delete s.flash` → `s` は `{ a: 1 }` |
| `Array.isArray(x)` | 配列なら `true` | `Array.isArray([])` → `true`、`Array.isArray(undefined)` → `false` |
| `arr.push(x)` | 配列の後ろに足す | |

知らせを2つ以上ためられる版は、練習問題2で作ります。

## 8. CSRF の入り口

Cookie には、もう1つ気をつけることがあります。ブラウザは、**どのページから送られたリクエストでも**、送り先のサイトの Cookie を付けてしまうことがあります。もし、別のサイトのページに、こちらのサイトへ送るフォームが置かれていて、ログインしたままの利用者がそれを送ってしまうと、こちらのサーバには「ログインした本人からの POST」に見えます。これを **CSRF**（クロスサイトリクエストフォージェリ）と呼びます。

守り方は2つ重ねます。

1. **`SameSite=Lax`**: 別のサイトから来た POST には、Cookie を付けないようにブラウザに頼む
2. **CSRF トークン**: セッションに推測できない値を1つ持ち、自分のサイトのフォームには `<input type="hidden" name="csrf" value="…">` で入れておく。POST を受け取ったら、送られてきた値とセッションの値が同じかを確かめ、違えば 403。別のサイトのページは、この値を知らないので、正しいフォームを作れない

`login-demo.mjs` の `checkCsrf` が 2 です。第5部で JSON の API を作るとき（`fetch` で送るとき）の守り方や、`Origin` ヘッダを使う方法は、第10部 第55章で扱います。

## 9. Flask との対応

| やりたいこと | Flask | この章 |
| --- | --- | --- |
| Cookie を読む | `request.cookies.get('name')` | `parseCookies(req.headers.cookie).name` |
| Cookie を書く | `resp.set_cookie('name', v, max_age=…, httponly=True, samesite='Lax')` | `res.setHeader('Set-Cookie', serializeCookie('name', v, { maxAge }))` |
| Cookie を消す | `resp.delete_cookie('name')` | `clearCookie('name')` |
| セッション | `session['user_id'] = 1`（署名付き Cookie） | `req.session.userId = 1`（ID とサーバの中身。練習問題7） |
| 署名の鍵 | `app.secret_key` | `sign(value, process.env.SECRET)`（練習問題6） |
| ログアウト | `session.clear()` | `req.destroySession()` |
| ログインで ID を作り直す | Flask-Login などのライブラリ | `req.regenerateSession()` |
| 1回だけの知らせ | `flash()`、`get_flashed_messages()` | `req.session.flash` と、読んだら消す |
| CSRF トークン | Flask-WTF の `csrf_token()` | `csrfToken(req)`・`checkCsrf(req, form)` |
| パスワードのハッシュ | `werkzeug.security.generate_password_hash` | `crypto.scrypt` と salt |

## まとめ

- Cookie は、`Set-Cookie` で渡し、`Cookie` で返ってくる。属性は送り返されない。
- セッションの Cookie には `HttpOnly`・`SameSite=Lax`・`Path=/` を付ける。HTTPS では `Secure` と `__Host-` も。
- Cookie の値は客から来たもの。大事なことをそのまま書かない。
- セッション ID は `crypto.randomBytes(32)` で。期限はサーバの側でも持つ。
- 署名（HMAC）で書き換えには気づけるが、中身は読める。比べるときは `timingSafeEqual`。鍵は環境変数に。
- パスワードは salt 付きの scrypt で。ログインで ID を作り直し、知らない ID は使わない。ログアウトはサーバからも消す。失敗の知らせは同じに。
- flash は、読んだら消す。CSRF は `SameSite` とトークンの2つで守る。

## 練習問題

[exercises/README.md](exercises/README.md) に8問あります（基本4問・応用2問・発展2問）。解答は [solutions/README.md](solutions/README.md) です。

## 参考資料

- MDN「HTTP Cookie の使用」: https://developer.mozilla.org/ja/docs/Web/HTTP/Cookies
- MDN「Set-Cookie」: https://developer.mozilla.org/ja/docs/Web/HTTP/Headers/Set-Cookie
- RFC 6265「HTTP State Management Mechanism」: https://www.rfc-editor.org/rfc/rfc6265
- Node.js「Crypto: crypto.randomBytes / createHmac / timingSafeEqual / scrypt」: https://nodejs.org/api/crypto.html
- OWASP「Session Management Cheat Sheet」: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- OWASP「Cross-Site Request Forgery Prevention Cheat Sheet」: https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html
- OWASP「Password Storage Cheat Sheet」: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- Flask「Sessions」「Message Flashing」: https://flask.palletsprojects.com/en/stable/quickstart/#sessions

前の章: [第21章 HTML を生成する](../ch21-html-templates/README.md) ／ 次: [第4部の成果物 簡易掲示板](../project-bbs/README.md)
