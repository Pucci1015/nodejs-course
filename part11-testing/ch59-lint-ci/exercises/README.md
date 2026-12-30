# 第59章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part11/ch59-lint-ci/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | 書くもの | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- | --- |
| 1 | 基本 | コード | ESLint の指摘を、ルールを止めずに直す | [lint-me/lint-me.ts](lint-me/lint-me.ts)、[lint-me.test.ts](lint-me.test.ts) | 2・3 |
| 2 | 基本 | 設定 | 場所ごとに決まりを変える ESLint の設定 | [config-practice/eslint.config.js](config-practice/eslint.config.js)、[config-practice.test.ts](config-practice.test.ts) | 2.3・2.4 |
| 3 | 基本 | 設定 | GitHub Actions のワークフロー | [ci.yml](ci.yml)、[ci.test.ts](ci.test.ts) | 7.1・7.2 |
| 4 | 基本 | 答え | 考えて答える | [predict.md](predict.md) | 2・5・6・7 |
| 5 | 応用 | コード | `…ByTestId` を見つける ESLint のルール | [rules/prefer-role-query.ts](rules/prefer-role-query.ts)、[prefer-role-query.test.ts](prefer-role-query.test.ts) | 4 |
| 6 | 応用 | 設定 | PostgreSQL と E2E のジョブを足したワークフロー | [ci-full.yml](ci-full.yml)、[ci-full.test.ts](ci-full.test.ts) | 7.3 |
| 7 | 応用 | コード | ESLint の結果を、GitHub の注釈に変える | [annotate.ts](annotate.ts)、[annotate.test.ts](annotate.test.ts) | 9 |
| 8 | 発展 | コード | 「決まった時間だけ待つ」を見つけるルール | [rules/no-fixed-wait.ts](rules/no-fixed-wait.ts)、[no-fixed-wait.test.ts](no-fixed-wait.test.ts) | 4、第58章 7節 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

- どの問題も、`node --test ○○.test.ts` で、すべて通れば完成です（問題4を除く）。テストのファイルは書き換えません。
- 模範解答は `MODULE=../solutions/… node --test ○○.test.ts` で試せます（第56章と同じ）。
- 直す前（ひな形のまま）に失敗する数は、問題1が 6 個のうち 5 個、問題2が 4 個のうち 3 個、問題3が 5 個のうち 4 個、問題5が 11 個のうち 6 個、問題6が 8 個すべて、問題7が 6 個すべて、問題8が 11 個のうち 5 個です。
- 問題3・6のワークフローは、テストが YAML として読んで形を確かめるだけで、GitHub で動かすわけではありません。自分のリポジトリで動かしてみるのは、成果物（[../../project-task-quality/README.md](../../project-task-quality/README.md)）で行います。

---

## 基本

### 問題1 ESLint の指摘を、ルールを止めずに直す

**目的**: ESLint の指摘を、ルールを止めずにコードを直して消します。

**作るもの**: 直した [lint-me/lint-me.ts](lint-me/lint-me.ts)

[lint-me/lint-me.ts](lint-me/lint-me.ts) には、ESLint の指摘が7個あります。まず、指摘を見てください。

```sh
$ cd lint-me
$ npx eslint lint-me.ts
…/lint-me/lint-me.ts
  14:15  error  Capturing group number 1 is defined but never used  regexp/no-unused-capturing-group
  14:16  error  This quantifier can reach itself via the loop '([a-z]+)*'. … This is going to cause exponential backtracking resulting in exponential worst-case runtime behavior  regexp/no-super-linear-backtracking
  21:18  error  Expected '===' and instead saw '=='  eqeqeq
  27:9   error  'unused' is assigned a value but never used  @typescript-eslint/no-unused-vars
  28:3   error  Unsafe return of a value of type `any`  @typescript-eslint/no-unsafe-return
  32:8   error  Async function 'sendMember' has no 'await' expression  @typescript-eslint/require-await
  33:3   error  Promises must be awaited, … @typescript-eslint/no-floating-promises

✖ 7 problems (7 errors, 0 warnings)
$ cd ..
```

要件:

- 指摘を0個にする。`eslint-disable` のコメントは使わない。ESLint の設定（`lint-me/eslint.config.js`）は書き換えない
- 関数の動きは次のとおりにする

| 関数 | 動き |
| --- | --- |
| `isTag(text)` | `node-24` のような「小文字が1文字以上、`-`、数字が1文字以上」なら `true`。`-24`・`node`・`Node-24` は `false`。合わない長い文字列（`a` を 28 個並べて `!`）でも、すぐ（100ms 未満で）答える |
| `ageLabel(member)` | `age` が `null` なら「年齢なし」。`0` なら「0 歳」 |
| `parseMembers(text)` | JSON を読み、`MemberSchema` の配列として確かめて返す。形が合わなければ例外 |
| `sendMember(member)` | 送り終わるまで待つ。`fetch` の失敗は、呼んだ側に届く（`await mod.sendMember(…)` が例外になる） |

```sh
$ node --test lint-me.test.ts
```

指摘と、直し方の対応です（7個とも、本文で同じ指摘を直しています）。

| 指摘 | 原因 | 直し方 | 本文 |
| --- | --- | --- | --- |
| 14 行目 `regexp/…` の2つ | `([a-z]+)*` は、同じ文字列を何通りにも分けられ、0回のくり返しなら `-24` にも合う | くり返しをやめて `[a-z]+` だけにする（かっこも要らない） | 3.1節 |
| 21 行目 `eqeqeq` | `== null` | `=== null`（型は `number \| null` なので `undefined` は来ない） | 2.3節 |
| 27 行目 `no-unused-vars` | `unused` を読んでいない | 消す | 2.2節 |
| 28 行目 `no-unsafe-return` | `JSON.parse` の `any` をそのまま返す | `z.array(MemberSchema).parse(…)` で確かめて返す | 2.2節 |
| 32・33 行目 | `fetch` を待っていない | `await fetch(…)` | 2.2節 |

ヒント1（使うもの）: 上の表の本文の節、`z.array(スキーマ).parse(値)`（第7部 第38章。形が合わなければ例外）、`(?:…)` と「分け方が1通りに決まる書き方」（本文 3.1節）。

ヒント2（手順）:

1. `cd lint-me` で `npx eslint lint-me.ts` を打ち、7個の指摘を見る。
2. 表の上から1つずつ直し、直すたびに `npx eslint lint-me.ts` で数が減ることを確かめる。
3. `cd ..` に戻り、`node --test lint-me.test.ts` で6個すべて通ることを確かめる（`isTag('-24')` が `false` になるか、長い文字列ですぐ答えるか、`sendMember` の失敗が届くか、も確かめている）。

ヒント3（骨組み）:

```ts
const TAG = /^/* ? 小文字が1文字以上 */-\d+$/;

export function ageLabel(member: Member): string {
  if (member.age /* ? */ null) return '年齢なし';
  return `${member.age} 歳`;
}

export function parseMembers(text: string): Member[] {
  return /* ? */.parse(JSON.parse(text));
}

export async function sendMember(member: Member): Promise<void> {
  /* ? */ fetch('/api/members', { method: 'POST', body: JSON.stringify(member) });
}
```

### 問題2 場所ごとに決まりを変える ESLint の設定

**目的**: 場所ごとに決まりを変える ESLint の設定（flat config）を書きます。

**作るもの**: [config-practice/eslint.config.js](config-practice/eslint.config.js) の設定

[config-practice/](config-practice/) は、JavaScript の小さなプロジェクトです。[config-practice/eslint.config.js](config-practice/eslint.config.js) を、次の決まりになるように書いてください。lint される側のファイル（`src/`・`scripts/`・`generated/`）は書き換えません。

| 決まり | |
| --- | --- |
| すべての `.js` | JavaScript のおすすめのルール（`js.configs.recommended`）を使う |
| すべての `.js` | `eqeqeq` と `no-console` は error、`prefer-const` は warn |
| すべての `.js` | `console` を、読むだけのグローバル変数として教える（`no-undef` にならないように） |
| `scripts/` の中 | `no-console` を止める |
| `generated/` の中 | lint しない |

テストは、あなたの設定で lint して、ファイルごとに出た指摘（ルールの名前と重さ）を比べます。

| ファイル | 出るはずの指摘（重さは 2 = error、1 = warn） |
| --- | --- |
| `src/app.js` | `eqeqeq:2`、`no-console:2`、`prefer-const:1` |
| `src/unused.js` | `no-unused-vars:2` |
| `scripts/seed.js` | なし |
| `generated/api.js` | lint されない |

```sh
$ node --test config-practice.test.ts
$ cd config-practice && npx eslint .     # 指摘を自分の目で見るとき
```

ヒント1（使うもの）: 本文 2.4節の `layers/eslint.config.js`（`ignores` だけのオブジェクト・`globals`・場所ごとの上書き）、2.3節の重さ（`'error'`・`'warn'`・`'off'`）。

ヒント2（手順）:

1. `defineConfig(…)` の1つ目に `{ ignores: ['generated/**'] }` を置く（`generated/api.js` が lint されなくなる）。
2. 2つ目に `files: ['**/*.js']`、`extends: [js.configs.recommended]`、`languageOptions.globals` に `console: 'readonly'`、`rules` に3つのルールを書く。`prefer-const` だけ `'warn'`。
3. 3つ目に `files: ['scripts/**']` と `no-console: 'off'` を書く（後に書いたものほど強い）。
4. `cd config-practice && npx eslint .` で、`src/app.js` に3つ（うち1つは warning）、`src/unused.js` に1つ出ることを見る。
5. `cd ..` に戻り、`node --test config-practice.test.ts` で4個通るか確かめる。

ヒント3（骨組み）:

```js
export default defineConfig(
  { ignores: [/* ? */] },
  {
    files: ['**/*.js'],
    extends: [js.configs.recommended],
    languageOptions: { globals: { console: /* ? */ } },
    rules: { eqeqeq: 'error', 'no-console': 'error', 'prefer-const': /* ? */ },
  },
  { files: [/* ? */], rules: { 'no-console': 'off' } },
);
```

### 問題3 GitHub Actions のワークフロー

**目的**: 押すたびに型・ESLint・テストを確かめる GitHub Actions のワークフローを書きます。

**作るもの**: [ci.yml](ci.yml) のワークフロー

[ci.yml](ci.yml) に、次のワークフローを書いてください。

| 項目 | 決まり |
| --- | --- |
| 名前 | `CI` |
| 動くとき | `main` への push と、プルリクエスト |
| `GITHUB_TOKEN` の権限 | `contents: read` だけ |
| ジョブ | 名前は `check`。`ubuntu-latest` で動かし、10 分で打ち切る |
| 手順 | `actions/checkout@v5` → `actions/setup-node@v5`（Node.js 24、npm のキャッシュ）→ `npm ci --ignore-scripts` → `npm run check` |

```sh
$ node --test ci.test.ts
```

ヒント1（使うもの）: 本文 7.1節の YAML の表（字下げはスペース2個、`- ` は配列の1つ）、7.2節の `samples/github/workflows/ci.yml` と、その後の表。

ヒント2（手順）:

1. `name: CI` の下に `on:` を書き、`push:` の `branches: [main]` と、値の無い `pull_request:` を入れる。
2. `permissions:` の下に `contents: read`。
3. `jobs:` → `check:` の下に `runs-on: ubuntu-latest` と `timeout-minutes: 10`。
4. `steps:` に、`uses` 2つ（setup-node には `with:` で `node-version: 24` と `cache: npm`）と `run` 2つを並べる。
5. `node --test ci.test.ts` で5個通るか確かめる。テストは YAML を読んで、`on`・`permissions`・`jobs.check` の中身を比べている。

ヒント3（骨組み）:

```yaml
name: CI

on:
  push:
    branches: [/* ? */]
  pull_request:

permissions:
  contents: /* ? */

jobs:
  check:
    runs-on: ubuntu-latest
    timeout-minutes: /* ? */
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with:
          node-version: 24
          cache: /* ? */
      - run: /* ? */
      - run: npm run check
```

### 問題4 考えて答える

**目的**: ESLint と CI の動きを、動かす前に予想します。

**作るもの**: predict.md の答え

[predict.md](predict.md) の問いに答えてください。終了コードは、`echo $?` で確かめられます。

---

## 応用

### 問題5 `…ByTestId` を見つける ESLint のルール

**目的**: `…ByTestId` で探している所を指摘する、自分の ESLint のルールを作ります。

**作るもの**: [rules/prefer-role-query.ts](rules/prefer-role-query.ts) の `rule`（`meta` と `create`）

第58章で、テストでは「役割と名前で探す（`getByRole`）」を使い、`data-testid` で探すのは最後の手段にしました。[rules/prefer-role-query.ts](rules/prefer-role-query.ts) に、`…ByTestId` で探している所を指摘するルールを書いてください。

要件:

- 関数を**呼び出している**所で、名前が `getByTestId`・`queryByTestId`・`findByTestId` と、それぞれの `All` 付き（`getAllByTestId` など）のものを指摘する
- `getByTestId(…)` のような直接の呼び出しも、`screen.getByTestId(…)`・`page.getByTestId(…)`・`within(list).getAllByTestId(…)` のような `.` の後ろの呼び出しも指摘する
- 指摘は `messageId: 'preferRole'`、`data: { name: 関数の名前 }`。場所（`node`）は関数の名前の部分（`screen.getByTestId` なら `getByTestId` の所。8 文字目から）
- 呼び出していないもの（`const getByTestId = 1;`）や、名前が違うもの（`getByTestIdOrRole`）は指摘しない

```sh
$ node --test prefer-role-query.test.ts
```

指摘する・しないの例です（テストの `valid`・`invalid` に近いもの）。

| コード | 指摘 | 場所 |
| --- | --- | --- |
| `getByTestId('x')` | する（`name: 'getByTestId'`） | 1 文字目 |
| `screen.getByTestId('x')` | する | 8 文字目（`getByTestId` の所） |
| `within(list).getAllByTestId('x')` | する（`name: 'getAllByTestId'`） | `getAllByTestId` の所 |
| `const getByTestId = 1;` | しない（呼び出していない） | |
| `getByTestIdOrRole('x')` | しない（名前が違う） | |
| `screen.getByRole('button')` | しない | |

**使うもの（思い出す）**（本文4.2節の表）: `create(context)` が返す `{ CallExpression(node) { … } }`（呼び出しのたびに呼ばれる。Promise ではない）、`node.callee.type`（`'Identifier'` なら `callee.name`、`'MemberExpression'` なら `callee.property`）、`context.report({ node, messageId, data })`。名前が合うかは、正規表現 `/^(?:get|query|find)(?:All)?ByTestId$/`（第11章 10節。`^`・`$` で全体が合うときだけ）で確かめられます。`callee.property` も `type` が `'Identifier'` か確かめてから `name` を読みます（`a['b']()` は別の形のため）。


ヒント1（使うもの）: 本文 4.2節の `no-focused-tests`（`CallExpression(node)` と `node.callee`）、4.2節の後の表（`callee.type === 'Identifier'` なら `callee.name`）、`context.report({ node, messageId, data })`、正規表現 `/^(?:get|query|find)(?:All)?ByTestId$/`（`^`・`$` で、名前の全体が合うときだけ。第3部 第11章 10節）。

ヒント2（手順）:

1. ファイルの上に、正規表現の定数を作る。
2. `create(context)` から `{ CallExpression(node) { … } }` を返す。
3. `node.callee` が `Identifier` ならそれを、`MemberExpression` で `property` が `Identifier` なら `property` を、名前の部品（`target`）にする。どちらでもなければ何もしない。
4. `target.name` が正規表現に合えば、`node: target` で指摘する（場所が名前の所になる）。
5. `node --test prefer-role-query.test.ts` で 11 個通るか確かめる。

ヒント3（骨組み）:

```ts
const TEST_ID_QUERY = /^(?:get|query|find)(?:All)?ByTestId$/;

create(context) {
  return {
    CallExpression(node) {
      const callee = node.callee;
      const target =
        callee.type === 'Identifier'
          ? callee
          : callee.type === 'MemberExpression' && callee.property.type === 'Identifier'
            ? /* ? */
            : undefined;
      if (target && TEST_ID_QUERY.test(/* ? */)) {
        context.report({ node: /* ? */, messageId: 'preferRole', data: { name: target.name } });
      }
    },
  };
},
```

### 問題6 PostgreSQL と E2E のジョブを足したワークフロー

**目的**: 問題3のワークフローに、PostgreSQL を使うテストと E2E のジョブを足します。

**作るもの**: [ci-full.yml](ci-full.yml) のワークフロー

問題3の `ci.yml` の中身を [ci-full.yml](ci-full.yml) にコピーしてから、次のものを足してください。

| 足すもの | 決まり |
| --- | --- |
| `concurrency` | `group: ci-${{ github.ref }}`、`cancel-in-progress: true` |
| `check` のサービス | 名前は `postgres`。イメージ `postgres:18`、環境変数 `POSTGRES_USER: app`・`POSTGRES_PASSWORD: dev-only-password`・`POSTGRES_DB: taskapi`、ポート `'5433:5432'`、`options` に `--health-cmd pg_isready` を含める |
| `check` の環境変数 | `DATABASE_URL: postgres://app:dev-only-password@127.0.0.1:5433/taskapi`（ジョブの `env`） |
| ジョブ `e2e` | `check` が通ってから動く。`ubuntu-latest`、15 分で打ち切る |
| `e2e` の手順 | checkout → setup-node（`check` と同じ）→ `npm ci --ignore-scripts` → `npx playwright install --with-deps chromium` → `npx playwright test` → 失敗したときだけ `actions/upload-artifact@v4`（`name: playwright-results`、`path: test-results`、`retention-days: 7`） |

```sh
$ node --test ci-full.test.ts
```

ヒント1（使うもの）: 本文 7.2節（`concurrency`）、7.3節の2つの YAML（`services`・ジョブの `env`・`needs`・`if: failure()`・`actions/upload-artifact`）。

ヒント2（手順）:

1. 問題3の `ci.yml` の中身を、そのまま `ci-full.yml` に貼る。
2. `permissions` の下（`jobs` の前）に `concurrency:` を足す。
3. `check:` の中（`runs-on` と同じ字下げ）に `services:` → `postgres:` を足し、本文 7.3節と同じ `image`・`env`・`ports`・`options` を書く。続けて、ジョブの `env:` に `DATABASE_URL` を書く。
4. `jobs:` の下に、`check:` と同じ字下げで `e2e:` を足す。`needs: check`・`runs-on`・`timeout-minutes: 15`・`steps`（6つ）。
5. `node --test ci-full.test.ts` で8個通るか確かめる。

ヒント3（骨組み）:

```yaml
  e2e:
    needs: /* ? */
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with:
          node-version: 24
          cache: npm
      - run: npm ci --ignore-scripts
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: /* ? */
        with:
          name: playwright-results
          path: /* ? */
          retention-days: 7
```

### 問題7 ESLint の結果を、GitHub の注釈に変える

**目的**: ESLint の JSON の結果を、GitHub の注釈の行に変えるコマンドを作ります。CI の画面で、指摘がその行の横に出ます。

**作るもの**: [annotate.ts](annotate.ts) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `toAnnotations(results: LintResult[], cwd: string): string[]` | 関数 | 指摘ごとに `::error file=…,line=…,col=…,title=…::文` の行を作り、配列で返す | する |
| `escapeData(text: string): string` | 関数 | 注釈の本文の `%`・改行を `%25`・`%0D`・`%0A` にする | しない |
| `escapeProperty(text: string): string` | 関数 | 注釈の属性（`file=` など）の値の `%`・改行・`:`・`,` を符号にする | しない |
| `summarize(results: LintResult[]): { errors: number; warnings: number }` | 関数 | エラーと警告の数を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: どの関数も **Promise ではありません**（文字を組み立てるだけ）。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `path.relative(cwd, filePath)` | 第3部 第15章 | `cwd` から数えた場所（`src/a.ts`） |
| `.split(path.sep).join('/')` | 第3部 第15章 | Windows の区切り `\` でも `/` にそろえる |
| `text.replaceAll('%', '%25')` | 第11章 | 全部を置き換える。`%` を**最初に**置き換える（後で足した `%` をもう一度変えないため） |
| `m.ruleId ?? 'ESLint'` | 第11章 | `null` のときだけ右の値 |

1行の形: `` `::${error か warning} file=${…},line=${m.line},col=${m.column},title=${…}::${文}` ``（`file` と `title` は `escapeProperty`、文は `escapeData`）。


本文9節の「注釈の行」（`::error file=…,line=…,col=…,title=…::文`）を、ESLint の JSON の結果から作るコマンドを、[annotate.ts](annotate.ts) に書いてください。コマンドとして動かす部分（`import.meta.main` の所）と、JSON を確かめる Zod のスキーマは書いてあります。書くのは2つの関数です。

| 関数 | 決まり |
| --- | --- |
| `toAnnotations(results, cwd)` | 指摘1つを1行にする。severity が 2 なら `::error`、1 なら `::warning`。`file` は `cwd` から数えた場所で、区切りは `/`。`title` はルールの名前（`ruleId` が `null` なら `ESLint`）。指摘の無いファイルは何も出さない |
| （書き換え） | `::` の後ろの文では、`%` → `%25`、`\r` → `%0D`、`\n` → `%0A`。`file` と `title` の値では、さらに `:` → `%3A`、`,` → `%2C` |
| `summarize(results)` | `{ errors, warnings }`（severity 2 と 1 の数） |

```sh
$ node --test annotate.test.ts
```

できたら、問題1のひな形で試してみます（`lint-me` は直す前の形に戻しておくか、別の所にコピーして試します）。

```sh
$ cd lint-me
$ npx eslint lint-me.ts --format json --output-file ../eslint.json
$ cd ..
$ node annotate.ts eslint.json
::error file=lint-me/lint-me.ts,line=14,col=15,title=regexp/no-unused-capturing-group::Capturing group number 1 is defined but never used.
…
error 7 個、warning 0 個
$ echo $?
1
$ rm eslint.json
```

入力と出力の例です（`cwd` が `/repo` のとき）。

| 入力（`results` の1つ） | 出力の行 |
| --- | --- |
| `filePath: '/repo/src/a.ts'`、`{ ruleId: 'eqeqeq', severity: 2, message: 'Use ===.', line: 3, column: 5 }` | `::error file=src/a.ts,line=3,col=5,title=eqeqeq::Use ===.` |
| 同じファイル、`{ ruleId: 'prefer-const', severity: 1, … }` | `::warning file=src/a.ts,…,title=prefer-const::…` |
| `{ ruleId: null, severity: 2, message: 'Parsing error', … }` | `…,title=ESLint::Parsing error` |
| `message: '100%\n終わり'` | `…::100%25%0A終わり` |
| `messages: []` | （何も出さない） |

ヒント1（使うもの）: `path.relative(cwd, filePath)`（第3部 第15章。`cwd` から見た場所）、`split(path.sep).join('/')`（区切りを `/` に。Windows でも同じ形にするため）、`replaceAll`、`??`（`null` のときの値）、`flatMap`・`filter(…).length`。

ヒント2（手順）:

1. 書き換えの小さな関数を2つ作る。`escapeData` は `%` → `\r` → `\n` の順に `replaceAll`。`escapeProperty` は `escapeData` の結果に、さらに `:` と `,` を書き換える。
2. `toAnnotations`: 結果ごとに `file` を作り、指摘ごとに `level`（2 なら `error`、それ以外は `warning`）と `file=…,line=…,col=…,title=…` を組み立てて、配列に入れる。
3. `summarize`: 全部の指摘を `flatMap` で1つの配列にし、severity が 2 と 1 の数を数える。
4. `node --test annotate.test.ts` で6個通るか確かめる。

ヒント3（骨組み）:

```ts
function escapeData(text: string): string {
  return text.replaceAll('%', /* ? */).replaceAll('\r', '%0D').replaceAll('\n', '%0A');
}
function escapeProperty(text: string): string {
  return escapeData(text).replaceAll(':', '%3A').replaceAll(',', /* ? */);
}

export function toAnnotations(results: LintResult[], cwd: string): string[] {
  const lines: string[] = [];
  for (const result of results) {
    const file = path.relative(cwd, result.filePath).split(path.sep).join('/');
    for (const m of result.messages) {
      const level = m.severity === 2 ? 'error' : /* ? */;
      const props = `file=${escapeProperty(file)},line=${m.line},col=${m.column},title=${escapeProperty(/* ? */)}`;
      lines.push(`::${level} ${props}::${escapeData(m.message)}`);
    }
  }
  return lines;
}
```

`path` を使うので、ファイルの上に `import path from 'node:path';` を足します。

---

## 発展

### 問題8 「決まった時間だけ待つ」を見つけるルール

**目的**: テストの中で決まった時間だけ待つ書き方を指摘する、ESLint のルールを作ります。

**作るもの**: [rules/no-fixed-wait.ts](rules/no-fixed-wait.ts) の `rule`（`meta` と `create`）

第58章 7節で、テストの中で決まった時間だけ待つ（`await new Promise((r) => setTimeout(r, 50))`）と、遅いマシンではときどき失敗し、速いマシンでは無駄に遅くなる、と学びました。[rules/no-fixed-wait.ts](rules/no-fixed-wait.ts) に、それを見つけるルールを書いてください。

要件:

| 指摘するもの | messageId | 場所（`node`） |
| --- | --- | --- |
| `new Promise(関数)` の、その関数の中で**直接**呼んだ `setTimeout(…)` | `sleep`（`data: { ms }`。`ms` は2つ目の引数のソースの文字列。無ければ `'0'`） | `new Promise(…)` の部品（`await new Promise…` なら 7 文字目から） |
| `○○.waitForTimeout(…)`（Playwright） | `waitForTimeout` | 呼び出しの部品 |

**使うもの（思い出す）**（本文4.2節の表）: `create(context)` が返す `{ CallExpression(node) { … } }`（呼び出しのたびに呼ばれる。Promise ではない）、`node.callee.type`（`'Identifier'` なら `callee.name`、`'MemberExpression'` なら `callee.property`）、`context.report({ node, messageId, data })`。ほかに、本文4.2節の表の `NewExpression`（`node.callee`・`node.arguments`）、`context.sourceCode.getText(node)`、`context.sourceCode.getAncestors(node)`（外から順の配列）を使います。

考え方の例: `setTimeout(…)` の呼び出しを見つけたら、`getAncestors` の中から**いちばん内側の**関数（`findLast` で、`ArrowFunctionExpression` か `FunctionExpression`）を探し、そのすぐ外側（配列で1つ前）が `new Promise(その関数)` かを確かめます。


指摘しないもの:

- Promise の外の `setTimeout(done, 100)`（タイマーそのものを試すテストなど）
- `new Promise` の関数の中の、**さらに別の関数の中**の `setTimeout`（`emitter.on('ready', () => { setTimeout(resolve, 0); })` は、いつ呼ばれるか分からない）
- `new Thing((resolve) => setTimeout(resolve, 50))` のように、`Promise` ではない `new`

```sh
$ node --test no-fixed-wait.test.ts
```

指摘する・しないの例です（テストの `valid`・`invalid` に近いもの）。

| コード | 指摘 | なぜ |
| --- | --- | --- |
| `await new Promise((r) => setTimeout(r, 50));` | `sleep`（`ms: '50'`） | Promise の関数の中で、直接 `setTimeout` |
| `await new Promise((r) => setTimeout(r));` | `sleep`（`ms: '0'`） | 2つ目の引数が無い |
| `await new Promise((r) => setTimeout(r, DELAY));` | `sleep`（`ms: 'DELAY'`） | `ms` はソースの文字列そのまま |
| `await page.waitForTimeout(500);` | `waitForTimeout` | |
| `setTimeout(done, 100);` | しない | Promise の外 |
| `new Promise((resolve) => { emitter.on('ready', () => { setTimeout(resolve, 0); }); });` | しない | いちばん近い関数は `() => { setTimeout… }` で、Promise の関数ではない |
| `new Thing((resolve) => setTimeout(resolve, 50));` | しない | `Promise` ではない |

ヒント1（使うもの）: 本文 4.2節の後の表（`NewExpression`・`ArrowFunctionExpression`・`FunctionExpression`・`context.sourceCode.getText(node)`・`context.sourceCode.getAncestors(node)`）、配列の `findLast`（後ろから探して、最初に合ったもの）・`indexOf`。

ヒント2（手順）:

1. `CallExpression(node)` の中で、まず `callee` が `MemberExpression` で `property.name` が `waitForTimeout` なら、`node` で指摘して終わる。
2. `callee` が `setTimeout` という名前の `Identifier` でなければ、何もしない。
3. `getAncestors(node)` で囲む部品の配列を取り、`findLast` で、いちばん近い関数（`fn`）を探す。無ければ何もしない。
4. 配列の中で `fn` の1つ前（すぐ外）の部品を `parent` にする。`parent` が `NewExpression`、`parent.callee` が名前 `Promise` の `Identifier`、`parent.arguments[0] === fn` のときだけ、`node: parent` で指摘する。
5. `ms` は `node.arguments[1]` が無ければ `'0'`、あれば `getText`。
6. `node --test no-fixed-wait.test.ts` で 11 個通るか確かめる。

ヒント3（骨組み）:

```ts
CallExpression(node) {
  const callee = node.callee;
  if (callee.type === 'MemberExpression' && callee.property.type === 'Identifier' && callee.property.name === 'waitForTimeout') {
    context.report({ node, messageId: 'waitForTimeout' });
    return;
  }
  if (callee.type !== 'Identifier' || callee.name !== 'setTimeout') return;
  const ancestors = context.sourceCode.getAncestors(node);
  const fn = ancestors.findLast((a) => /* ? 2種類の関数 */);
  if (fn === undefined) return;
  const parent = ancestors[ancestors.indexOf(fn) - 1];
  if (parent?.type === 'NewExpression' && /* ? Promise という名前 */ && parent.arguments[0] === fn) {
    const delay = node.arguments[1];
    const ms = delay === undefined ? '0' : /* ? */;
    context.report({ node: parent, messageId: 'sleep', data: { ms } });
  }
},
```

