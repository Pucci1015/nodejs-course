/* 練習問題5の解答（cookie.mjs の parseCookies・serializeCookie・clearCookie）をそのまま使う */
/*@SOL@*/

/* 2・3節 Set-Cookie を作る */
(() => {
  const root = $('#ck-lab');
  if (!root) return;
  const f = (id) => $(`#${id}`, root);
  function draw() {
    const opts = {
      path: f('ck-path').value,
      httpOnly: f('ck-httponly').checked,
      secure: f('ck-secure').checked,
      sameSite: f('ck-samesite').value,
    };
    if (f('ck-maxage').value !== '') opts.maxAge = Number(f('ck-maxage').value);
    if (f('ck-domain').value !== '') opts.domain = f('ck-domain').value;
    const call = `serializeCookie(${JSON.stringify(f('ck-name').value)}, ${JSON.stringify(f('ck-value').value)}, ${JSON.stringify(opts)})`;
    let out;
    try {
      out = `<b>Set-Cookie: ${esc(serializeCookie(f('ck-name').value, f('ck-value').value, opts))}</b>`;
    } catch (err) {
      out = `<b class="bad">${esc(err.name)}</b>${esc(err.message)}`;
    }
    f('ck-out').innerHTML = `<code>${esc(call)}</code><br>${out}`;
  }
  root.addEventListener('input', draw);
  root.addEventListener('change', draw);
  for (const x of $$('[data-preset]', root)) x.addEventListener('click', () => {
    const p = JSON.parse(x.dataset.preset);
    for (const [k, v] of Object.entries(p)) {
      const el = f(k);
      if (el.type === 'checkbox') el.checked = v; else el.value = v;
    }
    draw();
  });
  draw();
})();

/* 3節 Cookie ヘッダを読む */
(() => {
  const root = $('#pc-lab');
  if (!root) return;
  const input = $('#pc-in', root);
  function draw() {
    $('#pc-out', root).textContent = JSON.stringify(parseCookies(input.value), null, 2);
    $$('[data-c]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.c === input.value)));
  }
  input.addEventListener('input', draw);
  for (const x of $$('[data-c]', root)) x.addEventListener('click', () => { input.value = x.dataset.c; draw(); });
  draw();
})();
