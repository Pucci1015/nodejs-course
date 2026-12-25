# 第70章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part13/ch70-release-retro/exercises/` で行います。最初に `cd ~/dev/part13/ch70-release-retro/exercises` で移動してください。

| 問題 | 種類 | テーマ                                        | 使うファイル                                                                                             | 本文の節 |
| ---- | ---- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------- | -------- |
| 1    | 基本 | `/version` で返す版を決める・比べる           | [app-version.ts](app-version.ts)、[app-version.test.ts](app-version.test.ts)                             | 2.2・5.2 |
| 2    | 基本 | CI の穴を埋める                               | [ci.yml](ci.yml)、[ci.test.ts](ci.test.ts)                                                               | 4        |
| 3    | 基本 | render.yaml に、入れ忘れた環境変数が無いか    | [missing-env.ts](missing-env.ts)、[missing-env.test.ts](missing-env.test.ts)                             | 5.1      |
| 4    | 基本 | 考えて答える                                  | [predict.md](predict.md)                                                                                 | 2〜6     |
| 5    | 応用 | 公開したアプリを外から一通り確かめるコマンド  | [smoke.ts](smoke.ts)、[smoke.test.ts](smoke.test.ts)                                                     | 3.3      |
| 6    | 応用 | compose のファイルどうしのポートのぶつかり    | [compose-ports.ts](compose-ports.ts)、[compose-ports.test.ts](compose-ports.test.ts)                     | 3.1      |
| 7    | 発展 | README と docs の、切れたリンクを探すコマンド | [check-links.ts](check-links.ts)、[check-links.test.ts](check-links.test.ts)                             | 7.2      |
| 8    | 発展 | マイグレーションが「足すだけ」か調べる        | [additive-migration.ts](additive-migration.ts)、[additive-migration.test.ts](additive-migration.test.ts) | 6.2      |

**発展**（7・8）は、少し長めの問題です。できなくても、自分のアプリに進んでかまいません。

## テストの使い方

問題4以外は、ファイルを書いて、`node --test ○○.test.ts` ですべてのテストが通れば完成です。模範解答で試すには、`MODULE=../solutions/○○.ts` を付けます（例: `MODULE=../solutions/smoke.ts node --test smoke.test.ts`。問題2は `MODULE=../solutions/ci.yml`）。

- [files/](files/) は、テストが読むファイルです（アプリの `render.yaml`・`compose.yaml`・`compose.prod.yaml`・`migrations/` のコピーと、問題6の例）。書き換えなくてかまいません。
- [typecheck.ts](typecheck.ts) はテストの部品です。どのテストも最後に、書いたファイルに `tsc` のエラーが無いことを確かめます（問題2を除く）。

---

## 基本

### 問題1 `/version` で返す版を決める・比べる

**目的**: `/version` で返す版を環境変数から決め、デプロイの後に期待した版と比べます。

**作るもの**: [app-version.ts](app-version.ts) に、次の3個を書きます。

| 名前                                                           | 種類 | 何をするか                                                                   | export |
| -------------------------------------------------------------- | ---- | ---------------------------------------------------------------------------- | ------ |
| `given(v: string \| undefined): string \| undefined`           | 関数 | 空の文字を、書いていないのと同じ（`undefined`）にする                        | しない |
| `appVersion(env: Record<string, string \| undefined>): string` | 関数 | `APP_VERSION`、無ければ `RENDER_GIT_COMMIT`、どちらも無ければ `'dev'` を返す | する   |
| `sameVersion(got: string, want: string): boolean`              | 関数 | 同じ版なら `true`（コミットの短い形と長い形も同じとみなす）                  | する   |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[app-version.ts](app-version.ts) に、2つの関数を書いてください（本文 2.2節・5.2節）。

| 関数                     | 返すもの                                                                                                                |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `appVersion(env)`        | `APP_VERSION` → `RENDER_GIT_COMMIT` → `'dev'` の順に、最初に書いてあるもの。空の文字は「書いていない」と同じ            |
| `sameVersion(got, want)` | 2つともコミットの ID（`0-9a-f` だけで 7 文字以上）なら、短いほうが長いほうの頭であれば `true`。それ以外は完全に同じとき |

例:

| 呼び方                                                                   | 戻り値                                                                           |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| `appVersion({ APP_VERSION: 'abc1234' })`                                 | `'abc1234'`                                                                      |
| `appVersion({ APP_VERSION: '', RENDER_GIT_COMMIT: '0123456789abcdef' })` | `'0123456789abcdef'`（空の文字は飛ばす）                                         |
| `appVersion({})`                                                         | `'dev'`                                                                          |
| `sameVersion('abc1234', 'abc1234def567')`                                | `true`（短いほうが頭）                                                           |
| `sameVersion('abc1234', 'abc1235')`                                      | `false`                                                                          |
| `sameVersion('abc12', 'abc123456')`                                      | `false`（`abc12` は 5 文字なのでコミットの ID とみなさず、完全に同じかで比べる） |
| `sameVersion('compose', 'compose')`                                      | `true`                                                                           |

```sh
$ node --test app-version.test.ts      # 書く前は 3 個が失敗
```

ヒント1（使うもの）: `??`（`undefined` と `null` だけを飛ばす。`''` は飛ばさない）、正規表現 `/^[0-9a-f]{7,}$/` の `test`、`startsWith`。

ヒント2（手順）:

1. `''` なら `undefined` にする小さな関数 `given(v)` を作る
2. `appVersion`: `given(APP_VERSION) ?? given(RENDER_GIT_COMMIT) ?? 'dev'`
3. `sameVersion`: 2つともコミットの ID の形なら、どちらかがもう片方の頭か。そうでなければ `===`

ヒント3（骨組み）:

```ts
const given = (v: string | undefined): string | undefined => (v === undefined || v === '' ? undefined : v);

export function appVersion(env: Record<string, string | undefined>): string {
  return; /* ? */
}

const COMMIT = /^[0-9a-f]{7,}$/;

export function sameVersion(got: string, want: string): boolean {
  if (COMMIT.test(got) && COMMIT.test(want)) return; /* ? */
  return got === want;
}
```

### 問題2 CI の穴を埋める

**目的**: アプリの CI のワークフローの、消した4か所を埋めます。

**作るもの**: [ci.yml](ci.yml) の `# ここを書く` の所

[ci.yml](ci.yml) は、アプリの `.github/workflows/ci.yml` から4か所を消したものです。`# ここを書く` の所を埋めてください（本文 4節）。

- `web` のジョブの `run` を、全部 `web/` の中で動かす
- `web` のキャッシュのキーを、`web/package-lock.json` にする
- `web` の手順に、`npm ci --ignore-scripts`・`npm run check`・`npm audit --omit=dev --audit-level=high` の3つの `run`
- `e2e` は、`api` と `web` の両方が通ってから動く

```sh
$ node --test ci.test.ts               # 書く前は 3 個が失敗
```

テストは、YAML として読んで形を確かめるだけです（本文 4.2節の `show-jobs.ts` と同じ考え方）。インデントがずれると、テストの最初で例外になります。

ヒント1（使うもの）: 本文 4.1節の `ci.yml`（`api` のジョブが見本）、`defaults.run.working-directory`、`actions/setup-node` の `cache-dependency-path`、`needs`（第11部 第59章）。

ヒント2（手順）:

1. `api` のジョブを見て、同じ形の場所を `web` のジョブで探す
2. `web` に `defaults: run: working-directory: web` を書く（`run` が全部 `web/` で動く）
3. `setup-node` の `cache-dependency-path` を `web/package-lock.json` にする（`working-directory` は `uses` には効かないので、パスは `web/` から書く）
4. `web` の手順の最後に、3つの `- run:` を足す（`npm ci --ignore-scripts`・`npm run check`・`npm audit …`）
5. `e2e` に `needs: [api, web]`
6. `node show-jobs.ts ci.yml`（本文 4.2節）で、`e2e` が `[api, web]` を待つことを確かめる

ヒント3（骨組み）:

```yaml
web:
  runs-on: ubuntu-latest
  timeout-minutes: 10
  defaults:
    run:
      working-directory: # ?
  steps:
    - uses: actions/checkout@v5
    - uses: actions/setup-node@v5
      with:
        node-version: 24
        cache: npm
        cache-dependency-path: # ?
    - run: npm ci --ignore-scripts
    - run: # ?
    - run: # ?

e2e:
  needs: # ?
```

（`actions/…` の版や、ほかの行は、問題のファイルに書いてあるものをそのまま使います。）

### 問題3 render.yaml に、入れ忘れた環境変数が無いか

**目的**: `render.yaml` で、サービスに入れ忘れた環境変数が無いかを調べます。

**作るもの**: [missing-env.ts](missing-env.ts) に、次の2個を書きます。

| 名前                                                                                         | 種類 | 何をするか                                                                                            | export |
| -------------------------------------------------------------------------------------------- | ---- | ----------------------------------------------------------------------------------------------------- | ------ |
| `envKeysOf(blueprint: unknown, serviceName: string): string[]`                               | 関数 | そのサービスに渡る環境変数の名前（`envVarGroups` の分も）を返す（サービスやグループが無ければ投げる） | する   |
| `missingEnv(blueprint: unknown, serviceName: string, required: readonly string[]): string[]` | 関数 | `required` のうち、サービスに渡らないものを `required` の順に返す                                     | する   |

[missing-env.ts](missing-env.ts) に、2つの関数を書いてください（本文 5.1節）。`blueprint` は、`render.yaml` を `yaml` の `parse` で読んだものです。

- `envKeysOf(blueprint, serviceName)`: そのサービスの `envVars` の `key` と、`fromGroup` で挙げたグループの `envVars` の `key` を、重なりなしでアルファベット順に。サービスやグループが無ければ、その名前を入れた文で `Error` を投げる
- `missingEnv(blueprint, serviceName, required)`: `required` のうち、そのサービスに渡らないもの（`required` の順）

例（`blueprint` が次の形のとき）:

```ts
const blueprint = {
  envVarGroups: [{ name: 'shared', envVars: [{ key: 'SESSION_SECRET' }, { key: 'NODE_ENV' }] }],
  services: [{ name: 'app', envVars: [{ fromGroup: 'shared' }, { key: 'DATABASE_URL' }, { key: 'NODE_ENV' }] }],
};
```

| 呼び方                                                                                                       | 戻り値                                                                            |
| ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| `envKeysOf(blueprint, 'app')`                                                                                | `['DATABASE_URL', 'NODE_ENV', 'SESSION_SECRET']`（`NODE_ENV` は2回出てくるが1つ） |
| `missingEnv(blueprint, 'app', ['NODE_ENV', 'SESSION_SECRET', 'DATABASE_URL', 'REDIS_URL', 'METRICS_TOKEN'])` | `['REDIS_URL', 'METRICS_TOKEN']`                                                  |
| `envKeysOf(blueprint, 'worker')`                                                                             | `Error`: `サービス worker が render.yaml にありません`                            |

```sh
$ node --test missing-env.test.ts      # 書く前は 4 個が失敗
```

ヒント1（使うもの）: ファイルの中の `Blueprint`（Zod）の `parse`、`find`、`'key' in v`（どちらの形かの絞り込み。第7部 第36章 1節）、`Set`、`toSorted`、`filter`。

ヒント2（手順）:

1. `Blueprint.parse(blueprint)` で確かめてから、`services` からそのサービスを `find` する。無ければ `Error`
2. `envVars` を1つずつ見て、`'key' in v` なら `Set` に足す。違えば（`fromGroup`）、そのグループを探し（無ければ `Error`）、中の `key` を全部足す
3. `[...keys].toSorted()` を返す
4. `missingEnv`: `envKeysOf` の結果を `Set` にして、`required.filter((name) => !keys.has(name))`

ヒント3（骨組み）:

```ts
export function envKeysOf(blueprint: unknown, serviceName: string): string[] {
  const { envVarGroups, services } = Blueprint.parse(blueprint);
  const service = services.find((s) => s.name === serviceName);
  if (service === undefined) throw new Error(`サービス ${serviceName} が render.yaml にありません`);
  const keys = new Set<string>();
  for (const v of service.envVars) {
    if ('key' in v) {
      /* ? */
      continue;
    }
    const group = envVarGroups.find((g) => g.name === v.fromGroup);
    if (group === undefined) throw new Error(`グループ ${v.fromGroup} が render.yaml にありません`);
    /* ? グループの key を全部足す */
  }
  return [...keys].toSorted();
}
```

### 問題4 考えて答える

**目的**: 公開と運用の考え方を、本文と完成形のアプリを読んで説明します。

**作るもの**: predict.md の5つの答え

[predict.md](predict.md) の5つの問いに、本文と完成形のアプリを読んで答えてください。手元の本番の形の `NODE_ENV`、ワーカーが app を待つ理由、2つのヘルスチェック、push しただけではデプロイしない理由、列の名前を変えたいとき、を考えます。

## 応用

### 問題5 公開したアプリを外から一通り確かめるコマンド

**目的**: 公開したアプリを外から一通り確かめるコマンド（スモークテスト）を作ります。

**作るもの**: [smoke.ts](smoke.ts) に、次の7個を書きます。

| 名前                                                                              | 種類           | 何をするか                                                                             | export |
| --------------------------------------------------------------------------------- | -------------- | -------------------------------------------------------------------------------------- | ------ |
| `Ready`                                                                           | Zod のスキーマ | `/readyz` の応答（`status: 'ready'`）の Zod のスキーマ                                 | しない |
| `Version`                                                                         | Zod のスキーマ | `/version` の応答（`version`）の Zod のスキーマ                                        | しない |
| `CHECKS`                                                                          | 定数           | 確かめる5つ（`path` と、合っていれば `null`・違えば理由を返す `ok`）の配列             | する   |
| `jsonOf(body: string): unknown`                                                   | 関数           | JSON として読めなければ `undefined` を返す                                             | しない |
| `statusIs(res: Response, want: number)`                                           | 関数           | ステータスが `want` でなければ理由の文、同じなら `null` を返す                         | しない |
| `checkOne(base: string, check: (typeof CHECKS)[number]): Promise<string \| null>` | 関数           | 1つ確かめて、合っていれば `null`、違えば理由（つながらないときも、投げずに理由）を返す | しない |
| `main(argv: string[]): Promise<number>`                                           | 関数           | 終了コード（0: 全部合った、1: 合わないものがある、2: 使い方の間違い）を返す            | する   |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

本文 3.3節で `curl` で確かめた5つを、1つのコマンドにします。[smoke.ts](smoke.ts) の `CHECKS` と `main` を書いてください。

| 道             | 合っているとき                                 |
| -------------- | ---------------------------------------------- |
| `/healthz`     | 200                                            |
| `/readyz`      | 200 で、JSON の `status` が `'ready'`          |
| `/version`     | 200 で、JSON の `version` が空でない文字       |
| `/`            | 200 で、`Content-Type` が `text/html` で始まる |
| `/api/auth/me` | 401                                            |

- 1行ずつ `[OK] /healthz` か `[NG] /readyz: 503（200 のはず）` のように出す（`console.log`）。最後の行は `すべて成功しました`（終了コード 0）か `N 件失敗しました`（1）
- つながらない・5 秒たっても応答が無いときも NG にして、次へ進む（例外で止まらない）
- 引数が URL 1つでなければ、使い方を `console.error` に出して 2。URL の最後に `/` があってもよい

```sh
$ node --test smoke.test.ts            # 書く前は 4 個が失敗
$ node smoke.ts http://127.0.0.1:9913  # compose.prod.yaml を動かしているとき
```

ヒント1（使うもの）: 本文 5.2節の `scripts/wait-for-version.ts` の `ask`（`fetch` に `AbortSignal.timeout(5000)`、`try` / `catch`、`err.name === 'TimeoutError'`）、`JSON.parse` と Zod の `safeParse`、`res.headers.get('content-type')`、`URL.canParse`、`replace(/\/+$/, '')`（最後の `/` を取る）。

ヒント2（手順）:

1. `CHECKS` を `{ path, ok(res, body) }` の配列にする。`ok` は、合っていれば `null`、違えば理由の文を返す
2. 1つを確かめる `checkOne(base, check)`: `fetch` して `check.ok(res, await res.text())`。例外なら、時間切れか、つながらないかの文を返す
3. `main`: 引数を確かめ（違えば 2）、`CHECKS` を順に回して `[OK]`・`[NG]` を出し、失敗を数える
4. 最後の行を出して、0 か 1 を返す

ヒント3（骨組み）:

```ts
const statusIs = (res: Response, want: number) => (res.status === want ? null : `${res.status}（${want} のはず）`);

export const CHECKS: { path: string; ok: (res: Response, body: string) => string | null }[] = [
  { path: '/healthz', ok: (res) => statusIs(res, 200) },
  {
    path: '/readyz',
    ok: (res, body) => statusIs(res, 200) ?? (/* ? Ready.safeParse(…) */ ? null : 'status が ready ではありません'),
  },
  /* ? /version・/・/api/auth/me */
];

async function checkOne(base: string, check: (typeof CHECKS)[number]): Promise<string | null> {
  try {
    const res = await fetch(base + check.path, { signal: AbortSignal.timeout(5000), redirect: 'manual' });
    return check.ok(res, await res.text());
  } catch (err) {
    return /* ? 時間切れなら '5 秒たっても応答がありません'、ほかは 'つながりません' */;
  }
}
```

### 問題6 compose のファイルどうしのポートのぶつかり

**目的**: いくつもの compose のファイルの、Mac のポートのぶつかりを見つけます。

**作るもの**: [compose-ports.ts](compose-ports.ts) に、次の3個を書きます。

| 名前                                                                        | 種類 | 何をするか                                               | export |
| --------------------------------------------------------------------------- | ---- | -------------------------------------------------------- | ------ |
| `publishedPorts(file: string, text: string): Published[]`                   | 関数 | そのファイルが Mac に開く番号（`Published`）の配列を返す | する   |
| `clash(a: Published, b: Published)`                                         | 関数 | 2つが同じ Mac の番号を取り合うかを返す                   | しない |
| `portConflicts(list: Published[]): { hostPort: number; users: string[] }[]` | 関数 | ぶつかる番号と、取り合うサービスの配列を、番号の順に返す | する   |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

開発の `compose.yaml`、本番の形の `compose.prod.yaml`、そして次に作るアプリの compose を同時に動かすと、Mac のポートがぶつかることがあります（本文 3.1節）。[compose-ports.ts](compose-ports.ts) に2つの関数を書いてください。

- `publishedPorts(file, text)`: compose のファイル（YAML の文字）から、Mac に出しているポートを、書いてある順に。`'IP:Mac:コンテナ'` と `'Mac:コンテナ'`（IP は `'0.0.0.0'`）を読み、コンテナの番号だけのもの（`9229` や `'9229'`）は入れない
- `portConflicts(list)`: Mac の番号が同じで、IP が同じか、どちらかが `'0.0.0.0'` のもの。`{ hostPort, users }`（`users` は `'ファイル サービス'`）を、番号の小さい順に

例:

```yaml
# compose.yaml
services:
  db:
    ports: ['127.0.0.1:5434:5432']
  app:
    ports: ['9900:9900', 9229]
```

```yaml
# compose.prod.yaml
services:
  app:
    ports: ['127.0.0.1:9900:9900']
  db:
    ports: ['127.0.0.2:5434:5432']
```

| 呼び方                                        | 戻り値                                                                                                                                                                                                                   |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `publishedPorts('compose.yaml', 1つ目の文字)` | `[{ file: 'compose.yaml', service: 'db', host: '127.0.0.1', hostPort: 5434, containerPort: 5432 }, { file: 'compose.yaml', service: 'app', host: '0.0.0.0', hostPort: 9900, containerPort: 9900 }]`（`9229` は入れない） |
| `portConflicts(両方をつないだ配列)`           | `[{ hostPort: 9900, users: ['compose.yaml app', 'compose.prod.yaml app'] }]`                                                                                                                                             |

9900 は片方が `0.0.0.0` なのでぶつかり、5434 は `127.0.0.1` と `127.0.0.2` で IP が違うのでぶつかりません。

```sh
$ node --test compose-ports.test.ts    # 書く前は 3 個が失敗
```

ヒント1（使うもの）: `yaml` の `parse` とファイルの中の `ComposeFile`（Zod）、`Object.entries`、`typeof port === 'number'`、`split(':')`、`Map.groupBy`（第69章 4.3節）、`some`・`filter`・`toSorted`。

ヒント2（手順）:

1. `publishedPorts`: サービスごとの `ports` を見て、数なら飛ばす。文字なら `:` で分け、3つなら `[IP, Mac, コンテナ]`、2つなら `['0.0.0.0', Mac, コンテナ]`
2. 「ぶつかる」の関数を作る: Mac の番号が同じで、IP が同じか、どちらかが `'0.0.0.0'`
3. `portConflicts`: Mac の番号で `Map.groupBy` し、それぞれの中で「ほかのどれかとぶつかるもの」だけを残して `'ファイル サービス'` にする
4. 1つ以上残った番号だけを、番号の小さい順に返す

ヒント3（骨組み）:

```ts
const clash = (a: Published, b: Published) =>
  a.hostPort === b.hostPort && (/* ? */);

export function portConflicts(list: Published[]): { hostPort: number; users: string[] }[] {
  const byPort = Map.groupBy(list, (p) => p.hostPort);
  const out: { hostPort: number; users: string[] }[] = [];
  for (const [hostPort, same] of byPort) {
    const users = same.filter((p) => same.some((q) => q !== p && clash(p, q))).map((p) => /* ? */);
    if (users.length > 0) out.push({ hostPort, users });
  }
  return out.toSorted(/* ? */);
}
```

## 発展

### 問題7 README と docs の、切れたリンクを探すコマンド

**目的**: README と docs の、行き先が無いリンクを探すコマンドを作ります。

**作るもの**: [check-links.ts](check-links.ts) に、次の5個を書きます。

| 名前                                                     | 種類 | 何をするか                                                            | export |
| -------------------------------------------------------- | ---- | --------------------------------------------------------------------- | ------ |
| `ignored(rel: string)`                                   | 関数 | 見ないフォルダ（`node_modules` と、`.` で始まるフォルダ）の中かを返す | しない |
| `exists(p: string)`                                      | 関数 | ファイルかフォルダが有るかを返す                                      | しない |
| `brokenIn(root: string, rel: string): Promise<Broken[]>` | 関数 | 1つの `.md` の、切れたリンクを返す                                    | しない |
| `findBrokenLinks(root: string): Promise<Broken[]>`       | 関数 | `root` の下のすべての `.md` の、切れたリンクを返す                    | する   |
| `main(argv: string[]): Promise<number>`                  | 関数 | 終了コード（0: 無い、1: 有る、2: 使い方の間違い）を返す               | する   |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

本文 7.2節の `list-links.ts` を広げて、行き先が無いリンクを探すコマンドにします。[check-links.ts](check-links.ts) に `findBrokenLinks` と `main` を書いてください。決まりは、ファイルのコメントに全部書いてあります。

- `node_modules` と、`.` で始まるフォルダの中は見ない
- `http:`・`https:`・`mailto:`・`#` で始まる行き先は調べない。`#` から後ろは取り、`%E8%A8%AD…` は元の文字に戻す
- ` ``` ` で囲んだコードのブロックと、`` `…` `` の中は、リンクとみなさない
- 出力は `docs/README.md:12: adr/0002.md が見つかりません`。最後に `切れたリンクはありません`（0）か `N 個のリンクが切れています`（1）。フォルダが無いときは 2

```sh
$ node --test check-links.test.ts      # 書く前は 3 個が失敗
$ node check-links.ts ~/dev/room-booking
```

ヒント1（使うもの）: 本文 7.2節の `list-links.ts`（`readdir(root, { recursive: true })`・リンクの正規表現・`matchAll`）、`access(パス).then(() => true, () => false)`（有るか）、`decodeURIComponent`（読めない書き方で例外を投げるので `try` / `catch`）、`split('\n').entries()`、`path.resolve(root, path.dirname(rel), 行き先)`。

ヒント2（手順）:

1. `readdir` で全部の名前を取り、`.md` で終わり、`node_modules` と `.` で始まるフォルダの中でないものだけを、名前の順に残す
2. ファイルごとに1行ずつ見る。` ``` ` で始まる行が来るたびに「コードの中か」を切り替え、中なら飛ばす
3. 行から `` `…` `` を消してから、リンクを `matchAll` で探す
4. `http:` などで始まる行き先は飛ばす。`#` から後ろを取り、`decodeURIComponent` で戻す
5. そのファイルのフォルダから見て、行き先が無ければ `{ file, line, target }` を足す
6. `main`: 引数とフォルダを確かめ（違えば 2）、1つずつ出して、最後の行と 0 か 1

ヒント3（骨組み）:

````ts
let inCode = false;
for (const [i, line] of text.split('\n').entries()) {
  if (line.trimStart().startsWith('```')) {
    inCode = !inCode;
    continue;
  }
  if (inCode) continue;
  for (const m of line.replaceAll(/`[^`]*`/g, '').matchAll(LINK)) {
    const target = m[1] ?? '';
    if (SKIP.test(target)) continue;
    const bare = target.split('#')[0] ?? '';
    let decoded = bare;
    try {
      decoded = /* ? */;
    } catch {
      // 読めなければ、そのまま使う
    }
    if (!(await exists(/* ? このファイルのフォルダから見た行き先 */)))
      out.push({ file: rel.split(path.sep).join('/'), line: i + 1, target });
  }
}
````

### 問題8 マイグレーションが「足すだけ」か調べる

**目的**: マイグレーションが「足すだけ」（前の版のアプリが動き続けられる）かを、SQL から調べます。

**作るもの**: [additive-migration.ts](additive-migration.ts) に、次の2個を書きます。

| 名前                                     | 種類 | 何をするか                                                                         | export |
| ---------------------------------------- | ---- | ---------------------------------------------------------------------------------- | ------ |
| `blankOut(sql: string): string`          | 関数 | コメントと文字の中身を空白にする（中の言葉を命令と間違えないため。位置は変えない） | しない |
| `checkMigration(sql: string): Problem[]` | 関数 | 見つけた問題（`Problem`）の配列を返す                                              | する   |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

本文 6.2節の表を、コードにします。[additive-migration.ts](additive-migration.ts) に `checkMigration(sql)` を書き、前の版を壊す書き方を、文（`;` で区切った1つ）の始まりの行と理由で返してください。

| 書き方                                               | 理由（`REASONS`）                            |
| ---------------------------------------------------- | -------------------------------------------- |
| `DROP TABLE`・`DROP COLUMN`                          | `'表や列を消している'`                       |
| `RENAME`                                             | `'名前を変えている'`                         |
| `ALTER COLUMN … TYPE`                                | `'列の型を変えている'`                       |
| `SET NOT NULL`                                       | `'NOT NULL を足している'`                    |
| `ADD COLUMN … NOT NULL`（同じ文に `DEFAULT` が無い） | `'NOT NULL の列を DEFAULT 無しで足している'` |

- 大文字・小文字を区別しない。空白や改行が複数あってもよい
- `--` のコメントと `'…'` の中（`''` は `'` 1つ）は見ない。`;` で区切るときも
- アプリの `migrations/` の 001〜004 は、どれも問題なし

例:

```sql
-- DROP TABLE は使わない
ALTER TABLE rooms ADD COLUMN note text;
INSERT INTO t VALUES ('a; DROP TABLE x');
ALTER TABLE rooms
  RENAME COLUMN name TO title;
ALTER TABLE rooms ADD COLUMN floor int NOT NULL;
ALTER TABLE rooms ADD COLUMN size int NOT NULL DEFAULT 0;
```

`checkMigration` は `[{ line: 4, reason: '名前を変えている' }, { line: 6, reason: 'NOT NULL の列を DEFAULT 無しで足している' }]` を返します。

| 行   | 結果      | なぜ                                         |
| ---- | --------- | -------------------------------------------- |
| 1    | 何も無し  | コメントの中の `DROP TABLE` は見ない         |
| 3    | 何も無し  | `'…'` の中の `;` と `DROP TABLE` は見ない    |
| 4〜5 | `line: 4` | 1つの文が2行にまたがる。文の始まりの行を返す |
| 6    | `line: 6` | `NOT NULL` があり、`DEFAULT` が無い          |
| 7    | 何も無し  | `DEFAULT 0` があるので、今ある行にも値が入る |

```sh
$ node --test additive-migration.test.ts   # 書く前は 4 個が失敗
```

ヒント1（使うもの）: 1文字ずつ見るループ（`for (let i = 0; i < sql.length; i++)`）と、状態を覚える変数（`'code' | 'comment' | 'string'`）、`split(';')`、正規表現の `i`・`\s+`・`\b`（第3部 第11章 10節）、`trimStart`。

ヒント2（手順）:

1. 「コメントと文字の中を空白に置き換えた SQL」を作る（`blankOut`）。`--` でコメントに入り、改行で出る。`'` で文字に入り、`'` で出る。文字の中の `''` は2文字とも空白にして、文字のまま進む。改行は残す（行の番号が変わらない）
2. 置き換えた SQL を `;` で分ける。今の文が全体の何文字目から始まるか（`offset`）を数えておく
3. 文ごとに、頭の空白を飛ばした位置までの `\n` の数 + 1 が、文の始まりの行
4. 表の書き方ごとに正規表現を当て、当たったら `{ line, reason }` を足す（`ADD COLUMN … NOT NULL` は「同じ文に `DEFAULT` が無い」も見る）

ヒント3（骨組み）:

```ts
function blankOut(sql: string): string {
  let out = '';
  let state: 'code' | 'comment' | 'string' = 'code';
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i] ?? '';
    if (state === 'code') {
      if (ch === '-' && sql[i + 1] === '-') state = 'comment';
      else if (ch === "'") state = 'string';
      out += state === 'code' ? ch : ' ';
    } else if (state === 'comment') {
      if (ch === '\n') state = /* ? */;
      out += ch === '\n' ? '\n' : ' ';
    } else {
      if (ch === "'" && sql[i + 1] === "'") {
        out += '  ';
        i++;
      } else {
        if (ch === "'") state = /* ? */;
        out += ch === '\n' ? '\n' : ' ';
      }
    }
  }
  return out;
}
```
