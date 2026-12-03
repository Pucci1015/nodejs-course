/*@MODEL@*/
(() => {
  const root = $('#inst-lab');
  if (!root) return;
  const KIND = { none: '何も無い', file: 'ふつうのファイル', ok: '正しいリンク', other: '別の所を指すリンク', broken: '切れたリンク' };
  let st, runs;
  const fresh = () => ({ repo: Object.fromEntries(InstallModel.LINKS.map(([n]) => [n, true])), dest: Object.fromEntries(InstallModel.LINKS.map(([, d]) => [d, 'none'])), local: false, backups: [] });
  const mixed = () => { const s = fresh(); const L = InstallModel.LINKS; s.dest[L[0][1]] = 'file'; s.dest[L[2][1]] = 'other'; s.dest[L[3][1]] = 'ok'; s.dest[L[4][1]] = 'broken'; s.repo['vscode-settings.json'] = false; return s; };
  const short = (p) => p.replace(InstallModel.HOME, '~');
  function draw() {
    $('#inst-tbl', root).innerHTML = '<tr><th>リポジトリのファイル</th><th>置く場所</th><th>今あるもの</th></tr>' + InstallModel.LINKS.map(([n, d]) =>
      `<tr><td><label><input type="checkbox" data-repo="${n}" ${st.repo[n] ? 'checked' : ''}> <code>${n}</code></label></td><td><code>${esc(short(d))}</code></td><td><select data-dest="${esc(d)}" aria-label="${esc(short(d))} に今あるもの">${Object.entries(KIND).map(([k, v]) => `<option value="${k}" ${st.dest[d] === k ? 'selected' : ''}>${v}</option>`).join('')}</select></td></tr>`).join('');
    $('#inst-local', root).checked = st.local;
  }
  function run(dry) {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
    const r = InstallModel.run(st, dry, stamp);
    runs++;
    $('#inst-out', root).innerHTML = `<span class="wh">$ bash install.sh${dry ? ' --dry-run' : ''}</span>\n` + r.out.map((l) => esc(short(l))).join('\n');
    const changed = r.out.some((l) => /^\[(link|backup)\]/.test(l));
    if (!dry) st = r.next;
    draw();
    $('#inst-v', root).innerHTML = dry ? '<b>dry-run: 何も変わっていません</b>表示は「何をする予定か」です。左の表の状態は、そのままです。'
      : changed ? `<b>リンクを作りました</b>${st.backups.length ? `前からあったものは <code>~/.dotfiles-backup/</code> に移しました（消していません。いま ${st.backups.length} 個）。` : ''}もう一度 ▶ を押してみてください。`
      : '<b>何も変わりませんでした</b>全部が既に正しいリンクなので、何度動かしても同じ結果です（これが要件2の「何度動かしても安全」）。';
  }
  root.addEventListener('change', (ev) => {
    const t = ev.target;
    if (t.dataset.repo) st.repo[t.dataset.repo] = t.checked;
    if (t.dataset.dest) st.dest[t.dataset.dest] = t.value;
    if (t.id === 'inst-local') st.local = t.checked;
  });
  $('#inst-run', root).addEventListener('click', () => run(false));
  $('#inst-dry', root).addEventListener('click', () => run(true));
  $('#inst-reset', root).addEventListener('click', () => { st = fresh(); draw(); $('#inst-out', root).textContent = ''; $('#inst-v', root).textContent = ''; });
  $('#inst-mixed', root).addEventListener('click', () => { st = mixed(); draw(); $('#inst-out', root).textContent = ''; $('#inst-v', root).textContent = ''; });
  st = mixed(); runs = 0; draw();
})();
