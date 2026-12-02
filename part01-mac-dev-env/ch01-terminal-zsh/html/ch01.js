/* 第1章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch01/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s1-2-1": {"label": "1.2節 whoami", "panes": ["ターミナル"], "steps": [[0, "$", "whoami"], [0, "w", 250], [0, "n", "自分のユーザー名"], [0, "o", "alice"], [0, "$", "echo こんにちは"], [0, "w", 250], [0, "n", "echo は、後ろに書いたものをそのまま表示する"], [0, "o", "こんにちは"], [0, "$", "echo $SHELL"], [0, "w", 250], [0, "n", "$SHELL は「SHELL という変数の中身」。ログインしたときに使うシェル"], [0, "o", "/bin/zsh"]]},
  "te-s1-4-1": {"label": "1.4節 type ls", "panes": ["ターミナル"], "steps": [[0, "$", "type ls"], [0, "w", 250], [0, "o", "ls is /bin/ls                  # ディスクの上にあるプログラム（/bin フォルダの ls というファイル）"], [0, "$", "type cd"], [0, "w", 250], [0, "o", "cd is a shell builtin          # シェルの組み込みの機能"]]},
  "te-s2-3-1": {"label": "2.3節 pwd", "panes": ["ターミナル"], "steps": [[0, "$", "pwd"], [0, "w", 250], [0, "n", "今いる場所を表示する（print working directory）"], [0, "o", "/Users/alice"], [0, "$", "cd Desktop"], [0, "w", 250], [0, "n", "Desktop へ移動（相対パス）"], [0, "$", "pwd"], [0, "w", 250], [0, "o", "/Users/alice/Desktop"], [0, "$", "cd .."], [0, "w", 250], [0, "n", "1つ上へ"], [0, "$", "cd /usr/bin"], [0, "w", 250], [0, "n", "絶対パスで移動"], [0, "$", "pwd"], [0, "w", 250], [0, "o", "/usr/bin"], [0, "$", "cd -"], [0, "w", 250], [0, "n", "直前にいた場所へ戻る（移動した先を表示してくれる）"], [0, "o", "/Users/alice"], [0, "$", "cd"], [0, "w", 250], [0, "n", "何も書かなければ、ホームへ"]]},
  "te-s2-5-1": {"label": "2.5節 mkdir -p ~/dev/ch01 && cd ~/dev/ch01", "panes": ["ターミナル"], "steps": [[0, "$", "mkdir -p ~/dev/ch01 && cd ~/dev/ch01"], [0, "w", 250], [0, "$", "cp -R （ここに Finder から samples と exercises のフォルダをドラッグ） ."], [0, "w", 250], [0, "$", "ls"], [0, "w", 250], [0, "o", "exercises\tsamples"]]},
  "te-s3-1-1": {"label": "3.1節 cd ~/dev/ch01", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch01"], [0, "w", 250], [0, "$", "bash samples/make-playground.sh"], [0, "w", 250], [0, "n", "bash でスクリプトを動かす（9節）"], [0, "o", "作成しました: /Users/alice/dev/ch01/playground"], [0, "o", "中身を見るには: ls -laR \"/Users/alice/dev/ch01/playground\""], [0, "$", "cd playground"], [0, "w", 250]]},
  "te-s3-2-1": {"label": "3.2節 ls", "panes": ["ターミナル"], "steps": [[0, "$", "ls"], [0, "w", 250], [0, "o", "LICENSE\t\t\tdocs\t\t\tlogs\t\t\tmemo.txt\t\tsrc"], [0, "o", "My Documents\t\tdraft final v2.txt\tmeeting notes.txt\tphotos\t\t\ttodo.txt"], [0, "$", "ls -la"], [0, "w", 250], [0, "o", "total 24"], [0, "o", "drwxr-xr-x  13 alice  staff   416 11  7 10:00 ."], [0, "o", "drwxr-xr-x   5 alice  staff   160 11  7 10:00 .."], [0, "o", "-rw-r--r--   1 alice  staff     0 11  7 10:00 .hidden-config"], [0, "o", "-rw-r--r--   1 alice  staff    13 11  7 10:00 LICENSE"], [0, "o", "drwxr-xr-x   4 alice  staff   128 11  7 10:00 My Documents"], [0, "o", "..."], [0, "$", "ls photos"], [0, "w", 250], [0, "n", "パスを書くと、そのフォルダの中を表示する"], [0, "o", "IMG_0001.jpg\tIMG_0002.jpg\tIMG_0103.jpg\tscreenshot.png"]]},
  "te-s3-3-1": {"label": "3.3節 mkdir backup", "panes": ["ターミナル"], "steps": [[0, "$", "mkdir backup"], [0, "w", 250], [0, "n", "backup というフォルダを作る"], [0, "$", "mkdir backup/2026/11"], [0, "w", 250], [0, "n", "途中の 2026 がまだ無いので失敗する"], [0, "o", "mkdir: backup/2026: No such file or directory"], [0, "$", "mkdir -p backup/2026/11"], [0, "w", 250], [0, "n", "-p: 途中のフォルダもまとめて作る"], [0, "$", "touch notes.txt"], [0, "w", 250], [0, "n", "空のファイルを作る。もうあれば、更新した日時だけを今にする"], [0, "$", "ls -F backup"], [0, "w", 250], [0, "n", "-F: フォルダの後ろに / を付ける"], [0, "o", "2026/"]]},
  "te-s3-4-1": {"label": "3.4節 cp memo.txt memo-copy.txt", "panes": ["ターミナル"], "steps": [[0, "$", "cp memo.txt memo-copy.txt"], [0, "w", 250], [0, "n", "memo.txt をコピーして memo-copy.txt を作る"], [0, "$", "mv memo-copy.txt memo2.txt"], [0, "w", 250], [0, "n", "名前を変える"], [0, "$", "mv memo2.txt backup/"], [0, "w", 250], [0, "n", "backup フォルダの中へ移動する"], [0, "$", "cp docs backup/"], [0, "w", 250], [0, "n", "フォルダは、そのままではコピーされない"], [0, "o", "cp: docs is a directory (not copied)."], [0, "$", "cp -R docs backup/"], [0, "w", 250], [0, "n", "-R: フォルダを中身ごとコピーする"], [0, "$", "ls backup"], [0, "w", 250], [0, "o", "2026\tdocs\tmemo2.txt"]]},
  "te-s3-5-1": {"label": "3.5節 rm notes.txt", "panes": ["ターミナル"], "steps": [[0, "$", "rm notes.txt"], [0, "w", 250], [0, "n", "ファイルを消す"], [0, "$", "rm -i backup/memo2.txt"], [0, "w", 250], [0, "n", "-i: 消す前に確かめる。y で消す、n でやめる"], [0, "o", "remove backup/memo2.txt? y"], [0, "$", "rm -r backup"], [0, "w", 250], [0, "n", "-r: フォルダを中身ごと消す（recursive）"]]},
  "te-s3-6-1": {"label": "3.6節 cat LICENSE", "panes": ["ターミナル"], "steps": [[0, "$", "cat LICENSE"], [0, "w", 250], [0, "n", "中身を全部表示する"], [0, "o", "no extension"], [0, "$", "less logs/app-3.log"], [0, "w", 250], [0, "n", "長いファイルを1画面ずつ見る。スペースで次へ、q で終わる"], [0, "$", "head -n 3 logs/app-3.log"], [0, "w", 250], [0, "n", "最初の3行だけ（-n を省くと10行）"], [0, "o", "log line from day 3"], [0, "o", "log line from day 3"], [0, "o", "log line from day 3"], [0, "$", "tail -n 2 logs/error.log"], [0, "w", 250], [0, "n", "最後の2行だけ"], [0, "o", "error: something failed"]]},
  "te-s4-1-1": {"label": "4.1節 cd ~/dev/ch01/playground", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch01/playground"], [0, "w", 250], [0, "$", "echo *.txt"], [0, "w", 250], [0, "o", "draft final v2.txt meeting notes.txt memo.txt todo.txt"], [0, "$", "echo photos/IMG_00??.jpg"], [0, "w", 250], [0, "o", "photos/IMG_0001.jpg photos/IMG_0002.jpg"], [0, "$", "echo src/**/*.js"], [0, "w", 250], [0, "o", "src/app.js src/models/task.js src/routes/index.js src/routes/tasks.js"], [0, "$", "echo *.xyz"], [0, "w", 250], [0, "e", "zsh: no matches found: *.xyz"], [0, "$", "bash -c 'echo *.xyz'"], [0, "w", 250], [0, "n", "bash -c '…' は、bash に1行だけ動かさせる"], [0, "o", "*.xyz"]]},
  "te-s4-2-1": {"label": "4.2節 name=\"My Documents\"", "panes": ["ターミナル"], "steps": [[0, "$", "name=\"My Documents\""], [0, "w", 250], [0, "$", "echo $name"], [0, "w", 250], [0, "o", "My Documents"], [0, "$", "name = \"x\""], [0, "w", 250], [0, "n", "空白があると失敗する"], [0, "e", "zsh: command not found: name"]]},
  "te-s4-3-1": {"label": "4.3節 echo '$name'", "panes": ["ターミナル"], "steps": [[0, "$", "echo '$name'"], [0, "w", 250], [0, "n", "シングルクォートの中は、そのままの文字"], [0, "o", "$name"], [0, "$", "echo \"$name\""], [0, "w", 250], [0, "n", "ダブルクォートの中では、変数は置き換わる"], [0, "o", "My Documents"], [0, "$", "echo \"*.txt\""], [0, "w", 250], [0, "n", "ダブルクォートの中では、グロブは展開されない"], [0, "o", "*.txt"], [0, "$", "ls \"$name\""], [0, "w", 250], [0, "n", "\"My Documents\" が1つの引数として ls に渡る"], [0, "o", "履歴書.docx\t写真 一覧.txt"]]},
  "te-s5-2-1": {"label": "5.2節 cd ~/dev/ch01", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch01"], [0, "w", 250], [0, "$", "bash samples/streams-demo.sh"], [0, "w", 250], [0, "o", "これは stdout（標準出力）です"], [0, "o", "これは stderr（標準エラー出力）です"], [0, "$", "bash samples/streams-demo.sh > out.txt"], [0, "w", 250], [0, "n", "stdout はファイルへ。画面には stderr だけ"], [0, "o", "これは stderr（標準エラー出力）です"], [0, "$", "cat out.txt"], [0, "w", 250], [0, "o", "これは stdout（標準出力）です"], [0, "$", "bash samples/streams-demo.sh 2> err.txt"], [0, "w", 250], [0, "n", "stderr はファイルへ。画面には stdout だけ"], [0, "o", "これは stdout（標準出力）です"], [0, "$", "bash samples/streams-demo.sh &> all.txt"], [0, "w", 250], [0, "n", "両方ファイルへ。画面には何も出ない"], [0, "$", "bash samples/streams-demo.sh 2> /dev/null"], [0, "w", 250], [0, "n", "stderr を捨てる"], [0, "o", "これは stdout（標準出力）です"], [0, "$", "rm out.txt err.txt all.txt"], [0, "w", 250], [0, "n", "片付け"]]},
  "te-s5-3-1": {"label": "5.3節 cat > hello.txt <<'EOF'", "panes": ["ターミナル"], "steps": [[0, "$", "cat > hello.txt <<'EOF'"], [0, "w", 250], [0, "n", "次の行から、EOF とだけ書いた行の前までを stdin にする"], [0, "o", "こんにちは"], [0, "o", "二行目"], [0, "o", "EOF"], [0, "$", "cat hello.txt"], [0, "w", 250], [0, "o", "こんにちは"], [0, "o", "二行目"]]},
  "te-s5-3-2": {"label": "5.3節 date +%Y-%m-%d", "panes": ["ターミナル"], "steps": [[0, "$", "date +%Y-%m-%d"], [0, "w", 250], [0, "n", "+ の後ろで形を決める。%Y 年、%m 月、%d 日"], [0, "o", "2026-11-07"], [0, "$", "today=$(date +%Y-%m-%d)"], [0, "w", 250], [0, "n", "date の出力を、変数 today に入れる"], [0, "$", "echo \"今日は $today です\""], [0, "w", 250], [0, "o", "今日は 2026-11-07 です"], [0, "$", "echo \"ここには $(ls | wc -l) 個あります\""], [0, "w", 250], [0, "n", "パイプ（6節）も入れられる"]]},
  "te-s6-1-1": {"label": "6.1節 cd ~/dev/ch01", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch01"], [0, "w", 250], [0, "$", "ls samples | wc -l"], [0, "w", 250], [0, "n", "ls の結果を、wc -l（行を数える）に渡す → ファイルの数"], [0, "o", "      10"]]},
  "te-s6-2-1": {"label": "6.2節 head -n 2 samples/access.log", "panes": ["ターミナル"], "steps": [[0, "$", "head -n 2 samples/access.log"], [0, "w", 250], [0, "o", "203.0.113.5 - - [04/Nov/2026:09:03:15 +0900] \"GET /static/style.css HTTP/1.1\" 200 911"], [0, "o", "203.0.113.5 - - [04/Nov/2026:09:04:22 +0900] \"GET /static/app.js HTTP/1.1\" 304 0"]]},
  "te-s6-2-2": {"label": "6.2節 grep POST samples/access.log | head -n 2", "panes": ["ターミナル"], "steps": [[0, "$", "grep POST samples/access.log | head -n 2"], [0, "w", 250], [0, "n", "POST を含む行（の最初の2行）"], [0, "$", "grep -c POST samples/access.log"], [0, "w", 250], [0, "n", "-c: 行の代わりに、あてはまった行の数（count）"], [0, "o", "12"], [0, "$", "grep -v GET samples/access.log | wc -l"], [0, "w", 250], [0, "n", "-v: 含まない行を通す（invert）"], [0, "o", "      13"], [0, "$", "grep -i post samples/access.log | wc -l"], [0, "w", 250], [0, "n", "-i: 大文字と小文字を区別しない（ignore case）"], [0, "o", "      12"], [0, "$", "wc -l < samples/access.log"], [0, "w", 250], [0, "n", "< で stdin から読ませると、ファイル名を表示しない"], [0, "o", "      80"]]},
  "te-s6-2-3": {"label": "6.2節 echo \"a:b:c\" | tr ':' '\\n'", "panes": ["ターミナル"], "steps": [[0, "$", "echo \"a:b:c\" | tr ':' '\\n'"], [0, "w", 250], [0, "n", ": を改行（\\n）に置き換える"], [0, "o", "a"], [0, "o", "b"], [0, "o", "c"], [0, "$", "echo \"a b c\" | tr -d ' '"], [0, "w", 250], [0, "n", "空白を消す"], [0, "o", "abc"], [0, "$", "echo \"a1b22\" | tr -d '0-9'"], [0, "w", 250], [0, "n", "0-9 は「0〜9 のすべての数字」。数字を消す"], [0, "o", "ab"]]},
  "te-s6-2-4": {"label": "6.2節 printf 'b\\na\\nb\\nb\\n' | sort | uniq -c", "panes": ["ターミナル"], "steps": [[0, "$", "printf 'b\\na\\nb\\nb\\n' | sort | uniq -c"], [0, "w", 250], [0, "n", "printf は \\n を改行にして表示する"], [0, "o", "   1 a"], [0, "o", "   3 b"], [0, "$", "printf 'b\\na\\nb\\nb\\n' | uniq -c"], [0, "w", 250], [0, "n", "sort しないと、離れた b はまとまらない"], [0, "o", "   1 b"], [0, "o", "   1 a"], [0, "o", "   2 b"]]},
  "te-s6-2-5": {"label": "6.2節 echo \"2026-11-07\" | cut -d '-' -f 1", "panes": ["ターミナル"], "steps": [[0, "$", "echo \"2026-11-07\" | cut -d '-' -f 1"], [0, "w", 250], [0, "n", "- で区切った1番目"], [0, "o", "2026"], [0, "$", "head -n 1 samples/access.log | cut -d ' ' -f 1"], [0, "w", 250], [0, "n", "空白で区切った1番目（IP アドレス）"], [0, "o", "203.0.113.5"], [0, "$", "head -n 1 samples/access.log | cut -d: -f2"], [0, "w", 250], [0, "n", ": で区切った2番目（日時の「時」）"], [0, "o", "09"]]},
  "te-s6-3-1": {"label": "6.3節 awk '{print $7}' samples/access.log | head -n 3", "panes": ["ターミナル"], "steps": [[0, "$", "awk '{print $7}' samples/access.log | head -n 3"], [0, "w", 250], [0, "n", "① 7列目（パス）だけにする"], [0, "o", "/static/style.css"], [0, "o", "/static/app.js"], [0, "o", "/"], [0, "$", "awk '{print $7}' samples/access.log | sort | head -n 3"], [0, "w", 250], [0, "n", "② 並べ替えて、同じものを隣どうしに"], [0, "o", "/"], [0, "o", "/"], [0, "o", "/"], [0, "$", "awk '{print $7}' samples/access.log | sort | uniq -c | head -n 3"], [0, "w", 250], [0, "n", "③ まとめて数える"], [0, "o", "  11 /"], [0, "o", "   4 /about"], [0, "o", "   4 /admin"], [0, "$", "awk '{print $7}' samples/access.log | sort | uniq -c | sort -rn | head -n 5"], [0, "w", 250], [0, "n", "④ 多い順に5つ"], [0, "o", "  18 /tasks"], [0, "o", "  12 /static/app.js"], [0, "o", "  11 /"], [0, "o", "   7 /api/report"], [0, "o", "   6 /login"]]},
  "te-s6-4-1": {"label": "6.4節 awk '{print $1, $9}' samples/access.log | head -n 2", "panes": ["ターミナル"], "steps": [[0, "$", "awk '{print $1, $9}' samples/access.log | head -n 2"], [0, "w", 250], [0, "n", "IP とステータスコード"], [0, "o", "203.0.113.5 200"], [0, "o", "203.0.113.5 304"], [0, "$", "awk '$9 == 404' samples/access.log | wc -l"], [0, "w", 250], [0, "n", "404 の件数"], [0, "o", "      10"], [0, "$", "awk '$9 >= 500' samples/access.log | wc -l"], [0, "w", 250], [0, "n", "5xx の件数"], [0, "o", "       7"], [0, "$", "awk '{sum += $10} END {print sum}' samples/access.log"], [0, "w", 250], [0, "n", "10列目（大きさ）の合計"], [0, "o", "373903"], [0, "$", "awk '{sum += $10} END {print sum / NR}' samples/access.log"], [0, "w", 250], [0, "n", "平均（合計 ÷ 行数）"], [0, "o", "4673.79"]]},
  "te-s7-1-1": {"label": "7.1節 ls /存在しない", "panes": ["ターミナル"], "steps": [[0, "$", "ls /存在しない"], [0, "w", 250], [0, "o", "ls: /存在しない: No such file or directory"], [0, "$", "echo $?"], [0, "w", 250], [0, "o", "1"], [0, "$", "ls / > /dev/null"], [0, "w", 250], [0, "$", "echo $?"], [0, "w", 250], [0, "o", "0"], [0, "$", "grep POST samples/access.log > /dev/null; echo $?"], [0, "w", 250], [0, "n", "; は「前が成功しても失敗しても、次を動かす」"], [0, "o", "0"], [0, "$", "grep PUT samples/access.log > /dev/null; echo $?"], [0, "w", 250], [0, "n", "grep は、見つからなければ 1"], [0, "o", "1"]]},
  "te-s7-2-1": {"label": "7.2節 mkdir -p tmp && cd tmp && pwd", "panes": ["ターミナル"], "steps": [[0, "$", "mkdir -p tmp && cd tmp && pwd"], [0, "w", 250], [0, "n", "&& : 左が成功したときだけ、右を動かす"], [0, "o", "/Users/alice/dev/ch01/tmp"], [0, "$", "cd .."], [0, "w", 250], [0, "$", "cd nowhere || echo \"移動できませんでした\" >&2"], [0, "w", 250], [0, "n", "|| : 左が失敗したときだけ、右を動かす"], [0, "o", "cd: no such file or directory: nowhere"], [0, "o", "移動できませんでした"], [0, "$", "(cd samples && ls | wc -l); pwd"], [0, "w", 250], [0, "n", "( ) の中は別のシェル（サブシェル）で動く"], [0, "o", "      10"], [0, "o", "/Users/alice/dev/ch01"]]},
  "te-s8-2-1": {"label": "8.2節 cd ~/dev/ch01/playground", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch01/playground"], [0, "w", 250], [0, "$", "touch run.sh secret.txt"], [0, "w", 250], [0, "$", "ls -l run.sh"], [0, "w", 250], [0, "o", "-rw-r--r--  1 alice  staff  0 11  7 10:00 run.sh"], [0, "$", "chmod +x run.sh"], [0, "w", 250], [0, "n", "記号で: 全員に x（実行）を足す"], [0, "$", "ls -l run.sh"], [0, "w", 250], [0, "o", "-rwxr-xr-x  1 alice  staff  0 11  7 10:00 run.sh"], [0, "$", "chmod 600 secret.txt"], [0, "w", 250], [0, "n", "数で: rw------- にする（持ち主だけが読み書きできる）"], [0, "$", "ls -l secret.txt"], [0, "w", 250], [0, "o", "-rw-------  1 alice  staff  0 11  7 10:00 secret.txt"], [0, "$", "chmod go-w,u+x secret.txt"], [0, "w", 250], [0, "n", "記号で: グループとその他から w を外し、持ち主に x を足す"]]},
  "te-s9-1-1": {"label": "9.1節 cd ~/dev/ch01", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch01"], [0, "w", 250], [0, "$", "cat > hello.sh <<'EOF'"], [0, "w", 250], [0, "o", "#!/usr/bin/env bash"], [0, "o", "echo \"こんにちは、$USER さん\""], [0, "o", "echo \"今は $(pwd) にいます\""], [0, "o", "EOF"], [0, "$", "bash hello.sh"], [0, "w", 250], [0, "n", "bash にファイルを読ませて、書いてあるコマンドを順に動かす"], [0, "o", "こんにちは、alice さん"], [0, "o", "今は /Users/alice/dev/ch01 にいます"], [0, "$", "./hello.sh"], [0, "w", 250], [0, "n", "ファイルの名前だけで動かすには、実行の権限が要る"], [0, "e", "zsh: permission denied: ./hello.sh"], [0, "$", "chmod +x hello.sh"], [0, "w", 250], [0, "$", "./hello.sh"], [0, "w", 250], [0, "o", "こんにちは、alice さん"], [0, "o", "今は /Users/alice/dev/ch01 にいます"]]},
  "te-s9-3-1": {"label": "9.3節 cat > count.sh <<'EOF'", "panes": ["ターミナル"], "steps": [[0, "$", "cat > count.sh <<'EOF'"], [0, "w", 250], [0, "o", "#!/usr/bin/env bash"], [0, "o", "if [[ $# -lt 1 ]]; then"], [0, "o", "  echo \"使い方: $0 ファイル\" >&2"], [0, "o", "  exit 1"], [0, "o", "fi"], [0, "o", "if [[ ! -f \"$1\" ]]; then"], [0, "o", "  echo \"ファイルがありません: $1\" >&2"], [0, "o", "  exit 1"], [0, "o", "fi"], [0, "o", "echo \"$1 は $(wc -l < \"$1\" | tr -d ' ') 行です\""], [0, "o", "EOF"], [0, "$", "bash count.sh samples/access.log"], [0, "w", 250], [0, "o", "samples/access.log は 80 行です"], [0, "$", "bash count.sh; echo \"exit=$?\""], [0, "w", 250], [0, "o", "使い方: count.sh ファイル"], [0, "o", "exit=1"], [0, "$", "bash count.sh nothing.txt 2> /dev/null; echo \"exit=$?\""], [0, "w", 250], [0, "o", "exit=1"]]},
  "te-s9-4-1": {"label": "9.4節 cat > list.sh <<'EOF'", "panes": ["ターミナル"], "steps": [[0, "$", "cat > list.sh <<'EOF'"], [0, "w", 250], [0, "o", "#!/usr/bin/env bash"], [0, "o", "set -euo pipefail"], [0, "o", "target=\"${1:-.}\"                 # 1つ目の引数。無ければ \".\"（今いる場所）"], [0, "o", "for f in \"$target\"/*; do"], [0, "o", "  if [[ -f \"$f\" ]]; then"], [0, "o", "    echo \"$(basename \"$f\"): $(wc -l < \"$f\" | tr -d ' ') 行\""], [0, "o", "  fi"], [0, "o", "done"], [0, "o", "EOF"], [0, "$", "bash list.sh playground/logs"], [0, "w", 250], [0, "o", "app-1.log: 200 行"], [0, "o", "app-2.log: 400 行"], [0, "o", "app-3.log: 600 行"], [0, "o", "error.log: 1 行"]]},
  "te-s10-1-1": {"label": "10.1節 cd ~/dev/ch01", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch01"], [0, "w", 250], [0, "$", "cat > greet.sh <<'EOF'"], [0, "w", 250], [0, "o", "#!/usr/bin/env bash"], [0, "o", "echo \"GREETING は「${GREETING:-（なし）}」です\""], [0, "o", "EOF"], [0, "$", "GREETING=hello"], [0, "w", 250], [0, "n", "シェル変数"], [0, "$", "echo $GREETING"], [0, "w", 250], [0, "n", "このシェルの中では見える"], [0, "o", "hello"], [0, "$", "bash greet.sh"], [0, "w", 250], [0, "n", "子のプロセス（bash）には渡らない"], [0, "o", "GREETING は「（なし）」です"], [0, "$", "export GREETING"], [0, "w", 250], [0, "n", "環境変数にする"], [0, "$", "bash greet.sh"], [0, "w", 250], [0, "o", "GREETING は「hello」です"], [0, "$", "GREETING=やあ bash greet.sh"], [0, "w", 250], [0, "n", "そのコマンドにだけ渡す"], [0, "o", "GREETING は「やあ」です"], [0, "$", "unset GREETING"], [0, "w", 250], [0, "n", "変数を消す"]]},
  "te-s10-2-1": {"label": "10.2節 echo $PATH | tr ':' '\\n'", "panes": ["ターミナル"], "steps": [[0, "$", "echo $PATH | tr ':' '\\n'"], [0, "w", 250], [0, "n", ": を改行にして、1行に1つずつ（6.2節の tr）"], [0, "o", "/opt/homebrew/bin"], [0, "o", "/opt/homebrew/sbin"], [0, "o", "/usr/local/bin"], [0, "o", "/usr/bin"], [0, "o", "/bin"], [0, "o", "/usr/sbin"], [0, "o", "/sbin"], [0, "$", "which git"], [0, "w", 250], [0, "n", "実際に使われる git の場所"], [0, "o", "/opt/homebrew/bin/git"], [0, "$", "which -a git"], [0, "w", 250], [0, "n", "-a: PATH の中の候補をすべて（all）"], [0, "o", "/opt/homebrew/bin/git"], [0, "o", "/usr/bin/git"], [0, "$", "bash samples/show-path.sh"], [0, "w", 250], [0, "n", "探される順番と、無いフォルダに ✗ を付けて表示する"], [0, "o", " 1 /opt/homebrew/bin"], [0, "o", " 2 /opt/homebrew/sbin"], [0, "o", " ..."]]},
  "te-s11-2-1": {"label": "11.2節 touch ~/.zshrc", "panes": ["ターミナル"], "steps": [[0, "$", "touch ~/.zshrc"], [0, "w", 250], [0, "n", "まだ無いときのために（あれば日時が変わるだけ）"], [0, "$", "cp ~/.zshrc ~/.zshrc.backup"], [0, "w", 250], [0, "n", "バックアップ"], [0, "$", "echo \"alias ll='ls -lahF'\" >> ~/.zshrc"], [0, "w", 250], [0, "n", ">> で最後に足す（> にすると中身が消える）"], [0, "$", "tail -n 1 ~/.zshrc"], [0, "w", 250], [0, "o", "alias ll='ls -lahF'"], [0, "$", "ll"], [0, "w", 250], [0, "n", "まだ効かない（今のシェルは、足す前の .zshrc を読んだ）"], [0, "e", "zsh: command not found: ll"], [0, "$", "source ~/.zshrc"], [0, "w", 250], [0, "n", "今のシェルに .zshrc を読み込み直させる"], [0, "$", "ll"], [0, "w", 250], [0, "$", "type ll"], [0, "w", 250], [0, "o", "ll is an alias for ls -lahF"]]},
  "te-s11-3-1": {"label": "11.3節 cat >> ~/.zshrc <<'EOF'", "panes": ["ターミナル"], "steps": [[0, "$", "cat >> ~/.zshrc <<'EOF'"], [0, "w", 250], [0, "o", ""], [0, "o", "# mkcd フォルダ: フォルダを作って、そこへ移動する"], [0, "o", "mkcd() {"], [0, "o", "  mkdir -p \"$1\" && cd \"$1\""], [0, "o", "}"], [0, "o", "EOF"], [0, "$", "source ~/.zshrc"], [0, "w", 250], [0, "$", "mkcd ~/dev/ch01/playground/new/folder"], [0, "w", 250], [0, "$", "pwd"], [0, "w", 250], [0, "o", "/Users/alice/dev/ch01/playground/new/folder"], [0, "$", "type mkcd"], [0, "w", 250], [0, "o", "mkcd is a shell function"]]},
  "te-s11-4-1": {"label": "11.4節 mkdir -p ~/.local/bin", "panes": ["ターミナル"], "steps": [[0, "$", "mkdir -p ~/.local/bin"], [0, "w", 250], [0, "$", "cp ~/dev/ch01/count.sh ~/.local/bin/count"], [0, "w", 250], [0, "n", "拡張子を外した名前にする"], [0, "$", "chmod +x ~/.local/bin/count"], [0, "w", 250], [0, "$", "touch ~/.zprofile && cp ~/.zprofile ~/.zprofile.backup"], [0, "w", 250], [0, "$", "grep -c '.local/bin' ~/.zprofile"], [0, "w", 250], [0, "n", "もう書いてあるか（0 ならまだ）"], [0, "o", "0"], [0, "$", "echo 'export PATH=\"$HOME/.local/bin:$PATH\"' >> ~/.zprofile"], [0, "w", 250], [0, "n", "0 のときだけ、1回だけ打つ"], [0, "$", "exec zsh -l"], [0, "w", 250], [0, "n", ".zprofile を読み直す"], [0, "$", "cd ~ && which count"], [0, "w", 250], [0, "o", "/Users/alice/.local/bin/count"], [0, "$", "count ~/dev/ch01/samples/access.log"], [0, "w", 250], [0, "o", "/Users/alice/dev/ch01/samples/access.log は 80 行です"]]},
  "ex-ex-1": {"label": "cd ~/dev/ch01", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch01"], [0, "w", 250], [0, "$", "ls"], [0, "w", 250], [0, "o", "exercises\tplayground\tsamples\t..."], [0, "$", "bash samples/make-playground.sh"], [0, "w", 250], [0, "n", "playground が無いときだけ"]]},
  "ex-ex8-1": {"label": "問題8 bash port.sh", "panes": ["ターミナル"], "steps": [[0, "$", "bash port.sh"], [0, "w", 250], [0, "o", "ポート 3000 で待ち受けます"], [0, "$", "PORT=8080 bash port.sh"], [0, "w", 250], [0, "o", "ポート 8080 で待ち受けます"], [0, "$", "PORT=abc bash port.sh; echo \"exit=$?\""], [0, "w", 250], [0, "o", "PORT は数字にしてください: abc"], [0, "o", "exit=1"], [0, "$", "PORT=9000"], [0, "w", 250], [0, "n", "export していない"], [0, "$", "bash port.sh"], [0, "w", 250], [0, "n", "何が表示されるか、予想してから確かめる"], [0, "$", "export PORT"], [0, "w", 250], [0, "$", "bash port.sh"], [0, "w", 250], [0, "$", "unset PORT"], [0, "w", 250]]},
  "ex-ex10-1": {"label": "問題10 log-summary samples/access.log", "panes": ["ターミナル"], "steps": [[0, "$", "log-summary samples/access.log"], [0, "w", 250], [0, "o", "ファイル: samples/access.log"], [0, "o", "リクエスト数: 80"], [0, "o", "4xx の件数: 17"], [0, "o", "5xx の件数: 7"], [0, "o", "アクセスの多いパス（上位3件）:"], [0, "o", "  18 /tasks"], [0, "o", "  12 /static/app.js"], [0, "o", "  11 /"], [0, "o", "警告: 5xx が 7 件あります"]]},
  "so-intro-1": {"label": "cd ~/dev/ch01/playground/src/routes", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch01/playground/src/routes"], [0, "w", 250], [0, "$", "pwd"], [0, "w", 250], [0, "o", "/Users/alice/dev/ch01/playground/src/routes   # 1. ~ ではなく、/ から始まる絶対パスで表示される"], [0, "$", "cd ../../docs"], [0, "w", 250], [0, "n", "2. routes → src → playground と2つ上がってから docs へ"], [0, "$", "cd -"], [0, "w", 250], [0, "n", "3. 直前にいた場所（src/routes）へ戻る"], [0, "o", "~/dev/ch01/playground/src/routes"], [0, "$", "cd ~/dev/ch01/playground"], [0, "w", 250], [0, "$", "ls -a"], [0, "w", 250], [0, "n", "4. .hidden-config は ls -a にだけ出る"], [0, "$", "ls \"My Documents\""], [0, "w", 250], [0, "n", "5. クォート"], [0, "$", "ls My\\ Documents"], [0, "w", 250], [0, "n", "5. \\ で空白をエスケープ"], [0, "$", "ls My Documents"], [0, "w", 250], [0, "o", "ls: My: No such file or directory"], [0, "o", "ls: Documents: No such file or directory"]]},
  "so-intro-2": {"label": "cd ~/dev/ch01/playground", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch01/playground"], [0, "w", 250], [0, "$", "mkdir -p backup/2026/11"], [0, "w", 250], [0, "n", "1. -p で途中の backup と 2026 も作る"], [0, "$", "cp memo.txt backup/2026/11/"], [0, "w", 250], [0, "n", "2."], [0, "$", "mv backup/2026/11/memo.txt backup/2026/11/memo-old.txt # 3. mv は「移動」と「名前の変更」の両方に使う"], [0, "w", 250], [0, "$", "cp -R docs backup/"], [0, "w", 250], [0, "n", "4. -R でフォルダごと"], [0, "$", "rm -i backup/2026/11/memo-old.txt"], [0, "w", 250], [0, "n", "5."], [0, "o", "remove backup/2026/11/memo-old.txt? n"], [0, "$", "ls backup/2026/11"], [0, "w", 250], [0, "o", "memo-old.txt"], [0, "$", "rm -i backup/2026/11/memo-old.txt"], [0, "w", 250], [0, "o", "remove backup/2026/11/memo-old.txt? y"], [0, "$", "mkdir src/{lib,tests}"], [0, "w", 250], [0, "n", "6. ブレース展開で2つの引数になる"], [0, "$", "ls src"], [0, "w", 250], [0, "o", "app.js\tlib\tmodels\troutes\ttests"]]},
  "so-intro-3": {"label": "cd ~/dev/ch01/playground", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch01/playground"], [0, "w", 250], [0, "$", "echo photos/*.jpg"], [0, "w", 250], [0, "n", "1."], [0, "o", "photos/IMG_0001.jpg photos/IMG_0002.jpg photos/IMG_0103.jpg"], [0, "$", "echo logs/app-?.log"], [0, "w", 250], [0, "n", "2. ? はちょうど1文字（logs/app-[123].log でもよい）"], [0, "o", "logs/app-1.log logs/app-2.log logs/app-3.log"], [0, "$", "echo src/**/*.js"], [0, "w", 250], [0, "n", "3."], [0, "o", "src/app.js src/models/task.js src/routes/index.js src/routes/tasks.js"], [0, "$", "echo *\\ *.txt"], [0, "w", 250], [0, "n", "4. \"* *.txt\" とクォートすると、グロブも止まってしまう"], [0, "o", "draft final v2.txt meeting notes.txt"]]},
  "so-intro-4": {"label": "bash samples/streams-demo.sh; echo $?", "panes": ["ターミナル"], "steps": [[0, "$", "bash samples/streams-demo.sh; echo $?"], [0, "w", 250], [0, "n", "1."], [0, "o", "これは stdout（標準出力）です"], [0, "o", "これは stderr（標準エラー出力）です"], [0, "o", "3"], [0, "$", "bash samples/streams-demo.sh > out.txt"], [0, "w", 250], [0, "n", "2. 画面には stderr の行だけが出る"], [0, "o", "これは stderr（標準エラー出力）です"], [0, "$", "bash samples/streams-demo.sh 2> err.txt"], [0, "w", 250], [0, "n", "3. 画面には stdout の行だけ"], [0, "o", "これは stdout（標準出力）です"], [0, "$", "bash samples/streams-demo.sh &> all.txt"], [0, "w", 250], [0, "n", "4. または > all.txt 2>&1"], [0, "$", "bash samples/streams-demo.sh >> log.txt"], [0, "w", 250], [0, "n", "5. 3回打つ（↑ キーで呼び出すと楽）"], [0, "$", "wc -l log.txt"], [0, "w", 250], [0, "o", "       3 log.txt"], [0, "$", "bash samples/streams-demo.sh | cat; echo $?"], [0, "w", 250], [0, "n", "6."], [0, "o", "これは stdout（標準出力）です"], [0, "o", "これは stderr（標準エラー出力）です"], [0, "o", "0"], [0, "$", "rm out.txt err.txt all.txt log.txt"], [0, "w", 250], [0, "n", "7."]]},
  "so-intro-5": {"label": "wc -l samples/access.log", "panes": ["ターミナル"], "steps": [[0, "$", "wc -l samples/access.log"], [0, "w", 250], [0, "n", "1."], [0, "o", "      80 samples/access.log"], [0, "$", "grep -c POST samples/access.log"], [0, "w", 250], [0, "n", "2."], [0, "o", "12"], [0, "$", "awk '$9 == 404' samples/access.log | wc -l"], [0, "w", 250], [0, "n", "3."], [0, "o", "      10"], [0, "$", "awk '{print $9}' samples/access.log | sort | uniq -c"], [0, "w", 250], [0, "n", "4."], [0, "o", "  38 200"], [0, "o", "   4 201"], [0, "o", "   1 204"], [0, "o", "   5 302"], [0, "o", "   8 304"], [0, "o", "   2 400"], [0, "o", "   1 401"], [0, "o", "   4 403"], [0, "o", "  10 404"], [0, "o", "   4 500"], [0, "o", "   3 503"], [0, "$", "awk '{print $1}' samples/access.log | sort | uniq -c | sort -rn | head -n 3"], [0, "w", 250], [0, "n", "5."], [0, "o", "  32 203.0.113.5"], [0, "o", "  21 198.51.100.23"], [0, "o", "  13 192.0.2.77"], [0, "$", "awk '$9 == 404 {print $7}' samples/access.log | sort | uniq -c | sort -rn"], [0, "w", 250], [0, "n", "6."], [0, "o", "   4 /tasks/999"], [0, "o", "   3 /wp-login.php"], [0, "o", "   3 /favicon.ico"]]},
  "so-intro-6": {"label": "cd ~/dev/ch01/playground", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch01/playground"], [0, "w", 250], [0, "$", "touch a.sh b.txt c.txt"], [0, "w", 250], [0, "$", "chmod u+x a.sh"], [0, "w", 250], [0, "n", "持ち主（u）に x を足す"], [0, "$", "chmod 600 b.txt"], [0, "w", 250], [0, "n", "rw- --- ---"], [0, "$", "chmod a-w c.txt"], [0, "w", 250], [0, "n", "全員（a）から w を外す（chmod -w c.txt でもよい）"], [0, "$", "ls -l a.sh b.txt c.txt"], [0, "w", 250], [0, "o", "-rwxr--r--  1 alice  staff  0 11  7 10:00 a.sh"], [0, "o", "-rw-------  1 alice  staff  0 11  7 10:00 b.txt"], [0, "o", "-r--r--r--  1 alice  staff  0 11  7 10:00 c.txt"]]},
  "so-intro-7": {"label": "echo hi > c.txt", "panes": ["ターミナル"], "steps": [[0, "$", "echo hi > c.txt"], [0, "w", 250], [0, "e", "zsh: permission denied: c.txt"]]},
  "so-intro-8": {"label": "./exercises/broken-script.sh", "panes": ["ターミナル"], "steps": [[0, "$", "./exercises/broken-script.sh"], [0, "w", 250], [0, "e", "zsh: permission denied: ./exercises/broken-script.sh"], [0, "$", "bash exercises/broken-script.sh"], [0, "w", 250], [0, "o", "exercises/broken-script.sh: line 2: cd: $'~\\r': No such file or directory"], [0, "o", "…（表示が崩れたり、ホームではない場所のファイルを数えたりする）"]]},
  "so-intro-9": {"label": "echo '#!/usr/bin/env bash' > fixed.sh", "panes": ["ターミナル"], "steps": [[0, "$", "echo '#!/usr/bin/env bash' > fixed.sh"], [0, "w", 250], [0, "n", "1行目に shebang を書く（> で新しく作る）"], [0, "$", "tr -d '\\r' < exercises/broken-script.sh >> fixed.sh"], [0, "w", 250], [0, "n", "\\r を消した中身を、後ろに足す（>>）"], [0, "$", "chmod +x fixed.sh"], [0, "w", 250], [0, "n", "実行権限を付ける"], [0, "$", "./fixed.sh"], [0, "w", 250], [0, "o", "今日は 2026-11-07 です"], [0, "o", "ホームには 12 個のファイル/フォルダがあります"], [0, "$", "file fixed.sh"], [0, "w", 250], [0, "n", "with CRLF line terminators と出なくなる"]]},
  "so-intro-10": {"label": "PORT=9000", "panes": ["ターミナル"], "steps": [[0, "$", "PORT=9000"], [0, "w", 250], [0, "n", "シェル変数"], [0, "$", "bash port.sh"], [0, "w", 250], [0, "o", "ポート 3000 で待ち受けます            # 子のプロセス（bash）には渡らない"], [0, "$", "export PORT"], [0, "w", 250], [0, "$", "bash port.sh"], [0, "w", 250], [0, "o", "ポート 9000 で待ち受けます            # 環境変数になったので渡る"], [0, "$", "unset PORT"], [0, "w", 250], [0, "$", "echo $PATH | tr ':' '\\n' | wc -l"], [0, "w", 250], [0, "n", "PATH のフォルダの数（数は Mac によって違う）"], [0, "o", "       9"]]},
  "so-intro-11": {"label": "cp ~/.zshrc ~/.zshrc.backup", "panes": ["ターミナル"], "steps": [[0, "$", "cp ~/.zshrc ~/.zshrc.backup"], [0, "w", 250], [0, "$", "type ll mkcd"], [0, "w", 250], [0, "n", "1."], [0, "o", "ll is an alias for ls -lahF"], [0, "o", "mkcd is a shell function"], [0, "$", "cat >> ~/.zshrc <<'EOF'"], [0, "w", 250], [0, "n", "2. bak を足す（open -e ~/.zshrc で開いて書いてもよい）"], [0, "o", ""], [0, "o", "# bak ファイル: ファイル名.YYYY-MM-DD.bak という名前でコピーを作る"], [0, "o", "bak() {"], [0, "o", "  if [[ $# -lt 1 ]]; then"], [0, "o", "    echo \"使い方: bak ファイル\" >&2"], [0, "o", "    return 1"], [0, "o", "  fi"], [0, "o", "  cp -i \"$1\" \"$1.$(date +%Y-%m-%d).bak\""], [0, "o", "}"], [0, "o", "EOF"], [0, "$", "source ~/.zshrc"], [0, "w", 250], [0, "$", "cd ~/dev/ch01/playground && bak memo.txt && ls memo.txt.*"], [0, "w", 250], [0, "o", "memo.txt.2026-11-07.bak"], [0, "$", "bak; echo $?"], [0, "w", 250], [0, "o", "使い方: bak ファイル"], [0, "o", "1"]]},
  "so-intro-12": {"label": "mkdir -p ~/.local/bin", "panes": ["ターミナル"], "steps": [[0, "$", "mkdir -p ~/.local/bin"], [0, "w", 250], [0, "$", "cp log-summary.sh ~/.local/bin/log-summary"], [0, "w", 250], [0, "$", "chmod +x ~/.local/bin/log-summary"], [0, "w", 250], [0, "$", "which log-summary"], [0, "w", 250], [0, "n", "本文11.4節で PATH に足してあれば見つかる"], [0, "o", "/Users/alice/.local/bin/log-summary"], [0, "$", "log-summary samples/access.log; echo \"exit=$?\""], [0, "w", 250], [0, "o", "ファイル: samples/access.log"], [0, "o", "リクエスト数: 80"], [0, "o", "4xx の件数: 17"], [0, "o", "5xx の件数: 7"], [0, "o", "アクセスの多いパス（上位3件）:"], [0, "o", "  18 /tasks"], [0, "o", "  12 /static/app.js"], [0, "o", "  11 /"], [0, "o", "警告: 5xx が 7 件あります"], [0, "o", "exit=2"], [0, "$", "awk '$9 < 500' samples/access.log > ok.log"], [0, "w", 250], [0, "$", "log-summary ok.log > /dev/null; echo \"exit=$?\""], [0, "w", 250], [0, "o", "exit=0"]]},
  "so-intro-13": {"label": "bash samples/streams-demo.sh > both.txt 2>&1", "panes": ["ターミナル"], "steps": [[0, "$", "bash samples/streams-demo.sh > both.txt 2>&1"], [0, "w", 250], [0, "n", "画面には何も出ない。both.txt に2行"], [0, "$", "bash samples/streams-demo.sh 2>&1 > both.txt"], [0, "w", 250], [0, "n", "画面に stderr の行が出る。both.txt には stdout の1行だけ"], [0, "o", "これは stderr（標準エラー出力）です"]]},
  "so-intro-14": {"label": "bash samples/streams-demo.sh 2>&1 > /dev/null | wc -l", "panes": ["ターミナル"], "steps": [[0, "$", "bash samples/streams-demo.sh 2>&1 > /dev/null | wc -l"], [0, "w", 250], [0, "o", "       1"]]},
  "so-intro-15": {"label": "awk '{sum += $10} END {print \"合計:\", sum, \"平均:\", sum / NR}' samples/access.log", "panes": ["ターミナル"], "steps": [[0, "$", "awk '{sum += $10} END {print \"合計:\", sum, \"平均:\", sum / NR}' samples/access.log"], [0, "w", 250], [0, "o", "合計: 373903 平均: 4673.79"]]},
  "so-intro-16": {"label": "cut -d: -f2 samples/access.log | sort | uniq -c", "panes": ["ターミナル"], "steps": [[0, "$", "cut -d: -f2 samples/access.log | sort | uniq -c"], [0, "w", 250], [0, "o", "  17 09"], [0, "o", "  14 10"], [0, "o", "  18 11"], [0, "o", "  15 12"], [0, "o", "  16 13"]]},
  "so-intro-17": {"label": "awk '$9 >= 500 {print $1, $7}' samples/access.log", "panes": ["ターミナル"], "steps": [[0, "$", "awk '$9 >= 500 {print $1, $7}' samples/access.log"], [0, "w", 250], [0, "o", "203.0.113.5 /api/report"], [0, "o", "203.0.113.5 /api/report"], [0, "o", "198.51.100.9 /api/report"], [0, "o", "203.0.113.5 /api/report"], [0, "o", "192.0.2.77 /api/report"], [0, "o", "203.0.113.5 /api/report"], [0, "o", "198.51.100.23 /api/report"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "terminal", "term": "ターミナル", "en": "terminal", "match": ["ターミナル"], "mark": false, "ref": "#s1-1", "refLabel": "1.1節", "short": "文字を表示し、キーボードの入力を受け取る「窓」のアプリ。ターミナル.app、iTerm2、VS Code の統合ターミナルなど。", "more": "中で動いているシェルと混同しやすい。窓はターミナル、コマンドを読んで動かすのはシェル。"},
  {"id": "shell", "term": "シェル", "en": "shell", "match": ["シェル"], "mark": false, "ref": "#s1-1", "refLabel": "1.1節", "short": "打ったコマンドを読み、展開してから、プログラムを動かすプログラム。Mac の標準は zsh。"},
  {"id": "zsh", "term": "zsh", "en": "Z shell", "match": ["zsh"], "mark": false, "ref": "#s1-1", "refLabel": "1.1節", "short": "macOS Catalina からの標準のシェル。bash とほぼ同じ書き方で、補完や <code>**</code> のグロブなどが足されている。"},
  {"id": "prompt", "term": "プロンプト", "en": "prompt", "match": ["プロンプト"], "ref": "#s1-2", "refLabel": "1.2節", "short": "シェルが「次のコマンドをどうぞ」と出す印。この教材では <code>$</code> と書く。"},
  {"id": "option", "term": "オプション", "en": "option", "match": ["オプション"], "ref": "#s1-3", "refLabel": "1.3節", "short": "コマンドの動きを変える指定。<code>-l</code> のように <code>-</code> で始まる。<code>-la</code> のようにまとめて書ける。"},
  {"id": "argument", "term": "引数", "en": "argument", "match": ["引数"], "ref": "#s1-3", "refLabel": "1.3節", "short": "コマンドに渡す「何に対して」の指定。ファイル名など。シェルが展開した後のものが渡る。"},
  {"id": "root", "term": "ルート", "en": "root directory", "match": ["ルート"], "ref": "#s2-1", "refLabel": "2.1節", "short": "ファイルの木のいちばん上 <code>/</code>。すべての絶対パスはここから始まる。", "more": "管理者のユーザー（8.3節の root）とは別のもの。"},
  {"id": "abspath", "term": "絶対パス", "en": "absolute path", "match": ["絶対パス"], "ref": "#s2-2", "refLabel": "2.2節", "short": "<code>/</code> から始まるパス。どこにいても同じ場所を指す。"},
  {"id": "relpath", "term": "相対パス", "en": "relative path", "match": ["相対パス"], "ref": "#s2-2", "refLabel": "2.2節", "short": "今いる場所（カレントディレクトリ）からの道順で書くパス。<code>..</code> は1つ上。"},
  {"id": "cwd", "term": "カレントディレクトリ", "en": "current directory", "match": ["カレントディレクトリ"], "ref": "#s2-2", "refLabel": "2.2節", "short": "今いる場所。<code>pwd</code> で表示し、<code>cd</code> で変える。相対パスはここから数える。"},
  {"id": "glob", "term": "グロブ", "en": "glob", "match": ["グロブ"], "ref": "#s4-1", "refLabel": "4.1節", "short": "<code>*</code>・<code>?</code>・<code>[ ]</code> で、あてはまるファイル名の並びを作る書き方。シェルがコマンドを動かす前に展開する。"},
  {"id": "brace", "term": "ブレース展開", "en": "brace expansion", "match": ["ブレース展開"], "ref": "#s4-1", "refLabel": "4.1節", "short": "<code>{a,b}</code> を <code>a</code> と <code>b</code> の2つにする書き方。ファイルが無くても作られる（グロブとの違い）。"},
  {"id": "quote", "term": "クォート", "en": "quote", "match": ["クォート"], "ref": "#s4-3", "refLabel": "4.3節", "short": "<code>'…'</code> と <code>\"…\"</code>。中の空白で分けず、展開も止める（<code>\"…\"</code> は変数だけ置き換える）。"},
  {"id": "stdin", "term": "標準入力（stdin）", "en": "standard input", "match": ["stdin"], "ref": "#s5-1", "refLabel": "5.1節", "short": "プログラムが読み込む入り口。ふだんはキーボード。<code>&lt;</code> やパイプでファイルや別のコマンドの出力につなぎ替えられる。"},
  {"id": "stdout", "term": "標準出力（stdout）", "en": "standard output", "match": ["stdout"], "ref": "#s5-1", "refLabel": "5.1節", "short": "プログラムが結果を書き出す出口。ふだんは画面。<code>&gt;</code> でファイルへ、<code>|</code> で次のコマンドへ。"},
  {"id": "stderr", "term": "標準エラー出力（stderr）", "en": "standard error", "match": ["stderr"], "ref": "#s5-1", "refLabel": "5.1節", "short": "エラーや進み具合のメッセージを書く、もう1つの出口。<code>&gt;</code> で stdout をファイルに向けても、画面に出る。"},
  {"id": "fd", "term": "ファイルディスクリプタ", "en": "file descriptor", "match": ["ファイルディスクリプタ"], "ref": "#s5-1", "refLabel": "5.1節", "short": "開いている入り口・出口に付いた番号。0 が stdin、1 が stdout、2 が stderr。<code>2&gt;</code> の 2 はこれ。"},
  {"id": "redirect", "term": "リダイレクト", "en": "redirect", "match": ["リダイレクト"], "ref": "#s5-2", "refLabel": "5.2節", "short": "出入り口の行き先を、ファイルなどに変えること。<code>&gt;</code>（上書き）・<code>&gt;&gt;</code>（足す）・<code>&lt;</code>（読む）。"},
  {"id": "heredoc", "term": "ヒアドキュメント", "en": "here document", "match": ["ヒアドキュメント"], "ref": "#s5-3", "refLabel": "5.3節", "short": "<code>&lt;&lt;'EOF'</code> から <code>EOF</code> までの行を、まとめて stdin として渡す書き方。"},
  {"id": "cmdsubst", "term": "コマンド置換", "en": "command substitution", "match": ["コマンド置換"], "ref": "#s5-3", "refLabel": "5.3節", "short": "<code>$(コマンド)</code> を、そのコマンドの出力に置き換える書き方。"},
  {"id": "pipe", "term": "パイプ", "en": "pipe", "match": ["パイプ"], "mark": false, "ref": "#s6-1", "refLabel": "6.1節", "short": "<code>|</code>。左のコマンドの stdout を、右のコマンドの stdin につなぐ。"},
  {"id": "accesslog", "term": "アクセスログ", "en": "access log", "match": ["アクセスログ"], "ref": "#s6-2", "refLabel": "6.2節", "short": "Web サーバが、来たリクエストを1行ずつ書く記録。だれが・いつ・どのパスを・結果はどうだったか。"},
  {"id": "exitstatus", "term": "終了ステータス", "en": "exit status", "match": ["終了ステータス"], "ref": "#s7", "refLabel": "7節", "short": "コマンドが終わるときに返す数。0 が成功、それ以外が失敗。<code>$?</code> で見られる。"},
  {"id": "subshell", "term": "サブシェル", "en": "subshell", "match": ["サブシェル"], "ref": "#s7-2", "refLabel": "7.2節", "short": "<code>( )</code> の中を動かす、別のシェル。中の <code>cd</code> や変数は、外に残らない。"},
  {"id": "pipefail", "term": "pipefail", "match": ["pipefail"], "ref": "#s7-3", "refLabel": "7.3節", "short": "パイプのどこかの段が失敗したら、パイプ全体を失敗にする設定（<code>set -o pipefail</code>）。付けないと最後の段の結果だけを見る。"},
  {"id": "permission", "term": "権限", "en": "permission", "match": ["権限"], "ref": "#s8-1", "refLabel": "8.1節", "short": "だれが、そのファイルを読む・書く・実行するかの決まり。<code>ls -l</code> の左の10文字。"},
  {"id": "sudo", "term": "sudo", "match": ["sudo"], "ref": "#s8-3", "refLabel": "8.3節", "short": "後ろのコマンドを管理者（root）として動かす。何でもできてしまうので、最後の手段にする。"},
  {"id": "shebang", "term": "shebang", "match": ["shebang"], "ref": "#s9-2", "refLabel": "9.2節", "short": "スクリプトの1行目の <code>#!/usr/bin/env bash</code>。どのプログラムで動かすかを決める。"},
  {"id": "envvar", "term": "環境変数", "en": "environment variable", "match": ["環境変数"], "ref": "#s10-1", "refLabel": "10.1節", "short": "<code>export</code> した変数。シェルから動かしたプログラムに受け継がれる。<code>PATH</code>・<code>HOME</code> など。"},
  {"id": "path", "term": "PATH", "match": ["PATH"], "ref": "#s10-2", "refLabel": "10.2節", "short": "コマンドを探すフォルダを <code>:</code> で並べた環境変数。左から順に探し、最初に見つかったものを動かす。"},
  {"id": "loginshell", "term": "ログインシェル", "en": "login shell", "match": ["ログインシェル"], "ref": "#s11-1", "refLabel": "11.1節", "short": "ログインしたときに最初に起動されるシェル。<code>~/.zprofile</code> を読む。ターミナル.app は毎回これで開く。"},
  {"id": "interactive", "term": "対話シェル", "en": "interactive shell", "match": ["対話シェル"], "ref": "#s11-1", "refLabel": "11.1節", "short": "人がコマンドを打つためのシェル。<code>~/.zshrc</code> を読む。スクリプトを動かすシェルは対話シェルではない。"},
  {"id": "alias", "term": "エイリアス", "en": "alias", "match": ["エイリアス"], "ref": "#s11-2", "refLabel": "11.2節", "short": "長いコマンドに付けた短い別名。<code>alias ll='ls -la'</code>。"}
];

Course.init({ key: 'ch01', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
/* 2.2節 パスをたどる */
(() => {
  const root = $('#path-lab');
  if (!root) return;
  let cwd = '/Users/alice';
  const input = $('#path-in', root);
  function draw() {
    const p = input.value.trim();
    const steps = [];
    let parts, start;
    if (!p) { $('#path-steps', root).innerHTML = ''; $('#path-out', root).textContent = ''; return; }
    if (p === '~' || p.startsWith('~/')) { start = '/Users/alice'; steps.push(`<code>~</code> は、ホームフォルダ <code>/Users/alice</code> に置き換わる`); parts = p.slice(1).split('/'); }
    else if (p.startsWith('/')) { start = '/'; steps.push(`<code>/</code> で始まるので、<strong>絶対パス</strong>。ルート <code>/</code> から始める（今いる場所は使わない）`); parts = p.split('/'); }
    else { start = cwd; steps.push(`<code>/</code> で始まらないので、<strong>相対パス</strong>。今いる場所 <code>${esc(cwd)}</code> から始める`); parts = p.split('/'); }
    const st = start === '/' ? [] : start.split('/').filter(Boolean);
    const show = () => '/' + st.join('/');
    for (const c of parts) {
      if (c === '' ) continue;
      if (c === '.') steps.push(`<code>.</code> は今いる場所。動かない → <code>${esc(show())}</code>`);
      else if (c === '..') { if (st.length) st.pop(); steps.push(`<code>..</code> で1つ上へ → <code>${esc(show())}</code>${st.length === 0 ? '（<code>/</code> より上は無いので、<code>/</code> のまま）' : ''}`); }
      else { st.push(c); steps.push(`<code>${esc(c)}</code> の中へ → <code>${esc(show())}</code>`); }
    }
    $('#path-steps', root).innerHTML = steps.map((s) => `<li>${s}</li>`).join('');
    $('#path-out', root).innerHTML = `<b>${esc(show())}</b>このパスが指す場所です（そこが本当にあるかどうかは別の話です。無ければ <code>cd</code> は <code>no such file or directory</code> になります）。`;
  }
  for (const b of $$('[data-cwd]', root)) b.addEventListener('click', () => {
    cwd = b.dataset.cwd;
    for (const x of $$('[data-cwd]', root)) x.setAttribute('aria-pressed', String(x === b));
    draw();
  });
  for (const b of $$('[data-p]', root)) b.addEventListener('click', () => { input.value = b.dataset.p; draw(); });
  input.addEventListener('input', draw);
  draw();
})();

/* 4節 シェルが引数を書き換える（glob-model.js を build.py が入れる） */
/* 第1章 4節: シェルが引数を展開する様子の模型（zsh 5.9 と bash の既定の設定。playground の中だけ）。
   中括弧・チルダ・変数・単語の分割（bash だけ）・グロブ・クォートを、この順に行う。
   本物の zsh 5.9・bash 5 と、たくさんのコマンドで、渡る引数が同じになることを確かめた（check-glob.mjs）。 */
var GlobModel = (() => {
  // make-playground.sh が作るファイルとフォルダ（フォルダは / で終わる）
  const FILES = [
    'docs/', 'docs/README.md', 'docs/report.pdf', 'docs/slides.key',
    'photos/', 'photos/IMG_0001.jpg', 'photos/IMG_0002.jpg', 'photos/IMG_0103.jpg', 'photos/screenshot.png',
    'logs/', 'logs/old/', 'logs/old/app-0.log', 'logs/app-1.log', 'logs/app-2.log', 'logs/app-3.log', 'logs/error.log',
    'My Documents/', 'My Documents/履歴書.docx', 'My Documents/写真 一覧.txt',
    'src/', 'src/routes/', 'src/models/', 'src/routes/index.js', 'src/routes/tasks.js', 'src/models/task.js', 'src/app.js',
    'memo.txt', 'todo.txt', 'meeting notes.txt', 'draft final v2.txt', 'LICENSE', '.hidden-config',
  ];
  const VARS = { HOME: '/Users/alice', name: 'My Documents', file: 'memo.txt', USER: 'alice' };

  function children(dir) { // dir は '' か 'src/' の形
    const out = [];
    for (const f of FILES) {
      if (!f.startsWith(dir)) continue;
      const rest = f.slice(dir.length);
      if (!rest) continue;
      const i = rest.indexOf('/');
      if (i === -1) out.push({ name: rest, dir: false });
      else if (i === rest.length - 1) out.push({ name: rest.slice(0, -1), dir: true });
    }
    return out;
  }
  const exists = (p) => FILES.includes(p) || FILES.includes(p + '/');

  // 1. 単語に分ける。単語は「部分」の並び: { t: 文字, q: 'n'（クォートなし）| 's'（そのまま）| 'd'（ダブルクォート）, v: 変数の名前 }
  function lex(line) {
    const words = [];
    let w = null, i = 0;
    const push = (p) => { (w ||= []).push(p); };
    while (i < line.length) {
      const c = line[i];
      if (c === ' ' || c === '\t') { if (w) words.push(w); w = null; i++; continue; }
      if (c === "'") {
        const j = line.indexOf("'", i + 1);
        if (j === -1) throw new Error('クォートが閉じていない');
        push({ t: line.slice(i + 1, j), q: 's' }); i = j + 1; continue;
      }
      if (c === '"') {
        i++; let buf = '';
        push({ t: '', q: 'd' });
        while (i < line.length && line[i] !== '"') {
          if (line[i] === '\\' && '$"\\`'.includes(line[i + 1] || '')) { buf += line[i + 1]; i += 2; continue; }
          const m = line[i] === '$' && /^\$(?:\{(\w+)\}|([A-Za-z_]\w*))/.exec(line.slice(i));
          if (m) { if (buf) push({ t: buf, q: 'd' }); buf = ''; push({ v: m[1] || m[2], q: 'd' }); i += m[0].length; continue; }
          buf += line[i++];
        }
        if (i >= line.length) throw new Error('クォートが閉じていない');
        if (buf) push({ t: buf, q: 'd' });
        i++; continue;
      }
      if (c === '\\') { if (i + 1 < line.length) push({ t: line[i + 1], q: 's' }); i += 2; continue; }
      const m = c === '$' && /^\$(?:\{(\w+)\}|([A-Za-z_]\w*))/.exec(line.slice(i));
      if (m) { push({ v: m[1] || m[2], q: 'n' }); i += m[0].length; continue; }
      let j = i;
      while (j < line.length && !" \t'\"\\$".includes(line[j])) j++;
      if (j === i) j++; // 変数にならない $
      push({ t: line.slice(i, j), q: 'n' }); i = j;
    }
    if (w) words.push(w);
    return words;
  }

  // 2. 中括弧の展開（クォートなしの部分の中の {a,b}。入れ子は扱わない）
  function braces(word) {
    for (let k = 0; k < word.length; k++) {
      const p = word[k];
      if (p.q !== 'n' || p.v) continue;
      const m = /\{([^{}]*,[^{}]*)\}/.exec(p.t);
      if (!m) continue;
      const out = [];
      for (const alt of m[1].split(',')) {
        const np = { t: p.t.slice(0, m.index) + alt + p.t.slice(m.index + m[0].length), q: 'n' };
        out.push(...braces([...word.slice(0, k), np, ...word.slice(k + 1)]));
      }
      return out;
    }
    return [word];
  }

  // 3〜5. チルダ・変数・単語の分割。結果は文字の並び（c: 文字, g: グロブとして働くか）
  function expandWord(word, shell) {
    const results = [[]];
    let sawQuote = false;
    const cur = () => results[results.length - 1];
    word.forEach((p, k) => {
      if (p.q !== 'n') sawQuote = true;
      if (p.v !== undefined) {
        const val = VARS[p.v] ?? '';
        if (p.q === 'n' && shell === 'bash') {
          const fields = val.split(/[ \t\n]+/);
          fields.forEach((f, idx) => {
            if (idx > 0) results.push([]);
            for (const ch of f) cur().push({ c: ch, g: true });
          });
          if (val === '') { /* 何も足さない */ }
        } else {
          for (const ch of val) cur().push({ c: ch, g: false });
        }
        return;
      }
      let t = p.t;
      if (k === 0 && p.q === 'n' && /^~(\/|$)/.test(t)) {
        for (const ch of VARS.HOME) cur().push({ c: ch, g: false });
        t = t.slice(1);
      }
      for (const ch of t) cur().push({ c: ch, g: p.q === 'n' });
    });
    // 空の単語: クォートが無ければ消える
    return results.filter((r) => r.length > 0 || (sawQuote && results.length === 1));
  }

  function hasGlob(chars) { return chars.some((x) => x.g && (x.c === '*' || x.c === '?' || x.c === '[')); }

  function segRegex(seg) {
    let re = '';
    for (let i = 0; i < seg.length; i++) {
      const { c, g } = seg[i];
      if (g && c === '*') re += '.*';
      else if (g && c === '?') re += '.';
      else if (g && c === '[') {
        let j = i + 1, body = '';
        if (j < seg.length && (seg[j].c === '!' || seg[j].c === '^')) { body += '^'; j++; }
        if (j < seg.length && seg[j].c === ']') { body += '\\]'; j++; }
        while (j < seg.length && seg[j].c !== ']') { body += /[\\^]/.test(seg[j].c) ? '\\' + seg[j].c : seg[j].c; j++; }
        if (j >= seg.length) { re += '\\['; continue; }
        re += '[' + body + ']'; i = j;
      } else re += c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
    return new RegExp('^' + re + '$', 's');
  }

  function glob(chars, shell) {
    const segs = [[]];
    for (const x of chars) { if (x.c === '/') segs.push([]); else segs[segs.length - 1].push(x); }
    if (segs[0].length === 0 && segs.length > 1) return []; // / で始まる（playground の外）
    let trail = false;
    if (segs.length > 1 && segs[segs.length - 1].length === 0) { segs.pop(); trail = true; } // */ のように / で終わる: フォルダだけ
    const out = [];
    const walk = (dir, idx) => {
      if (idx === segs.length) { out.push(trail ? dir : dir.replace(/\/$/, '')); return; }
      const seg = segs[idx];
      const last = idx === segs.length - 1 && !trail;
      const lit = seg.map((x) => x.c).join('');
      if (shell === 'zsh' && seg.length === 2 && seg.every((x) => x.g && x.c === '*') && !last) {
        // **/ : 0段以上のフォルダ（. で始まるフォルダには入らない）
        const rec = (d) => {
          walk(d, idx + 1);
          for (const ch of children(d)) if (ch.dir && !ch.name.startsWith('.')) rec(d + ch.name + '/');
        };
        rec(dir);
        return;
      }
      if (!hasGlob(seg)) {
        const p = dir + lit;
        if (last ? exists(p) : FILES.includes(p + '/')) walk(p + (last ? '' : '/'), idx + 1);
        return;
      }
      const re = segRegex(seg);
      const dotOk = seg[0] && seg[0].c === '.';
      for (const ch of children(dir)) {
        if (ch.name.startsWith('.') && !dotOk) continue;
        if (!last && !ch.dir) continue;
        if (re.test(ch.name)) walk(dir + ch.name + (last ? '' : '/'), idx + 1);
      }
    };
    walk('', 0);
    return [...new Set(out)].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  }

  /* 結果: { args: [...], error: 'zsh: no matches found: …' か null, steps: [[見出し, [単語…]]…] } */
  function run(line, shell) {
    const steps = [];
    const show = (ws) => ws.map((w) => w.map((p) => (p.v !== undefined ? (p.q === 'd' ? '"$' + p.v + '"' : '$' + p.v) : p.q === 's' ? "'" + p.t + "'" : p.q === 'd' ? '"' + p.t + '"' : p.t)).join(''));
    let words = lex(line);
    steps.push(['単語に分ける', show(words)]);
    const bw = words.flatMap(braces);
    if (bw.length !== words.length) steps.push(['中括弧 {a,b} を展開', show(bw)]);
    words = bw;
    const args = [];
    const after = [];
    for (const w of words) {
      const pieces = expandWord(w, shell);
      for (const chars of pieces) {
        const text = chars.map((x) => x.c).join('');
        after.push(text);
        if (hasGlob(chars)) {
          const m = glob(chars, shell);
          if (m.length) { args.push(...m); continue; }
          if (shell === 'zsh') return { args: null, error: 'zsh: no matches found: ' + text, steps };
          args.push(text);
        } else args.push(text);
      }
    }
    steps.push(['~・$変数 を置き換え' + (shell === 'bash' ? '・空白で分ける' : ''), after]);
    steps.push(['グロブを展開（クォートを外す）', args]);
    return { args, error: null, steps };
  }
  return { run, FILES, VARS };
})();
if (typeof module !== 'undefined') module.exports = GlobModel;
(() => {
  const root = $('#glob-lab');
  if (!root) return;
  let sh = 'zsh';
  const input = $('#glob-in', root);
  const box = (a) => `<code class="arg">${esc(a) || '&nbsp;'}</code>`;
  function draw() {
    let r;
    try { r = GlobModel.run(input.value, sh); }
    catch (e) { $('#glob-steps', root).innerHTML = ''; $('#glob-out', root).innerHTML = `<b class="bad">${esc(e.message)}</b>`; return; }
    $('#glob-steps', root).innerHTML = r.steps.map(([h, ws]) => `<div class="lab-h">${esc(h)}</div><div class="args">${ws.map(box).join('') || '<span class="fig-note">（引数なし）</span>'}</div>`).join('');
    if (r.error) {
      $('#glob-out', root).innerHTML = `<b class="bad">${esc(r.error)}</b>あてはまるファイルが無いので、zsh は <code>echo</code> を動かしません。bash なら、そのままの文字が渡ります（上の bash を押して比べてください）。`;
      return;
    }
    $('#glob-out', root).innerHTML = `<b>echo に渡る引数は ${r.args.length} 個</b><span class="t-out">${esc(r.args.join(' ')) || '（空の行）'}</span><br><span class="fig-note">echo は、受け取った引数を空白1つでつないで表示するだけです。枠の数と区切りは、表示からは分かりません。</span>`;
  }
  for (const b of $$('[data-sh]', root)) b.addEventListener('click', () => {
    sh = b.dataset.sh;
    for (const x of $$('[data-sh]', root)) x.setAttribute('aria-pressed', String(x === b));
    draw();
  });
  for (const b of $$('[data-g]', root)) b.addEventListener('click', () => { input.value = b.dataset.g; draw(); });
  input.addEventListener('input', draw);
  draw();
})();

/* 6節 パイプを1段ずつ見る（pipe-model.js と access.log を build.py が入れる） */
/* 第1章 6節: パイプの模型。samples/access.log に、grep・sort・uniq・head・tail・wc・cut・awk（本文の書き方だけ）を
   つないで、段ごとの出力を見せる。数の前の空白は Mac（BSD）の形（uniq -c は4桁、wc -l は8桁）。
   本物のコマンド（LC_ALL=C）と、たくさんのパイプで出力が同じになることを確かめた（check-pipe.cjs。空白の幅だけ揃えて比べる）。 */
var PipeModel = (() => {
  function words(s) { // シェルと同じように、空白で分ける（'…' と "…" はそのまま1つ）
    const out = []; let w = null, i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === ' ' || c === '\t') { if (w !== null) out.push(w); w = null; i++; continue; }
      if (c === "'" || c === '"') {
        const j = s.indexOf(c, i + 1);
        if (j === -1) throw new Error('クォートが閉じていない');
        w = (w ?? '') + s.slice(i + 1, j); i = j + 1; continue;
      }
      if (c === '\\' && i + 1 < s.length) { w = (w ?? '') + s[i + 1]; i += 2; continue; }
      w = (w ?? '') + c; i++;
    }
    if (w !== null) out.push(w);
    return out;
  }
  const cmpC = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  const num = (s) => { const m = /^\s*[-+]?(\d+\.?\d*|\.\d+)/.exec(s); return m ? parseFloat(m[0]) : 0; };
  const fmtNum = (n) => {
    if (Number.isInteger(n) && Math.abs(n) < 1e16) return String(n);
    let s = n.toPrecision(6);
    if (s.includes('e')) { let [m, e] = s.split('e'); m = m.replace(/\.?0+$/, ''); const ee = parseInt(e, 10); return m + 'e' + (ee < 0 ? '-' : '+') + String(Math.abs(ee)).padStart(2, '0'); }
    return s.includes('.') ? s.replace(/\.?0+$/, '') : s;
  };

  /* awk: 本文6.4節の書き方だけ。規則は「条件 { 動き }」「条件」「{ 動き }」「END { 動き }」 */
  function awk(prog) {
    const rules = [];
    let i = 0;
    const skip = () => { while (i < prog.length && /\s/.test(prog[i])) i++; };
    while (true) {
      skip(); if (i >= prog.length) break;
      let cond = '', end = false;
      if (prog.startsWith('END', i)) { end = true; i += 3; skip(); }
      else if (prog[i] !== '{') { const j = prog.indexOf('{', i); cond = (j === -1 ? prog.slice(i) : prog.slice(i, j)).trim(); i = j === -1 ? prog.length : j; }
      let action = null;
      skip();
      if (prog[i] === '{') { const j = prog.indexOf('}', i); if (j === -1) throw new Error('awk: } が無い'); action = prog.slice(i + 1, j).trim(); i = j + 1; }
      rules.push({ cond, end, action });
    }
    const vars = {};
    const val = (tok, f, nr) => {
      tok = tok.trim();
      if (/^\$\d+$/.test(tok)) { const k = +tok.slice(1); return k === 0 ? f.join(' ') : f[k - 1] ?? ''; }
      if (/^"/.test(tok)) return tok.slice(1, -1);
      if (/^-?\d+(\.\d+)?$/.test(tok)) return +tok;
      if (tok === 'NR') return nr;
      if (tok === 'NF') return f.length;
      if (/^[A-Za-z_]\w*$/.test(tok)) return vars[tok] ?? 0;
      const m = /^(.+?)\s*([-+*/])\s*(.+)$/.exec(tok);
      if (m) { const a = num(String(val(m[1], f, nr))), b = num(String(val(m[3], f, nr))); return m[2] === '+' ? a + b : m[2] === '-' ? a - b : m[2] === '*' ? a * b : a / b; }
      throw new Error('awk: この模型では読めない: ' + tok);
    };
    const looksNum = (v) => typeof v === 'number' || /^\s*[-+]?(\d+\.?\d*|\.\d+)\s*$/.test(v);
    const test = (cond, f, nr) => cond.split('&&').every((c) => {
      const m = /^(.+?)\s*(==|!=|>=|<=|>|<|~)\s*(.+)$/.exec(c.trim());
      if (!m) throw new Error('awk: この模型では読めない条件: ' + c);
      if (m[2] === '~') return new RegExp(m[3].trim().replace(/^\/|\/$/g, '')).test(String(val(m[1], f, nr)));
      const a = val(m[1], f, nr), b = val(m[3], f, nr);
      const r = looksNum(a) && looksNum(b) ? num(String(a)) - num(String(b)) : cmpC(String(a), String(b));
      return { '==': r === 0, '!=': r !== 0, '>=': r >= 0, '<=': r <= 0, '>': r > 0, '<': r < 0 }[m[2]];
    });
    const show = (v) => (typeof v === 'number' ? fmtNum(v) : v);
    const exec = (action, f, nr, out, line) => {
      if (action === null) { out.push(line); return; }
      for (const st of action.split(';').map((x) => x.trim()).filter(Boolean)) {
        let m;
        if ((m = /^print\s*(.*)$/.exec(st))) {
          if (!m[1]) { out.push(line); continue; }
          const parts = m[1].split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/);
          out.push(parts.map((p) => show(val(p, f, nr))).join(' '));
        } else if ((m = /^([A-Za-z_]\w*)\s*\+=\s*(.+)$/.exec(st))) vars[m[1]] = num(String(vars[m[1]] ?? 0)) + num(String(val(m[2], f, nr)));
        else if ((m = /^([A-Za-z_]\w*)\s*(\+\+)$/.exec(st))) vars[m[1]] = num(String(vars[m[1]] ?? 0)) + 1;
        else throw new Error('awk: この模型では読めない: ' + st);
      }
    };
    return (lines) => {
      const out = []; let nr = 0;
      for (const line of lines) {
        nr++;
        const f = line.trim().split(/[ \t]+/).filter(Boolean);
        for (const r of rules) if (!r.end && (!r.cond || test(r.cond, f, nr))) exec(r.action, f, nr, out, line);
      }
      for (const r of rules) if (r.end) exec(r.action, [], nr, out, '');
      return out;
    };
  }

  function stage(argv, input, files) {
    const [cmd, ...rest] = argv;
    const opts = new Set(); const args = []; let n = 10, d = '\t', fl = null, key = null;
    for (let i = 0; i < rest.length; i++) {
      const a = rest[i];
      if ((cmd === 'head' || cmd === 'tail') && a === '-n') { n = +rest[++i]; continue; }
      if ((cmd === 'head' || cmd === 'tail') && /^-n?\d+$/.test(a)) { n = +a.replace(/^-n?/, ''); continue; }
      if (cmd === 'cut' && a.startsWith('-d')) { d = a.length > 2 ? a.slice(2) : rest[++i]; continue; }
      if (cmd === 'cut' && a.startsWith('-f')) { fl = (a.length > 2 ? a.slice(2) : rest[++i]).split(',').map(Number); continue; }
      if (cmd === 'sort' && a === '-k') { key = +rest[++i]; continue; }
      if (cmd !== 'awk' && /^-[a-z]+$/.test(a)) { for (const c of a.slice(1)) opts.add(c); continue; }
      args.push(a);
    }
    const fileArg = (k) => {
      const f = args[k];
      if (f === undefined) return null;
      if (!(f in files)) throw new Error(`${cmd}: ${f}: No such file or directory`);
      return files[f];
    };
    let lines;
    switch (cmd) {
      case 'cat': return fileArg(0) ?? input;
      case 'grep': {
        if (!args.length) throw new Error('grep: 探す言葉がない');
        lines = fileArg(1) ?? input;
        const pat = args[0].replace(/[+?(){}|]/g, '\\$&');
        const re = new RegExp(pat, opts.has('i') ? 'i' : '');
        const hit = lines.filter((l) => re.test(l) !== opts.has('v'));
        return opts.has('c') ? [String(hit.length)] : hit;
      }
      case 'sort': {
        lines = [...(fileArg(0) ?? input)];
        const k = (l) => (key ? l.trim().split(/[ \t]+/).slice(key - 1).join(' ') : l);
        const c = opts.has('n') ? (a, b) => num(k(a)) - num(k(b)) || cmpC(a, b) : (a, b) => cmpC(k(a), k(b)) || cmpC(a, b);
        lines.sort((a, b) => (opts.has('r') ? -c(a, b) : c(a, b)));
        if (opts.has('u')) lines = lines.filter((l, i) => i === 0 || lines[i - 1] !== l);
        return lines;
      }
      case 'uniq': {
        lines = fileArg(0) ?? input; const out = [];
        for (const l of lines) { const last = out[out.length - 1]; if (last && last[1] === l) last[0]++; else out.push([1, l]); }
        return out.map(([c, l]) => (opts.has('c') ? String(c).padStart(4) + ' ' + l : l));
      }
      case 'head': return (fileArg(0) ?? input).slice(0, n);
      case 'tail': { lines = fileArg(0) ?? input; return n ? lines.slice(-n) : []; }
      case 'wc': lines = fileArg(0) ?? input; return [String(lines.length).padStart(8) + (args[0] ? ' ' + args[0] : '')];
      case 'cut': {
        if (!fl) throw new Error('cut: -f が無い');
        return (fileArg(0) ?? input).map((l) => { if (!l.includes(d)) return l; const p = l.split(d); return fl.map((i) => p[i - 1]).filter((x) => x !== undefined).join(d); });
      }
      case 'awk': return awk(args[0] ?? '')(fileArg(1) ?? input);
      default: throw new Error(`この模型で使えるのは cat・grep・sort・uniq・head・tail・wc・cut・awk だけです（${cmd}）`);
    }
  }

  /* line: 'awk … samples/access.log | sort | uniq -c' → [{ cmd, out: [行…] } | { cmd, error }] */
  function run(line, files) {
    const parts = line.split(/\|(?=(?:[^']*'[^']*')*[^']*$)/).map((s) => s.trim());
    const res = []; let input = [];
    for (let p of parts) {
      let redir = null;
      const m = /\s*<\s*(\S+)\s*$/.exec(p);
      if (m) { redir = m[1]; p = p.slice(0, m.index); }
      try {
        const argv = words(p);
        if (!argv.length) throw new Error('| の後にコマンドが無い');
        if (redir) { if (!(redir in files)) throw new Error(`${redir}: No such file or directory`); input = files[redir]; }
        input = stage(argv, input, files);
        res.push({ cmd: p + (redir ? ' < ' + redir : ''), out: input });
      } catch (e) { res.push({ cmd: p, error: e.message }); break; }
    }
    return res;
  }
  return { run, words };
})();
if (typeof module !== 'undefined') module.exports = PipeModel;
const ACCESS_LOG = `203.0.113.5 - - [04/Nov/2026:09:03:15 +0900] "GET /static/style.css HTTP/1.1" 200 911
203.0.113.5 - - [04/Nov/2026:09:04:22 +0900] "GET /static/app.js HTTP/1.1" 304 0
198.51.100.23 - - [04/Nov/2026:09:09:11 +0900] "GET / HTTP/1.1" 200 1528
203.0.113.42 - - [04/Nov/2026:09:13:23 +0900] "GET /about HTTP/1.1" 200 4063
203.0.113.42 - - [04/Nov/2026:09:14:39 +0900] "GET / HTTP/1.1" 200 2148
203.0.113.5 - - [04/Nov/2026:09:17:03 +0900] "GET /api/report HTTP/1.1" 500 6619
198.51.100.23 - - [04/Nov/2026:09:17:58 +0900] "GET / HTTP/1.1" 200 2301
203.0.113.42 - - [04/Nov/2026:09:20:56 +0900] "GET /tasks HTTP/1.1" 200 8978
198.51.100.23 - - [04/Nov/2026:09:22:26 +0900] "POST /login HTTP/1.1" 401 3081
198.51.100.23 - - [04/Nov/2026:09:23:48 +0900] "GET /static/app.js HTTP/1.1" 304 0
203.0.113.5 - - [04/Nov/2026:09:28:58 +0900] "GET /api/report HTTP/1.1" 500 1096
198.51.100.23 - - [04/Nov/2026:09:34:44 +0900] "GET /admin HTTP/1.1" 403 8831
192.0.2.77 - - [04/Nov/2026:09:38:52 +0900] "GET /wp-login.php HTTP/1.1" 404 7544
198.51.100.23 - - [04/Nov/2026:09:42:27 +0900] "GET /tasks/999 HTTP/1.1" 404 3065
198.51.100.23 - - [04/Nov/2026:09:48:54 +0900] "GET /about HTTP/1.1" 200 5039
198.51.100.9 - - [04/Nov/2026:09:53:52 +0900] "GET /static/app.js HTTP/1.1" 200 7473
203.0.113.5 - - [04/Nov/2026:09:56:49 +0900] "GET /tasks HTTP/1.1" 200 8507
203.0.113.5 - - [04/Nov/2026:10:00:53 +0900] "GET /static/app.js HTTP/1.1" 200 2610
203.0.113.42 - - [04/Nov/2026:10:05:33 +0900] "GET / HTTP/1.1" 200 1391
192.0.2.77 - - [04/Nov/2026:10:10:48 +0900] "GET /static/app.js HTTP/1.1" 200 5857
198.51.100.9 - - [04/Nov/2026:10:16:22 +0900] "GET /api/report HTTP/1.1" 500 7594
203.0.113.5 - - [04/Nov/2026:10:17:27 +0900] "POST /tasks HTTP/1.1" 201 7887
203.0.113.5 - - [04/Nov/2026:10:23:53 +0900] "GET / HTTP/1.1" 200 5192
203.0.113.42 - - [04/Nov/2026:10:29:54 +0900] "POST /tasks HTTP/1.1" 400 6440
192.0.2.77 - - [04/Nov/2026:10:36:06 +0900] "GET / HTTP/1.1" 200 7684
203.0.113.5 - - [04/Nov/2026:10:39:37 +0900] "GET /api/report HTTP/1.1" 503 2038
203.0.113.5 - - [04/Nov/2026:10:44:19 +0900] "GET /tasks/12 HTTP/1.1" 200 4829
198.51.100.23 - - [04/Nov/2026:10:45:55 +0900] "GET /static/style.css HTTP/1.1" 200 6525
203.0.113.5 - - [04/Nov/2026:10:50:39 +0900] "GET /tasks HTTP/1.1" 200 7479
198.51.100.23 - - [04/Nov/2026:10:54:34 +0900] "GET /tasks HTTP/1.1" 200 7173
198.51.100.23 - - [04/Nov/2026:10:59:45 +0900] "GET /favicon.ico HTTP/1.1" 404 5998
192.0.2.77 - - [04/Nov/2026:11:06:04 +0900] "GET /tasks/999 HTTP/1.1" 404 2592
203.0.113.5 - - [04/Nov/2026:11:07:16 +0900] "GET /tasks HTTP/1.1" 200 3920
198.51.100.23 - - [04/Nov/2026:11:13:23 +0900] "GET / HTTP/1.1" 200 8065
203.0.113.5 - - [04/Nov/2026:11:18:54 +0900] "POST /tasks HTTP/1.1" 201 4739
203.0.113.5 - - [04/Nov/2026:11:19:26 +0900] "GET /favicon.ico HTTP/1.1" 404 8878
192.0.2.77 - - [04/Nov/2026:11:23:05 +0900] "GET /tasks HTTP/1.1" 200 8565
203.0.113.5 - - [04/Nov/2026:11:28:51 +0900] "GET /wp-login.php HTTP/1.1" 404 6548
192.0.2.77 - - [04/Nov/2026:11:32:44 +0900] "GET /static/style.css HTTP/1.1" 200 1816
192.0.2.77 - - [04/Nov/2026:11:37:20 +0900] "GET / HTTP/1.1" 200 3242
198.51.100.23 - - [04/Nov/2026:11:38:24 +0900] "GET /wp-login.php HTTP/1.1" 404 2779
192.0.2.77 - - [04/Nov/2026:11:39:50 +0900] "GET /api/report HTTP/1.1" 503 981
203.0.113.5 - - [04/Nov/2026:11:41:12 +0900] "GET /api/report HTTP/1.1" 500 2598
203.0.113.5 - - [04/Nov/2026:11:46:16 +0900] "GET /static/app.js HTTP/1.1" 304 0
198.51.100.23 - - [04/Nov/2026:11:47:22 +0900] "GET /api/report HTTP/1.1" 503 6284
198.51.100.23 - - [04/Nov/2026:11:49:08 +0900] "GET /static/app.js HTTP/1.1" 304 0
203.0.113.5 - - [04/Nov/2026:11:53:40 +0900] "GET /tasks HTTP/1.1" 200 8116
198.51.100.9 - - [04/Nov/2026:11:58:08 +0900] "GET /admin HTTP/1.1" 403 5229
203.0.113.5 - - [04/Nov/2026:11:59:21 +0900] "GET /tasks HTTP/1.1" 200 5733
198.51.100.9 - - [04/Nov/2026:12:02:06 +0900] "GET /tasks HTTP/1.1" 200 8579
198.51.100.23 - - [04/Nov/2026:12:02:47 +0900] "POST /login HTTP/1.1" 302 6046
203.0.113.5 - - [04/Nov/2026:12:04:32 +0900] "POST /login HTTP/1.1" 302 5003
203.0.113.5 - - [04/Nov/2026:12:10:31 +0900] "POST /tasks HTTP/1.1" 201 8613
203.0.113.5 - - [04/Nov/2026:12:14:08 +0900] "GET /static/app.js HTTP/1.1" 304 0
192.0.2.140 - - [04/Nov/2026:12:19:10 +0900] "GET /static/app.js HTTP/1.1" 200 3774
198.51.100.23 - - [04/Nov/2026:12:24:53 +0900] "GET /tasks/999 HTTP/1.1" 404 6684
198.51.100.23 - - [04/Nov/2026:12:27:19 +0900] "POST /login HTTP/1.1" 302 8193
203.0.113.5 - - [04/Nov/2026:12:30:51 +0900] "GET / HTTP/1.1" 200 4697
198.51.100.23 - - [04/Nov/2026:12:35:22 +0900] "GET /tasks/12 HTTP/1.1" 200 5760
192.0.2.77 - - [04/Nov/2026:12:39:40 +0900] "GET /static/app.js HTTP/1.1" 304 0
203.0.113.5 - - [04/Nov/2026:12:42:02 +0900] "GET /tasks/999 HTTP/1.1" 404 7821
192.0.2.77 - - [04/Nov/2026:12:44:12 +0900] "GET /tasks/12 HTTP/1.1" 200 8027
203.0.113.5 - - [04/Nov/2026:12:50:01 +0900] "GET /admin HTTP/1.1" 403 5756
203.0.113.5 - - [04/Nov/2026:12:56:00 +0900] "GET /tasks HTTP/1.1" 200 6485
198.51.100.23 - - [04/Nov/2026:13:02:34 +0900] "GET /admin HTTP/1.1" 403 3044
192.0.2.77 - - [04/Nov/2026:13:06:46 +0900] "GET /about HTTP/1.1" 200 6605
192.0.2.77 - - [04/Nov/2026:13:11:13 +0900] "GET /about HTTP/1.1" 200 2722
203.0.113.5 - - [04/Nov/2026:13:13:10 +0900] "GET / HTTP/1.1" 200 2596
203.0.113.42 - - [04/Nov/2026:13:18:42 +0900] "DELETE /tasks/12 HTTP/1.1" 204 0
198.51.100.9 - - [04/Nov/2026:13:24:25 +0900] "GET /static/app.js HTTP/1.1" 304 0
203.0.113.5 - - [04/Nov/2026:13:29:35 +0900] "GET / HTTP/1.1" 200 353
203.0.113.5 - - [04/Nov/2026:13:35:37 +0900] "POST /login HTTP/1.1" 302 2401
198.51.100.23 - - [04/Nov/2026:13:39:49 +0900] "GET /tasks/12 HTTP/1.1" 200 578
198.51.100.23 - - [04/Nov/2026:13:42:27 +0900] "POST /tasks HTTP/1.1" 400 8331
192.0.2.77 - - [04/Nov/2026:13:45:00 +0900] "POST /tasks HTTP/1.1" 201 6985
203.0.113.5 - - [04/Nov/2026:13:46:37 +0900] "GET /static/app.js HTTP/1.1" 304 0
192.0.2.140 - - [04/Nov/2026:13:52:46 +0900] "GET /favicon.ico HTTP/1.1" 404 8339
203.0.113.5 - - [04/Nov/2026:13:54:22 +0900] "POST /login HTTP/1.1" 302 8484
203.0.113.42 - - [04/Nov/2026:13:55:01 +0900] "GET /tasks HTTP/1.1" 200 184
203.0.113.5 - - [04/Nov/2026:13:56:47 +0900] "GET /tasks HTTP/1.1" 200 7877`.split('\n');
(() => {
  const root = $('#pipe-lab');
  if (!root) return;
  const input = $('#pipe-in', root);
  const files = { 'samples/access.log': ACCESS_LOG, 'access.log': ACCESS_LOG };
  const MAX = 12;
  function run() {
    const res = PipeModel.run(input.value.replace(/\n/g, ' '), files);
    $('#pipe-out', root).innerHTML = res.map((r, i) => {
      const head = `<div class="lab-h">${i + 1}段目: <code>${esc(r.cmd)}</code>${r.out ? ` → ${r.out.length} 行` : ''}</div>`;
      if (r.error) return head + `<pre class="wire"><span class="t-err">${esc(r.error)}</span></pre>`;
      const more = r.out.length > MAX ? `\n<span class="crlf">… あと ${r.out.length - MAX} 行</span>` : '';
      return head + `<pre class="wire" data-empty="（何も出ない）">${esc(r.out.slice(0, MAX).join('\n'))}${more}</pre>`;
    }).join('');
  }
  $('#pipe-run', root).addEventListener('click', run);
  for (const b of $$('[data-pp]', root)) b.addEventListener('click', () => { input.value = b.dataset.pp; run(); });
  run();
})();

/* 8節 権限（chmod-model.js を build.py が入れる） */
/* 第1章 8節: chmod の模型。9つの権限（rwx を3組）に、数（755）か記号（u+x,go-w）を当てる。
   「だれに」を書かないとき（+x など）は umask 022 の分を変えない（本物の chmod と同じ）。
   本物の chmod（umask 022）と、すべての始まりの状態の一部 × たくさんの式で、結果が同じになることを確かめた（check-chmod.cjs）。 */
var ChmodModel = (() => {
  const UMASK = 0o022;
  const str = (m) => ['r', 'w', 'x', 'r', 'w', 'x', 'r', 'w', 'x'].map((c, i) => (m & (1 << (8 - i)) ? c : '-')).join('');
  const oct = (m) => m.toString(8).padStart(3, '0');
  function apply(mode, expr) {
    expr = expr.trim();
    if (/^[0-7]{1,3}$/.test(expr)) return parseInt(expr, 8);
    for (const clause of expr.split(',')) {
      const m = /^([ugoa]*)([-+=])([rwx]*)$/.exec(clause);
      if (!m) throw new Error(`chmod: invalid mode: '${expr}'`);
      const [, who, op, perm] = m;
      let mask = 0;
      for (const w of who || 'a') mask |= { u: 0o700, g: 0o070, o: 0o007, a: 0o777 }[w];
      let bits = 0;
      for (const p of perm) bits |= { r: 0o444, w: 0o222, x: 0o111 }[p];
      bits &= mask;
      const keep = who ? 0 : UMASK; // だれにも書かないときは、umask の分を変えない
      if (op === '+') mode |= bits & ~keep;
      else if (op === '-') mode &= ~(bits & ~keep);
      else mode = (mode & ~mask) | (bits & ~keep); // = は、umask に関係なく全部を消してから決める
    }
    return mode;
  }
  return { apply, str, oct };
})();
if (typeof module !== 'undefined') module.exports = ChmodModel;
(() => {
  const root = $('#chmod-lab');
  if (!root) return;
  let mode = 0o644;
  const who = ['持ち主（u）', 'グループ（g）', 'その他（o）'];
  const what = ['r 読む', 'w 書く', 'x 実行'];
  const grid = $('#chmod-grid', root);
  grid.innerHTML = '<span></span>' + what.map((w) => `<span class="ph">${w}</span>`).join('') +
    who.map((w, i) => `<span class="ph">${w}</span>` + [0, 1, 2].map((j) => `<button type="button" class="pbit" data-bit="${8 - (i * 3 + j)}" aria-label="${w} ${what[j]}"></button>`).join('')).join('');
  function draw() {
    for (const b of $$('.pbit', grid)) { const on = !!(mode & (1 << +b.dataset.bit)); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'rwx'[(8 - b.dataset.bit) % 3] : '-'; }
    const s = ChmodModel.str(mode), o = ChmodModel.oct(mode);
    $('#chmod-show', root).innerHTML = `<span>ls -l の左</span><b><code>-${s}</code></b><span>数</span><b><code>${o}</code>（${[0, 1, 2].map((i) => `${s.slice(i * 3, i * 3 + 3)} = ${o[i]}`).join('、')}）</b>`;
  }
  for (const b of $$('.pbit', grid)) b.addEventListener('click', () => { mode ^= 1 << +b.dataset.bit; $('#chmod-out', root).textContent = ''; draw(); });
  function apply() {
    const e = $('#chmod-in', root).value;
    const before = mode;
    try { mode = ChmodModel.apply(mode, e); }
    catch (err) { $('#chmod-out', root).innerHTML = `<b class="bad">${esc(err.message)}</b>`; return; }
    draw();
    $('#chmod-out', root).innerHTML = `<b><code>chmod ${esc(e)}</code>: ${ChmodModel.str(before)}（${ChmodModel.oct(before)}）→ ${ChmodModel.str(mode)}（${ChmodModel.oct(mode)}）</b>${before === mode ? '変わりませんでした。' : ''}`;
  }
  $('#chmod-run', root).addEventListener('click', apply);
  $('#chmod-in', root).addEventListener('keydown', (ev) => { if (ev.key === 'Enter') apply(); });
  for (const b of $$('[data-cm]', root)) b.addEventListener('click', () => { $('#chmod-in', root).value = b.dataset.cm; apply(); });
  draw();
})();

/* 11.1節 どのファイルが読まれるか */
(() => {
  const root = $('#zrc-fig');
  if (!root) return;
  const CASES = [
    [[0, 1, 2], 'ターミナル.app は、新しいウィンドウやタブを<strong>ログインシェル</strong>で、しかも<strong>対話シェル</strong>として開きます。3つとも、この順に読まれます。'],
    [[0, 1, 2], 'Mac の VS Code は、統合ターミナルの zsh をログインシェル（<code>zsh -l</code>）として開くので、ターミナル.app と同じく3つとも読まれます。'],
    [[0, 2], '開いているターミナルで <code>zsh</code> と打つと、新しい zsh は対話シェルですが、ログインシェルではありません。<code>.zprofile</code> は読まれないので、PATH は親のシェルから受け継いだものを使います。'],
    [[0], 'スクリプトを動かす zsh は、ログインシェルでも対話シェルでもありません。<code>.zshenv</code> だけです。<code>.zshrc</code> のエイリアスは、スクリプトの中では使えません。'],
    [[], 'bash は zsh の設定ファイルを読みません（bash には bash の <code>~/.bashrc</code> などがあります）。スクリプトの中で使える PATH や環境変数は、スクリプトを動かしたシェルから受け継いだものです（10節）。'],
  ];
  function draw(i) {
    const [on, text] = CASES[i];
    for (const f of $$('[data-f]', root)) {
      const k = on.indexOf(+f.dataset.f);
      f.classList.toggle('on', k !== -1);
      f.dataset.order = k === -1 ? '' : String(k + 1);
    }
    $('#zrc-out', root).innerHTML = text;
    for (const b of $$('[data-z]', root)) b.setAttribute('aria-pressed', String(+b.dataset.z === i));
  }
  for (const b of $$('[data-z]', root)) b.addEventListener('click', () => draw(+b.dataset.z));
  draw(0);
})();
})();
