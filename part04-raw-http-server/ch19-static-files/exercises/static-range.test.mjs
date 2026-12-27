// 練習問題7-2のテスト。serveStatic に足した Range（206・416）を確かめる
// 使い方: node --test static-range.test.mjs
//         MODULE=../solutions/static-range.mjs node --test static-range.test.mjs   （解答例で確かめる）
// 問題6の動きが壊れていないかは: MODULE=./static-range.mjs node --test static.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createApp } from '#ch17/app.mjs';

const { serveStatic } = await import(pathToFileURL(path.resolve(import.meta.dirname, process.env.MODULE ?? './static-range.mjs')).href);

const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'ch19-range-'));
await fs.writeFile(path.join(tmp, 'ten.txt'), '0123456789'); // 10 バイト（0〜9 番目）
await fs.writeFile(path.join(tmp, 'empty.txt'), '');

const quiet = { info() {}, error() {} };
async function startServer(handler) {
  const server = http.createServer(createApp(handler, { logger: quiet }));
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return server;
}
const on = await startServer(serveStatic(tmp));
const off = await startServer(serveStatic(tmp, { range: false }));
const base = `http://127.0.0.1:${on.address().port}`;
const offBase = `http://127.0.0.1:${off.address().port}`;
test.after(async () => {
  for (const s of [on, off]) { s.closeAllConnections(); s.close(); }
  await fs.rm(tmp, { recursive: true, force: true });
});

const get = (url, init = {}) => fetch(url, { signal: AbortSignal.timeout(3000), ...init });
const withRange = (range, init = {}) => get(`${base}/ten.txt`, { ...init, headers: { Range: range, ...init.headers } });

test('R1: Range が無ければ 200 で全部。Accept-Ranges: bytes を付ける', async () => {
  const r = await get(`${base}/ten.txt`);
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('accept-ranges'), 'bytes');
  assert.equal(r.headers.get('content-length'), '10');
  assert.equal(await r.text(), '0123456789');
});

test('R2: bytes=0-3 は 206、Content-Range と、返す部分の Content-Length', async () => {
  const r = await withRange('bytes=0-3');
  assert.equal(r.status, 206);
  assert.equal(r.headers.get('content-range'), 'bytes 0-3/10');
  assert.equal(r.headers.get('content-length'), '4');
  assert.equal(r.headers.get('etag')?.startsWith('W/'), true, 'ETag などのヘッダも 200 と同じように付ける');
  assert.equal(await r.text(), '0123');
});

test('R2: bytes=-3（最後の 3 バイト）と bytes=5-（5 から最後まで）', async () => {
  const a = await withRange('bytes=-3');
  assert.equal(a.status, 206);
  assert.equal(a.headers.get('content-range'), 'bytes 7-9/10');
  assert.equal(await a.text(), '789');
  const b = await withRange('bytes=5-');
  assert.equal(b.headers.get('content-range'), 'bytes 5-9/10');
  assert.equal(await b.text(), '56789');
});

test('R3: ファイルの中に無い範囲は 416、Content-Range: bytes */全体', async () => {
  for (const range of ['bytes=10-', 'bytes=-0']) {
    const r = await withRange(range);
    assert.equal(r.status, 416, range);
    assert.equal(r.headers.get('content-range'), 'bytes */10', range);
    assert.equal(await r.text(), '', range);
  }
  const e = await get(`${base}/empty.txt`, { headers: { Range: 'bytes=0-' } });
  assert.equal(e.status, 416);
  assert.equal(e.headers.get('content-range'), 'bytes */0');
});

test('R4: 読めない形・複数の範囲は、Range を無視して 200 で全部', async () => {
  for (const range of ['bytes=5-2', 'bytes=0-1,4-5', 'items=0-1']) {
    const r = await withRange(range);
    assert.equal(r.status, 200, range);
    assert.equal(await r.text(), '0123456789', range);
  }
});

test('R5: HEAD に Range が付いていれば、206 のヘッダだけ', async () => {
  const r = await withRange('bytes=0-3', { method: 'HEAD' });
  assert.equal(r.status, 206);
  assert.equal(r.headers.get('content-range'), 'bytes 0-3/10');
  assert.equal(r.headers.get('content-length'), '4');
  assert.equal(await r.text(), '');
});

test('R6: 304 になるなら、Range より 304 が先', async () => {
  const etag = (await get(`${base}/ten.txt`)).headers.get('etag');
  const r = await withRange('bytes=0-3', { headers: { 'If-None-Match': etag } });
  assert.equal(r.status, 304);
});

test('R7: { range: false } なら Range を見ない。Accept-Ranges も付けない', async () => {
  const r = await get(`${offBase}/ten.txt`, { headers: { Range: 'bytes=0-3' } });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('accept-ranges'), null);
  assert.equal(await r.text(), '0123456789');
});
