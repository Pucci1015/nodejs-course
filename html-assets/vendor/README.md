# vendor: HTML 版のページで使う外のライブラリ

教材のコードが使う npm のパッケージを、ブラウザでそのまま動かすために、1つのファイルにまとめたものです。章の `html/index.html` は `../../../html-assets/vendor/zod.js` のように読みます（`hand/<key>/conf.json` の `"scripts": ["vendor/zod.js"]`）。ページの実験室では、模範解答のコードを、教材と同じ版のパッケージで動かします。

| ファイル | 中身 |
| --- | --- |
| `zod.js` | zod 4.6.7（MIT License）。`globalThis.z` に入る。`z.locales` は `ja` と `en` だけ（ほかの言語の文を入れると 2 倍以上の大きさになるため） |
| `build-zod.mjs` | `zod.js` を作るスクリプト（esbuild） |
| `hono.js` | hono 4.13.16（MIT License）。`globalThis.Hono` に `Hono` のクラスが入る |
| `sql-wasm.js` | sql.js 1.16.0（MIT License）。SQLite 3.54.1（Node.js 24 の `node:sqlite` と同じ版）を WebAssembly にしたもの。`dist/sql-wasm-inline.js`（WebAssembly をファイルの中に入れた版。`file://` でも読める）をそのまま置いた。`../node-sqlite.js` が使う |
| `drizzle.js` | drizzle-orm 0.45.4（Apache License 2.0）。`globalThis.Drizzle` に `drizzle-orm` の関数・`pgCore`（`drizzle-orm/pg-core`）・`drizzle`（`drizzle-orm/node-postgres`。データベースにつながない `drizzle.mock()` だけを使う）が入る |
| `typescript.js` | TypeScript 6.0.3（Apache License 2.0）のコンパイラ。`lib/typescript.js` を esbuild で小さくしたもの。`globalThis.ts` に入る。`../ts-lab.js` が使う |
| `ts-libs.js` | TypeScript 6.0.3 の `lib.es2024.d.ts` と、それが読む型定義（69 個）。`globalThis.TS_LIBS` に入る |
| `ts-libs-dom.js` | TypeScript 6.0.3 の `lib.dom.d.ts`・`lib.dom.iterable.d.ts`・`lib.dom.asynciterable.d.ts`。`TS_LIBS` に足す（第8部の `.tsx` を確かめるとき） |
| `ts-types-zod.js` | zod 4.6.7 の型定義（`import … from 'zod'` のときに tsc が読むもの）。`globalThis.TS_FILES` に入る |
| `ts-types-react.js` | @types/react・@types/react-dom 19.3.0 と csstype の型定義（`react`・`react-dom/client`・`react/jsx-runtime`・`react-dom/server` の import のときに tsc が読むもの） |
| `react.js` | React 19.3.1・ReactDOM 19.3.1 の開発用（MIT License。開発用なので、StrictMode の2回の描画や警告が `npm run dev` と同じに出る）。`globalThis.React`・`ReactDOM`・`ReactDOMClient`（`react-dom/client`）・`ReactDOMServer`（`react-dom/server.browser`）に入る |
| `entry-react.js` | `react.js` を作る入り口（esbuild。`NODE_ENV` を `development` にしてまとめる） |
| `build-ts.mjs` | `typescript.js`・`ts-libs.js` を作り、引数のパッケージの `ts-types-<名前>.js` も作るスクリプト（`node build-ts.mjs zod`） |
| `entry-drizzle.js`・`build-drizzle.mjs` | `drizzle.js` を作る入り口とスクリプト（esbuild。`pg` はブラウザで動かないので空の入れ物にする） |

## 作り直す

教材のフォルダの外の、空のフォルダで動かします。

```sh
$ npm init -y && npm i --ignore-scripts esbuild@0.25.12 zod@4.6.7 hono@4.13.16 drizzle-orm@0.45.4 sql.js@1.16.0 typescript@6.0.3 react@19.3.1 react-dom@19.3.1 @types/react@19.3.0 @types/react-dom@19.3.0
$ printf "import * as z from 'zod';\nglobalThis.z = z;\n" > entry.js
$ cp （教材のフォルダ）/html-assets/vendor/build-zod.mjs . && node build-zod.mjs
$ printf "import { Hono } from 'hono';\nglobalThis.Hono = Hono;\n" > entry-hono.js
$ npx esbuild entry-hono.js --bundle --format=iife --minify --target=es2022 --legal-comments=none --outfile=hono.js
$ cp （教材のフォルダ）/html-assets/vendor/entry-drizzle.js （教材のフォルダ）/html-assets/vendor/build-drizzle.mjs . && node build-drizzle.mjs
$ cp node_modules/sql.js/dist/sql-wasm-inline.js sql-wasm.js
$ cp （教材のフォルダ）/html-assets/vendor/build-ts.mjs . && node build-ts.mjs zod
$ node build-ts.mjs react react-dom/client react/jsx-runtime react-dom/server   # ts-types-react.js
$ cp （教材のフォルダ）/html-assets/vendor/entry-react.js .
$ npx esbuild entry-react.js --bundle --format=iife --minify --target=es2022 --legal-comments=none --define:process.env.NODE_ENV='"development"' --outfile=react.js
```

できたファイルの先頭に、版とライセンスの1行を足して、ここに置きます。版を上げたときは、使っている章を作り直して、実験室の結果が Node.js と同じになることを確かめ直します。
