/* node:http の ServerResponse の、ヘッダと本文の送り方だけを書き写した模型（第17章 4節の実験室）。
   本物の node:http と、7つの手順を4回まで並べたすべての場合（2800 通り）で、送るバイト列と各手順の結果が同じになることを確かめた */
const ResModel = (() => {
  const REASON = { 200: 'OK', 201: 'Created', 404: 'Not Found' };
  const bytes = (s) => new TextEncoder().encode(s).length;
  function create() {
    return { status: 200, headers: [], head: '', headerSent: false, ended: false, chunked: false, wire: '', events: [] };
  }
  function findHeader(r, name) { return r.headers.find((h) => h.key === name.toLowerCase()); }
  function setH(r, name, value) {
    const h = findHeader(r, name);
    if (h) { h.name = name; h.value = value; } else r.headers.push({ key: name.toLowerCase(), name, value });
  }
  function storeHeader(r, autoLength) {
    let head = `HTTP/1.1 ${r.status} ${REASON[r.status]}\r\n`;
    for (const h of r.headers) head += `${h.name}: ${h.value}\r\n`;
    head += 'Connection: keep-alive\r\nKeep-Alive: timeout=5\r\n';
    if (!findHeader(r, 'content-length') && !findHeader(r, 'transfer-encoding')) {
      if (autoLength !== undefined) head += `Content-Length: ${autoLength}\r\n`;
      else { head += 'Transfer-Encoding: chunked\r\n'; r.chunked = true; }
    }
    r.head = head + '\r\n'; // writeHead は、ここではまだ送らない（最初の write か end でまとめて送る）
    r.headerSent = true;
  }
  function flush(r) { r.wire += r.head; r.head = ''; }
  const err = (code) => { const e = new Error(code); e.code = code; return e; };
  const ACTIONS = [
    { label: 'res.statusCode = 404', run(r) { r.status = 404; } },
    { label: "res.setHeader('Content-Type', 'text/plain; charset=utf-8')", run(r) { if (r.headerSent) throw err('ERR_HTTP_HEADERS_SENT'); setH(r, 'Content-Type', 'text/plain; charset=utf-8'); } },
    { label: "res.setHeader('Content-Length', 16)", run(r) { if (r.headerSent) throw err('ERR_HTTP_HEADERS_SENT'); setH(r, 'Content-Length', 16); } },
    { label: "res.writeHead(201, { 'Content-Type': 'application/json' })", run(r) {
      if (r.headerSent) throw err('ERR_HTTP_HEADERS_SENT');
      r.status = 201; setH(r, 'Content-Type', 'application/json'); storeHeader(r);
    } },
    { label: "res.write('a')", run(r) {
      if (r.ended) { r.events.push('ERR_STREAM_WRITE_AFTER_END'); return; }
      if (!r.headerSent) storeHeader(r);
      flush(r);
      r.wire += r.chunked ? `1\r\na\r\n` : 'a';
    } },
    { label: "res.end('こんにちは\\n')", run(r) {
      if (r.ended) { r.events.push('ERR_STREAM_WRITE_AFTER_END'); return; }
      const body = 'こんにちは\n';
      if (!r.headerSent) storeHeader(r, bytes(body));
      flush(r);
      r.wire += r.chunked ? `${bytes(body).toString(16)}\r\n${body}\r\n0\r\n\r\n` : body;
      r.ended = true;
    } },
    { label: 'res.end()', run(r) {
      if (r.ended) return;
      if (!r.headerSent) storeHeader(r, 0);
      flush(r);
      if (r.chunked) r.wire += '0\r\n\r\n';
      r.ended = true;
    } },
  ];
  function step(r, i) {
    try { ACTIONS[i].run(r); return 'ok'; } catch (e) { return 'throw:' + e.code; }
  }
  return { create, ACTIONS, step };
})();
if (typeof module !== 'undefined') module.exports = ResModel;
