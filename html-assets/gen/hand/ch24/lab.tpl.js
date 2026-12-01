/* 5.3節 回数の制限: 練習問題5の解答をそのまま使う */
/*@RATE@*/
(() => {
  const root = $('#rl-lab');
  if (!root) return;
  let t = 0;
  let mw;
  const log = $('#rl-log', root);
  function reset() {
    t = 0;
    mw = rateLimit({ windowMs: 30_000, limit: 3, now: () => t });
    log.innerHTML = '';
    $('#rl-now', root).textContent = '0';
  }
  function send(ip) {
    const headers = {};
    let status = 200;
    let body = null;
    let passed = false;
    const res = {
      set(k, v) { headers[k] = v; return this; },
      status(s) { status = s; return this; },
      json(v) { body = v; return this; },
    };
    mw({ method: 'GET', ip }, res, () => { passed = true; });
    const who = ip === '192.0.2.1' ? 'alice' : 'bob';
    const h = Object.entries(headers).map(([k, v]) => `${k}: ${v}`).join('、');
    const li = document.createElement('li');
    if (status === 429) li.className = 'ng';
    li.innerHTML = `${t / 1000} 秒 ${who}: <b>${passed ? '200（next でハンドラへ）' : status}</b> ${esc(h)}${body ? `<br><code>${esc(JSON.stringify(body))}</code>` : ''}`;
    log.prepend(li);
  }
  $$('[data-ip]', root).forEach((b) => b.addEventListener('click', () => send(b.dataset.ip)));
  $('[data-tick]', root).addEventListener('click', () => {
    t += 10_000;
    $('#rl-now', root).textContent = String(t / 1000);
  });
  $('[data-reset]', root).addEventListener('click', reset);
  reset();
})();
