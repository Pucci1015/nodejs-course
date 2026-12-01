/* 第26章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch26/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s4-1-1": {"label": "4.1節 node service-split.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node service-split.mjs"], [0, "w", 250], [0, "o", "{ id: 1, title: '牛乳を買う', createdAt: '2026-11-09T09:00:00.000Z' }"], [0, "o", "{ id: 1, title: '牛乳を買う', createdAt: '2026-11-09T09:00:00.000Z' }"], [0, "o", "間違い: title は 1〜100 文字です"]]},
  "te-s5-2-1": {"label": "5.2節 node samples/config-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/config-demo.mjs"], [0, "w", 250], [0, "$", "PORT=abc LOG_LEVEL=loud node samples/config-demo.mjs"], [0, "w", 250], [0, "o", "設定が正しくありません:"], [0, "o", "  PORT: 0〜65535 の整数"], [0, "o", "  LOG_LEVEL: 無効な選択: …"]]},
  "te-s5-2-2": {"label": "5.2節 node config-check.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node config-check.mjs"], [0, "w", 250], [0, "o", "設定: { port: 3000, logLevel: 'info' }"], [0, "$", "PORT=abc LOG_LEVEL=loud node config-check.mjs"], [0, "w", 250], [0, "o", "設定が正しくありません:"], [0, "o", "  PORT: 0〜65535 の整数"], [0, "o", "  LOG_LEVEL: 無効な選択: \"error\"、\"warn\"、\"info\"、\"debug\"のいずれかである必要があります"]]},
  "te-s6-2-1": {"label": "6.2節 node pino-log.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node pino-log.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -i http://127.0.0.1:9337/hello"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "X-Request-Id: e18de592-5e48-4d1a-8c7b-5fd4bc916f73"], [0, "o", "..."], [0, "o", "{\"message\":\"こんにちは\"}"]]},
  "te-s8-1-1": {"label": "8.1節 node graceful.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node graceful.mjs"], [0, "w", 250], [0, "o", "http://127.0.0.1:9337/ で待っています（Ctrl+C で止める）"], [0, "o", "# 別のターミナルで（3秒かかる）"], [0, "$", "curl -s http://127.0.0.1:9337/slow"], [0, "w", 250], [0, "o", "# curl が待っている間に、サーバのターミナルで Ctrl+C を押す"]]},
  "ex-ex1-1": {"label": "問題1 node --test env-values.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test env-values.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test health.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test health.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node --test mask-url.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test mask-url.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "layers", "term": "層", "en": "layer", "match": ["3つの層"], "ref": "#s3", "refLabel": "3節", "short": "アプリを「ルート（HTTP）」「サービス（仕事の決まり）」「データ（覚え方）」に分けたもの。呼ぶのは上から下への一方向。", "more": "コントローラ・ユースケース・リポジトリなど、名前は本や会社で違う。"},
  {"id": "repository", "term": "リポジトリ", "en": "repository", "match": ["repositories"], "ref": "#s3", "refLabel": "3節", "short": "データの層の部品。どこに・どう覚えるか（Map、SQL）を受け持ち、仕事の決まりは知らない。", "more": "Git のリポジトリとは別の意味。"},
  {"id": "domainerror", "term": "仕事の言葉のエラー", "en": "domain error", "match": ["NotFoundError"], "ref": "#s3", "refLabel": "3節", "short": "サービスが投げる <code>NotFoundError</code>・<code>ConflictError</code> のようなエラー。HTTP のステータスへの読み替えは、ルートの側で1か所だけ。 |"},
  {"id": "di", "term": "依存性の注入", "en": "dependency injection", "match": ["依存性の注入"], "mark": false, "ref": "#s4-1", "refLabel": "4.1節", "short": "使うもの（データの層・時計・設定）を、中で作らずに引数で渡すこと。テストで偽物に差し替えられる。 |"},
  {"id": "comproot", "term": "コンポジションルート", "en": "composition root", "match": ["コンポジションルート"], "ref": "#s4-1", "refLabel": "4.1節", "short": "本物の部品を選んでつなぐ1か所（<code>server.mjs</code>）。<code>process.env</code> を読むのもここだけ。 |"},
  {"id": "twelvefactor", "term": "The Twelve-Factor App", "match": ["Twelve-Factor"], "ref": "#s5-1", "refLabel": "5.1節", "short": "Web アプリの作り方の12の心得。設定は環境変数で渡す、ログは標準出力に流す、など。 |"},
  {"id": "failfast", "term": "fail fast", "match": ["fail fast"], "ref": "#s5-2", "refLabel": "5.2節", "short": "間違いがあれば、動き出す前にすぐ止まること。原因がすぐ分かる。 |"},
  {"id": "envfile", "term": ".env ファイル", "en": ".env file", "match": [".env"], "ref": "#s5-3", "refLabel": "5.3節", "short": "開発用の環境変数を <code>名前=値</code> で並べたファイル。<code>node --env-file=.env</code> で読む。Git には入れない。 |"},
  {"id": "structlog", "term": "構造化ログ", "en": "structured logging", "match": ["構造化ログ"], "ref": "#s6-1", "refLabel": "6.1節", "short": "1行に1つの JSON で書くログ。項目で探したり数えたりできる。 |"},
  {"id": "pino", "term": "pino", "match": ["pino"], "ref": "#s6-1", "refLabel": "6.1節", "short": "Node.js でよく使われる、速い構造化ログのライブラリ。 |"},
  {"id": "childlogger", "term": "子のロガー", "en": "child logger", "match": ["子のロガー", "logger.child"], "ref": "#s6-2", "refLabel": "6.2節", "short": "<code>logger.child({ reqId })</code> で作る、決まった項目を毎行に付けるロガー。 |"},
  {"id": "redact", "term": "redact", "match": ["redact"], "ref": "#s6-3", "refLabel": "6.3節", "short": "ログに書く前に、秘密の値（Cookie・Authorization など）を伏せること。 |"},
  {"id": "healthcheck", "term": "ヘルスチェック", "en": "health check", "match": ["ヘルスチェック"], "ref": "#s7", "refLabel": "7節", "short": "外から「動いているか（/healthz）」「受け付けられるか（/readyz）」を確かめるための URL。 |"},
  {"id": "sigterm", "term": "SIGTERM", "match": ["SIGTERM"], "ref": "#s8-1", "refLabel": "8.1節", "short": "プロセスに「止まってください」と頼むシグナル。Docker や PaaS は、止めるときにまずこれを送る。 |"},
  {"id": "loadbalancer", "term": "ロードバランサ", "en": "load balancer", "match": ["ロードバランサ"], "ref": "#s8-1", "refLabel": "8.1節", "short": "前に立って、リクエストを複数のサーバに振り分けるもの。/readyz を見て、送る先を決める。 |"}
];

Course.init({ key: 'ch26', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
/* 5節 設定: 練習問題5の解答をそのまま使う */
// 練習問題5の模範解答: 設定を環境変数から読み、起動するときに1回だけ確かめる

z.config(z.locales.ja());

class ConfigError extends Error {
  /** @param {{ name: string, message: string }[]} issues */
  constructor(issues) {
    // 修正: 値は書かない。名前と理由だけ（秘密の値が、ログやターミナルに残らないように）
    super(`設定が正しくありません: ${issues.map((i) => `${i.name}（${i.message}）`).join('、')}`);
    this.name = 'ConfigError';
    this.issues = issues;
  }
}

const int = (min, max) =>
  z
    .string()
    .regex(/^[0-9]{1,9}$/, `${min}〜${max} の整数`)
    .transform(Number)
    .pipe(z.number().min(min, `${min}〜${max} の整数`).max(max, `${min}〜${max} の整数`));

/** 'http://localhost:5173' のような、オリジンだけの URL か（パスや最後の / があればだめ） */
const isOrigin = (s) => {
  try {
    const u = new URL(s);
    return (u.protocol === 'http:' || u.protocol === 'https:') && u.origin === s;
  } catch {
    return false;
  }
};

const Env = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().min(1).default('127.0.0.1'),
  PORT: int(0, 65535).default(3000), // 0 は「空いている番号を OS に選んでもらう」（テストで使う）
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).optional(),
  CORS_ORIGINS: z
    .string()
    .transform((s) => s.split(',').map((x) => x.trim()).filter(Boolean))
    .pipe(z.array(z.string().refine(isOrigin, 'http(s)://ホスト[:ポート] の形（パスや最後の / は付けない）')))
    .default([]),
  SESSION_SECRET: z.string().min(32, '32 文字以上').optional(),
  SHUTDOWN_DELAY_MS: int(0, 60_000).default(0), // 止める合図から、新しい接続を断るまで（ロードバランサが気づくのを待つ）
  SHUTDOWN_TIMEOUT_MS: int(0, 60_000).default(10_000), // それでも終わらないとき、あきらめるまで
});

/**
 * @param {Record<string, string | undefined>} env  ふつうは process.env
 */
function loadConfig(env = process.env) {
  // 追加: .env に「PORT=」と書いたときの '' は、書かなかったのと同じにする
  const input = Object.fromEntries(Object.entries(env).filter(([, v]) => v !== undefined && v !== ''));
  const r = Env.safeParse(input);
  const issues = r.success ? [] : r.error.issues.map((i) => ({ name: String(i.path[0]), message: i.message }));
  // 追加: 本番だけの決まり。秘密の値は既定の値を持たない
  if (r.success && r.data.NODE_ENV === 'production' && r.data.SESSION_SECRET === undefined) {
    issues.push({ name: 'SESSION_SECRET', message: '本番では必須' });
  }
  if (issues.length > 0) throw new ConfigError(issues);

  const e = r.data;
  return Object.freeze({
    env: e.NODE_ENV,
    host: e.HOST,
    port: e.PORT,
    // 追加: テストのときは、ログで出力をうめない
    logLevel: e.LOG_LEVEL ?? (e.NODE_ENV === 'test' ? 'silent' : 'info'),
    corsOrigins: Object.freeze(e.CORS_ORIGINS),
    sessionSecret: e.SESSION_SECRET,
    shutdownDelayMs: e.SHUTDOWN_DELAY_MS,
    shutdownTimeoutMs: e.SHUTDOWN_TIMEOUT_MS,
  });
}
(() => {
  const root = $('#cfg-lab');
  if (!root) return;
  const ta = $('#cfg-env', root);
  function draw() {
    const env = {};
    for (const line of ta.value.split('\n')) {
      const i = line.indexOf('=');
      if (i > 0) env[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
    let html;
    try {
      const c = loadConfig(env);
      html = `<b>起動する</b><code>${esc(JSON.stringify(c, null, 1)).replace(/\n\s*/g, ' ')}</code>`;
    } catch (err) {
      if (!(err instanceof ConfigError)) throw err;
      html = `<b class="bad">起動しない</b>${err.issues.map((i) => `${esc(i.name)}: ${esc(i.message)}`).join('<br>')}`;
    }
    $('#cfg-out', root).innerHTML = html;
  }
  ta.addEventListener('input', draw);
  $$('[data-env]', root).forEach((b) => b.addEventListener('click', () => { ta.value = b.dataset.env; draw(); }));
  draw();
})();
})();
