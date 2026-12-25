# 第6章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
作るファイルは `~/dev/ch06/` に置き、コマンドもそこで実行します（本文の「読み方」でコピーした `samples/` と `exercises/` を使います）。サーバを動かすターミナルと、`curl` を打つターミナルの2つを開いておきます。

| 問題 | 種類 | テーマ | 本文の節 |
| --- | --- | --- | --- |
| 1 | 基本 | curl で送ったリクエストを確かめる | 2, 3, 10 |
| 2 | 基本 | 自作のサーバにパスを足す | 5.3, 9.2 |
| 3 | 基本 | GET 以外には 405 を返す | 5.3, 6, 8 |
| 4 | 基本 | node:http のサーバにパスを足す | 11.1 |
| 5 | 基本 | ステータスコードを選ぶ | 7 |
| 6 | 応用 | 送られた数の合計を返すサーバ | 11.2, 7 |
| 7 | 応用 | アクセスログを付ける | 11.3, 11.4 |
| 8 | 応用 | 長さを間違えたリクエストを nc で送る | 4, 9 |
| 9 | 応用 | node:net で HTTP のクライアントを書く | 3, 5.4 |
| 10 | 発展 | HTTP サーバのバグを直す | 5, 9.4 |
| 11 | 発展 | 長さを見てレスポンスの終わりを判断する | 9 |

**発展**（10・11）は、少し長めの問題です。できなくても次の章に進んでかまいません。

---

## 基本

### 問題1 curl で送ったリクエストを確かめる

**目的**: curl のオプションで、送るリクエスト（メソッド・ヘッダ・ボディ）がどう変わるかを、届いたものを返すサーバで確かめます。

**作るもの**: それぞれの curl のコマンドと、返ってきた結果のメモ

`node samples/http-echo-server.mjs` を起動しておきます。このサーバは、届いたリクエストの `method`（メソッド）、`headers`（ヘッダ）、`body`（ボディ）を JSON で返します。

1. `curl -s -d 'x=1' http://127.0.0.1:8081/q` を実行する前に、`method` と `headers` の `content-type` がどうなるか予想する。実行して確かめる。
2. JSON を送るつもりで `curl -s -d '{"a":1}' http://127.0.0.1:8081/j` と打った。返ってきた `content-type` を見て、サーバが「JSON だ」と分からない理由を説明する。`-H` を使って、正しく `application/json` として送るコマンドを書く。
3. 次の2つを実行し、`Re-using`（接続の使い回し）の行があるかを比べる。違いの理由を説明する。

   ```sh
   $ curl -v http://127.0.0.1:8081/a http://127.0.0.1:8081/b 2>&1 | grep -E 'Connected|Re-using'
   $ curl -v -H 'Connection: close' http://127.0.0.1:8081/a http://127.0.0.1:8081/b 2>&1 | grep -E 'Connected|Re-using'
   ```

ヒント1（使うもの）: 本文2.1節の `curl -d`・`-H`、本文10節の keep-alive（`Re-using`）。

ヒント2（手順）:

1. `-d` を付けると、curl は何も言わなくても `POST` にし、`Content-Type: application/x-www-form-urlencoded` を付けます（本文2.1節の表、3.1節の出力）。
2. 2 は、`-d` の中身が `{` で始まっても curl は中身を見ないことに注目します。サーバは `Content-Type` だけを見て種類を決めます。
3. 3 は、1つ目のレスポンスの後にサーバが接続を閉じたかどうかで、2つ目が `Connected`（新しくつなぐ）か `Re-using`（使い回す）かが変わります。

ヒント3（骨組み）: 2 の答えの形は次のとおりです。

```sh
$ curl -s -H 'Content-Type: ?' -d '{"a":1}' http://127.0.0.1:8081/j
```

### 問題2 自作のサーバにパスを足す

**目的**: `node:net` で書いた HTTP のサーバに、パスを足します。HTTP は「決まった形の文字」を返すだけだと、手で確かめます。

**作るもの**: `~/dev/ch06/my-http-server-v2.mjs`（本文の `my-http-server.mjs` のコピーを広げる） に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `respond(socket, status, reason, body, extraHeaders = '')` | 関数 | 本文の `respond` に、5つ目の引数（足すヘッダ）を足したもの。問題3の `Allow` で使う | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

本文5節の `my-http-server.mjs` をコピーして `my-http-server-v2.mjs` を作り、次のパスを足してください。

| パス | 返すもの |
| --- | --- |
| `/hello-ja` | `こんにちは`（と改行） |
| `/time` | `今は 2026/11/9 10:24:04 です` のように、今の日時 |

- どちらもステータスは `200 OK`
- `curl -i` で、`Content-Length` がボディの**バイト数**になっていることを確かめる（`こんにちは\n` は何バイトか、先に計算しておく）

ヒント1（使うもの）: 本文5.3節の `respond(socket, status, reason, body)` と `if` / `else if`、本文9.2節の `Buffer.byteLength`。今の日時は `new Date().toLocaleString('ja-JP')` で、`2026/11/9 10:24:04` のような日本の書き方の文字列になります。

ヒント2（手順）:

1. `if (target === '/')` の後ろ、`else` の前に `else if (target === '/hello-ja')` を足し、`respond(socket, 200, 'OK', 'こんにちは\n')` を呼びます。
2. 同じように `/time` を足し、ボディはテンプレート文字列で `今は ${…} です\n` にします。
3. `こんにちは\n` は「5文字 × 3バイト + 改行1バイト = 16 バイト」です。`curl -i` の `Content-Length: 16` と比べます。

ヒント3（骨組み）:

```js
} else if (target === '/hello-ja') {
  respond(socket, 200, 'OK', ?);
} else if (target === '/time') {
  respond(socket, 200, 'OK', `今は ${?} です\n`);
} else {
```

### 問題3 GET 以外には 405 を返す

**目的**: `GET` 以外のメソッドに、`405 Method Not Allowed` と `Allow` ヘッダを返します。ステータスとヘッダで「何がだめか」を伝える練習です。

**作るもの**: 問題2の `my-http-server-v2.mjs` を直したもの（問題2の `respond` の5つ目の引数を使う）

`my-http-server-v2.mjs` を、`GET` 以外のメソッドには `405 Method Not Allowed` を返すようにしてください。

- ボディは `GET だけ使えます`
- 使えるメソッドを伝える `Allow: GET` ヘッダを付ける
- `GET` のときの動き（問題2で足したパスと 404）は変えない

確かめ方:

```sh
$ curl -i -X POST http://127.0.0.1:8085/
HTTP/1.1 405 Method Not Allowed
Content-Type: text/plain; charset=utf-8
Content-Length: 23
Allow: GET
Connection: close

GET だけ使えます
```

ヒント1（使うもの）: 本文5.3節の `respond`、本文6節（メソッド）、本文8節（ヘッダ）。関数の引数に `= ''` と書くと、省略したときにその値になります（**既定値**）。

ヒント2（手順）:

1. `respond` に5つ目の引数 `extraHeaders = ''` を足し、`Content-Length` の行と `Connection: close` の行の間に `extraHeaders` をつなげます。
2. ヘッダの1行は `\r\n` で終わるので、呼ぶときは `'Allow: GET\r\n'` と、行の終わりまで渡します。
3. パスを調べる `if` より**前**に「`method` が `'GET'` でなければ 405」を置きます。後ろに置くと、`POST /` が 200 になってしまいます。
4. `Content-Length: 23` になるのは、`GET`（3バイト）+ 空白（1）+「だけ使えます」（6文字 × 3バイト = 18）+ 改行（1）だからです。数えるのは `Buffer.byteLength` に任せます。

ヒント3（骨組み）:

```js
function respond(socket, status, reason, body, extraHeaders = '') {
  socket.write(
    `HTTP/1.1 ${status} ${reason}\r\n` +
      'Content-Type: text/plain; charset=utf-8\r\n' +
      `Content-Length: ${Buffer.byteLength(body)}\r\n` +
      ? +
      'Connection: close\r\n' +
      '\r\n' +
      body,
  );
  socket.end();
}

// data の中で、パスを調べる前に
if (method !== 'GET') {
  respond(socket, 405, 'Method Not Allowed', 'GET だけ使えます\n', ?);
} else if (target === '/') {
```

### 問題4 node:http のサーバにパスを足す

**目的**: 同じことを `node:http` で書き、`node:net` で手で書いていた部分（ステータス行・ヘッダ・長さ）を、`node:http` がしてくれることを確かめます。

**作るもの**: `~/dev/ch06/hello-http-v2.mjs`（本文の `hello-http.mjs` のコピーを広げる）

本文11節の `hello-http.mjs` をコピーして `hello-http-v2.mjs` を作り、次のパスを足してください（どちらも `GET` だけ）。

| パス | 返すもの | Content-Type |
| --- | --- | --- |
| `/hello-ja` | `こんにちは` | `text/plain; charset=utf-8` |
| `/headers` | 届いたヘッダ（`req.headers`）を JSON にしたもの | `application/json; charset=utf-8` |

確かめ方:

```sh
$ curl -s http://127.0.0.1:8086/headers
{
  "host": "127.0.0.1:8086",
  "user-agent": "curl/8.7.1",
  "accept": "*/*"
}
$ curl -s -H 'X-Hello: abc' http://127.0.0.1:8086/headers      # x-hello も表示されること
```

- 書き終えたら、5節で自分で書いたサーバと比べて、何を書かずに済んだか（`Content-Length`、ヘッダ名を小文字にする、など）を1〜2行で書き出す

ヒント1（使うもの）: 本文11.1節の `req.method`・`req.url`・`res.setHeader`・`res.end`。`JSON.stringify(値, null, 2)` は、オブジェクトを2文字ずつ字下げした JSON の文字列にします（`null` は「全部の項目を出す」という意味）。

ヒント2（手順）:

1. `hello-http.mjs` の `if` / `else if` の並びに、`req.method === 'GET' && req.url === '/hello-ja'` の場合を足します。
2. `/headers` の場合を足し、`Content-Type` を `application/json; charset=utf-8` にして、`JSON.stringify(req.headers, null, 2)` に改行を付けて返します。
3. `req.headers` の名前は、`node:http` がもう小文字にそろえています。`curl -H 'X-Hello: abc'` が `"x-hello"` で出ることで確かめます。

ヒント3（骨組み）:

```js
} else if (req.method === 'GET' && req.url === '/headers') {
  res.setHeader('Content-Type', ?);
  res.end(`${JSON.stringify(?, null, 2)}\n`);
} else {
```

### 問題5 ステータスコードを選ぶ

**目的**: 場面に合うステータスコードを選べるようにします。第5部で API を作るときに、この表を使います。

**作るもの**: 場面ごとのステータスコードと、理由を1文

タスク管理の API（第5部で作るもの）で、次の場面では、本文7節の表のどのステータスコードを返すのがよいか。理由も1文で書いてください。

1. `POST /tasks` で新しいタスクを作った
2. `DELETE /tasks/3` で削除した。返すボディは無い
3. `GET /tasks/999` で、そんなタスクは無かった
4. ログインしていない人が `GET /tasks` を送った
5. ログインしている A さんが、B さんのタスクを `DELETE /tasks/5` で消そうとした
6. `POST /tasks` の JSON が壊れていた（`{"title": ` で終わっている）
7. 同じ人が1秒間に100回リクエストを送ってきた
8. データベースが止まっていて、タスクの一覧を取れなかった

ヒント1（使うもの）: 本文7節のステータスコードの表（200・201・204・400・401・403・404・429・500・503）。

ヒント2（手順）:

1. まず「うまくいった（2xx）」「送った側が悪い（4xx）」「サーバの側が悪い（5xx）」のどれかに分けます。
2. 2xx なら「新しく作ったか」「返すボディが無いか」で選びます。
3. 4xx なら「だれか分からない（ログインしていない）」と「だれかは分かるが許されない」を区別します。

ヒント3（骨組み）: 答えは次の形の表に書くと、比べやすくなります。

| 場面 | コード | 理由 |
| --- | --- | --- |
| 1 | `201 Created` | 新しいものを作ったことを伝えるため |
| 4 | ? | ? |

## 応用

### 問題6 送られた数の合計を返すサーバ

**目的**: リクエストのボディを最後まで読んでから処理するサーバを書きます。ボディは分かれて届くので、ためてから使うことを確かめます。

**作るもの**: `~/dev/ch06/calc-server.mjs` に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `send(res, status, text)` | 関数 | ステータスと文字を返す（`Content-Type`・`Content-Length` を付ける）。成功と 400・404 の返事で同じ処理なのでまとめる | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

`node:http` で、`calc-server.mjs` を作ってください。`POST /sum` のボディに、スペースで区切った数を送ると、合計を返します。

| リクエスト | ステータス | ボディ |
| --- | --- | --- |
| `POST /sum`（ボディ `1 2 3`） | 200 | `合計: 6` |
| `POST /sum`（ボディ `1 x`） | 400 | `数ではありません: "x"` |
| `POST /sum`（ボディが空） | 400 | `数ではありません: ""` |
| `GET /sum` | 405（`Allow: POST` を付ける） | `POST で、数をスペースで区切って送ってください` |
| それ以外のパス | 404 | `見つかりません` |

- 127.0.0.1 の 8088番で待ち受ける

確かめ方:

```sh
$ curl -d '1 2 3' http://127.0.0.1:8088/sum
合計: 6
$ curl -i -d '1 x' http://127.0.0.1:8088/sum       # 400 であること
$ curl -i http://127.0.0.1:8088/sum                # 405 と Allow: POST
```

ヒント1（使うもの）: 本文11.2節（`req.setEncoding('utf8')`、`'data'` で集めて `'end'` で返事）、本文7節（400・404・405）。`文字列.trim()` は前後の空白と改行を取り除き、`split(' ')` は空白で分けて配列にします。`Number('x')` は **`NaN`**（数ではない、という特別な値）になり、`Number.isNaN(n)` で調べられます。`Number('')` は `0` になるので、空の文字列は別に調べます。

ヒント2（手順）:

1. 返事を送る関数 `send(res, status, text)` を作ります（ステータス・Content-Type・`res.end`）。
2. 最初に `req.url !== '/sum'` なら 404、次に `req.method !== 'POST'` なら `Allow: POST` を付けて 405。どちらも `return` で関数を終えます（2回返事をしないため）。
3. ボディを集め、`'end'` の中で `body.trim().split(' ')` を `for…of` で回します。
4. 1つでも `word === ''` か `Number.isNaN(Number(word))` なら、その `word` を入れて 400 を返し `return`。最後まで来たら合計を 200 で返します。

ヒント3（骨組み）:

```js
req.on('end', () => {
  const words = body.trim().split(' ');
  let sum = 0;
  for (const word of words) {
    const n = Number(word);
    if (? || ?) {
      send(res, 400, `数ではありません: "${word}"\n`);
      return;
    }
    sum += n;
  }
  send(res, 200, `合計: ${sum}\n`);
});
```

### 問題7 アクセスログを付ける

**目的**: 処理の関数を変えずに、外側からアクセスログを付けます。第4部の `createApp`、第5部のミドルウェアと同じ「包む」考え方です。

**作るもの**: `~/dev/ch06/logged-server.mjs`（`app-handler.mjs` を import して、サーバを作るファイル。関数は作らない）

[app-handler.mjs](app-handler.mjs) は、リクエストを処理する関数 `handler(req, res)` を `export` しているファイルです。これを**変更せずに** `import` して使い、すべてのリクエストについて、ログを1行ずつ出すサーバ `logged-server.mjs` を作ってください。

- `~/dev/ch06/logged-server.mjs` に作り、`import { handler } from './exercises/app-handler.mjs';` で読み込む
- 127.0.0.1 の 8082番で待ち受け、処理は `handler(req, res)` に任せる
- レスポンスを送り終えたら、次の形で1行出す

  ```
  2026-11-09T10:24:04.460Z 127.0.0.1 "GET /hello-ja HTTP/1.1" 200 4ms
  ```

使うもの（ログの1行の部品）:

| 書き方 | 意味 |
| --- | --- |
| `new Date().toISOString()` | 今の日時を `2026-11-09T10:24:04.460Z` の形（世界標準時）にする |
| `req.socket.remoteAddress` | 相手の IP アドレス（第5章3.3節の `socket` と同じもの） |
| `req.httpVersion` | `1.1` のような HTTP のバージョン |

確かめ方:

```sh
$ node logged-server.mjs > access.log          # ターミナル1。ログはファイルに書かれる
$ curl -s localhost:8082/hello-ja              # ターミナル2。以下も順に
$ curl -s localhost:8082/chunked
$ curl -sI localhost:8082/hello-ja
$ curl -s localhost:8082/status/404
$ curl -s localhost:8082/nothing
$ cat access.log                               # 5行のログ（と、最初の1行）
$ grep ' 404 ' access.log | wc -l              # 2
```

第5部の Express では、この「処理を包んで、前後に何かを足す」仕組みを**ミドルウェア**と呼びます。

ヒント1（使うもの）: 本文11.3節（`res.on('finish', …)` は送り終えたときに呼ばれる）、本文11.4節（`import { handler } from …`）、上の「使うもの」の表。

ヒント2（手順）:

1. `http.createServer((req, res) => { … })` の中で、最初に `const start = Date.now()` を取っておきます。
2. `res.on('finish', …)` の中で、時刻・IP・`"メソッド パス HTTP/バージョン"`・`res.statusCode`・かかったミリ秒をつなげて `console.log` します。
3. 最後に `handler(req, res)` を呼びます。`handler` の中身は変えません。

ヒント3（骨組み）:

```js
import http from 'node:http';
import { handler } from './exercises/app-handler.mjs';

const server = http.createServer((req, res) => {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`${?} ${?} "${req.method} ${req.url} HTTP/${?}" ${res.statusCode} ${Date.now() - start}ms`);
  });
  handler(req, res);
});
server.listen(8082, '127.0.0.1');
```

### 問題8 長さを間違えたリクエストを nc で送る

**目的**: `Content-Length` が本当の長さと違うと何が起きるかを、送る前に予想してから `nc` で確かめます。

**作るもの**: A〜C の予想と、確かめた結果

`node samples/raw-http-server.mjs` を起動しておきます。次の A〜C を1つずつ送ります。**送る前に**、それぞれ「レスポンスはいくつ返るか」「`nc` はすぐに終わるか、待ち続けるか」を予想して書き、実行して確かめます（`nc` が終わらないときは `Ctrl + C`）。予想と違ったものは、理由を本文9節の言葉で説明します。

```sh
# A: Content-Length（3）が、実際のボディ hello（5バイト）より小さい。後ろに別のリクエストが続く
$ printf 'POST /a HTTP/1.1\r\nHost: x\r\nContent-Length: 3\r\n\r\nhelloGET /b HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n' | nc 127.0.0.1 8080

# B: Content-Length（10）が、実際のボディより大きい
$ printf 'POST /a HTTP/1.1\r\nHost: x\r\nContent-Length: 10\r\n\r\nhello' | nc 127.0.0.1 8080

# C: Content-Length を文字数（7）で数えてしまった
$ printf 'POST /a HTTP/1.1\r\nHost: x\r\nContent-Length: 7\r\nConnection: close\r\n\r\nname=ねこ' | nc 127.0.0.1 8080
```

ヒント1（使うもの）: 本文4.2節（わざと間違える）、本文9.1〜9.2節（`Content-Length` はバイト数、サーバはその数だけ読む）。

ヒント2（手順）:

1. サーバは、ヘッダの後ろから「`Content-Length` のバイト数だけ」をボディとして読み、残りは**次のリクエストの始まり**として扱います。A でこれを当てはめ、残る `lo` がどう読まれるかを考えます。
2. B は、10 バイトになるまでサーバが待ちます。`nc` は送り終えても接続を開けたままなので、どちらも待ち続けます。
3. C は `name=ねこ` のバイト数を数えます（`name=` は5バイト、`ねこ` は 3 × 2 = 6 バイト）。7 バイトで切ると、どの文字の途中で切れるかを考えます。

ヒント3（骨組み）: 予想は次の表に書くと比べやすくなります。

| | レスポンスの数 | nc はすぐ終わるか | 理由 |
| --- | --- | --- | --- |
| A | ? | ? | ? |
| B | ? | ? | ? |
| C | ? | ? | ? |

### 問題9 node:net で HTTP のクライアントを書く

**目的**: `node:http` や `fetch` を使わずに、`net.connect` で GET を送り、レスポンスをステータス行・ヘッダ・ボディに分けます。HTTP のクライアントがしていることを手で再現します。

**作るもの**: `~/dev/ch06/http-get.mjs`（関数は作らず、上から順に書くプログラム）

`node:http` や `fetch` を使わず、第5章の `net.connect` で GET を送り、レスポンスを分けて表示する `http-get.mjs` を作ってください。

- 使い方: `node http-get.mjs ポート パス`（接続先は `127.0.0.1`）
- 送るのは、`GET パス HTTP/1.1`、`Host: 127.0.0.1:ポート`、`Connection: close` と空行
- `Connection: close` を付けたので、サーバは返し終わると接続を閉じる。届いたものを `'data'` でためておき、`'end'` が来たら、次のように分けて表示する

  ```
  ステータス: 200
  ヘッダ:
    Content-Type: text/plain; charset=utf-8
    Content-Length: 26
    ...
  ボディ:
  こんにちは、HTTP！
  ```

- 接続できないときは `エラー: ECONNREFUSED` のように表示する

確かめ方（`samples/http-echo-server.mjs` を起動しておく）:

```sh
$ node http-get.mjs 8081 /hello-ja
$ node http-get.mjs 8081 /status/404
$ node http-get.mjs 8081 /chunked          # ボディに 8 や 0 の行が混ざるのはなぜか、本文9.3節で説明する
$ node http-get.mjs 8099 /                 # だれもいないポート
```

ヒント1（使うもの）: 第5章4.2節の `net.connect`・`'connect'`・`'data'`・`'end'`・`'error'`、本文5.2・5.4節の `split('\r\n')`。`socket.setEncoding('utf8')` を書くと、`'data'` で文字列が届きます（本文11.2節の `req.setEncoding` と同じ）。`文字列.indexOf('\r\n\r\n')` は、その並びが始まる位置（無ければ `-1`）を返し、`slice(始め, 終わり)` で切り出せます。

ヒント2（手順）:

1. `process.argv[2]` をポート（`Number(…)`）、`process.argv[3]` をパスにします。
2. `'connect'` で、リクエスト行・`Host`・`Connection: close`・空行を `\r\n` でつないで `write` します。
3. `'data'` では `response += chunk` でためるだけにします。
4. `'end'` で `indexOf('\r\n\r\n')` の位置を探し、前をヘッダ、後ろ（4文字先から）をボディにします。ヘッダは `split('\r\n')` して、1行目をステータス行、残りをヘッダの行にします。
5. `'error'` では `err.code` を表示します。

ヒント3（骨組み）:

```js
socket.on('end', () => {
  const headerEnd = response.indexOf('\r\n\r\n');
  const head = response.slice(0, headerEnd);
  const body = response.slice(?);
  const [statusLine, ...headerLines] = head.split('\r\n');
  const status = statusLine.split(' ')[?];
  console.log(`ステータス: ${status}`);
  console.log('ヘッダ:');
  for (const line of headerLines) console.log(`  ${line}`);
  console.log('ボディ:');
  console.log(body);
});
```

## 発展

### 問題10 HTTP サーバのバグを直す

**目的**: 確認スクリプトの `[NG]` を手がかりに、`node:net` で書いた HTTP サーバの3つのバグを見つけて直します。

**作るもの**: `~/dev/ch06/fixed-server.mjs`（`buggy-server.mjs` のコピーを直す。関数はそのまま）

[buggy-server.mjs](buggy-server.mjs) は、本文5節のように `node:net` で書いた HTTP サーバです。`GET /hello` と `POST /echo` に答えますが、**バグが3つ**あります。[check-server.sh](check-server.sh) で確かめられます。

```sh
$ node exercises/buggy-server.mjs          # ターミナル1
$ bash exercises/check-server.sh           # ターミナル2
[NG] 1. GET /hello が日本語を最後まで返す
     期待: こんにちは
     実際: こん
...
```

直す前の `buggy-server.mjs` では、5つの確認のうち 1〜4 の **4件が失敗**します（5 の 404 だけ成功）。

1. `check-server.sh` の結果をもとに、3つのバグを見つけ、それぞれ「どの行が」「なぜ」間違っているかを説明する。
2. `buggy-server.mjs` を `~/dev/ch06/fixed-server.mjs` にコピーして直す。`bash exercises/check-server.sh` が「すべて成功しました」になれば完成です。

ヒント1（使うもの）: 本文9.2節（`Content-Length` はバイト数）、本文8節（ヘッダ名は大文字・小文字を区別しない）、第5章4.3節（1回の `'data'` が1つのメッセージとは限らない）、本文9.4節（`Buffer.concat`・`indexOf`・`subarray`）。テスト3・4で使う [tricky-client.mjs](tricky-client.mjs) の先頭のコメントに、何を送っているかが書いてあります。

ヒント2（手順）:

1. テスト1: `respond` の `Content-Length` が `body.length`（文字数）になっています。`Buffer.from(body)` の `length`（バイト数）に変えます。
2. テスト3: ヘッダを保存するときに名前をそのまま使っているので、`content-length` と小文字で来ると `headers['Content-Length']` が見つかりません。保存するときに `toLowerCase()` し、読むときも `headers['content-length']` にします。
3. テスト2・4: `'data'` が来るたびに1つのリクエストとして読んでいます。接続ごとに `let pending = Buffer.alloc(0)` を作り、`'data'` で `Buffer.concat` してから、「ヘッダの終わり（`\r\n\r\n`）がある」と「ヘッダの後ろが `Content-Length` 以上ある」を調べ、足りなければ `return` で次の `'data'` を待ちます。
4. ボディは、文字列にする前にバイト列のまま `subarray(始め, 始め + 長さ)` で切り出します。

ヒント3（骨組み）:

```js
const server = net.createServer((socket) => {
  let pending = Buffer.alloc(0);
  socket.on('data', (chunk) => {
    pending = Buffer.concat([pending, chunk]);
    const headerEnd = pending.indexOf('\r\n\r\n');
    if (headerEnd === -1) return; // まだヘッダが揃っていない
    // …リクエスト行とヘッダを読む（名前は toLowerCase）…
    const length = Number(headers['content-length'] ?? 0);
    const bodyStart = headerEnd + 4;
    if (pending.length < ?) return; // ボディが揃うまで待つ
    const body = pending.subarray(bodyStart, ?).toString('utf8');
    pending = pending.subarray(bodyStart + length);
    // …method と target で respond…
  });
});
```

### 問題11 長さを見てレスポンスの終わりを判断する

**目的**: `Connection: close` に頼らず、`Content-Length` か chunked を見てレスポンスの終わりを判断します。keep-alive で1本の接続を使い回すときに必要な読み方です。

**作るもの**: `~/dev/ch06/http-get-v2.mjs` に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `readChunked(data)` | 関数 | chunked のボディを読む。全部そろっていればつなげたバイト列を、まだなら `undefined` を返す | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

問題9の `http-get.mjs` は、`Connection: close` に頼って「接続が閉じたら終わり」と判断していました。これを、`Connection: close` を**付けずに**、レスポンスのヘッダを見て終わりを判断する `http-get-v2.mjs` に作り直してください。

- `Connection: close` を付けない（サーバは接続を開けたままにするので、`'end'` は来ない）
- 届いたバイトを `Buffer.concat` でためておき、`'data'` のたびに「揃ったか」を調べる
- `Content-Length` があれば、ヘッダの後ろがそのバイト数になったら揃った
- `Transfer-Encoding: chunked` なら、本文9.3節の「長さ（16進数）の行・中身・`\r\n`」を順に読み、長さ 0 のかたまりで揃った。かたまりの中身だけをつなげてボディにする
- 揃ったら、ステータス行・ヘッダ・ボディを表示し、`socket.destroy()` で自分から閉じる
- 5秒たっても揃わなければ、`時間切れ` と表示して閉じる（第5章4.2節の `setTimeout`）

確かめ方:

```sh
$ node http-get-v2.mjs 8081 /hello-ja      # すぐに終わる
$ node http-get-v2.mjs 8081 /chunked       # 1.5秒ほどで「1つ目」「2つ目」「3つ目」が表示されて終わる（8 や 0 の行は出ない）
```

すぐに終わらず5秒待ってから「時間切れ」になるものがあれば、どこかで終わりを判断できていません。

ヒント1（使うもの）: 本文9.2節（`Content-Length`）、本文9.3節（chunked の形: 16進数の長さの行・中身・`\r\n`、最後は長さ 0）、本文9.4節（`Buffer.concat`・`indexOf`・`subarray`）、第5章4.2節（`setTimeout`・`'timeout'`・`destroy`）。`parseInt('1a', 16)` は16進数の文字列を数にします（26）。

ヒント2（手順）:

1. 問題9から `Connection: close` の行を消し、`socket.setTimeout(5000)` を足します。`'data'` では `Buffer.concat` でためます。
2. `'data'` のたびに `\r\n\r\n` を探し、無ければ `return`。あればヘッダを読みます（名前は小文字に）。
3. `transfer-encoding` が `chunked` なら、chunked を読む関数を呼びます。そうでなければ、ヘッダの後ろが `content-length` 以上になったかを調べます。揃っていなければ `return`。
4. chunked を読む関数は、位置 `pos` から「行の終わり → 長さ → 中身」を繰り返し、長さが 0 になったら集めた中身を `Buffer.concat` して返します。途中で足りなければ `undefined` を返します。
5. 揃ったら表示して `socket.destroy()`。`'timeout'` では `時間切れ` と表示して閉じます。

ヒント3（骨組み）:

```js
// 揃っていればボディのバイト列を、まだなら undefined を返す
function readChunked(data) {
  const parts = [];
  let pos = 0;
  while (true) {
    const lineEnd = data.indexOf('\r\n', pos);
    if (lineEnd === -1) return undefined;
    const size = parseInt(data.subarray(pos, lineEnd).toString(), ?);
    if (size === 0) return Buffer.concat(parts);
    const start = lineEnd + 2;
    if (data.length < ?) return undefined; // 中身と後ろの \r\n がまだ
    parts.push(data.subarray(start, start + size));
    pos = ?;
  }
}
```

