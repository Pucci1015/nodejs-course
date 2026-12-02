/*@MODEL@*/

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
