# 第7章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
作るファイルは `~/dev/ch07/` に置き、コマンドもそこで実行します（本文の「読み方」でコピーした `samples/` と `exercises/` を使います）。

| 問題 | 種類 | テーマ | 本文の節 |
| --- | --- | --- | --- |
| 1 | 基本 | 文字化けから原因を推理する | 2.2 |
| 2 | 基本 | meta と JSON の文字コード | 2.3 |
| 3 | 基本 | Cookie を2つ使い、消せるようにする | 3 |
| 4 | 基本 | リダイレクトを足す | 4 |
| 5 | 基本 | Cache-Control を選ぶ | 5.1, 5.4 |
| 6 | 応用 | 静的ファイルのサーバに ETag を付ける | 5.3 |
| 7 | 応用 | Cookie を読む関数をテストで確かめる | 3, 8 |
| 8 | 応用 | Brotli にも対応する | 6 |
| 9 | 応用 | 言語を選んであいさつするサーバ | 7 |
| 10 | 発展 | ETag の比較の決まりをすべて守る | 5.3 |
| 11 | 発展 | q の値を見て圧縮方式を選ぶ | 6, 7, 8 |
| 12 | 発展 | Set-Cookie を組み立てる関数 | 3.3, 8 |

**発展**（10〜12）は、少し長めの問題です。できなくても次の章に進んでかまいません。

---

## 基本

### 問題1 文字化けから原因を推理する

**目的**: 文字化けした文字から、「何の文字コードで書いて、何として読んだか」を推理します。文字化けの原因を自分で調べられるようになります。

**作るもの**: 3つの文字化けの原因（書いた文字コードと、読んだ文字コード）

次の3つは、どれも「ありがとう」が文字化けしたものです。それぞれ「**何の文字コードで書いたバイト列を、何の文字コードとして読んだ**」のかを、本文2.2節の例を手がかりに推理してください。推理してから `node samples/mojibake-demo.mjs ありがとう` で確かめます。

- (a) `縺ゅｊ縺後→縺�`
- (b) `ã‚ã‚ŠãŒã¨ã†`
- (c) `‚ ‚è‚ª‚Æ‚¤`

ヒント1（使うもの）: 本文2.2節の文字化けの例と、`mojibake-demo.mjs` の表示。

ヒント2（手順）:

1. 文字化けの「見た目の特徴」を本文2.2節の例と比べます。漢字が多く `縺` が並ぶもの、`ã` や `â` のような記号付きのローマ字が並ぶもの、`‚` のような記号が並ぶものがあります。
2. 「ありがとう」の UTF-8 は1文字3バイト、Shift_JIS は1文字2バイトです。化けた文字の数が「元の文字数 × 3」に近いか、「× 2」に近いかを見ると、元の文字コードの見当が付きます。
3. 予想を書いてから、`node samples/mojibake-demo.mjs ありがとう` の表示と見比べます。

ヒント3（骨組み）: 答えは次の形で書きます。

- (a) `?` で書いたバイト列を、`?` として読んだ

### 問題2 meta と JSON の文字コード

**目的**: HTML の `<meta charset>` と JSON の `Content-Type` で、ブラウザが文字コードをどう決めるかを確かめます。

**作るもの**: `~/dev/ch07/charset-server-v2.mjs`（本文の `charset-server.mjs` のコピーを広げる）

本文2.3節の `charset-server.mjs` をコピーして `charset-server-v2.mjs` を作り、次のパスを足してください。

| パス | Content-Type | ボディ |
| --- | --- | --- |
| `/meta` | `text/html`（charset なし） | HTML の `<!doctype html>` の次に `<meta charset="utf-8">` を入れたもの |
| `/json` | `application/json; charset=utf-8` | `{"message":"こんにちは"}` |

1. ブラウザで `/no-charset` と `/meta` を開いて比べる。`/meta` が化けない理由を、本文2.3節の「ブラウザが文字コードを決める順」で説明する。
2. `/json` はブラウザでも curl でも化けないことを確かめる。

ヒント1（使うもの）: 本文2.3節の `charset-server.mjs` と「ブラウザが文字コードを決める順」。`JSON.stringify({ message: 'こんにちは' })` は、オブジェクトを `{"message":"こんにちは"}` という JSON の文字列にします。

ヒント2（手順）:

1. `/no-charset` の `else if` をまねて、`/meta` を足します。ボディの先頭を `<!doctype html><meta charset="utf-8">` にします。
2. `/json` を足し、`Content-Type` を `application/json; charset=utf-8`、ボディを `JSON.stringify(…)` にします。
3. ブラウザで2つを開いて比べ、「ヘッダに charset が無いとき、ブラウザは次に何を見るか」を本文の順から探します。

ヒント3（骨組み）:

```js
} else if (req.url === '/meta') {
  res.setHeader('Content-Type', 'text/html');
  res.end('<!doctype html><meta charset="?"><p>こんにちは</p>\n');
} else if (req.url === '/json') {
  res.setHeader('Content-Type', ?);
  res.end(JSON.stringify({ message: 'こんにちは' }));
}
```

### 問題3 Cookie を2つ使い、消せるようにする

**目的**: Cookie を2つ使い、消すこともできるサーバにします。Cookie の付け方・消し方（`Max-Age=0`）を確かめます。

**作るもの**: `~/dev/ch07/cookie-server-v2.mjs`（本文の `cookie-server.mjs` のコピーを広げる）に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `parseCookies(header)` | 関数 | 本文の `cookie-server.mjs` にある関数。そのまま使う | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

本文3.2節の `cookie-server.mjs` をコピーして `cookie-server-v2.mjs` を作り、次のようにしてください。

- 訪問回数（`visits`）に加えて、**前回の訪問の日時**を `last` という Cookie に入れる。2回目からは `前回の訪問: 2026/11/9 10:32:10` と表示する
- `/reset` にアクセスしたら、2つの Cookie を消して `リセットしました` と返す

確かめ方:

```sh
$ curl -c c.txt -b c.txt http://127.0.0.1:8102/
1 回目の訪問です。
$ curl -c c.txt -b c.txt http://127.0.0.1:8102/
2 回目の訪問です。
前回の訪問: 2026/11/9 10:32:10
$ curl -c c.txt -b c.txt http://127.0.0.1:8102/reset
リセットしました
$ curl -c c.txt -b c.txt http://127.0.0.1:8102/
1 回目の訪問です。
```

ヒント1（使うもの）: 本文3.2節の `parseCookies` と `Set-Cookie`、本文3.3節の `encodeURIComponent`・`decodeURIComponent` と `Max-Age`。今の日時は `new Date().toLocaleString('ja-JP')` です。`res.setHeader('Set-Cookie', [1つ目, 2つ目])` と**配列**で渡すと、`Set-Cookie` の行が2つになります。

ヒント2（手順）:

1. 最初に `req.url === '/reset'` を調べ、`visits=; Max-Age=0; Path=/` と `last=; Max-Age=0; Path=/` の2つを配列で送り、`リセットしました` を返して `return` します。
2. それ以外では、`visits` を1増やし、今の日時を `encodeURIComponent` してから `last` に入れて、2つを配列で送ります。日時には空白や `/` が入るので、そのままでは Cookie の値にできません。
3. 表示する文字は、`cookies.last` が `undefined` でなければ（2回目から）、`decodeURIComponent(cookies.last)` を使って `前回の訪問: …` の行を足します。**今回の**日時ではなく、**届いた** Cookie の日時を表示することに注意します。

ヒント3（骨組み）:

```js
const cookies = parseCookies(req.headers.cookie);
const visits = Number(cookies.visits ?? 0) + 1;
const now = new Date().toLocaleString('ja-JP');
res.setHeader('Set-Cookie', [
  `visits=${visits}; Max-Age=600; Path=/; HttpOnly`,
  `last=${?}; Max-Age=600; Path=/; HttpOnly`,
]);
let text = `${visits} 回目の訪問です。\n`;
if (cookies.last !== undefined) {
  text += `前回の訪問: ${?}\n`;
}
res.end(text);
```

### 問題4 リダイレクトを足す

**目的**: 301・302・303・307・308 の使い分けを、自分のサーバで確かめます。

**作るもの**: `~/dev/ch07/redirect-server-v2.mjs`（本文の `redirect-server.mjs` のコピーを広げる）

本文4.1節の `redirect-server.mjs` をコピーして `redirect-server-v2.mjs` を作り、次の2つを足してください。

| パス | ステータス | 移動先 |
| --- | --- | --- |
| `/home` | 302 | `/new` |
| `/old-memo` | 308 | `/memo` |

確かめ方:

```sh
$ curl -i http://127.0.0.1:8103/home              # 302 と Location: /new
$ curl -L -d 'text=a' http://127.0.0.1:8103/old-memo
保存しました
```

2つ目のとき、サーバのターミナルには何が、どの順で表示されたか。`POST /old-memo` → ？ → ？ の「？」を埋め、それぞれのメソッドがそうなった理由を、本文4.2節の表で説明してください。`/old-memo` を 301 にすると、どう変わるかも予想して確かめます。

ヒント1（使うもの）: 本文4.1節の `redirect-server.mjs`（`res.statusCode` と `Location`）、本文4.2節の5種類のリダイレクトの表。

ヒント2（手順）:

1. 本文4.1節の `/old` と同じ形で、`/home`（302 → `/new`）と `/old-memo`（308 → `/memo`）を足します。
2. `curl -L -d 'text=a'` は「POST で送り、リダイレクトされたら付いていく」です。サーバのターミナルに出る行を順に書き写します。
3. 4.2節の表で、308 は「メソッドとボディを変えない」、301・302 は「POST が GET に変わることがある（curl もそうする）」ことを確かめ、`/old-memo` を 301 にしたときの2行目を予想します。

ヒント3（骨組み）:

```js
} else if (req.url === '/home') {
  res.statusCode = ?;
  res.setHeader('Location', '/new');
  res.end();
} else if (req.url === '/old-memo') {
  res.statusCode = ?;
  res.setHeader('Location', ?);
  res.end();
}
```

### 問題5 Cache-Control を選ぶ

**目的**: ファイルの種類ごとに、ふさわしい `Cache-Control` を選べるようにします。第12部の CDN の設計で、同じ表を使います。

**作るもの**: それぞれの `Cache-Control` の値と、理由を1文

次のものに付ける `Cache-Control` を、本文5.1節・5.4節の表から選び、理由を1文で書いてください。

1. ビルドツールが出力した `/assets/app.3f9a1c7e.js`（中身が変わるとファイル名も変わる）
2. それを読み込む `/index.html`
3. ログインしている人の「自分のタスク一覧」を返す API `GET /api/me/tasks`
4. ネットバンクの「残高と入出金の履歴」のページ
5. 天気予報の API `GET /api/weather?city=tokyo`（10分ごとに更新される。全員に同じ内容）

ヒント1（使うもの）: 本文5.1節（キャッシュの2つの段階）、本文5.4節の「よく使う組み合わせ」の表、`max-age`・`no-cache`・`no-store`・`private`・`immutable` の意味。

ヒント2（手順）:

1. それぞれ「中身が変わることがあるか」「人によって中身が違うか」「ディスクに残ると困るか」の3つを考えます。
2. 中身が変わらないなら長い `max-age`、変わるが確認すればよいなら `no-cache`、人ごとなら `private`、残ると困るなら `no-store` です。
3. 5 は「10分ごとに変わる」ので、`max-age` の秒数を決めます（10分 = 600秒）。

ヒント3（骨組み）: 答えは次の表に書きます。

| | Cache-Control | 理由 |
| --- | --- | --- |
| 1 | `max-age=31536000, immutable` | 中身が変わればファイル名が変わるので |
| 2 | ? | ? |

## 応用

### 問題6 静的ファイルのサーバに ETag を付ける

**目的**: 静的ファイルのサーバに ETag を付け、変わっていなければ 304 で本文を送らないようにします。第4部 第19章で、部品として作り直します。

**作るもの**: `~/dev/ch07/cached-static-server.mjs`（`static-server.mjs` のコピーを直す）

**使うものの形**: `fs.readFile(file)` と `fs.stat(file)`（`node:fs/promises`）は、どちらも **Promise** を返します（`await` すると、中身の `Buffer` と、更新日時 `mtime` などを持つオブジェクト）。サーバの関数は、もとから `async (req, res) => { … }` になっています。

[static-server.mjs](static-server.mjs) は、[public/](public/) のファイルを配信するだけのサーバで、キャッシュの仕組みを持っていません。`~/dev/ch07/cached-static-server.mjs` にコピーして、次を足してください。

- **ETag**: ファイルの中身（`data`）のハッシュ（本文5.3節）を `"..."` で囲んだもの
- **Last-Modified**: ファイルの更新日時
- **Cache-Control**: HTML なら `no-cache`、それ以外は `max-age=60`
- リクエストの `If-None-Match` が ETag と同じなら、ボディ無しの **304** を返す。304 にも ETag・Last-Modified・Cache-Control を付ける

確かめ方:

```sh
$ bash exercises/check-cache.sh exercises/static-server.mjs     # 元のサーバ: ほとんど失敗する
$ bash exercises/check-cache.sh cached-static-server.mjs        # 作ったサーバ
[OK] 1. ETag が "..." の形で付いている
...
```

元の `static-server.mjs` では 18 項目のうち **12 件が失敗**します。この問題で直すのは、そのうち **8・9・10・12 以外の 8 件**（1〜6・15・16）で、8・9・10・12 が `[NG]` のまま「4 件失敗しました」になれば完成です（8・9・10・12 は発展の問題10で扱います）。`check-cache.sh` は、`public/` を一時フォルダにコピーし、そこを配信するサーバを 8119番で起動して試します。

ヒント1（使うもの）: 本文5.3節の ETag の作り方（`crypto.createHash('sha256').update(中身).digest('hex')`）と 304、同じ節の `fs.stat`・`stat.mtime.toUTCString()`・`res.writeHead` の表。ファイルの先頭に `import crypto from 'node:crypto';` を足します。`update` にはファイルの中身（バイト列）をそのまま渡せます。

ヒント2（手順）:

1. `data = await fs.readFile(file);` の次に `stat = await fs.stat(file);` を足します（`let stat;` を `try` の前に書いておきます）。
2. `etag`（`"` で囲んだハッシュの先頭16文字）、`Last-Modified`、`Cache-Control`（`Content-Type` が `text/html` で始まれば `no-cache`、それ以外は `max-age=60`）を入れたオブジェクト `headers` を作ります。
3. `req.headers['if-none-match'] === etag` なら、`res.writeHead(304, headers)` とボディ無しの `res.end()` で `return` します。HEAD でも同じ動きになります（15番）。
4. そうでなければ、`headers` に `Content-Type`・`Content-Length` を足して 200 を返します。
5. 最後にブラウザでも確かめます。`node cached-static-server.mjs` を起動して `http://localhost:8110/` を開き、DevTools の Network タブ（**Disable cache を外す**）で、再読み込みしたときの `index.html`（`no-cache` なので毎回確認して 304）と `style.css`（60秒は確認せずに手元のものを使う）のステータスの違いを説明します。

ヒント3（骨組み）:

```js
const type = TYPES[path.extname(file)] ?? 'application/octet-stream';
const etag = `"${crypto.createHash('sha256').update(data).digest('hex').slice(0, 16)}"`;
const headers = {
  ETag: etag,
  'Last-Modified': ?,
  'Cache-Control': type.startsWith('text/html') ? ? : ?,
};
if (req.headers['if-none-match'] === etag) {
  res.writeHead(304, headers);
  res.end();
  return;
}
headers['Content-Type'] = type;
headers['Content-Length'] = data.length;
res.writeHead(200, headers);
```

### 問題7 Cookie を読む関数をテストで確かめる

**目的**: 本文の簡単な `parseCookies` を、引用符・同じ名前・壊れた値まで扱う関数にし、テストで確かめます。関数を作ってテストで確かめる、最初の問題です。

**作るもの**: [cookie.mjs](cookie.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `parseCookie(header)` | 関数 | `Cookie` ヘッダの文字列を、名前と値のオブジェクトにする | する |
| `serializeCookie()` | 関数 | 中身は空のまま書いておく（テストのファイルが読み込むため。問題12で書く） | する |

本文3.2節の `parseCookies` は、とても簡単なものでした。きちんとした `parseCookie` 関数を作り、[cookie.test.mjs](cookie.test.mjs) のテストで確かめます。

- `~/dev/ch07/exercises/cookie.mjs` に作る（テストが同じフォルダの `cookie.mjs` を読み込むため）
- `export function parseCookie(header) { ... }` で、`'a=1; b=2'` → `{ a: '1', b: '2' }` を返す
- テストの名前が `parseCookie:` で始まる8つが通れば完成です（`serializeCookie:` で始まるものは発展の問題12）

まだ `cookie.mjs` が無いと、テストのファイルを読み込めずに全体が失敗します。中身が空の `parseCookie` と `serializeCookie` を書いた状態では、`parseCookie:` の **8 個すべてが失敗**します。

```sh
$ cd exercises
$ node --test --test-name-pattern=parseCookie cookie.test.mjs
...
ℹ pass 8
ℹ fail 0
```

まず `cookie.test.mjs` の `parseCookie:` のテストを読んで、何が求められているかを書き出してから作り始めましょう。主なものは次のとおりです。

| テスト | 求められていること | 使う書き方 |
| --- | --- | --- |
| 余分な空白や空の部分 | `'  a=1 ;b=2;;  c = 3 '` も読める | `;` で分けて、それぞれ `trim()`。空の部分は飛ばす |
| 値に `=` | `'token=abc=='` の値は `abc==` | `split('=')` ではなく、`indexOf('=')` で**最初の** `=` の位置を探して `slice` で分ける（第6章5.4節） |
| パーセントエンコード | `%E5%B1%B1` を `山` に戻す | `decodeURIComponent` |
| 戻せない値 | `%E5%B1` で例外にしない | `decodeURIComponent` は戻せないと例外を投げるので、`try` / `catch`（第5章5.4節）で囲み、`catch` ではそのままの値を使う |
| 同じ名前が複数 | 最初のものを使う | 入れる前に、もう入っているか（`cookies[name] !== undefined`）を調べる |
| ヘッダが無い | `undefined` なら `{}` | 本文3.2節と同じ |
| ダブルクォート | `"abc"` の `"` を外す | `value.startsWith('"') && value.endsWith('"')` なら `value.slice(1, -1)`（最初と最後の1文字を除く） |

`export function serializeCookie() {}` も（中身は空のまま）書いておくと、テストのファイルが読み込むときに困りません。

ヒント1（使うもの）: 上の表の「使う書き方」と、本文8節の最後の表（`trim`・`indexOf`・`slice`・`startsWith`・`decodeURIComponent`・`try` / `catch`）。

ヒント2（手順）:

1. `header` が `undefined` なら、空のオブジェクト `{}` を返します。
2. `header.split(';')` の1つずつを `trim()` し、空なら飛ばします。
3. `indexOf('=')` で最初の `=` の位置を探し、前を名前、後ろを値にします（どちらも `trim()`）。
4. もう同じ名前が入っていれば飛ばします（最初のものを使う）。
5. 値が `"` で始まって `"` で終わるなら、`slice(1, -1)` で外します。
6. `try` の中で `decodeURIComponent` し、例外になったら `catch` で何もしない（元の値のまま）にします。

ヒント3（骨組み）:

```js
export function parseCookie(header) {
  const cookies = {};
  if (header === undefined) return cookies;
  for (let part of header.split(';')) {
    part = part.trim();
    if (part === '') continue;
    const eq = part.indexOf('=');
    const name = part.slice(0, eq).trim();
    let value = part.slice(?).trim();
    if (cookies[name] !== undefined) continue;
    if (? && ?) value = value.slice(1, -1);
    try {
      value = decodeURIComponent(value);
    } catch {
      // 戻せない値は、そのまま使う
    }
    cookies[name] = value;
  }
  return cookies;
}

export function serializeCookie() {}
```

### 問題8 Brotli にも対応する

**目的**: `Accept-Encoding` を見て、gzip に加えて Brotli でも圧縮して返します。

**作るもの**: `~/dev/ch07/gzip-server-v2.mjs`（本文の `gzip-server.mjs` のコピーを広げる）

本文6.1節の `gzip-server.mjs` をコピーして `gzip-server-v2.mjs` を作り、`br`（Brotli）にも対応してください。

- `Accept-Encoding` に `br` が含まれていれば `br`、そうでなく `gzip` が含まれていれば `gzip`、どちらも無ければ圧縮しない
- 選んだ結果を、サーバのターミナルに `Accept-Encoding: gzip, deflate, br → br` のように表示する

確かめ方:

```sh
$ for h in identity gzip br 'gzip, deflate, br'; do curl -s -o /dev/null -w "$h %{size_download}\n" -H "Accept-Encoding: $h" http://127.0.0.1:8105/big; done
identity 45893
gzip 2627
br 1204
gzip, deflate, br 1204
```

ヒント1（使うもの）: 本文6.1節の `gzip-server.mjs`（`includes`・`Content-Encoding`・`Vary`）と、同じ節の表の `zlib.brotliCompressSync`。

ヒント2（手順）:

1. `const accept = req.headers['accept-encoding'] ?? '';` の後で、使う方式を入れる変数 `encoding` を `'identity'` で用意します。
2. `accept.includes('br')` なら `'br'`、そうでなく `includes('gzip')` なら `'gzip'` を入れます。先に `br` を調べるのは、`br` の方が小さくなるからです。
3. `console.log(`Accept-Encoding: ${accept} → ${encoding}`)` で表示します。
4. `encoding` ごとに `Content-Encoding` を付けて、`brotliCompressSync` か `gzipSync` で圧縮して返します。`identity` なら圧縮しません。

ヒント3（骨組み）:

```js
let encoding = 'identity';
if (accept.includes('br')) {
  encoding = 'br';
} else if (?) {
  encoding = 'gzip';
}
console.log(`Accept-Encoding: ${accept} → ${encoding}`);
if (encoding === 'br') {
  res.setHeader('Content-Encoding', 'br');
  res.end(zlib.?(big));
} else if (encoding === 'gzip') {
  // 本文6.1節と同じ
} else {
  res.end(big);
}
```

### 問題9 言語を選んであいさつするサーバ

**目的**: `Accept-Language` を見て、日本語か英語で返すサーバを書きます。ヘッダでの「中身の選び方」（コンテントネゴシエーション）を確かめます。

**作るもの**: `~/dev/ch07/greet-server.mjs` に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `chooseLanguage(header)` | 関数 | `'ja,en-US;q=0.9'` から `'ja'` か `'en'` を選ぶ（どちらも無ければ `'ja'`） | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

`Accept-Language` を見て、日本語か英語であいさつするサーバ `greet-server.mjs` を作ってください（127.0.0.1 の 8106番）。

| Accept-Language | 返すもの |
| --- | --- |
| `en-US,en;q=0.9,ja;q=0.8` | `Hello` |
| `ja,en;q=0.9` | `こんにちは` |
| `fr,ja;q=0.5` | `こんにちは`（フランス語には対応していないので、次の希望） |
| `fr` / ヘッダなし | `こんにちは`（どれにも当てはまらなければ日本語） |

- `en-US` や `en-GB` は `en` として扱う（`-` の前だけを見る）
- `q` が省略されていたら 1
- いちばん `q` が大きい、対応している言語を選ぶ
- レスポンスに `Vary: Accept-Language` を付ける

確かめ方:

```sh
$ curl -H 'Accept-Language: en-US,en;q=0.9,ja;q=0.8' http://127.0.0.1:8106/
Hello
```

ヒント1（使うもの）: 本文7節の REPL（`split(',')`・`split(';q=')`）、本文6.2節の `Vary`。`const messages = { ja: 'こんにちは', en: 'Hello' };` のようにオブジェクトにしておくと、`messages[lang] !== undefined` で「対応しているか」を調べられます。

ヒント2（手順）:

1. `Accept-Language` から言語を選ぶ関数 `chooseLanguage(header)` を作ります。ヘッダが無ければ `'ja'` を返します。
2. 「今までにいちばん良かった言語」`best = 'ja'` と「その q」`bestQ = 0` を用意します。
3. `header.split(',')` を1つずつ `trim()` して `split(';q=')` し、言語と q に分けます。q が無ければ 1、あれば `Number(…)` です。
4. 言語は `toLowerCase().split('-')[0]` で `en-US` → `en` にします。
5. 対応している言語で、`q > bestQ` なら `best` と `bestQ` を入れ替えます。同じ q なら先に書かれた方が残ります。
6. サーバでは、選んだ言語のあいさつを返し、`Vary: Accept-Language` を付けます。

ヒント3（骨組み）:

```js
function chooseLanguage(header) {
  if (header === undefined) return 'ja';
  let best = 'ja';
  let bestQ = 0;
  for (const item of header.split(',')) {
    const [tag, qText] = item.trim().split(';q=');
    const q = qText === undefined ? ? : Number(qText);
    const lang = tag.toLowerCase().split('-')[?];
    if (messages[lang] !== undefined && ?) {
      best = lang;
      bestQ = q;
    }
  }
  return best;
}
```

## 発展

### 問題10 ETag の比較の決まりをすべて守る

**目的**: 問題6のサーバを、ETag の比べ方の決まり（複数の値・`W/`・`*`）をすべて守るように直します。

**作るもの**: 問題6の `cached-static-server.mjs` を直したもの に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `noneMatchHits(header, etag)` | 関数 | `If-None-Match`（例: `'"a", W/"b"'`）の中に、`etag` と一致するものがあるか | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

問題6の `cached-static-server.mjs` を、`check-cache.sh` の18項目すべてが `[OK]` になるように直してください。足りないのは次の決まりです。

- **弱い比較**: `W/"abc"` と `"abc"` は一致とみなす（先頭の `W/` を取り除いてから比べる）
- `"a", "b"` のように**複数並んでいたら**、どれか1つが一致すればよい（`,` で分けて、それぞれ `trim()`）
- `*` は何にでも一致する
- `If-None-Match` が**無いときだけ**、`If-Modified-Since` を見る。ファイルの更新日時が、その日時と同じか前なら 304

ヒント1（使うもの）: 本文5.3節の ETag と `If-Modified-Since`、同じ節の表の `new Date(文字列)`・`getTime()` と「秒にそろえる」の「なぜ」。HTTP の日付は秒までしか無いので、`Math.floor(stat.mtime.getTime() / 1000)` と `Math.floor(new Date(…).getTime() / 1000)` で比べます。

ヒント2（手順）:

1. `If-None-Match` の値と `etag` を受け取り、一致するものがあるかを返す関数 `noneMatchHits(header, etag)` を作ります。
2. その中で、`header.trim()` が `*` なら `true`。そうでなければ `split(',')` の1つずつを `trim()` し、`W/` で始まれば `slice(2)` で外してから `etag` と比べます。
3. サーバでは、`if-none-match` があれば `noneMatchHits` だけで決め、無くて `if-modified-since` があれば、更新日時（秒）がその日時（秒）以下なら 304 にします。
4. 両方とも無ければ 200 です。

ヒント3（骨組み）:

```js
function noneMatchHits(header, etag) {
  if (header.trim() === '*') return true;
  for (let tag of header.split(',')) {
    tag = tag.trim();
    if (tag.startsWith('W/')) tag = tag.slice(?);
    if (tag === etag) return true;
  }
  return false;
}

// サーバの中
const inm = req.headers['if-none-match'];
const ims = req.headers['if-modified-since'];
let notModified = false;
if (inm !== undefined) {
  notModified = noneMatchHits(inm, etag);
} else if (ims !== undefined) {
  const fileSec = Math.floor(stat.mtime.getTime() / 1000);
  const sinceSec = ?;
  notModified = ?;
}
```

### 問題11 q の値を見て圧縮方式を選ぶ

**目的**: `q` の値（好みの強さ。`0` は「受け入れない」）まで見て、圧縮の方式を正しく選ぶ関数を作ります。

**作るもの**: [negotiate.mjs](negotiate.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `parseAccept(header)` | 関数 | `'gzip;q=0.8, br'` を `{ gzip: 0.8, br: 1 }` にする（方式の名前は小文字にする） | しない |
| `chooseEncoding(acceptEncoding, available = ['br', 'gzip'])` | 関数 | 使う方式を選ぶ。圧縮しないなら `'identity'`、どれも受け入れられないなら `null` | する |
| `qOf(name)` | 関数 | ある方式の `q` を求める（書かれていなければ `*` の値、`identity` は断られない限り 0.001） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

問題8は `includes` で調べるだけで、`q` の値を無視していました（`br;q=0` は「br は受け入れない」という意味なのに、br を選んでしまいます）。`Accept-Encoding` の決まりを守って選ぶ関数 `chooseEncoding` を、`~/dev/ch07/exercises/negotiate.mjs` に作ってください。

```js
// available はサーバが使える方式（好む順）
export function chooseEncoding(acceptEncoding, available = ['br', 'gzip']) { ... }
// → 'br' / 'gzip' など。圧縮しないなら 'identity'、どれも受け入れられないなら null
```

| 引数 | 型 | 意味 |
| --- | --- | --- |
| `acceptEncoding` | 文字列か `undefined` | リクエストの `Accept-Encoding` ヘッダの値 |
| `available` | 文字列の配列 | サーバが使える方式。先にあるほどサーバが好む。省略すると `['br', 'gzip']` |
| 戻り値 | 文字列か `null` | 選んだ方式（`'br'`・`'gzip'`）、圧縮しないなら `'identity'`、どれも受け入れられないなら `null` |

決まり（[negotiate.test.mjs](negotiate.test.mjs) に、すべてのテストがあります）:

- 各方式に `;q=` で優先度（0〜1、省略すると1）が付く。`q=0` は「受け入れない」
- いちばん `q` が大きい方式を選ぶ。同じなら `available` の順（サーバの好み）
- `*` は「書かれていない方式すべて」に当てはまる
- `identity`（圧縮しない）は、`identity;q=0` か `*;q=0` で断られない限り、いつでも受け入れられる
- ヘッダが無い・空なら `identity`
- 大文字・小文字を区別しない。空白があってもよい

入力と戻り値の例（`available` は省略。テストの 16 個から抜き出したもの）:

| `acceptEncoding` | 戻り値 | 理由 |
| --- | --- | --- |
| `undefined` / `''` | `'identity'` | ヘッダが無い・空 |
| `'gzip, deflate, br, zstd'` | `'br'` | q がどれも 1 なので、`available` の順で `br` |
| `'gzip;q=1.0, br;q=0.5'` | `'gzip'` | q が大きい方 |
| `'br;q=0, gzip'` | `'gzip'` | `br` は断られた |
| `'deflate'` | `'identity'` | 知らない方式しか無い。identity は断られていない |
| `'gzip;q=0.5, *;q=0.8'` | `'br'` | `br` は書かれていないので `*` の 0.8 |
| `'*;q=0'` | `null` | identity も含めて全部断られた |
| `'br;q=0.3, identity;q=0.5'` | `'identity'` | identity の方が q が大きい |

考えなくてよいこと:

- `q=0.123456` のような細かい値の丸め、`q` 以外のパラメータ（`;level=1` など）の意味（読み飛ばしてよい）
- `q=abc` のような壊れた値（模範解答は 0 とみなすが、テストには無い）

まだ `negotiate.mjs` が無いと、テストは読み込みで失敗します。`chooseEncoding` が何も返さない（`undefined`）状態では、**17 個すべてが失敗**します。

```sh
$ cd exercises
$ node --test negotiate.test.mjs
ℹ pass 17
ℹ fail 0
```

ヒント1（使うもの）: 本文7節（`;q=` の読み方）、本文8節の最後の表（`trim`・`toLowerCase`・`startsWith`・`slice`）。

ヒント2（手順）:

1. まず、ヘッダを `{ gzip: 1, br: 0.5, '*': 0.8 }` のような「方式 → q」のオブジェクトにする関数 `parseAccept(header)` を作ります。`split(',')` の1つずつを `split(';')` し、最初を方式の名前（`trim().toLowerCase()`）、残りの中で `q=` で始まるものを q にします（無ければ 1）。空の名前は飛ばします。
2. `chooseEncoding` では、ヘッダが `undefined` か、`trim()` して空なら `'identity'` を返します。
3. 方式ごとの q を返す関数 `qOf(name)` を作ります: 書かれていればその q、無ければ `*` の q、`*` も無ければ、`identity` なら小さな正の数（0.001。他に受け入れられる方式があればそちらが勝つ）、それ以外は 0。
4. `available` の順に、最後に `identity` を足して1つずつ見て、`q > bestQ` のときだけ入れ替えます（同じ q ならサーバの好む方が残る）。`bestQ` の始まりは 0 なので、全部 0 なら `null` のままです。

ヒント3（骨組み）:

```js
export function chooseEncoding(acceptEncoding, available = ['br', 'gzip']) {
  if (acceptEncoding === undefined || acceptEncoding.trim() === '') return 'identity';
  const prefs = parseAccept(acceptEncoding);
  function qOf(name) {
    if (prefs[name] !== undefined) return prefs[name];
    if (prefs['*'] !== undefined) return ?;
    if (name === 'identity') return 0.001;
    return 0;
  }
  let best = null;
  let bestQ = 0;
  for (const name of available.concat(['identity'])) {
    const q = qOf(name);
    if (?) {
      best = name;
      bestQ = q;
    }
  }
  return best;
}
```

### 問題12 Set-Cookie を組み立てる関数

**目的**: `Set-Cookie` の値を、属性の付け忘れや使えない文字の混入が無いように組み立てる関数を作ります。第4部 第22章のセッションで使います。

**作るもの**: 問題7の cookie.mjs に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `checkName(name)` | 関数 | Cookie の名前が空でないか・使えない文字が無いかを確かめ、だめなら `TypeError` を投げる | しない |
| `serializeCookie(name, value, options = {})` | 関数 | 名前・値・属性から `Set-Cookie` の値の文字列を作る | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

問題7の `cookie.mjs` に、`Set-Cookie` の値を組み立てる関数 `serializeCookie` を足し、`cookie.test.mjs` のテスト18個すべてを通してください。

```js
export function serializeCookie(name, value, options = {}) { ... }
// serializeCookie('sid', 'abc', { maxAge: 3600, path: '/', httpOnly: true })
// → 'sid=abc; Max-Age=3600; Path=/; HttpOnly'
```

```sh
$ node --test cookie.test.mjs
ℹ pass 18
ℹ fail 0
```

| 引数 | 型 | 意味 |
| --- | --- | --- |
| `name` | 文字列 | Cookie の名前 |
| `value` | 文字列 | 値。`encodeURIComponent` でパーセントエンコードして入れる |
| `options` | オブジェクト（省略すると `{}`） | 下の表の属性 |
| 戻り値 | 文字列 | `Set-Cookie` ヘッダの値 |

`options` の項目と、付ける属性（**この順に**付ける。無い項目は付けない）:

| 順 | 項目 | 付ける属性 | エラーにする場合（`TypeError`） |
| --- | --- | --- | --- |
| 1 | `maxAge` | `; Max-Age=3600`（`0` でも付ける） | 整数でない（`1.5`、`'60'`）: `maxAge は整数（秒）で指定してください` |
| 2 | `expires` | `; Expires=Wed, 04 Nov 2026 12:00:00 GMT`（`toUTCString()`） | `Date` でない: `expires は Date で指定してください` |
| 3 | `domain` | `; Domain=example.com` | — |
| 4 | `path` | `; Path=/` | — |
| 5 | `httpOnly` | `; HttpOnly`（`true` のとき） | — |
| 6 | `secure` | `; Secure`（`true` のとき） | — |
| 7 | `sameSite` | `; SameSite=Lax`（`'strict'`・`'lax'`・`'none'` を大文字・小文字を問わず受け取り、`Strict`・`Lax`・`None` と書く） | それ以外: `sameSite は Strict / Lax / None のどれかです: Loose`。`None` で `secure` が無い: `SameSite=None には Secure が必要です` |

名前のエラー: 名前が空なら `Cookie の名前が空です`、空白・`;`・`=`・`,`・`"` などの区切りの文字や、日本語（文字の番号が 126 より大きい）を含めば `Cookie の名前に使えない文字があります: a b`。

（テストはエラーの種類が `TypeError` であることだけを確かめます。文は上のとおりにそろえておくと、模範解答と比べやすくなります。）

入力と戻り値の例:

| 呼び出し | 戻り値 |
| --- | --- |
| `serializeCookie('visits', '3')` | `'visits=3'` |
| `serializeCookie('name', 'ねこ いぬ;')` | `'name=%E3%81%AD%E3%81%93%20%E3%81%84%E3%81%AC%3B'` |
| `serializeCookie('a', '', { maxAge: 0, path: '/' })` | `'a=; Max-Age=0; Path=/'` |
| `serializeCookie('a', '1', { sameSite: 'None', secure: true })` | `'a=1; Secure; SameSite=None'` |

考えなくてよいこと: `domain`・`path` の中身の検査、`Priority`・`Partitioned` などほかの属性。

`parseCookie` まで書けた状態では、`serializeCookie:` の **10 個が失敗**します（往復のテストを含む）。

最後に考えてください: `serializeCookie` で値をパーセントエンコードしないと、`serializeCookie('memo', 'a; Path=/admin')` はどんなヘッダになるか。何が問題か。

ヒント1（使うもの）: 本文3.3節の Cookie の属性の表、本文8節の最後の表（`Number.isInteger`・`instanceof Date`・`charCodeAt`・`toLowerCase`・`throw new TypeError`）、本文5.3節の表の `toUTCString()`。

ヒント2（手順）:

1. 名前を調べる関数 `checkName(name)` を作ります。空ならエラー。使えない文字を並べた文字列 `' \t;=,"()<>@:\\/[]?{}'` を用意し、`for (const ch of name)` で1文字ずつ、`includes` で含まれるか、`charCodeAt(0)` が 126 より大きいか（日本語など）を調べます。
2. `serializeCookie` では、`checkName` の後、`${name}=${encodeURIComponent(value)}` から始めます。
3. 上の表の順に、`options` の項目が `undefined` でなければ（`httpOnly`・`secure` は `true` なら）属性を `; …` でつなげます。`maxAge` は `0` でも付けるので、`if (options.maxAge)` ではなく `!== undefined` で調べます。
4. `sameSite` は `toLowerCase()` してから `{ strict: 'Strict', lax: 'Lax', none: 'None' }` で引き、無ければエラー、`None` なのに `secure` が無ければエラーにします。

ヒント3（骨組み）:

```js
export function serializeCookie(name, value, options = {}) {
  checkName(name);
  let text = `${name}=${encodeURIComponent(value)}`;
  if (options.maxAge !== undefined) {
    if (!Number.isInteger(options.maxAge)) throw new TypeError('maxAge は整数（秒）で指定してください');
    text += `; Max-Age=${options.maxAge}`;
  }
  if (options.expires !== undefined) {
    if (!(options.expires instanceof Date)) throw new TypeError(?);
    text += `; Expires=${?}`;
  }
  if (options.domain) text += `; Domain=${options.domain}`;
  if (options.path) text += `; Path=${options.path}`;
  if (options.httpOnly) text += '; HttpOnly';
  if (options.secure) text += ?;
  if (options.sameSite !== undefined) {
    const names = { strict: 'Strict', lax: 'Lax', none: 'None' };
    const sameSite = names[?];
    // 無ければエラー、None で secure が無ければエラー
    text += `; SameSite=${sameSite}`;
  }
  return text;
}
```

