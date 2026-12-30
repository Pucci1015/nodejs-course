# 第53章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part10/ch53-email/exercises/` で行います。最初に `cd exercises` で移動してください。問題4の (1) 以外は、メールの受け取り口（Mailpit・`npm run mail`）は要りません。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | 再設定のメールを作る | [reset-mail.ts](reset-mail.ts)、[reset-mail.test.ts](reset-mail.test.ts) | 5.1 |
| 2 | 基本 | DATA の後に送る文字列 | [smtp-data.ts](smtp-data.ts)、[smtp-data.test.ts](smtp-data.test.ts) | 2.2 |
| 3 | 基本 | SMTP の応答を読む | [smtp-reply.ts](smtp-reply.ts)、[smtp-reply.test.ts](smtp-reply.test.ts) | 2.3 |
| 4 | 基本 | 考えて答える（調べる問題） | [predict.md](predict.md) | 2〜6 |
| 5 | 応用 | トークンの保存場所を広げる | [token-store.ts](token-store.ts)、[token-store.test.ts](token-store.test.ts) | 4 |
| 6 | 応用 | 一時的な失敗だけやり直す | [retry.ts](retry.ts)、[retry.test.ts](retry.test.ts) | 3.3 |
| 7 | 応用 | メールを後ろで送る列 | [mail-queue.ts](mail-queue.ts)、[mail-queue.test.ts](mail-queue.test.ts) | 7 |
| 8 | 発展 | パスワードの再設定の API | [reset-app.ts](reset-app.ts)、[reset-app.test.ts](reset-app.test.ts) | 5・6 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

第51章と同じです。問題4以外は、`○○.ts` の `// ここを書く` の所を書き、`node --test ○○.test.ts` ですべてのテストが通れば完成です。最初は、「型: tsc のエラーが無い」以外のテストが失敗します（問題8だけは、本文と同じ前半のテストも通ります）。

- 模範解答で試すには `MODULE=../solutions/reset-mail.ts node --test reset-mail.test.ts` のように、`MODULE` に模範解答のファイルを指定します。
- [mailer.ts](mailer.ts)・[mails.ts](mails.ts)・[token.ts](token.ts) は本文のサンプルの、[password.ts](password.ts) は第51章のコピーです。書き換えなくてかまいません。
- [typecheck.ts](typecheck.ts) は、テストの中から tsc を動かす部品です。

---

## 基本

### 問題1 再設定のメールを作る

**目的**: パスワードの再設定のメール（件名・本文・宛先）を作ります。問題8の API で使う形です。

**作るもの**: [reset-mail.ts](reset-mail.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `buildResetMail(to: string, link: string, minutes: number): Mail` | 関数 | 再設定のリンクと期限（分）を入れた `Mail` を返す（リンクが http・https でなければ投げる） | する |

[reset-mail.ts](reset-mail.ts) に、`buildResetMail(to, link, minutes)` を書いてください。本文5.1節の `buildVerifyMail` を、パスワードの再設定のために変えたものです。

- 件名は `パスワードの再設定`
- `text`: リンクだけの行がある。`○分`（`minutes` の数）と、`心当たりが無ければ` という言葉が入る
- `html`: リンクは `<a href="…">` に入れ、`escapeHtml` を通す（`&` が `&amp;` になる）。`○分` も入れる
- `link` の `new URL(link).protocol` が `http:` か `https:` でなければ、例外を投げる（第4部 第21章の `safeUrl` と同じ考え方。メールのリンクに `javascript:` などを入れない）

```sh
$ node --test reset-mail.test.ts
```

| 呼び方 | 結果 |
| --- | --- |
| `buildResetMail('alice@example.com', 'http://localhost:9637/reset?token=abc', 30)` | `to: 'alice@example.com'`、`subject: 'パスワードの再設定'`、`text` に `http://localhost:9637/reset?token=abc` だけの行・`30分`・`心当たりが無ければ` |
| リンクが `https://example.test/reset?token=a&b=1` | `html` に `href="https://example.test/reset?token=a&amp;b=1"` |
| リンクが `javascript:void(0)`・`ftp://example.test/x` | 例外（メッセージは自由。例: `リンクは http か https にしてください`） |

- 書く前は、5 個のうち 4 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 5` と出ます。

ヒント1（使うもの）: 本文5.1節の `buildVerifyMail`（`exercises/mails.ts` にあります）と `escapeHtml`、`new URL(link).protocol`（第2部 第9章。`'https:'` のように最後に `:` が付きます）、配列の `join('\n')`。

ヒント2（手順）:

1. `new URL(link).protocol` が `'http:'` でも `'https:'` でもなければ `throw new Error(…)`。
2. `text` は、文の行・空の行・`link` だけの行・空の行・「心当たりが無ければ…」の行を配列にして `join('\n')`。
3. `html` は、同じ文を `<p>` で包み、リンクは `<a href="${escapeHtml(link)}">…</a>`。
4. `{ to, subject: 'パスワードの再設定', text, html }` を返す。

ヒント3（骨組み）:

```ts
export function buildResetMail(to: string, link: string, minutes: number): Mail {
  const protocol = new URL(link).protocol;
  if (/* ? */) throw new Error('リンクは http か https にしてください');
  return {
    to,
    subject: 'パスワードの再設定',
    text: [
      `次のリンクを開いて、新しいパスワードを決めてください（${minutes}分有効）。`,
      '',
      /* ? */,
      '',
      'このメールに心当たりが無ければ、何もしなくてかまいません。',
    ].join('\n'),
    html: `<p>…（${minutes}分有効）</p>\n<p><a href="${/* ? */}">新しいパスワードを決める</a></p>`,
  };
}
```

### 問題2 DATA の後に送る文字列

**目的**: SMTP の `DATA` の後に送る文字列を作ります。行の頭の `.` を2つにする決まり（ドットスタッフィング）と、最後の `.` の行を確かめます。

**作るもの**: [smtp-data.ts](smtp-data.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `toSmtpData(message: string): string` | 関数 | 行を `\r\n` で区切り、頭の `.` を `..` にして、最後に `.\r\n` を付けた文字列を返す | する |

[smtp-data.ts](smtp-data.ts) に、`toSmtpData(message)` を書いてください。2.2節で `DATA` の後に打った文字列を作る関数です。

- 改行を、すべて CRLF（`\r\n`）にそろえる（`\r\n`・`\r`・`\n` のどれで来ても）
- `.` で始まる行は、頭に `.` をもう1つ足す（ドットの詰め物）
- 最後に `.` だけの行（`.\r\n`）を足す
- `message` が改行で終わっていても、空の行を足さない（`'Hello\n'` → `'Hello\r\n.\r\n'`）。空の `message` は `'.\r\n'`

```sh
$ node --test smtp-data.test.ts
```

| `message`（JSON の書き方） | 戻り値 |
| --- | --- |
| `"Subject: hi\n\nHello"` | `"Subject: hi\r\n\r\nHello\r\n.\r\n"` |
| `"a\r\nb\rc\nd"` | `"a\r\nb\r\nc\r\nd\r\n.\r\n"` |
| `"Hello\n"`・`"Hello\r\n"` | `"Hello\r\n.\r\n"`（空の行は足さない） |
| `".\n..a\nb.c\n. end"` | `"..\r\n...a\r\nb.c\r\n.. end\r\n.\r\n"`（行の途中の `.` は変えない） |
| `""` | `".\r\n"` |

- 書く前は、6 個のうち 5 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 6` と出ます。

**なぜドットの詰め物が要るか**: SMTP では `.` だけの行が「本文の終わり」の印です（本文2.2節）。本文の中に `.` で始まる行があると、サーバが途中で終わりだと思ってしまうので、送る側が `.` を1つ足し、受け取る側が1つ取り除きます。

ヒント1（使うもの）: 文字列の `split` と正規表現の `|`（第3部 第11章 10節）、`at(-1)`・`pop`、`startsWith`、`map`・`join`。

ヒント2（手順）:

1. `message.split(/\r\n|\r|\n/)` で行の配列にする（`\r\n` を先に書く。`\r` を先に書くと、`\r\n` が「`\r` と `\n`」の2つに分かれて空の行が増えます）。
2. 最後の要素が `''` なら `pop()` で除く（`'Hello\n'` を分けると `['Hello', '']`、`''` を分けると `['']` になるため）。
3. `.` で始まる行は頭に `.` を足す。
4. 各行の後に `\r\n` を付けてつなぎ、最後に `.\r\n` を足す。

ヒント3（骨組み）:

```ts
export function toSmtpData(message: string): string {
  const lines = message.split(/* ? */);
  if (lines.at(-1) === '') lines.pop();
  const stuffed = lines.map((line) => (/* ? */ ? `.${line}` : line));
  return `${stuffed.map((line) => `${line}\r\n`).join('')}${/* ? */}`;
}
```

### 問題3 SMTP の応答を読む

**目的**: SMTP のサーバの応答（1行か複数行）を読み、番号と種類にします。

**作るもの**: [smtp-reply.ts](smtp-reply.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `KINDS` | 定数 | 番号の1桁目から種類（`ok`・`intermediate`・`temporary`・`permanent`）を引く表 | しない |
| `parseReply(text: string): Reply \| null` | 関数 | `{ code, kind, lines }` を返す（形が違えば `null`） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[smtp-reply.ts](smtp-reply.ts) に、`parseReply(text)` を書いてください。サーバの応答（1行か複数行。行は `\r\n` で区切られ、最後にも `\r\n` があることが多い）を読んで、`{ code, kind, lines }` を返します。

| 項目 | 値 |
| --- | --- |
| `code` | 3桁の番号（数） |
| `kind` | 最初の数字が 2 なら `'ok'`、3 なら `'intermediate'`、4 なら `'temporary'`、5 なら `'permanent'` |
| `lines` | 各行の、番号と区切りの後の文。`250` だけの行は `''` |

次のどれかなら `null` を返します。

- 空、または `2`〜`5` で始まる3桁の数字で始まらない行がある
- 番号の後が `-` か空白でない（`250` だけの行は許す）
- 行によって番号が違う
- 最後の行以外に空白の区切りがある、または最後の行が `-` の区切り（2.3節）

```sh
$ node --test smtp-reply.test.ts
```

| `text`（JSON の書き方） | 戻り値 |
| --- | --- |
| `"250 2.1.0 OK\r\n"` | `{ code: 250, kind: 'ok', lines: ['2.1.0 OK'] }` |
| `"250-fake-smtp\r\n250-8BITMIME\r\n250 SIZE 10485760\r\n"` | `{ code: 250, kind: 'ok', lines: ['fake-smtp', '8BITMIME', 'SIZE 10485760'] }` |
| `"451 4.3.0 try later\r\n"`・`"550 5.1.1 no such user\r\n"` | `kind` は `'temporary'`・`'permanent'` |
| `"250\r\n"` | `{ code: 250, kind: 'ok', lines: [''] }` |
| `"221 Bye"`（最後の CRLF が無い） | `{ code: 221, kind: 'ok', lines: ['Bye'] }` |
| `""`・`"hello\r\n"`・`"25 OK\r\n"`・`"650 what\r\n"`・`"250+a\r\n"` | `null` |
| `"250-a\r\n251 b\r\n"`（番号が変わる） | `null` |
| `"250-a\r\n250-b\r\n"`（最後が `-`）・`"250 a\r\n250 b\r\n"`（途中が空白） | `null` |

- 書く前は、6 個のうち 5 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 6` と出ます。

ヒント1（使うもの）: 本文2.3節の応答の表、正規表現の `exec` とグループ（第3部 第11章 10節）、`for (const [i, row] of rows.entries())`（`entries()` は `[番号, 値]` の組を順に返します）、`Record<string, ReplyKind>` の表。

1行を読む正規表現は `/^([2-5][0-9]{2})(?:([- ])(.*))?$/` です。

| 部分 | 意味 |
| --- | --- |
| `([2-5][0-9]{2})` | グループ1: 2〜5 で始まる3桁の番号 |
| `(?:…)?` | この部分は、あっても無くてもよい（`250` だけの行のため） |
| `([- ])` | グループ2: `-`（続きがある）か空白（最後の行） |
| `(.*)` | グループ3: 残りの文 |

ヒント2（手順）:

1. `text.split('\r\n')` で行に分け、最後が `''` なら除く。行が0なら `null`。
2. 1行ずつ正規表現にかける。合わなければ `null`。
3. 前の行と番号が違えば `null`。
4. 区切りが無い（`250` だけ）ときは空白として扱い、「最後の行なのに `-`」「最後でないのに空白」なら `null`。
5. 文を `lines` に入れる。最後に `code` の1文字目で `kind` を表から引き、`Number(code)` と一緒に返す。

ヒント3（骨組み）:

```ts
const KINDS: Record<string, ReplyKind> = { '2': 'ok', '3': 'intermediate', '4': 'temporary', '5': 'permanent' };

export function parseReply(text: string): Reply | null {
  const rows = text.split('\r\n');
  if (rows.at(-1) === '') rows.pop();
  if (rows.length === 0) return null;
  let code: string | null = null;
  const lines: string[] = [];
  for (const [i, row] of rows.entries()) {
    const m = /^([2-5][0-9]{2})(?:([- ])(.*))?$/.exec(row);
    if (m === null) return null;
    const [, rowCode = '', sep = ' ', rest = ''] = m;
    if (/* ? 番号が前の行と違う */) return null;
    code = rowCode;
    const last = i === rows.length - 1;
    if ((sep === '-') === last) return null; // 最後の行だけが空白、それ以外は -
    lines.push(rest);
  }
  if (code === null) return null;
  const kind = KINDS[/* ? */];
  if (kind === undefined) return null;
  return { code: /* ? */, kind, lines };
}
```

### 問題4 考えて答える

**目的**: メールの届き方と、確認のリンクの考え方を、言葉で説明します。

**作るもの**: predict.md の6つの答え

[predict.md](predict.md) の6つの問いに答えてください。

---

## 応用

### 問題5 トークンの保存場所を広げる

**目的**: 本文のトークンの保存場所に、「使わずに確かめる」「その人のトークンを全部消す」「期限切れを片付ける」を足します。

**作るもの**: [token-store.ts](token-store.ts)（`hashToken` はひな形にある）に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createTokenStore({ now = Date.now } = {})` | 関数 | `issue`・`check`・`consume`・`revokeAll`・`purge` を持つオブジェクトを返す | する |
| `usable(token: string, purpose: Purpose): TokenRecord \| undefined` | 関数 | `createTokenStore` の中で、使えるトークンの記録を返す（使い道が違う・使った・期限切れなら `undefined`）。`check` と `consume` で使う | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `createTokenStore({ now })` が返すオブジェクトの5つのメソッドは、どれも **Promise ではありません**（メモリの `Map` を見るだけ）。

| 呼び方 | 返すもの |
| --- | --- |
| `issue(userId, purpose, ttlMs)` | 作ったトークン（文字列）。`randomBytes(32).toString('base64url')` で作り、`Map` には `hashToken(token)` をキーにして `{ userId, purpose, expiresAt: now() + ttlMs, usedAt: null }` を入れる（本文4.1節と同じ） |
| `check(token, purpose)`・`consume(token, purpose)` | userId（数）か `null` |
| `revokeAll(userId)` | 何も返さない |
| `purge()` | 消した数 |

「使える」は、記録があり、使い道が同じで、`usedAt` が `null` で、`expiresAt` が `now()` より後のことです（`usable` で1か所にまとめる）。`Map` を回しながら `records.delete(キー)` してもかまいません（`for (const [hash, record] of records)`）。


[token-store.ts](token-store.ts) に、本文4.1節の `createTokenStore` を広げたものを書いてください。`issue` と `consume` は本文と同じ動きで、次を足します。

| 足すもの | すること |
| --- | --- |
| `issue` の変更 | 同じ人・同じ使い道の古いトークンは、使えなくする（再設定のメールを2回頼んだら、新しいほうだけが効く） |
| `check(token, purpose)` | 使えるトークンなら userId、そうでなければ `null`。`consume` と違い、使ったことにはしない（新しいパスワードを打つ画面を出すとき、リンクがまだ使えるか確かめる） |
| `revokeAll(userId)` | その人のトークンを、使い道に関係なくすべて使えなくする |
| `purge()` | 期限が切れたもの・使い終わったものを消して、消した数を返す |
| `size()` | 覚えている数 |

```sh
$ node --test token-store.test.ts
```

| 操作（userId 1 = alice、2 = bob） | 結果 |
| --- | --- |
| `t = issue(1, 'verify', 60000)` → `consume(t, 'reset')` → `consume(t, 'verify')` → もう一度 `consume(t, 'verify')` | `null` → `1` → `null` |
| `t = issue(1, 'reset', …)` → `check(t, 'reset')` を2回 → `check(t, 'verify')` | `1`・`1` → `null`（使い道が違う） |
| その後 `consume(t, 'reset')` → `check(t, 'reset')` | `1` → `null`（使ったので） |
| `old = issue(1, 'reset')`、`latest = issue(1, 'reset')` | `consume(old, 'reset')` は `null`、`consume(latest, 'reset')` は `1` |
| alice の `reset` を出し直しても | alice の `verify`・bob の `reset` はそのまま使える |
| `revokeAll(1)` | alice のトークンは `reset`・`verify` とも `null`、bob のものは使える |
| 3つ覚えていて、1つは期限切れ・1つは使用済み → `purge()` | `2` を返し、`size()` は `3` → `1` |

- 書く前は、6 個のうち 5 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 6` と出ます。

ヒント1（使うもの）: 本文4.1節の `createTokenStore`（`exercises/token.ts`）と、4.1節の関数の表。`Map` を `for (const [hash, record] of records)` で回し、`records.delete(hash)` で消す（回している途中に消してもかまいません）。

ヒント2（手順）:

1. `exercises/token.ts` の中身を写して出発点にする。
2. 「使える記録を返す」関数 `usable(token, purpose)` を作る: ハッシュで引く → 無い・使い道が違う・使用済み・期限切れなら `undefined`、それ以外は記録。
3. `consume` は `usable` で記録を得て、`usedAt = now()` にして `userId` を返す。`check` は `usedAt` を変えずに `userId` を返す。
4. `issue` の最初で、同じ `userId` と `purpose` の記録を消す。
5. `revokeAll` は同じ `userId` の記録をすべて消す。`purge` は使用済みか期限切れのものを消して数える。`size` は `records.size`。

ヒント3（骨組み）:

```ts
function usable(token: string, purpose: Purpose): TokenRecord | undefined {
  const record = records.get(hashToken(token));
  if (record === undefined || record.purpose !== purpose) return undefined;
  if (/* ? 使用済みか期限切れ */) return undefined;
  return record;
}

// issue の最初
for (const [hash, record] of records) {
  if (/* ? */) records.delete(hash);
}

check(token: string, purpose: Purpose): number | null {
  return usable(token, purpose)?.userId ?? null;
},
purge(): number {
  let count = 0;
  for (const [hash, record] of records) {
    if (/* ? */) { records.delete(hash); count++; }
  }
  return count;
},
```

### 問題6 一時的な失敗だけやり直す

**目的**: メールを送るのに失敗したとき、一時的な失敗だけを、待つ時間を延ばしながらやり直します。

**作るもの**: [retry.ts](retry.ts)（`realSleep` はひな形にある）に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `TRANSIENT_CODES` | 定数 | やり直してよい、接続の失敗の `code`（`ESOCKET`・`ETIMEDOUT`・`ECONNECTION`） | しない |
| `isTransient(err: unknown): boolean` | 関数 | やり直せば届くかもしれない失敗なら `true` | する |
| `sendWithRetry(send, mail, options): Promise<number>` | 関数 | 送れたら何回目で送れたかを返す（やり直してもだめなら、最後のエラーを投げる） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 返すもの | うまくいかないとき |
| --- | --- | --- |
| `isTransient(err)` | `true` か `false`（Promise ではない） | 投げない |
| `await sendWithRetry(send, mail, { retries = 3, baseDelayMs = 1000, sleep = realSleep } = {})` | **Promise**（`await` すると、何回目で送れたか） | やり直さない失敗か、`retries` 回やり直してもだめなら、最後のエラーで Promise が失敗する（reject） |

`send(mail)` と `sleep(ms)` は、どちらも **Promise** を返す関数です（`await` して待つ）。`err` は `unknown` なので、`typeof err === 'object' && err !== null && 'permanent' in err && typeof err.permanent === 'boolean'` のように絞ってから読みます（第36章 3節）。


[retry.ts](retry.ts) に、2つの関数を書いてください（本文3.3節）。

`isTransient(err)`: やり直せば届くかもしれない失敗なら `true`。

1. `err` に `permanent`（真偽値）があれば、`!permanent`
2. 無くて、`responseCode`（数）があれば、400 以上 500 未満なら `true`
3. どちらも無ければ、`code` が `ESOCKET`・`ETIMEDOUT`・`ECONNECTION` のどれかなら `true`
4. それ以外（`Error` でない値も）は `false`

`sendWithRetry(send, mail, { retries, baseDelayMs, sleep })`: `send(mail)` を呼び、送れたら「何回目で送れたか」を返す。

- 失敗して、`isTransient` が `true` で、まだ `retries` 回（既定 3）やり直していなければ、`sleep(baseDelayMs × 2^(やり直した回数))` を待ってからやり直す（既定 1000ms なので 1秒、2秒、4秒）
- そうでなければ、そのエラーをそのまま投げる
- `sleep` は「ミリ秒を受け取って、その後に解決する Promise を返す関数」。テストでは、本当に待たない偽物を渡します

```sh
$ node --test retry.test.ts
```

`isTransient(err)` の例:

| `err` | 戻り値 | どの決まりか |
| --- | --- | --- |
| `{ code: 'EENVELOPE', responseCode: 451, permanent: false }` | `true` | 1（permanent で決める） |
| `{ code: 'EENVELOPE', responseCode: 550, permanent: true }` | `false` | 1 |
| `{ responseCode: 421 }` | `true` | 2（4xx） |
| `{ responseCode: 554 }` | `false` | 2 |
| `{ code: 'ESOCKET' }`・`'ETIMEDOUT'`・`'ECONNECTION'` | `true` | 3 |
| `{ code: 'EAUTH' }`・`new Error('ふつうのエラー')`・`'文字列'`・`null` | `false` | 4 |

（表の `err` は、テストでは `Error` に `code` などを足したものです）

`sendWithRetry` の例（`sleep` は待った時間を覚えるだけの偽物）:

| `send` の動き | オプション | 戻り値 | `sleep` に渡った値 |
| --- | --- | --- | --- |
| 1回目で成功 | 既定 | `1` | `[]` |
| 451 で2回失敗して3回目で成功 | 既定 | `3` | `[1000, 2000]` |
| 550（`permanent: true`）で失敗 | 既定 | そのエラーを投げる（`send` は1回だけ） | `[]` |
| ずっと 451 | `{ retries: 2, baseDelayMs: 10 }` | 最後のエラーを投げる（`send` は3回） | `[10, 20]` |

- 書く前は、8 個のうち 7 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 8` と出ます。

ヒント1（使うもの）: 本文3.3節の `err.responseCode`・`err.permanent`・`err.code` の表、`in` と `typeof` で `unknown` を絞り込む書き方（第7部 第36章 3節）、`Set` の `has`、`**`（べき乗。`2 ** 2` は `4`）、`for` と `try` / `catch`。

ヒント2（手順）:

1. `isTransient`: `err` がオブジェクトでない（`null` も）なら `false`。
2. `'permanent' in err && typeof err.permanent === 'boolean'` なら `!err.permanent` を返す。
3. 同じように `responseCode` が数なら、`400 <= code < 500` を返す。
4. 最後に `code` が文字列で、3つの名前の `Set` にあるかを返す。
5. `sendWithRetry`: `attempt` を 1 から数えるループの中で `await send(mail)`。成功したら `attempt` を返す。
6. `catch` で、`attempt > retries` か `!isTransient(err)` なら `throw err`。そうでなければ `await sleep(baseDelayMs * 2 ** (attempt - 1))`。

ヒント3（骨組み）:

```ts
const TRANSIENT_CODES = new Set(['ESOCKET', 'ETIMEDOUT', 'ECONNECTION']);

export function isTransient(err: unknown): boolean {
  if (typeof err !== 'object' || err === null) return false;
  if ('permanent' in err && typeof err.permanent === 'boolean') return /* ? */;
  if ('responseCode' in err && typeof err.responseCode === 'number') return /* ? */;
  return 'code' in err && typeof err.code === 'string' && /* ? */;
}

export async function sendWithRetry(send: (mail: Mail) => Promise<void>, mail: Mail,
  { retries = 3, baseDelayMs = 1000, sleep = realSleep }: RetryOptions = {}): Promise<number> {
  for (let attempt = 1; ; attempt++) {
    try {
      await send(mail);
      return attempt;
    } catch (err) {
      if (/* ? */) throw err;
      await sleep(/* ? */);
    }
  }
}
```

### 問題7 メールを後ろで送る列

**目的**: メールを1通ずつ順に送る列を作ります。リクエストは送り終わるのを待たずに返せます。

**作るもの**: [mail-queue.ts](mail-queue.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createMailQueue(send: (mail: Mail) => Promise<void>, { onError = (_mail: Mail, _err: unknown) => {} } = {})` | 関数 | `enqueue(mail)` と `idle()`（列が空になるまで待つ Promise）を持つオブジェクトを返す | する |
| `run()` | 関数 | `createMailQueue` の中で、列が空になるまで1通ずつ送る（失敗は `onError` に渡して、次を送る） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `createMailQueue(send, { onError })` は `{ enqueue, pending, idle }` を返します。`enqueue(mail)` は何も返さず、すぐ戻ります（Promise ではない）。`pending()` は数、`idle()` は **Promise**（`await` すると `undefined`）です。`send(mail)` は **Promise** を返し、失敗すると reject します（`try` / `catch` で受けて `onError(mail, err)` を呼び、次を送る）。

作り方の例: 列は配列、送っているかは `running`（真偽値）、`idle()` で待っている人は `resolve` の配列に置き、列が空になって送り終えたら全部呼びます。`run()` は `async function` にして、`await` せずに呼び出します（`void run()`）。


[mail-queue.ts](mail-queue.ts) に、`createMailQueue(send, { onError })` を書いてください。本文7節の `deliver` を、「1通ずつ順に送る列」にしたものです。

| 返すもの | すること |
| --- | --- |
| `enqueue(mail)` | 列に足して、**すぐ戻る**（送り終わるのを待たない）。何も送っていなければ、送り始める |
| `pending()` | まだ送り始めていない数（送っている途中の1通は数えない） |
| `idle()` | 列が空になり、送っている途中のものも終わったら解決する Promise。何もしていなければ、すぐ解決する |

- 同時に送るのは1通だけ。入れた順に送る。送っている間に `enqueue` されたものも、続けて送る
- `send` が失敗したら、`onError(mail, err)` を呼んで、次のメールに進む（列を止めない）

```sh
$ node --test mail-queue.test.ts
```

| 操作 | 見えること |
| --- | --- |
| `enqueue(alice のメール)` の直後 | まだ何も送っていない（`send` は後で呼ばれる） |
| `await idle()` の後 | `alice@example.com` に送った |
| a・b・c を続けて `enqueue` した直後の `pending()` | `2`（a は送っている途中なので数えない） |
| `await idle()` の後 | a → b → c の順に送り、同時に送っていたのは最大 1 通。`pending()` は `0` |
| a を送っている途中に b を `enqueue` | b も続けて送られる |
| b の `send` が失敗する | `onError(b のメール, err)` が呼ばれ、c は送られる |
| 何もしていないときの `idle()`・2人で `idle()` を待つ | どちらも解決する |

- 書く前は、6 個のうち 5 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 6` と出ます。

ヒント1（使うもの）: 本文7節の `deliver` と「待たずに呼ぶ」`void`、配列の `push`・`shift`、`new Promise((resolve) => …)`（第3部 第12章）、`try` / `catch`。

ヒント2（手順）:

1. 待っている列 `waiting: Mail[]`、送っている途中か `running`、`idle()` を待つ人の `resolve` の配列 `idleWaiters` を用意する。
2. `run()` は `running = true` にして、`waiting.shift()` で1通ずつ取り出し、`await send(mail)`（失敗は `onError`）。列が空になったら `running = false` にし、`idleWaiters` をすべて呼んで空にする。
3. `enqueue` は `push` して、`running` でなければ `void run()`。
4. `pending` は `waiting.length`。
5. `idle` は、何もしていなければ `Promise.resolve()`、そうでなければ `resolve` を `idleWaiters` に入れた Promise。

ヒント3（骨組み）:

```ts
const waiting: Mail[] = [];
let running = false;
let idleWaiters: (() => void)[] = [];

async function run() {
  running = true;
  for (let mail = waiting.shift(); mail !== undefined; mail = waiting.shift()) {
    try {
      await send(mail);
    } catch (err) {
      /* ? */
    }
  }
  running = false;
  const waiters = idleWaiters;
  idleWaiters = [];
  for (const resolve of waiters) resolve();
}

return {
  enqueue(mail: Mail): void {
    waiting.push(mail);
    if (/* ? */) void run();
  },
  pending: () => /* ? */,
  idle(): Promise<void> {
    if (/* ? */) return Promise.resolve();
    return new Promise((resolve) => idleWaiters.push(resolve));
  },
};
```

---

## 発展

### 問題8 パスワードの再設定の API

**目的**: パスワードの再設定の2つの API（忘れた・新しいパスワード）を足します。登録済みかどうかが分からないように、いつも同じ応答を返します。

**作るもの**: [reset-app.ts](reset-app.ts)（前半の登録・確認・ログインはひな形にある）に、次の5個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `Forgot` | Zod のスキーマ | 「忘れた」のボディ（`email`）のスキーマ | しない |
| `Reset` | Zod のスキーマ | 新しいパスワードのボディ（`token`・`newPassword`）のスキーマ | しない |
| `RESET_TTL_MIN` | 定数 | 再設定のリンクの期限（30 分） | しない |
| `RESEND_INTERVAL` | 定数 | 同じアドレスへの再設定のメールを送る間隔（1分） | しない |
| `createResetApp({ mailer, baseUrl = 'http://127.0.0.1:9637', now = Date.now }: { mailer: Mailer; baseUrl?: string; now?: () => number })` | 関数 | 最後に `POST /api/password/forgot` と `POST /api/password/reset` を足す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: どちらのルートの関数も `async (req, res) => { … }` にしてかまいません。`createResetApp(…)` は `app` を返します（Promise ではない）。

**使うもの（思い出す）**（どれもひな形の `createResetApp` の中にもうあります）:

| 名前 | 何をするか |
| --- | --- |
| `users` | `Map<メールアドレス, User>`。`User` は `{ id, email, passwordHash, emailVerifiedAt }` |
| `tokens.issue(userId, 'reset', ミリ秒)`・`tokens.consume(token, 'reset')` | 本文4.1節の保存場所（Promise ではない）。`consume` は userId か `null` |
| `deliver(mail)` | メールを送り始めて、**待たずに**戻る（失敗はログに出すだけ。本文5.2節）。`await` しない |
| `await hashPassword(password)` | **Promise**（`await` すると PHC 文字列） |
| `now()` | 今の時刻（ミリ秒）。テストが時計を進める |
| `Schema.safeParse(req.body)` | 第38章。`email` は `z.string().trim().toLowerCase()`、`newPassword` は `z.string().min(12).max(128)` |

同じアドレスに最後に送った時刻は、`createResetApp` の中に `Map<メールアドレス, 時刻>` を作って覚えます。reset では、`await hashPassword(…)` を先に済ませてから `tokens.consume(…)` を呼びます（`consume` と保存の間に `await` を挟まないため）。


[reset-app.ts](reset-app.ts) は、本文5.2節の `email-app.ts` と同じ前半（登録・確認・ログイン）を持つ `createResetApp` です。最後の `// ここを書く` に、本文6節の2つの API を足してください。

`POST /api/password/forgot`（`{ email }`）:

- `email` が文字列でなければ 400。前後の空白を除いて小文字にそろえる
- 登録していれば（確認がまだでも）、`tokens.issue(user.id, 'reset', 30分)` でトークンを作り、`${baseUrl}/reset?token=…` のリンクを本文（`text`）に入れたメールを `deliver` で送る（件名・文は自由。問題1の `buildResetMail` を import して使ってもよい）
- 同じアドレスへは、前に送ってから 60 秒たつまで送らない（時刻は `now()` で）
- いつでも 202 と `{ "detail": "登録されていれば、再設定のメールを送りました" }`（いない人・送らなかったときも同じ）

`POST /api/password/reset`（`{ token, newPassword }`）:

- `token` が文字列でない、`newPassword` が 12〜128 文字の文字列でなければ 400（このとき、トークンは使ったことにしない）
- `tokens.consume(token, 'reset')` が `null` なら、400 と `{ "detail": "リンクが正しくないか、期限が切れています" }`
- 使えたら、新しいパスワードのハッシュを保存し、確認がまだなら `emailVerifiedAt` を今の時刻にして、204

```sh
$ node --test reset-app.test.ts
```

| リクエスト | 応答 |
| --- | --- |
| `POST /api/password/forgot` `{"email":" Alice@Example.com "}`（登録済み） | 202 `{"detail":"登録されていれば、再設定のメールを送りました"}`。`alice@example.com` に `…/reset?token=…` のメール |
| 同じ、登録していないアドレス | 202、同じ本文。メールは送らない |
| `{}`（`email` が無い） | 400 |
| 30 秒後にもう一度 forgot | 202、メールは送らない（60 秒たつと送る） |
| `POST /api/password/reset` `{"token":"（メールのもの）","newPassword":"（12文字以上）"}` | 204。新しいパスワードでログインでき、古いものではできない |
| 同じトークンでもう一度 | 400 `{"detail":"リンクが正しくないか、期限が切れています"}` |
| 30 分たったトークン（29 分なら 204） | 400 |
| 確認のトークン（`verify`）を渡す | 400 |
| `newPassword` が 11 文字・`token` が無い | 400（トークンは使ったことにならない） |
| 確認がまだの人が再設定する | 204。その後ログインできる（確認できたことになる） |

- 書く前は、9 個のうち 7 個のテストが失敗します（本文と同じ前半のテストと「型: tsc のエラーが無い」は最初から通ります）。全部通ると `ℹ pass 9` と出ます。

ヒント1（使うもの）: 本文5.2節の `email-app.ts`（同じファイルの前半にある `register`・`verify-email` の書き方）、6節の流れの表、Zod の `z.object`・`z.string().trim().toLowerCase()`・`min`・`max`・`safeParse`（第7部 第38章）、`tokens.issue`・`tokens.consume`（本文4.1節）、`deliver`（本文7節）、`Map` で「最後に送った時刻」を覚える。

ヒント2（手順）:

1. 入力の形を2つ作る: `Forgot = z.object({ email: … })`、`Reset = z.object({ token: z.string().min(1), newPassword: z.string().min(12).max(128) })`。
2. forgot: `safeParse` に失敗したら 400。`users.get(email)` で人を探し、`lastResetMail.get(email)` と `now()` で 60 秒たったか調べる。
3. 送るときは、時刻を覚え、`tokens.issue(user.id, 'reset', 30 * 60 * 1000)` → リンク → `deliver({ to, subject, text })`。
4. 送っても送らなくても、最後に 202 と決まった本文。
5. reset: `safeParse` に失敗したら 400（ここではまだ `consume` しない）。
6. `await hashPassword(newPassword)` を先に計算し、その直後に `tokens.consume(token, 'reset')`。
7. `userId` の人が見つからなければ 400 と決まった本文。見つかれば `passwordHash` を替え、`emailVerifiedAt ??= now()`、204。

**なぜハッシュを先に計算するか**: `consume` の後に `await` を挟むと、待っている間に同じトークンの2つ目のリクエストが届いたときの順番を考えなければなりません。`await` を全部済ませてから `consume` を呼べば、「調べて、使ったことにする」が途切れずに1回で終わります。

ヒント3（骨組み）:

```ts
const Forgot = z.object({ email: z.string().trim().toLowerCase().max(254) });
const Reset = z.object({ token: z.string().min(1).max(200), newPassword: /* ? */ });
const lastResetMail = new Map<string, number>(); // createResetApp の中に置く

app.post('/api/password/forgot', (req, res) => {
  const parsed = Forgot.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ detail: 'email を送ってください' });
  const { email } = parsed.data;
  const user = users.get(email);
  const last = lastResetMail.get(email);
  if (user !== undefined && (/* ? 初めてか、60 秒たった */)) {
    lastResetMail.set(email, now());
    const token = tokens.issue(user.id, 'reset', 30 * 60 * 1000);
    deliver({ to: email, subject: 'パスワードの再設定', text: `${baseUrl}/reset?token=${token}` });
  }
  res.status(202).json({ detail: '登録されていれば、再設定のメールを送りました' });
});

app.post('/api/password/reset', async (req, res) => {
  const parsed = Reset.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ detail: 'token と newPassword（12〜128文字）を送ってください' });
  const passwordHash = /* ? */;
  const userId = tokens.consume(/* ? */);
  const user = [...users.values()].find((u) => u.id === userId);
  if (user === undefined) return res.status(400).json({ detail: 'リンクが正しくないか、期限が切れています' });
  user.passwordHash = passwordHash;
  user.emailVerifiedAt ??= now();
  res.status(204).end();
});
```

