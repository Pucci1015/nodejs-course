/* 第15章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、この章の図と実験室。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js、
   コードを書き換えて動かす部品と REPL は ../../../html-assets/js-lab.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1": {"label": "2節 REPL: path.join('data', 'memos', 'a.", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "path.join('data', 'memos', 'a.md')"], [0, "w", 150], [0, "o", "'data/memos/a.md'"], [0, ">", "path.join('data', '..', '..', 'secret.txt')"], [0, "w", 150], [0, "o", "'../secret.txt'"], [0, ">", "path.basename('/Users/alice/memo/a.md')"], [0, "w", 150], [0, "o", "'a.md'"], [0, ">", "path.extname('a.md')"], [0, "w", 150], [0, "o", "'.md'"]]},
  "te-s2-2": {"label": "2節 node samples/path-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/path-demo.mjs"], [0, "w", 250], [0, "o", "--- 組み立てる"], [0, "o", "path.join('data', 'memos', 'a.md')           → \"data/memos/a.md\""], [0, "o", "path.join('data/', '/memos/', '../a.md')     → \"data/a.md\""], [0, "o", "path.resolve('data', 'a.md')（今のフォルダから）       → \"<cwd>/data/a.md\""], [0, "o", "path.resolve('/srv', 'data', '/etc', 'x')    → \"/etc/x\""], [0, "o", "path.normalize('/a//b/./c/../d')             → \"/a/b/d\""], [0, "o", "--- 分解する"], [0, "o", "path.dirname(file)                           → \"/Users/alice/dev/memo\""], [0, "o", "path.basename(file)                          → \"2026-11-04 会議.md\""], [0, "o", "path.basename(file, '.md')                   → \"2026-11-04 会議\""], [0, "o", "path.extname(file)                           → \".md\""], [0, "o", "path.extname('archive.tar.gz')               → \".gz\""], [0, "o", "path.extname('.zshrc')                       → \"\""], [0, "o", "..."]]},
  "te-s3-2-1": {"label": "3.2節 node notes.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node notes.mjs"], [0, "w", 250], [0, "o", "作業フォルダ: /var/folders/xx/.../T/ch15-notes-uAke1w"], [0, "o", "1. 読んだ中身: \"# メモA\\n追記した行\\n\""], [0, "o", "2. memos の中: [ 'a.md（ファイル）' ]"], [0, "o", "3. 無いファイルを読むと: ENOENT"], [0, "o", "4. 片付けた"]]},
  "te-s3-2-2": {"label": "3.2節 node samples/fs-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/fs-demo.mjs"], [0, "w", 250], [0, "o", "作業フォルダ: /var/folders/.../T/ch15-fs-demo"], [0, "o", "1. readFile: \"# メモA\\n追記した行\\n\""], [0, "o", "2. flag wx で既にあるファイルに書くと: EEXIST"], [0, "o", "3. 無いファイルを読む: ENOENT"], [0, "o", "3. フォルダを readFile: EISDIR"], [0, "o", "3. 空でないフォルダを rmdir: ENOTEMPTY"], [0, "o", "4. stat: { size: 26, isFile: true, isDirectory: false, mtime: true }"], [0, "o", "5. readdir: [ '2026（フォルダ）', 'b.md（ファイル）', 'link-to-a.md（リンク）' ]"], [0, "o", "   recursive: [ 'memos', 'memos/2026', 'memos/2026/a.md', 'memos/b.md', 'memos/link-to-a.md' ]"], [0, "o", "6. b.md はまだあるか: false"], [0, "o", "7. 片付けた: 消えた"]]},
  "te-s3-2-3": {"label": "3.2節 node link-check.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node link-check.mjs"], [0, "w", 250], [0, "o", "1. a.txt: isFile=true isDirectory=false isSymbolicLink=false"], [0, "o", "1. link.txt: isFile=false isDirectory=false isSymbolicLink=true"], [0, "o", "1. sub: isFile=false isDirectory=true isSymbolicLink=false"], [0, "o", "2. stat : isFile = true / size = 11"], [0, "o", "3. lstat: isSymbolicLink = true / size = 5"]]},
  "te-s3-4-1": {"label": "3.4節 node samples/atomic-write-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/atomic-write-demo.mjs"], [0, "w", 250], [0, "o", "(1) そのまま上書き     :     65550 文字、壊れている（JSON として読めない）"], [0, "o", "(2) 一時ファイル + rename:        30 文字、元のまま（正しい JSON）、残った一時ファイル 1 個"]]},
  "te-s3-4-2": {"label": "3.4節 node safe-write.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node safe-write.mjs"], [0, "w", 250], [0, "o", "1. rename の前: \"{\\\"n\\\":1}\\n\""], [0, "o", "   フォルダの中: 2 個"], [0, "o", "2. rename の後: \"{\\\"n\\\":2}\\n\""], [0, "o", "   フォルダの中: [ 'data.json' ]"]]},
  "te-s5-1": {"label": "5節 node emitter.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node emitter.mjs"], [0, "w", 250], [0, "o", "emit の前"], [0, "o", "進み具合: 50%"], [0, "o", "進み具合: 100%"], [0, "o", "終わった: { bytes: 1234 }"], [0, "o", "emit の後"]]},
  "te-s5-2": {"label": "5節 node samples/events-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/events-demo.mjs"], [0, "w", 250], [0, "o", "1. progress 25%"], [0, "o", "..."], [0, "o", "2. await once(emitter, \"done\") → { bytes: 100 }"], [0, "o", "3. emit の前"], [0, "o", "3. リスナーの中"], [0, "o", "3. emit の後"], [0, "o", "4. error のリスナーが無いと throw される: 誰も聞いていないエラー"], [0, "o", "(node:6113) MaxListenersExceededWarning: Possible EventEmitter memory leak detected. 11 data listeners added to [EventEmitter]. MaxListeners is 10. ..."], [0, "o", "5. 警告: MaxListenersExceededWarning"], [0, "o", "6. for await で受け取った tick 1"], [0, "o", "..."], [0, "o", "6. signal で止めた: AbortError"]]},
  "te-s6-1": {"label": "6節 REPL: Buffer.from('Aあ')", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "Buffer.from('Aあ')"], [0, "w", 150], [0, "o", "<Buffer 41 e3 81 82>"], [0, ">", "'Aあ'.length"], [0, "w", 150], [0, "o", "2"], [0, ">", "Buffer.byteLength('Aあ')"], [0, "w", 150], [0, "o", "4"], [0, ">", "Buffer.from('Aあ').toString()"], [0, "w", 150], [0, "o", "'Aあ'"]]},
  "te-s6-2": {"label": "6節 REPL: Buffer.from('hi').toString('he", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "Buffer.from('hi').toString('hex')"], [0, "w", 150], [0, "o", "'6869'"], [0, ">", "Buffer.from('6869', 'hex').toString()"], [0, "w", 150], [0, "o", "'hi'"], [0, ">", "Buffer.from('café')"], [0, "w", 150], [0, "o", "<Buffer 63 61 66 c3 a9>"], [0, ">", "Buffer.from('café'.normalize('NFD'))"], [0, "w", 150], [0, "o", "<Buffer 63 61 66 65 cc 81>"], [0, ">", "'café'.normalize('NFD').length"], [0, "w", 150], [0, "o", "5"]]},
  "te-s6-3": {"label": "6節 node samples/buffer-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/buffer-demo.mjs"], [0, "w", 250], [0, "o", "1. Buffer.from(\"Aあ😀\"): 41 e3 81 82 f0 9f 98 80 （8 バイト）"], [0, "o", "   文字列の length: 4 / 文字の数: 3"], [0, "o", "   ..."], [0, "o", "3. チャンク: [ 'e3 81 93 e3', '82 93 e3 81', 'ab e3 81 a1 e3 81 af' ]"], [0, "o", "   チャンクごとに toString: こ�����ちは"], [0, "o", "4. Buffer.concat してから toString: こんにちは"], [0, "o", "5. StringDecoder: こんにちは"], [0, "o", "   TextDecoder(stream: true): こんにちは"], [0, "o", "6. a === b: false / a.equals(b): true / Buffer.compare(a, b): 0"]]},
  "te-s7-1-1": {"label": "7.1節 node samples/readline-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/readline-demo.mjs"], [0, "w", 250], [0, "o", "1,000,000 行、46 MiB のファイルを作った"], [0, "o", "readFile: 500 の行 20,000 件、1073ms、メモリの最大 220 MiB"], [0, "o", "readline: 500 の行 20,000 件、264ms、メモリの最大 64 MiB"]]},
  "te-s7-2-1": {"label": "7.2節 node samples/stream-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/stream-demo.mjs"], [0, "w", 250], [0, "o", "1. gzip: 1388890 バイト → 237141 バイト"], [0, "o", "2. Transform: 22 個のチャンク（1つ 64KiB まで）で流れた。先頭: LINE 0 OK"], [0, "o", "3. 背圧: write() が false を返した回数 5、drain の回数 5"], [0, "o", "4. for await で読んだバイト数: 1388890"], [0, "o", "5. Readable.from(ジェネレータ): [ '1\\n', '2\\n', '3\\n' ]"], [0, "o", "6. pipeline の失敗: 途中で失敗 / 書く側は閉じられた: true"]]},
  "te-s7-4-1": {"label": "7.4節 node count-lines.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node count-lines.mjs"], [0, "w", 250], [0, "o", "README.md: 557 行、そのうち「Stream」を含む行は 25 行"], [0, "$", "node count-lines.mjs README.md Buffer"], [0, "w", 250]]},
  "te-s7-5-1": {"label": "7.5節 node char-counter.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node char-counter.mjs"], [0, "w", 250], [0, "o", "{ bytes: 4, text: 'こ' }"], [0, "o", "{ bytes: 5, text: 'んに' }"], [0, "o", "{ bytes: 6, text: 'ちは' }"], [0, "o", "{ total: 5 }"], [0, "e", "エラー: TypeError ERR_ENCODING_INVALID_ENCODED_DATA"]]},
  "te-s7-6-1": {"label": "7.6節 node gz-lines.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node gz-lines.mjs"], [0, "w", 250], [0, "o", "1. gz のファイルの先頭の2バイト: <Buffer 1f 8b>"], [0, "o", "2. 展開して読んだ行: [ '1行目', '2行目', '3行目' ]"], [0, "o", "3. 無いファイル: ENOENT"]]},
  "te-s8-2-1": {"label": "8.2節 node run-ls.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node run-ls.mjs"], [0, "w", 250], [0, "o", "samples の中: ["], [0, "o", "  'README.md',"], [0, "o", "  'atomic-write-demo.mjs',"], [0, "o", "  ..."], [0, "o", "]"], [0, "o", "失敗したとき: 終了コード 1 / ls: no-such-dir: No such file or directory"]]},
  "te-s8-2-2": {"label": "8.2節 node samples/child-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/child-demo.mjs"], [0, "w", 250], [0, "n", "Mac での出力の例（1と2は OS によって変わる）"], [0, "o", "1. execFile(\"ls\", [\"-1\", \"/\"]) の最初の3行: [ 'Applications', 'Library', 'System' ]"], [0, "o", "2. 失敗したとき: code = 1 / stderr = ls: /no/such/dir: No such file or directory"], [0, "o", "3. exec（シェルを通す）: [ '!!! ファイル名に書かれたコマンドが実行された !!!' ]"], [0, "o", "4. execFile（シェルを通さない）: 2 report.txt; echo \"!!! ファイル名に書かれたコマンドが実行された !!!\""], [0, "o", "5. spawn の出力: tick 1"], [0, "o", "..."], [0, "o", "6. timeout で止めた: killed = true / signal = SIGTERM"]]},
  "ex-ex1-1": {"label": "問題1 node --test json-files.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test json-files.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 8"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test step-counter.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test step-counter.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 7"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node env-report.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node env-report.mjs"], [0, "w", 250], [0, "o", "{"], [0, "o", "  \"node\": \"v24.11.0\","], [0, "o", "  \"npm\": \"11.6.1\","], [0, "o", "  \"git\": \"git version 2.50.1 (Apple Git-155)\","], [0, "o", "  \"platform\": \"darwin\","], [0, "o", "  \"arch\": \"arm64\","], [0, "o", "  \"home\": \"/Users/alice\""], [0, "o", "}"], [0, "$", "node --test env-report.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 7"], [0, "o", "ℹ fail 0"]]},
  "ex-ex5-1": {"label": "問題5 node --test atomic.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test atomic.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 9"], [0, "o", "ℹ fail 0"]]},
  "ex-ex6-1": {"label": "問題6 node --test lines.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test lines.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 9"], [0, "o", "ℹ fail 0"]]},
  "ex-ex7-1": {"label": "問題7 node --test job-queue.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test job-queue.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 10"], [0, "o", "ℹ fail 0"]]},
  "ex-ex8-1": {"label": "問題8 node --test log-stream.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test log-stream.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 7"], [0, "o", "ℹ fail 0"]]},
  "ex-ex9-1": {"label": "問題9 node --test dir-size.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test dir-size.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"], [0, "$", "node dir-size.mjs ~/dev"], [0, "w", 250]]},
  "so-ex4-1": {"label": "問題4 node predict.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node predict.mjs"], [0, "w", 250], [0, "o", " 1: \"/srv/app/uploads/a.png\""], [0, "o", " 2: \"/srv/app/etc/passwd\""], [0, "o", " 3: \"/etc/passwd\""], [0, "o", " 4: \"/etc/passwd\""], [0, "o", " 5: \"memo.txt\""], [0, "o", " 6: \".JPG\""], [0, "o", " 7: \"\""], [0, "o", " 8: \"img/a.png\""], [0, "o", " 9: \"../secret.txt\""], [0, "o", "10: \"a/b\""], [0, "o", "11: \"../b\""], [0, "o", "12: 2"], [0, "o", "13: 3"], [0, "o", "14: \"4/2\""], [0, "o", "15: \"hello\""]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  { id: 'stdapi', term: '標準 API（組み込みモジュール）', en: 'built-in modules', match: ['組み込みモジュール'], mark: false, ref: '#intro', refLabel: 'はじめに',
    short: 'Node.js に最初から入っている機能のまとまり。<code>node:path</code> のように <code>node:</code> を付けて import する（第14章5.1節）。' },
  { id: 'stability', term: 'Stability', en: 'stability index', match: ['Stability'], ref: '#s1', refLabel: '1節',
    short: '公式のドキュメントに書かれている、その機能がどれだけ安定しているかの印。0 は使わない方がよい、1 は試し中、2 は安定。' },
  { id: 'cwd', term: '今のフォルダ', en: 'current working directory', match: ['process.cwd()'], ref: '#s2', refLabel: '2節',
    short: 'コマンドを打ったときにいたフォルダ。<code>process.cwd()</code> で取れる。スクリプトのあるフォルダ（<code>import.meta.dirname</code>）とは限らない。' },
  { id: 'abspath', term: '絶対パス', en: 'absolute path', match: ['絶対パス'], ref: '#s2', refLabel: '2節',
    short: '<code>/</code> で始まる、一番上のフォルダからの道のり。今のフォルダに関係なく同じ場所を指す。そうでないものが相対パス。' },
  { id: 'traversal', term: 'パストラバーサル', en: 'path traversal', match: ['パストラバーサル'], ref: '#s2', refLabel: '2節',
    short: '<code>..</code> を含む名前を送って、見せるはずのないフォルダの外のファイルを読ませること。守り方は第4部 第19章。' },
  { id: 'errcode', term: 'エラーの code', en: 'error code', match: ['ENOENT'], ref: '#s3-3', refLabel: '3.3節',
    short: 'fs の関数が失敗したときに <code>err.code</code> に入る、理由を表す文字列。<code>ENOENT</code> は「無い」、<code>EEXIST</code> は「既にある」。' },
  { id: 'toctou', term: 'TOCTOU', en: 'Time Of Check to Time Of Use', match: ['TOCTOU'], ref: '#s3-3', refLabel: '3.3節',
    short: '確かめてから使うまでの間に、状態が変わってしまう問題。「あるか確かめてから読む」の間に、別のプロセスが消すかもしれない。' },
  { id: 'atomic', term: 'アトミック', en: 'atomic', match: ['アトミック'], ref: '#s3-4', refLabel: '3.4節',
    short: '途中の状態が無く、「全部終わった」か「何も起きていない」かのどちらかになること。同じディスクの中の <code>rename</code> はアトミック。' },
  { id: 'fsync', term: 'fsync', en: 'fsync', match: ['fsync'], ref: '#s3-4', refLabel: '3.4節',
    short: 'OS のメモリにある書き込みを、ディスクまで確実に書き出させる命令。遅いが、電源が切れても中身が残る。' },
  { id: 'emitter', term: 'EventEmitter', en: 'EventEmitter', match: ['EventEmitter'], mark: false, ref: '#s5', refLabel: '5節',
    short: '「何かが起きたら、登録しておいた関数を呼ぶ」仕組み。サーバ・Stream・子プロセスもこれを継承している。' },
  { id: 'listener', term: 'リスナー', en: 'listener', match: ['リスナー'], ref: '#s5', refLabel: '5節',
    short: '<code>on</code> や <code>once</code> で登録しておく関数。イベントが起きると呼ばれる。' },
  { id: 'leak', term: 'メモリリーク', en: 'memory leak', match: ['メモリリーク'], ref: '#s5', refLabel: '5節',
    short: '使い終わったものが片付けられず、メモリが増え続けること。長く動くサーバでは、いつか止まる原因になる。' },
  { id: 'blinker', term: 'Blinker', en: 'Blinker', match: ['Blinker'], ref: '#s5', refLabel: '5節',
    short: 'Flask が中で使っている Python のライブラリ。「シグナル」を出して、登録した関数を呼ぶ。' },
  { id: 'byte', term: 'バイト', en: 'byte', match: ['バイト'], ref: '#s6', refLabel: '6節',
    short: 'データの大きさの単位。1バイトは 0〜255 の数1つ（16進数で <code>00</code>〜<code>ff</code>）。' },
  { id: 'buffer', term: 'Buffer', en: 'Buffer', match: ['Buffer'], mark: false, ref: '#s6', refLabel: '6節',
    short: 'Node.js でバイト列を扱う型。<code>Uint8Array</code> に便利な関数を足したもの。' },
  { id: 'uint8', term: 'Uint8Array', en: 'Uint8Array', match: ['Uint8Array'], ref: '#s6', refLabel: '6節',
    short: '0〜255 の数（1バイト）を並べた、JavaScript の標準の型。ブラウザにもある。' },
  { id: 'utf8', term: 'UTF-8', en: 'UTF-8', match: ['UTF-8'], ref: '#s6', refLabel: '6節',
    short: '文字をバイトにする決まりの1つ（第2部 第7章）。英数字は1バイト、ひらがな・漢字は3バイト、絵文字は4バイト。' },
  { id: 'chunk', term: 'チャンク', en: 'chunk', match: ['チャンク'], ref: '#s6', refLabel: '6節',
    short: 'データが小分けに届くときの、1回分のかたまり。文字の途中で切れていることがある。' },
  { id: 'decoder', term: 'TextDecoder・StringDecoder', en: 'TextDecoder / StringDecoder', match: ['TextDecoder', 'StringDecoder'], ref: '#s6', refLabel: '6節',
    short: 'バイト列を文字にする道具。<code>stream: true</code>（StringDecoder は常に）なら、文字の途中で切れたバイトを次のチャンクまで持っておく。' },
  { id: 'timingsafe', term: 'timingSafeEqual', en: 'crypto.timingSafeEqual', match: ['timingSafeEqual'], ref: '#s6', refLabel: '6節',
    short: '中身に関係なく同じ時間で比べる関数。比べる時間から秘密の値を推測されないようにする（第10部）。' },
  { id: 'stream', term: 'Stream', en: 'stream', match: ['Stream'], mark: false, ref: '#s7-1', refLabel: '7.1節',
    short: 'データを小さなチャンクに分けて、届いた分から順に処理する仕組み。Readable・Writable・Transform・Duplex がある。' },
  { id: 'pipeline', term: 'pipeline', en: 'stream.pipeline', match: ['pipeline'], ref: '#s7-2', refLabel: '7.2節',
    short: 'ストリームをつなぐ関数。どこかで失敗したら、全部のストリームを閉じて reject する。' },
  { id: 'generator', term: 'ジェネレータ', en: 'generator', match: ['ジェネレータ'], ref: '#s7-2', refLabel: '7.2節',
    short: '<code>function*</code> で書く、値を1つずつ順に返す関数。<code>Readable.from</code> に渡すと Stream になる。' },
  { id: 'backpressure', term: '背圧（バックプレッシャー）', en: 'backpressure', match: ['背圧'], mark: false, ref: '#s7-3', refLabel: '7.3節',
    short: '書く側が遅いとき、<code>write()</code> が <code>false</code> を返して「少し待って」と伝え、<code>drain</code> まで待ってもらう仕組み。' },
  { id: 'hwm', term: 'highWaterMark', en: 'highWaterMark', match: ['highWaterMark'], ref: '#s7-3', refLabel: '7.3節',
    short: 'Stream が溜めてよい量の目安。超えると <code>write()</code> が <code>false</code> を返す。' },
  { id: 'crlf', term: 'CRLF', en: 'carriage return + line feed', match: ['CRLF'], ref: '#s7-4', refLabel: '7.4節',
    short: '<code>\\r\\n</code> の2文字の改行。Windows のファイルや HTTP で使う。Mac・Linux のファイルはふつう <code>\\n</code> だけ。' },
  { id: 'uuid', term: 'UUID', en: 'universally unique identifier', match: ['randomUUID'], ref: '#s8-1', refLabel: '8.1節',
    short: 'ほかと重ならない ID の決まった形（<code>xxxxxxxx-xxxx-…</code>）。<code>crypto.randomUUID()</code> は推測できない乱数で作る。' },
  { id: 'child', term: '子プロセス', en: 'child process', match: ['子プロセス'], ref: '#s8-2', refLabel: '8.2節',
    short: 'プログラムが起動した、別のプログラム。<code>execFile</code>・<code>spawn</code>・<code>exec</code> で起動する。' },
  { id: 'shell', term: 'シェル', en: 'shell', match: ['シェル'], ref: '#s8-2', refLabel: '8.2節',
    short: 'コマンドの文字列を読んで、パイプや <code>;</code> を解釈して実行するプログラム（zsh・<code>/bin/sh</code> など。第1章）。' },
  { id: 'cmdinj', term: 'コマンドインジェクション', en: 'command injection', match: ['コマンドインジェクション'], ref: '#s8-2', refLabel: '8.2節',
    short: 'シェルに渡す文字列に、利用者の入力が混ざって、別のコマンドとして実行されてしまうこと。<code>execFile</code> で防ぐ。' },
  { id: 'dosx', term: 'DoS', en: 'Denial of Service', match: ['DoS'], ref: '#practice', refLabel: '練習問題6の解答',
    short: 'サービス妨害。サーバを重くしたり止めたりして、ほかの人が使えないようにすること。' },
  { id: 'callstack', term: 'コールスタック', en: 'call stack', match: ['コールスタック'], ref: '#practice', refLabel: '練習問題8の解答',
    short: '呼び出し中の関数と引数を積んでおく場所。大きさに限りがあり、超えると <code>RangeError</code> になる（第13章1.1節）。' },
];

Course.init({ key: 'ch15', sims: SIMS, glossary: GLOSSARY });

/* ------------------------------------------------------------ 2節 path を、このページの REPL で使えるように */
/* Node.js の path.posix を、ブラウザで動くように書き写したもの（Node.js の lib/path.js と同じ手順）。
   cwd は、本文の例に合わせて /Users/alice/dev/part03/ch15-node-api とする */
globalThis.path = (() => {
  const CWD = '/Users/alice/dev/part03/ch15-node-api';
  function normalizeString(p, allowAboveRoot) {
    let res = '';
    let lastSegmentLength = 0;
    let lastSlash = -1;
    let dots = 0;
    let code = 0;
    for (let i = 0; i <= p.length; ++i) {
      if (i < p.length) code = p.charCodeAt(i);
      else if (code === 47) break;
      else code = 47;
      if (code === 47) {
        if (lastSlash === i - 1 || dots === 1) {
          // 何もしない
        } else if (dots === 2) {
          if (res.length < 2 || lastSegmentLength !== 2 || res.charCodeAt(res.length - 1) !== 46 || res.charCodeAt(res.length - 2) !== 46) {
            if (res.length > 2) {
              const lastSlashIndex = res.lastIndexOf('/');
              if (lastSlashIndex === -1) { res = ''; lastSegmentLength = 0; }
              else { res = res.slice(0, lastSlashIndex); lastSegmentLength = res.length - 1 - res.lastIndexOf('/'); }
              lastSlash = i; dots = 0; continue;
            } else if (res.length !== 0) {
              res = ''; lastSegmentLength = 0; lastSlash = i; dots = 0; continue;
            }
          }
          if (allowAboveRoot) { res += res.length > 0 ? '/..' : '..'; lastSegmentLength = 2; }
        } else {
          if (res.length > 0) res += '/' + p.slice(lastSlash + 1, i);
          else res = p.slice(lastSlash + 1, i);
          lastSegmentLength = i - lastSlash - 1;
        }
        lastSlash = i; dots = 0;
      } else if (code === 46 && dots !== -1) {
        ++dots;
      } else {
        dots = -1;
      }
    }
    return res;
  }
  const str = (name, v) => { if (typeof v !== 'string') throw new TypeError(`The "${name}" argument must be of type string. Received ${v === null ? 'null' : typeof v}`); };
  const posix = {
    sep: '/',
    resolve(...args) {
      let resolvedPath = '';
      let resolvedAbsolute = false;
      for (let i = args.length - 1; i >= -1 && !resolvedAbsolute; i--) {
        const p = i >= 0 ? args[i] : CWD;
        str(`paths[${i}]`, p);
        if (p.length === 0) continue;
        resolvedPath = `${p}/${resolvedPath}`;
        resolvedAbsolute = p.charCodeAt(0) === 47;
      }
      resolvedPath = normalizeString(resolvedPath, !resolvedAbsolute);
      if (resolvedAbsolute) return `/${resolvedPath}`;
      return resolvedPath.length > 0 ? resolvedPath : '.';
    },
    normalize(p) {
      str('path', p);
      if (p.length === 0) return '.';
      const isAbsolute = p.charCodeAt(0) === 47;
      const trailingSeparator = p.charCodeAt(p.length - 1) === 47;
      p = normalizeString(p, !isAbsolute);
      if (p.length === 0) { if (isAbsolute) return '/'; return trailingSeparator ? './' : '.'; }
      if (trailingSeparator) p += '/';
      return isAbsolute ? `/${p}` : p;
    },
    isAbsolute(p) { str('path', p); return p.length > 0 && p.charCodeAt(0) === 47; },
    join(...args) {
      if (args.length === 0) return '.';
      const parts = [];
      for (const a of args) { str('path', a); if (a.length > 0) parts.push(a); }
      if (parts.length === 0) return '.';
      return posix.normalize(parts.join('/'));
    },
    relative(from, to) {
      str('from', from); str('to', to);
      if (from === to) return '';
      from = posix.resolve(from); to = posix.resolve(to);
      if (from === to) return '';
      const fromStart = 1, fromEnd = from.length, fromLen = fromEnd - fromStart;
      const toStart = 1, toLen = to.length - toStart;
      const length = fromLen < toLen ? fromLen : toLen;
      let lastCommonSep = -1;
      let i = 0;
      for (; i < length; i++) {
        const fromCode = from.charCodeAt(fromStart + i);
        if (fromCode !== to.charCodeAt(toStart + i)) break;
        else if (fromCode === 47) lastCommonSep = i;
      }
      if (i === length) {
        if (toLen > length) {
          if (to.charCodeAt(toStart + i) === 47) return to.slice(toStart + i + 1);
          if (i === 0) return to.slice(toStart + i);
        } else if (fromLen > length) {
          if (from.charCodeAt(fromStart + i) === 47) lastCommonSep = i;
          else if (i === 0) lastCommonSep = 0;
        }
      }
      let out = '';
      for (i = fromStart + lastCommonSep + 1; i <= fromEnd; ++i) {
        if (i === fromEnd || from.charCodeAt(i) === 47) out += out.length === 0 ? '..' : '/..';
      }
      return `${out}${to.slice(toStart + lastCommonSep)}`;
    },
    dirname(p) {
      str('path', p);
      if (p.length === 0) return '.';
      const hasRoot = p.charCodeAt(0) === 47;
      let end = -1, matchedSlash = true;
      for (let i = p.length - 1; i >= 1; --i) {
        if (p.charCodeAt(i) === 47) { if (!matchedSlash) { end = i; break; } }
        else matchedSlash = false;
      }
      if (end === -1) return hasRoot ? '/' : '.';
      if (hasRoot && end === 1) return '//';
      return p.slice(0, end);
    },
    basename(p, suffix) {
      if (suffix !== undefined) str('suffix', suffix);
      str('path', p);
      let start = 0, end = -1, matchedSlash = true;
      if (suffix !== undefined && suffix.length > 0 && suffix.length <= p.length) {
        if (suffix === p) return '';
        let extIdx = suffix.length - 1, firstNonSlashEnd = -1;
        for (let i = p.length - 1; i >= 0; --i) {
          const code = p.charCodeAt(i);
          if (code === 47) { if (!matchedSlash) { start = i + 1; break; } }
          else {
            if (firstNonSlashEnd === -1) { matchedSlash = false; firstNonSlashEnd = i + 1; }
            if (extIdx >= 0) {
              if (code === suffix.charCodeAt(extIdx)) { if (--extIdx === -1) end = i; }
              else { extIdx = -1; end = firstNonSlashEnd; }
            }
          }
        }
        if (start === end) end = firstNonSlashEnd;
        else if (end === -1) end = p.length;
        return p.slice(start, end);
      }
      for (let i = p.length - 1; i >= 0; --i) {
        if (p.charCodeAt(i) === 47) { if (!matchedSlash) { start = i + 1; break; } }
        else if (end === -1) { matchedSlash = false; end = i + 1; }
      }
      if (end === -1) return '';
      return p.slice(start, end);
    },
    extname(p) {
      str('path', p);
      let startDot = -1, startPart = 0, end = -1, matchedSlash = true, preDotState = 0;
      for (let i = p.length - 1; i >= 0; --i) {
        const code = p.charCodeAt(i);
        if (code === 47) { if (!matchedSlash) { startPart = i + 1; break; } continue; }
        if (end === -1) { matchedSlash = false; end = i + 1; }
        if (code === 46) { if (startDot === -1) startDot = i; else if (preDotState !== 1) preDotState = 1; }
        else if (startDot !== -1) preDotState = -1;
      }
      if (startDot === -1 || end === -1 || preDotState === 0 || (preDotState === 1 && startDot === end - 1 && startDot === startPart + 1)) return '';
      return p.slice(startDot, end);
    },
    parse(p) {
      str('path', p);
      const ret = { root: '', dir: '', base: '', ext: '', name: '' };
      if (p.length === 0) return ret;
      const isAbsolute = p.charCodeAt(0) === 47;
      const first = isAbsolute ? 1 : 0;
      if (isAbsolute) ret.root = '/';
      let startDot = -1, startPart = 0, end = -1, matchedSlash = true, preDotState = 0;
      for (let i = p.length - 1; i >= first; --i) {
        const code = p.charCodeAt(i);
        if (code === 47) { if (!matchedSlash) { startPart = i + 1; break; } continue; }
        if (end === -1) { matchedSlash = false; end = i + 1; }
        if (code === 46) { if (startDot === -1) startDot = i; else if (preDotState !== 1) preDotState = 1; }
        else if (startDot !== -1) preDotState = -1;
      }
      if (end !== -1) {
        const start = startPart === 0 && isAbsolute ? 1 : startPart;
        if (startDot === -1 || preDotState === 0 || (preDotState === 1 && startDot === end - 1 && startDot === startPart + 1)) {
          ret.base = ret.name = p.slice(start, end);
        } else {
          ret.name = p.slice(start, startDot);
          ret.base = p.slice(start, end);
          ret.ext = p.slice(startDot, end);
        }
      }
      if (startPart > 0) ret.dir = p.slice(0, startPart - 1);
      else if (isAbsolute) ret.dir = '/';
      return ret;
    },
  };
  return posix;
})();
JsLab.setup();

/* ------------------------------------------------------------ 6節 チャンクの境目で文字が切れる */
(() => {
  const root = $('#chunk-lab');
  if (!root) return;
  const input = $('#ck-text', root);
  const sizesEl = $('#ck-sizes', root);
  let size = 4;
  for (let n = 1; n <= 6; n++) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn'; b.dataset.size = String(n);
    b.textContent = `${n} バイトずつ`;
    b.setAttribute('aria-pressed', String(n === size));
    b.addEventListener('click', () => { size = n; draw(); });
    sizesEl.append(b);
  }
  const hex = (n) => n.toString(16).padStart(2, '0');
  // 文字ごとのバイトの範囲（色分けのため）
  function charRanges(text) {
    const out = [];
    let at = 0;
    for (const ch of text) {
      const len = new TextEncoder().encode(ch).length;
      out.push({ ch, from: at, to: at + len });
      at += len;
    }
    return out;
  }
  const shown = (s) => s.length ? esc(s).replaceAll('�', '<span class="ck-bad">�</span>') : '<span class="ck-none">（まだ出ない）</span>';
  function draw() {
    $$('[data-size]', sizesEl).forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.size) === size)));
    const text = input.value;
    const bytes = new TextEncoder().encode(text);
    const ranges = charRanges(text);
    const owner = new Array(bytes.length);
    ranges.forEach((r, i) => { for (let k = r.from; k < r.to; k++) owner[k] = i; });
    const chunks = [];
    for (let i = 0; i < bytes.length; i += size) chunks.push(bytes.subarray(i, i + size));
    const stream = new TextDecoder('utf-8');
    let html = '';
    chunks.forEach((c, ci) => {
      const start = ci * size;
      let cells = '';
      c.forEach((byte, k) => {
        const o = owner[start + k];
        const r = ranges[o];
        const cut = r.from < start || r.to > start + c.length;
        cells += `<span class="ck-b c${o % 6}${cut ? ' cut' : ''}" title="「${esc(r.ch)}」の ${start + k - r.from + 1} バイト目">${hex(byte)}</span>`;
      });
      const each = new TextDecoder().decode(c);
      const st = stream.decode(c, { stream: true });
      html += `<div class="ck-chunk"><div class="ck-cap">チャンク ${ci + 1}</div><div class="ck-cells">${cells}</div>`
        + `<div class="ck-res"><span>toString()</span> ${shown(each)}</div>`
        + `<div class="ck-res"><span>stream</span> ${shown(st)}</div></div>`;
    });
    $('#ck-bytes', root).innerHTML = html || '<span class="ck-none">文字を打ってください</span>';
    const eachAll = chunks.map((c) => new TextDecoder().decode(c)).join('');
    $('#ck-each', root).innerHTML = shown(eachAll);
    $('#ck-concat', root).innerHTML = shown(new TextDecoder().decode(bytes));
    const d = new TextDecoder();
    $('#ck-stream', root).innerHTML = shown(chunks.map((c) => d.decode(c, { stream: true })).join('') + d.decode());
  }
  input.addEventListener('input', draw);
  for (const b of $$('[data-ck]', root)) b.addEventListener('click', () => { input.value = b.dataset.ck; draw(); });
  draw();
})();

/* ------------------------------------------------------------ 7.3節 背圧の模型 */
(() => {
  const root = $('#bp-lab');
  if (!root) return;
  const HWM = 4, TOTAL = 40, READ_MS = 100, WRITE_EVERY = 3;
  const bar = $('#bp-bar', root);
  let run = 0;
  function render(buffered, max) {
    const cells = Math.max(max, 12);
    bar.style.setProperty('--cells', String(cells));
    bar.innerHTML = `<span class="bp-hwm" style="--at: ${HWM}"></span>` + Array.from({ length: buffered }, (_, i) => `<span class="bp-c${i >= HWM ? ' over' : ''}"></span>`).join('');
    $('#bp-n', root).textContent = `${buffered} チャンク`;
  }
  $('#bp-go', root).addEventListener('click', async () => {
    const id = ++run;
    const respect = $('#bp-wait', root).checked;
    let read = 0, written = 0, buffered = 0, paused = false, needDrain = false, falses = 0, drains = 0, peak = 0, tick = 0;
    const rEl = $('#bp-r', root), wEl = $('#bp-w', root), out = $('#bp-out', root);
    out.textContent = '';
    const step = reduceMotion ? 20 : READ_MS;
    while (written < TOTAL) {
      if (id !== run) return;
      tick++;
      // 読む側: 止められていなければ、1チャンク読んで write() する
      if (read < TOTAL && !paused) {
        read++; buffered++;
        if (buffered >= HWM) { falses++; needDrain = true; if (respect) paused = true; }
        rEl.textContent = paused ? 'write() が false → drain を待つ' : `${read} 個目を write()`;
      } else if (read >= TOTAL) rEl.textContent = '全部読んだ';
      // 書く側: 3 回に1回、1チャンク書き終わる
      if (tick % WRITE_EVERY === 0 && buffered > 0) {
        buffered--; written++;
        wEl.textContent = `${written} 個目を書いた`;
        if (buffered === 0 && needDrain) { needDrain = false; drains++; paused = false; rEl.textContent = 'drain が来た → 再開'; }
      }
      peak = Math.max(peak, buffered);
      render(buffered, respect ? 12 : TOTAL);
      await wait(step);
    }
    rEl.textContent = '終わり'; wEl.textContent = `${written} 個を書いた`;
    out.innerHTML = respect
      ? `<b>溜まったのは最大 ${peak} チャンク</b>write() が false を返した回数 ${falses}、drain の回数 ${drains}。読む側が待つので、溜まる量は highWaterMark の近くで止まります。`
      : `<b>溜まったのは最大 ${peak} チャンク</b>write() が false を返しても読み続けたので、書けないチャンクがメモリに溜まり続けました。ファイルが大きいほど、メモリを使います。`;
  });
  render(0, 12);
})();
})();
