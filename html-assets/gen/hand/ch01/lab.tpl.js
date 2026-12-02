/* 2.2節 パスをたどる */
(() => {
  const root = $('#path-lab');
  if (!root) return;
  let cwd = '/Users/alice';
  const input = $('#path-in', root);
  function draw() {
    const p = input.value.trim();
    const steps = [];
    let parts, start;
    if (!p) { $('#path-steps', root).innerHTML = ''; $('#path-out', root).textContent = ''; return; }
    if (p === '~' || p.startsWith('~/')) { start = '/Users/alice'; steps.push(`<code>~</code> は、ホームフォルダ <code>/Users/alice</code> に置き換わる`); parts = p.slice(1).split('/'); }
    else if (p.startsWith('/')) { start = '/'; steps.push(`<code>/</code> で始まるので、<strong>絶対パス</strong>。ルート <code>/</code> から始める（今いる場所は使わない）`); parts = p.split('/'); }
    else { start = cwd; steps.push(`<code>/</code> で始まらないので、<strong>相対パス</strong>。今いる場所 <code>${esc(cwd)}</code> から始める`); parts = p.split('/'); }
    const st = start === '/' ? [] : start.split('/').filter(Boolean);
    const show = () => '/' + st.join('/');
    for (const c of parts) {
      if (c === '' ) continue;
      if (c === '.') steps.push(`<code>.</code> は今いる場所。動かない → <code>${esc(show())}</code>`);
      else if (c === '..') { if (st.length) st.pop(); steps.push(`<code>..</code> で1つ上へ → <code>${esc(show())}</code>${st.length === 0 ? '（<code>/</code> より上は無いので、<code>/</code> のまま）' : ''}`); }
      else { st.push(c); steps.push(`<code>${esc(c)}</code> の中へ → <code>${esc(show())}</code>`); }
    }
    $('#path-steps', root).innerHTML = steps.map((s) => `<li>${s}</li>`).join('');
    $('#path-out', root).innerHTML = `<b>${esc(show())}</b>このパスが指す場所です（そこが本当にあるかどうかは別の話です。無ければ <code>cd</code> は <code>no such file or directory</code> になります）。`;
  }
  for (const b of $$('[data-cwd]', root)) b.addEventListener('click', () => {
    cwd = b.dataset.cwd;
    for (const x of $$('[data-cwd]', root)) x.setAttribute('aria-pressed', String(x === b));
    draw();
  });
  for (const b of $$('[data-p]', root)) b.addEventListener('click', () => { input.value = b.dataset.p; draw(); });
  input.addEventListener('input', draw);
  draw();
})();

/* 4節 シェルが引数を書き換える（glob-model.js を build.py が入れる） */
/*@GLOB@*/
(() => {
  const root = $('#glob-lab');
  if (!root) return;
  let sh = 'zsh';
  const input = $('#glob-in', root);
  const box = (a) => `<code class="arg">${esc(a) || '&nbsp;'}</code>`;
  function draw() {
    let r;
    try { r = GlobModel.run(input.value, sh); }
    catch (e) { $('#glob-steps', root).innerHTML = ''; $('#glob-out', root).innerHTML = `<b class="bad">${esc(e.message)}</b>`; return; }
    $('#glob-steps', root).innerHTML = r.steps.map(([h, ws]) => `<div class="lab-h">${esc(h)}</div><div class="args">${ws.map(box).join('') || '<span class="fig-note">（引数なし）</span>'}</div>`).join('');
    if (r.error) {
      $('#glob-out', root).innerHTML = `<b class="bad">${esc(r.error)}</b>あてはまるファイルが無いので、zsh は <code>echo</code> を動かしません。bash なら、そのままの文字が渡ります（上の bash を押して比べてください）。`;
      return;
    }
    $('#glob-out', root).innerHTML = `<b>echo に渡る引数は ${r.args.length} 個</b><span class="t-out">${esc(r.args.join(' ')) || '（空の行）'}</span><span class="fig-note">echo は、受け取った引数を空白1つでつないで表示するだけです。枠の数と区切りは、表示からは分かりません。</span>`;
  }
  for (const b of $$('[data-sh]', root)) b.addEventListener('click', () => {
    sh = b.dataset.sh;
    for (const x of $$('[data-sh]', root)) x.setAttribute('aria-pressed', String(x === b));
    draw();
  });
  for (const b of $$('[data-g]', root)) b.addEventListener('click', () => { input.value = b.dataset.g; draw(); });
  input.addEventListener('input', draw);
  draw();
})();

/* 6節 パイプを1段ずつ見る（pipe-model.js と access.log を build.py が入れる） */
/*@PIPE@*/
const ACCESS_LOG = `/*@LOG@*/`.split('\n');
(() => {
  const root = $('#pipe-lab');
  if (!root) return;
  const input = $('#pipe-in', root);
  const files = { 'samples/access.log': ACCESS_LOG, 'access.log': ACCESS_LOG };
  const MAX = 12;
  function run() {
    const res = PipeModel.run(input.value.replace(/\n/g, ' '), files);
    $('#pipe-out', root).innerHTML = res.map((r, i) => {
      const head = `<div class="lab-h">${i + 1}段目: <code>${esc(r.cmd)}</code>${r.out ? ` → ${r.out.length} 行` : ''}</div>`;
      if (r.error) return head + `<pre class="wire"><span class="t-err">${esc(r.error)}</span></pre>`;
      const more = r.out.length > MAX ? `\n<span class="crlf">… あと ${r.out.length - MAX} 行</span>` : '';
      return head + `<pre class="wire" data-empty="（何も出ない）">${esc(r.out.slice(0, MAX).join('\n'))}${more}</pre>`;
    }).join('');
  }
  $('#pipe-run', root).addEventListener('click', run);
  for (const b of $$('[data-pp]', root)) b.addEventListener('click', () => { input.value = b.dataset.pp; run(); });
  run();
})();

/* 8節 権限（chmod-model.js を build.py が入れる） */
/*@CHMOD@*/
(() => {
  const root = $('#chmod-lab');
  if (!root) return;
  let mode = 0o644;
  const who = ['持ち主（u）', 'グループ（g）', 'その他（o）'];
  const what = ['r 読む', 'w 書く', 'x 実行'];
  const grid = $('#chmod-grid', root);
  grid.innerHTML = '<span></span>' + what.map((w) => `<span class="ph">${w}</span>`).join('') +
    who.map((w, i) => `<span class="ph">${w}</span>` + [0, 1, 2].map((j) => `<button type="button" class="pbit" data-bit="${8 - (i * 3 + j)}" aria-label="${w} ${what[j]}"></button>`).join('')).join('');
  function draw() {
    for (const b of $$('.pbit', grid)) { const on = !!(mode & (1 << +b.dataset.bit)); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'rwx'[(8 - b.dataset.bit) % 3] : '-'; }
    const s = ChmodModel.str(mode), o = ChmodModel.oct(mode);
    $('#chmod-show', root).innerHTML = `<span>ls -l の左</span><b><code>-${s}</code></b><span>数</span><b><code>${o}</code>（${[0, 1, 2].map((i) => `${s.slice(i * 3, i * 3 + 3)} = ${o[i]}`).join('、')}）</b>`;
  }
  for (const b of $$('.pbit', grid)) b.addEventListener('click', () => { mode ^= 1 << +b.dataset.bit; $('#chmod-out', root).textContent = ''; draw(); });
  function apply() {
    const e = $('#chmod-in', root).value;
    const before = mode;
    try { mode = ChmodModel.apply(mode, e); }
    catch (err) { $('#chmod-out', root).innerHTML = `<b class="bad">${esc(err.message)}</b>`; return; }
    draw();
    $('#chmod-out', root).innerHTML = `<b><code>chmod ${esc(e)}</code>: ${ChmodModel.str(before)}（${ChmodModel.oct(before)}）→ ${ChmodModel.str(mode)}（${ChmodModel.oct(mode)}）</b>${before === mode ? '変わりませんでした。' : ''}`;
  }
  $('#chmod-run', root).addEventListener('click', apply);
  $('#chmod-in', root).addEventListener('keydown', (ev) => { if (ev.key === 'Enter') apply(); });
  for (const b of $$('[data-cm]', root)) b.addEventListener('click', () => { $('#chmod-in', root).value = b.dataset.cm; apply(); });
  draw();
})();

/* 11.1節 どのファイルが読まれるか */
(() => {
  const root = $('#zrc-fig');
  if (!root) return;
  const CASES = [
    [[0, 1, 2], 'ターミナル.app は、新しいウィンドウやタブを<strong>ログインシェル</strong>で、しかも<strong>対話シェル</strong>として開きます。3つとも、この順に読まれます。'],
    [[0, 1, 2], 'Mac の VS Code は、統合ターミナルの zsh をログインシェル（<code>zsh -l</code>）として開くので、ターミナル.app と同じく3つとも読まれます。'],
    [[0, 2], '開いているターミナルで <code>zsh</code> と打つと、新しい zsh は対話シェルですが、ログインシェルではありません。<code>.zprofile</code> は読まれないので、PATH は親のシェルから受け継いだものを使います。'],
    [[0], 'スクリプトを動かす zsh は、ログインシェルでも対話シェルでもありません。<code>.zshenv</code> だけです。<code>.zshrc</code> のエイリアスは、スクリプトの中では使えません。'],
    [[], 'bash は zsh の設定ファイルを読みません（bash には bash の <code>~/.bashrc</code> などがあります）。スクリプトの中で使える PATH や環境変数は、スクリプトを動かしたシェルから受け継いだものです（10節）。'],
  ];
  function draw(i) {
    const [on, text] = CASES[i];
    for (const f of $$('[data-f]', root)) {
      const k = on.indexOf(+f.dataset.f);
      f.classList.toggle('on', k !== -1);
      f.dataset.order = k === -1 ? '' : String(k + 1);
    }
    $('#zrc-out', root).innerHTML = text;
    for (const b of $$('[data-z]', root)) b.setAttribute('aria-pressed', String(+b.dataset.z === i));
  }
  for (const b of $$('[data-z]', root)) b.addEventListener('click', () => draw(+b.dataset.z));
  draw(0);
})();
