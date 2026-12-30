# 第4部の成果物 フレームワークなしの簡易掲示板

第4部のまとめとして、**フレームワークを使わずに、`node:http` だけで掲示板を作ります**。
利用者は名前とパスワードで登録・ログインし、スレッドを立て、返信し、自分の投稿を削除できます。データは JSON のファイルに保存するので、サーバを起動し直しても消えません。

第17〜22章で作った部品を、すべて使います。`createApp` とグレースフルシャットダウン（第17章）、Router（第18章）、静的ファイル（第19章）、上限付きのフォームの読み取り（第20章）、`html` タグとページ分け（第21章）、Cookie とセッション（第22章）です。外部のパッケージは使いません（`dependencies` は空）。

第5部の Express の章では、ここで自分で作った部品が Express のどこにあたるのかを、この掲示板のコードと比べながら確かめます。第6部でデータベースを学ぶと、JSON のファイルの代わりにデータベースを使えるようになります。

| 項目 | 内容 |
| --- | --- |
| 所要時間の目安 | 2〜3時間（0節の「短く進める」。全部を自分で作ると 10〜15時間） |
| 前提 | 第17〜22章（特に各章の練習問題の模範解答）、第3部 第15章 練習問題5（`writeFileAtomic`） |
| 作るもの | `~/dev/bbs` の Git リポジトリ。`npm start` で `http://127.0.0.1:9230/` に掲示板が立ち上がるもの |
| 確かめ方 | 完成例のテスト（[solutions/test/bbs.test.mjs](solutions/test/bbs.test.mjs)）を、自分の掲示板に対して動かす。ブラウザでも使ってみる |

| フォルダ | 中身 |
| --- | --- |
| [starter/](starter/) | ひな形。完成例のうち、0節で自分で書く4つの所だけを空にしたもの |
| [solutions/](solutions/) | 完成例（`bbs` パッケージ）。外から HTTP で確かめるテスト付き |

> **読み方**
> - 作るのは、新しいフォルダ `~/dev/bbs` です（1節で作ります）。自分のコードはここに書きます。
> - 部品と完成例は、第17章でコピーした `~/dev/part04` の中にあります。1.1節では、そこから部品をコピーします。
> - 完成例を動かしてみるときは、[solutions/README.md](solutions/README.md) のとおり `~/dev/bbs-example` にコピーしてから動かします。
> - 一度に全部作ろうとせず、3.2節の順番で1つずつ作って、そのつど4節の方法とブラウザで確かめてください。

## この成果物で身につくことを、後でどこで使うか

| 身につくこと | 後で使う場面 |
| --- | --- |
| 第17〜22章の部品を組み合わせて、1つのアプリにする | 第5部（Express の中で、同じ部品がどこにあるかを比べる） |
| 認証（ログイン）と認可（自分の投稿だけ消せる） | 第5部の成果物、第10部 第51章 |
| ファイルへの書き込みを1つずつ順に行う | 第6部（データベースのトランザクション） |
| 外から HTTP だけで確かめるテスト | 第5部の成果物、第11部のテスト |

---

## 0. 短く進める（ひな形を使う）

早く次の部に進みたい人は、この節だけで終わりにしてかまいません。完成例をコピーし、**ログイン・返信・削除のハンドラ3つと、返信を保存する関数1つ**だけを自分で書きます。部品（`src/lib/`）、画面（`views.mjs`）、入力の確かめ、登録やスレッドを立てる処理は、完成したものを使います。1〜7節は、全部を自分で作りたい人のための詳しい説明です（仕様を調べるときに見ます）。

### 0.1 ひな形を用意する

```sh
$ mkdir -p ~/dev/bbs && cd ~/dev/bbs
$ git init
$ cp -R ~/dev/part04/project-bbs/solutions/. .         # 完成例をまるごとコピー（.gitignore も）
$ cp -R ~/dev/part04/project-bbs/starter/files/. .     # 書く4つの所を空にしたファイルで上書き
$ git add -A && git commit -m "ひな形"
$ npm test                                             # 書く前は 17 個のうち 4 個が失敗する
```

- `cp -R 元/. 先` は、「元」のフォルダの**中身**（`.` で始まるファイルも）を「先」にコピーします。2回目の `cp` は、同じ名前のファイルを上書きします
- 空にした所は、`// ここを書く（短く進める ①…）` の後に `throw new Error('まだ書いていません')` だけが書いてあります。この行を消して、中身を書きます
- まず `npm start` で `http://127.0.0.1:9230/` を開き、登録とスレッドを立てるところまでは動くことを確かめます（ログイン・返信・削除はまだ 500 になります）

### 0.2 書く4つの所

**目的**: 掲示板の、ログイン・返信・削除の3つのルートと、投稿を保存する `addPost` を書きます。セッション（第22章）、フォームの読み取り（第20章）、「自分のものだけ消せる」という認可を、1つのアプリでつなげるのが目的です。

**作るもの**: 下の表の4個です。どれも、ひな形のファイルに名前・引数・`export` がもう書いてあり、中身だけを書きます。新しい関数やファイルを足す必要はありません。

| | ファイル | 所 | すること | 仕様とヒント | 確かめるテスト |
| --- | --- | --- | --- | --- | --- |
| ① | `src/app.mjs` | `.post('/login', …)` | 名前とパスワードを確かめ、ID を作り直してログインにする。違えば、どちらが違うかを言わずに `/login` へ | 4.3節の表と、ヒント3の骨組み | `node --test --test-name-pattern='ログイン' test/bbs.test.mjs` |
| ② | `src/app.mjs` | `.post('/threads/:id/posts', …)` | ログインした人の返信を足し、`/threads/:id#post-:postId` へ。入力の間違いは 422 | 4.4節の表。すぐ上の `.post('/threads', …)` とほとんど同じ形 | ④まで書いてから `node --test --test-name-pattern='返信' test/bbs.test.mjs` |
| ③ | `src/app.mjs` | `.post('/posts/:id/delete', …)` | **自分の投稿だけ**を消す（他の人のものは 403） | 4.4節のヒント3の骨組み、3.5節（認可） | `node --test --test-name-pattern='削除' test/bbs.test.mjs` |
| ④ | `src/store.mjs` | `addPost({ threadId, userId, body })` | 投稿をメモリに足し、スレッドの `updatedAt` を進め、ファイルに保存する。スレッドが無ければ `null` | すぐ上の `addThread` とほとんど同じ形。3.3節 | `npm test`（17個すべて） |

`node --test --test-name-pattern='…' test/bbs.test.mjs` の `--` は、「ここから後ろは `npm` ではなく、`node --test` に渡す」という意味です。

**使うもの（思い出す）**: どれも、もう書いてあります。**Promise** のものは `await` します。

| 名前 | どこにあるか | 呼び方と返すもの | うまくいかないとき |
| --- | --- | --- | --- |
| `readPostForm(req)` | `src/app.mjs` の上のほう | **Promise**（`await` すると、フォームの `URLSearchParams`。`form.get('name')` で読む。無ければ `null`） | CSRF トークンが合わなければ `HttpError(403)` で失敗する。大きすぎれば 413 |
| `requireUser(req)` | 同じ | ログインしている人のオブジェクト `{ id, name, … }`（Promise ではない） | ログインしていなければ `HttpError(401)` を投げる |
| `findThread(id)` | 同じ | URL の `:id`（文字列）からスレッド `{ id, title, posts, … }` を返す（Promise ではない） | 無ければ `HttpError(404)` を投げる |
| `toId(s)` | 同じ | `'12'` → `12`。id の形でなければ `null`（Promise ではない） | 投げない |
| `render(req, res, status, title, body)` | 同じ | ページを返す（何も返さない） | 投げない |
| `csrfToken(req)` | 同じ | セッションの CSRF トークンの文字列（無ければ作る） | 投げない |
| `redirect(res, location, 303)` | `src/lib/send.mjs`（第17章 問題6） | `Location` を付けて返す | 投げない |
| `store.findUserByName(name)` | `src/store.mjs` | ユーザーか `null`（Promise ではない） | 投げない |
| `store.getPost(id)` | 同じ | 投稿 `{ id, threadId, userId, body, deleted, … }` か `null`（Promise ではない。`id` は数） | 投げない |
| `store.deletePost(id)` | 同じ | **Promise**（ファイルに書き終わると、投稿を返す） | 書けなければ失敗する |
| `verifyPassword(user, password)` | `src/auth.mjs` | **Promise**（`await` すると `true`・`false`）。`user` が `null` でも同じだけ時間をかけて `false` | 投げない |
| `validatePost({ body })` | `src/validate.mjs` | 間違いのオブジェクト（正しければ `{}`。間違いがあれば `{ body: '…' }`）。`Object.keys(errors).length > 0` で調べる | 投げない |
| `normalizeNewlines(s)` | 同じ | `\r\n` を `\n` にした文字列 | 投げない |
| `views.threadPage({ thread, user, csrf, values, errors })` | `src/views.mjs` | スレッドのページの中身（`render` の `body` に渡す） | 投げない |
| `req.regenerateSession()`・`req.session` | 第22章 問題7（`withSession`） | ID を作り直す・セッションの中身のオブジェクト（`req.session.userId = user.id`・`req.session.flash = '…'`） | 投げない |
| `HttpError(status, message)` | 第17章 問題5 | `throw new HttpError(403, '…')` で、そのステータスのエラーの画面になる | — |
| `this.#data`・`this.#id('post')`・`this.#stamp()`・`this.#save()` | `src/store.mjs`（④で使う） | 全部のデータ `{ users, threads, posts, nextId }`・次の番号・今の時刻の文字列・**Promise**（ファイルに書く） | `#save` は書けなければ失敗する |

①〜③の細かい決まり（4.3・4.4節の表にもあります）:

- ①: 名前は前後の空白を取る。`store.findUserByName` で探し、`await verifyPassword(user, パスワード)` が `false` なら `req.session.flash = '名前かパスワードが違います'` にして `/login` へ 303。合えば `req.regenerateSession()` → `req.session.userId = user.id` → `req.session.flash = 'ログインしました'` → `/` へ 303
- ②: 本文は `normalizeNewlines(form.get('body') ?? '')`。間違いがあれば `render(req, res, 422, thread.title, views.threadPage({ thread, user, csrf: csrfToken(req), values, errors }))`。成功したら `store.addPost({ threadId: thread.id, userId: user.id, body })` を `await` して、`/threads/スレッドの id#post-投稿の id` へ 303
- ③: `await readPostForm(req)` → `requireUser(req)` → `toId(id)` と `store.getPost` で探し、無ければ `HttpError(404, 'その投稿はありません')`、`post.userId !== user.id` なら `HttpError(403, '自分の投稿だけを削除できます')`。消したら `req.session.flash = '投稿を削除しました'` にして `/threads/投稿の threadId` へ 303

ヒント1（使うもの）: 同じファイルにある小さな道具（`readPostForm`・`requireUser`・`findThread`・`render`・`toId`）、`store` のメソッド（`findUserByName`・`getPost`・`deletePost`）、`auth.mjs` の `verifyPassword`、`validate.mjs` の `validatePost`・`normalizeNewlines`、第22章の `req.regenerateSession()`。④は `this.#data`・`this.#id('post')`・`this.#stamp()`・`this.#save()`（`addThread` で使っているもの）。

ヒント2（手順）: ②は「`readPostForm` → `requireUser` → `findThread` → 本文をそろえて `validatePost` → 間違いがあれば 422 で `views.threadPage` を返す → `store.addPost` → 303」。④は「スレッドを探す（無ければ `return null`）→ 投稿のオブジェクトを作って `posts` に `push` → `thread.updatedAt` を同じ時刻に → `await this.#save()` → 投稿を返す」。

ヒント3（骨組み）: ①と③は 4.3・4.4節の骨組みのとおりです。④は次の形です。

```js
async addPost({ threadId, userId, body }) {
  const thread = this.#data.threads.find((t) => /* ? */);
  if (!thread) return null;
  const at = this.#stamp();
  const post = { id: this.#id('post'), threadId, userId, body, createdAt: at, deleted: false };
  /* ? 投稿を足す */
  thread.updatedAt = at;
  /* ? 保存する */
  return post;
}
```

### 0.3 確かめる

```sh
$ npm test                         # 17 個すべてが通れば完成
$ npm start                        # ブラウザで、ログイン → 返信 → 自分の返信を削除、を試す
$ git add -A && git commit -m "ログイン・返信・削除を書いた"
```

書けたら、[solutions/src/app.mjs](solutions/src/app.mjs)・[solutions/src/store.mjs](solutions/src/store.mjs) と見比べます。

## 1. 準備

作業は `~/dev/bbs` で行い、Git で管理します（教材のフォルダは見本として残しておくため、そこには書きません）。

- `mkdir -p` はフォルダを作るコマンドで、`-p` は途中のフォルダもまとめて作る、すでにあってもエラーにしない、という意味です。`mkdir -p src/lib public test` のように、いくつも並べて作れます。`&&` は「前のコマンドが成功したら、次を実行する」です。
- `git init` は、このフォルダを Git のリポジトリにします（第1部 第3章）。
- `npm init -y` は、質問をせずに `package.json` を作ります（`-y` は「全部はい」）。
- `printf '…\n…\n' > .gitignore` は、`\n` を改行にして、2行の `.gitignore` を作ります。`>` は、出力をファイルに書き込みます（第1部）。

```sh
$ mkdir -p ~/dev/bbs && cd ~/dev/bbs
$ git init
$ npm init -y                     # "type": "commonjs" になるので、"module" に直す
$ mise use node@24                # このフォルダの Node.js を 24 系に固定する（mise.toml ができる。第1部 第2章6.3節）
$ mkdir -p src/lib public test
$ printf 'node_modules/\ndata/\n' > .gitignore   # データのファイルはコミットしない
```

`package.json` は、少なくとも次のようにします。

```json
{
  "name": "bbs",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node src/server.mjs",
    "test": "node --test \"test/*.test.mjs\""
  },
  "engines": { "node": ">=24" }
}
```

> `mise use` で入る Node.js のバージョンは、執筆時点の LTS の 24 系です。新しい LTS が出ていたら、それに合わせてかまいません（必ず https://nodejs.org/ で確認）。

### 1.1 自分の部品を持ってくる

第17〜22章の練習問題で作った関数を、`src/lib/` にコピーします。自分の解答でも、教材の模範解答でもかまいません。コピーしたら、ファイルの先頭の `import` のパスを、`src/lib/` の中を指すように直します（例: `'#ch17/app.mjs'` → `'./http-app.mjs'`、`'#ch18/router.mjs'` → `'./router.mjs'`。`#` の名前は `~/dev/part04/package.json` の切り替え表で決まるもので、`~/dev/bbs` では使えません）。

| コピーするもの | 元の場所 | 完成例での名前 |
| --- | --- | --- |
| `createApp`・`HttpError` | 第17章 `solutions/app.mjs` | `src/lib/http-app.mjs` |
| `sendHtml`・`sendJson`・`redirect` | 第17章 `solutions/send.mjs` | `src/lib/send.mjs` |
| `Router` と、それが使う `pattern.mjs` | 第18章 `solutions/` | `src/lib/router.mjs`・`pattern.mjs` |
| `serveStatic` と、それが使うもの | 第19章 `solutions/static.mjs`（問題6）・`etag.mjs`（問題3）・`safe-path.mjs`（問題5）、`samples/mime.mjs`。Range（問題7-2）は使わない | 同じ名前 |
| `readForm` | 第20章 `solutions/body.mjs` | `src/lib/body.mjs` |
| `html`・`raw` | 第21章 `samples/mini-html.mjs` | `src/lib/mini-html.mjs` |
| `attrs`・`queryString` | 第21章 `solutions/html-helpers.mjs` | `src/lib/html-helpers.mjs` |
| `paginate`・`pagination` | 第21章 `solutions/views.mjs` から取り出す | `src/lib/pagination.mjs` |
| `parseCookies`・`serializeCookie` | 第22章 `solutions/cookie.mjs` | `src/lib/cookie.mjs` |
| `SessionStore`・`withSession` | 第22章 `solutions/session.mjs` | `src/lib/session.mjs` |
| `writeFileAtomic` | 第3部の成果物 `project-memo-cli/solutions/src/atomic.mjs`（第15章 練習問題5） | `src/lib/atomic.mjs` |

```sh
$ cd ~/dev/bbs
$ N=~/dev/part04
$ cp $N/ch17-minimal-server/solutions/app.mjs src/lib/http-app.mjs
$ cp $N/ch18-routing/solutions/{router,pattern}.mjs src/lib/
# …残りも同じように
$ cp ~/dev/part03/project-memo-cli/solutions/src/atomic.mjs src/lib/
```

- `N=~/dev/part04` は、`N` という名前に、フォルダの場所を覚えさせます（シェルの変数）。`$N` と書くと、その場所に置き換わります。ターミナルを開き直すと消えるので、そのときはもう一度打ちます。
- `cp 元 先` はファイルをコピーします。先がフォルダ（`src/lib/`）なら、同じ名前でその中にコピーします。
- `{router,pattern}.mjs` は、`router.mjs pattern.mjs` の2つに広がる書き方です（zsh と bash の機能）。

## 2. 要件

### 2.1 画面と URL

| メソッドとパス | すること | 成功したとき |
| --- | --- | --- |
| `GET /` | スレッドの一覧。最後に書き込まれた順（新しいものが先）。20 件ずつ、`?page=2` でページを分ける。題名・立てた人・投稿の数・最後に書き込まれた時刻 | 200 |
| `GET /signup` | 登録のフォーム（`name`、`password`） | 200 |
| `POST /signup` | 登録し、そのままログインした状態にする | 303 → `/` |
| `GET /login` | ログインのフォーム（`name`、`password`） | 200 |
| `POST /login` | ログイン。違えば 303 → `/login` で、知らせを表示する | 303 → `/` |
| `POST /logout` | ログアウト | 303 → `/` |
| `GET /threads/new` | スレッドを立てるフォーム（`title`、`body`）。ログインしていなければ 303 → `/login` | 200 |
| `POST /threads` | スレッドと、その最初の投稿を作る | 303 → `/threads/:id` |
| `GET /threads/:id` | スレッドの投稿を、古い順に。ログインしていれば返信のフォーム（`body`） | 200 |
| `POST /threads/:id/posts` | 返信する | 303 → `/threads/:id#post-:postId` |
| `POST /posts/:id/delete` | 投稿を削除する。**自分の投稿だけ**（他の人のものは 403） | 303 → `/threads/:id` |
| `GET /api/threads` | スレッドの一覧の JSON（2.7節） | 200 |
| `GET /api/threads/:id` | 1つのスレッドの JSON | 200 |
| `GET /static/*` | `public/` の中のファイル（CSS） | 200 |

- 無いスレッド・投稿は 404。`/threads/abc` のように id が数でないときも 404
- ログインしていないのに書き込み（`POST /threads` など）をしようとしたら、303 → `/login`
- 投稿の要素には `id="post-投稿のid"` を付ける（返信の後の `#post-…` で、その投稿まで移動するため）

### 2.2 入力の決まり

| 項目 | 決まり | 違うとき | 完成例の説明の文 |
| --- | --- | --- | --- |
| 名前 | 英数字と `_` で 3〜20 文字。前後の空白は取る。他の人と同じ名前は不可 | 422 で、入力した値と説明を入れたフォーム | `名前は英数字と _ で 3〜20 文字にしてください`・`その名前は使われています` |
| パスワード | 8〜100 文字 | 同上 | `パスワードは 8〜100 文字にしてください` |
| 題名 | 前後の空白を取って 1 文字以上、100 文字以下 | 同上 | `題名は 1〜100 文字にしてください` |
| 本文 | 空白だけは不可。2000 文字以下。改行は `\r\n` を `\n` にそろえて保存する | 同上 | `本文は 1〜2000 文字にしてください` |
| フォームのボディ | 16KB まで | 413 | （第20章の `readBody` の JSON のまま） |

説明の文はテストでは確かめないので、自分の言葉でかまいません。ログインの失敗の知らせは、完成例では `名前かパスワードが違います`、CSRF トークンが合わないときの 403 は `フォームが古いか、別のページから送られました。ページを開き直してください`、他の人の投稿を消そうとしたときの 403 は `自分の投稿だけを削除できます` です。

文字の数は、`[...s].length`（絵文字も1文字）で数えます。

### 2.3 ログインとセッション（第22章）

- パスワードは、そのまま保存しない。salt 付きの scrypt のハッシュを保存する
- ログインの失敗の知らせは、名前が無いときも、パスワードが違うときも同じにする
- セッションの ID は推測できないもの。Cookie は `HttpOnly`・`SameSite=Lax`・`Path=/`
- 登録・ログインしたら、セッションの ID を作り直す。ログアウトでは、サーバからもセッションを消す
- **一覧やスレッドを見るだけの客には、セッションを作らない**（Cookie を送らない）。フォームを表示するとき（CSRF トークンが要るとき）に作る
- セッションはメモリに置いてよい（サーバを起動し直すと、全員ログアウトになる）

### 2.4 データの保存

- データは `DATA_DIR`（既定 `./data`）の中の JSON のファイルに保存する。ファイルの形は自由
- 書き換えたら、303 を返す**前に**ファイルに書き終える（303 の後にサーバが止まっても、書き込みが消えないように）
- 途中で落ちても壊れないように書く（`writeFileAtomic`）。2つのリクエストが同時に書いても、片方が消えないようにする（3.3節）
- 削除した投稿は、本文を消して「この投稿は削除されました」と表示する（投稿そのものは残す）

### 2.5 安全のための決まり

- 画面に出す値は、すべてエスケープする（第21章の `html` タグ）
- すべての POST のフォームに CSRF トークンを入れ、確かめる。違えば 403
- どのレスポンスにも、次のヘッダを付ける
  - `Content-Security-Policy: default-src 'self'; script-src 'none'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`（この掲示板は JavaScript を使わないので `script-src 'none'`）
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: same-origin`
- 人ごとに違うページ（ログインしているときの画面、`/api` 以外のセッションを使うページ）には `Cache-Control: no-store`

### 2.6 起動

```sh
$ npm start                              # http://127.0.0.1:9230/
$ PORT=9300 DATA_DIR=/tmp/bbs npm start  # ポートとデータの場所を変える
```

| 環境変数 | 既定 | 意味 |
| --- | --- | --- |
| `PORT` | `9230` | 待つポート（`127.0.0.1` で待つ） |
| `DATA_DIR` | `./data` | データのフォルダ。無ければ作る |
| `SESSION_TTL_MS` | `1800000`（30 分） | セッションの期限（最後に使ってから） |

`Ctrl+C`（SIGINT）や SIGTERM では、受け付け中のリクエストを終えてから止まる（第17章 7節）。

### 2.7 JSON の API（読むだけ）

```
GET /api/threads
[{ "id": 1, "title": "…", "author": "alice", "postCount": 3, "createdAt": "2026-…Z", "updatedAt": "2026-…Z" }, …]

GET /api/threads/1
{ "id": 1, "title": "…", "author": "alice", "createdAt": "…", "updatedAt": "…",
  "posts": [{ "id": 1, "author": "alice", "body": "…", "deleted": false, "createdAt": "…" }, …] }
```

- 削除した投稿の `body` は `null`
- パスワードのハッシュや salt を、API に出さない

## 3. 作り方のヒント

### 3.1 ファイルの分け方

完成例は、次のように分けています。

| ファイル | 中身 |
| --- | --- |
| `src/server.mjs` | 起動とシャットダウン。環境変数を読み、`Store`・`SessionStore`・アプリを作って `listen` する |
| `src/app.mjs` | `createBbsApp({ store, sessions, publicDir })`。Router に URL ごとの処理を書く。CSRF・ログインの確かめ・エラーの画面 |
| `src/store.mjs` | `Store`。JSON のファイルの読み書きと、ユーザー・スレッド・投稿の操作 |
| `src/views.mjs` | 画面（`layout`・`threadListPage`・`threadPage` など）。`html` タグで書く |
| `src/auth.mjs` | `hashPassword`・`verifyPassword` |
| `src/validate.mjs` | 入力の確かめ |
| `src/lib/` | 第17〜22章の部品（1.1節） |
| `public/style.css` | 見た目 |

`app.mjs` が `store` と `sessions` を引数で受け取るようにしておくと、テストで一時フォルダのデータを使ったり、第6部でデータベースの `Store` に取り替えたりしやすくなります。

### 3.2 進める順番

1. `server.mjs` と `app.mjs` で、`GET /` が「まだスレッドはありません」を返すところまで。セキュリティのヘッダも、ここで付ける
2. `store.mjs`。最初はファイルに書かず、メモリの配列だけで、一覧・スレッド・投稿の操作を作る
3. 登録・ログイン・ログアウト（`withSession`、`auth.mjs`、CSRF）
4. スレッドを立てる・返信する・削除する。入力の間違いの 422
5. `store.mjs` をファイルに保存するようにする（3.3節）
6. ページ分け、JSON の API、CSS
7. 完成例のテストを動かして、通らないところを直す

段階ごとの仕様・確かめ方・ヒントは、4節にあります。

### 3.3 ファイルへの書き込みを、1つずつ順に

2つのリクエストがほとんど同時に投稿すると、書き込みが2つ同時に始まります。それぞれが「その時点のデータ全体」を書くので、後から終わったほうが、先に終わったほうを上書きします。書いた中身が古いほうだと、投稿が1つ消えます。

完成例は、書き込みを Promise の鎖でつないで、前の書き込みが終わってから次を始めるようにしています。そのうえで、データを変える処理（配列に足す、id を進める）と、書く中身を文字にする処理を、`await` を挟まずに続けて行います。Node.js は、`await` の無いところでは他のリクエストの処理に切り替わらない（第3部 第13章）ので、2つのリクエストの変更が混ざりません。

```js
#queue = Promise.resolve();
#save() {
  const json = JSON.stringify(this.#data);        // 呼ばれた時点の中身
  const job = this.#queue.then(() => writeFileAtomic(this.#file, json));
  this.#queue = job.catch(() => {});              // 失敗しても、次の書き込みは続ける
  return job;                                     // 呼んだ側は await して、書けたか確かめる
}
```

**なぜ、これで消えないか**: 投稿A と投稿B がほとんど同時に来たとします。

| 順番 | 起きること | `#queue` |
| --- | --- | --- |
| 1 | A の処理: 配列に A を足す → `#save()` で、その時点の中身（A 入り）を `json` にする → 書き込みを鎖の後ろにつなぐ | 「空 → A を書く」 |
| 2 | A は `await` で待つ。その間に B の処理: 配列に B を足す → 中身（A と B 入り）を `json` にする → 鎖の後ろにつなぐ | 「空 → A を書く → A+B を書く」 |
| 3 | A を書き終えたら、次に A+B を書く。最後にファイルにあるのは A+B | |

鎖が無いと、2つの `writeFileAtomic` が同時に動き、遅く終わったほう（A だけの中身かもしれない）が残ることがあります。

| 書き方 | 何をするか | 例 → 結果 |
| --- | --- | --- |
| `Promise.resolve()` | すぐ終わる Promise。鎖の最初の輪 | |
| `p.then(() => 仕事())` | `p` が終わってから `仕事()` を始める Promise を返す（第12章） | 前の書き込みの後に、次の書き込み |
| `job.catch(() => {})` | 失敗しても「終わった」ことにする Promise。鎖を切らないために `#queue` にはこちらを入れる | 1回の書き込みの失敗で、後の書き込みが全部止まらない |
| `return job` | 呼んだ側は `await store.addPost(…)` で、自分の書き込みが終わる（失敗なら例外）まで待つ | 303 は書き終えてから |
| `#名前` のフィールド・メソッド | クラスの外から使えないもの（第11章5.2節） | `this.#save()` |

「名前がまだ使われていないか確かめる → ユーザーを足す」の間に `await` を挟むと、同じ名前のユーザーが2人できることがあります。確かめと追加は、`await` を挟まずに続けて行います（データベースでは「一意制約」で守ります。第6部 第30章）。

### 3.4 エラーの画面

第17章の `createApp` は、`HttpError` を JSON で返します。掲示板の画面では、HTML のエラーの画面にしたいところです。完成例は、Router の処理を `try` で包み、`HttpError` なら HTML の画面を返し、それ以外（本当のバグ）は `createApp` に任せています。`/api/` は JSON のままにします。401（ログインしていない）は、エラーの画面ではなく、303 で `/login` へ送ります。

### 3.5 認証と認可

「ログインしているか」（**認証**、だれなのか）と、「この人がこの操作をしてよいか」（**認可**）は別のものです。投稿の削除では、ログインしているかを確かめた後に、「投稿を書いた人と、ログインしている人が同じか」を確かめます。認可の確かめを忘れると、ログインさえしていれば、他の人の投稿を消せてしまいます。第10部 第51章でくわしく扱います。

## 4. 段階ごとの仕様とヒント

3.2節の順番の段階ごとに、作るもの・確かめ方・ヒントをまとめます。テストは段階ごとに一部だけ動かせます。最初に、完成例のテストを自分のフォルダにコピーしておきます（5節と同じもの）。

```sh
$ cd ~/dev/bbs
$ cp ~/dev/part04/project-bbs/solutions/test/bbs.test.mjs test/
$ node --test --test-name-pattern='^一覧(:|を)' test/bbs.test.mjs   # 段階1 のテストだけ
```

- `--test-name-pattern='…'` は、名前が合うテストだけを動かします（第2部 第7章）。中は正規表現で、`^` は「名前の頭」、`(:|を)` は「`:` か `を`」です（第3部 第11章10節）。
- テストは `src/server.mjs` を別のプロセスで起動します（127.0.0.1:9231、データは一時フォルダ）。`npm start` の掲示板とはぶつかりません。
- テストは、HTML の中の `name="csrf" value="…"`（この順の属性）で CSRF トークンを探します。フォームの隠し欄は、`<input type="hidden" name="csrf" value="…">` の形にしてください。

| 段階 | 作るもの | 動かすテスト（`--test-name-pattern`） | テストの数 |
| --- | --- | --- | --- |
| 1 | `server.mjs`・`app.mjs` の骨組み、ヘッダ | `^一覧(:\|を)` | 2 |
| 2 | `store.mjs`（メモリだけ） | （テストの代わりに `check-store.mjs`） | — |
| 3 | 登録・ログイン・ログアウト | `^(登録\|CSRF\|ログイン・)` | 4 |
| 4 | スレッド・返信・削除・422・404・413 | `^(ログインして\|スレッド\|入力\|ログインせず\|投稿\|無い\|大きすぎ)` | 7 |
| 5 | ファイルに保存 | `^データ` | 1 |
| 6 | ページ分け・JSON の API・CSS | `^(静的\|JSON\|一覧のページ)` | 3 |

### 4.1 段階1: 起動して、一覧の骨組みを返す

| 確かめること | 期待 |
| --- | --- |
| `npm start` | `http://127.0.0.1:9230/ で待っています…` と出て、止まらずに待つ |
| `curl -i http://127.0.0.1:9230/` | `200`、`Content-Type: text/html; charset=utf-8`、`Content-Security-Policy`・`X-Content-Type-Options: nosniff`・`Referrer-Policy: same-origin`、本文に `<meta charset="utf-8">` と「まだスレッドはありません」 |
| 同じ curl の応答 | `Set-Cookie` が**無い**（見るだけの客にセッションを作らない） |
| `Ctrl+C` | 「SIGINT を受け取りました。止めます」のように出て、終わる |

| 書き方 | 何をするか | 例 → 結果 |
| --- | --- | --- |
| `Number(process.env.PORT ?? 9230)` | 環境変数があればそれ、無ければ既定。環境変数は文字列なので数にする | `PORT=9300` → `9300` |
| `path.resolve(process.env.DATA_DIR ?? 'data')` | 打ったフォルダから見た絶対パスにする（第15章） | `~/dev/bbs` で → `/Users/alice/dev/bbs/data` |
| `path.join(import.meta.dirname, '..', 'public')` | このファイル（`src/`）から見た `public/` | どこで起動しても同じ場所 |
| `for (const [k, v] of Object.entries(ヘッダの表)) res.setHeader(k, v)` | 表のヘッダをまとめて付ける | 3つのヘッダ |
| `withSession(createApp(handler), sessions)` | 第22章の `withSession` で、第17章の `createApp` を包む | `req.session` が使える |

ヒント1（使うもの）: 第17章の `createApp`・`sendHtml`・グレースフルシャットダウン（7節）、第18章の `Router`、第21章の `html` タグ、第22章の `SessionStore`・`withSession`。上の表。

ヒント2（手順）:

1. `src/server.mjs`: 環境変数を読み、`new SessionStore({ ttlMs })` と `createBbsApp({ sessions, publicDir })` を作って `listen` する。SIGINT・SIGTERM で `server.close()`。
2. `src/app.mjs`: `createBbsApp` の中で `new Router().get('/', …)` を作り、`handler` でヘッダを付けてから `router.handle(req, res)`。最後に `withSession(createApp(handler), sessions)` を返す。
3. `src/views.mjs`: `layout({ title, body })` を `html` タグで書き、`<meta charset="utf-8">` を入れる。
4. `GET /` は `` sendHtml(res, 200, String(views.layout({ title: 'スレッドの一覧', body: html`<p>まだスレッドはありません</p>` }))) ``。`req.session` には何も入れない（入れると Cookie が送られる）。

ヒント3（骨組み）:

```js
// src/app.mjs
const SECURITY_HEADERS = { 'Content-Security-Policy': "default-src 'self'; …", 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin' };

export function createBbsApp({ store, sessions, publicDir }) {
  const router = new Router().get('/', (req, res) => {
    sendHtml(res, 200, String(views.layout({ title: 'スレッドの一覧', body: /* ? */ })));
  });

  async function handler(req, res) {
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) /* ? */;
    await router.handle(req, res);
  }
  return withSession(createApp(handler), sessions);
}
```

### 4.2 段階2: データの置き場所 Store（まずメモリだけ）

`Store` は、ユーザー・スレッド・投稿を持つクラスです。最初は配列に入れるだけにし、段階5でファイルに書くようにします。完成例のメソッドは次のとおりです（同じ名前にしておくと、ヒントや完成例と見比べやすくなります）。

| メソッド | 引数 | 戻り値 | 決まり |
| --- | --- | --- | --- |
| `Store.open(dir, { now })`（`static async`） | データのフォルダ、時刻を返す関数（既定 `() => new Date()`） | `Store` | 段階2では、空のデータで作るだけ |
| `addUser({ name, salt, hash })` | | 足したユーザー（`id`・`createdAt` つき）。同じ名前があれば `null` | 確かめと追加の間に `await` を挟まない |
| `findUserByName(name)`・`findUser(id)` | | ユーザーか `null` | |
| `addThread({ userId, title, body })` | | `{ thread, post }` | スレッドと最初の投稿を作る。`updatedAt` = `createdAt` |
| `addPost({ threadId, userId, body })` | | 投稿か、スレッドが無ければ `null` | スレッドの `updatedAt` を投稿の時刻にする |
| `deletePost(id)` | | 投稿か `null` | `deleted: true`、`body: ''`（投稿は残す） |
| `getPost(id)` | | 投稿か `null` | |
| `listThreads()` | | スレッドの配列（`author`・`postCount` つき） | `updatedAt` の新しい順。同じなら `id` の大きい順 |
| `getThread(id)` | | スレッド（`author`・`postCount`・`posts` つき）か `null` | `posts` は古い順、各投稿に `author` |

時刻は `now().toISOString()`（`'2026-12-01T00:00:00.000Z'` の形）で入れます。この形の文字列は、文字の順に並べると時刻の順になるので、`localeCompare` で比べられます。

**確かめ方**: `~/dev/bbs` に `check-store.mjs` を作って動かします（段階5の後も、同じ結果になります）。

```js
// 段階2の確かめ: node check-store.mjs
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { Store } from './src/store.mjs';

const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'bbs-check-'));
const store = await Store.open(dir, { now: () => new Date('2026-12-01T00:00:00Z') });

const alice = await store.addUser({ name: 'alice', salt: 's', hash: 'h' });
console.log('1:', alice);
console.log('2:', await store.addUser({ name: 'alice', salt: 's', hash: 'h' }));

const { thread, post } = await store.addThread({ userId: alice.id, title: '最初のスレッド', body: 'こんにちは' });
await store.addPost({ threadId: thread.id, userId: alice.id, body: '返信です' });
await store.deletePost(post.id);

console.log('3:', store.listThreads().map((t) => [t.id, t.title, t.author, t.postCount]));
console.log('4:', store.getThread(thread.id).posts.map((p) => [p.id, p.author, p.body, p.deleted]));
console.log('5:', store.getThread(99), await store.addPost({ threadId: 99, userId: alice.id, body: 'x' }));

await fs.rm(dir, { recursive: true });
```

```sh
$ node check-store.mjs
1: {
  id: 1,
  name: 'alice',
  salt: 's',
  hash: 'h',
  createdAt: '2026-12-01T00:00:00.000Z'
}
2: null
3: [ [ 1, '最初のスレッド', 'alice', 2 ] ]
4: [ [ 1, 'alice', '', true ], [ 2, 'alice', '返信です', false ] ]
5: null null
```

**なぜこの出力になるか**:

- 1・2: 1回目の `alice` は足され、`id` は 1。2回目は同じ名前があるので `null` です。
- 3: スレッドは1つで、投稿は最初の投稿と返信の2つ（消した投稿も数に入ります）。
- 4: 消した投稿（id 1）は、本文が `''`、`deleted` が `true` で残っています。返信（id 2）はそのままです。
- 5: id 99 のスレッドは無いので、どちらも `null` です。
- `mkdtemp` は、一時フォルダの中に、名前の重ならないフォルダを作ります（第15章）。最後に `rm` で消しています。

| 書き方 | 何をするか | 例 → 結果 |
| --- | --- | --- |
| `static async open(…)` | `new` の代わりに呼ぶ、作るための関数。中で `await` できる（段階5でファイルを読む） | `await Store.open(dir)` |
| `this.#data.nextId[kind]++` | 今の番号を返してから 1 増やす | 1 回目 `1`、2 回目 `2` |
| `arr.find((x) => …) ?? null` | 見つからなければ `undefined` なので、`null` にそろえる | |
| `arr.filter(…).length` | 条件に合う数 | 投稿の数 |
| `{ ...t, author }` | `t` をコピーして `author` を足す（第11章6.2節）。元のデータは変えない | |
| `b.updatedAt.localeCompare(a.updatedAt) \|\| b.id - a.id` | 新しい順、同じなら id の大きい順（第11章7.2節） | |

ヒント1（使うもの）: 上の2つの表、`find`・`filter`・`map`・`sort`（第11章7節）、`toISOString`（第11章1.7節）。

ヒント2（手順）:

1. `const EMPTY = () => ({ nextId: { user: 1, thread: 1, post: 1 }, users: [], threads: [], posts: [] });` を作る。
2. コンストラクタで `#data`・`#now` を持つ。`open` は `return new Store(dir, EMPTY(), now)`。
3. `#id(kind)` と `#stamp()`（`this.#now().toISOString()`）の小さなメソッドを作る。
4. 足すメソッドは「オブジェクトを作る → `push` する → 返す」。`async` にしておく（段階5で `await this.#save()` を足す）。
5. `listThreads`・`getThread` は、`author` と `postCount` を足した**コピー**を返す。

ヒント3（骨組み）:

```js
export class Store {
  #data;
  #now;
  constructor(dir, data, now) {
    this.#data = data;
    this.#now = now;
  }
  static async open(dir, { now = () => new Date() } = {}) {
    return new Store(dir, EMPTY(), now);
  }
  #id(kind) {
    return this.#data.nextId[kind]++;
  }
  async addUser({ name, salt, hash }) {
    if (this.findUserByName(name)) return null;
    const user = { id: this.#id('user'), name, salt, hash, createdAt: /* ? */ };
    this.#data.users.push(user);
    return user;
  }
  listThreads() {
    return this.#data.threads
      .map((t) => ({ ...t, author: /* ? */, postCount: /* ? */ }))
      .sort((a, b) => /* ? */);
  }
  // findUserByName・findUser・addThread・addPost・deletePost・getPost・getThread も同じように
}
```

### 4.3 段階3: 登録・ログイン・ログアウト

| リクエスト | 成功 | 失敗 |
| --- | --- | --- |
| `GET /signup`・`GET /login` | 200 のフォーム（`name`・`password`・隠し欄の `csrf`）。このときセッションを作る | |
| `POST /signup` | 303 → `/`。ID を作り直し、`req.session.userId` を入れる。一覧に名前と「ログアウト」 | CSRF が違う → 403。名前・パスワードの間違い、同じ名前 → 422 で、入力した名前と説明を入れたフォーム |
| `POST /login` | 303 → `/`。ID を作り直す | 名前が無い・パスワードが違う → どちらも 303 → `/login`、知らせ「名前かパスワードが違います」 |
| `POST /logout` | 303 → `/`。セッションをサーバからも消す（その ID ではもうログインしていない） | CSRF が違う → 403 |

| 書き方 | 何をするか | 例 → 結果 |
| --- | --- | --- |
| `promisify(crypto.scrypt)` | コールバックの `scrypt` を Promise を返す関数にする（第12章） | `await scrypt(password, salt, 32)` → 32 バイトの Buffer |
| `hashPassword(password)` | salt（16 バイトの乱数）とハッシュを、base64url の文字列で返す（JSON に入れるため） | `{ salt: 'Zx…', hash: 'k3…' }` |
| `verifyPassword(user, password)` | 保存した salt で計算し直して `timingSafeEqual` で比べる。`user` が `null` でもダミーで同じだけ計算して `false` | 第22章6.1・6.4節 |
| `req.session.csrf ??= newSessionId()` | 無いときだけ作って入れ、値を返す（`??=` は「`null`・`undefined` なら入れる」） | 2回目は同じ値 |
| `Buffer.from(s, 'base64url')` | base64url の文字列を Buffer に戻す | |

ヒント1（使うもの）: 第22章の `withSession`（`req.regenerateSession()`・`req.destroySession()`）、問題3の CSRF の考え方、本文6節と `samples/login-demo.mjs`、第20章の `readForm`、上の表。

ヒント2（手順）:

1. `src/auth.mjs` に `hashPassword`・`verifyPassword` を書く。
2. `src/validate.mjs` に `validateSignup({ name, password })` を書く。間違いがあれば `{ name: '説明', password: '説明' }` のように項目ごとの説明を返し、無ければ `{}`。
3. `app.mjs` に `csrfToken(req)`（上の表の `??=`）と、`readPostForm(req)`（`readForm` してから CSRF を確かめ、違えば `HttpError(403, …)`）を書く。
4. `POST /signup`: 入力を確かめる → `hashPassword` → `store.addUser`（`null` なら「その名前は使われています」）→ `req.regenerateSession()` → `req.session.userId = user.id` → 303。
5. `POST /login`: `store.findUserByName` → `verifyPassword(user, password)` が `false` なら知らせを入れて 303 → `/login`。正しければ `regenerateSession` して 303 → `/`。
6. `layout` に、ログインしていれば名前とログアウトのボタン（フォームと隠し欄）を出す。

ヒント3（骨組み）:

```js
.post('/login', async (req, res) => {
  const form = await readPostForm(req);
  const user = store.findUserByName((form.get('name') ?? '').trim());
  if (!(await verifyPassword(user, form.get('password') ?? ''))) {
    req.session.flash = /* ? */;
    return redirect(res, '/login', 303);
  }
  /* ? ID を作り直す */
  req.session.userId = user.id;
  redirect(res, '/', 303);
})
```

### 4.4 段階4: スレッド・返信・削除

| リクエスト | 成功 | 失敗 |
| --- | --- | --- |
| `GET /threads/new` | 200 のフォーム（`title`・`body`） | ログインしていない → 303 → `/login` |
| `POST /threads` | 303 → `/threads/:id` | ログインしていない → 303 → `/login`。入力の間違い → 422 で、入力した値（`value="題名だけ"` など）と説明 |
| `GET /threads/:id` | 200。投稿を古い順に、各投稿に `id="post-投稿のid"`。題名・本文はエスケープ、本文の改行は `\n` | 無い・`abc` → 404 |
| `POST /threads/:id/posts` | 303 → `/threads/:id#post-:postId` | 上と同じ |
| `POST /posts/:id/delete` | 303 → `/threads/:id`。その投稿は「この投稿は削除されました」 | 他の人の投稿 → 403。無い → 404 |
| 16KB より大きいフォーム | | 413 |

| 書き方 | 何をするか | 例 → 結果 |
| --- | --- | --- |
| `/^[1-9][0-9]{0,9}$/.test(s) ? Number(s) : null` | id として正しい数の文字だけを数にする（`01`・`1e3`・`abc` は `null`） | `'12'` → `12` |
| `s.replace(/\r\n?/g, '\n')` | `\r\n` と `\r` を `\n` にそろえる（第11章10.5節） | `'a\r\nb'` → `'a\nb'` |
| `[...s].length` | 文字の数（絵文字も1文字。第11章1.6節） | |
| `throw new HttpError(403, '…')` | ハンドラの途中で、そのステータスの応答にする（第17章） | |
| `Object.keys(errors).length > 0` | 説明が1つでもあるか | |

ヒント1（使うもの）: 第18章の `Router` の `:id`、第20章の `readForm(req, { limit })`、第21章の `html` タグ（エスケープは自動）、2.2節の表、3.4節（エラーの画面）、3.5節（認可）、上の表。

ヒント2（手順）:

1. `requireUser(req)`: ログインしていなければ `HttpError(401, …)` を投げ、していればユーザーを返す。`handler` の `catch` で、401 なら知らせを入れて 303 → `/login` にする（3.4節）。
2. `findThread(id)`: id を数にして `store.getThread`。無ければ `HttpError(404, …)`。
3. `POST /threads`: `readPostForm` → `requireUser` → 題名は `trim()`、本文は改行をそろえる → `validateThread` → 間違いがあれば 422 でフォームを返す → `store.addThread` → 303。
4. 削除: `readPostForm` → `requireUser` → `store.getPost` が無ければ 404 → **`post.userId !== user.id` なら 403** → `store.deletePost` → 303。
5. `threadPage` では、`post.deleted` なら本文の代わりに「この投稿は削除されました」を出す。本文の改行は、CSS の `white-space: pre-wrap`（`public/style.css` に `.post .body { white-space: pre-wrap; }`）で見せる。`<br>` を作らない。`style="…"` の属性は、2.5節の CSP が止めるので使わない。

ヒント3（骨組み）:

```js
.post('/posts/:id/delete', async (req, res, { id }) => {
  await readPostForm(req);
  const user = requireUser(req);
  const post = toId(id) && store.getPost(toId(id));
  if (!post) throw new HttpError(404, 'その投稿はありません');
  if (/* ? 自分の投稿でない */) throw new HttpError(403, '自分の投稿だけを削除できます');
  await store.deletePost(post.id);
  redirect(res, /* ? */, 303);
})
```

### 4.5 段階5: ファイルに保存する

| 確かめること | 期待 |
| --- | --- |
| 投稿してからサーバを止めて、もう一度 `npm start` | 投稿が残っている。ログインはやり直し（セッションはメモリ） |
| `cat data/bbs.json` | `users`・`threads`・`posts` が入った JSON。パスワードそのものは無い（salt とハッシュだけ） |
| 中身が壊れた `bbs.json` で起動 | 例外で止まる（黙って空にすると、データが消える） |

| 書き方 | 何をするか |
| --- | --- |
| `fs.mkdir(dir, { recursive: true })` | フォルダを作る。もうあってもエラーにしない（第15章） |
| `JSON.parse(await fs.readFile(file, 'utf8'))` と `err.code === 'ENOENT'` | 読む。ファイルが無いときだけ空で始める（第15章） |
| `writeFileAtomic(file, json)` | 一時ファイルに書いてから名前を変える、壊れない書き込み（第15章 練習問題5） |
| 3.3節の `#save()` | 書き込みを1つずつ順に |

ヒント1（使うもの）: 3.3節のコードと表、第15章の `fs/promises` とエラーの code、`writeFileAtomic`。

ヒント2（手順）:

1. `open` で `bbs.json` を読む。`ENOENT` なら空、それ以外の例外はそのまま投げる。
2. 3.3節の `#save()` をクラスに入れる。
3. データを変えるメソッド（`addUser`・`addThread`・`addPost`・`deletePost`）の最後、`return` の前に `await this.#save();` を足す。データを変えてから `#save()` を呼ぶまでの間に、`await` を入れない。
4. `node check-store.mjs` が段階2と同じ結果になることを確かめてから、テスト（`^データ`）を動かす。

ヒント3（骨組み）:

```js
static async open(dir, { now = () => new Date() } = {}) {
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, 'bbs.json');
  let data;
  try {
    data = JSON.parse(await fs.readFile(file, 'utf8'));
  } catch (err) {
    if (/* ? 無いのではない */) throw err;
    data = EMPTY();
  }
  return new Store(file, data, now);
}
```

### 4.6 段階6: ページ分け・JSON の API・CSS

| リクエスト | 期待 |
| --- | --- |
| `GET /?page=2` | 21 件目から 40 件目。「前へ」「次へ」のリンク |
| `GET /api/threads` | 2.7節の形の配列（`Content-Type: application/json`） |
| `GET /api/threads/1` | 2.7節の形。消した投稿の `body` は `null`。`salt`・`hash` は出さない |
| `GET /static/style.css` | 200、`text/css`。`/static/../package.json` は 404 |

| 書き方 | 何をするか | 例 → 結果 |
| --- | --- | --- |
| `paginate(配列, { page, perPage })` | 第21章 練習問題6。そのページの分と、ページの数 | |
| `arr.map(({ id, title, … }) => ({ id, title, … }))` | 出す項目だけを取り出す（分割代入。第11章6.1節）。出さない項目は書かない | パスワードのハッシュを出さない |
| `serveStatic(path.resolve(publicDir), { mount: '/static' })` | 第19章。`..` で外に出られない | |
| `new Intl.DateTimeFormat('ja-JP', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Tokyo' }).format(new Date(iso))` | ISO の時刻を、日本の時刻の読みやすい形にする | `'2026-12-01T00:00:00.000Z'` → `'2026/12/01 9:00'` |

ヒント1（使うもの）: 第21章の `paginate`・`pagination`、第17章の `sendJson`、第19章の `serveStatic`、上の表。

ヒント2（手順）:

1. 一覧は `paginate(store.listThreads(), { page: req.query.get('page') ?? 1, perPage: 20 })` の結果を `threadListPage` に渡す。
2. API は、2.7節に書いてある項目だけを、新しいオブジェクトに入れ直して `sendJson` する（`...t` でまるごと出さない）。
3. `/static/*` は `serveStatic` に任せる。`public/style.css` を書く。
4. 最後に `npm test` で 17 個すべてを動かす。

ヒント3（骨組み）:

```js
.get('/api/threads/:id', (req, res, { id }) => {
  const t = findThread(id);
  sendJson(res, 200, {
    id: t.id, title: t.title, author: t.author, createdAt: t.createdAt, updatedAt: t.updatedAt,
    posts: t.posts.map((p) => ({ id: p.id, author: p.author, body: /* ? 消していれば null */, deleted: p.deleted, createdAt: p.createdAt })),
  });
})
```

## 5. 確かめ方

完成例のテストをコピーして、自分の掲示板に対して動かします。テストは、サーバを別のプロセスで起動し（`127.0.0.1:9231`、データは一時フォルダ）、HTTP だけで確かめます。中の作りが完成例と違っていても、2節の要件を満たしていれば通ります。

```sh
$ cp ~/dev/part04/project-bbs/solutions/test/bbs.test.mjs test/
$ npm test
```

完成例は 17 個のテストがすべて通ります。テストが確かめていないこと（見た目、使いやすさ、同時に書き込んだときに消えないか）は、ブラウザで使って確かめてください。2つのブラウザ（または通常のウィンドウとシークレットウィンドウ）で、別の人として登録して、返信し合ってみると良いでしょう。

## 6. もっとやるなら

- 投稿を編集できるようにする（自分の投稿だけ。編集した時刻も表示する）
- 題名で検索する（`?q=`。ページのリンクに `q` を残す。第21章 練習問題6）
- 同じ人が短い時間にたくさん書き込めないようにする（1分に5件まで、など）
- セッションをファイルに保存して、サーバを起動し直してもログインしたままにする
- 第21章 練習問題7のテンプレートエンジンで、画面を `views/*.html` のファイルに分ける

## 7. Flask で作るなら

Flask なら、`@app.route` と `render_template`、`session`、`flash`、Flask-WTF（CSRF）、`werkzeug.security`（パスワード）で、同じものが短く書けます。第4部で自分で作ったのは、まさにその「短く書ける」部分の中身です。

| この成果物 | Flask |
| --- | --- |
| `Router`（第18章） | `@app.route('/threads/<int:id>')` |
| `serveStatic`（第19章） | `static/` フォルダ |
| `readForm`（第20章） | `request.form` |
| `html` タグ（第21章） | Jinja2 のテンプレート |
| `withSession`（第22章） | `session` |
| `checkCsrf` | Flask-WTF |
| `hashPassword` | `generate_password_hash` |
| `Store` | SQLite と SQLAlchemy など（第6部） |

---

前の章: [第22章 Cookie とセッションを自作する](../ch22-cookie-session/README.md) ／ 第4部の目次: [../README.md](../README.md)
