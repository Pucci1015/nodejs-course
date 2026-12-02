/* 第3章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch03/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-intro-1": {"label": "mkdir -p ~/dev/ch03 && cd ~/dev/ch03", "panes": ["ターミナル"], "steps": [[0, "$", "mkdir -p ~/dev/ch03 && cd ~/dev/ch03"], [0, "w", 250], [0, "$", "cp -R （ここに Finder から samples と exercises のフォルダをドラッグ） ."], [0, "w", 250], [0, "$", "ls"], [0, "w", 250], [0, "o", "exercises\tsamples"]]},
  "te-s1-1-1": {"label": "1.1節 git --version", "panes": ["ターミナル"], "steps": [[0, "$", "git --version"], [0, "w", 250], [0, "n", "--version: バージョンを表示する"], [0, "o", "git version 2.51.0"], [0, "$", "which -a git"], [0, "w", 250], [0, "n", "/opt/homebrew/bin/git が先なら Homebrew の版が使われる（第2章4.4節）"], [0, "o", "/opt/homebrew/bin/git"], [0, "o", "/usr/bin/git"]]},
  "te-s2-1-1": {"label": "2.1節 git config --global user.name \"Alice Example\"", "panes": ["ターミナル"], "steps": [[0, "$", "git config --global user.name \"Alice Example\""], [0, "w", 250], [0, "n", "コミットに記録される名前"], [0, "$", "git config --global user.email \"あなたのGitHubのnoreplyアドレス\""], [0, "w", 250], [0, "n", "コミットに記録されるメール"], [0, "$", "git config --global init.defaultBranch main"], [0, "w", 250], [0, "n", "最初のブランチの名前を main にする（7節）"], [0, "$", "git config --global core.editor \"code --wait\""], [0, "w", 250], [0, "n", "メッセージを書くエディタを VS Code に（第4章）"], [0, "$", "git config --global pull.ff only"], [0, "w", 250], [0, "n", "pull で、知らないうちにマージのコミットを作らない（10.3節）"], [0, "$", "git config --global core.quotepath false"], [0, "w", 250], [0, "n", "日本語のファイル名を \"\\346\\227\\245...\" でなくそのまま表示"], [0, "$", "git config user.name"], [0, "w", 250], [0, "n", "1つの値を表示する"], [0, "o", "Alice Example"], [0, "$", "git config --list --show-origin | grep user"], [0, "w", 250], [0, "n", "すべての設定と、どのファイルに書かれているか"], [0, "o", "file:/Users/alice/.gitconfig    user.name=Alice Example"], [0, "o", "file:/Users/alice/.gitconfig    user.email=..."], [0, "$", "cat ~/.gitconfig"], [0, "w", 250], [0, "o", "[user]"], [0, "o", "\tname = Alice Example"], [0, "o", "\temail = ..."]]},
  "te-s4-1-1": {"label": "4.1節 mkdir -p ~/dev/ch03/hello-git && cd ~/dev/ch03/hello-git", "panes": ["ターミナル"], "steps": [[0, "$", "mkdir -p ~/dev/ch03/hello-git && cd ~/dev/ch03/hello-git"], [0, "w", 250], [0, "$", "git init"], [0, "w", 250], [0, "n", "今いるフォルダに .git を作り、リポジトリにする"], [0, "o", "Initialized empty Git repository in /Users/alice/dev/ch03/hello-git/.git/"], [0, "$", "ls -a"], [0, "w", 250], [0, "n", "-a: 隠しファイルも表示（第1章3.2節）"], [0, "o", ".\t..\t.git"]]},
  "te-s4-2-1": {"label": "4.2節 echo \"# hello\" > README.md", "panes": ["ターミナル"], "steps": [[0, "$", "echo \"# hello\" > README.md"], [0, "w", 250], [0, "n", "ファイルを作る（第1章5.2節）"], [0, "$", "git status"], [0, "w", 250], [0, "o", "On branch main"], [0, "o", ""], [0, "o", "No commits yet"], [0, "o", ""], [0, "o", "Untracked files:"], [0, "o", "  (use \"git add <file>...\" to include in what will be committed)"], [0, "o", "\tREADME.md"], [0, "o", ""], [0, "o", "nothing added to commit but untracked files present (use \"git add\" to track)"]]},
  "te-s4-3-1": {"label": "4.3節 git add README.md", "panes": ["ターミナル"], "steps": [[0, "$", "git add README.md"], [0, "w", 250], [0, "n", "README.md をステージに入れる"], [0, "$", "git status"], [0, "w", 250], [0, "o", "On branch main"], [0, "o", ""], [0, "o", "No commits yet"], [0, "o", ""], [0, "o", "Changes to be committed:"], [0, "o", "  (use \"git rm --cached <file>...\" to unstage)"], [0, "o", "\tnew file:   README.md"], [0, "$", "git commit -m \"README を追加\""], [0, "w", 250], [0, "n", "-m: コミットのメッセージを、その場で書く（message）"], [0, "o", "[main (root-commit) 4d9285f] README を追加"], [0, "o", " 1 file changed, 1 insertion(+)"], [0, "o", " create mode 100644 README.md"]]},
  "te-s4-4-1": {"label": "4.4節 echo \"練習用のリポジトリです\" >> README.md", "panes": ["ターミナル"], "steps": [[0, "$", "echo \"練習用のリポジトリです\" >> README.md"], [0, "w", 250], [0, "n", "最後に1行足す"], [0, "$", "git status --short"], [0, "w", 250], [0, "n", "--short: 1ファイル1行の短い表示"], [0, "o", " M README.md"], [0, "$", "git diff"], [0, "w", 250], [0, "n", "まだ add していない変更"], [0, "o", "diff --git a/README.md b/README.md"], [0, "o", "index 8954bb9..dcb6241 100644"], [0, "o", "--- a/README.md"], [0, "o", "+++ b/README.md"], [0, "o", "@@ -1 +1,2 @@"], [0, "o", " # hello"], [0, "o", "+練習用のリポジトリです"], [0, "$", "git add README.md"], [0, "w", 250], [0, "$", "git diff"], [0, "w", 250], [0, "n", "add した後は、何も出ない"], [0, "$", "git diff --staged"], [0, "w", 250], [0, "n", "add した変更（次のコミットに入る変更）"], [0, "o", "..."], [0, "o", "+練習用のリポジトリです"]]},
  "te-s4-5-1": {"label": "4.5節 git commit -m \"説明を追加\"", "panes": ["ターミナル"], "steps": [[0, "$", "git commit -m \"説明を追加\""], [0, "w", 250], [0, "$", "git log"], [0, "w", 250], [0, "n", "新しい順に、すべてのコミットを詳しく表示（q で終わる）"], [0, "o", "commit 19f366bfb81ddc8c2fcb195314a12b1c99cfd3c1"], [0, "o", "Author: Alice Example <alice@example.com>"], [0, "o", "Date:   Sat Nov 7 15:15:28 2026 +0900"], [0, "o", ""], [0, "o", "    説明を追加"], [0, "o", ""], [0, "o", "commit 4d9285f61cb688befeff7726cfab4a698d64a7ab"], [0, "o", "..."], [0, "$", "git log --oneline"], [0, "w", 250], [0, "n", "1つのコミットを1行で"], [0, "o", "19f366b 説明を追加"], [0, "o", "4d9285f README を追加"], [0, "$", "git log -n 1 -p"], [0, "w", 250], [0, "n", "いちばん新しい1つと、その差分"]]},
  "te-s5-1-1": {"label": "5.1節 cd ~/dev/ch03", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch03"], [0, "w", 250], [0, "$", "bash samples/make-sample-repo.sh"], [0, "w", 250], [0, "n", "~/dev/ch03/git-sample を作る"], [0, "$", "cd git-sample"], [0, "w", 250], [0, "$", "git cat-file -t HEAD"], [0, "w", 250], [0, "n", "HEAD（今いるコミット。5.2節）の種類"], [0, "o", "commit"], [0, "$", "git cat-file -p HEAD"], [0, "w", 250], [0, "n", "HEAD の中身"], [0, "o", "tree 32fdb513c2182a0859eb24e110aed83af8eceda1"], [0, "o", "parent 0946517d25edb0c2f09f7b676a983d95adfe998e"], [0, "o", "author Sample Author <sample@example.com> 1793494980 +0900"], [0, "o", "committer Sample Author <sample@example.com> 1793494980 +0900"], [0, "o", ""], [0, "o", "使い方を追記し、hello.js を追加"], [0, "$", "git cat-file -p 32fdb51"], [0, "w", 250], [0, "n", "上の tree の中身（ハッシュは最初の数文字で指定できる）"], [0, "o", "100644 blob 6d86216eef055f3d37a175d22c7ec1a0e971ed95\tREADME.md"], [0, "o", "040000 tree e453543522c469981c2ae4c4ead9047ad20d3820\tsrc"], [0, "$", "git cat-file -p 6d86216"], [0, "w", 250], [0, "n", "blob の中身 = README.md の中身"]]},
  "te-s5-2-1": {"label": "5.2節 cd ~/dev/ch03/hello-git", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch03/hello-git"], [0, "w", 250], [0, "$", "cat .git/HEAD"], [0, "w", 250], [0, "o", "ref: refs/heads/main"], [0, "$", "cat .git/refs/heads/main"], [0, "w", 250], [0, "o", "19f366bfb81ddc8c2fcb195314a12b1c99cfd3c1"], [0, "$", "git log --oneline -n 1"], [0, "w", 250], [0, "o", "19f366b 説明を追加"]]},
  "te-s6-1-1": {"label": "6.1節 cd ~/dev/ch03/hello-git", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch03/hello-git"], [0, "w", 250], [0, "$", "echo \"まちがい\" >> README.md"], [0, "w", 250], [0, "$", "git restore README.md"], [0, "w", 250], [0, "n", "作業ツリーの変更を捨てる"], [0, "$", "git status --short"], [0, "w", 250], [0, "n", "何も出ない＝きれいな状態"], [0, "$", "echo \"メモ\" > memo.txt"], [0, "w", 250], [0, "$", "git add memo.txt"], [0, "w", 250], [0, "$", "git restore --staged memo.txt"], [0, "w", 250], [0, "n", "ステージから外す（ファイルは残る）"], [0, "$", "git status --short"], [0, "w", 250], [0, "o", "?? memo.txt"], [0, "$", "git add memo.txt && git commit -m \"メモをついか\""], [0, "w", 250], [0, "$", "git commit --amend -m \"メモを追加\""], [0, "w", 250], [0, "n", "直前のコミットのメッセージを直す"], [0, "$", "git log --oneline -n 2"], [0, "w", 250], [0, "o", "8c1e5a2 メモを追加                         # ID も変わる"], [0, "o", "19f366b 説明を追加"]]},
  "te-s6-2-1": {"label": "6.2節 git reset --hard HEAD~1", "panes": ["ターミナル"], "steps": [[0, "$", "git reset --hard HEAD~1"], [0, "w", 250], [0, "n", "わざと「メモを追加」を消す"], [0, "o", "HEAD is now at 19f366b 説明を追加"], [0, "$", "ls"], [0, "w", 250], [0, "o", "README.md                                # memo.txt も消えた"], [0, "$", "git reflog"], [0, "w", 250], [0, "o", "19f366b HEAD@{0}: reset: moving to HEAD~1"], [0, "o", "8c1e5a2 HEAD@{1}: commit (amend): メモを追加"], [0, "o", "..."], [0, "$", "git reset --hard 8c1e5a2"], [0, "w", 250], [0, "n", "消したコミットに戻る（HEAD@{1} と書いてもよい）"], [0, "$", "ls"], [0, "w", 250], [0, "o", "README.md\tmemo.txt"]]},
  "te-s7-1-1": {"label": "7.1節 cd ~/dev/ch03/hello-git", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch03/hello-git"], [0, "w", 250], [0, "$", "git switch -c feature/greeting"], [0, "w", 250], [0, "n", "ブランチを作って切り替える（-c: create）"], [0, "o", "Switched to a new branch 'feature/greeting'"], [0, "$", "echo \"console.log('こんにちは');\" > hello.js"], [0, "w", 250], [0, "$", "git add hello.js && git commit -m \"あいさつのプログラムを追加\""], [0, "w", 250], [0, "$", "git branch"], [0, "w", 250], [0, "n", "ブランチの一覧（* が今いるブランチ）"], [0, "o", "* feature/greeting"], [0, "o", "  main"], [0, "$", "git switch main"], [0, "w", 250], [0, "n", "main に戻る"], [0, "$", "ls"], [0, "w", 250], [0, "n", "hello.js は無い（main にはまだ無いコミットだから）"], [0, "o", "README.md\tmemo.txt"], [0, "$", "git log --oneline --graph --all"], [0, "w", 250], [0, "n", "すべてのブランチの履歴"], [0, "o", "* 5b0c7d1 (feature/greeting) あいさつのプログラムを追加"], [0, "o", "* 8c1e5a2 (HEAD -> main) メモを追加"], [0, "o", "* 19f366b 説明を追加"], [0, "o", "* 4d9285f README を追加"]]},
  "te-s8-1-1": {"label": "8.1節 cd ~/dev/ch03/hello-git", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch03/hello-git"], [0, "w", 250], [0, "$", "git merge feature/greeting"], [0, "w", 250], [0, "n", "main は進んでいないので、早送り"], [0, "o", "Updating 8c1e5a2..5b0c7d1"], [0, "o", "Fast-forward"], [0, "o", " hello.js | 1 +"], [0, "o", " 1 file changed, 1 insertion(+)"], [0, "$", "git branch -d feature/greeting"], [0, "w", 250], [0, "n", "マージが終わったブランチを消す"], [0, "$", "git switch -c feature/bye"], [0, "w", 250], [0, "$", "echo \"console.log('さようなら');\" >> hello.js"], [0, "w", 250], [0, "$", "git commit -am \"お別れのあいさつを追加\""], [0, "w", 250], [0, "n", "-a: 追跡しているファイルの変更を add してからコミット"], [0, "$", "git switch main"], [0, "w", 250], [0, "$", "echo \"## 使い方\" >> README.md"], [0, "w", 250], [0, "$", "git commit -am \"使い方の見出しを追加\""], [0, "w", 250], [0, "n", "main も進めた"], [0, "$", "git merge --no-edit feature/bye"], [0, "w", 250], [0, "n", "両方進んでいるので、マージコミットになる"], [0, "o", "Merge made by the 'ort' strategy."], [0, "o", " hello.js | 1 +"], [0, "o", " 1 file changed, 1 insertion(+)"], [0, "$", "git log --oneline --graph"], [0, "w", 250], [0, "o", "*   e7f1a90 Merge branch 'feature/bye'"], [0, "o", "|\\"], [0, "o", "| * 3a6d2c4 お別れのあいさつを追加"], [0, "o", "* | 91b0e5f 使い方の見出しを追加"], [0, "o", "|/"], [0, "o", "* 5b0c7d1 あいさつのプログラムを追加"], [0, "o", "..."], [0, "$", "git branch -d feature/bye"], [0, "w", 250]]},
  "te-s8-2-1": {"label": "8.2節 git commit -am \"題名を変える\"", "panes": ["ターミナル"], "steps": [[0, "$", "git commit -am \"題名を変える\""], [0, "w", 250], [0, "n", "fix/title で1行目を「# hello git」にしてコミット"], [0, "$", "git switch main"], [0, "w", 250], [0, "n", "main に戻り、エディタで1行目を「# こんにちは」にして保存"], [0, "$", "git commit -am \"題名を日本語に\""], [0, "w", 250], [0, "$", "git merge fix/title"], [0, "w", 250], [0, "o", "Auto-merging README.md"], [0, "o", "CONFLICT (content): Merge conflict in README.md"], [0, "o", "Automatic merge failed; fix conflicts and then commit the result."], [0, "$", "git status"], [0, "w", 250], [0, "o", "..."], [0, "o", "Unmerged paths:"], [0, "o", "  (use \"git add <file>...\" to mark resolution)"], [0, "o", "\tboth modified:   README.md"], [0, "$", "head -n 5 README.md"], [0, "w", 250], [0, "o", "<<<<<<< HEAD"], [0, "o", "# こんにちは"], [0, "o", "======="], [0, "o", "# hello git"], [0, "o", ">>>>>>> fix/title"]]},
  "te-s10-1-1": {"label": "10.1節 cd ~/dev/ch03", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch03"], [0, "w", 250], [0, "$", "git init --bare shared.git"], [0, "w", 250], [0, "n", "--bare: 作業ツリーを持たない、共有専用のリポジトリ（GitHub の上もこの形）"], [0, "$", "cd hello-git"], [0, "w", 250], [0, "$", "git remote add origin ~/dev/ch03/shared.git"], [0, "w", 250], [0, "n", "リモートを origin という名前で登録する"], [0, "$", "git remote -v"], [0, "w", 250], [0, "n", "登録されているリモート（-v: URL も表示）"], [0, "o", "origin\t/Users/alice/dev/ch03/shared.git (fetch)"], [0, "o", "origin\t/Users/alice/dev/ch03/shared.git (push)"], [0, "$", "git push -u origin main"], [0, "w", 250], [0, "n", "自分のコミットをリモートに送る"], [0, "o", "To /Users/alice/dev/ch03/shared.git"], [0, "o", " * [new branch]      main -> main"], [0, "o", "branch 'main' set up to track 'origin/main'."], [0, "$", "cd ~/dev/ch03"], [0, "w", 250], [0, "$", "git clone shared.git hello-copy"], [0, "w", 250], [0, "n", "リモートの複製を、別のフォルダに作る（もう1人の人の手元のつもり）"], [0, "$", "cd hello-copy && git log --oneline -n 2"], [0, "w", 250]]},
  "te-s10-1-2": {"label": "10.1節 cd ~/dev/ch03/hello-copy", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch03/hello-copy"], [0, "w", 250], [0, "$", "echo \"コピーから足した行\" >> README.md && git commit -am \"コピーから追記\" && git push"], [0, "w", 250], [0, "$", "cd ~/dev/ch03/hello-git"], [0, "w", 250], [0, "$", "git fetch"], [0, "w", 250], [0, "$", "git status"], [0, "w", 250], [0, "o", "Your branch is behind 'origin/main' by 1 commit, and can be fast-forwarded."], [0, "$", "git log --oneline main..origin/main"], [0, "w", 250], [0, "n", "origin/main にあって、main に無いコミット"], [0, "$", "git pull"], [0, "w", 250]]},
  "te-s11-2-1": {"label": "11.2節 ls -la ~/.ssh", "panes": ["ターミナル"], "steps": [[0, "$", "ls -la ~/.ssh"], [0, "w", 250], [0, "n", "既に鍵があるか（id_ed25519 があれば作らなくてよい）"], [0, "$", "ssh-keygen -t ed25519 -C \"GitHubのメールアドレス\""], [0, "w", 250], [0, "h", "Enter file in which to save the key (/Users/alice/.ssh/id_ed25519):"], [0, "n", "そのまま Return"], [0, "h", "Enter passphrase (empty for no passphrase):"], [0, "n", "パスフレーズを打つ（おすすめ）"], [0, "h", "Enter same passphrase again:"], [0, "n", "もう一度"], [0, "$", "ls -l ~/.ssh"], [0, "w", 250], [0, "o", "-rw-------  1 alice  staff  411 11  7 10:00 id_ed25519"], [0, "o", "-rw-r--r--  1 alice  staff  103 11  7 10:00 id_ed25519.pub"]]},
  "te-s11-3-1": {"label": "11.3節 cat >> ~/.ssh/config <<'EOF'", "panes": ["ターミナル"], "steps": [[0, "$", "cat >> ~/.ssh/config <<'EOF'"], [0, "w", 250], [0, "o", "Host github.com"], [0, "o", "  AddKeysToAgent yes"], [0, "o", "  UseKeychain yes"], [0, "o", "  IdentityFile ~/.ssh/id_ed25519"], [0, "o", "EOF"], [0, "$", "ssh-add --apple-use-keychain ~/.ssh/id_ed25519"], [0, "w", 250], [0, "n", "一度パスフレーズを打てば、次からは聞かれない"]]},
  "te-s11-4-1": {"label": "11.4節 ssh -T git@github.com", "panes": ["ターミナル"], "steps": [[0, "$", "ssh -T git@github.com"], [0, "w", 250], [0, "o", "The authenticity of host 'github.com (...)' can't be established."], [0, "o", "ED25519 key fingerprint is SHA256:+DiY3wvvV6TuJJhbpZisF/zLDA0zPMSvHdkr4UvCOqU."], [0, "o", "Are you sure you want to continue connecting (yes/no/[fingerprint])?"]]},
  "te-s11-5-1": {"label": "11.5節 gh auth login", "panes": ["ターミナル"], "steps": [[0, "$", "gh auth login"], [0, "w", 250], [0, "n", "質問に答えてログインする（プロトコルは SSH を選ぶ）"], [0, "$", "gh repo create my-repo --private --source=. --push"], [0, "w", 250], [0, "o", "                                # 今のフォルダから、GitHub にリポジトリを作って push する"], [0, "o", "                                # --private: 非公開 / --source=.: このフォルダを使う / --push: すぐに push する"], [0, "$", "gh pr create"], [0, "w", 250], [0, "n", "プルリクエストを作る（質問に答える）"], [0, "$", "gh pr view --web"], [0, "w", 250], [0, "n", "プルリクエストを、ブラウザで開く"]]},
  "te-s13-2-1": {"label": "13.2節 cd ~/dev/ch03/hello-git", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch03/hello-git"], [0, "w", 250], [0, "$", "mkdir -p logs node_modules/x && touch logs/app.log debug.log node_modules/x/index.js .env"], [0, "w", 250], [0, "$", "git status --short"], [0, "w", 250], [0, "o", "?? .env"], [0, "o", "?? debug.log"], [0, "o", "?? logs/"], [0, "o", "?? node_modules/"], [0, "$", "cat > .gitignore <<'EOF'"], [0, "w", 250], [0, "o", "node_modules/"], [0, "o", ".env"], [0, "o", "*.log"], [0, "o", "EOF"], [0, "$", "git status --short"], [0, "w", 250], [0, "n", "無視したものは出なくなる"], [0, "o", "?? .gitignore"], [0, "$", "git check-ignore -v logs/app.log"], [0, "w", 250], [0, "n", "どのファイルの何行目のパターンで無視されたか（-v: verbose）"], [0, "o", ".gitignore:3:*.log\tlogs/app.log"], [0, "$", "git check-ignore -v hello.js"], [0, "w", 250], [0, "n", "無視されていなければ、何も出ない"], [0, "$", "git add .gitignore && git commit -m \".gitignore を追加\""], [0, "w", 250]]},
  "ex-ex-1": {"label": "cd ~/dev/ch03", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch03"], [0, "w", 250], [0, "$", "bash exercises/ex-undo-setup.sh"], [0, "w", 250], [0, "n", "作成先は ~/dev/ch03/git-undo"], [0, "$", "cd git-undo"], [0, "w", 250], [0, "$", "git log --oneline"], [0, "w", 250], [0, "o", "6624598 設定を追加"], [0, "o", "0922511 機能Aを追加"], [0, "o", "1121950 最初のコミット"], [0, "$", "git status --short"], [0, "w", 250], [0, "o", "A  notes.txt"], [0, "o", " M src/app.js"]]},
  "ex-ex-2": {"label": "cd ~/dev/ch03", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch03"], [0, "w", 250], [0, "$", "bash samples/make-remote-practice.sh"], [0, "w", 250], [0, "n", "作成先は ~/dev/ch03/git-remote-practice"], [0, "$", "cd git-remote-practice"], [0, "w", 250], [0, "$", "ls"], [0, "w", 250], [0, "o", "alice\tbob\torigin.git"]]},
  "sa-samples-1": {"label": "cd ~/dev/ch03", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch03"], [0, "w", 250], [0, "$", "bash samples/make-sample-repo.sh"], [0, "w", 250], [0, "$", "cd git-sample && git log --oneline"], [0, "w", 250], [0, "o", "4c2032f 使い方を追記し、hello.js を追加"], [0, "o", "0946517 app.js を追加"], [0, "o", "fc53296 README を追加"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "git", "term": "Git", "match": ["Git"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "ファイルの変更の履歴を記録する道具。手元だけで動く。"},
  {"id": "github", "term": "GitHub", "match": ["GitHub"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "Git のリポジトリを預かり、共有するための Web サービス。プルリクエストやレビューができる。"},
  {"id": "repo", "term": "リポジトリ", "en": "repository", "match": ["リポジトリ"], "ref": "#s1", "refLabel": "1節", "short": "履歴を記録している場所。フォルダの中の <code>.git</code> がその本体。"},
  {"id": "worktree", "term": "作業ツリー", "en": "working tree", "match": ["作業ツリー"], "ref": "#s3", "refLabel": "3節", "short": "Finder やエディタで見えている、ふつうのファイル。"},
  {"id": "stage", "term": "ステージ", "en": "staging area", "match": ["ステージ"], "ref": "#s3", "refLabel": "3節", "short": "次のコミットに入れるものを並べておく場所。インデックスとも呼ぶ。<code>git add</code> で入れる。"},
  {"id": "commit", "term": "コミット", "en": "commit", "match": ["コミット"], "ref": "#s3", "refLabel": "3節", "short": "ステージの中身を、その時点の記録として残したもの。ID（ハッシュ）で呼ぶ。"},
  {"id": "hash", "term": "ハッシュ", "en": "hash", "match": ["ハッシュ"], "ref": "#s5", "refLabel": "5節", "short": "中身から計算した、指紋のような英数字。中身が1文字でも違えば、まったく違う値になる。コミット ID はこれ。"},
  {"id": "head", "term": "HEAD", "match": ["HEAD"], "ref": "#s5-2", "refLabel": "5.2節", "short": "「今いる場所」の印。ふつうは今のブランチを指している。"},
  {"id": "branch", "term": "ブランチ", "en": "branch", "match": ["ブランチ"], "ref": "#s5-2", "refLabel": "5.2節", "short": "あるコミットを指す、名前の付いた印。コミットすると前へ進む。"},
  {"id": "reflog", "term": "reflog", "en": "reference log", "match": ["reflog"], "ref": "#s6-2", "refLabel": "6.2節", "short": "HEAD やブランチが、どこを指してきたかの記録。消したように見えるコミットも、ここから取り戻せる。"},
  {"id": "amend", "term": "--amend", "en": "amend", "match": ["--amend"], "ref": "#s6-1", "refLabel": "6.1節", "short": "直前のコミットを作り直す（中身やメッセージを直す）オプション。ID が変わる。"},
  {"id": "ff", "term": "fast-forward", "match": ["fast-forward"], "ref": "#s8", "refLabel": "8節", "short": "相手が自分の先にいるだけのとき、印を先へ動かすだけで済むマージ。"},
  {"id": "mergecommit", "term": "マージコミット", "en": "merge commit", "match": ["マージコミット"], "ref": "#s8", "refLabel": "8節", "short": "2つの親を持つコミット。両方のブランチが進んでいたときのマージで作られる。"},
  {"id": "conflict", "term": "コンフリクト", "en": "conflict", "match": ["コンフリクト"], "ref": "#s8-2", "refLabel": "8.2節", "short": "2つのブランチが同じ所を違うように変えていて、Git が自動でまとめられない状態。人が直す。"},
  {"id": "rebase", "term": "リベース", "en": "rebase", "match": ["リベース"], "ref": "#s9", "refLabel": "9節", "short": "今のブランチのコミットを、別のブランチの先に作り直して並べ直すこと。履歴が1本になるが ID が変わる。"},
  {"id": "remote", "term": "リモート", "en": "remote", "match": ["リモート"], "ref": "#s10-1", "refLabel": "10.1節", "short": "別の場所にある、同じプロジェクトのリポジトリ。<code>origin</code> が既定の名前。"},
  {"id": "origin", "term": "origin", "match": ["origin"], "ref": "#s10-1", "refLabel": "10.1節", "short": "<code>git clone</code> したときの元のリモートに付く名前。"},
  {"id": "push", "term": "push", "match": ["push"], "ref": "#s10-1", "refLabel": "10.1節", "short": "手元のコミットをリモートに送ること。"},
  {"id": "pull", "term": "pull", "match": ["pull"], "ref": "#s10-3", "refLabel": "10.3節", "short": "リモートのコミットを受け取り（fetch）、今のブランチに取り込むこと。"},
  {"id": "ssh", "term": "SSH", "en": "Secure Shell", "match": ["SSH"], "ref": "#s11", "refLabel": "11節", "short": "ほかのコンピュータに、暗号で守って接続する仕組み。GitHub への push に、鍵で接続するのに使う。"},
  {"id": "pubkey", "term": "公開鍵", "en": "public key", "match": ["公開鍵"], "ref": "#s11-1", "refLabel": "11.1節", "short": "人に渡してよい鍵。GitHub に登録する。対の秘密鍵で作った署名を確かめられる。"},
  {"id": "privkey", "term": "秘密鍵", "en": "private key", "match": ["秘密鍵"], "ref": "#s11-1", "refLabel": "11.1節", "short": "自分だけが持つ鍵。<code>~/.ssh/id_ed25519</code>。渡したり、コミットしたりしない。"},
  {"id": "agent", "term": "ssh-agent", "match": ["ssh-agent"], "ref": "#s11-3", "refLabel": "11.3節", "short": "パスフレーズを解いた鍵を覚えておき、接続のたびに打たなくて済むようにするプログラム。"},
  {"id": "gh", "term": "GitHub CLI", "match": ["GitHub CLI"], "ref": "#s11-5", "refLabel": "11.5節", "short": "GitHub の操作（リポジトリを作る、PR を出すなど）をターミナルからする道具。<code>gh</code>。"},
  {"id": "pr", "term": "プルリクエスト", "en": "pull request", "match": ["プルリクエスト"], "ref": "#s12", "refLabel": "12節", "short": "「このブランチの変更を main に取り込んでください」という、GitHub の上の依頼。レビューしてからマージする。"},
  {"id": "gitignore", "term": ".gitignore", "match": [".gitignore"], "ref": "#s13", "refLabel": "13節", "short": "コミットしないファイルのパターンを書くファイル。"},
  {"id": "crlf", "term": "CRLF", "en": "CR LF", "match": ["CRLF"], "ref": "#s13-4", "refLabel": "13.4節", "short": "Windows の改行（<code>\\r\\n</code>）。Mac と Linux は LF（<code>\\n</code>）だけ。混ざるとスクリプトが動かなくなる。"}
];

Course.init({ key: 'ch03', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
/* 第3章の模型。(1) 3つの領域と git status -s、(2) コミット・ブランチ・マージ・リベースの形、(3) .gitignore の当てはめ。
   どれも本物の git（2.43）に同じ操作をさせて、結果が同じになることを確かめた（check-git.cjs）。 */
var GitModel = (() => {
  /* (1) 3つの領域。ファイルの中身は「版」の文字で表す */
  function areas() {
    let n = 0;
    const s = { head: { 'README.md': 'v1', 'app.js': 'v1' }, index: { 'README.md': 'v1', 'app.js': 'v1' }, work: { 'README.md': 'v1', 'app.js': 'v1' }, commits: 1 };
    const api = {
      s,
      edit(f) { s.work[f] = 'v' + (++n + 1); },
      create(f) { s.work[f] = 'new' + (++n); },
      remove(f) { delete s.work[f]; },
      add(f) { if (f in s.work) s.index[f] = s.work[f]; else delete s.index[f]; },
      addAll() { for (const f of new Set([...Object.keys(s.work), ...Object.keys(s.index)])) api.add(f); },
      restore(f) { if (f in s.index) s.work[f] = s.index[f]; },           // git restore f（ステージの中身に戻す）
      unstage(f) { if (f in s.head) s.index[f] = s.head[f]; else delete s.index[f]; }, // git restore --staged f
      commit() { if (JSON.stringify(sorted(s.index)) === JSON.stringify(sorted(s.head))) return false; s.head = { ...s.index }; s.commits++; return true; },
      status() { // git status -s の行（追跡しているもの → 追跡していないもの ?? の順）
        const out = [], un = [];
        for (const f of [...new Set([...Object.keys(s.head), ...Object.keys(s.index), ...Object.keys(s.work)])].sort()) {
          if (!(f in s.index) && f in s.work) un.push('?? ' + f);
          if (!(f in s.index) && !(f in s.head)) continue;
          const x = !(f in s.index) ? 'D' : !(f in s.head) ? 'A' : s.index[f] !== s.head[f] ? 'M' : ' ';
          const y = !(f in s.index) ? ' ' : !(f in s.work) ? 'D' : s.work[f] !== s.index[f] ? 'M' : ' ';
          if (x !== ' ' || y !== ' ') out.push(x + y + ' ' + f);
        }
        out.push(...un);
        return out;
      },
    };
    return api;
  }
  const sorted = (o) => Object.keys(o).sort().map((k) => [k, o[k]]);

  /* (2) コミットの形。コミットは { id, msg, parents: [id...] } */
  function graph() {
    const g = { commits: [{ id: 0, msg: 'C1', parents: [], lane: 'main' }], branches: { main: 0 }, head: 'main', n: 1 };
    const anc = (id) => { const seen = new Set(); const st = [id]; while (st.length) { const c = st.pop(); if (seen.has(c)) continue; seen.add(c); st.push(...g.commits[c].parents); } return seen; };
    const add = (msg, parents) => { const c = { id: g.commits.length, msg, parents, lane: g.head }; g.commits.push(c); return c.id; };
    const api = {
      g, anc,
      commit() { g.branches[g.head] = add('C' + (++g.n), [g.branches[g.head]]); return 'commit'; },
      branch(name) { if (name in g.branches) return 'exists'; g.branches[name] = g.branches[g.head]; return 'ok'; },
      switchTo(name) { if (!(name in g.branches)) return 'none'; g.head = name; return 'ok'; },
      merge(name) {
        const cur = g.branches[g.head], other = g.branches[name];
        if (other === undefined || name === g.head) return 'none';
        if (anc(cur).has(other)) return 'up-to-date';
        if (anc(other).has(cur)) { g.branches[g.head] = other; return 'fast-forward'; }
        g.branches[g.head] = add(`Merge ${name}`, [cur, other]);
        return 'merge';
      },
      rebase(name) {
        const cur = g.branches[g.head], onto = g.branches[name];
        if (onto === undefined || name === g.head) return 'none';
        const a = anc(onto);
        if (a.has(cur)) { g.branches[g.head] = onto; return 'fast-forward'; }
        if (anc(cur).has(onto)) return 'up-to-date';
        // onto から届かないコミットを、古い順に（マージコミットは外す）
        const pick = [...anc(cur)].filter((c) => !a.has(c) && g.commits[c].parents.length === 1).sort((x, y) => x - y);
        let base = onto;
        for (const c of pick) { const id = add(g.commits[c].msg, [base]); g.commits[id].copyOf = c; base = id; }
        g.branches[g.head] = base;
        return 'rebase';
      },
    };
    return api;
  }

  /* (3) .gitignore。パターンの並びと、パス（フォルダは / で終わる）→ 無視されるか */
  function ignoreRules(text) {
    const rules = [];
    for (let line of text.split('\n')) {
      line = line.replace(/\s+$/, '');
      if (!line || line.startsWith('#')) continue;
      let neg = false;
      if (line.startsWith('!')) { neg = true; line = line.slice(1); }
      let dirOnly = false;
      if (line.endsWith('/')) { dirOnly = true; line = line.slice(0, -1); }
      const anchored = line.includes('/');
      if (line.startsWith('/')) line = line.slice(1);
      rules.push({ neg, dirOnly, anchored, re: toRe(line, anchored) });
    }
    return rules;
  }
  function toRe(p, anchored) {
    let re = '';
    for (let i = 0; i < p.length; i++) {
      const c = p[i];
      if (c === '*' && p[i + 1] === '*') {
        if ((i === 0 || p[i - 1] === '/') && p[i + 2] === '/') { re += '(?:.*/)?'; i += 2; continue; }
        if (i > 0 && p[i - 1] === '/' && i + 2 === p.length) { re += '.*'; i += 1; continue; }
        re += '[^/]*'; i += 1; continue;
      }
      if (c === '*') re += '[^/]*';
      else if (c === '?') re += '[^/]';
      else if (c === '[') { const j = p.indexOf(']', i + 1); if (j === -1) { re += '\\['; continue; } re += '[' + p.slice(i + 1, j).replace(/^!/, '^') + ']'; i = j; }
      else re += c.replace(/[.+^${}()|\\]/g, '\\$&');
    }
    return new RegExp((anchored ? '^' : '^(?:.*/)?') + re + '$');
  }
  /* path: 'logs/a.log'。途中のフォルダが無視されていれば、中のものも無視（! で戻せない） */
  function ignored(rules, path) {
    const parts = path.split('/');
    for (let k = 1; k <= parts.length; k++) {
      const sub = parts.slice(0, k).join('/');
      const isDir = k < parts.length;
      let res = null;
      for (const r of rules) {
        if (r.dirOnly && !isDir) continue;
        if (r.re.test(sub)) res = r;
      }
      if (res && !res.neg) return { ignored: true, by: res, at: sub, parent: isDir };
      if (k === parts.length) return { ignored: false, by: res };
    }
    return { ignored: false };
  }
  return { areas, graph, ignoreRules, ignored };
})();
if (typeof module !== 'undefined') module.exports = GitModel;

/* 3節 3つの領域と git status */
(() => {
  const root = $('#area-lab');
  if (!root) return;
  let m, file = 'README.md', log;
  const reset = () => { m = GitModel.areas(); log = []; };
  const CODE = { M: '変更', A: '新しいファイル', D: '消した' };
  function draw() {
    const col = (title, obj, k) => `<div class="area"><div class="area-h">${title}</div>${Object.keys(obj).sort().map((f) => `<div class="af${f === file ? ' sel' : ''}"><code>${esc(f)}</code><span class="ver">${obj[f]}</span></div>`).join('') || '<div class="fig-note">（空）</div>'}${k === 2 ? `<div class="fig-note">コミット ${m.s.commits} 個</div>` : ''}</div>`;
    $('#area-cols', root).innerHTML = col('作業ツリー', m.s.work, 0) + '<div class="arr">git add →<br>← git restore</div>' + col('ステージ', m.s.index, 1) + '<div class="arr">git commit →<br>← restore --staged</div>' + col('リポジトリ（HEAD）', m.s.head, 2);
    const st = m.status();
    $('#area-st', root).textContent = st.join('\n');
    $('#area-ex', root).innerHTML = st.map((l) => {
      const f = l.slice(3);
      if (l.startsWith('??')) return `<code>??</code> ${esc(f)}: 追跡していない新しいファイル（まだ一度も add していない）`;
      const parts = [];
      if (l[0] !== ' ') parts.push(`左の <code>${l[0]}</code>: ステージに「${CODE[l[0]]}」が入っている（次のコミットに入る）`);
      if (l[1] !== ' ') parts.push(`右の <code>${l[1]}</code>: 作業ツリーで「${CODE[l[1]]}」が、まだステージに入っていない`);
      return `${esc(f)} … ${parts.join('、')}`;
    }).map((x) => `<div>${x}</div>`).join('');
    $('#area-log', root).textContent = log.join('\n');
    for (const b of $$('[data-file]', root)) b.setAttribute('aria-pressed', String(b.dataset.file === file));
  }
  root.addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.file) { file = b.dataset.file; draw(); return; }
    const op = b.dataset.op;
    if (!op) return;
    const s = m.s;
    if (op === 'reset') reset();
    else if (op === 'edit') { if (file in s.work) { m.edit(file); log.push(`（エディタで ${file} を書き換えて保存）`); } else { m.create(file); log.push(`（エディタで ${file} を作って保存）`); } }
    else if (op === 'remove') { if (file in s.work) { m.remove(file); log.push(`$ rm ${file}`); } else log.push(`rm: ${file}: No such file or directory`); }
    else if (op === 'add') { if (file in s.work || file in s.index) { m.add(file); log.push(`$ git add ${file}`); } else log.push(`$ git add ${file}\nfatal: pathspec '${file}' did not match any files`); }
    else if (op === 'restore') { if (file in s.index) { m.restore(file); log.push(`$ git restore ${file}`); } else log.push(`$ git restore ${file}\nerror: pathspec '${file}' did not match any file(s) known to git`); }
    else if (op === 'unstage') { if (file in s.index || file in s.head) { m.unstage(file); log.push(`$ git restore --staged ${file}`); } else log.push(`$ git restore --staged ${file}\nerror: pathspec '${file}' did not match any file(s) known to git`); }
    else if (op === 'commit') { log.push('$ git commit -m "…"'); if (!m.commit()) log.push('nothing to commit（ステージがリポジトリと同じ）'); }
    draw();
  });
  reset(); draw();
})();

/* 7〜9節 ブランチ・マージ・リベースの形 */
(() => {
  const root = $('#graph-lab');
  if (!root) return;
  let m, log;
  const reset = () => { m = GitModel.graph(); log = []; };
  const MSG = {
    commit: '今のブランチの先に、新しいコミットが1つ付きます。印（ブランチ）もそこへ動きます。',
    'fast-forward': '<b>fast-forward</b>相手が自分の先にいるだけなので、印を動かすだけで済みました。新しいコミットはありません。',
    merge: '<b>マージコミット</b>2つとも進んでいたので、親を2つ持つコミット（◎）を作りました。',
    rebase: '<b>リベース</b>自分のコミットを、相手の先に<strong>作り直しました</strong>（ID が変わる。′ の付いたもの）。元のコミットは、どのブランチからも届かなくなって薄く残っています。',
    'up-to-date': '<b>Already up to date.</b>相手のコミットは、もう全部入っています。何も変わりません。',
  };
  const BTNS = [
    ['git commit', () => m.commit()],
    ['git switch -c feature', () => { if (m.branch('feature') === 'exists') return 'exists'; m.switchTo('feature'); return 'switch'; }],
    ['git switch main', () => (m.switchTo('main'), 'switch')],
    ['git switch feature', () => (m.switchTo('feature') === 'none' ? 'none' : 'switch')],
    ['git merge feature', () => m.merge('feature')],
    ['git merge main', () => m.merge('main')],
    ['git rebase main', () => m.rebase('main')],
    ['最初から', () => (reset(), 'reset')],
  ];
  $('#graph-btns', root).innerHTML = BTNS.map(([l], i) => `<button class="${i === 7 ? 'chip' : 'btn'}" type="button" data-b="${i}">${l}</button>`).join('');
  function draw(res) {
    const g = m.g, svg = $('#graph-svg', root);
    const live = new Set(); for (const b of Object.values(g.branches)) for (const c of m.anc(b)) live.add(c);
    const lanes = []; for (const c of g.commits) if (!lanes.includes(c.lane)) lanes.push(c.lane);
    const X = (c) => 30 + c.id * 54, Y = (c) => 40 + lanes.indexOf(c.lane) * 64;
    let s = '';
    for (const c of g.commits) for (const p of c.parents) {
      const a = g.commits[p];
      s += `<path d="M${X(a)},${Y(a)} C${X(a) + 30},${Y(a)} ${X(c) - 30},${Y(c)} ${X(c)},${Y(c)}" class="ge${live.has(c.id) ? '' : ' dead'}"/>`;
    }
    for (const c of g.commits) {
      const label = c.copyOf !== undefined ? c.msg + '′' : c.msg.startsWith('Merge') ? 'M' : c.msg;
      s += `<g class="gc${live.has(c.id) ? '' : ' dead'}${c.parents.length > 1 ? ' mg' : ''}"><circle cx="${X(c)}" cy="${Y(c)}" r="15"/><text x="${X(c)}" y="${Y(c) + 4}">${esc(label)}</text></g>`;
    }
    const at = {};
    for (const [b, id] of Object.entries(g.branches)) {
      const c = g.commits[id]; const k = (at[id] = (at[id] || 0) + 1) - 1;
      const t = (b === g.head ? 'HEAD → ' : '') + b;
      const w = t.length * 7.4 + 12;
      s += `<g class="gb${b === g.head ? ' hd' : ''}"><rect x="${X(c) - w / 2}" y="${Y(c) + 20 + k * 22}" width="${w}" height="19" rx="4"/><text x="${X(c)}" y="${Y(c) + 33 + k * 22}">${esc(t)}</text></g>`;
    }
    const W = 60 + g.commits.length * 54, H = 40 + lanes.length * 64 + 40;
    svg.setAttribute('viewBox', `0 0 ${Math.max(W, 300)} ${H}`); svg.style.width = Math.max(W, 300) + 'px'; svg.style.height = H + 'px';
    svg.innerHTML = s;
    $('#graph-log', root).textContent = log.join('\n');
    $('#graph-v', root).innerHTML = MSG[res] || '';
  }
  root.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-b]');
    if (!b) return;
    const [label, fn] = BTNS[+b.dataset.b];
    const res = fn();
    if (res !== 'reset') {
      log.push('$ ' + label);
      if (res === 'exists') log.push("fatal: a branch named 'feature' already exists");
      if (res === 'none') log.push(label.includes('switch') ? "fatal: invalid reference: feature" : "merge: feature - not something we can merge");
      if (res === 'up-to-date') log.push(label.includes('rebase') ? 'Current branch is up to date.' : 'Already up to date.');
      if (res === 'fast-forward') log.push('Fast-forward');
    }
    draw(res);
  });
  reset(); draw();
})();

/* 13節 .gitignore */
(() => {
  const root = $('#ign-lab');
  if (!root) return;
  const FILES = ['src/app.js', 'node_modules/express/index.js', 'src/node_modules/x.js', 'build/out.js', 'src/build/helper.js', 'dist/main.js', '.env', 'app.log', 'logs/server.log', 'important.log', 'README.md'];
  const input = $('#ign-in', root);
  function draw() {
    const rules = GitModel.ignoreRules(input.value);
    const lines = input.value.split('\n').map((l) => l.replace(/\s+$/, '')).filter((l) => l && !l.startsWith('#'));
    $('#ign-out', root).innerHTML = FILES.map((f) => {
      const r = GitModel.ignored(rules, f);
      const rule = r.by ? lines[rules.indexOf(r.by)] : null;
      const why = r.ignored ? (r.parent ? `フォルダ <code>${esc(r.at)}/</code> が <code>${esc(rule)}</code> で無視されている` : `<code>${esc(rule)}</code>`) : rule ? `<code>${esc(rule)}</code> で戻した` : '';
      return `<li class="${r.ignored ? 'ig' : 'ok'}"><span class="mk">${r.ignored ? '✕' : '✓'}</span><code>${esc(f)}</code>${why ? `<span class="why">${why}</span>` : ''}</li>`;
    }).join('');
  }
  input.addEventListener('input', draw);
  draw();
})();
})();
