// 問題7-2 解答例: 問題6の serveStatic に Range（206・416）を足したもの
// router.get('/static/*', serveStatic(root, { mount: '/static' })) のように使う
// 問題6の static.mjs から変えた所に「// 追加（7-2）:」を付けた
import fs from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { HttpError } from '#ch17/app.mjs';
import { contentType } from '../samples/mime.mjs';
import { isNotModified, weakEtag } from './etag.mjs';
import { parseRange } from './range.mjs'; // 追加（7-2）: 問題7-1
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
 * @param {{ mount?: string, index?: string, cacheControl?: string | ((file: string) => string), range?: boolean }} [options]
 */
// 追加（7-2）: range オプション（false なら Range を無視して、いつも 200）
export function serveStatic(root, { mount = '', index = 'index.html', cacheControl = 'no-cache', range = true } = {}) {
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
      if (range) headers['Accept-Ranges'] = 'bytes'; // 追加（7-2）: 仕様 R1

      // 仕様5
      if (notModified(req, etag, stat.mtime)) {
        delete headers['Content-Type'];
        res.writeHead(304, headers);
        res.end();
        return;
      }

      // 追加（7-2）: 仕様 R2〜R4。Range が無い・読めないときは、今までどおり全部（200）
      let status = 200;
      let start = 0;
      let end = stat.size - 1;
      const r = range ? parseRange(req.headers.range, stat.size) : null;
      if (r === 'unsatisfiable') {
        res.writeHead(416, { 'Content-Range': `bytes */${stat.size}`, 'Content-Length': 0 });
        res.end();
        return;
      }
      if (r !== null) {
        status = 206;
        start = r.start;
        end = r.end;
        headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
      }

      headers['Content-Length'] = end - start + 1; // 変更（7-2）: 返す部分のバイト数（全部なら stat.size。空のファイルは 0）
      res.writeHead(status, headers); // 変更（7-2）: 200 か 206
      // 仕様6・7
      if (req.method === 'HEAD' || stat.size === 0) {
        res.end();
        return;
      }
      // 仕様8。大きなファイルでも、少しずつ流す（本文5節）
      try {
        await pipeline(fh.createReadStream({ start, end }), res); // 変更（7-2）: 範囲だけ読む
      } catch (err) {
        if (err.code !== 'ERR_STREAM_PREMATURE_CLOSE') throw err; // 客が先に切ったのは、エラーではない
      }
    } finally {
      await fh.close(); // 仕様9
    }
  };
}
