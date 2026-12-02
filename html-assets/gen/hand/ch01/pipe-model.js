/* 第1章 6節: パイプの模型。samples/access.log に、grep・sort・uniq・head・tail・wc・cut・awk（本文の書き方だけ）を
   つないで、段ごとの出力を見せる。数の前の空白は Mac（BSD）の形（uniq -c は4桁、wc -l は8桁）。
   本物のコマンド（LC_ALL=C）と、たくさんのパイプで出力が同じになることを確かめた（check-pipe.cjs。空白の幅だけ揃えて比べる）。 */
var PipeModel = (() => {
  function words(s) { // シェルと同じように、空白で分ける（'…' と "…" はそのまま1つ）
    const out = []; let w = null, i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === ' ' || c === '\t') { if (w !== null) out.push(w); w = null; i++; continue; }
      if (c === "'" || c === '"') {
        const j = s.indexOf(c, i + 1);
        if (j === -1) throw new Error('クォートが閉じていない');
        w = (w ?? '') + s.slice(i + 1, j); i = j + 1; continue;
      }
      if (c === '\\' && i + 1 < s.length) { w = (w ?? '') + s[i + 1]; i += 2; continue; }
      w = (w ?? '') + c; i++;
    }
    if (w !== null) out.push(w);
    return out;
  }
  const cmpC = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  const num = (s) => { const m = /^\s*[-+]?(\d+\.?\d*|\.\d+)/.exec(s); return m ? parseFloat(m[0]) : 0; };
  const fmtNum = (n) => {
    if (Number.isInteger(n) && Math.abs(n) < 1e16) return String(n);
    let s = n.toPrecision(6);
    if (s.includes('e')) { let [m, e] = s.split('e'); m = m.replace(/\.?0+$/, ''); const ee = parseInt(e, 10); return m + 'e' + (ee < 0 ? '-' : '+') + String(Math.abs(ee)).padStart(2, '0'); }
    return s.includes('.') ? s.replace(/\.?0+$/, '') : s;
  };

  /* awk: 本文6.4節の書き方だけ。規則は「条件 { 動き }」「条件」「{ 動き }」「END { 動き }」 */
  function awk(prog) {
    const rules = [];
    let i = 0;
    const skip = () => { while (i < prog.length && /\s/.test(prog[i])) i++; };
    while (true) {
      skip(); if (i >= prog.length) break;
      let cond = '', end = false;
      if (prog.startsWith('END', i)) { end = true; i += 3; skip(); }
      else if (prog[i] !== '{') { const j = prog.indexOf('{', i); cond = (j === -1 ? prog.slice(i) : prog.slice(i, j)).trim(); i = j === -1 ? prog.length : j; }
      let action = null;
      skip();
      if (prog[i] === '{') { const j = prog.indexOf('}', i); if (j === -1) throw new Error('awk: } が無い'); action = prog.slice(i + 1, j).trim(); i = j + 1; }
      rules.push({ cond, end, action });
    }
    const vars = {};
    const val = (tok, f, nr) => {
      tok = tok.trim();
      if (/^\$\d+$/.test(tok)) { const k = +tok.slice(1); return k === 0 ? f.join(' ') : f[k - 1] ?? ''; }
      if (/^"/.test(tok)) return tok.slice(1, -1);
      if (/^-?\d+(\.\d+)?$/.test(tok)) return +tok;
      if (tok === 'NR') return nr;
      if (tok === 'NF') return f.length;
      if (/^[A-Za-z_]\w*$/.test(tok)) return vars[tok] ?? 0;
      const m = /^(.+?)\s*([-+*/])\s*(.+)$/.exec(tok);
      if (m) { const a = num(String(val(m[1], f, nr))), b = num(String(val(m[3], f, nr))); return m[2] === '+' ? a + b : m[2] === '-' ? a - b : m[2] === '*' ? a * b : a / b; }
      throw new Error('awk: この模型では読めない: ' + tok);
    };
    const looksNum = (v) => typeof v === 'number' || /^\s*[-+]?(\d+\.?\d*|\.\d+)\s*$/.test(v);
    const test = (cond, f, nr) => cond.split('&&').every((c) => {
      const m = /^(.+?)\s*(==|!=|>=|<=|>|<|~)\s*(.+)$/.exec(c.trim());
      if (!m) throw new Error('awk: この模型では読めない条件: ' + c);
      if (m[2] === '~') return new RegExp(m[3].trim().replace(/^\/|\/$/g, '')).test(String(val(m[1], f, nr)));
      const a = val(m[1], f, nr), b = val(m[3], f, nr);
      const r = looksNum(a) && looksNum(b) ? num(String(a)) - num(String(b)) : cmpC(String(a), String(b));
      return { '==': r === 0, '!=': r !== 0, '>=': r >= 0, '<=': r <= 0, '>': r > 0, '<': r < 0 }[m[2]];
    });
    const show = (v) => (typeof v === 'number' ? fmtNum(v) : v);
    const exec = (action, f, nr, out, line) => {
      if (action === null) { out.push(line); return; }
      for (const st of action.split(';').map((x) => x.trim()).filter(Boolean)) {
        let m;
        if ((m = /^print\s*(.*)$/.exec(st))) {
          if (!m[1]) { out.push(line); continue; }
          const parts = m[1].split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/);
          out.push(parts.map((p) => show(val(p, f, nr))).join(' '));
        } else if ((m = /^([A-Za-z_]\w*)\s*\+=\s*(.+)$/.exec(st))) vars[m[1]] = num(String(vars[m[1]] ?? 0)) + num(String(val(m[2], f, nr)));
        else if ((m = /^([A-Za-z_]\w*)\s*(\+\+)$/.exec(st))) vars[m[1]] = num(String(vars[m[1]] ?? 0)) + 1;
        else throw new Error('awk: この模型では読めない: ' + st);
      }
    };
    return (lines) => {
      const out = []; let nr = 0;
      for (const line of lines) {
        nr++;
        const f = line.trim().split(/[ \t]+/).filter(Boolean);
        for (const r of rules) if (!r.end && (!r.cond || test(r.cond, f, nr))) exec(r.action, f, nr, out, line);
      }
      for (const r of rules) if (r.end) exec(r.action, [], nr, out, '');
      return out;
    };
  }

  function stage(argv, input, files) {
    const [cmd, ...rest] = argv;
    const opts = new Set(); const args = []; let n = 10, d = '\t', fl = null, key = null;
    for (let i = 0; i < rest.length; i++) {
      const a = rest[i];
      if ((cmd === 'head' || cmd === 'tail') && a === '-n') { n = +rest[++i]; continue; }
      if ((cmd === 'head' || cmd === 'tail') && /^-n?\d+$/.test(a)) { n = +a.replace(/^-n?/, ''); continue; }
      if (cmd === 'cut' && a.startsWith('-d')) { d = a.length > 2 ? a.slice(2) : rest[++i]; continue; }
      if (cmd === 'cut' && a.startsWith('-f')) { fl = (a.length > 2 ? a.slice(2) : rest[++i]).split(',').map(Number); continue; }
      if (cmd === 'sort' && a === '-k') { key = +rest[++i]; continue; }
      if (cmd !== 'awk' && /^-[a-z]+$/.test(a)) { for (const c of a.slice(1)) opts.add(c); continue; }
      args.push(a);
    }
    const fileArg = (k) => {
      const f = args[k];
      if (f === undefined) return null;
      if (!(f in files)) throw new Error(`${cmd}: ${f}: No such file or directory`);
      return files[f];
    };
    let lines;
    switch (cmd) {
      case 'cat': return fileArg(0) ?? input;
      case 'grep': {
        if (!args.length) throw new Error('grep: 探す言葉がない');
        lines = fileArg(1) ?? input;
        const pat = args[0].replace(/[+?(){}|]/g, '\\$&');
        const re = new RegExp(pat, opts.has('i') ? 'i' : '');
        const hit = lines.filter((l) => re.test(l) !== opts.has('v'));
        return opts.has('c') ? [String(hit.length)] : hit;
      }
      case 'sort': {
        lines = [...(fileArg(0) ?? input)];
        const k = (l) => (key ? l.trim().split(/[ \t]+/).slice(key - 1).join(' ') : l);
        const c = opts.has('n') ? (a, b) => num(k(a)) - num(k(b)) || cmpC(a, b) : (a, b) => cmpC(k(a), k(b)) || cmpC(a, b);
        lines.sort((a, b) => (opts.has('r') ? -c(a, b) : c(a, b)));
        if (opts.has('u')) lines = lines.filter((l, i) => i === 0 || lines[i - 1] !== l);
        return lines;
      }
      case 'uniq': {
        lines = fileArg(0) ?? input; const out = [];
        for (const l of lines) { const last = out[out.length - 1]; if (last && last[1] === l) last[0]++; else out.push([1, l]); }
        return out.map(([c, l]) => (opts.has('c') ? String(c).padStart(4) + ' ' + l : l));
      }
      case 'head': return (fileArg(0) ?? input).slice(0, n);
      case 'tail': { lines = fileArg(0) ?? input; return n ? lines.slice(-n) : []; }
      case 'wc': lines = fileArg(0) ?? input; return [String(lines.length).padStart(8) + (args[0] ? ' ' + args[0] : '')];
      case 'cut': {
        if (!fl) throw new Error('cut: -f が無い');
        return (fileArg(0) ?? input).map((l) => { if (!l.includes(d)) return l; const p = l.split(d); return fl.map((i) => p[i - 1]).filter((x) => x !== undefined).join(d); });
      }
      case 'awk': return awk(args[0] ?? '')(fileArg(1) ?? input);
      default: throw new Error(`この模型で使えるのは cat・grep・sort・uniq・head・tail・wc・cut・awk だけです（${cmd}）`);
    }
  }

  /* line: 'awk … samples/access.log | sort | uniq -c' → [{ cmd, out: [行…] } | { cmd, error }] */
  function run(line, files) {
    const parts = line.split(/\|(?=(?:[^']*'[^']*')*[^']*$)/).map((s) => s.trim());
    const res = []; let input = [];
    for (let p of parts) {
      let redir = null;
      const m = /\s*<\s*(\S+)\s*$/.exec(p);
      if (m) { redir = m[1]; p = p.slice(0, m.index); }
      try {
        const argv = words(p);
        if (!argv.length) throw new Error('| の後にコマンドが無い');
        if (redir) { if (!(redir in files)) throw new Error(`${redir}: No such file or directory`); input = files[redir]; }
        input = stage(argv, input, files);
        res.push({ cmd: p + (redir ? ' < ' + redir : ''), out: input });
      } catch (e) { res.push({ cmd: p, error: e.message }); break; }
    }
    return res;
  }
  return { run, words };
})();
if (typeof module !== 'undefined') module.exports = PipeModel;
