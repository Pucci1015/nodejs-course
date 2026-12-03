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
  {"id": "tee", "term": "tee", "match": ["tee"], "ref": "#s2-1", "refLabel": "2.1節", "short": "受け取った出力を、画面に表示しながら同じ内容をファイルにも保存するコマンド。"},
  {"id": "dnsrec", "term": "A・AAAA レコード", "en": "A / AAAA record", "match": ["AAAA"], "ref": "#s2-1", "refLabel": "2.1節", "short": "ホスト名に対応する IPv4（A）・IPv6（AAAA）のアドレスを書いた DNS の記録（第5章）。"},
  {"id": "cname", "term": "CNAME", "en": "Canonical Name record", "match": ["CNAME"], "ref": "#s2-1", "refLabel": "2.1節", "short": "「この名前は、あの名前の別名」という DNS の記録。CDN を使うサイトでよく見る（第5章）。"},
  {"id": "ttl", "term": "TTL", "en": "Time To Live", "match": ["TTL"], "ref": "#s2-1", "refLabel": "2.1節", "short": "DNS の答えを覚えておいてよい秒数（第5章）。"},
  {"id": "ns", "term": "ネームサーバ", "en": "name server", "match": ["ネームサーバ"], "ref": "#s2-1", "refLabel": "2.1節", "short": "そのドメインの DNS の記録を持っていて、問い合わせに答えるサーバ（第5章）。"},
  {"id": "san", "term": "SAN", "en": "Subject Alternative Name", "match": ["SAN"], "ref": "#s2-1", "refLabel": "2.1節", "short": "証明書が、どのホスト名に使えるかを並べた欄（第8章）。"},
  {"id": "altsvc", "term": "Alt-Svc", "match": ["Alt-Svc"], "ref": "#s2-1", "refLabel": "2.1節", "short": "「同じサイトに、別の方法（HTTP/3 など）でもつなげる」と知らせるヘッダ（第7章）。"},
  {"id": "etag", "term": "ETag", "match": ["ETag"], "ref": "#s2-1", "refLabel": "2.1節", "short": "レスポンスの中身の版を表す値。次は <code>If-None-Match</code> で送り、変わっていなければ 304 が返る（第7章）。"},
  {"id": "cdn", "term": "CDN", "en": "Content Delivery Network", "match": ["CDN"], "ref": "#s2-2", "refLabel": "2.2節", "short": "世界中に置いたサーバで、画像・CSS・JS などをキャッシュして配る仕組み（第10章）。"},
  {"id": "incognito", "term": "シークレットウィンドウ", "en": "incognito window", "match": ["シークレットウィンドウ"], "ref": "#s2-2", "refLabel": "2.2節", "short": "Cookie やキャッシュを持ち込まない Chrome のウィンドウ。閉じると、その中の記録は消える。"},
  {"id": "disablecache", "term": "Disable cache", "match": ["Disable cache"], "ref": "#s2-2", "refLabel": "2.2節", "short": "DevTools の Network タブのチェック。開いている間、ブラウザのキャッシュを使わずに読み込む。"}
];

Course.init({ key: 'webreport', sims: SIMS, glossary: GLOSSARY, labels: {"exercises": ["レポートの見本", "見本"], "samples": ["使うファイル", "ファイル"]} });


/* ------------------------------------------------------------ 図と実験室 */
/* 2・3節 時間の流れ（curl -w の累計の時間から、段階ごとの時間を出す） */
(() => {
  const root = $('#time-lab');
  if (!root) return;
  const STAGES = [
    ['dns', 'DNS', /DNS が終わるまで:\s*([\d.]+)/],
    ['tcp', 'TCP の接続', /TCP の接続まで:\s*([\d.]+)/],
    ['tls', 'TLS のハンドシェイク', /TLS のハンドシェイクまで:\s*([\d.]+)/],
    ['ttfb', '最初の1バイト', /最初の1バイトまで:\s*([\d.]+)/],
    ['body', '全部を受け取る', /全部を受け取るまで:\s*([\d.]+)/],
  ];
  const ms = (s) => `${Math.round(s * 1000)}ms`;
  function draw() {
    const text = $('#tm-in', root).value;
    const vals = STAGES.map(([, , re]) => { const m = text.match(re); return m ? Number(m[1]) : null; });
    const miss = STAGES.filter((_, i) => vals[i] === null).map(([, n]) => n);
    if (miss.length) {
      $('#tm-bar', root).innerHTML = ''; $('#tm-tbl', root).innerHTML = ''; $('#tm-legend', root).innerHTML = '';
      $('#tm-v', root).innerHTML = `<b class="bad">見つからない行があります: ${esc(miss.join('、'))}</b>`;
      return;
    }
    // http:// のときは TLS が無いので、time_appconnect は 0 になる
    const noTls = vals[2] === 0;
    if (noTls) vals[2] = vals[1];
    const rows = []; let prev = 0;
    STAGES.forEach(([id, name], i) => { rows.push({ id, name, cum: vals[i], d: Math.max(0, vals[i] - prev) }); prev = Math.max(prev, vals[i]); });
    const total = vals[4] || 1;
    $('#tm-bar', root).innerHTML = rows.map((r) => `<span class="tm-seg tm-${r.id}" style="width:${(r.d / total) * 100}%"></span>`).join('');
    $('#tm-legend', root).innerHTML = rows.map((r) => `<span><i class="tm-seg tm-${r.id}"></i>${r.name}</span>`).join('');
    $('#tm-tbl', root).innerHTML = '<tr><th>段階</th><th>累計（秒）</th><th>この段階にかかった時間（秒）</th></tr>' +
      rows.map((r) => `<tr><td>${r.name}${r.id === 'tls' && noTls ? '（http なので無し）' : ''}</td><td>${r.cum.toFixed(3)}</td><td>${r.d.toFixed(3)}</td></tr>`).join('');
    const net = vals[2], longest = rows.reduce((a, b) => (b.d > a.d ? b : a));
    $('#tm-v', root).innerHTML = `<b>いちばん長いのは「${longest.name}」（${ms(longest.d)}）</b>ネットワーク（DNS・TCP・TLS）は合わせて ${ms(net)}、サーバが最初の1バイトを返すまでが ${ms(rows[3].d)} です。${rows[3].d > net ? '時間の大半は、サーバの側の処理です。' : '時間の大半は、ネットワークです。'}`;
  }
  $('#tm-in', root).addEventListener('input', draw);
  draw();
})();
})();
