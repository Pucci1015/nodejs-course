/* 第55章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch55/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1-1": {"label": "2.1節 curl -sI http://127.0.0.1:9657/", "panes": ["ターミナル"], "steps": [[0, "$", "curl -sI http://127.0.0.1:9657/"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "X-Powered-By: Express"], [0, "o", "Content-Type: text/html; charset=utf-8"], [0, "o", "Content-Length: 83"], [0, "o", "ETag: W/\"53-QWiO3NZmKcanrPYdf/7AkS1e+zY\""], [0, "o", "Date: Tue, 17 Nov 2026 17:09:40 GMT"], [0, "o", "Connection: keep-alive"], [0, "o", "Keep-Alive: timeout=5"]]},
  "te-s2-1-2": {"label": "2.1節 curl -sI http://127.0.0.1:9657/", "panes": ["ターミナル"], "steps": [[0, "$", "curl -sI http://127.0.0.1:9657/"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests"], [0, "o", "Cross-Origin-Opener-Policy: same-origin"], [0, "o", "Cross-Origin-Resource-Policy: same-origin"], [0, "o", "Origin-Agent-Cluster: ?1"], [0, "o", "Referrer-Policy: no-referrer"], [0, "o", "Strict-Transport-Security: max-age=31536000; includeSubDomains"], [0, "o", "X-Content-Type-Options: nosniff"], [0, "o", "X-DNS-Prefetch-Control: off"], [0, "o", "X-Download-Options: noopen"], [0, "o", "X-Frame-Options: SAMEORIGIN"], [0, "o", "X-Permitted-Cross-Domain-Policies: none"], [0, "o", "X-XSS-Protection: 0"], [0, "o", "Content-Type: text/html; charset=utf-8"], [0, "o", "（以下は同じ）"]]},
  "te-s3-1-1": {"label": "3.1節 node csp-nonce.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node csp-nonce.ts"], [0, "w", 250], [0, "$", "curl -sI http://127.0.0.1:9657/ | grep -i content-security"], [0, "w", 250], [0, "o", "Content-Security-Policy: default-src 'self';…;script-src 'self' 'nonce-kWO39XSZKHL6QCvrxf+8bQ==';script-src-attr 'none';…"]]},
  "te-s5-1-1": {"label": "5.1節 node fetch-metadata.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node fetch-metadata.ts"], [0, "w", 250], [0, "$", "curl -s -X POST -H 'Content-Type: application/json' -d '{\"title\":\"牛乳\"}' http://127.0.0.1:9657/api/tasks"], [0, "w", 250], [0, "o", "{\"created\":{\"title\":\"牛乳\"}}"], [0, "$", "curl -s -X POST -H 'Sec-Fetch-Site: same-origin' -H 'Content-Type: application/json' -d '{\"title\":\"牛乳\"}' http://127.0.0.1:9657/api/tasks"], [0, "w", 250], [0, "o", "{\"created\":{\"title\":\"牛乳\"}}"], [0, "$", "curl -s -X POST -H 'Sec-Fetch-Site: cross-site' -H 'Content-Type: application/json' -d '{\"title\":\"牛乳\"}' -w ' %{http_code}\\n' http://127.0.0.1:9657/api/tasks"], [0, "w", 250], [0, "o", "{\"detail\":\"別のサイトからのリクエストは受け付けません\"} 403"], [0, "$", "curl -s -o /dev/null -w '%{http_code}\\n' -H 'Sec-Fetch-Site: cross-site' -H 'Sec-Fetch-Mode: navigate' -H 'Sec-Fetch-Dest: document' http://127.0.0.1:9657/"], [0, "w", 250], [0, "o", "200"]]},
  "te-s6-1-1": {"label": "6.1節 node samples/sql.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/sql.ts"], [0, "w", 250], [0, "o", "つなげた SQL: near \"s\": syntax error"], [0, "o", "プレースホルダ: [ [Object: null prototype] { id: 1, title: \"Let's ストレッチ\" } ]"]]},
  "te-s6-2-1": {"label": "6.2節 node run-command.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node run-command.ts"], [0, "w", 250], [0, "o", "exec: 失敗しました: Command failed: wc -l 'Let's go.txt' / /bin/sh: 1: Syntax error: Unterminated quoted string"], [0, "o", "execFile: 3 Let's go.txt"]]},
  "te-s7-1-1": {"label": "7.1節 node owner-check.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node owner-check.ts"], [0, "w", 250], [0, "$", "curl -s -c jar.txt -X POST -H 'Content-Type: application/json' -d '{\"name\":\"alice\"}' -w '%{http_code}\\n' http://127.0.0.1:9657/login"], [0, "w", 250], [0, "o", "204"], [0, "$", "curl -s -b jar.txt http://127.0.0.1:9657/api/tasks"], [0, "w", 250], [0, "o", "[{\"id\":1,\"ownerId\":1,\"title\":\"牛乳を買う\"},{\"id\":3,\"ownerId\":1,\"title\":\"第55章を読む\"}]"], [0, "$", "curl -s -b jar.txt -w ' %{http_code}\\n' http://127.0.0.1:9657/api/tasks/2"], [0, "w", 250], [0, "o", "{\"detail\":\"タスクがありません\"} 404"], [0, "$", "curl -s -b jar.txt -w ' %{http_code}\\n' http://127.0.0.1:9657/api/tasks/9"], [0, "w", 250], [0, "o", "{\"detail\":\"タスクがありません\"} 404"]]},
  "te-s8-1-1": {"label": "8.1節 node outbound-url.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node outbound-url.ts"], [0, "w", 250], [0, "o", "https://nodejs.org/                OK 104.16.212.131, 104.16.213.131"], [0, "o", "http://nodejs.org/                 NG https だけを使えます"], [0, "o", "https://127.0.0.1/                 NG 中の網のアドレスです（127.0.0.1）"], [0, "o", "https://localhost/                 NG 中の網のアドレスです（127.0.0.1）"], [0, "o", "https://[::1]/                     NG 中の網のアドレスです（::1）"], [0, "o", "https://[::ffff:127.0.0.1]/        NG 中の網のアドレスです（::ffff:7f00:1）"], [0, "o", "https://169.254.169.254/latest/    NG 中の網のアドレスです（169.254.169.254）"], [0, "o", "https://192.168.1.1/               NG 中の網のアドレスです（192.168.1.1）"], [0, "o", "https://user:pass@nodejs.org/      NG ユーザー名・パスワードは書けません"], [0, "o", "https://nodejs.org:8443/           NG ポートは書けません（443 だけ）"]]},
  "te-s9-1-1": {"label": "9.1節 cd ~/dev/part10", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/part10"], [0, "w", 250], [0, "$", "npm audit"], [0, "w", 250], [0, "o", "# npm audit report"], [0, "o", ""], [0, "o", "minimatch  7.0.0 - 11.0.0"], [0, "o", "Severity: moderate"], [0, "o", "minimatch has potential denial of service via globparts amplification - https://github.com/advisories/GHSA-g3hv-75wg-m249"], [0, "o", "fix available via `npm audit fix --force`"], [0, "o", "Will install typescript-eslint@8.73.0, which is outside the stated dependency range"], [0, "o", "node_modules/minimatch"], [0, "o", "  @typescript-eslint/typescript-estree  6.16.0 - 8.72.2"], [0, "o", "  Depends on vulnerable versions of minimatch"], [0, "o", "  …（省略）"], [0, "o", "  eslint  10.0.0-alpha.0 - 10.14.0"], [0, "o", "  Depends on vulnerable versions of minimatch"], [0, "o", "  node_modules/eslint"], [0, "o", ""], [0, "o", "8 moderate severity vulnerabilities"], [0, "o", ""], [0, "o", "To address all issues, run:"], [0, "o", "  npm audit fix --force"]]},
  "te-s9-1-2": {"label": "9.1節 npm ls minimatch", "panes": ["ターミナル"], "steps": [[0, "$", "npm ls minimatch"], [0, "w", 250], [0, "o", "part10-auth-security@1.0.0 /Users/alice/dev/part10"], [0, "o", "+-- eslint@10.13.0"], [0, "o", "| +-- @eslint/config-array@0.23.6"], [0, "o", "| | `-- minimatch@11.0.9"], [0, "o", "| `-- minimatch@10.2.6"], [0, "o", "`-- typescript-eslint@8.72.1"], [0, "o", "  `-- @typescript-eslint/typescript-estree@8.72.1"], [0, "o", "    `-- minimatch@10.2.6 deduped"], [0, "$", "npm audit --omit=dev"], [0, "w", 250], [0, "o", "found 0 vulnerabilities"]]},
  "te-s10-1-1": {"label": "10.1節 node boom.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node boom.ts"], [0, "w", 250], [0, "$", "curl -s http://127.0.0.1:9657/boom"], [0, "w", 250], [0, "o", "<!DOCTYPE html>"], [0, "o", "…"], [0, "o", "<pre>Error: データベースにつなげません: postgres://app:dev-only-password@127.0.0.1:5433/taskapi<br> &nbsp; &nbsp;at file:///Users/alice/dev/part10/ch55-web-security/boom.ts:5:9<br> &nbsp; &nbsp;at Layer.handleRequest (…"]]},
  "te-s10-1-2": {"label": "10.1節 curl -s http://127.0.0.1:9657/boom", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s http://127.0.0.1:9657/boom"], [0, "w", 250], [0, "o", "{\"title\":\"サーバの中でエラーが起きました\",\"status\":500,\"errorId\":\"71af4da9-74c0-42a8-81a2-103c04096959\"}"]]},
  "so-ex8-1": {"label": "問題8 node audit-gate.ts < audit-part10.json; echo $?", "panes": ["ターミナル"], "steps": [[0, "$", "node audit-gate.ts < audit-part10.json; echo $?"], [0, "w", 250], [0, "o", "moderate @typescript-eslint/eslint-plugin  → typescript-eslint@8.73.0"], [0, "o", "moderate @typescript-eslint/parser  → typescript-eslint@8.73.0"], [0, "o", "moderate @typescript-eslint/type-utils  → typescript-eslint@8.73.0"], [0, "o", "moderate @typescript-eslint/typescript-estree  → typescript-eslint@8.73.0"], [0, "o", "moderate @typescript-eslint/utils  → typescript-eslint@8.73.0"], [0, "o", "moderate eslint（直接の依存）  → eslint@10.15.0"], [0, "o", "moderate minimatch  → typescript-eslint@8.73.0"], [0, "o", "         minimatch has potential denial of service via globparts amplification https://github.com/advisories/GHSA-g3hv-75wg-m249"], [0, "o", "moderate typescript-eslint（直接の依存）  → typescript-eslint@8.73.0"], [0, "o", "合計 8 件（moderate 8）。基準: high 以上"], [0, "o", "0"], [0, "$", "node audit-gate.ts --level moderate < audit-part10.json > /dev/null; echo $?"], [0, "w", 250], [0, "o", "1"], [0, "$", "echo '{}' | node audit-gate.ts; echo $?"], [0, "w", 250], [0, "e", "エラー: npm audit --json の形ではありません"], [0, "o", "2"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "owasp", "term": "OWASP", "en": "Open Worldwide Application Security Project", "match": ["OWASP"], "ref": "#s1", "refLabel": "1節", "short": "Web アプリの安全についての資料を公開している団体。よく起きる危険の上位10を「OWASP Top 10」にまとめている。 |"},
  {"id": "helmet", "term": "helmet", "match": ["helmet"], "ref": "#s2", "refLabel": "2節", "short": "セキュリティのヘッダをまとめて付ける Express のミドルウェア。X-Powered-By も消す。 |"},
  {"id": "csp", "term": "CSP", "en": "Content Security Policy", "match": ["CSP"], "ref": "#s3", "refLabel": "3節", "short": "ページで動かしてよいスクリプトなどを、サーバがヘッダで決める仕組み。", "more": "試すときは Content-Security-Policy-Report-Only。"},
  {"id": "nonce", "term": "nonce", "match": ["nonce"], "ref": "#s3-1", "refLabel": "3.1節", "short": "リクエストごとに作る乱数。CSP と &lt;script nonce&gt; に同じ値を書いたものだけが動く。 |"},
  {"id": "xss", "term": "XSS", "en": "cross-site scripting", "match": ["XSS"], "ref": "#s4", "refLabel": "4節", "short": "利用者の入力がページの中でスクリプトとして動いてしまうこと。エスケープと CSP で防ぐ。 |"},
  {"id": "csrf", "term": "CSRF", "en": "cross-site request forgery", "match": ["CSRF"], "ref": "#s5", "refLabel": "5節", "short": "別のサイトのページから、利用者のブラウザに、こちらへのリクエストを送らせること。 |"},
  {"id": "fetchmeta", "term": "Fetch Metadata", "match": ["Fetch Metadata"], "ref": "#s5", "refLabel": "5節", "short": "ブラウザが付ける Sec-Fetch-Site などのヘッダ。どこから来たリクエストかが分かる。", "more": "ページの JavaScript からは変えられない。"},
  {"id": "injection", "term": "インジェクション", "en": "injection", "match": ["インジェクション"], "ref": "#s6", "refLabel": "6節", "short": "利用者の値が、SQL やコマンドの一部として読まれてしまうこと。値は別に渡す。 |"},
  {"id": "execfile", "term": "execFile", "match": ["execFile"], "ref": "#s6-2", "refLabel": "6.2節", "short": "シェルを通さずにコマンドを動かす関数。引数は配列で渡すので、値がコマンドとして読まれない。 |"},
  {"id": "idor", "term": "認可の漏れ", "en": "broken access control", "match": ["認可の漏れ"], "ref": "#s7", "refLabel": "7節", "short": "ログインは確かめているのに、そのデータがその人のものかを確かめていないこと。 |"},
  {"id": "ssrf", "term": "SSRF", "en": "server-side request forgery", "match": ["SSRF"], "ref": "#s8", "refLabel": "8節", "short": "利用者が書いた URL に、サーバがリクエストを送ってしまい、中のネットワークに届くこと。 |"},
  {"id": "rebinding", "term": "DNS リバインディング", "en": "DNS rebinding", "match": ["DNS リバインディング"], "ref": "#s8-1", "refLabel": "8.1節", "short": "確かめたときと取りに行くときで、名前の答え（IP アドレス）を変えてすり抜けること。 |"},
  {"id": "advisory", "term": "勧告", "en": "advisory", "match": ["勧告"], "ref": "#s9-1", "refLabel": "9.1節", "short": "パッケージの、知られている危険の知らせ。npm audit が照らし合わせる。 |"},
  {"id": "errorid", "term": "errorId", "en": "error ID", "match": ["errorId"], "ref": "#s10", "refLabel": "10節", "short": "500 のときに利用者に見せる番号。詳しいことはログにだけ書き、この番号で探す。 |"}
];

Course.init({ key: 'ch55', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
/* 5節 Fetch Metadata: samples/fetch-metadata.ts の rejectCrossSite と同じ決まり（hand/ch55/decide.js） */
(() => {
  const root = $('#fm-lab');
  if (!root) return;
  // samples/fetch-metadata.ts の rejectCrossSite と同じ決まり（通すなら null、断るなら 403 の理由）
function decide(method, site, mode, dest) {
  if (site === undefined) return null;
  if (site === 'same-origin' || site === 'none') return null;
  if (method === 'GET' && mode === 'navigate' && dest === 'document') return null;
  return '別のサイトからのリクエストは受け付けません';
}
  const val = (id) => $(id, root).value || undefined;
  function show() {
    const method = val('#fm-method');
    const why = decide(method, val('#fm-site'), val('#fm-mode'), val('#fm-dest'));
    const out = $('#fm-out', root);
    out.textContent = why === null ? `通す → ${method === 'GET' ? '200' : '201'}（次のミドルウェアへ）` : `403 {"detail":"${why}"}`;
  }
  for (const s of $$('select', root)) s.addEventListener('change', show);
  show();
})();
})();
