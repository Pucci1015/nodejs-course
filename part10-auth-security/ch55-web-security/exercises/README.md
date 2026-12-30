# 第55章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part10/ch55-web-security/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | CSP のヘッダの値を作る | [csp.ts](csp.ts)、[csp.test.ts](csp.test.ts) | 3 |
| 2 | 基本 | Fetch Metadata のミドルウェア | [fetch-metadata.ts](fetch-metadata.ts)、[fetch-metadata.test.ts](fetch-metadata.test.ts) | 5 |
| 3 | 基本 | `exec` の関数を直す | [count-lines.ts](count-lines.ts)、[count-lines.test.ts](count-lines.test.ts) | 6.2 |
| 4 | 基本 | 考えて答える（調べる問題） | [predict.md](predict.md) | 2〜10 |
| 5 | 応用 | 認可の漏れを直す | [owner-app.ts](owner-app.ts)、[owner-app.test.ts](owner-app.test.ts) | 7 |
| 6 | 応用 | 利用者の URL を安全に取りに行く | [safe-fetch.ts](safe-fetch.ts)、[safe-fetch.test.ts](safe-fetch.test.ts) | 8 |
| 7 | 応用 | エラーを受け取るミドルウェア | [error-handler.ts](error-handler.ts)、[error-handler.test.ts](error-handler.test.ts) | 10 |
| 8 | 発展 | `npm audit --json` を読むコマンド | [audit-gate.ts](audit-gate.ts)、[audit-gate.test.ts](audit-gate.test.ts) | 9 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

第51章と同じです。問題4以外は、`○○.ts` の `// ここを書く` の所を書き（問題3・5は、書いてあるコードを直し）、`node --test ○○.test.ts` ですべてのテストが通れば完成です。直す前に失敗するテストの数は、それぞれの問題に書いてあります。

- 模範解答で試すには `MODULE=../solutions/csp.ts node --test csp.test.ts` のように、`MODULE` に模範解答のファイルを指定します。
- [client.ts](client.ts) は、第52章の同じ名前のファイルに `patch`・`delete` を足した、テストの部品です。[typecheck.ts](typecheck.ts) は、テストの中から tsc を動かす部品です。[audit-part10.json](audit-part10.json) は、執筆時点の第10部のフォルダで `npm audit --json` を動かした結果です。どれも書き換えなくてかまいません。

---

## 基本

### 問題1 CSP のヘッダの値を作る

**目的**: CSP のヘッダの値を、決まった順の指示から組み立てます。nonce やほかの許す場所を、引数で変えられるようにします。

**作るもの**: [csp.ts](csp.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `buildCsp(options: CspOptions = {}): string` | 関数 | 9つの指示を `; ` でつないだ文字を返す（nonce や場所の形が正しくなければ投げる） | する |

[csp.ts](csp.ts) に、`buildCsp(options)` を書いてください。次の9つの指示を、この順に `; `（セミコロンと空白）でつないだ文字列を返します。1つの指示は「名前 値 値 …」です。

| 指示 | 値 |
| --- | --- |
| `default-src` | `'self'` |
| `script-src` | `'self'`。`options.nonce` があれば、続けて `'nonce-その値'` |
| `style-src` | `'self'` |
| `img-src` | `'self' data:` |
| `connect-src` | `'self'`。続けて `options.connectSrc` のオリジンを順に |
| `object-src` | `'none'` |
| `base-uri` | `'none'` |
| `form-action` | `'self'` |
| `frame-ancestors` | `'none'` |

- `options.nonce` が base64 の文字（`A-Z`・`a-z`・`0-9`・`+`・`/`、最後に `=` が0〜2個）だけでなければ、例外を投げる（空の文字列も）
- `options.connectSrc` のそれぞれが、`https:` で、パスもクエリも無いオリジン（`new URL(値).origin` が元の文字列と同じ）でなければ、例外を投げる

```sh
$ node --test csp.test.ts
```

| 呼び方 | 戻り値・結果 |
| --- | --- |
| `buildCsp()` | `"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"` |
| `buildCsp({ nonce: 'kWO39XSZKHL6QCvrxf+8bQ==' })` | `script-src` の所が `script-src 'self' 'nonce-kWO39XSZKHL6QCvrxf+8bQ=='` |
| `buildCsp({ connectSrc: ['https://api.example.com'] })` | `connect-src 'self' https://api.example.com` |
| `nonce` が `''`・`'a;b'`・`'a b'`・`"a'b"` | 例外 |
| `connectSrc` に `'http://api.example.com'`・`'https://api.example.com/v1'`・`'https://api.example.com/'`（最後の `/`）・`'not a url'` | 例外 |

- 書く前は、6 個のうち 5 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 6` と出ます。

**なぜ外から来る値の形を確かめるか**: 値に `;` や空白が混ざると、ヘッダを読むブラウザが、そこで別の指示が始まると考えてしまいます。`'self'` の `'` も値の一部なので、文字列は `"'self'"` のように `"` で囲むと書きやすくなります。

ヒント1（使うもの）: 本文3節（`script-src` と nonce）、正規表現の `test`（第3部 第11章 10節）、`new URL(値).protocol`・`.origin`（`new URL('https://api.example.com/').origin` は最後の `/` が無い `'https://api.example.com'`）、`try` / `catch`、配列の `map`・`join`。

ヒント2（手順）:

1. `nonce` が `undefined` でなく、`/^[A-Za-z0-9+/]+={0,2}$/` に合わなければ投げる。
2. `connectSrc` を1つずつ `new URL` にして、`protocol === 'https:'` と `origin === 元の文字列` を確かめる。`new URL` が投げたら、それも投げる。
3. `[名前, 値の配列]` の組を9つ並べた配列を作る。
4. `${名前} ${値.join(' ')}` を `'; '` でつなぐ。

ヒント3（骨組み）:

```ts
const directives: [string, string[]][] = [
  ['default-src', ["'self'"]],
  ['script-src', nonce === undefined ? ["'self'"] : [/* ? */]],
  ['style-src', ["'self'"]],
  ['img-src', ["'self'", 'data:']],
  ['connect-src', ["'self'", /* ? */]],
  ['object-src', ["'none'"]],
  ['base-uri', ["'none'"]],
  ['form-action', ["'self'"]],
  ['frame-ancestors', ["'none'"]],
];
return directives.map(([name, values]) => /* ? */).join('; ');
```

### 問題2 Fetch Metadata のミドルウェア

**目的**: Fetch Metadata（`Sec-Fetch-*` のヘッダ）で、別のサイトからのリクエストを断るミドルウェアを作ります。だれが読んでもよい場所だけは許します。

**作るもの**: [fetch-metadata.ts](fetch-metadata.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `SAFE_METHODS` | 定数 | 安全なメソッド（`GET`・`HEAD`） | しない |
| `isAllowedRequest(info: RequestInfo, options: GuardOptions = {}): boolean` | 関数 | 許してよいリクエストなら `true` | する |
| `fetchMetadataGuard(options: GuardOptions = {})` | 関数 | `isAllowedRequest` が `false` なら 403 を返すミドルウェアを返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[fetch-metadata.ts](fetch-metadata.ts) に、2つを書いてください。本文5.1節の `rejectCrossSite` に「だれが読んでもよい場所」を足したものです。

`isAllowedRequest({ method, path, site, mode, dest }, { publicPaths })` は、次のどれかなら `true` です。

1. `site` が `undefined`・`'same-origin'`・`'none'`
2. `path` が `publicPaths`（既定は空の配列）のどれかで始まり、`method` が `GET` か `HEAD`
3. `method` が `GET` か `HEAD` で、`mode` が `'navigate'`、`dest` が `'document'`

`fetchMetadataGuard(options)` は、Express のミドルウェアを返します。`req.method`・`req.path`・`req.get('sec-fetch-site')` などで `isAllowedRequest` を呼び、`true` なら `next()`、`false` なら 403 と `{ "detail": "別のサイトからのリクエストは受け付けません" }` を返します。

```sh
$ node --test fetch-metadata.test.ts
```

`isAllowedRequest` の例（`publicPaths` は `['/public/']`）:

| `method` | `path` | `site` | `mode`・`dest` | 戻り値 | どの決まりか |
| --- | --- | --- | --- | --- | --- |
| `POST` | `/api/tasks` | `undefined` | — | `true` | 1 |
| `POST` | `/api/tasks` | `'same-origin'`・`'none'` | — | `true` | 1 |
| `POST` | `/api/tasks` | `'cross-site'`・`'same-site'` | — | `false` | どれでもない |
| `GET` | `/public/logo.png` | `'cross-site'` | `no-cors`・`image` | `true` | 2 |
| `POST` | `/public/logo.png` | `'cross-site'` | — | `false` | 2 は GET・HEAD だけ |
| `GET` | `/` | `'cross-site'` | `navigate`・`document` | `true` | 3 |
| `GET` | `/api/tasks` | `'cross-site'` | `cors`・`empty` | `false` | どれでもない |

ミドルウェアは、`false` のとき 403 と `{"detail":"別のサイトからのリクエストは受け付けません"}`。

- 書く前は、6 個のうち 5 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 6` と出ます。

ヒント1（使うもの）: 本文5.1節の `rejectCrossSite` と `Sec-Fetch-*` の表、`req.get(名前)`（無ければ `undefined`）、`req.path`（クエリを除いたパス）、配列の `some`・`startsWith`、`Set` の `has`。

ヒント2（手順）:

1. `isAllowedRequest` の最初に、決まり1を書く。
2. `publicPaths ?? []` のどれかで `path` が始まり、`method` が GET か HEAD なら `true`。
3. 最後に決まり3の結果を返す。
4. `fetchMetadataGuard` は `(req, res, next) => { … }` を返し、`req` から5つの値を集めて `isAllowedRequest` を呼ぶ。

ヒント3（骨組み）:

```ts
const SAFE_METHODS = new Set(['GET', 'HEAD']);

export function isAllowedRequest(info: RequestInfo, options: GuardOptions = {}): boolean {
  const { method, path, site, mode, dest } = info;
  if (/* ? */) return true;
  const isPublic = (options.publicPaths ?? []).some((prefix) => /* ? */);
  if (isPublic && SAFE_METHODS.has(method)) return true;
  return /* ? */;
}

export function fetchMetadataGuard(options: GuardOptions = {}) {
  return (req: Request, res: Response, next: NextFunction) => {
    const info = { method: req.method, path: req.path, site: req.get('sec-fetch-site'), mode: /* ? */, dest: /* ? */ };
    if (isAllowedRequest(info, options)) return next();
    res.status(403).json({ detail: '別のサイトからのリクエストは受け付けません' });
  };
}
```

### 問題3 `exec` の関数を直す

**目的**: シェルを通す `exec` の関数を、シェルを通さない書き方に直します。ファイルの名前に空白や記号があっても、そのまま渡せるようにします。

**作るもの**: [count-lines.ts](count-lines.ts)（`countLines` を書き直す）に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `execFileAsync` | 定数 | `promisify(execFile)` で作る、Promise を返す `execFile` | しない |
| `countLines(dir: string, name: string): Promise<number>` | 関数 | 名前を確かめてから、シェルを通さずに `wc -l` を動かし、行数を返す（`async`） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[count-lines.ts](count-lines.ts) の `countLines(dir, name)` は、`dir` の中の `name` のファイルの行数を `wc -l` で数えます。今は `exec` で書いてあり、名前によっては動かなかったり、別のファイルを数えてしまったりします。直してください（直す前は 4 個のテストが失敗します）。

- `' "` を含む名前、`$` を含む名前、`-` で始まる名前でも、そのファイルを数える（本文6.2節の `execFile` と `--`）
- 名前が空、`/` か `` ` を含む、 ``.` で始まる（隠しファイル、`..`）なら、数えずに例外を投げる（第4部 第19章のパストラバーサル）

```sh
$ node --test count-lines.test.ts
```

| `name`（3行のファイル） | 直す前 | 直した後 |
| --- | --- | --- |
| `notes.txt` | `3` | `3` |
| `Let's go.txt`・`say "hi".txt` | 失敗（シェルの文法の誤り） | `3` |
| `$HOME.txt` | 別の名前（ホームのパス + `.txt`）を数えようとして失敗 | `3` |
| `-n.txt` | `wc` がオプションと読んで失敗 | `3` |
| `''`・`a/b.txt`・`a\b.txt`・`.hidden`・`..` | （そのまま動かす） | 数えずに例外 |

- 直す前は、6 個のうち 4 個のテストが失敗します（ふつうの名前と「型: tsc のエラーが無い」は最初から通ります）。

**なぜ `exec` をやめるか**: 名前に `$HOME` があると、`exec` のシェルは、`"…"` の中でも `$HOME` をホームのフォルダのパスに置き換えます。どの文字がシェルの記号かを覚えて逃がすより、シェルを通さないほうが確かです。

ヒント1（使うもの）: 本文6.2節の関数の表（`execFile` と `promisify`）と `--`、`includes`・`startsWith`、`Number.parseInt(文字列, 10)`。

ヒント2（手順）:

1. 最初に名前を確かめる: 空・`/` を含む・`\` を含む・`.` で始まるなら投げる。
2. `promisify(exec)` を `promisify(execFile)` に替える。
3. `execFileAsync('wc', ['-l', '--', name], { cwd: dir })` で動かす。
4. `stdout` の前後の空白を `trim()` で除き、先頭の数を `Number.parseInt(…, 10)` で読む（`wc -l` は `3 Let's go.txt` のように数の後に名前を書く）。

ヒント3（骨組み）:

```ts
const execFileAsync = promisify(execFile);

export async function countLines(dir: string, name: string): Promise<number> {
  if (/* ? 4つの条件 */) throw new Error(`使えない名前です: ${name}`);
  const { stdout } = await execFileAsync('wc', [/* ? */], { cwd: dir });
  return Number.parseInt(stdout.trim(), 10);
}
```

### 問題4 考えて答える

**目的**: Web のセキュリティの守り方を、言葉で説明します。

**作るもの**: predict.md の6つの答え

[predict.md](predict.md) の6つの問いに答えてください。

---

## 応用

### 問題5 認可の漏れを直す

**目的**: 作る・書き換える・消す API の、認可の漏れを見つけて直します。

**作るもの**: 直した [owner-app.ts](owner-app.ts)。模範解答は、直すときに補助の関数を1個足しています。名前を見ると直し方のヒントになってしまうので、一覧は模範解答で見てください。関数を足さずに直してもかまいません。

[owner-app.ts](owner-app.ts) の `createOwnerApp(initialTasks)` は、本文7節の `owner-check.ts` に、作る・書き換える・消す API を足したアプリです。このアプリには、認可の漏れがいくつかあります。テストを読んで見つけ、直してください（直す前は 4 個のテストが失敗します）。

- ほかの人のタスクは、書き換え（PATCH）・消す（DELETE）のどちらも 404 `{ "detail": "タスクがありません" }`。中身は変わらない
- 作る（POST）とき、持ち主はセッションの人。ボディに `ownerId` があれば 422
- 書き換えるとき、`title`・`done` 以外の項目（`ownerId`・`id` など）があれば 422

```sh
$ node --test owner-app.test.ts
```

alice（userId 1）でログインしていて、タスク 2 は bob のもの:

| リクエスト | 直す前 | 直した後 |
| --- | --- | --- |
| `PATCH /api/tasks/2` `{"title":"x"}` | 403 `自分のタスクではありません`（あることが分かる） | 404 `{"detail":"タスクがありません"}`、中身は変わらない |
| `DELETE /api/tasks/2` | 204（bob のタスクが消える） | 404、消えない |
| `POST /api/tasks` `{"title":"x","ownerId":2}` | 201（bob のタスクとして作られる） | 422 |
| `PATCH /api/tasks/1` `{"ownerId":2}`・`{"id":9}` | 200（知らない項目は捨てられる） | 422 |
| `GET /api/tasks/1`・`PATCH /api/tasks/1` `{"done":true}` | 200 | 200（自分のタスクはそのまま使える） |

- 直す前は、6 個のうち 4 個のテストが失敗します（自分のタスクの操作と「型: tsc のエラーが無い」は最初から通ります）。

ヒント1（使うもの）: 本文7.1節の `owner-check.ts` と「気を付けること」の表、`z.strictObject`（決めた項目以外があればエラー）、配列の `findIndex`。

ヒント2（手順）:

1. `CreateTask` から `ownerId` を除き、`CreateTask`・`UpdateTask` の両方を `z.strictObject` にする（422 はアプリにもう書いてある、`safeParse` の失敗の扱いで出ます）。
2. 作るときの `ownerId` は `req.session.userId` だけにする。
3. 「id と持ち主で探す」関数 `findOwn(id, userId)` を作り、`findIndex` の条件に `t.ownerId === userId` も入れる。
4. GET・PATCH・DELETE のすべてで `findOwn` を使い、見つからなければ 404。PATCH の 403 の行は消す。

ヒント3（骨組み）:

```ts
const CreateTask = z.strictObject({ title: z.string().min(1).max(100) });
const UpdateTask = /* ? */;

const findOwn = (id: string, userId: number | undefined) =>
  tasks.findIndex((t) => t.id === Number(id) && /* ? */);

// PATCH の中
const task = tasks[findOwn(req.params.id, req.session.userId)];
if (task === undefined) return res.status(404).json({ detail: 'タスクがありません' });
```

### 問題6 利用者の URL を安全に取りに行く

**目的**: 利用者が書いた URL を、内側のアドレスに届かないように確かめてから取りに行きます（SSRF を防ぐ）。リダイレクトの先も、毎回確かめます。

**作るもの**: [safe-fetch.ts](safe-fetch.ts)（`OutboundError`・`isBlocked` はひな形にある）に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `check(url: URL, lookup: LookupFn): Promise<void>` | 関数 | 本文8.1節の `checkOutboundUrl` と同じ決まりで URL を確かめる（だめなら `OutboundError`）。最初の URL とリダイレクトの先の両方に使う | しない |
| `safeFetch(input: string, options: SafeFetchOptions): Promise<{ url: string; status: number; body: string }>` | 関数 | 確かめてから取りに行き、`{ url, status, body }` を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 返すもの | うまくいかないとき |
| --- | --- | --- |
| `await check(url, lookup)` | **Promise**（`await` すると `undefined`） | だめなら `OutboundError` で Promise が失敗する（reject） |
| `await safeFetch(input, options)` | **Promise**（`await` すると `{ url, status, body }`） | 同じ（下の表の `reason`） |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `await options.lookup(名前)` | テストが渡す偽物 | **Promise**（`await` すると IP アドレスの文字列の配列）。引けなければ失敗する |
| `await fetchFn(url, { redirect: 'manual' })` | 第12章の `fetch` | **Promise**（`await` すると `Response`）。`redirect: 'manual'` なら 3xx をたどらずにそのまま返す |
| `res.status`・`res.headers.get('location')`・`res.headers.get('content-length')` | 第12章 | 状態コードとヘッダ（無ければ `null`） |
| `Buffer.from(await res.arrayBuffer())` | 第3部 第15章 | 本文をバイトで読む（**Promise**）。`.length` がバイト数、`.toString('utf8')` で文字に |
| `new URL(location, 今の URL)` | 第2部 第9章 | 相対の `Location` を解決する |
| `url.protocol`・`url.username`・`url.password`・`url.port`・`url.hostname` | 本文8.1節 | `https:` か、ユーザー名・パスワード・ポートが空か。IPv6 の `hostname` は `[::1]` のように角かっこ付きなので、外してから `lookup` に渡す |
| `addresses.find(isBlocked)` | 第11章 | 中の網のアドレスが1つでもあれば、それを返す |

確かめる順番（1回ごと）: `url`（形 → https → ユーザー名・パスワード → ポート）→ `dns` → `blocked` → `fetchFn` で取りに行く → 3xx で `Location` があれば、たどった回数が `maxRedirects` に届いていれば `too_many_redirects`、そうでなければ行き先でまた最初から → `too_large`（`Content-Length` → 読んだバイト数）→ 返す。


[safe-fetch.ts](safe-fetch.ts) に、`safeFetch(input, options)` を書いてください。本文8.1節の `checkOutboundUrl` を広げ、確かめた URL を実際に取りに行きます。テストは、本物の DNS と fetch の代わりに、決めた答えを返す関数を渡します。`BlockList` と `isBlocked` は書いてあります。

- `options.lookup(名前)` で IP アドレスの配列を引く（本文の `lookup(名前, { all: true })` の代わり）。`options.fetchFn` で取りに行く（既定は `fetch`）
- 次のときは、`OutboundError`（クラスは書いてあります）を、その `reason` で投げる

| reason | とき |
| --- | --- |
| `url` | URL の形でない、https でない、ユーザー名・パスワードがある、ポートがある |
| `dns` | 名前を引けない（`lookup` が例外を投げた・空の配列） |
| `blocked` | 引いたアドレスに、1つでも `isBlocked` のものがある |
| `too_many_redirects` | リダイレクトが `options.maxRedirects`（既定 3）回をこえる |
| `too_large` | 応答の `Content-Length` か、読んだ本文のバイト数が `options.maxBytes`（既定 1000000）をこえる |

- `fetchFn` は `redirect: 'manual'` で呼ぶ。3xx で `Location` があれば、`new URL(location, 今の URL)` の行き先を、もう一度確かめてから取りに行く
- 成功なら `{ url: 最後の URL, status, body: 本文の文字列 }`

```sh
$ node --test safe-fetch.test.ts
```

例（`lookup` は、`example.test` → `['93.184.215.14']`、`inner.test` → `['10.0.0.5']`、`mixed.test` → `['93.184.215.14', '127.0.0.1']` を返す偽物）:

| 呼び方・偽の応答 | 結果 |
| --- | --- |
| `https://example.test/a` → 200 `hello` | `{ url: 'https://example.test/a', status: 200, body: 'hello' }` |
| `http://example.test/`・`https://u:p@example.test/`・`https://example.test:8443/`・`not a url` | `OutboundError`（`reason: 'url'`） |
| `https://unknown.test/`（`lookup` が投げる・`[]`） | `reason: 'dns'` |
| `https://inner.test/`・`https://mixed.test/`・`https://127.0.0.1/` | `reason: 'blocked'`（`fetchFn` は呼ばれない） |
| `https://example.test/a` → 302 `Location: /b` → 200 | `url` は `https://example.test/b` |
| 302 `Location: https://inner.test/` | `reason: 'blocked'`（行き先も確かめる） |
| 302 が 4 回続く（`maxRedirects` 3） | `reason: 'too_many_redirects'` |
| `Content-Length: 2000000`・本文が 1000001 バイト | `reason: 'too_large'` |

- 書く前は、8 個のうち 7 個のテストが失敗します（「型: tsc のエラーが無い」だけは最初から通ります）。全部通ると `ℹ pass 8` と出ます。

ヒント1（使うもの）: 本文8.1節の関数の表と「確かめること」の表、`fetch(url, { redirect: 'manual' })`、`new URL(location, 今の URL)`（相対の URL を解決する。第2部 第9章）、`res.headers.get(名前)`、`Buffer.from(await res.arrayBuffer()).length`（文字の数ではなくバイト数）。

ヒント2（手順）:

1. `new URL(input)` が投げたら `url`。
2. 「確かめる」関数 `check(url, lookup)` を作る: https か・ユーザー名とパスワードが無いか・ポートが無いか（`url`）→ `lookup(url.hostname)`、投げたか空なら `dns` → `find(isBlocked)` があれば `blocked`。IPv6 の `[::1]` は `hostname` が `[::1]` なので、`[` `]` を除いてから引く。
3. `for (let hops = 0; ; hops++)` のループで、`check` → `fetchFn(url.href, { redirect: 'manual' })`。
4. 3xx で `Location` があれば、`hops >= maxRedirects` なら `too_many_redirects`、そうでなければ URL を替えて `continue`。
5. `Content-Length` が `maxBytes` をこえれば `too_large`。本文を読んで、バイト数がこえても `too_large`。
6. `{ url: url.href, status, body: bytes.toString('utf8') }` を返す。

ヒント3（骨組み）:

```ts
for (let hops = 0; ; hops++) {
  await check(url, lookup);
  const res = await fetchFn(url.href, { redirect: 'manual', signal: AbortSignal.timeout(5000) });
  const location = res.headers.get('location');
  if (res.status >= 300 && res.status < 400 && location !== null) {
    if (/* ? */) throw new OutboundError('too_many_redirects', 'リダイレクトが多すぎます');
    url = /* ? */;
    continue;
  }
  const length = Number(res.headers.get('content-length') ?? '0');
  if (length > maxBytes) throw new OutboundError('too_large', '大きすぎます');
  const bytes = Buffer.from(await res.arrayBuffer());
  if (/* ? */) throw new OutboundError('too_large', '大きすぎます');
  return { url: url.href, status: res.status, body: bytes.toString('utf8') };
}
```

### 問題7 エラーを受け取るミドルウェア

**目的**: エラーを受け取るミドルウェアを作ります。利用者には中身を見せず、ログには秘密を隠して書き、`errorId` で2つを結びます。

**作るもの**: [error-handler.ts](error-handler.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `redact(text: string): string` | 関数 | URL の中のパスワードと、`Bearer` の後のトークンを `***` にした文字を返す | する |
| `clientErrorStatus(err: unknown): number \| undefined` | 関数 | 利用者に見せてよい 4xx のエラーなら、その状態コードを返す | しない |
| `createErrorHandler(options: ErrorHandlerOptions)` | 関数 | エラーを problem+json にして返すミドルウェアを返す（5xx はログに書き、`errorId` を付ける） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `redact(text)` は文字を返します（Promise ではない）。`createErrorHandler(options)` は、引数が4つ `(err, req, res, next)` のミドルウェアを返します（Promise ではない）。`options.log(entry)` も Promise ではありません（呼ぶだけ）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `text.replace(/(…)…/g, '$1***')` | 第11章 10節 | 合った所を置き換える。`$1` は1つ目の `( )` に合った文字。例: `/(\/\/[^:/@\s]+:)[^@\s]+@/g` は `//ユーザー名:` を残してパスワードを消す。`/(Bearer\s+)[^\s"']+/gi` は `Bearer ` の後を消す |
| `typeof err === 'object' && err !== null && 'status' in err` | 第36章 3節 | `unknown` の `err` から `status` を読むための絞り込み |
| `err instanceof Error ? (err.stack ?? err.message) : String(err)` | 第11章 | ログに書く文（`stack` は「Error: メッセージ」と呼ばれた場所の行） |
| `req.method`・`req.path` | 第5部 第23章 | メソッドと、クエリを除いたパス |


[error-handler.ts](error-handler.ts) に、2つを書いてください。本文10.1節の `errors.ts` を広げたものです。

`redact(text)`: 秘密を `***` にします。

- URL の中のパスワード: `postgres://app:dev-only-password@127.0.0.1` → `postgres://app:***@127.0.0.1`
- `Bearer` の後のトークン: `Bearer eyJhbGciOi.abc.def` → `Bearer ***`

`createErrorHandler({ isProduction, log, newId })` は、エラーを受け取るミドルウェア（引数が4つ）を返します。

| エラー | 応答 | `log` を呼ぶか |
| --- | --- | --- |
| 応答を送り始めた後（`res.headersSent`） | 自分では応答せず `next(err)` | 呼ばない |
| `status`（か `statusCode`）が 400〜499 の数で、`expose` が `false` でない | その status。`{ title: err.message, status }` | 呼ばない |
| それ以外 | 500。`{ title: 'サーバの中でエラーが起きました', status: 500, errorId }`。`isProduction` が `false` なら、`detail: redact(メッセージ)` も足す | `{ errorId, method, path, detail: redact(stack) }` で呼ぶ |

- 応答の `Content-Type` は `application/problem+json`（`res.type('application/problem+json').json(…)`）
- `errorId` は `newId()`（既定は `randomUUID`）で作る
- Error でない値（文字列など）が投げられても、`String(err)` で同じように扱う

```sh
$ node --test error-handler.test.ts
```

| 投げたもの | `isProduction` | 応答 | `log` |
| --- | --- | --- | --- |
| `new Error('postgres://app:dev-only-password@127.0.0.1 につなげません')` | `true` | 500 `{"title":"サーバの中でエラーが起きました","status":500,"errorId":"（newId の値）"}` | `{ errorId, method: 'GET', path: '/boom', detail: 'Error: postgres://app:***@127.0.0.1 につなげません\n    at …' }` |
| 同じ | `false` | 上に `"detail":"postgres://app:***@127.0.0.1 につなげません"` が足される | 同じ |
| `'文字列'`（Error でない） | `false` | 500、`"detail":"文字列"` | `detail: '文字列'` |
| 壊れた JSON（`express.json()` の `status: 400`・`expose: true`） | どちらでも | 400 `{"title":"（JSON のエラーの文）","status":400}` | 呼ばない |
| 応答を送り始めた後のエラー | どちらでも | 自分では応答しない（`next(err)`） | 呼ばない |

`redact('Authorization: Bearer eyJhbGciOi.abc.def')` → `'Authorization: Bearer ***'`。

- 書く前は、6 個のうち 4 個のテストが失敗します（ヘッダを送った後のテストと「型: tsc のエラーが無い」は最初から通ります）。全部通ると `ℹ pass 6` と出ます。

ヒント1（使うもの）: 本文10.1節の `redact` とエラーのミドルウェアの表、正規表現の `replace` と `$1`・フラグ `g` `i`（第3部 第11章 10節）、`res.headersSent`、`'status' in err` で `unknown` を絞り込む書き方（第7部 第36章 3節）。

ヒント2（手順）:

1. `redact` は、本文の `replace` に、`/(Bearer\s+)[^\s"']+/gi` を `'$1***'` にする `replace` をつなげる。
2. 「見せてよい 4xx の status」を返す関数を作る: オブジェクトでなければ `undefined` → `status`（無ければ `statusCode`）が 400〜499 の数でなければ `undefined` → `expose === false` なら `undefined` → status。
3. ミドルウェアの最初で `res.headersSent` なら `return next(err)`。
4. 見せてよい 4xx なら、その status と `{ title: err.message, status }` を返す。
5. それ以外は `newId()` で `errorId` を作り、`log` を呼び、500 を返す。開発なら `detail` を足す。

ヒント3（骨組み）:

```ts
function clientErrorStatus(err: unknown): number | undefined {
  if (typeof err !== 'object' || err === null) return undefined;
  const status = 'status' in err ? err.status : 'statusCode' in err ? err.statusCode : undefined;
  if (typeof status !== 'number' || /* ? */) return undefined;
  if (/* ? expose が false */) return undefined;
  return status;
}

return (err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) return next(err);
  const status = clientErrorStatus(err);
  if (status !== undefined) {
    const title = err instanceof Error ? err.message : 'リクエストが正しくありません';
    return res.status(status).type('application/problem+json').json({ title, status });
  }
  const errorId = newId();
  const raw = err instanceof Error ? (err.stack ?? err.message) : String(err);
  log({ errorId, method: req.method, path: req.path, detail: /* ? */ });
  const body: Record<string, unknown> = { title: 'サーバの中でエラーが起きました', status: 500, errorId };
  if (/* ? */) body.detail = redact(err instanceof Error ? err.message : String(err));
  res.status(500).type('application/problem+json').json(body);
};
```

---

## 発展

### 問題8 `npm audit --json` を読むコマンド

**目的**: `npm audit --json` の結果を読み、決めた重さ以上の勧告があれば終了コード 1 にするコマンドを作ります。CI で毎回動かせます。

**作るもの**: [audit-gate.ts](audit-gate.ts) に、次の7個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `SeveritySchema` | Zod のスキーマ | 重さ（`info`〜`critical`）のスキーマ | しない |
| `Advisory` | Zod のスキーマ | 勧告の1つの形のスキーマ | しない |
| `Report` | Zod のスキーマ | `npm audit --json` の結果の形のスキーマ | しない |
| `rank(s: Severity)` | 関数 | 重さの順番（`info` が 0）を返す | しない |
| `summarize(report: unknown): { counts: Counts; findings: Finding[] }` | 関数 | 数（`counts`）と、勧告の一覧（`findings`）を返す | する |
| `exceeds(counts: Counts, level: Severity): boolean` | 関数 | `level` 以上の重さの勧告が1つでもあれば `true` | する |
| `readStdin(): Promise<string>` | 関数 | 標準入力を最後まで読んで文字にする（コマンドとして動かすとき） | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `summarize(report)` は Promise ではありません（形が違えば Zod のエラーを**投げる**。`Report.parse(report)`）。`exceeds(…)` は `true` か `false`。`readStdin()` は **Promise**（`await` すると標準入力の全部の文字）。コマンドの部分は `if (import.meta.main) { … }` の中に書き、トップレベルで `await readStdin()` します。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `for await (const chunk of process.stdin) chunks.push(Buffer.from(chunk))`・`Buffer.concat(chunks).toString('utf8')` | 第3部 第16章 4節 | 標準入力を最後まで読む |
| `parseArgs({ options: { level: { type: 'string', default: 'high' } } })` | 第3部 第16章 | `values.level` に `--level` の値 |
| `JSON.parse(text)` | 第11章 | JSON でなければ投げる（`try` / `catch` で受けて終了コード 2） |
| `process.exitCode = 1` | 第3部 第16章 | 終わったときの終了コード（`process.exit()` は使わない） |
| `console.error('エラー:', 理由)` | 第3部 第16章 | 標準エラー出力に書く |
| `SEVERITIES.indexOf(s)`・`SEVERITIES.slice(i)`・`.some(…)` | 第11章 | 重さの順番と、「その重さ以上」 |
| `findings.sort((a, b) => rank(b.severity) - rank(a.severity) \|\| (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))` | 第11章 | 重い順、同じなら名前の順 |
| `'moderate'.padEnd(8)` | 文字列のメソッド | 8 文字になるまで後ろに空白を足す（出力の1列目をそろえる） |

1行の形（模範解答の出力と同じにする）: `` `${重さ.padEnd(8)} ${名前}${直接なら '（直接の依存）'}  → ${直し方}` ``。勧告の行は空白 9 個の後に `` `${題名} ${URL}` ``。最後の行は `` `合計 ${total} 件（moderate 8、high 1）。基準: ${level} 以上` ``（0 件の重さは書かない。1件も無ければかっこごと書かない）。`exceeds` なら `基準をこえています` も出して終了コード 1。


[audit-gate.ts](audit-gate.ts) に、`npm audit --json` の結果を読んで、決めた重さ以上の勧告があれば終了コード 1 にするコマンドを作ってください（直す前は 5 個のテストが失敗します）。

`summarize(report)`:

- 本文9.1節の JSON の形を Zod で確かめる（`auditReportVersion` が `2`、`vulnerabilities` の値に `name`・`severity`・`isDirect`・`via`・`fixAvailable`、`metadata.vulnerabilities` に重さごとの数と `total`）。形が違えば例外
- `{ counts: metadata.vulnerabilities, findings }` を返す。`findings` は `vulnerabilities` の値1つにつき1つで、重い順（`critical` → `info`）、同じ重さなら `name` の順

| `Finding` の項目 | 値 |
| --- | --- |
| `name`・`severity`・`isDirect` | そのまま |
| `advisories` | `via` のうちオブジェクトのものの `{ title, url }` |
| `via` | `via` のうち文字列のもの |
| `fix` | `fixAvailable` が `false` なら `'直す版なし'`、`true` なら `'npm audit fix'`、オブジェクトなら `'名前@版'`（`isSemVerMajor` が `true` なら、後ろに `'（メジャー版の更新）'`） |

`exceeds(counts, level)`: `level` 以上の重さの数が、1つでも 0 より大きければ `true`。

コマンドとして動かしたとき（`import.meta.main`）:

- `--level`（既定 `high`）を `parseArgs` で読む（第3部 第16章）。重さの名前でなければ、終了コード 2
- 標準入力をすべて読んで JSON にする（第3部 第16章の `for await (const chunk of process.stdin)`）。JSON でない・形が違うなら、標準エラー出力に理由を書いて終了コード 2
- 1行に1つずつ、`重さ 名前 … 直し方` を出し、勧告があれば次の行に題名と URL。最後の行に `合計 N 件…`
- `exceeds` なら終了コード 1、そうでなければ 0（`process.exitCode` を使う）

```sh
$ node --test audit-gate.test.ts
$ node audit-gate.ts --level moderate < audit-part10.json; echo $?
```

最後の行の `echo $?` は、直前のコマンドの終了コードを表示します（第1部 第1章）。動いたら、`~/dev/part10` で `npm audit --json | node ch55-web-security/exercises/audit-gate.ts` と、今の結果でも試してください。

`audit-part10.json` で動かした結果（模範解答）:

```sh
$ node audit-gate.ts --level moderate < audit-part10.json; echo $?
moderate @typescript-eslint/eslint-plugin  → typescript-eslint@8.73.0
moderate @typescript-eslint/parser  → typescript-eslint@8.73.0
moderate @typescript-eslint/type-utils  → typescript-eslint@8.73.0
moderate @typescript-eslint/typescript-estree  → typescript-eslint@8.73.0
moderate @typescript-eslint/utils  → typescript-eslint@8.73.0
moderate eslint（直接の依存）  → eslint@10.15.0
moderate minimatch  → typescript-eslint@8.73.0
         minimatch has potential denial of service via globparts amplification https://github.com/advisories/GHSA-g3hv-75wg-m249
moderate typescript-eslint（直接の依存）  → typescript-eslint@8.73.0
合計 8 件（moderate 8）。基準: moderate 以上
基準をこえています
1
```

| 打ち方 | 終了コード |
| --- | --- |
| `--level moderate < audit-part10.json` | 1（moderate が 8 件） |
| `< audit-part10.json`（既定の `high`） | 0（high・critical は 0 件） |
| `--level urgent` | 2（重さの名前でない） |
| `echo 'not json' \| node audit-gate.ts` | 2（標準エラー出力に理由） |

1行の書き方（`（直接の依存）` の印・空白の数）は自由です。テストが確かめるのは、`summarize`・`exceeds` の戻り値と、終了コードと、出力に名前・合計が入っていることです。

- 書く前は、7 個のうち 5 個のテストが失敗します（`exceeds` の一部と「型: tsc のエラーが無い」は最初から通ります）。全部通ると `ℹ pass 7` と出ます。

ヒント1（使うもの）: 本文9.1節の JSON の形と項目の表、Zod の `z.literal`・`z.record(z.string(), …)`・`z.union`・`z.looseObject`・`z.enum`（第7部 第38章）、`Object.values`、`filter`・`map`・`sort`、`indexOf`、`parseArgs`・`for await (const chunk of process.stdin)`・`process.exitCode`（第3部 第16章）、`import.meta.main`。

ヒント2（手順）:

1. `SEVERITIES = ['info', 'low', 'moderate', 'high', 'critical'] as const` を作り、`rank = (s) => SEVERITIES.indexOf(s)` で重さを数にする。
2. JSON の形のスキーマ `Report` を書く。`via` の要素は `z.union([z.string(), z.looseObject({ title: z.string(), url: z.string() })])`、`fixAvailable` は `z.union([z.boolean(), z.looseObject({ name, version, isSemVerMajor })])`。
3. `summarize` は `Report.parse` → `Object.values(r.vulnerabilities).map(…)` で `Finding` を作る → `rank` の大きい順、同じなら `name` の順に `sort`。
4. `exceeds` は `SEVERITIES.slice(rank(level))` の中に、数が 0 より大きいものがあるか（`some`）。
5. `if (import.meta.main) { … }` の中で、`parseArgs` → 標準入力を全部読む → `JSON.parse` → `summarize` → 出力 → `exceeds` なら `process.exitCode = 1`。途中の失敗は `catch` で `console.error` して `process.exitCode = 2`。

ヒント3（骨組み）:

```ts
export function summarize(report: unknown): { counts: Counts; findings: Finding[] } {
  const r = Report.parse(report);
  const findings = Object.values(r.vulnerabilities).map((v): Finding => {
    const fa = v.fixAvailable;
    const fix = fa === false ? '直す版なし' : fa === true ? 'npm audit fix' : `${fa.name}@${fa.version}${/* ? */}`;
    return {
      name: v.name, severity: v.severity, isDirect: v.isDirect,
      advisories: v.via.filter((x) => typeof x !== 'string').map((x) => ({ title: x.title, url: x.url })),
      via: /* ? */,
      fix,
    };
  });
  findings.sort((a, b) => rank(b.severity) - rank(a.severity) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  return { counts: r.metadata.vulnerabilities, findings };
}

export function exceeds(counts: Counts, level: Severity): boolean {
  return SEVERITIES.slice(rank(level)).some((s) => /* ? */);
}
```

