// html-assets/vendor/typescript.js と ts-libs.js を作る（vendor/README.md の手順）
// typescript.js: TypeScript のコンパイラ（lib/typescript.js を esbuild で小さくしたもの。globalThis.ts に入る）
// ts-libs.js: 型の確かめに要る標準の型定義（lib.es2024.d.ts と、それが読むもの）を globalThis.TS_LIBS に入れる
// ts-libs-dom.js: DOM の型定義（第8部から）
// 引数にパッケージの名前（例: zod、または react react-dom/client react/jsx-runtime）を渡すと、それを import したときに
// tsc が読む型定義を集めて ts-types-<最初の名前>.js（globalThis.TS_FILES['/node_modules/…'] に入れる）も作る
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

// ts-libs-dom.js: 画面の章（第8部から）で使う DOM の型定義（lib.dom.d.ts など）。TS_LIBS に足す
const dom = {};
for (const name of ['dom', 'dom.iterable', 'dom.asynciterable']) dom[`lib.${name}.d.ts`] = fs.readFileSync(path.join(LIB, `lib.${name}.d.ts`), 'utf8');
fs.writeFileSync(
  'ts-libs-dom.js',
  `/*! TypeScript ${pkg.version} の lib.dom.d.ts・lib.dom.iterable.d.ts・lib.dom.asynciterable.d.ts | Apache License 2.0 | Copyright (c) Microsoft Corporation */\nglobalThis.TS_LIBS = Object.assign(globalThis.TS_LIBS ?? {}, ${JSON.stringify(dom)});\n`,
);

// 引数のパッケージ（いくつでも）を import したときに tsc が読む型定義を、1つのファイル ts-types-<最初の名前>.js にまとめる
const names = process.argv.slice(2);
if (names.length) {
  // 本物の tsc に、そのパッケージを import するだけのファイルを確かめさせ、読んだファイルの一覧（--listFilesOnly）をもらう
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ts-types-'));
  // React のときだけ .tsx と jsx にする（ほかのパッケージに @types/react が混ざらないように）
  const isReact = names.some((n) => n.startsWith('react'));
  const entry = isReact ? 'entry.tsx' : 'entry.ts';
  fs.writeFileSync(path.join(dir, 'package.json'), '{ "type": "module" }');
  fs.writeFileSync(path.join(dir, entry), names.map((n, i) => `import * as m${i} from '${n}';\nconsole.log(m${i});\n`).join(''));
  fs.writeFileSync(
    path.join(dir, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        module: 'esnext', moduleResolution: 'bundler', target: 'es2024', lib: isReact ? ['es2024', 'DOM', 'DOM.Iterable'] : ['es2024'],
        ...(isReact ? { jsx: 'react-jsx' } : {}), types: [], skipLibCheck: true, noEmit: true,
      },
      files: [entry],
    }),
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
  const vers = [...new Set(Object.keys(files).filter((f) => f.endsWith('/package.json')).map((f) => { const j = JSON.parse(files[f]); return `${j.name} ${j.version}`; }))];
  const out = `ts-types-${names[0].replace(/^@/, '').replace(/[@/]/g, '-')}.js`;
  fs.writeFileSync(
    out,
    `/*! ${vers.join('・')} の型定義（tsc が ${names.join('・')} の import のときに読むもの） | ライセンスはそれぞれのパッケージのもの */\nglobalThis.TS_FILES = Object.assign(globalThis.TS_FILES ?? {}, ${JSON.stringify(files)});\n`,
  );
  console.log(`${out}: ${Object.keys(files).length} 個のファイル（${vers.join('、')}）`);
}
