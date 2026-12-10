/* 第16章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、この章の図と実験室。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js、
   console.log の形（inspect）は ../../../html-assets/js-lab.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s1-1": {"label": "1節 grep -q root /etc/passwd; echo $?", "panes": ["ターミナル"], "steps": [[0, "$", "grep -q root /etc/passwd; echo $?"], [0, "w", 250], [0, "o", "0"], [0, "$", "grep -q nobody-here /etc/passwd; echo $?"], [0, "w", 250], [0, "o", "1"], [0, "$", "grep -q x /nai; echo $?"], [0, "w", 250], [0, "o", "grep: /nai: No such file or directory"], [0, "o", "2"]]},
  "te-s2-1-1": {"label": "2.1節 ./hi.mjs alice", "panes": ["ターミナル"], "steps": [[0, "$", "./hi.mjs alice"], [0, "w", 250], [0, "e", "zsh: permission denied: ./hi.mjs"], [0, "$", "chmod +x hi.mjs"], [0, "w", 250], [0, "$", "./hi.mjs alice"], [0, "w", 250], [0, "o", "こんにちは。node と打たずに動きました"], [0, "o", "引数: [ 'alice' ]"]]},
  "te-s2-1-2": {"label": "2.1節 cd samples/hello-cli", "panes": ["ターミナル"], "steps": [[0, "$", "cd samples/hello-cli"], [0, "w", 250], [0, "$", "chmod +x bin/hello.mjs"], [0, "w", 250], [0, "$", "./bin/hello.mjs alice"], [0, "w", 250], [0, "o", "こんにちは、alice"]]},
  "te-s2-3-1": {"label": "2.3節 cd ~/dev/part03/ch16-cli/samples/hello-cli", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/part03/ch16-cli/samples/hello-cli"], [0, "w", 250], [0, "$", "npm link"], [0, "w", 250], [0, "n", "グローバルの場所に、このフォルダへのリンクを作る"], [0, "o", "added 1 package, and audited 3 packages in 175ms"], [0, "$", "hello-cli alice"], [0, "w", 250], [0, "o", "こんにちは、alice"], [0, "$", "npm ls -g"], [0, "w", 250], [0, "n", "グローバルに入っているもの"], [0, "o", "/Users/alice/.local/share/mise/installs/node/24.x.x/lib"], [0, "o", "└── hello-cli@1.0.0 -> ./../../（samples/hello-cli への相対パス）"], [0, "$", "npm unlink -g hello-cli"], [0, "w", 250], [0, "n", "元に戻す"]]},
  "te-s3-2-1": {"label": "3.2節 node args.mjs alice bob --shout -t 2", "panes": ["ターミナル"], "steps": [[0, "$", "node args.mjs alice bob --shout -t 2"], [0, "w", 250], [0, "o", "values     : [Object: null prototype] { shout: true, times: '2' }"], [0, "o", "positionals: [ 'alice', 'bob' ]"], [0, "$", "node args.mjs --loud"], [0, "w", 250], [0, "e", "エラー: Unknown option '--loud'. To specify a positional argument starting with a '-', place it at the end of the command after '--', as in '-- \"--loud\""], [0, "$", "echo $?"], [0, "w", 250], [0, "o", "2"]]},
  "te-s3-2-2": {"label": "3.2節 node samples/args-demo.mjs add 牛乳を買う --tag 買い物 -t 急ぎ --due 2026-11-05 -v", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/args-demo.mjs add 牛乳を買う --tag 買い物 -t 急ぎ --due 2026-11-05 -v"], [0, "w", 250], [0, "o", "values     : [Object: null prototype] {"], [0, "o", "  tag: [ '買い物', '急ぎ' ],"], [0, "o", "  due: '2026-11-05',"], [0, "o", "  verbose: true,"], [0, "o", "  limit: '10'"], [0, "o", "}"], [0, "o", "positionals: [ 'add', '牛乳を買う' ]"], [0, "$", "node samples/args-demo.mjs add -x; echo $?"], [0, "w", 250], [0, "e", "エラー: Unknown option '-x'. To specify a positional argument starting with a '-', place it at the end of the command after '--', as in '-- \"-x\""], [0, "o", "使い方: node args-demo.mjs <コマンド> [引数...] [--tag 名前]... [--due 日付] [-v]"], [0, "o", "2"], [0, "$", "node samples/args-demo.mjs add -- --これはオプションではない"], [0, "w", 250], [0, "o", "values     : [Object: null prototype] { limit: '10' }"], [0, "o", "positionals: [ 'add', '--これはオプションではない' ]"]]},
  "te-s4-1": {"label": "4節 printf 'りんご\\nみかん\\n' | node read-stdin.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "printf 'りんご\\nみかん\\n' | node read-stdin.mjs"], [0, "w", 250], [0, "o", "2 行を読みました。最初の行: りんご"], [0, "$", "node read-stdin.mjs"], [0, "w", 250], [0, "o", "使い方: printf \"...\\n\" | node read-stdin.mjs（パイプで渡してください）"]]},
  "te-s4-2": {"label": "4節 printf 'りんご\\nみかん\\n' | node samples/stdin-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "printf 'りんご\\nみかん\\n' | node samples/stdin-demo.mjs"], [0, "w", 250], [0, "o", "標準入力から 2 行を読んだ。最初の行: \"りんご\""], [0, "o", "stdin.isTTY: undefined, stdout.isTTY: undefined"], [0, "$", "node samples/stdin-demo.mjs"], [0, "w", 250], [0, "n", "端末: 質問される"], [0, "o", "名前は？ alice"], [0, "o", "aliceさん、続けますか？ [y/N] y"], [0, "o", "続けます"], [0, "o", "stdin.isTTY: true, stdout.isTTY: true"]]},
  "te-s4-1-1": {"label": "4.1節 node ask.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node ask.mjs"], [0, "w", 250], [0, "o", "名前は？ alice"], [0, "o", "こんにちは、aliceさん"], [0, "$", "node ask.mjs"], [0, "w", 250], [0, "n", "何も打たずに Ctrl+D"], [0, "o", "名前は？"], [0, "o", "答えがありませんでした"], [0, "$", "printf '' | node ask.mjs; echo $?"], [0, "w", 250], [0, "o", "名前は？"], [0, "o", "答えがありませんでした"], [0, "o", "1"]]},
  "te-s5-1-1": {"label": "5.1節 node out-err.mjs > result.txt", "panes": ["ターミナル"], "steps": [[0, "$", "node out-err.mjs > result.txt"], [0, "w", 250], [0, "o", "処理中… 1/3"], [0, "o", "処理中… 2/3"], [0, "o", "処理中… 3/3"], [0, "o", "完了しました"], [0, "$", "cat result.txt"], [0, "w", 250], [0, "o", "りんご"], [0, "o", "みかん"], [0, "o", "ぶどう"], [0, "$", "node out-err.mjs 2> /dev/null"], [0, "w", 250], [0, "o", "りんご"], [0, "o", "みかん"], [0, "o", "ぶどう"], [0, "$", "rm result.txt"], [0, "w", 250]]},
  "te-s5-2-1": {"label": "5.2節 node paint.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node paint.mjs"], [0, "w", 250], [0, "n", "1〜3行目に色が付く"], [0, "o", "赤い文字"], [0, "o", "太い緑の文字"], [0, "o", "注意: これは標準エラー出力"], [0, "o", "色の制御文字を付けた \"abc\": \"\\u001b[31mabc\\u001b[39m\" 長さ 13"], [0, "$", "node paint.mjs | cat"], [0, "w", 250], [0, "n", "1・2行目の色が消える。3行目は黄色のまま"], [0, "$", "NO_COLOR=1 node paint.mjs"], [0, "w", 250], [0, "n", "1〜3行目の色が消える"], [0, "$", "FORCE_COLOR=1 node paint.mjs | cat"], [0, "w", 250], [0, "n", "パイプでも色が付く"]]},
  "te-s5-2-2": {"label": "5.2節 node samples/color-demo.mjs | cat", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/color-demo.mjs | cat"], [0, "w", 250], [0, "n", "パイプの先は端末ではない"], [0, "o", "✔ 成功 ✘ 失敗 （補足）"], [0, "o", "stdout.isTTY   : false"], [0, "o", "hasColors()    : false"], [0, "o", "NO_COLOR       : （未設定）"], [0, "o", "端末の幅（columns）: （端末ではない）"], [0, "o", "色付きの \"abc\" の length: 13 \"\\u001b[31mabc\\u001b[39m\""]]},
  "te-s6-1-1": {"label": "6.1節 node samples/exit-demo.mjs exitCode | wc -c", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/exit-demo.mjs exitCode | wc -c"], [0, "w", 250], [0, "n", "process.exitCode = 3"], [0, "o", " 10000000"], [0, "$", "node samples/exit-demo.mjs exit | wc -c"], [0, "w", 250], [0, "n", "process.exit(3)"], [0, "o", "   65536"], [0, "$", "node samples/exit-demo.mjs exit > out.txt; wc -c out.txt; rm out.txt"], [0, "w", 250], [0, "o", " 10000000 out.txt"]]},
  "te-s7-1": {"label": "7節 node samples/epipe-demo.mjs crash | head -3", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/epipe-demo.mjs crash | head -3"], [0, "w", 250], [0, "o", "line 1"], [0, "o", "line 2"], [0, "o", "line 3"], [0, "o", "node:events:505"], [0, "e", "    throw er; // Unhandled 'error' event"], [0, "o", "    ^"], [0, "o", ""], [0, "o", "Error: write EPIPE"], [0, "o", "..."], [0, "$", "node samples/epipe-demo.mjs fixed | head -3"], [0, "w", 250], [0, "o", "line 1"], [0, "o", "line 2"], [0, "o", "line 3"]]},
  "te-s8-1-1": {"label": "8.1節 node stop-me.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node stop-me.mjs"], [0, "w", 250], [0, "o", "作業中… 1"], [0, "o", "作業中… 2"], [0, "i", "^C"], [0, "o", "Ctrl+C を受け取った。片付けてから終わる…"], [0, "o", "片付けが終わった"], [0, "$", "echo $?"], [0, "w", 250], [0, "o", "130"]]},
  "te-s8-1-2": {"label": "8.1節 node samples/signal-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/signal-demo.mjs"], [0, "w", 250], [0, "o", "PID 12345。一時ファイル /var/folders/.../ch16-signal-demo-12345.tmp を作った。Ctrl+C で止めてください"], [0, "o", "作業中… 1"], [0, "o", "作業中… 2"], [0, "i", "^C"], [0, "o", "SIGINT を受け取った。片付けてから終わる…"], [0, "o", "一時ファイルを消した"], [0, "$", "echo $?"], [0, "w", 250], [0, "o", "130"]]},
  "te-s9-1": {"label": "9節 mkdir -p /tmp/xdg/demo-cli && echo '{\"editor\":\"code --wait\"}' > /tmp/xdg/demo-cli/config.json", "panes": ["ターミナル"], "steps": [[0, "$", "mkdir -p /tmp/xdg/demo-cli && echo '{\"editor\":\"code --wait\"}' > /tmp/xdg/demo-cli/config.json"], [0, "w", 250], [0, "$", "XDG_CONFIG_HOME=/tmp/xdg DEMO_EDITOR=nano node samples/config-demo.mjs --dir /tmp/m"], [0, "w", 250], [0, "o", "設定ファイル: /tmp/xdg/demo-cli/config.json （あった）"], [0, "o", "..."], [0, "o", "結果: { editor: 'nano', dir: '/tmp/m', color: true }"], [0, "$", "rm -r /tmp/xdg"], [0, "w", 250]]},
  "te-s9-3-1": {"label": "9.3節 node", "panes": ["ターミナル"], "steps": [[0, "$", "node"], [0, "w", 250], [0, ">", "path.isAbsolute('/tmp/xdg')"], [0, "o", "true"], [0, ">", "path.isAbsolute('relative/xdg')"], [0, "o", "false"], [0, ">", "path.resolve('/Users/alice/work', 'notes')"], [0, "o", "'/Users/alice/work/notes'"], [0, ">", "path.resolve('/Users/alice/work', '/tmp/m')"], [0, "o", "'/tmp/m'"], [0, ">", "path.resolve('/Users/alice/.config/memo', '../data')"], [0, "o", "'/Users/alice/.config/data'"], [0, ">", "'~/notes'.startsWith('~/')"], [0, "o", "true"], [0, ">", "path.join('/Users/alice', '~/notes'.slice(2))"], [0, "o", "'/Users/alice/notes'"], [0, ">", "JSON.parse('{ \"editor\": \"vim\", }')"], [0, "e", "Uncaught SyntaxError: Expected double-quoted property name in JSON at position 19 (line 1 column 20)"], [0, ">", "Object.entries({ editor: 'vim', color: false })"], [0, "o", "[ [ 'editor', 'vim' ], [ 'color', false ] ]"], [0, ">", ".exit"]]},
  "te-s10-1": {"label": "10節 cd samples/cli-test-demo", "panes": ["ターミナル"], "steps": [[0, "$", "cd samples/cli-test-demo"], [0, "w", 250], [0, "$", "node --test count.test.mjs"], [0, "w", 250], [0, "o", "✔ 標準入力の行数を数える (40.1ms)"], [0, "o", "..."], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex1-1": {"label": "問題1 node greet-cli.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node greet-cli.mjs"], [0, "w", 250], [0, "o", "こんにちは、world"], [0, "$", "node greet-cli.mjs alice bob"], [0, "w", 250], [0, "o", "こんにちは、alice"], [0, "o", "こんにちは、bob"], [0, "$", "node greet-cli.mjs alice --shout --times 2"], [0, "w", 250], [0, "o", "こんにちは、ALICE！"], [0, "o", "こんにちは、ALICE！"], [0, "$", "node greet-cli.mjs --help"], [0, "w", 250], [0, "o", "使い方: node greet-cli.mjs [名前...] [-s|--shout] [-t|--times 回数] [-h|--help]"]]},
  "ex-ex1-2": {"label": "問題1 node --test greet-cli.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test greet-cli.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 7"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 printf 'hello\\nworld\\n' | node upper.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "printf 'hello\\nworld\\n' | node upper.mjs"], [0, "w", 250], [0, "o", "HELLO"], [0, "o", "WORLD"], [0, "$", "printf 'hello\\nworld\\n' | node upper.mjs -n"], [0, "w", 250], [0, "o", "1: HELLO"], [0, "o", "2: WORLD"]]},
  "ex-ex2-2": {"label": "問題2 node --test upper.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test upper.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node countdown.mjs 3", "panes": ["ターミナル"], "steps": [[0, "$", "node countdown.mjs 3"], [0, "w", 250], [0, "o", "3"], [0, "o", "2"], [0, "o", "1"], [0, "o", "発射！"], [0, "$", "node countdown.mjs 10"], [0, "w", 250], [0, "o", "10"], [0, "o", "9"], [0, "o", "^C中止しました"], [0, "$", "echo $?"], [0, "w", 250], [0, "o", "130"]]},
  "ex-ex3-2": {"label": "問題3 node --test countdown.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test countdown.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 4"], [0, "o", "ℹ fail 0"]]},
  "ex-ex5-1": {"label": "問題5 node --test --test-name-pattern='5-1' parse-cli.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test --test-name-pattern='5-1' parse-cli.test.mjs"], [0, "w", 250], [0, "n", "5-1 だけ"], [0, "$", "node --test parse-cli.test.mjs"], [0, "w", 250], [0, "o", "ℹ tests 13"], [0, "o", "ℹ pass 13"], [0, "o", "ℹ fail 0"]]},
  "ex-ex6-1": {"label": "問題6 node --test --test-name-pattern='6-1' confirm.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test --test-name-pattern='6-1' confirm.test.mjs"], [0, "w", 250], [0, "$", "node --test confirm.test.mjs"], [0, "w", 250], [0, "o", "ℹ tests 11"], [0, "o", "ℹ pass 11"], [0, "o", "ℹ fail 0"]]},
  "ex-ex6-2": {"label": "問題6 node confirm-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node confirm-demo.mjs"], [0, "w", 250], [0, "n", "y、n、変な答え、Return だけ、Ctrl+D、Ctrl+C を試す"], [0, "o", "メモを3件消します。よろしいですか？ [y/N] y"], [0, "o", "消しました（ふり）"], [0, "$", "node confirm-demo.mjs --yes"], [0, "w", 250], [0, "o", "消しました（ふり）"], [0, "$", "echo y | node confirm-demo.mjs; echo $?"], [0, "w", 250], [0, "e", "エラー: 端末ではないので確認できません。確認なしで進めるなら --yes を付けてください"], [0, "o", "2"]]},
  "ex-ex7-1": {"label": "問題7 node --test --test-name-pattern='7-1' load-config.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test --test-name-pattern='7-1' load-config.test.mjs"], [0, "w", 250], [0, "$", "node --test load-config.test.mjs"], [0, "w", 250], [0, "o", "ℹ tests 14"], [0, "o", "ℹ pass 14"], [0, "o", "ℹ fail 0"]]},
  "ex-ex8-1": {"label": "問題8 node buggy-grep.mjs -i apple fruits.txt", "panes": ["ターミナル"], "steps": [[0, "$", "node buggy-grep.mjs -i apple fruits.txt"], [0, "w", 250], [0, "o", "apple"], [0, "o", "Apple pie"]]},
  "ex-ex8-2": {"label": "問題8 bash check-grep.sh", "panes": ["ターミナル"], "steps": [[0, "$", "bash check-grep.sh"], [0, "w", 250], [0, "o", "[OK] 1. 見つかった行を出す"], [0, "o", "[OK] 2. -c で数を出す"], [0, "e", "[NG] 3. 見つからなければ終了コード 1"], [0, "o", "     期待: 1"], [0, "o", "     実際: 0"], [0, "o", "..."], [0, "o", "10 件失敗しました"]]},
  "ex-ex9-1": {"label": "問題9 node long-task.mjs out.txt --items 5 --delay 100", "panes": ["ターミナル"], "steps": [[0, "$", "node long-task.mjs out.txt --items 5 --delay 100"], [0, "w", 250], [0, "o", "1/5"], [0, "o", "..."], [0, "o", "5 件を /.../out.txt に書きました"]]},
  "ex-ex9-2": {"label": "問題9 bash check-long-task.sh", "panes": ["ターミナル"], "steps": [[0, "$", "bash check-long-task.sh"], [0, "w", 250], [0, "o", "..."], [0, "o", "4 件失敗しました"], [0, "$", "bash check-long-task.sh"], [0, "w", 250], [0, "n", "直した後"], [0, "o", "..."], [0, "o", "すべて成功しました"]]},
  "so-ex6-1": {"label": "問題6 MODULE=../solutions/confirm.mjs node confirm-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "MODULE=../solutions/confirm.mjs node confirm-demo.mjs"], [0, "w", 250], [0, "o", "メモを3件消します。よろしいですか？ [y/N] うーん"], [0, "o", "y か n で答えてください"], [0, "o", "メモを3件消します。よろしいですか？ [y/N] ^C"], [0, "e", "エラー: 中止しました"], [0, "$", "echo $?"], [0, "w", 250], [0, "o", "130"]]},
  "so-ex8-1": {"label": "問題8 bash check-grep.sh ../solutions/grep.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "bash check-grep.sh ../solutions/grep.mjs"], [0, "w", 250], [0, "o", "[OK] 1. 見つかった行を出す"], [0, "o", "..."], [0, "o", "[OK] 11b. 文字化け（U+FFFD）が無い"], [0, "o", ""], [0, "o", "すべて成功しました"]]},
  "so-ex9-1": {"label": "問題9 bash check-long-task.sh ../solutions/long-task.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "bash check-long-task.sh ../solutions/long-task.mjs"], [0, "w", 250], [0, "o", "..."], [0, "o", "すべて成功しました"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  { id: 'cli', term: 'CLI', en: 'command-line interface', match: ['CLI'], mark: false, ref: '#intro', refLabel: 'はじめに',
    short: 'ターミナルでコマンドを打って使うプログラム。<code>git</code>・<code>npm</code>・<code>grep</code> など。' },
  { id: 'pipe', term: 'パイプ', en: 'pipe', match: ['パイプ'], ref: '#intro', refLabel: 'はじめに',
    short: '<code>a | b</code> のように、前のコマンドの標準出力を、次のコマンドの標準入力につなぐもの（第1章5節）。' },
  { id: 'redirect', term: 'リダイレクト', en: 'redirect', match: ['リダイレクト'], ref: '#intro', refLabel: 'はじめに',
    short: '<code>&gt; out.txt</code>・<code>2&gt; /dev/null</code> のように、出力の行き先を画面からファイルなどに変えること（第1章5節）。' },
  { id: 'exitcode', term: '終了コード', en: 'exit status', match: ['終了コード'], mark: false, ref: '#s1', refLabel: '1節',
    short: 'プログラムが終わるときに返す数。0 が成功、それ以外は失敗。<code>echo $?</code> で見られる。' },
  { id: 'stdout', term: '標準出力', en: 'stdout', match: ['標準出力'], mark: false, ref: '#s1', refLabel: '1節',
    short: 'プログラムが結果を出す先（1番）。リダイレクトやパイプで、ファイルや次のコマンドに渡る。' },
  { id: 'stderr', term: '標準エラー出力', en: 'stderr', match: ['標準エラー出力'], mark: false, ref: '#s1', refLabel: '1節',
    short: 'エラーや進み具合など、人に向けた文字を出す先（2番）。<code>&gt;</code> でリダイレクトしても画面に残る。' },
  { id: 'ci', term: 'CI', en: 'continuous integration', match: ['CI'], ref: '#s1', refLabel: '1節',
    short: 'コードを送るたびに、テストなどを自動で動かす仕組み（第11部）。終了コードで成否を判断する。' },
  { id: 'make', term: 'make', en: 'make', match: ['make'], ref: '#s1', refLabel: '1節',
    short: '決まった手順（ビルドなど）をまとめて動かすコマンド。途中のコマンドが失敗（0 以外）すると止まる。' },
  { id: 'shebang', term: 'シバン', en: 'shebang', match: ['シバン'], mark: false, ref: '#s2-1', refLabel: '2.1節',
    short: 'ファイルの1行目の <code>#!</code> で始まる行。「このファイルを、どのプログラムで動かすか」を OS に伝える。' },
  { id: 'chmod', term: 'chmod', en: 'change mode', match: ['chmod'], ref: '#s2-1', refLabel: '2.1節',
    short: 'ファイルの許可を変えるコマンド。<code>chmod +x</code> で実行の許可を付ける（第1章9節）。' },
  { id: 'symlink', term: 'シンボリックリンク', en: 'symbolic link', match: ['シンボリックリンク'], ref: '#s2-2', refLabel: '2.2節',
    short: '別の場所のファイルやフォルダを指す、別名のファイル。<code>ln -s</code> で作る（第2章4.3節）。' },
  { id: 'npmlink', term: 'npm link', en: 'npm link', match: ['npm link'], mark: false, ref: '#s2-3', refLabel: '2.3節',
    short: '作っている途中のパッケージを、コピーせずにリンクでグローバルに入れ、どこからでもコマンドとして呼べるようにする。' },
  { id: 'positional', term: '位置引数', en: 'positional argument', match: ['位置引数'], ref: '#s3-2', refLabel: '3.2節',
    short: '<code>-</code> で始まらない、オプションでない引数。<code>git commit</code> の <code>commit</code> など。' },
  { id: 'nullproto', term: 'null prototype', en: 'null prototype', match: ['null prototype'], ref: '#s3-2', refLabel: '3.2節',
    short: 'プロトタイプを持たないオブジェクト（<code>Object.create(null)</code>）。<code>toString</code> などの元からある名前と混ざらない。' },
  { id: 'regex', term: '正規表現', en: 'regular expression', match: ['正規表現'], ref: '#s3-2', refLabel: '3.2節',
    short: '文字の並びの型を書く書き方。<code>/^[1-9]\\d*$/.test(s)</code> で、<code>s</code> が当てはまるかを調べる。' },
  { id: 'subcommand', term: 'サブコマンド', en: 'subcommand', match: ['サブコマンド'], ref: '#s3-3', refLabel: '3.3節',
    short: '<code>git commit</code>・<code>npm install</code> のように、1つ目の引数で動作を変える形。' },
  { id: 'less', term: 'less', en: 'less', match: ['less'], ref: '#s3-4', refLabel: '3.4節',
    short: '長い文字を1画面ずつ読むコマンド。<code>q</code> で終わる。' },
  { id: 'tty', term: '端末（TTY）', en: 'teletypewriter', match: ['TTY', 'isTTY'], ref: '#s4', refLabel: '4節',
    short: '人がキーボードで打ち、画面で読む入出力。パイプやファイルとは違う。<code>process.stdin.isTTY</code> で分かる。' },
  { id: 'eof', term: 'EOF', en: 'end of file', match: ['EOF'], ref: '#s4', refLabel: '4節',
    short: '「入力の終わり」。端末では <code>Ctrl+D</code> で送る。' },
  { id: 'devnull', term: '/dev/null', en: '/dev/null', match: ['/dev/null'], ref: '#s5-1', refLabel: '5.1節',
    short: '書いたものを捨てる特別なファイル。<code>2&gt; /dev/null</code> で標準エラー出力を捨てる。' },
  { id: 'ansi', term: 'ANSI エスケープシーケンス', en: 'ANSI escape sequence', match: ['ANSI エスケープシーケンス'], ref: '#s5-2', refLabel: '5.2節',
    short: '端末の文字の色などを変える、目に見えない制御文字の並び。<code>\\x1b[31m</code> で赤。' },
  { id: 'buffer', term: 'バッファ', en: 'buffer', match: ['バッファ'], ref: '#s6-1', refLabel: '6.1節',
    short: '書き出す前の出力を、まとめて溜めておく場所。' },
  { id: 'epipe', term: 'EPIPE', en: 'Broken pipe', match: ['EPIPE'], mark: false, ref: '#s7', refLabel: '7節',
    short: '読む側が先に閉じたパイプに書こうとしたときのエラー。<code>| head</code> でよく起きる。' },
  { id: 'signal', term: 'シグナル', en: 'signal', match: ['シグナル'], mark: false, ref: '#s8-1', refLabel: '8.1節',
    short: 'OS がプロセスに送る短い知らせ。<code>Ctrl+C</code> は SIGINT、<code>kill</code> は SIGTERM。' },
  { id: 'pid', term: 'PID', en: 'process ID', match: ['PID'], ref: '#s8-1', refLabel: '8.1節',
    short: '動いているプロセスに付いている番号。<code>kill &lt;PID&gt;</code> のように、シグナルを送る相手を指定するのに使う。' },
  { id: 'sigkill', term: 'SIGKILL', en: 'SIGKILL', match: ['SIGKILL'], ref: '#s8-1', refLabel: '8.1節',
    short: '受け取れないシグナル（<code>kill -9</code>）。片付けをする間もなく、すぐに止まる。' },
  { id: 'xdg', term: 'XDG Base Directory', en: 'XDG Base Directory', match: ['XDG'], ref: '#s9-1', refLabel: '9.1節',
    short: '設定は <code>~/.config</code>、データは <code>~/.local/share</code> のように、置き場所を決めた約束。' },
  { id: 'nocolor', term: 'NO_COLOR', en: 'NO_COLOR', match: ['NO_COLOR'], ref: '#s5-2', refLabel: '5.2節',
    short: '空でない値が入っていたら色を付けない、という共通の約束の環境変数。' },
  { id: 'execpath', term: 'process.execPath', en: 'process.execPath', match: ['process.execPath'], ref: '#s10', refLabel: '10節',
    short: '今動いている <code>node</code> のプログラムの場所。子プロセスに同じ Node.js を使うときに渡す。' },
];

Course.init({ key: 'ch16', sims: SIMS, glossary: GLOSSARY });

/* ------------------------------------------------------------ 3.2節 parseArgs を試す */
/* Node.js の util.parseArgs（strict: true、allowPositionals の有無、type・short・multiple・default）を、
   同じ手順・同じエラーメッセージになるように書き写したもの（Node.js の lib/internal/util/parse_args を元にした） */
const parseArgs = (() => {
  const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const optType = (options, name) => (hasOwn(options, name) ? options[name].type : undefined);
  function longForShort(short, options) {
    for (const name of Object.keys(options)) if (options[name].short === short) return name;
    return short;
  }
  const isLoneShort = (a) => a.length === 2 && a[0] === '-' && a[1] !== '-';
  const isLoneLong = (a) => a.length > 2 && a.startsWith('--') && !a.includes('=', 3);
  const isLongAndValue = (a) => a.length > 2 && a.startsWith('--') && a.includes('=', 3);
  const isShortGroup = (a, options) => {
    if (a.length <= 2 || a[0] !== '-' || a[1] === '-') return false;
    return optType(options, longForShort(a[1], options)) !== 'string';
  };
  const isShortAndValue = (a, options) => {
    if (a.length <= 2 || a[0] !== '-' || a[1] === '-') return false;
    return optType(options, longForShort(a[1], options)) === 'string';
  };
  const isOptionLikeValue = (v) => v != null && v.length > 1 && v[0] === '-';

  function tokenize(args, options) {
    const tokens = [];
    const rest = [...args];
    let index = -1;
    let groupCount = 0;
    while (rest.length > 0) {
      const arg = rest.shift();
      const next = rest[0];
      if (groupCount > 0) groupCount--; else index++;
      if (arg === '--') {
        tokens.push({ kind: 'option-terminator', index });
        for (const a of rest) tokens.push({ kind: 'positional', index: ++index, value: a });
        break;
      }
      if (isLoneShort(arg)) {
        const short = arg[1];
        const name = longForShort(short, options);
        let value, inlineValue;
        if (optType(options, name) === 'string' && next != null) { value = rest.shift(); inlineValue = false; }
        tokens.push({ kind: 'option', name, rawName: arg, index, value, inlineValue });
        if (value != null) ++index;
        continue;
      }
      if (isShortGroup(arg, options)) {
        const expanded = [];
        for (let i = 1; i < arg.length; i++) {
          const short = arg[i];
          const name = longForShort(short, options);
          if (optType(options, name) !== 'string' || i === arg.length - 1) expanded.push(`-${short}`);
          else { expanded.push(`-${short}`, arg.slice(i + 1)); break; }
        }
        rest.unshift(...expanded);
        groupCount = expanded.length;
        continue;
      }
      if (isShortAndValue(arg, options)) {
        const short = arg[1];
        const name = longForShort(short, options);
        tokens.push({ kind: 'option', name, rawName: `-${short}`, index, value: arg.slice(2), inlineValue: true });
        continue;
      }
      if (isLoneLong(arg)) {
        const name = arg.slice(2);
        let value, inlineValue;
        if (optType(options, name) === 'string' && next != null) { value = rest.shift(); inlineValue = false; }
        tokens.push({ kind: 'option', name, rawName: arg, index, value, inlineValue });
        if (value != null) ++index;
        continue;
      }
      if (isLongAndValue(arg)) {
        const eq = arg.indexOf('=');
        const name = arg.slice(2, eq);
        tokens.push({ kind: 'option', name, rawName: `--${name}`, index, value: arg.slice(eq + 1), inlineValue: true });
        continue;
      }
      tokens.push({ kind: 'positional', index, value: arg });
    }
    return tokens;
  }

  return function parseArgs({ args, options = {}, strict = true, allowPositionals = !strict }) {
    const tokens = tokenize(args, options);
    const values = Object.create(null);
    const positionals = [];
    for (const token of tokens) {
      if (token.kind === 'option') {
        if (strict) {
          const { name, rawName } = token;
          if (!hasOwn(options, name)) {
            const hint = allowPositionals
              ? `. To specify a positional argument starting with a '-', place it at the end of the command after '--', as in '-- ${JSON.stringify(rawName)}`
              : '';
            throw new TypeError(`Unknown option '${rawName}'${hint}`);
          }
          const short = options[name].short;
          const shortAndLong = short ? `-${short}, --${name}` : `--${name}`;
          const type = options[name].type;
          if (type === 'string' && typeof token.value !== 'string') throw new TypeError(`Option '${shortAndLong} <value>' argument missing`);
          if (type === 'boolean' && token.value != null) throw new TypeError(`Option '${shortAndLong}' does not take an argument`);
          if (!token.inlineValue && isOptionLikeValue(token.value)) {
            const example = rawName.startsWith('--') ? `'${rawName}=-XYZ'` : `'--${name}=-XYZ' or '${rawName}-XYZ'`;
            throw new TypeError(`Option '${rawName}' argument is ambiguous.\nDid you forget to specify the option argument for '${rawName}'?\nTo specify an option argument starting with a dash use ${example}.`);
          }
        }
        if (token.name === '__proto__') continue;
        const v = token.value ?? true;
        if (options[token.name]?.multiple) {
          if (values[token.name] === undefined) values[token.name] = [];
          values[token.name].push(v);
        } else values[token.name] = v;
      } else if (token.kind === 'positional') {
        if (!allowPositionals) throw new TypeError(`Unexpected argument '${token.value}'. This command does not take positional arguments`);
        positionals.push(token.value);
      }
    }
    for (const name of Object.keys(options)) {
      if (options[name].default !== undefined && values[name] === undefined) values[name] = options[name].default;
    }
    return { values, positionals };
  };
})();
// 空白で区切る。'…' と "…" の中の空白は区切りにしない（シェルの書き方の、ごく一部）
function shellSplit(line) {
  const out = [];
  let cur = '', quote = null, has = false;
  for (const ch of line) {
    if (quote) { if (ch === quote) quote = null; else cur += ch; continue; }
    if (ch === '"' || ch === "'") { quote = ch; has = true; continue; }
    if (/\s/.test(ch)) { if (has || cur) out.push(cur); cur = ''; has = false; continue; }
    cur += ch;
  }
  if (has || cur) out.push(cur);
  return out;
}
const ARGS_DEMO_OPTIONS = {
  tag: { type: 'string', short: 't', multiple: true },
  due: { type: 'string' },
  verbose: { type: 'boolean', short: 'v' },
  help: { type: 'boolean', short: 'h' },
  limit: { type: 'string', default: '10' },
};
// samples/args-demo.mjs と同じ流れ。出力を [種類, 文字] の配列で返す
function argsDemo(argv) {
  const out = [];
  let code = 0;
  try {
    const { values, positionals } = parseArgs({ args: argv, options: ARGS_DEMO_OPTIONS, allowPositionals: true });
    out.push(['o', JsLab.logFormat(['values     :', values])]);
    out.push(['o', JsLab.logFormat(['positionals:', positionals])]);
    const limit = Number(values.limit);
    if (!Number.isInteger(limit) || limit < 1) throw new Error(`--limit は1以上の整数にしてください: ${values.limit}`);
  } catch (err) {
    out.push(['e', `エラー: ${err.message}`]);
    out.push(['e', '使い方: node args-demo.mjs <コマンド> [引数...] [--tag 名前]... [--due 日付] [-v]']);
    code = 2;
  }
  return { out, code };
}
window.Ch16 = { parseArgs, shellSplit, argsDemo };
(() => {
  const root = $('#pa-lab');
  if (!root) return;
  const input = $('#pa-in', root);
  const outEl = $('#pa-out', root);
  function draw() {
    const { out, code } = argsDemo(shellSplit(input.value));
    outEl.innerHTML = `<span class="c">$ node args-demo.mjs ${esc(input.value)}</span>\n`
      + out.map(([k, t]) => `<span class="${k}">${esc(t)}</span>`).join('\n')
      + `\n<span class="c">$ echo $?</span>\n<span class="code">${code}</span>`;
    $$('[data-pa]', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pa === input.value)));
  }
  input.addEventListener('input', draw);
  for (const b of $$('[data-pa]', root)) b.addEventListener('click', () => { input.value = b.dataset.pa; draw(); });
  draw();
})();

/* ------------------------------------------------------------ 5.1節 出力の行き先 */
(() => {
  const root = $('#rd-lab');
  if (!root) return;
  const LINES = [['e', '処理中… 1/3'], ['o', 'りんご'], ['e', '処理中… 2/3'], ['o', 'みかん'], ['e', '処理中… 3/3'], ['o', 'ぶどう'], ['e', '完了しました']];
  const MODES = [
    { cmd: 'node out-err.mjs', o: 'screen', e: 'screen' },
    { cmd: 'node out-err.mjs > result.txt', o: 'file', e: 'screen' },
    { cmd: 'node out-err.mjs 2> /dev/null', o: 'screen', e: 'null' },
  ];
  const NAMES = { screen: '画面', file: 'result.txt', null: '/dev/null（捨てる）' };
  let mode = 0, run = 0;
  const box = (k) => $(`#rd-${k} .rd-lines`, root);
  function setup() {
    const m = MODES[mode];
    $$('[data-rd]', root).forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.rd) === mode)));
    $('#rd-to1', root).textContent = NAMES[m.o];
    $('#rd-to2', root).textContent = NAMES[m.e];
    for (const k of ['screen', 'file', 'null']) {
      box(k).innerHTML = '';
      $(`#rd-${k}`, root).classList.toggle('used', k === m.o || k === m.e);
    }
    box('screen').innerHTML = `<div class="rd-line c">$ ${esc(m.cmd)}</div>`;
  }
  async function go() {
    const id = ++run;
    setup();
    const m = MODES[mode];
    for (const [k, text] of LINES) {
      await wait(reduceMotion ? 60 : 380);
      if (id !== run) return;
      const d = document.createElement('div');
      d.className = `rd-line ${k}`;
      d.textContent = text;
      box(k === 'o' ? m.o : m.e).append(d);
    }
  }
  for (const b of $$('[data-rd]', root)) b.addEventListener('click', () => { mode = Number(b.dataset.rd); run++; setup(); });
  $('#rd-go', root).addEventListener('click', go);
  setup();
})();

/* ------------------------------------------------------------ 8.1節 Ctrl+C の模型 */
(() => {
  const root = $('#sig-lab');
  if (!root) return;
  const ta = $('#sig-code', root);
  const original = ta.value;
  const outEl = $('#sig-out', root);
  const runBtn = $('#sig-run', root), intBtn = $('#sig-int', root);
  const EXIT = Symbol('exit');
  let cur = null;
  function stop() { if (cur) { cur.ended = true; for (const t of cur.timers) clearTimeout(t.id), clearInterval(t.id); cur.timers.clear(); clearTimeout(cur.limit); } }
  function start() {
    stop();
    outEl.textContent = '';
    const me = { timers: new Set(), handlers: {}, exitCode: undefined, ended: false, atLineStart: true };
    cur = me;
    const write = (kind, text) => {
      if (me !== cur) return;
      const s = document.createElement('span');
      s.className = `sig-${kind}`;
      s.textContent = text;
      outEl.append(s);
      me.atLineStart = text.endsWith('\n');
      outEl.scrollTop = outEl.scrollHeight;
    };
    const cons = {
      log: (...a) => write('o', JsLab.logFormat(a) + '\n'),
      error: (...a) => write('e', JsLab.logFormat(a) + '\n'),
    };
    cons.info = cons.log; cons.warn = cons.error;
    function end(code) {
      if (me.ended) return;
      stop();
      if (!me.atLineStart) write('o', '\n');
      write('c', '$ echo $?\n');
      write('code', `${code}\n`);
      intBtn.disabled = true;
    }
    // 呼んだ後、タイマーが1つも無ければ、やることが無いので終わる（シグナルのリスナーは数えない）
    function call(fn, ...args) {
      if (me.ended) return;
      try { fn(...args); }
      catch (err) {
        if (err === EXIT) return;
        write('e', `${err instanceof Error ? `${err.name}: ${err.message}` : String(err)}\n`);
        end(1);
        return;
      }
      if (!me.ended && me.timers.size === 0) end(me.process.exitCode ?? 0);
    }
    const mkTimer = (repeat) => (fn, ms = 0) => {
      const t = { id: 0 };
      const tick = () => { if (!repeat) me.timers.delete(t); call(fn); };
      t.id = repeat ? setInterval(tick, ms) : setTimeout(tick, ms);
      me.timers.add(t);
      return t;
    };
    const clear = (t) => { if (t && me.timers.has(t)) { clearTimeout(t.id); clearInterval(t.id); me.timers.delete(t); } };
    me.process = {
      exitCode: undefined,
      on(name, fn) { (me.handlers[name] ??= []).push(fn); return this; },
      exit(code) { end(code ?? this.exitCode ?? 0); throw EXIT; },
    };
    me.sigint = () => {
      if (me.ended) return;
      write('o', '^C');
      const hs = me.handlers.SIGINT ?? [];
      if (hs.length === 0) { end(130); return; } // 受け取らなければ、シグナルで止まる（シェルは 128 + 2 と表す）
      for (const h of hs) call(h, 'SIGINT');
    };
    write('c', '$ node stop-me.mjs\n');
    intBtn.disabled = false;
    me.limit = setTimeout(() => { if (!me.ended) { if (!me.atLineStart) write('o', '\n'); write('n', '（30 秒たったので、このページで止めました）\n'); stop(); intBtn.disabled = true; } }, 30000);
    let fn;
    try { fn = new Function('process', 'console', 'setInterval', 'setTimeout', 'clearInterval', 'clearTimeout', `'use strict';\n${ta.value}`); }
    catch (err) { write('e', `${err.name}: ${err.message}\n`); end(1); return; }
    call(() => fn(me.process, cons, mkTimer(true), mkTimer(false), clear, clear));
  }
  runBtn.addEventListener('click', start);
  intBtn.addEventListener('click', () => cur?.sigint());
  $('#sig-undo', root).addEventListener('click', () => { ta.value = original; });
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') { e.preventDefault(); const i = ta.selectionStart; ta.setRangeText('  ', i, ta.selectionEnd, 'end'); }
  });
})();

/* ------------------------------------------------------------ 9節 設定を重ねる */
(() => {
  const root = $('#cfg-lab');
  if (!root) return;
  const SRC = { defaults: '既定の値', fromFile: '設定ファイル', fromEnv: '環境変数', fromArgs: '引数' };
  // 各印が、どの層のどの項目に何を入れるか
  const ITEMS = {
    'file-editor': ['fromFile', 'editor', 'code --wait'],
    'env-editor': ['fromEnv', 'editor', 'nano'],
    'env-color': ['fromEnv', 'color', false],
    'arg-dir': ['fromArgs', 'dir', '/tmp/m'],
    'arg-editor': ['fromArgs', 'editor', 'vim'],
  };
  const on = (k) => $(`[data-cfg="${k}"]`, root).checked;
  function draw() {
    const layers = { defaults: { editor: 'vi', dir: '/Users/alice/memos', color: true }, fromFile: {}, fromEnv: {}, fromArgs: {} };
    for (const [k, [layer, key, v]] of Object.entries(ITEMS)) if (on(k)) layers[layer][key] = v;
    // config-demo.mjs と同じ: 右に書いたものほど強い
    const config = { ...layers.defaults, ...layers.fromFile, ...layers.fromEnv, ...layers.fromArgs };
    const from = {};
    for (const layer of Object.keys(layers)) for (const key of Object.keys(layers[layer])) from[key] = layer;
    const env = [on('file-editor') ? 'XDG_CONFIG_HOME=/tmp/xdg' : '', on('env-editor') ? 'DEMO_EDITOR=nano' : '', on('env-color') ? 'NO_COLOR=1' : ''].filter(Boolean);
    const args = [on('arg-editor') ? '--editor vim' : '', on('arg-dir') ? '--dir /tmp/m' : ''].filter(Boolean);
    $('#cfg-cmd', root).innerHTML = `<span class="c">$ ${esc([...env, 'node samples/config-demo.mjs', ...args].join(' '))}</span>\n…\n結果: ${esc(JsLab.inspect(config))}`;
    $('#cfg-res', root).innerHTML = Object.keys(config).map((key) =>
      `<tr><th>${key}</th><td><code>${esc(JsLab.inspect(config[key]))}</code></td><td class="cfg-src ${from[key]}">${SRC[from[key]]}から</td></tr>`).join('');
    // 使われた値と、上書きされた値の印
    for (const [k, [layer, key]] of Object.entries(ITEMS)) {
      const label = $(`[data-cfg="${k}"]`, root).closest('.cfg-v');
      label.classList.toggle('lost', on(k) && from[key] !== layer);
      label.classList.toggle('win', on(k) && from[key] === layer);
    }
    $$('[data-layer="defaults"] .cfg-v', root).forEach((el, i) => {
      const key = ['editor', 'dir', 'color'][i];
      el.classList.toggle('lost', from[key] !== 'defaults');
      el.classList.toggle('win', from[key] === 'defaults');
    });
  }
  for (const c of $$('[data-cfg]', root)) c.addEventListener('change', draw);
  draw();
})();
})();
