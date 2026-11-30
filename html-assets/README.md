# html-assets: HTML 版の共通の部品

章の HTML 版（各章の `html/index.html`）が読み込む、共通の見た目（`course.css`）と動き（`course.js`）です。どの章でも同じものを使うので、直すと全部の章が変わります。

| ファイル | 中身 |
| --- | --- |
| `course.css` | 色（ライト・ダーク）、上の帯とタブ、目次、表・囲み・コード・ターミナル・図・練習問題・解答の見た目、「並べて見る」、用語の点線と説明 |
| `course.js` | コードの色付けとコピー、ターミナルの再生、ステップで進む図、用語の説明と用語集、「やった」「できた」の印、タブ・目次・「並べて見る」 |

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

- `key` は、印（やった・できた）を保存する名前に使います（`nodejs-course-chNN-done`）。
- `sims` は `{ 名前: { label, panes, steps } }`。`<div class="sim" data-sim="名前">` に再生できるターミナルを作ります。`steps` の書き方は `course.js` の `setupSim` の上のコメント。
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
| `.fig.stepper`（`.steps`・`.caption`・`ol.caps[hidden]`、`data-s`・`data-only`） | ステップで進む図 |

## 並べて見る

幅が 1000px 以上の画面では、タブの右に「本文と並べて見る」のボタンが出ます。押すと、左に本文、右に練習問題（サンプル・用語集にも切り替えられる）を並べ、それぞれ別にスクロールできます。練習問題の「本文 4.3」のリンクを押すと、左の本文がその節に移ります。狭い画面では、`index.html#text` と `index.html#exercises` を別のウィンドウで開いて並べます。

## 直すとき

- 共通の部品を直したら、HTML 版のあるすべての章を開いて確かめます（コンソールにエラーが無いこと、スマートフォンの幅で横にはみ出さないこと）。
- 章だけの図の見た目と動きは、ここではなく章の `chNN.css`・`chNN.js` に書きます。
