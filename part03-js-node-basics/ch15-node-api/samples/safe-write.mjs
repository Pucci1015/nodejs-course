// 第15章: README の「手を動かす」の完成形（safe-write.mjs）
// 使い方: node samples/safe-write.mjs
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ch15-safe-'));
const file = path.join(dir, 'data.json');
await fs.writeFile(file, '{"n":1}\n');

const tmp = `${file}.${crypto.randomBytes(6).toString('hex')}.tmp`;
const fh = await fs.open(tmp, 'w');
try {
  await fh.writeFile('{"n":2}\n');
  await fh.sync();
} finally {
  await fh.close();
}
console.log('1. rename の前:', JSON.stringify(await fs.readFile(file, 'utf8')));
console.log('   フォルダの中:', (await fs.readdir(dir)).length, '個');
await fs.rename(tmp, file);
console.log('2. rename の後:', JSON.stringify(await fs.readFile(file, 'utf8')));
console.log('   フォルダの中:', await fs.readdir(dir));
await fs.rm(dir, { recursive: true, force: true });
