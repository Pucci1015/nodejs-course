# vendor: HTML 版のページで使う外のライブラリ

教材のコードが使う npm のパッケージを、ブラウザでそのまま動かすために、1つのファイルにまとめたものです。章の `html/index.html` は `../../../html-assets/vendor/zod.js` のように読みます（`hand/<key>/conf.json` の `"scripts": ["vendor/zod.js"]`）。ページの実験室では、模範解答のコードを、教材と同じ版のパッケージで動かします。

| ファイル | 中身 |
| --- | --- |
| `zod.js` | zod 4.6.7（MIT License）。`globalThis.z` に入る。`z.locales` は `ja` と `en` だけ（ほかの言語の文を入れると 2 倍以上の大きさになるため） |
| `build-zod.mjs` | `zod.js` を作るスクリプト（esbuild） |
| `hono.js` | hono 4.13.16（MIT License）。`globalThis.Hono` に `Hono` のクラスが入る |
| `sql-wasm.js` | sql.js 1.16.0（MIT License）。SQLite 3.54.1（Node.js 24 の `node:sqlite` と同じ版）を WebAssembly にしたもの。`dist/sql-wasm-inline.js`（WebAssembly をファイルの中に入れた版。`file://` でも読める）をそのまま置いた。`../node-sqlite.js` が使う |
| `drizzle.js` | drizzle-orm 0.45.4（Apache License 2.0）。`globalThis.Drizzle` に `drizzle-orm` の関数・`pgCore`（`drizzle-orm/pg-core`）・`drizzle`（`drizzle-orm/node-postgres`。データベースにつながない `drizzle.mock()` だけを使う）が入る |
| `entry-drizzle.js`・`build-drizzle.mjs` | `drizzle.js` を作る入り口とスクリプト（esbuild。`pg` はブラウザで動かないので空の入れ物にする） |

## 作り直す

教材のフォルダの外の、空のフォルダで動かします。

```sh
$ npm init -y && npm i --ignore-scripts esbuild@0.25.12 zod@4.6.7 hono@4.13.16 drizzle-orm@0.45.4 sql.js@1.16.0
$ printf "import * as z from 'zod';\nglobalThis.z = z;\n" > entry.js
$ cp （教材のフォルダ）/html-assets/vendor/build-zod.mjs . && node build-zod.mjs
$ printf "import { Hono } from 'hono';\nglobalThis.Hono = Hono;\n" > entry-hono.js
$ npx esbuild entry-hono.js --bundle --format=iife --minify --target=es2022 --legal-comments=none --outfile=hono.js
$ cp （教材のフォルダ）/html-assets/vendor/entry-drizzle.js （教材のフォルダ）/html-assets/vendor/build-drizzle.mjs . && node build-drizzle.mjs
$ cp node_modules/sql.js/dist/sql-wasm-inline.js sql-wasm.js
```

できたファイルの先頭に、版とライセンスの1行を足して、ここに置きます。版を上げたときは、使っている章を作り直して、実験室の結果が Node.js と同じになることを確かめ直します。
