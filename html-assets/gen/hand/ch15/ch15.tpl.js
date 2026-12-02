/* 第15章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、この章の図と実験室。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js、
   コードを書き換えて動かす部品と REPL は ../../../html-assets/js-lab.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
/*@AUTO_SIMS@*/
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
/*@PATH@*/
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
