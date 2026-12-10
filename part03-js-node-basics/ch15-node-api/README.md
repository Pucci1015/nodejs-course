# 第15章 Node.js の標準 API

Node.js には、ファイル、パス、プロセス、バイト列、ストリーム、子プロセスなどを扱う**標準の API**（組み込みモジュール）がたくさんあります。npm のパッケージの多くも、中ではこれらを使っています。
この章では、第4部でフレームワークなしの Web サーバを作るときと、第16章で CLI を作るときに毎日使うものを選んで、「便利な使い方」だけでなく「どういうときに壊れるか」まで確かめます。途中で落ちても壊れないファイルの書き方、文字の途中で切れたバイト列、大きなファイルを少しずつ流す Stream が中心です。

| 項目 | 内容 |
| --- | --- |
| 所要時間の目安 | 4〜5時間 |
| 前提 | 第12章（async/await、AbortSignal）、第13章（イベントループ、スレッドプール）、第14章（ES Modules） |
| この章のゴール | `path` でパスを安全に組み立てられる / `fs/promises` でファイルを扱い、エラーの code で場合分けできる / 途中で落ちても壊れないファイルの書き方を説明できる / `EventEmitter` の決まり（同期・`error`・リークの警告）を説明できる / Buffer と文字コードの境目の問題を避けられる / Stream と `pipeline` で大きなデータを少しずつ処理し、背圧を説明できる / `execFile` と `exec` の違いを説明できる |

| フォルダ | 中身 |
| --- | --- |
| [samples/](samples/) | 本文で書くプログラムの完成形と、path・fs・壊れない書き込み・EventEmitter・Buffer・Stream・readline とメモリ・child_process・util・os・crypto を確かめるプログラム |
| [exercises/](exercises/) | 練習問題 |
| [solutions/](solutions/) | 模範解答 |

> **読み方**
> - この章のコマンドは、すべて `~/dev/part03/ch15-node-api/` で実行します（第11章で第3部のフォルダを `~/dev/part03` にコピーしてあります）。
>
>   ```sh
>   $ cd ~/dev/part03/ch15-node-api
>   ```
>
> - 「**手を動かす**」の所は、新しいファイルに書いて動かすか、REPL に打ってください。ファイルの完成形は `samples/` にあります。「中身は読まなくてよい」と書いたサンプルは、動かして結果を見るだけで十分です。
> - ファイルを作るサンプルと練習問題は、OS の一時フォルダ（`os.tmpdir()`。Mac では `/var/folders/...` の下）に作って、最後に消します。

## この章で学ぶことを、後でどこで使うか

| この章で学ぶこと | 後で使う場面 |
| --- | --- |
| `path`（2節） | 第4部 第19章で、URL からファイルのパスを作るとき（外に出させない） |
| `fs/promises` とエラーの code（3節） | 第16章の CLI、成果物のメモの CLI、第4部の掲示板のデータの保存 |
| 壊れない書き込み（3.4節） | 成果物のメモの CLI、第4部の掲示板 |
| EventEmitter（5節） | 第4部で `server.on('request')`・`req.on('data')` を使うとき |
| Buffer と Stream（6〜7節） | 第4部 第20章でリクエストのボディを読むとき、第19章で大きなファイルを返すとき |
| child_process（8.2節） | 成果物でエディタを起動するとき、第16章で CLI をテストするとき |

---

## 1. 標準 API の地図

| モジュール | 何をするか | この教材で使う場所 |
| --- | --- | --- |
| `node:path` | パスを組み立てる・分解する | どこでも |
| `node:fs/promises`、`node:fs` | ファイルとフォルダ | 第16章、第4部 第19章（静的ファイル） |
| `node:process`（`process`） | 引数、環境変数、終了コード、標準入出力、シグナル | 第16章 |
| `node:events` | `EventEmitter`。HTTP のサーバもストリームもこれを継承している | 第4部 |
| `Buffer`（`node:buffer`） | バイト列 | 第4部 第20章（ボディの読み取り） |
| `node:stream`、`node:stream/promises` | データを少しずつ流す | 第4部 第17・20章 |
| `node:readline` | 1行ずつ読む、対話的な入力 | 第16章 |
| `node:zlib` | gzip などの圧縮 | 第4部 第19章 |
| `node:crypto` | 乱数、ハッシュ、暗号 | 第4部 第22章、第10部 |
| `node:child_process` | 別のプログラムを動かす | 第16章、第10部 第55章 |
| `node:util`・`node:os` | 便利な関数、OS の情報 | どこでも |
| `node:http`・`node:net`・`node:test` など | 第2部と第4部、第11部で | |

Python の標準ライブラリ（`os`・`pathlib`・`shutil`・`subprocess`・`io`・`hashlib`）にあたるものです。どれも、公式のドキュメント（https://nodejs.org/api/）に、各関数がどの Node.js のバージョンから使えるか、安定しているか（Stability）が書かれています。

## 2. path: パスを組み立てる

**手を動かす**: REPL（`node` だけを打つ）で、次の式を1つずつ打ってみてください。REPL では、`path` や `fs` などの組み込みモジュールを、import しなくてもそのままの名前で使えます。

```
> path.join('data', 'memos', 'a.md')
'data/memos/a.md'
> path.join('data', '..', '..', 'secret.txt')
'../secret.txt'
> path.basename('/Users/alice/memo/a.md')
'a.md'
> path.extname('a.md')
'.md'
```

2つ目のように、`..` を渡すと `data` の外を指すパスになります。この「外に出られる」ことは、後で大事になります。

もっと多くの例をまとめて表示するサンプルです（中身は読まなくてよい）。

```sh
$ node samples/path-demo.mjs
--- 組み立てる
path.join('data', 'memos', 'a.md')           → "data/memos/a.md"
path.join('data/', '/memos/', '../a.md')     → "data/a.md"
path.resolve('data', 'a.md')（今のフォルダから）       → "<cwd>/data/a.md"
path.resolve('/srv', 'data', '/etc', 'x')    → "/etc/x"
path.normalize('/a//b/./c/../d')             → "/a/b/d"
--- 分解する
path.dirname(file)                           → "/Users/alice/dev/memo"
path.basename(file)                          → "2026-11-04 会議.md"
path.basename(file, '.md')                   → "2026-11-04 会議"
path.extname(file)                           → ".md"
path.extname('archive.tar.gz')               → ".gz"
path.extname('.zshrc')                       → ""
...
```

| 関数 | 何をするか | 注意 |
| --- | --- | --- |
| `path.join(...)` | `/` でつなぎ、`..` や `//` を整理する | 途中の `/etc` も「つなぐ」だけ |
| `path.resolve(...)` | 右から見て、**絶対パスになるまで**つなぐ。足りなければ今のフォルダ（`process.cwd()`）から | 途中に `/` で始まるものがあると、そこから先だけになる |
| `path.relative(from, to)` | `from` から `to` への相対パス | 結果が `..` で始まれば、`to` は `from` の外 |
| `path.dirname`・`basename`・`extname`・`parse` | 分解する | `extname` は最後の `.` から。先頭の `.` は拡張子ではない |

文字列を `+` や `` `${dir}/${name}` `` でつながず、`path.join` を使います。`/` の重なりや `..` を正しく整理してくれ、Windows では `\` を使ってくれます（`path.win32`）。

`path.join` も `path.resolve` も、`..` を含むパスを**外に出ないように止めてはくれません**（練習問題4）。利用者が送ってきた名前でファイルを開くときの対策（パストラバーサル）は、第4部 第19章で扱います。

`~` は zsh が展開するもので、Node.js のパスとしては意味がありません。`path.isAbsolute('~/dev')` は `false` です。ホームは `os.homedir()` で取ります。

## 3. fs/promises: ファイルとフォルダ

### 3.1 3つの書き方

| 書き方 | 例 | 使う場面 |
| --- | --- | --- |
| Promise | `import fs from 'node:fs/promises'`、`await fs.readFile(p)` | **ふつうはこれ** |
| コールバック | `import fs from 'node:fs'`、`fs.readFile(p, (err, data) => {})` | 古いコード |
| 同期 | `fs.readFileSync(p)` | 起動時に1回だけ読む設定、CLI の短い処理。**サーバのリクエストの処理の中では使わない**（第13章5.2節） |

`node:fs` には、`createReadStream` のような Stream を作る関数もあります（7節）。

### 3.2 よく使う関数

**手を動かす**: `notes.mjs` を作り、次のように書いて実行します（完成形は [samples/notes.mjs](samples/notes.mjs)）。OS の一時フォルダに作業用のフォルダを作り、ファイルを書いて、読んで、最後に消します。

```js
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ch15-notes-'));
console.log('作業フォルダ:', dir);

const file = path.join(dir, 'memos', 'a.md');
await fs.mkdir(path.dirname(file), { recursive: true });
await fs.writeFile(file, '# メモA\n');
await fs.appendFile(file, '追記した行\n');
console.log('1. 読んだ中身:', JSON.stringify(await fs.readFile(file, 'utf8')));

const entries = await fs.readdir(path.join(dir, 'memos'), { withFileTypes: true });
console.log('2. memos の中:', entries.map((e) => `${e.name}（${e.isFile() ? 'ファイル' : 'フォルダ'}）`));

try {
  await fs.readFile(path.join(dir, 'no-such.md'), 'utf8');
} catch (err) {
  console.log('3. 無いファイルを読むと:', err.code);
}

await fs.rm(dir, { recursive: true, force: true });
console.log('4. 片付けた');
```

```sh
$ node notes.mjs
作業フォルダ: /var/folders/xx/.../T/ch15-notes-uAke1w
1. 読んだ中身: "# メモA\n追記した行\n"
2. memos の中: [ 'a.md（ファイル）' ]
3. 無いファイルを読むと: ENOENT
4. 片付けた
```

- `fs.mkdtemp(接頭辞)` は、接頭辞の後ろにランダムな文字を付けた、新しいフォルダを作ります（毎回違う名前になるので、他とぶつかりません）。
- `JSON.stringify(文字列)` で表示すると、改行が `\n` と見えるので、中身を確かめやすくなります。

使う関数をもっと多く確かめるサンプルです（中身は読まなくてよい）。

```sh
$ node samples/fs-demo.mjs
作業フォルダ: /var/folders/.../T/ch15-fs-demo
1. readFile: "# メモA\n追記した行\n"
2. flag wx で既にあるファイルに書くと: EEXIST
3. 無いファイルを読む: ENOENT
3. フォルダを readFile: EISDIR
3. 空でないフォルダを rmdir: ENOTEMPTY
4. stat: { size: 26, isFile: true, isDirectory: false, mtime: true }
5. readdir: [ '2026（フォルダ）', 'b.md（ファイル）', 'link-to-a.md（リンク）' ]
   recursive: [ 'memos', 'memos/2026', 'memos/2026/a.md', 'memos/b.md', 'memos/link-to-a.md' ]
6. b.md はまだあるか: false
7. 片付けた: 消えた
```

| やりたいこと | 関数 |
| --- | --- |
| 読む・書く・追記 | `readFile(p, 'utf8')`、`writeFile(p, data)`、`appendFile(p, data)` |
| フォルダを作る | `mkdir(p, { recursive: true })`（途中も作る。既にあってもエラーにしない） |
| 一覧 | `readdir(p, { withFileTypes: true })`（種類も分かる）、`{ recursive: true }`（下まで） |
| 情報 | `stat(p)`（リンクの先）、`lstat(p)`（リンクそのもの） |
| 消す | `rm(p, { recursive: true, force: true })`（**`rm -rf` と同じ。パスを必ず確かめる**） |
| 名前を変える・動かす | `rename(from, to)` |
| 一時フォルダを作る | `mkdtemp(path.join(os.tmpdir(), 'prefix-'))` |

**手を動かす**: シンボリックリンク（別のファイルを指す「別名」のファイル。第1部 第2章の `ln -s`）を作り、`readdir` の種類と、`stat`・`lstat` の違いを確かめます。`link-check.mjs` を作って実行します（完成形は [samples/link-check.mjs](samples/link-check.mjs)。練習問題9で使います）。

```js
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ch15-link-'));
await fs.writeFile(path.join(dir, 'a.txt'), 'hello world');
await fs.mkdir(path.join(dir, 'sub'));
await fs.symlink('a.txt', path.join(dir, 'link.txt'));

const entries = await fs.readdir(dir, { withFileTypes: true });
for (const e of entries.toSorted((x, y) => (x.name < y.name ? -1 : 1))) {
  console.log(`1. ${e.name}: isFile=${e.isFile()} isDirectory=${e.isDirectory()} isSymbolicLink=${e.isSymbolicLink()}`);
}
const st = await fs.stat(path.join(dir, 'link.txt'));
const lst = await fs.lstat(path.join(dir, 'link.txt'));
console.log('2. stat :', 'isFile =', st.isFile(), '/ size =', st.size);
console.log('3. lstat:', 'isSymbolicLink =', lst.isSymbolicLink(), '/ size =', lst.size);
await fs.rm(dir, { recursive: true, force: true });
```

```sh
$ node link-check.mjs
1. a.txt: isFile=true isDirectory=false isSymbolicLink=false
1. link.txt: isFile=false isDirectory=false isSymbolicLink=true
1. sub: isFile=false isDirectory=true isSymbolicLink=false
2. stat : isFile = true / size = 11
3. lstat: isSymbolicLink = true / size = 5
```

| 書き方 | 何をするか | 戻り値 |
| --- | --- | --- |
| `fs.symlink(指す先, リンクの場所)` | シンボリックリンクを作る | Promise（中身なし） |
| `readdir(dir, { withFileTypes: true })` の要素の `isFile()`・`isDirectory()`・`isSymbolicLink()` | その名前がファイルか・フォルダか・リンクか | `true` か `false` |
| `fs.stat(p)` | リンクなら**指す先をたどって**、その情報を返す | `Stats`（`size`・`isFile()` など） |
| `fs.lstat(p)` | リンクを**たどらず**、リンクそのものの情報を返す | `Stats` |

**なぜこの出力になるか**:

- 1: `link.txt` はリンクなので `isSymbolicLink` だけが `true` です。リンクの先がファイルでも、`withFileTypes` の要素は「リンクである」とだけ答えます
- 2: `stat` はリンクをたどって `a.txt` を見たので、`a.txt` の中身 `hello world` の 11 バイトが出ました
- 3: `lstat` はリンクそのものを見たので、`isSymbolicLink` が `true` です。`size` の 5 は、リンクが持っている「指す先の名前」`a.txt` の5文字分です
- `toSorted` で名前の順に並べたのは、`readdir` の順番が OS やファイルシステムによって決まっていないからです

フォルダの中を下までたどるプログラム（練習問題9）でリンクを `stat` でたどると、リンクが親のフォルダを指していたときに、いつまでも終わりません。だから、リンクは `isSymbolicLink()` で見分けて、たどらずに数えるだけにします。

`fs.rm` に `recursive: true, force: true` を付けると、確認なしにフォルダごと消えます。変数が空だったり、`path.join` の結果が思ったものと違ったりすると、大事なフォルダを消しかねません。消す前に、そのパスを `console.log` で表示して確かめる、`os.tmpdir()` の下か確かめる、といった用心をしてください。

### 3.3 エラーの code で場合分けする

fs の関数が失敗すると、`err.code` に理由が入ります。

| code | 意味 |
| --- | --- |
| `ENOENT` | そのファイル・フォルダが無い（No such file or directory） |
| `EEXIST` | 既にある |
| `EACCES`・`EPERM` | 権限が無い |
| `EISDIR`・`ENOTDIR` | フォルダなのにファイルとして、またはその逆 |
| `ENOTEMPTY` | フォルダが空でない |
| `EMFILE` | 開いているファイルが多すぎる（同時に開きすぎ。練習問題9） |

「ファイルがあるか確かめてから読む」（`fs.access` や `existsSync` の後に `readFile`）は、確かめた後、読む前に、別のプロセスが消すかもしれません（**TOCTOU**、Time Of Check to Time Of Use）。まず読んでみて、`ENOENT` なら「無かった」と扱う方が確実です（`fs-demo.mjs` の6）。「無ければ作る」も同じで、`flag: 'wx'` を使えば「確かめる」と「作る」が1回の操作になります（2）。

### 3.4 途中で落ちても壊れない書き方

`writeFile` は、まずファイルを空にしてから、中身を書いていきます。書いている途中でプロセスが落ちたら（電源が切れた、メモリが足りなくて OS に止められた、Ctrl+C）、ファイルは**途中までの、壊れた内容**になります。

次のサンプルは、書いている途中でわざとプロセスを止めて、2つの書き方を比べます（中身は読まなくてよい）。

```sh
$ node samples/atomic-write-demo.mjs
(1) そのまま上書き     :     65550 文字、壊れている（JSON として読めない）
(2) 一時ファイル + rename:        30 文字、元のまま（正しい JSON）、残った一時ファイル 1 個
```

**一時ファイルに全部書いてから、`rename` で置き換える**と、ファイルは「元のまま」か「新しい内容」のどちらかになり、途中の状態はありません。同じディスクの中の `rename` は、OS が一瞬で（**アトミックに**）行うからです。

```js
const tmp = `${file}.${crypto.randomBytes(6).toString('hex')}.tmp`; // 同じフォルダに
await fs.writeFile(tmp, data);
await fs.rename(tmp, file);
```

**手を動かす**: 一時ファイルに書いてから `rename` する流れを、自分で書いて確かめます。今回は `fs.open` でファイルを開き、**ディスクまで書き出してから**閉じます。`safe-write.mjs` を作って実行します（完成形は [samples/safe-write.mjs](samples/safe-write.mjs)）。

```js
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ch15-safe-'));
const file = path.join(dir, 'data.json');
await fs.writeFile(file, '{"n":1}\n');

const tmp = `${file}.${crypto.randomBytes(6).toString('hex')}.tmp`;
const fh = await fs.open(tmp, 'w');
try {
  await fh.writeFile('{"n":2}\n');
  await fh.sync();
} finally {
  await fh.close();
}
console.log('1. rename の前:', JSON.stringify(await fs.readFile(file, 'utf8')));
console.log('   フォルダの中:', (await fs.readdir(dir)).length, '個');
await fs.rename(tmp, file);
console.log('2. rename の後:', JSON.stringify(await fs.readFile(file, 'utf8')));
console.log('   フォルダの中:', await fs.readdir(dir));
await fs.rm(dir, { recursive: true, force: true });
```

```sh
$ node safe-write.mjs
1. rename の前: "{\"n\":1}\n"
   フォルダの中: 2 個
2. rename の後: "{\"n\":2}\n"
   フォルダの中: [ 'data.json' ]
```

| 書き方 | 何をするか | 戻り値 |
| --- | --- | --- |
| `crypto.randomBytes(6).toString('hex')` | ランダムな6バイトを、12文字の16進数の文字列にする（一時ファイルの名前がぶつからないように） | 文字列（例: `'3f9a1c0b7e22'`） |
| `fs.open(p, 'w')` | ファイルを書くために開く（無ければ作る。あれば空にする） | Promise。中身は **FileHandle**（開いたファイルを表すオブジェクト） |
| `fh.writeFile(data)` | 開いたファイルに書く | Promise |
| `fh.sync()` | OS が手元に溜めている書きかけのデータを、**ディスクまで**書き出させる（**fsync**）。これをしないと、`rename` の後に電源が切れたとき、中身が空のファイルが残ることがある | Promise |
| `fh.close()` | 開いたファイルを閉じる。閉じ忘れると、開いたままのファイルが増えていく（`EMFILE` の原因） | Promise |
| `try { … } finally { … }` | `try` の中で失敗しても、成功しても、`finally` の中を必ず実行する（第11章9節）。「開いたら必ず閉じる」に使う | — |
| `fs.rename(from, to)` | 名前を変える。`to` が既にあれば、一瞬で置き換える | Promise |

**なぜこの出力になるか**:

- 1: 一時ファイルに書いても、`data.json` はまだ元の `{"n":1}` のままです。フォルダには `data.json` と一時ファイルの2つがあります
- 2: `rename` で一時ファイルが `data.json` という名前になり、元の `data.json` と入れ替わりました。一時ファイルの名前は無くなったので、フォルダには1つだけです。`rename` は一瞬で終わるので、`data.json` を読んだ人が「書きかけ」を見ることはありません

残った一時ファイル（2）の片付け、失敗したときの後始末、同時に更新したときの取りこぼしは、練習問題5で扱います。設定ファイルやデータの JSON を保存するとき（成果物のメモの CLI でも）は、この書き方にします。

## 4. process: 今動いているプロセス

`process` は import しなくても使えるオブジェクトです（`import process from 'node:process'` とも書けます）。

| プロパティ・関数 | 中身 |
| --- | --- |
| `process.argv` | コマンドラインの引数（`[node のパス, スクリプトのパス, ...引数]`）。第16章で詳しく |
| `process.env` | 環境変数（値はいつも文字列か `undefined`） |
| `process.cwd()` | 今のフォルダ。**スクリプトのあるフォルダとは限らない**（それは `import.meta.dirname`） |
| `process.exitCode`・`process.exit()` | 終了コード。第16章で違いを詳しく |
| `process.stdout`・`stderr`・`stdin` | 標準入出力（Stream） |
| `process.platform`・`arch` | `'darwin'`・`'arm64'`（Apple Silicon の Mac） |
| `process.memoryUsage()`・`resourceUsage()` | メモリなどの使用量 |
| `process.on('SIGINT', ...)` | シグナル（Ctrl+C など）。第16章で |

`process` ではありませんが、プロセスの起動に関係するものをもう1つ覚えておきます。**`import.meta.main`** は、そのファイルが `node ファイル` で直接動かされたときだけ `true` になり、別のファイルから import されたときは `false` になります（Node.js 24.2 以降）。関数を export するファイルに「直接動かしたときだけ、関数を呼んで表示する」部分を書くときに使います（練習問題3・8・9）。

```js
export function hello() { return 'こんにちは'; }
if (import.meta.main) {
  console.log(hello()); // node このファイル.mjs のときだけ表示される。import したときは表示されない
}
```

## 5. events: EventEmitter

**EventEmitter** は、「何かが起きたら、登録しておいた関数を呼ぶ」仕組みです。登録しておく関数を**リスナー**（listener、聞く人）と呼びます。HTTP のサーバ（`server.on('request')`）も、Stream（`on('data')`）も、子プロセス（`on('exit')`）も、EventEmitter を継承しています。

**手を動かす**: `emitter.mjs` を作り、次のように書いて実行します（完成形は [samples/emitter.mjs](samples/emitter.mjs)）。`on(名前, 関数)` で登録し、`emit(名前, 値)` でイベントを出します。

```js
import { EventEmitter } from 'node:events';

const download = new EventEmitter();

download.on('progress', (percent) => console.log(`進み具合: ${percent}%`));
download.once('done', (info) => console.log('終わった:', info));

console.log('emit の前');
download.emit('progress', 50);
download.emit('progress', 100);
download.emit('done', { bytes: 1234 });
download.emit('done', { bytes: 9999 });
console.log('emit の後');
```

```sh
$ node emitter.mjs
emit の前
進み具合: 50%
進み具合: 100%
終わった: { bytes: 1234 }
emit の後
```

- `once` で登録した関数は、1回だけ呼ばれます。2回目の `done` には反応しませんでした。
- 「emit の後」が最後に表示されました。`emit` は、登録した関数を**その場で**（同期で）呼んでから戻ります。

もっと多くの決まりを確かめるサンプルです（中身は読まなくてよい）。

```sh
$ node samples/events-demo.mjs
1. progress 25%
...
2. await once(emitter, "done") → { bytes: 100 }
3. emit の前
3. リスナーの中
3. emit の後
4. error のリスナーが無いと throw される: 誰も聞いていないエラー
(node:6113) MaxListenersExceededWarning: Possible EventEmitter memory leak detected. 11 data listeners added to [EventEmitter]. MaxListeners is 10. ...
5. 警告: MaxListenersExceededWarning
6. for await で受け取った tick 1
...
6. signal で止めた: AbortError
```

覚えておく決まりです。

- **`emit` は同期**です（3）。登録した関数を、登録した順に、その場で呼びます。重い処理をするリスナーは、`emit` した側を待たせます
- **`'error'` は特別**です（4）。`'error'` のリスナーが1つも無いときに `emit('error', err)` すると、`err` が例外として投げられ、たいていプロセスが終わります。Stream やサーバでは、`error` のリスナーを付け忘れないようにします
- **リスナーの付けすぎ**は警告されます（5）。リクエストのたびに `on` して `off` し忘れる、という**メモリリーク**（使い終わったものが片付けられず、メモリが増え続けること）の典型を見つけるためです
- `events.once(emitter, 名前)` で、イベントを1回 **Promise** で待てます（2）。`events.on(emitter, 名前)` は、`for await` で次々に受け取れます（6）

Flask には EventEmitter にあたる仕組みはあまり出てきませんが、Flask が中で使っている **Blinker** というライブラリの「シグナル」が近い考え方です。Flask は、リクエストが始まったときに `request_started` というシグナルを出し、そこに登録した関数を呼びます。

## 6. Buffer: バイト列

ファイルもネットワークも、流れてくるのは文字ではなく**バイト**です（第2部 第6章・第7章）。Node.js では、バイト列を **Buffer** で扱います。Buffer は、JavaScript の標準の **`Uint8Array`**（0〜255 の数を並べた配列のようなもの。1つの数が1バイト）に、Node.js が便利な関数を足したものです。

**手を動かす**: REPL で、次の式を1つずつ打ってみてください。

```
> Buffer.from('Aあ')
<Buffer 41 e3 81 82>
> 'Aあ'.length
2
> Buffer.byteLength('Aあ')
4
> Buffer.from('Aあ').toString()
'Aあ'
```

`A` は1バイト（`41`）、`あ` は3バイト（`e3 81 82`）です。文字の数は2つでも、バイトの数は4つです。

続けて、16進数の文字列との行き来と、「見た目が同じでもバイトが違う文字」を試します。

```
> Buffer.from('hi').toString('hex')
'6869'
> Buffer.from('6869', 'hex').toString()
'hi'
> Buffer.from('café')
<Buffer 63 61 66 c3 a9>
> Buffer.from('café'.normalize('NFD'))
<Buffer 63 61 66 65 cc 81>
> 'café'.normalize('NFD').length
5
```

| 書き方 | 何をするか | 例 → 結果 |
| --- | --- | --- |
| `Buffer.from(文字列)` | 文字列を UTF-8 のバイトにする | `Buffer.from('A')` → `<Buffer 41>` |
| `Buffer.byteLength(文字列)` | UTF-8 にしたときのバイト数 | `Buffer.byteLength('Aあ')` → `4` |
| `buf.toString()` | バイトを UTF-8 として読んで文字列にする | — |
| `buf.toString('hex')` | バイトを16進数の文字列にする（1バイト = 2文字） | `'hi'` のバイト → `'6869'` |
| `Buffer.from(文字列, 'hex')` | 16進数の文字列を、バイトに戻す | `Buffer.from('6869', 'hex')` → `<Buffer 68 69>` |
| `文字列.normalize('NFD')` | アクセント付きの文字などを、「元の文字 + 飾りの記号」の2つに分けた形にする（`'NFC'` なら1つにまとめた形） | `'é'` → `'e'` + `'́'`（U+0301） |

**なぜこの出力になるか**:

- `'6869'`: `h` は 0x68、`i` は 0x69 です。`toString('hex')` は、1バイトを2文字の16進数で並べます。`Buffer.from(…, 'hex')` はその逆です
- `c3 a9` と `65 cc 81`: `é` には、1つの文字（U+00E9、UTF-8 で `c3 a9`）で表す書き方と、`e`（`65`）の後に「上に付く飾り」（U+0301、`cc 81`）を続ける書き方の2つがあります。画面では同じ `é` に見えますが、バイトも `length` も違います。Mac のファイル名は、後の書き方（NFD）になっていることがあり、「同じ名前なのに `===` で一致しない」原因になります

ファイルやネットワークのデータは、小分けにして届きます。その1回分のかたまりを**チャンク**（chunk）と呼びます。チャンクの境目で文字が切れる様子なども確かめるサンプルです（中身は読まなくてよい）。

```sh
$ node samples/buffer-demo.mjs
1. Buffer.from("Aあ😀"): 41 e3 81 82 f0 9f 98 80 （8 バイト）
   文字列の length: 4 / 文字の数: 3
   ...
3. チャンク: [ 'e3 81 93 e3', '82 93 e3 81', 'ab e3 81 a1 e3 81 af' ]
   チャンクごとに toString: こ�����ちは
4. Buffer.concat してから toString: こんにちは
5. StringDecoder: こんにちは
   TextDecoder(stream: true): こんにちは
6. a === b: false / a.equals(b): true / Buffer.compare(a, b): 0
```

- UTF-8 では、`A` は1バイト、`あ` は3バイト、`😀` は4バイトです。**文字数とバイト数は違います**（第2部 第6章の Content-Length）。`Buffer.byteLength(文字列)` でバイト数を数えます
- ストリームから届くチャンクは、**文字の途中で切れている**ことがあります（3）。チャンクごとに `toString()` すると、切れた所が `�` に化けます。全部集めて `Buffer.concat` してから変換するか（4）、途中のバイトを次まで持っておいてくれる `StringDecoder`・`TextDecoder`（`stream: true`）を使います（5、練習問題6）
- Buffer を `===` で比べると、中身ではなく「同じオブジェクトか」を比べます（6）。中身は `equals` で比べます。パスワードやトークンのような**秘密の値**を比べるときは、かかる時間から中身を推測されないよう `crypto.timingSafeEqual` を使います（第10部）

## 7. Stream: 少しずつ流す

### 7.1 なぜ Stream か

`readFile` は、ファイルを**全部メモリに読んでから**返します。1GB のログなら 1GB 以上のメモリを使い、読み終わるまで何もできません。**Stream** は、データを小さなチャンク（ファイルなら既定で 64KiB。6節）に分けて、届いた分から順に処理します。

次のサンプルは、100万行のファイルを作り、2つの読み方でメモリの使い方を比べます（中身は読まなくてよい。数秒かかります）。

```sh
$ node samples/readline-demo.mjs
1,000,000 行、46 MiB のファイルを作った
readFile: 500 の行 20,000 件、1073ms、メモリの最大 220 MiB
readline: 500 の行 20,000 件、264ms、メモリの最大 64 MiB
```

| 種類 | 何をするか | 例 |
| --- | --- | --- |
| Readable | データを出す | `fs.createReadStream`、HTTP のリクエスト（サーバ側）、`process.stdin` |
| Writable | データを受け取る | `fs.createWriteStream`、HTTP のレスポンス（サーバ側）、`process.stdout` |
| Transform | 受け取って、変えて、出す | `zlib.createGzip()`、自分で作る変換 |
| Duplex | 読み書きが別々にできる | TCP のソケット |

第2部 第6章で「リクエストのボディは Stream として届く」と書いたのは、この Readable のことです。第4部 第20章で、ボディを少しずつ読んで、大きすぎたら途中で断る処理を作ります。

### 7.2 pipeline でつなぐ

```js
import { pipeline } from 'node:stream/promises';
await pipeline(fs.createReadStream(src), zlib.createGzip(), fs.createWriteStream(`${src}.gz`));
```

次のサンプルで、Stream のいろいろな使い方を確かめます（中身は読まなくてよい）。

```sh
$ node samples/stream-demo.mjs
1. gzip: 1388890 バイト → 237141 バイト
2. Transform: 22 個のチャンク（1つ 64KiB まで）で流れた。先頭: LINE 0 OK
3. 背圧: write() が false を返した回数 5、drain の回数 5
4. for await で読んだバイト数: 1388890
5. Readable.from(ジェネレータ): [ '1\n', '2\n', '3\n' ]
6. pipeline の失敗: 途中で失敗 / 書く側は閉じられた: true
```

5 の**ジェネレータ**は、`function*` で書く「値を1つずつ順に返す関数」です。`Readable.from` に渡すと、返した値が順に流れる Stream になります（この章では、作り方は覚えなくてよい）。

`pipeline` は、ストリームをつなぎ、**どこかで失敗したら、全部のストリームを閉じて reject** します（6）。古い書き方の `a.pipe(b).pipe(c)` は、途中のエラーを伝えず、ストリームも閉じないので、ファイルを開いたままにしたり、エラーを見逃したりします。新しく書くコードでは `pipeline` を使います。

### 7.3 背圧（バックプレッシャー）

読む側が速く、書く側が遅いと、書けないデータがメモリに溜まり続けます。そこで Writable の `write()` は、溜まった量が `highWaterMark`（溜めてよい量の目安）を超えると **`false` を返して**「少し待って」と伝えます。書く側が空いたら `'drain'` イベントが来るので、それまで書くのを待ちます（3）。これを**背圧**（backpressure）と呼びます。

`pipeline` や `for await` を使えば、背圧は自動で処理されます。自分で `write()` を呼ぶときだけ、戻り値を見る必要があります（`samples/atomic-write-demo.mjs` の子プロセスや、`readline-demo.mjs` のファイルの作り方）。

### 7.4 1行ずつ読む

テキストのファイルを1行ずつ処理するには、`node:readline` の `createInterface` と `for await` を使います。

```js
import { createInterface } from 'node:readline';
const rl = createInterface({ input: fs.createReadStream(file), crlfDelay: Infinity });
for await (const line of rl) { /* line は改行を含まない1行 */ }
```

`crlfDelay: Infinity` は、CRLF（`\r\n`）の `\r` と `\n` が別のチャンクに分かれても、1つの改行として扱うための設定です。

**手を動かす**: `count-lines.mjs` を作り、ファイルを1行ずつ読んで、ある言葉を含む行を数えます（完成形は [samples/count-lines.mjs](samples/count-lines.mjs)）。

```js
import fs from 'node:fs';
import { createInterface } from 'node:readline';

const file = process.argv[2] ?? 'README.md';
const word = process.argv[3] ?? 'Stream';

const rl = createInterface({ input: fs.createReadStream(file), crlfDelay: Infinity });
let total = 0;
let hits = 0;
for await (const line of rl) {
  total++;
  if (line.includes(word)) hits++;
}
console.log(`${file}: ${total} 行、そのうち「${word}」を含む行は ${hits} 行`);
```

```sh
$ node count-lines.mjs
README.md: 557 行、そのうち「Stream」を含む行は 25 行
$ node count-lines.mjs README.md Buffer
```

`process.argv[2]` はコマンドの1つ目の引数です（第16章で詳しく）。`??` で、引数が無いときの値を決めています（第11章6.3節）。数は、README を直すと変わります。

### 7.5 手を動かす: Transform を自分で作る

Transform は「チャンクを受け取って、変えて、出す」Stream です。`new Transform({ … })` に、チャンクが来るたびに呼ばれる関数を渡して作ります。ここでは、届いたバイトを文字にして、文字の数を数える Transform を作ります（練習問題6で、同じ形で「1行ずつに分ける」Transform を作ります）。`char-counter.mjs` を作って実行します（完成形は [samples/char-counter.mjs](samples/char-counter.mjs)）。

```js
import { Transform } from 'node:stream';

function createCharCounter() {
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let count = 0;
  return new Transform({
    readableObjectMode: true,
    transform(chunk, encoding, callback) {
      let text;
      try {
        text = decoder.decode(chunk, { stream: true });
      } catch (err) {
        callback(err);
        return;
      }
      count += Array.from(text).length;
      this.push({ bytes: chunk.length, text });
      callback();
    },
    flush(callback) {
      this.push({ total: count });
      callback();
    },
  });
}

const bytes = Buffer.from('こんにちは');
const counter = createCharCounter();
counter.write(bytes.subarray(0, 4));
counter.write(bytes.subarray(4, 9));
counter.write(bytes.subarray(9));
counter.end();
for await (const value of counter) {
  console.log(value);
}

const bad = createCharCounter();
bad.end(Buffer.from([0x41, 0xff]));
try {
  for await (const value of bad) console.log(value);
} catch (err) {
  console.log('エラー:', err.name, err.code);
}
```

```sh
$ node char-counter.mjs
{ bytes: 4, text: 'こ' }
{ bytes: 5, text: 'んに' }
{ bytes: 6, text: 'ちは' }
{ total: 5 }
エラー: TypeError ERR_ENCODING_INVALID_ENCODED_DATA
```

| 書き方 | 何をするか |
| --- | --- |
| `new Transform({ transform, flush, readableObjectMode })` | Transform を作る |
| `transform(chunk, encoding, callback)` | 書く側からチャンクが1つ届くたびに呼ばれる。`chunk` は Buffer。`encoding` は今は使わない。処理が終わったら `callback()` を呼ぶ。失敗なら `callback(err)` で、Stream がエラーになる |
| `this.push(値)` | 読む側に値を1つ出す。1つのチャンクから、0回でも何回でも出せる |
| `flush(callback)` | 書く側が終わった（`end()` された）後に1回だけ呼ばれる。溜めていた残りを出すのに使う |
| `readableObjectMode: true` | 読む側に、バイトではなく、文字列やオブジェクトを出せるようにする。無いと `push` できるのは Buffer と文字列だけで、文字列もバイトに戻ってしまう |
| `counter.write(chunk)`・`counter.end()` | 書く側にチャンクを入れる・入れ終わったと伝える |
| `for await (const v of counter)` | 読む側から、出てきた値を1つずつ受け取る（7.4節と同じ） |
| `new TextDecoder('utf-8', { fatal: true })` | バイトを文字にする道具（6節）。`fatal: true` なら、UTF-8 として正しくないバイトで `TypeError` を投げる（無いと `�` に置き換えて続ける） |
| `decoder.decode(chunk, { stream: true })` | 「まだ続きがある」として変換する。文字の途中で切れた最後のバイトは、次の `decode` まで持っておく |
| `bytes.subarray(開始, 終わり)` | Buffer の一部（終わりの位置は含まない）。`'こんにちは'` は 15 バイトなので、`0〜4`・`4〜9`・`9〜15` の3つに分けた |

**なぜこの出力になるか**:

- 1つ目 `{ bytes: 4, text: 'こ' }`: 4バイトのうち、`こ` の3バイト（`e3 81 93`）だけが文字になりました。残りの1バイトは `ん` の最初の1バイトなので、`stream: true` の decoder が次まで持っています
- 2つ目 `'んに'`: 持っていた1バイトと、新しい5バイトを合わせて、`ん` と `に` の2文字になりました
- `{ total: 5 }`: 書く側が `end()` されたので `flush` が呼ばれ、数えた文字の数（5）を最後に出しました
- エラー: `0xff` は UTF-8 のどの文字にもならないバイトです。`fatal: true` なので `decode` が `TypeError` を投げ、`callback(err)` で Stream がエラーになり、`for await` で投げられました

### 7.6 手を動かす: gzip を展開しながら読む

古いログは、`access.log.1.gz` のように **gzip**（ファイルを小さくする圧縮の形式。`.gz`）で保存されるのが普通です。`zlib.createGunzip()` は、gzip のバイトを受け取って、展開したバイトを出す Transform です。7.4節の `readline` の前につなげば、展開しながら1行ずつ読めます（練習問題8で使います）。`gz-lines.mjs` を作って実行します（完成形は [samples/gz-lines.mjs](samples/gz-lines.mjs)）。

```js
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createInterface } from 'node:readline';
import zlib from 'node:zlib';

const file = path.join(os.tmpdir(), 'ch15-sample.log.gz');
fs.writeFileSync(file, zlib.gzipSync('1行目\n2行目\n3行目\n'));
console.log('1. gz のファイルの先頭の2バイト:', fs.readFileSync(file).subarray(0, 2));

async function countLines(file) {
  let input = fs.createReadStream(file);
  if (file.endsWith('.gz')) {
    const gunzip = zlib.createGunzip();
    input.on('error', (err) => gunzip.destroy(err));
    input = input.pipe(gunzip);
  }
  const rl = createInterface({ input, crlfDelay: Infinity });
  const lines = [];
  for await (const line of rl) lines.push(line);
  return lines;
}

console.log('2. 展開して読んだ行:', await countLines(file));
try {
  await countLines(path.join(os.tmpdir(), 'no-such.log.gz'));
} catch (err) {
  console.log('3. 無いファイル:', err.code);
}
fs.rmSync(file);
```

```sh
$ node gz-lines.mjs
1. gz のファイルの先頭の2バイト: <Buffer 1f 8b>
2. 展開して読んだ行: [ '1行目', '2行目', '3行目' ]
3. 無いファイル: ENOENT
```

| 書き方 | 何をするか |
| --- | --- |
| `zlib.gzipSync(文字列)` | 文字列を gzip で圧縮した Buffer を返す（練習のファイルを作るためだけに使う） |
| `zlib.createGunzip()` | gzip を展開する Transform を作る |
| `a.pipe(b)` | `a` から出たものを `b` に流し、`b` を返す。ただし、`a` のエラーは `b` に伝わらない（7.2節） |
| `input.on('error', (err) => gunzip.destroy(err))` | `a`（読む側）のエラーを、`b`（展開する側）に手で伝える。`destroy(err)` は、その Stream をエラーで止める |

**なぜこの出力になるか**:

- 1: gzip のファイルは、いつも `1f 8b` の2バイトで始まります（gzip だという印）。中身は圧縮されているので、そのままでは読めません
- 2: `readline` が受け取ったのは、`createGunzip` が展開した後のバイトなので、元の3行が読めました
- 3: 無いファイルでは、読む側の Stream が `ENOENT` のエラーになります。`on('error', …)` の行で展開する側に伝えたので、`for await` が投げ、`catch` で受け取れました。**この行を消して試すと**、`Unhandled 'error' event` と表示されてプロセスが落ちます。`pipe` はエラーを次に伝えないので、読む側のエラーを聞く人がいなかったからです

## 8. そのほかの便利な API

### 8.1 util・os・crypto

```sh
$ node samples/util-demo.mjs     # 下の表の関数を動かす（中身は読まなくてよい）
```

| 関数 | 何をするか |
| --- | --- |
| `util.inspect(obj, { depth })` | `console.log` が使っている、オブジェクトを文字列にする関数。深い所も見たいときに |
| `util.styleText('red', 文字列)` | 端末の文字に色を付ける。出力先が端末でないとき（ファイルにリダイレクトしたときなど）は色を付けない（第16章） |
| `util.parseArgs` | コマンドラインの引数を解析する（第16章） |
| `util.promisify` | コールバックの関数を Promise にする（第12章） |
| `os.homedir()`・`os.tmpdir()`・`os.EOL` | ホーム、一時フォルダ、改行の文字 |
| `os.availableParallelism()` | 使える CPU の数（第13章） |
| `crypto.randomUUID()`・`randomBytes(n)` | 推測されない ID や乱数。**`Math.random()` は推測できるので、ID やトークンに使わない** |
| `crypto.createHash('sha256')` | ハッシュ（ファイルの指紋など。**パスワードの保存には使わない**。第10部） |

### 8.2 child_process: 別のプログラムを動かす

**手を動かす**: `run-ls.mjs` を作り、Node.js から `ls` を動かします（完成形は [samples/run-ls.mjs](samples/run-ls.mjs)）。`execFile` はコールバックの関数なので、`promisify` で Promise を返す版にしてから使います（第12章3.3節）。

```js
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const { stdout } = await execFileAsync('ls', ['-1', 'samples']);
console.log('samples の中:', stdout.trim().split('\n'));

try {
  await execFileAsync('ls', ['no-such-dir']);
} catch (err) {
  console.log('失敗したとき: 終了コード', err.code, '/', err.stderr.trim());
}
```

```sh
$ node run-ls.mjs
samples の中: [
  'README.md',
  'atomic-write-demo.mjs',
  ...
]
失敗したとき: 終了コード 1 / ls: no-such-dir: No such file or directory
```

`execFile('ls', ['-1', 'samples'])` は、ターミナルで `ls -1 samples` と打つのと同じです（`-1` は1行に1つずつ表示するオプション）。結果は `stdout`（標準出力）に文字列で入ります。

`exec` との違いなども確かめるサンプルです（中身は読まなくてよい）。

```sh
$ node samples/child-demo.mjs      # Mac での出力の例（1と2は OS によって変わる）
1. execFile("ls", ["-1", "/"]) の最初の3行: [ 'Applications', 'Library', 'System' ]
2. 失敗したとき: code = 1 / stderr = ls: /no/such/dir: No such file or directory
3. exec（シェルを通す）: [ '!!! ファイル名に書かれたコマンドが実行された !!!' ]
4. execFile（シェルを通さない）: 2 report.txt; echo "!!! ファイル名に書かれたコマンドが実行された !!!"
5. spawn の出力: tick 1
...
6. timeout で止めた: killed = true / signal = SIGTERM
```

| 関数 | シェル | 出力 | 使う場面 |
| --- | --- | --- | --- |
| `execFile(プログラム, [引数...])` | 通さない | 終わってからまとめて | **ふつうはこれ** |
| `spawn(プログラム, [引数...])` | 通さない | Stream で少しずつ | 出力が大きい、長く動く |
| `exec('コマンドの文字列')` | **通す**（`/bin/sh -c`） | 終わってからまとめて | パイプなどシェルの機能が本当に必要なときだけ |

3と4の違いが大事です。`exec` は文字列をシェルに渡すので、ファイル名に `;` や `$(...)` が含まれていると、**それがコマンドとして実行されます**（**コマンドインジェクション**）。`execFile` は、引数を配列のまま OS に渡すので、ファイル名はただの1つの引数です。この教材でコマンドを動かすときに `execFile` を使うのはこのためで、第10部 第55章でもう一度扱います。

Python の `subprocess.run(['ls', '-1'])`（リスト）と `subprocess.run('ls -1', shell=True)` の違いと同じです。

## 9. Python との対応

| やりたいこと | Python | Node.js |
| --- | --- | --- |
| パスをつなぐ | `os.path.join`、`pathlib.Path / 'a'` | `path.join` |
| 絶対パス | `os.path.abspath`、`Path.resolve()` | `path.resolve` |
| ファイルを読む | `open(p, encoding='utf-8').read()`、`Path.read_text()` | `await fs.readFile(p, 'utf8')` |
| フォルダを作る | `os.makedirs(p, exist_ok=True)` | `await fs.mkdir(p, { recursive: true })` |
| 一覧 | `os.listdir`、`os.scandir`、`Path.iterdir()` | `fs.readdir(p, { withFileTypes: true })` |
| 消す | `shutil.rmtree` | `fs.rm(p, { recursive: true })` |
| 置き換え | `os.replace` | `fs.rename` |
| 1行ずつ読む | `for line in open(p):` | `for await (const line of createInterface(...))` |
| バイト列 | `bytes`、`bytearray` | `Buffer` |
| 圧縮 | `gzip` | `zlib` |
| 別のプログラム | `subprocess.run([...])` | `execFile`、`spawn` |
| 環境変数 | `os.environ` | `process.env` |
| 乱数・UUID | `secrets`、`uuid.uuid4()` | `crypto.randomBytes`、`crypto.randomUUID()` |

## まとめ

- パスは `path.join`・`path.resolve` で組み立てる。どちらも `..` で外に出ることは止めない。`~` は使えない（`os.homedir()`）。
- ファイルは `fs/promises` で扱い、失敗は `err.code`（`ENOENT` など）で場合分けする。確かめてから使うより、使ってみてエラーを受け取る。
- 大事なファイルは、一時ファイルに書いてから `rename` で置き換える。途中で落ちても壊れない。
- EventEmitter の `emit` は同期。`error` のリスナーが無いと例外になる。付けすぎは警告される。
- バイト数と文字数は違う。チャンクの境目で文字が切れるので、`Buffer.concat` か `TextDecoder`（`stream: true`）を使う。
- 大きなデータは Stream で少しずつ流す。つなぐのは `pipeline`。書く側が遅いときの背圧も `pipeline` が処理する。
- 別のプログラムは `execFile`・`spawn` で動かす。`exec` はシェルを通すので、利用者の入力を入れるとコマンドインジェクションになる。

## 練習問題

[exercises/README.md](exercises/README.md) に9問あります（基本4問・応用3問・発展2問）。解答は [solutions/README.md](solutions/README.md) です。

## 参考資料

- Node.js「API ドキュメント」（全体の目次）: https://nodejs.org/api/
- Node.js「Path」: https://nodejs.org/api/path.html
- Node.js「File system」: https://nodejs.org/api/fs.html
- Node.js「Events」: https://nodejs.org/api/events.html
- Node.js「Buffer」: https://nodejs.org/api/buffer.html
- Node.js「Stream」: https://nodejs.org/api/stream.html
- Node.js「Backpressuring in Streams」: https://nodejs.org/en/learn/modules/backpressuring-in-streams
- Node.js「Readline」: https://nodejs.org/api/readline.html
- Node.js「Child process」: https://nodejs.org/api/child_process.html
- MDN「TextDecoder」: https://developer.mozilla.org/ja/docs/Web/API/TextDecoder
- rename(2) のマニュアル（Mac のターミナルで `man 2 rename`）

前の章: [第14章 モジュールとパッケージ管理](../ch14-modules-npm/README.md) ／ 次の章: [第16章 CLI ツールを作る](../ch16-cli/README.md)
