/* 第13章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、この章の図と実験室。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js、
   コードを書き換えて動かす部品は ../../../html-assets/js-lab.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s1-1-1": {"label": "1.1節 node blocking-loop.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node blocking-loop.mjs"], [0, "w", 250], [0, "o", "   0ms 500ms かかる計算を始める"], [0, "o", " 500ms 計算が終わった（11020100 回まわった）"], [0, "o", " 500ms タイマーが呼ばれた（10ms 後のはず）"]]},
  "te-s1-1-2": {"label": "1.1節 node samples/stack-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/stack-demo.mjs"], [0, "w", 250], [0, "o", "   0ms 10ms 後に呼ぶタイマーを予約する"], [0, "o", "   2ms 500ms かかる計算を始める"], [0, "o", " 500ms 計算が終わった（8,964,723 回まわった）"], [0, "o", " 520ms コールスタックには、およそ 9,636 段まで積める"], [0, "o", " 521ms 同期のコードが終わった。ここからタイマーの番"], [0, "o", " 522ms タイマーが呼ばれた（10ms のはずが…）"]]},
  "te-s2-1-1": {"label": "2.1節 node order-basic.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node order-basic.mjs"], [0, "w", 250], [0, "o", "A 同期"], [0, "o", "E 同期"], [0, "o", "C then"], [0, "o", "D queueMicrotask"], [0, "o", "B setTimeout 0"]]},
  "te-s2-1-2": {"label": "2.1節 node samples/queues-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/queues-demo.mjs"], [0, "w", 250], [0, "o", "同期のコード 1"], [0, "o", "同期のコード 2"], [0, "o", "Promise.then"], [0, "o", "queueMicrotask"], [0, "o", "then の中の then"], [0, "o", "process.nextTick"], [0, "o", "setTimeout 0"], [0, "o", "setImmediate"]]},
  "te-s3-2-1": {"label": "3.2節 node samples/phases-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/phases-demo.mjs"], [0, "w", 250], [0, "n", "何度か実行してみる"], [0, "o", "(1) timeout (1) immediate (2) immediate (2) timeout"], [0, "o", "(1) immediate (1) timeout (2) immediate (2) timeout"]]},
  "te-s3-3-1": {"label": "3.3節 node samples/queues-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/queues-demo.mjs"], [0, "w", 250], [0, "n", "ES モジュール"], [0, "o", "..."], [0, "o", "Promise.then"], [0, "o", "queueMicrotask"], [0, "o", "then の中の then"], [0, "h", "process.nextTick"], [0, "n", "マイクロタスクの後"], [0, "o", ""], [0, "$", "node samples/queues-demo.cjs"], [0, "w", 250], [0, "n", "CommonJS（第14章）"], [0, "o", "..."], [0, "h", "process.nextTick"], [0, "n", "マイクロタスクの前"], [0, "o", "Promise.then"], [0, "o", "queueMicrotask"], [0, "o", "then の中の then"]]},
  "te-s4-2-1": {"label": "4.2節 node samples/threadpool-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/threadpool-demo.mjs"], [0, "w", 250], [0, "o", "CPU のコア数: 4、UV_THREADPOOL_SIZE: （未設定 = 4）"], [0, "o", "pbkdf2 を 8 回、非同期で同時に実行します"], [0, "o", "    1ms 8 個を頼み終わった（まだ1つも終わっていない）"], [0, "o", "  153ms 1 番目が終わった"], [0, "o", "  191ms 2 番目が終わった"], [0, "o", "  196ms 4 番目が終わった"], [0, "o", "  255ms 3 番目が終わった"], [0, "o", "  299ms 5 番目が終わった"], [0, "o", "  334ms 6 番目が終わった"], [0, "o", "  363ms 7 番目が終わった"], [0, "o", "  400ms 8 番目が終わった"], [0, "o", "  400ms すべて終わった。50ms ごとのタイマーは 7 回動いた（空いていれば約 7 回）"], [0, "o", ""], [0, "$", "UV_THREADPOOL_SIZE=2 node samples/threadpool-demo.mjs | tail -1"], [0, "w", 250], [0, "n", "環境変数を付けて実行し、最後の1行だけ表示"], [0, "o", "  586ms すべて終わった。50ms ごとのタイマーは 11 回動いた（空いていれば約 11 回）"], [0, "o", ""], [0, "$", "node samples/threadpool-demo.mjs sync | tail -1"], [0, "w", 250], [0, "o", " 1236ms すべて終わった。50ms ごとのタイマーは 0 回動いた（空いていれば約 24 回）"]]},
  "te-s5-1-1": {"label": "5.1節 node block-server.mjs", "panes": ["ターミナル1（~/dev/part03/ch13-event-loop で）", "ターミナル2"], "steps": [[0, "$", "node block-server.mjs"], [0, "w", 250], [0, "o", ""], [1, "$", "curl -s http://127.0.0.1:9133/slow &"], [1, "w", 250], [1, "$", "curl -s -w '%{time_total}秒\\n' http://127.0.0.1:9133/fast"], [1, "w", 250], [1, "o", "fast"], [1, "o", "2.804790秒"], [1, "o", "slow: 3秒計算した"]]},
  "te-s5-1-2": {"label": "5.1節 curl -s http://127.0.0.1:9133/wait &", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s http://127.0.0.1:9133/wait &"], [0, "w", 250], [0, "$", "curl -s -w '%{time_total}秒\\n' http://127.0.0.1:9133/fast"], [0, "w", 250], [0, "o", "fast"], [0, "o", "0.001042秒"]]},
  "te-s6-1-1": {"label": "6.1節 node use-worker.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node use-worker.mjs"], [0, "w", 250], [0, "o", "1. Worker を起動した（結果はまだ）"], [0, "o", "2. Worker から届いた: 49"], [0, "o", "3. Worker の中の例外: TypeError: 数ではありません: abc"]]},
  "te-s6-1-2": {"label": "6.1節 node samples/worker-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/worker-demo.mjs"], [0, "w", 250], [0, "o", "メインのスレッドで計算: 結果 216,816、676ms、その間にタイマーは 0 回動いた（空いていれば約 67 回）"], [0, "o", "Worker で計算        : 結果 216,816、706ms、その間にタイマーは 67 回動いた（空いていれば約 70 回）"], [0, "o", "Worker 4つで分けて計算: 結果 216,816、278ms、その間にタイマーは 27 回動いた（空いていれば約 27 回）"]]},
  "te-s6-2-1": {"label": "6.2節 node yield-loop.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node yield-loop.mjs"], [0, "w", 250], [0, "o", " 100ms タイマー（100ms ごと）"], [0, "o", " 202ms タイマー（100ms ごと）"], [0, "o", " 302ms タイマー（100ms ごと）"], [0, "o", " 402ms タイマー（100ms ごと）"], [0, "o", " 502ms タイマー（100ms ごと）"], [0, "o", " 502ms 計算が終わった"]]},
  "te-s7-1": {"label": "7節 node samples/loop-delay-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/loop-delay-demo.mjs"], [0, "w", 250], [0, "o", "何もしない 1秒"], [0, "o", "  遅れ: 平均    0.2ms / 99パーセンタイル    1.4ms / 最大    1.7ms"], [0, "o", "100ms ごとに 30ms 止める"], [0, "o", "  遅れ: 平均    4.0ms / 99パーセンタイル   30.3ms / 最大   30.7ms"], [0, "o", "1回だけ 300ms 止める"], [0, "o", "  遅れ: 平均   15.9ms / 99パーセンタイル  299.3ms / 最大  299.3ms"]]},
  "te-s7-2": {"label": "7節 REPL: const a = performance.now(); f", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "const a = performance.now(); for (let i = 0; i < 1e7; i++); performance.now() - a"], [0, "w", 150], [0, "o", "12.345678   （かかったミリ秒。Mac の速さで変わる）"]]},
  "te-s8-1": {"label": "8節 node unref-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node unref-demo.mjs"], [0, "w", 250], [0, "o", "見張り中"], [0, "o", "見張り中"], [0, "o", "見張り中"], [0, "o", "1秒の仕事が終わった"]]},
  "te-s8-2": {"label": "8節 node samples/exit-demo.mjs 2", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/exit-demo.mjs 2"], [0, "w", 250], [0, "o", " 1002ms 定期的な処理"], [0, "o", " 2003ms 定期的な処理"], [0, "o", " 2501ms 2.5秒の仕事が終わった"], [0, "o", " 2501ms exit イベント（終了コード 0）"], [0, "o", ""], [0, "$", "node samples/exit-demo.mjs 3"], [0, "w", 250], [0, "o", "    0ms 解決されない Promise を await する"], [0, "o", "Warning: Detected unsettled top-level await at file:///.../exit-demo.mjs:30"], [0, "o", "    await new Promise(() => {});"], [0, "o", "    ^"], [0, "o", "    1ms exit イベント（終了コード 13）"]]},
  "ex-ex1-1": {"label": "問題1 node --test sum-squares.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test sum-squares.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test worker-count.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test worker-count.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node --test heartbeat.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test heartbeat.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 3"], [0, "o", "ℹ fail 0"]]},
  "ex-ex5-1": {"label": "問題5 node --test chunked.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test chunked.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 9"], [0, "o", "ℹ fail 0"]]},
  "ex-ex6-1": {"label": "問題6 node redos-measure.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node redos-measure.mjs"], [0, "w", 250], [0, "o", "長さ  17:      6.4ms（結果 false）"], [0, "o", "長さ  19:      3.7ms（結果 false）"], [0, "o", "長さ  21:     14.7ms（結果 false）"], [0, "o", "..."]]},
  "ex-ex6-2": {"label": "問題6 node --test slug.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test slug.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 4"], [0, "o", "ℹ fail 0"]]},
  "ex-ex8-1": {"label": "問題8 bash check-report-server.sh", "panes": ["ターミナル"], "steps": [[0, "$", "bash check-report-server.sh"], [0, "w", 250], [0, "o", "[OK] 1. GET /health"], [0, "o", "..."], [0, "o", "[OK] 7. 503 には Retry-After を付ける"], [0, "o", ""], [0, "o", "すべて成功しました"]]},
  "ex-ex9-1": {"label": "問題9 node --test lag-monitor.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test lag-monitor.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "so-ex4-1": {"label": "問題4 node predict-loop.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node predict-loop.mjs"], [0, "w", 250], [0, "o", "A"], [0, "o", "P"], [0, "o", "L"], [0, "o", "N"], [0, "o", "I"], [0, "o", "O"], [0, "o", "M"], [0, "o", "K"], [0, "o", "J"], [0, "o", "E"], [0, "o", "H"], [0, "o", "B"], [0, "o", "C"], [0, "o", "D"], [0, "o", "F"]]},
  "so-ex6-1": {"label": "問題6 node redos-measure.mjs ../solutions/slug.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node redos-measure.mjs ../solutions/slug.mjs"], [0, "w", 250], [0, "o", "長さ  17:      0.1ms（結果 false）"], [0, "o", "..."], [0, "o", "長さ 101:      0.0ms（結果 false）"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  { id: 'eventloop', term: 'イベントループ', en: 'event loop', match: ['イベントループ'], mark: false, ref: '#s1-2', refLabel: '1.2節',
    short: '「次に実行するもの」を待ち行列から取り出して、JavaScript のスレッドに渡し続ける仕組み。' },
  { id: 'thread', term: 'スレッド', en: 'thread', match: ['スレッド'], ref: '#s1-1', refLabel: '1.1節',
    short: 'プログラムの中で、命令を順に実行していく流れ。Node.js では、JavaScript を実行するスレッドは1つだけ。' },
  { id: 'callstack', term: 'コールスタック', en: 'call stack', match: ['コールスタック'], mark: false, ref: '#s1-1', refLabel: '1.1節',
    short: '今実行中の関数の積み重ね。関数を呼ぶと積まれ、<code>return</code> すると取り除かれる。' },
  { id: 'rtc', term: 'run-to-completion', en: 'run-to-completion', match: ['run-to-completion'], ref: '#s1-1', refLabel: '1.1節',
    short: '今の処理は、コールスタックが空になるまで最後まで実行され、途中で別の処理が割り込まないという決まり。' },
  { id: 'socket', term: 'ソケット', en: 'socket', match: ['ソケット'], ref: '#s1-2', refLabel: '1.2節',
    short: 'プログラムがネットワークの通信に使う「接続の口」（第2部 第5章）。' },
  { id: 'kqueue', term: 'kqueue と epoll', en: 'kqueue / epoll', match: ['kqueue', 'epoll'], ref: '#s1-2', refLabel: '1.2節',
    short: 'OS が持っている、たくさんのソケットをまとめて見張る仕組み。Mac は kqueue、Linux は epoll。' },
  { id: 'libuv', term: 'libuv', en: 'libuv', match: ['libuv'], mark: false, ref: '#s1-2', refLabel: '1.2節',
    short: 'Node.js の中にある C のライブラリ。OS に見張りを頼んだり、裏のスレッドでファイルを読んだりして、終わったらイベントループに知らせる。' },
  { id: 'threadpool', term: 'スレッドプール', en: 'thread pool', match: ['スレッドプール'], mark: false, ref: '#s4', refLabel: '4節',
    short: 'libuv が用意している裏のスレッドの集まり（既定で4本）。ファイル・DNS・重い crypto・zlib に使う。' },
  { id: 'crypto', term: 'crypto', en: 'node:crypto', match: ['crypto'], ref: '#s1-2', refLabel: '1.2節',
    short: '暗号やハッシュの計算をする Node.js の機能（<code>node:crypto</code>）。' },
  { id: 'zlib', term: 'zlib', en: 'node:zlib', match: ['zlib'], ref: '#s1-2', refLabel: '1.2節',
    short: 'データを圧縮・展開する Node.js の機能（<code>node:zlib</code>）。gzip など。' },
  { id: 'io', term: 'I/O', en: 'input / output', match: ['I/O'], ref: '#s2-1', refLabel: '2.1節',
    short: '入出力。ファイルやネットワークの読み書きのこと。' },
  { id: 'microtask', term: 'マイクロタスク', en: 'microtask', match: ['マイクロタスク'], mark: false, ref: '#s2-1', refLabel: '2.1節',
    short: 'Promise の <code>then</code>・<code>await</code> の続き・<code>queueMicrotask</code> が入る待ち行列。今の処理が終わった直後に、空になるまで全部実行される。' },
  { id: 'task', term: 'タスク（マクロタスク）', en: 'task / macrotask', match: ['マクロタスク'], ref: '#s2-1', refLabel: '2.1節',
    short: 'タイマー・I/O のコールバック・<code>setImmediate</code> が入る待ち行列。マイクロタスクが空になった後、1つずつ実行される。' },
  { id: 'qm', term: 'queueMicrotask', en: 'queueMicrotask', match: ['queueMicrotask'], ref: '#s2-1', refLabel: '2.1節',
    short: '関数をマイクロタスクの待ち行列に入れる関数。ブラウザにも Node.js にもある。' },
  { id: 'phase', term: 'フェーズ', en: 'phase', match: ['フェーズ'], mark: false, ref: '#s3-1', refLabel: '3.1節',
    short: 'Node.js のイベントループの1周の中の段階（timers・poll・check など）。種類ごとにタスクを実行する。' },
  { id: 'setimmediate', term: 'setImmediate', en: 'setImmediate', match: ['setImmediate'], ref: '#s3-2', refLabel: '3.2節',
    short: '関数を check のフェーズで呼ぶように予約する、Node.js の関数。「今の I/O の処理が終わったらすぐ」。' },
  { id: 'nexttick', term: 'process.nextTick', en: 'process.nextTick', match: ['process.nextTick', 'nextTick'], ref: '#s3-3', refLabel: '3.3節',
    short: '今のコールバックが終わった直後に関数を呼ぶ、Node.js だけの仕組み。ふつうはマイクロタスクより先（ESM の一番外では後）。' },
  { id: 'core', term: 'コア', en: 'CPU core', match: ['コア'], ref: '#s4-2', refLabel: '4.2節',
    short: 'CPU の中で、計算を同時に進められる部分。4コアなら、4つの計算を同時に進められる。' },
  { id: 'hash', term: 'ハッシュ', en: 'hash', match: ['ハッシュ'], ref: '#s4-2', refLabel: '4.2節',
    short: 'データから決まった長さの値を作る計算。同じデータからは同じ値になり、値から元のデータには戻せない。' },
  { id: 'uvsize', term: 'UV_THREADPOOL_SIZE', en: 'UV_THREADPOOL_SIZE', match: ['UV_THREADPOOL_SIZE'], ref: '#s4-2', refLabel: '4.2節',
    short: 'スレッドプールの本数を決める環境変数。既定は 4、最大 1024。起動するときに渡す。' },
  { id: 'backtrack', term: 'バックトラック', en: 'backtracking', match: ['バックトラック'], ref: '#s5-2', refLabel: '5.2節',
    short: '正規表現が、合わなかったときに戻って、別の合わせ方を試すこと。入力によって回数が爆発することがある。' },
  { id: 'redos', term: 'ReDoS', en: 'Regular expression Denial of Service', match: ['ReDoS'], ref: '#s5-2', refLabel: '5.2節',
    short: 'バックトラックが爆発する入力を送って、正規表現の処理でサーバを止めること。' },
  { id: 'dos', term: 'DoS', en: 'Denial of Service', match: ['DoS'], ref: '#s5-2', refLabel: '5.2節',
    short: 'サービス妨害。サーバを重くしたり止めたりして、ほかの人が使えないようにする攻撃。' },
  { id: 'worker', term: 'Worker（worker_threads）', en: 'worker_threads', match: ['worker_threads', 'Worker'], ref: '#s6-1', refLabel: '6.1節',
    short: '別のスレッドで、別の JavaScript の実行環境を動かす仕組み。メインのスレッドとはメッセージで値をやり取りする。' },
  { id: 'gil', term: 'GIL', en: 'Global Interpreter Lock', match: ['GIL'], ref: '#s6-1', refLabel: '6.1節',
    short: 'Python で、同時に Python のコードを実行できるスレッドを1つに限る仕組み。そのため、スレッドで計算を並列にしても速くならない。' },
  { id: 'percentile', term: 'パーセンタイル', en: 'percentile', match: ['パーセンタイル'], ref: '#s7', refLabel: '7節',
    short: '小さい順に並べたとき、その割合の位置にある値。99パーセンタイルは「遅い方から1%」の値。' },
  { id: 'cpuprof', term: 'CPU プロファイル', en: 'CPU profile', match: ['CPU プロファイル'], ref: '#s7', refLabel: '7節',
    short: 'どの関数にどれだけ時間がかかったかの記録。<code>node --cpu-prof</code> で取れる。' },
  { id: 'unref', term: 'unref', en: 'unref()', match: ['unref'], ref: '#s8', refLabel: '8節',
    short: 'タイマーやソケットに「これだけのためにプロセスを生かしておかなくてよい」と伝えるメソッド。<code>ref()</code> で戻せる。' },
  { id: 'gunicorn', term: 'gunicorn', en: 'gunicorn', match: ['gunicorn'], ref: '#s5-1', refLabel: '5.1節',
    short: 'Flask などの Python の Web アプリを、本番で動かすサーバ。ワーカー（プロセス）を複数立てて、リクエストを分ける。' },
  { id: 'wsgi', term: 'WSGI と ASGI', en: 'WSGI / ASGI', match: ['WSGI', 'ASGI'], ref: '#s9', refLabel: '9節',
    short: 'WSGI は Python の Web アプリとサーバをつなぐ決まり。ASGI はその非同期（asyncio）版。' },
];

Course.init({ key: 'ch13', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 小さな「1歩ずつ」の部品 */
// steps: 番号のボタン（全体の代わりに 0 = 始め）と ▶ 順に再生。show(k) を呼ぶ
function stepButtons(el, n, show, gap = 1800) {
  const btns = [];
  let playing = 0;
  for (let k = 0; k <= n; k++) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = k === 0 ? '始め' : String(k);
    b.addEventListener('click', () => { playing++; go(k); });
    el.append(b); btns.push(b);
  }
  const play = document.createElement('button');
  play.type = 'button'; play.textContent = '▶ 順に再生';
  play.addEventListener('click', async () => {
    const id = ++playing;
    for (let k = 1; k <= n; k++) { if (id !== playing) return; go(k); await wait(reduceMotion ? 600 : gap); }
  });
  el.append(play);
  function go(k) { btns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === k))); show(k); }
  go(0);
}

/* ------------------------------------------------------------ 2.1 order-basic.mjs を1歩ずつ */
(() => {
  const codeEl = $('#el-code');
  if (!codeEl) return;
  const LINES = [
    "console.log('A 同期');",
    "setTimeout(() => console.log('B setTimeout 0'), 0);",
    "Promise.resolve().then(() => console.log('C then'));",
    "queueMicrotask(() => console.log('D queueMicrotask'));",
    "console.log('E 同期');",
  ];
  // [実行中の行（1から。0 は無し）, コールスタック, マイクロタスク, タスク, 出力, 説明]
  const M = 'メインのコード';
  const S = [
    [0, [], [], [], [], '番号のボタンか ▶ 順に再生 で、1歩ずつ進めます。左のコードを、上から実行していきます。'],
    [1, [M, 'console.log'], [], [], ['A 同期'], '1行目。<code>console.log</code> がコールスタックに積まれ、すぐに A が表示されます。'],
    [2, [M, 'setTimeout'], [], ['B の関数'], ['A 同期'], '2行目。<code>setTimeout</code> は関数を<strong>予約するだけ</strong>です。0ms なので、すぐにタスクの待ち行列に入りますが、今は呼ばれません。'],
    [3, [M, 'then'], ['C の関数'], ['B の関数'], ['A 同期'], '3行目。<code>Promise.resolve()</code> はもう成功しているので、<code>then</code> の関数はマイクロタスクの待ち行列に入ります。これも、今は呼ばれません。'],
    [4, [M, 'queueMicrotask'], ['C の関数', 'D の関数'], ['B の関数'], ['A 同期'], '4行目。<code>queueMicrotask</code> も、マイクロタスクの待ち行列の後ろに入れます。'],
    [5, [M, 'console.log'], ['C の関数', 'D の関数'], ['B の関数'], ['A 同期', 'E 同期'], '5行目。E が表示されます。'],
    [0, [], ['C の関数', 'D の関数'], ['B の関数'], ['A 同期', 'E 同期'], 'メインのコードが最後まで終わり、コールスタックが空になりました。ここで、<strong>マイクロタスクを空になるまで</strong>実行します。'],
    [0, ['C の関数'], ['D の関数'], ['B の関数'], ['A 同期', 'E 同期', 'C then'], 'マイクロタスクの先頭の C を取り出して実行します。'],
    [0, ['D の関数'], [], ['B の関数'], ['A 同期', 'E 同期', 'C then', 'D queueMicrotask'], '続けて D。これでマイクロタスクが空になりました。'],
    [0, ['B の関数'], [], [], ['A 同期', 'E 同期', 'C then', 'D queueMicrotask', 'B setTimeout 0'], 'マイクロタスクが空になって初めて、タスクを1つ取り出します。0ms のタイマーの B が、いちばん最後になりました。'],
  ];
  codeEl.innerHTML = LINES.map((l, i) => `<span class="el-line" data-l="${i + 1}"><i>${i + 1}</i>${Course.hlJs(l)}</span>`).join('');
  const q = (items, cls) => items.map((x) => `<span class="el-item ${cls}">${esc(x)}</span>`).join('') || '<span class="el-empty">（空）</span>';
  stepButtons($('#el-steps'), S.length - 1, (k) => {
    const [line, stack, micro, task, out, cap] = S[k];
    $$('.el-line', codeEl).forEach((x) => x.classList.toggle('now', Number(x.dataset.l) === line));
    $('#el-stack').innerHTML = stack.length ? [...stack].reverse().map((x) => `<span class="el-item s">${esc(x)}</span>`).join('') : '<span class="el-empty">（空）</span>';
    $('#el-micro').innerHTML = q(micro, 'm');
    $('#el-task').innerHTML = q(task, 't');
    $('#el-out').innerHTML = out.map((x, i) => `<div class="${i === out.length - 1 && k > 0 && out.length !== S[k - 1][4].length ? 'new' : ''}">${esc(x)}</div>`).join('');
    $('#el-cap').innerHTML = cap;
  }, 2200);
})();

/* ------------------------------------------------------------ 3.1 フェーズ */
(() => {
  const ring = $('#ph-ring');
  if (!ring) return;
  const CAPS = [
    'イベントループは、この6つのフェーズを上から順に回り、最後まで来たら timers に戻ります。番号のボタンで、1つずつ見られます。',
    '① <b>timers</b>: 時間が来た <code>setTimeout</code>・<code>setInterval</code> の関数を呼びます。時間が来ていないものは、次の周に回します。',
    '② <b>pending callbacks</b>: 前の周で呼べなかった、一部の I/O のエラーなどの関数を呼びます。ふだんは気にしなくてよいフェーズです。',
    '③ <b>idle, prepare</b>: Node.js の内部で使うフェーズです。',
    '④ <b>poll</b>: いちばん大事なフェーズです。ファイルやネットワークの I/O が終わったという知らせを受け取り、そのコールバックを呼びます。やることが何も無ければ、ここで眠って次の知らせを待ちます（CPU を使いません）。',
    '⑤ <b>check</b>: <code>setImmediate</code> の関数を呼びます。poll のすぐ後なので、I/O のコールバックの中で <code>setImmediate</code> を予約すると、次の周の timers より必ず先に呼ばれます（3.2節）。',
    '⑥ <b>close callbacks</b>: <code>socket.on(\'close\')</code> のような「閉じた」ときの関数を呼びます。終わったら ① の timers に戻ります。',
    'どのフェーズでも、関数を1つ呼び終わるたびに、<code>process.nextTick</code> の待ち行列とマイクロタスク（Promise）を空にしてから、次の関数に進みます。',
  ];
  stepButtons($('#ph-steps'), CAPS.length - 1, (k) => {
    $$('li', ring).forEach((li) => li.classList.toggle('on', k >= 1 && k <= 6 && Number(li.dataset.ph) === k - 1));
    $('.ph-micro', $('#phase-fig')).classList.toggle('on', k === 7);
    $('#ph-cap').innerHTML = CAPS[k];
  }, 2400);
})();

/* ------------------------------------------------------------ 4.2 スレッドプールの模型 */
(() => {
  const view = $('#pool-view');
  if (!view) return;
  const JOB = 150, N = 8, CORES = 4, TICK = 50;
  function plan(mode) {
    if (mode === 'sync') {
      const jobs = Array.from({ length: N }, (_, i) => ({ lane: 'main', start: i * JOB, end: (i + 1) * JOB, i }));
      return { lanes: ['main'], jobs, total: N * JOB, ticks: [] };
    }
    const n = Number(mode);
    const dur = JOB * Math.max(1, n / CORES); // コアより多いと、コアを分け合うので1つずつが遅くなる
    const jobs = Array.from({ length: N }, (_, i) => ({ lane: i % n, start: Math.floor(i / n) * dur, end: (Math.floor(i / n) + 1) * dur, i }));
    const total = Math.max(...jobs.map((j) => j.end));
    const ticks = [];
    for (let t = TICK; t <= total; t += TICK) ticks.push(t);
    return { lanes: ['main', ...Array.from({ length: n }, (_, i) => i)], jobs, total, ticks };
  }
  function draw(mode) {
    const { lanes, jobs, total, ticks } = plan(mode);
    const SPAN = 1250;
    const pct = (ms) => `${(ms / SPAN) * 100}%`;
    view.innerHTML = lanes.map((lane) => {
      const label = lane === 'main' ? 'メイン' : `プール ${lane + 1}`;
      const bars = jobs.filter((j) => j.lane === lane).map((j) => `<span class="pl-job${lane === 'main' ? ' sync' : ''}" style="left:${pct(j.start)};width:${pct(j.end - j.start)}">${j.i + 1}</span>`).join('');
      const dots = lane === 'main' ? ticks.map((t) => `<span class="pl-tick" style="left:${pct(t)}" title="${t}ms"></span>`).join('') : '';
      return `<div class="pl-row"><span class="pl-name">${label}</span><div class="pl-lane">${bars}${dots}</div></div>`;
    }).join('') + `<div class="pl-row"><span class="pl-name"></span><div class="pl-axis">${[0, 300, 600, 900, 1200].map((t) => `<span style="left:${pct(t)}">${t}ms</span>`).join('')}</div></div>`;
    const msg = mode === 'sync'
      ? `<b>すべて終わるまで ${total}ms、タイマーは 0 回</b>同期版は、メインのスレッドで1つずつ計算します。その間、タイマーもリクエストも、1つも処理されません。`
      : `<b>すべて終わるまで ${total}ms、タイマーは ${ticks.length} 回</b>同時に動くのは ${Math.min(Number(mode), N)} 個まで。` +
        (Number(mode) > CORES ? `ただし、CPU のコア（この模型では ${CORES} つ）より多くても、コアを分け合うので1つずつが遅くなり、全体は速くなりません。` : '残りは、スレッドが空くのを待ちます。') +
        'その間メインのスレッドは空いているので、タイマーは予定どおり動きます。';
    $('#pool-out').innerHTML = msg;
  }
  for (const b of $$('[data-pool]')) {
    b.addEventListener('click', () => {
      $$('[data-pool]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      draw(b.dataset.pool);
    });
  }
  draw('4');
})();

/* ------------------------------------------------------------ 5.1 /slow と /wait */
(() => {
  const tl = $('#blk-tl');
  if (!tl) return;
  const HEAVY = 1500, FAST_AT = 300, SPAN = 1900;
  const busy = (ms) => { const end = performance.now() + ms; while (performance.now() < end) { /* 重い計算の代わり */ } };
  const yieldTask = () => new Promise((resolve) => { const ch = new MessageChannel(); ch.port1.onmessage = () => { ch.port1.close(); resolve(); }; ch.port2.postMessage(0); });
  const pct = (ms) => `${Math.min(100, (ms / SPAN) * 100)}%`;
  function draw(kind, heavyEnd, fastDone) {
    const ticks = [0, 300, 600, 900, 1200, 1500, 1800].map((t) => `<span class="tl-tick" style="left:${pct(t)}">${t}</span>`).join('');
    const label = { slow: '/slow（計算）', wait: '/wait（待つ）', chunk: '/slow（小分け）' }[kind];
    const fastWait = fastDone - FAST_AT;
    tl.innerHTML = `<div class="tl-axis">${ticks}</div>` +
      `<div class="tl-row"><span class="tl-name">${label}</span><div class="tl-lane"><span class="tl-bar ${kind === 'wait' ? 'idle' : 'busy'}" style="left:0;width:${pct(heavyEnd)}">${kind === 'wait' ? '待っているだけ（スレッドは空き）' : kind === 'chunk' ? '計算（合間に譲る）' : '計算（スレッドを使い続ける）'}</span></div></div>` +
      `<div class="tl-row"><span class="tl-name">/fast</span><div class="tl-lane">` +
      `<span class="tl-bar wait" style="left:${pct(FAST_AT)};width:${pct(Math.max(fastWait, 0))}"></span>` +
      `<span class="tl-mark" style="left:${pct(FAST_AT)}" title="届いた"></span><span class="tl-mark done" style="left:${pct(fastDone)}" title="返事"></span></div></div>`;
    $('#blk-out').innerHTML = `<b>/fast は ${FAST_AT}ms に届き、${Math.round(fastDone)}ms に返事をもらえた（待ち ${Math.round(fastWait)}ms）</b>` +
      (kind === 'slow' ? '計算が終わるまで、スレッドが空かないので、/fast は待たされました。'
        : kind === 'wait' ? '待っている間はスレッドが空いているので、/fast はすぐに処理されました。'
          : '50ms ごとに順番を譲るので、/fast は次の切れ目で処理されました。ただし、計算全体は少し長くなります（6.2節）。');
  }
  for (const b of $$('[data-blk]')) {
    b.addEventListener('click', () => {
      const kind = b.dataset.blk;
      $$('[data-blk]').forEach((x) => { x.disabled = true; });
      $('#blk-out').textContent = kind === 'slow' ? '計算中です（このページは固まります）…' : '動かしています…';
      // 表示を更新してから始める
      setTimeout(async () => {
        const t0 = performance.now();
        let fastDone = null, heavyEnd = null;
        setTimeout(() => { fastDone = performance.now() - t0; }, FAST_AT);
        if (kind === 'slow') { busy(HEAVY); heavyEnd = performance.now() - t0; }
        if (kind === 'wait') { await new Promise((r) => setTimeout(r, HEAVY)); heavyEnd = performance.now() - t0; }
        if (kind === 'chunk') { for (let i = 0; i < HEAVY / 50; i++) { busy(50); await yieldTask(); } heavyEnd = performance.now() - t0; }
        while (fastDone === null) await new Promise((r) => setTimeout(r, 10));
        draw(kind, heavyEnd, fastDone);
        $$('[data-blk]').forEach((x) => { x.disabled = false; });
      }, 60);
    });
  }
})();
})();
