/* 3節 req.url を URL で分解する（ブラウザの URL は Node.js と同じ WHATWG URL） */
(() => {
  const root = $('#url-lab');
  if (!root) return;
  const input = $('#url-in', root);
  function row(k, v) { return `<span>${k}</span><code>${esc(v)}</code>`; }
  function draw() {
    const raw = input.value;
    const out = [];
    try {
      const a = new URL(raw, 'http://localhost');
      out.push(`<div class="lab-h">new URL(req.url, 'http://localhost')（第17章の読み方）</div><div class="kv">${row('host', a.host)}${row('pathname', a.pathname)}${row('search', a.search)}</div>`);
    } catch (err) {
      out.push(`<div class="lab-h">new URL(req.url, 'http://localhost')</div><p class="fig-note">例外 ${esc(err.name)}</p>`);
    }
    if (!raw.startsWith('/')) {
      out.push(`<div class="lab-h">この章の読み方</div><p class="fig-note"><b>400</b>（<code>/</code> で始まらないので、読まない）</p>`);
    } else {
      const b = new URL(`http://localhost${raw}`);
      const params = [...b.searchParams].map(([k, v]) => `${k} = ${JSON.stringify(v)}`).join('\n') || '（無し）';
      const segs = b.pathname.split('/').slice(1).map((s) => {
        try { return `${JSON.stringify(s)} → ${JSON.stringify(decodeURIComponent(s))}`; } catch (err) { return `${JSON.stringify(s)} → URIError（400 にする）`; }
      }).join('\n');
      out.push(`<div class="lab-h">new URL(\`http://localhost\${req.url}\`)（この章の読み方）</div><div class="kv">${row('host', b.host)}${row('pathname', b.pathname)}</div>
<div class="lab-h">セグメントごとに decodeURIComponent</div><pre class="wire">${esc(segs)}</pre>
<div class="lab-h">searchParams の中身</div><pre class="wire">${esc(params)}</pre>`);
    }
    $('#url-out', root).innerHTML = out.join('');
    $$('[data-u]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.u === raw)));
  }
  input.addEventListener('input', draw);
  for (const x of $$('[data-u]', root)) x.addEventListener('click', () => { input.value = x.dataset.u; draw(); });
  draw();
})();

/* 4〜7節 ルートを選ぶ（練習問題6の解答の Router をそのまま使う） */
/*@ROUTER@*/

(() => {
  const root = $('#router-lab');
  if (!root) return;
  const router = new Router();
  const ok = (name) => (req, res, params) => { res.result = { name, params }; };
  router.get('/api/tasks', ok('一覧'));
  router.post('/api/tasks', ok('作る'));
  router.get('/api/tasks/new', ok('新しいタスクのフォーム'));
  router.get('/api/tasks/:id', ok('1つ'));
  router.patch('/api/tasks/:id', ok('直す'));
  router.delete('/api/tasks/:id', ok('消す'));
  router.get('/files/*', ok('ファイル'));
  const method = $('#rt-method', root);
  const input = $('#rt-url', root);
  async function draw() {
    const req = { method: method.value, url: input.value, headers: {} };
    const res = { head: null, writeHead(status, headers) { this.head = { status, headers }; }, end() {} };
    let html;
    try {
      await router.handle(req, res);
      if (res.result) {
        html = `<b>200 など（ハンドラ「${esc(res.result.name)}」が呼ばれる）</b>params: <code>${esc(JSON.stringify(res.result.params))}</code>`;
      } else {
        const h = Object.entries(res.head.headers).map(([k, v]) => `${k}: ${v}`).join('、');
        html = `<b>${res.head.status}</b>${esc(h)}（ハンドラは呼ばれない）`;
      }
    } catch (err) {
      if (err instanceof HttpError) {
        const h = Object.entries(err.headers).map(([k, v]) => `${k}: ${v}`).join('、');
        html = `<b class="bad">${err.status}</b>HttpError「${esc(err.message)}」${h ? `、${esc(h)}` : ''}（createApp が返事にする）`;
      } else {
        html = `<b class="bad">500</b>${esc(String(err))}`;
      }
    }
    $('#rt-out', root).innerHTML = html;
    $$('[data-r]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.r === `${method.value} ${input.value}`)));
  }
  method.addEventListener('change', draw);
  input.addEventListener('input', draw);
  for (const x of $$('[data-r]', root)) x.addEventListener('click', () => {
    const [m, u] = x.dataset.r.split(' ');
    method.value = m; input.value = u; draw();
  });
  draw();
})();
