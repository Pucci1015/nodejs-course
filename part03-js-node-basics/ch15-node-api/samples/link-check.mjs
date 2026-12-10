// 第15章: README の「手を動かす」の完成形（link-check.mjs）
// 使い方: node samples/link-check.mjs
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ch15-link-'));
await fs.writeFile(path.join(dir, 'a.txt'), 'hello world');
await fs.mkdir(path.join(dir, 'sub'));
await fs.symlink('a.txt', path.join(dir, 'link.txt'));

const entries = await fs.readdir(dir, { withFileTypes: true });
for (const e of entries.toSorted((x, y) => (x.name < y.name ? -1 : 1))) {
  console.log(`1. ${e.name}: isFile=${e.isFile()} isDirectory=${e.isDirectory()} isSymbolicLink=${e.isSymbolicLink()}`);
}
const st = await fs.stat(path.join(dir, 'link.txt'));
const lst = await fs.lstat(path.join(dir, 'link.txt'));
console.log('2. stat :', 'isFile =', st.isFile(), '/ size =', st.size);
console.log('3. lstat:', 'isSymbolicLink =', lst.isSymbolicLink(), '/ size =', lst.size);
await fs.rm(dir, { recursive: true, force: true });
