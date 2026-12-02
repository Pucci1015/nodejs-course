/* 練習問題の解答（HttpError、readContactForm、validateMessage、safeMerge・pick、detectImageType）をそのまま使う */
/*@SOL@*/

/* 5.1節 ブラウザが送るフォームのボディ */
(() => {
  const root = $('#form-lab');
  if (!root) return;
  const form = $('form', root);
  function draw() {
    // ブラウザが application/x-www-form-urlencoded で送るときと同じ形。送るときは改行を CR LF にそろえる（HTML の決まり）
    const p = new URLSearchParams();
    for (const [k, v] of new FormData(form)) p.append(k, v.replace(/\r\n|\r|\n/g, '\r\n'));
    const body = p.toString();
    $('#form-body', root).textContent = body || '（空）';
    $('#form-parsed', root).textContent = JsLabLite(readContactForm(body));
  }
  form.addEventListener('input', draw);
  form.addEventListener('change', draw);
  form.addEventListener('submit', (e) => { e.preventDefault(); draw(); });
  draw();
})();

function JsLabLite(v) { return JSON.stringify(v, null, 2); }

/* 6・7節 JSON のボディを確かめる */
(() => {
  const root = $('#json-lab');
  if (!root) return;
  const ta = $('#json-in', root);
  const SAVED = { name: 'alice', text: '最初の投稿', settings: { theme: 'light' } };
  function draw() {
    const steps = [];
    let data;
    try {
      data = JSON.parse(ta.value);
      steps.push(['', `JSON.parse: 読めた → <code>${esc(JSON.stringify(data))}</code>`]);
    } catch (err) {
      steps.push(['ng', `JSON.parse: ${esc(err.name)} → <b>400</b>（読めない）`]);
      return render(steps);
    }
    const v = validateMessage(data);
    if (!v.ok) steps.push(['ng', `validateMessage: <b>422</b> ${esc(v.errors.join(' / '))}`]);
    else steps.push(['', `validateMessage: OK → 保存するのは <code>${esc(JSON.stringify(v.value))}</code>（決めたキーだけ）`]);
    try {
      const merged = safeMerge(SAVED, data);
      steps.push(['', `safeMerge(保存済み, ボディ): <code>${esc(JSON.stringify(merged))}</code>`]);
    } catch (err) {
      steps.push(['ng', `safeMerge(保存済み, ボディ): <b>${err.status}</b> ${esc(err.message)}`]);
    }
    steps.push(['', `pick(ボディ, ['name', 'text']): <code>${esc(JSON.stringify(pick(data, ['name', 'text'])))}</code>`]);
    render(steps);
  }
  function render(steps) {
    $('#json-log', root).innerHTML = steps.map(([c, t]) => `<li class="${c}">${t}</li>`).join('');
    $$('[data-j]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.j === ta.value)));
  }
  ta.addEventListener('input', draw);
  for (const x of $$('[data-j]', root)) x.addEventListener('click', () => { ta.value = x.dataset.j; draw(); });
  draw();
})();

/* 8.2節 先頭のバイトで種類を調べる */
(() => {
  const root = $('#magic-lab');
  if (!root) return;
  const enc = (s) => new TextEncoder().encode(s);
  const SAMPLES = {
    png: Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0x0d, 0x49, 0x48, 0x44, 0x52]),
    jpeg: Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0, 1]),
    gif: enc('GIF89a\x01\x00\x01\x00'),
    svg: enc('<svg xmlns="http://www.w3.org/2000/svg"><circle r="4"/></svg>'),
    text: enc('PNG のふりをしたテキスト'),
  };
  function show(bytes, name) {
    const head = [...bytes.subarray(0, 12)].map((b) => b.toString(16).padStart(2, '0')).join(' ');
    const r = detectImageType(bytes);
    $('#magic-out', root).innerHTML = `${esc(name)}: 先頭のバイト <code>${head}</code><br>${r ? `<b>${esc(r.type)}</b>保存するときの拡張子は <code>${esc(r.ext)}</code>（名前は randomUUID で作る）` : '<b class="bad">415</b>画像として受け付けない（知らない種類）'}`;
  }
  for (const x of $$('[data-m]', root)) x.addEventListener('click', () => {
    $$('[data-m]', root).forEach((y) => y.setAttribute('aria-pressed', String(y === x)));
    show(SAMPLES[x.dataset.m], x.dataset.name);
  });
  $('#magic-file', root).addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    $$('[data-m]', root).forEach((y) => y.setAttribute('aria-pressed', 'false'));
    show(new Uint8Array(await f.slice(0, 64).arrayBuffer()), `${f.name}（ブラウザが言う種類: ${f.type || '不明'}）`);
  });
  $$('[data-m]', root)[0].click();
})();
