# 第61章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part12/ch61-docker/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | `.dockerignore` を書く | [app/](app/)、[dockerignore.test.ts](dockerignore.test.ts) | 3.2 |
| 2 | 基本 | Dockerfile を直す | [broken/Dockerfile](broken/Dockerfile)、[broken.test.ts](broken.test.ts) | 2〜6 |
| 3 | 基本 | `HEALTHCHECK` で動かすコマンド | [healthcheck.ts](healthcheck.ts)、[healthcheck.test.ts](healthcheck.test.ts) | 6 |
| 4 | 基本 | 考えて答える（調べる問題） | [predict.md](predict.md) | 2〜8 |
| 5 | 応用 | Dockerfile を読む | [dockerfile.ts](dockerfile.ts)、[dockerfile.test.ts](dockerfile.test.ts) | 2〜5 |
| 6 | 応用 | Dockerfile を点検する | [lint-dockerfile.ts](lint-dockerfile.ts)、[lint-dockerfile.test.ts](lint-dockerfile.test.ts) | 3〜7 |
| 7 | 応用 | Compose でアプリ・PostgreSQL・Redis | compose.yaml（自分で作る）、[compose.test.ts](compose.test.ts) | 9 |
| 8 | 発展 | 3つの段階の Dockerfile | app/Dockerfile（自分で作る）、[app-image.test.ts](app-image.test.ts) | 4〜6 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

問題4以外は、ファイルを書いて（直して）、`node --test ○○.test.ts` ですべてのテストが通れば完成です。直す前に失敗するテストの数は、それぞれの問題に書いてあります。

- 模範解答で試すには、`MODULE=../solutions/○○` を付けます（問題ごとに書いてあります）。
- 問題2・7・8のテストは、ふだんは Dockerfile や compose.yaml の**中身だけ**を確かめます。`DOCKER=1` を付けると、本当に build して動かして確かめます（Docker Desktop を動かしてから。数分かかります）。
- [typecheck.ts](typecheck.ts)・[dockerignore-match.ts](dockerignore-match.ts)・[dockerfile-text.ts](dockerfile-text.ts) は、テストの部品です。書き換えなくてかまいません。
- [app/](app/) と [broken/](broken/) は、本文の `samples/app` と同じアプリです。`src/` は書き換えません。

---

## 基本

### 問題1 `.dockerignore` を書く

**目的**: イメージに入れないものを `.dockerignore` に書きます。`node_modules` や秘密のファイルを送らないので、build が速く、安全になります。

**作るもの**: [app/](app/) の `.dockerignore`

[app/](app/) に `.dockerignore` を作ってください。次のものを送らず（イメージに入れず）、ほかは送ります。

| 送らない | 送る |
| --- | --- |
| `node_modules`（中身も） | `package.json`・`package-lock.json`・`tsconfig.json` |
| `.env`・`.env.local`・`.env.production`（`.env` で始まるもの） | `src/` の中身 |
| `.git`（中身も） | `.env.example`（例のファイルだけは送る） |
| `coverage`・`dist` の中身 | |
| どの深さのフォルダでも、`.log` で終わるファイル（`npm-debug.log`・`logs/app.log`） | |

```sh
$ node --test dockerignore.test.ts     # 書く前は 12 個が失敗
$ MODULE=../solutions/app/.dockerignore node --test dockerignore.test.ts
```

テストは、パスごとに「送るか」を、Docker と同じ決まりで確かめます（[dockerignore-match.ts](dockerignore-match.ts)）。

| パス | 送るか | 当てはまる行 |
| --- | --- | --- |
| `node_modules/express/index.js` | 送らない | `node_modules` |
| `.env.production` | 送らない | `.env.*` |
| `.env.example` | 送る | `!.env.example`（後の行が勝つ） |
| `logs/app.log` | 送らない | `**/*.log`（`*.log` だけだと、これは送ってしまう） |
| `src/server.ts` | 送る | どれにも当てはまらない |

ヒント1（使うもの）: 本文 3.2節の `.dockerignore` と、その後の表（`*`・`**`・`!`）。

ヒント2（手順）:

1. `app/.dockerignore` を作り、表の「送らない」を1行に1つずつ書く。
2. `.env` で始まるものは `.env` と `.env.*` の2行。その後に `!.env.example`（順番が大事。`!` は前の行で除いたものを戻す）。
3. ログは `**/*.log`。
4. `node --test dockerignore.test.ts` で 17 個通るか確かめる。失敗したテストの名前に、送るか送らないかを間違えたパスが出る。

ヒント3（骨組み）:

```text
node_modules
.env
/* ? .env で始まるもの */
/* ? .env.example を戻す */
.git
coverage
dist
/* ? どの深さの .log でも */
```

### 問題2 Dockerfile を直す

**目的**: build も run もできるけれど本番に出せない Dockerfile を、本番の形に直します。

**作るもの**: 直した [broken/Dockerfile](broken/Dockerfile)

[broken/Dockerfile](broken/Dockerfile) は、build も run もできますが、本番には出せません。次のようになるように直してください（1つの段階のままでかまいません）。

- `FROM` は `node:24-bookworm-slim`
- `package.json` と `package-lock.json` を先にコピーしてから `npm ci`、その後で `src` をコピーする（`COPY . .` は使わない）
- `npm install` ではなく `npm ci --omit=dev`
- `ENV` で `NODE_ENV=production` と `HOST=0.0.0.0`
- `CMD` より前に `USER node`
- `CMD` は exec の形で `["node", "src/server.ts"]`

```sh
$ node --test broken.test.ts            # 直す前は 6 個が失敗（DOCKER=1 のテストは飛ばされる）
$ DOCKER=1 node --test broken.test.ts   # 本当に build して、node ユーザー・production で答え、docker stop がすぐ終わるかを見る
$ MODULE=../solutions/broken/Dockerfile node --test broken.test.ts
```

直す前の [broken/Dockerfile](broken/Dockerfile) と、直すところの対応です。

| 行 | 今 | 直した形 | 理由（本文） |
| --- | --- | --- | --- |
| 1 | `FROM node` | `FROM node:24-bookworm-slim` | 版が無いと `latest`。build した日で中身が変わる（2.2節） |
| 3 | `COPY . .` | `COPY package.json package-lock.json ./` → `RUN …` → `COPY src ./src` | ソースを変えるたびに `npm ci` からやり直しになる（3.1節） |
| 4 | `RUN npm install` | `RUN npm ci --omit=dev` | ロックファイルのとおりに、本番で要るものだけ（第60章 3節） |
| — | （無い） | `ENV NODE_ENV=production HOST=0.0.0.0` | 本番の動き、コンテナの外から届く（2.3節） |
| — | （無い） | `USER node`（`CMD` の前） | root で動かさない（6節） |
| 6 | `CMD npm start` | `CMD ["node", "src/server.ts"]` | node を PID 1 にして `SIGTERM` を受け取る（5節） |

ヒント1（使うもの）: 上の表の本文の節、本文 4.1節の Dockerfile（2つ目の段階が、ほぼこの問題の答えの形）。

ヒント2（手順）:

1. `FROM` に版を付ける。
2. `ENV` の行を `FROM` のすぐ後に足す（`名前=値` を空白で並べると1行に書ける）。
3. `COPY . .` と `RUN npm install` を、「`package.json` と `package-lock.json` をコピー → `npm ci --omit=dev` → `src` をコピー」の3行にする。
4. `CMD` の前に `USER node`、`CMD` を exec の形に。
5. `node --test broken.test.ts` の後、Docker が使えるなら `DOCKER=1` でも確かめる。

ヒント3（骨組み）:

```dockerfile
FROM /* ? */
ENV NODE_ENV=production HOST=0.0.0.0
WORKDIR /app
COPY /* ? */ ./
RUN /* ? */
COPY src ./src
EXPOSE 9817
USER /* ? */
CMD [/* ? */]
```

### 問題3 `HEALTHCHECK` で動かすコマンド

**目的**: `HEALTHCHECK` で動かすコマンドを、1行の `node -e` ではなくファイルにします。

**作るもの**: [healthcheck.ts](healthcheck.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `check(url: string, timeoutMs: number): Promise<{ ok: boolean; reason?: string }>` | 関数 | `url` に頼み、2xx なら `{ ok: true }`、そうでなければ理由つきの `{ ok: false, reason }` を返す | する |

本文 6節の `HEALTHCHECK` は、`node -e` の1行に詰め込んでいました。長くなると読みにくいので、ファイルにします。[healthcheck.ts](healthcheck.ts) の2か所を書いてください。

- `check(url, timeoutMs)`: `fetch` で GET し、状態コードが 2xx なら `{ ok: true }`、それ以外は `{ ok: false, reason: '状態コード 503' }` のように返す
  - リダイレクトはたどらない（`redirect: 'manual'`。302 は ok ではない）
  - `timeoutMs` で打ち切る（`AbortSignal.timeout`）
  - つながらない・時間切れのときも、例外を投げずに `{ ok: false, reason: 理由 }` を返す
- `import.meta.main` の中: URL は引数（`process.argv[2]`）、無ければ `http://127.0.0.1:${PORT ?? 9817}/healthz`。時間切れは環境変数 `HEALTHCHECK_TIMEOUT_MS`（既定 2000）。ok なら何も書かずに終了コード 0、ok でなければ、標準エラー出力に理由を書いて終了コード 1

```sh
$ node --test healthcheck.test.ts      # 書く前は 8 個が失敗
```

書けたら、Dockerfile では次のように使えます（イメージに `healthcheck.ts` をコピーしておく）。

```dockerfile
HEALTHCHECK --interval=10s --timeout=3s CMD ["node", "healthcheck.ts"]
```

例です（テストの中では、決まった状態コードを返す小さなサーバを相手にします）。

| 相手 | `check(url, 1000)` の結果 |
| --- | --- |
| 200 を返す | `{ ok: true }` |
| 503 を返す | `{ ok: false, reason: '状態コード 503' }` |
| 302 を返す | `{ ok: false, reason: '状態コード 302' }`（たどらない） |
| 答えない（2 秒待つ） | `{ ok: false, reason: 'TimeoutError: …' }`（例外にしない） |
| 何も待っていないポート | `{ ok: false, reason: 'TypeError: fetch failed' }` |

ヒント1（使うもの）: `fetch(url, { signal: AbortSignal.timeout(ms), redirect: 'manual' })`（第3部 第12章 8節）、`res.status`、`try` / `catch`、`process.argv[2]`・`process.env`・`process.exitCode`（第3部 第16章）。

ヒント2（手順）:

1. `check` は全体を `try` で囲み、`fetch` に2つのオプションを渡す。
2. `res.arrayBuffer()` で本文を読み切ってから（つないだままにしない）、状態コードが 200〜299 なら `{ ok: true }`、そうでなければ理由つき。
3. `catch` では、`err.name` と `err.message` を理由にして返す。
4. `import.meta.main` の中で、URL と時間を決めて `check` を呼び、ok でなければ `console.error` に理由を書き、`process.exitCode` を 1 にする。

ヒント3（骨組み）:

```ts
export async function check(url: string, timeoutMs: number): Promise<{ ok: boolean; reason?: string }> {
  try {
    const res = await fetch(url, { signal: /* ? */, redirect: /* ? */ });
    await res.arrayBuffer();
    if (res.status >= 200 && res.status < 300) return { ok: true };
    return { ok: false, reason: `状態コード ${res.status}` };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? `${err.name}: ${err.message}` : String(err) };
  }
}
```

### 問題4 考えて答える

**目的**: Docker の動きを、言葉で説明します。

**作るもの**: predict.md の6つの答え

[predict.md](predict.md) の6つの問いに答えてください。

---

## 応用

### 問題5 Dockerfile を読む

**目的**: 問題6の点検の道具のために、Dockerfile を命令の配列に分けます。

**作るもの**: [dockerfile.ts](dockerfile.ts) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `execForm(args: string): string[] \| undefined` | 関数 | JSON の文字列の配列として読めれば、その配列を返す（exec の形かを見分ける） | しない |
| `parseDockerfile(text: string): Instruction[]` | 関数 | 命令（`line`・`keyword`・`args`・`stage`、exec の形なら `exec`）の配列を返す | する |
| `finish()` | 関数 | `parseDockerfile` の中で、続きの行（`\`）を集めた1つの命令を配列に入れる。行を読むたびと最後に呼ぶ | しない（関数の中に書く） |
| `parseEnv(args: string): [string, string][]` | 関数 | `ENV` の引数を `[名前, 値]` の配列にする | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

問題6で Dockerfile を点検する道具を作るために、まず Dockerfile を命令に分ける関数を書きます。[dockerfile.ts](dockerfile.ts) に、2つの関数を書いてください。

`parseDockerfile(text)` は、`Instruction` の配列を返します。

| 決まり | 例 |
| --- | --- |
| 1つの命令は `{ line, keyword, args, stage }`。`line` は命令が始まる行（1 から）、`keyword` は大文字にそろえる | `from node:24` → `{ line: 1, keyword: 'FROM', args: 'node:24', stage: 0 }` |
| `#` で始まる行（前に空白があってもよい）と空の行は捨てる。行の番号は数え続ける | |
| 行の最後の `\` で次の行に続く。続きの途中のコメントの行も捨てる。空白は1つにまとめる | `RUN a \`（改行）`  && b` → `args: 'a && b'` |
| `stage` は、最初の `FROM` から 0、`FROM` が来るたびに 1 増える | |
| `RUN`・`CMD`・`ENTRYPOINT` の `args` が JSON の文字列の配列なら、`exec` にその配列を入れる。読めなければ `exec` を付けない | `CMD ["node", "a.ts"]` → `exec: ['node', 'a.ts']` |

`parseEnv(args)` は、`ENV` の後ろの文字列を `[名前, 値]` の配列にします。

| 形 | 例 | 結果 |
| --- | --- | --- |
| `名前=値` を空白で並べる | `NODE_ENV=production HOST=0.0.0.0` | `[['NODE_ENV', 'production'], ['HOST', '0.0.0.0']]` |
| `"…"` で囲んだ値（空白を含む・空） | `GREETING="こんにちは 世界" EMPTY=""` | `[['GREETING', 'こんにちは 世界'], ['EMPTY', '']]` |
| 古い形 `名前 値`（最初の言葉に `=` が無い。残り全部が値） | `MESSAGE hello world` | `[['MESSAGE', 'hello world']]` |

```sh
$ node --test dockerfile.test.ts       # 書く前は 10 個が失敗
```

ヒント1（使うもの）: `text.split(/\r?\n/)` と `lines.entries()`（行と番号を一緒に）、`trim`・`startsWith('#')`・`endsWith('\\')`・`slice(0, -1)`、`replace(/\s+/g, ' ')`（空白を1つに）、`/^(\S+)\s*(.*)$/.exec(…)`（最初の言葉と残り）、`JSON.parse` を `try` で（読めなければ `exec` を付けない）、`matchAll`（第3部 第11章 10節）。

ヒント2（手順）:

1. `parseDockerfile`: 「今つないでいる命令」`current`（始まりの行と、つないだ部分の配列）と、今の段階 `stage`（最初は -1）を持つ。
2. 行ごとに、空の行と `#` の行は飛ばす。`\` で終わるなら最後の1文字を取り、`current` に足す（無ければ、この行の番号で作る）。
3. `\` で終わらない行で、命令を仕上げる: 部分を空白でつなぎ、空白を1つにまとめ、最初の言葉を大文字にして `keyword`、残りを `args`。`FROM` なら `stage` を 1 足す。
4. `RUN`・`CMD`・`ENTRYPOINT` で `args` が `[` で始まり、JSON の文字列の配列として読めたら `exec` を付ける。
5. `parseEnv`: 最初の言葉に `=` が無ければ古い形。あれば `matchAll` で `名前=値` を左から取る。値は `"…"` か、空白までの文字。

ヒント3（骨組み）:

```ts
for (const [i, raw] of lines.entries()) {
  const trimmed = raw.trim();
  if (trimmed === '' || trimmed.startsWith('#')) continue;
  const continues = trimmed.endsWith('\\');
  const body = continues ? trimmed.slice(0, -1) : trimmed;
  if (current === undefined) current = { line: /* ? */, parts: [] };
  current.parts.push(body);
  if (!continues) finish(); // finish: つないで keyword・args・stage・exec を決め、result に入れ、current を undefined に
}
finish();
```

`parseEnv` の正規表現は、`"…"` の形と空白までの形を `|` で並べると1つで書けます: `/(\w+)=(?:"([^"]*)"|(\S*))/g`（`m[2]` か `m[3]` のどちらかに値が入る）。

### 問題6 Dockerfile を点検する

**目的**: 問題5の `parseDockerfile` を使い、本番に出せない書き方を見つける点検の道具を作ります。

**作るもの**: [lint-dockerfile.ts](lint-dockerfile.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `lintDockerfile(text: string): Problem[]` | 関数 | 見つけた問題（`line` と文）を、行の順に並べた配列を返す | する |

[lint-dockerfile.ts](lint-dockerfile.ts) の `lintDockerfile(text)` を書いてください。問題5の `parseDockerfile` を使い、次のことを見つけて、`{ line, message }` の配列を**行の番号の順**に返します（同じ行なら、表の順）。

| 見つけること | `line` | `message` |
| --- | --- | --- |
| `FROM` のイメージに版が無い・`:latest`（前の段階の名前・`@sha256:…` はよい） | その FROM | `FROM のイメージに版（タグ）を付けてください` |
| 最後の段階の、最後の `USER` が無い・`root` | 最後の段階の FROM | `最後の段階に USER がありません（root で動きます）` |
| `CMD`・`ENTRYPOINT` がシェルの形 | その行 | `CMD は ["node", "…"] の形（exec の形）で書いてください`（ENTRYPOINT なら `ENTRYPOINT は …`） |
| 同じ段階で、`COPY . …` の後に `npm ci`・`npm install` | その RUN | `package.json だけを先にコピーしてから npm ci してください（キャッシュが効きません）` |
| `RUN` で `npm install`（`npm i`）を使う | その RUN | `npm install ではなく npm ci を使ってください` |
| `ENV`・`ARG` の名前に `SECRET`・`PASSWORD`・`TOKEN`・`KEY` を含む（大文字小文字を問わない） | その行 | `秘密の値（名前）をイメージに入れないでください` |

```sh
$ node --test lint-dockerfile.test.ts  # 書く前は 9 個が失敗（問題5ができていないと、全部失敗）
```

書けたら、コマンドとしても使えます。

```sh
$ node lint-dockerfile.ts broken/Dockerfile
broken/Dockerfile:2: FROM のイメージに版（タグ）を付けてください
broken/Dockerfile:2: 最後の段階に USER がありません（root で動きます）
broken/Dockerfile:5: package.json だけを先にコピーしてから npm ci してください（キャッシュが効きません）
broken/Dockerfile:5: npm install ではなく npm ci を使ってください
broken/Dockerfile:7: CMD は ["node", "…"] の形（exec の形）で書いてください
```

本物の道具では、hadolint という Dockerfile の点検の道具がよく使われています（この教材では使いません）。

ヒント1（使うもの）: 問題5の `parseDockerfile`・`parseEnv`、`split(' ')`、正規表現の `test`（`/\bnpm (?:install|i)\b/`。`\b` は言葉の切れ目）、`Set`（`COPY . …` をした段階の番号を覚える）、`filter`・`at(-1)`・`sort((a, b) => a.line - b.line)`。

ヒント2（手順）:

1. 命令を1つずつ見る。`FROM` なら、`AS 名前` を覚え、イメージが前の段階の名前でなく、`@sha256:` も無く、`:版` が無いか `:latest` なら指摘。
2. `CMD`・`ENTRYPOINT` で `exec` が無ければ指摘（文の頭は `keyword` そのもの）。
3. `COPY . …` を見たら、その段階の番号を `Set` に入れる。`RUN` で `npm ci`・`npm install` があり、その段階が `Set` にあれば指摘。`npm install`・`npm i` なら、さらに指摘。
4. `ENV` は `parseEnv` の名前、`ARG` は `=` の前を、`/SECRET|PASSWORD|TOKEN|KEY/i` で調べる。
5. 最後に、最後の段階の `USER` を集め、最後のものが無いか `root` なら、その段階の `FROM` の行で指摘。
6. 全部を行の番号で並べる（`sort` は、同じ番号なら入れた順のまま）。

ヒント3（骨組み）:

```ts
const lastStage = Math.max(0, ...instructions.map((i) => i.stage));
const users = instructions.filter((i) => i.stage === lastStage && i.keyword === 'USER');
const lastUser = users.at(-1)?.args;
if (lastUser === undefined || lastUser === 'root') {
  const from = instructions.find((i) => /* ? */);
  problems.push({ line: from?.line ?? 1, message: '最後の段階に USER がありません（root で動きます）' });
}
return problems.sort(/* ? */);
```

### 問題7 Compose でアプリ・PostgreSQL・Redis

**目的**: アプリ・PostgreSQL・Redis を、Compose でまとめて動かします。

**作るもの**: `exercises/compose.yaml`

`exercises/` に `compose.yaml` を作ってください。本文 9.1節の `compose.yaml` に、Redis とデータの保存を足したものです。

- `name: ch61-exercise`。サービスは `db`・`redis`・`app` の3つ
- `db`: `postgres:18`、ユーザー `app`・パスワード `dev-only-password`・データベース `app`、`pg_isready` の healthcheck、`ports` は書かない、ボリューム `pgdata` を `/var/lib/postgresql` に（いちばん下の `volumes:` にも `pgdata:` を書く）
- `redis`: `redis:8`、`redis-cli ping` の healthcheck（第6部の `compose.yaml` と同じ）、`ports` は書かない
- `app`: `build: ./app`、ポートは `127.0.0.1:9817:9817` だけ、`DATABASE_URL` は `postgres://app:dev-only-password@db:5432/app`、`REDIS_URL` は `redis://redis:6379`、`db` と `redis` の両方が healthy になってから起動、`restart: unless-stopped`

```sh
$ node --test compose.test.ts          # 書く前は 7 個が失敗
$ DOCKER=1 node --test compose.test.ts # 問題8の app/Dockerfile ができてから。本当に起動して /readyz を見る
$ MODULE=../solutions/compose.yaml node --test compose.test.ts
```

`DOCKER=1` で動かすと、`/readyz` が `{"status":"ok","db":"ok","redis":"ok"}` になります（アプリは `REDIS_URL` があると、Redis にも `PING` します）。

ヒント1（使うもの）: 本文 9.1節の `compose.yaml` と表、第6部の `compose.yaml`（Redis の healthcheck `['CMD', 'redis-cli', 'ping']`、ボリューム）、YAML の書き方（第11部 第59章 7.1節）。

ヒント2（手順）:

1. 本文 9.1節の `compose.yaml` を `exercises/compose.yaml` にコピーし、`name` を変える。
2. `db` に `volumes: ['pgdata:/var/lib/postgresql']` を足し、ファイルのいちばん下（`services` と同じ字下げ）に `volumes:` → `pgdata:` を書く。
3. `redis` のサービスを足す（`image`・`healthcheck`。`ports` は書かない）。
4. `app` の `environment` に `REDIS_URL`、`depends_on` に `redis`（`condition: service_healthy`）を足す。
5. `node --test compose.test.ts` で確かめ、問題8ができたら `DOCKER=1` でも。

ヒント3（骨組み）:

```yaml
  redis:
    image: redis:8
    healthcheck:
      test: [/* ? */]
      interval: 2s
      timeout: 3s
      retries: 15
  app:
    # …（本文と同じ）
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: /* ? */
volumes:
  pgdata:
```

---

## 発展

### 問題8 3つの段階の Dockerfile

**目的**: 依存を入れる・型を確かめる・動かす、の3つの段階の Dockerfile を書きます。動かすイメージには、要るものだけを入れます。

**作るもの**: [app/](app/) の `Dockerfile`

[app/](app/) に `Dockerfile` を作ってください。本文 4.1節の Dockerfile を、次のように変えたものです。

- 段階は3つ以上。どれも `FROM node:24-bookworm-slim`
- 本番で要るパッケージだけを入れる段階（`npm ci --omit=dev`）と、全部のパッケージで型を確かめる段階（`npm ci` → `npm run typecheck`）を分ける。型を確かめる段階には `FROM … AS 名前` で名前を付ける
- 最後の段階は、型を確かめた段階から、`COPY --from=名前` で何かをコピーする（本文 4.1節の最後の段落）
- 最後の段階: `ENV` で `NODE_ENV=production`・`HOST=0.0.0.0`、`ARG APP_VERSION` を受け取って `ENV APP_VERSION=${APP_VERSION}`、`HEALTHCHECK` で `/healthz`、`USER node`、`CMD ["node", "src/server.ts"]`

```sh
$ node --test app-image.test.ts           # 書く前は 7 個が失敗
$ DOCKER=1 node --test app-image.test.ts  # 本当に build する。--build-arg APP_VERSION=1.2.3 で、/ が版を返すか、
                                          # TypeScript が入っていないか、healthy になるか、型のエラーで build が失敗するか
$ MODULE=../solutions/app/Dockerfile node --test app-image.test.ts
```

段階の分け方の例です。

| 段階 | 名前 | すること | 最後の段階に渡すもの |
| --- | --- | --- | --- |
| 1 | `deps` | `package*.json` をコピーして `npm ci --omit=dev` | `node_modules` |
| 2 | `check` | `npm ci`（全部）、`tsconfig.json` と `src` をコピー、`npm run typecheck` | `src`（型を確かめたもの） |
| 3 | （名前なし） | `ARG`・`ENV`・`COPY --from=…`・`USER`・`HEALTHCHECK`・`CMD` | |

ヒント1（使うもの）: 本文 4.1節の Dockerfile と表、本文 4.1節の最後の段落（使われない段階は build されない）、`ARG 名前=既定` と `${名前}`、本文 6節の `HEALTHCHECK`。

ヒント2（手順）:

1. 段階1（`deps`）を書く。`WORKDIR /app` を忘れない。
2. 段階2（`check`）を書く。ここで型のエラーがあると build が失敗する。
3. 段階3で、`ARG APP_VERSION=dev` と `ENV NODE_ENV=production HOST=0.0.0.0 APP_VERSION=${APP_VERSION}`。
4. `COPY --from=deps /app/node_modules ./node_modules`、`COPY package.json ./`、`COPY --from=check /app/src ./src`。
5. `USER node`、`HEALTHCHECK`（本文と同じ）、`CMD`。
6. `node --test app-image.test.ts`、Docker が使えるなら `DOCKER=1` でも。

ヒント3（骨組み）:

```dockerfile
FROM node:24-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN /* ? */

FROM node:24-bookworm-slim AS check
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN /* ? */

FROM node:24-bookworm-slim
ARG APP_VERSION=dev
ENV NODE_ENV=production HOST=0.0.0.0 APP_VERSION=${APP_VERSION}
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY --from=/* ? */ /app/src ./src
USER node
HEALTHCHECK /* ? 本文 6節と同じ */
CMD ["node", "src/server.ts"]
```

`ARG` は、それを書いた段階の中だけで使えるので、最後の段階に書きます。版のような秘密でない値は `ARG` から `ENV` に入れてかまいません（本文 7節の秘密の値とは違います）。

