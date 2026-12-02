// ページの中で、node:http のサーバのコードをそのまま動かすための、小さな偽物（第2部の実験室で使う）。
// FakeHttp.load(コード, { 名前: 値 }) で、import の行を外したコードを動かし、createServer に渡されたハンドラを受け取る。
// 返したオブジェクトの request({ method, url, headers, body }) が Promise で { status, reason, headers: [[名前, 値]…], body, logs } を返す。
// listen は何もしない。ヘッダの名前は、書いたときの形のまま並べる（node:http と同じ順）。
var FakeHttp = (() => {
  const REASON = { 200: 'OK', 201: 'Created', 204: 'No Content', 301: 'Moved Permanently', 302: 'Found', 303: 'See Other', 304: 'Not Modified', 307: 'Temporary Redirect', 308: 'Permanent Redirect', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict', 415: 'Unsupported Media Type', 422: 'Unprocessable Entity', 500: 'Internal Server Error' };
  function load(src, extra = {}) {
    let handler = null;
    const logs = [];
    const fmt = (a) => a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ');
    const con = { log: (...a) => logs.push(fmt(a)), error: (...a) => logs.push(fmt(a)), warn: (...a) => logs.push(fmt(a)) };
    const http = { createServer(a, b) { handler = typeof a === 'function' ? a : b; return { listen(...args) { const cb = args.find((x) => typeof x === 'function'); if (cb) cb(); return this; }, on() { return this; }, close() {} }; }, STATUS_CODES: REASON };
    const code = src.replace(/^import [^\n]*\n/gm, '').replace(/^export (default )?/gm, '');
    const names = ['http', 'console', ...Object.keys(extra)];
    new Function(...names, code)(http, con, ...Object.values(extra));
    function request({ method = 'GET', url = '/', headers = {}, body = '' }) {
      return new Promise((resolve) => {
        const hdr = {}; for (const [k, v] of Object.entries(headers)) hdr[k.toLowerCase()] = v;
        const L = {};
        const req = { method, url, headers: hdr, on(ev, f) { (L[ev] ||= []).push(f); return req; }, setEncoding() {}, socket: { remoteAddress: '127.0.0.1' } };
        const out = []; let status = 200, sent = false;
        const res = {
          get statusCode() { return status; }, set statusCode(v) { status = v; },
          setHeader(n, v) { const i = out.findIndex(([k]) => k.toLowerCase() === n.toLowerCase()); if (i >= 0) out[i] = [n, v]; else out.push([n, v]); return res; },
          getHeader(n) { const h = out.find(([k]) => k.toLowerCase() === n.toLowerCase()); return h && h[1]; },
          removeHeader(n) { const i = out.findIndex(([k]) => k.toLowerCase() === n.toLowerCase()); if (i >= 0) out.splice(i, 1); },
          writeHead(s, h) { status = s; if (h) for (const [k, v] of Object.entries(h)) res.setHeader(k, v); return res; },
          chunks: [],
          write(c) { res.chunks.push(c); return true; },
          end(c) { if (sent) return; sent = true; if (c !== undefined) res.chunks.push(c); const body = res.chunks.map((x) => (typeof x === 'string' ? x : new TextDecoder().decode(x))).join(''); const my = logs.splice(0); resolve({ status, reason: REASON[status] || '', headers: out, body, logs: my }); },
          on() { return res; },
        };
        handler(req, res);
        Promise.resolve().then(() => { if (body) for (const f of L.data || []) f(body); for (const f of L.end || []) f(); });
      });
    }
    return { request, logs };
  }
  return { load };
})();
