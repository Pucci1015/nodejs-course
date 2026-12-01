// html-assets/vendor/typescript.js と ts-libs.js を作る（vendor/README.md の手順）
// typescript.js: TypeScript のコンパイラ（lib/typescript.js を esbuild で小さくしたもの。globalThis.ts に入る）
// ts-libs.js: 型の確かめに要る標準の型定義（lib.es2024.d.ts と、それが読むもの）を globalThis.TS_LIBS に入れる
// 引数にパッケージの名前（例: zod）を渡すと、そのパッケージを import したときに tsc が読む型定義を集めて
// ts-types-<名前>.js（globalThis.TS_FILES['/node_modules/…'] に入れる）も作る
import * as esbuild from 'esbuild';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';

const pkg = JSON.parse(fs.readFileSync('node_modules/typescript/package.json', 'utf8'));
const LIB = 'node_modules/typescript/lib';

const min = await esbuild.transform(fs.readFileSync(path.join(LIB, 'typescript.js'), 'utf8'), {
  minify: true,
  target: 'es2022',
  legalComments: 'none',
});
fs.writeFileSync(
  'typescript.js',
  `/*! TypeScript ${pkg.version} | Apache License 2.0 | Copyright (c) Microsoft Corporation | lib/typescript.js を esbuild で小さくしたもの（html-assets/vendor/README.md） */\n${min.code}`,
);

// lib.es2024.d.ts から /// <reference lib="…" /> をたどって、要るものを全部集める
const libs = {};
const todo = ['es2024'];
while (todo.length) {
  const name = `lib.${todo.pop()}.d.ts`;
  if (libs[name]) continue;
  const src = fs.readFileSync(path.join(LIB, name), 'utf8');
  libs[name] = src;
  for (const m of src.matchAll(/<reference lib="([^"]+)"/g)) todo.push(m[1]);
}
fs.writeFileSync(
  'ts-libs.js',
  `/*! TypeScript ${pkg.version} の lib.es2024.d.ts と、それが読む型定義 | Apache License 2.0 | Copyright (c) Microsoft Corporation */\nglobalThis.TS_LIBS = ${JSON.stringify(libs)};\n`,
);
console.log(`TypeScript ${pkg.version}: ${Object.keys(libs).length} 個の lib`);

for (const name of process.argv.slice(2)) {
  // 本物の tsc に、そのパッケージを import するだけのファイルを確かめさせ、読んだファイルの一覧（--listFilesOnly）をもらう
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ts-types-'));
  fs.writeFileSync(path.join(dir, 'package.json'), '{ "type": "module" }');
  fs.writeFileSync(path.join(dir, 'entry.ts'), `import * as m from '${name}';\nconsole.log(m);\n`);
  fs.writeFileSync(
    path.join(dir, 'tsconfig.json'),
    JSON.stringify({ compilerOptions: { module: 'nodenext', target: 'es2024', lib: ['es2024'], types: [], skipLibCheck: true, noEmit: true }, files: ['entry.ts'] }),
  );
  fs.symlinkSync(path.resolve('node_modules'), path.join(dir, 'node_modules'));
  const list = execFileSync(process.execPath, [path.resolve('node_modules/typescript/bin/tsc'), '--listFilesOnly', '-p', '.'], { cwd: dir, encoding: 'utf8' });
  const files = {};
  for (const f of list.split('\n')) {
    const m = /\/node_modules\/(.*)$/.exec(f.trim());
    if (!m || m[1].startsWith('typescript/lib/')) continue;
    files[`/node_modules/${m[1]}`] = fs.readFileSync(path.join('node_modules', m[1]), 'utf8');
  }
  // パッケージの package.json（exports で型の場所を決めるのに要る）
  for (const p of new Set(Object.keys(files).map((f) => f.split('/').slice(0, f.startsWith('/node_modules/@') ? 4 : 3).join('/')))) {
    files[`${p}/package.json`] = fs.readFileSync(path.join('.', p, 'package.json'), 'utf8');
  }
  fs.rmSync(dir, { recursive: true });
  const ver = JSON.parse(fs.readFileSync(`node_modules/${name}/package.json`, 'utf8')).version;
  fs.writeFileSync(
    `ts-types-${name.replace(/[@/]/g, '-').replace(/^-/, '')}.js`,
    `/*! ${name} ${ver} の型定義（tsc が import のときに読むもの） | ライセンスは ${name} のもの */\nglobalThis.TS_FILES = Object.assign(globalThis.TS_FILES ?? {}, ${JSON.stringify(files)});\n`,
  );
  console.log(`${name} ${ver}: ${Object.keys(files).length} 個のファイル`);
}
