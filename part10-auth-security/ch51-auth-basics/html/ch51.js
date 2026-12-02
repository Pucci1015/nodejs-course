/* 第51章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch51/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1-1": {"label": "2.1節 node naive-hash.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node naive-hash.ts"], [0, "w", 250], [0, "o", "alice: 4b4e8264eff5fb9d08e0769a8be7def232f2cd74c23485bd78c26377cb684173"], [0, "o", "bob:   4b4e8264eff5fb9d08e0769a8be7def232f2cd74c23485bd78c26377cb684173"], [0, "o", "1秒で 997,787 回"]]},
  "te-s2-2-1": {"label": "2.2節 node salted.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node salted.ts"], [0, "w", 250], [0, "o", "alice oZxDppioAaAlyd6RhJM/gw== c5e17ae5a481614666609f93c691cc5b67e44226af2c1579c77d4399451d061d"], [0, "o", "bob cP3WsAwZYRGgqP/ackyStA== e15c1296f75ac2c6013adde7e2e6ebb362ac3a7402b689dca68a78ffb232bf75"]]},
  "te-s2-3-1": {"label": "2.3節 node slow-hash.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node slow-hash.ts"], [0, "w", 250], [0, "o", "SHA-256    0.6 ms"], [0, "o", "scrypt     87.6 ms"], [0, "o", "argon2id   36.2 ms"]]},
  "te-s3-1-1": {"label": "3.1節 node try-password.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node try-password.ts"], [0, "w", 250], [0, "o", "$argon2id$v=19$m=19456,t=2,p=1$jdiMOHk7vXMS09RlgrHS4g$2uwwnEdA60EtZUGU/bPpG05vEIhPWfJu0TFZH3l4TFI"], [0, "o", "$argon2id$v=19$m=19456,t=2,p=1$J0qCeTHsVyhdNXNdLy2TPw$5VWuTAI+NBsmzrUgQVyJbAZAZ2nb0ZILKlNQeW9tzsE"], [0, "o", "正しい: true"], [0, "o", "違う:   false"], [0, "$", "npx tsc"], [0, "w", 250]]},
  "te-s4-1-1": {"label": "4.1節 node try-policy.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node try-policy.ts"], [0, "w", 250], [0, "o", "[ 'よく使われるパスワードです。別のものにしてください' ]"], [0, "o", "[ 'よく使われるパスワードです。別のものにしてください' ]"], [0, "o", "[ 'メールアドレスを含まないパスワードにしてください' ]"], [0, "o", "[]"]]},
  "te-s5-1-1": {"label": "5.1節 node auth-api.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node auth-api.ts"], [0, "w", 250], [0, "o", "http://127.0.0.1:9617"]]},
  "te-s5-1-2": {"label": "5.1節 cd ~/dev/part10/ch51-auth-basics", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/part10/ch51-auth-basics"], [0, "w", 250], [0, "$", "J='Content-Type: application/json'"], [0, "w", 250], [0, "$", "curl -i -X POST localhost:9617/api/register -H \"$J\" -d '{\"email\":\"alice@example.com\",\"password\":\"password1234\"}'"], [0, "w", 250], [0, "o", "HTTP/1.1 422 Unprocessable Entity"], [0, "o", "…"], [0, "o", "{\"detail\":\"パスワードが決まりに合いません\",\"errors\":[\"よく使われるパスワードです。別のものにしてください\"]}"], [0, "$", "curl -i -X POST localhost:9617/api/register -H \"$J\" -d '{\"email\":\" Alice@Example.com \",\"password\":\"neko-to-inu-to-tori\"}'"], [0, "w", 250], [0, "o", "HTTP/1.1 201 Created"], [0, "o", "…"], [0, "o", "{\"id\":1,\"email\":\"alice@example.com\"}"], [0, "$", "curl -i -X POST localhost:9617/api/login -H \"$J\" -d '{\"email\":\"alice@example.com\",\"password\":\"neko-to-inu-to-tori\"}'"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "…"], [0, "o", "{\"id\":1,\"email\":\"alice@example.com\"}"], [0, "$", "curl -i -X POST localhost:9617/api/login -H \"$J\" -d '{\"email\":\"alice@example.com\",\"password\":\"wrong\"}'"], [0, "w", 250], [0, "o", "HTTP/1.1 401 Unauthorized"], [0, "o", "…"], [0, "o", "{\"detail\":\"メールアドレスかパスワードが違います\"}"]]},
  "te-s5-2-1": {"label": "5.2節 curl -s -o /dev/null -w '%{http_code} %{time_total}\\n' -X POST localhost:9617/api/login -H \"$J\" -d '{\"email\":\"nobody@example.com\",\"password\":\"wrong\"}'", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s -o /dev/null -w '%{http_code} %{time_total}\\n' -X POST localhost:9617/api/login -H \"$J\" -d '{\"email\":\"nobody@example.com\",\"password\":\"wrong\"}'"], [0, "w", 250], [0, "o", "401 0.046477"]]},
  "te-s6-1-1": {"label": "6.1節 for i in 1 2 3 4; do curl -s -o /dev/null -w '%{http_code} ' -X POST localhost:9617/api/login -H \"$J\" -d '{\"email\":\"alice@example.com\",\"password\":\"wrong\"}'; done; echo", "panes": ["ターミナル"], "steps": [[0, "$", "for i in 1 2 3 4; do curl -s -o /dev/null -w '%{http_code} ' -X POST localhost:9617/api/login -H \"$J\" -d '{\"email\":\"alice@example.com\",\"password\":\"wrong\"}'; done; echo"], [0, "w", 250], [0, "o", "401 401 401 401"], [0, "$", "curl -i -X POST localhost:9617/api/login -H \"$J\" -d '{\"email\":\"alice@example.com\",\"password\":\"neko-to-inu-to-tori\"}'"], [0, "w", 250], [0, "o", "HTTP/1.1 429 Too Many Requests"], [0, "o", "…"], [0, "o", "Retry-After: 900"], [0, "o", "…"], [0, "o", "{\"detail\":\"ログインの失敗が多すぎます。しばらくしてから、もう一度やってください\"}"]]},
  "te-s7-1-1": {"label": "7.1節 node authorize.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node authorize.ts"], [0, "w", 250], [0, "o", "alice read=true update=true delete=true"], [0, "o", "bob   read=false update=false delete=false"], [0, "o", "admin read=true update=true delete=false"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "authn", "term": "認証", "en": "authentication", "match": ["認証"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "「あなたはだれか」を確かめること。失敗したら 401。 |"},
  {"id": "authz", "term": "認可", "en": "authorization", "match": ["認可"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "「その人が、それをしてよいか」を決めること。失敗したら 403（か 404）。 |"},
  {"id": "rainbow", "term": "レインボーテーブル", "en": "rainbow table", "match": ["レインボーテーブル"], "ref": "#s2-1", "refLabel": "2.1節", "short": "よく使われるパスワードのハッシュを、前もって並べた表。ソルトが無いと、引くだけで元が分かる。 |"},
  {"id": "salt", "term": "ソルト", "en": "salt", "match": ["ソルト"], "ref": "#s2-2", "refLabel": "2.2節", "short": "ユーザーごとのランダムな値。パスワードに足してからハッシュにする。同じパスワードでもハッシュが違う。 |"},
  {"id": "argon2", "term": "Argon2id", "match": ["Argon2id"], "ref": "#s2-3", "refLabel": "2.3節", "short": "わざと遅く、たくさんのメモリを使うパスワードのハッシュ。Node.js 24.7 から node:crypto にある。", "more": "RFC 9106。"},
  {"id": "scrypt", "term": "scrypt", "match": ["scrypt"], "ref": "#s2-3", "refLabel": "2.3節", "short": "Argon2id の前からある、遅くメモリを使うハッシュ。第22章で使った。 |"},
  {"id": "phc", "term": "PHC 文字列", "en": "PHC string format", "match": ["PHC 文字列"], "ref": "#s3", "refLabel": "3節", "short": "方式・設定・ソルト・ハッシュを、$ で区切った1つの文字列にまとめる書き方。", "more": "例: $argon2id$v=19$m=…,t=…,p=…$ソルト$ハッシュ"},
  {"id": "nfkc", "term": "NFKC", "en": "Unicode NFKC", "match": ["NFKC"], "ref": "#s4", "refLabel": "4節", "short": "全角の英数字を半角にするなど、見た目が同じ文字を1つの形にそろえる Unicode の正規化。 |"},
  {"id": "enumeration", "term": "ユーザーの列挙", "en": "user enumeration", "match": ["ユーザーの列挙"], "ref": "#s5-2", "refLabel": "5.2節", "short": "応答の違いから、あるメールアドレスが登録されているかを調べられてしまうこと。", "more": "文も時間も同じにする。"},
  {"id": "bruteforce", "term": "総当たり", "en": "brute force", "match": ["総当たり"], "ref": "#s6", "refLabel": "6節", "short": "パスワードを次々に送って当てようとする攻撃。失敗を数えて遅くする。 |"},
  {"id": "stuffing", "term": "パスワードリスト攻撃", "en": "credential stuffing", "match": ["パスワードリスト攻撃"], "ref": "#s6-2", "refLabel": "6.2節", "short": "ほかのサービスから漏れたメールアドレスとパスワードの組を、そのまま試す攻撃。 |"},
  {"id": "can", "term": "can", "en": "authorization function", "match": ["can("], "ref": "#s7", "refLabel": "7節", "short": "「この人は、このタスクに、この操作をしてよいか」を1か所で決める関数。 |"}
];

Course.init({ key: 'ch51', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */

})();
