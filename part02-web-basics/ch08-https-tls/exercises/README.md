# 第8章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
作るファイルは `~/dev/ch08/` に置き、コマンドもそこで実行します（本文の「読み方」でコピーした `samples/` と `exercises/` を使います）。証明書と秘密鍵も `~/dev/ch08/` の下に作ります。

| 問題 | 種類 | テーマ | 本文の節 |
| --- | --- | --- | --- |
| 1 | 基本 | ファイルのハッシュを計算する | 2.1 |
| 2 | 基本 | HMAC を作るコマンドと確かめるコマンド | 2.3 |
| 3 | 基本 | 別の鍵のペアでは確かめられないことを確かめる | 2.4 |
| 4 | 基本 | 証明書のエラーを調べる（調べる問題） | 3.3, 5 |
| 5 | 基本 | 中間者攻撃を考える（考える問題） | 1, 3, 4, 7 |
| 6 | 応用 | 速いハッシュでは暗証番号を守れないことを確かめる | 2.1 |
| 7 | 応用 | 署名付きの値を作る | 2.3, 第7章8 |
| 8 | 応用 | HTTP から HTTPS へ移すサーバ | 5.2, 7 |
| 9 | 発展 | mkcert がしていることを openssl で再現する | 3, 5 |
| 10 | 発展 | 証明書の期限を監視するツール | 6 |

**発展**（9・10）は、少し長めの問題です。できなくても次の章に進んでかまいません。

---

## 基本

### 問題1 ファイルのハッシュを計算する

**目的**: ファイルの中身のハッシュを計算し、`shasum -a 256` と同じ結果になることを確かめます。ダウンロードしたファイルが壊れていないかを確かめる仕組みです。

**作るもの**: `~/dev/ch08/file-hash.mjs`（関数は作らず、上から順に書くプログラム）

**使うものの形**: `fs.readFile(ファイル)`（`node:fs/promises`）は **Promise** を返します（`await` すると中身のバイト列 `Buffer`）。`createHash('sha256').update(data).digest('hex')` は Promise ではありません（その場で16進数の文字列を返す）。

本文2.1節の `hash.mjs` は、文字列のハッシュを計算しました。**ファイルの中身**のハッシュを計算する `file-hash.mjs` を作ってください。`shasum -a 256` と同じ形で表示します。

```sh
$ node file-hash.mjs samples/hash.mjs samples/hmac.mjs
1c5e...（64文字）  samples/hash.mjs
9a0b...（64文字）  samples/hmac.mjs
$ shasum -a 256 samples/hash.mjs samples/hmac.mjs    # 同じ値になることを確かめる
```

1. 上のように、`shasum -a 256` と同じ値になることを確かめる。
2. `cp samples/hash.mjs copy.mjs` でコピーを作り、`file-hash.mjs` で2つのハッシュが同じになることを確かめる。次に `copy.mjs` をエディタで開いて**1文字だけ**変えて保存し、ハッシュがどう変わるかを確かめる。

ダウンロードしたファイルが壊れていないか・すり替えられていないかを、配布元が公開しているハッシュと比べて確かめるときに、この方法を使います（Node.js のダウンロードのページにも `SHASUMS256.txt` があります）。

ヒント1（使うもの）: 本文2.1節の `hash.mjs`（`createHash('sha256').update(…).digest('hex')`、`process.argv.slice(2)`）。ファイルを読むのは `import fs from 'node:fs/promises';` と `const data = await fs.readFile(ファイル);` です（第7章の練習問題6と同じ）。`data` はバイト列のまま `update(data)` に渡せます。

ヒント2（手順）:

1. `hash.mjs` をコピーし、`import fs from 'node:fs/promises';` を足します。
2. `for (const file of process.argv.slice(2))` の中で、ファイルを読んでからハッシュを計算します。
3. 表示は `shasum` と同じく、ハッシュとファイル名の間を**空白2つ**にします。

ヒント3（骨組み）:

```js
import crypto from 'node:crypto';
import fs from 'node:fs/promises';

for (const file of process.argv.slice(2)) {
  const data = await fs.readFile(?);
  const hash = crypto.createHash('sha256').update(?).digest('hex');
  console.log(`${hash}?${file}`);
}
```

### 問題2 HMAC を作るコマンドと確かめるコマンド

**目的**: HMAC を「作る」と「確かめる」を別々のコマンドにし、鍵を知らないと正しい HMAC を作れないことを確かめます。問題7の署名付きの値の準備です。

**作るもの**: `~/dev/ch08/hmac-v2.mjs`（本文の `hmac.mjs` のコピーを広げる）に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `mac(text)` | 関数 | 本文の `hmac.mjs` にある関数。HMAC を16進数で返す | しない |
| `check(text, tag)` | 関数 | 同じ鍵で計算し直して、受け取った HMAC と同じかを `timingSafeEqual` で比べる | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

本文2.3節の `hmac.mjs` をコピーして `hmac-v2.mjs` を作り、HMAC を**作る**ことと**確かめる**ことを、別々のコマンドでできるようにしてください。

```sh
$ node hmac-v2.mjs make user_id=42
DUgAzqw5WgB7rAnr9m3Z72S4g6cNIQT-IDSR-p5KeNM
$ node hmac-v2.mjs check user_id=42 DUgAzqw5WgB7rAnr9m3Z72S4g6cNIQT-IDSR-p5KeNM
本物
$ node hmac-v2.mjs check user_id=1 DUgAzqw5WgB7rAnr9m3Z72S4g6cNIQT-IDSR-p5KeNM
偽物
$ node hmac-v2.mjs hello
使い方: node hmac-v2.mjs make 値 / node hmac-v2.mjs check 値 HMAC
```

- 確かめる部分は、`check(text, tag)` という関数にする（正しければ `true`、違えば `false` を返す）
- `make` でも `check` でもなければ、使い方を表示する

確かめたら、`secret` を1文字変えてもう一度 `check` してみてください。前に作った HMAC は `偽物` になります。サーバの秘密の鍵を変えると、それまでに発行した署名付きの Cookie がすべて使えなくなる（全員がログアウトする）のは、このためです。

ヒント1（使うもの）: 本文2.3節の `hmac.mjs`（`mac(text)`）と `条件 ? A : B`。`process.argv[2]` が `make` か `check`、`process.argv[3]` が値、`process.argv[4]` が HMAC です。

ヒント2（手順）:

1. `hmac.mjs` の `mac` はそのまま使い、下の `console.log` の3行は消します。
2. `check(text, tag)` は、`mac(text)` と `tag` が同じかどうか（`===`）をそのまま返します。
3. `command === 'make'` で値があれば `mac` の結果を、`command === 'check'` で値と HMAC があれば `本物` か `偽物` を表示します。どれでもなければ使い方を表示します。

ヒント3（骨組み）:

```js
function check(text, tag) {
  return ?;
}

const command = process.argv[2];
const text = process.argv[3];
const tag = process.argv[4];

if (command === 'make' && text !== undefined) {
  console.log(mac(text));
} else if (command === 'check' && text !== undefined && tag !== undefined) {
  console.log(check(text, tag) ? ? : ?);
} else {
  console.log('使い方: node hmac-v2.mjs make 値 / node hmac-v2.mjs check 値 HMAC');
}
```

### 問題3 別の鍵のペアでは確かめられないことを確かめる

**目的**: 公開鍵の署名は、同じペアの公開鍵でしか確かめられないことを確かめます。証明書の仕組みの元になる性質です。

**作るもの**: `~/dev/ch08/sign-v2.mjs`（本文の `sign.mjs` のコピーを広げる）

本文2.4節の `sign.mjs` をコピーして `sign-v2.mjs` を作り、次のようにしてください。

- 鍵のペアを **2つ**（`a` と `b`）作る
- `a` の秘密鍵で署名する
- その署名を、`a` の公開鍵と `b` の公開鍵のそれぞれで確かめて、結果を表示する

```sh
$ node sign-v2.mjs
a の公開鍵で確かめる: true
b の公開鍵で確かめる: false
```

最後に、この結果が「証明書」にとって何を意味するか、1〜2文で書いてください（ヒント: 本文3.1節。認証局の公開鍵で確かめられる署名は、誰にしか作れない？）。

ヒント1（使うもの）: 本文2.4節の `sign.mjs`（`crypto.sign`・`crypto.verify`）。`const a = crypto.generateKeyPairSync('ed25519');` と書くと、`a.privateKey` と `a.publicKey` で使えます（本文2.5節の `client` と `server` と同じ形）。

ヒント2（手順）:

1. `generateKeyPairSync('ed25519')` を2回呼んで、`a` と `b` を作ります。
2. `crypto.sign(null, メッセージ, a.privateKey)` で署名します。
3. 同じメッセージと署名を、`a.publicKey` と `b.publicKey` で `crypto.verify` して表示します。

ヒント3（骨組み）:

```js
const a = crypto.generateKeyPairSync('ed25519');
const b = ?;
const message = Buffer.from('localhost の公開鍵はこれです');
const signature = crypto.sign(null, message, ?);
console.log(`a の公開鍵で確かめる: ${crypto.verify(null, message, a.publicKey, signature)}`);
console.log(`b の公開鍵で確かめる: ${crypto.verify(null, message, ?, signature)}`);
```

### 問題4 証明書のエラーを調べる（調べる問題）

**目的**: 証明書のエラー（自己署名・名前の違い）を自分で起こし、エラーの文を読めるようにします。

**作るもの**: それぞれの場面のエラーの文と、成功と失敗の違いの説明

`node my-https-server.mjs`（本文5.2節）を起動して、次のそれぞれで何が起きるかを調べ、表示されたエラーの文を書き留めてください。成功したものと失敗したものの違いを、本文3.3節の表で説明します。

1. `curl https://localhost:8444/`
2. `curl --cacert ~/dev/ch08/certs/cert.pem https://localhost:8444/`
3. `curl --cacert ~/dev/ch08/certs/cert.pem https://127.0.0.1:8444/`
4. `/etc/hosts` に頼らずに、別の名前で接続する: `curl --cacert ~/dev/ch08/certs/cert.pem --resolve myapp.test:8444:127.0.0.1 https://myapp.test:8444/`（`--resolve 名前:ポート:IP` は「この名前は、DNS を使わずにこの IP として扱う」という curl のオプション）
5. Chrome で `https://localhost:8444/` を開く。アドレスバーの左のアイコンから証明書を表示し、「発行先」と「発行元」を見る

証明書に書かれた名前（SAN）は、次のコマンドで見られます（`openssl x509` は証明書を読むコマンド、`-noout` は証明書そのものを表示しない、`-ext subjectAltName` は SAN だけを表示する）。

```sh
$ openssl x509 -in ~/dev/ch08/certs/cert.pem -noout -ext subjectAltName
```

ヒント1（使うもの）: 本文3.3節の「ブラウザが確かめること」の表（信頼できる発行者か、名前が合うか、期限の中か）、本文5.2節の `--cacert`、上の `openssl x509 … -ext subjectAltName`。

ヒント2（手順）:

1. それぞれのコマンドで出たエラーの文（`curl: (60) …` など）を、そのまま書き写します。
2. 1 は「だれが発行したか」、2 は「信頼する証明書を足した」、3・4 は「名前が SAN に入っているか」を考えます。SAN に入っている名前を `openssl x509` で確かめます。
3. 5 は「発行先」と「発行元」が同じになっていることを見て、それが**自己署名**であることを本文3.1節の言葉で説明します。

ヒント3（骨組み）: 結果は次の表に書くと比べやすくなります。

| | 成功か | 出たエラーの文 | 理由（3.3節の表のどれか） |
| --- | --- | --- | --- |
| 1 | ? | ? | ? |
| 2 | ? | ? | ? |

### 問題5 中間者攻撃を考える（考える問題）

**目的**: 中間者攻撃の場面で、証明書と認証局がどこで攻撃を止めるかを、本文の言葉で説明します。

**作るもの**: それぞれの場面の説明

**中間者攻撃**（MITM、Man-In-The-Middle）は、通信の途中に割り込んで、両側に「本物の相手」のふりをする攻撃です。次の場面で何が起きるかを、本文の言葉（証明書、認証局、SAN、CertificateVerify、HSTS など）を使って、それぞれ1〜3文で説明してください。

1. カフェの偽の Wi-Fi が、`https://bank.example` への接続を自分のサーバにつなぎ、`bank.example` の証明書を自分で作って（自己署名で）送ってきた。ブラウザはどうするか。
2. 偽の Wi-Fi が、本物の `bank.example` の証明書（公開されているので誰でも手に入る）をそのまま送ってきた。なぜこれでは成功しないのか（ヒント: 本文4節の CertificateVerify と、問題3）。
3. 利用者が `bank.example` とアドレスバーに入力したとき、HSTS が有る場合と無い場合で、偽の Wi-Fi が付け入る隙はどう違うか（本文7.1節・7.2節）。
4. 第3章の SSH（初回に fingerprint を確かめ、`~/.ssh/known_hosts` に覚える）と、HTTPS（認証局）の方式を比べ、それぞれの良い点と弱い点を1つずつ挙げる。

ヒント1（使うもの）: 本文3節（証明書・認証局・SAN）、本文4節の TLS 1.3 のハンドシェイク（CertificateVerify は「その証明書の秘密鍵を持っている」証明）、本文7.1・7.2節（リダイレクトと HSTS）、練習問題3の結果、第3章11節の SSH の fingerprint。

ヒント2（手順）:

1. 1 は、ブラウザが確かめる3つのうち、どれが失敗するかを考えます。
2. 2 は、偽の Wi-Fi が持っていないものは何かを考えます（証明書は公開されているが、秘密鍵は？）。練習問題3で「別の鍵では確かめられない」ことを見ました。
3. 3 は、最初の1回が `http://` で送られるかどうかで考えます。HSTS を覚えていれば、ブラウザは `http://` で送りません。
4. 4 は、「だれを信じるか」（自分で確かめた fingerprint か、認証局か）と、「初めての接続のとき」を比べます。

ヒント3（骨組み）: 答えは、それぞれ次の形で書けます。

- 1: ブラウザは ? を確かめ、? なので、警告を出して止める。
- 2: 偽の Wi-Fi は ? を持っていないので、ハンドシェイクの ? を作れない。

## 応用

### 問題6 速いハッシュでは暗証番号を守れないことを確かめる

**目的**: 4桁の暗証番号の SHA-256 は、全部試せばすぐに戻せることを確かめ、遅いハッシュ（scrypt）ならどれだけ時間がかかるかを計ります。第10部 第51章のパスワードの保存の準備です。

**作るもの**: `~/dev/ch08/crack-pin.mjs`（関数は作らず、上から順に書くプログラム）

あるサービスが、4桁の暗証番号を SHA-256 で「ハッシュ化」して保存していました。データベースが漏れて、ある人の値が次のものだと分かりました。

```
2c16a0622069b5e83fa149e604e24040856495fcd41b254301538a85f36b1f01
```

`crack-pin.mjs` を作って、次を確かめてください。

1. `0000`〜`9999` をすべて SHA-256 にして比べ、元の暗証番号と、かかった時間（ミリ秒）を表示する。
2. 同じことを、わざと遅く作られたハッシュ関数 **scrypt** で行うと、1回あたり何ミリ秒かかるかを測る（20回計算して20で割る）。10000通りを試すのに何秒かかるかも表示する。

```sh
$ node crack-pin.mjs
SHA-256: 暗証番号は ????（8.3 ミリ秒）
scrypt: 1回 45.2 ミリ秒 → 10000通りを試すと約 452 秒
```

（時間は Mac によって違います。）

3. scrypt に渡す `salt`（ソルト。利用者ごとに変えるランダムな値）は何のためのものか、考えて1〜2文で書く。ヒント: ソルトが無いと、同じ暗証番号の人は同じハッシュ値になる。また「0000〜9999 のハッシュ値の表」を1度作っておけば、何人分でもすぐに分かってしまう。

> この問題は、**問題に書かれたハッシュ値**で仕組みを確かめるためのものです。他人のパスワードの解析には使わないでください。

ヒント1（使うもの）: 本文2.1節の `createHash` と、同じ節の最後の表（`padStart`・`performance.now`・`toFixed`・`randomBytes`・`scryptSync`）。

ヒント2（手順）:

1. `start = performance.now()` を取ってから、`for (let i = 0; i <= 9999; i++)` で `String(i).padStart(4, '0')` を作り、SHA-256 にして目当ての値と比べます。見つかったら `break` で抜けます。
2. 見つけた暗証番号と、`(performance.now() - start).toFixed(1)` を表示します。
3. scrypt は、`salt = crypto.randomBytes(16)` を1つ作り、`scryptSync(暗証番号, salt, 32)` を20回呼ぶ時間を測って20で割ります。10000倍して1000で割れば、10000通りの秒数です。

ヒント3（骨組み）:

```js
let start = performance.now();
let found = '見つかりませんでした';
for (let i = 0; i <= 9999; i++) {
  const pin = String(i).padStart(?, '0');
  const hash = crypto.createHash('sha256').update(pin).digest('hex');
  if (hash === target) {
    found = pin;
    break;
  }
}
console.log(`SHA-256: 暗証番号は ${found}（${(performance.now() - start).toFixed(1)} ミリ秒）`);

const salt = crypto.randomBytes(16);
start = performance.now();
for (let i = 0; i < 20; i++) crypto.scryptSync(String(i).padStart(4, '0'), salt, 32);
const scryptMs = (performance.now() - start) / ?;
console.log(`scrypt: 1回 ${scryptMs.toFixed(1)} ミリ秒 → 10000通りを試すと約 ${(scryptMs * 10000 / 1000).toFixed(0)} 秒`);
```

### 問題7 署名付きの値を作る

**目的**: HMAC を使って、書き換えられたら分かる値（期限つき）を作る関数を作ります。第4部 第22章の署名付き Cookie の元になります。

**作るもの**: [signed-value.mjs](signed-value.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `mac(payload, secret)` | 関数 | 中身の HMAC を base64url で返す。`sign` と `verify` の両方で使うのでまとめる | しない |
| `sign(value, secret, { maxAgeSec, now = Date.now() } = {})` | 関数 | 値と期限に HMAC を付けた文字列を作る | する |
| `verify(signed, secret, { now = Date.now() } = {})` | 関数 | 署名と期限を確かめ、正しければ元の値を、だめなら `null` を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

本文2.3節の HMAC を使って、**書き換えられたら分かる値**を作る `signed-value.mjs` を、`~/dev/ch08/exercises/` に作ってください（テストが同じフォルダの `signed-value.mjs` を読み込むため）。Flask の `session` や、第4部・第5部で使う署名付き Cookie と同じ仕組みです。

```js
export function sign(value, secret, { maxAgeSec, now = Date.now() } = {}) { ... }  // → 'eyJ2Ijoi....Xy3k...'
export function verify(signed, secret, { now = Date.now() } = {}) { ... }          // → 元の value、または null
```

`{ maxAgeSec, now = Date.now() } = {}` は、3つ目の引数のオブジェクトから `maxAgeSec` と `now` を取り出す書き方です（第6章5.4節の分割代入）。`now` が無ければ今の時刻（ミリ秒）、引数そのものが無ければ `{}` になります。テストでは、時刻を自由に決めるために `now` を渡します。

形式は「**中身.署名**」にします。

| 部分 | 作り方 |
| --- | --- |
| 中身 | `{ v: 値, exp: 期限 }` を `JSON.stringify` で文字列にし、base64url にしたもの。期限は `now + maxAgeSec * 1000`（`maxAgeSec` が無ければ `null`） |
| 署名 | **中身の文字列**に対する HMAC-SHA256 を base64url にしたもの |

`verify` は、次のときに `null` を返します（例外にしない）。

- `signed` が文字列でない、`.` で2つに分かれない
- 署名が合わない（値や期限を書き換えた、違う秘密の鍵）
- 期限を過ぎている（`now > exp`）

ほかの決まり:

- 秘密の鍵が16文字未満なら、`sign` はエラーにする（`throw new Error('説明')`）
- 署名を比べるときは `===` ではなく `crypto.timingSafeEqual` を使う

まだ書いていない状態（`sign`・`verify` が何も返さない）では、12 個のうち **11 個が失敗**します（「同じ入力からは同じ署名付きの文字列になる」だけは、どちらも `undefined` で「同じ」なので通ります）。

```sh
$ cd exercises
$ node --test signed-value.test.mjs
ℹ pass 12
ℹ fail 0
```

使う書き方（本文2.3節の最後の表）:

| したいこと | 書き方 |
| --- | --- |
| 文字列を base64url にする | `Buffer.from(文字列).toString('base64url')` |
| base64url を文字列に戻す | `Buffer.from(base64url, 'base64url').toString()` |
| オブジェクト ⇔ JSON の文字列 | `JSON.stringify(オブジェクト)` ⇔ `JSON.parse(文字列)`（壊れた文字列だと例外を投げるので `try` / `catch`） |
| 文字列かどうか | `typeof signed !== 'string'` なら文字列ではない |
| 2つのバイト列が同じか（時間が一定） | `crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b))`。**長さが違うと例外を投げる**ので、先に `a.length !== b.length` を調べる |

できたら、次の問いに答えてください。

1. `sign` が返す文字列の「中身」の部分は暗号化されていない。`Buffer.from(中身, 'base64url').toString()` で誰でも読めることを確かめる。署名付きの値に入れてはいけないものは何か。
2. 署名を `===` で比べると、なぜ危ないことがあるのか（ヒント: `===` は、何文字目で「違う」と分かった時点で終わる？ それにかかる時間を、外から測れたら？）。

ヒント1（使うもの）: 本文2.3節の `createHmac`、同じ節の最後の表（`JSON.stringify`・`JSON.parse`・base64url・`typeof`・`timingSafeEqual`）と、上の「使う書き方」の表。

ヒント2（手順）:

1. `mac(payload, secret)` を作ります（`createHmac('sha256', secret).update(payload).digest('base64url')`）。
2. `sign`: 鍵が16文字未満なら `throw new Error(…)`。`exp` は `maxAgeSec` があれば `now + maxAgeSec * 1000`、無ければ `null`。`{ v: value, exp }` を JSON → base64url にして `payload` とし、`${payload}.${mac(payload, secret)}` を返します。
3. `verify`: 文字列でなければ `null`。`split('.')` が2つでなければ `null`。
4. 届いた署名と、`mac(payload, secret)` で計算し直した署名を `Buffer.from` し、長さが違えば `null`、`timingSafeEqual` が `false` なら `null`。
5. 署名が合ってから、`payload` を base64url → JSON に戻します（`try` / `catch` で、壊れていれば `null`）。`exp` が `null` でなく `now > exp` なら `null`。最後に `v` を返します。

ヒント3（骨組み）:

```js
export function verify(signed, secret, { now = Date.now() } = {}) {
  if (typeof signed !== 'string') return null;
  const parts = signed.split('.');
  if (parts.length !== 2) return null;
  const payload = parts[0];
  const given = Buffer.from(parts[1]);
  const expected = Buffer.from(mac(?, secret));
  if (given.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(given, expected)) return null;
  let data;
  try {
    data = JSON.parse(Buffer.from(payload, ?).toString());
  } catch {
    return null;
  }
  if (data.exp !== null && ?) return null;
  return data.v;
}
```

### 問題8 HTTP から HTTPS へ移すサーバ

**目的**: HTTP で来た客を HTTPS に移し、HTTPS でだけ送る安全な Cookie を使うサーバを1つのファイルにまとめます。

**作るもの**: `~/dev/ch08/secure-redirect-server.mjs`（関数は作らず、2つのサーバを上から順に書くプログラム）

本文の `my-https-server.mjs`（5.2節）と `to-https.mjs`（7.1節）を1つのファイルにまとめ、さらに安全な Cookie を使うサーバ `secure-redirect-server.mjs` を作ってください。

- HTTP は `127.0.0.1:8080`、HTTPS は `127.0.0.1:8443` で待ち受ける（1つのファイルで2つのサーバを動かす）
- HTTP へのリクエストは、**どのメソッドでも** `https://localhost:8443` + 元のパスとクエリへ 308 でリダイレクトする
- HTTPS のレスポンスには `Strict-Transport-Security: max-age=300` を付ける。HTTP のレスポンスには付けない
- HTTPS の `/` では、ランダムなセッション ID を `sid` という Cookie で渡す。属性は `Path=/; Secure; HttpOnly; SameSite=Lax`
- HTTPS のレスポンスのボディには、届いたメソッド・パス・ボディ（無ければ `（なし）`）を表示する
- リダイレクト先は、リクエストの `Host` ヘッダ（`req.headers.host`）から作らず、`https://localhost:8443` と決めておく

```sh
$ node secure-redirect-server.mjs
$ curl -si 'http://localhost:8080/a?b=1' | grep -i location         # Location: https://localhost:8443/a?b=1
$ curl -si -H 'Host: evil.example' http://localhost:8080/ | grep -i location   # localhost のまま
$ curl -s -L --cacert ~/dev/ch08/certs/cert.pem -d 'memo=1' http://localhost:8080/echo
HTTPS で届きました
メソッド: POST
パス: /echo
ボディ: memo=1
$ curl -si --cacert ~/dev/ch08/certs/cert.pem https://localhost:8443/ | grep -iE 'strict|set-cookie'
Strict-Transport-Security: max-age=300
Set-Cookie: sid=...; Path=/; Secure; HttpOnly; SameSite=Lax
```

できたら、次の問いに答えてください。

1. リダイレクト先を `Host` ヘッダから作ってはいけないのはなぜか。2つ目の `curl`（`Host: evil.example`）で、`Host` から作っていたら `Location` がどうなったかを考える。
2. HSTS を HTTP のレスポンスに付けない理由を、本文7.2節の最後から説明する。

ヒント1（使うもの）: 本文5.2節の `my-https-server.mjs`（`https.createServer(options, …)`、証明書と鍵を `fs.readFileSync`）、本文7.1節の `to-https.mjs`（308 と `Location`）、本文7.2節の `Strict-Transport-Security`、第7章3.3節の Cookie の属性、第6章11.2節のボディの読み方。ランダムなセッション ID は `crypto.randomBytes(16).toString('base64url')` です。

ヒント2（手順）:

1. 1つのファイルに `import http`・`import https` の両方を書きます。
2. HTTP のサーバ（8080）は、どのメソッドでも `statusCode = 308`、`Location` を `'https://localhost:8443' + req.url` にして終わります。`req.url` にはパスとクエリの両方が入っています。
3. HTTPS のサーバ（8443）は、ボディを `data`・`end` で集め、`end` の中で `Strict-Transport-Security` を付け、`req.url === '/'` なら `Set-Cookie` を付けて、メソッド・パス・ボディを返します。

ヒント3（骨組み）:

```js
const HTTPS_ORIGIN = 'https://localhost:8443';

http.createServer((req, res) => {
  res.statusCode = ?;
  res.setHeader('Location', HTTPS_ORIGIN + ?);
  res.end();
}).listen(8080, '127.0.0.1');

https.createServer(options, (req, res) => {
  let body = '';
  req.setEncoding('utf8');
  req.on('data', (chunk) => { body += chunk; });
  req.on('end', () => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Strict-Transport-Security', ?);
    if (req.url === '/') {
      const sid = crypto.randomBytes(16).toString('base64url');
      res.setHeader('Set-Cookie', `sid=${sid}; ?`);
    }
    res.end(`HTTPS で届きました\nメソッド: ${req.method}\nパス: ${req.url}\nボディ: ${body || '（なし）'}\n`);
  });
}).listen(8443, '127.0.0.1');
```

## 発展

### 問題9 mkcert がしていることを openssl で再現する

**目的**: mkcert がしていること（自分の認証局を作り、サーバの証明書に署名する）を、openssl で自分で再現します。

**作るもの**: `~/dev/ch08/make-local-ca.sh` と、その証明書で動く `ca-https-server.mjs`

mkcert は「ローカルの認証局を作り、その認証局でサーバの証明書に署名する」ツールです（本文5.3節）。同じことを openssl で行う `make-local-ca.sh` を作ってください。[samples/make-self-signed.sh](../samples/make-self-signed.sh) を読んで、まねするところから始めます。

- 使い方: `bash make-local-ca.sh [作成先] [サーバ証明書の有効日数]`（既定は `~/dev/ch08/local-ca` と `30`）
- 作成先が既にあれば、何もせずにエラーで終わる
- CA の秘密鍵と証明書（`ca-key.pem`、`ca.pem`）を作る。CA の証明書には「他の証明書に署名してよい」という印（`basicConstraints = critical, CA:TRUE` と `keyUsage = critical, keyCertSign, cRLSign`）を付ける
- サーバの秘密鍵と証明書（`server-key.pem`、`server.pem`）を作る。SAN は `localhost`、`127.0.0.1`、`::1`。CA の秘密鍵で署名する
- 秘密鍵のファイルは `chmod 600` にする
- 最後に `openssl verify -CAfile ca.pem server.pem` で確かめ、`server.pem: OK` と表示する
- macOS 標準の `openssl`（LibreSSL）で動くこと（`-addext` のような新しいオプションに頼らず、`make-self-signed.sh` のように設定ファイルを使う）

サーバの証明書は、次の2段階で作ります。

```sh
# 1. 秘密鍵と「証明書署名要求」（CSR。「この名前と公開鍵に署名してください」という申請書）を作る
openssl req -newkey rsa:2048 -nodes -keyout server-key.pem -out server.csr -config server.cnf
# 2. CA の秘密鍵で、CSR に署名して証明書にする
openssl x509 -req -in server.csr -CA ca.pem -CAkey ca-key.pem -CAcreateserial \
  -days "$DAYS" -sha256 -out server.pem -extfile server.cnf -extensions v3_server
```

作れたら、`my-https-server.mjs` をコピーした `ca-https-server.mjs` で `certDir` を `local-ca` に、ファイル名を `server.pem`・`server-key.pem` に変えて起動し、次を確かめます。

- `curl --cacert ~/dev/ch08/local-ca/ca.pem https://localhost:8444/` が成功する（信頼したのは CA の証明書だけで、サーバの証明書は信頼していないのに成功する。なぜか）
- `node samples/cert-inspect.mjs localhost 8444 --ca ~/dev/ch08/local-ca/ca.pem` で、チェーンが2段になっている

（任意）`ca.pem` を Mac のキーチェーンに「常に信頼」として登録すると、Chrome で警告が出なくなります。試した場合は、**必ず登録を削除**してください。なぜ削除すべきなのか、`ca-key.pem` が漏れた場合を想定して説明します。

ヒント1（使うもの）: 本文5.1節と [samples/make-self-signed.sh](../samples/make-self-signed.sh)（設定ファイルを `cat > … << '__END__'` で書き、`openssl req -x509` で作る）、本文3.2節の証明書のチェーン、上の2段階のコマンド。

ヒント2（手順）:

1. `make-self-signed.sh` をコピーし、作成先の既定を `~/dev/ch08/local-ca`、2つ目の引数を `DAYS`（既定 30）にします。作成先があれば終わる所はそのまま使います。
2. `ca.cnf` を書きます。`[v3_ca]` に `basicConstraints = critical, CA:TRUE` と `keyUsage = critical, keyCertSign, cRLSign` を入れ、`x509_extensions = v3_ca` にします。`openssl req -x509` で `ca-key.pem`・`ca.pem` を作ります（CA は 365 日などにします）。
3. `server.cnf` を書きます。`[v3_server]` に `subjectAltName = DNS:localhost, IP:127.0.0.1, IP:::1` などを入れます。上の2段階のコマンドで `server-key.pem`・`server.pem` を作ります。
4. `chmod 600 ca-key.pem server-key.pem`、`rm server.csr`、最後に `openssl verify -CAfile ca.pem server.pem` を動かします。

ヒント3（骨組み）:

```bash
cat > ca.cnf << '__END__'
[req]
distinguished_name = dn
x509_extensions = v3_ca
prompt = no

[dn]
CN = nodejs-course local CA

[v3_ca]
basicConstraints = critical, ?
keyUsage = critical, ?
__END__
openssl req -x509 -newkey rsa:2048 -nodes -sha256 -days 365 \
  -keyout ca-key.pem -out ca.pem -config ca.cnf 2> /dev/null

cat > server.cnf << '__END__'
[req]
distinguished_name = dn
prompt = no

[dn]
CN = localhost

[v3_server]
basicConstraints = critical, CA:FALSE
extendedKeyUsage = serverAuth
subjectAltName = ?
__END__
# 上の 1. と 2. のコマンド
chmod 600 ca-key.pem server-key.pem
openssl verify -CAfile ca.pem server.pem
```

### 問題10 証明書の期限を監視するツール

**目的**: 複数のサーバの証明書の期限を調べ、切れそうなものを知らせるツールを書きます。実際のサービスでよく起きる「証明書の期限切れ」を防ぐ道具です。

**作るもの**: `~/dev/ch08/check-cert.mjs` に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `report(level, target, message)` | 関数 | 結果を1行表示して、終了ステータスを今までより悪いほうにする | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

証明書の期限切れは、実際のサービスでもよく起きる障害です（Let's Encrypt の証明書は90日で切れます）。本文6節の `my-cert-check.mjs` を元に、複数のサーバの証明書をまとめて調べる `check-cert.mjs` を作ってください。

- 使い方: `node check-cert.mjs [--warn-days 日数] [--ca ファイル]... ホスト:ポート ...`（`--warn-days` の既定は 30。`--ca` は何回でも指定できる。ポートを省略したら 443）
- それぞれのサーバについて、1行で結果を表示する（調べ終わった順でよい）

  ```
  OK    localhost:8444   残り 29 日（期限 2026-12-08）
  WARN  localhost:9444   残り 4 日（期限 2026-11-13）
  NG    localhost:10444  DEPTH_ZERO_SELF_SIGNED_CERT
  ERROR localhost:11444  接続できません（ECONNREFUSED）
  ```

  - `OK`: 検証に成功し、残りが `--warn-days` 以上
  - `WARN`: 検証に成功したが、残りが `--warn-days` 未満
  - `NG`: 検証に失敗した（信頼できない、名前が合わない、期限切れなど）
  - `ERROR`: 接続できない、または5秒で時間切れ
- 終了ステータスは、`OK` だけなら 0、`WARN` があれば 1、`NG` があれば 2、`ERROR` があれば 3（複数あれば大きい方）。cron や CI から使えるようにするため
- `--ca` を指定しても、**実在のサイトの検証ができる**こと
- `NG` の後ろには、Node.js の `socket.authorizationError`（`DEPTH_ZERO_SELF_SIGNED_CERT` など）をそのまま表示する
- ホスト:ポートが1つも無ければ、`使い方: node check-cert.mjs [--warn-days 日数] [--ca ファイル]... ホスト:ポート ...` を表示して終了ステータス 64（「使い方の誤り」によく使う番号）で終わる

考えなくてよいこと: `--warn-days` に数でないものが来たとき、`--ca` のファイルが無いとき（例外で止まってよい）、IPv6 のアドレス（`[::1]:8444` の形）。

確かめ方（問題9の `make-local-ca.sh` と `ca-https-server.mjs` を使う。`ca-https-server.mjs` は、`certDir` とポートを `process.argv[2]`・`process.argv[3]` で変えられるようにしておく）。コマンドの最後の `&` は「終わるのを待たずに、後ろで動かしておく」という意味で、サーバを3つ起動したまま次のコマンドを打てます。`kill %1 %2 %3` は、`&` で動かした1つ目〜3つ目を止めます。

```sh
$ bash make-local-ca.sh ~/dev/ch08/ca-a 30
$ bash make-local-ca.sh ~/dev/ch08/ca-b 4          # 4日で切れる証明書
$ node ca-https-server.mjs ~/dev/ch08/ca-a 8444 &
$ node ca-https-server.mjs ~/dev/ch08/ca-b 9444 &
$ node samples/https-server.mjs ~/dev/ch08/certs/cert.pem ~/dev/ch08/certs/key.pem 10444 &   # 自己署名
$ node check-cert.mjs --warn-days 10 --ca ~/dev/ch08/ca-a/ca.pem --ca ~/dev/ch08/ca-b/ca.pem \
    localhost:8444 localhost:9444 localhost:10444 localhost:11444 ; echo "終了ステータス: $?"
$ node check-cert.mjs --ca ~/dev/ch08/ca-a/ca.pem github.com example.com   # インターネットに接続して
$ kill %1 %2 %3
```

ヒント1（使うもの）: 本文6節の `my-cert-check.mjs` と、同じ節の最後の表（`tls.rootCertificates`・`socket.setTimeout`・`process.exitCode`・`Math.max`・`padEnd`・期限の日付の形）。残りの日数は `Math.floor((new Date(cert.valid_to).getTime() - Date.now()) / (24 * 60 * 60 * 1000))` です。

ヒント2（手順）:

1. `process.argv.slice(2)` を `for` で1つずつ見て、`--warn-days` なら次の引数を日数に、`--ca` なら次の引数のファイルを `fs.readFileSync(…, 'utf8')` で読んで配列に足し、それ以外は調べる相手の配列に足します（次の引数を読んだら `i++` で飛ばす）。
2. 結果を表示する関数 `report(level, target, message)` を作り、表示のたびに `process.exitCode = Math.max(process.exitCode ?? 0, 段階の数)` で大きい方を残します（`{ OK: 0, WARN: 1, NG: 2, ERROR: 3 }`）。
3. 相手ごとに `tls.connect` します。`for` の中で呼ぶので、全部に同時に接続しに行きます。`--ca` があれば `options.ca = tls.rootCertificates.concat(足した証明書)` にします。
4. つながったら、`socket.authorized` が `false` なら NG、残りが `warnDays` 未満なら WARN、それ以外は OK。
5. `socket.setTimeout(5000, …)` で時間切れを ERROR に、`'error'` で `接続できません（${err.code}）` を ERROR にします。

ヒント3（骨組み）:

```js
const LEVELS = { OK: 0, WARN: 1, NG: 2, ERROR: 3 };

function report(level, target, message) {
  console.log(`${level.padEnd(5)} ${target.padEnd(16)} ${message}`);
  process.exitCode = Math.max(process.exitCode ?? 0, ?);
}

for (const target of targets) {
  const [host, portText] = target.split(':');
  const options = { host, port: Number(portText ?? 443), servername: host, rejectUnauthorized: false };
  if (caList.length > 0) options.ca = ?;
  const socket = tls.connect(options, () => {
    const cert = socket.getPeerCertificate();
    // daysLeft と date を作る
    if (!socket.authorized) report('NG', target, socket.authorizationError);
    else if (?) report('WARN', target, `残り ${daysLeft} 日（期限 ${date}）`);
    else report('OK', target, `残り ${daysLeft} 日（期限 ${date}）`);
    socket.end();
  });
  socket.setTimeout(5000, () => { report('ERROR', target, '時間切れ'); socket.destroy(); });
  socket.on('error', (err) => report('ERROR', target, `接続できません（${err.code}）`));
}
```

