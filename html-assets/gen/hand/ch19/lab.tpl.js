/* Node.js の path（第15章の HTML 版で、Node.js と 200 万通り比べて同じになることを確かめた書き写し） */
/*@PATHPOSIX@*/
const path = globalThis.path;

/* 練習問題の解答（app.mjs の HttpError、safe-path.mjs、etag.mjs、range.mjs、encoding.mjs）をそのまま使う */
/*@SOL@*/

/* 4.1・4.2節 URL のパスが、どのファイルを指すか */
(() => {
  const root = $('#trav-lab');
  if (!root) return;
  const ROOT = '/Users/alice/dev/part04/ch19-static-files/samples/public';
  const input = $('#trav-in', root);
  const kv = (k, v, cls = '') => `<span>${k}</span><code class="${cls}">${esc(v)}</code>`;
  function draw() {
    const raw = input.value;
    let html = '';
    let pathname;
    try {
      pathname = new URL(`http://localhost${raw}`).pathname;
    } catch {
      pathname = raw;
    }
    html += `<div class="kv">${kv('URL の pathname', pathname)}`;
    let decoded = null;
    try { decoded = decodeURIComponent(pathname); } catch { /* 下で safePath が 400 にする */ }
    if (decoded !== null) {
      const full = path.join(ROOT, decoded);
      const rel = path.relative(ROOT, full);
      const out = rel === '..' || rel.startsWith('../') || path.isAbsolute(rel);
      html += kv('%xx を戻すと', JSON.stringify(decoded)) + kv('path.join', full) + kv('path.relative', JSON.stringify(rel) + (out ? '  ← 外を指している' : ''));
    }
    html += '</div>';
    let verdict;
    try {
      const file = safePath(ROOT, pathname);
      verdict = `<b>safePath を通った</b>この後、ファイルがあれば返す: <code>${esc(file)}</code>`;
    } catch (err) {
      verdict = err instanceof HttpError ? `<b class="bad">${err.status}</b>${esc(err.message)}` : `<b class="bad">例外</b>${esc(String(err))}`;
    }
    $('#trav-out', root).innerHTML = html;
    $('#trav-verdict', root).innerHTML = verdict;
    $$('[data-p]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.p === raw)));
  }
  input.addEventListener('input', draw);
  for (const x of $$('[data-p]', root)) x.addEventListener('click', () => { input.value = x.dataset.p; draw(); });
  draw();
})();

/* 6.2節 ETag と 304（weakEtag・isNotModified をそのまま使う） */
(() => {
  const root = $('#etag-lab');
  if (!root) return;
  let mtimeMs = Date.UTC(2026, 10, 9, 9, 0, 0, 123);
  let content = 'body { color: navy; }\n';
  let cached = null; // ブラウザが覚えている { etag, body }
  const log = [];
  const stat = () => ({ size: new TextEncoder().encode(content).length, mtimeMs });
  function draw() {
    $('#etag-file', root).textContent = `中身: ${JSON.stringify(content)}（${stat().size} バイト）\nETag: ${weakEtag(stat())}`;
    $('#etag-cache', root).textContent = cached ? `ETag ${cached.etag} の中身を覚えている` : '何も覚えていない';
    $('#etag-log', root).innerHTML = log.map(([cls, t]) => `<li class="${cls}">${t}</li>`).join('');
  }
  $('#etag-open', root).addEventListener('click', () => {
    const etag = weakEtag(stat());
    const inm = cached ? cached.etag : undefined;
    const req = `GET /style.css${inm ? `、If-None-Match: ${esc(inm)}` : ''}`;
    if (isNotModified(inm, etag)) {
      log.push(['', `${req} → <b>304</b>（本文なし）。覚えていた中身を使う`]);
    } else {
      log.push(['warn', `${req} → <b>200</b>、ETag: ${esc(etag)}（本文 ${stat().size} バイト）。中身を覚える`]);
      cached = { etag, body: content };
    }
    draw();
  });
  $('#etag-edit', root).addEventListener('click', () => {
    content = content.includes('navy') ? 'body { color: teal; }\n' : 'body { color: navy; }\n';
    mtimeMs += 61_000;
    log.push(['', 'ファイルを書き換えた（大きさは同じ、時刻が変わった）']);
    draw();
  });
  $('#etag-reset', root).addEventListener('click', () => { cached = null; log.length = 0; draw(); });
  draw();
})();

/* 7節 Range、8節 Accept-Encoding（parseRange・negotiateEncoding をそのまま使う） */
(() => {
  const root = $('#range-lab');
  if (!root) return;
  const h = $('#range-in', root);
  const size = $('#range-size', root);
  function draw() {
    const n = Number(size.value);
    const r = parseRange(h.value, n);
    let out;
    if (r === null) out = `<b>200</b>Range を使わず、全部（${n} バイト）を返す`;
    else if (r === 'unsatisfiable') out = `<b class="bad">416</b>Content-Range: bytes */${n}`;
    else out = `<b>206</b>Content-Range: bytes ${r.start}-${r.end}/${n}、Content-Length: ${r.end - r.start + 1}`;
    $('#range-out', root).innerHTML = `<code>parseRange(${esc(JSON.stringify(h.value))}, ${n})</code> → <code>${esc(JSON.stringify(r))}</code><br>${out}`;
    $$('[data-rg]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.rg === h.value)));
  }
  h.addEventListener('input', draw);
  size.addEventListener('input', draw);
  for (const x of $$('[data-rg]', root)) x.addEventListener('click', () => { h.value = x.dataset.rg; draw(); });
  draw();
})();

(() => {
  const root = $('#enc-lab');
  if (!root) return;
  const h = $('#enc-in', root);
  function draw() {
    const r = negotiateEncoding(h.value);
    const what = r === null ? '<b class="bad">406 にしてよい</b>（どれも受け付けてもらえない）' : r === 'identity' ? '<b>圧縮しない</b>' : `<b>${esc(r)} で圧縮する</b>Content-Encoding: ${esc(r)}、Vary: Accept-Encoding`;
    $('#enc-out', root).innerHTML = `<code>negotiateEncoding(${esc(JSON.stringify(h.value))})</code> → <code>${esc(JSON.stringify(r))}</code><br>${what}`;
    $$('[data-ae]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.ae === h.value)));
  }
  h.addEventListener('input', draw);
  for (const x of $$('[data-ae]', root)) x.addEventListener('click', () => { h.value = x.dataset.ae; draw(); });
  draw();
})();
