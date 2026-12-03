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
