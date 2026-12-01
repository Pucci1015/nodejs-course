/* 5節 設定: 練習問題5の解答をそのまま使う */
/*@CONFIG@*/
(() => {
  const root = $('#cfg-lab');
  if (!root) return;
  const ta = $('#cfg-env', root);
  function draw() {
    const env = {};
    for (const line of ta.value.split('\n')) {
      const i = line.indexOf('=');
      if (i > 0) env[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
    let html;
    try {
      const c = loadConfig(env);
      html = `<b>起動する</b><code>${esc(JSON.stringify(c, null, 1)).replace(/\n\s*/g, ' ')}</code>`;
    } catch (err) {
      if (!(err instanceof ConfigError)) throw err;
      html = `<b class="bad">起動しない</b>${err.issues.map((i) => `${esc(i.name)}: ${esc(i.message)}`).join('<br>')}`;
    }
    $('#cfg-out', root).innerHTML = html;
  }
  ta.addEventListener('input', draw);
  $$('[data-env]', root).forEach((b) => b.addEventListener('click', () => { ta.value = b.dataset.env; draw(); }));
  draw();
})();
