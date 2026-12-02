/* 第2部の成果物の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/webreport/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1-1": {"label": "2.1節 curl -sS -o /dev/null -D - http://localhost:8080/", "panes": ["ターミナル"], "steps": [[0, "o", "## 2. HTTP から HTTPS へ（第7章4節、第8章7節）"], [0, "o", ""], [0, "$", "curl -sS -o /dev/null -D - http://localhost:8080/"], [0, "w", 250], [0, "o", "HTTP/1.1 308 Permanent Redirect"], [0, "o", "Location: https://localhost:8443/"], [0, "o", ""], [0, "o", "## 5. レスポンスのヘッダ（第6章、第7章）"], [0, "o", ""], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Content-Type: text/plain; charset=utf-8"], [0, "o", "Strict-Transport-Security: max-age=300"], [0, "o", "Set-Cookie: sid=（値は省略）; Path=/; Secure; HttpOnly; SameSite=Lax"]]},
  "so-sol-1": {"label": "dig +noall +answer www.shop.example A", "panes": ["ターミナル"], "steps": [[0, "$", "dig +noall +answer www.shop.example A"], [0, "w", 250], [0, "o", "www.shop.example.      300  IN  CNAME  shop.cdn.example.net."], [0, "o", "shop.cdn.example.net.   60  IN  A      192.0.2.10"], [0, "o", "shop.cdn.example.net.   60  IN  A      192.0.2.11"], [0, "$", "dig +noall +answer www.shop.example AAAA"], [0, "w", 250], [0, "o", "www.shop.example.      300  IN  CNAME  shop.cdn.example.net."], [0, "o", "shop.cdn.example.net.   60  IN  AAAA   2001:db8::10"]]},
  "so-sol-2": {"label": "curl -sS -o /dev/null -D - http://www.shop.example/", "panes": ["ターミナル"], "steps": [[0, "$", "curl -sS -o /dev/null -D - http://www.shop.example/"], [0, "w", 250], [0, "o", "HTTP/1.1 301 Moved Permanently"], [0, "o", "Location: https://www.shop.example/"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [

];

Course.init({ key: 'webreport', sims: SIMS, glossary: GLOSSARY, labels: {"exercises": ["レポートの見本", "見本"], "samples": ["使うファイル", "ファイル"]} });


/* ------------------------------------------------------------ 図と実験室 */

})();
