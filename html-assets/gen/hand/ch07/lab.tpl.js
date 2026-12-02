/*@FAKEHTTP@*/
/*@CRYPTO_LITE@*/

/* 2.2節 文字化け（Shift_JIS で書くところは samples/sjis.mjs そのもの） */
(() => {
  const root = $('#moji-lab');
  if (!root) return;
  const SJ = {};
  new Function('Buffer', 'SJ', $('#sjis-src').textContent.replace(/^export function encodeShiftJis/m, 'SJ.encodeShiftJis = function encodeShiftJis'))(Buffer, SJ);
  const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join(' ');
  const input = $('#moji-in', root);
  function draw() {
    const text = input.value;
    const enc = { 'UTF-8': Buffer.from(text), Shift_JIS: SJ.encodeShiftJis(text) };
    $('#moji-out', root).innerHTML = Object.entries(enc).map(([name, bytes]) => {
      const rows = ['utf-8', 'shift_jis', 'euc-jp', 'windows-1252'].map((r) => {
        const ok = r.replace('-', '').toLowerCase() === name.replace('-', '').toLowerCase();
        return `<tr class="${ok ? 'ok' : ''}"><th><code>${r}</code> として読む</th><td>${esc(new TextDecoder(r).decode(bytes))}${ok ? ' <small>← 正しい組み合わせ</small>' : ''}</td></tr>`;
      }).join('');
      return `<div class="lab-h">「${esc(text)}」を ${name} で書いたバイト列（${bytes.length} バイト）</div><pre class="wire">${hex(bytes)}</pre><table class="moji-tbl">${rows}</table>`;
    }).join('');
  }
  input.addEventListener('input', draw);
  for (const b of $$('[data-t]', root)) b.addEventListener('click', () => { input.value = b.dataset.t; draw(); });
  draw();
})();

/* ブラウザの模型で使う、ページの中だけの時計 */
function makeClock(start) {
  const clock = { now: start };
  class D extends Date { constructor(...a) { if (a.length) super(...a); else super(clock.now); } static now() { return clock.now; } }
  clock.Date = D;
  return clock;
}
const showHeaders = (status, reason, headers, body) => `HTTP/1.1 ${status} ${reason}\n` + headers.map(([k, v]) => `${k}: ${v}`).join('\n') + '\n\n' + (body || '');

/* 3節 Cookie */
(() => {
  const root = $('#cookie-lab');
  if (!root) return;
  const clock = makeClock(Date.UTC(2026, 10, 7, 1, 0, 0));
  const server = FakeHttp.load($('#cookie-src').textContent, { Date: clock.Date });
  let jar = {}; // 名前 → { value, expires, httpOnly, path }
  const alive = () => { for (const [k, c] of Object.entries(jar)) if (c.expires <= clock.now) delete jar[k]; };
  function drawJar() {
    alive();
    const e = Object.entries(jar);
    $('#ck-jar', root).innerHTML = e.length ? e.map(([k, c]) => `<span><code>${esc(k)}=${esc(c.value)}</code></span><b>あと ${Math.round((c.expires - clock.now) / 1000)} 秒・Path=${c.path}${c.httpOnly ? '・HttpOnly' : ''}</b>`).join('') : '<span>（無い）</span><b></b>';
  }
  async function open() {
    alive();
    const cookie = Object.entries(jar).map(([k, c]) => `${k}=${c.value}`).join('; ');
    const headers = { Host: '127.0.0.1:8102', 'User-Agent': 'ブラウザ', ...(cookie ? { Cookie: cookie } : {}) };
    $('#ck-req', root).textContent = 'GET / HTTP/1.1\n' + Object.entries(headers).map(([k, v]) => `${k}: ${v}`).join('\n');
    const r = await server.request({ method: 'GET', url: '/', headers });
    $('#ck-res', root).textContent = showHeaders(r.status, r.reason, r.headers, r.body);
    for (const [k, v] of r.headers) if (k.toLowerCase() === 'set-cookie') {
      const [nv, ...attrs] = v.split(';').map((s) => s.trim());
      const i = nv.indexOf('=');
      const c = { value: nv.slice(i + 1), expires: Infinity, httpOnly: false, path: '/' };
      for (const a of attrs) { const [an, av] = a.split('='); if (/^max-age$/i.test(an)) c.expires = clock.now + Number(av) * 1000; if (/^httponly$/i.test(an)) c.httpOnly = true; if (/^path$/i.test(an)) c.path = av; }
      jar[nv.slice(0, i)] = c;
    }
    drawJar();
    $('#ck-v', root).innerHTML = cookie ? `<b>Cookie を付けて送りました</b>ブラウザが保存していた <code>${esc(cookie)}</code> を、自分で <code>Cookie</code> ヘッダに付けました。サーバはそれを読んで、1つ増やした値を <code>Set-Cookie</code> で返しています。` : '<b>Cookie なしで送りました</b>まだ何も保存していないので、<code>Cookie</code> ヘッダはありません。サーバは「1回目」と答え、<code>Set-Cookie</code> で <code>visits=1</code> を覚えさせます。';
  }
  root.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-ck]'); if (!b) return;
    const k = b.dataset.ck;
    if (k === 'open') { open(); return; }
    if (k === 'wait') { clock.now += 5 * 60 * 1000; drawJar(); $('#ck-v', root).innerHTML = Object.keys(jar).length ? '<b>5分たちました</b>まだ期限（Max-Age=600 = 10分）の中です。' : '<b>期限が切れました</b>Max-Age=600 秒を過ぎた Cookie は、ブラウザが捨てます。次に開くと、また「1回目」です。'; }
    if (k === 'clear') { jar = {}; drawJar(); $('#ck-v', root).innerHTML = '<b>Cookie を消しました</b>DevTools の Application → Cookies で消すのと同じです。'; }
    if (k === 'js') { alive(); const vis = Object.entries(jar).filter(([, c]) => !c.httpOnly).map(([n, c]) => `${n}=${c.value}`).join('; '); $('#ck-v', root).innerHTML = `<b>document.cookie → '${esc(vis)}'</b>${Object.values(jar).some((c) => c.httpOnly) ? '<code>HttpOnly</code> の Cookie は、ページの JavaScript から読めません。ブラウザがリクエストに付けて送るだけです。悪いスクリプトが入り込んでも盗めないようにするためです（第10部）。' : ''}`; }
  });
  drawJar();
})();

/* 5節 キャッシュ */
(() => {
  const root = $('#cache-lab');
  if (!root) return;
  const start = Date.UTC(2026, 10, 7, 1, 0, 0);
  const clock = makeClock(start);
  const server = FakeHttp.load($('#cache-src').textContent, { Date: clock.Date, crypto: { createHash } });
  let url = '/time', cache = {}, net = [], term = [];
  const t = () => `${Math.round((clock.now - start) / 1000)} 秒`;
  function draw(page) {
    const e = cache[url];
    $('#ca-clock', root).innerHTML = `<span>ページの中の時計</span><b>${new clock.Date().toLocaleTimeString('ja-JP')}（始めてから ${t()}）</b><span>${esc(url)} のキャッシュ</span><b>${e ? `保存してから ${Math.round((clock.now - e.at) / 1000)} 秒${e.maxAge !== null ? `・max-age=${e.maxAge}（${(clock.now - e.at) / 1000 < e.maxAge ? '新鮮' : '古い'}）` : ''}${e.noCache ? '・no-cache（使う前に毎回確かめる）' : ''}${e.etag ? `・ETag ${esc(e.etag)}` : ''}` : '無い'}</b>`;
    $('#ca-net', root).innerHTML = net.map(([cls, s]) => `<li class="${cls}">${s}</li>`).join('');
    $('#ca-term', root).textContent = term.join('\n');
    if (page !== undefined) $('#ca-page', root).textContent = page;
    for (const b of $$('[data-url]', root)) b.setAttribute('aria-pressed', String(b.dataset.url === url));
  }
  async function open(hard) {
    const e = cache[url];
    if (!hard && e && e.maxAge !== null && !e.noCache && (clock.now - e.at) / 1000 < e.maxAge) {
      net.push(['', `<code>GET ${url}</code> → 200 <strong>(disk cache)</strong>　サーバには聞いていない`]);
      draw(e.body); return;
    }
    const headers = { Host: '127.0.0.1:8104' };
    if (!hard && e && e.etag) headers['If-None-Match'] = e.etag;
    const r = await server.request({ method: 'GET', url, headers });
    term.push(...r.logs);
    const h = Object.fromEntries(r.headers.map(([k, v]) => [k.toLowerCase(), v]));
    if (r.status === 304) {
      e.at = clock.now;
      net.push(['warn', `<code>GET ${url}</code>（If-None-Match: ${esc(headers['If-None-Match'])}）→ <strong>304 Not Modified</strong>　ボディなし。手元のものを使う`]);
      draw(e.body); return;
    }
    const cc = h['cache-control'] || '';
    const m = /max-age=(\d+)/.exec(cc);
    cache[url] = { body: r.body, at: clock.now, maxAge: m ? +m[1] : null, noCache: /no-cache/.test(cc), etag: h.etag || null };
    net.push([r.status === 200 ? '' : 'ng', `<code>GET ${url}</code>${headers['If-None-Match'] ? `（If-None-Match: ${esc(headers['If-None-Match'])}）` : ''}${hard ? '（強制）' : ''} → <strong>${r.status}</strong>　${new TextEncoder().encode(r.body).length} バイトのボディを受け取った`]);
    draw(r.body);
  }
  root.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.url) { url = b.dataset.url; draw(''); return; }
    const k = b.dataset.ca; if (!k) return;
    if (k === 'open') open(false);
    if (k === 'hard') open(true);
    if (k === 't5') { clock.now += 5000; draw(); }
    if (k === 't30') { clock.now += 30000; draw(); }
    if (k === 'reset') { cache = {}; net = []; term = []; draw(''); }
  });
  draw('');
})();
