// 使い方: node ts-compare.js <typescript のパッケージのフォルダ> <ファイル.ts か フォルダ> ...
// フォルダ（例: samples/app/src）を渡すと、中の .ts・.tsx をまとめて1つのプロジェクトとして比べる（名前は src/App.tsx の形）
// ページの TsLab.check（ts-lab.js + vendor/typescript.js + vendor/ts-libs.js）の出力と、
// 本物の tsc（同じ設定の tsconfig.json、--pretty、色なし）の出力を比べる。違えば終了コード 1。
// 本物の側も @types/node の代わりに ts-lab.js の NODE_LITE を使うので、比べているのは「ページの中の tsc が、本物と同じに動くか」。
// パッケージ（zod など）を import するファイルは、<typescript のフォルダ>/.. の node_modules を本物の側から使い、
// ページの側は html-assets/vendor/ts-types-*.js を全部読む。
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');

const ASSETS = path.resolve(__dirname, '../..');
const [tsPkg, ...files] = process.argv.slice(2);

const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
const typeFiles = fs.readdirSync(path.join(ASSETS, 'vendor')).filter((f) => /^ts-types-.*\.js$/.test(f)).map((f) => `vendor/${f}`);
for (const f of ['vendor/typescript.js', 'vendor/ts-libs.js', 'vendor/ts-libs-dom.js', ...typeFiles, 'ts-lab.js']) {
  vm.runInContext(fs.readFileSync(path.join(ASSETS, f), 'utf8'), ctx, { filename: f });
}
const lite = /const NODE_LITE = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(ASSETS, 'ts-lab.js'), 'utf8'))[1];

let bad = 0;
for (const file of files) {
  // own: { 名前: 中身 }。フォルダなら、その中の .ts・.tsx を全部（名前はフォルダの名前から）
  const own = {};
  if (fs.statSync(file).isDirectory()) {
    const base = path.basename(file);
    for (const f of fs.readdirSync(file)) if (/\.tsx?$/.test(f) && !/\.test\./.test(f)) own[`${base}/${f}`] = fs.readFileSync(path.join(file, f), 'utf8');
  } else {
    own[path.basename(file)] = fs.readFileSync(file, 'utf8');
  }
  const names = Object.keys(own);
  const name = names[0];
  const got = names.length > 1 ? ctx.TsLab.check(own).text : ctx.TsLab.check(name, own[name]).text;

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ts-compare-'));
  for (const n of names) {
    fs.mkdirSync(path.dirname(path.join(dir, n)), { recursive: true });
    fs.writeFileSync(path.join(dir, n), own[n]);
  }
  fs.writeFileSync(path.join(dir, 'node-lite.d.ts'), lite);
  fs.writeFileSync(path.join(dir, 'package.json'), '{ "type": "module" }');
  fs.symlinkSync(path.resolve(tsPkg, '..'), path.join(dir, 'node_modules'));
  const react = names.some((n) => /\.tsx$/.test(n));
  const common = {
    target: 'es2024', moduleDetection: 'force', types: [], strict: true, noUncheckedIndexedAccess: true, noFallthroughCasesInSwitch: true,
    erasableSyntaxOnly: true, verbatimModuleSyntax: true, allowImportingTsExtensions: true, noEmit: true, skipLibCheck: true,
  };
  // .ts は第7部、.tsx は第8部の tsconfig.base.json と同じ（types だけ違う）
  const compilerOptions = react
    ? { ...common, lib: ['es2024', 'DOM', 'DOM.Iterable'], module: 'esnext', moduleResolution: 'bundler', jsx: 'react-jsx' }
    : { ...common, lib: ['es2024'], module: 'nodenext', moduleResolution: 'nodenext' };
  fs.writeFileSync(path.join(dir, 'tsconfig.json'), JSON.stringify({ compilerOptions, files: react ? names : [...names, 'node-lite.d.ts'] }));
  let want;
  try {
    want = execFileSync(process.execPath, [path.join(tsPkg, 'bin/tsc'), '--pretty'], { cwd: dir, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });
  } catch (e) {
    want = e.stdout;
  }
  want = want.replace(/\x1b\[[0-9;]*m/g, '');
  fs.rmSync(dir, { recursive: true });
  const same = want === got;
  if (!same) bad++;
  console.log(`${same ? 'SAME' : 'DIFF'} ${file}`);
  if (!same) {
    const a = want.split('\n'), g = got.split('\n');
    for (let i = 0; i < Math.max(a.length, g.length); i++) if (a[i] !== g[i]) { console.log(`  行 ${i + 1}\n  tsc : ${JSON.stringify(a[i])}\n  page: ${JSON.stringify(g[i])}`); break; }
  }
}
process.exitCode = bad ? 1 : 0;
