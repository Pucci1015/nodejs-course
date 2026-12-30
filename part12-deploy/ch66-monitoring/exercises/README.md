# 第66章 練習問題

本文（[../README.md](../README.md)）の「手を動かす」を終えてから取り組んでください。模範解答は [../solutions/README.md](../solutions/README.md) にあります。
この練習問題は `~/dev/part12/ch66-monitoring/exercises/` で行います。最初に `cd exercises` で移動してください。

| 問題 | 種類 | テーマ | 使うファイル | 本文の節 |
| --- | --- | --- | --- | --- |
| 1 | 基本 | パーセンタイルとまとめ | [percentile.ts](percentile.ts)、[percentile.test.ts](percentile.test.ts) | 4.1 |
| 2 | 基本 | ログを読んで数える | [log-stats.ts](log-stats.ts)、[log-stats.test.ts](log-stats.test.ts) | 2.3 |
| 3 | 基本 | カウンタを Prometheus の文字の形に | [prom-text.ts](prom-text.ts)、[prom-text.test.ts](prom-text.test.ts) | 3.2 |
| 4 | 基本 | 考えて答える（調べる問題） | [predict.md](predict.md) | 1〜7 |
| 5 | 応用 | ヒストグラムと、分位数の推定 | [histogram.ts](histogram.ts)、[histogram.test.ts](histogram.test.ts) | 3.1・3.3 |
| 6 | 応用 | Express で、ルートの形ごとに数える | [http-metrics.ts](http-metrics.ts)、[http-metrics.test.ts](http-metrics.test.ts) | 3.3 |
| 7 | 応用 | 台を選ぶ・続けて失敗した台を休ませる | [target-pool.ts](target-pool.ts)、[target-pool.test.ts](target-pool.test.ts) | 7.1 |
| 8 | 発展 | 台をまたいで知らせを配る（Redis の Pub/Sub） | [shared-hub.ts](shared-hub.ts)、[shared-hub.test.ts](shared-hub.test.ts) | 7.3 |

**発展**（8）は、少し長めの問題です。できなくても、成果物に進んでかまいません。

## テストの使い方

問題4以外は、ファイルを書いて、`node --test ○○.test.ts` ですべてのテストが通れば完成です。書く前に失敗するテストの数は、それぞれの問題に書いてあります。模範解答で試すには、`MODULE=../solutions/○○.ts` を付けます（例: `MODULE=../solutions/percentile.ts node --test percentile.test.ts`）。

- 問題8のテストは、第6部の compose の Redis（127.0.0.1:6380）を使います。チャンネルの名前を `test:…` にするので、ほかのものには届きません。
- 問題6のテストは、Express のアプリを空いているポートで動かします。
- [typecheck.ts](typecheck.ts) は、テストの部品です。書き換えなくてかまいません。どのテストも最後に、書いたファイルに `tsc` のエラーが無いことを確かめます。

---

## 基本

### 問題1 パーセンタイルとまとめ

**目的**: 応答の時間のパーセンタイル（p50・p95 など）とまとめを計算します。

**作るもの**: [percentile.ts](percentile.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `percentile(values: number[], p: number): number` | 関数 | `values` の `p` パーセンタイルの値を返す（空・範囲の外なら投げる） | する |
| `summarize(values: number[]): Summary` | 関数 | 数・最小・平均・p50・p95・p99・最大の `Summary` を返す | する |

[percentile.ts](percentile.ts) に、2つの関数を書いてください。本文 4.1節の `load.ts` の `pick` を、関数にしたものです。

- `percentile(values, p)`: 小さい方から数えて「`ceil(p ÷ 100 × 個数)` 番目」（1 から数える。0 番目になるときは 1 番目）の値（**nearest-rank**）
  - `values` は並んでいなくてよい。**元の配列は並べ替えない**
  - `values` が空なら `values` を含む文で、`p` が 0〜100 の数でなければ（`NaN` も）`p` を含む文で例外
- `summarize(values)`: `{ count, min, mean, p50, p95, p99, max }`（`mean` は平均。`min` は `percentile(values, 0)`、`max` は `percentile(values, 100)`）。空なら `values` を含む文で例外

例（`values = [30, 10, 50, 20, 40]`。並べると `[10, 20, 30, 40, 50]`）:

| 呼び方 | 何番目か | 戻り値 |
| --- | --- | --- |
| `percentile(values, 0)` | `ceil(0)` = 0 → 1 番目 | `10` |
| `percentile(values, 20)` | `ceil(0.2 × 5)` = 1 番目 | `10` |
| `percentile(values, 50)` | `ceil(2.5)` = 3 番目 | `30` |
| `percentile(values, 95)` | `ceil(4.75)` = 5 番目 | `50` |
| `summarize(values)` | — | `{ count: 5, min: 10, mean: 30, p50: 30, p95: 50, p99: 50, max: 50 }` |
| `percentile([], 50)` | — | 例外 `values が空です` |
| `percentile(values, NaN)` | — | 例外 `p は 0〜100 です: NaN` |

呼んだ後も、`values` は `[30, 10, 50, 20, 40]` のままです。

```sh
$ node --test percentile.test.ts        # 書く前は 6 個が失敗
```

ヒント1（使うもの）: `values.toSorted((a, b) => a - b)`（元を変えずに並べる。第8部 第42章）、`Math.ceil`・`Math.max`、`reduce`（合計）。`!(p >= 0 && p <= 100)` は `NaN` も「違う」にします（`NaN` との比べはいつも `false`）。

ヒント2（手順）:

1. 空か、`p` が範囲の外かを調べて例外
2. 並べた写しを作る
3. `rank = Math.max(1, Math.ceil(p / 100 × 個数))`
4. 並べた写しの `rank - 1` 番目（0 から数える）を返す
5. `summarize` は、合計を `reduce` で求め、`percentile` を 0・50・95・99・100 で呼ぶ

ヒント3（骨組み）:

```ts
export function percentile(values: number[], p: number): number {
  if (values.length === 0) throw new Error('values が空です');
  if (/* ? */) throw new Error(`p は 0〜100 です: ${p}`);
  const sorted = /* ? */;
  const rank = Math.max(1, Math.ceil((p / 100) * sorted.length));
  return sorted[/* ? */] ?? 0;
}
```

### 問題2 ログを読んで数える

**目的**: 1行1つの JSON のログを読み、頼みの数・状態ごとの数・遅い頼み・エラーを数えます。

**作るもの**: [log-stats.ts](log-stats.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `RequestLine` | Zod のスキーマ | 頼みのログの1行の Zod のスキーマ（`msg: 'request'`・`url`・`status`・`ms`） | しない |
| `ErrorLine` | Zod のスキーマ | エラーのログの1行の Zod のスキーマ（`level` 50 以上・`errorId`） | しない |
| `logStats(lines: string[]): LogStats` | 関数 | 数えた `LogStats` を返す（JSON でない行や、形の違う行は数えずに飛ばす） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[log-stats.ts](log-stats.ts) に、`logStats(lines)` を書いてください。本文 2節の `app.ts` が書くログ（1 行 1 つの JSON）の行の配列を受け取り、次を返します。

| 項目 | 中身 |
| --- | --- |
| `requests` | `msg` が `'request'` で、`url`（文字列）・`status`（整数）・`ms`（数）がそろった行の数 |
| `byStatus` | その行の `status` を、100 の位ごとに数えたもの（`{ '2xx': 4, '5xx': 1 }`）。出てこないものは書かない |
| `slowest` | その行の `{ url, ms }` を、`ms` の大きい順に 3 つまで。同じ `ms` なら、先に出た行が先 |
| `errors` | `level` が 50 以上で、`errorId`（文字列）がある行の `{ errorId, message }`（`message` は `err.message`。無ければ `''`）。出てきた順 |
| `skipped` | JSON として読めない行と、読めても**オブジェクトでない**（配列・数・文字列・`null`）行の数。空の行（空白だけ）は数えない |

- 項目が足りない・型が違う行は、数えずに飛ばす（例外にしない）

例: 次の 8 行を渡すと、

```
{"msg":"request","url":"/a","status":200,"ms":5}
{"msg":"request","url":"/b","status":201,"ms":40}
{"msg":"request","url":"/boom","status":500,"ms":2}
{"level":50,"errorId":"e1","err":{"message":"だめ"},"msg":"unhandled error"}
{"msg":"request","url":"/c","status":"200","ms":9}
not json
[1,2]
   
```

```ts
{
  requests: 3,                      // 5 行目は status が文字列なので数えない
  byStatus: { '2xx': 2, '5xx': 1 },
  slowest: [{ url: '/b', ms: 40 }, { url: '/a', ms: 5 }, { url: '/boom', ms: 2 }],
  errors: [{ errorId: 'e1', message: 'だめ' }],
  skipped: 2,                       // not json と [1,2]。空白だけの行は数えない
}
```

```sh
$ node --test log-stats.test.ts         # 書く前は 6 個が失敗
```

ヒント1（使うもの）: 本文 2.3節の `JSON.parse` を `try` / `catch` で包む形、`Array.isArray`、Zod の `z.object({ msg: z.literal('request'), url: z.string(), status: z.number().int(), ms: z.number() }).safeParse(entry)`（`z.object` はほかの項目があってもよい）、`Math.floor(status / 100)`、`toSorted`（同じ値の順番を変えない）・`slice(0, 3)`。

ヒント2（手順）:

1. 空白だけの行は飛ばす（数えない）
2. `JSON.parse` に失敗したら `skipped += 1`。オブジェクトでない（`null`・配列・数・文字列）ときも `skipped += 1`
3. 頼みの行の形に合えば、`requests += 1`、`byStatus` の `` `${Math.floor(status / 100)}xx` `` を 1 増やし、`{ url, ms }` を配列に足す
4. エラーの行の形（`level` 50 以上・`errorId` が文字列）に合えば、`errors` に足す（`err?.message ?? ''`）
5. 最後に、配列を `ms` の大きい順に並べて 3 つまで取る

ヒント3（骨組み）:

```ts
const RequestLine = z.object({ msg: z.literal('request'), url: z.string(), status: z.number().int(), ms: z.number() });
const ErrorLine = z.object({ level: z.number().min(50), errorId: z.string(), err: z.object({ message: z.string() }).optional() });

for (const line of lines) {
  if (line.trim() === '') continue;
  let entry: unknown;
  try {
    entry = JSON.parse(line);
  } catch {
    /* ? */
  }
  if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) { /* ? */ }
  const req = RequestLine.safeParse(entry);
  if (req.success) { /* ? */ }
  const err = ErrorLine.safeParse(entry);
  if (err.success) stats.errors.push({ errorId: err.data.errorId, message: /* ? */ });
}
```

### 問題3 カウンタを Prometheus の文字の形に

**目的**: カウンタを、Prometheus の文字の形にします。ラベルの値の特別な文字もエスケープします。

**作るもの**: [prom-text.ts](prom-text.ts) に、次の2個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `escapeValue(v: string): string` | 関数 | ラベルの値の `\`・`"`・改行を `\\`・`\"`・`\n` にする | しない |
| `formatCounter(name: string, help: string, samples: Sample[]): string` | 関数 | `# HELP`・`# TYPE` とサンプルの行の文字を返す（名前やラベルが正しくなければ投げる） | する |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[prom-text.ts](prom-text.ts) に、`formatCounter(name, help, samples)` を書いてください。本文 3.2節の `render` を、きちんとしたものにします。

```
# HELP 名前 説明
# TYPE 名前 counter
名前{ラベル="値",…} 数
```

- 最後に改行を付ける。ラベルが無ければ `{}` を書かない
- ラベルは、**名前の順**（文字の順）に並べる（同じ組なら、いつも同じ行になる）
- ラベルの値の `\` を `\\` に、`"` を `\"` に、改行を `\n`（`\` と `n` の 2 文字）にする。`help` の `\` と改行も同じようにする（`help` の `"` はそのまま）
- `name` が `/^[a-zA-Z_:][a-zA-Z0-9_:]*$/` に合わなければ、`name` を含む文で例外
- ラベルの名前が `/^[a-zA-Z_][a-zA-Z0-9_]*$/` に合わないか、`__` で始まる（Prometheus が使う）なら、「ラベル」を含む文で例外
- `value` が 0 以上の数でなければ（`NaN` も）、`value` を含む文で例外

例:

```ts
formatCounter('http_requests_total', 'リクエストの数', [
  { labels: { status: '200', method: 'GET' }, value: 2 },
  { labels: {}, value: 1 },
  { labels: { path: 'a"b\\c' }, value: 0 }, // 値は a"b\c の 5 文字
]);
```

```
# HELP http_requests_total リクエストの数
# TYPE http_requests_total counter
http_requests_total{method="GET",status="200"} 2
http_requests_total 1
http_requests_total{path="a\"b\\c"} 0
```

（最後の行の後にも改行があります。）`method` が `status` より先に出るのは、名前の順に並べるからです。

| 呼び方 | 例外の文 |
| --- | --- |
| `name` が `'bad-name'` | `name が正しくありません: bad-name` |
| ラベルの名前が `'__x'` | `ラベルの名前が正しくありません: __x` |
| `value` が `-1` | `value はカウンタなので 0 以上の数です: -1` |

（テストは、`name`・`ラベル`・`value` の言葉が入っているかだけを確かめます。）

```sh
$ node --test prom-text.test.ts         # 書く前は 7 個が失敗
```

ヒント1（使うもの）: `replaceAll`（**`\` を最初に**置き換える。後にすると、`"` を `\"` にしたときの `\` まで `\\` にしてしまう）、`Object.entries(labels).toSorted(…)`、正規表現の `test`、`startsWith('__')`、`Number.isFinite`。

ヒント2（手順）:

1. `name` を確かめる
2. 最初の2行（`# HELP`・`# TYPE`）を作る。`help` は `\` と改行だけを置き換える
3. `samples` ごとに、ラベルを名前の順に並べ、名前を確かめてから `名前="エスケープした値"` を作る
4. `value` を確かめる
5. ラベルがあれば `{…}` を付けた行、無ければ `名前 数` の行。最後に `join('\n') + '\n'`

ヒント3（骨組み）:

```ts
function escapeValue(v: string): string {
  return v.replaceAll('\\', '\\\\').replaceAll(/* ? */).replaceAll('\n', '\\n');
}

for (const { labels, value } of samples) {
  const parts: string[] = [];
  for (const [k, v] of Object.entries(labels).toSorted(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    if (/* ? */) throw new Error(`ラベルの名前が正しくありません: ${k}`);
    parts.push(`${k}="${escapeValue(v)}"`);
  }
  if (!Number.isFinite(value) || value < 0) throw new Error(`value はカウンタなので 0 以上の数です: ${value}`);
  lines.push(`${name}${parts.length ? /* ? */ : ''} ${value}`);
}
```

### 問題4 考えて答える

**目的**: 監視と計測の考え方を、動かす前に予想します。

**作るもの**: predict.md の6つの答え

[predict.md](predict.md) の 6 つの問いに答えてください。問い4は、予想してから、本文の `app.ts` と `load.ts` で試します。

---

## 応用

### 問題5 ヒストグラムと、分位数の推定

**目的**: ヒストグラムに、バケツの数から分位数を推定するメソッドを足します。

**作るもの**: [histogram.ts](histogram.ts) に、次の1つを書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `class Histogram` | クラス | 値を入れるとバケツごとに数え、分位数を推定できるクラス（バケツが正しくなければ投げる） | する |

[histogram.ts](histogram.ts) に、`Histogram` のクラスを書いてください。本文 3.1節のヒストグラムに、「バケツの数から p95 などを推定する」を足します。Prometheus の `histogram_quantile` と同じ考え方です。

- `new Histogram(buckets)`: 区切り（`[0.01, 0.05, 0.1]` など）。空・小さい順でない・同じ値がある・数でない、なら `buckets` を含む文で例外
- `observe(value)`: 値を数える。区切りちょうどの値は、その区切りのバケツ（**以下**）。どの区切りより大きければ `+Inf` のバケツ。`NaN` は数えない
- `snapshot()`: `{ buckets: [{ le, count }, …], sum, count }`。`count` は**累積**（その区切り以下の数）。最後に `le: Infinity`
- `quantile(q)`（`q` は 0〜1。違えば `q` を含む文で例外）:
  1. `rank = q × 全部の数`
  2. 累積の数が `rank` 以上になる、最初のバケツを探す
  3. そのバケツの中は、下の区切り（最初のバケツなら 0）から上の区切りまで、一様に散らばっているとして、`下 + (上 - 下) × (rank - 下のバケツまでの累積) ÷ このバケツの数` を返す
  4. `+Inf` のバケツなら、いちばん大きい区切りを返す（それより上は分からない）。数が 0 なら `NaN`

```sh
$ node --test histogram.test.ts         # 書く前は 7 個が失敗
```

例: 区切り `[0.1, 0.2]` に 0.15 を 10 個入れると、`quantile(0.9)` は `0.1 + 0.1 × 9/10 = 0.19` です（本当はどれも 0.15 なので、推定には誤差があります）。

もう1つの例: 区切り `[0.01, 0.05, 0.1]` に `0.005`・`0.01`・`0.03`・`0.04`・`0.2` を入れると:

| 呼び方 | 戻り値 | 計算 |
| --- | --- | --- |
| `snapshot().buckets` | `[{ le: 0.01, count: 2 }, { le: 0.05, count: 4 }, { le: 0.1, count: 4 }, { le: Infinity, count: 5 }]` | `0.01` ちょうどは `le: 0.01` に入る。`0.2` は `+Inf` |
| `quantile(0.5)` | `0.02` | `rank = 2.5`。累積が 2.5 以上の最初は `le: 0.05`（下 0.01、下までの累積 2、この中 2 個）→ `0.01 + 0.04 × 0.5 / 2` |
| `quantile(0.6)` | `0.03` | `rank = 3` → `0.01 + 0.04 × 1 / 2` |
| `quantile(1)` | `0.1` | `rank = 5` は `+Inf` のバケツ → いちばん大きい区切り |

ヒント1（使うもの）: クラスの `#` の項目（第7部 第36章）、`findIndex((le) => value <= le)`（見つからなければ `-1`）、`Number.isFinite`・`Number.isNaN`、`Infinity`。

ヒント2（手順）:

1. コンストラクタで区切りを確かめ、バケツごとの数を**累積でなく**、区切りの数 + 1（`+Inf` のぶん）の 0 の配列で持つ
2. `observe`: `NaN` なら何もしない。`findIndex` で入るバケツを探し、`-1` なら最後（`+Inf`）。その数と、`sum`・`count` を増やす
3. `snapshot`: 前から足し上げて、累積の `{ le, count }` にする（最後は `le: Infinity`）
4. `quantile`: `q` を確かめ、数が 0 なら `NaN`。`rank = q × count`、累積が `rank` 以上の最初のバケツを探し、問題文の 3・4 の式で返す

ヒント3（骨組み）:

```ts
quantile(q: number): number {
  if (!(q >= 0 && q <= 1)) throw new Error(`q は 0〜1 です: ${q}`);
  if (this.#count === 0) return Number.NaN;
  const rank = q * this.#count;
  const { buckets } = this.snapshot();
  for (let i = 0; i < buckets.length; i += 1) {
    const b = buckets[i];
    if (!b || b.count < rank) continue;
    if (b.le === Infinity) return /* ? いちばん大きい区切り */;
    const lower = i === 0 ? 0 : (this.#bounds[i - 1] ?? 0);
    const below = i === 0 ? 0 : (buckets[i - 1]?.count ?? 0);
    const inBucket = b.count - below;
    if (inBucket === 0) return lower;
    return /* ? */;
  }
  return this.#bounds.at(-1) ?? 0;
}
```

### 問題6 Express で、ルートの形ごとに数える

**目的**: Express のリクエストを、ルートの形（`/tasks/:id`）ごとに数えるミドルウェアを作ります。

**作るもの**: [http-metrics.ts](http-metrics.ts) に、次の4個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createHttpMetrics(options: { now?: () => number } = {}): HttpMetrics` | 関数 | `middleware` と `render()` を持つオブジェクトを返す | する |
| `routeOf(req: express.Request): string` | 関数 | `createHttpMetrics` の中で、合ったルートの形を返す（無ければ `'unmatched'`） | しない（関数の中に書く） |
| `middleware` | 関数 | `createHttpMetrics` の中で作る、応答が終わったらメソッド・ルート・状態ごとに数を足すミドルウェア | しない（関数の中に書く） |
| `render(): string` | 関数 | `createHttpMetrics` の中で、数えたものを Prometheus の文字の形にする | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[http-metrics.ts](http-metrics.ts) に、`createHttpMetrics({ now })` を書いてください。本文 3.3節の `app.ts` の数える所を、どのアプリにも付けられる形にします。戻り値は `{ middleware, render }` です。

- `middleware`: 頼みが終わったとき（`res` の `finish`）に、次を数える
  - `http_requests_total{method="GET",route="…",status="200"}` のカウンタ（ラベルはこの順）
  - ルートごとの、かかった秒数のヒストグラム `http_request_duration_seconds`（区切りは 0.01・0.05・0.1・0.5・1）。`_bucket{route="…",le="…"}`（累積、最後に `le="+Inf"`）・`_sum{route="…"}`・`_count{route="…"}`
- `route` は、**`req.baseUrl` + `req.route.path`**（`app.use('/api/tasks', router)` の下の `/:id` なら `/api/tasks/:id`）。ルートに合わなかった頼み（404 など）は `unmatched`。URL そのものは、どこにも書かない
- 時間は `now()`（ミリ秒。既定は `performance.now()`）で、頼みの始めと終わりに1回ずつ読む
- `render()`: Prometheus の文字の形（`# TYPE http_requests_total counter`、`# TYPE http_request_duration_seconds histogram` の行を含む）

```sh
$ node --test http-metrics.test.ts      # 書く前は 5 個が失敗
```

ヒント1（使うもの）: 本文 3.3節の `app.ts` の数える所、`res.once('finish', …)`（第4部 第17章）、`const r: unknown = req.route` と `'path' in r`、`req.baseUrl`、`Map`。

ヒント2（手順）:

1. 数を置く `Map` を2つ作る: カウンタ（ラベルの文字 → 数）、ヒストグラム（route → `{ buckets, sum, count }`）
2. `middleware`: 始めに `now()` を読み、`next()` を呼ぶ。`finish` で、もう一度 `now()` を読んで秒にする
3. `finish` の中で route を決める（`req.route` が無ければ `unmatched`）
4. カウンタのキー `` method="…",route="…",status="…" `` を 1 増やす。ヒストグラムは、区切りごとに「その秒数以下なら 1 足す」（それだけで累積になる）
5. `render`: `# HELP`・`# TYPE` の行と、`Map` の中身を Prometheus の形で並べる

ヒント3（骨組み）:

```ts
function routeOf(req: express.Request): string {
  const r: unknown = req.route;
  return typeof r === 'object' && r !== null && 'path' in r && typeof r.path === 'string' ? /* ? */ : 'unmatched';
}

const middleware: express.RequestHandler = (req, res, next) => {
  const start = now();
  res.once('finish', () => {
    const seconds = (now() - start) / 1000;
    const route = routeOf(req);
    const key = `method="${req.method}",route="${route}",status="${res.statusCode}"`;
    counts.set(key, /* ? */);
    const h = durations.get(route) ?? { buckets: BUCKETS.map(() => 0), sum: 0, count: 0 };
    BUCKETS.forEach((le, i) => {
      if (/* ? */) h.buckets[i] = (h.buckets[i] ?? 0) + 1;
    });
    h.sum += seconds;
    h.count += 1;
    durations.set(route, h);
  });
  next();
};
```

### 問題7 台を選ぶ・続けて失敗した台を休ませる

**目的**: ロードバランサの、台を選ぶ・続けて失敗した台を休ませる部分を作ります。

**作るもの**: [target-pool.ts](target-pool.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `createTargetPool(targets: string[], options: PoolOptions): TargetPool` | 関数 | `pick`・`reportSuccess`・`reportFailure`・`status` を持つオブジェクトを返す | する |
| `isUp(s: State)` | 関数 | `createTargetPool` の中で、その台が休みの時間を過ぎているかを返す | しない（関数の中に書く） |
| `find(target: string)` | 関数 | `createTargetPool` の中で、その台の状態を探す | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

[target-pool.ts](target-pool.ts) に、`createTargetPool(targets, { failThreshold, cooldownMs, now })` を書いてください。本文 7.1節の `pick` に、「続けて失敗した台を、しばらく休ませる」（**サーキットブレーカ**の考え方）を足します。

- `pick()`: 休んでいない台を、順番に（ラウンドロビン）返す。全部休んでいれば `undefined`
- `reportFailure(target)`: 続けての失敗の数を 1 増やす。`failThreshold` 回になったら、`now() + cooldownMs` まで休ませる。休みが明けた台は、**1 回の失敗で、すぐまた休む**（休む前の失敗の数を `failThreshold - 1` にしておく）
- `reportSuccess(target)`: 続けての失敗の数を 0 にする
- 知らない台の報告は無視する
- `status()`: `[{ target, up, failures }, …]`（`targets` の順）
- `targets` が空か、同じ台が2つあれば、`targets` を含む文で例外

例（`createTargetPool(['a', 'b'], { failThreshold: 2, cooldownMs: 1000, now: () => t })`、`t` は最初 0）:

| したこと | `pick()` の結果 | `status()` の a |
| --- | --- | --- |
| `pick()` を3回 | `'a'`・`'b'`・`'a'` | `{ up: true, failures: 0 }` |
| `reportFailure('a')` | — | `{ up: true, failures: 1 }` |
| もう一度 `reportFailure('a')`（2 回目で休む） | `pick()` を2回 → `'b'`・`'b'` | `{ up: false, failures: 1 }`（`failThreshold - 1`） |
| `t = 1000`（休みが明ける） | `pick()` を2回 → `'a'`・`'b'` | `{ up: true, failures: 1 }` |
| `reportFailure('a')`（明けてすぐ 1 回失敗） | — | `{ up: false, failures: 1 }`（すぐまた休む） |

```sh
$ node --test target-pool.test.ts       # 書く前は 6 個が失敗
```

休みが明けた台に、いきなり全部の頼みを送らず、1 回だけ試して様子を見る形を、**半開き**（half-open）と呼びます。

ヒント1（使うもの）: 本文 7.1節の `balancer.ts` の `pick`（`(next + i) % targets.length`）、`new Set(targets).size`（同じものがあるか）、`find`。

ヒント2（手順）:

1. `targets` を確かめ、台ごとに `{ target, failures: 0, downUntil: 0 }` を作る
2. 「休んでいないか」は `downUntil <= now()`
3. `pick`: `next` から順に、休んでいない台を探す。見つけたら、`next` をその次にして返す
4. `reportFailure`: 数を 1 増やし、`failThreshold` 以上なら `downUntil = now() + cooldownMs`、`failures = failThreshold - 1`
5. `reportSuccess`: 数を 0 に。知らない台は、`find` が `undefined` なので何もしない

ヒント3（骨組み）:

```ts
pick() {
  for (let i = 0; i < states.length; i += 1) {
    const s = states[(next + i) % states.length];
    if (s && isUp(s)) {
      next = /* ? */;
      return s.target;
    }
  }
  return undefined;
},
reportFailure(target) {
  const s = find(target);
  if (!s) return;
  s.failures += 1;
  if (/* ? */) {
    s.downUntil = /* ? */;
    s.failures = options.failThreshold - 1;
  }
},
```

---

## 発展

### 問題8 台をまたいで知らせを配る（Redis の Pub/Sub）

**目的**: Redis の Pub/Sub で、台をまたいで知らせを配るハブを作ります。どの台に SSE がつながっていても、知らせが届きます。

**作るもの**: [shared-hub.ts](shared-hub.ts) に、次の3個を書きます。

| 名前 | 種類 | 何をするか | export |
| --- | --- | --- | --- |
| `Message` | Zod のスキーマ | Pub/Sub で送る知らせ（`userId`・`event`）の Zod のスキーマ | しない |
| `createSharedHub(options: { publisher: RedisClient; subscriber: RedisClient; channel: string }): SharedHub` | 関数 | `start`・`subscribe`・`publish`・`close` を持つオブジェクトを返す | する |
| `deliver(raw: string): void` | 関数 | `createSharedHub` の中で、届いた文字を確かめて、その人の聞き手に渡す（JSON でない・形が違うものは捨てる） | しない（関数の中に書く） |

「export しない」の関数は、模範解答が同じ処理をまとめるために作った補助の関数です。名前や分け方は自由で、まとめずに書いてもかまいません（テストは使いません）。

**関数の形**: `createSharedHub(…)` はオブジェクトを返します（Promise ではない）。

| メソッド | 返すもの |
| --- | --- |
| `start()` | **Promise**（`await subscriber.subscribe(…)` が終わったら解決） |
| `subscribe(userId, listener)` | 外す関数（Promise ではない） |
| `publish(userId, event)` | **Promise**（`await publisher.publish(…)`） |
| `close()` | **Promise**（`await subscriber.unsubscribe(channel)`） |

`subscriber.subscribe(channel, 受け取る関数)` の受け取る関数は、届いた文字（`raw`）を1つ受け取ります（第6部 第34章 6節）。この台の客は `Map<userId, Set<listener>>` に置きます。`deliver(raw)` では、`JSON.parse` を `try` / `catch` で受け、`Message.safeParse` で確かめ、`listener(event)` も1つずつ `try` / `catch` で呼びます。


[shared-hub.ts](shared-hub.ts) に、`createSharedHub({ publisher, subscriber, channel })` を書いてください。本文 7.3節の表の「SSE のハブ」の直し方です。第5部 第27章のハブは、同じ台の客にしか配れませんでした。これを、Redis の Pub/Sub（第6部 第34章 6節）で全部の台に流し、それぞれの台が、自分につながっている客に配る形にします。成果物で使います。

- `start()`: `subscriber.subscribe(channel, 受け取る関数)` で購読を始める
- `subscribe(userId, listener)`: この台の、その人の客を足す。戻り値の関数を呼ぶと外す
- `publish(userId, event)`: `{ userId, event }` を JSON にして `publisher.publish(channel, …)` する。**自分の台の客にも、Redis を通って届く**（ここで直接配らない。2 回届いてしまう）
- 受け取ったメッセージは、Zod で形を確かめる（`userId` は 1 文字以上の文字列、`event` は `{ type: 1 文字以上の文字列, data: 何でも }`）。JSON でない・形が違うものは捨てる
- その人の客に配る。1 人の客の関数が例外を投げても、ほかの客には配る
- `close()`: `subscriber.unsubscribe(channel)` して、客を全部外す（接続は閉じない）

```sh
$ node --test shared-hub.test.ts        # 書く前は 7 個が失敗
```

テストは、2 台ぶんのハブ（それぞれ publisher と subscriber の 2 本の接続）を同じプロセスで作り、台 a で `publish` したものが台 b の客に届くかを確かめます。

ヒント1（使うもの）: Redis の Pub/Sub（第6部 第34章 6節。購読している接続はほかのコマンドに使えないので、`publisher` と `subscriber` は別の接続）、`Map<string, Set<Listener>>`、`JSON.stringify`・`JSON.parse`、Zod の `safeParse`、`try` / `catch`。

ヒント2（手順）:

1. 受け取ったメッセージを配る関数 `deliver(raw)` を作る: `JSON.parse`（失敗なら捨てる）→ Zod で確かめる（違えば捨てる）→ その人の客を1つずつ、`try` で包んで呼ぶ
2. `start`: `subscriber.subscribe(channel, deliver)`
3. `subscribe`: その人の `Set` が無ければ作って足す。戻り値の関数で `delete` し、空になったら `Map` からも消す
4. `publish`: `publisher.publish(channel, JSON.stringify({ userId, event }))` だけ（自分の台にも Redis から届く）
5. `close`: `unsubscribe` して `Map` を空にする

ヒント3（骨組み）:

```ts
const Message = z.object({ userId: z.string().min(1), event: z.object({ type: z.string().min(1), data: z.unknown() }) });

function deliver(raw: string): void {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return;
  }
  const m = Message.safeParse(parsed);
  if (!m.success) return;
  for (const l of /* ? その人の客。いなければ空 */) {
    try {
      l({ type: m.data.event.type, data: m.data.event.data });
    } catch {
      // 1 人の客の失敗で、ほかの客に配るのをやめない
    }
  }
}
```

