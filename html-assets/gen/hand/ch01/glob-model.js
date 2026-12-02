/* 第1章 4節: シェルが引数を展開する様子の模型（zsh 5.9 と bash の既定の設定。playground の中だけ）。
   中括弧・チルダ・変数・単語の分割（bash だけ）・グロブ・クォートを、この順に行う。
   本物の zsh 5.9・bash 5 と、たくさんのコマンドで、渡る引数が同じになることを確かめた（check-glob.mjs）。 */
var GlobModel = (() => {
  // make-playground.sh が作るファイルとフォルダ（フォルダは / で終わる）
  const FILES = [
    'docs/', 'docs/README.md', 'docs/report.pdf', 'docs/slides.key',
    'photos/', 'photos/IMG_0001.jpg', 'photos/IMG_0002.jpg', 'photos/IMG_0103.jpg', 'photos/screenshot.png',
    'logs/', 'logs/old/', 'logs/old/app-0.log', 'logs/app-1.log', 'logs/app-2.log', 'logs/app-3.log', 'logs/error.log',
    'My Documents/', 'My Documents/履歴書.docx', 'My Documents/写真 一覧.txt',
    'src/', 'src/routes/', 'src/models/', 'src/routes/index.js', 'src/routes/tasks.js', 'src/models/task.js', 'src/app.js',
    'memo.txt', 'todo.txt', 'meeting notes.txt', 'draft final v2.txt', 'LICENSE', '.hidden-config',
  ];
  const VARS = { HOME: '/Users/alice', name: 'My Documents', file: 'memo.txt', USER: 'alice' };

  function children(dir) { // dir は '' か 'src/' の形
    const out = [];
    for (const f of FILES) {
      if (!f.startsWith(dir)) continue;
      const rest = f.slice(dir.length);
      if (!rest) continue;
      const i = rest.indexOf('/');
      if (i === -1) out.push({ name: rest, dir: false });
      else if (i === rest.length - 1) out.push({ name: rest.slice(0, -1), dir: true });
    }
    return out;
  }
  const exists = (p) => FILES.includes(p) || FILES.includes(p + '/');

  // 1. 単語に分ける。単語は「部分」の並び: { t: 文字, q: 'n'（クォートなし）| 's'（そのまま）| 'd'（ダブルクォート）, v: 変数の名前 }
  function lex(line) {
    const words = [];
    let w = null, i = 0;
    const push = (p) => { (w ||= []).push(p); };
    while (i < line.length) {
      const c = line[i];
      if (c === ' ' || c === '\t') { if (w) words.push(w); w = null; i++; continue; }
      if (c === "'") {
        const j = line.indexOf("'", i + 1);
        if (j === -1) throw new Error('クォートが閉じていない');
        push({ t: line.slice(i + 1, j), q: 's' }); i = j + 1; continue;
      }
      if (c === '"') {
        i++; let buf = '';
        push({ t: '', q: 'd' });
        while (i < line.length && line[i] !== '"') {
          if (line[i] === '\\' && '$"\\`'.includes(line[i + 1] || '')) { buf += line[i + 1]; i += 2; continue; }
          const m = line[i] === '$' && /^\$(?:\{(\w+)\}|([A-Za-z_]\w*))/.exec(line.slice(i));
          if (m) { if (buf) push({ t: buf, q: 'd' }); buf = ''; push({ v: m[1] || m[2], q: 'd' }); i += m[0].length; continue; }
          buf += line[i++];
        }
        if (i >= line.length) throw new Error('クォートが閉じていない');
        if (buf) push({ t: buf, q: 'd' });
        i++; continue;
      }
      if (c === '\\') { if (i + 1 < line.length) push({ t: line[i + 1], q: 's' }); i += 2; continue; }
      const m = c === '$' && /^\$(?:\{(\w+)\}|([A-Za-z_]\w*))/.exec(line.slice(i));
      if (m) { push({ v: m[1] || m[2], q: 'n' }); i += m[0].length; continue; }
      let j = i;
      while (j < line.length && !" \t'\"\\$".includes(line[j])) j++;
      if (j === i) j++; // 変数にならない $
      push({ t: line.slice(i, j), q: 'n' }); i = j;
    }
    if (w) words.push(w);
    return words;
  }

  // 2. 中括弧の展開（クォートなしの部分の中の {a,b}。入れ子は扱わない）
  function braces(word) {
    for (let k = 0; k < word.length; k++) {
      const p = word[k];
      if (p.q !== 'n' || p.v) continue;
      const m = /\{([^{}]*,[^{}]*)\}/.exec(p.t);
      if (!m) continue;
      const out = [];
      for (const alt of m[1].split(',')) {
        const np = { t: p.t.slice(0, m.index) + alt + p.t.slice(m.index + m[0].length), q: 'n' };
        out.push(...braces([...word.slice(0, k), np, ...word.slice(k + 1)]));
      }
      return out;
    }
    return [word];
  }

  // 3〜5. チルダ・変数・単語の分割。結果は文字の並び（c: 文字, g: グロブとして働くか）
  function expandWord(word, shell) {
    const results = [[]];
    let sawQuote = false;
    const cur = () => results[results.length - 1];
    word.forEach((p, k) => {
      if (p.q !== 'n') sawQuote = true;
      if (p.v !== undefined) {
        const val = VARS[p.v] ?? '';
        if (p.q === 'n' && shell === 'bash') {
          const fields = val.split(/[ \t\n]+/);
          fields.forEach((f, idx) => {
            if (idx > 0) results.push([]);
            for (const ch of f) cur().push({ c: ch, g: true });
          });
          if (val === '') { /* 何も足さない */ }
        } else {
          for (const ch of val) cur().push({ c: ch, g: false });
        }
        return;
      }
      let t = p.t;
      if (k === 0 && p.q === 'n' && /^~(\/|$)/.test(t)) {
        for (const ch of VARS.HOME) cur().push({ c: ch, g: false });
        t = t.slice(1);
      }
      for (const ch of t) cur().push({ c: ch, g: p.q === 'n' });
    });
    // 空の単語: クォートが無ければ消える
    return results.filter((r) => r.length > 0 || (sawQuote && results.length === 1));
  }

  function hasGlob(chars) { return chars.some((x) => x.g && (x.c === '*' || x.c === '?' || x.c === '[')); }

  function segRegex(seg) {
    let re = '';
    for (let i = 0; i < seg.length; i++) {
      const { c, g } = seg[i];
      if (g && c === '*') re += '.*';
      else if (g && c === '?') re += '.';
      else if (g && c === '[') {
        let j = i + 1, body = '';
        if (j < seg.length && (seg[j].c === '!' || seg[j].c === '^')) { body += '^'; j++; }
        if (j < seg.length && seg[j].c === ']') { body += '\\]'; j++; }
        while (j < seg.length && seg[j].c !== ']') { body += /[\\^]/.test(seg[j].c) ? '\\' + seg[j].c : seg[j].c; j++; }
        if (j >= seg.length) { re += '\\['; continue; }
        re += '[' + body + ']'; i = j;
      } else re += c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
    return new RegExp('^' + re + '$', 's');
  }

  function glob(chars, shell) {
    const segs = [[]];
    for (const x of chars) { if (x.c === '/') segs.push([]); else segs[segs.length - 1].push(x); }
    if (segs[0].length === 0 && segs.length > 1) return []; // / で始まる（playground の外）
    let trail = false;
    if (segs.length > 1 && segs[segs.length - 1].length === 0) { segs.pop(); trail = true; } // */ のように / で終わる: フォルダだけ
    const out = [];
    const walk = (dir, idx) => {
      if (idx === segs.length) { out.push(trail ? dir : dir.replace(/\/$/, '')); return; }
      const seg = segs[idx];
      const last = idx === segs.length - 1 && !trail;
      const lit = seg.map((x) => x.c).join('');
      if (shell === 'zsh' && seg.length === 2 && seg.every((x) => x.g && x.c === '*') && !last) {
        // **/ : 0段以上のフォルダ（. で始まるフォルダには入らない）
        const rec = (d) => {
          walk(d, idx + 1);
          for (const ch of children(d)) if (ch.dir && !ch.name.startsWith('.')) rec(d + ch.name + '/');
        };
        rec(dir);
        return;
      }
      if (!hasGlob(seg)) {
        const p = dir + lit;
        if (last ? exists(p) : FILES.includes(p + '/')) walk(p + (last ? '' : '/'), idx + 1);
        return;
      }
      const re = segRegex(seg);
      const dotOk = seg[0] && seg[0].c === '.';
      for (const ch of children(dir)) {
        if (ch.name.startsWith('.') && !dotOk) continue;
        if (!last && !ch.dir) continue;
        if (re.test(ch.name)) walk(dir + ch.name + (last ? '' : '/'), idx + 1);
      }
    };
    walk('', 0);
    return [...new Set(out)].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  }

  /* 結果: { args: [...], error: 'zsh: no matches found: …' か null, steps: [[見出し, [単語…]]…] } */
  function run(line, shell) {
    const steps = [];
    const show = (ws) => ws.map((w) => w.map((p) => (p.v !== undefined ? (p.q === 'd' ? '"$' + p.v + '"' : '$' + p.v) : p.q === 's' ? "'" + p.t + "'" : p.q === 'd' ? '"' + p.t + '"' : p.t)).join(''));
    let words = lex(line);
    steps.push(['単語に分ける', show(words)]);
    const bw = words.flatMap(braces);
    if (bw.length !== words.length) steps.push(['中括弧 {a,b} を展開', show(bw)]);
    words = bw;
    const args = [];
    const after = [];
    for (const w of words) {
      const pieces = expandWord(w, shell);
      for (const chars of pieces) {
        const text = chars.map((x) => x.c).join('');
        after.push(text);
        if (hasGlob(chars)) {
          const m = glob(chars, shell);
          if (m.length) { args.push(...m); continue; }
          if (shell === 'zsh') return { args: null, error: 'zsh: no matches found: ' + text, steps };
          args.push(text);
        } else args.push(text);
      }
    }
    steps.push(['~・$変数 を置き換え' + (shell === 'bash' ? '・空白で分ける' : ''), after]);
    steps.push(['グロブを展開（クォートを外す）', args]);
    return { args, error: null, steps };
  }
  return { run, FILES, VARS };
})();
if (typeof module !== 'undefined') module.exports = GlobModel;
