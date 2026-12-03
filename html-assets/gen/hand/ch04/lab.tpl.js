/* 3節 どの設定が効くか */
(() => {
  const root = $('#set-lab');
  if (!root) return;
  let lang = 'javascript';
  const LAYERS = [
    ['既定の値', 'VS Code 本体'],
    ['ユーザー設定', 'User/settings.json'],
    ['ワークスペース設定', '.vscode/settings.json'],
    ['言語ごと（ユーザー）', '"[markdown]": { … }'],
  ];
  const ROWS = [
    ['editor.tabSize', [4, undefined, 2, undefined]],
    ['editor.formatOnSave', [false, true, true, undefined]],
    ['files.trimTrailingWhitespace', [false, true, undefined, false]],
  ];
  const off = new Set();
  function draw() {
    let h = '<tr><th>設定</th>' + LAYERS.map(([a, b]) => `<th>${a}<br><code>${esc(b)}</code></th>`).join('') + '<th>効く値</th></tr>';
    for (const [name, vals] of ROWS) {
      let win = -1;
      vals.forEach((v, i) => { if (v === undefined || off.has(name + i)) return; if (i === 3 && lang !== 'markdown') return; win = i; });
      h += `<tr><th><code>${name}</code></th>` + vals.map((v, i) => {
        if (v === undefined) return '<td class="na">—</td>';
        const na = i === 3 && lang !== 'markdown';
        const cls = off.has(name + i) ? 'off' : na ? 'na' : i === win ? 'win' : 'lose';
        return `<td class="${cls}">${i === 0 ? `<code>${v}</code>` : `<button type="button" data-k="${name + i}" aria-pressed="${!off.has(name + i)}"><code>${v}</code></button>`}${na ? '<br><small>このファイルには効かない</small>' : ''}</td>`;
      }).join('') + `<td class="res"><code>${vals[win]}</code><br><small>${LAYERS[win][0]}</small></td></tr>`;
    }
    $('#set-tbl', root).innerHTML = h;
    for (const b of $$('[data-lang]', root)) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  }
  root.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.lang) lang = b.dataset.lang;
    else if (b.dataset.k) { off.has(b.dataset.k) ? off.delete(b.dataset.k) : off.add(b.dataset.k); }
    draw();
  });
  draw();
})();

/* 10.2・10.3節 デバッガの模型。samples/debug-demo.mjs の中身を build.py が入れる */
const DEBUG_DEMO = /*@DEMO@*/;
(() => {
  const root = $('#dbg-lab');
  if (!root) return;
  const SRC = DEBUG_DEMO.split('\n');
  const L = (s) => { const i = SRC.findIndex((l) => l.includes(s)); if (i < 0) throw new Error('行が無い: ' + s); return i + 1; };
  const LN = {
    A: L('const summary = {'), FOR: L('for (const task of tasks)'), TOTAL: L('summary.total += 1'), DONE: L('if (task.done)'),
    C: L('if (task.priority >= 3)'), B: L('console.log(formatTask(task))'), SUM: L('console.log(summary)'), ID: L('const id = Number'),
    PICK: L("console.log('選んだタスク:'"), MARK: L('const mark ='), STARS: L('const stars ='), RET: L('return `[${mark}]'),
    FIND: L('const task = tasks.find'), IFNOT: L('if (!task)'), THROW: L('throw new Error'), RETT: L('return task;'),
  };
  const tasks = [
    { id: 1, title: '牛乳を買う', priority: 1, done: true },
    { id: 2, title: 'レポートを書く', priority: 3, done: false },
    { id: 3, title: '部屋を掃除する', priority: 2, done: false },
    { id: 4, title: '発表の準備', priority: 5, done: false },
  ];
  const show = (v) => (v === undefined ? 'undefined' : typeof v === 'string' ? `'${v}'` : Array.isArray(v) ? `Array(${v.length})` : v && typeof v === 'object' ? '{ ' + Object.entries(v).map(([k, x]) => `${k}: ${show(x)}`).join(', ') + ' }' : String(v));
  // 1行ごとに止まれる所で yield する。frame は [関数の名前, 変数を返す関数]
  let out;
  function* formatTask(task) {
    let mark, stars;
    const vars = () => ({ task, mark, stars });
    yield [LN.MARK, vars]; mark = task.done ? '✓' : ' ';
    yield [LN.STARS, vars]; stars = '★'.repeat(task.priority);
    yield [LN.RET, vars]; return `[${mark}] ${task.title} ${stars}`;
  }
  function* findTask(id) {
    let task;
    const vars = () => ({ id, task });
    yield [LN.FIND, vars]; task = tasks.find((t) => t.id === id);
    yield [LN.IFNOT, vars];
    if (!task) { yield [LN.THROW, vars]; throw new Error(`タスク ${id} は見つかりません`); }
    yield [LN.RETT, vars]; return task;
  }
  function* main(arg) {
    let summary, id, task;
    const vars = () => ({ summary, task, id });
    yield [LN.A, vars]; summary = { total: 0, done: 0, highPriority: 0 };
    for (const t of tasks) {
      task = undefined; yield [LN.FOR, vars]; task = t;
      yield [LN.TOTAL, vars]; summary.total += 1;
      yield [LN.DONE, vars]; if (task.done) summary.done += 1;
      yield [LN.C, vars]; if (task.priority >= 3) summary.highPriority += 1;
      yield [LN.B, vars]; out.push(yield* call('formatTask', formatTask(task)));
    }
    task = undefined;
    yield [LN.FOR, vars];
    yield [LN.SUM, vars]; out.push(show(summary));
    yield [LN.ID, vars]; id = Number(arg ?? 1);
    yield [LN.PICK, vars]; out.push('選んだタスク: ' + (yield* call('findTask', findTask(id))).title);
  }
  // 呼び出しの深さを数えるための包み
  let depth = 0;
  function* call(name, gen) {
    depth++; stack.push(name);
    try { let r = gen.next(); while (!r.done) { yield r.value; r = gen.next(); } return r.value; }
    finally { depth--; stack.pop(); }
  }
  let stack, it, cur, arg = '3', bps = new Set(), cmode = 'none', finished = true, paused = null;
  function* program() { depth = 1; stack = ['main']; yield* (function* () { try { yield* main(arg); } finally { /* */ } })(); }
  function stepTo(pred) {
    if (finished) return;
    while (true) {
      let r;
      try { r = it.next(); }
      catch (e) {
        finished = true;
        out.push(`<span class="t-err">Uncaught Error: ${esc(e.message)}\n    at findTask (debug-demo.mjs:${LN.THROW}:11)\n    at main (debug-demo.mjs:${LN.PICK}:26)</span>`);
        paused = null; draw(); $('#dbg-v', root).innerHTML = '<b class="bad">例外で止まった（プログラムが終わった）</b>だれも捕まえなかった例外で、プログラムが終わりました。「Uncaught Exceptions で止まる」に印を付けて実行し直すと、投げた瞬間の変数を見られます。'; return;
      }
      if (r.done) { finished = true; paused = null; draw(); $('#dbg-v', root).innerHTML = '<b>最後まで動きました</b>'; return; }
      const [line, vars] = r.value;
      const v = vars();
      const here = { line, vars: v, depth, stack: [...stack] };
      if (line === LN.THROW && $('#dbg-exc', root).checked) { paused = { ...here, exc: true }; draw(); $('#dbg-v', root).innerHTML = '<b class="bad">例外で止まった（Uncaught Exceptions）</b>この行が例外を投げる直前です。変数の <code>id</code> と <code>task</code> を見て、なぜ見つからないのかを考えます。もう一度 続行 を押すと、例外でプログラムが終わります。'; return; }
      if (line === LN.C && cmode === 'log') { if (v.task && v.task.done === false) out.push(`<span class="t-note">${esc(v.task.title)} は未完了</span>`); }
      if (pred(here)) { paused = here; draw(); return; }
    }
  }
  const isBp = (h) => bps.has(h.line) || (h.line === LN.C && cmode === 'cond' && h.vars.task && h.vars.task.done === false);
  function start() {
    out = []; finished = false; paused = null; it = program();
    $('#dbg-v', root).innerHTML = '';
    stepTo(isBp);
  }
  function draw() {
    $('#dbg-code', root).innerHTML = SRC.map((l, i) => {
      const n = i + 1, isC = n === LN.C && cmode !== 'none';
      const mark = bps.has(n) ? '●' : isC ? (cmode === 'cond' ? '◆' : '◇') : '';
      return `<div class="dl${paused && paused.line === n ? ' now' : ''}"><button type="button" class="dn" data-ln="${n}" aria-label="${n}行目のブレークポイント">${mark ? `<span class="bp">${mark}</span>` : n}</button><code>${esc(l) || ' '}</code></div>`;
    }).join('');
    if (paused) {
      const v = paused.vars;
      $('#dbg-vars', root).innerHTML = '<div class="dv-h">Local</div>' + Object.entries(v).map(([k, x]) => `<div><span>${k}</span><code>${esc(show(x))}</code></div>`).join('') + `<div class="dv-h">Module</div><div><span>tasks</span><code>Array(4)</code></div>`;
      $('#dbg-stack', root).innerHTML = [...paused.stack].reverse().map((s, i) => `<li${i === 0 ? ' class="top"' : ''}>${s}</li>`).join('');
      const nowEl = $('.dl.now', root); if (nowEl) nowEl.scrollIntoView({ block: 'nearest' });
    } else { $('#dbg-vars', root).innerHTML = '<span class="fig-note">（止まっていない）</span>'; $('#dbg-stack', root).innerHTML = ''; }
    $('#dbg-out', root).innerHTML = (out || []).map((l) => (l.startsWith('<span') ? l : esc(l))).join('\n');
    if (paused && !paused.exc) $('#dbg-v', root).innerHTML = `<b>${paused.line}行目で止まっている</b>この行は、まだ実行していません。`;
  }
  root.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.ln) { const n = +b.dataset.ln; bps.has(n) ? bps.delete(n) : bps.add(n); draw(); return; }
    if (b.dataset.arg) { arg = b.dataset.arg; for (const x of $$('[data-arg]', root)) x.setAttribute('aria-pressed', String(x === b)); return; }
    if (b.dataset.c) { cmode = b.dataset.c; for (const x of $$('[data-c]', root)) x.setAttribute('aria-pressed', String(x === b)); draw(); return; }
    const d = b.dataset.d; if (!d) return;
    if (d === 'start') { start(); return; }
    if (finished) { $('#dbg-v', root).innerHTML = '<b>動いていません</b>「▶ 実行」で始めます。'; return; }
    if (paused && paused.exc) { stepTo(() => false); return; }
    const dd = paused ? paused.depth : 0;
    if (d === 'cont') stepTo(isBp);
    if (d === 'over') stepTo((h) => h.depth <= dd || isBp(h));
    if (d === 'into') stepTo(() => true);
    if (d === 'out') stepTo((h) => h.depth < dd || isBp(h));
  });
  bps.add(LN.A);
  draw();
})();
