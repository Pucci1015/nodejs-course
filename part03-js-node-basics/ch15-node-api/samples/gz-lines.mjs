// 第15章: README の「手を動かす」の完成形（gz-lines.mjs）
// 使い方: node samples/gz-lines.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createInterface } from 'node:readline';
import zlib from 'node:zlib';

const file = path.join(os.tmpdir(), 'ch15-sample.log.gz');
fs.writeFileSync(file, zlib.gzipSync('1行目\n2行目\n3行目\n'));
console.log('1. gz のファイルの先頭の2バイト:', fs.readFileSync(file).subarray(0, 2));

async function countLines(file) {
  let input = fs.createReadStream(file);
  if (file.endsWith('.gz')) {
    const gunzip = zlib.createGunzip();
    input.on('error', (err) => gunzip.destroy(err));
    input = input.pipe(gunzip);
  }
  const rl = createInterface({ input, crlfDelay: Infinity });
  const lines = [];
  for await (const line of rl) lines.push(line);
  return lines;
}

console.log('2. 展開して読んだ行:', await countLines(file));
try {
  await countLines(path.join(os.tmpdir(), 'no-such.log.gz'));
} catch (err) {
  console.log('3. 無いファイル:', err.code);
}
fs.rmSync(file);
