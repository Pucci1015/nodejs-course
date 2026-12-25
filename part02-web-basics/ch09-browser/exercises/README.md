# 第9章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
作るファイルは `~/dev/ch09/` に置き、コマンドもそこで実行します（本文の「読み方」でコピーした `samples/` と `exercises/` を使います）。ブラウザは Chrome を使い、DevTools（`⌘ + ⌥ + I`）を開いて確かめます。

| 問題 | 種類 | テーマ | 本文の節 |
| --- | --- | --- | --- |
| 1 | 基本 | URL の解釈を予想する（調べる問題） | 1 |
| 2 | 基本 | リンクを完全な URL に直す | 1.2, 4.2 |
| 3 | 基本 | 許可するオリジンを一覧にする | 5.1, 5.3 |
| 4 | 基本 | スクリプトの実行順を予想する（調べる問題） | 3 |
| 5 | 基本 | CORS についての主張を検証する（考える問題） | 4, 5 |
| 6 | 応用 | オリジンとサイトを判定する関数 | 4.2, 4.4 |
| 7 | 応用 | タスクの API を CORS に対応させる | 5 |
| 8 | 発展 | オープンリダイレクトを防ぐ | 1.2 |

**発展**（8）は、少し長めの問題です。できなくても次の章に進んでかまいません。

---

## 基本

### 問題1 URL の解釈を予想する（調べる問題）

**目的**: 相対 URL がどう解決されるかを、実行する前に予想して確かめます。リンクやリダイレクトの先を正しく読めるようになります。

**作るもの**: 表の「結果」の予想と、確かめた結果

次の表の「結果」を、**実行する前に**予想して書いてください。その後で REPL（`node` だけを打つ）の `new URL(入力, 基準)` か、`node samples/url-demo.mjs '入力' '基準'` で確かめ、予想と違ったものについて理由を説明します。

| | 入力 | 基準 | 予想する項目 |
| --- | --- | --- | --- |
| (a) | `img/a.png` | `https://example.com/blog/2026/post` | `href` |
| (b) | `img/a.png` | `https://example.com/blog/2026/post/` | `href` |
| (c) | `../../../../x` | `https://example.com/a/b/` | `href` |
| (d) | `?page=3` | `https://example.com/list?page=2&sort=new` | `href` |
| (e) | `//cdn.example.net/lib.js` | `http://localhost:8000/` | `href` |
| (f) | `https://example.com:443/` | なし | `port` と `origin` |
| (g) | `HTTPS://Example.COM/Path` | なし | `href` |
| (h) | `https://example.com/?q=a b&r=1+1` | なし | `searchParams.get('q')` と `searchParams.get('r')` |

最後に、次の問いにも答えてください。

1. (h) の `r=1+1` の `+` は、何として解釈されたか。クエリに `+` という文字そのものを入れたいときは、どう書けばよいか（ヒント: REPL で `encodeURIComponent('+')`）。
2. ブラウザで `https://example.com/page#section2` を開いたとき、サーバに届くリクエスト行は何か（第6章）。

ヒント1（使うもの）: 本文1.1節の URL の部品の表（`href`・`port`・`origin`・`searchParams`）、本文1.2節の相対 URL の解決。

ヒント2（手順）:

1. (a)(b) は、基準の最後の `/` より後ろ（ファイルの名前にあたる所）が置き換わる、という決まりで考えます。最後が `post` か `post/` かで変わります。
2. (c) は、`..` で一番上より上には行けないことを考えます。(d) はクエリだけを置き換え、(e) はスキームだけを基準から借ります。
3. (f)(g) は、`new URL` が既定のポートや大文字を「正規化」することを考えます。(h) はクエリの中の空白と `+` の扱いを、本文の `searchParams` の説明で確かめます。

ヒント3（骨組み）: 予想は次の表に書いておき、REPL の結果と並べます。

| | 予想 | 実際 | 違った理由 |
| --- | --- | --- | --- |
| (a) | ? | ? | ? |

### 問題2 リンクを完全な URL に直す

**目的**: ページの中のリンクを完全な URL に直し、同じオリジンかを判定するプログラムを書きます。

**作るもの**: `~/dev/ch09/link-check.mjs`（関数は作らず、上から順に書くプログラム）

ページの URL と、そのページの中のリンク（`href` の値）をいくつか受け取り、それぞれを完全な URL に直して、ページと**同じオリジンか**を表示する `link-check.mjs` を作ってください。

```sh
$ node link-check.mjs https://example.com/docs/guide/ logo.png ../img/a.png /about //cdn.example.net/lib.js http://example.com/ '?page=2'
https://example.com/docs/guide/logo.png       同じオリジン
https://example.com/docs/img/a.png            同じオリジン
https://example.com/about                     同じオリジン
https://cdn.example.net/lib.js                別のオリジン
http://example.com/                           別のオリジン
https://example.com/docs/guide/?page=2        同じオリジン
```

ヒント1（使うもの）: 本文1.2節の `new URL(相対, 基準)`、本文4.2節の `origin`、本文4.4節の最後の表の `padEnd`。1つ目の引数（`process.argv[2]`）がページの URL、残り（`process.argv.slice(3)`）がリンクです。

ヒント2（手順）:

1. `const page = new URL(process.argv[2]);` でページの URL を作ります。
2. `for…of` でリンクを1つずつ取り出し、`new URL(リンク, page)` で完全な URL にします。
3. `url.origin === page.origin` で同じオリジンかを決め、`url.href.padEnd(45)` の後ろに表示します。

ヒント3（骨組み）:

```js
const page = new URL(process.argv[2]);
for (const href of process.argv.slice(3)) {
  const url = new URL(href, ?);
  const same = url.origin === ? ? '同じオリジン' : '別のオリジン';
  console.log(`${url.href.padEnd(45)} ${same}`);
}
```

### 問題3 許可するオリジンを一覧にする

**目的**: CORS で許可するオリジンを一覧にし、一覧にあるオリジンだけに `Access-Control-Allow-Origin` を返します。

**作るもの**: `~/dev/ch09/my-api-v2.mjs`（本文の `my-api.mjs` のコピーを広げる）

本文5節の `my-api.mjs` をコピーして `my-api-v2.mjs` を作り、許可するオリジンを**一覧**にしてください。

- 許可するオリジンは `http://localhost:8310` と `http://127.0.0.1:8310` の2つ
- リクエストの `Origin` が一覧に**ちょうど一致**するときだけ、`Access-Control-Allow-Origin` にそのオリジンを入れる（`Access-Control-Allow-Origin` には1つしか書けないので、届いた `Origin` の値を返す）
- 一致しなければ、`Access-Control-Allow-Origin` を付けない
- すべてのレスポンスに `Vary: Origin` を付ける（本文5.3節）

確かめ方:

```sh
$ node my-api-v2.mjs                     # ターミナル1（my-api.mjs は止めておく）
$ curl -si -H 'Origin: http://127.0.0.1:8310' http://localhost:8311/api/hello | grep -i -E 'access-control|vary'
Vary: Origin
Access-Control-Allow-Origin: http://127.0.0.1:8310
$ curl -si -H 'Origin: http://evil.example' http://localhost:8311/api/hello | grep -i -E 'access-control|vary'
Vary: Origin
```

`curl -H 'Origin: ...'` で、ブラウザの代わりに `Origin` ヘッダを付けて送れます。ブラウザでも、`node samples/my-front.mjs` を起動して `http://localhost:8310/` と `http://127.0.0.1:8310/` の両方で「GET で呼ぶ」が成功することを確かめます。

ヒント1（使うもの）: 本文5.1節の `my-api.mjs`、本文5.3節の CORS のヘッダと `Vary: Origin`、本文4.4節の最後の表の `includes`。

ヒント2（手順）:

1. ファイルの上に `const ALLOWED_ORIGINS = ['http://localhost:8310', 'http://127.0.0.1:8310'];` を書きます。
2. サーバの関数のはじめで `res.setHeader('Vary', 'Origin')` を付けます（許可するかどうかに関係なく）。
3. `ALLOWED_ORIGINS.includes(req.headers.origin)` のときだけ、`Access-Control-Allow-Origin` に届いた `Origin` を入れます。元の `my-api.mjs` が決まった値を入れていた行は消します。

ヒント3（骨組み）:

```js
const origin = req.headers.origin;
res.setHeader('Vary', ?);
if (ALLOWED_ORIGINS.includes(?)) {
  res.setHeader('Access-Control-Allow-Origin', ?);
}
```

### 問題4 スクリプトの実行順を予想する（調べる問題）

**目的**: HTML の中のスクリプト（`defer`・`async`・普通の）が実行される順番を予想して確かめます。

**作るもの**: ログの順番の予想と、確かめた結果

`node samples/render-lab-server.mjs` を起動し、`http://localhost:8200/order` を開く**前に**、HTML（下に抜き出したもの）を読んで、ログに表示される順番を予想してください。括弧の中は、サーバがそのスクリプトを返すまでにわざと待つ時間です。

```html
<head>
  <script>/* ログを書く仕組み。DOMContentLoaded と load もログに書く */</script>
  <script defer src="/slow.js?ms=300&name=defer A（300ms）"></script>
  <script defer src="/slow.js?ms=100&name=defer B（100ms）"></script>
  <script async src="/slow.js?ms=600&name=async C（600ms）"></script>
  <script async src="/slow.js?ms=50&name=async D（50ms）"></script>
  <script type="module" src="/slow.js?ms=10&name=module E（10ms）"></script>
  <script>log("head のインライン F")</script>
</head>
<body>
  ...
  <script src="/slow.js?ms=200&name=body の普通の G（200ms）"></script>
  ...
  <script>log('body の最後の、普通の（インライン）スクリプト')</script>
</body>
```

1. A〜G、「body の最後の、普通の（インライン）スクリプト」、DOMContentLoaded、load の10個を、実行される順に並べる。
2. ページを開いて確かめる（何度か再読み込みして、順番が変わるものと変わらないものを確かめる）。予想と違ったものについて、本文3.2節の表で理由を説明する。
3. `defer B` は A より先に読み込み終わるのに、A の後に実行される。なぜこの決まりが必要なのか、「ライブラリと、それを使う自分のスクリプト」の例で説明する。

ヒント1（使うもの）: 本文3.1節（普通の script は解析を止める）、本文3.2節の defer・async・module の表、本文3.4節の DOMContentLoaded と load。

ヒント2（手順）:

1. まず、解析を止める普通のスクリプト（F・G・最後のインライン）は、HTML の上から順に、その場で動くことを確かめます。
2. defer と module は「読み終わっても待ち、HTML を最後まで読んだ後に、書いた順に」動きます。DOMContentLoaded はその後です。
3. async は「読み終わった順に、すぐ」動くので、待つ時間（ms）の短い順に、ほかの所へ割り込みます。load は全部の後です。
4. 何度か再読み込みして、async の位置だけが動くかを見ます。

ヒント3（骨組み）: 次の形で並べます（`?` を埋める）。

1. head のインライン F
2. ?
3. ?

### 問題5 CORS についての主張を検証する（考える問題）

**目的**: CORS についてのよくある思い込みを、実験の結果と照らし合わせて正しく直します。

**作るもの**: それぞれの主張が正しいかと、正しくない場合の直し

次の主張は正しいでしょうか。本文5節の実験（`my-front.mjs` と `my-api.mjs`、`cors-lab.mjs`）を思い出し、必要なら curl で確かめて、正しくない場合は正しく直してください。

1. 「CORS のエラーが出たリクエストは、サーバには届いていない」
2. 「API に CORS のヘッダを付けなければ、他のサイトからはその API を使えないので安全だ」
3. 「`http://localhost:3000` の画面から `http://localhost:4000` の API を呼ぶとき、両方とも自分の Mac の中なので CORS は関係ない」
4. 「CORS のエラーを直すには、ブラウザの拡張機能や起動オプションで CORS を無効にすればよい」

ヒント1（使うもの）: 本文5.1節の実験（ブラウザの Console のエラーと、サーバのターミナルのログ）、本文4.3節の「制限されること・されないこと」、本文5.5節のよくある誤解。

ヒント2（手順）:

1. 1 は、`my-api.mjs` のターミナルに、エラーになったリクエストのログが出ていたかを思い出します（単純なリクエストとプリフライトで違います）。
2. 2 は、ブラウザ以外（curl やサーバ）からのリクエストに CORS が関係あるかを考えます。
3. 3 は、本文4.2節の「オリジン」の決まり（ポートも含む）で考えます。
4. 4 は、利用者全員のブラウザで同じことができるか、を考えます。

ヒント3（骨組み）: それぞれ、次の形で書きます。

- 1: 正しくない。? のときは、サーバには届いて ? 。ブラウザが ? を JavaScript に渡さないだけ。

## 応用

### 問題6 オリジンとサイトを判定する関数

**目的**: オリジンとサイトの決まり（本文4.2節・4.4節の表）を関数にし、テストで確かめます。第4部の Cookie の `SameSite` や、第10部の CSRF 対策で使う考え方です。

**作るもの**: [origin.mjs](origin.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `sameOrigin(a, b)` | 関数 | 2つの URL のスキーム・ホスト・ポートが同じかを返す | する |
| `registrableDomain(hostname)` | 関数 | ホスト名から「登録できるドメイン」を求める（例: `shop.example.co.jp` → `example.co.jp`）。`sameSite` の中で使う | しない |
| `sameSite(a, b)` | 関数 | 2つの URL のスキームと登録できるドメインが同じかを返す（ポートとサブドメインは見ない） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

本文4.2節と4.4節の表を、コードにしてください。次の3つを export する `origin.mjs` を、`~/dev/ch09/exercises/` に作ります（テストが同じフォルダの `origin.mjs` を読み込むため）。

```js
export const PUBLIC_SUFFIXES = ['com', 'net', 'org', 'jp', 'co.jp', 'github.io'];
export function sameOrigin(a, b) { ... }  // 2つの URL が同じオリジンなら true
export function sameSite(a, b) { ... }    // 2つの URL が同じサイトなら true
```

- オリジンは「スキーム + ホスト名 + ポート」。本文4.2節のとおり、`new URL(...).origin` を比べれば、既定のポートや大文字・小文字も正しく扱えます
- サイトは「スキーム（`protocol`）+ 登録できるドメイン」。登録できるドメインは、`PUBLIC_SUFFIXES` のうち**いちばん長く一致するもの**に、その1つ左のラベルを足したもの（`shop.example.co.jp` → 公開の接尾辞は `co.jp`（`jp` より長い）→ `example.co.jp`）
- `PUBLIC_SUFFIXES` に一致しないホスト名（`localhost` など）と IP アドレスは、ホスト名そのものをサイトとする
- URL として読めない文字列は `TypeError`（`new URL` が投げるものをそのまま投げればよい）

入力と戻り値の例:

| 呼び出し | 戻り値 | 理由 |
| --- | --- | --- |
| `sameOrigin('https://example.com', 'https://example.com:443/a')` | `true` | 443 は https の既定のポート |
| `sameOrigin('http://localhost:8300', 'http://localhost:8301')` | `false` | ポートが違う |
| `sameSite('https://www.example.com', 'https://api.example.com')` | `true` | どちらも `example.com` |
| `sameSite('https://shop.example.co.jp', 'https://example.co.jp')` | `true` | `co.jp` の1つ左は `example` |
| `sameSite('https://alice.github.io', 'https://bob.github.io')` | `false` | `github.io` が接尾辞なので、`alice.github.io` と `bob.github.io` は別 |
| `sameSite('http://example.com', 'https://example.com')` | `false` | スキームが違う |
| `sameSite('http://localhost:8300', 'http://localhost:8301')` | `true` | 接尾辞に一致しないので `localhost` そのもの。ポートは見ない |

考えなくてよいこと: 本物の Public Suffix List（何千もある）、国際化ドメイン名（日本語のドメイン）。`PUBLIC_SUFFIXES` に足すのは自由です（テストは `com`・`jp`・`co.jp`・`github.io` が入っていることだけを確かめます）。

中身の無い `sameOrigin`・`sameSite` を書いた状態では、22 個のうち **21 個が失敗**します（`PUBLIC_SUFFIXES` の確認だけが通る）。

```sh
$ cd exercises
$ node --test origin.test.mjs
ℹ pass 22
ℹ fail 0
```

ヒント1（使うもの）: 本文4.2節（`new URL(...).origin`）、本文4.4節の表と、その後の書き方の表（`endsWith`・`slice`・`split('.').pop()`・`net.isIP`）。

ヒント2（手順）:

1. `sameOrigin` は、2つを `new URL` して `origin` を `===` で比べるだけです。
2. ホスト名から登録できるドメインを求める関数 `registrableDomain(hostname)` を作ります。IPv6 の `[::1]` は括弧を外し、`net.isIP` が `0` でなければ、そのまま返します。
3. `PUBLIC_SUFFIXES` を1つずつ見て、`hostname.endsWith('.' + 接尾辞)` で、いちばん長く一致するものを覚えます。一致しなければ、ホスト名そのものを返します。
4. 接尾辞の前の部分を `slice` で取り出し、`split('.').pop()` でいちばん右のラベルを取り、`ラベル.接尾辞` を返します。
5. `sameSite` は、`protocol` が同じで、`registrableDomain(hostname)` が同じなら `true` です。

ヒント3（骨組み）:

```js
function registrableDomain(hostname) {
  let host = hostname;
  if (host.startsWith('[')) host = host.slice(1, -1);
  if (net.isIP(host) !== 0) return host;
  let best = '';
  for (const suffix of PUBLIC_SUFFIXES) {
    if (host.endsWith(`.${suffix}`) && suffix.length > ?) best = suffix;
  }
  if (best === '') return host;
  const rest = host.slice(0, host.length - best.length - 1);
  return `${rest.split('.').pop()}.${?}`;
}

export function sameSite(a, b) {
  const ua = new URL(a);
  const ub = new URL(b);
  return ua.protocol === ub.protocol && ?;
}
```

### 問題7 タスクの API を CORS に対応させる

**目的**: 別のオリジンの画面から使われるタスクの API を、CORS（プリフライトを含む）に対応させます。

**作るもの**: `~/dev/ch09/cors-api-server.mjs`（`api-server.mjs` のコピーを直す） に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `setCors(req, res)` | 関数 | すべてのレスポンスに、CORS のヘッダを付ける | しない |
| `headersAllowed(requested)` | 関数 | プリフライトで頼まれたヘッダが、`Content-Type` だけか（`'content-type'` や `''` なら `true`） | しない |
| `handlePreflight(req, res)` | 関数 | プリフライト（`OPTIONS`）に、許可するメソッドとヘッダを返す | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[api-server.mjs](api-server.mjs) はタスクの API（8401番）で、[front-server.mjs](front-server.mjs)（中身は読まなくてよい）はそれを使う画面（8400番）です。両方を起動して `http://localhost:8400/` を開くと、タスクが表示されず、Console に CORS のエラーが出ます。

```sh
$ node exercises/api-server.mjs        # ターミナル1
$ node exercises/front-server.mjs      # ターミナル2 → http://localhost:8400/ を開く
```

`api-server.mjs` を `~/dev/ch09/cors-api-server.mjs` にコピーして、次の要件を満たしてください。`api-server.mjs` は第6章・第7章で書いたサーバと同じ書き方なので、まず全体を読んでから始めます。

- 許可するオリジンは `http://localhost:8400` と `http://127.0.0.1:8400` の2つ。一覧と**ちょうど一致**するときだけ許可する（問題3と同じ）
- 許可したオリジンからのリクエストには、`Access-Control-Allow-Origin`（そのオリジン）と `Access-Control-Allow-Credentials: true` を付ける。エラーのレスポンス（404、422 など）にも付ける
- すべてのレスポンスに `Vary: Origin` を付ける
- プリフライト（`OPTIONS`）には、オリジン・メソッド（`GET`、`POST`、`DELETE`）・ヘッダ（`Content-Type`）がすべて許可の範囲なら `204` と `Access-Control-Allow-Methods`・`Access-Control-Allow-Headers`・`Access-Control-Max-Age: 600` を返し、そうでなければ CORS のヘッダを付けずに `403` を返す

元の `api-server.mjs` では、`check-cors.sh` の 18 項目のうち **14 件が失敗**します（CORS のヘッダを付けない動きで合っている 5・7・8・18 だけが成功）。`bash exercises/check-cors.sh` がすべて成功し、ブラウザで追加・削除・ログイン状態（「ログイン状態: alice」。先に画面のリンクから `/api/login` を開く）の表示ができれば完成です。

```sh
$ node cors-api-server.mjs              # ターミナル1（api-server.mjs は止めておく）
$ bash exercises/check-cors.sh          # ターミナル3
[OK] 1. 許可したオリジンの GET に Allow-Origin
...
すべて成功しました
```

考えなくてよいこと: `Access-Control-Expose-Headers`、`*` を使う許可、プリフライトの 403 のボディ（空でよい）。

最後に考えてください: 「許可していないオリジンにも `Vary: Origin` を付ける」のはなぜか。付けないと、どんな順番でリクエストが来たときに問題が起きるか（ヒント: 第7章6.2節の CDN の例）。

ヒント1（使うもの）: 問題3の許可の一覧、本文5.2節のプリフライト（`OPTIONS`、`Access-Control-Request-Method`・`Access-Control-Request-Headers`）、本文5.3節の CORS のヘッダ、本文5.4節の `Access-Control-Allow-Credentials`。プリフライトで頼まれたヘッダは、`'content-type'` や `'content-type,x-admin'` のような、`,` で区切った小文字の文字列です（無いこともある）。

ヒント2（手順）:

1. CORS のヘッダを付ける関数 `setCors(req, res)` を作ります: `Vary: Origin` はいつも、`Origin` が一覧にあれば `Allow-Origin` と `Allow-Credentials: true` も。`handle` のはじめで呼ぶと、エラーのレスポンスにも付きます（`res.setHeader` で付けたものは `res.end` まで残る）。
2. 頼まれたヘッダが `Content-Type` だけかを調べる関数を作ります: 無ければ `true`、あれば `split(',')` の1つずつを `trim().toLowerCase()` して、空か `content-type` 以外があれば `false`。
3. `req.method === 'OPTIONS'` なら、オリジン・メソッド（`['GET', 'POST', 'DELETE'].includes(…)`）・ヘッダの3つがすべて良ければ 204 と3つのヘッダを、どれかがだめなら CORS のヘッダを付けずに 403 を返して `return` します。

ヒント3（骨組み）:

```js
function handlePreflight(req, res) {
  const ok = ALLOWED_ORIGINS.includes(req.headers.origin)
    && ALLOWED_METHODS.includes(req.headers['access-control-request-method'])
    && headersAllowed(req.headers['access-control-request-headers']);
  if (!ok) {
    res.statusCode = ?;
    res.setHeader('Vary', 'Origin');
    res.end();
    return;
  }
  setCors(req, res);
  res.setHeader('Access-Control-Allow-Methods', ALLOWED_METHODS.join(', '));
  res.setHeader('Access-Control-Allow-Headers', ?);
  res.setHeader('Access-Control-Max-Age', ?);
  res.statusCode = 204;
  res.end();
}
```

## 発展

### 問題8 オープンリダイレクトを防ぐ

**目的**: ログインの後に戻る先（`?next=`）で、別のサイトへ飛ばされないように、安全なパスだけを通す関数を作ります。第10部のログインの画面で使います。

**作るもの**: [safe-redirect.mjs](safe-redirect.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `safeRedirectPath(next, fallback = '/')` | 関数 | 同じサイトの中のパスならそれを、そうでなければ `fallback` を返す | する |

ログインが必要なページを開くと、ログインの画面に移り、ログインした後で元のページに戻る、という仕組みはよくあります。元のページは、`/login?next=/tasks/42` のように URL のクエリで渡し、ログインに成功したら `Location: /tasks/42` でリダイレクトします。

ここで `next` の値をそのまま使うと、`/login?next=https://evil.example/` のようなリンクを踏ませることで、**本物のサイトのログインの後に、偽のサイトへ飛ばす**ことができてしまいます（**オープンリダイレクト**）。利用者は本物のサイトで本物の証明書を確かめてログインしたので、その後に表示された偽のページを信じてしまいます。

`next` の値を受け取り、同じサイトの中のパスだけを返す関数 `safeRedirectPath(next, fallback = '/')` を持つ `safe-redirect.mjs` を、`~/dev/ch09/exercises/` に作ってください。

- `/` で始まる、同じサイトの中のパスなら、正規化した形（`/a/../b` → `/b`、日本語はパーセントエンコード）で返す
- 次のようなものは、すべて `fallback` を返す
  - 別のホストを指すもの: `https://evil.example/`、`//evil.example/`、`/\evil.example/`、`/` + タブ + `/evil.example`
  - `javascript:` や `data:` で始まるもの
  - `/` で始まらないもの、文字列でないもの（`undefined`、配列など）

入力と戻り値の例（`fallback` は省略して `'/'`）:

| `next` | 戻り値 |
| --- | --- |
| `'/tasks/42'` | `'/tasks/42'` |
| `'/tasks?status=done#top'` | `'/tasks?status=done#top'`（クエリと `#` も残す） |
| `'/a/../b'` | `'/b'` |
| `'/タスク'` | `'/%E3%82%BF%E3%82%B9%E3%82%AF'` |
| `'https://evil.example/'`・`'//evil.example/'` | `'/'` |
| `'tasks'`（`/` で始まらない） | `'/'` |
| `undefined` | `'/'` |

中身の無い `safeRedirectPath` を書いた状態では、**23 個すべてが失敗**します。

```sh
$ cd exercises
$ node --test safe-redirect.test.mjs
ℹ pass 23
ℹ fail 0
```

できたら、次の問いにも答えてください。

1. `/\evil.example/` は、なぜ別のホストを指すのか。REPL で `new URL('/\\evil.example/', 'https://example.com').href` を確かめる（JavaScript の文字列の中では、`\` を1つ書くのに `\\` と書く）。
2. 文字列の見た目で判定する方法（`startsWith` など）が危ないのはなぜか、一般的な教訓として説明する。

ヒント1（使うもの）: 本文1.2節の `new URL(相対, 基準)`、本文4.2節の `origin`、本文4.4節の後の表（`typeof`、`try` / `catch` で `new URL` の例外を受ける）。`next.startsWith('/') && !next.startsWith('//')` のような**文字列の見た目による判定**では、テストの一部が通りません。ブラウザは `\` を `/` として扱い、タブや改行を取り除いてから URL を解釈するからです。

ヒント2（手順）:

1. `typeof next !== 'string'` なら `fallback` を返します。
2. 実在しない基準 `https://base.invalid`（`.invalid` は決して実在しないと決められたドメイン）を使って、`try` の中で `new URL(next, 基準)` します。例外なら `fallback`。
3. 結果の `origin` が基準のオリジンのままでなければ `fallback`（別のホスト、`javascript:` など）。
4. `next` の前の空白を取った文字列（`trimStart()`）が `/` で始まらなければ `fallback`。
5. 残ったら、`pathname + search + hash` を返します。正規化（`..` の解決、パーセントエンコード）は `new URL` がしてくれています。

ヒント3（骨組み）:

```js
const BASE = 'https://base.invalid';

export function safeRedirectPath(next, fallback = '/') {
  if (typeof next !== 'string') return fallback;
  let url;
  try {
    url = new URL(next, ?);
  } catch {
    return fallback;
  }
  if (url.origin !== ?) return fallback;
  if (!next.trimStart().startsWith('/')) return fallback;
  return url.pathname + ? + ?;
}
```

