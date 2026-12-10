/* 本文の mini-html.mjs と、練習問題の解答（html-helpers.mjs・template.mjs）をそのまま使う */
/*@SOL@*/

/* 2・3節 つなぐだけと、エスケープしてから入れる（表示は、スクリプトを動かさない枠の中） */
(() => {
  const root = $('#esc-lab');
  if (!root) return;
  const input = $('#esc-in', root);
  const page = (title) => `<!doctype html><meta charset="utf-8"><style>body{font:15px system-ui;margin:8px;color:#1a2230}li{margin:4px 0}</style><ul><li>${title}</li><li>2つ目のタスク</li></ul>`;
  function draw() {
    const t = input.value;
    const naive = `<li>${t}</li>`;
    const safe = `<li>${escapeHtml(t)}</li>`;
    $('#esc-naive-src', root).textContent = naive;
    $('#esc-safe-src', root).textContent = safe;
    // sandbox="" の iframe は、スクリプトもフォームも動かさない。見た目だけを確かめる
    $('#esc-naive', root).srcdoc = page(t);
    $('#esc-safe', root).srcdoc = page(escapeHtml(t));
    $$('[data-t]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.t === t)));
  }
  input.addEventListener('input', draw);
  for (const x of $$('[data-t]', root)) x.addEventListener('click', () => { input.value = x.dataset.t; draw(); });
  draw();
})();

/* 6節 小さなテンプレートエンジン（練習問題7の解答の tokenize・compile） */
(() => {
  const root = $('#tpl-lab');
  if (!root) return;
  const src = $('#tpl-src', root);
  const data = $('#tpl-data', root);
  function draw() {
    let tokens = '';
    try {
      tokens = tokenize(src.value).map((t) => `${t.line}行 ${t.type.padEnd(6)} ${JSON.stringify(t.value ?? t.expr)}`).join('\n');
    } catch (err) {
      tokens = `${err.name}: ${err.message}`;
    }
    $('#tpl-tokens', root).textContent = tokens;
    let out;
    try {
      const d = JSON.parse(data.value);
      out = compile(src.value)(d);
      $('#tpl-out', root).classList.remove('err');
    } catch (err) {
      out = `${err.name}: ${err.message}`;
    }
    $('#tpl-out', root).textContent = out;
  }
  src.addEventListener('input', draw);
  data.addEventListener('input', draw);
  draw();
})();

/* 7節 <script> に JSON を入れる（JSON.stringify と、練習問題5の解答の jsonForScript） */
(() => {
  const root = $('#json-lab');
  if (!root) return;
  const input = $('#jfs-in', root);
  function draw() {
    const v = { title: input.value };
    $('#jfs-plain', root).textContent = `<script>const data = ${JSON.stringify(v)};</script>`;
    $('#jfs-safe', root).textContent = `<script>const data = ${jsonForScript(v)};</script>`;
    const ends = JSON.stringify(v).toLowerCase().includes('</script');
    $('#jfs-note', root).innerHTML = ends
      ? '<b class="bad">上の形では、値の中の &lt;/script&gt; で script が終わってしまう</b>下の形では <code>\\u003c</code> になるので、終わらない。'
      : '<b>どちらも script は値の途中で終わらない</b>値に <code>&lt;/script&gt;</code> を入れて試してください。';
    $$('[data-v]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.v === input.value)));
  }
  input.addEventListener('input', draw);
  for (const x of $$('[data-v]', root)) x.addEventListener('click', () => { input.value = x.dataset.v; draw(); });
  draw();
})();
