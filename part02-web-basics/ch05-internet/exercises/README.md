# 第5章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
作るファイルは `~/dev/ch05/` に置き、コマンドもそこで実行します（本文の「読み方」でコピーした `exercises/` を使います）。本文で書いた `first-server.mjs` などを、コピーして書き換えると早いです。

| 問題 | 種類 | テーマ | 本文の節 |
| --- | --- | --- | --- |
| 1 | 基本 | 自分の Mac のアドレスとポートを調べる | 2, 3.4 |
| 2 | 基本 | 相手のアドレスと「何人目か」を返すサーバ | 3.2, 3.3 |
| 3 | 基本 | ポートを引数で変えられるようにする | 3.4, 4.2 |
| 4 | 基本 | dig で DNS を調べる | 5.1, 5.2 |
| 5 | 基本 | 受け取ったものを送り返すサーバ | 4.2, 4.3 |
| 6 | 応用 | 1行送って返事を表示するクライアント | 4.2 |
| 7 | 応用 | ポートが open か closed かを調べる | 4.2 |
| 8 | 応用 | 改行で区切って1行ずつ受け取るサーバ | 4.3 |
| 9 | 応用 | 名前解決の2つの方法を比べる | 5.3, 5.4 |
| 10 | 発展 | 文字化けしない行サーバ | 4.4 |
| 11 | 発展 | ポートの範囲を一度に調べる | 4.2 |
| 12 | 発展 | TCP と UDP の違いを確かめる | 4.5 |

**発展**（10〜12）は、少し長めの問題です。できなくても次の章に進んでかまいません。

---

## 基本

### 問題1 自分の Mac のアドレスとポートを調べる

**目的**: 自分の Mac のアドレス（家の中の住所と、外から見える住所）と、待ち受けているポートを調べ、本文の言葉で説明できるようにします。

**作るもの**: 問いの答え（打ったコマンドと結果、理由）

1. `ipconfig getifaddr en0` と `curl -s https://api.ipify.org` を実行する。それぞれのアドレスは、本文2.2節の表のどれに当たるか。
2. 2つが違う理由を、「ルーター」「NAT」という言葉を使って1〜2文で説明する。
3. `lsof -nP -iTCP -sTCP:LISTEN` を実行し、表示されたものを1つ選ぶ。その `PID` を `ps -p PID` で調べ、何のプログラムかを書く。
4. 3 で選んだものの `NAME` は `127.0.0.1:番号` か `*:番号` か。同じ Wi-Fi の別の機器から接続できるのはどちらか。

ヒント1（使うもの）: 本文2.1節の `ipconfig getifaddr en0`・`curl -s https://api.ipify.org`、2.2節の特別なアドレスの表、2.3節の NAT、3.4節の `lsof -nP -iTCP -sTCP:LISTEN` の列の表と `ps -p`、3.5節の `127.0.0.1` と `*`（`0.0.0.0`）。

ヒント2（手順）: 1 は、出てきたアドレスが 2.2節の表の「プライベートアドレス」の範囲（`192.168.…` など）に入っているかを見ます。3 は、`lsof` の2列目の数字（PID）を `ps -p 数字` に渡します。4 は、3.5節の「だれから接続を受け付けるか」の表で考えます。

### 問題2 相手のアドレスと「何人目か」を返すサーバ

**目的**: TCP のサーバを自分で書き、つないできた相手のアドレスと、何人目かを返します。サーバが「接続ごとに処理を呼ぶ」ことを確かめます。

**作るもの**: `~/dev/ch05/hello-server.mjs`（関数は作らず、上から順に書くプログラム）

本文3.2節の `first-server.mjs` を元に、`hello-server.mjs` を作ってください。

- 7010番ポートで、`127.0.0.1` だけで待ち受ける
- 接続してきた相手に `あなたは 127.0.0.1:52344 です（1 人目）` のように送って、接続を終える
- サーバのターミナルにも `1 人目: 127.0.0.1:52344` と表示する
- 「何人目か」は、接続のたびに 1 ずつ増える

確かめ方: `nc 127.0.0.1 7010` を3回実行し、1〜3 人目と表示されること。また、ポート番号が毎回違うことを確かめる。

ヒント1（使うもの）: 本文3.2節の `first-server.mjs`（`net.createServer`・`socket.write`・`socket.end`・`server.listen(番号, '127.0.0.1', …)`）、3.3節の `socket.remoteAddress`・`socket.remotePort`。

ヒント2（手順）:
1. `first-server.mjs` をコピーして `hello-server.mjs` にし、ポートを 7010 にする
2. 「何人目か」を数える `let count = 0;` を `net.createServer(...)` の**外**に置く（中に置くと、接続のたびに 0 から始まる）
3. 接続の関数の中で、`count += 1` → 相手を表す文字列を作る → `console.log` → `socket.write` → `socket.end()`

ヒント3（骨組み）:

```js
import net from 'node:net';

let count = 0;
const server = net.createServer((socket) => {
  count += 1;
  const who = `${socket.?}:${socket.?}`;
  console.log(`${count} 人目: ${who}`);
  socket.write(`あなたは ${who} です（${count} 人目）\n`);
  socket.end();
});
server.listen(?, '127.0.0.1', () => console.log('待ち受けています'));
```

### 問題3 ポートを引数で変えられるようにする

**目的**: ポートの番号を引数で変えられるようにします。同じプログラムを、ぶつからない番号で何個も動かせるようになります。

**作るもの**: 問題2の `hello-server.mjs` を直したもの

`hello-server.mjs` を、`node hello-server.mjs 7011` のように、ポート番号を引数で指定できるようにしてください。省略したときは 7010 にします（本文4.2節の `process.argv[2] ?? ...`）。

1. `node hello-server.mjs` と `node hello-server.mjs 7011` を、2つのターミナルで同時に起動する。両方に `nc` で接続できることを確かめる。
2. `lsof -nP -iTCP -sTCP:LISTEN` に、2つとも表示されることを確かめる。
3. さらに3つ目のターミナルで `node hello-server.mjs` を起動すると、どんなエラーが出るか。エラーの名前と意味を書く。
4. 3 のエラーを、`lsof` と `kill` を使って解決する手順を書き、実際に行う（自分で起動した `hello-server.mjs` を終了する）。

ヒント1（使うもの）: 本文4.2節の `process.argv[2] ?? 既定の値` と `Number(…)`、3.4節の `lsof`、第1章の `kill PID`。エラーの名前は本文3.4節の `EADDRINUSE`（そのポートはもう使われている）。

ヒント2（手順）:
1. `const port = Number(process.argv[2] ?? 7010);` を足し、`listen` の番号を `port` にする
2. 3つ目で同じポートを使おうとすると、起動したとたんにエラーで終わる。メッセージの `code:` の行を見る
3. `lsof -nP -iTCP:7010 -sTCP:LISTEN` で PID を調べ、`kill PID` で止める

ヒント3（骨組み）:

```js
const port = Number(process.argv[2] ?? ?);
// …
server.listen(port, '127.0.0.1', () => console.log(`${port}番で待ち受けています`));
```

### 問題4 dig で DNS を調べる

**目的**: `dig` で名前からアドレスを調べ、TTL とキャッシュ、CNAME を読めるようにします。

**作るもの**: 問いの答え（打ったコマンドと結果、理由）

1. `dig example.com` を2回続けて実行し、ANSWER SECTION の TTL と `Query time` を比べる。違いが出る理由を、本文5.1節の「キャッシュ」という言葉を使って説明する。
2. `dig www.github.com` の ANSWER SECTION には、何種類のレコードがあるか。ブラウザが最終的に接続する IP アドレスはどれか。
3. `dig +short gmail.com MX` と `dig +short github.com NS` を実行する。それぞれ何の情報か（本文5.1節の表）。
4. `dig +short @8.8.8.8 example.com` と `dig +short @1.1.1.1 example.com` を実行する。`@` の後ろは何を指定しているか。答えは同じだったか。

ヒント1（使うもの）: 本文5.1節の名前解決の流れとキャッシュ、レコードの種類の表（A・AAAA・CNAME・MX・NS）、5.2節の `dig` の読み方（ANSWER SECTION の列、`Query time`）と `+short`・`@サーバ`。

ヒント2（手順）: 1 は、1回目と2回目で TTL（あと何秒覚えておくか）が減っているか、`Query time` が短くなっているかを見ます。2 は、ANSWER SECTION の4列目（`CNAME` か `A` か）を数え、CNAME をたどった最後の A の行を探します。

### 問題5 受け取ったものを送り返すサーバ

**目的**: 受け取ったバイトをそのまま送り返すサーバを書き、TCP が「バイトの流れ」であることを確かめます。

**作るもの**: `~/dev/ch05/echo-server.mjs`（関数は作らず、上から順に書くプログラム）

`echo-server.mjs` を作ってください。

- 7020番ポートで、`127.0.0.1` だけで待ち受ける
- 受け取ったものを、そのまま相手に送り返す（**エコー**）
- 受け取るたびに、サーバのターミナルに `[受信] 6 バイト` のように、届いたバイト数を表示する
- 相手が `bye` と送ってきたら、`さようなら` と送って接続を終える

確かめ方:

```sh
$ nc 127.0.0.1 7020
hello                ← 入力
hello                ← 返ってくる
bye                  ← 入力
さようなら
$
```

ヒント1（使うもの）: 本文4.2節の表の `socket.on('data', (chunk) => …)`、`chunk.length`（届いたバイト数）、`chunk.toString()`、`socket.write`、`socket.end(文字列)`（送ってから接続を終える）。文字列の `trim()`（前後の空白や改行を取る）。

ヒント2（手順）:
1. `hello-server.mjs` をコピーして、接続の関数の中を `socket.on('data', …)` だけにする
2. `data` の中で、まず `[受信] … バイト` を表示する
3. `nc` は Return の改行も送るので、届く文字は `'bye\n'`。`text.trim() === 'bye'` なら `socket.end('さようなら\n')`、そうでなければ `socket.write(text)`

ヒント3（骨組み）:

```js
const server = net.createServer((socket) => {
  socket.on('data', (chunk) => {
    const text = chunk.toString();
    console.log(`[受信] ${?} バイト`);
    if (?) {
      socket.end('さようなら\n');
    } else {
      socket.write(?);
    }
  });
});
```

## 応用

### 問題6 1行送って返事を表示するクライアント

**目的**: サーバに接続して1行送り、返事を表示するクライアントを書きます。サーバとクライアントの両方を自分で書けるようになります。

**作るもの**: `~/dev/ch05/ask.mjs`（関数は作らず、上から順に書くプログラム）

`ask.mjs` を作ってください。`node ask.mjs ポート 文字列` で、そのポートに接続して文字列を1行送り、返ってきた返事を1つ表示して終わります。

- 送るのは `文字列` の後ろに改行（`\n`）を付けたもの
- 返事は `返事: hello` のように、前後の改行を取って表示する
- 返事を1つ受け取ったら、`socket.end()` で接続を終える
- サーバが起動していない（`ECONNREFUSED`）ときは、`7021番でサーバが起動していません` と表示する。それ以外のエラーは `エラー: コード` と表示する

確かめ方（問題5の `echo-server.mjs` を起動しておく）:

```sh
$ node ask.mjs 7020 hello
返事: hello
$ node ask.mjs 7021 hello
7021番でサーバが起動していません
```

ヒント1（使うもの）: 本文4.2節の `net.connect(ポート, ホスト)` と、`'connect'`・`'data'`・`'error'` のイベント、`err.code` の表（`ECONNREFUSED` = 待ち受けている人がいない）。

ヒント2（手順）:
1. `process.argv[2]` をポート、`process.argv[3]` を送る文字列にする
2. `net.connect` で接続し、`'connect'` の中で `socket.write(`${text}\n`)`（接続できる前には送れない）
3. `'data'` の中で `返事: …` を表示し、`socket.end()`
4. `'error'` の中で `err.code === 'ECONNREFUSED'` かどうかで表示を分ける

ヒント3（骨組み）:

```js
const socket = net.connect(port, '127.0.0.1');
socket.on('connect', () => {
  socket.write(?);
});
socket.on('data', (chunk) => {
  console.log(`返事: ${chunk.toString().?()}`);
  socket.end();
});
socket.on('error', (err) => {
  if (err.code === ?) {
    console.log(`${port}番でサーバが起動していません`);
  } else {
    console.log(`エラー: ${err.code}`);
  }
});
```

### 問題7 ポートが open か closed かを調べる

**目的**: 接続できたか・断られたか・返事が無いかで、ポートの状態（open・closed）を見分けるプログラムを書きます。「サーバにつながらない」ときの調べ方になります。

**作るもの**: `~/dev/ch05/check-port.mjs`（関数は作らず、上から順に書くプログラム）

`check-port.mjs` を作ってください。`node check-port.mjs ポート [ホスト]` で、次のどれかを1行表示します（ホストを省略したら `127.0.0.1`）。

| 結果 | 表示 | いつ |
| --- | --- | --- |
| open | `127.0.0.1:7020 open（待ち受けている）` | 接続できた。調べるだけなので、すぐ `socket.destroy()` で閉じる |
| closed | `127.0.0.1:7021 closed（拒否された）` | `ECONNREFUSED` |
| timeout | `192.0.2.1:80 timeout（2秒待っても返事が無い）` | 2秒何も起きない |
| その他 | `... エラー EHOSTUNREACH` など | それ以外のエラー |

確かめ方: `echo-server.mjs` を起動したまま、`7020`、`7021`、`80 192.0.2.1` の3つを調べる。

ヒント1（使うもの）: 本文4.2節の `net.connect`、`socket.setTimeout(ミリ秒)` と `'timeout'` のイベント、`socket.destroy()`（すぐに閉じる）、`err.code` の表。

ヒント2（手順）: 問題6の `ask.mjs` から、送ると受け取るを消し、表の4行に合わせて `'connect'`・`'error'`（`ECONNREFUSED` かそれ以外）・`'timeout'` の3つのイベントで表示を分けます。`setTimeout(2000)` は「2秒間なにも起きなければ `'timeout'` を起こす」だけで、接続は自分で `destroy()` します。

ヒント3（骨組み）:

```js
const socket = net.connect(port, host);
socket.setTimeout(?);
socket.on('connect', () => { console.log(`${host}:${port} open（待ち受けている）`); socket.?(); });
socket.on('error', (err) => { /* ECONNREFUSED なら closed、それ以外はエラーのコード */ });
socket.on('timeout', () => { console.log(`${host}:${port} timeout（2秒待っても返事が無い）`); socket.destroy(); });
```

### 問題8 改行で区切って1行ずつ受け取るサーバ

**目的**: TCP では送った区切りどおりに届かないことを確かめ、改行で区切って1行ずつ取り出すサーバを書きます。第6章で HTTP のリクエストを読むときに、同じ考え方を使います。

**作るもの**: `~/dev/ch05/line-server.mjs`（`naive-line-server.mjs` を元に、届いたものをためて改行で分ける形に直す）

[ex-sender.mjs](ex-sender.mjs) は、4行のメッセージを、わざと区切りを崩して送るクライアントです（1回の送信に2行入れる、1行を2回に分けて送る、など）。

1. まず、[naive-line-server.mjs](naive-line-server.mjs)（「1回の `'data'` が1行」と思い込んで書いたサーバ）で試す。表示がどう崩れるかを見て、本文4.3節の言葉で理由を説明する。

   ```sh
   $ node exercises/naive-line-server.mjs     # ターミナル1（~/dev/ch05 で）
   $ node exercises/ex-sender.mjs             # ターミナル2
   ```

2. 本文4.3節の `split` と `pop` を使って、`line-server.mjs` を作る。
   - 7100番ポートで、`127.0.0.1` だけで待ち受ける
   - 改行までを1行として、`1: apple` のように番号を付けて表示する
   - 1行受け取るたびに、相手に `受け取りました: apple` と送る

3. `node exercises/ex-sender.mjs` で試し、次のように表示されることを確かめる。3行目の日本語が文字化けするのは、この段階では正しい動きです（問題10で直します）。

   ```
   1: apple
   2: banana
   3: こ���にちは
   4: 最後のメッセージ
   ```

ヒント1（使うもの）: 本文4.3節の「TCP はバイトの流れ」と、REPL で試した `buffer += …` → `split('\n')` → `pop()` の手順。

ヒント2（手順）:
1. 接続の関数の中（接続ごと）に `let buffer = '';`
2. `'data'` が来たら `buffer += chunk.toString()`
3. `const lines = buffer.split('\n')` で分け、`buffer = lines.pop()`（最後の1つは改行がまだ来ていない途中なので、次の `'data'` まで取っておく）
4. `for (const line of lines)` で1行ずつ、番号を付けて表示し、返事を送る

ヒント3（骨組み）:

```js
let count = 0;
const server = net.createServer((socket) => {
  let buffer = '';
  socket.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(?);
    buffer = lines.?();
    for (const line of lines) {
      count += 1;
      console.log(`${count}: ${line}`);
      socket.write(`受け取りました: ${line}\n`);
    }
  });
});
```

### 問題9 名前解決の2つの方法を比べる

**目的**: 名前解決の2つの方法（`dns.lookup` と `dns.resolve4`）の結果を並べ、どこに問い合わせているかの違いを確かめます。

**作るもの**: `~/dev/ch05/dns-check.mjs`（関数は作らず、上から順に書くプログラム）

**使うものの形**: `node:dns/promises` の `dns.lookup(名前)`（`await` すると `{ address, family }`）・`dns.resolve4(名前)`・`dns.resolve6(名前)`（`await` すると IP アドレスの文字列の配列）は、どれも **Promise** を返します。見つからないと、`err.code` が `ENOTFOUND` などのエラーで失敗します（reject）。`await` は `try` / `catch` の中に書きます（本文5.4節）。

本文5.4節の `lookup.mjs` を元に、`dns-check.mjs` を作ってください。`node dns-check.mjs 名前` で、次の4行を表示します。

```
lookup:   127.0.0.1
resolve4: 失敗 ENOTFOUND
resolve6: 失敗 ENOTFOUND
→ OS は知っているが DNS には無い名前（/etc/hosts に書かれているかもしれない）
```

- `dns.lookup`、`dns.resolve4`、`dns.resolve6`（AAAA レコード。使い方は `resolve4` と同じ）を、それぞれ `try` / `catch` で囲んで調べる
- `resolve4` と `resolve6` の答えは配列なので、`addresses.join(', ')` でつなげて表示する
- 最後の行は、次のように決める
  - lookup が成功し、resolve4 が失敗した → `OS は知っているが DNS には無い名前（/etc/hosts に書かれているかもしれない）`
  - lookup が失敗した → `どこにも見つからない名前`
  - それ以外 → `DNS に登録されている名前`

確かめ方: `localhost`、`example.com`、`no-such-name.invalid` の3つで試す。

ヒント1（使うもの）: 本文5.4節の `lookup.mjs`（`node:dns/promises` の `dns.lookup`・`dns.resolve4`、`await`、`try` / `catch` と `err.code`）、5.3節（`lookup` は OS に聞くので `/etc/hosts` も見る、`resolve4` は DNS だけに聞く）。

ヒント2（手順）:
1. `let lookupOk = false;` と `let resolve4Ok = false;` を用意する
2. 3つの調べ方を、それぞれ別の `try` / `catch` で囲む。成功したら `try` の最後で `…Ok = true`
3. 最後に、問題文の3つの場合を `if` / `else if` / `else` で分ける

ヒント3（骨組み）:

```js
import dns from 'node:dns/promises';
const host = process.argv[2] ?? 'localhost';
let lookupOk = false;
let resolve4Ok = false;
try {
  const result = await dns.lookup(host);
  console.log(`lookup:   ${result.address}`);
  lookupOk = true;
} catch (err) {
  console.log(`lookup:   失敗 ${err.code}`);
}
// resolve4・resolve6 も同じ形（答えは配列なので join(', ')）
if (lookupOk && !resolve4Ok) { /* … */ } else if (?) { /* … */ } else { /* … */ }
```

## 発展

### 問題10 文字化けしない行サーバ

**目的**: 日本語のように、1文字が複数のバイトになる文字が途中で切れても文字化けしないように、問題8のサーバを直します。

**作るもの**: `~/dev/ch05/line-server-v2.mjs` に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `printLine(line)` | 関数 | 取り出した1行を表示する。`data` と `end` の両方から呼ぶのでまとめる | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

問題8の `line-server.mjs` を、次のように直してください。

1. 日本語が文字化けしない（本文4.4節の StringDecoder を使う）
2. 接続が終わったとき（`'end'` イベント）に、改行の無いデータが残っていたら、それも1行として扱う。終わるときは `decoder.end()` で、デコーダに残っているバイトも取り出す
3. 2つのクライアントが同時に送っても、それぞれの行が混ざらない。番号も接続ごとに 1 から数え、`[接続1] 1: apple` のように、どの接続の行かを表示する

確かめ方:

```sh
$ node exercises/ex-sender.mjs & node exercises/ex-sender.mjs      # 2つ同時に送る（& は「終わるのを待たずに次へ」）
$ printf 'no newline' | nc 127.0.0.1 7100      # 改行の無い1行を送って終わる
```

`printf` は、文字を（`echo` と違って改行を付けずに）出力するコマンドです。

ヒント1（使うもの）: 本文4.4節の `StringDecoder`（`new StringDecoder('utf8')`・`decoder.write(chunk)`・`decoder.end()`）、4.2節の `'end'` のイベント。

ヒント2（手順）:
1. 接続ごとに別々に持つもの（`buffer`・`decoder`・番号・接続の名前）を、すべて `net.createServer` の関数の**中**に置く
2. `chunk.toString()` を `decoder.write(chunk)` に替える（文字の途中で切れたバイトを、次まで持っておいてくれる）
3. 「番号を増やして表示し、返事を送る」を関数 `printLine(line)` にまとめる（`'data'` と `'end'` の2か所で使う）
4. `'end'` では `buffer += decoder.end()` の後、`buffer` が空でなければ `printLine(buffer)`

ヒント3（骨組み）:

```js
let clients = 0;
const server = net.createServer((socket) => {
  clients += 1;
  const name = `接続${clients}`;
  const decoder = new StringDecoder('utf8');
  let buffer = '';
  let count = 0;
  function printLine(line) { /* count を増やし、[name] を付けて表示し、返事を送る */ }
  socket.on('data', (chunk) => {
    buffer += decoder.?(chunk);
    // 問題8と同じ split と pop
  });
  socket.on('end', () => {
    buffer += decoder.?();
    if (buffer !== '') printLine(buffer);
    socket.end();
  });
});
```

### 問題11 ポートの範囲を一度に調べる

**目的**: たくさんのポートを同時に調べ、全部の結果がそろってから表示します。非同期の処理が「終わった順に」届くことを確かめます（第3部 第12章の `Promise.all` の準備）。

**作るもの**: `~/dev/ch05/port-scan.mjs` に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `done()` | 関数 | 1つのポートの結果が出るたびに呼ぶ。全部そろったら、番号の順にまとめて表示する | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

`port-scan.mjs` を作ってください。`node port-scan.mjs 7000 7100` で、`127.0.0.1` の 7000〜7100番を調べ、全部の結果がそろったら、次のように表示します。

```
7000〜7100 の 101 個を 21ms で調べました
open 2 個: 7000, 7020
closed 99 個、その他 0 個
```

> **重要**: ポートを調べるのは、**自分の Mac（127.0.0.1）に対してだけ**にしてください。他人のコンピュータやネットワークに対して行うと、攻撃の下調べとみなされ、法律（不正アクセス禁止法など）や利用規約に触れるおそれがあります。接続先は `'127.0.0.1'` と書き、変えられないようにします。

- 範囲は 1000 個までにする（超えたら、メッセージを表示して終わる）
- `for` で、範囲のすべてのポートに**一度に**接続を始める（1つずつ終わるのを待たない）
- 1つのポートにつき 1秒で時間切れにする
- open のポート番号は配列に入れ（`open.push(port)`）、表示する前に小さい順に並べる（第4章8.1節の `sort`）
- かかった時間は、`Date.now()`（今の時刻をミリ秒で返す）を最初と最後で取り、差を表示する

確かめ方: 問題5の `echo-server.mjs` などを起動した状態で実行し、`lsof -nP -iTCP -sTCP:LISTEN` の結果と比べる。

ヒント1（使うもの）: 問題7の `check-port.mjs`（`net.connect`・`setTimeout`・3つのイベント）、`for` の繰り返し、配列の `push` と `sort((a, b) => a - b)`（第4章8.1節）、`Date.now()`。

ヒント2（手順）:
1. 範囲を確かめ、1000 個を超えたらメッセージを出して終わる
2. `open = []`・`closed = 0`・`other = 0`・`finished = 0`・`startedAt = Date.now()` を用意する
3. 関数 `done()` を作る: `finished` を1増やし、`finished === 全体の数` になったら（全部そろったら）並べ替えて3行を表示する
4. `for (let port = start; port <= end; port++)` の中で、問題7と同じく接続を始め、`'connect'`・`'error'`・`'timeout'` のどれでも最後に `done()` を呼ぶ。接続を始めたら、終わるのを待たずに次のポートへ進む。結果はばらばらの順で届くので、「何個そろったか」を数えて、最後の1つが来たときに表示する

ヒント3（骨組み）:

```js
function done() {
  finished += 1;
  if (finished === ?) {
    open.sort((a, b) => a - b);
    console.log(`${start}〜${end} の ${total} 個を ${Date.now() - startedAt}ms で調べました`);
    // open・closed・その他 の2行
  }
}
for (let port = start; port <= end; port++) {
  const socket = net.connect(port, '127.0.0.1');
  socket.setTimeout(1000);
  socket.on('connect', () => { open.push(port); socket.destroy(); done(); });
  socket.on('error', (err) => { /* closed か other を増やす */ done(); });
  socket.on('timeout', () => { other += 1; socket.destroy(); done(); });
}
```

### 問題12 TCP と UDP の違いを確かめる

**目的**: だれも待っていないポートに、TCP と UDP で送ったときの違い（断られたと分かるか）を確かめます。

**作るもの**: `~/dev/ch05/udp-vs-tcp.mjs`（関数は作らず、上から順に書くプログラム）

だれも待ち受けていないポート（7999。`lsof -nP -iTCP:7999` で何も出ないことを確かめる）に、TCP で接続した場合と、UDP で送った場合の違いを確かめる `udp-vs-tcp.mjs` を作ってください。

1. TCP: `net.connect(7999, '127.0.0.1')` で接続し、起きたイベントとエラーのコードを表示する。
2. UDP: `dgram.createSocket('udp4')` で作り、`send('hello', 7999, '127.0.0.1', (err) => { ... })` で送る。`err` が無ければ `エラーなしで送り終わった` と表示し、最後に `close()` する。
3. 1 と 2 の結果の違いを、本文4節の表の「接続」「届くことの保証」の言葉を使って説明する。
4. 動画通話のアプリが TCP ではなく UDP を使うことが多いのはなぜか。「0.5秒前の映像のコマが1枚なくなったとき、送り直してもらうべきか」を考えて答える。

ヒント1（使うもの）: 本文4.2節の `net.connect` と `'error'`、4.5節の UDP（`node:dgram` の `dgram.createSocket('udp4')`・`send`・`close`）、4節の TCP と UDP の比べの表。

ヒント2（手順）: TCP は「接続」を作るので、相手の OS が「だれもいない」と断ると、それがエラーとして返ってきます。UDP は接続を作らずに送るだけなので、届いたかどうかを知る仕組みがありません。それぞれのコールバックで何が表示されるかを見て、表の「接続」「届くことの保証」の行と結びつけます。

ヒント3（骨組み）:

```js
import net from 'node:net';
import dgram from 'node:dgram';

const socket = net.connect(7999, '127.0.0.1');
socket.on('error', (err) => console.log(`TCP: エラー ${err.?}`));

const udp = dgram.createSocket('udp4');
udp.send('hello', 7999, '127.0.0.1', (err) => {
  console.log(err ? `UDP: 送れなかった ${err.code}` : 'UDP: エラーなしで送り終わった');
  udp.?();
});
```

