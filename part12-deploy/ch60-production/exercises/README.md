# 第60章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part12/ch60-production/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | 本番で必須の設定を確かめる | [config.ts](config.ts)、[config.test.ts](config.test.ts) | 2.2 |
| 2 | 基本 | 鍵を取り替えられる署名 | [rotation.ts](rotation.ts)、[rotation.test.ts](rotation.test.ts) | 6.2 |
| 3 | 基本 | プロキシの後ろで、客の IP アドレスを決める | [client-ip.ts](client-ip.ts)、[client-ip.test.ts](client-ip.test.ts) | 7.1〜7.2 |
| 4 | 基本 | 考えて答える（調べる問題） | [predict.md](predict.md) | 2〜8 |
| 5 | 応用 | `/healthz` と `/readyz` のルーター | [health.ts](health.ts)、[health.test.ts](health.test.ts) | 8 |
| 6 | 応用 | 落ちたら起動し直す見張り役 | [supervise.ts](supervise.ts)、[supervise.test.ts](supervise.test.ts)、[fixtures/](fixtures/) | 4.2 |
| 7 | 応用 | 本番の Cookie の設定と、名前の頭の決まり | [cookie-rules.ts](cookie-rules.ts)、[cookie-rules.test.ts](cookie-rules.test.ts) | 7.3 |
| 8 | 発展 | `.env.example` と見比べるコマンド | [check-env.ts](check-env.ts)、[check-env.test.ts](check-env.test.ts) | 2.3 |

**発展**（8）は、少し長めの問題です。できなくても次に進んでかまいません。

## テストの使い方

第10部・第11部と同じです。問題4以外は、`○○.ts` の `// ここを書く` の所を書き、`node --test ○○.test.ts` ですべてのテストが通れば完成です。どのテストの最後にも「型: tsc のエラーが無い」があり、書く前でもこれだけは通ります。直す前に失敗するテストの数は、それぞれの問題に書いてあります。

- 模範解答で試すには `MODULE=../solutions/config.ts node --test config.test.ts` のように、`MODULE` に模範解答のファイルを指定します。
- [typecheck.ts](typecheck.ts) は、テストの中から tsc を動かす部品です。書き換えなくてかまいません。

---

## 基本

### 問題1 本番で必須の設定を確かめる

**目的**: 本番で必須の設定がそろっているかを、起動するときに確かめます。足りないものは、値を書かずに名前だけをまとめて知らせます。

**作るもの**: [config.ts](config.ts)（`ConfigError` はひな形にある）に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `Env` | Zod のスキーマ | 環境変数の形の Zod のスキーマ（`NODE_ENV`・`PORT` など。開発の既定の値も決める） | しない |
| `loadConfig(env: Record<string, string \| undefined>): Config` | 関数 | 確かめた `Config` を返す（だめなら、間違った名前を集めた `ConfigError` を投げる） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[config.ts](config.ts) に、`loadConfig(env)` を書いてください。本文 2.2節の `config.ts` に、鍵の取り替え（6.2節）と、データベースのつなぎ先を足したものです。

| 環境変数 | 決まり | 無いとき |
| --- | --- | --- |
| `NODE_ENV` | `development`・`test`・`production` のどれか | `development` |
| `PORT` | 数字だけで 0〜65535 | `9807` |
| `SESSION_SECRETS` | カンマ区切り。前後の空白を除き、どれも 32 文字以上 | 本番では必須。それ以外は `[DEV_SESSION_SECRET]` |
| `DATABASE_URL` | `postgres://` か `postgresql://` で始まる | 本番では必須。それ以外は `DEV_DATABASE_URL` |

- 戻り値は `{ env, port, sessionSecrets, databaseUrl }`
- 空の文字列（`.env` に `PORT=` と書いた）は、書かなかったのと同じにする
- 正しくなければ `ConfigError` を投げる。`names` には、正しくなかった名前を**全部**入れる（同じ名前は1つ）。本番で足りないものも、全部集めてから投げる
- エラーのメッセージに、値を入れない

```sh
$ node --test config.test.ts      # 書く前は 8 個が失敗
```

入力と結果の例です（`SESSION_SECRETS` の `A32` は「32 文字の値」の意味）。

| `env` | 結果 |
| --- | --- |
| `{}` | `{ env: 'development', port: 9807, sessionSecrets: [DEV_SESSION_SECRET], databaseUrl: DEV_DATABASE_URL }` |
| `{ PORT: '', NODE_ENV: '' }` | 上と同じ（空は書かなかったのと同じ） |
| `{ SESSION_SECRETS: ' A32 , B32 ' }` | `sessionSecrets: ['A32', 'B32']`（前後の空白を除く） |
| `{ PORT: 'abc', SESSION_SECRETS: 'short' }` | `ConfigError`、`names` は `['PORT', 'SESSION_SECRETS']` |
| `{ PORT: '70000' }` | `ConfigError`、`names` は `['PORT']`（65535 より大きい） |
| `{ NODE_ENV: 'production' }` | `ConfigError`、`names` は `['SESSION_SECRETS', 'DATABASE_URL']`（足りないものを全部） |
| `{ DATABASE_URL: 'mysql://…' }` | `ConfigError`、`names` は `['DATABASE_URL']` |

ヒント1（使うもの）: 本文 2.2節の `config.ts`（`z.object`・`.default`・`.optional`・`safeParse`・`issues`）、`.transform(…).pipe(…)`（形を変えてから、もう一度確かめる）、`Object.fromEntries(Object.entries(env).filter(…))`（空の値を除いたオブジェクトを作る）、`new Set`（同じ名前を1つに。第3部 第11章 7.4節）。

ヒント2（手順）:

1. `env` から、値が `undefined` か `''` のものを除いた `input` を作る。
2. 4つの名前のスキーマを `z.object` で書く。`PORT` は数字だけの文字列 → `Number` → `z.number().max(65535)`。`SESSION_SECRETS` は `split(',')` と `trim` → 32 文字以上の配列。どちらも、無いときの扱いは `.default`・`.optional` で。
3. `safeParse` が失敗したら、`issues` の `path[0]` を集めて重なりを除き、`ConfigError` で投げる。
4. 成功したら、本番のとき `SESSION_SECRETS`・`DATABASE_URL` が無いものを配列に集め、1つでもあれば投げる。
5. 戻り値の形 `{ env, port, sessionSecrets, databaseUrl }` にする（無いものは `DEV_…`）。

ヒント3（骨組み）:

```ts
const Env = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.string().regex(/^\d{1,5}$/).transform(Number).pipe(z.number().max(/* ? */)).default(9807),
  SESSION_SECRETS: z
    .string()
    .transform((s) => s.split(',').map((x) => x.trim()))
    .pipe(/* ? どれも 32 文字以上の配列 */)
    .optional(),
  DATABASE_URL: z.string().regex(/^postgres(?:ql)?:\/\//).optional(),
});

export function loadConfig(env: Record<string, string | undefined>): Config {
  const input = Object.fromEntries(Object.entries(env).filter(([, v]) => /* ? */));
  const r = Env.safeParse(input);
  if (!r.success) throw new ConfigError([...new Set(r.error.issues.map((i) => String(i.path[0])))]);
  const missing: string[] = [];
  /* ? 本番なら、無いものを missing に */
  if (missing.length > 0) throw new ConfigError(missing);
  return { /* ? */ };
}
```

### 問題2 鍵を取り替えられる署名

**目的**: 鍵を取り替えても、前の鍵で署名した値を読めるようにします。どの鍵で合ったかを返すので、古い鍵のものだけ署名し直せます。

**作るもの**: [rotation.ts](rotation.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `sign(value: string, keys: string[]): string` | 関数 | 1つ目の鍵で署名した `値.署名` を返す（鍵が無ければ投げる） | する |
| `unsign(signed: string, keys: string[]): Verified \| undefined` | 関数 | どれかの鍵で合えば `{ value, keyIndex }`、合わなければ `undefined` | する |
| `needsResign(signed: string, keys: string[]): boolean` | 関数 | 2つ目以降の鍵で合ったなら `true` | する |

[rotation.ts](rotation.ts) に、3つの関数を書いてください。本文 6.2節の `rotate.ts` の `sign`・`unsign` を、どの鍵で合ったかが分かるようにしたものです。署名の部分は、用意してある `mac(値, 鍵)` で作ります。

| 関数 | すること |
| --- | --- |
| `sign(value, keys)` | `値.署名`（署名は `keys[0]` で）。`keys` が空なら例外 |
| `unsign(signed, keys)` | 最後の `.` で分け、`keys` を前から試す。合えば `{ value, keyIndex }`（合った鍵の位置）、どれも合わなければ `undefined` |
| `needsResign(signed, keys)` | 古い鍵（位置が 1 以上）で合ったときだけ `true` |

- 署名を比べるときは `timingSafeEqual` を使う（長さが違うと例外を投げるので、先に長さを比べる）

```sh
$ node --test rotation.test.ts    # 書く前は 7 個が失敗
```

`needsResign` が `true` のとき、アプリは新しい鍵で署名し直した値を、Cookie にして返します。こうすると、手順2（しばらく待つ）の間に、使われている Cookie がだんだん新しい鍵のものに置き換わります。

例です（`OLD`・`NEW` は 32 文字以上の鍵）。

| 呼び出し | 結果 |
| --- | --- |
| `sign('user:42', [NEW, OLD])` | `'user:42.' + mac('user:42', NEW)` |
| `sign('a', [])` | 例外 |
| `unsign(sign('a.b', [NEW]), [NEW, OLD])` | `{ value: 'a.b', keyIndex: 0 }`（値に `.` があっても、最後の `.` で分ける） |
| `unsign(sign('a', [OLD]), [NEW, OLD])` | `{ value: 'a', keyIndex: 1 }` |
| `unsign(sign('a', [OLD]), [NEW])` | `undefined` |
| `unsign('a', [NEW])`（`.` が無い） | `undefined` |
| `needsResign(sign('a', [OLD]), [NEW, OLD])` | `true`（`NEW` で署名した値なら `false`） |

ヒント1（使うもの）: 本文 6.2節の `rotate.ts`、`lastIndexOf('.')`・`slice`、`keys.entries()`（`for (const [i, key] of …)` で位置と値を一緒に）、`Buffer.from`・`timingSafeEqual`（第3部 第15章 8.1節）。

ヒント2（手順）:

1. `sign` は本文と同じ。署名は `mac(value, key)`。
2. `unsign` は、最後の `.` の位置を探し、無ければ `undefined`。前を `value`、後ろを `given`（Buffer）にする。
3. `keys.entries()` で前から試し、`mac` の結果と長さが同じで `timingSafeEqual` が `true` なら `{ value, keyIndex }` を返す。
4. `needsResign` は `unsign` を呼び、`keyIndex > 0` かを返す。

ヒント3（骨組み）:

```ts
export function unsign(signed: string, keys: string[]): Verified | undefined {
  const dot = signed.lastIndexOf('.');
  if (dot < 0) return undefined;
  const value = signed.slice(0, dot);
  const given = Buffer.from(signed.slice(dot + 1));
  for (const [keyIndex, key] of keys.entries()) {
    const expected = Buffer.from(mac(value, key));
    if (/* ? 長さが同じ */ && timingSafeEqual(expected, given)) return { value, keyIndex };
  }
  return undefined;
}
```

### 問題3 プロキシの後ろで、客の IP アドレスを決める

**目的**: プロキシの後ろで、`X-Forwarded-For` のうち信じてよい所から、客の IP アドレスを決めます。

**作るもの**: [client-ip.ts](client-ip.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `normalize(ip: string): string` | 関数 | `'::ffff:192.0.2.1'` を `'192.0.2.1'` にする | しない |
| `clientIp(input: ClientIpInput): string` | 関数 | 信じるプロキシの数（`trustedHops`）だけ右からたどった IP アドレスを返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[client-ip.ts](client-ip.ts) に、`clientIp({ remoteAddress, forwardedFor, trustedHops })` を書いてください。本文 7.1節で確かめた Express の `trust proxy`（数を渡したとき）と同じ答えを返します。

1. `forwardedFor`（`X-Forwarded-For` の値）をカンマで分け、前後の空白を除き、空のものを捨てる
2. 近い順に並べる: `[remoteAddress, 右端, 右から2つ目, …]`
3. その配列の `trustedHops` 番目（0 から数える）を返す。配列が短ければ、いちばん最後（いちばん遠い、左端）
4. `::ffff:192.0.2.1` のように、IPv4 を写した IPv6 の形は、`192.0.2.1` に直す

```sh
$ node --test client-ip.test.ts   # 書く前は 7 個が失敗
```

例です（テストのものに近い値にしました）。

| `remoteAddress` | `forwardedFor` | `trustedHops` | 近い順の配列 | 答え |
| --- | --- | --- | --- | --- |
| `10.0.0.5` | `192.0.2.1` | 0 | `[10.0.0.5, 192.0.2.1]` | `10.0.0.5` |
| `10.0.0.5` | `192.0.2.1` | 1 | 同じ | `192.0.2.1` |
| `10.0.0.5` | `198.51.100.7, 192.0.2.1` | 1 | `[10.0.0.5, 192.0.2.1, 198.51.100.7]` | `192.0.2.1`（客が書いた左は信じない） |
| `10.0.0.5` | `198.51.100.7, 192.0.2.1` | 2 | 同じ | `198.51.100.7` |
| `10.0.0.5` | `192.0.2.1` | 5 | `[10.0.0.5, 192.0.2.1]` | `192.0.2.1`（短いので最後） |
| `::ffff:10.0.0.5` | `undefined` | 0 | `[10.0.0.5]` | `10.0.0.5` |

ヒント1（使うもの）: `split(',')`・`map((s) => s.trim())`・`filter((s) => s !== '')`、`reverse()`（配列を逆に。元の配列も変わる）、`Math.min`、`startsWith('::ffff:')`・`slice`。

ヒント2（手順）:

1. `forwardedFor ?? ''` を分けて、空白と空の要素を除く。
2. `[remoteAddress, ...逆にしたもの]` で近い順の配列を作り、全部に「`::ffff:` を取る」関数をかける。
3. 位置は `Math.min(trustedHops, 配列の長さ - 1)`。その要素を返す。

ヒント3（骨組み）:

```ts
function normalize(ip: string): string {
  return ip.startsWith('::ffff:') && ip.includes('.') ? /* ? */ : ip;
}

export function clientIp({ remoteAddress, forwardedFor, trustedHops }: ClientIpInput): string {
  const forwarded = (forwardedFor ?? '').split(',').map((s) => s.trim()).filter((s) => s !== '');
  const chain = [remoteAddress, ...forwarded.reverse()].map(normalize);
  const index = Math.min(/* ? */, chain.length - 1);
  return chain[index] ?? normalize(remoteAddress);
}
```

`chain[index]` の型は `string | undefined`（`noUncheckedIndexedAccess`）なので、`??` で残りを決めておきます。

### 問題4 考えて答える

**目的**: 本番の環境の考え方を、言葉で説明します。

**作るもの**: predict.md の6つの答え

[predict.md](predict.md) の6つの問いに答えてください。

---

## 応用

### 問題5 `/healthz` と `/readyz` のルーター

**目的**: 「生きているか」（`/healthz`）と「頼みを受けられるか」（`/readyz`）を分けたルーターを作ります。

**作るもの**: [health.ts](health.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `withTimeout<T>(promise: Promise<T>, ms: number): Promise<T>` | 関数 | `ms` ミリ秒で終わらなければ失敗にする（どの確かめにも使う） | しない |
| `createHealthRouter(options: HealthOptions): Router` | 関数 | `/healthz` と `/readyz`（止めている間・確かめが失敗したら 503）を持つ `Router` を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `checks` は「名前 → 確かめる関数」のオブジェクトで、関数は **Promise** を返します（成功で解決、失敗なら reject。例: `{ db: () => pool.query('SELECT 1'), redis: () => redis.ping() }`）。`withTimeout(promise, ms)` も **Promise** を返します。`/readyz` のルートは `async (req, res) => { … }` にします。

**使うもの（思い出す）**:

| 名前 | どこで | 何をするか |
| --- | --- | --- |
| `Promise.race([promise, 時間切れで reject する Promise])` | 第3部 第12章 | 先に終わったほうになる。時間切れの側は `new Promise((_resolve, reject) => setTimeout(() => reject(new Error('…')), ms).unref())`（`unref` でプロセスを止めない。第3部 第13章） |
| `await Promise.allSettled(配列)` | 第3部 第12章 | 全部が終わるまで待ち、`{ status: 'fulfilled' }` か `{ status: 'rejected' }` の配列（**同時に**動かす） |
| `Object.keys(checks)` | 第11章 | 名前の配列（結果の `checks` を同じ名前で作る） |
| `router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); })` | 第5部 第24章 | どちらの応答にもヘッダを付ける |


[health.ts](health.ts) に、`createHealthRouter({ checks, timeoutMs, isStopping })` を書いてください。Express の `Router` を返します。本文 8.1節の `health.ts` を、確かめるものを複数にできるようにしたものです。

| 頼み | 応答 |
| --- | --- |
| `GET /healthz` | 200 `{ "status": "ok" }`。`checks` は呼ばない |
| `GET /readyz`（`isStopping()` が `true`） | 503 `{ "status": "stopping" }`。`checks` は呼ばない |
| `GET /readyz`（全部成功） | 200 `{ "status": "ok", "checks": { "db": "ok", "redis": "ok" } }` |
| `GET /readyz`（どれか失敗・時間切れ） | 503 `{ "status": "error", "checks": { "db": "error", "redis": "ok" } }` |

- どちらの応答にも `Cache-Control: no-store` を付ける
- `checks` は**同時に**動かし、それぞれ `timeoutMs` で打ち切る（終わらないものは失敗）
- 失敗の理由は、応答に書かない（ログには書いてよい）

```sh
$ node --test health.test.ts      # 書く前は 6 個が失敗
```

ヒント1（使うもの）: 本文 8.1節の `withTimeout`（このファイルには無いので、本文から写す）、`Promise.allSettled`（結果は `{ status: 'fulfilled' | 'rejected' }` の配列で、順番は渡した順）、`Object.keys`、`Router()` と `router.use`（第5部 第24章）、`res.set`・`res.status(…).json(…)`。

ヒント2（手順）:

1. `Router()` を作り、`router.use` で、どの応答にも `Cache-Control: no-store` を付けてから `next()`。
2. `/healthz` は `{ status: 'ok' }` を返すだけ。
3. `/readyz` は、`isStopping()` なら 503 `stopping`。
4. そうでなければ、`Object.keys(checks)` の名前の順に、`withTimeout(checks[name](), timeoutMs)` の配列を作って `allSettled` で待つ。
5. 結果を名前ごとに `'ok'`・`'error'` にしたオブジェクトを作り、1つでも `rejected` なら 503 `error`、なければ 200 `ok`。失敗の理由は `console.error` へ。

ヒント3（骨組み）:

```ts
router.get('/readyz', async (_req, res) => {
  if (isStopping()) {
    res.status(503).json({ status: 'stopping' });
    return;
  }
  const names = Object.keys(checks);
  const results = await Promise.allSettled(names.map((name) => withTimeout(Promise.resolve().then(() => checks[name]?.()), timeoutMs)));
  const summary: Record<string, 'ok' | 'error'> = {};
  for (const [i, r] of results.entries()) {
    summary[names[i] ?? ''] = r.status === 'fulfilled' ? /* ? */ : /* ? */;
  }
  const allOk = /* ? summary の値がすべて ok */;
  res.status(allOk ? 200 : 503).json({ status: allOk ? 'ok' : 'error', checks: summary });
});
```

`Promise.resolve().then(() => …)` は、`check` がその場で例外を投げたときも、失敗の Promise にするための書き方です。

### 問題6 落ちたら起動し直す見張り役

**目的**: アプリが落ちたら、待つ時間を延ばしながら起動し直す見張り役を作ります。続けて落ちすぎたら、あきらめます。

**作るもの**: [supervise.ts](supervise.ts)（型と `finish` はひな形にある）に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `supervise(options: SuperviseOptions): Supervisor` | 関数 | `stop()` を持つ `Supervisor` を返す | する |
| `start()` | 関数 | `supervise` の中で、子プロセスを起動し、終わったら待ってから起動し直す（あきらめるかも決める） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[supervise.ts](supervise.ts) に、`supervise(options)` を書いてください。本文 4.2節の `supervise.ts` を関数にして、2つの決まりを足したものです。子は `spawn(process.execPath, [script], { env, stdio: 'ignore' })` で起動します。

- 子が終わったら（止めている途中でなければ）、`min(baseDelayMs × 2^n, maxDelayMs)` ミリ秒待って起動し直す。`n` は「続けて落ちた回数」（最初は 0）
- 子が `stableMs` 以上動いてから終わったなら、続けて落ちた回数を 0 に戻してから待ち時間を決める
- 続けて落ちた回数が `maxRestarts` に達していたら、起動し直さずにあきらめる
- `stop()` は、子が動いていれば `SIGTERM` を送って、終わるのを待つ。待っている間（タイマーの途中）なら、タイマーを止める。どちらも、もう起動し直さない
- `done` は、見張りが終わったら `{ reason: 'stopped' | 'gave-up', restarts }`（起動し直した回数の合計）で解決する
- `onEvent` に、次の順で知らせる: 起動したら `{ type: 'start', pid }`、終わったら `{ type: 'exit', code, signal }`、待つ前に `{ type: 'wait', delayMs, restarts: 続けて落ちた回数（足した後）}`、あきらめたら `{ type: 'give-up', restarts }`

```sh
$ node --test supervise.test.ts   # 書く前は 5 個が失敗（子を本当に起動するので、数秒かかる）
```

テストが子として起動するプログラムは [fixtures/](fixtures/) にあります。

```ts
let finish!: (r: SuperviseResult) => void;
const done = new Promise<SuperviseResult>((resolve) => {
  finish = resolve;
});
// …終わるところで finish({ reason: 'stopped', restarts: total });
```

`baseDelayMs: 100`・`maxDelayMs: 300`・`maxRestarts: 3` で、すぐ落ちる子を見張ったときの知らせの順です。

| 順 | 知らせ | なぜ |
| --- | --- | --- |
| 1 | `start` → `exit` | 子が起動して、すぐ落ちた |
| 2 | `wait`（`delayMs: 100`、`restarts: 1`） | 続けて落ちた回数 0 → `100 × 2^0`、足して 1 |
| 3 | `start` → `exit` → `wait`（200、2） | `100 × 2^1` |
| 4 | `start` → `exit` → `wait`（300、3） | `100 × 2^2 = 400` は上限 300 で止まる |
| 5 | `start` → `exit` → `give-up`（`restarts: 3`） | 続けて落ちた回数が 3 に達した |

`done` は `{ reason: 'gave-up', restarts: 3 }` で解決します。

ヒント1（使うもの）: 本文 4.2節の `supervise.ts`、`spawn` と `exit` のイベント（`code`・`signal`）、`Date.now()`（動いた時間を計る）、`setTimeout`・`clearTimeout`、`child.kill('SIGTERM')`、下の `done` の書き方。

ヒント2（手順）:

1. 変数を用意する: 今の子 `child`、待っているタイマー `waiting`、`stopping`、続けて落ちた回数 `consecutive`、全部の回数 `total`、`done` と `finish`。
2. `start()` で `startedAt = Date.now()` を覚えて子を起動し、`start` を知らせる。
3. `exit` で `exit` を知らせる。止めている途中なら `finish({ reason: 'stopped', … })`。
4. 動いた時間が `stableMs` 以上なら `consecutive = 0`。`consecutive >= maxRestarts` なら `give-up` を知らせて `finish`。
5. そうでなければ待ち時間を計算し、`consecutive` と `total` を 1 足して `wait` を知らせ、`setTimeout` で `start()`。
6. `stop()` は `stopping = true` にし、タイマーの途中なら止めて `finish`、子が動いていれば `SIGTERM`。最後に `await done`。

ヒント3（骨組み）:

```ts
c.on('exit', (code, signal) => {
  child = undefined;
  onEvent({ type: 'exit', code, signal });
  if (stopping) {
    finish({ reason: 'stopped', restarts: total });
    return;
  }
  if (Date.now() - startedAt >= stableMs) consecutive = /* ? */;
  if (consecutive >= maxRestarts) {
    onEvent({ type: 'give-up', restarts: total });
    finish({ reason: 'gave-up', restarts: total });
    return;
  }
  const delayMs = Math.min(baseDelayMs * 2 ** consecutive, /* ? */);
  consecutive += 1;
  total += 1;
  onEvent({ type: 'wait', delayMs, restarts: consecutive });
  waiting = setTimeout(() => {
    waiting = undefined;
    start();
  }, delayMs);
});
```

`done` は、`new Promise` の `resolve` を外の変数に入れておき、終わるところで呼ぶと書けます。`!` は「後で必ず入れる」と TypeScript に伝える書き方です。

```ts
let finish!: (r: SuperviseResult) => void;
const done = new Promise<SuperviseResult>((resolve) => {
  finish = resolve;
});
```

### 問題7 本番の Cookie の設定と、名前の頭の決まり

**目的**: 本番の Cookie の設定と、名前の頭（`__Host-`・`__Secure-`）の決まりを、関数にして確かめます。

**作るもの**: [cookie-rules.ts](cookie-rules.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `sessionCookie(env: 'development' \| 'test' \| 'production'): { name: string; options: CookieOptions }` | 関数 | 環境ごとのセッションの Cookie の名前と属性を返す | する |
| `cookieProblems(name: string, options: CookieOptions): string[]` | 関数 | 名前の頭の決まりに合わない所の文の配列を返す | する |
| `hstsHeader(env: 'development' \| 'test' \| 'production', maxAgeDays: number): string \| undefined` | 関数 | 本番なら `Strict-Transport-Security` の値を、そうでなければ `undefined` を返す | する |

[cookie-rules.ts](cookie-rules.ts) に、3つの関数を書いてください（本文 7.3節、第4部 第22章 2.2節）。

| 関数 | すること |
| --- | --- |
| `sessionCookie(env)` | 本番: 名前 `__Host-sid`、`{ httpOnly: true, secure: true, sameSite: 'lax', path: '/' }`。開発とテスト: 名前 `sid`、`secure: false`（ほかは同じ） |
| `cookieProblems(name, options)` | 決まりに合わないところを、下の文で、この順に配列にして返す。合っていれば `[]` |
| `hstsHeader(env, maxAgeDays)` | 本番だけ `max-age=秒; includeSubDomains`。ほかは `undefined`。日数が 0 以上の整数でなければ例外 |

`cookieProblems` が返す文:

| 名前・設定 | 文 |
| --- | --- |
| `__Host-` で始まり、`secure` が `false` | `__Host- には Secure が要ります` |
| `__Host-` で始まり、`path` が `/` でない（無いときも） | `__Host- の path は / だけです` |
| `__Host-` で始まり、`domain` がある | `__Host- には domain を付けられません` |
| `__Secure-` で始まり、`secure` が `false` | `__Secure- には Secure が要ります` |
| `sameSite` が `'none'` で、`secure` が `false` | `SameSite=None には Secure が要ります` |

```sh
$ node --test cookie-rules.test.ts   # 書く前は 8 個が失敗
```

例です。

| 呼び出し | 結果 |
| --- | --- |
| `sessionCookie('production')` | `{ name: '__Host-sid', options: { httpOnly: true, secure: true, sameSite: 'lax', path: '/' } }` |
| `sessionCookie('development')` | `{ name: 'sid', options: { …, secure: false, … } }` |
| `cookieProblems('__Host-sid', { secure: false, domain: 'example.com' })` | `['__Host- には Secure が要ります', '__Host- の path は / だけです', '__Host- には domain を付けられません']` |
| `cookieProblems('sid', { sameSite: 'none' })` | `['SameSite=None には Secure が要ります']` |
| `cookieProblems('__Secure-x', { secure: true })` | `[]` |
| `hstsHeader('production', 365)` | `'max-age=31536000; includeSubDomains'`（365 × 24 × 60 × 60） |
| `hstsHeader('development', 365)` | `undefined` |
| `hstsHeader('production', 1.5)` | 例外 |

ヒント1（使うもの）: `startsWith`、`push` で配列に足す、`Number.isInteger`、本文 7.3節の表と、第4部 第22章 2.2節の `__Host-`・`__Secure-` の決まり。

ヒント2（手順）:

1. `sessionCookie` は、`env === 'production'` で名前と `secure` だけを変える。
2. `cookieProblems` は空の配列を作り、`__Host-` なら3つ、`__Secure-` なら1つの決まりを、表の順に調べて `push`。最後に `SameSite=None` を調べる。
3. `hstsHeader` は、先に日数を確かめて（本番でなくても例外）、本番でなければ `undefined`、本番なら秒にして文字列にする。

ヒント3（骨組み）:

```ts
export function cookieProblems(name: string, options: CookieOptions): string[] {
  const problems: string[] = [];
  if (name.startsWith('__Host-')) {
    if (!options.secure) problems.push('__Host- には Secure が要ります');
    if (/* ? */) problems.push('__Host- の path は / だけです');
    if (/* ? */) problems.push('__Host- には domain を付けられません');
  } else if (name.startsWith('__Secure-')) {
    /* ? */
  }
  if (options.sameSite === 'none' && !options.secure) problems.push('SameSite=None には Secure が要ります');
  return problems;
}
```

---

## 発展

### 問題8 `.env.example` と見比べるコマンド

**目的**: `.env.example` と、今の設定（環境変数か `.env`）を見比べ、付け忘れと書き間違いを見つけるコマンドを作ります。

**作るもの**: [check-env.ts](check-env.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `readEnvFile(file: string): Promise<Record<string, string> \| undefined>` | 関数 | ファイルを読んで `parseEnv` する（読めなければ理由を標準エラー出力に書いて `undefined`）。`.env.example` と `.env` の両方に使う | しない |
| `main(argv: string[], env: NodeJS.ProcessEnv): Promise<number>` | 関数 | 終了コード（0: 足りている、1: 足りない、2: 使い方の間違い）を返す | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[check-env.ts](check-env.ts) の `main(argv, env)` を書いて、次のコマンドを作ってください。設定の付け忘れと書き間違いを、デプロイの前に見つけるためのものです。

```sh
$ node check-env.ts .env.example [--env-file .env] [--production]
```

- `.env.example` を `util.parseEnv` で読む。**値が空の名前**（`SESSION_SECRETS=`）を「既定の値が無い＝本番では必須」とみなす
- 確かめる値は、`--env-file` のファイル（あれば）と環境変数 `env` を合わせたもの。同じ名前なら環境変数が勝つ（`node --env-file` と同じ）。空の文字列は、無いのと同じ
- `--env-file` のファイルにあって `.env.example` に無い名前ごとに `[注意] 名前: .env.example に無い名前です（書き間違い?）`（`.env.example` の所は、渡されたファイル名）
- 必須の名前に値が無ければ、`--production` のときは `[NG] 名前: 値がありません（本番では必須）`、無いときは `[注意] 名前: 値がありません（本番では必須）`
- 最後に、`[NG]` があれば `N 件の必須の設定が足りません` と書いて終了コード 1、無ければ `問題ありません` と書いて 0
- **値は、どこにも書かない**
- 使い方の間違い（ファイルの名前が無い、知らないオプション）と、読めないファイルは、標準エラー出力に理由を書いて終了コード 2

```sh
$ node --test check-env.test.ts   # 書く前は 6 個が失敗
```

`.env.example` が `NODE_ENV=development`・`SESSION_SECRETS=`・`DATABASE_URL=` のときの例です（模範解答で確かめた出力。行の順は `parseEnv` が返す名前の順です）。

| コマンド（`.env` は `SESION_SECRETS=x`） | 出力 | 終了コード |
| --- | --- | --- |
| `node check-env.ts .env.example` | `[注意] DATABASE_URL: …`、`[注意] SESSION_SECRETS: …`、`問題ありません` | 0 |
| `node check-env.ts .env.example --production` | `[NG] DATABASE_URL: …`、`[NG] SESSION_SECRETS: …`、`2 件の必須の設定が足りません` | 1 |
| `DATABASE_URL=postgres://… node check-env.ts .env.example --env-file .env --production` | `[注意] SESION_SECRETS: .env.example に無い名前です（書き間違い?）`、`[NG] SESSION_SECRETS: …`、`1 件の必須の設定が足りません` | 1 |
| `node check-env.ts` | 標準エラー出力に使い方 | 2 |
| `node check-env.ts .env.example --verbose` | 標準エラー出力に理由と使い方 | 2 |

ヒント1（使うもの）: `util.parseArgs`（第3部 第16章。`allowPositionals: true`、`options` の `type: 'string'`・`'boolean'`。知らないオプションは例外）、`util.parseEnv(文字列)`（`.env` の中身をオブジェクトにする）、`readFile`、`{ ...a, ...b }`（後ろが勝つ）、`in`（オブジェクトにその名前があるか）。

ヒント2（手順）:

1. `parseArgs` を `try` で囲み、失敗したら理由を `console.error` して 2。ファイルの名前がちょうど1つでなければ 2。
2. ファイルを読んで `parseEnv` する小さな関数を作る。読めなければ理由を `console.error` して `undefined` を返し、呼んだ側が 2 を返す。
3. `--env-file` のファイル（無ければ `{}`）と `env` を `{ ...ファイル, ...env }` で合わせる。
4. ファイルの名前のうち `.env.example` に無いものに `[注意]` を出す。
5. `.env.example` の値が空の名前ごとに、合わせた値が無い（か空）なら、`--production` で `[NG]`（数える）、無ければ `[注意]`。
6. 数が 1 以上なら `N 件の必須の設定が足りません` で 1、0 なら `問題ありません` で 0。

ヒント3（骨組み）:

```ts
const actual: Record<string, string | undefined> = { ...fromFile, ...env };
let missing = 0;
for (const name of Object.keys(fromFile)) {
  if (!(name in example)) console.log(`[注意] ${name}: ${exampleFile} に無い名前です（書き間違い?）`);
}
for (const [name, exampleValue] of Object.entries(example)) {
  if (exampleValue !== '') continue;
  const value = actual[name];
  if (/* ? 値がある */) continue;
  if (production) {
    console.log(`[NG] ${name}: 値がありません（本番では必須）`);
    missing += 1;
  } else {
    console.log(/* ? */);
  }
}
```

テストは、`env` に PATH なども渡さずに、コマンドを子プロセスとして動かします。

