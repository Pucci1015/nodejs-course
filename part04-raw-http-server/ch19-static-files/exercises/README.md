# 第19章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part04/ch19-static-files/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part04/ch19-static-files/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 | ポート |
| --- | --- | --- | --- | --- | --- |
| 1 | 基本 | ファイルの名前から Content-Type を決める | [content-type.mjs](content-type.mjs)、[content-type.test.mjs](content-type.test.mjs) | 3 | — |
| 2 | 基本 | フォルダの中を指すか、`.` で始まる名前か | [inside-check.mjs](inside-check.mjs)、[inside-check.test.mjs](inside-check.test.mjs) | 4 | — |
| 3 | 基本 | 弱い ETag を作り、304 を返してよいか決める | [etag.mjs](etag.mjs)、[etag.test.mjs](etag.test.mjs) | 6 | — |
| 4 | 基本 | パスの組み立ての結果を予想する（調べる問題） | [predict-paths.mjs](predict-paths.mjs) | 4 | — |
| 5 | 応用 | 外に出ないパスを作る `safePath`・`resolveFile` | [safe-path.mjs](safe-path.mjs)、[safe-path.test.mjs](safe-path.test.mjs) | 4 | — |
| 6 | 応用 | 静的ファイルのハンドラ `serveStatic`（304・キャッシュ・HEAD・mount） | [static.mjs](static.mjs)、[static.test.mjs](static.test.mjs) | 3〜6 | 空いている番号 |
| 7 | 応用 | Range ヘッダを読む `parseRange` | [range.mjs](range.mjs)、[range.test.mjs](range.test.mjs) | 7 | — |
| 8 | 発展 | Accept-Encoding を読む `negotiateEncoding` | [encoding.mjs](encoding.mjs)、[encoding.test.mjs](encoding.test.mjs) | 8 | — |
| 9 | 発展 | それらしく見える静的ファイルのサーバのバグを直す | [buggy-static.mjs](buggy-static.mjs)、[check-static.sh](check-static.sh) | 2〜6 | 9195 |

**発展**（8・9）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

- 問題1〜3・5〜8: `○○.mjs` の「ここを書く」を埋め、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。テスト用のファイルは OS の一時フォルダに作り、最後に消します。
- 前の章の部品（`createApp`・`HttpError` など）は、`'#ch17/app.mjs'` のように `#` で始まる名前で読みます。自分の解答で動かしたいときは、[部の README の「切り替え表」](../../README.md)のとおり、`~/dev/part04/package.json` の行を書き換えます。自分で書くファイルでも、前の章の部品は `#` の名前で読んでください（場所で読むと、`HttpError` が2つになり、`instanceof` が合わずに 500 になります）。
- 問題6は、問題5の `safe-path.mjs` を使います。問題5を先に解いてください。
- 問題9は `bash check-static.sh` で確かめます。

---

## 基本

### 問題1 ファイルの名前から Content-Type を決める

**目的**: ファイルの名前（拡張子）から `Content-Type` を決めます。静的ファイルのサーバが、ブラウザに「これは CSS です」と伝えるための部品です。

**作るもの**: [content-type.mjs](content-type.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `contentTypeOf(file)` | 関数 | 拡張子から `Content-Type` の値を返す（知らない拡張子は `application/octet-stream`） | する |

[content-type.mjs](content-type.mjs) に、ファイルの名前（パスでもよい）から Content-Type を返す関数 `contentTypeOf(file)` を作ってください。

| 拡張子 | Content-Type |
| --- | --- |
| `.html` | `text/html; charset=utf-8` |
| `.css` | `text/css; charset=utf-8` |
| `.js` | `text/javascript; charset=utf-8` |
| `.json` | `application/json; charset=utf-8` |
| `.txt` | `text/plain; charset=utf-8` |
| `.svg` | `image/svg+xml` |
| `.png` | `image/png` |
| `.jpg`・`.jpeg` | `image/jpeg` |
| それ以外・拡張子が無い | `application/octet-stream` |

- 拡張子の大文字・小文字は区別しない（`LOGO.PNG` は `image/png`）
- `x.constructor` や `x.toString` のような名前でも、`application/octet-stream` を返す

書く前は、6 個のテストがすべて失敗します。

```sh
$ node --test content-type.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文3.1節の `my-mime.mjs`、`path.extname`・`toLowerCase`（本文3.1節の表）、`Object.hasOwn`（第18章9節の表）。

ヒント2（手順）:

1. 拡張子と Content-Type の表を、オブジェクト `TYPES` で書く（`'.jpg'` と `'.jpeg'` は同じ値）
2. `path.extname(file).toLowerCase()` で、小文字の拡張子を取り出す（拡張子が無ければ `''`）
3. `Object.hasOwn(TYPES, ext)` なら `TYPES[ext]`、そうでなければ `'application/octet-stream'`。`TYPES[ext]` だけだと、`'.constructor'` で `Object` の関数が返ってしまう

ヒント3（骨組み）:

```js
import path from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  /* ? 残りの拡張子 */
};

export function contentTypeOf(file) {
  const ext = /* ? */;
  return Object.hasOwn(TYPES, ext) ? TYPES[ext] : 'application/octet-stream';
}
```

### 問題2 フォルダの中を指すか、`.` で始まる名前か

**目的**: パスが公開するフォルダの中を指すか、`.` で始まる隠しファイルかを判定します。公開してはいけないファイルを配らないための部品です。

**作るもの**: [inside-check.mjs](inside-check.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `isInside(root, target)` | 関数 | `target` が `root` の中を指すかを返す | する |
| `isHidden(pathname)` | 関数 | パスのどこかに `.` で始まる名前があるかを返す | する |

[inside-check.mjs](inside-check.mjs) に、2つの関数を作ってください。

- **`isInside(root, target)`**: `target`（ファイルのパス）が、`root`（公開するフォルダ）の中か、`root` そのものなら `true`、外なら `false`。`..` を含むパスは、計算した後の場所で決める。`/srv/site/public-backup/a` は `/srv/site/public` の中ではない
- **`isHidden(pathname)`**: URL のパスを `/` で分けたとき、`.` で始まる部分（`/.env`、`/.git/config`、`/img/.DS_Store`）があれば `true`

書く前は、8 個のテストがすべて失敗します。

```sh
$ node --test inside-check.test.mjs
ℹ pass 8
ℹ fail 0
```

ヒント1（使うもの）: 本文4.2節の `inside.mjs` の `path.resolve`・`path.relative`・`path.sep`（本文4節の表）、配列の `some`（1つでも条件にあえば `true`）。

ヒント2（手順）:

1. `isInside`: `path.relative(path.resolve(root), path.resolve(target))` で、`root` から見た `target` の場所を出す
2. それが `'..'` か、`'..' + path.sep` で始まれば外（`false`）。`rel.startsWith('..')` だけだと、`..memo.txt` という名前まで外と見なしてしまう
3. `path.isAbsolute(rel)` が `true`（別のドライブなど）も外。それ以外は中（`''` は `root` そのもの）
4. `isHidden`: `pathname.split('/').some((seg) => seg.startsWith('.'))`

ヒント3（骨組み）:

```js
export function isInside(root, target) {
  const rel = path.relative(path.resolve(root), path.resolve(target));
  return !(rel === '..' || rel.startsWith(/* ? */) || path.isAbsolute(rel));
}

export function isHidden(pathname) {
  return pathname.split('/').some((seg) => /* ? */);
}
```

### 問題3 弱い ETag を作り、304 を返してよいか決める

**目的**: ファイルの大きさと更新の時刻から弱い ETag を作り、304 を返してよいかを決めます。第2部 第7章の ETag を、部品にします。

**作るもの**: [etag.mjs](etag.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `weakEtag(stat)` | 関数 | `fs.stat` の結果から `W/"…"` の ETag を作る | する |
| `strip(tag)` | 関数 | ETag の頭の `W/` を取る（弱い比較で使う） | しない |
| `isNotModified(ifNoneMatch, etag)` | 関数 | `If-None-Match` の中に、この ETag と（弱い比較で）同じものがあるかを返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[etag.mjs](etag.mjs) に、2つの関数を作ってください（本文6.2節）。

- **`weakEtag(stat)`**: `stat` は `fs.stat` の結果（`size` と `mtimeMs` を持つ）。`W/"大きさ-時刻"` の形の文字列を返す。大きさと時刻（ミリ秒。小数点より下は切り捨て）は、どちらも **16 進数**で書く。例: `{ size: 255, mtimeMs: 4096 }` → `W/"ff-1000"`
- **`isNotModified(ifNoneMatch, etag)`**: `ifNoneMatch` はリクエストの `If-None-Match` ヘッダの値（無ければ `undefined` か `null`）。304 を返してよければ `true`
  - ヘッダが無ければ `false`
  - `*` なら `true`
  - `,` で区切られた ETag のどれかが `etag` と同じなら `true`。比べるときは、どちらも前の `W/` を取ってから比べる（弱い比較）。前後の空白は無視する

書く前は、8 個のテストがすべて失敗します。

```sh
$ node --test etag.test.mjs
ℹ pass 8
ℹ fail 0
```

ヒント1（使うもの）: `数.toString(16)`（16 進数の文字列。`(255).toString(16)` は `'ff'`）、`Math.floor`、`split(',')`・`map`・`trim`・`some`、`startsWith`・`slice`（本文6.2節）。

ヒント2（手順）:

1. `weakEtag`: `stat.size.toString(16)` と `Math.floor(stat.mtimeMs).toString(16)` を `-` でつなぎ、`W/"…"` で包む
2. `isNotModified`: `ifNoneMatch` が `undefined` か `null` なら `false`。前後の空白を取って `'*'` なら `true`
3. `W/` を取る小さな関数 `strip` を作る
4. `ifNoneMatch.split(',')` の1つずつを `trim` して `strip` したものと、`strip(etag)` を比べ、どれか1つが同じなら `true`（`some`）

ヒント3（骨組み）:

```js
export function weakEtag(stat) {
  return `W/"${/* ? */}-${/* ? */}"`;
}

const strip = (tag) => (tag.startsWith('W/') ? tag.slice(2) : tag);

export function isNotModified(ifNoneMatch, etag) {
  if (ifNoneMatch === undefined || ifNoneMatch === null) return false;
  if (ifNoneMatch.trim() === '*') return true;
  return ifNoneMatch.split(',').some((t) => /* ? */);
}
```

### 問題4 パスの組み立ての結果を予想する（調べる問題）

**目的**: `path.join`・`path.resolve` などの結果を、実行する前に予想します。`..` を含むパスが外を指す危険を確かめます。

**作るもの**: 12個の式の予想と、外れたものの理由

[predict-paths.mjs](predict-paths.mjs) に 12 個の式があります。公開するフォルダを `/srv/site/public` として、**実行する前に**結果を予想して書き出してから、`node predict-paths.mjs` で確かめてください。

特に、次の3つは理由を説明してください。

- 3番と4番: `/../a` と `/..%2Fa` は、どちらも「1つ上の a」に見えるのに、結果が違うのはなぜか
- 7番と8番: `startsWith` で「中にあるか」を確かめると、どんな名前のフォルダで間違えるか
- 11番と12番: `%252e%252e%252f` を1回戻したもの、2回戻したものは何か。2回戻すと、なぜ危ないのか

ヒント1（使うもの）: 本文4節の `path.join`・`path.resolve`・`path.relative` の表、第18章3.5節（`%xx` は分けた後で1回だけ戻す）。

ヒント2（手順）: 1つずつ、「`%xx` はいつ戻したか」「`..` を計算したのは `URL` か `path` か」を書き出してから予想します。`%2F` は戻すまで区切りではなく、`%25` は `%` そのものです。

---

## 応用

### 問題5 外に出ないパスを作る

**目的**: URL のパスから、公開するフォルダの外に出ないファイルのパスを作ります（パストラバーサル対策）。

**作るもの**: [safe-path.mjs](safe-path.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `safePath(root, urlPath)` | 関数 | URL のパスを、`root` の中のファイルのパスにする（形が違う・外を指す・隠しファイルなら、400・403・404 の `HttpError` を投げる） | する |
| `resolveFile(root, urlPath, { index = 'index.html' } = {})` | 関数 | パスから実際に返すファイルを決め、`{ path }` か `{ redirect }` を返す（無い・シンボリックリンクで外へ出るものは 404・403 の `HttpError`） | する |

[safe-path.mjs](safe-path.mjs) に、2つの関数を作ってください。

**`safePath(root, urlPath)`**: `urlPath` は URL の `pathname` の形（`/` で始まり、`%xx` のまま）。公開するフォルダ `root` の中の、ファイルの絶対パスを返す。

| こういうとき | 投げるもの |
| --- | --- |
| `/` で始まらない、壊れた `%xx`、NUL 文字、`\` | `HttpError(400)` |
| 戻してつないだ結果が `root` の外（`path.relative` で確かめる） | `HttpError(403)` |
| 途中に空のセグメント（`//`）がある。`.` で始まるセグメントがある | `HttpError(404)` |

`%xx` を戻すのは1回だけです。

**`resolveFile(root, urlPath, { index = 'index.html' })`**: `safePath` で作ったパスについて、次を確かめる（async）。

- ファイルなら `{ path: たどった先の本当のパス }`
- フォルダで、`urlPath` が `/` で終わっていなければ `{ redirect: urlPath + '/' }`
- フォルダで `/` で終わっていれば、中の `index` のファイル。無ければ `HttpError(404)`
- 無い（`ENOENT`）、途中がファイル（`ENOTDIR`、`/index.html/x`）、名前が長すぎる（`ENAMETOOLONG`）は `HttpError(404)`。読む許可が無い（`EACCES`）は `HttpError(403)`
- `fs.realpath` でシンボリックリンクをたどった先が、`root`（これも `realpath` したもの）の外なら `HttpError(403)`

```sh
$ node --test safe-path.test.mjs
```

最初は 12 個のうち 10 個が失敗します。すべて通れば完成です。

注意: Mac の一時フォルダ（`/var/folders/...`）は、それ自体が `/private/var/folders/...` へのシンボリックリンクです。`root` も `realpath` してから比べないと、中のファイルまで「外」に見えます。

ヒント1（使うもの）: 本文4節の `path.join`・`path.resolve`・`path.relative`・`path.isAbsolute`、`decodeURIComponent`（第18章3.5節）、`includes`、`fs.stat`（`isFile`・`isDirectory`）・`fs.realpath`（本文4.3節の表）、エラーの `err.code`（第15章3節）、`Promise.all`、第17章の `HttpError`。

ヒント2（手順）:

1. `safePath`: `/` で始まらなければ 400。`decodeURIComponent` を `try` で1回だけ（失敗は 400）。戻した結果に `'\0'` か `'\\'`（`\`）があれば 400
2. `path.join(path.resolve(root), 戻したもの)` で、フォルダの中のパスにする。`path.relative` で外を指せば 403
3. 戻したものを `/` で分け、最後以外に `''` があれば 404、`.` で始まるものがあれば 404。全部通れば、つないだパスを返す
4. `resolveFile`: `safePath` で作ったパスを `fs.stat` する。フォルダで、`urlPath` が `/` で終わらなければ `{ redirect: urlPath + '/' }`。終わっていれば `path.join(…, index)` をもう一度 `stat`
5. `stat` の失敗は `err.code` で分ける（`ENOENT`・`ENOTDIR`・`ENAMETOOLONG` は 404、`EACCES` は 403、それ以外はそのまま投げる）
6. `fs.realpath(root)` と `fs.realpath(ファイル)` を `Promise.all` で両方出し、`path.relative` で外なら 403。中なら `{ path: 本当のパス }`

ヒント3（骨組み）:

```js
export function safePath(root, urlPath) {
  if (!urlPath.startsWith('/')) throw new HttpError(400, 'パスは / で始めてください');
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    throw new HttpError(400, 'URL の %xx の形が正しくありません');
  }
  if (decoded.includes('\0') || decoded.includes('\\')) throw new HttpError(400, 'パスに使えない文字があります');
  const absRoot = path.resolve(root);
  const full = path.join(absRoot, decoded);
  const rel = path.relative(absRoot, full);
  if (/* ? 外を指す */) throw new HttpError(403, 'このフォルダの外は開けません');
  const segments = decoded.split('/').slice(1);
  if (segments.slice(0, -1).some((seg) => seg === '')) throw new HttpError(404, 'ありません');
  if (/* ? . で始まるもの */) throw new HttpError(404, 'ありません');
  return full;
}

export async function resolveFile(root, urlPath, { index = 'index.html' } = {}) {
  let file = safePath(root, urlPath);
  let stat;
  try {
    stat = await fs.stat(file);
    if (stat.isDirectory()) {
      if (!urlPath.endsWith('/')) return { redirect: `${urlPath}/` };
      file = path.join(file, index);
      stat = await fs.stat(file);
    }
  } catch (err) {
    if (err instanceof HttpError) throw err;
    if (/* ? 404 にする3つ */) throw new HttpError(404, 'ありません');
    if (err.code === 'EACCES') throw new HttpError(403, '開けません');
    throw err;
  }
  const [realRoot, realFile] = await Promise.all([fs.realpath(root), fs.realpath(file)]);
  /* ? 外なら 403 */
  return { path: realFile };
}
```

### 問題6 静的ファイルのハンドラ

**目的**: この章の部品をまとめて、ETag・304・Range・HEAD に対応した静的ファイルのハンドラを完成させます。第4部の成果物の掲示板で使います。

**作るもの**: [static.mjs](static.mjs) に、次の5個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `makeEtag(stat)` | 関数 | `fs.stat` の結果から弱い ETag を作る（問題3の `weakEtag` と同じもの） | する |
| `etagMatches(header, etag)` | 関数 | `If-None-Match` に、この ETag が入っているか（`W/` を無視して比べる） | しない |
| `strip(t)` | 関数 | `etagMatches` の中で、前後の空白と頭の `W/` を取った ETag にする（両方の ETag に使うのでまとめる） | しない（関数の中に書く） |
| `notModified(req, etag, mtime)` | 関数 | リクエストのヘッダ（`If-None-Match`・`If-Modified-Since`）から、304 を返してよいかを決める | しない |
| `serveStatic(root, { mount = '', index = 'index.html', cacheControl = 'no-cache', range = true } = {})` | 関数 | ファイルを返すハンドラ `(req, res) => Promise` を作って返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[static.mjs](static.mjs) の `serveStatic(root, options)` を完成させてください。返り値は `(req, res) => Promise` のハンドラで、`createApp(serveStatic(root))` のように使います。

| オプション | 既定 | 意味 |
| --- | --- | --- |
| `mount` | `''` | この URL の下だけを扱う（`'/static'` なら `/static/style.css` が `root/style.css`） |
| `index` | `'index.html'` | フォルダのときに返すファイル |
| `cacheControl` | `'no-cache'` | `Cache-Control` の値。関数なら `(ファイルのパス) => 値` |

仕様:

1. GET と HEAD 以外は `HttpError(405)` と `Allow: GET, HEAD`
2. パスは `req.pathname`（第18章の Router が入れる）、無ければ `req.url` から、**クエリを除いて** `%xx` のまま取り出す。`mount + '/'` で始まらなければ 404。`mount` を取り除いた残りを `resolveFile` に渡す
3. `redirect` なら 308。`Location` は `mount + 案内先 + 元のクエリ`
4. 200 のヘッダ: `Content-Type`（`../samples/mime.mjs` の `contentType`）、`Content-Length`、`Last-Modified`、`ETag`、`Cache-Control`、`X-Content-Type-Options: nosniff`
5. `If-None-Match` が ETag と合えば（`W/` を無視して比べる。`,` で並んだものや `*` も）、304。`If-None-Match` が無いときだけ `If-Modified-Since` を見て、ファイルの更新時刻（秒まで）がその日時より後でなければ 304。304 には本文を付けず、`ETag`・`Last-Modified`・`Cache-Control` は付ける
6. HEAD は、GET と同じヘッダで本文なし
7. 本文は Stream で流す。空のファイルも返せる

```sh
$ node --test static.test.mjs
```

最初は 13 個のうち 8 個が失敗します（問題5が解けている場合）。すべて通れば完成です。

一度に全部を書かず、次の順に、テストの名前の一部を `--test-name-pattern` に渡して1段ずつ確かめると、迷いません。

| 段階 | 書くこと（仕様の番号） | 確かめるコマンド |
| --- | --- | --- |
| 6-1 | メソッドを確かめる（1） | `node --test --test-name-pattern='405' static.test.mjs` |
| 6-2 | パスを取り出し、`mount` を取り除き、308 にクエリを残す（2・3） | `--test-name-pattern='クエリ\|308\|403\|%xx'` |
| 6-3 | 200 のヘッダを全部付ける（4） | `--test-name-pattern='ファイルを返す\|ETag と Last-Modified\|mount'` |
| 6-4 | 304 を返す（5） | `--test-name-pattern='304\|ファイルが変わると'` |
| 6-5 | HEAD と空のファイル（6・7） | `--test-name-pattern='HEAD\|空のファイル'` |

`|` は「または」です（`--test-name-pattern` の値は正規表現。第11章10.3節）。

ヒント1（使うもの）: 問題5の `resolveFile`、問題3の弱い ETag と比べ方、本文6.2節（`Last-Modified`・304。`toUTCString`・`Date.parse` は6.2節の表）、本文5節の表（`fs.open`・`createReadStream`・`pipeline`）、`../samples/mime.mjs` の `contentType`。

ヒント2（手順）: 上の段階の表の順に書きます。

1. （6-1）最初に、メソッドが GET・HEAD 以外なら `HttpError(405, …, { headers: { Allow: 'GET, HEAD' } })`
2. （6-2）`req.pathname ?? new URL(…).pathname` でパスを取る。`mount + '/'` で始まらなければ 404。`pathname.slice(mount.length)` を `resolveFile` に渡す。`redirect` なら、`req.url` の `?` から後ろを足して 308
3. （6-3）`fs.open` して `fh.stat()`。ヘッダのオブジェクトを作る（`Content-Type`・`Last-Modified: stat.mtime.toUTCString()`・`ETag`・`Cache-Control`（関数なら呼ぶ）・`nosniff`）
4. （6-4）304 か決める関数 `notModified(req, etag, mtime)` を作る。`If-None-Match` があれば ETag だけで決める。無ければ `If-Modified-Since` を `Date.parse` し、`Math.floor(mtime.getTime() / 1000) * 1000 <= since` なら 304。304 では `Content-Type` を消して `writeHead(304, headers)`
5. （6-5）`Content-Length` を足して `writeHead(200, headers)`。HEAD か空のファイルなら `res.end()`、それ以外は `pipeline(fh.createReadStream(), res)`。最後に `finally` で `fh.close()`

ヒント3（骨組み）:

```js
export function serveStatic(root, { mount = '', index = 'index.html', cacheControl = 'no-cache' } = {}) {
  return async (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      throw new HttpError(405, 'このメソッドは使えません', { headers: { Allow: 'GET, HEAD' } });
    }
    const pathname = req.pathname ?? new URL(`http://localhost${req.url}`).pathname;
    if (!pathname.startsWith(`${mount}/`)) throw new HttpError(404, 'ありません');
    const found = await resolveFile(root, pathname.slice(mount.length), { index });
    if ('redirect' in found) {
      const search = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
      res.writeHead(308, { Location: /* ? */, 'Content-Length': 0 });
      res.end();
      return;
    }
    const fh = await fs.open(found.path, 'r');
    try {
      const stat = await fh.stat();
      const etag = `W/"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
      const headers = {
        'Content-Type': contentType(found.path),
        'Last-Modified': stat.mtime.toUTCString(),
        ETag: etag,
        'Cache-Control': /* ? 関数なら呼ぶ */,
        'X-Content-Type-Options': 'nosniff',
      };
      if (notModified(req, etag, stat.mtime)) {
        delete headers['Content-Type'];
        res.writeHead(304, headers);
        res.end();
        return;
      }
      headers['Content-Length'] = stat.size;
      res.writeHead(200, headers);
      if (/* ? HEAD か空 */) { res.end(); return; }
      await pipeline(fh.createReadStream({ autoClose: false }), res);
    } finally {
      await fh.close();
    }
  };
}
```

### 問題7 Range ヘッダを読む

**目的**: `Range` ヘッダを読み、ファイルのどの部分を返すかを決めます。動画の途中から見る・ダウンロードの続きから取る、の仕組みです。

**作るもの**: [range.mjs](range.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `parseRange(header, size)` | 関数 | `bytes=…` を読み、`{ start, end }`・`'unsatisfiable'`（416 にする）・`null`（無視する）のどれかを返す | する |

[range.mjs](range.mjs) の `parseRange(header, size)` を作ってください。`size` はファイルのバイト数です。

| 返すもの | いつ |
| --- | --- |
| `{ start, end }`（`end` を含む） | 返す範囲があるとき |
| `'unsatisfiable'` | 形は正しいが、ファイルの中に1バイトも無い（416 を返す） |
| `null` | `Range` が無い、形が読めない、複数の範囲（全部を 200 で返す） |

- `bytes=始め-終わり`・`bytes=始め-`・`bytes=-長さ` の3つの形。数は数字だけ（`+1`、`0x10`、`1.5` は読めない）
- 終わりがファイルより後ろなら、ファイルの最後までにする。`-長さ` がファイルより長ければ全部
- `始め > 終わり`（`bytes=5-2`）は読めない形として `null`
- `bytes=-0` と、空のファイルへの Range は `'unsatisfiable'`
- 前後の空白は無視する

`size` が 10（0〜9 番目のバイト）のときの例:

| `Range` | 返す値 | 理由 |
| --- | --- | --- |
| `bytes=0-3` | `{ start: 0, end: 3 }` | 4 バイト |
| `bytes=5-` | `{ start: 5, end: 9 }` | 5 から最後まで |
| `bytes=-3` | `{ start: 7, end: 9 }` | 最後の 3 バイト |
| `bytes=5-100` | `{ start: 5, end: 9 }` | 終わりを最後までに縮める |
| `bytes=-100` | `{ start: 0, end: 9 }` | 全部 |
| `bytes=10-` | `'unsatisfiable'` | 10 番目のバイトは無い |
| `bytes=-0` | `'unsatisfiable'` | 0 バイトは返せない |
| `bytes=5-2` | `null` | 始め > 終わり |
| `bytes=0-1,4-5` | `null` | 複数の範囲 |
| `bytes=+1-2`・`items=0-1` | `null` | 読めない形 |
| （無し） | `null` | |

```sh
$ node --test range.test.mjs
```

[range.mjs](range.mjs) には `range-demo.mjs` と同じ簡単な読み方が入っています。最初は 8 個のうち 6 個が失敗します。すべて通れば完成です。模範解答の `serveStatic` は、この `parseRange` を使って 206 と 416 を返します。

ヒント1（使うもの）: 本文7節の Range と `range-demo.mjs`、正規表現の `exec` とグループ（第18章4節の表、第11章10.4節）、`Math.min`・`Math.max`、`Number.isSafeInteger`。

ヒント2（手順）:

1. 文字列でなければ `null`。`trim` して、`,` を含めば `null`
2. `/^bytes=(\d*)-(\d*)$/.exec(value)` で、前の数 `a` と後ろの数 `b`（どちらも文字列、無ければ `''`）を取り出す。あてはまらなければ `null`。両方 `''` も `null`
3. `a` が `''` なら「最後の `b` バイト」: `b` が 0 なら `'unsatisfiable'`、そうでなければ `start = Math.max(0, size - b)`、`end = size - 1`
4. `a` があれば、`start = a`、`end` は `b` が `''` なら `size - 1`、あれば `Math.min(b, size - 1)`。`b < a` なら `null`
5. 最後に、`start >= size` なら `'unsatisfiable'`、そうでなければ `{ start, end }`

ヒント3（骨組み）:

```js
export function parseRange(header, size) {
  if (typeof header !== 'string') return null;
  const value = header.trim();
  if (value.includes(',')) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(value);
  if (!m) return null;
  const [, a, b] = m;
  if (a === '' && b === '') return null;
  let start;
  let end;
  if (a === '') {
    if (Number(b) === 0) return 'unsatisfiable';
    start = /* ? */;
    end = size - 1;
  } else {
    start = Number(a);
    end = b === '' ? size - 1 : /* ? */;
    if (b !== '' && Number(b) < start) return null;
  }
  if (start >= size) return 'unsatisfiable';
  return { start, end };
}
```

---

## 発展

### 問題8 Accept-Encoding を読む

**目的**: `Accept-Encoding` と `q` の値から、使う圧縮の方式を選びます（第2部 第7章 問題11 の部品の版）。

**作るもの**: [encoding.mjs](encoding.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `parse(header)` | 関数 | ヘッダを、方式の名前（小文字）と `q` の値の Map にする | しない |
| `negotiateEncoding(header, available = ['br', 'gzip'])` | 関数 | 使う方式（`'br'`・`'gzip'`・`'identity'`）か、どれも受け入れられなければ `null` を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[encoding.mjs](encoding.mjs) の `negotiateEncoding(header, available = ['br', 'gzip'])` を作ってください。`available` は、サーバが使える圧縮を、好きな順に並べたものです。

- 返すのは `available` のどれか、`'identity'`（圧縮しない）、または `null`（どれも受け付けてもらえない。406 を返してよい）
- `Accept-Encoding` が無い・空なら `'identity'`
- 項目は `,` で区切られ、`名前;q=数` の形。`q` は 0〜1 で小数点以下3桁まで、無ければ 1。形の正しくない項目は無視する。名前は大文字と小文字を区別しない
- `q=0` は「いらない」。`*` は「書いていないもの全部」
- `available` の中で、`q` がいちばん大きく、0 より大きいものを選ぶ。同じなら `available` で前にあるもの
- 選べるものが無ければ、`identity` が受け付けてもらえるなら `'identity'`。`identity` は、`identity;q=0` か、`identity` を書かずに `*;q=0` と書かれたときだけ断られている
- 書いていないもの（`*` も無い）は、受け付けてもらえない

`available` が `['br', 'gzip']` のときの例:

| `Accept-Encoding` | 返す値 | 理由 |
| --- | --- | --- |
| （無し）・`''` | `'identity'` | 何も書いていない |
| `gzip, deflate, br` | `'br'` | どちらも q=1。`available` で前の `br` |
| `gzip;q=1, br;q=0.5` | `'gzip'` | q の大きい方 |
| `br;q=0, gzip;q=0` | `'identity'` | 2つとも断られたが、`identity` は断られていない |
| `deflate` | `'identity'` | `br`・`gzip` は書いていない（受け付けない） |
| `*` | `'br'` | `*` で全部 q=1 |
| `*;q=0` | `null` | 全部（`identity` も）断られた |
| `GZIP` | `'gzip'` | 名前の大文字・小文字は区別しない |
| `gzip;q=2` | `'identity'` | q が 1 より大きいので、その項目は無視 |

```sh
$ node --test encoding.test.mjs
```

最初は 9 個のうち 6 個が失敗します。すべて通れば完成です。

考えてみてください: `gzip-demo.mjs` のように `/\bgzip\b/.test(accept)` で調べると、`gzip;q=0` のときに何が起きるでしょう。

ヒント1（使うもの）: 本文8節の `Accept-Encoding` と q の値、`split`・`trim`・`toLowerCase`、`new Map()`（`set`・`get`。第11章7.4節）、`??`（第11章6.3節）、正規表現 `/^(0(\.\d{0,3})?|1(\.0{0,3})?)$/`（q の形）。

ヒント2（手順）:

1. ヘッダが無いか空なら `'identity'`
2. ヘッダを `,` で分け、1つずつ `;` で分けて、名前（小文字）と q を読む。q の形が正しくなければ、その項目は無視する。読めたものを `Map`（名前 → q）に入れる
3. `*` の q を `star` に取っておく。ある名前の q は `prefs.get(名前) ?? star ?? 0`（書いていなくて `*` も無ければ 0 = 受け付けない）
4. `available` を前から見て、q が今までより大きければ、それを一番にする（同じ q なら前のものが残る）。一番が見つかれば返す
5. 見つからなければ `identity` の q を決める: 書いてあればその値、無ければ `*` があれば `star`、それも無ければ 1。0 より大きければ `'identity'`、そうでなければ `null`

ヒント3（骨組み）:

```js
export function negotiateEncoding(header, available = ['br', 'gzip']) {
  if (header === undefined || header.trim() === '') return 'identity';
  const prefs = parse(header); // Map: 名前 → q
  const star = prefs.get('*');
  const qOf = (enc) => /* ? */;
  let best = null;
  let bestQ = 0;
  for (const enc of available) {
    const q = qOf(enc);
    if (q > bestQ) {
      best = enc;
      bestQ = q;
    }
  }
  if (best) return best;
  const identityQ = prefs.get('identity') ?? (star !== undefined ? star : 1);
  return /* ? */;
}
```

### 問題9 それらしく見える静的ファイルのサーバのバグを直す

**目的**: それらしく動く静的ファイルのサーバのバグを、確認スクリプトの `[NG]` を手がかりに見つけて直します。

**作るもの**: 直した [buggy-static.mjs](buggy-static.mjs)。模範解答は、直すときに補助の関数を4個足しています。名前を見ると直し方のヒントになってしまうので、一覧は模範解答で見てください。関数を足さずに直してもかまいません。

[buggy-static.mjs](buggy-static.mjs) は `../samples/public` を公開するサーバです。ブラウザで http://127.0.0.1:9195/ を開くと、ページも CSS も表示されます。でも、確認スクリプトを動かすと、21 個のうち 16 個が失敗します。

```sh
$ bash check-static.sh
```

すべて通るように直してください。直し方は自由です。問題6の `serveStatic` を使って書き直してもかまいません（模範解答はそうしています）。

ブラウザでも確かめてください。直す前は、ページの「JavaScript がまだ動いていません」が変わらず、ロゴの画像も表示されません。DevTools の Console に、理由が出ています（本文3.2節）。

**外のファイルの確かめ方について**: 確認スクリプトの 9 は、`curl --path-as-is` で `/..%2Foutside.txt` を送ります。このような確かめ方は、自分の Mac の中で動かしている、自分のサーバだけに使ってください。

ヒント1（使うもの）: 問題5・6の `safePath`・`resolveFile`・`serveStatic`（書き直すとき）、本文3.2節（Content-Type と nosniff）、4節（パスの組み立て）、6節（304）。

ヒント2（手順）:

1. `bash check-static.sh` の `[NG]` を上から読み、Content-Type・外のファイル・`.` で始まる名前・304・HEAD のどれの話かを分ける
2. ブラウザの DevTools の Console に出るメッセージ（JavaScript や画像が読めない理由）を読む
3. 自分で直すなら、1つ直すたびに確認スクリプトを動かす。まとめて直すなら、問題6の `serveStatic` を使って、サーバを数行で書き直す

ヒント3（骨組み）: `serveStatic` で書き直すときの形です。

```js
import http from 'node:http';
import path from 'node:path';
import { createApp } from '#ch17/app.mjs';
import { serveStatic } from './static.mjs';

const root = path.resolve(import.meta.dirname, '../samples/public');
http.createServer(createApp(serveStatic(root, { /* ? */ }))).listen(PORT, '127.0.0.1');
```

