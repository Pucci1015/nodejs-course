/* 第1部の成果物の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/dotfiles/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1-1": {"label": "2.1節 ln -s ~/dev/dotfiles/zshrc ~/.zshrc", "panes": ["ターミナル"], "steps": [[0, "$", "ln -s ~/dev/dotfiles/zshrc ~/.zshrc"], [0, "w", 250], [0, "n", "ln -s 実体 リンクを置く場所"], [0, "$", "ls -l ~/.zshrc"], [0, "w", 250], [0, "o", "lrwxr-xr-x  1 alice  staff  31 11  4 10:00 /Users/alice/.zshrc -> /Users/alice/dev/dotfiles/zshrc"], [0, "$", "readlink ~/.zshrc"], [0, "w", 250], [0, "n", "リンクが指している先だけを表示する（第2章4.3節）"], [0, "o", "/Users/alice/dev/dotfiles/zshrc"]]},
  "te-s2-2-1": {"label": "2.2節 dirname ~/.config/git/ignore", "panes": ["ターミナル"], "steps": [[0, "$", "dirname ~/.config/git/ignore"], [0, "w", 250], [0, "o", "/Users/alice/.config/git"], [0, "$", "mkdir -p \"$(dirname ~/.config/git/ignore)\""], [0, "w", 250], [0, "n", "リンクを置くフォルダが無ければ作る（第1章3.3節、5.3節）"]]},
  "te-s5-2-1": {"label": "5.2節 bash install.sh", "panes": ["ターミナル"], "steps": [[0, "$", "bash install.sh"], [0, "w", 250], [0, "o", "[ok]   /Users/alice/.zshrc"], [0, "o", "[link] /Users/alice/.zprofile -> /Users/alice/dev/dotfiles/zprofile"], [0, "o", "[skip] /Users/alice/.gitconfig にファイルがあります。中身を確かめて、別の名前に移してから、もう一度動かしてください"], [0, "o", "..."], [0, "$", "bash install.sh"], [0, "w", 250], [0, "n", "2回目は、すべて [ok] か [skip]"]]},
  "so-sol-1": {"label": "bash install.sh --dry-run", "panes": ["ターミナル"], "steps": [[0, "$", "bash install.sh --dry-run"], [0, "w", 250], [0, "n", "まず確かめる"], [0, "o", "（dry-run: 何も変えません）"], [0, "o", "[ok]   /Users/alice/.zshrc"], [0, "o", "[backup] /Users/alice/.gitconfig -> /Users/alice/.dotfiles-backup/20261107-152942/"], [0, "o", "[link] /Users/alice/.gitconfig -> /Users/alice/dev/dotfiles/gitconfig"], [0, "o", "..."], [0, "$", "bash install.sh"], [0, "w", 250], [0, "o", "..."], [0, "$", "bash install.sh"], [0, "w", 250], [0, "n", "2回目"], [0, "o", "[ok]   /Users/alice/.zshrc"], [0, "o", "[ok]   /Users/alice/.zprofile"], [0, "o", "[ok]   /Users/alice/.gitconfig"], [0, "o", "..."]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "dotfiles", "term": "dotfiles", "match": ["dotfiles"], "mark": false, "ref": "x1", "refLabel": "この成果物", "short": "<code>.zshrc</code> や <code>.gitconfig</code> のように、<code>.</code> で始まる設定ファイル。また、それをまとめたリポジトリ。"},
  {"id": "symlink", "term": "シンボリックリンク", "en": "symbolic link", "match": ["シンボリックリンク"], "ref": "#s1", "refLabel": "1節", "short": "別のファイルの場所を指す小さなファイル。読むと指す先の中身が出る。<code>ln -s 実体 リンク</code>（第2章4.3節）。"},
  {"id": "readlink", "term": "readlink", "match": ["readlink"], "ref": "#s2-1", "refLabel": "2.1節", "short": "シンボリックリンクが指している先だけを表示するコマンド。"},
  {"id": "dirname", "term": "dirname", "match": ["dirname"], "ref": "#s2-2", "refLabel": "2.2節", "short": "パスから、最後の名前を取ったフォルダの部分を出すコマンド。<code>dirname a/b/c.txt</code> → <code>a/b</code>。"},
  {"id": "idempotent", "term": "何度動かしても安全", "en": "idempotent", "match": ["何度動かしても"], "ref": "#s5-1", "refLabel": "5.1節", "short": "1回目と2回目以降で結果が変わらないこと。2回目は「もうある」と分かって何もしない。"},
  {"id": "dryrun", "term": "--dry-run", "en": "dry run", "match": ["--dry-run"], "ref": "#s6", "refLabel": "6節", "short": "実際には何も変えず、「何をする予定か」だけを表示する動かし方。"},
  {"id": "noreply", "term": "noreply アドレス", "en": "noreply address", "match": ["noreply"], "ref": "#s3-3", "refLabel": "3.3節", "short": "GitHub が用意する、公開してよいメールアドレス。コミットに本当のアドレスを残さずに済む。"}
];

Course.init({ key: 'dotfiles', sims: SIMS, glossary: GLOSSARY, labels: {"exercises": ["完成例の動かし方", "完成例"], "samples": ["完成例のコード", "コード"]} });


/* ------------------------------------------------------------ 図と実験室 */
/* 第1部の成果物: 完成例 solutions/dotfiles-example/install.sh の動きの模型。
   本物の install.sh を bash で、いろいろな始まりの状態（ファイル・正しいリンク・別の所を指すリンク・切れたリンク・無い）から
   動かして、表示とその後の状態が同じになることを確かめた（check-install.cjs。日時のフォルダ名だけ揃えて比べる）。 */
var InstallModel = (() => {
  const HOME = '/Users/alice';
  const DOTFILES = HOME + '/dev/dotfiles';
  const LINKS = [
    ['zshrc', HOME + '/.zshrc'],
    ['zprofile', HOME + '/.zprofile'],
    ['gitconfig', HOME + '/.gitconfig'],
    ['gitignore_global', HOME + '/.config/git/ignore'],
    ['ssh_config', HOME + '/.ssh/config'],
    ['vscode-settings.json', HOME + '/Library/Application Support/Code/User/settings.json'],
  ];
  /* state: { repo: { 名前: true }, dest: { 場所: 'none' | 'file' | 'ok' | 'other' | 'broken' }, local: true/false（~/.gitconfig.local があるか） } */
  function run(state, dry, stamp) {
    const BACKUP = `${HOME}/.dotfiles-backup/${stamp}`;
    const out = [];
    const next = { repo: { ...state.repo }, dest: { ...state.dest }, local: state.local, backups: [...(state.backups || [])] };
    if (dry) out.push('（dry-run: 何も変えません）');
    for (const [name, dest] of LINKS) {
      const src = `${DOTFILES}/${name}`;
      if (!state.repo[name]) { out.push(`[skip] ${name} がリポジトリにありません`); continue; }
      const s = next.dest[dest];
      if (s === 'ok') { out.push(`[ok]   ${dest}`); continue; }
      if (s !== 'none') {
        out.push(`[backup] ${dest} -> ${BACKUP}/`);
        if (!dry) next.backups.push(`${BACKUP}/${dest.split('/').pop()}`);
      }
      out.push(`[link] ${dest} -> ${src}`);
      if (!dry) next.dest[dest] = 'ok';
    }
    if (!state.local) {
      out.push('', '次のコマンドで、Git の名前とメールアドレスを ~/.gitconfig.local に書いてください:',
        '  git config --file ~/.gitconfig.local user.name "あなたの名前"',
        '  git config --file ~/.gitconfig.local user.email "GitHub の noreply アドレス"');
    }
    out.push('', '終わりました。新しいターミナルを開くか、exec zsh -l で反映してください。');
    return { out, next };
  }
  return { run, LINKS, HOME, DOTFILES };
})();
if (typeof module !== 'undefined') module.exports = InstallModel;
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
})();
