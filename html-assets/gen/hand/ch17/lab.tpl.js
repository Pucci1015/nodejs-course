/* 4.1・4.2節 レスポンスを組み立てる（node:http の送り方の模型。res-model.js を build.py が入れる） */
/*@RESMODEL@*/

(() => {
  const root = $('#res-lab');
  if (!root) return;
  const show = (s) => esc(s).replace(/\r\n/g, '<span class="crlf">␍␊</span>\n');
  let r, log;
  function reset() { r = ResModel.create(); log = []; draw(); }
  function draw() {
    $('#res-log', root).innerHTML = log.map(([label, res]) => {
      if (res === 'ok') return `<li><code>${esc(label)}</code></li>`;
      const [kind, code] = res.split(':');
      const msg = kind === 'throw'
        ? `例外 <code>${code}</code>（捕まえなければサーバが止まる）`
        : `<code>res</code> の <code>'error'</code> イベントで <code>${code}</code>（リスナーが無ければサーバが止まる）`;
      return `<li class="ng"><code>${esc(label)}</code><br>→ ${msg}</li>`;
    }).join('');
    $('#res-wire', root).innerHTML = show(r.wire);
    const st = r.ended ? 'レスポンスは終わった（end 済み）。'
      : r.head ? 'writeHead でヘッダを決めた。最初の write か end のときに、まとめて送られる。'
      : r.headerSent ? 'ヘッダは送った。本文を送っている途中（end を呼ぶまで、客は待ち続ける）。'
      : 'まだヘッダを決めていない。';
    $('#res-state', root).textContent = st;
  }
  const btns = ResModel.ACTIONS.map((a, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = a.label;
    b.addEventListener('click', () => {
      const res = ResModel.step(r, i);
      log.push([a.label, res]);
      for (const e of r.events.splice(0)) log.push([a.label, 'event:' + e]);
      draw();
    });
    $('#res-btns', root).append(b);
    return b;
  });
  $('#res-reset', root).addEventListener('click', reset);
  for (const b of $$('[data-seq]', root)) b.addEventListener('click', () => {
    reset();
    for (const c of b.dataset.seq) btns[+c].click();
  });
  reset();
})();

/* 4.1節 文字の数とバイトの数 */
(() => {
  const root = $('#bytes-lab');
  if (!root) return;
  const input = $('#bytes-in', root);
  function draw() {
    const s = input.value.replace(/\\n/g, '\n');
    const bytes = new TextEncoder().encode(s).length;
    $('#bytes-out', root).innerHTML = `<span>body.length（文字の数）</span><b>${s.length}</b><span>Buffer.byteLength(body)（バイトの数）</span><b>${bytes}</b>`;
  }
  input.addEventListener('input', draw);
  for (const b of $$('[data-t]', root)) b.addEventListener('click', () => { input.value = b.dataset.t; draw(); });
  draw();
})();
