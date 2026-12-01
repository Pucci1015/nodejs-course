// 使い方: node sqlite-compare.js <サンプル.mjs> ...
// node:sqlite を使うサンプルを、Node.js と、ブラウザ（vendor/sql-wasm.js + node-sqlite.js + js-lab.js）の両方で動かし、
// 標準出力が同じかを比べる。./ で始まる import は、中身をつなげて1つのコードにする（export と import の行は外す）。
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
<script src="file://${ASSETS}/js-lab.js"></script>`;
  const tmp = path.join(require('os').tmpdir(), `sqlite-compare-${process.pid}.html`);
  fs.writeFileSync(tmp, html);
  await p.goto('file://' + tmp);
  let bad = 0;
  for (const file of process.argv.slice(2)) {
    const want = execFileSync(process.execPath, ['--no-warnings', path.basename(file)], { cwd: path.dirname(path.resolve(file)), encoding: 'utf8' });
    const code = flatten(file);
    const got = await p.evaluate(async (code) => {
      const lines = [];
      const cons = {
        log: (...a) => lines.push(JsLab.logFormat(a)),
        error: (...a) => lines.push(JsLab.logFormat(a)),
        table: (d) => lines.push(JsLab.tableFormat(d)),
      };
      const AsyncFunction = (async () => {}).constructor;
      try {
        await new AsyncFunction('console', `'use strict';\nconst { DatabaseSync } = await NodeSqlite.load();\n${code}`)(cons);
      } catch (e) {
        lines.push(`!! ${e.name}: ${e.message}`);
      }
      return lines.join('\n') + '\n';
    }, code);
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
