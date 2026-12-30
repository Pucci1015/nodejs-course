# 第15章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part03/ch15-node-api/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part03/ch15-node-api/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | JSON のファイルを読み書きする | [json-files.mjs](json-files.mjs)、[json-files.test.mjs](json-files.test.mjs) | 3 |
| 2 | 基本 | イベントを出すカウンタ | [step-counter.mjs](step-counter.mjs)、[step-counter.test.mjs](step-counter.test.mjs) | 5 |
| 3 | 基本 | 開発の環境を調べる CLI（第1部から移した問題） | [env-report.mjs](env-report.mjs)、[env-report.test.mjs](env-report.test.mjs) | 4, 8 |
| 4 | 基本 | path と Buffer の結果を予想する（調べる問題） | [predict.mjs](predict.mjs) | 2, 6 |
| 5 | 応用 | 途中で落ちても壊れない書き込みと、取りこぼさない更新 | [atomic.mjs](atomic.mjs)、[atomic.test.mjs](atomic.test.mjs) | 3.4 |
| 6 | 応用 | バイトのチャンクを1行ずつにする Transform | [lines.mjs](lines.mjs)、[lines.test.mjs](lines.test.mjs) | 6, 7 |
| 7 | 応用 | EventEmitter で進み具合を知らせる仕事の列 | [job-queue.mjs](job-queue.mjs)、[job-queue.test.mjs](job-queue.test.mjs) | 5 |
| 8 | 発展 | 大きなログ（.gz も）を少しずつ集計する | [log-stream.mjs](log-stream.mjs)、[log-stream.test.mjs](log-stream.test.mjs) | 7 |
| 9 | 発展 | フォルダの大きさを数える（du の小さな版） | [dir-size.mjs](dir-size.mjs)、[dir-size.test.mjs](dir-size.test.mjs) | 3 |

**発展**（8・9）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

関数を作る問題は、`○○.mjs` の「ここを書く」を埋め、`node --test ○○.test.mjs` ですべてのテストが通れば完成です（第11章と同じです）。テスト用のファイルは OS の一時フォルダに作り、最後に消します。

---

## 基本

### 問題1 JSON のファイルを読み書きする

**目的**: JSON のファイルの読み書きと、フォルダの中の一覧を、エラーの code を見て扱う関数にします。成果物のメモの CLI でも使う部品です。

**作るもの**: [json-files.mjs](json-files.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `readJson(file, fallback)` | 関数 | JSON のファイルを読む。ファイルが無ければ `fallback` を返す | する |
| `writeJson(file, data)` | 関数 | 値を JSON にしてファイルに書く | する |
| `listMarkdown(dir)` | 関数 | フォルダの中の `.md` のファイルの名前を並べて返す | する |

設定やデータを JSON のファイルに保存する、という場面はとても多くあります（成果物のメモの CLI でも使います）。[json-files.mjs](json-files.mjs) に、3つの関数を作ってください。3つとも `async` の関数です（Promise を返す）。

**関数 `readJson(file, fallback)`**

| 項目 | 内容 |
| --- | --- |
| 引数 `file` | 読むファイルのパス |
| 引数 `fallback` | ファイルが無いときに返す値（何でもよい） |
| 戻り値 | ファイルの中身を `JSON.parse` した値。ファイルが無い（`err.code` が `'ENOENT'`）ときだけ `fallback` |
| エラー | それ以外の失敗は、受け取ったエラーをそのまま投げ直す。JSON として読めない → `JSON.parse` の `SyntaxError`、フォルダを渡した → `readFile` の `EISDIR` |

**関数 `writeJson(file, data)`**

| 項目 | 内容 |
| --- | --- |
| 引数 `file`・`data` | 書くファイルのパスと、書く値 |
| 戻り値 | なし（Promise が終わればよい） |
| やること | `data` を2文字の字下げの JSON にし、最後に改行 `\n` を1つ付けて書く。`file` のあるフォルダが無ければ、途中のフォルダも作る |

例: `writeJson(file, { a: 1, b: [2] })` の後、ファイルの中身は次の文字列になります。

```
{
  "a": 1,
  "b": [
    2
  ]
}
（ここに改行が1つ）
```

**関数 `listMarkdown(dir)`**

| 項目 | 内容 |
| --- | --- |
| 引数 `dir` | 調べるフォルダ |
| 戻り値 | `dir` の**すぐ下**にある、名前が `.md` で終わる**ファイル**の名前（パスではなく名前だけ）を、名前の順に並べた配列。`.md` で終わる名前の**フォルダ**は入れない。下のフォルダの中は見ない |

例: `dir` の中が `b.md`（ファイル）・`a.md`（ファイル）・`c.txt`（ファイル）・`old.md`（フォルダ）なら、`['a.md', 'b.md']`。

**考えなくてよいこと**: `dir` が無いとき（`readdir` のエラーのままでよい）、`writeJson` で書けないとき、`data` が JSON にできない値のとき。

```sh
$ node --test json-files.test.mjs
ℹ pass 8
ℹ fail 0
```

書く前は、8個すべてが失敗します。

ヒント1（使うもの）: 本文3.2節の `fs.readFile(file, 'utf8')`・`fs.writeFile`・`fs.mkdir(…, { recursive: true })`・`fs.readdir(dir, { withFileTypes: true })`、本文3.3節の `err.code`、`path.dirname`（本文2節）、`JSON.parse`・`JSON.stringify`、配列の `filter`・`map`・`toSorted`（第11章7節）、文字列の `endsWith`（その文字で終わるか）。

ヒント2（手順）:

- `readJson`: `try` の中で読んで `JSON.parse` して返す。`catch (err)` の中で、`err.code === 'ENOENT'` なら `return fallback;`、そうでなければ `throw err;`（受け取ったエラーを投げ直す。第11章9節）
- `writeJson`: `JSON.stringify(data, null, 2)` は「2文字の字下げで JSON にする」書き方です（2つ目の `null` は今は使わない引数）。最後に `+ '\n'`。書く前に `fs.mkdir(path.dirname(file), { recursive: true })`
- `listMarkdown`: `readdir` の要素 `e` は `e.name`（名前）と `e.isFile()` を持っています（本文3.2節の `link-check.mjs`）。「ファイルで、`.md` で終わる」ものだけを残し（`filter`）、名前だけにして（`map`）、並べる（`toSorted()`）

ヒント3（骨組み）:

```js
export async function readJson(file, fallback) {
  try {
    const text = await fs.readFile(file, 'utf8');
    return /* ? */;
  } catch (err) {
    if (/* 無いとき */) return fallback;
    throw err;
  }
}

export async function writeJson(file, data) {
  await fs.mkdir(/* ? */, { recursive: true });
  await fs.writeFile(file, /* ? */);
}

export async function listMarkdown(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  return entries
    .filter((e) => /* ? */)
    .map((e) => /* ? */)
    .toSorted();
}
```

### 問題2 イベントを出すカウンタ

**目的**: EventEmitter を継承して、イベントを出すクラスを作ります。Node.js の多くの部品（サーバ・Stream）が、同じ形でイベントを出しています。

**作るもの**: [step-counter.mjs](step-counter.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `class StepCounter` | クラス | 数を数え、決まったときにイベントを出すクラス（メソッドとイベントは問題の表のとおり） | する |

[step-counter.mjs](step-counter.mjs) に、EventEmitter を継承したクラス `StepCounter` を作ってください。使う側から見ると、次のように動きます。

```js
const counter = new StepCounter(3);           // 3 になったら知らせる
counter.on('change', (v) => console.log('change', v));
counter.on('limit', (v) => console.log('limit', v));
counter.on('reset', (before) => console.log('reset', before));
console.log(counter.value);                   // 0
counter.increment();                          // change 1
counter.increment();                          // change 2
console.log(counter.increment());             // change 3 → limit 3 → 3（戻り値）
counter.increment();                          // change 4（limit は出ない。ちょうど 3 のときだけ）
counter.reset();                              // reset 4
```

| 作るもの | 内容 |
| --- | --- |
| `new StepCounter(limit)` | 作る。`limit` は数。最初の値は 0 |
| `counter.value` | 今の値（読むだけ。`counter.value = 5` のような代入は考えなくてよい） |
| `increment()` | 値を 1 増やし、`'change'` を新しい値を付けて出す。新しい値が**ちょうど** `limit` なら、続けて `'limit'` も新しい値を付けて出す。最後に新しい値を返す |
| `reset()` | 値を 0 に戻し、`'reset'` を**戻す前の値**を付けて出す。戻り値は無い |

- イベントは `increment()`・`reset()` の中で、その場で（同期で）出す
- `reset()` の後、もう一度 `limit` に届いたら、また `'limit'` を出す

```sh
$ node --test step-counter.test.mjs
ℹ pass 7
ℹ fail 0
```

書く前は、7個すべてが失敗します。

ヒント1（使うもの）: `class … extends EventEmitter`・`constructor` の中の `super()`（第11章5.3節の継承）、`this.emit(名前, 値)`（本文5節の `emitter.mjs`）、private のフィールド `#value` と `get value()`（第11章5.2節）。

ヒント2（手順）:

- `#value = 0;` と `#limit;` のフィールドを作り、`constructor(limit)` の中で、まず `super();`（EventEmitter の準備）、次に `this.#limit = limit;`
- `get value() { return this.#value; }` で、外から `counter.value` で読めるようにする（`#value` は外から見えないので、代入はされない）
- `increment()` は「増やす → change を出す → ちょうど limit なら limit を出す → 返す」の順
- `reset()` は、0 にする**前に**今の値を変数に取っておく

ヒント3（骨組み）:

```js
export class StepCounter extends EventEmitter {
  #value = 0;
  #limit;

  constructor(limit) {
    super();
    this.#limit = limit;
  }

  get value() {
    return this.#value;
  }

  increment() {
    this.#value++;
    this.emit(/* ? */);
    if (/* ちょうど limit */) {
      this.emit(/* ? */);
    }
    return this.#value;
  }

  reset() {
    const before = /* ? */;
    this.#value = 0;
    this.emit(/* ? */);
  }
}
```

### 問題3 開発の環境を調べる CLI

**目的**: 子プロセスでコマンドを動かして、開発の環境（Node.js や npm の版など）を集める CLI を作ります。「動かない」と相談するときに貼る情報です。

**作るもの**: [env-report.mjs](env-report.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `commandVersion(cmd, args = ['--version'])` | 関数 | コマンドを動かして、版の文字を返す（無ければ `null`） | する |
| `envReport()` | 関数 | 環境の情報を集めたオブジェクトを返す | する |

第1部で「動かない」と相談するときは、Node.js や npm のバージョンを書き添えるのが大切でした。それを自動で集める CLI を作ります。[env-report.mjs](env-report.mjs) を完成させてください。

**関数 `commandVersion(cmd, args = ['--version'])`**（`async`）

| 項目 | 内容 |
| --- | --- |
| 引数 `cmd` | 動かすコマンドの名前（`'npm'`・`'git'` など） |
| 引数 `args` | コマンドに渡す引数の配列。省いたら `['--version']` |
| 戻り値 | コマンドが標準出力に書いた文字列の、前後の空白・改行を取ったもの。コマンドが見つからない（`err.code` が `'ENOENT'`）ときは `null` |
| エラー | それ以外の失敗（コマンドが 0 以外の終了コードで終わった、など）は、受け取ったエラーをそのまま投げ直す |

| 呼び出し | 戻り値（例） |
| --- | --- |
| `commandVersion('node')` | `'v24.11.0'` |
| `commandVersion('node', ['-p', '1 + 1'])` | `'2'` |
| `commandVersion('no-such-command-xyz')` | `null` |
| `commandVersion('node', ['-e', 'process.exit(3)'])` | エラーを投げる（終了コード 3） |

**関数 `envReport()`**（`async`）: 次の6つのキーを持つオブジェクトを返します。

| キー | 値 | 調べ方 |
| --- | --- | --- |
| `node` | `'v24.11.0'` など | `process.version`（本文4節） |
| `npm` | `'11.6.1'` など。入っていなければ `null` | `commandVersion('npm')` |
| `git` | `'git version 2.50.1 (Apple Git-155)'` など。入っていなければ `null` | `commandVersion('git')` |
| `platform` | `'darwin'` など | `process.platform` |
| `arch` | `'arm64'` など | `process.arch` |
| `home` | `'/Users/alice'` など | `os.homedir()`（本文8.1節） |

**直接実行したとき**: `node env-report.mjs` と打ったときだけ、`envReport()` の結果を2文字の字下げの JSON で表示します。ほかのファイル（テスト）から import したときは、何も表示しません。

```sh
$ node env-report.mjs
{
  "node": "v24.11.0",
  "npm": "11.6.1",
  "git": "git version 2.50.1 (Apple Git-155)",
  "platform": "darwin",
  "arch": "arm64",
  "home": "/Users/alice"
}
$ node --test env-report.test.mjs
ℹ pass 7
ℹ fail 0
```

（バージョンの数字は、Mac に入っているものによって違います。）書く前は、7個のうち6個が失敗します。

ヒント1（使うもの）: 本文8.2節の `execFile`（`run-ls.mjs`）。ファイルの先頭で作ってある `execFileAsync` は、`execFile` を Promise で使えるようにしたものです（`promisify`。本文8.1節）。文字列の `trim()`（前後の空白と改行を取る）、`try`/`catch` と `err.code`（本文3.3節と同じ形）、`JSON.stringify(値, null, 2)`（問題1）、**`import.meta.main`**（そのファイルが `node ファイル` で直接動かされたときだけ `true`。import されたときは `false`。Node.js 24.2 以降）。

ヒント2（手順）:

- `commandVersion`: `const { stdout } = await execFileAsync(cmd, args);` で、コマンドの標準出力（`stdout`）を受け取れます。失敗すると投げるので、問題1の `readJson` と同じ `try`/`catch` の形にし、`ENOENT` のときだけ `null` を返す
- `envReport`: 上の表のとおりに、6つのキーのオブジェクトを作って返す。`npm` と `git` は `await` が要る
- 直接実行: `if (import.meta.main) { … }` の中で、`console.log(JSON.stringify(await envReport(), null, 2));`
- 余裕があれば、`npm` と `git` を `Promise.all` で同時に調べてみてください（第12章6節）

ヒント3（骨組み）:

```js
export async function commandVersion(cmd, args = ['--version']) {
  try {
    const { stdout } = await execFileAsync(cmd, args);
    return /* ? */;
  } catch (err) {
    if (/* ? */) return null;
    throw err;
  }
}

export async function envReport() {
  return {
    node: process.version,
    npm: await commandVersion('npm'),
    git: /* ? */,
    platform: /* ? */,
    arch: /* ? */,
    home: /* ? */,
  };
}

if (import.meta.main) {
  console.log(/* ? */);
}
```


### 問題4 path と Buffer の結果を予想する（調べる問題）

**目的**: `path` と `Buffer` の式の結果を、実行する前に予想します。

**作るもの**: 15個の式の予想と、外れたものの理由

[predict.mjs](predict.mjs) には15個の式があります。**実行する前に**結果を予想して書き出してから、`node predict.mjs` で確かめてください（`node predict.mjs 5` なら5番だけ）。出力は `JSON.stringify` したものなので、文字列は `"…"` で囲まれて表示されます。

予想するときに使う表です。

| 番号 | 使う関数 | 本文 |
| --- | --- | --- |
| 1〜4・10・11 | `path.join`・`path.resolve`・`path.normalize`（2節の表の「注意」の列） | 2節 |
| 5〜7 | `path.basename`・`path.extname`（`extname` は最後の `.` から。`.` が無ければ `""`） | 2節 |
| 8・9 | `path.relative(from, to)`（結果が `..` で始まれば、`to` は `from` の外） | 2節 |
| 12〜15 | `Buffer.from(…).length`（バイト数）、`normalize('NFD')`、`Buffer.byteLength`、`Buffer.from(…, 'hex')` | 6節 |

特に、次の3つは理由を説明してください。

- 2番と3番: `path.join` と `path.resolve` で結果が違うのはなぜか
- 4番と9番: 利用者が送ってきた名前（`../../../../etc/passwd`）を `path.join(公開するフォルダ, 名前)` に渡すと何が起きるか。`path.relative` の結果から、「公開するフォルダの外を指している」ことにどう気付けるか（本格的な対策は第4部 第19章）
- 12番と13番: 見た目が同じ `é` なのに、バイト数が違うのはなぜか

---

## 応用

### 問題5 途中で落ちても壊れない書き込みと、取りこぼさない更新

**目的**: 途中で落ちても壊れない書き込み（一時ファイル + `rename`）と、同時に更新しても取りこぼさない更新を作ります。成果物のメモの CLI と、第4部の掲示板で使う部品です。

**作るもの**: [atomic.mjs](atomic.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `writeFileAtomic(file, data, { fsync = true } = {})` | 関数 | 一時ファイルに書いてから名前を変えて、ファイルを壊さずに書く | する |
| `updateJson(file, updater, { defaultValue = {} } = {})` | 関数 | JSON のファイルを読み、`updater` で変え、書き戻す。同じファイルへの更新は1つずつ順に行う | する |
| `readModifyWrite(file, updater, defaultValue)` | 関数 | 読んで・変えて・書く1回分の処理。`updateJson` が順番待ちの列から呼ぶ | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[atomic.mjs](atomic.mjs) に、2つの関数を作ってください。成果物のメモの CLI で、設定やデータを保存するのに使える部品です。本文3.4節の `safe-write.mjs` を、関数にして、失敗したときの後始末を足したものです。

**関数 `writeFileAtomic(file, data, { fsync = true })`**（`async`）

| 項目 | 内容 |
| --- | --- |
| 引数 `file` | 書くファイルのパス |
| 引数 `data` | 書く中身（文字列か Buffer） |
| 引数 `fsync` | `true`（省いたとき）なら、`rename` の前に `sync()` でディスクまで書き出す。`false` なら `sync()` しない |
| 戻り値 | なし |
| エラー | 途中で失敗したら、一時ファイルを消してから、**元のエラー**を投げる。`file` は元のまま。`file` のフォルダが無ければ、フォルダを作らずに `ENOENT` のエラー（`fs.open` が投げるもの）のまま |

手順:

1. 一時ファイルの名前を決める。`file` と**同じフォルダ**に、ぶつからない名前で（例: `.data.json.3f9a1c0b7e22.tmp`）
2. `fs.open(一時ファイル, 'wx')` で開く（`'wx'` は「書くために開く。もう同じ名前があれば `EEXIST` で失敗」。`'w'` と違い、他人のファイルを上書きしない）
3. `writeFile(data)` で書き、`fsync` が `true` なら `sync()`、`close()` で閉じる
4. `fs.rename(一時ファイル, file)` で置き換える
5. 1〜4 のどこかで失敗したら: 開いたままなら閉じ、一時ファイルを `fs.rm(一時ファイル, { force: true })` で消し（`force: true` は「無くてもエラーにしない」）、受け取ったエラーを投げ直す

**関数 `updateJson(file, updater, { defaultValue = {} })`**

| 項目 | 内容 |
| --- | --- |
| 引数 `file` | JSON のファイルのパス |
| 引数 `updater` | 今の値を受け取って、新しい値を返す関数。`async` の関数でもよい |
| 引数 `defaultValue` | ファイルが無いときに使う値（省いたら `{}`）。**コピーして**使う（`defaultValue` そのものを `updater` に渡すと、書き換えられてしまうため） |
| 戻り値 | Promise。中身は新しい値 |
| やること | ファイルを読んで `JSON.parse` → `updater` に渡す → 結果を2文字の字下げの JSON + 改行にして `writeFileAtomic` で書く |
| エラー | JSON として読めない（壊れた）ファイルは、上書きせずにそのエラーを投げる。`updater` が投げたら、ファイルは変えずにそのエラーを投げる |
| 同時に呼ばれたとき | **同じファイルへの更新は、呼ばれた順に1つずつ**動かす。前の更新が失敗しても、次の更新は動かす |

例: 中身が `{"count":0}` のファイルに、`updateJson(file, (v) => ({ count: v.count + 1 }))` を `await` せずに50回続けて呼び、全部を待つと、ファイルは `{"count":50}` になる。

**考えなくてよいこと**: 別のプロセスが同時に同じファイルを書くとき（下の「考えてみよう」2）、`updateJson` の順番待ちの `Map` に、使い終わったファイルの項目が残ること。

```sh
$ node --test atomic.test.mjs
ℹ pass 9
ℹ fail 0
```

書く前は、9個すべてが失敗します。

ヒント1（使うもの）: 本文3.4節の `safe-write.mjs`（`crypto.randomBytes`・`fs.open`・`writeFile`・`sync`・`close`・`rename`）、`path.join`・`path.dirname`・`path.basename`・`path.resolve`（本文2節）、`try`/`catch`、`structuredClone`（深いコピー。第11章8節）、Promise の `then`・`catch`（第12章3.2節）、`Map`（キーと値の組を覚える入れ物。第11章7.3節。`new Map()` で作り、`map.set(キー, 値)` で入れ、`map.get(キー)` で取り出す。無いキーなら `undefined`）。

ヒント2（手順）:

- `writeFileAtomic`: 一時ファイルの名前は `path.join(path.dirname(file), `.${path.basename(file)}.${crypto.randomBytes(6).toString('hex')}.tmp`)` で作れます。開いたファイルを入れる変数 `handle` を `try` の外で `let` で作り、`catch` の中では `handle` があれば閉じてから（`await handle?.close().catch(() => {})`。閉じるのに失敗しても無視する）、一時ファイルを消して `throw err;`。成功して閉じた後は `handle = undefined;` にしておくと、`catch` で2回閉じずに済みます
- `updateJson` の「読む → 変える → 書く」の部分は、`readModifyWrite(file, updater, defaultValue)` という別の `async` 関数にすると分かりやすくなります。読むときは問題1の `readJson` と同じ形で、`ENOENT` のときだけ `structuredClone(defaultValue)` を使う
- **取りこぼす理由**: 「読む → 変える → 書く」の間に `await` があるので、2つの更新が同時に動くと、どちらも同じ古い値（0）を読み、どちらも 1 を書いて、片方の更新が消えます（第12章の練習問題と同じ問題）
- **順番待ちの作り方**: ファイルごとに「最後に積んだ更新の Promise」を `Map` に覚えておきます。新しい更新は、その Promise が終わってから（`.then(…)`）始めます。前の更新が失敗していても続けるために、`.catch(() => {})` で失敗を飲み込んでから `.then` につなぎます。そして、自分の Promise を `Map` に入れ直します。これで、更新が鎖のように1つずつ動きます

ヒント3（骨組み）:

```js
export async function writeFileAtomic(file, data, { fsync = true } = {}) {
  const tmp = path.join(path.dirname(file), `.${path.basename(file)}.${crypto.randomBytes(6).toString('hex')}.tmp`);
  let handle;
  try {
    handle = await fs.open(tmp, 'wx');
    await handle.writeFile(data);
    if (fsync) /* ? */;
    await handle.close();
    handle = undefined;
    await /* ? */;
  } catch (err) {
    await handle?.close().catch(() => {});
    await /* 一時ファイルを消す */;
    throw err;
  }
}

const queues = new Map(); // ファイルのパス → 最後に積んだ更新の Promise

export function updateJson(file, updater, { defaultValue = {} } = {}) {
  const key = path.resolve(file);
  const previous = queues.get(key) ?? Promise.resolve();
  const current = previous.catch(() => {}).then(() => /* ? */);
  queues.set(key, current);
  return current;
}

async function readModifyWrite(file, updater, defaultValue) {
  let value;
  try {
    value = JSON.parse(await fs.readFile(file, 'utf8'));
  } catch (err) {
    if (/* ENOENT でなければ */) throw err;
    value = /* defaultValue のコピー */;
  }
  const next = await updater(value);
  await writeFileAtomic(file, /* 2文字の字下げの JSON + 改行 */);
  return next;
}
```

（ひな形の `updateJson` は `export async function` ですが、`async` を外しても、付けたままでもかまいません。）

考えてみよう:

1. 一時ファイルを、`os.tmpdir()` ではなく、書き込み先と**同じフォルダ**に作るのはなぜか（手がかり: `rename` が一瞬で置き換えられるのは、同じディスク（ファイルシステム）の中だけです。違うディスクだと `EXDEV` のエラーになります）
2. 別の**プロセス**（同じ CLI を2つのターミナルで同時に実行した、など）が同じファイルを更新するときは、`updateJson` の順番待ちでは守れない。なぜか（手がかり: `queues` の `Map` は、どこにあるか）。どうすれば守れるか
3. プロセスが落ちて、一時ファイルが残ってしまったときは、どう片付けるとよいか（手がかり: 一時ファイルの名前は、決まった形をしている）

### 問題6 バイトのチャンクを1行ずつにする Transform

**目的**: バイトのチャンクを受け取り、1行ずつの文字列を出す Transform を作ります。巨大なファイルを少しずつ処理するための部品で、問題8で使います。

**作るもの**: [lines.mjs](lines.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createLineSplitter({ maxLineLength = 1024 * 1024 } = {})` | 関数 | チャンクを1行ずつに分ける Transform を作って返す | する |

`node:readline` を使わずに、バイトのチャンクを受け取って、1行ずつの文字列を出す Transform を [lines.mjs](lines.mjs) に作ってください。本文7.5節の `char-counter.mjs` と同じ形です。第4部で、HTTP のリクエストを自分で読むときに、同じ考え方を使います。

**関数 `createLineSplitter({ maxLineLength = 1048576 })`**

| 項目 | 内容 |
| --- | --- |
| 引数 `maxLineLength` | 1行の長さ（文字数）の上限。省いたら 1048576（1024 × 1024） |
| 戻り値 | Transform。書く側には Buffer を入れる。読む側からは「1行 = 1つの文字列」が出る（改行の文字は含めない） |

出てくる行の決まり:

| 入力（チャンクを `|` で区切って表す） | 出てくる文字列 |
| --- | --- |
| `a\nb\n` | `'a'`、`'b'` |
| `ab|c\nd\n` | `'abc'`、`'d'`（行がチャンクをまたいでも1行に） |
| `こ` の3バイトを1バイトずつ3つのチャンクで、その後に `\n` | `'こ'`（文字の途中で切れても壊さない） |
| `a\r|\nb\r\n` | `'a'`、`'b'`（`\r\n` の改行も。`\r` を残さない） |
| `a\nb` | `'a'`、`'b'`（最後の行が改行で終わっていなくても出す） |
| `\n\n` | `''`、`''`（空の行は空の文字列） |
| （何も入れない） | 何も出さない |

エラー（Stream がエラーになる。`for await` で読んでいれば、そこで投げられる）:

| こんなとき | エラー |
| --- | --- |
| 1行が `maxLineLength` 文字を超えた。**改行がまだ来ていなくても**、溜まった時点でエラーにする | `RangeError`（メッセージは自由） |
| UTF-8 として正しくないバイトがあった（最後に、文字の途中で終わった場合も） | `Error`（種類とメッセージは自由） |

```sh
$ node --test lines.test.mjs
ℹ pass 9
ℹ fail 0
```

書く前は、9個のうち8個が失敗します。

ヒント1（使うもの）: 本文7.5節の `new Transform({ readableObjectMode, transform, flush })`・`this.push`・`callback`、`new TextDecoder('utf-8', { fatal: true })` と `decode(chunk, { stream: true })`、文字列の `split('\n')`・`endsWith('\r')`・`slice(0, -1)`（最後の1文字を除く）、配列の `pop()`（最後の要素を取り出して、配列から除く）。

ヒント2（手順）:

- 「まだ改行が来ていない、行の途中」を入れておく変数 `rest`（最初は `''`）を作る
- `transform` で: `text = rest + decoder.decode(chunk, { stream: true })` → `text.split('\n')` で分ける → **最後の要素は、まだ改行が来ていない途中**なので `rest = lines.pop()` で取っておく → 残りの要素を1つずつ `push`（`\r` で終わっていれば取る）
- 長さの確かめ: `push` する行と、取っておいた `rest` の両方の `length` を `maxLineLength` と比べ、超えていれば `callback(new RangeError(…))` して `return`
- `decode` が投げたら（UTF-8 として正しくない）、`callback(エラー)` して `return`
- `flush` で: `rest += decoder.decode()`（引数なしで呼ぶと、持っておいたバイトを出し切る。文字の途中で終わっていれば投げる）→ `rest` が空でなければ最後の1行として `push`
- `\n\n` で `''` が2つ出るのは、`'\n\n'.split('\n')` が `['', '', '']` で、最後の `''` を `rest` に取っておくからです。`flush` では `rest` が空なので何も出しません

ヒント3（骨組み）:

```js
export function createLineSplitter({ maxLineLength = 1024 * 1024 } = {}) {
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let rest = '';
  const stripCR = (line) => (line.endsWith('\r') ? line.slice(0, -1) : line);

  return new Transform({
    readableObjectMode: true,
    transform(chunk, encoding, callback) {
      let text;
      try {
        text = rest + /* ? */;
      } catch (err) {
        return callback(new Error('UTF-8 として読めないバイトがあります', { cause: err }));
      }
      const lines = text.split('\n');
      rest = /* ? */;
      if (rest.length > maxLineLength) return callback(/* ? */);
      for (const line of lines) {
        if (line.length > maxLineLength) return callback(/* ? */);
        this.push(stripCR(line));
      }
      callback();
    },
    flush(callback) {
      try {
        rest += /* ? */;
      } catch (err) {
        return callback(new Error('UTF-8 として読めないバイトがあります', { cause: err }));
      }
      if (/* ? */) this.push(stripCR(rest));
      callback();
    },
  });
}
```

（`new Error(メッセージ, { cause: err })` は、元のエラーを `cause` に付けて、新しいエラーを作る書き方です（第11章9.2節）。`return callback(…)` は、`callback` を呼んでから関数を抜ける、の短い書き方です。）

考えてみよう: `maxLineLength` が無いと、改行を送らずにデータを送り続ける相手に対して、何が起きるでしょうか（手がかり: `rest` はどこまで大きくなるか）。

### 問題7 EventEmitter で進み具合を知らせる仕事の列

**目的**: 仕事を同時に決まった数まで動かし、進み具合をイベントで知らせる仕事の列を作ります。第12部のバックグラウンドの仕事の列の小さな版です。

**作るもの**: [job-queue.mjs](job-queue.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `class JobQueue` | クラス | 仕事を足すと順に動かし、イベントで進み具合を知らせるクラス（メソッドとイベントは問題の表のとおり） | する |

EventEmitter を継承して、仕事（Promise を返す関数）を同時に `concurrency` 個まで動かし、進み具合をイベントで知らせる `JobQueue` を [job-queue.mjs](job-queue.mjs) に作ってください。使う側から見ると、次のように動きます。

```js
const queue = new JobQueue({ concurrency: 2 });       // 同時に2つまで
queue.on('start', (e) => console.log('start', e));    // { id: 1, name: 'a' }
queue.on('done', (e) => console.log('done', e));      // { id: 1, name: 'a', result: 'A', ms: 101 }
const p = queue.add(async () => { await delay(100); return 'A'; }, { name: 'a' });
queue.add(async () => 'B', { name: 'b' });
queue.add(async () => 'C', { name: 'c' });            // a と b が動いている間は待つ（size が 1）
console.log(await p);                                 // 'A'
await queue.onIdle();                                 // 3つとも終わるまで待つ
```

| 作るもの | 内容 |
| --- | --- |
| `new JobQueue({ concurrency = 2 })` | 作る。`concurrency` が1以上の整数でなければ `RangeError` を投げる（`0`・`1.5`・`'2'` はだめ） |
| `add(fn, { name })` | 仕事を列に足す。`fn` は引数なしで呼ぶと値か Promise を返す関数。`name` を省いたら `fn.name`、それも空なら `'job'`（ひな形に書いてある）。`fn` が関数でなければ、その場で `TypeError` を投げる |
| `add` の戻り値 | Promise。`fn` の結果で fulfilled、`fn` が失敗したら同じエラーで rejected |
| `size` | まだ始めていない仕事の数 |
| `running` | 今動いている仕事の数 |
| `pause()`・`resume()` | `pause()` の後は新しい仕事を始めない（動いているものはそのまま）。`resume()` で再開する |
| `onIdle()` | 待っている仕事も、動いている仕事も 0 になるまで待つ Promise。もう 0 なら、すぐに終わる |

イベント（`emit` する名前と、付ける値）:

| いつ | 名前 | 値 |
| --- | --- | --- |
| 仕事を始めたとき | `'start'` | `{ id, name }` |
| 成功したとき | `'done'` | `{ id, name, result, ms }`（`ms` は始めてから終わるまでのミリ秒。整数に丸める） |
| 失敗したとき | `'failed'` | `{ id, name, error }`（**`'error'` ではない**。下の「考えてみよう」1） |
| 待っている仕事も動いている仕事も 0 になったとき | `'idle'` | なし |

- `id` は、`add` した順に 1, 2, 3, … と振る
- `add` した直後に `queue.on('start', …)` を付けても、その仕事の `'start'` を聞き逃さない（つまり、`add` の中ですぐに始めず、少し後で始める）
- 1つの仕事が失敗しても、ほかの仕事は続ける

```sh
$ node --test job-queue.test.mjs
ℹ pass 10
ℹ fail 0
```

書く前は、10個のうち9個が失敗します。

ヒント1（使うもの）: 問題2の `extends EventEmitter`・`super()`・`#` のフィールド・`get`、`new Promise((resolve, reject) => …)`（第12章3.3節）、`queueMicrotask(関数)`（関数を「今の処理が終わった直後」に呼ぶ。第13章2節）、`events.once(emitter, 名前)`（本文5節。イベントを1回 Promise で待つ）、`Number.isInteger`、`performance.now()`（今の時刻をミリ秒で返す。差を取ると、かかった時間になる）、`Math.round`。

ヒント2（手順）:

- フィールド: `#concurrency`、`#waiting = []`（待っている仕事の配列）、`#running = 0`、`#paused = false`、`#nextId = 1`
- `add`: `new Promise((resolve, reject) => { … })` の中で、`{ id, name, fn, resolve, reject }` を `#waiting` に入れ、`queueMicrotask(() => this.#next())` を呼ぶ。`resolve`・`reject` を仕事と一緒にしまっておき、仕事が終わったときに呼ぶのがこつです
- `#next()`（private のメソッド）: 「止めていない」「動いている数が `concurrency` 未満」「待っている仕事がある」の3つがそろう間、`while` で仕事を1つ取り出して（`shift()`）始める
- 1つの仕事を始める: `#running++` → `'start'` を出す → `Promise.resolve().then(() => job.fn())`（`fn` がその場で投げても、Promise の失敗として受け取れる）→ 成功なら `'done'` を出して `job.resolve(result)`、失敗なら `'failed'` を出して `job.reject(error)` → 最後に（`finally`）`#running--`、全部 0 なら `'idle'`、そして `this.#next()` で次を始める
- `onIdle`: もう 0 なら `return`、そうでなければ `await once(this, 'idle')`

ヒント3（骨組み）:

```js
import { EventEmitter, once } from 'node:events';

export class JobQueue extends EventEmitter {
  #concurrency;
  #waiting = [];
  #running = 0;
  #paused = false;
  #nextId = 1;

  constructor({ concurrency = 2 } = {}) {
    super();
    if (!(Number.isInteger(concurrency) && concurrency >= 1)) throw new RangeError(/* ? */);
    this.#concurrency = concurrency;
  }

  get size() { return /* ? */; }
  get running() { return /* ? */; }

  add(fn, { name = fn.name || 'job' } = {}) {
    if (typeof fn !== 'function') throw new TypeError(/* ? */);
    return new Promise((resolve, reject) => {
      this.#waiting.push({ id: this.#nextId++, name, fn, resolve, reject });
      queueMicrotask(() => this.#next());
    });
  }

  pause() { /* ? */ }
  resume() { /* ? */ }

  async onIdle() {
    if (/* 待ちも動いているものも 0 */) return;
    await once(this, 'idle');
  }

  #next() {
    while (!this.#paused && this.#running < this.#concurrency && this.#waiting.length > 0) {
      const job = this.#waiting.shift();
      this.#running++;
      const start = performance.now();
      this.emit('start', { id: job.id, name: job.name });
      Promise.resolve()
        .then(() => job.fn())
        .then(
          (result) => {
            this.emit('done', /* ? */);
            job.resolve(result);
          },
          (error) => {
            this.emit('failed', /* ? */);
            job.reject(error);
          },
        )
        .finally(() => {
          this.#running--;
          if (/* 待ちも動いているものも 0 */) this.emit('idle');
          this.#next();
        });
    }
  }
}
```

（`.then(成功のとき, 失敗のとき)` のように、`then` に2つの関数を渡すと、失敗も受け取れます（第12章3.2節）。）

考えてみよう:

1. 仕事の失敗を、`'failed'` ではなく `'error'` で知らせると、どんな問題が起きるか（手がかり: 本文5節の「`'error'` は特別」）
2. `add` が返す Promise を、使う人が `await` も `catch` もしなかったら、仕事が失敗したときに何が起きるか（第12章5節）。それを防ぐ設計はあるか

---

## 発展

### 問題8 大きなログ（.gz も）を少しずつ集計する

**目的**: 何 GB もあるログ（gzip のものも）を、全部をメモリに読まずに、流しながら集計します。

**作るもの**: [log-stream.mjs](log-stream.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `summarizeLogFile(file, { top = 3 } = {})` | 関数 | ファイルを Stream で読み、1行ずつ集計した結果を返す（第11章の `parseLine` を使う） | する |

第11章の練習問題8では、ログを `readFileSync` で全部読み、配列のメソッドで集計しました。ログが何 GB にもなると、この方法ではメモリが足りません。また、古いログは `access.log.1.gz` のように gzip で圧縮されているのが普通です。

[log-stream.mjs](log-stream.mjs) に、ファイルを1行ずつ読みながら集計する `summarizeLogFile(file, { top })` を作ってください。1行の解析には、第11章の模範解答の `parseLine` を使います（import してあります。1行の文字列を受け取り、解析できれば `{ ip, time, method, path, status, bytes }`（`time` は Date、`status`・`bytes` は数）を、できなければ `null` を返す関数です）。

**関数 `summarizeLogFile(file, { top = 3 })`**（`async`）

| 項目 | 内容 |
| --- | --- |
| 引数 `file` | ログのファイル。名前が `.gz` で終わっていたら、gzip で圧縮されているので、展開しながら読む |
| 引数 `top` | `topPaths` に入れる数。省いたら 3 |
| 戻り値 | 下の表のオブジェクト |
| エラー | 無いファイルなら `ENOENT` のエラー（`.gz` でも）。壊れた `.gz` なら、展開のエラー（途中まで集計した結果は返さない） |

| キー | 値 |
| --- | --- |
| `total` | `parseLine` が解析できた行の数 |
| `invalid` | 解析できなかった行の数。空の行（空白だけの行も）は、どちらにも数えない |
| `byStatusClass` | ステータスの百の位ごとの数。例: `{ '2xx': 120, '3xx': 5, '4xx': 30, '5xx': 2 }`（1件も無い組は、キーを作らない） |
| `bytesTotal` | `bytes` の合計 |
| `topPaths` | path ごとの数を、多い順に `top` 個。例: `[{ path: '/', count: 50 }, …]`。同じ数なら、path の文字の順（`'/a'` が `'/b'` より先） |
| `first`・`last` | 一番古い・新しい `time`（Date）。解析できた行が無ければ `null` |

CRLF の行も読めるようにします（7.4節の `crlfDelay: Infinity` と、`readline` が `\r` を取ってくれます）。

```sh
$ node --test log-stream.test.mjs
ℹ pass 7
ℹ fail 0
```

書く前は、7個すべてが失敗します。

ヒント1（使うもの）: 本文7.6節の `gz-lines.mjs`（`fs.createReadStream`・`zlib.createGunzip`・`pipe`・エラーを伝える `on('error', …)`・`createInterface`・`for await`）、`trim()`、`Math.floor`、`Map`（path ごとに数える）、`??`、配列の `sort`・`slice`、Date の比べ方（`<`・`>` で比べられる）。

ヒント2（手順）:

- 入力の Stream は、`gz-lines.mjs` の `countLines` と同じ作り方にする（`.gz` なら `createGunzip` をつなぎ、読む側のエラーを伝える）
- 集計の入れ物 `{ total: 0, invalid: 0, byStatusClass: {}, bytesTotal: 0, first: null, last: null }` と、path を数える `new Map()` を作る
- `for await (const line of rl)` の中で: 空の行（`line.trim() === ''`）なら `continue`、`parseLine(line)` が `null` なら `invalid++` して `continue`、そうでなければ `total++`、`byStatusClass`・`bytesTotal`・path の数・`first`・`last` を更新する
- ステータスの組の名前は `` `${Math.floor(status / 100)}xx` ``。数えるのは `obj[key] = (obj[key] ?? 0) + 1`
- `first` は「まだ `null` か、今の `time` のほうが古ければ」入れ替える（`Math.min(...times)` は使わない。下の問い）
- 最後に、`Map` を `[...map]` で `[path, count]` の配列にし、`{ path, count }` にして並べ、`slice(0, top)`。並べる関数は `(a, b) => b.count - a.count || (a.path < b.path ? -1 : 1)`（数が同じなら `0` になり、`||` の右で path を比べる）

ヒント3（骨組み）:

```js
import fs from 'node:fs';
import { createInterface } from 'node:readline';
import zlib from 'node:zlib';

export async function summarizeLogFile(file, { top = 3 } = {}) {
  let input = fs.createReadStream(file);
  if (file.endsWith('.gz')) {
    /* gz-lines.mjs と同じ3行 */
  }
  const rl = createInterface({ input, crlfDelay: Infinity });

  const summary = { total: 0, invalid: 0, byStatusClass: {}, bytesTotal: 0, first: null, last: null };
  const pathCounts = new Map();
  for await (const line of rl) {
    if (line.trim() === '') continue;
    const entry = parseLine(line);
    if (!entry) {
      /* ? */
      continue;
    }
    summary.total++;
    const cls = `${Math.floor(entry.status / 100)}xx`;
    summary.byStatusClass[cls] = /* ? */;
    summary.bytesTotal += /* ? */;
    pathCounts.set(entry.path, /* ? */);
    if (!summary.first || entry.time < summary.first) summary.first = entry.time;
    if (/* ? */) summary.last = entry.time;
  }
  summary.topPaths = [...pathCounts]
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count || (a.path < b.path ? -1 : 1))
    .slice(0, top);
  return summary;
}
```

できたら、第11章の模範解答の `summarize` を、15万行のログで使ってみてください。何が起きるでしょうか。それはなぜでしょうか（手がかり: `Math.min(...times)` の `...` は、配列の要素を、1つずつ別の引数にして関数に渡します。15万個の引数を一度に渡せるでしょうか）。

### 問題9 フォルダの大きさを数える（du の小さな版）

**目的**: フォルダの大きさを、同時に開くファイルの数を制限しながら数えます（`du` の小さな版）。

**作るもの**: [dir-size.mjs](dir-size.mjs) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createLimiter(limit)` | 関数 | 同時に動かす数を `limit` 個までにする関数を作る（第12章の `mapLimit` の考え方）。フォルダをたどるときの `stat` と `readdir` に使う | しない |
| `dirSize(root, { concurrency = 16 } = {})` | 関数 | フォルダの中を全部たどって、合計の大きさと、読めなかった場所（`errors`）を返す | する |
| `walk(dir)` | 関数 | `dirSize` の中で、1つのフォルダを読んで、中のフォルダには自分自身を呼ぶ関数 | しない（関数の中に書く） |
| `formatBytes(bytes)` | 関数 | バイト数を `1.5 MiB` のような読みやすい文字にする | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `createLimiter(limit)` は関数 `limit(fn)` を返します（Promise ではない）。`limit(fn)` は **Promise** を返し、同時に動いているものが `limit` 個より少なくなったら `fn()`（Promise を返す関数）を呼び、その結果で解決・失敗します。例: `const entries = await limit(() => fs.readdir(dir, { withFileTypes: true }))`。`dirSize`・`walk` は `async function`（**Promise**）、`formatBytes` は文字列を返します（Promise ではない）。


`du` は、フォルダが使っている大きさを表示する Mac のコマンドです（disk usage の略）。`~/dev` の中で、どのプロジェクトの `node_modules` が大きいのかを知りたくなることがあります。[dir-size.mjs](dir-size.mjs) に、2つの関数を作ってください。

**関数 `formatBytes(bytes)`**（先にこちらを作ると、肩ならしになります）

| 呼び出し | 戻り値 |
| --- | --- |
| `formatBytes(0)` | `'0 B'` |
| `formatBytes(1023)` | `'1023 B'` |
| `formatBytes(1536)` | `'1.5 KiB'`（1536 ÷ 1024 = 1.5） |
| `formatBytes(5 * 1024 * 1024)` | `'5.0 MiB'` |

決まり: 1024 以上なら 1024 で割って、単位を `B` → `KiB` → `MiB` → `GiB` → `TiB` と1つ進める（`TiB` で止める）。`B` のときは小数を付けない。`KiB` 以上は小数第1位まで（`toFixed(1)`。数を「小数点以下1けた」の文字列にするメソッド）。

**関数 `dirSize(root, { concurrency = 16 })`**（`async`）

| 項目 | 内容 |
| --- | --- |
| 引数 `root` | 調べるフォルダ |
| 引数 `concurrency` | 同時に動かす `readdir`・`lstat` の数の上限 |
| 戻り値 | `{ bytes, files, dirs, symlinks, errors }` |
| エラー | `root` が無ければ `ENOENT`、`root` がフォルダでなければ `code` が `'ENOTDIR'` のエラー |

| キー | 値 |
| --- | --- |
| `bytes` | ファイルの大きさ（`lstat` の `size`）の合計。フォルダとリンクの大きさは足さない |
| `files` | ファイルの数 |
| `dirs` | フォルダの数（`root` 自身も含む） |
| `symlinks` | シンボリックリンクの数。リンクは**たどらない**（数えるだけ） |
| `errors` | 読めなかったもの（`EACCES` などで `readdir` や `lstat` が失敗したもの）の `{ path, code }` の配列。読めないものがあっても止まらずに続ける |

- 下のフォルダの中も、すべて数える
- 1つずつ順番にではなく、並行に処理する。ただし、同時に動かす数は `concurrency` 個まで

```sh
$ node --test dir-size.test.mjs
ℹ pass 6
ℹ fail 0
$ node dir-size.mjs ~/dev
```

書く前は、6個すべてが失敗します。「読めないフォルダ」のテストは、root ユーザー（管理者。どのファイルでも読める）で実行すると（権限を無視して読めてしまうので）飛ばされます。普通に Mac で実行すれば、6個とも実行されます。

ヒント1（使うもの）: 本文3.2節の `link-check.mjs`（`readdir(dir, { withFileTypes: true })` の `isSymbolicLink()`・`isDirectory()`、`fs.lstat`）、`path.join`、`Promise.all`（第12章6節）、問題7の「待っている仕事の列」の考え方、`Object.assign(new Error(…), { code: 'ENOTDIR' })`（エラーに `code` を付けて作る）。

ヒント2（手順）:

- **同時に動かす数の制限**: 「関数 `fn` を受け取り、空きがあればすぐ、無ければ空くまで待ってから `fn()` を動かし、その結果の Promise を返す」関数 `limit(fn)` を作ります。中身は問題7の `JobQueue` を小さくしたもの（`running` の数と、待っている `{ fn, resolve, reject }` の配列）です。`createLimiter(concurrency)` が `limit` を返す形にします
- `root` は最初に `fs.lstat(root)` で調べ、`isDirectory()` でなければ `ENOTDIR` のエラーを投げる（無ければ `lstat` が `ENOENT` を投げる）
- フォルダを1つ調べる `async function walk(dir)` を作り、自分自身を呼ぶ（**再帰**）: `dirs++` → `limit(() => fs.readdir(dir, { withFileTypes: true }))`（失敗したら `errors` に入れて `return`）→ 要素ごとに、リンクなら `symlinks++`、フォルダなら `walk(そのパス)`、それ以外は `limit(() => fs.lstat(パス))` で大きさを足す。要素ごとの処理は `Promise.all(entries.map(async (entry) => { … }))` で並行に
- `walk` の中で `walk` を `limit` に入れないのは、`walk` が終わるのを待っている間ずっと枠を使ってしまい、枠が全部埋まると動けなくなる（デッドロック）からです。`limit` に入れるのは、`readdir` と `lstat` だけにします

ヒント3（骨組み）:

```js
function createLimiter(limit) {
  let running = 0;
  const waiting = [];
  const next = () => {
    if (running >= limit || waiting.length === 0) return;
    running++;
    const { fn, resolve, reject } = waiting.shift();
    Promise.resolve()
      .then(fn)
      .then(resolve, reject)
      .finally(() => {
        running--;
        next();
      });
  };
  return (fn) => new Promise((resolve, reject) => {
    waiting.push({ fn, resolve, reject });
    next();
  });
}

export async function dirSize(root, { concurrency = 16 } = {}) {
  const limit = createLimiter(concurrency);
  const result = { bytes: 0, files: 0, dirs: 0, symlinks: 0, errors: [] };
  const rootStat = await fs.lstat(root);
  if (!rootStat.isDirectory()) throw Object.assign(new Error(`フォルダではありません: ${root}`), { code: 'ENOTDIR' });

  async function walk(dir) {
    result.dirs++;
    let entries;
    try {
      entries = await limit(() => fs.readdir(dir, { withFileTypes: true }));
    } catch (err) {
      /* errors に { path, code } を入れて return */
    }
    await Promise.all(
      entries.map(async (entry) => {
        const full = path.join(dir, entry.name);
        if (entry.isSymbolicLink()) { /* ? */ return; }
        if (entry.isDirectory()) return /* ? */;
        try {
          const st = await limit(() => fs.lstat(full));
          if (st.isFile()) { /* files と bytes を増やす */ }
        } catch (err) {
          /* errors に入れる */
        }
      }),
    );
  }

  await walk(root);
  return result;
}

export function formatBytes(bytes) {
  const units = ['B', 'KiB', 'MiB', 'GiB', 'TiB'];
  let value = bytes;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    /* ? */
  }
  return i === 0 ? `${value} B` : /* ? */;
}
```

考えてみよう: `concurrency` を 10000 にして、ファイルが何十万もあるフォルダを数えると、何が起きるでしょうか（本文3.3節の `EMFILE`、第13章4節のスレッドプール）。
