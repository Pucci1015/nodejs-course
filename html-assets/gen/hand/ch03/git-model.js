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
