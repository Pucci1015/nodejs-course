# 第63章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part12/ch63-file-storage/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | オブジェクトのキーを決める | [object-key.ts](object-key.ts)、[object-key.test.ts](object-key.test.ts) | 5.1 |
| 2 | 基本 | ダウンロードの名前（`Content-Disposition`） | [content-disposition.ts](content-disposition.ts)、[content-disposition.test.ts](content-disposition.test.ts) | 6.1 |
| 3 | 基本 | 先頭のバイトで種類を決める（WebP・PDF も） | [sniff-file.ts](sniff-file.ts)、[sniff-file.test.ts](sniff-file.test.ts) | 5.2・6.3 |
| 4 | 基本 | 考えて答える（調べる問題） | [predict.md](predict.md) | 1〜8 |
| 5 | 応用 | 署名付き URL を作る関数 | [presign.ts](presign.ts)、[presign.test.ts](presign.test.ts) | 4.2 |
| 6 | 応用 | `BlobStore` のメモリの偽物 | [memory-blob-store.ts](memory-blob-store.ts)、[memory-blob-store.test.ts](memory-blob-store.test.ts) | 7 |
| 7 | 応用 | 受け取って置き、中継して返すルーター | [upload-router.ts](upload-router.ts)、[upload-router.test.ts](upload-router.test.ts) | 5・6 |
| 8 | 発展 | 孤児を掃除する | [sweep-orphans.ts](sweep-orphans.ts)、[sweep-orphans.test.ts](sweep-orphans.test.ts) | 7.1・8 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

問題4以外は、ファイルを書いて、`node --test ○○.test.ts` ですべてのテストが通れば完成です。書く前に失敗するテストの数は、それぞれの問題に書いてあります。模範解答で試すには、`MODULE=../solutions/○○.ts` を付けます（例: `MODULE=../solutions/object-key.ts node --test object-key.test.ts`）。

- 問題5・8のテストは、mini-s3 をテストの中で空いているポートに起動します。`npm run s3` は要りません。
- [typecheck.ts](typecheck.ts) は、テストの部品です。書き換えなくてかまいません。

---

## 基本

### 問題1 オブジェクトのキーを決める

**目的**: オブジェクトストレージのキーを、利用者の書いた名前を使わずに決めます。

**作るもの**: [object-key.ts](object-key.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `objectKey(input: KeyInput): string` | 関数 | `users/<userId>/<年>/<月>/<id>.<拡張子>` の形のキーを返す（値が正しくなければ投げる） | する |

[object-key.ts](object-key.ts) に、`objectKey({ userId, fileName, id, now })` を書いてください。本文 5.1節の「キーはアプリが決める」を、ユーザーと年月で分けた形にします。

```
users/（userId）/（年 4 けた）/（月 2 けた）/（id）（拡張子）
```

- 年と月は **UTC** で決める（`getUTCFullYear`・`getUTCMonth`。`getUTCMonth` は 0 から数える）
- 拡張子は、`fileName` の最後の `.` から後ろを小文字にしたもの。`.png`・`.jpg`・`.jpeg`・`.gif`・`.webp`・`.pdf` だけを付け、`.jpeg` は `.jpg` にそろえる。ほかの拡張子や、拡張子が無い名前（`README`、`.png` のように `.` が先頭のもの）は、何も付けない
- `fileName` のほかの部分（`../` など）は使わない
- `userId` が 1 以上の整数でなければ、`userId` を含む文で例外
- `id` が UUID の形（`/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/`）でなければ、`id` を含む文で例外

```sh
$ node --test object-key.test.ts       # 書く前は 7 個が失敗
```

例です（`id` は UUID、`now` は `2026-12-31T20:00:00Z`）。

| `userId` | `fileName` | 結果 |
| --- | --- | --- |
| 7 | `ねこ.PNG` | `users/7/2026/12/（id）.png` |
| 7 | `写真.jpeg` | `users/7/2026/12/（id）.jpg`（`.jpeg` は `.jpg` に） |
| 7 | `../../etc/passwd` | `users/7/2026/12/（id）`（拡張子が無い。`../` は使わない） |
| 7 | `.png` | `users/7/2026/12/（id）`（`.` が先頭なので拡張子とみなさない） |
| 7 | `a.exe` | `users/7/2026/12/（id）`（知らない拡張子） |
| 0 | `a.png` | 例外（文に `userId`） |

`now` が日本時間では 2027-01-01 05:00 でも、UTC では 2026-12 なので `2026/12` になります。

ヒント1（使うもの）: `Number.isInteger`、`lastIndexOf('.')`（無ければ -1、先頭なら 0）・`slice`・`toLowerCase`、拡張子の表（`{ '.png': '.png', '.jpeg': '.jpg', … }`）と `Object.hasOwn`（第4部 第19章）、`getUTCFullYear`・`getUTCMonth`、`String(n).padStart(2, '0')`。

ヒント2（手順）:

1. `userId` と `id` を確かめ、違えば例外。
2. 最後の `.` の位置が 1 以上なら、そこから後ろを小文字にして、表で引く。表に無ければ `''`。
3. 年と月（`getUTCMonth() + 1` を2けた）を作る。
4. テンプレート文字列で組み立てる。

ヒント3（骨組み）:

```ts
const EXTENSIONS: Record<string, string> = { '.png': '.png', '.jpg': '.jpg', '.jpeg': '.jpg', '.gif': '.gif', '.webp': '.webp', '.pdf': '.pdf' };

const dot = fileName.lastIndexOf('.');
const raw = dot > 0 ? fileName.slice(dot).toLowerCase() : '';
const ext = Object.hasOwn(EXTENSIONS, raw) ? EXTENSIONS[raw] : '';
const mm = String(now.getUTCMonth() + /* ? */).padStart(2, '0');
return `users/${userId}/${now.getUTCFullYear()}/${mm}/${id}${ext}`;
```

### 問題2 ダウンロードの名前（`Content-Disposition`）

**目的**: ダウンロードの名前（`Content-Disposition`）を、日本語の名前でも壊れないように作ります。

**作るもの**: [content-disposition.ts](content-disposition.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `enc(s: string): string` | 関数 | `encodeURIComponent` が残す `! ' ( ) *` も `%XX` にする（RFC 5987 の決まり） | しない |
| `contentDisposition(fileName: string, options: { inline?: boolean } = {}): string` | 関数 | `attachment`（か `inline`）と、ASCII の `filename` と `filename*` を付けた値を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[content-disposition.ts](content-disposition.ts) に、`contentDisposition(fileName, { inline })` を書いてください（本文 6.1節）。

```
attachment; filename="（ASCII の名前）"; filename*=UTF-8''（%XX にした名前）
```

1. `/` と制御文字（`\x00`〜`\x1f` と `\x7f`。改行など）を `_` にする。結果が空なら `file`
2. `filename` には、1 の結果の、表示できる ASCII（`\x20`〜`\x7e`）以外の文字と、`"`・`\` を `_` にしたもの
3. `filename*` には、1 の結果を、本文 4.2節の `enc`（`encodeURIComponent` に加えて `! ' ( ) *` も `%XX`）にしたもの
4. `inline: true` なら、先頭を `inline` に

```sh
$ node --test content-disposition.test.ts   # 書く前は 7 個が失敗
```

例です。

| `fileName` | 結果 |
| --- | --- |
| `report.pdf` | `attachment; filename="report.pdf"; filename*=UTF-8''report.pdf` |
| `ねこ.png` | `attachment; filename="__.png"; filename*=UTF-8''%E3%81%AD%E3%81%93.png` |
| `a"b.txt` | `attachment; filename="a_b.txt"; filename*=UTF-8''a%22b.txt` |
| `../a.txt` | `attachment; filename=".._a.txt"; filename*=UTF-8''.._a.txt`（`/` は 1 で `_`） |
| `''`（空） | `attachment; filename="file"; filename*=UTF-8''file` |
| `x.png`（`inline: true`） | `inline; filename="x.png"; filename*=UTF-8''x.png` |

ヒント1（使うもの）: 正規表現の文字の範囲（`[\x00-\x1f]`・`[^\x20-\x7e]`。`\xNN` は 16 進の文字の番号）、`replace(…, '_')` と `g`、`||`（空の文字列なら右の値）、本文 4.2節の `enc`（このファイルに写す）。

ヒント2（手順）:

1. `/` と制御文字を `_` にした `cleaned` を作る。空なら `file`。
2. `cleaned` から、表示できる ASCII 以外と `"`・`\` を `_` にした `ascii` を作る。
3. `cleaned` を `enc` したものを `filename*` に入れ、テンプレート文字列で組み立てる。
4. ESLint が `no-control-regex`（正規表現に制御文字を書くと注意する）を出したら、理由のコメントと `// eslint-disable-next-line no-control-regex` を、その行の上に書く（第8部の決まり）。

ヒント3（骨組み）:

```ts
const cleaned = fileName.replace(/[/\x00-\x1f\x7f]/g, '_') || 'file';
const ascii = cleaned.replace(/* ? 表示できない文字か " か \ */, '_');
const type = options.inline === true ? 'inline' : 'attachment';
return `${type}; filename="${ascii}"; filename*=UTF-8''${enc(cleaned)}`;
```

### 問題3 先頭のバイトで種類を決める

**目的**: ファイルの種類を、名前ではなく先頭のバイトで決めます。

**作るもの**: [sniff-file.ts](sniff-file.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `startsAt(data: Buffer, offset: number, bytes: string \| number[]): boolean` | 関数 | `offset` バイト目から `bytes` と同じかを返す | しない |
| `sniffFile(data: Buffer): FileKind \| undefined` | 関数 | `{ type, ext }` を返す（分からなければ `undefined`） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[sniff-file.ts](sniff-file.ts) に、`sniffFile(data)` を書いてください。本文 5.2節の `sniff` を広げて、`{ type, ext }` を返します（知らなければ `undefined`）。

| 種類 | 印 | 返すもの |
| --- | --- | --- |
| PNG | 0 バイト目から `89 50 4E 47 0D 0A 1A 0A` | `{ type: 'image/png', ext: '.png' }` |
| JPEG | 0 バイト目から `FF D8 FF` | `{ type: 'image/jpeg', ext: '.jpg' }` |
| GIF | 0 バイト目から `GIF87a` か `GIF89a` | `{ type: 'image/gif', ext: '.gif' }` |
| WebP | 0 バイト目から `RIFF`、**かつ** 8 バイト目から `WEBP` | `{ type: 'image/webp', ext: '.webp' }` |
| PDF | 0 バイト目から `%PDF-` | `{ type: 'application/pdf', ext: '.pdf' }` |

- データが短すぎるときは、範囲の外を読まずに「当てはまらない」とする
- SVG・HTML・テキストは受け付けない（本文 6.3節）

```sh
$ node --test sniff-file.test.ts       # 書く前は 6 個が失敗
```

ヒント1（使うもの）: `Buffer.from([0x89, 0x50, …])`（数の配列からバイト）、`Buffer.from('GIF89a', 'latin1')`（文字列を「1 文字 = 1 バイト」でバイトに）、`buf.subarray(start, end)` と `equals`（同じバイトの並びか）、`every`。

ヒント2（手順）:

1. 「`data` の `offset` バイト目から `bytes` の並びか」を返す小さな関数 `startsAt(data, offset, bytes)` を作る。`offset + bytes.length > data.length` なら `false`（範囲の外を読まない）。
2. 種類ごとに `{ kind, marks: [[offset, bytes], …] }` の表を作る。GIF は 87a と 89a の2行、WebP は印が2つ。
3. 表の上から、`marks.every(…)` が `true` になった最初のものを返す。無ければ `undefined`。

ヒント3（骨組み）:

```ts
function startsAt(data: Buffer, offset: number, bytes: Buffer): boolean {
  return offset + bytes.length <= data.length && data.subarray(offset, offset + bytes.length).equals(/* ? */);
}

const KINDS: { kind: FileKind; marks: [number, Buffer][] }[] = [
  { kind: { type: 'image/png', ext: '.png' }, marks: [[0, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])]] },
  { kind: { type: 'image/webp', ext: '.webp' }, marks: [[0, Buffer.from('RIFF', 'latin1')], [/* ? */, Buffer.from('WEBP', 'latin1')]] },
  /* ? JPEG・GIF（2行）・PDF */
];
```

### 問題4 考えて答える

**目的**: ファイルの保存の考え方を、言葉で説明します。

**作るもの**: predict.md の6つの答え

[predict.md](predict.md) の6つの問いに答えてください。

---

## 応用

### 問題5 署名付き URL を作る関数

**目的**: 署名付き URL（SigV4）を、値を引数で受け取って作ります。

**作るもの**: [presign.ts](presign.ts) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `sha256(s: string)` | 関数 | SHA-256 の16進数の文字を返す | しない |
| `hmac(k: string \| Buffer, s: string)` | 関数 | HMAC-SHA256 の `Buffer` を返す（鍵を何段も作るので、まとめる） | しない |
| `enc(s: string)` | 関数 | RFC 3986 の形で符号にする（問題2の `enc` と同じ） | しない |
| `presignGetUrl(input: PresignInput): string` | 関数 | 署名付きの GET の URL を返す（`expiresIn` が 1〜604800 の整数でなければ投げる） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `presignGetUrl(input)` は URL の文字列を返します（**Promise ではない**。鍵を作って署名するだけで、どこにも頼まない）。`expiresIn` が正しくなければ投げます。

**使うもの（思い出す）**（本文4.2節の `sign-by-hand.ts`）: `createHash('sha256').update(s).digest('hex')`、`createHmac('sha256', 鍵).update(s).digest()`（`Buffer`。次の段の鍵に使う）、`now.toISOString()` から `YYYYMMDDTHHMMSSZ` を作る（`-`・`:`・小数を取る）。


[presign.ts](presign.ts) に、`presignGetUrl(input)` を書いてください。本文 4.2節の `sign-by-hand.ts` を、値を引数で受け取る関数にし、2つを足します。

- `expiresIn` が 1〜604800 の整数でなければ、`expiresIn` を含む文で例外
- `downloadName` があれば、クエリに `response-content-disposition` = `attachment; filename*=UTF-8''（enc した名前）` を足す。これも署名に含める
- クエリは、名前と値を `enc` で `%XX` にしてから、名前の順に並べる（`response-…` は、`X-Amz-…` より後ろに並ぶ）
- 時刻は `now` を使う（`new Date()` を中で呼ばない）

```sh
$ node --test presign.test.ts          # 書く前は 8 個が失敗
```

テストは、mini-s3 を起動して、作った URL で本当に取り出せるか、期限切れ・書き換え・シークレットの違いで 403 になるかを確かめます。

ヒント1（使うもの）: 本文 4.2節の `sign-by-hand.ts`（`enc`・`sha256`・`hmac` の3つの小さな関数は、このファイルに写す。正規のリクエスト・署名する文字列・「その日だけの鍵」）、`new Map` と `set`（クエリを名前と値の組で持つ）、`sort`（名前の順）。

ヒント2（手順）:

1. `expiresIn` を確かめる（`Number.isInteger` と範囲）。
2. `now` から `X-Amz-Date`（`20261118T141714Z` の形）と日付（先頭の8文字）を作る。
3. 5つの `X-Amz-…` を `Map` に入れ、`downloadName` があれば `response-content-disposition` も入れる。
4. 全部の名前と値を `enc` してから、名前の順に並べ、`名前=値` を `&` でつなぐ。これが署名にも URL にも使うクエリ。
5. 本文と同じ順で、正規のリクエスト → 署名する文字列 → 鍵 → 署名を計算し、URL の最後に `&X-Amz-Signature=…` を付ける。

ヒント3（骨組み）:

```ts
const query = new Map([
  ['X-Amz-Algorithm', 'AWS4-HMAC-SHA256'],
  ['X-Amz-Credential', `${accessKeyId}/${scope}`],
  ['X-Amz-Date', amzDate],
  ['X-Amz-Expires', String(expiresIn)],
  ['X-Amz-SignedHeaders', 'host'],
]);
if (input.downloadName !== undefined) {
  query.set('response-content-disposition', /* ? */);
}
const canonicalQuery = [...query]
  .map(([k, v]) => [enc(k), enc(v)] as const)
  .sort(([a], [b]) => (a < b ? -1 : 1))
  .map(([k, v]) => `${k}=${v}`)
  .join('&');
```

大文字の `X` は小文字の `r` より前に並ぶ（文字の番号で比べる）ので、`response-…` は後ろになります。

### 問題6 `BlobStore` のメモリの偽物

**目的**: `BlobStore` の約束どおりの、メモリの偽物を作ります。テストで本物の S3 の代わりに使えます。

**作るもの**: [memory-blob-store.ts](memory-blob-store.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createMemoryBlobStore(): BlobStore` | 関数 | `put`・`get`・`head`・`delete`・`list` を持つ `BlobStore` を返す（返すバイトは写す） | する |

**関数の形**: `BlobStore` の5つのメソッドは、本物（S3）に合わせて、**どれも Promise** を返します（[../samples/blob-store.ts](../samples/blob-store.ts) の型。メモリの偽物でも `async put(…) { … }` と書く）。

| メソッド | `await` すると |
| --- | --- |
| `put(key, body, contentType)` | `undefined`（同じキーなら上書き） |
| `get(key)` | `{ body, contentType }` か、無ければ `undefined` |
| `head(key)` | `{ size, contentType }` か `undefined` |
| `delete(key)` | `undefined`（無くても失敗にしない） |
| `list(prefix)` | `prefix` で始まるものの `{ key, size }` の配列（キーの順。`toSorted` か `sort`） |

`put` で受け取った `Buffer` も、`get` で返す `Buffer` も、`Buffer.from(body)` で写します（後で呼び出した側が中身を書き換えても、覚えたものが変わらないように）。


[memory-blob-store.ts](memory-blob-store.ts) に、`createMemoryBlobStore()` を書いてください。本文 7節の `BlobStore` を、`Map` で作ります。テストは、本文の契約テスト（[../samples/blob-contract.ts](../samples/blob-contract.ts)）をそのまま当てます。

```sh
$ node --test memory-blob-store.test.ts   # 書く前は 7 個が失敗
```

ヒント1（使うもの）: 本文 7.1節の `BlobStore` の形（`put`・`get`・`head`・`delete`・`list`）、`Map`、`Buffer.from(buf)`（写しを作る）、`[...map]`・`filter`・`map`・`sort`。

ヒント2（手順）:

1. `Map<string, { body: Buffer; contentType: string }>` を1つ作る。
2. `put` は写しを入れる。`get` は写しを返す（無ければ `undefined`）。`head` は大きさと種類だけ。
3. `delete` は `Map` から消すだけ（無くても失敗しない）。
4. `list(prefix)` は、`prefix` で始まるものを `{ key, size }` にして、キーの順に並べる。
5. 契約テストの最後の1つ（書き換えても変わらない）が通らなければ、写しを作り忘れている所がある。

ヒント3（骨組み）:

```ts
export function createMemoryBlobStore(): BlobStore {
  const blobs = new Map<string, { body: Buffer; contentType: string }>();
  return {
    async put(key, body, contentType) {
      blobs.set(key, { body: /* ? 写し */, contentType });
    },
    async get(key) {
      const b = blobs.get(key);
      return b === undefined ? undefined : { body: Buffer.from(b.body), contentType: b.contentType };
    },
    /* ? head・delete・list */
  };
}
```

### 問題7 受け取って置き、中継して返すルーター

**目的**: ファイルを受け取って置き、中継して返すルーターを作ります。中身で種類を決め、大きすぎるものは断ります。

**作るもの**: [upload-router.ts](upload-router.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createUploadRouter(options: UploadRouterOptions): Router` | 関数 | アップロード・ダウンロード・削除のルートを持つ `Router` を返す | する |
| `keyOf(id: string)` | 関数 | `createUploadRouter` の中で、id からストレージのキー（`files/<id>`）を作る | しない（関数の中に書く） |
| `onError` | 関数 | `createUploadRouter` の中で作る、大きすぎるボディ（`entity.too.large`）を 413 にするエラーのミドルウェア | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `createUploadRouter(options)` は `Router` を返します（Promise ではない）。ルートの関数は `async (req, res) => { … }` にして、`store` のメソッド（どれも **Promise**。問題6の表）を `await` します。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `express.raw({ type: () => true, limit: maxBytes })` | 本文5.2節 | どんな種類のボディもバイトのまま `req.body`（`Buffer`）に読む。大きすぎると、`type` が `'entity.too.large'` のエラーで次のエラーのミドルウェアへ |
| `Buffer.isBuffer(req.body)`・`req.body.length` | 第3部 第15章 | 読めたか・バイト数（空なら 0） |
| `sniff(buffer)` | `../samples/sniff.ts`（本文5.2節） | `'image/png'` などか、知らない種類なら `undefined`（Promise ではない） |
| `res.status(201).location(パス).json(値)` | 第5部 第23章 | `Location` ヘッダつきの応答 |
| `res.set({ 名前: 値, … }).send(buffer)` | 第5部 第23章 | ヘッダを付けてバイトを返す |
| `router.use(onError)` | 第5部 第24章 | 引数が4つの `(err, req, res, next)`。`err.type === 'entity.too.large'` なら 413、ほかは `next(err)` |


[upload-router.ts](upload-router.ts) に、`createUploadRouter({ store, maxBytes, newId })` を書いてください。本文 5.2節の `upload-server.ts` を、`BlobStore` を使う Express のルーターにし、取り出しを「署名付き URL へ送る」から「アプリが中継する」に変えたものです。

| 頼み | 応答 |
| --- | --- |
| `POST /files?name=名前`（ボディがファイル） | 201、`Location: /files/（id）`、JSON `{ id, name, type, size }`。キー `files/（id）` に、中身で決めた種類で置く。`name` が無ければ `file` |
| 同じで、空 | 400 JSON `{ error }` |
| 同じで、PNG・JPEG・GIF でない（本文の `sniff` で） | 415 JSON `{ error }` |
| 同じで、`maxBytes` を超える | 413 JSON `{ error }` |
| `GET /files/:id` | 200 で中身。`Content-Type`（置いた種類）、`Content-Disposition: attachment; filename*=UTF-8''（encodeURIComponent した名前）`、`X-Content-Type-Options: nosniff`、`Cache-Control: private, no-cache` |
| `DELETE /files/:id` | 204。ストレージからも消す |
| 知らない ID | 404 JSON `{ error }` |

- `id` は `newId()` で作る（テストは `id-1`・`id-2`…を渡す）
- ファイルの情報（名前・種類・大きさ）は、ルーターの中の `Map` に持つ

```sh
$ node --test upload-router.test.ts    # 書く前は 9 個が失敗（8 個のテストと、準備の before）
```

ヒント1（使うもの）: 本文 5.2節の `upload-server.ts`（`express.raw({ type: () => true, limit })`・`sniff`・`onError`）、`Buffer.isBuffer`、`res.status(201).location(…).json(…)`、`res.set({ … })`・`res.send(buffer)`、`router.use((err, req, res, next) => …)`（エラーのミドルウェア）。

ヒント2（手順）:

1. `files`（`Map<id, { id, name, type, size }>`）と `express.Router()` を作る。
2. `POST /files`: 空なら 400、`sniff` が `undefined` なら 415、そうでなければ `newId()` でキーを決めて `store.put`、情報を `files` に入れて 201。
3. `GET /files/:id`: `files` に無いか、`store.get` が `undefined` なら 404。あれば4つのヘッダを付けて中身を返す。
4. `DELETE /files/:id`: 無ければ 404。あれば `store.delete` と `files.delete` で 204。
5. 最後に `router.use` でエラーのミドルウェアを付け、`err.type === 'entity.too.large'` なら 413、ほかは `next(err)`。

ヒント3（骨組み）:

```ts
router.get('/files/:id', async (req, res) => {
  const info = files.get(req.params.id);
  const blob = info && (await store.get(`files/${info.id}`));
  if (info === undefined || blob === undefined) {
    res.status(404).json({ error: 'ありません' });
    return;
  }
  res.set({
    'Content-Type': info.type,
    'Content-Disposition': `attachment; filename*=UTF-8''${/* ? */}`,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': /* ? */,
  });
  res.send(blob.body);
});
```

`Cache-Control: private` は「ブラウザだけが覚えてよい（CDN など共有のキャッシュは覚えない）」の意味です（第65章で詳しく扱います）。

---

## 発展

### 問題8 孤児を掃除する

**目的**: データベースの記録が無いのにストレージに残っているファイル（孤児）を、ページごとに一覧して消します。

**作るもの**: [sweep-orphans.ts](sweep-orphans.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `sweepOrphans(options: SweepOptions): Promise<SweepResult>` | 関数 | 消した数と調べた数（`{ deleted, scanned }`）を返す | する |

[sweep-orphans.ts](sweep-orphans.ts) に、`sweepOrphans(options)` を書いてください（本文 8節）。S3 の一覧（`ListObjectsV2Command`）を、続きも含めて全部見て、データベースが知らないオブジェクトを消します。

- `prefix` で始まるものだけを見る。`pageSize` があれば `MaxKeys` に渡す。続きは本文 7.1節と同じく `ContinuationToken` で頼む
- 見たものごとに `scanned` を 1 増やす
- `now − LastModified` が `graceMs` より小さいもの（置いたばかり）は、消さない
- `isReferenced(key)` が `true` なら消さない。`isReferenced` が例外を投げたら、そこで止めて、例外をそのまま外へ出す（消していないものは、消さないまま）
- `dryRun` が `false` なら `DeleteObjectCommand` で消す。どちらでも、消す（はずの）キーを `deleted` に見つけた順に入れる
- `{ deleted, scanned }` を返す

```sh
$ node --test sweep-orphans.test.ts    # 書く前は 6 個が失敗
```

`graceMs` が 1 時間、`now` が置いてから 2 時間後のときの例です。

| キー | `isReferenced` | 置いてから | 結果 |
| --- | --- | --- | --- |
| `files/a` | `true` | 2 時間 | 消さない（データベースが知っている） |
| `files/b` | `false` | 2 時間 | 消す（`deleted` に入る） |
| `files/c` | `false` | 10 分（`now` の 10 分前に置いた） | 消さない（置いたばかり） |
| `other/d` | （呼ばれない） | 2 時間 | 見ない（`prefix` が違う。`scanned` にも数えない） |

ヒント1（使うもの）: 本文 7.1節の `createS3BlobStore` の `list`（`do … while` と `ContinuationToken`・`IsTruncated`・`NextContinuationToken`）、`ListObjectsV2Command`（`Prefix`・`MaxKeys`）と `DeleteObjectCommand`、`Date` の `getTime()`。

ヒント2（手順）:

1. `deleted`・`scanned`・`token` を用意し、`do … while (token !== undefined)` で一覧を頼む。
2. 1ページの `Contents ?? []` を順に見て、`scanned` を足す。
3. 置いてからの時間（`now.getTime() - LastModified.getTime()`）が `graceMs` より小さければ飛ばす。
4. `await isReferenced(key)` が `true` なら飛ばす（例外は `try` で受けずに、そのまま外へ出す）。
5. `dryRun` でなければ消し、どちらでも `deleted` に入れる。
6. 続きがあれば `token` を次のものに、無ければ `undefined` にする。

ヒント3（骨組み）:

```ts
do {
  const page = await s3.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix, ContinuationToken: token, MaxKeys: pageSize }));
  for (const o of page.Contents ?? []) {
    if (o.Key === undefined) continue;
    scanned += 1;
    const age = now.getTime() - (o.LastModified?.getTime() ?? now.getTime());
    if (age < graceMs) continue;
    if (await isReferenced(o.Key)) continue;
    if (/* ? */) await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: o.Key }));
    deleted.push(o.Key);
  }
  token = page.IsTruncated ? /* ? */ : undefined;
} while (token !== undefined);
```

