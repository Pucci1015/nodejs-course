#!/usr/bin/env bash
# 第1部の成果物 5節（応用）のひな形: dotfiles のリンクを作る
# 使い方: bash install.sh
#
# 関数 link の中の「ここを書く」だけを書けば、完成します（5.1節の表のとおりに分ける）。
# - 既にシンボリックリンクがあれば、何もしない（[ok]）
# - リンクではないふつうのファイルがあれば、消さずに知らせる（[skip]）
# - 何も無ければ、フォルダを作ってからリンクを作る（[link]）

DOTFILES="$HOME/dev/dotfiles"

# link リポジトリの中のファイルの名前 リンクを置く場所
link() {
  src="$DOTFILES/$1"
  dest="$2"

  # ここを書く（5.1節の表の3行を、if / elif / else で）
  echo "まだ書いていません: $dest"
}

link zshrc "$HOME/.zshrc"
link zprofile "$HOME/.zprofile"
link gitconfig "$HOME/.gitconfig"
# 任意（3.1節）: リポジトリにファイルを入れたら、行の頭の # を消す
# link gitignore_global "$HOME/.config/git/ignore"
# link ssh_config "$HOME/.ssh/config"
# link vscode-settings.json "$HOME/Library/Application Support/Code/User/settings.json"
