/* 第2章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch02/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-intro-1": {"label": "mkdir -p ~/dev/ch02 && cd ~/dev/ch02", "panes": ["ターミナル"], "steps": [[0, "$", "mkdir -p ~/dev/ch02 && cd ~/dev/ch02"], [0, "w", 250], [0, "$", "cp -R （ここに Finder から samples と exercises のフォルダをドラッグ） ."], [0, "w", 250], [0, "$", "ls"], [0, "w", 250], [0, "o", "exercises\tsamples"]]},
  "te-s2-1-1": {"label": "2.1節 uname -m", "panes": ["ターミナル"], "steps": [[0, "$", "uname -m"], [0, "w", 250], [0, "n", "uname は OS の情報を表示する。-m は CPU の種類（machine）"], [0, "o", "arm64                   # Apple Silicon で、ネイティブ（そのまま）で動いている"]]},
  "te-s2-2-1": {"label": "2.2節 sysctl -n sysctl.proc_translated", "panes": ["ターミナル"], "steps": [[0, "$", "sysctl -n sysctl.proc_translated"], [0, "w", 250], [0, "o", "0        # ネイティブで動いている（正常）"]]},
  "te-s2-3-1": {"label": "2.3節 cd ~/dev/ch02", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch02"], [0, "w", 250], [0, "$", "bash samples/check-arch.sh"], [0, "w", 250], [0, "o", "OS:            Darwin 25.1.0"], [0, "o", "macOS:         26.1"], [0, "o", "アーキテクチャ: arm64"], [0, "o", "Rosetta:       0  (0=ネイティブ, 1=Rosetta)"], [0, "o", "brew:          /opt/homebrew/bin/brew"], [0, "o", "brew --prefix: /opt/homebrew"], [0, "o", "node:          /Users/alice/.local/share/mise/installs/node/24.x.x/bin/node"]]},
  "te-s3-1-1": {"label": "3.1節 xcode-select -p", "panes": ["ターミナル"], "steps": [[0, "$", "xcode-select -p"], [0, "w", 250], [0, "n", "-p: CLT の場所を表示する（print path）。入っていれば表示される"], [0, "o", "/Library/Developer/CommandLineTools"], [0, "$", "xcode-select --install"], [0, "w", 250], [0, "n", "入っていなければインストールする（ダイアログが出る）"]]},
  "te-s3-3-1": {"label": "3.3節 /opt/homebrew/bin/brew shellenv", "panes": ["ターミナル"], "steps": [[0, "$", "/opt/homebrew/bin/brew shellenv"], [0, "w", 250], [0, "o", "export HOMEBREW_PREFIX=\"/opt/homebrew\";"], [0, "o", "export HOMEBREW_CELLAR=\"/opt/homebrew/Cellar\";"], [0, "o", "export HOMEBREW_REPOSITORY=\"/opt/homebrew\";"], [0, "o", "fpath[1,0]=\"/opt/homebrew/share/zsh/site-functions\";"], [0, "o", "eval \"$(/usr/bin/env PATH_HELPER_ROOT=\"/opt/homebrew\" /usr/libexec/path_helper -s)\""], [0, "o", "..."]]},
  "te-s3-4-1": {"label": "3.4節 which brew", "panes": ["ターミナル"], "steps": [[0, "$", "which brew"], [0, "w", 250], [0, "n", "brew がどこにあるか（第1章10.2節）"], [0, "o", "/opt/homebrew/bin/brew"], [0, "$", "brew --version"], [0, "w", 250], [0, "o", "Homebrew 4.x.x"], [0, "$", "brew doctor"], [0, "w", 250], [0, "n", "問題が無いか診断する"], [0, "o", "Your system is ready to brew."]]},
  "te-s4-2-1": {"label": "4.2節 brew info tree", "panes": ["ターミナル"], "steps": [[0, "$", "brew info tree"], [0, "w", 250], [0, "n", "説明、バージョン、入っているか"], [0, "$", "brew install tree"], [0, "w", 250], [0, "n", "formula を入れる"], [0, "$", "cd ~/dev/ch02 && tree samples"], [0, "w", 250], [0, "n", "使ってみる"], [0, "o", "samples"], [0, "o", "├── Brewfile.sample"], [0, "o", "├── README.md"], [0, "o", "..."], [0, "$", "brew list | wc -l"], [0, "w", 250], [0, "n", "入っているもの（依存で入ったものも含む）の数（第1章6.2節）"], [0, "o", "      45"], [0, "$", "brew leaves | wc -l"], [0, "w", 250], [0, "n", "自分で入れたもの（ほかから使われていないもの）の数"], [0, "o", "       8"]]},
  "te-s4-2-2": {"label": "4.2節 brew deps --tree git", "panes": ["ターミナル"], "steps": [[0, "$", "brew deps --tree git"], [0, "w", 250], [0, "o", "git"], [0, "o", "├── gettext"], [0, "o", "│   └── libunistring"], [0, "o", "└── pcre2"]]},
  "te-s4-3-1": {"label": "4.3節 ls -l /opt/homebrew/bin/tree", "panes": ["ターミナル"], "steps": [[0, "$", "ls -l /opt/homebrew/bin/tree"], [0, "w", 250], [0, "o", "lrwxr-xr-x  1 alice  admin  30 11  4 10:00 /opt/homebrew/bin/tree -> ../Cellar/tree/2.2.1/bin/tree"], [0, "$", "readlink /opt/homebrew/bin/tree"], [0, "w", 250], [0, "n", "リンクが指している先だけを表示する"], [0, "o", "../Cellar/tree/2.2.1/bin/tree"]]},
  "te-s4-3-2": {"label": "4.3節 cd ~/dev/ch02", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch02"], [0, "w", 250], [0, "$", "echo \"版1\" > real.txt"], [0, "w", 250], [0, "$", "ln -s ~/dev/ch02/real.txt link.txt"], [0, "w", 250], [0, "n", "実体はホームから始まるパスで書く"], [0, "$", "ls -l link.txt"], [0, "w", 250], [0, "o", "lrwxr-xr-x  1 alice  staff  31 11  7 10:00 link.txt -> /Users/alice/dev/ch02/real.txt"], [0, "$", "cat link.txt"], [0, "w", 250], [0, "n", "リンクを読むと、実体の中身が出る"], [0, "o", "版1"], [0, "$", "echo \"版2\" > real.txt"], [0, "w", 250], [0, "n", "実体を書き換える"], [0, "$", "cat link.txt"], [0, "w", 250], [0, "o", "版2"], [0, "$", "rm link.txt"], [0, "w", 250], [0, "n", "リンクを消しても、実体は残る"], [0, "$", "cat real.txt"], [0, "w", 250], [0, "o", "版2"]]},
  "te-s4-4-1": {"label": "4.4節 which -a git", "panes": ["ターミナル"], "steps": [[0, "$", "which -a git"], [0, "w", 250], [0, "n", "-a: PATH の中で見つかる git をすべて（第1章10.2節）"], [0, "h", "/opt/homebrew/bin/git     #"], [0, "n", "1つ目が使われる"], [0, "o", "/usr/bin/git"]]},
  "te-s4-5-1": {"label": "4.5節 cd ~/dev/ch02", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch02"], [0, "w", 250], [0, "$", "brew bundle dump --file=Brewfile --describe"], [0, "w", 250], [0, "n", "今入っているものから Brewfile を作る"], [0, "$", "cat Brewfile"], [0, "w", 250], [0, "o", "# Simple, fast and user-friendly alternative to find"], [0, "o", "brew \"fd\""], [0, "o", "..."], [0, "$", "brew bundle check --file=Brewfile"], [0, "w", 250], [0, "n", "Brewfile のものが、すべて入っているか"], [0, "o", "The Brewfile's dependencies are satisfied."]]},
  "te-s6-1-1": {"label": "6.1節 brew install mise", "panes": ["ターミナル"], "steps": [[0, "$", "brew install mise"], [0, "w", 250], [0, "$", "mise --version"], [0, "w", 250], [0, "o", "2026.x.x macos-arm64"], [0, "$", "echo 'eval \"$(mise activate zsh)\"' >> ~/.zshrc"], [0, "w", 250], [0, "n", "~/.zshrc の最後に1行足す"], [0, "$", "source ~/.zshrc"], [0, "w", 250], [0, "n", "今のシェルで読み直す（第1章11.2節）"]]},
  "te-s6-2-1": {"label": "6.2節 mise use --global node@lts", "panes": ["ターミナル"], "steps": [[0, "$", "mise use --global node@lts"], [0, "w", 250], [0, "n", "最新の LTS を入れ、どこでもそれを使うようにする"], [0, "$", "node -v"], [0, "w", 250], [0, "n", "-v: バージョンを表示する"], [0, "o", "v24.x.x"], [0, "$", "which node"], [0, "w", 250], [0, "o", "/Users/alice/.local/share/mise/installs/node/24.x.x/bin/node"], [0, "$", "cat ~/.config/mise/config.toml"], [0, "w", 250], [0, "o", "[tools]"], [0, "o", "node = \"lts\""]]},
  "te-s6-3-1": {"label": "6.3節 mkdir -p ~/dev/ch02/my-app && cd ~/dev/ch02/my-app", "panes": ["ターミナル"], "steps": [[0, "$", "mkdir -p ~/dev/ch02/my-app && cd ~/dev/ch02/my-app"], [0, "w", 250], [0, "$", "mise use node@22"], [0, "w", 250], [0, "n", "このフォルダでは Node.js 22 を使う"], [0, "$", "ls"], [0, "w", 250], [0, "o", "mise.toml"], [0, "$", "cat mise.toml"], [0, "w", 250], [0, "o", "[tools]"], [0, "o", "node = \"22\""], [0, "$", "node -v"], [0, "w", 250], [0, "o", "v22.x.x"], [0, "$", "cd .. && node -v"], [0, "w", 250], [0, "n", "フォルダを出ると、全体の既定（6.2節）に戻る"], [0, "o", "v24.x.x"]]},
  "te-s6-4-1": {"label": "6.4節 cd ~/dev/ch02/my-app", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch02/my-app"], [0, "w", 250], [0, "$", "echo $PATH | tr ':' '\\n' | head -n 1"], [0, "w", 250], [0, "n", "PATH の先頭（第1章10.2節）"], [0, "o", "/Users/alice/.local/share/mise/installs/node/22.x.x/bin"], [0, "$", "cd ~/dev/ch02"], [0, "w", 250], [0, "$", "echo $PATH | tr ':' '\\n' | head -n 1"], [0, "w", 250], [0, "o", "/Users/alice/.local/share/mise/installs/node/24.x.x/bin"]]},
  "te-s6-4-2": {"label": "6.4節 cd ~/dev/ch02/my-app", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch02/my-app"], [0, "w", 250], [0, "$", "zsh -c 'cd .. && node -v'"], [0, "w", 250], [0, "n", "フックが無いので、cd しても切り替わらない"], [0, "o", "v22.x.x"], [0, "$", "zsh -ic 'cd .. && node -v'"], [0, "w", 250], [0, "n", ".zshrc の mise のフックが cd で働く"], [0, "o", "v24.x.x"]]},
  "te-s6-6-1": {"label": "6.6節 npm -v", "panes": ["ターミナル"], "steps": [[0, "$", "npm -v"], [0, "w", 250], [0, "o", "11.x.x"], [0, "$", "which npm"], [0, "w", 250], [0, "o", "/Users/alice/.local/share/mise/installs/node/24.x.x/bin/npm"]]},
  "te-s7-1-1": {"label": "7.1節 node -p \"process.version\"", "panes": ["ターミナル"], "steps": [[0, "$", "node -p \"process.version\""], [0, "w", 250], [0, "o", "v24.11.0"], [0, "$", "node -p \"process.arch\""], [0, "w", 250], [0, "n", "Node.js が動いている CPU の種類"], [0, "o", "arm64"], [0, "$", "node -p \"process.release.lts\""], [0, "w", 250], [0, "n", "LTS ならコードネーム"], [0, "o", "Krypton"], [0, "$", "node -p \"1 + 2 * 3\""], [0, "w", 250], [0, "n", "ふつうの式も計算できる"], [0, "o", "7"]]},
  "te-s7-2-1": {"label": "7.2節 node", "panes": ["ターミナル"], "steps": [[0, "$", "node"], [0, "w", 250], [0, ">", "1 + 2"], [0, "o", "3"], [0, ">", "process.platform"], [0, "o", "'darwin'"], [0, ">", ".exit                      # 終わる（Ctrl + D でもよい）"]]},
  "te-s7-2-2": {"label": "7.2節 node -e \"console.log('こんにちは、' + process.env.USER)\"", "panes": ["ターミナル"], "steps": [[0, "$", "node -e \"console.log('こんにちは、' + process.env.USER)\""], [0, "w", 250], [0, "o", "こんにちは、alice"]]},
  "te-s7-2-3": {"label": "7.2節 cd ~/dev/ch02", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch02"], [0, "w", 250], [0, "$", "cat > hello.mjs <<'EOF'"], [0, "w", 250], [0, "o", "const name = process.env.USER;"], [0, "o", "console.log(`こんにちは、${name} さん`);"], [0, "o", "console.log(`Node.js ${process.version}（${process.arch}）で動いています`);"], [0, "o", "EOF"], [0, "$", "node hello.mjs"], [0, "w", 250], [0, "o", "こんにちは、alice さん"], [0, "o", "Node.js v24.11.0（arm64）で動いています"], [0, "$", "USER=ねこ node hello.mjs"], [0, "w", 250], [0, "n", "環境変数を変えて渡す（第1章10.1節）"], [0, "o", "こんにちは、ねこ さん"], [0, "o", "Node.js v24.11.0（arm64）で動いています"], [0, "$", "cd my-app && node ../hello.mjs"], [0, "w", 250], [0, "n", "6.3節のフォルダでは 22 で動く"], [0, "o", "こんにちは、alice さん"], [0, "o", "Node.js v22.x.x（arm64）で動いています"], [0, "$", "cd .."], [0, "w", 250]]},
  "ex-ex1-1": {"label": "問題1 bash my-mac.sh", "panes": ["ターミナル"], "steps": [[0, "$", "bash my-mac.sh"], [0, "w", 250], [0, "o", "CPU: arm64"], [0, "o", "Rosetta: 0"], [0, "o", "brew: /opt/homebrew/bin/brew"], [0, "o", "CLT: /Library/Developer/CommandLineTools"], [0, "o", "node: v24.11.0"]]},
  "ex-ex5-1": {"label": "問題5 node me.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node me.mjs"], [0, "w", 250], [0, "o", "OS: darwin / CPU: arm64"], [0, "o", "Node.js: v24.11.0"], [0, "o", "LTS: Krypton"], [0, "$", "cd my-app && node ../me.mjs"], [0, "w", 250], [0, "n", "本文6.3節の、Node.js 22 のフォルダ"], [0, "o", "OS: darwin / CPU: arm64"], [0, "o", "Node.js: v22.x.x"], [0, "o", "LTS: Jod"]]},
  "ex-ex7-1": {"label": "問題7 echo $PATH | tr ':' '\\n'", "panes": ["ターミナル"], "steps": [[0, "$", "echo $PATH | tr ':' '\\n'"], [0, "w", 250], [0, "o", "/opt/homebrew/bin"], [0, "o", "/Users/alice/.local/share/mise/installs/node/24.11.0/bin"], [0, "o", "/usr/local/bin"], [0, "o", "/usr/bin"], [0, "o", "/bin"], [0, "$", "which -a node"], [0, "w", 250], [0, "o", "/opt/homebrew/bin/node"], [0, "o", "/Users/alice/.local/share/mise/installs/node/24.11.0/bin/node"], [0, "o", "/usr/local/bin/node"]]},
  "ex-ex9-1": {"label": "問題9 cat > ~/dev/ch02/share-app/mise.toml <<'EOF'", "panes": ["ターミナル"], "steps": [[0, "$", "cat > ~/dev/ch02/share-app/mise.toml <<'EOF'"], [0, "w", 250], [0, "o", "[tools]"], [0, "o", "node = \"?\""], [0, "o", ""], [0, "o", "[env]"], [0, "o", "PORT = \"?\""], [0, "o", "EOF"]]},
  "ex-ex10-1": {"label": "問題10 bash env-check.sh", "panes": ["ターミナル"], "steps": [[0, "$", "bash env-check.sh"], [0, "w", 250], [0, "o", "[OK] CPU が arm64"], [0, "o", "[OK] Rosetta で動いていない"], [0, "o", "[OK] brew が /opt/homebrew/bin/brew にある"], [0, "o", "[OK] mise がある"], [0, "o", "[OK] node が mise で入れたもの"], [0, "o", "[OK] node が LTS（Krypton）"], [0, "o", "すべて OK です"], [0, "$", "echo $?"], [0, "w", 250], [0, "o", "0"]]},
  "so-intro-1": {"label": "echo \"入っているもの: $(brew list | wc -l | tr -d ' ') / 自分で入れたもの: $(brew leaves | wc -l | tr -d ' ')\"", "panes": ["ターミナル"], "steps": [[0, "$", "echo \"入っているもの: $(brew list | wc -l | tr -d ' ') / 自分で入れたもの: $(brew leaves | wc -l | tr -d ' ')\""], [0, "w", 250], [0, "o", "入っているもの: 45 / 自分で入れたもの: 8"]]},
  "so-intro-2": {"label": "brew deps --tree git", "panes": ["ターミナル"], "steps": [[0, "$", "brew deps --tree git"], [0, "w", 250], [0, "o", "git"], [0, "o", "├── gettext"], [0, "o", "│   └── libunistring"], [0, "o", "└── pcre2"], [0, "$", "brew uses --installed gettext"], [0, "w", 250], [0, "o", "git"]]},
  "so-intro-3": {"label": "mkdir -p ~/dev/ch02/versions", "panes": ["ターミナル"], "steps": [[0, "$", "mkdir -p ~/dev/ch02/versions"], [0, "w", 250], [0, "$", "echo \"版1\" > ~/dev/ch02/versions/v1.txt"], [0, "w", 250], [0, "n", "1."], [0, "$", "echo \"版2\" > ~/dev/ch02/versions/v2.txt"], [0, "w", 250], [0, "$", "cd ~/dev/ch02"], [0, "w", 250], [0, "$", "ln -s ~/dev/ch02/versions/v1.txt current.txt"], [0, "w", 250], [0, "n", "2. 実体、リンクの順"], [0, "$", "cat current.txt"], [0, "w", 250], [0, "o", "版1"], [0, "$", "readlink current.txt"], [0, "w", 250], [0, "o", "/Users/alice/dev/ch02/versions/v1.txt"], [0, "$", "rm current.txt"], [0, "w", 250], [0, "n", "3. リンクだけを消す（実体は残る）"], [0, "$", "ln -s ~/dev/ch02/versions/v2.txt current.txt"], [0, "w", 250], [0, "$", "cat current.txt"], [0, "w", 250], [0, "o", "版2"], [0, "$", "ls versions"], [0, "w", 250], [0, "o", "v1.txt\tv2.txt"]]},
  "so-intro-4": {"label": "ls -l /opt/homebrew/bin/mise", "panes": ["ターミナル"], "steps": [[0, "$", "ls -l /opt/homebrew/bin/mise"], [0, "w", 250], [0, "o", "lrwxr-xr-x  1 alice  admin  32 11  4 10:00 /opt/homebrew/bin/mise -> ../Cellar/mise/2026.x.x/bin/mise"], [0, "$", "readlink /opt/homebrew/bin/mise"], [0, "w", 250], [0, "o", "../Cellar/mise/2026.x.x/bin/mise"]]},
  "so-intro-5": {"label": "SHOW_PATH=1 node me.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "SHOW_PATH=1 node me.mjs"], [0, "w", 250], [0, "o", "OS: darwin / CPU: arm64"], [0, "o", "Node.js: v24.11.0"], [0, "o", "LTS: Krypton"], [0, "o", "場所: /Users/alice/.local/share/mise/installs/node/24.11.0/bin/node"]]},
  "so-intro-6": {"label": "mkdir -p ~/dev/ch02/mise-practice/old-app/src/deep && cd ~/dev/ch02/mise-practice/old-app/src/deep", "panes": ["ターミナル"], "steps": [[0, "$", "mkdir -p ~/dev/ch02/mise-practice/old-app/src/deep && cd ~/dev/ch02/mise-practice/old-app/src/deep"], [0, "w", 250], [0, "$", "node -v"], [0, "w", 250], [0, "o", "v22.x.x"]]},
  "so-intro-7": {"label": "brew bundle check --file=Brewfile", "panes": ["ターミナル"], "steps": [[0, "$", "brew bundle check --file=Brewfile"], [0, "w", 250], [0, "o", "The Brewfile's dependencies are satisfied."]]},
  "so-intro-8": {"label": "mkdir -p ~/dev/ch02/share-app", "panes": ["ターミナル"], "steps": [[0, "$", "mkdir -p ~/dev/ch02/share-app"], [0, "w", 250], [0, "$", "cat > ~/dev/ch02/share-app/mise.toml <<'EOF'"], [0, "w", 250], [0, "o", "[tools]"], [0, "o", "node = \"22\""], [0, "o", ""], [0, "o", "[env]"], [0, "o", "PORT = \"4000\""], [0, "o", "EOF"]]},
  "so-intro-9": {"label": "cd ~/dev/ch02/share-app", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch02/share-app"], [0, "w", 250], [0, "o", "mise ERROR Config files in ~/dev/ch02/share-app/mise.toml are not trusted."], [0, "$", "mise trust"], [0, "w", 250], [0, "n", "中身を確かめてから、信頼する"], [0, "$", "mise install"], [0, "w", 250], [0, "n", "22 系がまだ無ければ入れる（問題6で入れていれば何もしない）"], [0, "$", "node -v"], [0, "w", 250], [0, "o", "v22.x.x"], [0, "$", "echo $PORT"], [0, "w", 250], [0, "o", "4000"]]},
  "so-intro-10": {"label": "node ../hello.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node ../hello.mjs"], [0, "w", 250], [0, "o", "こんにちは、alice さん"], [0, "o", "Node.js v22.x.x（arm64）で動いています"], [0, "$", "cd .. && echo \"PORT=[$PORT]\""], [0, "w", 250], [0, "o", "PORT=[]"]]},
  "so-intro-11": {"label": "bash env-check.sh", "panes": ["ターミナル"], "steps": [[0, "$", "bash env-check.sh"], [0, "w", 250], [0, "o", "[OK] CPU が arm64"], [0, "o", "[OK] Rosetta で動いていない"], [0, "o", "[OK] brew が /opt/homebrew/bin/brew にある"], [0, "o", "[OK] mise がある"], [0, "o", "[OK] node が mise で入れたもの"], [0, "o", "[OK] node が LTS（Krypton）"], [0, "o", "すべて OK です"], [0, "$", "echo $?"], [0, "w", 250], [0, "o", "0"], [0, "$", "PATH=/usr/bin:/bin bash env-check.sh; echo $?"], [0, "w", 250], [0, "o", "[OK] CPU が arm64"], [0, "e", "[NG] Rosetta で動いているか、調べられません（結果: ）"], [0, "e", "[NG] brew が /opt/homebrew/bin/brew にありません（見つかった場所: ）"], [0, "e", "[NG] mise がありません（brew install mise）"], [0, "e", "[NG] node が mise で入れたものではありません（見つかった場所: ）"], [0, "e", "[NG] node が LTS ではないか、node がありません"], [0, "o", "NG があります"], [0, "o", "1"]]},
  "so-intro-12": {"label": "(cd ../new-app && mise exec -- node -v)", "panes": ["ターミナル"], "steps": [[0, "$", "(cd ../new-app && mise exec -- node -v)"], [0, "w", 250], [0, "o", "v24.x.x"], [0, "$", "pwd"], [0, "w", 250], [0, "n", "( ) の中で cd したので、元のフォルダのまま"], [0, "o", "/Users/alice/dev/ch02/mise-practice/old-app"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "pm", "term": "パッケージマネージャ", "en": "package manager", "match": ["パッケージマネージャ"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "ソフトウェアを、決まったコマンドで入れる・上げる・消す道具。Homebrew・mise・npm。"},
  {"id": "homebrew", "term": "Homebrew", "match": ["Homebrew"], "mark": false, "ref": "#s1-2", "refLabel": "1.2節", "short": "Mac にコマンドやアプリを入れるパッケージマネージャ。<code>brew install 名前</code>。"},
  {"id": "applesilicon", "term": "Apple Silicon", "match": ["Apple Silicon"], "ref": "#s2", "refLabel": "2節", "short": "Apple が作った M1〜 の CPU。<code>uname -m</code> が <code>arm64</code> になる。"},
  {"id": "rosetta", "term": "Rosetta", "en": "Rosetta 2", "match": ["Rosetta"], "ref": "#s2-2", "refLabel": "2.2節", "short": "Intel 用のアプリを、Apple Silicon で動くように変換して動かす macOS の仕組み。"},
  {"id": "clt", "term": "Xcode Command Line Tools", "match": ["Command Line Tools"], "ref": "#s3-1", "refLabel": "3.1節", "short": "git や、プログラムを組み立てる道具（コンパイラ）をまとめた Apple の部品。Homebrew が使う。"},
  {"id": "formula", "term": "formula", "match": ["formula"], "ref": "#s4-1", "refLabel": "4.1節", "short": "Homebrew の、ターミナルで使うコマンドのパッケージ。"},
  {"id": "cask", "term": "cask", "match": ["cask"], "ref": "#s4-1", "refLabel": "4.1節", "short": "Homebrew の、画面のあるアプリ（GUI アプリ）のパッケージ。<code>brew install --cask</code>。"},
  {"id": "cellar", "term": "Cellar", "match": ["Cellar"], "ref": "#s4-1", "refLabel": "4.1節", "short": "Homebrew が formula の実体を版ごとに入れる場所（<code>/opt/homebrew/Cellar</code>）。"},
  {"id": "symlink", "term": "シンボリックリンク", "en": "symbolic link", "match": ["シンボリックリンク"], "ref": "#s4-3", "refLabel": "4.3節", "short": "別のファイルの場所を指す小さなファイル。読むと指す先の中身が出る。<code>ln -s 実体 リンク</code>。"},
  {"id": "brewfile", "term": "Brewfile", "match": ["Brewfile"], "ref": "#s4-5", "refLabel": "4.5節", "short": "入れたパッケージの一覧を書いたファイル。<code>brew bundle</code> で、一覧のものをまとめて入れられる。"},
  {"id": "lts", "term": "LTS", "en": "Long Term Support", "match": ["LTS"], "ref": "#s5-2", "refLabel": "5.2節", "short": "長い期間、修正が出続ける Node.js の版。本番で使うのに向く。"},
  {"id": "eol", "term": "EOL", "en": "End-of-Life", "match": ["EOL"], "ref": "#s5-2", "refLabel": "5.2節", "short": "サポートが終わった版。セキュリティの修正も出ないので使わない。"},
  {"id": "semver", "term": "セマンティックバージョニング", "en": "semantic versioning", "match": ["セマンティックバージョニング"], "ref": "#s5-3", "refLabel": "5.3節", "short": "<code>メジャー.マイナー.パッチ</code> の番号の付け方。どこが上がったかで、変更の大きさが分かる。"},
  {"id": "mise", "term": "mise", "match": ["mise"], "mark": false, "ref": "#s6", "refLabel": "6節", "short": "Node.js などの道具の版を、フォルダごとに切り替える道具。<code>mise.toml</code> を読む。"},
  {"id": "toml", "term": "TOML", "match": ["TOML"], "ref": "#s6-2", "refLabel": "6.2節", "short": "設定ファイルの書き方の1つ。<code>[見出し]</code> と <code>名前 = \"値\"</code> の行で書く。"},
  {"id": "hook", "term": "フック", "en": "hook", "match": ["フック"], "ref": "#s6-4", "refLabel": "6.4節", "short": "決まった時（プロンプトを出す前・<code>cd</code> した後など）に呼ばれるよう登録しておく処理。"},
  {"id": "npm", "term": "npm", "match": ["npm"], "ref": "#s6-6", "refLabel": "6.6節", "short": "Node.js のライブラリを入れる道具。Node.js と一緒に入る。"},
  {"id": "npx", "term": "npx", "match": ["npx"], "ref": "#s6-6", "refLabel": "6.6節", "short": "npm のパッケージのコマンドを、入れずに（または入れてあるものを）その場で動かす道具。"}
];

Course.init({ key: 'ch02', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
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
})();
