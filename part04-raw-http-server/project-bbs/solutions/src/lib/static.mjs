// 第19章 練習問題6 解答例: フォルダの中のファイルを返すハンドラ serveStatic
// router.get('/static/*', serveStatic(root, { mount: '/static' })) のように使う
// Range（206・416）は、問題7-2 で足す（第19章 solutions/static-range.mjs。掲示板では使わない）
import fs from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { HttpError } from './http-app.mjs';
import { contentType } from './mime.mjs';
import { isNotModified, weakEtag } from './etag.mjs';
import { resolveFile } from './safe-path.mjs';

/** 変わっていないので 304 を返してよいか（仕様5） */
function notModified(req, etag, mtime) {
  const inm = req.headers['if-none-match'];
  if (inm !== undefined) return isNotModified(inm, etag); // If-None-Match があれば、If-Modified-Since は見ない
  const ims = req.headers['if-modified-since'];
  if (ims === undefined) return false;
  const since = Date.parse(ims);
  if (Number.isNaN(since)) return false; // 日付として読めなければ、304 にしない
  // HTTP の日付は秒まで。ファイルの時刻のミリ秒を切り捨てて比べる
  return Math.floor(mtime.getTime() / 1000) * 1000 <= since;
}

/**
 * @param {string} root 公開するフォルダ
 * @param {{ mount?: string, index?: string, cacheControl?: string | ((file: string) => string) }} [options]
 */
export function serveStatic(root, { mount = '', index = 'index.html', cacheControl = 'no-cache' } = {}) {
  return async (req, res) => {
    // 仕様1
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      throw new HttpError(405, 'このメソッドは使えません', { headers: { Allow: 'GET, HEAD' } });
    }
    // 仕様2。Router が %xx を戻した params['*'] は使わない（2回戻すことになる）。%xx のままのパスから作る
    const pathname = req.pathname ?? new URL(`http://localhost${req.url}`).pathname;
    if (!pathname.startsWith(`${mount}/`)) throw new HttpError(404, 'ありません');
    const found = await resolveFile(root, pathname.slice(mount.length), { index });

    // 仕様3
    if ('redirect' in found) {
      const search = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
      res.writeHead(308, { Location: mount + found.redirect + search, 'Content-Length': 0 });
      res.end();
      return;
    }

    // 仕様4。先に開いてから、開いたファイルの stat を使う（本文5節）
    const fh = await fs.open(found.path, 'r');
    try {
      const stat = await fh.stat();
      const etag = weakEtag(stat);
      const headers = {
        'Content-Type': contentType(found.path),
        'Last-Modified': stat.mtime.toUTCString(),
        ETag: etag,
        'Cache-Control': typeof cacheControl === 'function' ? cacheControl(found.path) : cacheControl,
        'X-Content-Type-Options': 'nosniff', // Content-Type を信じて、中身から推測しないでもらう
      };

      // 仕様5
      if (notModified(req, etag, stat.mtime)) {
        delete headers['Content-Type'];
        res.writeHead(304, headers);
        res.end();
        return;
      }

      headers['Content-Length'] = stat.size;
      res.writeHead(200, headers);
      // 仕様6・7
      if (req.method === 'HEAD' || stat.size === 0) {
        res.end();
        return;
      }
      // 仕様8。大きなファイルでも、少しずつ流す（本文5節）
      try {
        await pipeline(fh.createReadStream({ start: 0, end: stat.size - 1 }), res);
      } catch (err) {
        if (err.code !== 'ERR_STREAM_PREMATURE_CLOSE') throw err; // 客が先に切ったのは、エラーではない
      }
    } finally {
      await fh.close(); // 仕様9
    }
  };
}
