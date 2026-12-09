/* 第22章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch22/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s3-1": {"label": "3節 node visits.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node visits.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -i http://127.0.0.1:9226/"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Set-Cookie: visits=1; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax"], [0, "o", "..."], [0, "o", "1 回目の訪問です"], [0, "$", "curl -H 'Cookie: visits=41' http://127.0.0.1:9226/"], [0, "w", 250], [0, "o", "42 回目の訪問です"]]},
  "te-s4-1": {"label": "4節 node my-session.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node my-session.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -c cookies.txt -b cookies.txt http://127.0.0.1:9226/"], [0, "w", 250], [0, "o", "このセッションで 1 回目です（サーバにあるセッション: 1 個）"], [0, "$", "curl -c cookies.txt -b cookies.txt http://127.0.0.1:9226/"], [0, "w", 250], [0, "o", "このセッションで 2 回目です（サーバにあるセッション: 1 個）"], [0, "$", "curl -H 'Cookie: sid=abc' http://127.0.0.1:9226/"], [0, "w", 250], [0, "o", "このセッションで 1 回目です（サーバにあるセッション: 2 個）"], [0, "$", "rm cookies.txt"], [0, "w", 250]]},
  "te-s4-1-1": {"label": "4.1節 node random-id.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node random-id.mjs"], [0, "w", 250], [0, "o", "Math.random     : 8n4iqzgkqpg"], [0, "o", "randomBytes(32) : T8LjoQo0PBFV7IW0lxZ-pQzwm2KrzZtxEE-cojpBJ14 （43 文字）"], [0, "o", "randomUUID      : 2c51e51c-a656-4c09-85c0-a0404a4fec9a"]]},
  "te-s4-4-1": {"label": "4.4節 node hook-writehead.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node hook-writehead.mjs"], [0, "w", 250], [0, "o", "ヘッダを書く直前: [ 200 ]                  # curl を打つと、サーバのターミナルに出る"], [0, "o", "# 別のターミナルで"], [0, "$", "curl -i http://127.0.0.1:9226/"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Content-Type: text/plain; charset=utf-8"], [0, "o", "X-Saved: yes"], [0, "o", "..."], [0, "o", "ok"]]},
  "te-s5-1": {"label": "5節 node my-sign.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node my-sign.mjs"], [0, "w", 250], [0, "o", "署名した値     : theme=dark.i-Xp6PS-umGSz53fl0BzQmjKV3GjJe8GxmghV-9f518"], [0, "o", "確かめる       : theme=dark"], [0, "o", "中身を変えると : null"], [0, "o", "署名が無いと   : null"]]},
  "ex-ex1-1": {"label": "問題1 node --test cookie-value.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test cookie-value.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test flash.test.mjs", "panes": ["ターミナル"], "steps": [[0, "o", "# 書く前は 6 個のうち 5 個が失敗します"], [0, "$", "node --test flash.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node --test csrf.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test csrf.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "cookie", "term": "Cookie", "en": "cookie", "match": ["Cookie"], "mark": false, "ref": "#s2", "refLabel": "2節", "short": "サーバがブラウザに預ける小さな札。ブラウザは、同じサイトへのリクエストに付けて送り返す。"},
  {"id": "session", "term": "セッション", "en": "session", "match": ["セッション"], "mark": false, "ref": "#s4", "refLabel": "4節", "short": "同じ人のリクエストを、続けて扱うための仕組み。ブラウザには ID だけを渡し、中身はサーバに置く。"},
  {"id": "itsdangerous", "term": "itsdangerous", "match": ["itsdangerous"], "ref": "#s1", "refLabel": "1節", "short": "Flask の <code>session</code> が中で使う、値に署名を付けるライブラリ。"},
  {"id": "httponly", "term": "HttpOnly", "match": ["HttpOnly"], "ref": "#s2-1", "refLabel": "2.1節", "short": "ページの JavaScript（<code>document.cookie</code>）から読めないようにする Cookie の属性。"},
  {"id": "secure", "term": "Secure", "match": ["Secure"], "ref": "#s2-1", "refLabel": "2.1節", "short": "HTTPS のときだけ送る、という Cookie の属性。"},
  {"id": "samesite", "term": "SameSite", "match": ["SameSite"], "ref": "#s2-1", "refLabel": "2.1節", "short": "別のサイトから来たリクエストに Cookie を付けるかを決める属性（<code>Strict</code>・<code>Lax</code>・<code>None</code>）。"},
  {"id": "maxage", "term": "Max-Age", "match": ["Max-Age"], "ref": "#s2-1", "refLabel": "2.1節", "short": "Cookie を覚えておく秒数。0 にすると、ブラウザはすぐに消す。無ければ、ブラウザを閉じるまで。"},
  {"id": "subdomain", "term": "サブドメイン", "en": "subdomain", "match": ["サブドメイン"], "ref": "#s2-1", "refLabel": "2.1節", "short": "<code>a.example.com</code> のように、ドメインの前に名前を足したもの。<code>Domain</code> を付けると、サブドメインにも Cookie が送られる。"},
  {"id": "hostprefix", "term": "__Host-", "en": "__Host- prefix", "match": ["__Host-"], "ref": "#s2-2", "refLabel": "2.2節", "short": "名前がこれで始まる Cookie は、Secure・Path=/・Domain 無しでないとブラウザが受け付けない。いちばん狭く安全な形。"},
  {"id": "randombytes", "term": "randomBytes", "en": "crypto.randomBytes", "match": ["randomBytes"], "ref": "#s4-1", "refLabel": "4.1節", "short": "OS が用意する、暗号に使える乱数のバイトを作る関数。セッション ID はこれで作る。"},
  {"id": "base64url", "term": "base64url", "match": ["base64url"], "ref": "#s4-1", "refLabel": "4.1節", "short": "バイト列を、英数字と <code>-</code>・<code>_</code> だけの文字にする書き方。Cookie や URL にそのまま入れられる。"},
  {"id": "hmac", "term": "HMAC", "match": ["HMAC"], "ref": "#s5", "refLabel": "5節", "short": "秘密の鍵とデータから作る署名。鍵を知らない人は、データを書き換えたときの正しい署名を作れない。"},
  {"id": "timingsafe", "term": "timingSafeEqual", "en": "crypto.timingSafeEqual", "match": ["timingSafeEqual"], "ref": "#s5", "refLabel": "5節", "short": "2つの値を、どこで違っても同じ時間で比べる関数。比べる時間から、正しい値を推測されないようにする。"},
  {"id": "scrypt", "term": "scrypt", "match": ["scrypt"], "ref": "#s6-1", "refLabel": "6.1節", "short": "計算に時間とメモリがかかるように作られたハッシュ。パスワードを保存するときに使う。"},
  {"id": "salt", "term": "salt（ソルト）", "en": "salt", "match": ["salt"], "ref": "#s6-1", "refLabel": "6.1節", "short": "パスワードごとに足す乱数。同じパスワードでも、保存されるハッシュが違うものになる。"},
  {"id": "fixation", "term": "セッション固定", "en": "session fixation", "match": ["セッション固定"], "ref": "#s6-2", "refLabel": "6.2節", "short": "ログインの前の ID を相手に使わせておき、ログインした後のセッションを乗っ取る手口。ログインのときに ID を作り直して防ぐ。"},
  {"id": "flash", "term": "flash", "match": ["flash"], "mark": false, "ref": "#s7", "refLabel": "7節", "short": "次の1回だけ表示する知らせ。セッションに入れておき、表示したら消す。"},
  {"id": "csrf", "term": "CSRF", "en": "Cross-Site Request Forgery", "match": ["CSRF"], "mark": false, "ref": "#s8", "refLabel": "8節", "short": "別のサイトのページから、ログイン中の利用者のブラウザに、自分のサイトへのリクエストを送らせること（クロスサイトリクエストフォージェリ）。"},
  {"id": "csrftoken", "term": "CSRF トークン", "en": "CSRF token", "match": ["CSRF トークン"], "ref": "#s8", "refLabel": "8節", "short": "セッションごとに作る推測できない値。自分のフォームにだけ入れておき、POST のときに同じかを確かめる。"}
];

Course.init({ key: 'ch22', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
/* 練習問題5の解答（cookie.mjs の parseCookies・serializeCookie・clearCookie）をそのまま使う */
// 練習問題5の模範解答

// 追加: Cookie の名前に使える文字（RFC 6265 の token。空白・; = , " などは使えない）
const TOKEN = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;

function parseCookies(header = '') {
  const out = {};
  for (const part of String(header).split(';')) {
    const i = part.indexOf('=');
    if (i === -1) continue;
    const name = part.slice(0, i).trim();
    if (!TOKEN.test(name) || Object.hasOwn(out, name)) continue; // 修正: 名前として正しくないものは無視。同じ名前は最初のもの
    let value = part.slice(i + 1).trim();
    if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1); // 追加: "…" で囲まれた値
    try {
      value = decodeURIComponent(value);
    } catch {
      // 修正: %xx として読めない値は、例外にせず、そのまま
    }
    out[name] = value;
  }
  return out;
}

const SAME_SITE = { strict: 'Strict', lax: 'Lax', none: 'None' };

function serializeCookie(name, value, { maxAge, expires, domain, path = '/', httpOnly = true, secure = false, sameSite = 'Lax' } = {}) {
  if (!TOKEN.test(name)) throw new TypeError(`Cookie の名前に使えない文字があります: ${JSON.stringify(name)}`);
  let s = `${name}=${encodeURIComponent(String(value))}`; // 修正: 値は必ずエンコード（; や空白や日本語が入っても壊れない）

  if (maxAge !== undefined) {
    if (!Number.isInteger(maxAge) || maxAge < 0) throw new RangeError(`Max-Age は 0 以上の整数（秒）です: ${maxAge}`);
    s += `; Max-Age=${maxAge}`;
  }
  if (expires !== undefined) {
    if (!(expires instanceof Date) || Number.isNaN(expires.getTime())) throw new TypeError('Expires は正しい Date です');
    s += `; Expires=${expires.toUTCString()}`; // 追加: 'Thu, 01 Jan 1970 00:00:00 GMT' の形
  }
  if (domain !== undefined) {
    if (!/^[A-Za-z0-9.-]+$/.test(domain)) throw new TypeError(`Domain に使えない文字があります: ${domain}`);
    s += `; Domain=${domain}`;
  }
  if (!/^\/[^;\s]*$/.test(path)) throw new TypeError(`Path は / で始まり、; や空白を含まない: ${path}`);
  s += `; Path=${path}`;
  if (httpOnly) s += '; HttpOnly';
  if (secure) s += '; Secure';

  if (sameSite !== undefined && sameSite !== null) {
    const v = SAME_SITE[String(sameSite).toLowerCase()];
    if (!v) throw new TypeError(`SameSite は Strict・Lax・None のどれか: ${sameSite}`);
    if (v === 'None' && !secure) throw new TypeError('SameSite=None には Secure が要ります'); // 追加: ブラウザが受け付けない
    s += `; SameSite=${v}`;
  }

  // 追加: 名前の頭の決まり（ブラウザは、守っていない Cookie を受け付けない）
  if (name.startsWith('__Secure-') && !secure) throw new TypeError('__Secure- で始まる Cookie には Secure が要ります');
  if (name.startsWith('__Host-') && (!secure || path !== '/' || domain !== undefined)) {
    throw new TypeError('__Host- で始まる Cookie は、Secure・Path=/・Domain 無しにします');
  }
  return s;
}

/** Cookie を消す Set-Cookie。作ったときと同じ path・domain を渡す */
function clearCookie(name, { path = '/', domain, secure = false, sameSite = 'Lax' } = {}) {
  return serializeCookie(name, '', { maxAge: 0, expires: new Date(0), path, domain, secure, sameSite });
}

/* 2・3節 Set-Cookie を作る */
(() => {
  const root = $('#ck-lab');
  if (!root) return;
  const f = (id) => $(`#${id}`, root);
  function draw() {
    const opts = {
      path: f('ck-path').value,
      httpOnly: f('ck-httponly').checked,
      secure: f('ck-secure').checked,
      sameSite: f('ck-samesite').value,
    };
    if (f('ck-maxage').value !== '') opts.maxAge = Number(f('ck-maxage').value);
    if (f('ck-domain').value !== '') opts.domain = f('ck-domain').value;
    const call = `serializeCookie(${JSON.stringify(f('ck-name').value)}, ${JSON.stringify(f('ck-value').value)}, ${JSON.stringify(opts)})`;
    let out;
    try {
      out = `<b>Set-Cookie: ${esc(serializeCookie(f('ck-name').value, f('ck-value').value, opts))}</b>`;
    } catch (err) {
      out = `<b class="bad">${esc(err.name)}</b>${esc(err.message)}`;
    }
    f('ck-out').innerHTML = `<code>${esc(call)}</code><br>${out}`;
  }
  root.addEventListener('input', draw);
  root.addEventListener('change', draw);
  for (const x of $$('[data-preset]', root)) x.addEventListener('click', () => {
    const p = JSON.parse(x.dataset.preset);
    for (const [k, v] of Object.entries(p)) {
      const el = f(k);
      if (el.type === 'checkbox') el.checked = v; else el.value = v;
    }
    draw();
  });
  draw();
})();

/* 3節 Cookie ヘッダを読む */
(() => {
  const root = $('#pc-lab');
  if (!root) return;
  const input = $('#pc-in', root);
  function draw() {
    $('#pc-out', root).textContent = JSON.stringify(parseCookies(input.value), null, 2);
    $$('[data-c]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.c === input.value)));
  }
  input.addEventListener('input', draw);
  for (const x of $$('[data-c]', root)) x.addEventListener('click', () => { input.value = x.dataset.c; draw(); });
  draw();
})();
})();
