# 第22章の HTML 版の元

`part04-raw-http-server/ch22-cookie-session/html/` を作るときに使う、手で書いたものです。作り直すときは `html-assets/gen/` で `python3 build.py <このフォルダの名前>` を打ちます（このファイルも作り直されます）。

| ファイル | 中身 |
| --- | --- |
| `conf.json` | 章のフォルダの場所（`src`）、使う共通の部品（`scripts`）、埋め込むファイル（`embed`） |
| `glossary.txt` | 用語集（1行に1語） |
| `figs.html`（`figs.tpl.html`） | 本文に差し込む図と実験室。`<!--@ after block: "…" -->` などで場所を決める |
| `lab.tpl.js`（`lab.js`） | 図と実験室の動き。`/*@名前@*/` に、`embed` で決めたファイルの中身が入る |
| `items.md` | `html/README.md` の「足したもの」の箇条書き |
| `*.css` | その章の図だけの見た目（あれば） |
