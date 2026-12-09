/* 第12章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、この章の図と実験室。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js、
   コードを書き換えて動かす部品と、Node.js に似せた値の表示は ../../../html-assets/js-lab.js */
(() => {
'use strict';
const { $, $$, esc, wait } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1-1": {"label": "2.1節 node read-callback.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node read-callback.mjs"], [0, "w", 250], [0, "o", "1. 読み始める"], [0, "o", "2. readFile の次の行（読み終わるのを待たない）"], [0, "o", "3. no-such-file.txt は読めませんでした: ENOENT"], [0, "o", "3. README.md は 19689 文字"]]},
  "te-s2-1-2": {"label": "2.1節 node samples/callback-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/callback-demo.mjs"], [0, "w", 250], [0, "o", "1. readFile を2つ呼ぶ（結果はまだ来ない）"], [0, "o", "2. readFile の次の行（ファイルを待たずに先へ進む）。(A) と (B) は、終わった順に表示される"], [0, "o", "(B) 無いファイル: ENOENT"], [0, "o", "(A) 読み終わった: 64 行"], [0, "o", "3. コールバック版: 2680 バイト"], [0, "o", "4. async/await 版: 2680 バイト"]]},
  "te-s3-1-1": {"label": "3.1節 node samples/promise-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/promise-demo.mjs"], [0, "w", 250], [0, "o", "== 1. Promise は「後で結果が入る箱」=="], [0, "o", "作った直後: Promise { <pending> }"], [0, "o", "待った後:   Promise { '結果' }"]]},
  "te-s3-3-1": {"label": "3.3節 node delay.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node delay.mjs"], [0, "w", 250], [0, "o", "作った直後: Promise { <pending> }"], [0, "o", "500ms 後: こんにちは"], [0, "o", "文字数: 5"], [0, "o", "catch: わざと失敗"], [0, "o", "finally: 成功でも失敗でも実行"]]},
  "te-s3-5-1": {"label": "3.5節 node my-promisify.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node my-promisify.mjs"], [0, "w", 250], [0, "o", "読めた: # 第12章 非同期処理"], [0, "o", "失敗: ENOENT"], [0, "o", "1. queueMicrotask で予約する"], [0, "o", "2. queueMicrotask の次の行"], [0, "o", "3. queueMicrotask の中"]]},
  "te-s4-1-1": {"label": "4.1節 node delay-await.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node delay-await.mjs"], [0, "w", 250], [0, "o", "main() の戻り値: Promise { <pending> }"], [0, "o", "500ms 後: こんにちは"], [0, "o", "文字数: 5"], [0, "o", "catch: わざと失敗"], [0, "o", "finally: 成功でも失敗でも実行"], [0, "o", "await すると: main の戻り値"]]},
  "te-s5-1-1": {"label": "5.1節 node samples/unhandled-demo.mjs 1", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/unhandled-demo.mjs 1"], [0, "w", 250], [0, "o", "saveLog を呼ぶ（await しない）"], [0, "o", "file:///.../unhandled-demo.mjs:8"], [0, "o", "..."], [0, "o", "Error: ログの保存に失敗: ログイン"], [0, "e", "    at Timeout._onTimeout (...)"], [0, "o", ""], [0, "o", "Node.js v26.13.0"], [0, "$", "echo $?"], [0, "w", 250], [0, "o", "1"]]},
  "te-s6-1-1": {"label": "6.1節 node timing.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node timing.mjs"], [0, "w", 250], [0, "o", "直列: ユーザーの結果 タスクの結果 通知の結果 602ms"], [0, "o", "並行: [ 'ユーザーの結果', 'タスクの結果', '通知の結果' ] 300ms"]]},
  "te-s6-2-1": {"label": "6.2節 node combine.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node combine.mjs"], [0, "w", 250], [0, "o", "allSettled の status: [ 'fulfilled', 'rejected', 'fulfilled' ]"], [0, "o", "allSettled[0]: { status: 'fulfilled', value: 'A' }"], [0, "o", "allSettled[1].reason.message: B が失敗"], [0, "o", "all: B が失敗"], [0, "o", "race: C"], [0, "o", "any: C"]]},
  "te-s7-1-1": {"label": "7.1節 node foreach-pitfall.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node foreach-pitfall.mjs"], [0, "w", 250], [0, "o", "forEach の直後: []"], [0, "o", "400ms 後: [ 100, 200, 300 ]"], [0, "o", "for...of: [ 300, 100, 200 ] 601ms"], [0, "o", "Promise.all: [ 300, 100, 200 ] 300ms"]]},
  "te-s8-1-1": {"label": "8.1節 REPL: const { setTimeout: sleep } =", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "const { setTimeout: sleep } = await import('node:timers/promises')"], [0, "w", 150], [0, "o", "undefined"], [0, ">", "await sleep(1000, '1秒たった', { signal: AbortSignal.timeout(300) })"], [0, "w", 150], [0, "e", "Uncaught AbortError: The operation was aborted"], [0, "e", "    at ...（どこで起きたかが何行か続く）"]]},
  "te-s8-1-2": {"label": "8.1節 node samples/abort-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/abort-demo.mjs"], [0, "w", 250], [0, "o", "== 1. AbortSignal.timeout: 決めた時間で fetch をやめる =="], [0, "o", "    [サーバ] /?ms=100 の処理が終わった（クライアントは待っている）"], [0, "o", "  100ms のもの: 100ms 待ちました"], [0, "o", "  1000ms のもの: TimeoutError: The operation was aborted due to timeout"], [0, "o", "    [サーバ] /?ms=1000 の処理が終わった（クライアントは切断済み）"]]},
  "te-s8-4-1": {"label": "8.4節 node signal-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node signal-demo.mjs"], [0, "w", 250], [0, "o", "最初: false"], [0, "o", "abort のイベント: もういらない"], [0, "o", "abort の後: true true もういらない"], [0, "o", "throwIfAborted: もういらない"], [0, "o", "timeout: true TimeoutError"], [0, "o", "手順 1"], [0, "o", "手順 2"], [0, "o", "steps: 途中でやめた"]]},
  "ex-ex2-1": {"label": "問題2 node buggy-total.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node buggy-total.mjs"], [0, "w", 250], [0, "o", "合計: 0 円"]]},
  "ex-ex2-2": {"label": "問題2 cp buggy-total.mjs total.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "cp buggy-total.mjs total.mjs"], [0, "w", 250], [0, "$", "node total.mjs"], [0, "w", 250], [0, "o", "合計: 650 円"], [0, "$", "node --test total.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 4"], [0, "o", "ℹ fail 0"]]},
  "ex-ex6-1": {"label": "問題6 node --test batch.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test batch.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 2"], [0, "o", "ℹ fail 6"]]},
  "ex-ex9-1": {"label": "問題9 bash check-fetch-all.sh", "panes": ["ターミナル"], "steps": [[0, "$", "bash check-fetch-all.sh"], [0, "w", 250], [0, "o", "[OK] 1. 失敗したものがあるので、終了コードは 1"], [0, "o", "..."], [0, "o", "すべて成功しました"]]},
  "so-ex4-1": {"label": "問題4 node order.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node order.mjs"], [0, "w", 250], [0, "o", "A"], [0, "o", "p1: 開始"], [0, "o", "p2: 開始"], [0, "o", "B"], [0, "o", "p2: 終了"], [0, "o", "C: race の結果は p2"], [0, "o", "p1: 終了"], [0, "o", "D: all の結果は p1,p2"], [0, "o", "F"], [0, "o", "G: for...of 30"], [0, "o", "G: for...of 10"], [0, "o", "G: for...of 20"], [0, "o", "p3: 開始"], [0, "o", "E: forEach 100"], [0, "o", "p3: 終了"], [0, "o", "H: fulfilled, rejected"], [0, "o", "E: forEach 200"], [0, "o", "E: forEach 300"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  { id: 'async', term: '非同期', en: 'asynchronous', match: ['非同期'], mark: false, ref: '#intro', refLabel: 'はじめに',
    short: '待ち時間のある処理を「始めるだけ」にして、終わるのを待たずに次へ進み、終わったら続きを実行する書き方。',
    more: '反対の「同期」は、終わるまで次の行に進まない書き方です（<code>readFileSync</code> など）。' },
  { id: 'wsgi', term: 'WSGI', en: 'Web Server Gateway Interface', match: ['WSGI'], ref: '#s1-2', refLabel: '1.2節',
    short: 'Python の Web アプリ（Flask など）と、それを動かすサーバをつなぐ決まり。',
    more: 'WSGI のサーバ（gunicorn など）が、リクエストごとにアプリの関数を呼びます。呼ばれた関数は、返事を返すまでそのスレッドを使い続けます。第13章9節でも比べます。' },
  { id: 'thread', term: 'スレッド', en: 'thread', match: ['スレッド'], ref: '#s1-2', refLabel: '1.2節',
    short: 'プログラムの中で、命令を順に実行していく流れ。1つのプログラムが複数持てる。',
    more: 'Node.js では、JavaScript を実行するスレッドは1つだけです（第13章）。' },
  { id: 'process', term: 'プロセス', en: 'process', match: ['プロセス'], ref: '#s1-2', refLabel: '1.2節',
    short: '動いているプログラム1つ1つ。<code>node app.mjs</code> を実行すると、1つのプロセスができる。' },
  { id: 'callback', term: 'コールバック', en: 'callback', match: ['コールバック'], ref: '#s2-1', refLabel: '2.1節',
    short: '「終わったら呼んでね」と渡しておく関数。' },
  { id: 'error-first', term: 'エラーファースト', en: 'error-first callback', match: ['エラーファースト'], ref: '#s2-1', refLabel: '2.1節',
    short: 'Node.js のコールバックの決まり。1つ目の引数がエラー（成功なら <code>null</code>）、2つ目が結果。' },
  { id: 'enoent', term: 'ENOENT', en: 'Error NO ENTry', match: ['ENOENT'], ref: '#s2-1', refLabel: '2.1節',
    short: '「そのファイル（やフォルダ）はありません」というエラーコード。' },
  { id: 'hell', term: 'コールバック地獄', en: 'callback hell', match: ['コールバック地獄'], ref: '#s2-2', refLabel: '2.2節',
    short: 'コールバックの中にコールバックを書くことを繰り返して、コードが右へ右へと深くなること。' },
  { id: 'promise', term: 'Promise', en: 'Promise', match: [], mark: false, ref: '#s3-1', refLabel: '3.1節',
    short: '「まだ終わっていない処理の結果」を表すオブジェクト。pending → fulfilled か rejected のどちらかに1回だけ変わる。' },
  { id: 'pending', term: 'pending・fulfilled・rejected', en: 'Promise states', match: ['pending', 'fulfilled', 'rejected'], ref: '#s3-1', refLabel: '3.1節',
    short: 'Promise の3つの状態。待機中・成功（値が入った）・失敗（エラーが入った）。' },
  { id: 'resolve', term: 'resolve と reject', en: 'resolve / reject', match: ['resolve', 'reject'], ref: '#s3-3', refLabel: '3.3節',
    short: '<code>new Promise</code> に渡した関数が受け取る2つの関数。<code>resolve(値)</code> で成功させ、<code>reject(エラー)</code> で失敗させる。最初の1回だけが有効。' },
  { id: 'settimeout', term: 'setTimeout', en: 'setTimeout', match: ['setTimeout'], ref: '#s3-3', refLabel: '3.3節',
    short: '<code>setTimeout(関数, ms)</code> は、<code>ms</code> ミリ秒たったら関数を呼ぶ。ブラウザにも Node.js にもある。' },
  { id: 'promisify', term: 'promisify', en: 'util.promisify', match: ['promisify'], ref: '#s3-3', refLabel: '3.3節',
    short: 'エラーファーストのコールバックの関数を、Promise を返す関数に変える <code>node:util</code> の関数。' },
  { id: 'microtask', term: 'マイクロタスク', en: 'microtask', match: ['マイクロタスク'], ref: '#s3-4', refLabel: '3.4節',
    short: '今実行しているコードが終わった直後に実行される、小さな仕事の列。<code>then</code> のコールバックはここに入る。',
    more: '第13章でくわしく学びます。' },
  { id: 'async-fn', term: 'async 関数', en: 'async function', match: ['async 関数'], mark: false, ref: '#s4-1', refLabel: '4.1節',
    short: '<code>async</code> を付けた関数。中で <code>await</code> が使え、呼ぶと必ず Promise を返す。' },
  { id: 'await', term: 'await', en: 'await', match: [], mark: false, ref: '#s4-1', refLabel: '4.1節',
    short: 'Promise の結果を待つ。待っている間、この関数の続きは後回しになるが、スレッドは止まらない。' },
  { id: 'tla', term: 'トップレベル await', en: 'top-level await', match: ['トップレベル await'], ref: '#s4-3', refLabel: '4.3節',
    short: 'ES Modules（<code>.mjs</code>）で、関数の外で <code>await</code> を使えること。' },
  { id: 'esm', term: 'ES Modules', en: 'ECMAScript Modules', match: ['ES Modules'], ref: '#s4-3', refLabel: '4.3節',
    short: '<code>import</code>・<code>export</code> を使う、JavaScript の標準のモジュールの仕組み。<code>.mjs</code> はこれとして読まれる（第14章）。' },
  { id: 'cjs', term: 'CommonJS', en: 'CommonJS', match: ['CommonJS'], ref: '#s4-3', refLabel: '4.3節',
    short: '<code>require</code> と <code>module.exports</code> を使う、Node.js の古いモジュールの仕組み（第14章）。' },
  { id: 'unhandled', term: 'unhandled rejection', en: 'unhandled rejection', match: ['unhandled rejection'], mark: false, ref: '#s5-1', refLabel: '5.1節',
    short: '失敗した Promise を、だれも <code>catch</code> も <code>await</code> もしなかったこと。今の Node.js は、既定でプロセスを終了する。' },
  { id: 'exit-code', term: '終了コード', en: 'exit code', match: ['終了コード'], ref: '#s5-1', refLabel: '5.1節',
    short: 'プログラムが終わるときに返す数。0 なら正常、それ以外なら異常。直前のコマンドの値は <code>echo $?</code> で見られる。' },
  { id: 'tseslint', term: 'typescript-eslint', en: 'typescript-eslint', match: ['typescript-eslint'], ref: '#s5-2', refLabel: '5.2節',
    short: 'TypeScript のコードを ESLint で調べるための道具（第7部・第11部）。' },
  { id: 'serial', term: '直列と並行', en: 'sequential / concurrent', match: ['直列', '並行'], mark: false, ref: '#s6-1', refLabel: '6.1節',
    short: '直列は1つ終わってから次を始めること、並行は先に全部を始めてからまとめて待つこと。' },
  { id: 'aggregate', term: 'AggregateError', en: 'AggregateError', match: ['AggregateError'], ref: '#s6-2', refLabel: '6.2節',
    short: '複数のエラーをまとめたエラー。<code>Promise.any</code> が全部失敗したときに出る。<code>err.errors</code> に中身が入っている。' },
  { id: 'mirror', term: 'ミラー', en: 'mirror', match: ['ミラー'], ref: '#s6-2', refLabel: '6.2節',
    short: '同じファイルを置いた、別々のサーバ。どれから取っても同じものが手に入る。' },
  { id: 'abort', term: 'AbortSignal と AbortController', en: 'AbortSignal / AbortController', match: ['AbortSignal', 'AbortController'], mark: false, ref: '#s8-1', refLabel: '8.1節',
    short: '「やめて」という合図を伝えるオブジェクト（signal）と、その合図を出すもの（controller）。' },
  { id: 'timeouterror', term: 'TimeoutError と AbortError', en: 'TimeoutError / AbortError', match: ['TimeoutError', 'AbortError'], ref: '#s8-1', refLabel: '8.1節',
    short: 'signal でやめたときのエラーの名前。時間切れなら TimeoutError、それ以外のやめ方なら AbortError になることが多い。' },
  { id: 'idempotent', term: '冪等性', en: 'idempotency', match: ['冪等性'], ref: '#s8-2', refLabel: '8.2節',
    short: '何回送っても、1回送ったのと同じ結果になる性質（第2部 第10章）。' },
  { id: 'coroutine', term: 'コルーチン', en: 'coroutine', match: ['コルーチン'], ref: '#s9', refLabel: '9節',
    short: '途中で止めて、後から続きを再開できる関数。Python で async 関数を呼ぶと、まずこれができる（まだ動き始めていない）。' },
  { id: 'eventloop', term: 'イベントループ', en: 'event loop', match: ['イベントループ'], ref: '#s1-2', refLabel: '1.2節',
    short: '「終わった処理」の知らせを順に取り出して、その続きの JavaScript を実行する仕組み。第13章で学ぶ。' },
  { id: 'node-test', term: 'node --test', en: 'Node.js test runner', match: ['node --test'], ref: '#exercises', refLabel: '練習問題',
    short: 'Node.js に組み込まれたテストの仕組み。ファイルの中の <code>test(...)</code> を1つずつ実行して、結果を表示する。' },
];

Course.init({ key: 'ch12', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 3.1 Promise の状態 */
(() => {
  const badge = $('#st-badge');
  if (!badge) return;
  const log = $('#st-log');
  let p, res, rej, state;
  const say = (html) => { const d = document.createElement('div'); d.innerHTML = html; log.prepend(d); while (log.children.length > 6) log.lastChild.remove(); };
  function make() {
    state = 'pending';
    p = new Promise((resolve, reject) => { res = resolve; rej = reject; });
    p.then((v) => { say(`<span class="good">then: ${esc(String(v))}</span>（then のコールバックが呼ばれた）`); })
      .catch((err) => { say(`<span class="bad">catch: ${esc(err.message)}</span>（catch のコールバックが呼ばれた）`); });
    draw();
    say('<code>new Promise(…)</code> を作った。まだ pending');
  }
  function draw(val) {
    badge.textContent = state;
    badge.className = `st-badge st-${state}`;
    $('#st-val').innerHTML = val ?? (state === 'pending' ? 'まだ値もエラーも入っていない' : $('#st-val').innerHTML);
  }
  $('[data-st="new"]').addEventListener('click', make);
  $('[data-st="resolve"]').addEventListener('click', () => {
    if (state !== 'pending') { res('結果'); say(`<code>resolve('結果')</code> を呼んだ → もう ${state} なので、何も起きない`); return; }
    state = 'fulfilled'; res('結果'); draw("値 <code>'結果'</code> が入った");
    say("<code>resolve('結果')</code> を呼んだ → fulfilled");
  });
  $('[data-st="reject"]').addEventListener('click', () => {
    if (state !== 'pending') { rej(new Error('失敗')); say(`<code>reject(new Error('失敗'))</code> を呼んだ → もう ${state} なので、何も起きない`); return; }
    state = 'rejected'; rej(new Error('失敗')); draw("エラー <code>Error: 失敗</code> が入った");
    say("<code>reject(new Error('失敗'))</code> を呼んだ → rejected");
  });
  make();
})();

/* ------------------------------------------------------------ 6.2 組み合わせ方の時間 */
(() => {
  const tl = $('#combo-tl');
  if (!tl) return;
  const JOBS = [['ユーザー', 300], ['タスク', 200], ['通知', 100]];
  const SLOW = 3; // 本当の時間の3倍にして見やすくする
  const SPAN = 650; // 横軸の長さ（元の ms）
  let mode = 'all', runId = 0;
  for (const b of $$('[data-mode]', $('#combo-modes'))) {
    b.addEventListener('click', () => {
      mode = b.dataset.mode;
      $$('[data-mode]', $('#combo-modes')).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      run();
    });
  }
  $('#combo-run').addEventListener('click', run);
  for (const c of $$('[data-fail]')) c.addEventListener('change', run);
  const pct = (ms) => `${Math.min(100, (ms / SPAN) * 100)}%`;
  function frame(bars, doneAt, now) {
    const ticks = [0, 100, 200, 300, 400, 500, 600].map((t) => `<span class="tl-tick" style="left:${pct(t)}">${t}</span>`).join('');
    tl.innerHTML = `<div class="tl-axis">${ticks}</div>` + JOBS.map(([name], i) => {
      const b = bars[i];
      if (!b) return `<div class="tl-row"><span class="tl-name">${name}</span><div class="tl-lane"><span class="tl-wait">始まらない</span></div></div>`;
      const end = b.end ?? now;
      return `<div class="tl-row"><span class="tl-name">${name}</span><div class="tl-lane">` +
        `<span class="tl-bar ${b.end == null ? 'run' : b.ok ? 'ok' : 'ng'}" style="left:${pct(b.start)};width:calc(${pct(end - b.start)})">${b.end == null ? '' : b.ok ? '成功' : '失敗'}</span></div></div>`;
    }).join('') + (doneAt != null ? `<div class="tl-done" style="left:calc(var(--name-w) + (100% - var(--name-w)) * ${Math.min(1, doneAt / SPAN)})"><span>結果が出た ${Math.round(doneAt)}ms</span></div>` : '');
  }
  async function run() {
    const id = ++runId;
    const fails = $$('[data-fail]').map((c) => c.checked);
    const t0 = performance.now();
    const now = () => (performance.now() - t0) / SLOW;
    const bars = [];
    let doneAt = null, result = null;
    const job = (i) => {
      const [name, ms] = JOBS[i];
      bars[i] = { start: now(), end: null, ok: null };
      return new Promise((resolve, reject) => setTimeout(() => {
        bars[i].end = now(); bars[i].ok = !fails[i];
        if (fails[i]) reject(new Error(`${name} は失敗`)); else resolve(`${name}の結果`);
      }, ms * SLOW));
    };
    const settle = (ok, value) => { if (doneAt == null) { doneAt = now(); result = { ok, value }; } };
    const ticker = (async () => {
      while (id === runId && (bars.some((b) => b && b.end == null) || doneAt == null)) {
        frame(bars, doneAt, now());
        await wait(30);
      }
      if (id === runId) frame(bars, doneAt, now());
    })();
    let pr;
    if (mode === 'serial') {
      pr = (async () => { const out = []; for (let i = 0; i < JOBS.length; i++) out.push(await job(i)); return out; })();
    } else {
      const ps = JOBS.map((_, i) => job(i));
      pr = Promise[mode](ps);
      // ほかの Promise の失敗は、ここで受け取っておく（all・race は1つ目の失敗しか受け取らないため）
      ps.forEach((x) => x.catch(() => {}));
    }
    pr.then((v) => settle(true, v), (e) => settle(false, e));
    await ticker;
    if (id !== runId) return;
    const out = $('#combo-out');
    const code = { serial: 'for (const p of …) await p', all: 'await Promise.all(ps)', allSettled: 'await Promise.allSettled(ps)', race: 'await Promise.race(ps)', any: 'await Promise.any(ps)' }[mode];
    let body;
    if (result.ok) {
      if (mode === 'allSettled') {
        body = '<table class="mini"><tr><th>status</th><th>value / reason</th></tr>' + result.value.map((r) => `<tr><td><code>'${r.status}'</code></td><td><code>${r.status === 'fulfilled' ? esc(JsLab.inspect(r.value)) : esc(`Error: ${r.reason.message}`)}</code></td></tr>`).join('') + '</table>';
      } else body = `<code>${esc(JsLab.inspect(result.value))}</code>`;
    } else {
      const e = result.value;
      body = `<span class="bad">${esc(`${e.name}: ${e.message}`)}</span>` + (e instanceof AggregateError ? `（<code>err.errors</code> に ${e.errors.length} 個のエラー）` : '');
    }
    const notes = {
      serial: '1つ終わってから次を始めるので、時間は足し算です。途中で失敗すると、そこで止まり、後の処理は始まりません。',
      all: 'すべて同時に始めます。全部成功すれば、いちばん長いものの時間で、渡した順の配列になります。1つでも失敗したら、その時点で失敗します（ほかの処理は止まらずに最後まで動きます）。',
      allSettled: 'すべて終わるまで待ちます。失敗しても止まらず、1つずつの結果を status 付きで返します。',
      race: '最初に終わったもの（成功でも失敗でも）で決まります。',
      any: '最初に成功したもので決まります。失敗は飛ばし、全部失敗したときだけ AggregateError になります。',
    }[mode];
    out.innerHTML = `<b><code>${esc(code)}</code> → ${result.ok ? '成功' : '失敗'}（${Math.round(doneAt)}ms）</b>${body}<p style="margin:6px 0 0">${notes}</p>`;
  }
  frame([], null, 0);
})();
})();
