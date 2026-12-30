# 第16章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part03/ch16-cli/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part03/ch16-cli/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | あいさつする CLI を parseArgs で作る | [greet-cli.mjs](greet-cli.mjs)、[greet-cli.test.mjs](greet-cli.test.mjs) | 3.2, 5.1, 6.1 |
| 2 | 基本 | 標準入力を大文字にして出す CLI | [upper.mjs](upper.mjs)、[upper.test.mjs](upper.test.mjs) | 3.2, 4 |
| 3 | 基本 | Ctrl+C で止められるカウントダウン | [countdown.mjs](countdown.mjs)、[countdown.test.mjs](countdown.test.mjs) | 6.1, 8.1 |
| 4 | 基本 | リダイレクトとパイプの結果を予想する（調べる問題） | [streams.mjs](streams.mjs) | 1, 5.1, 6.3 |
| 5 | 応用 | サブコマンドのある CLI の引数を解析する（5-1〜5-4） | [parse-cli.mjs](parse-cli.mjs)、[parse-cli.test.mjs](parse-cli.test.mjs) | 3 |
| 6 | 応用 | 「本当に消しますか？」と聞く関数（6-1〜6-5） | [confirm.mjs](confirm.mjs)、[confirm.test.mjs](confirm.test.mjs)、[confirm-demo.mjs](confirm-demo.mjs) | 4, 4.1 |
| 7 | 応用 | 設定を重ねて読み込む（7-1〜7-4） | [load-config.mjs](load-config.mjs)、[load-config.test.mjs](load-config.test.mjs) | 9 |
| 8 | 発展 | パイプの中で壊れる grep を直す | [buggy-grep.mjs](buggy-grep.mjs)、[check-grep.sh](check-grep.sh) | 4〜7 |
| 9 | 発展 | Ctrl+C で止めても壊れない書き出し | [long-task.mjs](long-task.mjs)、[check-long-task.sh](check-long-task.sh) | 8 |

**発展**（8・9）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストとヒントの使い方

- 問題1〜3・5〜7: `○○.mjs` の「ここを書く」を埋め、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。問題1〜3のテストは、CLI を子プロセスとして起動して、外から確かめます（本文10節）。
- 問題5〜7は、小さな関数から順に作る**段階**（5-1、5-2、…）に分けてあります。テストの名前の頭に段階の番号が付いているので、`node --test --test-name-pattern='5-1' parse-cli.test.mjs` のように、今の段階のテストだけを動かせます（`--test-name-pattern` は「名前がこの形に合うテストだけを動かす」オプション。第7章で使いました）。
- 問題8・9: `bash check-○○.sh ファイル` ですべて OK になれば完成です。`bash` は、シェルスクリプト（コマンドを並べたファイル）を実行するコマンドです。
- 作業用のファイルは OS の一時フォルダに作り、最後に消します。問題6と7で作る関数は、成果物の [project-memo-cli](../../project-memo-cli/README.md) で使います。
- ヒントは3段です。**ヒント1（使うもの）**で分からなければ**ヒント2（手順）**、それでも書けなければ**ヒント3（骨組み）**の `/* ? */` を埋めてください。

---

## 基本

### 問題1 あいさつする CLI を parseArgs で作る

**目的**: `util.parseArgs` で引数を読み、使い方を間違えたら終了コード 2 で終わる CLI を作ります。CLI の基本の形です。

**作るもの**: `greet-cli.mjs`（関数は作らず、上から順に書くプログラム）

[greet-cli.mjs](greet-cli.mjs) を、次のように動く CLI にしてください。

```sh
$ node greet-cli.mjs
こんにちは、world
$ node greet-cli.mjs alice bob
こんにちは、alice
こんにちは、bob
$ node greet-cli.mjs alice --shout --times 2
こんにちは、ALICE！
こんにちは、ALICE！
$ node greet-cli.mjs --help
使い方: node greet-cli.mjs [名前...] [-s|--shout] [-t|--times 回数] [-h|--help]
```

**オプション**

| オプション | 値 | 意味 |
| --- | --- | --- |
| `-s`・`--shout` | なし（boolean） | あいさつの文を `toUpperCase()` で大文字にし（英字だけが変わる）、最後に `！`（全角）を付ける |
| `-t`・`--times` | 回数（文字列で受け取る。既定 `'1'`） | 全体をその回数だけ繰り返す |
| `-h`・`--help` | なし（boolean） | 使い方を出して終わる |

**入力と出力**

| 入力 | 標準出力 | 標準エラー出力 | 終了コード |
| --- | --- | --- | --- |
| `alice bob` | `こんにちは、alice` と `こんにちは、bob` の2行 | なし | 0 |
| （名前なし） | `こんにちは、world` | なし | 0 |
| `-t 2 alice bob` | alice、bob、alice、bob の順に4行（全体を2回） | なし | 0 |
| `alice --help`（`-h`。ほかの引数があっても） | `USAGE` の1行 | なし | 0 |
| `--times 0`（`-1`・`abc`・`1.5`・空の文字列も） | なし | `エラー: --times には 1 以上の整数を書いてください: 0` | 2 |
| `--loud`（知らないオプション） | なし | `エラー: ` + `parseArgs` のメッセージ（英語）の1行と、`USAGE` の1行 | 2 |

`USAGE` は、ファイルに書いてある定数です。

**考えなくてよいこと**: `--times` がとても大きい数のとき、名前に空白や記号が入っているとき。

```sh
$ node --test greet-cli.test.mjs
ℹ pass 7
ℹ fail 0
```

書く前は、7個すべてが失敗します。

ヒント1（使うもの）: 本文3.2節の `args.mjs`（`parseArgs`・`options` の `type`・`short`・`default`・`try`/`catch`）、`/^[1-9]\d*$/.test(文字列)`（1以上の整数の形か。本文3.2節の最後）、`console.log`（標準出力）と `console.error`（標準エラー出力。本文5.1節）、`process.exitCode = 2`（本文6.1節）。

ヒント2（手順）:

1. `options` に `shout`・`times`・`help` を書く（`times` は `type: 'string'`、`default: '1'`）
2. `try` の中で `parseArgs` を呼び、結果を `try` の外の変数（`let parsed;`）に入れる。`catch` ではエラーと `USAGE` を `console.error` で出し、`process.exitCode = 2`
3. `parsed` があれば: `help` なら `console.log(USAGE)` だけ。`times` が1以上の整数の形でなければエラー。そうでなければ、名前の配列（無ければ `['world']`）を、`times` 回の `for` の中で1人ずつ出す
4. `process.exit()` は使わない（本文6.1節）

ヒント3（骨組み）:

```js
const options = {
  shout: { type: 'boolean', short: 's' },
  times: { /* ? */ },
  help: { /* ? */ },
};

let parsed;
try {
  parsed = parseArgs({ args: process.argv.slice(2), options, allowPositionals: true });
} catch (err) {
  console.error(`エラー: ${err.message}`);
  console.error(USAGE);
  process.exitCode = 2;
}

if (parsed) {
  const { values, positionals } = parsed;
  if (values.help) {
    /* ? */
  } else if (!/^[1-9]\d*$/.test(values.times)) {
    console.error(`エラー: --times には 1 以上の整数を書いてください: ${values.times}`);
    process.exitCode = 2;
  } else {
    const names = /* positionals が空なら ['world'] */;
    for (let i = 0; i < Number(values.times); i++) {
      for (const name of names) {
        const text = `こんにちは、${name}`;
        console.log(/* shout なら大文字にして ！ を付ける */);
      }
    }
  }
}
```

### 問題2 標準入力を大文字にして出す CLI

**目的**: 標準入力を最後まで読んでから変換して出す CLI を作ります。パイプの途中に入れて使えるようになります。

**作るもの**: `upper.mjs`（関数は作らず、上から順に書くプログラム）

[upper.mjs](upper.mjs) を、標準入力を読んで英字を大文字にして出す CLI にしてください。

```sh
$ printf 'hello\nworld\n' | node upper.mjs
HELLO
WORLD
$ printf 'hello\nworld\n' | node upper.mjs -n
1: HELLO
2: WORLD
```

**オプション**: `-n`・`--number`（boolean）。行の頭に `番号: `（`1: `、`2: `…）を付ける。

**入力と出力**

| 標準入力 | オプション | 標準出力 | 終了コード |
| --- | --- | --- | --- |
| `'hello\nnode.js\n'` | なし | `'HELLO\nNODE.JS\n'` | 0 |
| `'a\nb'`（最後に改行が無い） | なし | `'A\nB\n'`（最後の行も出す） | 0 |
| `'x\ny\n'` | `-n` | `'1: X\n2: Y\n'` | 0 |
| `''`（空） | なし | `''`（何も出さない） | 0 |
| `'あいうabc\n'` を、「い」の途中で切れた2つのチャンクで送る | なし | `'あいうABC\n'`（化けない） | 0 |
| （何でも） | `--nope` | なし。標準エラー出力に `エラー: ` + `parseArgs` のメッセージ | 2 |
| 端末（パイプでない） | なし | なし。標準エラー出力に使い方の1行 | 2 |

最後の行（端末のとき）はテストでは確かめません。`node upper.mjs` とだけ打って試してください。使い方の文は自由です（例: `使い方: printf "...\n" | node upper.mjs [-n]（標準入力をパイプで渡してください）`）。

**考えなくてよいこと**: とても大きな入力（全部をメモリに読んでよい）、`\r\n` の改行。

```sh
$ node --test upper.test.mjs
ℹ pass 6
ℹ fail 0
```

書く前は、6個のうち5個が失敗します（何も書いていないファイルは、何も出さずに終了コード 0 で終わるので、「入力が空なら」のテストだけは書く前から通ります）。

ヒント1（使うもの）: 本文4節の `read-stdin.mjs`（`process.stdin.isTTY`・`for await`・`Buffer.concat(chunks).toString('utf8')`・`split('\n')`）、問題1の `parseArgs` と `try`/`catch`、`lines.at(-1)`（最後の要素）と `lines.pop()`（最後の要素を取り除く。第11章7.1節）、`lines.forEach((line, i) => …)`。

ヒント2（手順）:

1. `parseArgs` で `number` を読む。失敗したら `エラー: …` を出して終了コード 2
2. `process.stdin.isTTY` なら使い方を出して終了コード 2
3. そうでなければ、チャンクを **Buffer のまま**配列に集め、最後に `Buffer.concat` してから文字列にする（チャンクごとに `toString()` すると、文字の途中で切れたときに化ける。第15章6節）
4. `split('\n')` で行に分ける。`'a\nb\n'.split('\n')` は `['a', 'b', '']` なので、最後が `''` なら `pop()` で取り除く（`''.split('\n')` は `['']` なので、空の入力もこれで0行になる）
5. 1行ずつ `toUpperCase()` して、`-n` なら `${i + 1}: ` を付けて `console.log`

ヒント3（骨組み）:

```js
let values;
try {
  ({ values } = parseArgs({ args: process.argv.slice(2), options: { number: { /* ? */ } } }));
} catch (err) {
  console.error(`エラー: ${err.message}`);
  process.exitCode = 2;
}

if (values) {
  if (process.stdin.isTTY) {
    /* 使い方を出して、終了コード 2 */
  } else {
    const chunks = [];
    for await (const chunk of process.stdin) {
      /* ? */
    }
    const text = /* ? */;
    const lines = text.split('\n');
    if (/* 最後が '' */) lines.pop();
    lines.forEach((line, i) => {
      const upper = line.toUpperCase();
      console.log(/* -n なら番号を付ける */);
    });
  }
}
```

（`({ values } = …)` のように丸かっこで囲むのは、`let` で先に作った変数に分割代入するときの決まりです。囲まないと `{` がブロックの始まりと読まれて、文法のエラーになります。）

### 問題3 Ctrl+C で止められるカウントダウン

**目的**: `Ctrl+C`（SIGINT）を受け取ったら、途中で止めて終了コード 130 で終わる CLI を作ります。

**作るもの**: `countdown.mjs`（関数は作らず、上から順に書くプログラム）

[countdown.mjs](countdown.mjs) を、1回の間隔ごとに数を減らしながら表示し、最後に `発射！` と出す CLI にしてください。

```sh
$ node countdown.mjs 3
3
2
1
発射！
$ node countdown.mjs 10
10
9
^C中止しました
$ echo $?
130
```

**入力と出力**

| 入力 | 標準出力 | 標準エラー出力 | 終了コード |
| --- | --- | --- | --- |
| `3` | すぐに `3`、間隔ごとに `2`・`1`・`発射！`（全部で4行） | なし | 0 |
| （書かない） | `5` から同じように（6行） | なし | 0 |
| `0`（`-1`・`abc`・`1.5` も） | なし | `エラー: 秒数には 1 以上の整数を書いてください: 0` | 2 |
| `10` で、`9` の後に Ctrl+C（SIGINT） | `10`・`9`（`発射！` は出さない） | `中止しました` | 130 |

- 1回の間隔は、ファイルの先頭にある `TICK_MS`（ミリ秒）を使います。テストは環境変数 `TICK_MS=100` で速くします
- 最初の数は、待たずにすぐ出します

**考えなくてよいこと**: 2回目の Ctrl+C（1回目ですぐ止まるため）、SIGTERM。

```sh
$ node --test countdown.test.mjs
ℹ pass 4
ℹ fail 0
```

書く前は、4個すべてが失敗します。

ヒント1（使うもの）: 本文8.1節の `stop-me.mjs`（`setInterval`・`clearInterval`・`process.on('SIGINT', …)`）、問題1の `/^[1-9]\d*$/`、`process.argv[2] ?? '5'`（引数が無ければ `'5'`。`??` は第11章6.3節）、`process.exitCode`（本文6.1節）。

ヒント2（手順）:

1. 引数を読み、1以上の整数でなければエラー（終了コード 2）
2. `let n = Number(arg);` にして、すぐに `console.log(n)`
3. `setInterval` で、間隔ごとに `n` を1減らす。まだ 0 より大きければ `n` を出し、0 になったら `clearInterval` して `発射！`
4. `process.on('SIGINT', …)` の中で、`clearInterval`・`console.error('中止しました')`・`process.exitCode = 130`。タイマーが無くなれば Node.js は自然に終わるので、`process.exit()` は要らない

ヒント3（骨組み）:

```js
const arg = process.argv[2] ?? '5';
if (!/^[1-9]\d*$/.test(arg)) {
  /* エラーを出して、終了コード 2 */
} else {
  let n = Number(arg);
  console.log(n);
  const timer = setInterval(() => {
    n--;
    if (n > 0) {
      /* ? */
    } else {
      /* ? */
    }
  }, TICK_MS);

  process.on('SIGINT', () => {
    /* ? */
  });
}
```

### 問題4 リダイレクトとパイプの結果を予想する（調べる問題）

**目的**: 標準出力・標準エラー出力・終了コードが、リダイレクトとパイプでどう分かれるかを予想して確かめます。

**作るもの**: それぞれのコマンドの結果の予想と、確かめた結果

[streams.mjs](streams.mjs) は、標準出力に `out 1`・`out 2`、標準エラー出力に `err 1` を出します。引数に `fail` を付けると、終了コード 1 で終わります。

```js
console.log('out 1');
console.error('err 1');
console.log('out 2');
process.exitCode = process.argv[2] === 'fail' ? 1 : 0;
```

次の11個のコマンドについて、**実行する前に**「画面に何が出るか」「ファイルに何が入るか」を予想して書き出してください。その後、一時フォルダ（`cd "$(mktemp -d)"` して、`streams.mjs` をコピー）で実行して確かめます。`mktemp -d` は一時フォルダを作ってその場所を出力するコマンドで、`"$(…)"` はその出力を `cd` に渡す書き方です。

```sh
 1. node streams.mjs > out.txt; cat out.txt
 2. node streams.mjs 2> /dev/null
 3. node streams.mjs 2>&1 | wc -l
 4. node streams.mjs | wc -l
 5. node streams.mjs fail && echo 成功
 6. node streams.mjs fail || echo 失敗
 7. node streams.mjs fail; echo $?
 8. node streams.mjs fail | wc -l; echo $?
 9. node streams.mjs > out.txt 2>&1; echo ---; cat out.txt
10. node streams.mjs 2>&1 > out.txt; echo ---; cat out.txt
11. node streams.mjs | grep err; echo $?
```

予想に使う記号の意味:

| 書き方 | 意味 |
| --- | --- |
| `> ファイル` | 標準出力（1番）をファイルへ |
| `2> ファイル` | 標準エラー出力（2番）をファイルへ。`/dev/null` は捨てる場所 |
| `2>&1` | 2番を「**今の**1番の行き先」と同じにする。左から順に読まれる |
| `a | b` | `a` の標準出力（だけ）を `b` の標準入力へ |
| `a && b`・`a || b` | `a` が成功（0）なら `b`・失敗（0 以外）なら `b` |
| `wc -l` | 受け取った行の数を数える |

特に、次の3つは理由を説明してください。

- 8番: `streams.mjs` は失敗したのに、`$?` が 0 なのはなぜか。`streams.mjs` の終了コードを知るにはどうするか（zsh と bash で書き方が違います。本文6.3節）
- 9番と10番: `>` と `2>&1` の順番を入れ替えると、結果が変わるのはなぜか
- 11番: `err 1` が画面に出ているのに、`grep` の終了コードが「見つからなかった」になるのはなぜか

> Mac の `wc -l` は、数の前に空白を付けて ` 3` のように出します。

ヒント: 9番は「1番をファイルへ → 2番を今の1番（ファイル）へ」、10番は「2番を今の1番（まだ画面）へ → 1番をファイルへ」の順に読みます。

---

## 応用

### 問題5 サブコマンドのある CLI の引数を解析する

**目的**: サブコマンド（`add`・`list` など）のある CLI の引数を解析する関数を作ります。成果物のメモの CLI の引数の読み方と同じ形です。

**作るもの**: [parse-cli.mjs](parse-cli.mjs) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `isValidDate(s)` | 関数 | `YYYY-MM-DD` の形で、本当にある日付か（`2026-02-30` はだめ） | する |
| `positiveInt(s, name)` | 関数 | 1以上の整数の文字列なら数にする。そうでなければ `UsageError` を投げる | する |
| `parseCli(argv)` | 関数 | サブコマンドを決め、サブコマンドごとのオプションで解析したオブジェクトを返す | する |

todo を管理する CLI の引数を解析する関数を、[parse-cli.mjs](parse-cli.mjs) に作ります。使い方が間違っていたら、ファイルにある `UsageError`（`exitCode` が 2）を投げます。4つの段階に分けてあり、5-1・5-2 の関数を 5-3 で使います。

**作る CLI の形**

| コマンド | 意味 | 返す値 |
| --- | --- | --- |
| `add <タイトル...> [-t, --tag 名前]... [--due YYYY-MM-DD]` | 追加する | `{ command: 'add', title, tags, due }` |
| `list [-t, --tag 名前] [-a, --all] [-n, --limit 件数]` | 一覧 | `{ command: 'list', tag, all, limit }` |
| `done <番号>` | 終わった印を付ける | `{ command: 'done', id }` |
| `--help`・`-h`（どこにあっても） | ヘルプ | `{ command: 'help', topic }` |
| `--version`・`-V`（1つ目の引数のとき） | 版 | `{ command: 'version' }` |

**5-1 `isValidDate(s)`**: `s` が `YYYY-MM-DD`（数字4桁-2桁-2桁）の形で、**実在する日付**なら `true`、そうでなければ `false`。

| `s` | 戻り値 | 理由 |
| --- | --- | --- |
| `'2026-11-05'`・`'2028-02-29'` | `true` | 2028年はうるう年 |
| `'2026-02-30'`・`'2027-02-29'`・`'2026-13-01'`・`'2026-00-10'` | `false` | その日は無い |
| `'2026/11/05'`・`'2026-1-5'`・`'26-11-05'`・`''` | `false` | 形が違う |

**5-2 `positiveInt(s, name)`**: `s` が1以上の整数の文字列（`/^[1-9]\d*$/` に合う）なら `Number(s)` を返す。そうでなければ、`UsageError` を次のメッセージで投げる。

```
${name} は1以上の整数にしてください: ${s}
```

| 呼び出し | 結果 |
| --- | --- |
| `positiveInt('20', 'x')` | `20` |
| `positiveInt('0', 'list: --limit')` | `UsageError`: `list: --limit は1以上の整数にしてください: 0` |
| `positiveInt('1e2', 'done: 番号')` | `UsageError`: `done: 番号 は1以上の整数にしてください: 1e2`（`Number('1e2')` は 100 だが、形で断る） |

`-1`・`1.5`・`''`・`' 3'`・`'03'` も同じように断ります。

**5-3 `parseCli(argv)` のサブコマンド**: `argv` は `process.argv.slice(2)` と同じ形の配列です。1つ目の引数（`add`・`list`・`done`）を見て、残りをそのサブコマンドの `options` で `parseArgs` します。

| サブコマンド | `options` | 返す値の作り方 |
| --- | --- | --- |
| `add` | `tag`（string、`short: 't'`、`multiple: true`）、`due`（string） | `title` = 位置引数を空白1つでつないだもの。`tags` = `values.tag ?? []`。`due` = `values.due ?? null` |
| `list` | `tag`（string、`'t'`）、`all`（boolean、`'a'`）、`limit`（string、`'n'`） | `tag` = `values.tag ?? null`、`all` = `values.all ?? false`、`limit` = 書かれなければ `20`、書かれたら `positiveInt(values.limit, 'list: --limit')` |
| `done` | なし（`{}`） | `id` = `positiveInt(位置引数, 'done: 番号')` |

エラー（`UsageError` のメッセージは一字一句このとおり）:

| 場合 | 例 | メッセージ |
| --- | --- | --- |
| `parseArgs` が例外を投げた（知らないオプション、値が無い） | `['done', '3', '--tag', 'x']` | `done: ` + `parseArgs` のメッセージ（英語。`Unknown option '--tag'. …`） |
| `add` のタイトルが無い | `['add']`・`['add', '--tag', 'x']` | `add: タイトルを指定してください` |
| `add` の `--due` が 5-1 で `false` | `['add', 'a', '--due', '2026-02-30']` | `add: --due は YYYY-MM-DD の実在する日付にしてください: 2026-02-30` |
| `list` に位置引数がある | `['list', 'foo', 'bar']` | `list: 余分な引数があります: foo bar` |
| `list --limit` が正しくない | `['list', '--limit', '0']` | 5-2 のメッセージ（`list: --limit は1以上の整数にしてください: 0`） |
| `done` の位置引数が1つでない | `['done']`・`['done', '1', '2']` | `done: 番号を1つ指定してください` |
| `done` の番号が正しくない | `['done', 'x']` | `done: 番号 は1以上の整数にしてください: x` |

`--` より後ろは、`-` で始まっていても位置引数です（`parseArgs` がそう扱います）。`['add', '--', '-5度の朝']` のタイトルは `'-5度の朝'` です。

**5-4 `parseCli(argv)` のヘルプ・版・コマンドの間違い**: 5-3 の前に、次の順に調べます。

1. `--` より前のどこかに `--help` か `-h` があれば、ほかが間違っていても `{ command: 'help', topic }` を返す。`topic` は、1つ目の引数が `add`・`list`・`done` ならその名前、そうでなければ `null`
2. 1つ目の引数が `--version` か `-V` なら `{ command: 'version' }`
3. 次のときは `UsageError`

| 場合 | 例 | メッセージ |
| --- | --- | --- |
| 引数が無い、1つ目が `--` | `[]`・`['--']` | `コマンドを指定してください（add, list, done）` |
| 1つ目が、`-` で始まる知らないもの | `['--nope']` | `知らないオプションです: --nope` |
| 1つ目が、知らないコマンド | `['remove', '1']`・`['constructor']` | `知らないコマンドです: remove（add, list, done）` |

`constructor` や `toString` も「知らないコマンド」です（本文3.3節。`Object.hasOwn` で確かめる）。

**考えなくてよいこと**: `--tag=x` の形（`parseArgs` が自動で扱う）、`--limit` の上限、日付が過去かどうか、タイトルの長さ。

```sh
$ node --test --test-name-pattern='5-1' parse-cli.test.mjs   # 5-1 だけ
$ node --test parse-cli.test.mjs
ℹ tests 13
ℹ pass 13
ℹ fail 0
```

書く前は、13個すべてが失敗します（5-1・5-2 が1個ずつ、5-3 が7個、5-4 が4個）。

ヒント1（使うもの）: 正規表現の `exec` と名前の無いグループ（`/^(\d{4})-(\d{2})-(\d{2})$/`、第11章10.4節。`match` と同じく、合わなければ `null`）、`Date.UTC(年, 月 - 1, 日)` と `new Date(…)`・`getUTCFullYear()`・`getUTCMonth()`・`getUTCDate()`（下の手順2）、`parseArgs`（本文3.2節の表）、`argv.indexOf('--')`・`argv.slice(0, i)`・`includes`（第11章7.1節）、`Object.hasOwn(obj, キー)`（本文3.3節）、`switch`。

ヒント2（手順）:

- **5-1**: 正規表現で年・月・日の3つを取り出す（合わなければ `false`）。`Date.UTC(2026, 1, 30)`（月は 0 から数えるので 1 が2月）は、無い日を**繰り上げて** 3月2日にします。作った日付から年・月・日を読み直して、元と同じなら実在する日です
- **5-2**: `/^[1-9]\d*$/.test(s)` で形を確かめ、合わなければ `throw new UsageError(…)`
- **5-3**: サブコマンドごとの `options` を、`const COMMANDS = { add: {…}, list: {…}, done: {} };` のように1つのオブジェクトにまとめると、`COMMANDS[command]` で選べます。`parseArgs({ args: argv.slice(1), options: COMMANDS[command], allowPositionals: true })` を `try` で囲み、`catch (err)` で `throw new UsageError(`${command}: ${err.message}`)`。その後 `switch (command)` で、表のとおりに値を作る
- **5-4**: `--` の位置を `argv.indexOf('--')` で探し、それより前（無ければ全部）の中に `--help`・`-h` があるかを `includes` で調べる。1つ目の引数が `-` で始まらなければ、それがコマンドの名前

ヒント3（骨組み）:

```js
export function isValidDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return false;
  const [y, mo, d] = m.slice(1).map(Number); // m[1]〜m[3] を数に
  const date = new Date(Date.UTC(y, mo - 1, d));
  return /* 年・月・日が y, mo - 1, d と同じか */;
}

export function positiveInt(s, name) {
  if (/* 形が違う */) throw new UsageError(`${name} は1以上の整数にしてください: ${s}`);
  return Number(s);
}

const COMMANDS = {
  add: { tag: { type: 'string', short: 't', multiple: true }, due: { type: 'string' } },
  list: { /* ? */ },
  done: {},
};

export function parseCli(argv) {
  const dashdash = argv.indexOf('--');
  const before = dashdash === -1 ? argv : argv.slice(0, dashdash);
  const first = argv[0];
  const command = first !== undefined && !first.startsWith('-') ? first : null;

  // 5-4
  if (before.includes('--help') || before.includes('-h')) {
    return { command: 'help', topic: /* ? */ };
  }
  if (command === null) {
    if (first === '--version' || first === '-V') return { command: 'version' };
    if (first === undefined || first === '--') throw new UsageError('コマンドを指定してください（add, list, done）');
    throw new UsageError(/* ? */);
  }
  if (!Object.hasOwn(COMMANDS, command)) throw new UsageError(/* ? */);

  // 5-3
  let values, positionals;
  try {
    ({ values, positionals } = parseArgs({ args: argv.slice(1), options: COMMANDS[command], allowPositionals: true }));
  } catch (err) {
    throw new UsageError(`${command}: ${err.message}`);
  }
  switch (command) {
    case 'add': {
      const title = positionals.join(' ');
      if (title === '') throw new UsageError('add: タイトルを指定してください');
      if (/* due が書かれていて、正しくない */) throw new UsageError(/* ? */);
      return { command, title, tags: values.tag ?? [], due: values.due ?? null };
    }
    case 'list': /* ? */
    case 'done': /* ? */
  }
}
```

5-4 のコードは 5-3 より前に置きますが、書くのは 5-3 が通ってからで大丈夫です（5-3 のテストは、ヘルプや知らないコマンドを使いません）。

### 問題6 「本当に消しますか？」と聞く関数

**目的**: 消す前に「本当に消しますか？」と聞き、端末でないときは `--yes` を求める関数を作ります。成果物の `memo rm` で使います。

**作るもの**: [confirm.mjs](confirm.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `parseAnswer(text, defaultAnswer = false)` | 関数 | 答えの文字を `true`（はい）・`false`（いいえ）・`null`（分からない）にする | する |
| `confirm(message, { input = process.stdin, output = process.stderr, assumeYes = false, defaultAnswer = false, maxTries = 3 } = {})` | 関数 | 質問を表示して答えを待ち、はいなら `true` を返す | する |

**使うもの（思い出す）**（本文4.1節の `ask.mjs`）:

| 呼び方 | 返すもの |
| --- | --- |
| `createInterface({ input, output, terminal: Boolean(input.isTTY && output.isTTY) })`（`node:readline/promises`） | 1行ずつ読む `rl`（Promise ではない） |
| `await rl.question(質問の文, { signal })` | **Promise**（`await` すると打たれた1行）。`signal` で止めると `name` が `'AbortError'` のエラーで失敗する |
| `rl.once('close', …)` | 入力が終わった（Ctrl+D・パイプの終わり）ときに呼ばれる。ここで `AbortController` の `abort()` を呼ぶと、待っている `question` が止まる |
| `rl.once('SIGINT', …)` | 端末で Ctrl+C が押されたとき（terminal モードだけ） |
| `rl.close()` | `rl` を閉じる（`input` そのものは閉じない）。`try { … } finally { rl.close(); }` で、必ず閉じる |


メモを消す前に確かめる関数を、[confirm.mjs](confirm.mjs) に作ります。5つの段階に分けてあります。

**6-1 `parseAnswer(text, defaultAnswer = false)`**: 打たれた答えの文字を、`true`（はい）・`false`（いいえ）・`null`（分からない）にします。前後の空白を `trim()` で取り、`toLowerCase()` で小文字にしてから比べます。

| `text` | 戻り値 |
| --- | --- |
| `'y'`・`'Y'`・`'yes'`・`'  YES  '`・`'はい'` | `true` |
| `'n'`・`'No'`・`'いいえ'` | `false` |
| `''`・`'   '`（何も打たずに Return） | `defaultAnswer` |
| `'うーん'`・`'yy'`・`'ok'` | `null` |

**6-2〜6-5 `confirm(message, { input, output, assumeYes, defaultAnswer, maxTries })`**（`async`。戻り値は Promise で、中身は `true` か `false`）

| 引数 | 既定 | 意味 |
| --- | --- | --- |
| `message` | — | 質問の文 |
| `input` | `process.stdin` | 答えを読む先 |
| `output` | `process.stderr` | 質問を書く先 |
| `assumeYes` | `false` | `--yes` を付けたとき `true`。聞かずに進む |
| `defaultAnswer` | `false` | 何も打たずに Return のときの答え |
| `maxTries` | `3` | 分からない答えのとき、何回まで聞くか |

- **6-2 聞く前の判断**:
  - `assumeYes` なら、何も書かず、`input` も読まずに `true`
  - `input.isTTY` が `true` でなければ、`NotInteractiveError` を次のメッセージで投げる（パイプから流れてきた答えは使わない。本文4節）: `端末ではないので確認できません。確認なしで進めるなら --yes を付けてください`
- **6-3 聞く**: `output` に `` `${message} [y/N] ` ``（`defaultAnswer` が `true` なら `[Y/n]`）と書いて1行読み、6-1 で判断する。`null` なら `output` に `y か n で答えてください\n` と書いて、もう一度聞く。`maxTries` 回聞いても `null` なら `false`
- **6-4 止まらない・閉じない**: 答えずに入力が終わったら（Ctrl+D、パイプの終わり）、待ち続けずに `false`。`input` は閉じない（続けて `confirm` をもう一度呼んでも動く）
- **6-5 Ctrl+C**（テストなし。端末で確かめる）: 端末で Ctrl+C が押されたら、`CancelledError`（`exitCode` 130、メッセージ `中止しました`）を投げる

`output` の中身の例（`fakeTerminal(['うーん', 'y'])` のとき）: `'q [y/N] y か n で答えてください\nq [y/N] '`。打った文字は `output` には入りません（テストの偽の端末は、打った文字を見せないため）。

**考えなくてよいこと**: 質問の途中で端末の幅が変わる、全角の空白、`y` と `n` 以外の言語。

テストでは、本物の端末の代わりに `PassThrough`（書いたものがそのまま読める、通り道だけの Stream）を使い、`input.isTTY = true` を付けて端末のふりをします。質問（`] ` で終わる文字）が `output` に出るたびに、決めておいた答えを `input` に書きます。

```sh
$ node --test --test-name-pattern='6-1' confirm.test.mjs
$ node --test confirm.test.mjs
ℹ tests 11
ℹ pass 11
ℹ fail 0
```

書く前は、11個すべてが失敗します（6-1 が1個、6-2 が2個、6-3 が6個、6-4 が2個）。6-5 は [confirm-demo.mjs](confirm-demo.mjs) を端末で動かして確かめてください。

```sh
$ node confirm-demo.mjs                 # y、n、変な答え、Return だけ、Ctrl+D、Ctrl+C を試す
メモを3件消します。よろしいですか？ [y/N] y
消しました（ふり）
$ node confirm-demo.mjs --yes
消しました（ふり）
$ echo y | node confirm-demo.mjs; echo $?
エラー: 端末ではないので確認できません。確認なしで進めるなら --yes を付けてください
2
```

ヒント1（使うもの）: 本文4.1節の `ask.mjs`（`createInterface`・`rl.question(質問, { signal })`・`rl.once('close', …)`・`AbortController`・`err.name === 'AbortError'`・`rl.close()`）、`trim()`・`toLowerCase()`・配列の `includes`（第11章）、`for` と `return`、`try`/`finally`。

ヒント2（手順）:

1. **6-1**: `const a = text.trim().toLowerCase();` にしてから、`''` なら `defaultAnswer`、`['y', 'yes', 'はい'].includes(a)` なら `true`、… と順に調べる
2. **6-2**: 関数の最初で `assumeYes` と `input.isTTY` を調べる（`createInterface` より前。窓口を作ると、入力を読み始めてしまうため）
3. **6-3**: `createInterface({ input, output })` で窓口を作り、`for (let i = 0; i < maxTries; i++)` の中で `await rl.question(…)` → `parseAnswer` → `null` でなければ `return`。ループを抜けたら `return false`。`finally` で `rl.close()` する（`rl.close()` は `input` を閉じないので、6-4 の「続けて2回」も満たせる）
4. **6-4**: 本文4.1節と同じく、`rl.once('close', () => ac.abort())` と `{ signal: ac.signal }`。`question` が `AbortError` で失敗したら `return false`
5. **6-5**: `createInterface` に `terminal: Boolean(input.isTTY && output.isTTY)` を渡すと、本物の端末のときだけ「端末モード」になり、Ctrl+C が `rl` の `'SIGINT'` イベントとして届きます。`rl.once('SIGINT', () => { cancelled = true; ac.abort(); })` にして、`AbortError` のときに `cancelled` なら `throw new CancelledError()`

ヒント3（骨組み）:

```js
export function parseAnswer(text, defaultAnswer = false) {
  const a = text.trim().toLowerCase();
  if (a === '') return defaultAnswer;
  if (['y', 'yes', 'はい'].includes(a)) return true;
  /* ? */
  return null;
}

export async function confirm(message, { input = process.stdin, output = process.stderr, assumeYes = false, defaultAnswer = false, maxTries = 3 } = {}) {
  if (assumeYes) return true;
  if (/* 端末でない */) throw new NotInteractiveError('端末ではないので確認できません。確認なしで進めるなら --yes を付けてください');

  const rl = createInterface({ input, output, terminal: Boolean(input.isTTY && output.isTTY) });
  const ac = new AbortController();
  let cancelled = false;
  rl.once('close', () => ac.abort());
  rl.once('SIGINT', () => { /* ? */ });

  const hint = defaultAnswer ? '[Y/n]' : '[y/N]';
  try {
    for (let i = 0; i < maxTries; i++) {
      let answer;
      try {
        answer = await rl.question(`${message} ${hint} `, { signal: ac.signal });
      } catch (err) {
        if (err.name !== 'AbortError') throw err;
        if (cancelled) /* ? */;
        return false;
      }
      const result = parseAnswer(answer, defaultAnswer);
      if (result !== null) return result;
      output.write('y か n で答えてください\n');
    }
    return false;
  } finally {
    rl.close();
  }
}
```

### 問題7 設定を重ねて読み込む

**目的**: 設定を「既定の値 < 設定ファイル < 環境変数 < 引数」の順に重ねて読み込む関数を作ります。成果物の `memo` の設定と、第5部の環境変数の設定で使う考え方です。

**作るもの**: [load-config.mjs](load-config.mjs) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `expandHome(p, home)` | 関数 | `~` と `~/...` だけを、ホームフォルダに置き換える | する |
| `configFilePath({ env = process.env, home = os.homedir() } = {}, warnings = [])` | 関数 | 設定ファイルの場所を決める（XDG の決まり） | する |
| `readConfigFile(file, required)` | 関数 | 設定ファイルを読んでオブジェクトにする。必須でなく、ファイルが無ければ `null` | する |
| `loadConfig({ flags = {}, env = process.env, home = os.homedir(), cwd = process.cwd() } = {})` | 関数 | 4つを重ねた設定を返す | する |

成果物の `memo` コマンドの設定を読み込む関数を、[load-config.mjs](load-config.mjs) に作ります。4つの段階に分けてあります。`env`・`home`・`cwd` を引数で受け取るのは、テストで本物のホームフォルダや環境変数を使わないためです。ファイルにある `envValue(env, 名前)`（空の環境変数を `undefined` にする）は、そのまま使ってください。

**7-1 `expandHome(p, home)`**: `p` が `'~'` なら `home`、`'~/'` で始まるなら `home` と残りを `path.join` でつないだもの、それ以外は `p` のまま。

| `p`（`home` は `/Users/alice`） | 戻り値 |
| --- | --- |
| `'~'` | `'/Users/alice'` |
| `'~/notes'`・`'~/a/b'` | `'/Users/alice/notes'`・`'/Users/alice/a/b'` |
| `'/tmp/m'`・`'notes'`・`'~bob/x'`・`'a/~/b'`・`''` | そのまま |

**7-2 `configFilePath({ env, home }, warnings = [])`**: 設定ファイルの既定の場所を返します。

| `env.XDG_CONFIG_HOME` | 戻り値 | `warnings` |
| --- | --- | --- |
| 無い・`''` | `${home}/.config/memo/config.json` | 変えない |
| `'/tmp/xdg'`（絶対パス） | `'/tmp/xdg/memo/config.json'` | 変えない |
| `'relative/xdg'`（相対パス） | 無いときと同じ | `'XDG_CONFIG_HOME が相対パスなので無視します: relative/xdg'` を足す |

`memo` は、ファイルにある定数 `APP` を使います。

**7-3 `readConfigFile(file, required)`**: ファイルを読んで `JSON.parse` し、オブジェクトを返します。

| 場合 | 結果 |
| --- | --- |
| 中身が `{"editor":"vim","color":false}` | `{ editor: 'vim', color: false }` |
| ファイルが無く、`required` が `false` | `null`（既定の場所に無いのは普通） |
| ファイルが無く、`required` が `true`（ほかの読めない理由も） | `ConfigError`: `設定ファイルを読めません: ${file}（ENOENT）`（かっこの中は `err.code`） |
| JSON として読めない | `ConfigError`: `設定ファイルが正しい JSON ではありません: ${file}（${err.message}）` |
| 中身がオブジェクトでない（`["vim"]`・`null`・`"vim"`・`3`） | `ConfigError`: `設定ファイルの中身はオブジェクト（{ ... }）にしてください: ${file}` |

**7-4 `loadConfig({ flags, env, home, cwd })`**: 4つの場所の設定を、弱い順に重ねます（本文9節）。

| 項目 | 既定の値 | 設定ファイル | 環境変数 | 引数（`flags`） |
| --- | --- | --- | --- | --- |
| `dir`（メモを置くフォルダ） | `<home>/memos` | `"dir"`（空でない文字列） | `MEMO_DIR` | `flags.dir` |
| `editor` | `'vi'` | `"editor"`（空でない文字列） | `MEMO_EDITOR`、無ければ `VISUAL`、無ければ `EDITOR` | `flags.editor` |
| `color` | `true` | `"color"`（`true` か `false`） | `NO_COLOR` があれば `false` | `flags.color === false` なら `false` |

手順:

1. 既定の値から始める
2. 設定ファイル: `flags.config` があれば `path.resolve(cwd, expandHome(flags.config, home))` を `required: true` で、無ければ 7-2 の場所を `required: false` で、7-3 で読む
   - 知らない項目は、エラーにせず `warnings` に `${configFile}: 知らない設定です: ${キー}` を足す
   - 型の違う値は `ConfigError`: `${configFile}: dir は空でない文字列にしてください`（`editor` も同じ形）、`${configFile}: color は true か false にしてください`
   - `dir` は `path.resolve(設定ファイルのフォルダ, expandHome(値, home))`
3. 環境変数（空の値は無いのと同じ）。`MEMO_DIR` は `path.resolve(cwd, expandHome(値, home))`
4. 引数。`flags.dir` も `cwd` から `path.resolve`
5. 各項目が最後にどこから来たかを `sources` に記録する（`'default'`・`'file'`・`'env'`・`'args'`）

返す値: `{ config: { dir, editor, color }, sources: { dir, editor, color }, configFile, fileLoaded, warnings }`。`configFile` は読もうとしたファイルの絶対パス、`fileLoaded` は読めたら `true`。

例（設定ファイルに `{"editor":"code --wait","color":false}`、環境変数 `EDITOR=nano`、引数なし）:

```js
{
  config: { dir: '/Users/alice/memos', editor: 'nano', color: false },
  sources: { dir: 'default', editor: 'env', color: 'file' },
  configFile: '/Users/alice/.config/memo/config.json',
  fileLoaded: true,
  warnings: [],
}
```

`env` は書き換えないでください（読むだけ）。

**考えなくてよいこと**: `~bob` の形、設定ファイルの中の環境変数（`$HOME`）、設定ファイルを書き込むこと。

```sh
$ node --test --test-name-pattern='7-1' load-config.test.mjs
$ node --test load-config.test.mjs
ℹ tests 14
ℹ pass 14
ℹ fail 0
```

書く前は、14個すべてが失敗します（7-1〜7-3 が1個ずつ、7-4 が11個）。

ヒント1（使うもの）: 本文9.3節の「手を動かす」と表（`path.isAbsolute`・`path.resolve`・`startsWith`・`slice`・`fs.readFileSync`・`JSON.parse`・`Object.entries`）、`path.join`・`path.dirname`（第15章2節）、`Array.isArray`（配列か）、`typeof`（第11章1.2節）、`Object.hasOwn`、`try`/`catch` と `err.code`（第15章3.3節）、`??`（第11章6.3節）。

ヒント2（手順）:

- **7-1**: `if (p === '~') return home;`、`if (p.startsWith('~/')) return path.join(home, p.slice(2));`、それ以外は `return p;`
- **7-2**: `let base = envValue(env, 'XDG_CONFIG_HOME');`。`base` があって `path.isAbsolute(base)` でなければ、警告を `push` して `base = undefined`。最後に `path.join(base ?? path.join(home, '.config'), APP, 'config.json')`
- **7-3**: 「読む」と「JSON.parse」を別々の `try` で囲むと、どちらで失敗したかでメッセージを変えられます。オブジェクトかどうかは「`null` でない、`typeof` が `'object'`、配列でない」の3つで調べます（`typeof null` も `'object'` なので）
- **7-4**: 値と出どころを一緒に記録する小さな関数を作ると、`sources` が自然にできます: `const set = (key, value, source) => { config[key] = value; sources[key] = source; };`。設定ファイルの項目は `for (const [key, value] of Object.entries(data))` で回し、項目ごとの「正しいか調べる関数」を表にしておくと、知らない項目（表に無い）と型の違い（関数が `false`）を同じ所で扱えます

ヒント3（骨組み）:

```js
export function readConfigFile(file, required) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT' && !required) return null;
    throw new ConfigError(`設定ファイルを読めません: ${file}（${err.code}）`);
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch (err) {
    throw new ConfigError(/* ? */);
  }
  if (/* オブジェクトでない */) throw new ConfigError(/* ? */);
  return data;
}

const FILE_KEYS = {
  dir: (v) => typeof v === 'string' && v !== '',
  editor: (v) => /* ? */,
  color: (v) => /* ? */,
};
const KEY_ERROR = { dir: 'dir は空でない文字列にしてください', editor: /* ? */, color: /* ? */ };

export function loadConfig({ flags = {}, env = process.env, home = os.homedir(), cwd = process.cwd() } = {}) {
  const warnings = [];
  const config = { dir: path.join(home, 'memos'), editor: 'vi', color: true };
  const sources = { dir: 'default', editor: 'default', color: 'default' };
  const set = (key, value, source) => { config[key] = value; sources[key] = source; };

  // 1. 設定ファイル
  const required = flags.config !== undefined;
  const configFile = required ? /* ? */ : configFilePath({ env, home }, warnings);
  const data = readConfigFile(configFile, required);
  if (data) {
    for (const [key, value] of Object.entries(data)) {
      if (!Object.hasOwn(FILE_KEYS, key)) { /* 警告を足して continue */ }
      if (!FILE_KEYS[key](value)) throw new ConfigError(`${configFile}: ${KEY_ERROR[key]}`);
      set(key, key === 'dir' ? /* 設定ファイルのフォルダから */ : value, 'file');
    }
  }

  // 2. 環境変数
  const memoDir = envValue(env, 'MEMO_DIR');
  if (memoDir !== undefined) set('dir', path.resolve(cwd, expandHome(memoDir, home)), 'env');
  const editor = envValue(env, 'MEMO_EDITOR') ?? /* ? */;
  /* ? */

  // 3. 引数
  /* ? */

  return { config, sources, configFile, fileLoaded: data !== null, warnings };
}
```

---

## 発展

### 問題8 パイプの中で壊れる grep を直す

**目的**: 端末では動くのに、パイプの途中（`| head` など）で壊れる CLI を直します。`process.exit()` と EPIPE の落とし穴を確かめます。

**作るもの**: 直した `grep.mjs`（`buggy-grep.mjs` のコピーを直す）に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `search(input, name)` | 関数 | 1つの入力（標準入力かファイル）を1行ずつ読んで、合う行を出す。標準入力とファイルの両方から呼ぶのでまとめる | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[buggy-grep.mjs](buggy-grep.mjs) は、`grep` の小さな版です。端末で試すと、ちゃんと動いているように見えます。

```sh
$ node buggy-grep.mjs -i apple fruits.txt
apple
Apple pie
```

ところが、パイプやリダイレクトの中で使うと、おかしなところがたくさんあります。[check-grep.sh](check-grep.sh) で確かめてください。

```sh
$ bash check-grep.sh
[OK] 1. 見つかった行を出す
[OK] 2. -c で数を出す
[NG] 3. 見つからなければ終了コード 1
     期待: 1
     実際: 0
...
10 件失敗しました
```

確認スクリプトの14個のうち、直す前は10個が失敗します（1・2・7・8 だけ成功）。**`buggy-grep.mjs` をコピーして `grep.mjs` を作り**（`cp buggy-grep.mjs grep.mjs`）、すべて成功するように直してください（`bash check-grep.sh grep.mjs`）。

**使い方**: `node grep.mjs [-i] [-c] [--color=auto|always|never] <パターン> [ファイル...]`。ファイルが無ければ標準入力から読む。`-i` は大文字と小文字を区別しない、`-c` は行の代わりに数を出す。ファイルが2つ以上なら、行の頭に `ファイル名:` を付ける。

**直した後の仕様**

| 場合 | 標準出力 | 標準エラー出力 | 終了コード |
| --- | --- | --- | --- |
| 1行でも見つかった | 見つかった行 | なし | 0 |
| 1行も見つからない | なし | なし | 1 |
| 無いファイルがある（ほかは続ける） | 見つかった行（あれば） | `grep: nai.txt: ファイルがありません` | 2（見つかった行があっても） |
| 正しくない正規表現（`'('`） | なし | `grep: パターンが正しくありません: …` | 2 |
| 知らないオプション・パターンが無い | なし | `grep: …` と使い方 | 2 |
| `--color` が `auto`・`always`・`never` 以外 | なし | `grep: --color は auto, always, never のどれかです: 値` | 2 |
| `| head` で途中で閉じられた | （読まれた分） | なし | 0 |

色（見つかった部分を太い赤に）:

| `--color` | 色を付けるか |
| --- | --- |
| `auto`（既定） | 標準出力が端末のときだけ。`NO_COLOR` があれば付けない、`FORCE_COLOR` があれば付ける |
| `always` | いつも付ける |
| `never` | 付けない |

そのほか:

- 20万行を出してパイプに渡しても、最後まで届く
- 標準入力やファイルのチャンクの境目で、行も文字（UTF-8）も壊さない

**考えなくてよいこと**: `-v`・`-n` などほかのオプション、フォルダを再帰的に探すこと、バイナリのファイル。

探す文字は `new RegExp` で正規表現にしています。正しくない正規表現のときの `SyntaxError` と、`g` を付けた正規表現の `lastIndex` は、第11章10.6・10.7節で確かめました。

それぞれの NG について、「何が起きていたか」を説明してから直してください。特に9番では、20万行のうち足りないのは少しだけです（数行〜数百行。毎回変わることもあります）。本文6.1節の `exit-demo.mjs` では 10MB のうち 64KB しか届かなかったのに、こちらはなぜ少ししか切れないのかも考えてください（手がかり: `buggy-grep.mjs` は背圧を守って書いています）。

ヒント1（使うもの）: 本文5.1節（標準出力と標準エラー出力）、5.2節の `styleText` の表（`validateStream`・`stream`）、6.1節（`exit` と `exitCode`）、7節（EPIPE の受け止め方のコード）、第15章7.4節の `readline` の `createInterface({ input, crlfDelay: Infinity })` と `for await (const line of rl)`（チャンクの境目をまたいだ行と文字を、正しくつないでくれる）。

ヒント2（手順）: NG の番号ごとの原因と直し方です。

| NG | 原因 | 直し方 |
| --- | --- | --- |
| 3 | いつも `process.exit(0)` で終わる | `main` が終了コード（0・1・2）を返すようにし、最後に `process.exitCode = await main(…)` |
| 4a・4b・4c・5 | `fail` が `console.log`（標準出力）に書き、失敗しても終了コードを変えない | `fail` を `console.error` に。エラーのところで `return 2`。無いファイルのときは「エラーがあった」印を付けて続け、最後に 2 を返す |
| 6 | `paint` が、`never` 以外はいつも色を付ける | `styleText(['bold', 'red'], s, { validateStream: values.color === 'auto', stream: process.stdout })`。`auto` なら端末と `NO_COLOR`・`FORCE_COLOR` を調べ、`always` なら調べずに付ける |
| 9 | 最後の `process.exit(0)` が、パイプにまだ書けていない分を捨てる | 3 と同じく `exitCode` にする |
| 10 | `| head` が閉じた後の書き込みで EPIPE のエラーが出る | 本文7節の `process.stdout.on('error', …)` を足す |
| 11a・11b | チャンクごとに `toString()` して `split('\n')` している。チャンクの境目で、行が2つに分かれ、文字（3バイト）が切れる | `readline` で1行ずつ読む |

`--color` の値の確かめ（`auto`・`always`・`never` のどれか）は、確認スクリプトにはありませんが、仕様の表のとおりに足してください。

ヒント3（骨組み）: 変えるところだけです。

```js
import { createInterface } from 'node:readline';
import { styleText } from 'node:util';

const fail = (msg) => /* 標準エラー出力へ */;

process.stdout.on('error', (err) => {
  if (err.code === 'EPIPE') process.exit(0); // もう書けないので、ここでは exit で良い
  throw err;
});

async function main(argv) {
  // …エラーのところは return 2; にする
  if (!['auto', 'always', 'never'].includes(values.color)) { /* ? */ }

  const paint = (s) =>
    values.color === 'never' ? s : styleText(['bold', 'red'], s, { validateStream: /* ? */, stream: process.stdout });

  let matched = false;
  let hadError = false;

  async function search(input, name) {
    const rl = createInterface({ input, crlfDelay: Infinity });
    let n = 0;
    for await (const line of rl) {
      re.lastIndex = 0;
      if (!re.test(line)) continue;
      n++;
      matched = true;
      /* -c でなければ、行を write */
    }
    /* -c なら数を write */
  }

  // …ファイルを読む try/catch の catch で hadError = true;
  return hadError ? 2 : /* ? */;
}

process.exitCode = await main(process.argv.slice(2));
```

### 問題9 Ctrl+C で止めても壊れない書き出し

**目的**: 書き出しの途中で `Ctrl+C` を押されても、出力のファイルが壊れないようにします（一時ファイルに書いて、最後に名前を変える）。

**作るもの**: 直した [long-task.mjs](long-task.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `onSignal(signal, code)` | 関数 | SIGINT・SIGTERM を受け取ったときに呼ぶ。1回目は今の1件を終えてから止め、2回目はすぐに終わる | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[long-task.mjs](long-task.mjs) は、`--items` 件を1件ずつ時間をかけて（`--delay` ミリ秒）出力ファイルに書きます。

```sh
$ node long-task.mjs out.txt --items 5 --delay 100
1/5
...
5 件を /.../out.txt に書きました
```

途中で `Ctrl+C` を押すと、出力ファイルは中途半端なまま残ります。前からあったファイルは、もう戻りません。「ここを書き換える」の下を、次の仕様のとおりに直してください。

| 場合 | 出力ファイル | 一時ファイル | 標準エラー出力 | 終了コード |
| --- | --- | --- | --- | --- |
| 最後まで終わった | 全部の件（`item 1`〜`item N` の行） | 残らない | `N 件を …/out.txt に書きました` | 0 |
| 途中で SIGINT（Ctrl+C） | **元のまま** | 消す | `中止しました` を含む1行 | 130 |
| 途中で SIGTERM（`kill`） | 元のまま | 消す | `中止しました` を含む1行 | 143 |
| 止めるのを待っている間に、もう一度シグナル | 元のまま | 残ってもよい | 自由 | 130（SIGTERM なら 143）。**すぐに**（0.5 秒以内に）終わる |

- 出力ファイルと同じフォルダの一時ファイル（例: `.out.txt.12345.tmp`。`12345` は `process.pid`）に書き、最後まで終わったら `rename` で置き換える（第15章3.4節）
- シグナルを受け取ったら、**今の1件が終わってから**止める（1件の処理 `await sleep(delay)` は、途中で止められないものとします）

**考えなくてよいこと**: SIGKILL（受け取れない）、出力先のフォルダが無いとき、ディスクがいっぱいのとき。

```sh
$ bash check-long-task.sh
...
4 件失敗しました
$ bash check-long-task.sh            # 直した後
...
すべて成功しました
```

直す前は13個のうち4個が失敗します。成功している 2a・3a・4a（終了コード 130・143）は、直す前は Node.js が**シグナルで殺されて**いて、シェルがそれを 128 + 番号で表しているだけです。直した後は、自分で `process.exitCode` を決めて終わります。両者の違いを説明してください。

ヒント1（使うもの）: 本文8節の `stop-me.mjs`・`signal-demo.mjs`（`process.on('SIGINT', …)`・2回目は `process.exit`）と8.2節の決まり、第15章3.4節の `safe-write.mjs`（`fs.open(…, 'wx')`・`sync()`・`close()`・`rename`）、`fh.write(文字)`（開いたファイルの続きに書く）、`fs.rm(…, { force: true })`、`path.join`・`path.dirname`・`path.basename`、`break`。

ヒント2（手順）:

1. 「止める」印の変数（`let stopping = null;`）を作る。シグナルを受け取ったら、印が無ければ `{ signal, code }` を入れてメッセージを出すだけ。印がもうあれば（2回目）`process.exit(code)`
2. `process.on('SIGINT', () => onSignal('SIGINT', 130))`、SIGTERM は 143
3. 一時ファイルを `fs.open(tmp, 'wx')` で開き、`for` の**最初**で `if (stopping) break;`。1件ごとに `fh.write(…)`
4. ループの後（`finally` で `fh.close()`）: `stopping` なら一時ファイルを消して `中止しました` と出し、`process.exitCode = stopping.code`。そうでなければ `rename`

ヒント3（骨組み）:

```js
let stopping = null; // { signal, code }
function onSignal(signal, code) {
  if (stopping) {
    /* 2回目: すぐに終わる */
  }
  stopping = { signal, code };
  console.error(`\n${signal} を受け取りました。今の1件が終わったら止めます（もう一度押すとすぐ終わります）`);
}
process.on('SIGINT', () => onSignal('SIGINT', 130));
process.on('SIGTERM', /* ? */);

const tmp = path.join(path.dirname(out), `.${path.basename(out)}.${process.pid}.tmp`);
const fh = await fs.open(tmp, 'wx');
try {
  for (let i = 1; i <= items; i++) {
    if (stopping) break;
    await sleep(delay);
    await fh.write(`item ${i}\n`);
    console.error(`${i}/${items}`);
  }
  if (!stopping) await fh.sync();
} finally {
  await fh.close();
}

if (stopping) {
  /* 一時ファイルを消し、中止しました、exitCode */
} else {
  /* rename して、書きました */
}
```
