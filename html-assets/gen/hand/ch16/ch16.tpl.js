/* 第16章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、この章の図と実験室。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js、
   console.log の形（inspect）は ../../../html-assets/js-lab.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
/*@AUTO_SIMS@*/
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
/*@PARSEARGS@*/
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
