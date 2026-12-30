# 第51章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part10/ch51-auth-basics/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | メールアドレスをそろえる | [email.ts](email.ts)、[email.test.ts](email.test.ts) | 5 |
| 2 | 基本 | PHC 文字列を作る・読む | [phc.ts](phc.ts)、[phc.test.ts](phc.test.ts) | 3 |
| 3 | 基本 | パスワードの決まりを設定できる形に | [policy.ts](policy.ts)、[policy.test.ts](policy.test.ts) | 4 |
| 4 | 基本 | 考えて答える（調べる問題） | [predict.md](predict.md) | 2〜7 |
| 5 | 応用 | 古いハッシュを作り直す | [rehash.ts](rehash.ts)、[rehash.test.ts](rehash.test.ts) | 3 |
| 6 | 応用 | 失敗が続くほど待たせる | [backoff.ts](backoff.ts)、[backoff.test.ts](backoff.test.ts) | 6 |
| 7 | 応用 | 共有されたタスクの認可 | [authorize.ts](authorize.ts)、[authorize.test.ts](authorize.test.ts) | 7 |
| 8 | 発展 | パスワードを変える API | [app.ts](app.ts)、[app.test.ts](app.test.ts) | 5 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

第7部と同じです。問題4以外は、`○○.ts` の `// ここを書く` の所を書き、`node --test ○○.test.ts` ですべてのテストが通れば完成です。最初は、「型: tsc のエラーが無い」以外のテストが失敗します。

```sh
$ node --test email.test.ts
```

- 書きかけの関数は `throw new Error('まだ書いていません…')` になっています。書くときに、この行を消してください。`void z;` のような行は「まだ使っていない import を、tsc と ESLint に注意させないため」の行なので、書き終えたら消してかまいません。
- 模範解答で試すには `MODULE=../solutions/email.ts node --test email.test.ts` のように、`MODULE` に模範解答のファイルを指定します。
- このフォルダの [password.ts](password.ts)・[policy-sample.ts](policy-sample.ts)・[common-passwords.txt](common-passwords.txt) は、本文の samples のコピーです。問題5・8で使います。書き換えなくてかまいません。
- [typecheck.ts](typecheck.ts) は、テストの中から tsc を動かす部品です（第7部と同じ）。

---

## 基本

### 問題1 メールアドレスをそろえる

**目的**: ログインの入力のメールアドレスを、比べられる形にそろえます。登録とログインで同じ関数を使うと、`Alice@Example.com` と `alice@example.com` が同じ人になります。

**作るもの**: [email.ts](email.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `Email` | Zod のスキーマ | 前後の空白を除いて小文字にし、メールアドレスの形かを確かめる Zod のスキーマ | しない |
| `normalizeEmail(input: unknown): string \| null` | 関数 | そろえたメールアドレスを返す（形が違えば `null`） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[email.ts](email.ts) に、`normalizeEmail(input)` を書いてください（本文5節の `Credentials` の `email`）。

- 前後の空白を除いて、小文字にそろえた文字列を返す
- メールアドレスの形でない（`z.email()` が通さない）なら `null`
- そろえた後の長さが 254 文字より長いなら `null`（メールアドレスの長さの上限）
- 文字列でない値（数・`undefined`・配列）なら `null`。引数の型が `unknown` なのは、リクエストのボディから来た値をそのまま渡すためです

```sh
$ node --test email.test.ts
```

| 引数 | 戻り値 |
| --- | --- |
| `'alice@example.com'` | `'alice@example.com'` |
| `'  Alice@Example.COM '` | `'alice@example.com'` |
| `'alice'`・`'alice@'`・`'al ice@example.com'`・`''` | `null` |
| `42`・`undefined`・`['alice@example.com']` | `null` |
| 255 文字のアドレス | `null` |

- 書く前は、5 個のうち 4 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 5` と出ます。

ヒント1（使うもの）: 本文5.1節の表の `z.string().trim().toLowerCase().pipe(z.email())`、`.max(254)`、`safeParse`（第7部 第38章）。

ヒント2（手順）:

1. ファイルの外（関数の外）に、スキーマ `Email` を1つ作る。`trim()` → `toLowerCase()` → `max(254)` → `pipe(z.email())` の順につなぐ。
2. `normalizeEmail` の中で `Email.safeParse(input)` を呼ぶ。`unknown` の値をそのまま渡してよい（文字でなければ、Zod が失敗にする）。
3. 成功なら `parsed.data`、失敗なら `null` を返す。

ヒント3（骨組み）:

```ts
const Email = z.string().trim().toLowerCase()/* ? */.pipe(z.email());

export function normalizeEmail(input: unknown): string | null {
  const parsed = Email.safeParse(input);
  return /* ? */;
}
```

### 問題2 PHC 文字列を作る・読む

**目的**: パスワードのハッシュを保存する文字の形（PHC 文字列）を、作る・読む関数を書きます。重さ・ソルト・ハッシュを1つの文字に入れておくと、後で重さを変えても古いハッシュを確かめられます。

**作るもの**: [phc.ts](phc.ts) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `b64(buf: Buffer)` | 関数 | 最後の `=` を取った base64 にする（ソルトとハッシュの両方に使うのでまとめる） | しない |
| `formatPhc(params: Params, salt: Buffer, hash: Buffer): string` | 関数 | `$argon2id$v=19$m=…,t=…,p=…$<ソルト>$<ハッシュ>` を作って返す | する |
| `parsePhc(text: string): Phc \| null` | 関数 | `formatPhc` の逆。形が違えば `null` | する |
| `isB64(s: string)` | 関数 | `parsePhc` の中で、base64 の文字だけでできているかを返す（ソルトとハッシュの両方に使う） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[phc.ts](phc.ts) に、2つの関数を書いてください（本文3節）。

| 関数 | すること |
| --- | --- |
| `formatPhc(params, salt, hash)` | `$argon2id$v=19$m=19456,t=2,p=1$<ソルト>$<ハッシュ>` の文字列を作る。ソルトとハッシュは base64 で、最後の `=` を付けない |
| `parsePhc(text)` | `formatPhc` の逆。`{ m, t, p, salt, hash }`（salt・hash は Buffer）を返す。次のどれかなら `null`: 種類が `argon2id` でない、版が `v=19` でない、`m=数,t=数,p=数` の形でない、`$` で区切った数が違う、ソルトやハッシュに base64 でない文字がある |

```sh
$ node --test phc.test.ts
```

| 呼び方 | 結果 |
| --- | --- |
| `formatPhc({ m: 19456, t: 2, p: 1 }, Buffer.from('0123456789abcdef'), Buffer.alloc(32, 7))` | `'$argon2id$v=19$m=19456,t=2,p=1$MDEyMzQ1Njc4OWFiY2RlZg$BwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwc'` |
| `parsePhc(上の文字列)` | `{ m: 19456, t: 2, p: 1, salt: <16 バイト>, hash: <32 バイト> }` |
| `argon2id` を `argon2i` に・`v=19` を `v=16` に・`m=abc`・`,p=1` が無い | `null` |
| 最後に `$extra` が付く・最初の `$` が無い・ソルトに `!` が入る・`''` | `null` |

- 書く前は、4 個のうち 3 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 4` と出ます。

ヒント1（使うもの）: 本文3.1節の `b64`（`toString('base64')` と `replace(/=+$/, '')`）とテンプレート文字列、`split('$')`、正規表現の `exec` とグループ（第3部 第11章 10節）、`Buffer.from(文字, 'base64')`。

ヒント2（手順）:

1. `formatPhc` は、本文3.1節の `hashPassword` の最後の行と同じ形で、`PARAMS` の代わりに引数の `params` を使う。
2. `parsePhc` は `text.split('$')` で分ける。`['', 'argon2id', 'v=19', 'm=…,t=…,p=…', ソルト, ハッシュ]` の6つになるはず。数・`[0]`・`[1]`・`[2]` を確かめる。
3. `[3]` を `/^m=(\d+),t=(\d+),p=(\d+)$/` で読む。
4. ソルトとハッシュが `/^[A-Za-z0-9+/]+$/` に合うか確かめ、`Buffer.from(…, 'base64')` で Buffer にする。

ヒント3（骨組み）:

```ts
export function parsePhc(text: string): Phc | null {
  const parts = text.split('$');
  if (parts.length !== 6 || parts[0] !== '' || /* ? */) return null;
  const params = /^m=(\d+),t=(\d+),p=(\d+)$/.exec(parts[3] ?? '');
  if (params === null) return null;
  const isB64 = (s: string) => /* ? */;
  const salt = parts[4] ?? '';
  const hash = parts[5] ?? '';
  if (!isB64(salt) || !isB64(hash)) return null;
  return { m: Number(params[1]), t: /* ? */, p: /* ? */, salt: Buffer.from(salt, 'base64'), hash: /* ? */ };
}
```

### 問題3 パスワードの決まりを設定できる形に

**目的**: パスワードの決まりを、引数の `policy` で変えられる形にします。

**作るもの**: [policy.ts](policy.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `checkPassword(password: string, email: string, policy: Policy): PolicyError[]` | 関数 | 決まりに合わない理由（`PolicyError`）の配列を返す（合っていれば空） | する |

[policy.ts](policy.ts) に、`checkPassword(password, email, policy)` を書いてください（本文4節の `policy.ts` を、決まりを引数で受け取る形にしたもの）。

- `policy` は `{ min, max, common }`。`common` は、よく使われるパスワード（小文字）の `Set`
- 守れていない決まりを、次の順に配列で返す。全部守れていれば `[]`
  - `'too_short'`: 文字の数が `min` より少ない
  - `'too_long'`: 文字の数が `max` より多い
  - `'common'`: NFKC にそろえて小文字にしたものが `common` に入っている
  - `'contains_email'`: メールアドレスの `@` の前の部分（3文字以上のときだけ）を、大文字と小文字を区別せずに含む
- 文字の数は、NFKC にそろえてから `[...文字列].length` で数える（絵文字は1文字）

```sh
$ node --test policy.test.ts
```

本文の `policy.ts` は文（「12 文字以上にしてください」など）を返しました。ここでは、文の代わりに決まった名前（コード）を返します。文は、画面を作る側が、言葉に合わせて選べます。

テストの `policy` は `{ min: 12, max: 64, common: new Set(['password1234', 'qwertyuiop12']) }` です。

| `password` | `email` | 戻り値 |
| --- | --- | --- |
| `'neko-to-inu-to-tori'` | `alice@example.com` | `[]` |
| `'short'` | 同じ | `['too_short']` |
| `'x'` が 65 文字 | 同じ | `['too_long']`（64 文字なら `[]`） |
| `'🐱'` が 12 個 | 同じ | `[]`（11 個なら `['too_short']`） |
| `'password1234'`・`'PASSWORD1234'`・`'ｑｗｅｒｔｙｕｉｏｐ１２'` | 同じ | `['common']` |
| `'i-am-Alice-2026'` | 同じ | `['contains_email']` |
| `'ab-ab-ab-ab-ab'` | `ab@example.com` | `[]`（`ab` は2文字なので確かめない） |
| `'alice'` | `alice@example.com` | `['too_short', 'contains_email']` |

- 書く前は、7 個のうち 6 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 7` と出ます。

ヒント1（使うもの）: 本文4.1節の `checkPassword` と表（`normalize('NFKC')`・`[...文字列].length`・`Set` の `has`・`toLowerCase`・`includes`）。

ヒント2（手順）:

1. `normalize('NFKC')` でそろえ、`[...normalized].length` で文字の数を数える。小文字にしたものも作っておく。
2. 配列 `errors` に、`too_short` → `too_long` → `common` → `contains_email` の順で、当てはまるものを `push` する。
3. `email.split('@')[0]` を小文字にし、3文字以上のときだけ `includes` で確かめる。

ヒント3（骨組み）:

```ts
export function checkPassword(password: string, email: string, policy: Policy): PolicyError[] {
  const normalized = password.normalize('NFKC');
  const length = /* ? */;
  const lower = normalized.toLowerCase();
  const errors: PolicyError[] = [];
  if (length < policy.min) errors.push('too_short');
  if (/* ? */) errors.push('too_long');
  if (/* ? */) errors.push('common');
  const localPart = (email.split('@')[0] ?? '').toLowerCase();
  if (/* ? */) errors.push('contains_email');
  return errors;
}
```

### 問題4 考えて答える（調べる問題）

**目的**: パスワードの保存と認証の考え方を、言葉で説明します。

**作るもの**: predict.md の6つの答え

[predict.md](predict.md) の6つの問いに答えてください。サンプルを動かして確かめてかまいません。

---

## 応用

### 問題5 古いハッシュを作り直す

**目的**: 古い重さのハッシュを、ログインに成功したときに今の重さで作り直します。利用者にパスワードを変えてもらわずに、少しずつ強くできます。

**作るもの**: [rehash.ts](rehash.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `needsRehash(stored: string, current: Params = PARAMS): boolean` | 関数 | 保存してある文字が今の重さより軽ければ（読めなくても）`true` | する |
| `verifyAndUpgrade(stored: string, password: string): Promise<{ ok: boolean; newHash: string \| null }>` | 関数 | パスワードを確かめ、`{ ok, newHash }` を返す（作り直しが要るときだけ `newHash` が入る） | する |

**関数の形**:

| 呼び方 | 返すもの | うまくいかないとき |
| --- | --- | --- |
| `needsRehash(stored, current)` | `true` か `false`（Promise ではない） | 投げない（読めなければ `true`） |
| `await verifyAndUpgrade(stored, password)` | **Promise**（`await` すると `{ ok, newHash }`） | 投げない（違えば `{ ok: false, newHash: null }`） |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `await hashPassword(password)` | `exercises/password.ts`（本文3.1節） | **Promise**（`await` すると PHC 文字列 `$argon2id$v=19$m=…`） |
| `await verifyPassword(stored, password)` | `exercises/password.ts`（本文3.1節） | **Promise**（`await` すると `true` か `false`）。引数は「保存してあるハッシュ」が先 |
| `/^\$argon2id\$v=19\$m=(\d+),t=(\d+),p=(\d+)\$/.exec(stored)` | 第11章 10節（正規表現の `exec` とグループ） | 合えば `[全体, m, t, p]`（どれも文字列。`Number(…)` で数に）、合わなければ `null`。問題2の `parsePhc` を使ってもよい |


パスワードのハッシュの重さ（`m`・`t`）は、コンピュータが速くなるにつれて、上げていきます。でも、保存してあるハッシュは、元のパスワードが分からないので、作り直せません。そこで、**ログインに成功したとき**（パスワードが手元にある、ただ1つの時）に作り直します。

[rehash.ts](rehash.ts) に、2つの関数を書いてください。

| 関数 | すること |
| --- | --- |
| `needsRehash(stored, current = PARAMS)` | 保存してある PHC 文字列の `m` か `t` が `current` より小さい、または `p` が違うなら `true`。今より重いものは `false`。PHC 文字列として読めなければ `true` |
| `verifyAndUpgrade(stored, password)` | `verifyPassword` で確かめる。違えば `{ ok: false, newHash: null }`。合っていて `needsRehash` なら `{ ok: true, newHash: 新しいハッシュ }`、要らなければ `{ ok: true, newHash: null }` |

```sh
$ node --test rehash.test.ts
```

| 呼び方 | 戻り値 |
| --- | --- |
| `needsRehash('$argon2id$v=19$m=19456,t=2,p=1$…$…')`（今の `PARAMS` と同じ） | `false` |
| `m=4096,t=1`（今より軽い）・`t=1` だけ・`p=2`（違う） | `true` |
| `m` を今の2倍にしたもの（今より重い） | `false` |
| `needsRehash(今と同じ重さ, { m: 今の2倍, t, p })`（2つ目の引数で「今」を渡す） | `true` |
| `'plain-text'`（読めない） | `true` |
| `verifyAndUpgrade(m=4096 で作ったハッシュ, 正しいパスワード)` | `{ ok: true, newHash: '$argon2id$v=19$m=19456,t=2,p=1$…' }` |
| `verifyAndUpgrade(今の重さのハッシュ, 正しいパスワード)` | `{ ok: true, newHash: null }` |
| `verifyAndUpgrade(m=4096 のハッシュ, 違うパスワード)` | `{ ok: false, newHash: null }` |

- 書く前は、7 個のうち 6 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 7` と出ます。

ヒント1（使うもの）: `password.ts` の `hashPassword`・`verifyPassword`・`PARAMS`（本文3.1節）、正規表現の `exec`（本文3.1節の `PHC` と同じ書き方）。

ヒント2（手順）:

1. `needsRehash` は、`/^\$argon2id\$v=19\$m=(\d+),t=(\d+),p=(\d+)\$/` で `m`・`t`・`p` を読む。読めなければ `true`。
2. `m < current.m`、`t < current.t`、`p !== current.p` のどれかなら `true`。
3. `verifyAndUpgrade` は、まず `await verifyPassword(stored, password)`。違えば `{ ok: false, newHash: null }`。
4. 合っていれば、`needsRehash(stored)` のときだけ `await hashPassword(password)` を `newHash` にする。

ヒント3（骨組み）:

```ts
export function needsRehash(stored: string, current: Params = PARAMS): boolean {
  const m = /^\$argon2id\$v=19\$m=(\d+),t=(\d+),p=(\d+)\$/.exec(stored);
  if (m === null) return /* ? */;
  return Number(m[1]) < current.m || /* ? */ || /* ? */;
}

export async function verifyAndUpgrade(stored: string, password: string): Promise<{ ok: boolean; newHash: string | null }> {
  const ok = await verifyPassword(stored, password);
  if (!ok) return { ok: false, newHash: null };
  return { ok: true, newHash: /* ? */ };
}
```

### 問題6 失敗が続くほど待たせる

**目的**: 失敗が続くほど長く待たせる回数の制限を作ります。締め出さずに遅くするので、ほかの人がわざと失敗させても、本人は少し待てばログインできます。

**作るもの**: [backoff.ts](backoff.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createBackoff({ free = 3, baseSeconds = 1, maxSeconds = 300, now = Date.now } = {})` | 関数 | `wait(key)`・`fail(key)`・`succeed(key)` を持つオブジェクトを返す | する |

**関数の形**: `createBackoff(…)` は `{ wait, fail, succeed }` のオブジェクトを返します。3つとも **Promise ではありません**（数を数えて、時刻を比べるだけ）。`wait(key)` は数、`fail`・`succeed` は何も返しません。キーごとの数は、`createBackoff` の中の `Map`（キー → `{ 失敗の数, 次に試してよい時刻 }`）に置きます（クロージャ。第11章 3節）。


本文6節の `createLoginLimiter` は、5回失敗すると、15分間すべて断りました。これでは、ほかの人が alice をわざと締め出せます（問題4の(5)）。ここでは、締め出す代わりに、**失敗が続くほど、次に試せるまでの時間を長くする**形を作ります。

[backoff.ts](backoff.ts) の `createBackoff({ free, baseSeconds, maxSeconds, now })` を書いてください。返すオブジェクトは3つの関数を持ちます。

| 関数 | すること |
| --- | --- |
| `fail(key)` | 続けて失敗した数を1つ増やし、次に試してよい時刻を決める。失敗が `free` 回（既定 3）までは待たない。その後は `baseSeconds × 2^(失敗の数 − free − 1)` 秒（既定では 1, 2, 4, 8 … 秒）。ただし `maxSeconds`（既定 300）より長くしない |
| `wait(key)` | 次に試してよい時刻まで、あと何秒か（切り上げ）。過ぎていれば `0`。一度も失敗していないキーも `0` |
| `succeed(key)` | そのキーの数を消す |

- 今の時刻は `Date.now()` ではなく、引数の `now()` で読みます（テストが時計を進めるため。第5部 第24章 5節と同じ）

```sh
$ node --test backoff.test.ts
```

既定（`free: 3`・`baseSeconds: 1`・`maxSeconds: 300`）で、alice が続けて失敗したとき:

| 失敗の数 | `fail` の後の `wait('alice')` |
| --- | --- |
| 1・2・3 | `0` |
| 4 | `1` |
| 5 | `2` |
| 6 | `4` |
| 7 | `8` |

| ほかの場面 | 結果 |
| --- | --- |
| 10 秒待つ状態で、時計が 1.5 秒進む | `wait` は `9`（8.5 秒を切り上げ）。10 秒以上進むと `0` |
| `maxSeconds: 5` で何回も失敗 | `wait` は `5` より大きくならない |
| `succeed('alice')` の後 | `wait('alice')` は `0`。次の失敗は1回目として数える |
| alice が失敗しても | `wait('bob')` は `0`（キーごとに別） |

- 書く前は、6 個のうち 5 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 6` と出ます。

ヒント1（使うもの）: 本文6.1節の `createLoginLimiter`（`Map` でキーごとに覚える、`now()` で時刻を読む）、`2 ** n`（2 の n 乗）、`Math.min`・`Math.max`・`Math.ceil`。

ヒント2（手順）:

1. `Map<string, { failures: number; until: number }>` を作る（`until` は次に試してよい時刻のミリ秒）。
2. `fail` で、今までの失敗の数（無ければ 0）に 1 を足す。`free` 回までは 0 秒、それより後は `Math.min(maxSeconds, baseSeconds * 2 ** (failures - free - 1))` 秒。`until` を `now() + 秒 * 1000` にする。
3. `wait` は、キーが無ければ 0。あれば `Math.max(0, Math.ceil((until - now()) / 1000))`。
4. `succeed` は `delete`。

ヒント3（骨組み）:

```ts
export function createBackoff({ free = 3, baseSeconds = 1, maxSeconds = 300, now = Date.now } = {}) {
  const state = new Map<string, { failures: number; until: number }>();
  return {
    wait(key: string): number {
      const s = state.get(key);
      if (s === undefined) return 0;
      return /* ? */;
    },
    fail(key: string): void {
      const failures = (state.get(key)?.failures ?? 0) + 1;
      const seconds = failures <= free ? 0 : /* ? */;
      state.set(key, { failures, until: /* ? */ });
    },
    succeed(key: string): void {
      /* ? */
    },
  };
}
```

### 問題7 共有されたタスクの認可

**目的**: 本文の `can` に「共有」と「締め」を足して、だれが何をしてよいかを1か所で決めます。

**作るもの**: [authorize.ts](authorize.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `can(user: User, action: Action, task: Task): boolean` | 関数 | `user` が `task` に `action` をしてよいかを返す | する |
| `statusFor(user: User, action: Action, task: Task \| undefined): 200 \| 403 \| 404` | 関数 | 見えないタスクは 404、見えるが操作できないなら 403、できれば 200 を返す | する |

本文7節の `can` に、「共有」と「締め」を足します。[authorize.ts](authorize.ts) に、2つの関数を書いてください。

`Task` は `{ id, ownerId, sharedWith, locked }` です。`sharedWith` は、共有された人の id の配列です。

| 操作 | してよい人 |
| --- | --- |
| `read` | 持ち主、共有された人、管理者（`role: 'admin'`） |
| `update` | 持ち主と共有された人。ただし `locked` なら、だれも直せない |
| `delete`・`share` | 持ち主だけ |

`statusFor(user, action, task)` は、`task` が `undefined`（無い）か、その人が読めないなら `404`、読めるがその操作はできないなら `403`、できるなら `200` を返します。

```sh
$ node --test authorize.test.ts
```

テストの人とタスク: alice（id 1、持ち主）、bob（id 2、`sharedWith` に入っている）、carol（id 3、関係なし）、admin（id 9、`role: 'admin'`）。

| 人 | `read` | `update` | `delete` | `share` |
| --- | --- | --- | --- | --- |
| alice | true | true | true | true |
| bob | true | true | false | false |
| carol | false | false | false | false |
| admin | true | false | false | false |
| alice（`locked: true`） | true | **false** | true | true |
| bob（`locked: true`） | true | false | false | false |

| `statusFor` の呼び方 | 結果 |
| --- | --- |
| `statusFor(alice, 'delete', undefined)` | `404` |
| `statusFor(carol, 'read', task)`・`statusFor(carol, 'delete', task)` | `404`（読めない人には「無い」） |
| `statusFor(bob, 'delete', task)`・`statusFor(admin, 'update', task)` | `403` |
| `statusFor(bob, 'update', task)` | `200` |

- 書く前は、7 個のうち 6 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 7` と出ます。

ヒント1（使うもの）: 本文7.1節の `can`、7.2節（見えないものは 404）、`switch`、配列の `includes`。

ヒント2（手順）:

1. `isOwner`（`task.ownerId === user.id`）を先に作る。
2. `switch (action)` で、表の4つの操作ごとに `return` する。`update` は `!task.locked &&` を前に付ける。
3. `statusFor` は、`task === undefined` か `!can(user, 'read', task)` なら 404。そうでなければ `can(user, action, task)` で 200 か 403。

ヒント3（骨組み）:

```ts
export function can(user: User, action: Action, task: Task): boolean {
  const isOwner = task.ownerId === user.id;
  switch (action) {
    case 'read':
      return /* ? */;
    case 'update':
      return !task.locked && (/* ? */);
    case 'delete':
    case 'share':
      return isOwner;
  }
}

export function statusFor(user: User, action: Action, task: Task | undefined): 200 | 403 | 404 {
  if (/* ? */) return 404;
  return can(user, action, task) ? 200 : 403;
}
```

---

## 発展

### 問題8 パスワードを変える API

**目的**: パスワードを変える API を作ります。今のパスワードを確かめてから変え、決まりに合わないものは断ります。

**作るもの**: [app.ts](app.ts) に、次の9個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `Email` | Zod のスキーマ | メールアドレスの Zod のスキーマ（問題1と同じ） | しない |
| `Password` | Zod のスキーマ | パスワードの Zod のスキーマ（1〜256 文字。決まりは `checkPassword` で別に確かめる） | しない |
| `Credentials` | Zod のスキーマ | 登録とログインのボディ（`email`・`password`）のスキーマ | しない |
| `ChangePassword` | Zod のスキーマ | パスワードを変えるボディ（`email`・`currentPassword`・`newPassword`）のスキーマ | しない |
| `DUMMY_HASH` | 定数 | いないユーザーのときに比べるダミーのハッシュ（時間をそろえるため） | しない |
| `WRONG` | 定数 | 「メールアドレスかパスワードが違います」の文（ログインとパスワードの変更で同じ文にする） | しない |
| `createAuthApp()` | 関数 | 3つのルートを登録した Express の `app` を返す | する |
| `authenticate(email: string, password: string): Promise<User \| undefined>` | 関数 | `createAuthApp` の中で、合えばユーザーを、合わなければ `undefined` を返す（いないときもダミーで計算する）。ログインとパスワードの変更で使う | しない（関数の中に書く） |
| `onError` | 関数 | `createAuthApp` の中で作る、エラーを 500 の JSON にするエラーのミドルウェア（`ErrorRequestHandler`） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `createAuthApp()` は Express の `app` を返します（Promise ではない）。ルートの関数は `async (req, res) => { … }` にして、中で `await` します。`DUMMY_HASH` は、ファイルの一番上で `const DUMMY_HASH = await hashPassword('dev-only-dummy-password')` のように作ります（トップレベルの `await`。第14章）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `await hashPassword(password)` | `exercises/password.ts`（本文3.1節） | **Promise**（`await` すると PHC 文字列 `$argon2id$v=19$m=…`） |
| `await verifyPassword(stored, password)` | `exercises/password.ts`（本文3.1節） | **Promise**（`await` すると `true` か `false`）。引数は「保存してあるハッシュ」が先 |
| `checkPassword(password, email)` | `exercises/policy-sample.ts`（本文4.1節） | 決まりに合わない理由の文の配列（`string[]`。合えば `[]`）。Promise ではない |
| `Schema.safeParse(req.body)` | 第38章 | `{ success, data }`。`success` が `false` なら 400 |

確かめる順番: register は 400（形）→ 422（決まり）→ 409（登録済み）→ 201。password は 400（形）→ 401（今のパスワード。`authenticate` で）→ 422（決まり、または今と同じ）→ 204。


本文5節の `auth-api.ts` を元に、[app.ts](app.ts) の `createAuthApp()` に3つのルートを書いてください。回数の制限（`limiter.ts`）は使わなくてかまいません。

| ルート | ボディ | 応答 |
| --- | --- | --- |
| `POST /api/register` | `{ email, password }` | 201 `{ id, email }`。形が違えば 400、決まり（`policy-sample.ts` の `checkPassword`）に合わなければ 422、登録済みなら 409 |
| `POST /api/login` | `{ email, password }` | 200 `{ id, email }`。違えば 401（いない人でも、同じ文） |
| `POST /api/password` | `{ email, currentPassword, newPassword }` | 204（ボディ無し）。形が違えば 400、今のパスワードが違えば 401、新しいパスワードが決まりに合わない・今と同じなら 422 |

- メールアドレスは、本文と同じく、前後の空白を除いて小文字にそろえます
- ユーザーがいないときも、ダミーのハッシュで同じ計算をします（本文5節）
- id は 1 から順に付けます。ユーザーはメモリ（`Map`）に置きます

```sh
$ node --test app.test.ts
```

パスワードの変更で「今のパスワード」を聞くのは、だれかが alice の開いたままの画面を使っても、パスワードを変えられないようにするためです。第52章でセッションを足すと、メールアドレスはボディではなく、ログインしている人から分かるようになります。

| リクエスト | 応答 |
| --- | --- |
| `POST /api/register` `{"email":" Alice@Example.com ","password":"neko-to-inu-to-tori"}` | 201 `{"id":1,"email":"alice@example.com"}` |
| `POST /api/register` `{"email":"alice"}` | 400 |
| `POST /api/register` `{"email":"alice@example.com","password":"short"}` | 422 `{"detail":"…","errors":["パスワードは 12 文字以上にしてください"]}` |
| 同じアドレスで2回目の登録 | 409 |
| `POST /api/login` 正しい組 | 200 `{"id":1,"email":"alice@example.com"}` |
| `POST /api/login` 違うパスワード・いない人 | どちらも 401 `{"detail":"メールアドレスかパスワードが違います"}` |
| `POST /api/password` 今のパスワードが合い、新しいものも決まりに合う | 204（その後、古いパスワードのログインは 401、新しいものは 200） |
| `POST /api/password` 今のパスワードが違う | 401 |
| `POST /api/password` 新しいものが `short`、または今と同じ | 422 |

- 文（`detail`）は、401 の「メールアドレスかパスワードが違います」以外は、なんでもかまいません。

- 書く前は、6 個のうち 5 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 6` と出ます。

ヒント1（使うもの）: 本文5.1節の `auth-api.ts`（Zod の `Credentials`・`DUMMY_HASH`・`verifyPassword`・`checkPassword`）、`res.status(204).end()`（第5部 第23章）。

ヒント2（手順）:

1. `createAuthApp` の外に、スキーマ（`Email`・`Credentials`・`ChangePassword`）と `DUMMY_HASH`（トップレベルの `await hashPassword(…)`）を作る。
2. `createAuthApp` の中に、`Map`（メールアドレス → ユーザー）と `nextId` を作る（テストごとに `createAuthApp()` を呼ぶので、中に置く）。
3. 「メールアドレスとパスワードが合うか」を `authenticate(email, password)` という関数にまとめる。ユーザーがいなければ `DUMMY_HASH` で `verifyPassword` を呼び、結果は `undefined` にする。
4. 3つのルートを書く。順は「形（400）→ パスワードの決まり（422）→ 登録済み（409）」、変更は「形（400）→ 今のパスワード（401）→ 新しいもの（422）」。

ヒント3（骨組み）:

```ts
async function authenticate(email: string, password: string): Promise<User | undefined> {
  const user = users.get(email);
  const ok = await verifyPassword(user?.passwordHash ?? DUMMY_HASH, password);
  return /* ? */;
}

app.post('/api/password', async (req, res) => {
  const parsed = ChangePassword.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ detail: '送った値が正しくありません' });
  const { email, currentPassword, newPassword } = parsed.data;
  const user = await authenticate(email, currentPassword);
  if (user === undefined) return /* ? 401 */;
  const errors = checkPassword(newPassword, email);
  if (/* ? 今と同じ */) errors.push('今と同じパスワードです');
  if (errors.length > 0) return /* ? 422 */;
  user.passwordHash = await hashPassword(newPassword);
  res.status(204).end();
});
```

