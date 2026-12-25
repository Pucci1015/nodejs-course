# gen: HTML 版を作るスクリプト

章の Markdown（`README.md`）・`samples/`・`exercises/`・`solutions/` から、章の `html/`（`index.html`・`chNN.js`・`chNN.css`・`README.md`）を作るスクリプトと、手で書いた図・実験室・用語集の置き場所です。HTML 版の決まり（タブ、用語集、図、確かめ方）は、教材のルートの `CLAUDE.md`（2節「HTML 版」）と `html-assets/README.md` にあります。

Python 3（標準の部品だけ）と、確かめるときだけ Node.js と Playwright（Chromium）を使います。

## 作り直す

このフォルダで打ちます。

```sh
$ python3 build.py ch17            # 第17章だけ（hand/ch17 の conf.json の src が章のフォルダ）
$ python3 build.py ch17 ch18 bbs   # いくつか
$ python3 build.py --part 4        # 第4部の章と成果物を全部
$ python3 build.py --all           # hand/ にあるものを全部
```

Markdown・コード・`hand/` のどれかを直したら、その章を作り直します。HTML を手で直さないでください（次に作り直したときに消えます）。

`build.py` は、最後に `search.py` を呼んで、教材全体を探す索引 `html-assets/search-index.js` も作り直します（全部の章の `html/index.html` と、手で書いた第5章も読む。`--no-index` で飛ばせる。`python3 search.py` だけでも作れる）。

## 新しい章を足す

1. `hand/<key>/` を作る（`key` は `ch23` のような章の番号。成果物は `taskapi5` のような短い名前）。
2. 次のファイルを書く。

| ファイル | 中身 |
| --- | --- |
| `conf.json` | `{"key": "ch23", "src": "part05-express/ch23-express-intro", "name": "第23章"}`。ブラウザの中で JavaScript を動かす部品（`.runner`・`.repl-lab`）を使うなら `"scripts": ["js-lab.js"]`。zod や Hono を使うコードを動かすなら `"vendor/zod.js"`・`"vendor/hono.js"` も足す（`../vendor/README.md`）。解答のコードをページに入れるなら `"embed"`（下） |
| `glossary.txt` | 用語集。1行に1語で `id \| 用語 \| 英語 \| 探す文字;探す文字 \| 節 \| 短い説明 \| 補足`。節は `s2-1`（2.1節）か `s3`（3節）か `#exercises=練習問題`。番号の無い節（成果物の見出しなど）は、上から数えた id で `x1=見出しの文字` と書く（`=` の後ろは表示する名前）。その章の主題の用語は id の前に `!`（本文に点線を付けない） |
| `figs.html` | 本文・練習問題に差し込む図と実験室。`<!--@ after block: "本文の文字" -->`・`<!--@ before heading: s8 -->`・`<!--@ after in=exercises block: "…" -->` の後に HTML を書く。条件は、Markdown のブロックの元の文字に含まれる文字か、見出しの id |
| `lab.tpl.js` | 図と実験室の動き。`$`・`$$`・`esc` が使える。`/*@名前@*/` の所に `embed` のファイルが入る。**`lab.js` は `lab.tpl.js` から作られるもので、`.gitignore` で無視される**ので、手で書くのは必ず `lab.tpl.js`（`embed` を使わなくても） |
| `runners.txt` | 「▶ 動かす」だけの章は、`figs.tpl.html` と `conf.json` を手で書かずに、`python3 mkrunners.py <key>` で作れる（書き方は `mkrunners.py` の先頭）。1行に1つの runner。`@samples/app/src \| 見出し \| 題 \| 説明 \| a.ts B.tsx main.tsx` と書くと、いくつものファイルをタブで切り替える runner になる（最後が入り口。`.tsx` があれば画面も出す） |
| `figs.tpl.html` | `figs.html` と同じ形で、`/*@名前@*/` の所に `embed` のファイルが入るもの（runner の `<textarea>` の中身など） |
| `items.md` | `html/README.md` の「足したもの」の箇条書き |
| 1つずつ進める図 | `.fig.stepper` の中に `.lanes > .lane > .lane-h` と `span.ev[data-s="1"]`（`c`・`s`・`p`・`good`・`bad` の色）、`.caption`、`ol.caps[hidden] > li`（手順ごとの説明）を書くと、`course.js` が「前へ・次へ」を付ける。ページの中で動かせない仕組み（データベース・ネットワーク・CI）はこれで見せる |
| `<key>.css` | その章の図だけの見た目（要るときだけ）。共通の部品（`.wire`・`.lab-log`・`.lanes`・`.ev`・`.lab-grid`・`.kv` など）は `../course.css` にある |

3. `python3 build.py <key>` で作り、下の「確かめる」をすべて通す。

`conf.json` のほかの項目:

| 項目 | 意味 |
| --- | --- |
| `embed` | `{"SOL": {"file": ["@/solutions/a.mjs", "@/../ch17-minimal-server/solutions/app.mjs"], "strip_export": true, "strip_import": true}}`。`@/` は章のフォルダから、それ以外は `hand/<key>/` から数える。解答のコードをそのままページに入れて動かすときに使う（書き写さないので、Node.js と同じ結果になる）。`"escape_html": true` は、▶ 動かす の `<textarea>` の中に入れるとき（`<` と `&` を文字参照にする） |
| `flatten` | `embed` の中で `true` にすると、`./` の import をたどって1つのファイルにまとめる（同じ名前を2つのファイルで使うと壊れるので、ふだんは使わず、いくつものファイルの runner にする） |
| `labels`・`project_pre`・`what`・`work` | 成果物のページのタブの名前、完成例のタブの最初の文、`html/README.md` の「何を作るか」「どこで作るか」 |
| `show_dirs` | ふだんは見せないフォルダ（`node_modules` など）を、サンプルのタブに出す |
| `sample_dirs` | `[["solutions/app", "見出し"], …]`。サンプルのタブに、ふつうは出さないフォルダ（または1つのファイル）を足す。本文から `solutions/app/…` へのリンクがあるときに使う（第13部）。成果物のページでも使える（第2部の成果物は、直下の `investigate.sh` などを足した） |
| `solution_readme` | 成果物の完成例のタブに使う Markdown（既定は `solutions/README.md`）。`solutions/` の無い成果物で、見本のファイルを使うときに（第2部の `example-report.md`） |
| `readme_hand` | `true` なら `hand/<key>/README.md` をそのまま `html/README.md` にする（第3部） |

## gen.py がすること

- 本文: 節の見出しに id（`s2`・`s2-1`）を付け、目次を作る。「`### N.M 手を動かす: …`」「`## N. 手を動かす: …`」の見出しと「`**手を動かす**: …`」の段落には、「手を動かす」の印と「やった」のチェックボックスを付ける（見出しの印の名前は節の id、段落は `try-` の付く id。同じ節の段落は `-t2` から数える）。`$` で始まるコマンドと出力のブロックは「ターミナル」の再生（▶ 動かす）にし、中身を `chNN.js` の `AUTO_SIMS` に入れる。`式 // → 結果` の並びは「予想してから押す」の表にする
- 練習問題: 問題ごとに区切り、`solutions/README.md` の同じ番号の解答と、表に書かれた解答のファイルを `<details>` で問題の下に入れる。解答のファイルの表は「`| 2 | [a.mjs](a.mjs) |`」（番号が先）と「`| [a.mjs](a.mjs) | 2・3 |`」（ファイルが先。第2部）の両方を読む
- サンプル: `samples/`・`exercises/` のファイルを全部（成果物は `solutions/`）。`node_modules`・`dist` などは出さない。画像は `<img>`
- コードの色付けは、拡張子と Markdown のコードブロックの言語で決める（`.mjs`・`.ts`・`.tsx` は JavaScript の色、`.sql` は SQL、ほかはシェルの形）

## 確かめる（check/）

```sh
$ node check/pages.js ../../part04-raw-http-server/*/html/index.html   # 390px と 1280px で全部のタブ。エラー・はみ出し・切れたページ内リンク
$ node check/click.js <index.html> 出力の頭 "#res-lab" 390 '[data-seq="41"]'   # ボタンを押してから、図だけを撮る
$ node check/runners.js ../../part05-express/*/html/index.html   # ▶ 動かす を全部押して、出力と例外を見る
$ node check/run-compare.js ../../part06-database/ch31-*/samples/x.mjs   # サンプルを Node.js とページで動かして比べる
$ node check/ts-compare.js （typescript のフォルダ） ../../part07-typescript/ch35-*/samples/*.ts   # 「tsc で確かめる」を本物の tsc と比べる
$ python3 check/glossary-hits.py ch39 ch40   # 用語集の「探す文字」が、章の中に本当にあるか
```

実験室の結果は、本物の Node.js の結果と同じでなければなりません（`CLAUDE.md`）。解答のコードを `embed` で入れたものは同じコードなので、そのまま使えます。Node.js の動きを書き写した模型（第17章の `res-model.js` など）は、たくさんの入力で Node.js の本当の結果と比べ、比べた数を `items.md` と図の説明に書きます。比べられないものは「模型」と書きます。

## そのほかのファイル

| ファイル | 中身 |
| --- | --- |
| `md.py` | 小さな Markdown の読み手（表・リスト・引用・コードブロック） |
| `search.py` | 前の章・次の章の一覧 `html-assets/course-pages.js` と、教材全体を探す索引 `html-assets/search-index.js` を、できあがった HTML から作る（`build.py` が最後に呼ぶ） |
| `readme_tpl.md`・`readme_project_tpl.md` | 章と成果物の `html/README.md` のひな形 |
| `mkrunners.py` | `hand/<key>/runners.txt` から `figs.tpl.html` と `conf.json`（`scripts`・`embed`）を作る |
| `terms.py` | 用語の下調べ。`python3 terms.py <章のフォルダ> --all` で、節の一覧と、用語らしい語（カタカナ・略語）が最初に出る所を出す（これまでの章の用語集にある語は出さない）。説明なしで出てくる語を探して、Markdown を直すのに使う |
| `hand/` | 章ごとの手で書いたもの（上の表） |
| `shared/` | いくつかの章で使う、手で書いたもの。`crypto-lite.js` は、ブラウザに無い `Buffer`・`node:crypto` の一部（`createHash`・`createHmac` の sha256、`timingSafeEqual`、`randomBytes`）の写しで、「▶ 動かす」の prelude に `embed` で入れる（第52・54章。sha256 と HMAC は 300 通りの入力で Node.js と同じ結果になることを確かめた）。`fake-http.js` は、`node:http` のサーバのコードをそのままページの中で動かす偽物（`FakeHttp.load(コード, { 名前: 値 })` の `request({ method, url, headers, body })` が Promise で `{ status, reason, headers, body, logs }` を返す。第7・10章） |
| `check/` | Playwright で確かめるスクリプト |
