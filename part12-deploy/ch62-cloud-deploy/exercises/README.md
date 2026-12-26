# 第62章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part12/ch62-cloud-deploy/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | `DATABASE_URL` を確かめる | [db-url.ts](db-url.ts)、[db-url.test.ts](db-url.test.ts) | 4.1 |
| 2 | 基本 | http の頼みを https へ | [https-only.ts](https-only.ts)、[https-only.test.ts](https-only.test.ts) | 3 |
| 3 | 基本 | 接続の数の予算 | [pool-budget.ts](pool-budget.ts)、[pool-budget.test.ts](pool-budget.test.ts) | 4.2 |
| 4 | 基本 | 考えて答える（調べる問題） | [predict.md](predict.md) | 2〜7 |
| 5 | 応用 | デプロイのワークフロー | deploy.yml（自分で作る）、[deploy-yml.test.ts](deploy-yml.test.ts) | 7 |
| 6 | 応用 | 新しい版が動くまで待つコマンド | [wait-for-version.ts](wait-for-version.ts)、[wait-for-version.test.ts](wait-for-version.test.ts) | 6・7 |
| 7 | 応用 | 止めずにデプロイできないマイグレーションを見つける | [migration-check.ts](migration-check.ts)、[migration-check.test.ts](migration-check.test.ts) | 4.3 |
| 8 | 発展 | 合言葉とヘルスチェックつきの、切り替えるプロキシ | [switch-proxy.ts](switch-proxy.ts)、[switch-proxy.test.ts](switch-proxy.test.ts) | 6 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

問題4以外は、ファイルを書いて、`node --test ○○.test.ts` ですべてのテストが通れば完成です。書く前に失敗するテストの数は、それぞれの問題に書いてあります。模範解答で試すには、`MODULE=../solutions/○○.ts` を付けます（例: `MODULE=../solutions/db-url.ts node --test db-url.test.ts`）。[typecheck.ts](typecheck.ts) は、テストの部品です。書き換えなくてかまいません。

---

## 基本

### 問題1 `DATABASE_URL` を確かめる

**目的**: デプロイの前に、本番の `DATABASE_URL` の書き間違いを見つけます。パスワードは隠して表示します。

**作るもの**: [db-url.ts](db-url.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `inspectDatabaseUrl(url: string): DatabaseUrlReport` | 関数 | パスワードを隠した URL（`redacted`）と、問題の文の配列（`problems`）を返す | する |

[db-url.ts](db-url.ts) に、`inspectDatabaseUrl(url)` を書いてください。デプロイの前に、本番の `DATABASE_URL` の書き間違いを見つけるための関数です。`{ redacted, problems }` を返します。

- `redacted`: パスワードを `***` に替えた URL（パスワードが無ければ、そのまま）
- `problems`: 本番で困る所を、下の文で、この順に入れた配列（無ければ `[]`）

| 調べること | 文 |
| --- | --- |
| `new URL` で読めない | `URL として読めません`（このときだけ `redacted` は `(読めません)`。ほかは調べない） |
| `postgres:` でも `postgresql:` でもない | `postgres:// か postgresql:// で始まっていません` |
| ホストが `localhost`・`127.0.0.1`・`[::1]` | `このコンピュータ（localhost）を指しています` |
| パスワードが無い | `パスワードがありません` |
| パスが `/`（データベースの名前が無い） | `データベースの名前がありません` |
| `sslmode` が無い・`disable`・`allow`・`prefer` | `暗号化しない設定です（sslmode=verify-full にします）` |
| `sslmode` が `require`・`verify-ca` | `` sslmode=（その値） は pg 9 で意味が変わります（verify-full と書きます） `` |

```sh
$ node --test db-url.test.ts      # 書く前は 8 個が失敗
```

入力と結果の例です。

| `url` | `redacted` | `problems` |
| --- | --- | --- |
| `postgres://app:pw@db.example.com:5432/app?sslmode=verify-full` | `postgres://app:***@db.example.com:5432/app?sslmode=verify-full` | `[]` |
| `postgres://app:pw@127.0.0.1:5433/taskapi` | `postgres://app:***@127.0.0.1:5433/taskapi` | localhost・暗号化しない、の2つ |
| `postgresql://app@db.example.com/?sslmode=require` | （パスワードが無いのでそのまま） | パスワード・データベースの名前・`sslmode=require は pg 9 で…`、の3つ |
| `mysql://app:pw@db.example.com/app?sslmode=verify-full` | `mysql://app:***@…` | `postgres:// か postgresql:// で始まっていません` |
| `not a url` | `(読めません)` | `['URL として読めません']` |

ヒント1（使うもの）: `new URL(url)`（読めないと例外）の `protocol`（`postgres:` のように `:` が付く）・`hostname`（IPv6 は `[::1]` のように角かっこが付く）・`password`・`pathname`・`searchParams.get('sslmode')`（無ければ `null`）。`u.password = '***'` と代入すると、`u.href` も書き換わる。

ヒント2（手順）:

1. `try` で `new URL`。失敗したら、すぐ `{ redacted: '(読めません)', problems: ['URL として読めません'] }`。
2. 表の上から順に `if` で調べ、当てはまれば文を `push`。
3. `sslmode` は `null`・`disable`・`allow`・`prefer` と、`require`・`verify-ca` の2つの組に分ける（`else if`）。
4. 最後にパスワードがあれば `'***'` を代入し、`u.href` を `redacted` にする。

ヒント3（骨組み）:

```ts
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

export function inspectDatabaseUrl(url: string): DatabaseUrlReport {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return { redacted: '(読めません)', problems: ['URL として読めません'] };
  }
  const problems: string[] = [];
  if (u.protocol !== 'postgres:' && u.protocol !== 'postgresql:') problems.push(/* ? */);
  if (LOCAL_HOSTS.includes(u.hostname)) problems.push('このコンピュータ（localhost）を指しています');
  /* ? パスワード・データベースの名前・sslmode */
  if (u.password !== '') u.password = '***';
  return { redacted: u.href, problems };
}
```

### 問題2 http の頼みを https へ

**目的**: プロキシの後ろで、http で来た頼みを https へ送るミドルウェアを作ります。

**作るもの**: [https-only.ts](https-only.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `httpsOnly(options: HttpsOnlyOptions): RequestHandler` | 関数 | http の頼みを https の同じ URL へ 308 で送る（`exempt` のパスは送らない）ミドルウェアを返す | する |

[https-only.ts](https-only.ts) に、Express のミドルウェアを返す `httpsOnly({ enabled, exempt })` を書いてください（本文 3節）。アプリは `trust proxy` を設定している前提です。

| 頼み | すること |
| --- | --- |
| `enabled` が `false`、`req.secure` が `true`、パスが `exempt`（既定 `['/healthz', '/readyz']`）にある | `next()` |
| http の `GET`・`HEAD` | `308` で `https://（req.hostname）（req.originalUrl）` へ |
| http のそれ以外（`POST` など） | `400`、本文 `HTTPS で送ってください\n`（`text/plain`） |

```sh
$ node --test https-only.test.ts  # 書く前は 8 個が失敗
```

POST を送り直させないのは、送り直させても、最初のボディはもう暗号化されずに届いてしまっているからです。間違った作りの画面に、400 で早く気づかせます。

ヒント1（使うもの）: Express のミドルウェアの形 `(req, res, next) => { … }`（第5部 第24章）、`req.secure`・`req.path`・`req.hostname`・`req.originalUrl`・`req.method`、`res.redirect(308, URL)`、`res.status(400).type('text/plain').send(…)`。

ヒント2（手順）:

1. `exempt` が渡されなければ `['/healthz', '/readyz']` にする。
2. 返す関数の中で、`enabled` が `false`・`req.secure`・`exempt` に `req.path` がある、のどれかなら `next()` して終わる。
3. `GET`・`HEAD` なら 308 で送り直す（`req.originalUrl` はクエリも含む）。
4. それ以外は 400。

ヒント3（骨組み）:

```ts
export function httpsOnly(options: HttpsOnlyOptions): RequestHandler {
  const exempt = options.exempt ?? ['/healthz', '/readyz'];
  return (req, res, next) => {
    if (!options.enabled || req.secure || exempt.includes(req.path)) {
      next();
      return;
    }
    if (req.method === 'GET' || req.method === 'HEAD') {
      res.redirect(308, `https://${/* ? */}${/* ? */}`);
      return;
    }
    res.status(400).type('text/plain').send('HTTPS で送ってください\n');
  };
}
```

### 問題3 接続の数の予算

**目的**: データベースの接続の数の予算から、`Pool` の `max` と、増やせる台数を計算します。

**作るもの**: [pool-budget.ts](pool-budget.ts) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `available(b: Omit<Budget, 'instances'>): number` | 関数 | アプリが使ってよい接続の数を返す（2つの関数で使う） | しない |
| `processesPer(b: Omit<Budget, 'instances'>): number` | 関数 | 1台あたり同時に動くプロセスの数を返す（デプロイの間は2倍） | しない |
| `poolMax(budget: Budget): number` | 関数 | 1つのプロセスの `Pool` の `max` にしてよい数を返す（1 より小さければ投げる） | する |
| `maxInstances(budget: Omit<Budget, 'instances'>, poolSize: number): number` | 関数 | `max` を `poolSize` にしたとき、増やせる台数を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[pool-budget.ts](pool-budget.ts) に、2つの関数を書いてください（本文 4.2節）。

| 関数 | 返すもの |
| --- | --- |
| `poolMax(budget)` | `(maxConnections − reserved − others) ÷ (instances × processesPerInstance × 重なり)` の切り捨て。重なりは、`overlapDuringDeploy` が `true` なら 2、ほかは 1。1 に満たなければ、`足りません` を含む文で例外 |
| `maxInstances(budget, poolSize)` | `(maxConnections − reserved − others) ÷ (poolSize × processesPerInstance × 重なり)` の切り捨て。0 より小さくならない |

```sh
$ node --test pool-budget.test.ts # 書く前は 7 個が失敗
```

テストの例です。

| 呼び出し | 計算 | 結果 |
| --- | --- | --- |
| `poolMax`（上限 100、`reserved` 3、`others` 5、2 台、1 プロセス、重なりなし） | (100 − 3 − 5) ÷ (2 × 1 × 1) | 46 |
| 同じで、重なりあり | 92 ÷ (2 × 1 × 2) | 23 |
| 上限 20、`reserved` 3、`others` 5、10 台、1 プロセス、重なりあり | 12 ÷ 20 = 0.6 | 例外 |
| `maxInstances`（上限 100、3、5、1 プロセス、重なりなし）、`poolSize` 10 | 92 ÷ 10 | 9 |

ヒント1（使うもの）: `Math.floor`（切り捨て）、`Math.max(0, …)`、条件演算子 `a ? 2 : 1`、`throw new Error('…足りません…')`。

ヒント2（手順）:

1. 2つの関数で同じ計算を使うので、「使える数」(`maxConnections − reserved − others`) と「1台あたりの重み」(`processesPerInstance × 重なり`) を小さな関数にする。
2. `poolMax` は 使える数 ÷ (台数 × 重み) を切り捨て、1 より小さければ例外。
3. `maxInstances` は 使える数 ÷ (`poolSize` × 重み) を切り捨て、0 より小さくしない。

ヒント3（骨組み）:

```ts
function available(b: Omit<Budget, 'instances'>): number {
  return b.maxConnections - b.reserved - b.others;
}
function processesPer(b: Omit<Budget, 'instances'>): number {
  return b.processesPerInstance * (b.overlapDuringDeploy ? /* ? */ : 1);
}

export function poolMax(budget: Budget): number {
  const n = Math.floor(available(budget) / (budget.instances * processesPer(budget)));
  if (/* ? */) throw new Error('接続が足りません（台数を減らすか、データベースを大きくします）');
  return n;
}
```

### 問題4 考えて答える

**目的**: クラウドへのデプロイの考え方を、言葉で説明します。

**作るもの**: predict.md の6つの答え

[predict.md](predict.md) の6つの問いに答えてください。

---

## 応用

### 問題5 デプロイのワークフロー

**目的**: CI が通ったらデプロイし、新しい版が動くまで待つワークフローを書きます。

**作るもの**: `exercises/deploy.yml`

`exercises/` に `deploy.yml` を作ってください。本文の [../samples/github/deploy.yml](../samples/github/deploy.yml) をコピーしてから、次のように直します。

```sh
$ cp ../samples/github/deploy.yml deploy.yml
$ node --test deploy-yml.test.ts  # コピーしただけでは 2 個が失敗（ファイルが無ければ 7 個）
```

- main への push に加えて、Actions の画面から手で動かせるようにする（`on:` に `workflow_dispatch:` を足す）
- `deploy` のジョブは、手で動かすときに別のブランチを選んでもデプロイしないよう、`if: github.ref == 'refs/heads/main'` を付ける
- `deploy` のジョブに、`timeout-minutes` を 15 以下で付ける
- ほかの決まり（`concurrency`・`permissions`・`needs: test`・`environment: production`・Secrets は `env:` で渡す・フックの後で `wait-for-version.ts`）は、そのまま守る

テストは YAML を読んで形を確かめるだけで、GitHub では動かしません。

ヒント1（使うもの）: 本文 7節の `deploy.yml` と表、第11部 第59章 7節の YAML の書き方、GitHub Actions の `workflow_dispatch`（値は空でよい）・ジョブの `if:`・`timeout-minutes:`。

ヒント2（手順）:

1. `cp` でコピーしたら、`on:` の `push:` と同じ字下げに `workflow_dispatch:` を1行足す。
2. `deploy:` のジョブの中（`needs: test` の下）に、`if: github.ref == 'refs/heads/main'` と `timeout-minutes: 15` を足す。
3. ほかの行は変えない。`node --test deploy-yml.test.ts` で 7 個通るか確かめる。

ヒント3（骨組み）:

```yaml
on:
  push:
    branches: [main]
  /* ? 手で動かせるようにする */:

jobs:
  # …（test はそのまま）
  deploy:
    needs: test
    if: /* ? */
    timeout-minutes: /* ? */
    # …（そのまま）
```

### 問題6 新しい版が動くまで待つコマンド

**目的**: デプロイした後、新しい版が `/version` に出るまで待つコマンドを作ります。

**作るもの**: [wait-for-version.ts](wait-for-version.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `ask(url: string): Promise<{ version: string } \| { reason: string }>` | 関数 | 1回聞いて、版の文字か、待つ理由（`'応答 502'` など）を返す | しない |
| `main(argv: string[]): Promise<number>` | 関数 | 終了コード（0: 来た、1: 時間切れ、2: 使い方の間違い）を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[wait-for-version.ts](wait-for-version.ts) の `main(argv)` を書いて、次のコマンドを作ってください（本文 7節の `deploy.yml` の最後で使うもの）。

```sh
$ node wait-for-version.ts <URL> <版> [--timeout 秒] [--interval 秒]
```

- `--timeout` の既定は 300、`--interval` の既定は 5。どちらも小数を受け付ける（テストは `0.05` 秒で動かす）
- URL に GET し、応答が 200 で、JSON の `version` が `<版>` と同じなら、`新しい版 （版） が動いています（N 回目）` と書いて終了コード 0
- 違えば、理由を書いて `--interval` 秒待ち、また聞く。理由は、`待っています: 今の版は （今の版）（N 回目）`、200 以外なら `待っています: 応答 （状態）（N 回目）`、つながらない・JSON でないなら `待っています: つながりません（N 回目）`
- 次に聞く時刻が `--timeout` 秒を過ぎるなら、待たずに、標準エラー出力に `時間切れ: （timeout） 秒たっても版 （版） になりません` と書いて終了コード 1
- URL と版がそろっていない、知らないオプション、秒が 0 より大きい数でない、ときは、標準エラー出力に、理由と `使い方: node wait-for-version.ts <URL> <版> [--timeout 秒] [--interval 秒]` を書いて終了コード 2
- 1回の `fetch` は `AbortSignal.timeout(5000)` で打ち切る

```sh
$ node --test wait-for-version.test.ts   # 書く前は 5 個が失敗
```

`--interval 0.05 --timeout 1` で、3回目に新しい版になったときの出力の例です。

```text
待っています: 今の版は v1（1 回目）
待っています: 応答 503（2 回目）
新しい版 v2 が動いています（3 回目）
```

ヒント1（使うもの）: `util.parseArgs`（第3部 第16章。`allowPositionals: true`、`type: 'string'` と `default`）、`Number()`（`Number('abc')` は `NaN`、`NaN > 0` は `false` なので、`!(n > 0)` で「0 より大きい数でない」を1回で調べられる）、`fetch` と `AbortSignal.timeout(5000)`、`Date.now()`、`await new Promise((r) => setTimeout(r, ms))`。

ヒント2（手順）:

1. 引数を読む所を `try` で囲み、位置の引数が2つでない・秒が正しくない、なら `throw` して、`catch` で理由と使い方を `console.error`、2 を返す。
2. 1回聞く小さな関数 `ask(url)` を作る。200 で JSON に `version` があれば `{ version }`、200 以外なら `{ reason: '応答 503' }`、例外なら `{ reason: 'つながりません' }`。
3. `deadline = Date.now() + timeout × 1000` を決め、`n = 1, 2, …` で聞く。
4. 版が合えば成功の文で 0。合わなければ「待っています」の文を書き、`Date.now() + interval × 1000 > deadline` ならやめる。そうでなければ待つ。
5. ループを出たら、時間切れの文を `console.error` して 1。

ヒント3（骨組み）:

```ts
const deadline = Date.now() + timeoutSec * 1000;
for (let n = 1; ; n += 1) {
  const r = await ask(url);
  if ('version' in r && r.version === want) {
    console.log(`新しい版 ${want} が動いています（${n} 回目）`);
    return 0;
  }
  console.log(`待っています: ${'version' in r ? `今の版は ${r.version}` : r.reason}（${n} 回目）`);
  if (/* ? 次に聞く時刻が deadline を過ぎる */) break;
  await new Promise((resolve) => setTimeout(resolve, intervalSec * 1000));
}
console.error(/* ? */);
return 1;
```

### 問題7 止めずにデプロイできないマイグレーションを見つける

**目的**: 止めずにデプロイできない（古い版のアプリが動けなくなる）マイグレーションを、SQL から見つけます。

**作るもの**: [migration-check.ts](migration-check.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `checkMigration(sql: string): string[]` | 関数 | 見つけた危ない書き方の文の配列を返す | する |

[migration-check.ts](migration-check.ts) に、`checkMigration(sql)` を書いてください。マイグレーションの SQL のファイルの中身を受け取り、本文 4.3節の表の書き方を見つけて、`N 文目: 文` の形の配列で返します。

1. `--` から行の終わりまでを捨てる（注釈）
2. `;` で文に分け、前後の空白を除き、空の文は捨てる。小文字にし、続いた空白（改行も）を1つの空白にする
3. それぞれの文に、下の表の決まりを上から順に当て、当てはまったものを全部、文の番号（1 から）と一緒に入れる

| 見つけるもの | 文 |
| --- | --- |
| `drop column` | `DROP COLUMN: 古い版がまだ使っています（後のデプロイで消します）` |
| `rename` | `RENAME: 古い版は古い名前を使っています（足す → 移す → 消す に分けます）` |
| `add column` の後ろ（次の `,` まで）に `not null` があって `default` が無い | `NOT NULL の列を DEFAULT なしで足すと、古い版の INSERT が失敗します` |
| `alter column 列名 type` か `alter column 列名 set data type` | `列の型を変えると、表を書き直す間、読み書きが止まります` |
| `create index`・`create unique index` で、`concurrently` が無い | `CREATE INDEX は、作り終わるまで書き込みを止めます（CONCURRENTLY を付けます）` |
| `drop table` | `DROP TABLE: 古い版がまだ使っています（後のデプロイで消します）` |

```sh
$ node --test migration-check.test.ts    # 書く前は 8 個が失敗
```

| 書き方 | 意味 |
| --- | --- |
| `\b` | 単語の境目。`/\bdrop\s+column\b/` は `dropcolumn` や `xdrop column` に当たらない |
| `\s+` | 1つ以上の空白（改行も） |
| `/--.*$/gm` | `m` を付けると、`$` が「各行の終わり」に当たる。`g` と合わせて `replace` すると、全部の行の注釈を消せる |

`add column` の決まりは、`[...stmt.matchAll(/\badd\s+column\b[^,]*/g)]` で「`add column` から次の `,` の前まで」を全部取り出し、それぞれに `not null` があって `default` が無いかを調べます（`matchAll` は第61章の練習問題5で使った、当たった所を順に取り出すものです）。

入力と結果の例です。

| SQL | 結果 |
| --- | --- |
| `ALTER TABLE tasks DROP COLUMN note;` | `['1 文目: DROP COLUMN: 古い版がまだ使っています（後のデプロイで消します）']` |
| `ALTER TABLE tasks ADD COLUMN a int NOT NULL DEFAULT 0, ADD COLUMN b int NOT NULL;` | `['1 文目: NOT NULL の列を DEFAULT なしで足すと、…']`（`b` のほうだけが当たる） |
| `CREATE INDEX CONCURRENTLY tasks_due ON tasks (due_date);` | `[]` |
| `-- drop table は後で` の行と `CREATE TABLE x (id int);` | `[]`（注釈は捨てる） |
| `ALTER TABLE t RENAME TO u; DROP TABLE v;` | `['1 文目: RENAME: …', '2 文目: DROP TABLE: …']` |

ヒント1（使うもの）: 上の表の書き方（`\b`・`\s+`・`/--.*$/gm`）、`replace`・`split(';')`・`trim`・`toLowerCase`・`filter`、`forEach((stmt, i) => …)`（番号は `i + 1`）、`matchAll`。

ヒント2（手順）:

1. 注釈を消し、`;` で分け、それぞれを `trim` → 小文字 → 空白を1つに、空のものを捨てる。
2. 6つの決まりを `{ test: (s) => boolean, message }` の配列にする。
3. 文ごとに、決まりを上から順に試し、当たったものを `N 文目: 文` で入れる。
4. `add column` の決まりは、`matchAll` で「`add column` から次の `,` の前まで」を全部取り出し、どれかに `not null` があって `default` が無いかを `some` で調べる。

ヒント3（骨組み）:

```ts
const RULES: { test: (s: string) => boolean; message: string }[] = [
  { test: (s) => /\bdrop\s+column\b/.test(s), message: 'DROP COLUMN: 古い版がまだ使っています（後のデプロイで消します）' },
  {
    test: (s) => [...s.matchAll(/\badd\s+column\b[^,]*/g)].some(([def]) => /* ? not null があって default が無い */),
    message: 'NOT NULL の列を DEFAULT なしで足すと、古い版の INSERT が失敗します',
  },
  /* ? 残りの4つ */
];

export function checkMigration(sql: string): string[] {
  const statements = sql
    .replace(/--.*$/gm, '')
    .split(';')
    .map((s) => s.trim().toLowerCase().replace(/\s+/g, ' '))
    .filter((s) => s !== '');
  const found: string[] = [];
  statements.forEach((stmt, i) => {
    for (const rule of RULES) if (rule.test(stmt)) found.push(/* ? */);
  });
  return found;
}
```

---

## 発展

### 問題8 合言葉とヘルスチェックつきの、切り替えるプロキシ

**目的**: 合言葉とヘルスチェックを付けた、切り替えるプロキシを作ります。新しい版が元気なときだけ切り替えます。

**作るもの**: [switch-proxy.ts](switch-proxy.ts) に、次の7個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `sameToken(given: string, expected: string): boolean` | 関数 | 合言葉を、長さが違っても例外にならないようハッシュにしてから比べる | しない |
| `sendJson(res: http.ServerResponse, status: number, body: unknown)` | 関数 | JSON の応答を返す（何か所でも返すのでまとめる） | しない |
| `readBody(req: http.IncomingMessage): Promise<string>` | 関数 | リクエストのボディを最後まで読む | しない |
| `createSwitchProxy(options: SwitchProxyOptions): http.Server` | 関数 | まだ `listen` していない `http.Server` を返す | する |
| `healthy(port: number): Promise<boolean>` | 関数 | `createSwitchProxy` の中で、その番号のアプリの `/healthz` が 200 かを返す | しない（関数の中に書く） |
| `admin(req: http.IncomingMessage, res: http.ServerResponse)` | 関数 | `createSwitchProxy` の中で、管理の頼み（今の行き先・切り替え）を受ける | しない（関数の中に書く） |
| `forward(req: http.IncomingMessage, res: http.ServerResponse)` | 関数 | `createSwitchProxy` の中で、ふつうの頼みを今の行き先へ中継する | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[switch-proxy.ts](switch-proxy.ts) に、`createSwitchProxy(options)` を書いてください。本文 6節の `switch.ts` を、本番で使えるように守ったものです。まだ `listen` していない `http.Server` を返します。

| 頼み | 応答 |
| --- | --- |
| `/__deploy/` で始まり、`Authorization` が `Bearer （token）` でない | 401 JSON `{ "error": "…" }` |
| `GET /__deploy/status` | 200 JSON `{ "active": "今の名前", "upstreams": ["名前", …] }` |
| `POST /__deploy/switch`、ボディ `{ "to": "名前" }` で、名前が `upstreams` に無い・ボディが JSON でない | 400 JSON `{ "error": "…" }` |
| 同じで、行き先の `healthPath`（既定 `/healthz`）が `healthTimeoutMs`（既定 2000）以内に 200 を返さない（つながらないも） | 409 JSON `{ "error": "…" }`。切り替えない |
| 同じで、行き先が 200 を返した | 切り替えて、200 JSON `{ "active": "新しい名前", "previous": "前の名前" }` |
| それ以外 | 今の行き先（`127.0.0.1` の、その名前のポート）へ、メソッド・パス・ヘッダ・ボディをそのまま渡し、状態・ヘッダ・ボディをそのまま返す。つながらなければ 502 |

- 合言葉は `timingSafeEqual` で比べる（長さが違うと例外になるので、両方を `sha256` のハッシュにしてから比べる。第10部 第52章）
- 切り替えの途中に処理中だった頼みは、もとの行き先のまま最後まで終える（頼みが来たときに、行き先のポートを決めておく）
- 応答の JSON には `Cache-Control: no-store` を付ける

```sh
$ node --test switch-proxy.test.ts       # 書く前は 9 個が失敗
```

ヒント1（使うもの）: 本文 6節の `switch.ts`（`http.request` と `pipe`）、`fetch` と `AbortSignal.timeout`、`createHash('sha256')` と `timingSafeEqual`（第10部 第52章）、`req.on('data')`・`req.on('end')`（第4部 第20章）、`JSON.parse` を `try` で、`Object.hasOwn(options.upstreams, to)`。

ヒント2（手順）:

1. 小さな関数を先に作る: JSON を返す `sendJson(res, status, body)`（`Cache-Control: no-store` を付ける）、本文を文字列で読む `readBody(req)`、合言葉を比べる `sameToken(a, b)`（両方を sha256 にしてから `timingSafeEqual`）、行き先が元気かを返す `healthy(port)`。
2. 今の行き先 `active` を変数に持つ。
3. `createServer` の中で、URL が `/__deploy/` で始まるなら管理の処理へ。まず合言葉、次に `status`、`switch` の順に調べる。
4. `switch` は、ボディの `to` が `upstreams` にあるか → 元気か → `previous` を覚えて `active` を替える。
5. それ以外は渡す処理へ。**頼みが来たときに** `port = options.upstreams[active]` を決めておく（途中で切り替わっても、この頼みは前の行き先で終わる）。つながらなければ 502。

ヒント3（骨組み）:

```ts
function sameToken(given: string, expected: string): boolean {
  const a = createHash('sha256').update(given).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b);
}

function forward(req: http.IncomingMessage, res: http.ServerResponse) {
  const port = options.upstreams[active]!; // 頼みが来たときに決める
  const upstream = http.request({ host: '127.0.0.1', port, method: req.method, path: req.url, headers: req.headers }, (up) => {
    res.writeHead(up.statusCode ?? 502, up.headers);
    up.pipe(res);
  });
  upstream.on('error', () => {
    if (!res.headersSent) res.writeHead(/* ? */, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('アプリにつながりません\n');
  });
  req.pipe(upstream);
}
```

`options.upstreams[active]!` の `!` は、「`active` は必ず `upstreams` にある名前」と TypeScript に伝える書き方です（切り替えのときに `Object.hasOwn` で確かめているので）。

