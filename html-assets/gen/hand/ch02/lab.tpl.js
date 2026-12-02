/* 2節 PATH の前から探す */
(() => {
  const root = $('#which-lab');
  if (!root) return;
  const DIRS = {
    '/Users/alice/.local/share/mise/installs/node/24.x.x/bin': ['node', 'npm', 'npx'],
    '/opt/homebrew/bin': ['brew', 'git', 'mise', 'tree'],
    '/usr/local/bin': ['brew', 'node', 'tree'],
    '/usr/bin': ['git', 'ls', 'python3'],
    '/bin': ['ls', 'zsh'],
  };
  const START = Object.keys(DIRS);
  let path = [...START];
  let cmd = 'node';
  const CMDS = ['node', 'brew', 'git', 'tree', 'ls', 'python3', 'code'];
  $('#which-cmds', root).innerHTML = CMDS.map((c) => `<button class="chip" type="button" data-c="${c}">${c}</button>`).join('');
  function draw() {
    $('#which-path', root).innerHTML = path.map((d, i) => `<li><code>${esc(d)}</code><span class="pl-has">${DIRS[d].join(' ')}</span><button type="button" class="pl-b" data-up="${i}" aria-label="前へ" ${i === 0 ? 'disabled' : ''}>↑</button><button type="button" class="pl-b" data-rm="${i}" aria-label="外す">✕</button></li>`).join('');
    const found = path.filter((d) => DIRS[d].includes(cmd)).map((d) => d + '/' + cmd);
    $('#which-out', root).innerHTML = `<span class="wh">$ which -a ${cmd}</span>\n` + (found.length ? esc(found.join('\n')) : `<span class="t-err">${cmd} not found</span>`);
    let v;
    if (!found.length) v = `<b class="bad">zsh: command not found: ${cmd}</b>PATH のどのフォルダにも無いので、シェルは見つけられません。入っていても、そのフォルダが PATH に無ければ同じです。`;
    else {
      v = `<b>動くのは ${esc(found[0])}</b>`;
      if (found.length > 1) v += `ほかの ${found.length - 1} つは、先に見つかったものに隠れて動きません。`;
      if (cmd === 'brew' && found[0].startsWith('/usr/local')) v += 'Apple Silicon の Mac で Intel 用の Homebrew が動いています（2.3節）。<code>/opt/homebrew/bin</code> を先にします。';
      if (cmd === 'node' && found[0].startsWith('/usr/local')) v += 'mise の Node.js ではなく、前に入れた Node.js が動いています（6.7節）。';
    }
    $('#which-v', root).innerHTML = v;
    for (const b of $$('[data-c]', root)) b.setAttribute('aria-pressed', String(b.dataset.c === cmd));
  }
  root.addEventListener('click', (ev) => {
    const t = ev.target.closest('button');
    if (!t) return;
    if (t.dataset.c) cmd = t.dataset.c;
    else if (t.dataset.up) { const i = +t.dataset.up; [path[i - 1], path[i]] = [path[i], path[i - 1]]; }
    else if (t.dataset.rm) path.splice(+t.dataset.rm, 1);
    else if (t.id === 'which-reset') path = [...START];
    else return;
    draw();
  });
  draw();
})();

/* 5.3節 バージョンの上がり方 */
(() => {
  const root = $('#ver-lab');
  if (!root) return;
  const parse = (s) => { const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(s.trim()); return m && m.slice(1).map(Number); };
  const NAMES = ['メジャー', 'マイナー', 'パッチ'];
  function draw() {
    const a = parse($('#ver-a', root).value), b = parse($('#ver-b', root).value);
    if (!a || !b) { $('#ver-parts', root).innerHTML = ''; $('#ver-out', root).innerHTML = '<b class="bad">「数.数.数」の形で書いてください</b>例: <code>24.11.0</code>'; return; }
    const k = [0, 1, 2].find((i) => a[i] !== b[i]);
    $('#ver-parts', root).innerHTML = [0, 1, 2].map((i) => `<div class="${i === k ? 'chg' : ''}"><span>${NAMES[i]}</span><b>${a[i]} → ${b[i]}</b></div>`).join('');
    let v;
    if (k === undefined) v = '<b>同じ版です</b>';
    else if (a[k] > b[k]) v = `<b>${NAMES[k]}が下がります</b>古い版に戻すことになります。数は<strong>桁ごとに、数として</strong>比べます。`;
    else v = [
      '<b>メジャーが上がる: 動かなくなるかもしれない</b>今までのプログラムが動かなくなる変更が入っているかもしれません。上げる前に、変更点の一覧（リリースノート）を読み、テストを動かします。教材を進めている途中では、勝手に上げないでください。',
      '<b>マイナーが上がる: 機能が足される</b>今までのプログラムは、そのまま動くはずです。新しい機能が使えるようになります。',
      '<b>パッチが上がる: バグの修正</b>動きは変わらないはずです。セキュリティの修正も、ここで入ります。',
    ][k];
    if (k !== undefined && a[k] < b[k] && String(a[k]).length !== String(b[k]).length) v += `（文字として比べると「${a[k]}」のほうが後ろに見えますが、数としては ${b[k]} が大きい。）`;
    $('#ver-out', root).innerHTML = v;
  }
  for (const i of $$('input', root)) i.addEventListener('input', draw);
  for (const b of $$('[data-v]', root)) b.addEventListener('click', () => { const [x, y] = b.dataset.v.split(' '); $('#ver-a', root).value = x; $('#ver-b', root).value = y; draw(); });
  draw();
})();

/* 6.3・6.4節 mise がどの設定を使うか */
(() => {
  const root = $('#mise-lab');
  if (!root) return;
  const HOME = '/Users/alice';
  const TOML = { '/Users/alice/dev/ch02/my-app': '22', '/Users/alice/dev/old-app': '20' };
  const VER = { 24: '24.x.x', 22: '22.x.x', 20: '20.x.x' };
  const FOLDERS = ['/Users/alice', '/Users/alice/dev', '/Users/alice/dev/ch02', '/Users/alice/dev/ch02/my-app', '/Users/alice/dev/ch02/my-app/src', '/Users/alice/dev/old-app'];
  let cwd = '/Users/alice/dev/ch02/my-app/src';
  const short = (p) => p.replace(HOME, '~');
  function draw() {
    $('#mise-tree', root).innerHTML = FOLDERS.map((f) => {
      const depth = f.split('/').length - 3;
      return `<button type="button" class="mt" data-f="${f}" style="padding-left:${8 + depth * 18}px" aria-pressed="${f === cwd}">📁 ${esc(f === HOME ? '~' : f.split('/').pop())}${TOML[f] ? ` <span class="mt-t">mise.toml: node = "${TOML[f]}"</span>` : ''}</button>`;
    }).join('');
    const log = [];
    let d = cwd, hit = null;
    while (true) {
      if (TOML[d]) { log.push(`<li><code>${esc(short(d))}/mise.toml</code> … <strong>あった</strong>（<code>node = "${TOML[d]}"</code>）</li>`); hit = d; break; }
      log.push(`<li class="warn"><code>${esc(short(d))}/mise.toml</code> … 無い → 親のフォルダへ</li>`);
      if (d === HOME || d === '/') break;
      d = d.slice(0, d.lastIndexOf('/')) || '/';
    }
    const major = hit ? TOML[hit] : '24';
    if (!hit) log.push(`<li>どこにも無いので、全体の設定 <code>~/.config/mise/config.toml</code>（<code>node = "lts"</code> → 24）を使う</li>`);
    $('#mise-log', root).innerHTML = log.join('');
    $('#mise-kv', root).innerHTML = `<span>$ pwd</span><b><code>${esc(cwd)}</code></b><span>PATH の先頭</span><b><code>~/.local/share/mise/installs/node/${VER[major]}/bin</code></b><span>$ node -v</span><b><code>v${VER[major]}</code></b>`;
  }
  root.addEventListener('click', (ev) => { const b = ev.target.closest('[data-f]'); if (b) { cwd = b.dataset.f; draw(); } });
  draw();
})();
