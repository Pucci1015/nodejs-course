# 第10章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
作るファイルは `~/dev/ch10/` に置き、コマンドもそこで実行します（本文の「読み方」でコピーした `samples/` と `exercises/` を使います）。ブラウザは Chrome を使い、DevTools（`⌘ + ⌥ + I`）を開いて確かめます。

| 問題 | 種類 | テーマ | 本文の節 |
| --- | --- | --- | --- |
| 1 | 基本 | MPA のメモに削除を足す | 2, 6.1 |
| 2 | 基本 | MPA のメモで、空の入力をエラーにする | 2, 7.2 |
| 3 | 基本 | SPA のメモに削除を足す | 3, 5 |
| 4 | 基本 | MPA と SPA を DevTools で比べる（調べる問題） | 2〜3, 8 |
| 5 | 応用 | REST の API を設計する（考える問題） | 5, 6 |
| 6 | 応用 | 問題のある MPA を直す | 2, 6, 7 |
| 7 | 応用 | Flask のアプリを HTTP の言葉で説明し直す（調べる問題） | 9 |
| 8 | 発展 | POST を冪等キーで安全に送り直せるようにする | 6.2 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

---

## 基本

### 問題1 MPA のメモに削除を足す

**目的**: MPA（フォームを送るたびにページを作り直す形）のメモに、削除を足します。フォームの送信と 303 のリダイレクトの流れを、自分で広げられるようにします。

**作るもの**: `~/dev/ch10/mini-mpa-v2.mjs`（本文の `mini-mpa.mjs` のコピーを広げる）に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `escapeHtml(text)` | 関数 | 本文の `mini-mpa.mjs` にある関数。そのまま使う | しない |
| `page(error, value)` | 関数 | 本文の `page()` に引数を足して、エラーの文と入力欄の値を出せるようにしたもの（問題2で使う。問題1では `page('', '')` で呼ぶ） | しない |
| `sendHtml(res, status, html)` | 関数 | HTML を返す（`Content-Type`・`Content-Length` を付ける）。一覧と 400 の両方で使うのでまとめる | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

本文で書いた `mini-mpa.mjs` をコピーして `mini-mpa-v2.mjs` を作り、メモを削除できるようにします（問題2も、このファイルに続けて書きます）。

```sh
$ cp mini-mpa.mjs mini-mpa-v2.mjs
```

1. 一覧の各メモの後ろに、削除のボタンを付ける。ボタンは**リンクではなく、POST のフォーム**にする（本文6.1節。GET で消せると、先読みやクローラで消えてしまう）。メモの番号は 1 から数える。

   ```html
   <li>牛乳を買う
     <form method="post" action="/memos/1/delete" style="display: inline"><button>削除</button></form>
   </li>
   ```

2. `POST /memos/番号/delete` を受け取ったら、その番号のメモを消して、`303` で `/` に戻す（PRG）。
3. 番号が無い・数でない（`/memos/9/delete`、`/memos/abc/delete`）ときは `404` を返す。

確かめ方（ターミナル2で）:

```sh
$ curl -si -X POST http://localhost:8505/memos/1/delete | head -2
HTTP/1.1 303 See Other
Location: /
$ curl -si -X POST http://localhost:8505/memos/9/delete | head -1
HTTP/1.1 404 Not Found
```

`-X POST` は「メソッドを POST にする」、`| head -2` は「最初の2行だけを表示する」という意味です。

ヒント1（使うもの）: 本文2.3節の後の表（`split('/')`・`Number`・`Number.isInteger`・`splice`）、本文2.2節の 303 での戻し方、本文6.1節（GET で状態を変えない）。

ヒント2（手順）:

1. `page()` の中の `for (const memo of memos)` を `for (let i = 0; i < memos.length; i++)` に変え、`<li>` の中に、`action="/memos/${i + 1}/delete"` の POST のフォームを足します。
2. サーバの関数の中で、`const parts = req.url.split('/')` とし、`req.method === 'POST'`・`parts.length === 4`・`parts[1] === 'memos'`・`parts[3] === 'delete'` で見分けます。
3. `Number(parts[2])` が整数で、1 以上・`memos.length` 以下なら、`memos.splice(番号 - 1, 1)` して `303` と `Location: /` を返します。そうでなければ `404` を返します。

ヒント3（骨組み）:

```js
const parts = req.url.split('/');
if (req.method === 'POST' && parts.length === 4 && parts[1] === 'memos' && parts[3] === 'delete') {
  const number = Number(parts[?]);
  if (Number.isInteger(number) && number >= 1 && number <= ?) {
    memos.splice(?, 1);
    res.writeHead(303, { Location: '/' });
    res.end();
    return;
  }
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end('<!doctype html><meta charset="utf-8"><p>そのメモはありません</p>\n');
  return;
}
```

### 問題2 MPA のメモで、空の入力をエラーにする

**目的**: 空の入力をサーバで断り、エラーの文と打った値を入れたページを 400 で返します。入力はサーバで必ず確かめる、という第5部 第25章の考え方の準備です。

**作るもの**: 問題1の `mini-mpa-v2.mjs` を直したもの（問題1の `page(error, value)` を使う）

`mini-mpa-v2.mjs` で、何も入れずに「追加」を押すと、空のメモが増えてしまいます。curl で `text` を付けずに送ると、メモに `null` が入り、次に一覧を表示しようとしたときにサーバが止まります（`escapeHtml` の中で `null.replaceAll` になるため）。

```sh
$ curl -si -d 'x=1' http://localhost:8505/memos     # 303 が返る
$ curl -s http://localhost:8505/                     # ここでサーバが止まる
```

1. `text` が無い（`null`）か、空白だけのときは、メモを増やさずに `422` を返す。
2. そのときの HTML には、一覧と一緒に、赤い文字で「メモを入力してください」と表示する。
3. 入力欄には、入力された値を戻す（`<input name="text" value="...">`）。値は `escapeHtml` を通す（`"` で属性から抜け出せないように）。

本文7.2節で見たとおり、入力に誤りがあったときはリダイレクトしません。

確かめ方:

```sh
$ curl -si -d 'text=' http://localhost:8505/memos | head -1
HTTP/1.1 422 Unprocessable Entity
$ curl -s -d 'text=   ' http://localhost:8505/memos | grep 'メモを入力'
<p style="color: red">メモを入力してください</p>
$ curl -si -d 'x=1' http://localhost:8505/memos | head -1   # 422 になり、サーバも止まらない
```

ヒント1（使うもの）: 本文2.3節の `escapeHtml` と、その後の表（`trim`・`||`）、本文7.2節（入力に誤りがあればリダイレクトしない）。

ヒント2（手順）:

1. `page()` を `page(error, value)` に変え、`error` が空でなければ `<p style="color: red">…</p>` を、入力欄には `value="${escapeHtml(value)}"` を入れます。今までの呼び出しは `page('', '')` にします。
2. `POST /memos` の `'end'` の中で、`text === null || text.trim() === ''` なら、`422` と `page('メモを入力してください', text || '')` を返して `return` します。
3. HTML を返す所が増えるので、`sendHtml(res, status, html)` のような関数にまとめると楽です。

ヒント3（骨組み）:

```js
function page(error, value) {
  // …一覧の items を作る（問題1のまま）…
  let errorHtml = '';
  if (error !== '') errorHtml = `<p style="color: red">${escapeHtml(error)}</p>\n`;
  return `…<input name="text" value="${?}">…${errorHtml}<ul>${items}</ul>…`;
}

// POST /memos の 'end' の中
if (text === null || ?) {
  sendHtml(res, 422, page('メモを入力してください', ?));
  return;
}
```

### 問題3 SPA のメモに削除を足す

**目的**: SPA（ページはそのままで、`fetch` で API を呼ぶ形）のメモに、削除を足します。MPA と同じ機能を、画面の側の JavaScript と JSON の API で書きます。

**作るもの**: `~/dev/ch10/mini-spa-v2.mjs`（本文の `mini-spa.mjs` のコピーを広げる）に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `render()` | 関数 | 画面の JavaScript（`<script>` の中）。API から一覧を読み直して、`<li>` と削除のボタンを作り直す | しない（関数の中に書く） |
| `sendJson(res, status, data)` | 関数 | 本文の `mini-spa.mjs` にある関数。そのまま使う | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**使うものの形**: ブラウザの `fetch(URL, { method: 'DELETE' })` は **Promise** を返します（`await` すると応答）。ブラウザ側の `render()` も `async function` なので **Promise** を返します（`await render()` で、作り直し終わるまで待つ）。

本文で書いた `mini-spa.mjs` をコピーして `mini-spa-v2.mjs` を作ります。

```sh
$ cp mini-spa.mjs mini-spa-v2.mjs
```

1. サーバに `DELETE /api/memos/番号` を足す。消せたら `204 No Content`（ボディなし）、番号が無ければ `404` と JSON のエラーを返す（本文5.1節）。
2. ブラウザ側の `render()` で、各 `<li>` の後ろに「削除」のボタンを付け、押されたら `fetch` で `DELETE` を送ってから、`render()` で一覧を作り直す。

確かめ方:

```sh
$ curl -si -X DELETE http://localhost:8506/api/memos/1 | head -1
HTTP/1.1 204 No Content
$ curl -si -X DELETE http://localhost:8506/api/memos/9 | head -1
HTTP/1.1 404 Not Found
```

ブラウザでも、削除のボタンで消えること、Network タブに `DELETE /api/memos/1` と `GET /api/memos` が出ることを確かめます。

ヒント1（使うもの）: 本文3.1節（`createElement`・`textContent`・`fetch`）、本文5.1節の後の表（`fetch(…, { method: 'DELETE' })`・`writeHead(204)`・`addEventListener`・`append`）、本文2.3節の後の表（`split('/')`・`splice`）。ブラウザで動く JavaScript は HTML の文字列の中にあるので、書き間違いはサーバではなく、ブラウザの DevTools の Console に出ます。

ヒント2（手順）:

1. サーバ: `req.url.split('/')` が `['', 'api', 'memos', '番号']` で、メソッドが `DELETE` なら、番号を確かめて `splice` し、`res.writeHead(204); res.end();`。番号が無ければ、`sendJson(res, 404, { error: 'そのメモはありません' })`。
2. ブラウザ: `render()` の `for` を、番号の要る `for (let i = 0; …)` にします。
3. 各 `<li>` にボタンを作り、`click` で `await fetch('/api/memos/' + (i + 1), { method: 'DELETE' })` を送ってから、`await render()` で一覧を作り直します。

ヒント3（骨組み）:

```js
for (let i = 0; i < memos.length; i++) {
  const li = document.createElement('li');
  li.textContent = memos[i] + ' ';
  const button = document.createElement('button');
  button.textContent = '削除';
  button.addEventListener('click', async () => {
    await fetch('/api/memos/' + (i + 1), { method: ? });
    await ?;
  });
  li.append(button);
  list.append(li);
}
```

### 問題4 MPA と SPA を DevTools で比べる（調べる問題）

**目的**: MPA と SPA で、ブラウザとサーバの間を何が行き来するかを、DevTools の Network で比べます。

**作るもの**: 問いの答え（Network で見えたリクエストと、違いの説明）

ターミナルを2つ使って `node samples/todo-mpa.mjs` と `node samples/todo-spa.mjs` を起動し、Chrome で http://localhost:8500/ と http://localhost:8501/ を別のタブで開きます。それぞれ DevTools の Network タブを開き、「Preserve log」（ページを移っても記録を消さない）にチェックを入れてから、次のことを確かめてください。

1. 次の操作のときに送られるリクエスト（メソッド、パス、ステータス）を、MPA と SPA のそれぞれについて表に書き出す。
   - 最初の表示 / タスクの追加 / タスクの名前をクリック / 戻るボタン / `/tasks/2` を開いた状態で再読み込み
2. JavaScript を無効にして（本文8節の注）、両方を再読み込みし、何ができて何ができないかを確かめる。
3. SPA で http://localhost:8501/tasks/999 と http://localhost:8501/no/such/page を開き、ステータスコードと表示を確かめる。これがなぜ問題になるか（**ソフト 404**）を説明する。
4. SPA で、別のタブで同じページを開いてタスクを削除し、元のタブで何も操作しないまま見たときに、画面がどうなっているかを確かめる。MPA ではどうか。このずれが起きる理由を、「状態がどこにあるか」で説明する。

ヒント1（使うもの）: 本文2・3節（MPA と SPA で、だれが HTML を作るか）、本文3.2節（クライアント側のルーティング）、本文8節の比べる表と JavaScript を止める方法。

ヒント2（手順）:

1. 操作ごとに Network タブを見て、`Doc`（HTML のページ）と `Fetch/XHR`（JavaScript の通信）のどちらが出たかを書きます。
2. MPA では、追加は `POST` → `303` → `GET /` の3つ、SPA では `POST /api/tasks` と `GET /api/tasks` のように、ページ全体を読み直さない点に注目します。
3. ソフト 404 は、「ステータスは `200` なのに、画面には『見つかりません』」という状態です。検索エンジンや監視の道具が、どちらを信じるかを考えます。
4. 4 は、SPA の画面の一覧が「ブラウザの JavaScript の変数」にあり、サーバとは別に持っていることから考えます。

ヒント3（骨組み）: 1 の表は次の形にします。

| 操作 | MPA のリクエスト | SPA のリクエスト |
| --- | --- | --- |
| 最初の表示 | `GET /` 200 | ? |
| タスクの追加 | ? | ? |

---

## 応用

### 問題5 REST の API を設計する（考える問題）

**目的**: リソースと URL・メソッド・ステータスコードの慣習に沿って、API を設計します。第5部 第25章で、同じ慣習で実際に API を作ります。

**作るもの**: `~/dev/ch10/rest-design.md`

「プロジェクト」の中に「タスク」があり、タスクには「コメント」を付けられるアプリの API を、本文5節の慣習に沿って設計します。`~/dev/ch10/rest-design.md` に書いてください。

1. 次の操作に、メソッド・パス・成功したときのステータスを割り当てる。
   - プロジェクトの一覧 / プロジェクトを作る / プロジェクトの中のタスクの一覧 / プロジェクトにタスクを追加する / タスクを1件取る / タスクのタイトルだけを変える / タスクを削除する / タスクにコメントを付ける / タスクのコメントの一覧 / コメントを削除する / 完了したタスクだけの一覧 / タスクを別のプロジェクトに移す
2. 次の API の設計の問題を指摘し、直した設計を示す。

   | | 設計 |
   | --- | --- |
   | (a) | `GET /api/tasks/5/complete` で、タスクを完了にする |
   | (b) | `POST /api/getTasks` に `{"projectId": 3}` を送ると、一覧が返る |
   | (c) | 存在しないタスクを取ると、`200` で `{"error": "not found"}` が返る |
   | (d) | `POST /api/tasks` で作ると、`200` で `{"result": "ok"}` だけが返る |
   | (e) | `DELETE /api/tasks/5` を2回送ると、2回目は `500` になる |
   | (f) | `PUT /api/tasks/5` に `{"done": true}` だけを送ると、タイトルが消える |

3. (e) について、2回目の `DELETE` には何を返すのが良いか。「冪等」の定義（本文6.2節）と合わせて考える。

ヒント1（使うもの）: 本文5.1節の REST の表、本文5.2節の「REST らしくない設計」、本文6節の安全と冪等。

ヒント2（手順）:

1. まず名詞（リソース）を決めます: `projects`、`tasks`、`comments`。「〜の中の」は、パスを入れ子にします（`/api/projects/3/tasks`）。1件だけを指すときは、入れ子にしなくても ID で決まります（`/api/tasks/5`）。
2. 作るのは `POST`（201）、一部を変えるのは `PATCH`、消すのは `DELETE`（204）、絞り込みはクエリ（`?done=true`）です。
3. 2 の (a)〜(f) は、それぞれ「安全か」「冪等か」「名詞の URL か」「ステータスで結果を表しているか」「何を返すべきか」のどれに反しているかを考えます。

ヒント3（骨組み）: 1 は次の表に書きます。

| 操作 | メソッドとパス | 成功したとき |
| --- | --- | --- |
| プロジェクトの一覧 | `GET /api/projects` | `200` |
| プロジェクトにタスクを追加する | ? | ? |

### 問題6 問題のある MPA を直す

**目的**: 動いているように見える MPA の、設計と実装の4つの問題を、ブラウザと curl で試して見つけ、直します。本文の慣習（安全なメソッド・エスケープ・ステータスコード）を、自分で点検できるようにします。

**作るもの**: `~/dev/ch10/fixed-mpa.mjs`（`bad-mpa.mjs` のコピーを直す）。模範解答は、直すときに補助の関数を6個足しています。名前を見ると直し方のヒントになってしまうので、一覧は模範解答で見てください。関数を足さずに直してもかまいません。

[bad-mpa.mjs](bad-mpa.mjs)（8510番）は、ブラウザで普通に操作すると、ちゃんと動いているように見えます。しかし、設計と実装に**4つの問題**があります。

```sh
$ node exercises/bad-mpa.mjs     # → http://localhost:8510/
```

1. コードを読み、ブラウザと curl で試して、4つの問題を見つける。それぞれについて「どんな操作をすると、何が起きるか」を具体的に書く。
   - ヒント: 追加した後に再読み込み / 削除のリンク / タイトルに `<b>太字</b>` / 存在しない番号（`/tasks/999`）
2. コピーして `fixed-mpa.mjs` を作り、直す。確かめるスクリプト `check-mpa.sh` は、指定したファイルを 8519番で起動して12個の確認をし、終わったら止めます（直す前の `bad-mpa.mjs` では、9個が失敗します）。

   ```sh
   $ cp exercises/bad-mpa.mjs fixed-mpa.mjs
   $ bash exercises/check-mpa.sh fixed-mpa.mjs
   [OK] 1. 追加の POST に 303 と Location: / を返す
   ...
   すべて成功しました
   ```

   `bash ファイル名` は、シェルのスクリプトを実行するコマンドです。

3. 問題のうち1つは、放置すると**サーバ全体が止まります**。どの問題か、なぜ1つのリクエストの失敗でサーバ全体が止まるのかを説明する。その問題を直す以外に、「思わぬ例外が起きてもサーバ全体を止めない」ための守りを、もう一段入れる。

ヒント1（使うもの）: 本文2.3節（エスケープ）、本文6.1節（GET で消さない）、本文7.2節（PRG）、本文5.1節（405 と `Allow`）、本文2.3節の後の表の `try` / `catch`。使えないメソッドには `405` と、使えるメソッドを並べた `Allow` ヘッダを返します（`GET /tasks` と `GET /tasks/番号/delete` が対象）。

ヒント2（手順）:

1. 追加の後に再読み込み → 二重に追加される（PRG になっていない）。`'end'` の中の `sendHtml(res, 200, …)` を `303` で `/` へ戻すように変えます。
2. 削除のリンク → GET で消える。リンクを POST のフォームにし、`GET /tasks/番号/delete` は 405 にします。
3. タイトルに `<b>太字</b>` → HTML として解釈される。`escapeHtml` を作り、題名と入力欄の値（`"` も）に通します。
4. `/tasks/999` → `task` が `undefined` のまま `task.done` を読んで例外になり、サーバが止まる。`find` の結果が `undefined` なら 404 にします。
5. もう一段の守り: サーバの関数の中身を `handle(req, res)` に分け、`createServer` の中で `try` / `catch` で包んで、例外なら 500 を返します。`req.on('end', …)` の中は後で呼ばれるので、その中も `try` / `catch` で包みます。

ヒント3（骨組み）:

```js
function serverError(res, err) {
  console.error(err);
  if (!res.headersSent) {
    sendHtml(res, 500, layout('エラー', '<h1>サーバでエラーが起きました</h1>'));
  }
}

const server = http.createServer((req, res) => {
  console.log(req.method, req.url);
  try {
    handle(req, res);
  } catch (err) {
    ?;
  }
});

// handle の中、POST /tasks の 'end'
req.on('end', () => {
  try {
    addTask(res, body); // 中で 422 か、追加して redirect(res, '/')
  } catch (err) {
    serverError(res, err);
  }
});
```

### 問題7 Flask のアプリを HTTP の言葉で説明し直す（調べる問題）

**目的**: Flask のアプリを、HTTP のメソッド・ステータス・ヘッダの言葉で説明し直し、含まれている問題を見つけます。

**作るもの**: 問いの答え（ルートごとの説明と、見つけた問題）

[flask-app.py](flask-app.py) は、ログイン・タスクの一覧・追加・削除・件数を返す API がある、よくある形の Flask のアプリです。**わざと、いくつかの問題を含めてあります。**

Python の仮想環境（このフォルダだけで使うパッケージの置き場所）を `~/dev/ch10/.venv` に作り、Flask を入れて動かします。

```sh
$ python3 -m venv .venv               # .venv というフォルダに仮想環境を作る
$ source .venv/bin/activate           # 仮想環境に入る（行の先頭に (.venv) と出る）
(.venv) $ pip install flask           # Flask を入れる（仮想環境の中だけに入る）
(.venv) $ python exercises/flask-app.py
 * Serving Flask app 'flask-app'
 * Debug mode: on
WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.
 * Running on http://127.0.0.1:5010
...
```

> macOS では、5000番のポートを「AirPlay レシーバ」が使っていることがあるため、このアプリは 5010番にしています。終わったら `Ctrl + C` で止め、`deactivate` で仮想環境から抜けます。

1. ブラウザ（または curl の `-v` と `-c`・`-b`）で、次の流れを行い、**各リクエストのメソッド・パス・ステータス・`Location`・`Set-Cookie`** を表にする。
   1. ログインしていない状態で `/` を開く
   2. ログインする（パスワードは `secret`）
   3. 一覧が表示される（このときに、ページの JavaScript が送るリクエストも含める）
   4. タスクを追加する
   5. 空のタイトルで追加する（エラーの文が表示される）
2. このアプリは、本文の言葉で言うと MPA と SPA のどちらか。SSR・CSR のどちらを使っているか。一部に例外があれば、それも書く。
3. ログインした後の `session` の Cookie の値は、`.` で区切られた3つの部分からなります。最初の部分を REPL（`node` だけを打つ）で `Buffer.from('最初の部分', 'base64url').toString()` として読み、何が入っているかを確かめる。この Cookie について、次の問いに答える。
   - 利用者は、この中身を**読めるか**。**書き換えられるか**。
   - 書き換えを防いでいるのは何か（第8章2.3節）。このアプリの設定のどこが、その守りを弱くしているか。
4. このアプリの問題を、**第2部で学んだことだけを使って**、少なくとも6つ見つける。それぞれ「どの章のどの知識で分かるか」「どう直すか」を書く。
   - ヒント: テンプレートのフィルタ / 削除のリンク / ログインの後の `next` / `/api/tasks` のヘッダとログインの確認 / `app.run()` の引数 / `secret_key`
   - 確かめるのは、**自分の Mac の中で動かしているこのアプリだけ**にしてください。

ヒント1（使うもの）: 本文9節（Flask のアプリを説明し直す）、第6章（`curl -v`）、第7章（Cookie・リダイレクト）、第8章2.3節（HMAC）、第9章（CORS と `next` のオープンリダイレクト）、本文2.3節・6.1節。Cookie は `curl -c c.txt -b c.txt` で保存して送り直せます。

ヒント2（手順）:

1. 1 は、`curl -v` の `>` と `<` の行から、メソッド・パス・ステータス・`Location`・`Set-Cookie` を書き写します。ページの JavaScript が送るリクエストは、ブラウザの Network タブで見ます。
2. 2 は、「HTML をだれが作っているか」（Jinja2 のテンプレート = サーバ）と、ページの中の `fetch` の部分を分けて考えます。
3. 3 は、Cookie の値の最初の `.` までを `Buffer.from(…, 'base64url').toString()` で読み、残りの部分が何か（署名）を第8章2.3節で考えます。`secret_key` の値を見ます。
4. 4 は、ヒントの6つの所を1つずつコードで探し、「何章のどの知識で分かるか」を書きます。

ヒント3（骨組み）: 4 は次の表に書きます。

| どこ | 何が問題か | 分かる章 | 直し方 |
| --- | --- | --- | --- |
| テンプレートの `\|safe` | ? | 第10章2.3節 | ? |
| 削除のリンク | ? | ? | ? |

---

## 発展

### 問題8 POST を冪等キーで安全に送り直せるようにする

**目的**: 送り直されても二重に保存されないように、POST に冪等キー（`Idempotency-Key`）を付けて、同じキーには前の結果を返します。第5部・第6部の冪等キーの元になります。

**作るもの**: `~/dev/ch10/idempotent-api.mjs`（`slow-api.mjs` のコピーを直す）に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `isValidKey(key)` | 関数 | キーが「空白を含まない表示できる ASCII で 1〜255 文字」かを調べる | しない |
| `createWithKey(res, body, key)` | 関数 | キーが付いた POST の処理。同じキーなら前の結果を返し、初めてなら保存して覚える | しない |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[slow-api.mjs](slow-api.mjs)（8520番）は、保存に 300ms かかるタスクの API です。[retry-client.mjs](retry-client.mjs) は、250ms で返事が無ければ送り直す、よくあるクライアントです（最大4回。**中身は読まなくてよい**）。

```sh
$ node exercises/slow-api.mjs           # ターミナル1
$ node exercises/retry-client.mjs       # ターミナル2
 255ms 1回目: タイムアウト。送り直します
 506ms 2回目: タイムアウト。送り直します
 757ms 3回目: タイムアウト。送り直します
1009ms 4回目: タイムアウト。送り直します

「牛乳を買う（再送の実験）」のタスクは 4 個あります（id: 1, 2, 3, 4）
```

1. クライアントは1回も成功していないのに、タスクが4つできた理由を、ターミナル1の表示と合わせて説明する。
2. コピーして `idempotent-api.mjs` を作り、`POST /api/tasks` を `Idempotency-Key` ヘッダに対応させる。

   ```sh
   $ cp exercises/slow-api.mjs idempotent-api.mjs
   ```

   - キーが無いときは、今までどおり（毎回作る）
   - キーは、空白を含まない表示できる ASCII（`!` から `~`）で 1〜255 文字。それ以外は `400`
   - 1回目は普通に処理する。成功した結果（作ったタスク）をキーと一緒に記録する
   - 同じキー・同じボディの2回目以降は、**処理をせずに**記録した結果を `201` で返し、`Idempotent-Replayed: true` ヘッダを付ける（`Location` も1回目と同じにする）
   - 同じキーで**違うボディ**が来たら `422`
   - 1回目を**処理している間**（`setTimeout` で待っている間）に同じキーが来たら `409 Conflict`
   - 入力の誤り（`400`、`422`）になったリクエストのキーは記録しない（直した内容を、同じキーで送れるように）

   エラーのときに返す JSON（`{ "error": "…" }`。確認スクリプトはステータスだけを見ますが、模範解答はこの文です）:

   | 場面 | ステータス | `error` の文 |
   | --- | --- | --- |
   | キーの形が正しくない | `400` | `Idempotency-Key は、空白を含まない 1〜255 文字の ASCII にしてください` |
   | 同じキーで違うボディ | `422` | `この Idempotency-Key は、別の内容のリクエストで使われています` |
   | 同じキーを処理中 | `409` | `同じ Idempotency-Key のリクエストを処理中です。少し待ってから送り直してください` |

   考えなくてよいこと: 記録を消す時期、サーバの再起動、ほかの人とキーが重なること（5で考えます）。

3. 確かめる。直す前の `slow-api.mjs` では、10 個の確認のうち **6 個が失敗**します。

   ```sh
   $ bash exercises/check-idempotency.sh idempotent-api.mjs
   [OK] 1. キーが無い POST は、毎回タスクを作る
   ...
   すべて成功しました

   $ node idempotent-api.mjs                 # ターミナル1（slow-api.mjs は止めておく）
   $ node exercises/retry-client.mjs --key   # ターミナル2。タスクが1つだけになることを確かめる
   ```

4. 「処理中」の記録を、`setTimeout` の**前**ではなく、`setTimeout` の中（保存した後）で初めて付けると、どうなるか。`check-idempotency.sh` のどの確認が失敗するかを予想してから、試して確かめる。
5. この実装を本番で使うには、まだ足りないことがあります。少なくとも3つ挙げる（ヒント: サーバを再起動したら / サーバのプロセスが複数あったら / 別の利用者が同じキーを使ったら / 記録はいつまで残るか）。

ヒント1（使うもの）: 本文6.2節の冪等キーと、その後の表（`Map`・`charCodeAt`・`req.headers['idempotency-key']`）。「同じボディか」は、受け取ったボディの文字列をそのまま記録しておき、`===` で比べれば十分です。ヘッダは `res.setHeader('名前', '値')` で、`writeHead` の前に足しておけます。

ヒント2（手順）:

1. `const records = new Map();` を作ります。記録は `{ state: 'processing' か 'done', body, task }` の形にします。
2. キーの形を調べる関数 `isValidKey(key)` を作ります: 長さが 1〜255 で、すべての文字の `charCodeAt` が 33〜126。
3. キーがあるときは、`records.get(key)` で記録を見ます。無ければ1回目として処理、ボディが違えば 422、`processing` なら 409、`done` なら `Idempotent-Replayed: true` と `Location` を付けて、記録したタスクを 201 で返します。
4. 1回目の処理では、入力を確かめた**後**、`setTimeout` の**前**に `processing` を記録し、`setTimeout` の中で保存した後に `done` と `task` を記録します。入力の誤りでは何も記録しません。

ヒント3（骨組み）:

```js
function createWithKey(res, body, key) {
  if (!isValidKey(key)) {
    sendJson(res, 400, { error: 'Idempotency-Key は、空白を含まない 1〜255 文字の ASCII にしてください' });
    return;
  }
  const record = records.get(key);
  if (record === undefined) {
    createTask(res, body, key); // 中で processing → done を記録する
    return;
  }
  if (record.body !== body) { /* 422 */ return; }
  if (record.state === ?) { /* 409 */ return; }
  res.setHeader('Idempotent-Replayed', 'true');
  res.setHeader('Location', '/api/tasks/' + ?);
  sendJson(res, 201, record.task);
}
```

