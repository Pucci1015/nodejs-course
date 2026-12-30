# 第3部の成果物 メモを Markdown で管理する CLI

第3部のまとめとして、**メモを Markdown のファイルで管理するコマンド `memo`** を作ります。
`memo new 牛乳を買う -t 買い物` でメモを作り、`memo list`・`memo search`・`memo edit` で使います。メモは1つずつ、ふつうの Markdown のファイルとして `~/memos` に置かれるので、エディタや Finder、`grep`、Git でもそのまま扱えます。

第11〜16章の内容をすべて使います。非同期のファイル操作（第12・15章）、モジュールの分け方と `package.json` の `bin`（第14章）、途中で落ちても壊れない書き込み（第15章）、引数・入出力・終了コード・設定・確認（第16章）です。外部のパッケージは使いません（`dependencies` は空）。

| 項目 | 内容 |
| --- | --- |
| 所要時間の目安 | 2〜3時間（0節の「短く進める」。全部を自分で作ると 8〜12時間） |
| 前提 | 第11〜16章（特に第16章の練習問題6と7、第15章の練習問題5の解答） |
| 作るもの | `~/dev/memo-cli` の Git リポジトリ。`npm link` で `memo` コマンドとして使えるもの |
| 確かめ方 | 完成例のテスト（[solutions/test/cli.test.mjs](solutions/test/cli.test.mjs)）を、自分の `memo` に対して動かす |

| フォルダ | 中身 |
| --- | --- |
| [starter/](starter/) | ひな形。完成例のうち、0節で自分で書く5つの関数だけを空にしたもの |
| [solutions/](solutions/) | 完成例（`memo-cli` パッケージ）。テスト付き |

> **読み方**
> - 作るのは、新しいフォルダ `~/dev/memo-cli` です（1節で作ります）。自分のコードはここに書きます。
> - 完成例は、第11章でコピーした `~/dev/part03/project-memo-cli/solutions` にあります。動かしてみるとき、自分の `memo` をテストするとき（4・5節）は、そちらで実行します。
> - 一度に全部作ろうとせず、2節の要件を上から1つずつ作って、そのつど `memo` を動かして確かめてください（3.2節に、進める順番のおすすめがあります）。

## この成果物で身につくことを、後でどこで使うか

| 身につくこと | 後で使う場面 |
| --- | --- |
| ファイルを `src/` のモジュールに分け、`bin` で入口を作る | 第4部・第5部で、サーバを複数のファイルに分けるとき |
| 途中で落ちても壊れない書き込み（一時ファイルと `rename`） | 第4部の成果物（掲示板）で、投稿をファイルに保存するとき |
| 標準出力・標準エラー出力・終了コード・シグナルの決まり | 第4部以降のサーバのログと、止め方。第11部の CI |
| 子プロセスとして起動するテスト | 第11部のテスト |

---

## 0. 短く進める（ひな形を使う）

早く次の部に進みたい人は、この節だけで終わりにしてかまいません。完成例をコピーし、**メモのフォルダを扱う3つと、コマンドの2つ、合わせて5つの関数だけ**を自分で書きます。ほかのファイル（front matter の読み書き、壊れない書き込み、設定、エディタ、ほかのコマンド）は完成したものを使います。1〜6節は、全部を自分で作りたい人のための詳しい説明です（仕様を調べるときに見ます）。

### 0.1 ひな形を用意する

```sh
$ mkdir -p ~/dev/memo-cli && cd ~/dev/memo-cli
$ git init
$ cp -R ~/dev/part03/project-memo-cli/solutions/. .         # 完成例をまるごとコピー
$ cp -R ~/dev/part03/project-memo-cli/starter/files/. .     # 書く5つの関数を空にしたファイルで上書き
$ git add -A && git commit -m "ひな形"
$ npm test                                                  # 書く前は 22 個が失敗する
```

- `cp -R 元/. 先` は、「元」のフォルダの**中身**（`.` で始まるファイルも）を「先」にコピーします。2回目の `cp` は、同じ名前のファイルを上書きします
- 空にした関数は、`// ここを書く（短く進める ①…）` の後に `throw new Error('まだ書いていません')` だけが書いてあります。この行を消して、中身を書きます

### 0.2 書く5つの関数

**目的**: メモを置く場所（`store.mjs`）の、読む・探す・作る部分と、`memo list`・`memo search` のコマンドを書きます。ファイルの名前と中身を扱う部分（第15章）と、引数・出力・終了コード（第16章）を、1つの道具の中でつなげるのが目的です。

**作るもの**: 下の表の5個です。どれも、ひな形のファイルに名前・引数・`export` がもう書いてあり、中身だけを書きます。新しい関数やファイルを足す必要はありません。 模範解答の `run.search` は、中で小さなアロー関数 `has(s)`（文字列が検索の言葉を含むかを、大文字・小文字と NFC をそろえて調べる）を作っていますが、まとめずに書いてもかまいません。

上から順に書くと、テストが少しずつ通っていきます（`create` が書けるまでは、メモを作るテストが全部失敗するので、①〜③を先に）。

| | ファイル | 関数 | すること | 仕様とヒント | 確かめるテスト |
| --- | --- | --- | --- | --- | --- |
| ① | `src/store.mjs` | `ids()` | メモのフォルダの `*.md` の名前（`.md` を除く）を、並べ替えて返す。フォルダが無ければ `[]` | 4.3節の表の `store.ids()` | ③まで書いてから `node --test test/store.test.mjs` |
| ② | `src/store.mjs` | `resolve(input)` | 打った id（最初の何文字かでもよい）を、本当にある id にする | 4.3節の `resolve` の表と、ヒント3の骨組み | 同上 |
| ③ | `src/store.mjs` | `create({ title, tags, body })` | 上書きせずに新しいメモを作る。同じ秒なら `-2`、`-3`… | 4.3節の `create` の決まりと、3.3節 | 同上（10個すべて） |
| ④ | `src/cli.mjs` | `run.list` | `memo list`（タグで絞る・件数・`--json`） | 2.3節の表の `list`、4.4節 | `node --test --test-name-pattern='list' test/cli.test.mjs` |
| ⑤ | `src/cli.mjs` | `run.search` | `memo search`。見つからなければ終了コード 1 | 2.3節の表の `search`、4.5節 | `node --test --test-name-pattern='search' test/cli.test.mjs` |

**関数の形**（5つとも `async` のメソッドで、**Promise** を返します。ひな形にも `async` が書いてあります）:

| 呼び方 | `await` すると | うまくいかないとき |
| --- | --- | --- |
| ① `await store.ids()` | id の配列（並べ替え済み） | `ENOENT` なら `[]`。ほかのエラーは投げ直す |
| ② `await store.resolve(input)` | 本当にある id | 見つからない・2つ以上に当てはまるときは `MemoError` を投げる（Promise が失敗する） |
| ③ `await store.create({ title, tags, body })` | 作ったメモ（`store.read(id)` と同じ形） | `EEXIST` 以外のエラーは投げ直す。`-2`・`-3`…と試しても作れなければ `MemoError('新しいメモの名前を決められませんでした')` |
| ④ `await run.list(args, { store, paint })` | 終了コード（`0`） | — |
| ⑤ `await run.search(args, { store, paint })` | 終了コード（見つかれば `0`、無ければ `1`） | — |

同じクラスの `await this.ids()`・`await this.read(id)`・`await store.list()`（どれも **Promise**）と、`createFileExclusive(file, data)`（**Promise**。もうあれば `err.code === 'EEXIST'` で失敗）を使います。`out(文)`・`info(文)`・`memoLine(memo, paint)`・`toJson(memo)` は Promise ではありません。

ヒント1（使うもの）: ①は `fs.readdir(dir, { withFileTypes: true })`・`isFile()`・`endsWith`・`startsWith`・`slice(0, -3)`、エラーの `err.code === 'ENOENT'`（第15章3節）。②は `normalize('NFC')`・`find`・`filter`・`startsWith`。③は `createFileExclusive`（ひな形の `src/atomic.mjs`）と `err.code === 'EEXIST'`。④⑤は、同じファイルの `memoLine`・`toJson`・`out`・`info`（ひな形に書いてあります）と、`store.list()`。

ヒント2（手順）: ④は「`store.list()` → タグで `filter` → `slice(0, args.limit)` → `--json` なら `JSON.stringify(…, null, 2)`、0件なら `info` で知らせる、それ以外は1行ずつ `out(memoLine(m, paint, w))`」。⑤は「小文字にした `args.query` を、タイトル・タグ・本文の各行で `includes` → 見つかったものを集める → ④と同じ形で出す → 見つかった数で `return 0` か `return 1`」。

ヒント3（骨組み）: ②と③は 4.3節の骨組みのとおりです。④は次の形です。

```js
async list(args, { store, paint }) {
  let memos = await store.list();
  if (args.tag) memos = memos.filter((m) => /* ? */);
  memos = memos.slice(0, args.limit);
  if (args.json) {
    out(JSON.stringify(memos.map((m) => toJson(m)), null, 2));
  } else if (memos.length === 0) {
    info(/* ? */);
  } else {
    const w = Math.max(...memos.map((m) => m.id.length));
    for (const m of memos) /* ? */;
  }
  return 0;
},
```

### 0.3 確かめて、使う

```sh
$ npm test                       # 34 個すべてが通れば完成
$ chmod +x bin/memo.mjs && npm link
$ MEMO_DIR=/tmp/memo-test memo new 牛乳を買う -t 買い物 -m 低脂肪のもの
$ MEMO_DIR=/tmp/memo-test memo list
$ git add -A && git commit -m "5つの関数を書いた"
```

書けたら、自分の関数と [solutions/src/store.mjs](solutions/src/store.mjs)・[solutions/src/cli.mjs](solutions/src/cli.mjs) を見比べます。

## 1. 準備

作業は `~/dev/memo-cli` で行い、Git で管理します（教材のフォルダは見本として残しておくため、そこには書きません）。

- `mkdir -p` はフォルダを作るコマンドで、`-p` は途中のフォルダもまとめて作る、すでにあってもエラーにしない、という意味です。`&&` は「前のコマンドが成功したら、次を実行する」です。
- `git init` は、このフォルダを Git のリポジトリにします（第1部 第3章）。
- `npm init -y` は、質問をせずに `package.json` を作ります（`-y` は「全部はい」）。

```sh
$ mkdir -p ~/dev/memo-cli && cd ~/dev/memo-cli
$ git init
$ npm init -y                     # package.json を作る。"type": "commonjs" になるので、"module" に直す
$ mise use node@24                # このフォルダの Node.js を 24 系に固定する（mise.toml ができる。第1部 第2章6.3節）
$ node --version
v24.x.x
$ mkdir bin src test
```

`package.json` は、少なくとも次のようにします。

```json
{
  "name": "memo-cli",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "bin": { "memo": "./bin/memo.mjs" },
  "scripts": { "test": "node --test \"test/*.test.mjs\"" },
  "engines": { "node": ">=24" }
}
```

`bin/memo.mjs` を作ったら、実行の許可を付けて、`npm link` します（第16章2節）。

```sh
$ chmod +x bin/memo.mjs
$ npm link
$ memo --help
```

> 試すときは、本物のメモを壊さないように、`MEMO_DIR=/tmp/memo-test memo new ...` のように、別のフォルダを使うと安心です。

## 2. 要件

### 2.1 メモのファイル

メモは、メモのフォルダ（既定は `~/memos`）の直下に、1つのメモを1つのファイル `<id>.md` として置きます。

```markdown
---
title: "牛乳を買う"
tags: ["買い物","急ぎ"]
created: 2026-11-04T06:30:12.000Z
updated: 2026-11-04T06:30:12.000Z
---

低脂肪のもの
```

- 先頭の `---` から `---` までを **front matter** と呼びます。Jekyll・Hugo（Markdown からサイトを作るツール）、Obsidian（Markdown のメモのアプリ）など多くのツールが使う、Markdown に**メタデータ**（タイトルやタグなど、データについての情報）を付ける書き方です。中身は **YAML**（設定ファイルなどに使う、字下げと `名前: 値` で書く書き方）ですが、この CLI では YAML の一部だけを扱います
- 書くときは、`title` を JSON の文字列（`"..."`）、`tags` を JSON の配列で書きます。JSON の文字列と配列は YAML としても正しいので、ほかのツールでも読めます。タイトルが `yes` や `[x]`、`a: b` でも、意味が変わりません
- `created`・`updated` は ISO 8601（時刻の書き方の国際規格）の UTC（世界の基準の時刻。日本より9時間遅い）の時刻（`toISOString()`）。表示するときはローカルの時刻にします
- 読むときは、手で書いた front matter（引用符の無い `title: メモ`、`tags: [a, b]`、`tags:` の次の行から `  - a` と並べる書き方）も読めるようにします
- front matter の無い `.md` ファイル（自分で置いたもの）もメモとして扱います。タイトルはファイル名、更新日時はファイルの更新日時です
- 知らない項目（`aliases:` など、自分で書き足したもの）は、書き直すときに消さずに残します
- `.` で始まるファイルと、`.md` でないファイルは無視します
- タグに使えない文字: 空白、`,`、`[`、`]`、`"`、`'`、`#`。タイトルに改行は使えません

### 2.2 id

- 新しいメモの id は、作った時刻（ローカル）の `YYYYMMDD-HHmmss`。同じ秒にもう1つ作ったら `-2`、`-3`…を付けます
- 2つのプロセスが同時に同じ id で作ろうとしても、**片方が上書きしてはいけません**（ヒント: 3.3節）
- コマンドで id を指定するときは、ほかと区別できれば**最初の何文字かだけ**でもよい（Git のコミットの id と同じです）。区別できなければ、候補を見せてエラー
- 利用者が書いた id は、**パスとして使いません**。フォルダの中のファイルの一覧と照らし合わせるだけにします。そうすれば、`memo show ../../.ssh/id_ed25519` のような指定で、フォルダの外のファイルを読まれることがありません（パスの組み立ての危険は、第4部 第19章で詳しく学びます）

### 2.3 コマンド

| コマンド | 動作 | 標準出力 |
| --- | --- | --- |
| `memo new <タイトル...> [-t タグ]... [-m 本文] [--no-edit]` | メモを作る。本文は `-m` か、標準入力（パイプ）から。どちらも無く端末なら、作った後にエディタを開く | 作ったメモの id だけ |
| `memo list [-t タグ] [-n 件数] [--json]` | 新しく更新した順の一覧 | 1行に1つ: `id  YYYY-MM-DD HH:mm  タイトル  #タグ…` |
| `memo show <id>` | メモのファイルを、そのまま出す | ファイルの中身 |
| `memo edit <id> [--editor コマンド]` | エディタで開く。中身が変わったら `updated` を進める | なし |
| `memo search <文字列> [--json]` | タイトル・タグ・本文から探す。大文字と小文字は区別しない。**正規表現ではなく、ただの文字列** | 見つかったメモの行（`list` と同じ形）と、本文の見つかった行（`    行番号: 内容`） |
| `memo tag <id> [--add タグ]... [--remove タグ]...` | タグを付ける・外す。どちらも無ければ見るだけ | 今のタグを1行に1つ |
| `memo rm <id>... [-y]` | メモを `<メモのフォルダ>/.trash/` に移す（消さない）。端末なら確かめる | なし |
| `memo config` | 今の設定と、それぞれがどこから来たか | `dir = ...  (env)` のような行 |

どのコマンドでも、次のオプションが使えます（コマンドの後ろに書きます）。

| オプション | 意味 |
| --- | --- |
| `--dir <フォルダ>` | メモのフォルダ |
| `--config <ファイル>` | 設定ファイル |
| `--no-color` | 色を付けない |
| `-h`, `--help` | 使い方（`memo --help` は全体、`memo list --help` はそのコマンド）。標準出力に出して 0 |
| `-V`, `--version` | 版（`package.json` の `version`）。`memo --version` |

`--json` の出力は、`[{ "id", "title", "tags", "created", "updated", "path" }, ...]` の配列です（`search` は、本文の見つかった行の `matches: [{ "line", "text" }]` も付けます）。ほかのプログラム（JSON を取り出したり加工したりするコマンドの `jq` など）で使うためのものです。

### 2.4 入出力と終了コード

| 決まり | 本文 |
| --- | --- |
| 標準出力には結果だけ。「作成しました」「ゴミ箱に移しました」、警告、エラー、質問は標準エラー出力 | 第16章1節、5節 |
| 終了コード: 0 成功、1 失敗（見つからない、エディタの失敗など）、2 使い方や設定の間違い、130 中止（`Ctrl+C`） | 第16章6節 |
| `search` は、見つからなければ 1（`grep` と同じ） | 第16章1節 |
| 色は、端末のときだけ。`NO_COLOR`・`--no-color`・設定の `color: false` で付けない | 第16章5節 |
| `memo list \| head -3` のように途中で閉じられても、エラーを出さずに終わる | 第16章7節 |
| `rm` は、端末では `[y/N]` と確かめる。端末でないときは `-y` が無ければ終了コード 2 で断る | 第16章 練習問題6 |
| 確かめている途中の `Ctrl+C` は終了コード 130 | 第16章 練習問題6 |
| エディタを使っている間の `Ctrl+C` は、エディタに任せる（`memo` は止まらない） | 3.4節 |
| 予期しないエラーでは、スタックトレース（エラーが起きたときの、関数の呼び出しの並び）を見せずに短いメッセージを出す。`MEMO_DEBUG=1` のときだけ詳しく出す | |

### 2.5 設定

第16章の練習問題7の `loadConfig` をそのまま使います。

| 項目 | 既定 | 設定ファイル | 環境変数 | 引数 |
| --- | --- | --- | --- | --- |
| メモのフォルダ | `~/memos` | `"dir"` | `MEMO_DIR` | `--dir` |
| エディタ | `vi` | `"editor"` | `MEMO_EDITOR` > `VISUAL` > `EDITOR` | `--editor`（`edit` のみ） |
| 色 | 付ける | `"color"` | `NO_COLOR` | `--no-color` |

設定ファイルは `~/.config/memo/config.json`（`XDG_CONFIG_HOME` があれば、その下）です。

```json
{ "dir": "~/Documents/memos", "editor": "code --wait" }
```

`code --wait` の `--wait` は、VS Code でファイルを閉じるまでコマンドが終わらないようにするオプションです。これが無いと、`memo edit` はすぐに終わってしまい、変更を受け取れません。

### 2.6 書き込み

- メモを書き直すときは、一時ファイルに書いて `rename` で置き換えます（第15章3.4節、第15章 練習問題5）。途中で落ちても、メモが半分だけになることはありません
- 新しいメモは、すでにある同じ名前のファイルを**上書きしない**方法で作ります（3.3節）
- 書き終わった後に、一時ファイルを残しません

## 3. 作り方のヒント

### 3.1 ファイルの分け方

完成例は、次のように分けています。自分で考えてから、[solutions/src/README.md](solutions/src/README.md) と比べてください。

| ファイル | 役目 | 外のもの（process、端末）を触るか |
| --- | --- | --- |
| `bin/memo.mjs` | 入口。`main` を呼んで `process.exitCode` に入れるだけ | 触る |
| `src/cli.mjs` | 引数の解析、コマンドの実行、出力、エラーと終了コード | 触る |
| `src/store.mjs` | メモのフォルダ: 一覧、id の解決、作る・書き直す・ゴミ箱に移す | ファイルだけ |
| `src/front-matter.mjs` | ファイルの文字列 ⇔ `{ meta, body }` | 触らない（文字列だけ） |
| `src/atomic.mjs` | 壊れない書き込み | ファイルだけ |
| `src/config.mjs`・`src/confirm.mjs` | 第16章 練習問題7・6 | 引数で受け取る |
| `src/editor.mjs` | エディタを起動して待つ | 触る |

外のものを触らない部分ほど、テストが書きやすくなります。`front-matter.mjs` は文字列だけ、`store.mjs` はフォルダを引数で受け取るので一時フォルダでテストでき、`cli.mjs` は子プロセスとして起動してテストします（第16章10節）。

### 3.2 進める順番

次の6つの段階で作ります。それぞれの段階の関数の仕様（引数・戻り値・エラーの文）とヒントは、4節にあります。段階ごとに、完成例のテストで確かめてから次へ進んでください。

| 段階 | 作るもの | 仕様 | 確かめるテスト |
| --- | --- | --- | --- |
| 1 | `src/front-matter.mjs` | 4.1節 | `test/front-matter.test.mjs`（8個） |
| 2 | `src/atomic.mjs`（と、第16章の解答を `src/config.mjs`・`src/confirm.mjs` にコピー） | 4.2節 | 段階3のテストの「同時に作っても、ぶつからない」 |
| 3 | `src/store.mjs` | 4.3節 | `test/store.test.mjs`（10個） |
| 4 | `bin/memo.mjs` と `src/cli.mjs` の `new`・`list`・`--help`・`--version`。ここで `npm link` して使ってみる | 4.4節 | `test/cli.test.mjs` の `--help`・`new`・`list`・`壊れた設定ファイル`・`使い方の間違い` の7個 |
| 5 | `show`・`search`・`tag`・`rm`・`config` | 4.5節 | `test/cli.test.mjs` の `show`・`search`・`tag`・`rm`・`設定` の7個 |
| 6 | `src/editor.mjs` と `edit`、`new` からエディタを開く | 4.6節 | `test/cli.test.mjs` の `edit` の2個（全部で16個） |

### 3.3 上書きせずに作る

「ファイルが無ければ作る」を、`fs.access` で確かめてから `writeFile` すると、確かめてから書くまでの間に、別のプロセスが同じ名前で作るかもしれません（**TOCTOU**: Time Of Check to Time Of Use）。確かめると作るを、**1回の操作**で行う方法を使います。

| 方法 | 動き | 弱いところ |
| --- | --- | --- |
| `fs.writeFile(file, data, { flag: 'wx' })` | 無ければ作る。あれば `EEXIST` | 書いている途中で落ちると、半分のファイルが残る |
| 一時ファイルに書いて `fs.link(tmp, file)` | 書き終わったファイルに、2つ目の名前（**ハードリンク**）を付ける。名前があれば `EEXIST`。その後 `tmp` を消す | ハードリンクが使えないファイルシステム（一部の USB メモリなど）では使えない |

`rename` は、同じ名前のファイルがあれば**黙って上書き**するので、ここでは使えません。完成例は `link` を使い、使えないときは `wx` に切り替えています（[solutions/src/atomic.mjs](solutions/src/atomic.mjs)）。

### 3.4 エディタを起動する

- エディタの設定は `"code --wait"` のように引数を含むので、空白で分けて `spawn(コマンド, [...引数, ファイル], { stdio: 'inherit' })` で起動します。`stdio: 'inherit'` は、子プロセスに自分の端末をそのまま渡す設定です
- シェル（`exec`）を通さないでください。設定やファイル名に `;` や `$(...)` が入っていると、コマンドとして実行されます（第15章8.2節）。その代わり、空白を含むパスのエディタは使えません。完成例はこれを制限として受け入れています（`git` は、エディタをシェルで起動します。どちらを選ぶかは、便利さと安全さの取り引きです）
- 端末の `Ctrl+C` は、`memo` とエディタの**両方**に届きます（端末から一緒に起動されたプロセスは、同じ「プロセスグループ」というまとまりにいて、`Ctrl+C` はそのまとまりの全員に送られるため）。`memo` がそのまま止まると、エディタが置き去りになります。エディタを使っている間は、`memo` の側で `SIGINT` を受け流します

### 3.5 標準入力から本文を読む

`memo new タイトル` を端末で動かしたときは、エディタを開きます。`echo 本文 | memo new タイトル` のように標準入力がパイプのときは、標準入力を全部読んで本文にします。どちらかは `process.stdin.isTTY` で決めます（第16章4節）。

## 4. 段階ごとの仕様とヒント

3.2節の6つの段階のそれぞれについて、作る関数の引数・戻り値・エラーの文と、3段のヒントを書きます。完成例と同じ名前・同じ形で作ると、完成例のテストで自分のファイルを確かめられます（`MEMO_SRC` に自分の `src` フォルダの**絶対パス**を渡します）。

```sh
$ cd ~/dev/part03/project-memo-cli/solutions
$ MEMO_SRC=~/dev/memo-cli/src node --test test/front-matter.test.mjs   # 段階1
$ MEMO_SRC=~/dev/memo-cli/src node --test test/store.test.mjs          # 段階2・3
$ MEMO_BIN=~/dev/memo-cli/bin/memo.mjs node --test test/cli.test.mjs   # 段階4〜6
$ MEMO_BIN=~/dev/memo-cli/bin/memo.mjs node --test --test-name-pattern='new|list' test/cli.test.mjs   # 段階4 の分だけ
```

`--test-name-pattern='new|list'` は「名前に `new` か `list` を含むテストだけ」です（`|` は「または」。第11章10.3節）。

### 4.1 段階1: front-matter.mjs（文字列だけを扱う）

ファイルの中身（文字列）と、`{ meta, body }` を行き来する関数です。ファイルにも `process` にも触らないので、いちばん先に作ってテストします。

| 関数 | 引数 | 戻り値 | エラー |
| --- | --- | --- | --- |
| `isValidTag(tag)` | 文字列 | 使えるタグなら `true`。空、空白・`,`・`[`・`]`・`"`・`'`・`#` を含むなら `false` | なし |
| `serializeMemo({ meta, body = '', extra = [] })` | `meta` は `{ title, tags, created, updated }` | ファイルの中身の文字列（下の形） | タイトルに改行: `FrontMatterError`「`タイトルに改行は使えません`」。使えないタグ: 「`タグに使えない文字があります: "a b"`」（`JSON.stringify(タグ)`） |
| `parseMemo(text)` | ファイルの中身 | `{ meta, body, extra, hasFrontMatter }` | 閉じていない front matter: `FrontMatterError`「`front matter の終わり（---）が見つかりません`」 |

`FrontMatterError` は、`name` を `'FrontMatterError'` にした `Error` の子クラスです（第16章の `UsageError` と同じ形。`exitCode` は付けない）。

**`serializeMemo` が作る形**（`body` が空でなく、最後に改行が無ければ改行を足す。`body` が空なら空行の後に何も書かない）:

```
---
title: "牛乳を買う"          ← JSON.stringify(title)
tags: ["買い物","急ぎ"]       ← JSON.stringify(tags)
created: 2026-11-04T06:30:12.000Z
updated: 2026-11-04T06:30:12.000Z
（extra の行をそのまま）
---
（空行）
本文
```

**`parseMemo` の決まり**:

| 手順 | すること |
| --- | --- |
| 1 | 先頭の BOM（`﻿`。Windows のメモ帳などが付ける見えない印）を取り、`\r\n` を `\n` にする |
| 2 | `'---\n'` で始まらなければ、全部が本文: `{ meta: { title: '', tags: [], created: null, updated: null }, body: 全部, extra: [], hasFrontMatter: false }` |
| 3 | 4文字目から後ろで `'\n---\n'` を探す（無ければ、最後が `'\n---'` で終わっているか）。どちらも無ければ `FrontMatterError` |
| 4 | 間の行を1行ずつ見る。`名前: 値` の形で、名前が `title`・`tags`・`created`・`updated` なら `meta` に入れる。それ以外の行は、そのまま `extra` の配列に入れる |
| 5 | 閉じる `---` の後ろが本文。最初の空行を1つだけ取る |

値の読み方:

| 書き方 | 例 | 読んだ値 |
| --- | --- | --- |
| `"…"`（JSON の文字列） | `title: "a: b"` | `'a: b'`（`JSON.parse`） |
| `'…'` | `title: 'it''s'` | `"it's"`（`''` は `'` 1つ） |
| 引用符なし | `title: 手で書いた` | `'手で書いた'` |
| `[…]`（JSON の配列） | `tags: ["a","b"]` | `['a', 'b']` |
| `[…]`（引用符なし） | `tags: [a, "b"]` | `['a', 'b']`（`,` で分けて、それぞれを上の3行のように読む） |
| 次の行から `  - 値` | `tags:` の次の行に `  - 買い物` | `['買い物', …]` |

**考えなくてよいこと**: YAML の複数行の文字列（`|`・`>`）、入れ子のオブジェクト、`title` 以外の項目の型。

ヒント1（使うもの）: `JSON.stringify`・`JSON.parse`、`text.replace(/^﻿/, '')`・`replaceAll('\r\n', '\n')`、`startsWith`・`indexOf(探す文字, 始める位置)`・`slice`・`split('\n')`、正規表現の `exec` とグループ（`/^([A-Za-z_][\w-]*):(?:\s+(.*)|\s*)$/` で `名前` と `値` を取り出す。第11章10.4節）、`try`/`catch`（`JSON.parse` が失敗したら引用符なしとして読む）。

ヒント2（手順）:

1. `isValidTag` は `/^[^\s,[\]"'#]+$/u.test(tag)`（`[^…]` は「…以外の1文字」、`+` は1回以上）
2. `serializeMemo` は、配列に行を並べて `join('\n')` すると書きやすい。最初に、タイトルの改行（`/[\r\n]/.test(title)`）とタグを確かめて投げる
3. `parseMemo` は表の手順どおり。`const end = src.indexOf('\n---\n', 3);`。前から4文字目（位置 3）から探すのは、先頭の `---` の改行を「閉じる `---` の前の改行」と見間違えないため
4. 値を読む関数 `unquote(value)` を別に作る（`"` で始まれば `JSON.parse`、`'` で囲まれていれば中身、それ以外はそのまま）。`tags` は `unquote` を使って配列にする関数 `parseTagList(value)` を作る
5. ブロックのリスト（`tags:` の値が空）は、次の行が `/^\s+-\s+/` に合う間、`i` を進めながら集める（`for` の `i` を中で増やす）

ヒント3（骨組み）:

```js
export function parseMemo(text) {
  const src = text.replace(/^﻿/, '').replaceAll('\r\n', '\n');
  const meta = { title: '', tags: [], created: null, updated: null };
  if (!src.startsWith('---\n')) return { meta, body: src, extra: [], hasFrontMatter: false };

  const end = src.indexOf('\n---\n', 3);
  const endAtEof = src.endsWith('\n---') ? src.length - 4 : -1;
  const close = end !== -1 ? end : endAtEof;
  if (close === -1) throw new FrontMatterError('front matter の終わり（---）が見つかりません');

  const lines = close === 3 ? [] : src.slice(4, close).split('\n');
  let body = src.slice(close + 5);
  if (body.startsWith('\n')) body = body.slice(1);

  const extra = [];
  for (let i = 0; i < lines.length; i++) {
    const m = /^([A-Za-z_][\w-]*):(?:\s+(.*)|\s*)$/.exec(lines[i]);
    if (!m || !['title', 'tags', 'created', 'updated'].includes(m[1])) {
      /* ? */
      continue;
    }
    const key = m[1];
    const value = (m[2] ?? '').trim();
    if (key === 'tags') {
      meta.tags = value === '' ? /* ブロックのリストを集める */ : parseTagList(value);
    } else {
      meta[key] = unquote(value);
    }
  }
  return { meta, body, extra, hasFrontMatter: true };
}
```

### 4.2 段階2: atomic.mjs（壊れない書き込み、上書きしない作成）

| 関数 | すること | エラー |
| --- | --- | --- |
| `writeFileAtomic(file, data)` | 同じフォルダの一時ファイルに書いて `sync()` し、`rename` で置き換える（第15章 練習問題5と同じ）。前からあるファイルは上書きする | 失敗したら一時ファイルを消して、元のエラーを投げる |
| `createFileExclusive(file, data)` | 同じフォルダの一時ファイルに書いて `sync()` し、`fs.link(一時ファイル, file)` で名前を付け、一時ファイルを消す。`file` がもうあれば**上書きせず**、`code` が `'EEXIST'` のエラーを投げる | `EEXIST`。どの場合も一時ファイルは残さない |

| 関数 | 何をするか | 例 → 結果 |
| --- | --- | --- |
| `fs.link(元, 新しい名前)` | 元のファイルに、もう1つの名前（ハードリンク）を付ける。中身は1つで、名前が2つになる。新しい名前がもうあれば `EEXIST` で失敗する | `link('.a.tmp', 'a.md')` の後 `rm('.a.tmp')` → `a.md` だけが残る |
| `fs.rename(元, 先)` | 名前を変える。先がもうあれば**黙って上書き**する | 3.3節の表 |

一時ファイルの名前は、同時に作る人とぶつからないように、`.${名前}.${process.pid}.${乱数}.tmp` にします（`process.pid` はこのプロセスの番号）。

**考えなくてよいこと**: ハードリンクが使えないファイルシステム（完成例は `EPERM` などのとき `wx` に切り替えていますが、無くても Mac の内蔵ディスクでは困りません）。

ヒント1（使うもの）: 第15章 練習問題5の `writeFileAtomic`、上の表の `fs.link`、`fs.rm(…, { force: true })`、`try`/`finally`（成功でも失敗でも一時ファイルを消す）。

ヒント2（手順）: 「一時ファイルに書いて `sync` して閉じ、その名前を返す」関数 `writeTmp(file, data)` を作り、`writeFileAtomic` と `createFileExclusive` の両方で使います。`createFileExclusive` は `try { await fs.link(tmp, file); } finally { await fs.rm(tmp, { force: true }); }` です。`link` が `EEXIST` で失敗しても、`finally` で一時ファイルを消してから、エラーがそのまま呼んだ側に届きます。

ヒント3（骨組み）:

```js
async function writeTmp(file, data) {
  const tmp = path.join(path.dirname(file), `.${path.basename(file)}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`);
  const fh = await fs.open(tmp, 'wx');
  try {
    await fh.writeFile(data);
    await fh.sync();
  } catch (err) {
    await fh.close();
    await fs.rm(tmp, { force: true });
    throw err;
  }
  await fh.close();
  return tmp;
}

export async function createFileExclusive(file, data) {
  const tmp = await writeTmp(file, data);
  try {
    /* ? */
  } finally {
    /* ? */
  }
}
```

### 4.3 段階3: store.mjs（メモのフォルダ）

`MemoError`（`exitCode` を持つ `Error`。既定は 1）と、`idFromDate`、`MemoStore` を作ります。メモのフォルダと「今の時刻を返す関数」を `constructor` で受け取るので、テストでは一時フォルダと決まった時刻を渡せます。

| 名前 | 引数 | 戻り値 | エラー（`MemoError` の文は一字一句） |
| --- | --- | --- | --- |
| `idFromDate(d)` | `Date` | ローカル時刻の `YYYYMMDD-HHmmss`（`new Date(2026, 0, 2, 3, 4, 5)` → `'20260102-030405'`） | なし |
| `new MemoStore(dir, { now })` | フォルダ、今の時刻を返す関数（既定 `() => new Date()`） | — | — |
| `store.pathOf(id)` | id | `${dir}/${id}.md` | なし |
| `store.ids()` | — | フォルダの中の `.md` のファイルの名前から `.md` を取ったものの配列（`.` で始まるもの、ファイルでないものは除く。並べ替える）。フォルダが無ければ `[]` | `ENOENT` 以外の読めないエラーはそのまま |
| `store.read(id)` | id | `{ id, path, meta, body, extra, hasFrontMatter, text }`。`meta.title` が空なら id、`updated` が無ければファイルの更新日時（`stat.mtime.toISOString()`）、`created` が無ければ `updated` | 壊れた front matter は `FrontMatterError` のまま |
| `store.list()` | — | 全部のメモ。`meta.updated` の新しい順（同じなら id の大きい順）。読めないメモは飛ばして、`store.warnings` に `` `${id}.md を読めませんでした: ${err.message}` `` を足す | — |
| `store.resolve(input)` | 利用者が打った id | 本当にある id（下の表） | 下の表 |
| `store.create({ title, tags = [], body = '' })` | — | 作ったメモ（`read` の結果） | 100 回ぶつかったら「`新しいメモの名前を決められませんでした`」 |
| `store.update(id, updater)` | `updater` は `{ meta, body }` のコピーを受け取り、新しい `{ meta, body }`（一部だけでもよい）を返す関数 | 書き直した後のメモ（`read` の結果） | — |
| `store.remove(id)` | id | 移した先のパス | — |

`resolve` の決まり（id は、打ったものとフォルダの中のものを、どちらも `normalize('NFC')` してから比べる。Mac のファイル名は、濁点が別の文字になった NFD のことがあるため）:

| 打った文字 | 当てはまる id | 結果 |
| --- | --- | --- |
| ある id と同じ | — | その id |
| `'20261104-1630'` | `20261104-163012` の1つだけが、これで始まる | `'20261104-163012'` |
| `'20261104'` | 2つ以上がこれで始まる | `MemoError`「`"20261104" に当てはまるメモが 2 件あります: 20261104-153012, 20261104-163012`」（5件まで見せ、それより多ければ「` ほか N 件`」を付ける） |
| `'2025'`・`''`・`'../secret'` | 無い | `MemoError`「`メモが見つかりません: 2025`」 |

`create` の決まり: `meta` は `{ title, tags: 重なりを除いたもの, created: 今, updated: 今 }`（時刻は `toISOString()`）。フォルダが無ければ作る（`fs.mkdir(dir, { recursive: true })`）。id は `idFromDate(今)`、それが `EEXIST` なら `-2`、`-3`… を付けて、段階2の `createFileExclusive` で作り直す。

`update` の決まり: `meta` は「今の `meta`」に `updater` が返した `meta` を重ね、`updated` を今の時刻に、タグの重なりを除く。`body` は `updater` が返さなければ今のまま。`extra` は今のまま残す。`writeFileAtomic` で書く。

`remove` の決まり: `${dir}/.trash/${id}.md` に `rename` で移す（`.trash` が無ければ作る）。そこにもう同じ名前があれば、`${id}.${idFromDate(今)}.md` にする。

**考えなくてよいこと**: 2つのプロセスが同じメモを同時に `update` する（後に書いた方が勝つ。6節）、とても多いメモ（全部を読んでよい）。

ヒント1（使うもの）: `getFullYear()`・`getMonth()`（0 から数える）・`getDate()`・`getHours()`・`getMinutes()`・`getSeconds()`（ローカル時刻）と `String(n).padStart(2, '0')`、`fs.readdir(dir, { withFileTypes: true })` と `isFile()`（第15章3.2節）、`fs.stat`、`Promise.all`、`[...new Set(配列)]`（`Set` は重なりを持たない入れ物なので、通すと重なりが消える。`[...]` で配列に戻す）、`normalize('NFC')`（第15章6節）、`filter`・`find`・`startsWith`・`toSorted`、`structuredClone`（第11章8.2節）、`fs.access`（無ければ例外）。

ヒント2（手順）:

1. `idFromDate` と `ids()`・`pathOf()`・`read()` を作り、`list()` は `ids()` を1つずつ `read()` して `try`/`catch` で読めないものを飛ばす
2. `resolve()` は、まず完全に同じものを `find`、無ければ `startsWith` で `filter` して、数で場合分けする。**`path.join(dir, input)` で開いて確かめてはいけません**（`../secret` が通ってしまう）
3. `create()` は `for (let n = 1; n < 100; n++)` の中で `try { await createFileExclusive(…); return this.read(id); } catch (err) { if (err.code !== 'EEXIST') throw err; }`
4. `update()` は `read` → `updater(structuredClone({ meta, body }))` → 重ねる → `writeFileAtomic` → `read`

ヒント3（骨組み）:

```js
async resolve(input) {
  const want = String(input).normalize('NFC');
  const ids = await this.ids();
  const exact = ids.find((id) => id.normalize('NFC') === want);
  if (exact !== undefined) return exact;
  const hits = ids.filter((id) => /* ? */);
  if (want !== '' && hits.length === 1) return hits[0];
  if (want !== '' && hits.length > 1) {
    const shown = hits.slice(0, 5).join(', ') + (hits.length > 5 ? ` ほか ${hits.length - 5} 件` : '');
    throw new MemoError(`"${input}" に当てはまるメモが ${hits.length} 件あります: ${shown}`);
  }
  throw new MemoError(/* ? */);
}

async create({ title, tags = [], body = '' }) {
  const now = this.now();
  const meta = { title, tags: [...new Set(tags)], created: now.toISOString(), updated: now.toISOString() };
  const data = serializeMemo({ meta, body });
  await fs.mkdir(this.dir, { recursive: true });
  const base = idFromDate(now);
  for (let n = 1; n < 100; n++) {
    const id = n === 1 ? base : `${base}-${n}`;
    /* ? */
  }
  throw new MemoError('新しいメモの名前を決められませんでした');
}
```

### 4.4 段階4: bin/memo.mjs と cli.mjs（new・list・help・version）

`bin/memo.mjs` は `process.exitCode = await main(process.argv.slice(2));` だけにし、中身は `src/cli.mjs` の `main(argv)` に書きます。`main` は終了コード（数）を返します。

**引数の解析 `parseCli(argv)`** は、第16章 練習問題5の形を使います。違うところ:

- どのコマンドでも `--dir`・`--config`・`--no-color`・`-h` が使える（コマンドごとの `options` に `{ ...GLOBAL, ...そのコマンドの options }` で足す）
- 引数が無いときはエラーではなく `{ command: 'help', topic: null, noCommand: true }`（`main` が全体のヘルプを**標準エラー出力**に出して 2）
- 返す値に `flags: { dir, config, color, editor }` を入れる（`--no-color` なら `color: false`）。段階のどこかで `loadConfig({ flags })` に渡す

| コマンド | 返す値 | `UsageError` の文（`main` が `memo: ` を付けて標準エラー出力へ、終了コード 2） |
| --- | --- | --- |
| `new <タイトル...> [-t タグ]... [-m 本文] [--no-edit]` | `{ command, flags, title, tags, message, noEdit }` | `タイトルを指定してください`、タグが `isValidTag` で `false`: `` タグに使えない文字があります（空白 , [ ] " ' # は使えません）: "a,b" `` |
| `list [-t タグ] [-n 件数] [--json]` | `{ command, flags, tag, limit, json }`（`limit` は書かなければ `Infinity`） | `余分な引数があります: …`、`-n は1以上の整数にしてください: 0` |
| 知らないコマンド | — | `知らないコマンドです: frob` |
| 1つ目が `-` で始まる（`--help`・`--version` 以外） | — | `コマンドの前にオプションは書けません: --dir` |
| `parseArgs` が失敗 | — | `parseArgs` のメッセージ（英語）のまま |

`UsageError` のときは、続けて `使い方: ${そのコマンドの usage}`（コマンドが分からなければ `使い方: memo <コマンド> ...（memo --help）`）も標準エラー出力に出します。

**`main` の流れ**:

1. `process.stdout.on('error', …)` で EPIPE なら `process.exit(0)`（第16章7節）
2. `parseCli`。`UsageError` なら上のとおり出して `return 2`
3. `version` なら `package.json` の `version` を標準出力に出して 0（`import pkg from '../package.json' with { type: 'json' };`。第16章3.4節）
4. `help` なら、`topic` があればそのコマンドの使い方、無ければ全体の使い方を標準出力に出して 0（`noCommand` なら標準エラー出力に出して 2）
5. `loadConfig({ flags })` → `new MemoStore(config.dir)` → コマンドを実行して終了コードを受け取る → `store.warnings` を `memo: 警告: …` で標準エラー出力へ
6. 5 で `exitCode` を持つエラー（`MemoError`・`ConfigError`・`CancelledError`）が投げられたら `memo: ${err.message}` を出して `err.exitCode` を返す。持たないエラーは `memo: 予期しないエラーです: ${err.message}` と出して 1（`MEMO_DEBUG` があれば `err.stack` も）

**`new`**: 本文は `-m` の値。`-m` が無く、`process.stdin.isTTY` でなければ標準入力を全部読む（第16章 練習問題2 と同じ。3.5節）。`store.create` した後、標準エラー出力に `作成しました: ${memo.path}`、標準出力に id だけ。`-m` も標準入力も無く、`--no-edit` でもなければ、段階6でエディタを開く（段階4では開かなくてよい）。

**`list`**: `store.list()` → `-t` があれば `meta.tags.includes(tag)` で絞る → `slice(0, limit)`。

| 場合 | 標準出力 |
| --- | --- |
| `--json` | `JSON.stringify(配列, null, 2)`。要素は `{ id, title, tags, created, updated, path }` |
| メモがある | 1つ1行: `id（一番長い id の幅に padEnd）  YYYY-MM-DD HH:mm（updated のローカル時刻）  タイトル  #タグ1 #タグ2`（区切りは空白2つ。タグが無ければ最後の区切りも無し） |
| メモが無い | 何も出さない。標準エラー出力に `メモはありません（${dir}）`（`-t` のときは `タグ #${tag} のメモはありません`） |

色は、設定の `color` が `true` のときだけ、id を `yellow`、時刻を `dim`、タグを `cyan` にします。`styleText(形, 文字, { stream: process.stdout })` なので、パイプでは付きません（第16章5.2節）。

例:

```sh
$ memo list
20261104-153012  2026-11-04 15:30  牛乳を買う  #買い物 #急ぎ
20261104-090000  2026-11-04 09:00  会議のメモ
```

ヒント1（使うもの）: 第16章 練習問題5の `parseCli`、練習問題2の標準入力の読み方、練習問題7の `loadConfig`、本文5.2節の `styleText`、`padEnd(幅)`（右を空白で埋める）、`Math.max(...配列)`、`new Date(iso)` と `getFullYear()` など（段階3の `idFromDate` と同じ）、`JSON.stringify(値, null, 2)`。

ヒント2（手順）: コマンドの実行は、`const run = { async new(args, ctx) { … return 0; }, async list(args, ctx) { … }, … };` のようにオブジェクトにまとめ、`main` から `await run[args.command](args, { store, config, loaded, paint })` で呼ぶと、コマンドを足すたびに `main` を変えずに済みます。`paint(形, 文字)` は「色が有効なら `styleText`、無効なら文字のまま」を返す小さな関数にします。`list` の1行は、`[id, 時刻, タイトル, ...(タグがあれば [タグ])].join('  ')` で作れます。

ヒント3（骨組み）:

```js
export async function main(argv) {
  process.stdout.on('error', (err) => {
    if (err.code === 'EPIPE') process.exit(0);
    throw err;
  });
  let args;
  try {
    args = parseCli(argv);
  } catch (err) {
    if (!(err instanceof UsageError)) throw err;
    console.error(`memo: ${err.message}`);
    console.error(/* 使い方の1行 */);
    return 2;
  }
  if (args.command === 'version') { /* ? */ }
  if (args.command === 'help') { /* ? */ }

  try {
    const loaded = loadConfig({ flags: args.flags });
    for (const w of loaded.warnings) console.error(`memo: 警告: ${w}`);
    const store = new MemoStore(loaded.config.dir);
    const paint = (format, s) => (loaded.config.color ? styleText(format, s, { stream: process.stdout }) : s);
    const code = await run[args.command](args, { store, config: loaded.config, loaded, paint });
    for (const w of store.warnings) console.error(`memo: 警告: ${w}`);
    return code;
  } catch (err) {
    if (typeof err.exitCode === 'number') {
      /* ? */
    }
    /* 予期しないエラー */
  }
}
```

### 4.5 段階5: show・search・tag・rm・config

| コマンド | すること | 標準出力 | 終了コード |
| --- | --- | --- | --- |
| `show <id>` | `resolve` して、ファイルを**解析せずに**そのまま出す（壊れたファイルでも見られるように） | ファイルの中身 | 0。見つからない・区別できないは `MemoError` で 1 |
| `search <文字列...>` | 位置引数を空白でつないだ文字列（空なら `UsageError`「`探す文字列を指定してください`」）を、タイトル・タグ・本文の各行から探す。どちらも `normalize('NFC').toLowerCase()` してから `includes`（**正規表現にしない**） | 当てはまったメモの `list` と同じ1行と、本文の当てはまった行を `    行番号: 内容`（行番号は 1 から。`dim`） | 1つでもあれば 0。無ければ標準エラー出力に `見つかりませんでした: 文字列` で 1 |
| `tag <id> [--add タグ]... [--remove タグ]...` | `--remove` を除いてから `--add` を最後に足す（`update` が重なりを除く）。付いていないタグを `--remove` したら `memo: 警告: タグ #x は付いていません` | 今のタグを1行に1つ | 0。`--add` のタグが正しくなければ `UsageError` で 2 |
| `rm <id>... [-y]` | すべて `resolve` し（同じものは1回）、`-y` が無ければ、移すメモの `  id  タイトル` を標準エラー出力に出して `confirm` で聞く（第16章 練習問題6）。`false` なら `やめました` で 0 | なし。移すたびに標準エラー出力に `ゴミ箱に移しました: 移した先` | 0。端末でなく `-y` も無ければ `NotInteractiveError` で 2。Ctrl+C は 130 |
| `config` | `loadConfig` の結果を見せる | `設定ファイル: パス`（無ければ後ろに `（無い）`）、続けて `dir = …  (env)` のように3行 | 0 |

`show`・`edit`・`tag` の id が1つでなければ `UsageError`「`id を1つ指定してください`」、`rm` に id が無ければ「`移すメモの id を指定してください`」です。`search --json` は `list --json` の要素に `matches: [{ line, text }]` を足したものです。

ヒント1（使うもの）: `fs.readFile`、`process.stdout.write`（改行を足さずに出す）、`split('\n')`・`map((text, i) => ({ line: i + 1, text }))`・`filter`・`some`、`confirm`（第16章 練習問題6）。

ヒント2（手順）: `search` は、メモごとに「本文の当てはまった行の配列」を作り、それが空でないか、タイトルかタグが当てはまれば結果に入れます。`has(s)` という「`s` が探す文字を含むか」の小さな関数を1つ作り、タイトル・タグ（`tags.some(has)`）・本文の行に使い回すと短くなります。

ヒント3（骨組み）:

```js
async search(args, { store, paint }) {
  const q = args.query.normalize('NFC').toLowerCase();
  const has = (s) => /* ? */;
  const results = [];
  for (const memo of await store.list()) {
    const lines = memo.body.split('\n').map((text, i) => ({ line: i + 1, text })).filter(({ text }) => has(text));
    if (/* タイトル・タグ・本文のどれかに当てはまる */) results.push({ memo, lines });
  }
  /* 出力（--json か、1行と本文の行） */
  if (results.length === 0) console.error(`見つかりませんでした: ${args.query}`);
  return results.length > 0 ? 0 : 1;
},
```

### 4.6 段階6: editor.mjs と edit（エディタを開く）

| 関数 | 引数 | 戻り値 | エラー（`MemoError`） |
| --- | --- | --- | --- |
| `openEditor(editor, file)` | `editor` は `'vim'` や `'code --wait'`、`file` は開くファイル | エディタが終了コード 0 で終わったら成功する Promise | エディタが無い（`spawn` の `'error'` で `err.code` が `'ENOENT'`）: `エディタが見つかりません: vim（MEMO_EDITOR か EDITOR で設定してください）`。0 以外で終わった: `エディタが終了コード 1 で終わりました。メモは変えていません` |

| 書き方 | 何をするか |
| --- | --- |
| `spawn(コマンド, 引数の配列, { stdio: 'inherit' })` | 別のプログラムを、シェルを通さずに起動する（第15章8.2節）。`stdio: 'inherit'` は、自分の端末（キーボードと画面）を子にそのまま渡す。エディタが画面を使えるようになる |
| `child.on('exit', (code, signal) => …)` | 子が終わったときに、終了コード（シグナルで止まったなら `null` と、シグナルの名前）を受け取る |
| `child.on('error', (err) => …)` | 起動できなかったとき（コマンドが無いなど） |
| `process.on('SIGINT', 関数)`・`process.off('SIGINT', 関数)` | Ctrl+C を受け取る関数を付ける・外す（3.4節。エディタを使っている間だけ、何もしない関数を付けて受け流す） |

**`edit <id> [--editor コマンド]`**: `resolve` → 開く前の中身を読む → `openEditor(config.editor, ファイル)` → 開いた後の中身を読む。変わっていれば `store.update(id, (m) => m)`（中身はそのままで `updated` だけ進む）をして `更新しました: id`、変わっていなければ `変更はありませんでした`（どちらも標準エラー出力）。エディタで front matter を壊したとき（`FrontMatterError`）は、`memo: 警告: …` を出して、ファイルは書いたままにする。

**`new` からエディタ**: 段階4の `new` で、`-m` も標準入力も無く、`--no-edit` でもなければ、作った後に同じように開きます。

ヒント1（使うもの）: 上の表、`editor.trim().split(/\s+/)`（空白で分ける。`\s+` は空白が1つ以上）、`new Promise((resolve, reject) => …)`（第12章3.3節）。

ヒント2（手順）: `const [cmd, ...args] = editor.trim().split(/\s+/);` で、コマンドと引数に分けます。`spawn(cmd, [...args, file], { stdio: 'inherit' })` で起動し、`new Promise` の中で `'exit'`・`'error'` を待ちます。どちらで終わっても、付けた `SIGINT` の関数を `process.off` で外します。

ヒント3（骨組み）:

```js
export function openEditor(editor, file) {
  const [cmd, ...args] = editor.trim().split(/\s+/);
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, [...args, file], { stdio: 'inherit' });
    const ignore = () => {};
    process.on('SIGINT', ignore);
    const done = () => process.off('SIGINT', ignore);
    child.on('error', (err) => {
      done();
      reject(/* ENOENT なら「エディタが見つかりません」の MemoError、それ以外は err */);
    });
    child.on('exit', (code, signal) => {
      done();
      if (code === 0) resolve();
      else reject(new MemoError(`エディタが終了コード ${code ?? signal} で終わりました。メモは変えていません`));
    });
  });
}
```

## 5. 確かめる

完成例のテスト [solutions/test/cli.test.mjs](solutions/test/cli.test.mjs) は、`memo` を子プロセスとして起動して確かめるので、**自分の `memo` にも使えます**。環境変数 `MEMO_BIN` に、自分の `bin/memo.mjs` を渡します。

```sh
$ cd ~/dev/part03/project-memo-cli/solutions
$ MEMO_BIN=~/dev/memo-cli/bin/memo.mjs node --test test/cli.test.mjs
✔ --help は stdout と 0。コマンドが無ければ stderr と 2。--version (175ms)
✔ new: stdout には id だけ。~/memos に front matter 付きの Markdown ができる (60ms)
...
ℹ tests 16
ℹ pass 16
ℹ fail 0
```

テストは、一時フォルダを `HOME` にして動かすので、本物の `~/memos` や `~/.config/memo` には触りません。エディタの代わりに [solutions/test/fake-editor.mjs](solutions/test/fake-editor.mjs)（ファイルの最後に1行足すだけ）を使います。

テストは「外から見える動き」だけを確かめます。テストに無いこと（手で書いた front matter、知らない項目を残す、同時に作っても上書きしない、など）は、自分でテストを書いて確かめてください。完成例の [solutions/test/front-matter.test.mjs](solutions/test/front-matter.test.mjs) と [solutions/test/store.test.mjs](solutions/test/store.test.mjs) が参考になります。

### 評価の目安（自分で確かめる）

- [ ] `MEMO_BIN=... node --test test/cli.test.mjs` がすべて通る
- [ ] `npm link` した `memo` を、ふだんのメモに数日使ってみて、困ったところを直した
- [ ] `memo list | head -1`、`memo list > list.txt`、`memo search x; echo $?` が、本文どおりに動く
- [ ] 端末で `memo rm` して、`y`・`n`・`Ctrl+C` を試した。`echo y | memo rm <id>` が断られる
- [ ] VS Code（`code --wait`）と、`vi` の両方で `memo edit` を試した
- [ ] 手で作った `.md` ファイルや、Obsidian などほかのツールで書いた front matter を置いても、`memo list` が落ちない
- [ ] `memo show ../xxx` のように、フォルダの外を指そうとしても読めない
- [ ] `src/` の中で、`process.stdout`・`process.exit` を使っている場所が、決まったファイルだけになっている
- [ ] `README.md` に、使い方・設定・終了コードを書いた
- [ ] Git にコミットし、`bin/memo.mjs` の実行の許可（`100755`）もコミットされている

## 6. 発展

- `memo list` で、端末の幅（`process.stdout.columns`）に合わせてタイトルを切り詰める。日本語は1文字で2マス使うことに注意（`Intl.Segmenter` と、文字の幅）
- `memo export --html <フォルダ>` で、メモを HTML のページにする（第4部で、自分で作ったサーバから配信できます）
- `memo search` に `--regex` を足す。そのときは、第13章の ReDoS（正規表現で止まる問題）をどう防ぐかも考える
- メモのフォルダを Git のリポジトリにして、`memo sync` で `git add`・`commit`・`push` する（`execFile` で `git` を動かす）
- zsh の補完（`memo sh<Tab>` で `show`）を作る
- 同じメモを2つの `memo tag` で同時に書き直すと、片方の変更が消えます（後から書いた方が勝つ）。これを防ぐ方法を考える（ロックファイル。本格的には、第6部のデータベースで扱います）

---

前の章: [第16章 CLI ツールを作る](../ch16-cli/README.md) ／ 第3部の目次: [../README.md](../README.md)
