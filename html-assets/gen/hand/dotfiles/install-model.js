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
