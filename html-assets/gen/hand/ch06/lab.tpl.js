/* 5節 リクエストを手で書いて、my-http-server.mjs に送る（コードは samples/my-http-server.mjs をそのまま入れたもの） */
(() => {
  const root = $('#req-lab');
  if (!root) return;
  const SRC = $('#my-http-server-src').textContent.replace(/^import [^\n]*\n/gm, '');
  const REQ = {
    curl: 'GET / HTTP/1.1\nHost: 127.0.0.1:8085\nUser-Agent: curl/8.7.1\nAccept: */*\n\n',
    404: 'GET /abc HTTP/1.1\nHost: 127.0.0.1:8085\nUser-Agent: curl/8.7.1\nAccept: */*\n\n',
    delete: 'DELETE /items/3 HTTP/1.1\nHost: 127.0.0.1:8085\nUser-Agent: curl/8.7.1\nAccept: */*\n\n',
    nohost: 'GET / HTTP/1.1\n\n',
    case: 'GET / HTTP/1.1\nHOST: 127.0.0.1:8085\nUSER-AGENT: my-client\n\n',
  };
  const input = $('#req-in', root);
  const enc = (s) => new TextEncoder().encode(s);
  const crlf = (s) => esc(s).replace(/\r\n/g, '<span class="crlf">\\r\\n</span>\n');
  // ページの中の偽物の node:net。createServer に渡した関数を、送るたびに新しい socket で呼ぶ
  function run(text) {
    let handler = null;
    const logs = [];
    const fakeConsole = { log: (...a) => logs.push(a.map((x) => (typeof x === 'string' ? x : JsonLike(x))).join(' ')) };
    const net = { createServer(fn) { handler = fn; return { listen(port, host, cb) { if (cb) cb(); } }; } };
    const Buffer = { byteLength: (s) => enc(String(s)).length };
    new Function('net', 'Buffer', 'console', SRC)(net, Buffer, fakeConsole);
    let written = '';
    const listeners = {};
    const socket = { on(ev, f) { (listeners[ev] ||= []).push(f); return socket; }, write(s) { written += s; return true; }, end() { socket.ended = true; } };
    logs.length = 0;
    handler(socket);
    for (const f of listeners.data || []) f({ toString: () => text });
    return { logs, written };
  }
  function JsonLike(o) { return '{ ' + Object.entries(o).map(([k, v]) => `${/^[a-z_$][\w$]*$/i.test(k) ? k : `'${k}'`}: '${v}'`).join(', ') + ' }'; }
  function send() {
    const text = input.value.replace(/\r?\n/g, '\r\n');
    $('#req-wire', root).innerHTML = crlf(text);
    const lines = text.split('\r\n');
    const [method, target, version] = lines[0].split(' ');
    const headers = [];
    for (const line of lines.slice(1)) { if (line === '') break; const c = line.indexOf(':'); headers.push([line.slice(0, c).toLowerCase(), line.slice(c + 1).trim()]); }
    $('#req-parts', root).innerHTML = `<span>method</span><b><code>${esc(String(method))}</code></b><span>target</span><b><code>${esc(String(target))}</code></b><span>version</span><b><code>${esc(String(version))}</code></b>` +
      (headers.length ? headers.map(([k, v]) => `<span>headers['${esc(k)}']</span><b><code>${esc(v)}</code></b>`).join('') : '<span>headers</span><b>（無い）</b>');
    try {
      const r = run(text);
      $('#req-log', root).textContent = r.logs.join('\n');
      $('#req-res', root).innerHTML = crlf(r.written);
    } catch (e) { $('#req-log', root).innerHTML = `<span class="t-err">${esc(String(e))}</span>`; $('#req-res', root).textContent = ''; }
  }
  for (const b of $$('[data-req]', root)) b.addEventListener('click', () => { input.value = REQ[b.dataset.req]; send(); });
  $('#req-send', root).addEventListener('click', send);
  input.value = REQ.curl; send();
})();

/* 9.2節 Content-Length がバイト数でないと */
(() => {
  const root = $('#len-lab');
  if (!root) return;
  let how = 'bytes';
  const input = $('#len-in', root);
  function draw() {
    const body = input.value.replace(/\\n/g, '\n');
    const bytes = new TextEncoder().encode(body);
    const n = how === 'bytes' ? bytes.length : how === 'length' ? body.length : bytes.length + 5;
    // 1文字ごとに、バイトの箱を並べる
    let k = 0, html = '';
    for (const ch of body) {
      const b = new TextEncoder().encode(ch);
      const cells = [...b].map((x) => { const i = k++; return `<span class="${i < n ? 'in' : 'cut'}">${x.toString(16).padStart(2, '0')}</span>`; }).join('');
      html += `<span class="ch"><span class="g">${ch === '\n' ? '\\n' : ch === ' ' ? '␣' : esc(ch)}</span><span class="bs">${cells}</span></span>`;
    }
    $('#len-bytes', root).innerHTML = html;
    const got = new TextDecoder().decode(bytes.slice(0, n));
    const fmt = (s) => esc(s).replace(/\n/g, '<span class="crlf">\\n</span>');
    let v = `<b>Content-Length: ${n}</b>（文字数 ${body.length}、バイト数 ${bytes.length}）<br>`;
    if (n === bytes.length) v += `curl は全部の ${n} バイトを読み、<code>${fmt(got)}</code> と表示します。`;
    else if (n < bytes.length) v += `curl は ${n} バイトで読むのをやめ、<code>${fmt(got)}</code> まで表示します（灰色のバイトは捨てられる）。${got.includes('�') ? '文字の途中で切れると、壊れた文字（�）になります。' : ''}`;
    else v += `curl は ${bytes.length} バイトを読んだ後、<strong>残りの ${n - bytes.length} バイトを待ち続けます</strong>。サーバが接続を閉じるまで終わりません（閉じると <code>curl: (18) transfer closed with ${n - bytes.length} bytes remaining to read</code>）。`;
    $('#len-out', root).innerHTML = v;
    for (const b of $$('[data-how]', root)) b.setAttribute('aria-pressed', String(b.dataset.how === how));
  }
  for (const b of $$('[data-how]', root)) b.addEventListener('click', () => { how = b.dataset.how; draw(); });
  input.addEventListener('input', draw);
  draw();
})();

/* 9.3節 chunked のかたまり */
(() => {
  const root = $('#chunk-lab');
  if (!root) return;
  const input = $('#chunk-in', root);
  function draw() {
    const writes = input.value.split('\n').filter((l) => l !== '').map((l) => l.replace(/\\n/g, '\n'));
    const show = (s) => esc(s).replace(/\n/g, '\n');
    let h = '';
    for (const w of writes) {
      const n = new TextEncoder().encode(w).length;
      h += `<span class="wh">${n.toString(16)}</span><span class="crlf">\\r\\n</span>\n${show(w)}<span class="crlf">\\r\\n</span>   <span class="crlf">← ${n} バイト = 16進数で ${n.toString(16)}</span>\n`;
    }
    h += `<span class="wh">0</span><span class="crlf">\\r\\n</span>\n<span class="crlf">\\r\\n</span>   <span class="crlf">← 長さ 0 = 終わりの印（res.end() で送られる）</span>`;
    $('#chunk-out', root).innerHTML = h;
  }
  input.addEventListener('input', draw);
  draw();
})();
