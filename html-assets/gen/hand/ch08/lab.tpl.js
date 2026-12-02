/*@CRYPTO_LITE@*/

/* 2.1節 ハッシュ */
(() => {
  const root = $('#hash-lab');
  if (!root) return;
  const h = (s) => createHash('sha256').update(s).digest('hex');
  function draw() {
    const a = h($('#hash-a', root).value), b = h($('#hash-b', root).value);
    const mark = (x, y) => [...x].map((c, i) => (c === y[i] ? c : `<span class="df">${c}</span>`)).join('');
    let bits = 0; for (let i = 0; i < 64; i++) { let v = parseInt(a[i], 16) ^ parseInt(b[i], 16); while (v) { bits += v & 1; v >>= 1; } }
    $('#hash-out', root).innerHTML = `${esc($('#hash-a', root).value)} →\n${mark(a, b)}\n${esc($('#hash-b', root).value)} →\n${mark(b, a)}`;
    $('#hash-v', root).innerHTML = a === b ? '<b>同じ値</b>入力が同じなら、いつ・どこで計算しても同じ値です。' : `<b>256 ビットのうち ${bits} ビットが違う</b>16進数の 64 桁のうち ${[...a].filter((c, i) => c !== b[i]).length} 桁が違います。似た入力から、似たハッシュは出ません。`;
  }
  for (const i of $$('input', root)) i.addEventListener('input', draw);
  draw();
})();

/* 2.3節 HMAC 付きの Cookie */
(() => {
  const root = $('#hmac-lab');
  if (!root) return;
  const SECRET = 'dev-only-secret-change-me';
  const mac = (text, key = SECRET) => createHmac('sha256', key).update(text).digest('base64url');
  const val = $('#hmac-val', root), tag = $('#hmac-tag', root);
  function send() {
    const v = val.value, t = tag.value, right = mac(v);
    $('#hmac-v', root).innerHTML = right === t
      ? `<b>本物（${esc(v)} として受け付ける）</b>サーバが同じ鍵で計算し直した HMAC と一致しました。`
      : `<b class="bad">偽物（受け付けない）</b>サーバが計算し直した HMAC は <code>${right}</code> で、届いたものと違います。鍵を知らなければ、<code>${esc(v)}</code> に合う HMAC は作れません。`;
  }
  const P = {
    reset: () => { val.value = 'user_id=42'; tag.value = mac('user_id=42'); },
    one: () => { val.value = 'user_id=1'; },
    guess: () => { tag.value = mac(val.value, 'secret'); },
    leak: () => { val.value = 'user_id=1'; tag.value = mac('user_id=1'); },
  };
  for (const b of $$('[data-hm]', root)) b.addEventListener('click', () => { P[b.dataset.hm](); send(); if (b.dataset.hm === 'leak') $('#hmac-v', root).innerHTML += '<br>鍵（Flask の <code>SECRET_KEY</code> に当たるもの）が漏れると、だれでも正しい HMAC を作れて、好きなユーザーになりすませます。'; });
  $('#hmac-send', root).addEventListener('click', send);
  P.reset(); send();
})();

/* 2.5節 鍵交換を小さな数で */
(() => {
  const root = $('#dh-lab');
  if (!root) return;
  const p = 23, g = 5;
  const pw = (b, e) => { let r = 1; for (let i = 0; i < e; i++) r = (r * b) % p; return r; };
  function draw() {
    const a = Math.max(1, Math.min(21, +$('#dh-a', root).value || 1)), b = Math.max(1, Math.min(21, +$('#dh-b', root).value || 1));
    const A = pw(g, a), B = pw(g, b);
    $('#dh-out', root).innerHTML = `
      <div class="dh-col c"><div class="lab-h">クライアント</div>秘密 a = <b>${a}</b><br>送る A = 5<sup>${a}</sup> mod 23 = <b>${A}</b><br>受け取った B から: B<sup>a</sup> mod 23 = ${B}<sup>${a}</sup> mod 23 = <b class="key">${pw(B, a)}</b></div>
      <div class="dh-col m"><div class="lab-h">途中で見ている人</div>p = 23、g = 5<br>A = <b>${A}</b>、B = <b>${B}</b><br><span class="fig-note">a も b も送られていないので、共通の値は分からない（小さな数なら総当たりで探せるので、本物は桁を大きくする）</span></div>
      <div class="dh-col s"><div class="lab-h">サーバ</div>秘密 b = <b>${b}</b><br>送る B = 5<sup>${b}</sup> mod 23 = <b>${B}</b><br>受け取った A から: A<sup>b</sup> mod 23 = ${A}<sup>${b}</sup> mod 23 = <b class="key">${pw(A, b)}</b></div>`;
  }
  for (const i of $$('input', root)) i.addEventListener('input', draw);
  draw();
})();

/* 3.3節 ブラウザが証明書を確かめる */
(() => {
  const root = $('#cert-lab');
  if (!root) return;
  const TODAY = '2026-11-07';
  const match = (host, pat) => {
    host = host.toLowerCase(); pat = pat.toLowerCase();
    if (!pat.startsWith('*.')) return host === pat;
    const rest = pat.slice(2);
    const i = host.indexOf('.');
    return i > 0 && host.slice(i + 1) === rest;
  };
  const S = {
    ok: ['www.example.com', '*.example.com, example.com', '2026-10-01', '2026-12-30', true, false],
    apex: ['a.b.example.com', '*.example.com, example.com', '2026-10-01', '2026-12-30', true, false],
    self: ['localhost', 'localhost', '2026-11-01', '2027-11-01', false, false],
    old: ['www.example.com', '*.example.com, example.com', '2026-07-01', '2026-09-29', true, false],
    ip: ['127.0.0.1', 'localhost', '2026-11-01', '2027-11-01', true, false],
  };
  function draw() {
    const host = $('#ct-host', root).value.trim(), sans = $('#ct-san', root).value.split(',').map((s) => s.trim()).filter(Boolean);
    const from = $('#ct-from', root).value, to = $('#ct-to', root).value;
    const checks = [
      [$('#ct-chain', root).checked, '信頼しているルートまで、署名がつながる', 'NET::ERR_CERT_AUTHORITY_INVALID', '自分で署名した証明書（自己署名）や、知らない認証局の証明書です。'],
      [sans.some((p) => match(host, p)), `SAN に「${esc(host)}」がある（${sans.map(esc).join('、') || 'なし'}）`, 'NET::ERR_CERT_COMMON_NAME_INVALID', '証明書は別の名前のためのものです。'],
      [from <= TODAY && TODAY <= to, `今日（${TODAY}）が有効期間の中`, 'NET::ERR_CERT_DATE_INVALID', '期限切れか、まだ始まっていない証明書です（Mac の時計がずれていても起きます）。'],
      [!$('#ct-rev', root).checked, '失効していない', 'NET::ERR_CERT_REVOKED', '秘密鍵が漏れたなどの理由で、認証局が取り消した証明書です。'],
    ];
    let failed = null;
    $('#ct-steps', root).innerHTML = checks.map(([ok, label], i) => {
      if (failed !== null) return `<li class="warn">（${label}）… 確かめない</li>`;
      if (!ok) failed = i;
      return `<li class="${ok ? '' : 'ng'}">${ok ? '✓' : '✕'} ${label}</li>`;
    }).join('');
    $('#ct-v', root).innerHTML = failed === null ? '<b>鍵のマーク: 接続は保護されています</b>4つとも通りました。' : `<b class="bad">${checks[failed][2]}</b>「この接続ではプライバシーが保護されません」の画面になります。${checks[failed][3]}`;
  }
  for (const i of $$('input', root)) { i.addEventListener('input', draw); i.addEventListener('change', draw); }
  for (const b of $$('[data-ct]', root)) b.addEventListener('click', () => {
    const [h, s, f, t, c, r] = S[b.dataset.ct];
    $('#ct-host', root).value = h; $('#ct-san', root).value = s; $('#ct-from', root).value = f; $('#ct-to', root).value = t; $('#ct-chain', root).checked = c; $('#ct-rev', root).checked = r;
    draw();
  });
  draw();
})();
