/*@FAKEHTTP@*/

/* 6.2節 冪等キー（slow-api.mjs と idempotent-api.mjs のコードそのもの） */
(() => {
  const root = $('#idem-lab');
  if (!root) return;
  const SRC = { slow: $('#slow-src').textContent, idem: $('#idem-src').textContent };
  let kind = 'slow', server, srvLogs, keyNo = 0, last = null, cutUsed = false;
  const fakeProcess = { argv: ['node', 'x.mjs'], env: {} };
  const log = $('#id-log', root);
  function start() {
    srvLogs = [];
    server = FakeHttp.load(SRC[kind], { process: fakeProcess });
    srvLogs.push(...server.logs.splice(0));
    log.innerHTML = ''; last = null; cutUsed = false; keyNo = 0;
    $('#id-retry', root).disabled = true;
    for (const b of $$('[data-srv]', root)) b.setAttribute('aria-pressed', String(b.dataset.srv === kind));
    show();
  }
  function add(html, cls = '') { const li = document.createElement('li'); if (cls) li.className = cls; li.innerHTML = html; log.append(li); }
  async function show() {
    const r = await server.request({ method: 'GET', url: '/api/tasks' });
    const tasks = JSON.parse(r.body);
    $('#id-tasks', root).textContent = tasks.length ? tasks.map((t) => `id ${t.id}「${t.title}」`).join('\n') : '（まだ無い）';
    $('#id-srv', root).textContent = `$ node ${kind === 'slow' ? 'slow-api' : 'idempotent-api'}.mjs\n` + srvLogs.filter((l) => !/^GET /.test(l)).join('\n');
  }
  async function send(op, label) {
    const headers = { 'Content-Type': 'application/json' };
    if (op.key) headers['Idempotency-Key'] = op.key;
    const cut = $('#id-cut', root).checked && !cutUsed;
    if (cut) cutUsed = true;
    add(`${label}: <code>POST /api/tasks</code> ${esc(op.body)}${op.key ? ` <code>Idempotency-Key: ${op.key}</code>` : ''}`);
    const p = server.request({ method: 'POST', url: '/api/tasks', headers, body: op.body });
    const r = await p;
    srvLogs.push(...r.logs);
    if (cut) add('応答が届かない（接続が切れた）。保存されたかどうか、画面からは分からない', 'warn');
    else {
      const extra = r.headers.find(([k]) => k === 'Idempotent-Replayed') ? ' <code>Idempotent-Replayed: true</code>' : '';
      add(`← <b>${r.status} ${r.reason}</b>${extra} ${esc(r.body.trim())}`, r.status >= 400 ? 'ng' : '');
    }
    await show();
  }
  function newOp() {
    keyNo++;
    last = { body: JSON.stringify({ title: $('#id-title', root).value }), key: $('#id-key', root).checked ? `op-${String(keyNo).padStart(3, '0')}` : undefined };
    $('#id-retry', root).disabled = false;
    return last;
  }
  $('#id-send', root).addEventListener('click', () => send(newOp(), '送る'));
  $('#id-retry', root).addEventListener('click', () => { if (last) send(last, '送り直す'); });
  $('#id-double', root).addEventListener('click', () => { const op = newOp(); send(op, '1回目'); send(op, '2回目（すぐ）'); });
  $('#id-reset', root).addEventListener('click', start);
  for (const b of $$('[data-srv]', root)) b.addEventListener('click', () => { kind = b.dataset.srv; if (kind === 'idem') $('#id-key', root).checked = true; start(); });
  start();
})();

/* 7節 PRG（mini-mpa.mjs のコードそのもの） */
(() => {
  const root = $('#prg-lab');
  if (!root) return;
  const ORIG = $('#mini-mpa-src').textContent;
  const PRG = "      res.writeHead(303, { Location: '/' });\n      res.end();";
  const DIRECT = "      // res.writeHead(303, { Location: '/' });\n      // res.end();\n      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });\n      res.end(page());";
  let mode = '303', server, hist, pos;
  const log = $('#prg-log', root);
  function add(html, cls = '') { const li = document.createElement('li'); if (cls) li.className = cls; li.innerHTML = html; log.append(li); }
  function render(html) {
    const items = [...html.matchAll(/<li>(.*?)<\/li>/g)].map((m) => m[1]);
    $('#prg-list', root).innerHTML = items.map((x) => `<li>${x}</li>`).join('');
  }
  function drawHist() {
    $('#prg-hist', root).innerHTML = hist.map((h, i) => `<li${i === pos ? ' class="warn"' : ''}><code>${h.method} ${h.url}</code>${h.body ? ` <code>${esc(h.body)}</code>` : ''}${i === pos ? ' ← 今' : ''}</li>`).join('');
    const cur = hist[pos];
    $('#prg-addr', root).textContent = 'localhost:8505' + cur.url;
    $('#prg-back', root).disabled = pos === 0;
  }
  // ブラウザが1つのナビゲーションをする（303 なら GET で取りに行く）
  async function navigate(entry, push) {
    let r = await server.request(entry);
    add(`<code>${entry.method} ${entry.url}</code>${entry.body ? ` <code>${esc(entry.body)}</code>` : ''} → <b>${r.status} ${r.reason}</b>`);
    let final = entry;
    if (r.status === 303) {
      const loc = r.headers.find(([k]) => k === 'Location')[1];
      final = { method: 'GET', url: loc };
      r = await server.request(final);
      add(`<code>GET ${loc}</code>（303 なので GET で取りに行く） → <b>${r.status} ${r.reason}</b>`);
    }
    render(r.body);
    if (push) { hist = hist.slice(0, pos + 1); hist.push(final); pos = hist.length - 1; }
    drawHist();
  }
  async function revisit(label) {
    const cur = hist[pos];
    if (cur.method === 'POST') add(`${label}: Chrome が「フォームの再送信の確認」を出す → 「続行」を押した`, 'ng');
    else add(`${label}`);
    await navigate(cur, false);
  }
  function start() {
    server = FakeHttp.load(mode === '303' ? ORIG : ORIG.replace(PRG, DIRECT));
    server.logs.splice(0);
    log.innerHTML = ''; hist = []; pos = -1;
    for (const b of $$('[data-prg]', root)) b.setAttribute('aria-pressed', String(b.dataset.prg === mode));
    navigate({ method: 'GET', url: '/' }, true);
  }
  $('#prg-add', root).addEventListener('click', () => {
    const body = new URLSearchParams({ text: $('#prg-text', root).value }).toString();
    navigate({ method: 'POST', url: '/memos', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body }, true);
  });
  $('#prg-reload', root).addEventListener('click', () => revisit('再読み込み'));
  $('#prg-back', root).addEventListener('click', () => { if (pos > 0) { pos--; revisit('戻る'); } });
  for (const b of $$('[data-prg]', root)) b.addEventListener('click', () => { mode = b.dataset.prg; start(); });
  start();
})();

/* 8節 MPA と SPA のリクエスト（Chromium で確かめた表） */
(() => {
  const root = $('#ms-fig');
  if (!root) return;
  const OPS = [
    ['最初の表示', ['<code>GET /</code> → HTML 1142 バイト（タスクを含む）'], ['<code>GET /</code> → HTML 612 バイト（タスクを含まない）', '<code>GET /app.js</code> → 3484 バイト', '<code>GET /api/tasks</code> → JSON 177 バイト']],
    ['タスクを追加', ['<code>POST /tasks</code> → 303', '<code>GET /</code> → HTML'], ['<code>POST /api/tasks</code> → 201', '<code>GET /api/tasks</code> → JSON']],
    ['詳しい画面へ', ['<code>GET /tasks/2</code> → HTML'], ['<code>GET /api/tasks/2</code> → JSON（URL は <code>pushState</code> で変える）']],
    ['戻るボタン', ['<code>GET /</code> → HTML（キャッシュから表示されることもある）'], ['<code>GET /api/tasks</code> → JSON（<code>popstate</code> で JavaScript が描き直す）']],
    ['/tasks/2 を直接開く', ['<code>GET /tasks/2</code> → HTML'], ['<code>GET /tasks/2</code> → フォールバックの HTML', '<code>GET /app.js</code>', '<code>GET /api/tasks/2</code> → JSON']],
    ['JavaScript を無効に', ['すべての操作ができる'], ['「このページを表示するには JavaScript を有効にしてください。」とだけ表示される']],
    ['/no/such/page', ['<code>404</code>'], ['<code>200</code>（ソフト 404）']],
  ];
  const ops = $('#ms-ops', root);
  ops.innerHTML = OPS.map(([n], i) => `<button class="chip" type="button" data-i="${i}">${n}</button>`).join('');
  function show(i) {
    $('#ms-mpa', root).innerHTML = OPS[i][1].map((x) => `<li>${x}</li>`).join('');
    $('#ms-spa', root).innerHTML = OPS[i][2].map((x) => `<li>${x}</li>`).join('');
    for (const b of $$('[data-i]', ops)) b.setAttribute('aria-pressed', String(Number(b.dataset.i) === i));
  }
  for (const b of $$('[data-i]', ops)) b.addEventListener('click', () => show(Number(b.dataset.i)));
  show(0);
})();
