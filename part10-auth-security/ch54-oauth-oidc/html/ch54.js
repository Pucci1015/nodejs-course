/* 第54章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch54/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1-1": {"label": "2.1節 cd ~/dev/part10", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/part10"], [0, "w", 250], [0, "$", "npm run idp"], [0, "w", 250], [0, "o", "練習用の IdP: http://127.0.0.1:9640"], [0, "o", "設定: http://127.0.0.1:9640/.well-known/openid-configuration"], [0, "o", "登録してあるアプリ: client_id=task-app client_secret=dev-only-client-secret"], [0, "o", "Ctrl+C で止めます"]]},
  "te-s2-1-2": {"label": "2.1節 curl -s http://127.0.0.1:9640/.well-known/openid-configuration", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s http://127.0.0.1:9640/.well-known/openid-configuration"], [0, "w", 250], [0, "o", "{\"issuer\":\"http://127.0.0.1:9640\",\"authorization_endpoint\":\"http://127.0.0.1:9640/authorize\",\"token_endpoint\":\"http://127.0.0.1:9640/token\",\"userinfo_endpoint\":\"http://127.0.0.1:9640/userinfo\",\"jwks_uri\":\"http://127.0.0.1:9640/jwks\",\"response_types_supported\":[\"code\"],\"subject_types_supported\":[\"public\"],\"id_token_signing_alg_values_supported\":[\"RS256\"],\"scopes_supported\":[\"openid\",\"email\",\"profile\"],\"code_challenge_methods_supported\":[\"S256\"],\"token_endpoint_auth_methods_supported\":[\"client_secret_basic\",\"client_secret_post\"]}"]]},
  "te-s2-1-3": {"label": "2.1節 curl -s http://127.0.0.1:9640/jwks", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s http://127.0.0.1:9640/jwks"], [0, "w", 250], [0, "o", "{\"keys\":[{\"kty\":\"RSA\",\"n\":\"r0TVW-0qL0lpTZIP5Yslyad7hMvf…\",\"e\":\"AQAB\",\"kid\":\"dev-69f5…\",\"use\":\"sig\",\"alg\":\"RS256\"}]}"]]},
  "te-s3-1-1": {"label": "3.1節 node pkce.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node pkce.ts"], [0, "w", 250], [0, "o", "state:     6vbJjtJQHvsasjzX2Pm0Ox4fGnE3BijyjD0UYzxsZws"], [0, "o", "nonce:     uhcBDgVkwdXaw0ws9bTDuBqPuVDL-RNGjMj7Jiu_bSs"], [0, "o", "verifier:  BrN-SF_nLV6-GB1aa08t-o0E4xvneaB1ZqcBLoYWdps"], [0, "o", "challenge: JnmhlrDwUdYT7s38cX1N6o1C8FB6pNNsz4jeGFB07RI"], [0, "o", ""], [0, "o", "http://127.0.0.1:9640/authorize?response_type=code&client_id=task-app&redirect_uri=http%3A%2F%2F127.0.0.1%3A9647%2Fauth%2Fcallback&scope=openid+email+profile&state=6vbJ…&nonce=uhcB…&code_challenge=Jnmh…&code_challenge_method=S256"]]},
  "te-s3-3-1": {"label": "3.3節 node exchange.ts O3xnD-O9oWbDgmre_ItZJXnEOoaSOuHsWFtlKTnGcC0 BrN-SF_nLV6-GB1aa08t-o0E4xvneaB1ZqcBLoYWdps", "panes": ["ターミナル"], "steps": [[0, "$", "node exchange.ts O3xnD-O9oWbDgmre_ItZJXnEOoaSOuHsWFtlKTnGcC0 BrN-SF_nLV6-GB1aa08t-o0E4xvneaB1ZqcBLoYWdps"], [0, "w", 250], [0, "o", "200 {"], [0, "o", "  access_token: 'jFZ_GeDQg3kr45ov2RpKaN0RazsMllsKjZ7A2xM7WEc',"], [0, "o", "  token_type: 'Bearer',"], [0, "o", "  expires_in: 3600,"], [0, "o", "  scope: 'openid email profile',"], [0, "o", "  id_token: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6ImRldi02OWY1MTU1MiJ9.eyJpc3Mi…'"], [0, "o", "}"], [0, "o", "{"], [0, "o", "  iss: 'http://127.0.0.1:9640',"], [0, "o", "  sub: 'u-1001',"], [0, "o", "  aud: 'task-app',"], [0, "o", "  iat: 1794935061,"], [0, "o", "  exp: 1794935361,"], [0, "o", "  nonce: 'uhcBDgVkwdXaw0ws9bTDuBqPuVDL-RNGjMj7Jiu_bSs',"], [0, "o", "  email: 'alice@example.com',"], [0, "o", "  email_verified: true,"], [0, "o", "  name: 'alice'"], [0, "o", "}"]]},
  "te-s3-3-2": {"label": "3.3節 node exchange.ts O3xnD-O9oWbDgmre_ItZJXnEOoaSOuHsWFtlKTnGcC0 BrN-SF_nLV6-GB1aa08t-o0E4xvneaB1ZqcBLoYWdps", "panes": ["ターミナル"], "steps": [[0, "$", "node exchange.ts O3xnD-O9oWbDgmre_ItZJXnEOoaSOuHsWFtlKTnGcC0 BrN-SF_nLV6-GB1aa08t-o0E4xvneaB1ZqcBLoYWdps"], [0, "w", 250], [0, "o", "400 { error: 'invalid_grant', error_description: 'コードはもう使われています' }"]]},
  "te-s3-3-3": {"label": "3.3節 node -e \"console.log(new URLSearchParams({ v: 'dev-only:secret word' }).toString().slice(2))\"", "panes": ["ターミナル"], "steps": [[0, "$", "node -e \"console.log(new URLSearchParams({ v: 'dev-only:secret word' }).toString().slice(2))\""], [0, "w", 250], [0, "o", "dev-only%3Asecret+word"]]},
  "te-s4-1-1": {"label": "4.1節 node id-token.ts eyJhbGciOiJSUzI1NiIs…（ID トークン） uhcBDgVkwdXaw0ws9bTDuBqPuVDL-RNGjMj7Jiu_bSs", "panes": ["ターミナル"], "steps": [[0, "$", "node id-token.ts eyJhbGciOiJSUzI1NiIs…（ID トークン） uhcBDgVkwdXaw0ws9bTDuBqPuVDL-RNGjMj7Jiu_bSs"], [0, "w", 250], [0, "o", "{"], [0, "o", "  iss: 'http://127.0.0.1:9640',"], [0, "o", "  sub: 'u-1001',"], [0, "o", "  aud: 'task-app',"], [0, "o", "  exp: 1794935361,"], [0, "o", "  iat: 1794935061,"], [0, "o", "  nonce: 'uhcBDgVkwdXaw0ws9bTDuBqPuVDL-RNGjMj7Jiu_bSs',"], [0, "o", "  email: 'alice@example.com',"], [0, "o", "  email_verified: true,"], [0, "o", "  name: 'alice'"], [0, "o", "}"], [0, "$", "node id-token.ts eyJhbGciOiJSUzI1NiIs…（同じ ID トークン） wrong"], [0, "w", 250], [0, "o", "確かめられません: nonce が違います"]]},
  "te-s5-1-1": {"label": "5.1節 node oidc-client.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node oidc-client.ts"], [0, "w", 250], [0, "o", "http://127.0.0.1:9647"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "idp", "term": "IdP", "en": "Identity Provider", "match": ["IdP"], "ref": "#s1", "refLabel": "1節", "short": "「この人はだれか」を確かめて教えてくれるサービス。Google・GitHub など。 |"},
  {"id": "oauth", "term": "OAuth 2.0", "match": ["OAuth 2.0"], "ref": "#s1", "refLabel": "1節", "short": "「この人の代わりに API を使ってよい」という鍵（アクセストークン）を渡す決まり（RFC 6749）。 |"},
  {"id": "oidc", "term": "OpenID Connect", "en": "OpenID Connect (OIDC)", "match": ["OpenID Connect"], "ref": "#s1", "refLabel": "1節", "short": "OAuth 2.0 の上に、「だれがログインしたか」を伝える ID トークンを足した決まり。 |"},
  {"id": "accesstoken", "term": "アクセストークン", "en": "access token", "match": ["アクセストークン"], "ref": "#s1", "refLabel": "1節", "short": "その人の代わりに API を使うための鍵。だれかを確かめるためには使わない。 |"},
  {"id": "discovery", "term": "ディスカバリ", "en": "discovery", "match": ["ディスカバリ"], "ref": "#s2-1", "refLabel": "2.1節", "short": "IdP が /.well-known/openid-configuration に置く、使う URL の一覧の JSON。 |"},
  {"id": "jwks", "term": "JWKS", "en": "JSON Web Key Set", "match": ["JWKS"], "ref": "#s2-1", "refLabel": "2.1節", "short": "ID トークンの署名を確かめる公開鍵の一覧。1つの鍵は JWK。 |"},
  {"id": "rs256", "term": "RS256", "en": "RSASSA-PKCS1-v1_5 with SHA-256", "match": ["RS256"], "ref": "#s2-1", "refLabel": "2.1節", "short": "RSA の秘密鍵で署名し、公開鍵で確かめる方式。IdP だけが署名できる。 |"},
  {"id": "codeflow", "term": "認可コードフロー", "en": "authorization code flow", "match": ["認可コードフロー"], "ref": "#s3", "refLabel": "3節", "short": "ブラウザには1回だけ使えるコードを渡し、アプリのサーバがそれをトークンに取り替える流れ。 |"},
  {"id": "state", "term": "state", "match": ["state"], "ref": "#s3-1", "refLabel": "3.1節", "short": "戻ってきたとき「自分が始めたログインか」を確かめる乱数。 |"},
  {"id": "nonce", "term": "nonce", "match": ["nonce"], "ref": "#s3-1", "refLabel": "3.1節", "short": "ID トークンに入れてもらい、「このログインのためのトークンか」を確かめる乱数。 |"},
  {"id": "pkce", "term": "PKCE", "en": "Proof Key for Code Exchange", "match": ["PKCE"], "ref": "#s3-1", "refLabel": "3.1節", "short": "先に合言葉のハッシュ（challenge）を渡し、取り替えるときに合言葉（verifier）を見せる仕組み。", "more": "読み方はピクシー。"},
  {"id": "basicauth", "term": "Basic 認証", "en": "Basic authentication", "match": ["Basic 認証"], "ref": "#s3-3", "refLabel": "3.3節", "short": "「名前:パスワード」を base64 にして Authorization ヘッダに入れる方法。暗号ではない。 |"},
  {"id": "implicit", "term": "インプリシットフロー", "en": "implicit flow", "match": ["インプリシットフロー"], "ref": "#s3-4", "refLabel": "3.4節", "short": "トークンを直接ブラウザの URL に返す古い流れ。今は使わない。 |"},
  {"id": "sub", "term": "sub", "en": "subject", "match": ["sub"], "ref": "#s6", "refLabel": "6節", "short": "ID トークンの「だれか」。その IdP の中で一意で変わらない。ユーザーを結びつけるのに使う。 |"},
  {"id": "authjs", "term": "Auth.js", "match": ["Auth.js"], "ref": "#s9", "refLabel": "9節", "short": "Next.js でよく使われる、ログインのライブラリ（以前の NextAuth.js）。 |"}
];

Course.init({ key: 'ch54', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */

})();
