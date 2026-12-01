# check: HTML 版を確かめるスクリプト

Playwright（Chromium）で、作った `index.html` を開いて確かめます。使い方は `../README.md` の「確かめる」。

| ファイル | 使い方 |
| --- | --- |
| `pages.js` | `node pages.js <index.html> ...`。390px と 1280px で全部のタブを開き、コンソールのエラー・横のはみ出し（はみ出している要素）・行き先の無いページ内リンクを表示する |
| `click.js` | `node click.js <index.html> 出力の頭 写す要素 [幅] [押す要素 ...]`。ボタンを押してから、図だけを撮る |
| `shot.js` | `node shot.js <index.html> 出力の頭 [hash] [幅] [高さ]`。ページを撮り、エラーとはみ出しを表示する |
| `wide.js` | `node wide.js <index.html> 390 exercises`。はみ出す量と、はみ出している要素 |
| `runners.js` | `node runners.js <index.html> ...`。`.runner`（▶ 動かす）を全部押して出力を表示し、受け取られなかった例外が出たら終了コード 1 |
| `sqlite-compare.js` | `node sqlite-compare.js <サンプル.mjs> ...`。`node:sqlite` を使うサンプルを、Node.js とページ（`node-sqlite.js`）の両方で動かし、出力が同じか（SAME・DIFF）を表示する |
| `repltest.js` | 標準入力の式を `JsLab.runInput` で動かす（REPL の出力を Node.js と比べる） |
