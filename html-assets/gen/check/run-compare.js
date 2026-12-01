// 使い方: node run-compare.js <サンプル.mjs または .ts> ...
// サンプルを、Node.js と、ブラウザ（js-lab.js の「▶ 動かす」と同じ動かし方）の両方で動かし、標準出力が同じかを比べる。
// node:sqlite を使うもの（DatabaseSync）は node-sqlite.js で、.ts は ts-lab.js で型を消してから動かす。
// ./ で始まる import は、中身をつなげて1つのコードにする（export と import の行は外す）。
// 違えば終了コード 1。ページの「▶ 動かす」に入れるサンプルを、入れる前に確かめるのに使う。
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ASSETS = path.resolve(__dirname, '../..');

function flatten(file, seen = new Set()) {
  file = path.resolve(file);
  if (seen.has(file)) return '';
  seen.add(file);
  const src = fs.readFileSync(file, 'utf8');
  let out = '';
  for (const m of src.matchAll(/^import\s[^;]*?from\s+'(\.[^']+)';?$/gm)) out += flatten(path.join(path.dirname(file), m[1]), seen) + '\n';
  const body = src
    .replace(/^import\s[^;]*?from\s+'[^']+';?$/gm, '')
    .replace(/^export\s+(default\s+)?(?=(async\s+)?function|class|const|let)/gm, '')
    .replace(/^export\s*\{[^}]*\};?$/gm, '');
  return out + body;
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const html = `<!doctype html><meta charset="utf-8"><body><script src="file://${ASSETS}/course.js"></script>
<script src="file://${ASSETS}/vendor/sql-wasm.js"></script><script src="file://${ASSETS}/node-sqlite.js"></script>
<script src="file://${ASSETS}/vendor/zod.js"></script><script src="file://${ASSETS}/vendor/typescript.js"></script><script src="file://${ASSETS}/vendor/ts-libs.js"></script><script src="file://${ASSETS}/ts-lab.js"></script>
<script src="file://${ASSETS}/js-lab.js"></script>`;
  const tmp = path.join(require('os').tmpdir(), `run-compare-${process.pid}.html`);
  fs.writeFileSync(tmp, html);
  await p.goto('file://' + tmp);
  let bad = 0;
  for (const file of process.argv.slice(2)) {
    // 例外で終わるサンプルは、標準出力に「!! 名前: 文」を足して比べる（ページの側も同じ形で出す）
    let want;
    try {
      want = execFileSync(process.execPath, ['--no-warnings', path.basename(file)], { cwd: path.dirname(path.resolve(file)), encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (e) {
      const m = /^(\w*Error)(?: \[\w+\])?: (.*)$/m.exec(e.stderr);
      want = `${e.stdout}!! ${m ? `${m[1]}: ${m[2]}` : 'error'}\n`;
    }
    const code = flatten(file);
    const isTs = /\.m?ts$/.test(file);
    const got = await p.evaluate(async ([code, isTs]) => {
      const lines = [];
      const cons = {
        log: (...a) => lines.push(JsLab.logFormat(a)),
        error: (...a) => lines.push(JsLab.logFormat(a)),
        table: (d) => lines.push(JsLab.tableFormat(d)),
      };
      const AsyncFunction = (async () => {}).constructor;
      try {
        const js = (isTs ? TsLab.strip(code) : code).replace(/\bimport\.meta\.main\b/g, 'true'); // js-lab.js と同じく、入り口では true
        const pre = /DatabaseSync/.test(js) ? 'const { DatabaseSync } = await NodeSqlite.load();\n' : '';
        await new AsyncFunction('console', `'use strict';\n${pre}${js}`)(cons);
      } catch (e) {
        lines.push(`!! ${e.name}: ${e.message}`);
      }
      return lines.join('\n') + '\n';
    }, [code, isTs]);
    const same = want === got;
    if (!same) bad++;
    console.log(`${same ? 'SAME' : 'DIFF'} ${file}`);
    if (!same) {
      const a = want.split('\n'), g = got.split('\n');
      for (let i = 0; i < Math.max(a.length, g.length); i++) if (a[i] !== g[i]) { console.log(`  行 ${i + 1}\n  node: ${a[i]}\n  page: ${g[i]}`); break; }
    }
  }
  fs.unlinkSync(tmp);
  await b.close();
  process.exitCode = bad ? 1 : 0;
})();
