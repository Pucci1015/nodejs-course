# 第18章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part04/ch18-routing/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part04/ch18-routing/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 | ポート |
| --- | --- | --- | --- | --- | --- |
| 1 | 基本 | パスをセグメントに分けて `%xx` を戻す | [split-path.mjs](split-path.mjs)、[split-path.test.mjs](split-path.test.mjs) | 3.5 | — |
| 2 | 基本 | ルートの表を引く `findRoute`（404・405・HEAD） | [find-route.mjs](find-route.mjs)、[find-route.test.mjs](find-route.test.mjs) | 4, 5 | — |
| 3 | 基本 | クエリの `page` と `sort` を確かめて読む | [read-query.mjs](read-query.mjs)、[read-query.test.mjs](read-query.test.mjs) | 3.4, 9 | — |
| 4 | 基本 | URL と URLSearchParams の結果を予想する（調べる問題） | [predict-url.mjs](predict-url.mjs) | 3 | — |
| 5 | 応用 | パターンの照らし合わせ `matchPath` と優先順位 | [pattern.mjs](pattern.mjs)、[pattern.test.mjs](pattern.test.mjs) | 3.5, 4, 6 | — |
| 6 | 応用 | Router（404・405・HEAD・OPTIONS・優先順位・最後の `/`） | [router.mjs](router.mjs)、[router.test.mjs](router.test.mjs) | 3, 5, 6, 7 | 空いている番号 |
| 7 | 応用 | クエリを決めた形で読む `parseQuery` | [query.mjs](query.mjs)、[query.test.mjs](query.test.mjs) | 3.4, 9 | — |
| 8 | 発展 | ミドルウェアをつなぐ `compose` | [compose.mjs](compose.mjs)、[compose.test.mjs](compose.test.mjs) | 10 | — |
| 9 | 発展 | if 文のタスク API のバグを直す（管理用のページのすり抜けも） | [buggy-tasks.mjs](buggy-tasks.mjs)、[check-tasks.sh](check-tasks.sh) | 2, 3.3 | 9184 |

**発展**（8・9）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

- 問題1〜3・5〜8: `○○.mjs` の「ここを書く」を埋め、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。
- 前の章の部品（`createApp`・`HttpError` など）は、`'#ch17/app.mjs'` のように `#` で始まる名前で読みます。自分の解答で動かしたいときは、[部の README の「切り替え表」](../../README.md)のとおり、`~/dev/part04/package.json` の行を書き換えます。自分で書くファイルでも、前の章の部品は `#` の名前で読んでください（場所で読むと、`HttpError` が2つになり、`instanceof` が合わずに 500 になります）。
- 問題6は、問題5の `pattern.mjs` を使います。問題5を先に解いてください。
- 問題9は `bash check-tasks.sh` で確かめます。サーバの起動と停止は、確認スクリプトがします。

---

## 基本

### 問題1 パスをセグメントに分けて `%xx` を戻す

**目的**: URL のパスを `/` で区切り、`%xx` を元の文字に戻します。問題5・6の Router が、パスを読むときに使う部品です。

**作るもの**: [split-path.mjs](split-path.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `splitPath(pathname)` | 関数 | パスを区切った配列を返す（`%xx` は戻す。`%xx` の形が壊れていれば `null`） | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `splitPath(pathname)` | URL の `pathname`（`/` で始まる文字列。`%xx` のまま） | 文字列の配列（**Promise ではない**） | `%xx` が壊れていたら `null` を返す（例外は投げない） |


[split-path.mjs](split-path.mjs) に、URL のパス（`pathname`）を `/` で分けて、それぞれの `%xx` を戻した配列を返す関数 `splitPath(pathname)` を作ってください。

| 入力 | 返す値 |
| --- | --- |
| `'/api/tasks/42'` | `['api', 'tasks', '42']` |
| `'/'` | `[]` |
| `'/users/42/'`・`'/a//b'` | `['users', '42']`・`['a', 'b']`（空の部分は入れない） |
| `'/tags/%E3%81%AD%E3%81%93'` | `['tags', 'ねこ']` |
| `'/files/a%2Fb.txt'` | `['files', 'a/b.txt']`（`%2F` は分けた後で戻すので、1つのまま） |
| `'/c/a+b'` | `['c', 'a+b']`（パスの `+` は `+` のまま） |
| `'/bad/%E0%A4%A'` | `null`（`%xx` の形が壊れている。例外は投げない） |

書く前は、7 個のテストがすべて失敗します。

```sh
$ node --test split-path.test.mjs
ℹ pass 7
ℹ fail 0
```

ヒント1（使うもの）: `文字列.split('/')`、`for...of` と `continue`、`decodeURIComponent`（本文3.5節）、`try`/`catch`。

ヒント2（手順）:

1. 結果を入れる空の配列を作る
2. `pathname.split('/')` を `for...of` で1つずつ見る。空の文字列（`''`）なら `continue` で飛ばす
3. `decodeURIComponent(seg)` で戻して配列に入れる。形が壊れていると `URIError` を投げるので、全体を `try`/`catch` で包み、`catch` で `return null`
4. 先に全体を `decodeURIComponent` してから分けると、`%2F` が `/` になって2つに分かれてしまう。必ず「分けてから戻す」

ヒント3（骨組み）:

```js
export function splitPath(pathname) {
  const out = [];
  try {
    for (const seg of pathname.split('/')) {
      if (seg === '') /* ? */;
      out.push(/* ? */);
    }
  } catch {
    return null;
  }
  return out;
}
```

### 問題2 ルートの表を引く `findRoute`

**目的**: 本文4節の「ルートの表を引く」処理を関数にし、404・405・HEAD の決まりも入れます。問題6の Router の中心になる考え方です。

**作るもの**: [find-route.mjs](find-route.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `findRoute(routes, method, pathname)` | 関数 | 表からメソッドとパスに合うルートを探し、`{ status: 200, handler }`・`{ status: 405, allow }`・`{ status: 404 }` のどれかを返す | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `findRoute(routes, method, pathname)` | `routes`: `{ method, path, handler }` の配列。`method`: `'GET'` などの大文字の文字列。`pathname`: パス | 下の表のオブジェクト（**Promise ではない**）。ハンドラは呼ばない | 投げない（404・405 も、オブジェクトで返す） |


本文4節の `routes-table.mjs` の「表を引く」部分を、関数にします。[find-route.mjs](find-route.mjs) に `findRoute(routes, method, pathname)` を作ってください。`routes` は `{ method, path, handler }` の配列です（`path` はパラメータの無い、決まった文字列）。

| 状況 | 返す値 |
| --- | --- |
| `method` と `path` があうルートがある | `{ status: 200, handler: そのルートのハンドラ }` |
| `method` が `HEAD` で、HEAD のルートは無いが GET のルートがある | `{ status: 200, handler: GET のハンドラ }` |
| `path` があうルートはあるが、メソッドが違う | `{ status: 405, allow: 'GET, HEAD, POST' }`（使えるメソッドを、アルファベット順に `, ` でつなぐ。GET があれば HEAD も入れる。同じものは1回だけ） |
| `path` があうルートが無い | `{ status: 404 }` |

書く前は、7 個のテストがすべて失敗します。

```sh
$ node --test find-route.test.mjs
ℹ pass 7
ℹ fail 0
```

ヒント1（使うもの）: 配列の `filter`・`find`・`map`（第11章7.1節）、`new Set`・`add`・`has`（第11章7.4節）、`[...set].sort().join(', ')`。

ヒント2（手順）:

1. `routes.filter((r) => r.path === pathname)` で、パスがあうルートだけを集める。0 個なら `{ status: 404 }`
2. その中から `find` で、メソッドがあうものを探す。あれば `{ status: 200, handler }`
3. 無くて、`method` が `HEAD` なら、`GET` のものを探す。あれば `{ status: 200, handler }`
4. それでも無ければ、集めたルートのメソッドを `Set` に入れ、GET があれば HEAD も足して、並べた文字列を `allow` にする

ヒント3（骨組み）:

```js
export function findRoute(routes, method, pathname) {
  const same = routes.filter((r) => r.path === pathname);
  if (same.length === 0) return { status: 404 };
  const hit = same.find((r) => r.method === method)
    ?? (method === 'HEAD' ? same.find((r) => r.method === /* ? */) : undefined);
  if (hit) return { status: 200, handler: hit.handler };
  const methods = new Set(same.map((r) => r.method));
  if (methods.has('GET')) /* ? */;
  return { status: 405, allow: [...methods].sort().join(', ') };
}
```

### 問題3 クエリの `page` と `sort` を確かめて読む

**目的**: 一覧の API の `?page=` と `?sort=` を、確かめてから使う形にします。外から来る値は、使う前に必ず形を確かめる、という後の部すべての決まりの最初の練習です。

**作るもの**: [read-query.mjs](read-query.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `readPage(value)` | 関数 | `page` の文字を、1〜1000 の整数にする（無ければ 1、形が違えば `null`） | する |
| `readSort(value)` | 関数 | `sort` の文字を、`'new'` か `'old'` にする（無ければ `'new'`、違えば `null`） | する |
| `readListQuery(searchParams)` | 関数 | `URLSearchParams` から読み、`{ ok: true, page, sort }` か `{ ok: false, errors }` を返す | する |

**関数の形**（どれも **Promise ではない**。投げない）:

| 呼び方 | 受け取るもの | 返すもの |
| --- | --- | --- |
| `readPage(value)` | 文字列か `null` | 数（1〜1000）か `null` |
| `readSort(value)` | 文字列か `null` | `'new'`・`'old'` か `null` |
| `readListQuery(searchParams)` | `URLSearchParams` | `{ ok: true, page, sort }` か `{ ok: false, errors: 文字列の配列 }` |


一覧の API の `?page=2&sort=old` を、確かめてから使うための関数を [read-query.mjs](read-query.mjs) に作ってください（本文9節の `parseQuery` の小さな版です）。

- **`readPage(value)`**: `value` は `searchParams.get('page')` の値（文字列か `null`）。`null` なら `1`。1〜1000 の整数の形（`/^[1-9]\d*$/`）なら、その数。それ以外（`''`・`'0'`・`'1.5'`・`'abc'`・`'1e3'`・`' 3'`・`'007'`・`'1001'` など）は `null`
- **`readSort(value)`**: `null` なら `'new'`。`'new'` か `'old'` ならそのまま。それ以外は `null`
- **`readListQuery(searchParams)`**: 上の2つを使い、両方正しければ `{ ok: true, page, sort }`。間違いがあれば `{ ok: false, errors: [...] }`。`errors` には、間違っているものの文を**全部**入れる（`'page は 1〜1000 の整数で指定してください'`、`'sort は new か old で指定してください'` の順）

書く前は、6 個のテストがすべて失敗します。

```sh
$ node --test read-query.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 正規表現の `test`（第11章10.1節）、`Number`、配列の `push`。`Number('')` は `0`、`Number('1e3')` は `1000` になってしまうので、先に正規表現で形を確かめてから `Number` にします（第16章と同じ考え方）。

ヒント2（手順）:

1. `readPage`: `null` なら `1`。`/^[1-9]\d*$/` に合わなければ `null`。合えば `Number` にして、1000 より大きければ `null`、そうでなければその数
2. `readSort`: `null` なら `'new'`。`'new'` か `'old'` ならそのまま、それ以外は `null`
3. `readListQuery`: `searchParams.get('page')`・`get('sort')` を上の2つに渡す。`errors` を空の配列で始め、`null` が返ったものの文を順に `push` する
4. `errors.length > 0` なら `{ ok: false, errors }`、そうでなければ `{ ok: true, page, sort }`

ヒント3（骨組み）:

```js
export function readPage(value) {
  if (value === null) return 1;
  if (!/^[1-9]\d*$/.test(value)) return null;
  const n = Number(value);
  return /* ? 1000 以下なら n、そうでなければ null */;
}

export function readListQuery(searchParams) {
  const page = readPage(searchParams.get('page'));
  const sort = readSort(searchParams.get('sort'));
  const errors = [];
  if (page === null) errors.push('page は 1〜1000 の整数で指定してください');
  if (/* ? */) errors.push('sort は new か old で指定してください');
  return errors.length > 0 ? { ok: false, errors } : { ok: true, page, sort };
}
```

### 問題4 URL と URLSearchParams の結果を予想する（調べる問題）

**目的**: `URL` と `URLSearchParams` の式の結果を、実行する前に予想します。

**作るもの**: 15個の式の予想と、外れたものの理由

[predict-url.mjs](predict-url.mjs) に 15 個の式があります。**実行する前に**結果を予想して書き出してから、`node predict-url.mjs` で確かめてください。

特に、次の3つは理由を説明してください。

- 3番と4番: どちらも `a+b` に見える値が、違う結果になるのはなぜか
- 9番と10番: `..` や `%2e%2e` が消えるのは、誰がしているのか。第19章で「公開するフォルダ」の中のファイルを返すときに、これで安全になったと言えるか（ヒント: パスの中の `%2F` や、`\` はどうなるか）
- 13〜15番: `//evil.example/admin` を `new URL(t, base)` で読むと、何が起きているのか

ヒント1（使うもの）: 本文3節（`URL` が `.` や `..` を消す・`%xx` を残す）、3.4節（クエリの `+` は空白）、3.3節（`//` で始まる `req.url`）。

ヒント2（手順）: 1つずつ、「パスの話か、クエリの話か」をまず決めます。パスでは `+` はそのまま、クエリでは `+` は空白です。`new URL(t, base)` は、`t` が `//` で始まると「ホストから始まる URL」と読みます。

---

## 応用

### 問題5 パターンの照らし合わせ

**目的**: `/users/:id` のようなパターンと、届いたパスを照らし合わせる部品を作ります。問題6の Router の部品です。

**作るもの**: [pattern.mjs](pattern.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `parsePattern(pattern)` | 関数 | パターンの文字を、セグメントの配列（決まった文字・`:name`・`*`）にする | する |
| `matchPath(pattern, pathname)` | 関数 | ひな形にある「よくある書き方」を直す。あてはまればパラメータのオブジェクトを、だめなら `null` を返す | する |
| `comparePatterns(a, b)` | 関数 | どちらのパターンが「より具体的」かを返す（`sort` に渡すと、具体的なものが先に並ぶ） | する |

**関数の形**（どれも **Promise ではない**）:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `parsePattern(pattern)` | パターンの文字列（`'/users/:id'`） | セグメントの配列（`/` だけなら `[]`） | 書き方が間違っていれば（文字列でないときも）`TypeError` を投げる。テストは文を確かめないので、文は自由 |
| `matchPath(pattern, pathname)` | パターン（文字列か `parsePattern` の結果）、`pathname` | パラメータのオブジェクト（`Object.create(null)` で作ったもの）か `null` | 壊れた `%xx` なら `URIError` を投げる（`decodeURIComponent` が投げるものをそのまま） |
| `comparePatterns(a, b)` | パターン2つ（文字列か `parsePattern` の結果） | 数。負なら `a` が先、正なら `b` が先、0 なら同じ | 投げない（文字列なら `parsePattern` が投げることはある） |


[pattern.mjs](pattern.mjs) に3つの関数を作ってください。問題6の Router の部品です。

**パターンの書き方**

| 書き方 | あてはまるもの |
| --- | --- |
| `/users` | ふつうの文字（静的なセグメント）。完全に同じときだけ。大文字と小文字は区別する |
| `:名前` | 1つのセグメント（`/` を含まない、空でないもの）。名前は英字か `_` で始まり、英数字と `_` だけ |
| `*` | 最後にだけ書ける。残り全部（`/` を含んでよい。空でもよい）。パラメータの名前は `'*'` |

**`parsePattern(pattern)`**: パターンを `[{ type: 'static', value }, { type: 'param', name }, { type: 'rest' }]` の配列にする。`/` で始まらない、空のセグメントがある（`//` や最後の `/`。ただし `/` だけは空の配列）、`*` が最後でない、名前が正しくない、ときは `TypeError`。

**`matchPath(pattern, pathname)`**: `pattern` は文字列か、`parsePattern` の結果。`pathname` は URL の `pathname`（`%xx` のまま）。あてはまればパラメータのオブジェクト、あてはまらなければ `null` を返す。

- `/` で分けてから、セグメントごとに `decodeURIComponent` する。壊れた `%xx` なら `URIError` をそのまま投げる
- 静的なセグメントも、戻した値と比べる（`/café` のパターンは `/caf%C3%A9` にあてはまる）
- パターンの `.` や `+` は、ただの文字
- 空のセグメント（`/users//` など）には、`:名前` はあてはまらない
- `/files/*` は `/files/` と `/files/a/b` にあてはまり、`/files` にはあてはまらない。`*` の値は、残りのセグメントを1つずつ `decodeURIComponent` してから `/` でつないだもの（`/files/a/b` なら `'a/b'`、`/files/` なら `''`）
- `pathname` が `'/'` なら、セグメントは0個として比べる（パターン `/` にだけあてはまる）
- セグメントの数が違えば（`*` が無いとき）、`null`
- パラメータの名前が `constructor` や `__proto__` でも、正しく値を入れられるようにする（ヒント: `Object.create(null)`）

**`comparePatterns(a, b)`**: `sort` に渡すと、具体的なパターンが先に並ぶ比べ方。前のセグメントから比べて「静的 → `:名前` → `*`」の順（静的を 0、`:名前` を 1、`*` を 2 として、最初に違ったセグメントの差 `a の値 - b の値` を返す）。短い方の長さまで同じなら、セグメントの多い方が先（`b の長さ - a の長さ` を返す）。

[pattern.mjs](pattern.mjs) の `matchPath` には、よく見る正規表現の書き方が入っています。いくつかのテストは通りますが、まちがいがあります。

```sh
$ node --test pattern.test.mjs
```

最初は 11 個のうち 7 個が失敗します。すべて通れば完成です。

ヒント1（使うもの）: `split('/')`・`slice`・`startsWith`、正規表現 `/^[A-Za-z_][A-Za-z0-9_]*$/`（第11章10節）、`decodeURIComponent`（本文3.5節）、`Object.create(null)`（プロトタイプの無いオブジェクト。`__proto__` という名前のキーも、ふつうのキーとして入る）、`sort` に渡す比べる関数（第11章7.2節）。

ヒント2（手順）:

1. `parsePattern`: `/` で始まらなければ `TypeError`。`/` だけなら `[]`。`pattern.slice(1).split('/')` を `map` で、`''` なら `TypeError`、`*` なら（最後でなければ `TypeError`）`{ type: 'rest' }`、`:` で始まれば名前を確かめて `{ type: 'param', name }`、それ以外は `{ type: 'static', value }`
2. `matchPath`: パターンが文字列なら `parsePattern` する。パスも同じように分ける（`/` なら `[]`）。`params` は `Object.create(null)`
3. パターンのセグメントを前から見る。`rest` なら、パスの残りが1つ以上あれば、残りを `decodeURIComponent` して `/` でつなぎ `params['*']` に入れて返す（無ければ `null`）
4. それ以外は、パスの同じ番号のセグメントが無いか `''` なら `null`。`decodeURIComponent` で戻し、`static` なら比べて違えば `null`、`param` なら `params[名前]` に入れる
5. 最後に、パスのセグメントの数がパターンと同じなら `params`、違えば `null`
6. `comparePatterns`: 種類に順位（静的 0・`:名前` 1・`*` 2）を付け、前から順位の差を見る。差があればそれを返す。最後まで同じなら `b の長さ - a の長さ`

ヒント3（骨組み）:

```js
export function matchPath(pattern, pathname) {
  const segments = typeof pattern === 'string' ? parsePattern(pattern) : pattern;
  const parts = pathname === '/' ? [] : pathname.slice(1).split('/');
  const params = Object.create(null);
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (seg.type === 'rest') {
      if (parts.length <= i) return null;
      params['*'] = parts.slice(i).map(decodeURIComponent).join('/');
      return params;
    }
    const part = parts[i];
    if (part === undefined || part === '') return null;
    const value = /* ? */;
    if (seg.type === 'static') {
      if (value !== seg.value) return null;
    } else {
      /* ? */
    }
  }
  return parts.length === segments.length ? params : null;
}

const RANK = { static: 0, param: 1, rest: 2 };
export function comparePatterns(a, b) {
  const sa = typeof a === 'string' ? parsePattern(a) : a;
  const sb = typeof b === 'string' ? parsePattern(b) : b;
  for (let i = 0; i < Math.min(sa.length, sb.length); i++) {
    const d = /* ? */;
    if (d !== 0) return d;
  }
  return sb.length - sa.length;
}
```

### 問題6 Router

**目的**: 問題2・5の部品を使って、`router.get('/users/:id', …)` のように登録できる Router のクラスを完成させます。第5部の Express の `app.get` と同じ形です。

**作るもの**: [router.mjs](router.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `class Router` | クラス | ルートを登録し、`handle(req, res)` で合うハンドラを呼ぶクラス（`handle` を書く） | する |

**関数の形**（クラスのメソッド）:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `router.add(method, pattern, handler)` | メソッド（小文字でもよい。大文字にして持つ）、パターン、`(req, res, params)` で呼ばれるハンドラ | `this`（`router.get(…).post(…)` とつなげるため） | パターンが間違っていれば `parsePattern` の `TypeError` |
| `router.get(pattern, handler)` など | （もう書いてあります。`add` を呼ぶだけ） | `this` | 同じ |
| `router.handle(req, res)` | `req`・`res` | **Promise**（`async` のアロー関数のフィールド。`await` すると `undefined`） | Promise が失敗する（reject）: 下の仕様の `HttpError(400・404・405)`、ハンドラの失敗 |

模範解答は、同じ処理をまとめるために、クラスの中に次の2つも作っています（名前や分け方は自由です）。

| 名前 | 種類 | 何をするか |
| --- | --- | --- |
| `#matchAll(pathname)` | プライベートのメソッド | パスがあてはまるルートを全部、`[route, params]` の配列で返す（具体的な順）。`URIError` は `HttpError(400)` にする。308 を調べるときにも使う |
| `pick(m)` | `handle` の中のアロー関数 | あてはまったルートの中から、メソッドが `m` のものを探す |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `parsePattern`・`matchPath`・`comparePatterns` | 問題5 | パターンを分ける・あてはめる（壊れた `%xx` は `URIError`）・具体さを比べる |
| `HttpError(status, message, { headers })` | 第17章 問題5（`#ch17/app.mjs`） | 投げると、`createApp` がそのステータスと文の JSON を返す |
| 配列の `sort((a, b) => …)` | 第11章7.2節 | 比べる関数が負なら `a` が先。値が同じものは元の順のまま（安定） |
| `#名前` のフィールド・メソッド | 第11章5節 | クラスの外から見えないもの |


[router.mjs](router.mjs) の `Router` の `handle` を完成させてください。`router.get('/users/:id', (req, res, params) => ...)` のように登録し、`createApp(router.handle)` でサーバにします。

仕様:

1. `req.url` が `/` で始まらなければ、`HttpError(400, 'リクエストの対象が正しくありません')` を投げる。`new URL('http://localhost' + req.url)` で読み、`req.pathname`（`pathname`）と `req.query`（`searchParams`）に入れる
2. ルートは、**登録した順ではなく、具体的な順**（問題5の `comparePatterns`）に試す。同じ具体さなら登録順。そのために、**`add` も変えます**: 登録するときに `parsePattern(pattern)` で分けたもの（`segments`）もルートに入れ、入れるたびに `comparePatterns` で並べ直す
3. メソッドが同じで、パスがあてはまるルートのうち、いちばん具体的なものを選び、`handler(req, res, params)` を `await` する。`req.params` にも `params` を入れる。ハンドラの失敗は、そのまま外に伝える（`createApp` が 500 にする）
4. HEAD で、HEAD のルートが無ければ、GET のルートを使う
5. パスがあてはまるルートはあるが、メソッドがどれとも違うときは `Allow` ヘッダを作る。あてはまったルートのメソッドに、GET があれば HEAD を、そして OPTIONS を足し、`GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS` の順に並べる
   - OPTIONS なら、204 と `Allow` を返す（本文なし）
   - それ以外は `HttpError(405, 'このメソッドは使えません', { headers: { Allow } })` を投げる
6. どのルートにもあてはまらないとき（メソッドは見ない）、最後の `/` を付けた（`/` で終わっていれば取った）パスがどれかにあてはまるなら、**308** で `Location: そのパス + クエリ（url.search）` と `Content-Length: 0` を返す（本文なし）。ただし、取った結果が空（`''`）になるときと、`//` で始まる案内先は作らない。それも無ければ `HttpError(404, 'ありません')`
7. 壊れた `%xx`（`matchPath` が投げる `URIError`）は `HttpError(400, 'URL の %xx の形が正しくありません')`。`URIError` 以外の例外は、そのまま投げる

```sh
$ node --test router.test.mjs
```

最初は 14 個のうち 10 個が失敗します。すべて通れば完成です。テストは、第17章の `createApp` と `send.mjs` の模範解答を使います。

ヒント1（使うもの）: 問題5の `parsePattern`・`matchPath`・`comparePatterns`、本文7節の 405・HEAD・OPTIONS・308、第17章の `HttpError`、`new Set`・配列の `filter`・`find`、`URIError`。

ヒント2（手順）:

1. `add` で、ルートに `segments: parsePattern(pattern)` を足し、`push` の後に `comparePatterns` で並べ直す（`sort` は同じ順位なら元の順を保つので、登録順も残る）
2. パスにあてはまるルートを全部集める `#matchAll(pathname)` を作る。`matchPath` が `URIError` を投げたら `HttpError(400)` にする
3. `handle` の最初で `req.url` を確かめ、`URL` にして `req.pathname`・`req.query` に入れる
4. 集めたルートが0個なら、最後の `/` を付けた（取った）パスで `#matchAll` し直す。あれば 308、無ければ `HttpError(404)`
5. 集めた中からメソッドがあうものを `find`。無くて HEAD なら GET を探す
6. それでも無ければ `Allow` を作る（集めたルートのメソッド + GET があれば HEAD + OPTIONS を、決めた順に `filter`）。OPTIONS なら 204、それ以外は `HttpError(405, …, { headers: { Allow } })`
7. 見つかったら `req.params = params` にして `await handler(req, res, params)`

ヒント3（骨組み）:

```js
const ORDER = ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'];

handle = async (req, res) => {
  if (!req.url.startsWith('/')) throw new HttpError(400, 'リクエストの対象が正しくありません');
  const url = new URL(`http://localhost${req.url}`);
  req.pathname = url.pathname;
  req.query = url.searchParams;

  const matched = this.#matchAll(url.pathname); // [[route, params], …]
  if (matched.length === 0) {
    const alt = url.pathname.endsWith('/') ? url.pathname.slice(0, -1) : `${url.pathname}/`;
    if (alt !== '' && !alt.startsWith('//') && this.#matchAll(alt).length > 0) {
      res.writeHead(308, { Location: /* ? */, 'Content-Length': 0 });
      res.end();
      return;
    }
    throw new HttpError(404, 'ありません');
  }
  const pick = (m) => matched.find(([route]) => route.method === m);
  let hit = pick(req.method);
  if (!hit && req.method === 'HEAD') hit = /* ? */;
  if (!hit) {
    const methods = new Set(matched.map(([route]) => route.method));
    if (methods.has('GET')) methods.add('HEAD');
    methods.add('OPTIONS');
    const allow = ORDER.filter((m) => methods.has(m)).join(', ');
    /* ? OPTIONS なら 204、それ以外は 405 */
  }
  const [route, params] = hit;
  req.params = params;
  await route.handler(req, res, params);
};
```

### 問題7 クエリを決めた形で読む

**目的**: クエリを「名前・型・既定の値」の表（schema）どおりに読む関数を作ります。第5部 第25章で、Zod を使って同じことをします。

**作るもの**: [query.mjs](query.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `convert(key, raw, rule)` | 関数 | 1つの値を、規則（`int`・`enum` など）に合わせて変換する。`{ value }` か `{ error }` を返す | しない |
| `parseQuery(searchParams, schema, { strict = false } = {})` | 関数 | schema のとおりにクエリを読んだオブジェクトを返す（間違いは `QueryError`） | する |
| `fail(key, message)` | 関数 | `parseQuery` の中で、間違いを `errors` の配列に足す（何か所からも呼ぶのでまとめる） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `parseQuery(searchParams, schema, { strict })` | `URLSearchParams`、スキーマのオブジェクト、オプション（省略できる） | 読んだ値のオブジェクト（**Promise ではない**） | 間違いが1つでもあれば `QueryError` を投げる。スキーマの `type` が4つのどれでもなければ `` TypeError(`知らない type です: ${type}`) `` |
| `convert(key, raw, rule)` | キーの名前、1つの値の文字列、そのキーの規則 | `{ value: 変換した値 }` か `{ error: 間違いの文 }` | 知らない `type` なら `TypeError` |
| `fail(key, message)` | キー、文 | 何も返さない。`errors` に `{ key, message }` を足す | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `QueryError(errors)` | （もう書いてあります） | `new QueryError([{ key, message }, …])` で作る 400 の `HttpError`。`err.errors` に配列が入る |
| `searchParams.getAll('tag')`・`searchParams.keys()` | 本文3.4節 | 同じ名前の値を全部、配列で（無ければ `[]`）・すべてのキー（同じキーは何回も出る） |
| `Object.entries(schema)`・`Object.hasOwn(schema, key)` | 第11章 | `[キー, 規則]` の組を順に・そのキーがスキーマにあるか |
| `Number.isSafeInteger(n)` | 第11章1節 | 正確に表せる整数か（`'99999999999999999999'` は false） |


[query.mjs](query.mjs) の `parseQuery(searchParams, schema, { strict })` を作ってください。

```js
parseQuery(req.query, {
  page: { type: 'int', default: 1, min: 1, max: 1000 },
  sort: { type: 'enum', values: ['new', 'old'], default: 'new' },
  done: { type: 'bool' },
  tag: { type: 'string', multiple: true, maxLength: 30 },
});
```

**スキーマの書き方**

| キー | 意味 |
| --- | --- |
| `type` | `'int'`（`-?` と数字だけ。安全な整数の範囲）・`'bool'`（`true`・`false`・`1`・`0`）・`'enum'`（`values` のどれか）・`'string'` |
| `default` | 無いときの値。`default` も無ければ、結果にそのキーを作らない（`multiple` なら空の配列） |
| `required` | `true` なら、無いときに間違い |
| `min`・`max` | `int` の範囲 |
| `maxLength` | `string` の最大の文字数（絵文字も1文字。ヒント: `[...s].length`） |
| `multiple` | `true` なら `getAll` で全部読んで配列にする。`false` なら、2つ以上あれば間違い |

- `?page=` のように値が空なのは「指定した」ことになる。`int` なら間違い
- キーはスキーマの順に見る。`errors` も、その順に入る（`strict` の間違いは最後）
- `int` は、形（`-?` と数字だけ）→ 安全な整数か → `min` → `max` の順に確かめ、最初の間違いだけを `errors` に入れる
- `multiple: true` のキー: 値を1つずつ変換し、間違ったものは `errors` に入れて、正しいものだけを配列にする。値が0個なら、`required` なら間違い。`default` があればそれを、無ければ空の配列を入れる
- `multiple` でないキー: 2つ以上なら間違い（そのキーは結果に入れない）。0個なら、`required` なら間違い、`default` があればそれを入れ、どちらでもなければ何も入れない。1つなら変換する
- 間違いは**全部集めてから**、`QueryError`（400 の `HttpError`。もう書いてあります）で投げる。`err.errors` は `[{ key, message }]`
- `strict: true` なら、スキーマに無いキーも間違いにする（`pgae=2` のような打ち間違いに気付ける）

入力と結果の例（スキーマは上の4つ）:

| クエリ | 結果 |
| --- | --- |
| （無し） | `{ page: 1, sort: 'new', tag: [] }`（`done` は `default` が無いので作らない） |
| `?page=3&done=1&tag=a&tag=b` | `{ page: 3, sort: 'new', done: true, tag: ['a', 'b'] }` |
| `?page=0&sort=x&done=yes` | `QueryError`。`err.errors` の `key` は `page`・`sort`・`done` の3つ |
| `?page=1&page=2` | `QueryError`（`page` は1つだけ） |
| `?pgae=2`（`strict: true`） | `QueryError`（`key` は `pgae`） |

間違いの文（`message`）は、次のように書くと分かりやすくなります（テストは `key` と、`message` が文字列で `err.message` に入っていることだけを確かめます）。

| 間違い | 文の例 |
| --- | --- |
| 整数の形でない | `page は整数で指定してください` |
| 安全な整数でない | `page が大きすぎます` |
| 範囲の外 | `page は 1 以上にしてください`・`page は 1000 以下にしてください` |
| bool でない | `done は true か false で指定してください` |
| enum に無い | `sort は new・old のどれかにしてください` |
| 長すぎる | `tag は 30 文字以内にしてください` |
| `required` で無い | `page を指定してください` |
| 2つ以上（`multiple` でない） | `page は1つだけ指定してください` |
| スキーマに無い（`strict`） | `知らないパラメータです: pgae` |

```sh
$ node --test query.test.mjs
```

[query.mjs](query.mjs) には、よく見る書き方が入っていますが、テストは1つも通りません（10 個すべて失敗）。すべて通れば完成です。

考えてみてください: `Number(raw) || rule.default` は、どんな値で困るでしょう（`?page=0` と `?page=abc` を比べてください）。

ヒント1（使うもの）: `searchParams.getAll(キー)`・`searchParams.keys()`（本文3.4節）、`Object.entries`・`Object.hasOwn`、正規表現 `/^-?\d+$/`、`Number.isSafeInteger`、`[...s].length`（第11章1.6節）、`switch`。

ヒント2（手順）:

1. 1つの値を型に合わせて直す `convert(key, raw, rule)` を作る。うまくいけば `{ value }`、だめなら `{ error: 文 }` を返す（`int` は正規表現 → `Number` → `isSafeInteger` → `min`・`max`、`bool` は4つの文字列、`enum` は `values.includes`、`string` は `maxLength`）
2. `parseQuery` で、`result = {}` と `errors = []` を作り、`Object.entries(schema)` を1つずつ見る
3. `searchParams.getAll(key)` で全部の値を取る。`multiple` なら、1つずつ `convert` して配列に。`multiple` でなければ、2つ以上なら間違い、0 個なら `required`・`default` を見る、1つなら `convert`
4. `strict` なら、`searchParams.keys()` のうち `Object.hasOwn(schema, key)` でないものを間違いにする
5. `errors` が1つでもあれば `throw new QueryError(errors)`、無ければ `result`

ヒント3（骨組み）:

```js
function convert(key, raw, rule) {
  switch (rule.type) {
    case 'int': {
      if (!/^-?\d+$/.test(raw)) return { error: `${key} は整数で指定してください` };
      const n = Number(raw);
      if (!Number.isSafeInteger(n)) return { error: `${key} が大きすぎます` };
      if (rule.min !== undefined && n < rule.min) return { error: `${key} は ${rule.min} 以上にしてください` };
      /* ? max */
      return { value: n };
    }
    case 'bool': /* ? */
    case 'enum': /* ? */
    case 'string': /* ? */
  }
}

export function parseQuery(searchParams, schema, { strict = false } = {}) {
  const result = {};
  const errors = [];
  for (const [key, rule] of Object.entries(schema)) {
    const raws = searchParams.getAll(key);
    if (rule.multiple) { /* ? 1つずつ convert して配列に */ continue; }
    if (raws.length > 1) { errors.push({ key, message: `${key} は1つだけ指定してください` }); continue; }
    if (raws.length === 0) { /* ? required・default */ continue; }
    const r = convert(key, raws[0], rule);
    if (r.error) errors.push({ key, message: r.error });
    else result[key] = r.value;
  }
  /* ? strict */
  if (errors.length > 0) throw new QueryError(errors);
  return result;
}
```

---

## 発展

### 問題8 ミドルウェアをつなぐ compose

**目的**: 本文10節のミドルウェアを、何個でもつなげる `compose` を作ります。第5部の Express のミドルウェアの仕組みと同じです。

**作るもの**: [compose.mjs](compose.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `compose(...middlewares)` | 関数 | ミドルウェアを順に呼ぶ1つの関数を返す（`next()` で次へ進む） | する |
| `dispatch(i)` | 関数 | `compose` が返す関数の中で、`i` 番目のミドルウェアを呼ぶ。`next` として次の番号の `dispatch` を渡す | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `compose(...middlewares)` | ミドルウェア（`(req, res, next) => …` の関数）をいくつでも | 1つの関数 `(req, res, last) => Promise`（**`compose` 自身は Promise ではない**） | 関数でないものがあれば、すぐに `TypeError('ミドルウェアは関数にしてください')` |
| 返した関数 `(req, res, last)` | `req`・`res`、最後に呼ぶ関数（省略できる） | **Promise**（`await` すると `undefined`） | Promise が失敗する（reject）: ミドルウェアの失敗、`next()` の2回目 |
| `dispatch(i)` | 番号 | **Promise**（`async function` にする） | 同じ |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `async function` | 第12章4節 | 中で `throw` すると、返す Promise が失敗する。同期の例外も Promise の失敗にそろう |
| クロージャ | 第11章3.2節 | `compose` が返した関数を呼ぶたびに、`called`（どこまで進んだか）を新しく作れば、同時に何回呼んでも混ざらない |


本文10節のミドルウェアを、何個でもつなげる `compose(...middlewares)` を [compose.mjs](compose.mjs) に作ってください。

```js
const app = compose(timing, poweredBy, auth);
await app(req, res, handler); // 最後に handler を呼ぶ
```

仕様:

1. 返り値は `(req, res, last?) => Promise`。ミドルウェアを前から順に `(req, res, next)` で呼ぶ
2. `next()` は Promise を返し、**後ろのミドルウェア（と `last`）が全部終わってから**解決される
3. `next()` を呼ばなければ、後ろは動かない
4. 最後のミドルウェアが `next()` を呼んだら `last(req, res)` を呼ぶ（`last` が無ければ何もしない）
5. ミドルウェアの失敗（同期の `throw` も）は、返り値の Promise の rejected になる。外側のミドルウェアは `try { await next() } catch` で受け取れる
6. 1つのミドルウェアの中で `next()` を2回呼んだら、`Error('next() が2回呼ばれました')` で失敗する
7. `compose` の結果を、別の `compose` の中でミドルウェアとして使える。同じ結果を、同時に何回呼んでもよい
8. 関数でないものを渡したら、`compose` を呼んだときに `TypeError`

```sh
$ node --test compose.test.mjs
```

[compose.mjs](compose.mjs) には、`next` を待たない書き方が入っています。最初は 11 個のうち 7 個が失敗します。すべて通れば完成です。

考えてみてください: 仕様の 6 が無いと、どんなことが起きるでしょう（ヒント: 2回目の `next()` で、ハンドラがもう一度動くと、レスポンスは？）。

ヒント1（使うもの）: 本文10節のミドルウェアと `await next()`、async 関数（同期の `throw` も rejected の Promise になる）、クロージャ（第11章3.2節）。

ヒント2（手順）:

1. `compose` の最初で、どれかが関数でなければ `TypeError`
2. `(req, res, last) => …` を返す。その中で、「`i` 番目を呼ぶ」async 関数 `dispatch(i)` を作る
3. `dispatch(i)` は、`i` が `middlewares.length` なら `last`、そうでなければ `middlewares[i]` を呼ぶ関数にする（無ければ何もしない）
4. 呼ぶときの `next` は `() => dispatch(i + 1)`。`await fn(req, res, next)` とすると、後ろが全部終わるまで待てる
5. 2回呼ばれたことを知るために、「どこまで進んだか」の番号 `called` を覚えておき、`i <= called` なら `Error('next() が2回呼ばれました')`。`called` は `composed` を呼ぶたびに作り直す（同時に何回呼んでもよいように）

ヒント3（骨組み）:

```js
export function compose(...middlewares) {
  for (const fn of middlewares) {
    if (typeof fn !== 'function') throw new TypeError('ミドルウェアは関数にしてください');
  }
  return function composed(req, res, last) {
    let called = -1;
    async function dispatch(i) {
      if (i <= called) throw new Error('next() が2回呼ばれました');
      called = i;
      const fn = i === middlewares.length ? last : middlewares[i];
      if (!fn) return;
      await fn(req, res, /* ? */);
    }
    return dispatch(0);
  };
}
```

### 問題9 if 文のタスク API のバグを直す

**目的**: if 文でルーティングしているタスクの API のバグを、確認スクリプトの `[NG]` を手がかりに見つけて直します。

**作るもの**: 直した [buggy-tasks.mjs](buggy-tasks.mjs)。模範解答は、直すときに補助の関数を2個足しています。名前を見ると直し方のヒントになってしまうので、一覧は模範解答で見てください。関数を足さずに直してもかまいません。

[buggy-tasks.mjs](buggy-tasks.mjs) は、if 文でルーティングしているタスクの API です。確認スクリプトを動かすと、21 個のうち 13 個が失敗します。

```sh
$ bash check-tasks.sh
```

| メソッドとパス | 返すもの |
| --- | --- |
| `GET /api/tasks` | 一覧。`?done=true`・`?done=false` で絞れる |
| `GET /api/tasks/:id` | 1件。無ければ 404 |
| `DELETE /api/tasks/:id` | 消して 204 |
| `GET /api/tags/:name` | そのタグが付いたタスクの一覧 |
| `GET /admin/stats` | 件数。`X-Admin-Token: dev-only-token` ヘッダが無ければ 403 |

あわせて、405 と `Allow`、HEAD、最後の `/` の 308、壊れた `%xx` の 400 も確かめます。

直し方は自由です。if 文のまま直してもよいし、問題6の Router で書き直してもかまいません（模範解答は Router で書き直しています）。

**管理用のページの確かめ方について**: 確認スクリプトの 18・19 は、`curl --path-as-is` で `/./admin/stats` と `//x/admin/stats` を送り、トークンが無いのに管理用のページが返ってしまわないかを確かめます。本文3.3節の「チェックと選ぶ処理で違う文字列を見ている」問題です。このような確かめ方は、**自分の Mac の中で動かしている、自分のサーバ**だけに使ってください。

`dev-only-token` は練習用の決まった値です。本物のアプリでは、トークンをコードに書かず、比べ方にも気をつけます（第10部）。

ヒント1（使うもの）: 本文2節の if 文のルーティング、3.3節（チェックと選ぶ処理で同じ `pathname` を見る）、3.5節（`decodeURIComponent` と `URIError`）、7節（405・HEAD・308）。Router で書き直すなら問題6の `Router`。

ヒント2（手順）:

1. `bash check-tasks.sh` の `[NG]` を上から読み、「どのパスの、何が違うか」をメモする
2. 管理用のページの確かめ（18・19）が失敗するなら、トークンを確かめる `if` と、ページを選ぶ `if` が、同じ文字列（`new URL(…).pathname`）を見ているかを調べる
3. 405 と `Allow`、HEAD、最後の `/` は、if 文で全部書くと長くなります。問題6の `Router` に、5つのルートを登録し直すのが近道です
4. 管理用のページは、ハンドラの中で `req.headers['x-admin-token']` を確かめて、違えば `HttpError(403)`（Router が選んだ後で確かめるので、すり抜けない）

ヒント3（骨組み）: Router で書き直すときの形です。

```js
const router = new Router();
router.get('/api/tasks', (req, res) => { /* ? done で絞って sendJson */ });
router.get('/api/tasks/:id', (req, res, { id }) => { /* ? 無ければ HttpError(404) */ });
router.delete('/api/tasks/:id', (req, res, { id }) => { /* ? 消して noContent(res) */ });
router.get('/api/tags/:name', (req, res, { name }) => { /* ? */ });
router.get('/admin/stats', (req, res) => {
  if (req.headers['x-admin-token'] !== 'dev-only-token') throw new HttpError(403, '管理用のトークンが必要です');
  /* ? */
});
http.createServer(createApp(router.handle)).listen(PORT, '127.0.0.1');
```

