# 第21章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part04/ch21-html-templates/exercises/` で行います。最初に `cd exercises` で移動してください（`cd ~/dev/part04/ch21-html-templates/exercises` と打っても構いません）。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 | ポート |
| --- | --- | --- | --- | --- | --- |
| 1 | 基本 | 5つの文字をエスケープする、改行を `<br>` にする | [escape-html.mjs](escape-html.mjs)、[escape-html.test.mjs](escape-html.test.mjs) | 3 | — |
| 2 | 基本 | コメントの一覧を `html` タグで作る | [comment-list.mjs](comment-list.mjs)、[comment-list.test.mjs](comment-list.test.mjs) | 4, 5 | — |
| 3 | 基本 | 選ぶ欄（`<select>`）を `html` タグで作る | [select-box.mjs](select-box.mjs)、[select-box.test.mjs](select-box.test.mjs) | 3, 4 | — |
| 4 | 基本 | `html` タグとエスケープの結果を予想する（調べる問題） | [predict-html.mjs](predict-html.mjs) | 3, 4 | — |
| 5 | 応用 | 属性・URL・`<script>` の中・クエリ文字列に値を入れる道具 | [html-helpers.mjs](html-helpers.mjs)、[html-helpers.test.mjs](html-helpers.test.mjs) | 3, 7 | — |
| 6 | 応用 | 一覧のページを部品の関数で組み立てる（ページ分けつき） | [views.mjs](views.mjs)、[views.test.mjs](views.test.mjs) | 4, 5 | — |
| 7 | 発展 | 小さなテンプレートエンジンを作る | [template.mjs](template.mjs)、[template.test.mjs](template.test.mjs) | 6 | — |
| 8 | 発展 | 読書メモのサイトの表示のバグを直す | [buggy-views.mjs](buggy-views.mjs)、[notes-data.mjs](notes-data.mjs)、[check-views.sh](check-views.sh) | 2〜7 | 9215 |

**発展**（7・8）は、少し長めの問題です。できなくても次の章に進んでかまいません。

## テストの使い方

- 問題1〜3・5〜7: `○○.mjs` の「ここを書く」を埋め、`node --test ○○.test.mjs` ですべてのテストが通れば完成です。
- 前の章の部品（`createApp`・`HttpError` など）は、`'#ch17/app.mjs'` のように `#` で始まる名前で読みます。自分の解答で動かしたいときは、[部の README の「切り替え表」](../../README.md)のとおり、`~/dev/part04/package.json` の行を書き換えます。自分で書くファイルでも、前の章の部品は `#` の名前で読んでください（場所で読むと、`HttpError` が2つになり、`instanceof` が合わずに 500 になります）。
- 問題8は `bash check-views.sh` で確かめます。模範解答は、問題5・6の解答と、第17・18章の模範解答を使います。
- 問題2・3の `html` は、本文で使った [../samples/mini-html.mjs](../samples/mini-html.mjs) を `import` しています。

---

## 基本

### 問題1 5つの文字をエスケープする、改行を `<br>` にする

**目的**: HTML で特別な意味を持つ5つの文字をエスケープします。利用者が書いた文字でページが崩れない（XSS を防ぐ）ための、いちばん基本の部品です。

**作るもの**: [escape-html.mjs](escape-html.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `escapeHtml(value)` | 関数 | `&` `<` `>` `"` `'` を `&amp;` などに置き換えた文字を返す | する |
| `textToHtml(text)` | 関数 | エスケープしてから、改行を `<br>` にした文字を返す | する |

**関数の形**（どちらも **Promise ではない**。投げない）:

| 呼び方 | 受け取るもの | 返すもの |
| --- | --- | --- |
| `escapeHtml(value)` | 何でも（数・`null`・`undefined` も） | エスケープした文字列（ふつうの文字列。`SafeHtml` ではない） |
| `textToHtml(text)` | 文字列 | エスケープして、改行を `<br>\n` にした文字列 |


[escape-html.mjs](escape-html.mjs) に、2つの関数を作ってください（本文3節）。

- **`escapeHtml(value)`**: `&`・`<`・`>`・`"`・`'` を、`&amp;`・`&lt;`・`&gt;`・`&quot;`・`&#39;` にする
  - 数は文字にする（`0` → `'0'`）。`null` と `undefined` は `''`
  - `&lt;` は `&amp;lt;` になる（`&` を置き換えたものを、もう一度置き換えない）
- **`textToHtml(text)`**: 複数行の文字を、改行を保ったまま HTML に入れる形にする。先にエスケープしてから、改行（`\n`）を `<br>\n` にする
  - `textToHtml('a < b\n2行目')` → `'a &lt; b<br>\n2行目'`

書く前は、6 個のテストがすべて失敗します。

```sh
$ node --test escape-html.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文3.1節の `escape.mjs` の `escapeHtml`、本文3.1節の表の `String`・`replace`・`replaceAll`。

ヒント2（手順）:

1. `escapeHtml`: `value` が `null` か `undefined` なら `''` を返す
2. それ以外は `String(value)` にして、`/[&<>"']/g` を、表から引いた文字に置き換える（1回の `replace` で5つ全部。順番の心配が無い）
3. `textToHtml`: 先に `escapeHtml(text)`、その後で `replaceAll('\n', '<br>\n')`。逆にすると `<br>` までエスケープされる

ヒント3（骨組み）:

```js
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"']/g, (c) => /* ? */);
}

export function textToHtml(text) {
  return /* ? */;
}
```

### 問題2 コメントの一覧を `html` タグで作る

**目的**: `html` タグ（本文4・5節）で、コメントの一覧の HTML を部品の関数で組み立てます。

**作るもの**: [comment-list.mjs](comment-list.mjs) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `commentItem(comment)` | 関数 | コメント1件の `<li>` を `SafeHtml` で返す | する |
| `commentList(comments)` | 関数 | コメントの一覧の `<ul>` を `SafeHtml` で返す（0件なら `<p class="empty">コメントはありません</p>`） | する |

**関数の形**（どちらも **Promise ではない**。投げない）:

| 呼び方 | 受け取るもの | 返すもの |
| --- | --- | --- |
| `commentItem(comment)` | `{ name, text, starred }` | `SafeHtml` |
| `commentList(comments)` | コメントの配列 | `SafeHtml` |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `` html`…${値}…` `` | 本文4・5節（`../samples/mini-html.mjs`。ファイルの先頭で、もう import してあります） | `${}` の中の値をエスケープしてつなぎ、`SafeHtml` を返す。値が `SafeHtml`（`html` タグの結果）ならそのまま、配列なら1つずつ同じように入れてつなぐ、`null`・`undefined`・`false` なら何も入れない |


[comment-list.mjs](comment-list.mjs) に、2つの関数を作ってください。どちらも `html` タグで書き、結果は `SafeHtml` にします（本文4・5節）。

- **`commentItem({ name, text, starred })`**: 1件分
  - `{ name: 'alice', text: 'こんにちは', starred: false }` → `<li class="comment"><b>alice</b>: こんにちは</li>`
  - `starred` が `true` なら `class="comment starred"`
- **`commentList(comments)`**: `<ul class="comments">` の中に `commentItem` を並べる。0件なら `<p class="empty">コメントはありません</p>`

書く前は、6 個のテストがすべて失敗します。

```sh
$ node --test comment-list.test.mjs
ℹ pass 6
ℹ fail 0
```

ヒント1（使うもの）: 本文5節の `book-page.mjs` の `bookItem` と `` html`<ul>${books.map(bookItem)}</ul>` ``、本文4.1節（`.join('')` で文字列にすると印が消える）。

ヒント2（手順）:

1. `commentItem`: `class` の値を先に決める（`starred` なら `'comment starred'`、違えば `'comment'`）
2. `` html`<li class="${cls}"><b>${name}</b>: ${text}</li>` `` を返す（値は `html` がエスケープする）
3. `commentList`: 0件なら `` html`<p class="empty">コメントはありません</p>` ``
4. そうでなければ `` html`<ul class="comments">${comments.map(commentItem)}</ul>` ``。配列のまま渡す（`.join('')` しない）

ヒント3（骨組み）:

```js
import { html } from '../samples/mini-html.mjs';

export function commentItem({ name, text, starred }) {
  const cls = starred ? 'comment starred' : 'comment';
  return html`<li class="${cls}"><b>${/* ? */}</b>: ${/* ? */}</li>`;
}

export function commentList(comments) {
  if (comments.length === 0) return /* ? */;
  return html`<ul class="comments">${comments.map(commentItem)}</ul>`;
}
```

### 問題3 選ぶ欄（`<select>`）を `html` タグで作る

**目的**: 選ぶ欄（`<select>`）を `html` タグで作り、今選ばれているものに `selected` を付けます。

**作るもの**: [select-box.mjs](select-box.mjs) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `selectBox(name, options, selected)` | 関数 | `<select>` と `<option>` の `SafeHtml` を返す | する |

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `selectBox(name, options, selected)` | 欄の名前、`{ value, label }` の配列、選ばれている値 | `SafeHtml`（**Promise ではない**） | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `` html`…${値}…` `` | 本文4・5節（`../samples/mini-html.mjs`。ファイルの先頭で、もう import してあります） | `${}` の中の値をエスケープしてつなぎ、`SafeHtml` を返す。値が `SafeHtml`（`html` タグの結果）ならそのまま、配列なら1つずつ同じように入れてつなぐ、`null`・`undefined`・`false` なら何も入れない |


並べ替えの欄のような `<select>` を作る関数 `selectBox(name, options, selected)` を [select-box.mjs](select-box.mjs) に作ってください。結果は `SafeHtml` にします。

```js
selectBox('sort', [{ value: 'new', label: '新しい順' }, { value: 'old', label: '古い順' }], 'old');
// → <select name="sort"><option value="new">新しい順</option><option value="old" selected>古い順</option></select>
```

- `options` の1つずつを `<option value="値">表示</option>` にする
- `value` が `selected` と同じ `<option>` にだけ、` selected` を付ける
- 名前・値・表示の文字は、すべてエスケープする（属性の値は引用符で囲む。本文3.2節）
- `options` が空なら `<select name="sort"></select>`

書く前は、5 個のテストがすべて失敗します。

```sh
$ node --test select-box.test.mjs
ℹ pass 5
ℹ fail 0
```

ヒント1（使うもの）: 本文4節の `html` タグ（配列はつなぐ）、3.2節（属性の値は引用符で囲む）、`map`、`? :`。

ヒント2（手順）:

1. `options.map((o) => …)` で、1つずつ `<option>` にする
2. `o.value === selected` なら `` html`<option value="${o.value}" selected>${o.label}</option>` ``、違えば ` selected` の無いもの。`selected` のような「名前だけの属性」は、値ではなくテンプレートの文字として書く
3. `` html`<select name="${name}">${options の配列}</select>` `` を返す（空の配列なら中身が空になる）

ヒント3（骨組み）:

```js
export function selectBox(name, options, selected) {
  const items = options.map((o) =>
    o.value === selected
      ? html`<option value="${o.value}" selected>${o.label}</option>`
      : /* ? */,
  );
  return html`<select name="${name}">${items}</select>`;
}
```

### 問題4 `html` タグとエスケープの結果を予想する（調べる問題）

**目的**: `html` タグとエスケープの式の結果を、実行する前に予想します。

**作るもの**: 15個の式の予想と、外れたものの理由

[predict-html.mjs](predict-html.mjs) に 15 個の式があります。[../samples/mini-html.mjs](../samples/mini-html.mjs) を読んでから、**実行する前に**結果を予想して書き出し、`node predict-html.mjs` で確かめてください。

特に、次の4つは理由を説明してください。

- 3番と4番: エスケープを2回すると、何が起きるか。画面にはどう表示されるか
- 7番: `0` だけが表示されるのはなぜか。`0` も出さないようにすると、何が困るか
- 9番と12番: 8番・10番と、どこが違うのか
- 15番: HTML としては正しいが、URL としては困ることがある。何が困るか（ヒント: サーバの `req.query.get('q')` は何を受け取るか）

ヒント1（使うもの）: [../samples/mini-html.mjs](../samples/mini-html.mjs) の `render`（何をエスケープし、何を出さないか）、本文4.1節（`SafeHtml` と二重のエスケープ）、3.3節の表（URL のクエリ）。

ヒント2（手順）: 1つずつ、`${}` に入る値が「ふつうの値」「`SafeHtml`」「配列」「`null`・`undefined`・`false`」のどれかを決めてから予想します。`String(…)` や `+` で文字列にした `html` の結果は、もう `SafeHtml` ではありません。

---

## 応用

### 問題5 値を入れる場所ごとの道具

**目的**: 属性・URL・`<script>` の中・クエリなど、要素の中身以外の場所に値を入れる道具を作ります。場所ごとに、エスケープの仕方が違うことを確かめます。

**作るもの**: [html-helpers.mjs](html-helpers.mjs) に、次の5個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `classValue(v)` | 関数 | `class` の値を、配列・オブジェクトから空白区切りの文字にする。`attrs` の中で使う | しない |
| `attrs(obj)` | 関数 | オブジェクトから、属性の並び（前に空白が付く）を作る（`true` は名前だけ、`false`・`null` は出さない） | する |
| `safeUrl(url)` | 関数 | http・https・mailto・相対の URL だけを通し、ほかは `#` にする | する |
| `jsonForScript(value)` | 関数 | `<script>` の中に入れても壊れない JSON の文字を作る | する |
| `queryString(params)` | 関数 | オブジェクトから `?q=…&page=…` の文字を作る（`null`・`undefined` は出さない） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**（どれも **Promise ではない**）:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `attrs(obj)` | `{ 属性名: 値 }` のオブジェクト | `SafeHtml`（何も書かなければ空の `SafeHtml`） | 属性名が正しくなければ `TypeError` |
| `classValue(v)` | `class` の値（文字列・配列・オブジェクト） | 文字列（配列は空でない値を `' '` でつなぐ。オブジェクトは値が真のキーを `' '` でつなぐ。ほかはそのまま） | 投げない |
| `safeUrl(url)` | URL（文字列でなければ `String(url)` で文字にする） | 文字列（元の文字か `'#'`）。`SafeHtml` ではない（`html` タグに入れると、さらにエスケープされる） | 投げない |
| `jsonForScript(value)` | 何でも | `SafeHtml` | 投げない |
| `queryString(params)` | オブジェクト | 文字列（`'?…'` か `''`） | 投げない |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `SafeHtml`・`escapeHtml` | 本文4節（`../samples/mini-html.mjs`。もう import してあります） | `new SafeHtml(文字列)` で「エスケープ済み」の印を付ける・5つの文字をエスケープする |
| 正規表現の `test`・`exec` と `^`・`[…]`・`*` | 第11章10節 | 属性名の形を確かめる（例: `/^[A-Za-z_:][-A-Za-z0-9_:.]*$/`）・先頭の scheme を取り出す（`/^([a-zA-Z][a-zA-Z0-9+.-]*):/`） |
| `new URLSearchParams()`・`append`・`toString()` | 本文2.2節（第20章） | 空白を `+`、`&` を `%26` などにして、`a=1&b=2` の形にする |
| `文字.charCodeAt(0).toString(16).padStart(4, '0')` | 第11章 | 文字の番号を4桁の16進数にする（`<` → `003c`） |


本文3.3節の表の、「要素の中身」以外の場所に値を入れる道具を、[html-helpers.mjs](html-helpers.mjs) に作ってください。

**`attrs(obj)`**: 属性をまとめて書く。`` html`<input${attrs({ name: 'q', value: q, required: true })}>` `` のように使う。結果は `SafeHtml`。

- 値は引用符で囲み、エスケープする。`0` や空文字も書く
- `true` は名前だけ（`required`）、`false`・`null`・`undefined` は書かない
- `class` だけは、配列（`['task', null, 'done']` → `task done`）と、オブジェクト（`{ task: true, done: false }` → `task`）も受け取る。空になったら書かない
- 名前に、属性名として使えない文字（空白、`"`、`>`、`=` など）があるときや、空の名前は `TypeError`。属性名は「英字・`_`・`:` で始まり、英数字と `-` `_` `:` `.` が続くもの」とする
- 書く順は、`obj` のキーの順

**`safeUrl(url)`**: `href` などに入れてよい URL だけを通す。

- `http:`・`https:`・`mailto:` と、scheme の無い相対 URL（`/a`、`./a`、`?page=2`、`#top`、`tasks/1`、空文字）はそのまま返す
- それ以外の scheme（`ftp:`、`data:`、`file:` など）は `'#'` を返す。大文字（`HTTPS:`）でも同じ
- ブラウザは、URL の前の空白・制御文字（`\u0000`〜`\u0020`）と、途中のタブ・改行（`\t`・`\n`・`\r`）を取り除いてから読みます。同じようにしてから scheme を見ること（取り除いた後の文字を返すのではなく、通すなら元の文字を返す）
- `/search?q=a:b` のように、`/` や `?` より後に `:` があるだけなら scheme ではない。scheme は「先頭が英字で、英数字と `+` `-` `.` が続き、`:` で終わるもの」とする

**`jsonForScript(value)`**: `<script>` の中に入れる JSON（本文7節）。`<`・`>`・`&`・U+2028・U+2029 を `\u003c` のような形にする。結果は `SafeHtml`（`html` タグに入れても、もう一度エスケープされない）。`undefined` は `null` にする。

**`queryString(params)`**: `{ q: 'a b', page: 2 }` → `'?q=a+b&page=2'`。URL 用にエンコードする。`null`・`undefined` の値は入れない。何も残らなければ `''`。

```sh
$ node --test html-helpers.test.mjs
```

最初は 13 個のうち 10 個が失敗します。すべて通れば完成です。

入力と結果の例:

| 呼び方 | 結果 |
| --- | --- |
| `attrs({ name: 'q', value: 'a"b', required: true, disabled: false })` | ` name="q" value="a&quot;b" required`（前に空白が付く） |
| `attrs({ class: ['task', null, 'done'] })`・`attrs({ class: { task: true, done: false } })` | ` class="task done"`・` class="task"` |
| `attrs({ 'on click': 'x' })` | `TypeError` |
| `safeUrl('https://example.com/a')`・`safeUrl('/search?q=a:b')` | そのまま |
| `safeUrl('JAVASCRIPT:alert(1)')` の形（`http`・`https`・`mailto` 以外の scheme）、`safeUrl('data:text/html,x')` | `'#'` |
| `jsonForScript({ t: '</script>' })` | `{"t":"\u003c/script\u003e"}` |
| `queryString({ q: 'a b', page: 2, tag: null })` | `'?q=a+b&page=2'` |

関数ごとに確かめられます: `node --test --test-name-pattern='attrs' html-helpers.test.mjs`（`safeUrl`・`jsonForScript`・`queryString` も同じ）。

ヒント1（使うもの）: 本文3.3節の表（場所ごとの入れ方）と、その下の「練習問題5の道具を作るときに使うもの」の表、`../samples/mini-html.mjs` の `escapeHtml`・`SafeHtml`、正規表現（`exec`・`^`・文字の種類。第11章10節）。

ヒント2（手順）:

1. `attrs`: `Object.entries(obj)` を1つずつ見る。名前が `/^[A-Za-z_:][-A-Za-z0-9_:.]*$/` に合わなければ `TypeError`。`class` なら、配列は `filter(Boolean).join(' ')`、オブジェクトは値が真のキーを `join(' ')`
2. 値が `false`・`null`・`undefined`（`class` は `''` も）なら飛ばす。`true` なら ` 名前`、それ以外は ` 名前="エスケープした値"` を足す。最後に `new SafeHtml(文字)`
3. `safeUrl`: 前の空白・制御文字（`/^[\u0000-\u0020]+/`）を消し、途中のタブ・改行（`/[\t\n\r]/g`）も消した文字で、`/^([a-zA-Z][a-zA-Z0-9+.-]*):/` を `exec`。合わなければ相対 URL なので元の文字を返す。合えば、小文字にした scheme が3つのどれかなら元の文字、違えば `'#'`
4. `jsonForScript`: `JSON.stringify(value) ?? 'null'` の `<>&` と U+2028・U+2029 を `\u` + 4桁の16進数に置き換え、`new SafeHtml(…)`
5. `queryString`: `new URLSearchParams()` に、`null`・`undefined` でない値だけ `append(名前, String(値))`。`toString()` が空なら `''`、そうでなければ `?` を付ける

ヒント3（骨組み）:

```js
const ATTR_NAME = /^[A-Za-z_:][-A-Za-z0-9_:.]*$/;

export function attrs(obj) {
  let out = '';
  for (const [name, value] of Object.entries(obj)) {
    if (!ATTR_NAME.test(name)) throw new TypeError(`属性名に使えない文字があります: ${JSON.stringify(name)}`);
    const v = name === 'class' ? classValue(value) : value;
    if (v === false || v === null || v === undefined) continue;
    if (name === 'class' && v === '') continue;
    if (v === true) out += ` ${name}`;
    else out += /* ? 引用符で囲んで、エスケープ */;
  }
  return new SafeHtml(out);
}

export function safeUrl(url) {
  const s = String(url);
  const cleaned = s.replace(/^[\u0000-\u0020]+/, '').replace(/[\t\n\r]/g, '');
  const m = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(cleaned);
  if (!m) return s;
  return /* ? */ ? s : '#';
}

export function jsonForScript(value) {
  const json = JSON.stringify(value) ?? 'null';
  return new SafeHtml(json.replace(/[<>&\u2028\u2029]/g, (c) => `\\u${/* ? */}`));
}
```

### 問題6 一覧のページを、部品の関数で組み立てる

**目的**: 一覧のページを、全体の枠・一覧・ページ分けの部品の関数で組み立てます。第5部・第8部で画面を部品に分ける考え方の元になります。

**作るもの**: [views.mjs](views.mjs) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `layout({ title, body, flash = null })` | 関数 | ページ全体の HTML（`<html>`・`<head>`・知らせ）を返す | する |
| `taskList(tasks)` | 関数 | タスクの一覧の `<ul>` を返す（0件なら決まった文） | する |
| `paginate(all, { page = 1, perPage = 10 } = {})` | 関数 | 配列から、そのページの分と、ページの情報（`{ items, page, pages, total, hasPrev, hasNext }`）を返す | する |
| `pagination({ page, pages, baseUrl, query = {} })` | 関数 | 「前へ」・番号・「次へ」のリンクの `<nav>` を返す | する |

**関数の形**（どれも **Promise ではない**。投げない）:

| 呼び方 | 受け取るもの | 返すもの |
| --- | --- | --- |
| `layout({ title, body, flash })` | 題名（文字）、中身（`SafeHtml`）、知らせ（文字か `null`） | `SafeHtml` |
| `taskList(tasks)` | `{ id, title, done }` の配列 | `SafeHtml` |
| `paginate(all, { page, perPage })` | 配列、ページ（数か文字列）、1ページの件数 | ふつうのオブジェクト（下の表） |
| `pagination({ page, pages, baseUrl, query })` | 今のページ（数）、ページの数、`'/tasks'` のような URL、残す条件のオブジェクト | `SafeHtml`（1ページだけなら空） |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `html` タグ | 本文4・5節（もう import してあります） | 値をエスケープしてつなぐ。`SafeHtml` と配列はそのまま入り、`null` は何も出さない |
| `attrs`・`queryString` | 問題5（`./html-helpers.mjs`。ファイルの先頭に `import { attrs, queryString } from './html-helpers.mjs';` を足す） | `attrs({ class: { task: true, done: t.done } })` で ` class="task done"`・`queryString({ ...query, page: 2 })` で `?…&page=2` |
| `Number(x)`・`Number.isInteger(n)`・`Math.ceil`・`Math.min`・`Math.max`・`slice` | 第11章 | 数にする・整数か・切り上げ・小さい方・大きい方・配列の一部 |


タスクの一覧のページを作るつもりで、[views.mjs](views.mjs) に4つの関数を作ってください。どれも `html` タグを使って書き直します（いまは文字列をつないでいて、ページ分けもずれています）。

| 関数 | 返すもの |
| --- | --- |
| `layout({ title, body, flash })` | ページ全体。`<html lang="ja">`、`<meta charset="utf-8">`、`<title>題名 \| タスク</title>`。`flash`（「保存しました」のような知らせ）は、あるときだけ `<p class="flash">` で出す |
| `taskList(tasks)` | `<ul class="tasks">` と、1件ずつ `<li class="task">`（完了なら `class="task done"`）と題名のリンク `/tasks/id`。0件なら `<p class="empty">タスクはありません</p>` |
| `paginate(all, { page, perPage })` | `{ items, page, pages, total, hasPrev, hasNext }`。`page` は 1 から。`Number(page)` が整数でなければ 1 ページ目、範囲の外なら端のページ（1 より小さければ 1、`pages` より大きければ `pages`）にする。`'2'` のような文字列も受け取る（クエリから来るので）。`pages` は 0件でも 1 |
| `pagination({ page, pages, baseUrl, query })` | `<nav class="pagination">`。前のページ（`rel="prev"`、「前へ」）、ページの番号（今のページは `<span aria-current="page">`）、次のページ（`rel="next"`、「次へ」）。`query` の条件はリンクに残す（リンクは `baseUrl + queryString({ ...query, page: 番号 })`）。1ページ目に「前へ」、最後のページに「次へ」は出さない。1ページだけなら空 |

`attrs`・`queryString`（問題5）を使うと楽です。

```sh
$ node --test views.test.mjs
```

最初は 10 個すべてが失敗します。すべて通れば完成です。関数ごとに `--test-name-pattern='layout'`（`taskList`・`paginate`・`pagination`）で確かめられます。

`paginate` の例（23件、`perPage: 10`）:

| `page` | 返す値 |
| --- | --- |
| `1` | `{ items: 1〜10件目, page: 1, pages: 3, total: 23, hasPrev: false, hasNext: true }` |
| `3`・`'3'` | `{ items: 21〜23件目, page: 3, pages: 3, total: 23, hasPrev: true, hasNext: false }` |
| `9`・`0`・`'x'` | `page` は `3`・`1`・`1`（いちばん近いページ） |
| （0件のとき）`1` | `{ items: [], page: 1, pages: 1, total: 0, hasPrev: false, hasNext: false }` |

ヒント1（使うもの）: 本文5節の `layout`・`bookItem` と、ページ分けの計算の表（`Math.ceil`・`Math.min`・`Math.max`・`Number.isInteger`・`slice`）、問題5の `attrs`（`class` のオブジェクト）・`queryString`。

ヒント2（手順）:

1. `layout`: 本文5節の `layout` に `<meta charset>`・`lang="ja"`・`題名 | タスク` を入れ、`flash` があるときだけ `` html`<p class="flash">${flash}</p>` ``（無ければ `null`）
2. `taskList`: 0件なら `<p class="empty">`。そうでなければ、1件ずつ `` html`<li${attrs({ class: { task: true, done: t.done } })}><a href="/tasks/${t.id}">${t.title}</a></li>` ``
3. `paginate`: `pages = Math.max(1, Math.ceil(total / perPage))`。`Number(page)` が整数でなければ 1、整数なら 1〜`pages` に収める。`start = (page - 1) * perPage` から `slice`
4. `pagination`: `pages <= 1` なら、中身の無い `html` タグの結果（`html` の後ろに、中身の無いテンプレート文字列を付けて呼んだもの）を返す。`href(n)` を `baseUrl + queryString({ ...query, page: n })` で作り、1〜`pages` の番号を並べる（今のページだけ `<span aria-current="page">`）。前後のリンクは、あるときだけ

ヒント3（骨組み）:

```js
export function paginate(all, { page = 1, perPage = 10 } = {}) {
  const total = all.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  let n = Number(page);
  if (!Number.isInteger(n)) n = 1;
  n = /* ? 1〜pages に収める */;
  const start = (n - 1) * perPage;
  return { items: all.slice(start, start + perPage), page: n, pages, total, hasPrev: n > 1, hasNext: /* ? */ };
}

export function pagination({ page, pages, baseUrl, query = {} }) {
  if (pages <= 1) return html``;
  const href = (n) => `${baseUrl}${queryString({ ...query, page: n })}`;
  const links = [];
  for (let i = 1; i <= pages; i++) {
    links.push(i === page ? html`<span aria-current="page">${i}</span>` : /* ? */);
  }
  return html`<nav class="pagination">
  ${page > 1 ? html`<a href="${href(page - 1)}" rel="prev">前へ</a>` : null}
  ${links}
  ${/* ? 次へ */}
</nav>`;
}
```

---

## 発展

### 問題7 小さなテンプレートエンジンを作る

**目的**: Jinja2 のごく一部（値・フィルタ・if・for）を、小さなテンプレートエンジンとして作ります。テンプレートの文字が「トークン → 木 → 文字」の順に処理されることを確かめます。

**作るもの**: [template.mjs](template.mjs)（`TemplateError` と `tokenize` は完成しているので、そのまま使う）に、次の7個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `parsePath(expr, line)` | 関数 | `user.name` のような名前を確かめて、`['user', 'name']` にする | しない |
| `parseOutput({ expr, line })` | 関数 | `{{ … }}` の中身を、名前とフィルタの並びにする（知らないフィルタはエラー） | しない |
| `parse(tokens)` | 関数 | トークンの並びを木にする。開いたブロック（if・for）をスタックに積んで、閉じたら外す | しない |
| `lookup(scopes, path)` | 関数 | データ（for の変数を含む）から、名前の値を探す。`constructor` のような、プロトタイプの先にあるものは見せない | しない |
| `truthy(v)` | 関数 | if で真とみなすかを返す（空の配列は偽） | しない |
| `renderNodes(nodes, scopes)` | 関数 | 木をたどって、文字をつなげる | しない |
| `compile(source)` | 関数 | テンプレートの文字から、「データを受け取って文字を返す関数」を作って返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**:

| 呼び方 | 受け取るもの | 返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `compile(source)` | テンプレートの文字列 | **関数** `(data = {}) => 文字列`（**Promise ではない**） | 書き方の誤りは、`compile` を呼んだときに `TemplateError` を投げる。返した関数は投げない |
| `tokenize(source)` | （できています） | トークンの配列。`{ type: 'text', value, line }`・`{ type: 'output', expr, line }`（`{{ }}` の中身）・`{ type: 'tag', expr, line }`（`{% %}` の中身）。コメントはトークンにならない | 閉じていない `{{` などは `TemplateError` |
| `parsePath(expr, line)` | `'user.name'`、行番号 | `['user', 'name']` | 名前の形でなければ `TemplateError` |
| `parseOutput(token)` | output のトークン | 木の節 `{ type: 'output', path, filters, line }` | 知らないフィルタ・名前でないもの |
| `parse(tokens)` | トークンの配列 | 木（下の「木の形」） | 下の誤りの表 |
| `lookup(scopes, path)` | データの配列（外側から内側の順。for の中では `{ 変数名: 値, loop }` が後ろに足される）、`['t', 'title']` | 値か `undefined` | 投げない |
| `truthy(v)` | 何でも | `true`・`false` | 投げない |
| `renderNodes(nodes, scopes)` | 節の配列、データの配列 | 文字列 | 投げない |

**木の形**（模範解答の形。自由に変えてかまいません）:

| 節 | 形 |
| --- | --- |
| 根 | `{ type: 'root', children: [] }` |
| 文字 | `{ type: 'text', value }` |
| 値 | `{ type: 'output', path: ['t', 'title'], filters: ['upper'], line }` |
| if | `{ type: 'if', path, children: [], elseChildren: [], line }`（`else` の後の節は `elseChildren` へ） |
| for | `{ type: 'for', name: 't', path, children: [], elseChildren: [], line }` |

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `escapeHtml` | 本文3節（もう import してあります） | 5つの文字をエスケープ |
| 配列をスタックに使う（`push`・`pop`・`stack[stack.length - 1]`） | 第11章7節 | 開いた `if`・`for` を積み、`endif`・`endfor` で外す。最後に根だけが残っていなければ「閉じていない」 |
| `Object.hasOwn(Object(value), key)` | 第11章 | 自分のキーか（`Object(…)` は、文字列などもオブジェクトにして調べられるようにする） |
| `{ ...a, [name]: v }`・`[...scopes, 新しいもの]` | 第11章6節 | 計算した名前のキー・配列に足した新しい配列 |


Jinja2 のごく一部を、[template.mjs](template.mjs) の `compile(source)` に作ってください。`compile` はテンプレートの文字を受け取り、「データを受け取って文字列を返す関数」を返します。

```js
const render = compile('<h1>{{ title }}</h1><ul>{% for t in tasks %}<li>{{ t.title }}</li>{% endfor %}</ul>');
render({ title: '一覧', tasks: [{ title: 'A & B' }] });   // '<h1>一覧</h1><ul><li>A &amp; B</li></ul>'
```

| 書き方 | 意味 |
| --- | --- |
| `{{ 名前 }}`、`{{ 名前.名前 }}` | 値をエスケープして出す。無い名前・`null`・`undefined`・`false` は何も出さない。名前に使えるのは英数字と `_`（数字で始まらない）、それを `.` でつないだものだけ |
| `{{ 名前 \| raw }}`、`\| upper`、`\| length` | フィルタ。`raw` はエスケープしない。`upper` は大文字に、`length` は長さに。いくつでもつなげる |
| `{% if 名前 %}…{% else %}…{% endif %}` | 空の配列も「偽」（Jinja2 と同じ） |
| `{% for x in 名前 %}…{% else %}…{% endfor %}` | `else` は配列が空のとき。中では `loop.index`（1から）・`loop.first`・`loop.last` が使える。内側の名前が、外側の同じ名前より優先 |
| `{# … #}` | コメント。何も出さない |

- `{{ }}` の中は `|` で区切る。最初が名前、残りがフィルタ（前後の空白は取る）。フィルタは左から順に使う。`upper` は `null`・`undefined` ならそのまま、ほかは `String(v).toUpperCase()`。`length` は `null`・`undefined` なら `0`、`length` を持つもの（文字列・配列）はその値、ほかのオブジェクトはキーの数。`raw` は値を変えず、どこに書いても「エスケープしない」印
- タグは空白で区切った語で決める: `if 名前`（2語）、`for 変数 in 名前`（4語。変数は英数字と `_` の名前で、`loop` は使えない）、`else`・`endif`・`endfor`（1語）。それ以外は「知らないタグ」
- `else` は、開いている `if`・`for` の中に1回だけ書ける（外や2回目は `TemplateError('else の場所がおかしいです')`）
- `for` の名前の値が配列でなければ、空の配列と同じ（`else` を出す）
- 名前は、内側の `for` の変数から順に探し、無ければ外側、最後にデータを探す
- 名前は、データの**自分のキー**（`Object.hasOwn`）だけをたどる。`{{ constructor }}` や `{{ user.toString }}` は何も出さない
- 書き方の誤り（閉じていない `{{`、対応しない `endif`・`endfor`、閉じていない `if`・`for`、知らないタグ・フィルタ、名前でないもの）は、`compile` の時点で `TemplateError` を投げる。`line` に行番号を入れる（閉じていないブロックは、開いた行）
- テンプレートの文字を `eval` や `new Function` で動かさない（本文6節）

`tokenize`（トークンに分ける）は、できています。「木にする」と「たどる」を書いてください。

```sh
$ node --test template.test.mjs
```

最初は 11 個のうち 10 個が失敗します。すべて通れば完成です。

大きな問題なので、次の順に1段ずつ作り、テストの名前の一部で確かめます。

| 段階 | 作るもの | 確かめるコマンド |
| --- | --- | --- |
| 7-1 | `{{ 名前 }}` と `{{ a.b }}`（エスケープ、自分のキーだけ） | `node --test --test-name-pattern='エスケープして出す\|たどる\|自分のキー' template.test.mjs` |
| 7-2 | フィルタ | `--test-name-pattern='フィルタ'` |
| 7-3 | `if`・`else` | `--test-name-pattern='if・else'` |
| 7-4 | `for`・`else`・`loop` | `--test-name-pattern='for'` |
| 7-5 | 書き方の誤りと `TemplateError`、コメント、何度も使える | `--test-name-pattern='誤り\|コメント\|何度も'` |

`TemplateError` の文の例（テストは `TemplateError` であることと `line` を確かめます）:

| 誤り | 文の例（`message`） |
| --- | --- |
| 名前でないもの | `3 行目: 名前として読めません: "a b"` |
| 知らないフィルタ | `1 行目: 知らないフィルタです: lower` |
| 知らないタグ | `1 行目: 知らないタグです: {% while x %}` |
| 対応しない `endif` | `2 行目: endif に対応する if がありません` |
| 閉じていない `for` | `1 行目: for が閉じていません（endfor が無い）` |
| `for` の変数名が正しくない・`loop` | `1 行目: for の変数名に使えません: loop` |
| `else` の場所 | `1 行目: else の場所がおかしいです` |

ヒント1（使うもの）: 本文6節（分ける → 木にする → たどる）、`tokenize` の結果（`{ type: 'text' | 'output' | 'tag', value | expr, line }` の配列）、配列をスタックとして使う `push`・`pop`、`split(/\s+/)`、`Object.hasOwn`、関数の中で自分を呼ぶ（再帰）。

ヒント2（手順）:

1. （7-1）木の節を決める: `{ type: 'text', value }`・`{ type: 'output', path: ['t', 'title'], filters: [] }`・`{ type: 'if', path, children, elseChildren }`・`{ type: 'for', name, path, children, elseChildren }`。名前は正規表現 `/^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$/` で確かめ、`split('.')`
2. （7-1）たどる: `lookup(scopes, path)` で、`scopes`（データの配列。後ろほど内側）を後ろから見て最初の名前を探し、残りは `Object.hasOwn` で1つずつたどる。値を `escapeHtml` してつなぐ
3. （7-2）`{{ x | raw | upper }}` は `|` で分け、知らないフィルタは `TemplateError`。たどるときに順にかける。`raw` があればエスケープしない
4. （7-3・7-4）木にする: `stack`（今いる節の並び）を作る。`if`・`for` で節を作って今の節に足し、`stack` に `push`。`else` で今の節の「足す先」を `elseChildren` に切り替える。`endif`・`endfor` で `pop`（種類が違えば `TemplateError`）
5. （7-4）`for` をたどるときは、1つずつ `[...scopes, { [name]: item, loop: { index, first, last } }]` で中の節をたどる。空なら `elseChildren`
6. （7-5）最後に `stack` が残っていれば「閉じていない」の `TemplateError`（開いた行）。`compile` は木を1回だけ作り、`(data) => …` を返す

ヒント3（骨組み）:

```js
function parse(tokens) {
  const root = { type: 'root', children: [] };
  const stack = [root];
  const top = () => stack[stack.length - 1];
  const add = (node) => (top().inElse ? top().elseChildren : top().children).push(node);
  for (const tok of tokens) {
    if (tok.type === 'text') add({ type: 'text', value: tok.value });
    else if (tok.type === 'output') add(parseOutput(tok));
    else {
      const words = tok.expr.split(/\s+/);
      if (words[0] === 'if' && words.length === 2) {
        const node = { type: 'if', path: parsePath(words[1], tok.line), children: [], elseChildren: [], line: tok.line };
        add(node);
        stack.push(node);
      } else if (/* ? for x in 名前 */) {
        /* ? */
      } else if (words[0] === 'else' && words.length === 1) {
        if (stack.length === 1 || top().inElse) throw new TemplateError('else の場所がおかしいです', tok.line);
        top().inElse = true;
      } else if ((words[0] === 'endif' || words[0] === 'endfor') && words.length === 1) {
        const want = words[0] === 'endif' ? 'if' : 'for';
        if (top().type !== want) throw new TemplateError(`${words[0]} に対応する ${want} がありません`, tok.line);
        stack.pop();
      } else {
        throw new TemplateError(`知らないタグです: {% ${tok.expr} %}`, tok.line);
      }
    }
  }
  if (stack.length > 1) throw new TemplateError(`${top().type} が閉じていません（end${top().type} が無い）`, top().line);
  return root;
}

function renderNodes(nodes, scopes) {
  let out = '';
  for (const node of nodes) {
    if (node.type === 'text') out += node.value;
    else if (node.type === 'output') { /* ? lookup → フィルタ → エスケープ */ }
    else if (node.type === 'if') { /* ? 空の配列も偽 */ }
    else if (node.type === 'for') { /* ? loop を足した scopes で children */ }
  }
  return out;
}

export function compile(source) {
  const tree = parse(tokenize(source));
  return (data = {}) => renderNodes(tree.children, [data]);
}
```

### 問題8 読書メモのサイトの表示のバグを直す

**目的**: 読書メモのサイトの表示のバグを、確認スクリプトの `[NG]` を手がかりに見つけて直します。

**作るもの**: 直した [buggy-views.mjs](buggy-views.mjs)。模範解答は、直すときに補助の関数を2個足しています。名前を見ると直し方のヒントになってしまうので、一覧は模範解答で見てください。関数を足さずに直してもかまいません。

[buggy-views.mjs](buggy-views.mjs) は、読書メモの一覧・検索・1件のページ・直すページを表示するサイトです（データは [notes-data.mjs](notes-data.mjs) の 23 件。保存はしません）。確認スクリプトを動かすと、25 個のうち 21 個が失敗します。

```sh
$ bash check-views.sh
```

| パス | 表示するもの |
| --- | --- |
| `GET /?q=…&page=…` | 一覧。`q` があれば、題名に `q` を含むものだけ（見出しは「「q」の検索結果（N件）」）。10件ずつ、ページ分けのリンクつき |
| `GET /notes/:id` | 1件。題名・メモ（無ければ「メモはありません」）・タグ・出典のリンク・`<script>` にメモの id と題名の JSON |
| `GET /notes/:id/edit` | 題名の入力欄と、メモの `<textarea>` |

ブラウザで開いて、崩れているところを探すのも良い練習です。そのときは、本文2節のとおり、ページのソースと DevTools の Elements を見比べてください。

直し方は自由です。問題5・6の関数と、第18章の Router を使って書き直してもかまいません（模範解答はそうしています）。

ヒント1（使うもの）: 問題5の `attrs`・`safeUrl`・`jsonForScript`・`queryString`、問題6の `layout`・`paginate`・`pagination`、本文3.3節の「場所によって入れ方が違う」の表、第18章の `Router` と `parseQuery`。

ヒント2（手順）:

1. `bash check-views.sh` の `[NG]` を上から読み、値を入れている**場所**（要素の中身・属性・`href`・クエリ・`<script>`・`<textarea>`）ごとに分ける
2. 文字列をつないでいる所を、`html` タグに書き換える（要素の中身と属性は、これだけで直る）
3. 出典のリンクは `safeUrl`、ページ分けのリンクは `queryString`、`<script>` の JSON は `jsonForScript` を使う
4. 一覧のページ分けは、問題6の `paginate` と `pagination` に置き換える（ページの数のずれも直る）

ヒント3（骨組み）: 1件のページの形です。

```js
const notePage = (note) => layout({
  title: note.title,
  body: html`<h1>${note.title}</h1>
${note.memo === null ? html`<p class="memo empty">メモはありません</p>` : html`<p class="memo">${note.memo}</p>`}
${note.source ? html`<p><a href="${/* ? */}">出典</a></p>` : null}
<script>const note = ${/* ? */};</script>`,
});
```

