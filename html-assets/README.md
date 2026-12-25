# html-assets: HTML 版の共通の部品

章の HTML 版（各章の `html/index.html`）が読み込む、共通の見た目（`course.css`）と動き（`course.js`）です。どの章でも同じものを使うので、直すと全部の章が変わります。

| ファイル | 中身 |
| --- | --- |
| `course.css` | 色（ライト・ダーク）、上の帯とタブ、目次、表・囲み・コード・ターミナル・図・練習問題・解答の見た目、「並べて見る」、用語の点線と説明 |
| `course.js` | コードの色付けとコピー、ターミナルの再生、ステップで進む図、「手を動かす」の囲み、予想してから結果を出す表、用語の説明と用語集、「やった」「できた」の印、タブ・目次・「並べて見る」、教材全体を探す（下の「教材全体を探す」） |
| `course-pages.js` | 全部のページを読む順に並べた一覧（`gen/search.py` が作る）。上の帯の「← 前の章」「次の章 →」と、本文の最後の「前・次」のリンクに使う |
| `search-index.js` | 教材全体を探すための索引（全部の章の見出しと文・練習問題の問題文・用語集）。`gen/search.py` が作るので手で直さない。約 5MB あるので、章のページでは初めて探すときに読む |
| `js-lab.js` | JavaScript をブラウザの中で動かす部品（第3部から）。Node.js と同じ形の表示（`inspect`・`console.table`）、ブラウザの中の REPL、コードを書き換えて動かす「▶ 動かす」 |
| `ts-lab.js` | TypeScript をページの中で動かす部品（第7部から）。`.ts` の「▶ 動かす」は Node.js の型の除去と同じく型を消してから動かし（enum などは Node.js と同じ SyntaxError）、「tsc で確かめる」は第7部の `tsconfig.base.json` と同じ設定で `npx tsc` と同じ形のエラーを出す。`.tsx` は第8部の設定（DOM の型・`react-jsx`・bundler）で確かめ、JSX は `React.createElement` にして動かす。`vendor/typescript.js`・`vendor/ts-libs.js`（と、使うパッケージの `vendor/ts-types-*.js`）の後、`js-lab.js` の前に読む |
| `node-sqlite.js` | `node:sqlite` の `DatabaseSync` をブラウザで動かす写し（第29〜31章）。中身は `vendor/sql-wasm.js`。コードの中で `const { DatabaseSync } = await NodeSqlite.load();` |
| `vendor/` | 教材が使う npm のパッケージ（zod・hono・drizzle-orm・sql.js・TypeScript・React）を、ブラウザで動く1つのファイルにしたもの（`vendor/README.md`） |
| `gen/` | 章の Markdown から HTML 版を作るスクリプトと、手で書いた図・実験室・用語集（`gen/README.md`） |

## 章の側に置くもの

```
partNN-xxx/chNN-xxx/html/
├── README.md
├── index.html   ← 本文・練習問題と解答・サンプルの中身（HTML）
├── chNN.css     ← その章の図だけの見た目（無くてもよい）
└── chNN.js      ← 再生するターミナルの中身（SIMS）、用語集（GLOSSARY）、その章の図の動き
```

`index.html` は、次の順に読み込みます。Finder でダブルクリックして開けるように（`file://`）、ES Modules ではなく普通の `<script>` にしています。

```html
<link rel="stylesheet" href="../../../html-assets/course.css">
<link rel="stylesheet" href="chNN.css">
…
<script src="../../../html-assets/course.js"></script>
<script src="chNN.js"></script>
```

`chNN.js` の中で、次のように呼びます。

```js
Course.init({ key: 'chNN', sims: SIMS, glossary: GLOSSARY });
```

`js-lab.js` を使う章は、`course.js` の後に `<script src="../../../html-assets/js-lab.js"></script>` を足し、`Course.init` の後に `JsLab.setup()` を呼びます。

- `key` は、印（やった・できた）を保存する名前に使います（`nodejs-course-chNN-done`）。
- `sims` は `{ 名前: { label, panes, steps } }`。`<div class="sim" data-sim="名前">` に再生できるターミナルを作ります。`steps` の書き方は `course.js` の `setupSim` の上のコメント。
- `labels` は、タブの名前を変えるとき（成果物など）に `{ exercises: ['長い名前', '短い名前'], samples: [...] }` で渡します。短い名前は狭い画面で使います。
- `glossary` は `[{ id, term, en, match, short, more, ref, refLabel, mark }]`。本文に出てくる順に並べます。`match` の文字が本文・問題・サンプルに出てくる所に点線を付け、触れると `short`（1文）と `more`（補足）を出します。点線は「節（h2）・問題・解答・サンプルごとに最初の1回」だけです。その章の主題で見出しにもなっている用語は `mark: false` にして、用語集にだけ載せます。「用語集」のタブは自動で足されます。

## index.html の決まった形

`course.js` は、次の名前の要素を探して動きます（見本は第5章の `html/index.html`）。

| 要素 | 役目 |
| --- | --- |
| `header.top` の中の `#prog-bar`・`#prog-text`・`nav.tabs`（`<a href="#text" data-tab="text">` など） | 進み具合とタブ |
| `.wrap > .toc-col` の中の `#toc-toggle`・`nav#toc > ol#toc-list` | 目次（中身は自動で作る） |
| `main > section.view#view-名前[data-view=名前]` | `text`（本文）・`exercises`（練習問題と解答）・`samples`（サンプル） |
| 本文の `h2[id][data-toc]`・`h3[id]` | 目次の項目。節の id は `s4`・`s4-3` の形（練習問題の「本文 4.3」がリンクになる） |
| 練習問題の `.ex[id]` の中の `h3[data-toc]`・`.meta`（「本文 4.2, 4.3 ／ …」）・`details.ans` | 問題のカード、関係する本文の節へのリンク、隠した解答 |
| `input[data-done="id"]` | 「やった」「できた」の印 |
| `pre.code.js`・`pre.code.sh`・`pre.code.sh-file`（`data-cap` で見出し） | 色付けとコピーのボタン |
| `.fig.stepper`（`.steps`・`.caption`・`ol.caps[hidden]`、`data-s`・`data-only`） | ステップで進む図。`data-only="0 2"` のように 0 を入れると、「全体」のときも見える |
| `.try`（`<span class="hands">手を動かす</span>` と `input[data-done]`） | 本文の「手を動かす」の囲みと、「やった」の印 |
| `.predict` の表（`button.reveal` の隣に `code.answer[hidden]`、表ごとに `button.reveal-all`） | 式と結果の表。結果を隠しておき、予想してから出す |
| `.btn[aria-pressed]`・`.chip[aria-pressed]` | 選んでいるボタン（黒くなる） |
| `.verdict` | 実験室の結果。空のあいだは見えない |

## js-lab.js: JavaScript をページの中で動かす

ブラウザの JavaScript エンジンで本当に動かします。Chrome・Edge は Node.js と同じ V8 なので、エラーの文も同じになります（Safari では言い回しが違います）。表示は Node.js の `util.inspect` の決まり（breakLength 80、compact 3、depth 2、長い配列の段組み、`[Object: null prototype]`、`[Function: f]`、`Map`・`Set` など）をまねています。新しく使うときは、Node.js の本当の出力と比べて確かめてください。

| 部品 | 書き方 | 動き |
| --- | --- | --- |
| REPL | `<div class="repl-lab" data-presets="1行目の式\n2行目の式"></div>` | 入力欄と出力を作る。`data-presets` の式は、押すと打てるボタンになる。式は一番外で（間接の `eval`）動かし、先頭の `const`・`let` は `var` にして、次の行でも使えるようにする。前もって使える値を置くときは、章の JS で `(0, eval)('var tasks = …')` か `globalThis.名前 = …` |
| ▶ 動かす | `<div class="runner" data-name="x.mjs"><textarea>コード</textarea></div>` | 「▶ 動かす」「元に戻す」と出力を作る。コードは `'use strict'` の async 関数として動かし、`console.log` などを左に経過時間を付けて出す。受け取られなかった例外・unhandled rejection も表示する |
| 前に足すコード | `.runner` の中に `<script type="text/plain" class="prelude">…</script>` | コードの前に足して動かす（表示しない）。ブラウザに無いもの（`setImmediate`、小さな `EventEmitter` など）を用意する。中身は HTML としてエスケープしない |
| `import` の行 | コードの中の `import { … } from 'node:…';` | ブラウザでは書けないので、動かす前に外す。使うものは前に足すコードで用意する |
| パッケージの import | `.runner` に `data-libs="zod"` か `data-libs="react=React react-dom/client=ReactDOMClient"` | 名前だけなら、その import の行を外す（`vendor/` で先に読んだものを使う）。`名前=グローバル` なら、`import { useState } from 'react'` を `const { useState } = React;` に変える |
| いくつものファイル | `.runner` の中に `<textarea data-file="src/App.tsx">` を並べる | ファイルのタブを作り、最後の（か `data-entry` の）ファイルから動かす。`./` の import と export は、ページの中でつなぐ。「tsc で確かめる」は全部のファイルをまとめて確かめる |
| 画面 | `.runner` に `data-dom`（と、あれば中に `<template class="dom">` の HTML） | 出力の上に画面の場所を作る。コードの中の `document.getElementById('root')` はその場所を返す。もう一度動かすと、前の React の画面は `unmount` してから作り直す。`data-cmd` は出力の1行目に出すコマンド |
| 関数 | `JsLab.inspect(値)`・`JsLab.logFormat([引数...])` | 章の実験室で、値を Node.js と同じ形で表示する |

## 並べて見る

幅が 1000px 以上の画面では、タブの右に「本文と並べて見る」のボタンが出ます。押すと、左に本文、右に練習問題（サンプル・用語集にも切り替えられる）を並べ、それぞれ別にスクロールできます。練習問題の「本文 4.3」のリンクを押すと、左の本文がその節に移ります。狭い画面では、`index.html#text` と `index.html#exercises` を別のウィンドウで開いて並べます。

## 前の章・次の章

上の帯の右に「← 第16章」「第18章 →」のボタン、本文（と練習問題）の最後に「← 前: …」「教材の目次」「次: … →」のリンクが出ます（学習者の依頼、2026-12-25）。読む順は `course-pages.js`（第1部の第1章 → … → 各部の成果物 → 次の部）。Markdown の「前・次」のリンクは部の `README.md` を指すことがあるので、HTML 版ではこの一覧から作り直します。

## 教材全体を探す

前の章で学んだこと（例: 第17章で出てきた「リダイレクト」を、どの章で習ったか）をすぐ見返せるようにするもの（学習者の依頼、2026-12-25）。

- 章のページの上の帯の右に「教材全体を探す」のボタンが出ます（キーボードなら `/`）。教材の入り口（ルートの `index.html`）にも、同じ欄と全部の章へのリンクがあります。帯の左上の「教材の目次」が入り口へのリンクです。
- 探す所: 本文の見出しと文（コードも含む）、練習問題の問題文（解答は見出しだけ）、各章の用語集。空白で区切ると、全部を含む節だけが出ます。用語集の語・英語・探す文字のどれかと同じ語は、ほかの書き方にも広げて探します（`redirect` で「リダイレクト」も）。
- 上に「用語（説明している節）」、下に節の一覧（よく合う順か章の順）。範囲は「教材全体」「この章まで」「この章だけ」。結果を選ぶと、その節へ移り、探した語に印（`mark.find-hl`）が付きます。別のページへ移るときは、探した語を `localStorage` の `nodejs-course-find-hl` に置き、移った先で印を付けます（60秒で消える）。
- 用語の説明（点線の語に触れると出るもの）にも「ほかの章でも探す」があります。
- 索引は `html-assets/gen/` の `python3 build.py`（最後に `search.py` を呼ぶ）か `python3 search.py` で作り直します。Markdown を直して章を作り直したら、索引も作り直します。

## 直すとき

- 共通の部品を直したら、HTML 版のあるすべての章を開いて確かめます（コンソールにエラーが無いこと、スマートフォンの幅で横にはみ出さないこと）。
- 章だけの図の見た目と動きは、ここではなく章の `chNN.css`・`chNN.js` に書きます。
- 実験室で、模範解答や Node.js の仕組み（`path`、`parseArgs` など）をページの中で動かすときは、Node.js の本当の結果と、たくさんの入力で比べて確かめます。比べられない「模型」は、図の説明に「模型」と書きます。
