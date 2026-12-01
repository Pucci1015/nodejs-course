/* 第62章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch62/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1-1": {"label": "2.1節 PORT=9826 node samples/app.ts", "panes": ["ターミナル"], "steps": [[0, "$", "PORT=9826 node samples/app.ts"], [0, "w", 250], [0, "o", "http://127.0.0.1:9826/ で待っています（版: dev、本番: false）"]]},
  "te-s2-1-2": {"label": "2.1節 curl -s http://127.0.0.1:9826/version", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s http://127.0.0.1:9826/version"], [0, "w", 250], [0, "o", "{\"version\":\"dev\"}"]]},
  "te-s3-1-1": {"label": "3.1節 bash samples/make-cert.sh", "panes": ["ターミナル"], "steps": [[0, "$", "bash samples/make-cert.sh"], [0, "w", 250], [0, "o", "certs/cert.pem と certs/key.pem を作りました（30 日で期限切れ）"], [0, "$", "bash samples/make-cert.sh"], [0, "w", 250], [0, "o", "certs/cert.pem はもうあります。何もしません"]]},
  "te-s3-2-1": {"label": "3.2節 NODE_ENV=production SESSION_SECRET=dev-only-session-secret-0123456789ab node samples/app.ts", "panes": ["ターミナル"], "steps": [[0, "$", "NODE_ENV=production SESSION_SECRET=dev-only-session-secret-0123456789ab node samples/app.ts"], [0, "w", 250], [0, "o", "http://127.0.0.1:9827/ で待っています（版: dev、本番: true）"]]},
  "te-s3-2-2": {"label": "3.2節 node samples/tls-proxy.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/tls-proxy.ts"], [0, "w", 250], [0, "o", "https://localhost:9828/ で受けて、http://127.0.0.1:9827/ へ渡します"], [0, "o", "http://localhost:9829/ に来たものは、https へ送り直します"]]},
  "te-s3-2-3": {"label": "3.2節 curl -i http://localhost:9829/version", "panes": ["ターミナル"], "steps": [[0, "$", "curl -i http://localhost:9829/version"], [0, "w", 250], [0, "o", "HTTP/1.1 308 Permanent Redirect"], [0, "o", "location: https://localhost:9828/version"], [0, "o", "…"]]},
  "te-s3-2-4": {"label": "3.2節 curl -i --cacert certs/cert.pem https://localhost:9828/version", "panes": ["ターミナル"], "steps": [[0, "$", "curl -i --cacert certs/cert.pem https://localhost:9828/version"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "strict-transport-security: max-age=300; includeSubDomains"], [0, "o", "cache-control: no-store"], [0, "o", "content-type: application/json; charset=utf-8"], [0, "o", "…"], [0, "o", ""], [0, "o", "{\"version\":\"dev\"}"]]},
  "te-s3-2-5": {"label": "3.2節 curl -i -X POST --cacert certs/cert.pem https://localhost:9828/login", "panes": ["ターミナル"], "steps": [[0, "$", "curl -i -X POST --cacert certs/cert.pem https://localhost:9828/login"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "strict-transport-security: max-age=300; includeSubDomains"], [0, "o", "set-cookie: __Host-sid=dev-only-session-id; Path=/; HttpOnly; Secure; SameSite=Lax"], [0, "o", "…"], [0, "o", ""], [0, "o", "{\"secure\":true,\"protocol\":\"https\",\"ip\":\"127.0.0.1\"}"]]},
  "te-s3-2-6": {"label": "3.2節 curl -i -X POST http://127.0.0.1:9827/login", "panes": ["ターミナル"], "steps": [[0, "$", "curl -i -X POST http://127.0.0.1:9827/login"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Set-Cookie: __Host-sid=dev-only-session-id; Path=/; HttpOnly; Secure; SameSite=Lax"], [0, "o", "…"], [0, "o", ""], [0, "o", "{\"secure\":false,\"protocol\":\"http\",\"ip\":\"127.0.0.1\"}"]]},
  "te-s4-1-1": {"label": "4.1節 node samples/db-check.ts 'postgres://app:dev-only-password@127.0.0.1:5433/taskapi'", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/db-check.ts 'postgres://app:dev-only-password@127.0.0.1:5433/taskapi'"], [0, "w", 250], [0, "o", "つなぐ先: postgres://app:***@127.0.0.1:5433/taskapi"], [0, "o", "つながりました（暗号化: なし）"], [0, "$", "node samples/db-check.ts 'postgres://app:dev-only-password@127.0.0.1:5433/taskapi?sslmode=verify-full'"], [0, "w", 250], [0, "o", "つなぐ先: postgres://app:***@127.0.0.1:5433/taskapi?sslmode=verify-full"], [0, "o", "つながりません: The server does not support SSL connections"]]},
  "te-s4-1-2": {"label": "4.1節 node samples/db-check.ts 'postgres://app:dev-only-password@127.0.0.1:5433/taskapi?sslmode=require'", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/db-check.ts 'postgres://app:dev-only-password@127.0.0.1:5433/taskapi?sslmode=require'"], [0, "w", 250], [0, "o", "つなぐ先: postgres://app:***@127.0.0.1:5433/taskapi?sslmode=require"], [0, "o", "(node:13040) Warning: SECURITY WARNING: The SSL modes 'prefer', 'require', and 'verify-ca' are treated as aliases for 'verify-full'."], [0, "o", "In the next major version (pg-connection-string v3.0.0 and pg v9.0.0), these modes will adopt standard libpq semantics, which have weaker security guarantees."], [0, "o", "…"], [0, "o", "つながりません: The server does not support SSL connections"]]},
  "te-s5-1": {"label": "5節 dig +short app.example.com", "panes": ["ターミナル"], "steps": [[0, "$", "dig +short app.example.com"], [0, "w", 250], [0, "o", "task-app.onrender.com."], [0, "o", "203.0.113.10"]]},
  "te-s6-1-1": {"label": "6.1節 node samples/poll.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/poll.ts"], [0, "w", 250], [0, "o", "14:04:51 v1=18"], [0, "o", "14:04:52 v1=19"]]},
  "te-s6-2-1": {"label": "6.2節 curl -s http://127.0.0.1:9822/healthz", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s http://127.0.0.1:9822/healthz"], [0, "w", 250], [0, "o", "{\"status\":\"ok\"}"], [0, "$", "curl -s -X POST http://127.0.0.1:9820/__switch/9822"], [0, "w", 250], [0, "o", "行き先: 9822"]]},
  "te-s6-3-1": {"label": "6.3節 NODE_ENV=production PORT=9821 APP_VERSION=v3 node samples/app.ts", "panes": ["ターミナル"], "steps": [[0, "$", "NODE_ENV=production PORT=9821 APP_VERSION=v3 node samples/app.ts"], [0, "w", 250], [0, "o", "設定の間違い: SESSION_SECRET がありません（32 文字以上）"], [0, "$", "echo $?"], [0, "w", 250], [0, "o", "1"], [0, "$", "curl -fsS http://127.0.0.1:9821/healthz"], [0, "w", 250], [0, "o", "curl: (7) Failed to connect to 127.0.0.1 port 9821 after 0 ms: Couldn't connect to server"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "paas", "term": "PaaS", "en": "Platform as a Service", "match": ["PaaS"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "アプリを置くだけで、サーバの管理・HTTPS・起動し直しを任せられるサービス（Render・Fly.io など）。 |"},
  {"id": "deploy", "term": "デプロイ", "en": "deploy", "match": ["デプロイ"], "ref": "#s1", "refLabel": "1節", "short": "新しい版のアプリを、本番で動かすこと。build → release → run の順に進む。 |"},
  {"id": "stateless", "term": "ステートレス", "en": "stateless", "match": ["ステートレス"], "ref": "#s2", "refLabel": "2節", "short": "プロセスの中にも、ディスクにも、なくして困るものを持たないこと。台数を増やせる。 |"},
  {"id": "lb", "term": "ロードバランサ", "en": "load balancer", "match": ["ロードバランサ"], "ref": "#s3", "refLabel": "3節", "short": "たくさんのアプリの前に立ち、頼みを配るリバースプロキシ。PaaS では HTTPS もここで終わる。 |"},
  {"id": "hsts", "term": "HSTS", "en": "HTTP Strict Transport Security", "match": ["HSTS"], "ref": "#s3-2", "refLabel": "3.2節", "short": "「次から、このサイトは HTTPS でしか開かない」とブラウザに覚えさせるヘッダ。 |"},
  {"id": "managed", "term": "マネージドのデータベース", "en": "managed database", "match": ["マネージドのデータベース"], "ref": "#s4", "refLabel": "4節", "short": "起動・バックアップ・更新をサービスに任せられるデータベース。 |"},
  {"id": "sslmode", "term": "sslmode", "match": ["sslmode"], "ref": "#s4-1", "refLabel": "4.1節", "short": "DATABASE_URL のパラメータ。データベースへの接続を暗号化するか、証明書を確かめるかを決める。 |"},
  {"id": "pgbouncer", "term": "接続をまとめるもの", "en": "connection pooler", "match": ["接続をまとめるもの"], "ref": "#s4-2", "refLabel": "4.2節", "short": "たくさんのアプリの接続を受けて、データベースへの少ない接続にまとめるサーバ（PgBouncer など）。 |"},
  {"id": "cname", "term": "CNAME", "en": "CNAME record", "match": ["CNAME"], "ref": "#s5", "refLabel": "5節", "short": "「この名前は、あの名前と同じ」と書く DNS のレコード。サブドメインを PaaS に向けるのに使う。 |"},
  {"id": "apex", "term": "apex", "en": "apex domain", "match": ["apex"], "ref": "#s5", "refLabel": "5節", "short": "example.com のような、サブドメインの無いドメインそのもの。CNAME を置けない。 |"},
  {"id": "acme", "term": "ACME", "match": ["ACME"], "ref": "#s5", "refLabel": "5節", "short": "Let's Encrypt などが使う、証明書を自動で発行・更新する仕組み。 |"},
  {"id": "bluegreen", "term": "ブルーグリーン", "en": "blue-green deployment", "match": ["ブルーグリーン"], "ref": "#s6", "refLabel": "6節", "short": "新しい版を別に起動し、準備ができたら客の頼みを一度に切り替えるやり方。 |"},
  {"id": "rolling", "term": "ローリング", "en": "rolling deployment", "match": ["ローリング"], "ref": "#s6", "refLabel": "6節", "short": "台を1台ずつ新しい版に入れ替えていくやり方。 |"},
  {"id": "rollback", "term": "ロールバック", "en": "rollback", "match": ["ロールバック"], "ref": "#s6-4", "refLabel": "6.4節", "short": "1つ前の版に戻すこと。 |"},
  {"id": "deployhook", "term": "デプロイフック", "en": "deploy hook", "match": ["デプロイフック"], "ref": "#s7", "refLabel": "7節", "short": "PaaS が発行する「この URL に POST されたらデプロイする」URL。合言葉なので Secrets に置く。 |"},
  {"id": "blueprint", "term": "Blueprint", "match": ["Blueprint"], "ref": "#s8-2", "refLabel": "8.2節", "short": "Render の、サービスの設定を render.yaml というファイルに書く仕組み。 |"}
];

Course.init({ key: 'ch62', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */

})();
