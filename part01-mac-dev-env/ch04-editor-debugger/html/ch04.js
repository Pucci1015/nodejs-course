/* 第4章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch04/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-intro-1": {"label": "mkdir -p ~/dev/ch04 && cd ~/dev/ch04", "panes": ["ターミナル"], "steps": [[0, "$", "mkdir -p ~/dev/ch04 && cd ~/dev/ch04"], [0, "w", 250], [0, "$", "cp -R （ここに Finder から samples と exercises のフォルダをドラッグ） ."], [0, "w", 250], [0, "$", "ls"], [0, "w", 250], [0, "o", "exercises\tsamples"]]},
  "te-s1-1-1": {"label": "1.1節 which code", "panes": ["ターミナル"], "steps": [[0, "$", "which code"], [0, "w", 250], [0, "o", "/usr/local/bin/code"], [0, "$", "ls -l /usr/local/bin/code"], [0, "w", 250], [0, "n", "l で始まる = シンボリックリンク（第2章4.3節）"], [0, "o", "lrwxr-xr-x  1 alice  admin  68 11  4 10:00 /usr/local/bin/code -> /Applications/Visual Studio Code.app/Contents/Resources/app/bin/code"], [0, "$", "cd ~/dev/ch04"], [0, "w", 250], [0, "$", "code ."], [0, "w", 250], [0, "n", "今いるフォルダ（.）を VS Code で開く"]]},
  "te-s2-1-1": {"label": "2.1節 pwd", "panes": ["ターミナル"], "steps": [[0, "$", "pwd"], [0, "w", 250], [0, "o", "/Users/alice/dev/ch04"]]},
  "te-s4-1-1": {"label": "4.1節 code --list-extensions", "panes": ["ターミナル"], "steps": [[0, "$", "code --list-extensions"], [0, "w", 250], [0, "n", "--list-extensions: 入っている拡張機能の ID の一覧"], [0, "$", "code --install-extension dbaeumer.vscode-eslint"], [0, "w", 250], [0, "n", "--install-extension ID: その拡張機能を入れる"], [0, "$", "code --install-extension esbenp.prettier-vscode"], [0, "w", 250], [0, "$", "code --install-extension editorconfig.editorconfig"], [0, "w", 250], [0, "$", "code --list-extensions | wc -l"], [0, "w", 250], [0, "n", "1行に1つなので、行の数 = 拡張機能の数（第1章6節）"], [0, "o", "       3"]]},
  "te-s5-5-1": {"label": "5.5節 node samples/practice-edit.js", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/practice-edit.js"], [0, "w", 250], [0, "o", "1個 120円 × 3個"], [0, "o", "合計: 360円"], [0, "$", "node samples/practice-edit.js > before.txt"], [0, "w", 250], [0, "n", "書き換える前の出力を保存する（第1章5.2節）"], [0, "$", "code samples/practice-edit.js"], [0, "w", 250]]},
  "te-s5-5-2": {"label": "5.5節 node samples/practice-edit.js > after.txt", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/practice-edit.js > after.txt"], [0, "w", 250], [0, "$", "diff before.txt after.txt"], [0, "w", 250], [0, "n", "何も出なければ同じ"], [0, "$", "diff before.txt after.txt && echo 同じです"], [0, "w", 250], [0, "n", "同じなら終了ステータスが 0 なので、echo が動く（第1章7.2節）"], [0, "o", "同じです"]]},
  "te-s8-2-1": {"label": "8.2節 node -p \"[3, 1, 2].sort((x, y) => x - y)\"", "panes": ["ターミナル"], "steps": [[0, "$", "node -p \"[3, 1, 2].sort((x, y) => x - y)\""], [0, "w", 250], [0, "n", "x - y: x が小さいと負の数 → x が前（小さい順）"], [0, "o", "[ 1, 2, 3 ]"], [0, "$", "node -p \"[3, 1, 2].sort((x, y) => y - x)\""], [0, "w", 250], [0, "n", "大きい順"], [0, "o", "[ 3, 2, 1 ]"], [0, "$", "node -p \"[80, 92, 75].filter((x) => x >= 80)\""], [0, "w", 250], [0, "o", "[ 80, 92 ]"], [0, "$", "node -p \"(247 / 3).toFixed(1)\""], [0, "w", 250], [0, "o", "82.3"]]},
  "te-s9-1-1": {"label": "9.1節 node --inspect-brk samples/debug-demo.mjs 3", "panes": ["ターミナル"], "steps": [[0, "$", "node --inspect-brk samples/debug-demo.mjs 3"], [0, "w", 250], [0, "o", "Debugger listening on ws://127.0.0.1:9229/0f2c..."]]},
  "te-s11-1-1": {"label": "11.1節 node samples/serve.mjs samples", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/serve.mjs samples"], [0, "w", 250], [0, "n", "samples フォルダを配信する"], [0, "o", "配信中: http://localhost:8000/  （Ctrl + C で終了）"]]},
  "ex-ex-1": {"label": "node exercises/refactor-me.js > after.txt", "panes": ["ターミナル"], "steps": [[0, "$", "node exercises/refactor-me.js > after.txt"], [0, "w", 250], [0, "$", "diff before.txt after.txt && echo 同じです"], [0, "w", 250], [0, "o", "同じです"]]},
  "ex-ex-2": {"label": "node exercises/bug-grades.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node exercises/bug-grades.mjs"], [0, "w", 250], [0, "o", "1位 alice 55.7"], [0, "o", "2位 bob 61.0"], [0, "o", "3位 carol 48.3"], [0, "o", "4位 dave 61.7"], [0, "o", "5位 eve 39.3"], [0, "o", "合格者（平均70点以上）: （0人）"]]},
  "ex-ex-3": {"label": "node exercises/bug-grades.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node exercises/bug-grades.mjs"], [0, "w", 250], [0, "o", "1位 bob 94.3"], [0, "o", "2位 dave 91.7"], [0, "o", "3位 alice 82.3"], [0, "o", "4位 carol 70.0"], [0, "o", "5位 eve 57.7"], [0, "o", "合格者（平均70点以上）: bob, dave, alice, carol（4人）"]]},
  "ex-ex-4": {"label": "node samples/serve.mjs exercises", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/serve.mjs exercises"], [0, "w", 250], [0, "o", "配信中: http://localhost:8000/  （Ctrl + C で終了）"], [0, "o", "# → Chrome で http://localhost:8000/buggy-page.html を開き、⌘ + ⌥ + I で DevTools を開く"]]},
  "ex-ex-5": {"label": "cd ~/dev/ch04/my-project", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/ch04/my-project"], [0, "w", 250], [0, "$", "mkdir -p node_modules && echo \"x\" > node_modules/a.js"], [0, "w", 250], [0, "n", "無視されるかを確かめるためのファイル"], [0, "$", "git status --short"], [0, "w", 250], [0, "o", "?? .editorconfig"], [0, "o", "?? .gitignore"], [0, "o", "?? .vscode/"], [0, "$", "git check-ignore -v node_modules/a.js"], [0, "w", 250], [0, "o", ".gitignore:1:node_modules/\tnode_modules/a.js"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "vscode", "term": "VS Code", "en": "Visual Studio Code", "match": ["VS Code"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "Microsoft の無料のコードエディタ。拡張機能で機能を足せる。"},
  {"id": "codecmd", "term": "code コマンド", "en": "code command", "match": ["code コマンド"], "ref": "#s1-1", "refLabel": "1.1節", "short": "ターミナルから <code>code フォルダ</code> で VS Code を開くコマンド。"},
  {"id": "integrated", "term": "統合ターミナル", "en": "integrated terminal", "match": ["統合ターミナル"], "ref": "#s2-1", "refLabel": "2.1節", "short": "VS Code の中で開くターミナル。開いているフォルダから始まる。"},
  {"id": "workspace", "term": "ワークスペース", "en": "workspace", "match": ["ワークスペース"], "ref": "#s3", "refLabel": "3節", "short": "VS Code で開いているフォルダ。ワークスペース設定は、その中の <code>.vscode/settings.json</code>。"},
  {"id": "json", "term": "JSON", "en": "JavaScript Object Notation", "match": ["JSON"], "ref": "#s3", "refLabel": "3節", "short": "<code>{ \"名前\": 値 }</code> の形でデータを書く決まり。コメントは書けない。"},
  {"id": "jsonc", "term": "JSONC", "en": "JSON with Comments", "match": ["JSONC"], "ref": "#s3", "refLabel": "3節", "short": "コメント（<code>//</code>）を書ける JSON。VS Code の設定ファイルはこれで読まれる。"},
  {"id": "extension", "term": "拡張機能", "en": "extension", "match": ["拡張機能"], "ref": "#s4", "refLabel": "4節", "short": "VS Code に機能を足す部品。<code>code --install-extension ID</code> でも入れられる。"},
  {"id": "formatter", "term": "整形の道具", "en": "formatter", "match": ["整形"], "ref": "#s3", "refLabel": "3節", "short": "コードのインデントや改行を、決まった形にそろえる道具。この教材では Prettier。"},
  {"id": "multicursor", "term": "複数カーソル", "en": "multiple cursors", "match": ["複数カーソル"], "ref": "#s5-5", "refLabel": "5.5節", "short": "カーソルを何か所にも置いて、同時に書き換える機能。"},
  {"id": "editorconfig", "term": "EditorConfig", "match": ["EditorConfig"], "ref": "#s7", "refLabel": "7節", "short": "インデントや改行コードの決まりを、エディタの種類に関係なく共有するファイル（<code>.editorconfig</code>）。"},
  {"id": "debugger", "term": "デバッガ", "en": "debugger", "match": ["デバッガ"], "ref": "#s8", "refLabel": "8節", "short": "プログラムを途中で止めて、その時の変数を見たり、1行ずつ進めたりする道具。"},
  {"id": "inspector", "term": "インスペクタ", "en": "inspector", "match": ["インスペクタ"], "ref": "#s9", "refLabel": "9節", "short": "Node.js の、デバッガをつなぐための入り口。<code>node --inspect</code> で開く。"},
  {"id": "breakpoint", "term": "ブレークポイント", "en": "breakpoint", "match": ["ブレークポイント"], "ref": "#s10-2", "refLabel": "10.2節", "short": "ここで止める、という印。その行を実行する直前で止まる。"},
  {"id": "stepover", "term": "ステップオーバー", "en": "step over", "match": ["ステップオーバー"], "ref": "#s10-2", "refLabel": "10.2節", "short": "次の行へ進む。関数を呼ぶ行は、中に入らずに1行として実行する（F10）。"},
  {"id": "stepin", "term": "ステップイン", "en": "step into", "match": ["ステップイン"], "ref": "#s10-2", "refLabel": "10.2節", "short": "呼んでいる関数の中に入る（F11）。"},
  {"id": "callstack", "term": "コールスタック", "en": "call stack", "match": ["コールスタック"], "ref": "#s10-2", "refLabel": "10.2節", "short": "今の関数が、どの関数から呼ばれたかの並び。上が今の関数。"},
  {"id": "watch", "term": "ウォッチ式", "en": "watch expression", "match": ["ウォッチ式"], "ref": "#s10-2", "refLabel": "10.2節", "short": "自分で登録した式。1行進むたびに、値を計算し直して見せる。"},
  {"id": "logpoint", "term": "ログポイント", "en": "logpoint", "match": ["ログポイント"], "ref": "#s10-3", "refLabel": "10.3節", "short": "止まらずに、メッセージを出すだけのブレークポイント。コードに <code>console.log</code> を書かずに済む。"},
  {"id": "launchjson", "term": "launch.json", "match": ["launch.json"], "ref": "#s10-4", "refLabel": "10.4節", "short": "VS Code に「どう起動してデバッグするか」を書くファイル（<code>.vscode/launch.json</code>）。"},
  {"id": "devtools", "term": "Chrome DevTools", "match": ["DevTools"], "ref": "#s9-1", "refLabel": "9.1節", "short": "Chrome の開発者向けの道具。ページの要素・通信・JavaScript を調べる。⌘ + ⌥ + I で開く。"}
];

Course.init({ key: 'ch04', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
/* 3節 どの設定が効くか */
(() => {
  const root = $('#set-lab');
  if (!root) return;
  let lang = 'javascript';
  const LAYERS = [
    ['既定の値', 'VS Code 本体'],
    ['ユーザー設定', 'User/settings.json'],
    ['ワークスペース設定', '.vscode/settings.json'],
    ['言語ごと（ユーザー）', '"[markdown]": { … }'],
  ];
  const ROWS = [
    ['editor.tabSize', [4, undefined, 2, undefined]],
    ['editor.formatOnSave', [false, true, true, undefined]],
    ['files.trimTrailingWhitespace', [false, true, undefined, false]],
  ];
  const off = new Set();
  function draw() {
    let h = '<tr><th>設定</th>' + LAYERS.map(([a, b]) => `<th>${a}<br><code>${esc(b)}</code></th>`).join('') + '<th>効く値</th></tr>';
    for (const [name, vals] of ROWS) {
      let win = -1;
      vals.forEach((v, i) => { if (v === undefined || off.has(name + i)) return; if (i === 3 && lang !== 'markdown') return; win = i; });
      h += `<tr><th><code>${name}</code></th>` + vals.map((v, i) => {
        if (v === undefined) return '<td class="na">—</td>';
        const na = i === 3 && lang !== 'markdown';
        const cls = off.has(name + i) ? 'off' : na ? 'na' : i === win ? 'win' : 'lose';
        return `<td class="${cls}">${i === 0 ? `<code>${v}</code>` : `<button type="button" data-k="${name + i}" aria-pressed="${!off.has(name + i)}"><code>${v}</code></button>`}${na ? '<br><small>このファイルには効かない</small>' : ''}</td>`;
      }).join('') + `<td class="res"><code>${vals[win]}</code><br><small>${LAYERS[win][0]}</small></td></tr>`;
    }
    $('#set-tbl', root).innerHTML = h;
    for (const b of $$('[data-lang]', root)) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  }
  root.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.lang) lang = b.dataset.lang;
    else if (b.dataset.k) { off.has(b.dataset.k) ? off.delete(b.dataset.k) : off.add(b.dataset.k); }
    draw();
  });
  draw();
})();

/* 10.2・10.3節 デバッガの模型。samples/debug-demo.mjs の中身を build.py が入れる */
const DEBUG_DEMO = "// デバッガの操作を練習するための小さなプログラム（第4章 9〜10節）\n//\n// 練習の手順（~/dev/ch04 の VS Code の JavaScript Debug Terminal で `node samples/debug-demo.mjs 3` を実行）:\n//   1. 【ブレークポイント】行(A) に置いて実行し、止まったら「変数」で tasks の中身を見る\n//   2. 【ステップオーバー】F10 で1行ずつ進め、summary の値が変わる様子を見る\n//   3. 【ステップイン】行(B) で F11 を押して formatTask の中に入る。Shift + F11 で戻る\n//   4. 【条件付きブレークポイント】行(C) に条件 `task.priority >= 3` を付け、止まった task を確かめる\n//   5. 【ログポイント】行(C) を右クリック →「Add Logpoint」で `{task.title}: {task.priority}` と入力\n//   6. 【ウォッチ式】`tasks.filter(t => !t.done).length` を登録し、ステップのたびに見る\n//   7. 【コールスタック】formatTask の中で止まったとき、呼び出し元の main の変数も見られることを確かめる\n//   8. 【例外で止まる】「Uncaught Exceptions」にチェックを入れ、引数に 99 を渡して実行する\n\nconst tasks = [\n  { id: 1, title: '牛乳を買う', priority: 1, done: true },\n  { id: 2, title: 'レポートを書く', priority: 3, done: false },\n  { id: 3, title: '部屋を掃除する', priority: 2, done: false },\n  { id: 4, title: '発表の準備', priority: 5, done: false },\n];\n\nfunction formatTask(task) {\n  const mark = task.done ? '✓' : ' ';\n  const stars = '★'.repeat(task.priority);\n  return `[${mark}] ${task.title} ${stars}`;\n}\n\nfunction findTask(id) {\n  const task = tasks.find((t) => t.id === id);\n  if (!task) {\n    throw new Error(`タスク ${id} は見つかりません`);\n  }\n  return task;\n}\n\nfunction main() {\n  const summary = { total: 0, done: 0, highPriority: 0 }; // 行(A)\n  for (const task of tasks) {\n    summary.total += 1;\n    if (task.done) summary.done += 1;\n    if (task.priority >= 3) summary.highPriority += 1; // 行(C)\n    console.log(formatTask(task)); // 行(B)\n  }\n  console.log(summary);\n\n  const id = Number(process.argv[2] ?? 1);\n  console.log('選んだタスク:', findTask(id).title);\n}\n\nmain();";
(() => {
  const root = $('#dbg-lab');
  if (!root) return;
  const SRC = DEBUG_DEMO.split('\n');
  const L = (s) => { const i = SRC.findIndex((l) => l.includes(s)); if (i < 0) throw new Error('行が無い: ' + s); return i + 1; };
  const LN = {
    A: L('const summary = {'), FOR: L('for (const task of tasks)'), TOTAL: L('summary.total += 1'), DONE: L('if (task.done)'),
    C: L('if (task.priority >= 3)'), B: L('console.log(formatTask(task))'), SUM: L('console.log(summary)'), ID: L('const id = Number'),
    PICK: L("console.log('選んだタスク:'"), MARK: L('const mark ='), STARS: L('const stars ='), RET: L('return `[${mark}]'),
    FIND: L('const task = tasks.find'), IFNOT: L('if (!task)'), THROW: L('throw new Error'), RETT: L('return task;'),
  };
  const tasks = [
    { id: 1, title: '牛乳を買う', priority: 1, done: true },
    { id: 2, title: 'レポートを書く', priority: 3, done: false },
    { id: 3, title: '部屋を掃除する', priority: 2, done: false },
    { id: 4, title: '発表の準備', priority: 5, done: false },
  ];
  const show = (v) => (v === undefined ? 'undefined' : typeof v === 'string' ? `'${v}'` : Array.isArray(v) ? `Array(${v.length})` : v && typeof v === 'object' ? '{ ' + Object.entries(v).map(([k, x]) => `${k}: ${show(x)}`).join(', ') + ' }' : String(v));
  // 1行ごとに止まれる所で yield する。frame は [関数の名前, 変数を返す関数]
  let out;
  function* formatTask(task) {
    let mark, stars;
    const vars = () => ({ task, mark, stars });
    yield [LN.MARK, vars]; mark = task.done ? '✓' : ' ';
    yield [LN.STARS, vars]; stars = '★'.repeat(task.priority);
    yield [LN.RET, vars]; return `[${mark}] ${task.title} ${stars}`;
  }
  function* findTask(id) {
    let task;
    const vars = () => ({ id, task });
    yield [LN.FIND, vars]; task = tasks.find((t) => t.id === id);
    yield [LN.IFNOT, vars];
    if (!task) { yield [LN.THROW, vars]; throw new Error(`タスク ${id} は見つかりません`); }
    yield [LN.RETT, vars]; return task;
  }
  function* main(arg) {
    let summary, id, task;
    const vars = () => ({ summary, task, id });
    yield [LN.A, vars]; summary = { total: 0, done: 0, highPriority: 0 };
    for (const t of tasks) {
      task = undefined; yield [LN.FOR, vars]; task = t;
      yield [LN.TOTAL, vars]; summary.total += 1;
      yield [LN.DONE, vars]; if (task.done) summary.done += 1;
      yield [LN.C, vars]; if (task.priority >= 3) summary.highPriority += 1;
      yield [LN.B, vars]; out.push(yield* call('formatTask', formatTask(task)));
    }
    task = undefined;
    yield [LN.FOR, vars];
    yield [LN.SUM, vars]; out.push(show(summary));
    yield [LN.ID, vars]; id = Number(arg ?? 1);
    yield [LN.PICK, vars]; out.push('選んだタスク: ' + (yield* call('findTask', findTask(id))).title);
  }
  // 呼び出しの深さを数えるための包み
  let depth = 0;
  function* call(name, gen) {
    depth++; stack.push(name);
    try { let r = gen.next(); while (!r.done) { yield r.value; r = gen.next(); } return r.value; }
    finally { depth--; stack.pop(); }
  }
  let stack, it, cur, arg = '3', bps = new Set(), cmode = 'none', finished = true, paused = null;
  function* program() { depth = 1; stack = ['main']; yield* (function* () { try { yield* main(arg); } finally { /* */ } })(); }
  function stepTo(pred) {
    if (finished) return;
    while (true) {
      let r;
      try { r = it.next(); }
      catch (e) {
        finished = true;
        out.push(`<span class="t-err">Uncaught Error: ${esc(e.message)}\n    at findTask (debug-demo.mjs:${LN.THROW}:11)\n    at main (debug-demo.mjs:${LN.PICK}:26)</span>`);
        paused = null; draw(); $('#dbg-v', root).innerHTML = '<b class="bad">例外で止まった（プログラムが終わった）</b>だれも捕まえなかった例外で、プログラムが終わりました。「Uncaught Exceptions で止まる」に印を付けて実行し直すと、投げた瞬間の変数を見られます。'; return;
      }
      if (r.done) { finished = true; paused = null; draw(); $('#dbg-v', root).innerHTML = '<b>最後まで動きました</b>'; return; }
      const [line, vars] = r.value;
      const v = vars();
      const here = { line, vars: v, depth, stack: [...stack] };
      if (line === LN.THROW && $('#dbg-exc', root).checked) { paused = { ...here, exc: true }; draw(); $('#dbg-v', root).innerHTML = '<b class="bad">例外で止まった（Uncaught Exceptions）</b>この行が例外を投げる直前です。変数の <code>id</code> と <code>task</code> を見て、なぜ見つからないのかを考えます。もう一度 続行 を押すと、例外でプログラムが終わります。'; return; }
      if (line === LN.C && cmode === 'log') { if (v.task && v.task.done === false) out.push(`<span class="t-note">${esc(v.task.title)} は未完了</span>`); }
      if (pred(here)) { paused = here; draw(); return; }
    }
  }
  const isBp = (h) => bps.has(h.line) || (h.line === LN.C && cmode === 'cond' && h.vars.task && h.vars.task.done === false);
  function start() {
    out = []; finished = false; paused = null; it = program();
    $('#dbg-v', root).innerHTML = '';
    stepTo(isBp);
  }
  function draw() {
    $('#dbg-code', root).innerHTML = SRC.map((l, i) => {
      const n = i + 1, isC = n === LN.C && cmode !== 'none';
      const mark = bps.has(n) ? '●' : isC ? (cmode === 'cond' ? '◆' : '◇') : '';
      return `<div class="dl${paused && paused.line === n ? ' now' : ''}"><button type="button" class="dn" data-ln="${n}" aria-label="${n}行目のブレークポイント">${mark ? `<span class="bp">${mark}</span>` : n}</button><code>${esc(l) || ' '}</code></div>`;
    }).join('');
    if (paused) {
      const v = paused.vars;
      $('#dbg-vars', root).innerHTML = '<div class="dv-h">Local</div>' + Object.entries(v).map(([k, x]) => `<div><span>${k}</span><code>${esc(show(x))}</code></div>`).join('') + `<div class="dv-h">Module</div><div><span>tasks</span><code>Array(4)</code></div>`;
      $('#dbg-stack', root).innerHTML = [...paused.stack].reverse().map((s, i) => `<li${i === 0 ? ' class="top"' : ''}>${s}</li>`).join('');
      const nowEl = $('.dl.now', root); if (nowEl) nowEl.scrollIntoView({ block: 'nearest' });
    } else { $('#dbg-vars', root).innerHTML = '<span class="fig-note">（止まっていない）</span>'; $('#dbg-stack', root).innerHTML = ''; }
    $('#dbg-out', root).innerHTML = (out || []).map((l) => (l.startsWith('<span') ? l : esc(l))).join('\n');
    if (paused && !paused.exc) $('#dbg-v', root).innerHTML = `<b>${paused.line}行目で止まっている</b>この行は、まだ実行していません。`;
  }
  root.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.ln) { const n = +b.dataset.ln; bps.has(n) ? bps.delete(n) : bps.add(n); draw(); return; }
    if (b.dataset.arg) { arg = b.dataset.arg; for (const x of $$('[data-arg]', root)) x.setAttribute('aria-pressed', String(x === b)); return; }
    if (b.dataset.c) { cmode = b.dataset.c; for (const x of $$('[data-c]', root)) x.setAttribute('aria-pressed', String(x === b)); draw(); return; }
    const d = b.dataset.d; if (!d) return;
    if (d === 'start') { start(); return; }
    if (finished) { $('#dbg-v', root).innerHTML = '<b>動いていません</b>「▶ 実行」で始めます。'; return; }
    if (paused && paused.exc) { stepTo(() => false); return; }
    const dd = paused ? paused.depth : 0;
    if (d === 'cont') stepTo(isBp);
    if (d === 'over') stepTo((h) => h.depth <= dd || isBp(h));
    if (d === 'into') stepTo(() => true);
    if (d === 'out') stepTo((h) => h.depth < dd || isBp(h));
  });
  bps.add(LN.A);
  draw();
})();
})();
