/* 1節 URL（url-parts.mjs のコードそのもの） */
(() => {
  const root = $('#url-lab');
  if (!root) return;
  const SRC = $('#url-parts-src').textContent;
  const input = $('#url-in', root);
  function run() {
    const lines = [];
    const con = { log: (s) => lines.push(String(s)) };
    try { new Function('process', 'console', SRC)({ argv: ['node', 'url-parts.mjs', input.value] }, con); }
    catch (e) { lines.push(`<span class="t-err">${esc(`${e.name} [${e.code || 'ERR_INVALID_URL'}]: Invalid URL`)}</span>`); $('#url-out', root).innerHTML = `<span class="wh">$ node url-parts.mjs '${esc(input.value)}'</span>\n` + lines.join('\n'); return; }
    $('#url-out', root).innerHTML = `<span class="wh">$ node url-parts.mjs '${esc(input.value)}'</span>\n` + lines.map(esc).join('\n');
  }
  function rel() {
    const r = $('#rel-in', root).value, b = $('#base-in', root).value;
    try { $('#rel-out', root).innerHTML = `<b>'${esc(new URL(r, b).href)}'</b>`; }
    catch (e) { $('#rel-out', root).innerHTML = '<b class="bad">TypeError: Invalid URL</b>'; }
  }
  input.addEventListener('input', run);
  for (const b of $$('[data-u]', root)) b.addEventListener('click', () => { input.value = b.dataset.u; run(); });
  for (const i of [$('#rel-in', root), $('#base-in', root)]) i.addEventListener('input', rel);
  for (const b of $$('[data-r]', root)) b.addEventListener('click', () => { $('#rel-in', root).value = b.dataset.r; rel(); });
  for (const b of $$('[data-b]', root)) b.addEventListener('click', () => { $('#base-in', root).value = b.dataset.b; rel(); });
  run(); rel();
})();

/* 3.2節 script の書き方とタイミング（説明のための模型） */
(() => {
  const root = $('#script-lab');
  if (!root) return;
  // 時間（ミリ秒）。HTML の解析は 0〜600 のうち、200 の所に2つの script がある
  const PARSE = 600, AT = 200, BIG = 500, SMALL = 120, EXEC = 60;
  function plan(mode) {
    const rows = [];
    let parse = [];
    let dcl, order;
    if (mode === 'plain') {
      // 1つずつ、読み込みと実行が終わるまで解析が止まる
      const bigEnd = AT + BIG, bigEx = bigEnd + EXEC, smEnd = bigEx + SMALL, smEx = smEnd + EXEC;
      parse = [[0, AT], [smEx, smEx + PARSE - AT]];
      rows.push(['big.js', [[AT, bigEnd]], [[bigEnd, bigEx]]], ['small.js', [[bigEx, smEnd]], [[smEnd, smEx]]]);
      dcl = smEx + PARSE - AT; order = 'big.js → small.js（書いた順）';
    } else if (mode === 'async') {
      const smEnd = AT + SMALL, bigEnd = AT + BIG;
      parse = [[0, smEnd], [smEnd + EXEC, bigEnd + EXEC]];
      rows.push(['big.js', [[AT, bigEnd]], [[PARSE + EXEC, PARSE + 2 * EXEC]]], ['small.js', [[AT, smEnd]], [[smEnd, smEnd + EXEC]]]);
      // 解析は small の実行で少し止まる。big は解析が終わった後に届く
      parse = [[0, smEnd], [smEnd + EXEC, PARSE + EXEC]];
      rows[0][2] = [[Math.max(bigEnd, PARSE + EXEC), Math.max(bigEnd, PARSE + EXEC) + EXEC]];
      dcl = PARSE + EXEC; order = 'small.js → big.js（届いた順。DOMContentLoaded を待たない）';
    } else {
      // defer と module: 並行して読み込み、解析が終わってから書いた順に実行
      const bigEnd = AT + BIG, smEnd = AT + SMALL;
      parse = [[0, PARSE]];
      const s1 = Math.max(PARSE, bigEnd), s2 = s1 + EXEC;
      rows.push(['big.js', [[AT, bigEnd]], [[s1, s1 + EXEC]]], ['small.js', [[AT, smEnd]], [[s2, s2 + EXEC]]]);
      dcl = s2 + EXEC; order = 'big.js → small.js（書いた順）。small.js は早く届いても待つ';
    }
    return { parse, rows, dcl, order };
  }
  function draw(mode) {
    const p = plan(mode);
    const max = Math.max(p.dcl, ...p.rows.flatMap((r) => r[2].map((x) => x[1]))) + 40;
    const seg = (a, b, cls) => `<span class="seg ${cls}" style="left:${(a / max) * 100}%;width:${((b - a) / max) * 100}%"></span>`;
    $('#script-tl', root).innerHTML =
      `<div class="tl-row"><span class="tl-h">HTML の解析</span><span class="tl-bar">${p.parse.map(([a, b]) => seg(a, b, 'parse')).join('')}<span class="dcl" style="left:${(p.dcl / max) * 100}%"></span></span></div>` +
      p.rows.map(([name, dl, ex]) => `<div class="tl-row"><span class="tl-h">${name}</span><span class="tl-bar">${dl.map(([a, b]) => seg(a, b, 'dl')).join('')}${ex.map(([a, b]) => seg(a, b, 'exe')).join('')}</span></div>`).join('') +
      `<div class="tl-legend"><span class="seg parse"></span>解析 <span class="seg dl"></span>読み込み <span class="seg exe"></span>実行 <span class="dclm"></span>DOMContentLoaded</div>`;
    const stop = mode === 'plain' ? '解析は、script の読み込みと実行が終わるまで<strong>止まります</strong>（その間、後ろの HTML は画面に出ない）。' : mode === 'async' ? '解析と並行して読み込み、<strong>届いたらすぐ</strong>実行します（そのときだけ解析が止まる）。' : '解析と並行して読み込み、<strong>解析が終わってから</strong>実行します。DOMContentLoaded は、その後です。';
    $('#script-v', root).innerHTML = `<b>実行の順番: ${p.order}</b>${stop}`;
    for (const b of $$('[data-sm]', root)) b.setAttribute('aria-pressed', String(b.dataset.sm === mode));
  }
  for (const b of $$('[data-sm]', root)) b.addEventListener('click', () => draw(b.dataset.sm));
  draw('plain');
})();

/* 4.2節 同じオリジンか */
(() => {
  const root = $('#origin-lab');
  if (!root) return;
  const A = $('#or-a', root), B = $('#or-b', root);
  function draw() {
    let a, b;
    try { a = new URL(A.value); b = new URL(B.value); } catch { $('#or-out', root).innerHTML = '<div class="verdict"><b class="bad">TypeError: Invalid URL</b></div>'; return; }
    const parts = (u) => [u.protocol, u.hostname, u.port || `（既定 ${u.protocol === 'https:' ? 443 : u.protocol === 'http:' ? 80 : '?'}）`];
    const pa = parts(a), pb = parts(b), names = ['スキーム', 'ホスト名', 'ポート'];
    $('#or-out', root).innerHTML = `<table class="or-tbl"><tr><th></th><th>1つ目</th><th>2つ目</th></tr>${names.map((n, i) => `<tr class="${pa[i] === pb[i] ? '' : 'diff'}"><th>${n}</th><td><code>${esc(pa[i])}</code></td><td><code>${esc(pb[i])}</code></td></tr>`).join('')}<tr><th>origin</th><td><code>${esc(a.origin)}</code></td><td><code>${esc(b.origin)}</code></td></tr></table>` +
      `<div class="verdict">${a.origin === b.origin ? '<b>同じオリジン</b>パスやクエリが違っても、3つが同じなら同じオリジンです。' : `<b class="bad">別のオリジン</b>${names.filter((n, i) => pa[i] !== pb[i]).join('・')}が違います。同じ機械を指していても、文字が違えば別です。`}</div>`;
  }
  for (const i of [A, B]) i.addEventListener('input', draw);
  for (const b of $$('[data-o]', root)) b.addEventListener('click', () => { A.value = 'http://localhost:8300/a'; B.value = b.dataset.o; draw(); });
  for (const b of $$('[data-o2]', root)) b.addEventListener('click', () => { [A.value, B.value] = b.dataset.o2.split(' '); draw(); });
  draw();
})();

/* 5節 CORS（ブラウザの決まりの模型） */
(() => {
  const root = $('#cors-lab');
  if (!root) return;
  const FRONT = 'http://localhost:8310', API = 'http://localhost:8311/api/hello';
  const v = (id) => $('#' + id, root);
  const SIMPLE_CT = ['application/x-www-form-urlencoded', 'multipart/form-data', 'text/plain'];
  function draw() {
    const m = v('cr-m').value, ct = v('cr-ct').value, x = v('cr-x').checked, cred = v('cr-cred').checked;
    const ao = v('cr-ao').value, am = v('cr-am').value.split(',').map((s) => s.trim()).filter(Boolean), ah = v('cr-ah').value.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean), ac = v('cr-ac').checked;
    const unsafeHeaders = [...(ct && !SIMPLE_CT.includes(ct) ? ['content-type'] : []), ...(x ? ['x-token'] : [])];
    const simple = ['GET', 'HEAD', 'POST'].includes(m) && unsafeHeaders.length === 0;
    const steps = [];
    const prefix = `Access to fetch at '${API}' from origin '${FRONT}' has been blocked by CORS policy: `;
    // レスポンスの Allow-Origin と Allow-Credentials の確かめ（プリフライトでも本番でも同じ）
    const originCheck = (pre) => {
      const p = pre ? "Response to preflight request doesn't pass access control check: " : '';
      if (!ao) return p + "No 'Access-Control-Allow-Origin' header is present on the requested resource.";
      if (ao === '*' && cred) return p + "The value of the 'Access-Control-Allow-Origin' header in the response must not be the wildcard '*' when the request's credentials mode is 'include'.";
      if (ao !== '*' && ao !== FRONT) return p + `The 'Access-Control-Allow-Origin' header has a value '${ao}' that is not equal to the supplied origin.`;
      if (cred && !ac) return p + "The value of the 'Access-Control-Allow-Credentials' header in the response is '' which must be 'true' when the request's credentials mode is 'include'.";
      return null;
    };
    let err = null;
    if (!simple) {
      const reqH = unsafeHeaders.slice().sort().join(',');
      steps.push(['warn', `プリフライト: <code>OPTIONS /api/hello</code>（Origin: ${FRONT}、Access-Control-Request-Method: ${m}${reqH ? `、Access-Control-Request-Headers: ${reqH}` : ''}）を送る。${unsafeHeaders.length ? `理由: ${unsafeHeaders.map((h) => h === 'content-type' ? `Content-Type が ${esc(ct)}` : 'X-Token という独自のヘッダ').join('、')}` : `理由: ${m} は単純なメソッドではない`}`]);
      err = originCheck(true);
      if (!err && !['GET', 'HEAD', 'POST'].includes(m) && !am.includes(m) && !(am.includes('*') && !cred)) err = `Method ${m} is not allowed by Access-Control-Allow-Methods in preflight response.`;
      if (!err) { const bad = unsafeHeaders.find((h) => !ah.includes(h) && !(ah.includes('*') && !cred)); if (bad) err = `Request header field ${bad} is not allowed by Access-Control-Allow-Headers in preflight response.`; }
      if (err) { steps.push(['ng', `プリフライトの答えに許可が無いので、<strong>本番の ${m} は送らない</strong>。API には OPTIONS だけが届く。`]); }
      else steps.push(['', 'プリフライトの答えで許可された。']);
    } else steps.push(['', `<strong>単純なリクエスト</strong>なので、プリフライトなしで、そのまま送る。`]);
    if (!err) {
      steps.push(['', `本番: <code>${m} /api/hello</code> を送る（Origin: ${FRONT}${cred ? '、Cookie 付き' : ''}）。<strong>API には届き、処理される</strong>。`]);
      err = originCheck(false);
      steps.push(err ? ['ng', 'レスポンスは届いたが、ブラウザが JavaScript に<strong>読ませない</strong>（<code>fetch</code> は TypeError: Failed to fetch）。'] : ['', '<strong>JavaScript がレスポンスを読める</strong>。']);
    }
    v('cr-steps').innerHTML = steps.map(([c, s]) => `<li class="${c}">${s}</li>`).join('');
    v('cr-err').innerHTML = err ? `<span class="t-err">${esc(prefix + err)}</span>` : '';
  }
  for (const i of $$('select, input', root)) { i.addEventListener('change', draw); i.addEventListener('input', draw); }
  v('cr-fix').addEventListener('click', () => { v('cr-ao').value = FRONT; v('cr-am').value = 'GET, PUT'; v('cr-ah').value = 'Content-Type'; draw(); });
  draw();
})();
