/* 第40章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch40/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1-1": {"label": "2.1節 npx vite", "panes": ["ターミナル"], "steps": [[0, "$", "npx vite"], [0, "w", 250], [0, "o", ""], [0, "o", "  VITE v8.3.5  ready in 122 ms"], [0, "o", ""], [0, "o", "  ➜  Local:   http://localhost:5173/"], [0, "o", "  ➜  Network: use --host to expose"], [0, "o", "  ➜  press h + enter to show help"]]},
  "te-s6-2-1": {"label": "6.2節 npx tsc", "panes": ["ターミナル"], "steps": [[0, "$", "npx tsc"], [0, "w", 250], [0, "o", "src/main.ts:20:25 - error TS2339: Property 'dueDate' does not exist on type 'number'."], [0, "o", "（ほかにも出る）"]]},
  "te-s7-1-1": {"label": "7.1節 npx vite build", "panes": ["ターミナル"], "steps": [[0, "$", "npx vite build"], [0, "w", 250], [0, "o", "vite v8.3.5 building client environment for production..."], [0, "o", "transforming..."], [0, "o", "✓ 102 modules transformed."], [0, "o", "rendering chunks..."], [0, "o", "computing gzip size..."], [0, "o", "dist/index.html                 0.41 kB │ gzip:  0.28 kB"], [0, "o", "dist/assets/stats-DmZMyHnK.js   0.15 kB │ gzip:  0.16 kB"], [0, "o", "dist/assets/index-7z4-uwPW.js  86.76 kB │ gzip: 25.38 kB"], [0, "o", ""], [0, "o", "✓ built in 143ms"]]},
  "te-s7-1-2": {"label": "7.1節 npx vite preview", "panes": ["ターミナル"], "steps": [[0, "$", "npx vite preview"], [0, "w", 250], [0, "o", "  ➜  Local:   http://localhost:4173/"]]},
  "ex-ex1-1": {"label": "問題1 npx vitest run proxy.config.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run proxy.config.test.ts"], [0, "w", 250], [0, "o", "      Tests  3 passed (3)"]]},
  "ex-ex2-1": {"label": "問題2 npx vitest run env.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run env.test.ts"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]},
  "ex-ex3-1": {"label": "問題3 npx vitest run api-url.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run api-url.test.ts"], [0, "w", 250], [0, "o", "      Tests  4 passed (4)"]]},
  "ex-ex5-1": {"label": "問題5 npx vitest run once.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run once.test.ts"], [0, "w", 250], [0, "o", "      Tests  3 passed (3)"]]},
  "ex-ex6-1": {"label": "問題6 npx vitest run h.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run h.test.ts"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]},
  "ex-ex7-1": {"label": "問題7 npx vitest run build-info.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run build-info.test.ts"], [0, "w", 250], [0, "o", "      Tests  4 passed (4)"]]},
  "ex-ex8-1": {"label": "問題8 npx vitest run mount.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run mount.test.ts"], [0, "w", 250], [0, "o", "      Tests  6 passed (6)"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "buildtool", "term": "ビルドツール", "en": "build tool", "match": ["ビルドツール"], "ref": "#s1", "refLabel": "1節", "short": "書いたファイル（.ts・パッケージの import など）を、ブラウザが読める形に変換してまとめる道具。 |"},
  {"id": "vite", "term": "Vite", "match": ["Vite"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "この章で使うビルドツール。開発中は1つずつ変換して配り、公開用には全部をまとめる。", "more": "読み方は「ヴィート」。"},
  {"id": "bundle", "term": "バンドル", "en": "bundle", "match": ["バンドル"], "ref": "#s1", "refLabel": "1節", "short": "たくさんのファイルを、少数のファイルにまとめること。まとめる道具をバンドラと言う。 |"},
  {"id": "rolldown", "term": "Rolldown", "match": ["Rolldown"], "ref": "#s1", "refLabel": "1節", "short": "Vite 8 が vite build で使うバンドラ。Rust で書かれた Rollup の後継。 |"},
  {"id": "hmr", "term": "HMR", "en": "Hot Module Replacement", "match": ["HMR"], "ref": "#s2-2", "refLabel": "2.2節", "short": "保存したファイルだけを、ページを読み直さずに差し替える仕組み。", "more": "state を保ったまま画面が変わる。"},
  {"id": "importmetaenv", "term": "import.meta.env", "match": ["import.meta.env"], "ref": "#s4", "refLabel": "4節", "short": "Vite が .env などから読んだ値。ビルドしたファイルに文字としてそのまま入る。", "more": "VITE_ で始まる名前だけが画面に渡る。秘密の値は書かない。"},
  {"id": "dotenv", "term": ".env", "en": ".env file", "match": [".env"], "ref": "#s4-1", "refLabel": "4.1節", "short": "環境変数を「名前=値」で書いておくファイル。Vite は開発と build で読み分ける。 |"},
  {"id": "proxy", "term": "プロキシ", "en": "proxy", "match": ["プロキシ"], "ref": "#s5", "refLabel": "5節", "short": "受けたリクエストを、別のサーバへ中継するもの。画面から API が同じオリジンに見える。", "more": "開発サーバと vite preview の機能。本番では別に用意する。"},
  {"id": "hash", "term": "ハッシュ", "en": "content hash", "match": ["ハッシュ"], "ref": "#s7-1", "refLabel": "7.1節", "short": "ファイルの中身から作る短い文字。中身が変われば名前も変わる。", "more": "名前が変わるファイルは、ブラウザや CDN に長く覚えさせてよい。"},
  {"id": "dynimport", "term": "import()", "en": "dynamic import", "match": ["import()"], "ref": "#s7-2", "refLabel": "7.2節", "short": "必要になったときにモジュールを読む関数の形。build では別のファイルに分かれる。 |"},
  {"id": "plugin", "term": "プラグイン", "en": "plugin", "match": ["プラグイン"], "ref": "#s8", "refLabel": "8節", "short": "Vite に機能を足す部品。resolveId・load などのフックで、モジュールの探し方や中身を変える。 |"},
  {"id": "virtualmod", "term": "仮想モジュール", "en": "virtual module", "match": ["virtual:"], "ref": "#s8-1", "refLabel": "8.1節", "short": "ファイルが無く、プラグインがその場で中身を作るモジュール。", "more": "名前の前の \\0 は「本物のファイルではない」という印。"}
];

Course.init({ key: 'ch40', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */

})();
