# 第2章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終え、Homebrew と mise と Node.js が使える状態になってから取り組んでください。どの問題も、本文と第1章で打ったコマンドと書き方だけで解けます。

| 段階 | 問題 | ねらい |
| --- | --- | --- |
| 基本 | 1〜5 | 本文の「手を動かす」で打ったコマンドやファイルを、少し変えて自分で書く |
| 応用 | 6〜9 | 本文で学んだことを組み合わせて、フォルダごとの設定や、自分用のファイルを作る |
| 発展 | 10〜11 | 長めのスクリプトや、本文の説明を深く読まないと解けないもの。できなくても、次の章に進んでかまいません |

| 問題 | テーマ | 書くもの | 本文の節 |
| --- | --- | --- | --- |
| 1 | 自分の Mac を調べるスクリプト | `my-mac.sh` | 2, 3.4, 7.1 |
| 2 | Homebrew の中身を数える | 1行のコマンド | 4.2 |
| 3 | シンボリックリンクで版を切り替える | `ln -s` のコマンド | 4.3 |
| 4 | バージョン番号と LTS を読む | （答えを書く） | 5.2, 5.3 |
| 5 | Node.js で自分の環境を表示する | `me.mjs` | 7.1, 7.2 |
| 6 | mise でフォルダごとに Node.js を切り替える | `mise use` のコマンド | 6.2〜6.5 |
| 7 | どの node が動くかを PATH から予想する | （答えを書く） | 4.4, 6.4, 6.7 |
| 8 | 自分用の Brewfile を作る | `Brewfile` | 4.5 |
| 9 | `mise.toml` を手で書いて共有する | `mise.toml` | 6.3, 6.5 |
| 10 | （発展）開発環境の診断スクリプトを作る | `env-check.sh` | 2, 3, 6, 7 と第1章9節 |
| 11 | （発展）フックが働かない場面を確かめる | `mise exec` のコマンド | 6.4 |

模範解答は [../solutions/README.md](../solutions/README.md) にあります。バージョン番号やパッケージの数は、自分の Mac とその時点の最新版によって変わります。

この問題のコマンドは、ことわりが無ければ `~/dev/ch02` で打ちます。自分で書くファイルも `~/dev/ch02` に置きます。

---

## 基本

### 問題1 自分の Mac を調べるスクリプト

**目的**: CPU の種類・macOS の版・シェルなど、自分の Mac の情報をまとめて表示するスクリプトを書きます。困ったときに、まず環境を確かめる習慣をつけます。

**作るもの**: `~/dev/ch02/my-mac.sh`

本文2〜3節と7.1節のコマンドの結果を、まとめて表示するスクリプト `my-mac.sh` を書いてください。

```sh
$ bash my-mac.sh
CPU: arm64
Rosetta: 0
brew: /opt/homebrew/bin/brew
CLT: /Library/Developer/CommandLineTools
node: v24.11.0
```

- それぞれの値は、コマンド置換 `$( )`（第1章5.3節）で作ります。`node` の行は `node -p` か `node -v` を使います。
- 書けたら結果を1行ずつ見て、自分の Mac が「Apple Silicon で、ネイティブで動いていて、Apple Silicon 用の Homebrew が入っている」と言えるかを答えてください。言えないときは、本文のどの節の対処をすればよいかも答えてください。

ヒント1（使うもの）: 本文2節の `uname -m`・`sysctl -n sysctl.proc_translated`、3.4節の `xcode-select -p`、4節の `which brew`、7.1節の `node -v`。第1章5.3節のコマンド置換 `$( )`。

ヒント2（手順）:
1. 本文で打った5つのコマンドを、1つずつターミナルで打って、結果を確かめる
2. それぞれを `echo "名前: $(コマンド)"` の形にして、ファイルに1行ずつ書く
3. 調べられないコマンド（Intel の Mac の `sysctl` など）があってもエラーの文で崩れないよう、`2> /dev/null` を付けておく（第1章5.2節）

ヒント3（骨組み）:

```bash
#!/usr/bin/env bash
echo "CPU: $(uname -m)"
echo "Rosetta: $(? 2> /dev/null)"
echo "brew: $(? 2> /dev/null)"
echo "CLT: $(? 2> /dev/null)"
echo "node: $(? 2> /dev/null)"
```

### 問題2 Homebrew の中身を数える

**目的**: Homebrew が何を入れたかを、コマンドの出力から数えられるようにします。

**作るもの**: 1行のコマンド（と、問いの答え）

1. `brew list` と `brew leaves` の数を、1行のコマンドで次の形に表示してください（数は人によって違います）。

   ```
   入っているもの: 45 / 自分で入れたもの: 8
   ```


2. `brew deps --tree git` で git が使っているパッケージを表示し、その中の1つについて `brew uses --installed パッケージ名` を打って、git のほかに使っているものがあるかを調べてください。

ヒント1（使うもの）: 本文4.2節の `brew list`・`brew leaves`・`brew deps --tree`・`brew uses --installed`、第1章6.2節の `wc -l` と `tr -d ' '`、5.3節のコマンド置換。

ヒント2（手順）: まず `brew list | wc -l | tr -d ' '` だけを打って、数だけが出ることを確かめます。次に `brew leaves` でも同じように確かめ、最後に2つを `echo "…"` の中に `$( )` で埋め込みます。

ヒント3（骨組み）:

```sh
$ echo "入っているもの: $(brew list | ?) / 自分で入れたもの: $(brew leaves | ?)"
```

### 問題3 シンボリックリンクで版を切り替える

**目的**: 「リンクの指す先を変えるだけで版が切り替わる」仕組みを、`ln -s` で自分で再現します。Homebrew や mise が版を切り替える仕組みが分かります。

**作るもの**: 練習用のフォルダとシンボリックリンク（打ったコマンドのメモ）

Homebrew が「リンクの指す先を変えるだけで、版を切り替える」ことを、自分で再現します。

1. `~/dev/ch02/versions` というフォルダを作り、その中に `v1.txt`（中身は `版1`）と `v2.txt`（中身は `版2`）を作ってください。
2. `~/dev/ch02/current.txt` を、`v1.txt` を指すシンボリックリンクにしてください。`cat current.txt` で `版1`、`readlink current.txt` で指す先が表示されることを確かめます。
3. `current.txt` を、`v2.txt` を指すように変えてください（リンクを消してから作り直します）。`v1.txt` が残っていることも確かめます。
4. `ls -l /opt/homebrew/bin/mise` と `readlink /opt/homebrew/bin/mise` を打ち、mise の実体がどこにあるかを答えてください。Homebrew が実体を版ごとのフォルダに置き、`/opt/homebrew/bin` にはリンクだけを置く理由を、本文4.3節から2つ挙げてください。

ヒント1（使うもの）: 本文4.3節の `ln -s 実体 リンク`・`readlink`・`ls -l`（`->` で指す先が出る）、第1章3.5節の `rm`、5.2節の `echo 文 > ファイル`。

ヒント2（手順）:
1. `mkdir -p` でフォルダを作り、`echo "版1" > …/v1.txt` のように2つのファイルを作る
2. `ln -s` は「実体が先、リンクが後」。実体は `~/dev/ch02/versions/v1.txt` のように、どこから見ても同じ絶対パスで書く
3. 切り替えは「`rm current.txt`（リンクだけが消え、実体は残る）→ もう一度 `ln -s`」

ヒント3（骨組み）:

```sh
$ cd ~/dev/ch02
$ ln -s ~/dev/ch02/versions/?.txt current.txt
$ cat current.txt
$ rm ?
$ ln -s ~/dev/ch02/versions/?.txt current.txt
```

### 問題4 バージョン番号と LTS を読む

**目的**: バージョン番号（メジャー・マイナー・パッチ）と LTS の意味を読み取れるようにします。第3部 第14章の semver の準備です。

**作るもの**: 問いの答え

1. 次のように版が上がったとき、それぞれ「メジャー・マイナー・パッチ」のどれが上がりましたか。今まで動いていたプログラムが動かなくなる心配があるのはどれですか。

   | 前 | 後 |
   | --- | --- |
   | `v24.10.0` | `v24.11.0` |
   | `v24.11.0` | `v24.11.1` |
   | `v24.11.1` | `v26.0.0` |

2. 次の版のうち、本番のサーバで使ってよいものはどれですか。理由も書いてください（状態は、ある時点の例です）。

   | 版 | 状態 |
   | --- | --- |
   | Node.js 20 | End-of-Life |
   | Node.js 22 | Maintenance LTS |
   | Node.js 24 | Active LTS |
   | Node.js 25 | Current |

3. 公式のリリース一覧（本文5.2節のリンク）で、今の Active LTS の版とコードネームを調べ、`node -p "process.release.lts"` の結果と比べてください。

ヒント1（使うもの）: 本文5.2節の「メジャー・マイナー・パッチ」の表、5.3節の LTS の表（Current・Active LTS・Maintenance LTS・End-of-Life）。

ヒント2（手順）: 1 は、点で区切った3つの数のうち、どこが変わったかを見ます。2 は、それぞれの状態が「直してもらえる（安全の修正が出る）か」を表で確かめます。

### 問題5 Node.js で自分の環境を表示する

**目的**: Node.js のプログラムで、自分の環境（版・CPU・OS など）を表示します。`node` でファイルを動かす最初の練習です。

**作るもの**: `~/dev/ch02/me.mjs`

本文7.2節の `hello.mjs` を広げて、`me.mjs` を書いてください。

```sh
$ node me.mjs
OS: darwin / CPU: arm64
Node.js: v24.11.0
LTS: Krypton
$ cd my-app && node ../me.mjs        # 本文6.3節の、Node.js 22 のフォルダ
OS: darwin / CPU: arm64
Node.js: v22.x.x
LTS: Jod
```

要件:

- 1行目・2行目は、本文7.1節の表の `process` の値を、テンプレート文字列で埋め込む。
- 3行目は、LTS なら `LTS: コードネーム`、LTS でなければ `LTS ではありません` と表示する。`process.release.lts` は LTS でなければ `undefined` になるので、`if (process.release.lts === undefined) { … } else { … }` で分けます。
- 環境変数 `SHOW_PATH` があるとき（`SHOW_PATH=1 node me.mjs`）だけ、4行目に `場所: （process.execPath の値）` も表示する。

ヒント1（使うもの）: 本文7.1節の `process` の表（`process.platform`・`process.arch`・`process.version`・`process.release.lts`・`process.execPath`・`process.env`）、7.2節の `hello.mjs` のテンプレート文字列 `` `…${値}…` ``。

ヒント2（手順）:
1. `hello.mjs` をコピーして `me.mjs` にする
2. 1・2行目は、テンプレート文字列に値を2つ・1つ埋め込む
3. 3行目は `if (process.release.lts === undefined) { … } else { … }`
4. 4行目は `if (process.env.SHOW_PATH !== undefined) { … }`

ヒント3（骨組み）:

```js
console.log(`OS: ${?} / CPU: ${?}`);
console.log(`Node.js: ${?}`);
if (process.release.lts === undefined) {
  console.log('LTS ではありません');
} else {
  console.log(`LTS: ${?}`);
}
if (process.env.SHOW_PATH !== undefined) {
  console.log(`場所: ${?}`);
}
```

---

## 応用

### 問題6 mise でフォルダごとに Node.js を切り替える

**目的**: mise で、フォルダごとに使う Node.js の版を変えます。プロジェクトごとに版をそろえる、後の部すべての前提です。

**作るもの**: 2つのフォルダと、それぞれの `mise.toml`（`mise use` で作る）

1. 次の2つのフォルダを作り、それぞれで別の版の Node.js を使うように設定してください。

   | フォルダ | Node.js |
   | --- | --- |
   | `~/dev/ch02/mise-practice/old-app` | 22 |
   | `~/dev/ch02/mise-practice/new-app` | 今の LTS |

2. それぞれのフォルダで `node -v`、`which node`、`mise current node` を打ち、結果を表にまとめてください。それぞれのフォルダにできたファイルの中身も `cat` で確かめます。
3. `old-app/src/deep` というフォルダを作って移動したとき、どちらの版が使われるかを**予想してから**確かめてください。理由も書いてください（ヒント: 本文6.4節の「親のフォルダへ向かって探す」）。
4. `~/dev/ch02/mise-practice` に移動したときは、どの版が使われますか。予想してから確かめてください。

ヒント1（使うもの）: 本文6.3節の `mise use node@22`・`node@lts`、6.4節の「上のフォルダへさかのぼって `mise.toml` を探す」、6.5節の `mise current`、第1章の `which`・`cat`。

ヒント2（手順）:
1. `mkdir -p` で2つのフォルダを作る（1回の `mkdir` に2つ並べて書ける）
2. それぞれのフォルダに `cd` してから `mise use node@…`。そのフォルダに `mise.toml` ができる
3. 3・4 は、「今いるフォルダから上へたどって、最初に見つかった `mise.toml`」を探す。`mise-practice` 自身には無いので、さらに上（無ければ全体の設定）になる

ヒント3（骨組み）:

```sh
$ mkdir -p ~/dev/ch02/mise-practice/old-app ~/dev/ch02/mise-practice/new-app
$ cd ~/dev/ch02/mise-practice/old-app && mise use node@?
$ cd ~/dev/ch02/mise-practice/new-app && mise use node@?
$ node -v; which node; mise current node; cat mise.toml
```

### 問題7 どの node が動くかを PATH から予想する

**目的**: PATH の並びから、どの `node` が動くかを予想できるようにします。「入れたはずの版が動かない」を自分で調べられるようになります。

**作るもの**: 問いの答え（予想と理由）

ある人の Mac で、次の結果になりました。

```sh
$ echo $PATH | tr ':' '\n'
/opt/homebrew/bin
/Users/alice/.local/share/mise/installs/node/24.11.0/bin
/usr/local/bin
/usr/bin
/bin
$ which -a node
/opt/homebrew/bin/node
/Users/alice/.local/share/mise/installs/node/24.11.0/bin/node
/usr/local/bin/node
```

1. この人が `node -v` と打つと、どの node が動きますか。理由も書いてください。
2. 3つの node は、それぞれ何で入れたものだと考えられますか（本文6.7節の表）。
3. この人が「mise の node だけを使う」ようにするには、どうすればよいですか。

ヒント1（使うもの）: 本文4.4節（`which -a` と、PATH の前にあるものが使われること）、6.7節の「Node.js の入れ方と場所」の表、第1章10.2節。

ヒント2（手順）: `which -a` は、PATH の順に見つかったものをすべて表示します。1つ目が実際に動くものです。3 は「PATH から外す」か「その入れ方で入れたものを消す（`brew uninstall node` など）」のどちらかを考えます。

### 問題8 自分用の Brewfile を作る

**目的**: 入れたアプリを Brewfile に書き出し、新しい Mac でも同じものを入れ直せるようにします。成果物の dotfiles に入れます。

**作るもの**: `~/dev/ch02/Brewfile`

本文4.5節で `~/dev/ch02/Brewfile` を作りました（無ければ、同じコマンドで作ります）。

1. エディタで開き（`open -e Brewfile`、または VS Code が入っていれば `code Brewfile`）、**新しい Mac に本当に要るものだけ**が残るように直してください。迷ったものは、残す理由か消す理由を、その行の後ろに `#` のコメントで書きます。
2. この教材で使う `git`・`gh`・`mise`・`visual-studio-code`・`google-chrome` が入っていなければ、行を足してください（書き方は [samples/Brewfile.sample](../samples/Brewfile.sample)）。
3. `brew bundle check --file=Brewfile` で、Brewfile のものがすべて入っていることを確かめてください。足りないと言われたら `brew bundle --file=Brewfile` で入れます。
4. Brewfile に `brew "node"` の行があったら、消すべきですか。理由も書いてください。

この Brewfile は、第1部の成果物（dotfiles）で使います。

ヒント1（使うもの）: 本文4.5節の `brew bundle dump`・`brew bundle check`・`brew bundle`、[samples/Brewfile.sample](../samples/Brewfile.sample) の書き方（`brew "名前"`・`cask "名前"`）、6.7節（node をどこから入れるか）。

ヒント2（手順）:
1. `open -e Brewfile` で開き、行ごとに「新しい Mac でもすぐ要るか」を考える。迷ったら `#` を付けて残す
2. 足りないものは、`brew "git"`・`cask "visual-studio-code"` のように1行ずつ書く（コマンドの道具は `brew`、アプリは `cask`）
3. `brew bundle check --file=Brewfile` で確かめる
4. 4 は、本文6.7節で「Node.js は何で入れると決めたか」を読み直す

### 問題9 `mise.toml` を手で書いて共有する

**目的**: `mise.toml` を手で書いて、ほかの人と同じ版の Node.js を使えるようにします。

**作るもの**: `~/dev/ch02/share-app/mise.toml`

ほかの人に渡すプロジェクト `~/dev/ch02/share-app` を作ります。今度は `mise use` を使わずに、`mise.toml` を自分で書きます。

1. `~/dev/ch02/share-app/mise.toml` を、ヒアドキュメント（第1章5.3節）で次の内容にしてください。Node.js は 22 系、このフォルダの中でだけ環境変数 `PORT` を `4000` にします（書き方は [samples/mise.toml.sample](../samples/mise.toml.sample)）。
2. `share-app` に移動したとき、mise が何と言うかを確かめてください。必要なコマンドを打って、`node -v` が 22 系、`echo $PORT` が `4000` になるようにします。
3. `share-app` の中で `node ../hello.mjs` を動かし、22 系で動いたことを確かめてください。`share-app` を出ると `PORT` が消えることも確かめます。
4. このフォルダを Git（第3章）でほかの人に渡すとき、受け取った人は、どのコマンドを順に打てばよいですか。最初に一度だけ確かめを求められるのはなぜですか。

ヒント1（使うもの）: 本文6.3節の `mise.toml` の形（`[tools]`）、[samples/mise.toml.sample](../samples/mise.toml.sample) の `[env]`、6.5節の `mise trust`・`mise install`、第1章5.3節のヒアドキュメント `cat > ファイル <<'EOF'`。

ヒント2（手順）:
1. `mkdir -p ~/dev/ch02/share-app` の後、ヒアドキュメントで `[tools]` と `[env]` の2つの区切りを書く。値は `"22"`・`"4000"` のように `"` で囲む
2. `cd ~/dev/ch02/share-app` すると、mise が「信頼していないファイル」と言う。中身を `cat` で確かめてから `mise trust`、版が無ければ `mise install`
3. `node -v` と `echo $PORT` で確かめ、`cd ..` してからもう一度 `echo $PORT`

ヒント3（骨組み）:

```sh
$ cat > ~/dev/ch02/share-app/mise.toml <<'EOF'
[tools]
node = "?"

[env]
PORT = "?"
EOF
```

---

## 発展

### 問題10 開発環境の診断スクリプトを作る

**目的**: 開発の道具がそろっているかを1項目ずつ確かめ、`[OK]`・`[NG]` を出すスクリプトを書きます。後の章の確認スクリプトと同じ形です。

**作るもの**: `~/dev/ch02/env-check.sh`

新しい Mac を整えた後や、何かがおかしいときに動かす `env-check.sh` を書いてください。次の項目を順に確かめ、1項目ずつ `[OK]` か `[NG]` を表示します。

| # | 確かめること | 調べ方 |
| --- | --- | --- |
| 1 | CPU が `arm64` | `uname -m` の結果が `arm64` |
| 2 | Rosetta で動いていない | `sysctl -n sysctl.proc_translated` の結果が `0` |
| 3 | `brew` が `/opt/homebrew/bin/brew` にある | `which brew` の結果 |
| 4 | `mise` がある | `which mise` の結果が空でない |
| 5 | `node` が mise で入れたもの | `which node` の結果に `/mise/` が含まれる |
| 6 | `node` が LTS | `node -p "process.release.lts"` の結果が `undefined` ではない |

```sh
$ bash env-check.sh
[OK] CPU が arm64
[OK] Rosetta で動いていない
[OK] brew が /opt/homebrew/bin/brew にある
[OK] mise がある
[OK] node が mise で入れたもの
[OK] node が LTS（Krypton）
すべて OK です
$ echo $?
0
```

要件:

- 1つでも NG があれば、最後に「NG があります」と表示し、終了ステータスを `1` にする。すべて OK なら「すべて OK です」と表示し、`0` にする。
- ある項目が NG でも、残りの項目は確かめ続ける（だから `set -e` は使いません）。
- `node` や `mise` が入っていなくても、途中でエラーで止まらない（その項目が NG になる）。

使ってよい書き方（すべて第1章で学んだものです）: コマンド置換 `$( )`（5.3節）、`if [[ ... ]]; then ... else ... fi` と `==`・`!=`・`-z`（9.3節）、`| grep 文字`（6.2節。何も見つからなければ結果は空）、`2> /dev/null`（5.2節）、`exit 数`（9.3節）。

確かめ方: `PATH=/usr/bin:/bin bash env-check.sh; echo $?` と、PATH を狭くして動かすと、brew・mise・node が見つからない場面を作れます（2〜6 が NG で、終了ステータスは 1。`sysctl` は `/usr/sbin` にあるので、2 も NG になります）。

ヒント1（使うもの）: 第1章9.3節の `if [[ … ]]; then … else … fi` と `==`・`!=`・`-z`、5.3節のコマンド置換、5.2節の `2> /dev/null`、6.2節の `grep`、7節の `exit`。調べるコマンドは、問題1の `my-mac.sh` と同じです。

ヒント2（手順）:
1. 最初に `result=0`
2. 1項目ごとに「値を変数に入れる（`2> /dev/null` 付き）→ `if [[ … ]]` で比べる → `[OK] …` か `[NG] …`。NG なら `result=1`」
3. 5 は、`which node` の結果を `grep /mise/` に通し、何か残れば（`-z` でなければ）OK
4. 6 は、`node -p "process.release.lts"` の結果が空なら `undefined` に置き換えてから、`!= "undefined"` で比べる（node が無いときも NG にするため）
5. 最後に `result` を見て「すべて OK です」か「NG があります」を出し、`exit "$result"`

ヒント3（骨組み）:

```bash
#!/usr/bin/env bash
result=0

arch=$(uname -m)
if [[ "$arch" == "?" ]]; then
  echo "[OK] CPU が arm64"
else
  echo "[NG] CPU が arm64 ではありません（$arch）"
  result=1
fi

# … 2〜6 も同じ形 …

if [[ "$result" == "0" ]]; then
  echo "すべて OK です"
else
  echo "NG があります"
fi
exit "$result"
```

### 問題11 フックが働かない場面を確かめる

**目的**: mise のフックが働く場面と働かない場面を比べ、「版が切り替わらない」ときの理由を説明できるようにします。

**作るもの**: 3つの結果と、その理由の説明

`~/dev/ch02/mise-practice/old-app` で、次の3つを実行し、結果を比べてください。それぞれの結果になる理由を、本文6.4節の言葉で説明してください。

```sh
$ node -v
$ zsh -c 'cd ../new-app && node -v'
$ zsh -ic 'cd ../new-app && node -v'
```

最後に、`old-app` の中から、`new-app` の設定の Node.js で `node -v` を確実に実行するコマンドを1行で書いてください（ヒント: `cd` と `mise exec` を `&&` でつなぐ。第1章7.2節の `( )` を使うと、元のフォルダから動きません）。

ヒント1（使うもの）: 本文6.4節（mise のフックは、対話シェルでプロンプトを出すたびに PATH を書き換える）、6.5節の `mise exec`、第1章7.2節の `( )` と `&&`、`zsh -c`（1行だけ動かす）と `-i`（対話シェルとして動かす）。

ヒント2（手順）: 3つのコマンドそれぞれで「フックが動くか（対話シェルか）」「プロンプトが出るか」を考えます。最後の1行は、`( )` の中で `cd` してから、`mise exec -- node -v` で「その場所の設定で」node を動かします。

ヒント3（骨組み）:

```sh
$ (cd ../new-app && mise exec -- ?)
```
