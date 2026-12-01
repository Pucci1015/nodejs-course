/* 教材の HTML 版で、どの章でも使う動き（html-assets/README.md）。
   章の html/chNN.js が、再生するターミナルの中身（sims）と用語（glossary）を渡して Course.init() を呼ぶ。
   ここにあるもの: コードの色付けとコピー / ターミナルの再生 / ステップで進む図 / 用語の説明 /
   「やった」「できた」の印 / タブ・目次・並べて見る。
   file:// でも動くように、ES Modules ではなく普通の <script> で読み込む。 */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 保存できなくても動く */ } },
};
const wide = matchMedia('(min-width: 1000px)');
const VIEW_LABEL = { text: '本文', exercises: '練習問題と解答', samples: 'サンプルのコード', glossary: '用語集' };
const SHORT_LABEL = { exercises: '練習問題', samples: 'サンプル', glossary: '用語集' };

/* ------------------------------------------------------------ コードの色付けとコピー */
// <pre class="code js"> は JavaScript、<pre class="code sh"> はターミナル（$ の行がコマンド）、
// <pre class="code sh-file"> はシェルスクリプトのファイル（YAML・Dockerfile なども）、<pre class="code sql"> は SQL。data-cap で上の見出しを決める。
// TypeScript（.ts・.tsx）も同じ色付けにする（型の名前は色を付けない）
const JS_RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\\n])*")|\b(import|export|from|const|let|if|else|for|of|while|await|async|try|catch|finally|function|return|new|throw|true|false|null|undefined|class|extends|implements|interface|type|as|satisfies|typeof|keyof|switch|case|default|break|continue|this|void|in|instanceof|readonly)\b|\b(\d+)\b/g;
const SQL_RE = /(--[^\n]*)|('(?:''|[^'])*')|\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|UNIQUE|PRIMARY|KEY|FOREIGN|REFERENCES|NOT|NULL|DEFAULT|CHECK|AND|OR|ON|JOIN|LEFT|INNER|GROUP|BY|ORDER|HAVING|LIMIT|OFFSET|AS|BEGIN|COMMIT|ROLLBACK|RETURNING|CONFLICT|DO|NOTHING|ALTER|ADD|DROP|IF|EXISTS|IN|IS|COUNT|DISTINCT|ASC|DESC|CONSTRAINT|EXCLUDE|USING|FOR|LOCKED|SKIP|WITH|CASE|WHEN|THEN|ELSE|END|EXPLAIN|INTEGER|TEXT|BIGINT|SERIAL|BOOLEAN|TIMESTAMPTZ|DATE|COLUMN|CASCADE|EXTENSION|GRANT)\b|\b(\d+)\b/gi;
function hlSql(src) {
  let out = '', last = 0;
  src.replace(SQL_RE, (m, c, s, k, n, i) => {
    out += esc(src.slice(last, i));
    out += `<span class="tk-${c ? 'c' : s ? 's' : k ? 'k' : 'n'}">${esc(m)}</span>`;
    last = i + m.length;
    return m;
  });
  return out + esc(src.slice(last));
}
function hlJs(src) {
  let out = '', last = 0;
  src.replace(JS_RE, (m, c, s, k, n, i) => {
    out += esc(src.slice(last, i));
    out += `<span class="tk-${c ? 'c' : s ? 's' : k ? 'k' : 'n'}">${esc(m)}</span>`;
    last = i + m.length;
    return m;
  });
  out += esc(src.slice(last));
  // 解答の「// 修正」「// 追加」「// 問題N」の行に色を付ける
  return out.split('\n').map((line) => (/\/\/ (修正|追加|問題\d)/.test(line) ? `<span class="tk-fix">${line}</span>` : line)).join('\n');
}
function hlSh(src, isFile) {
  return src.split('\n').map((line) => {
    if (isFile) {
      const m = line.match(/^(\s*)(#.*)$/);
      return m ? esc(m[1]) + `<span class="tk-c">${esc(m[2])}</span>` : esc(line);
    }
    const m = line.match(/^\$ (.*?)(\s{2,}#.*)?$/);
    if (!m) return esc(line);
    return `<span class="tk-p">$ </span>${esc(m[1])}${m[2] ? `<span class="tk-c">${esc(m[2])}</span>` : ''}`;
  }).join('\n');
}
function copyText(pre) {
  const t = pre.textContent;
  if (pre.classList.contains('sh')) {
    const cmds = t.split('\n').filter((l) => l.startsWith('$ ')).map((l) => l.slice(2).replace(/\s{2,}#.*$/, ''));
    return cmds.length ? cmds.join('\n') : t;
  }
  return t;
}
function setupCode() {
  for (const pre of $$('pre.code')) {
    const src = pre.textContent.replace(/\n$/, '');
    if (pre.classList.contains('js')) pre.innerHTML = hlJs(src);
    else if (pre.classList.contains('sql')) pre.innerHTML = hlSql(src);
    else pre.innerHTML = hlSh(src, pre.classList.contains('sh-file'));
    const hasCmd = /^\$ /m.test(src);
    const box = document.createElement('div');
    box.className = 'codebox';
    const cap = document.createElement('div');
    cap.className = 'cap';
    cap.innerHTML = `<span>${esc(pre.dataset.cap || (pre.classList.contains('js') ? 'JavaScript' : hasCmd ? 'ターミナル' : '出力の例'))}</span>`;
    const btn = document.createElement('button');
    btn.className = 'copy';
    btn.type = 'button';
    const label = pre.classList.contains('sh') && hasCmd ? 'コマンドをコピー' : 'コピー';
    btn.textContent = label;
    btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(copyText(pre)); btn.textContent = 'コピーしました'; }
      catch {
        const r = document.createRange(); r.selectNodeContents(pre);
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
        btn.textContent = '選択しました（⌘C でコピー）';
      }
      setTimeout(() => { btn.textContent = label; }, 1800);
    });
    cap.append(btn);
    pre.replaceWith(box);
    box.append(cap, pre);
  }
}

/* ------------------------------------------------------------ ターミナルの再生 */
// <div class="sim" data-sim="名前"> に、sims[名前] = { label, panes: ['ターミナル1', ...], steps } を表示する。
// steps の1つ = [ペイン番号, 種類, 文字]。種類: $ コマンド / > REPL / i nc などに打つ文字 / o 出力 / e エラー /
// n 説明 / h 目立たせる出力 / w 待つ(ms) / p 空のプロンプト
function lineHtml(kind, text) {
  switch (kind) {
    case '$': return `<span class="t-cmd">${esc(text)}</span>`;
    case '>': return `<span class="t-repl">${esc(text)}</span>`;
    case 'e': return `<span class="t-err">${esc(text)}</span>`;
    case 'n': return `<span class="t-note">${esc(text)}</span>`;
    case 'h': return `<span class="t-hi">${esc(text)}</span>`;
    case 'p': return '<span class="t-cmd"></span>';
    case 'i': return `<span class="t-in">${esc(text)}</span>`;
    default: return esc(text);
  }
}
function setupSim(el, sims) {
  const def = sims[el.dataset.sim];
  if (!def) { console.warn('再生の中身がありません:', el.dataset.sim); return; }
  el.innerHTML = `<div class="sim-head"><span class="dots"><i></i><i></i><i></i></span><span class="label">${esc(def.label)}</span><button class="sim-btn" type="button">▶ 動かす</button></div><div class="panes"></div>`;
  const panesEl = $('.panes', el);
  const pres = def.panes.map((name) => {
    const p = document.createElement('div');
    p.className = 'pane';
    p.innerHTML = `${def.panes.length > 1 ? `<div class="pane-title">${esc(name)}</div>` : ''}<pre></pre>`;
    panesEl.append(p);
    return $('pre', p);
  });
  // 止まっているときは、全部を表示しておく（再生しなくても読める）
  const buf = pres.map(() => []);
  for (const [pi, kind, text] of def.steps) if (kind !== 'w') buf[pi].push(lineHtml(kind, text ?? ''));
  pres.forEach((pre, i) => { pre.innerHTML = buf[i].join('\n'); });
  const btn = $('.sim-btn', el);
  let run = 0;
  btn.addEventListener('click', async () => {
    const id = ++run;
    btn.textContent = '↺ もう一度';
    pres.forEach((p) => { p.innerHTML = ''; });
    const add = (pi, html) => { const pre = pres[pi]; pre.insertAdjacentHTML('beforeend', (pre.innerHTML ? '\n' : '') + html); return pre.lastElementChild; };
    for (const [pi, kind, text] of def.steps) {
      if (id !== run) return;
      if (kind === 'w') { await wait(text); continue; }
      if (kind === '$' || kind === '>' || kind === 'i') {
        const cls = kind === '$' ? 't-cmd' : kind === '>' ? 't-repl' : 't-in';
        const span = add(pi, `<span class="${cls}"></span>`);
        const cur = document.createElement('span'); cur.className = 'cursor'; cur.innerHTML = '&nbsp;';
        span.after(cur);
        const step = Math.max(1, Math.ceil(text.length / 40));
        for (let i = 0; i < text.length; i += step) {
          if (id !== run) return;
          span.textContent = text.slice(0, i + step);
          await wait(28);
        }
        cur.remove();
        await wait(350);
      } else {
        add(pi, lineHtml(kind, text ?? ''));
        await wait(kind === 'n' ? 200 : 260);
      }
    }
  });
}

/* ------------------------------------------------------------ 式と結果（予想してから開く） */
// <div class="predict"> の表の <button class="reveal"> を押すと、隣の <code class="answer" hidden> を出す。
// <button class="reveal-all"> は、その表の結果をすべて出す（もう一度押すと隠す）。
function setupPredict() {
  for (const box of $$('.predict')) {
    const show = (btn, on) => {
      btn.nextElementSibling.hidden = !on;
      btn.hidden = on;
      btn.setAttribute('aria-expanded', String(on));
    };
    $$('.reveal', box).forEach((btn) => btn.addEventListener('click', () => show(btn, true)));
    const all = $('.reveal-all', box);
    all?.addEventListener('click', () => {
      const open = all.getAttribute('aria-pressed') !== 'true';
      $$('.reveal', box).forEach((btn) => show(btn, open));
      all.setAttribute('aria-pressed', String(open));
      all.textContent = open ? '結果を隠す' : '結果をすべて見る';
    });
  }
}

/* ------------------------------------------------------------ ステップで進む図 */
// <div class="fig stepper"> の中の <ol class="caps" hidden> の1つ目が全体の説明、2つ目からが手順 1, 2, ...。
// data-s="n" は手順 n から見える。data-only="n m" は手順 n と m のときだけ見える（0 を入れると「全体」でも見える）。
function setupStepper(fig) {
  const caps = $$('.caps li', fig).map((li) => li.innerHTML);
  const capEl = $('.caption', fig);
  const stepsEl = $('.steps', fig);
  const n = caps.length - 1;
  const btns = [];
  let playing = 0;
  const mk = (label, k) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
    b.addEventListener('click', () => { playing++; show(k); });
    stepsEl.append(b); btns.push(b);
  };
  mk('全体', 0);
  for (let k = 1; k <= n; k++) mk(String(k), k);
  const play = document.createElement('button'); play.type = 'button'; play.textContent = '▶ 順に再生';
  stepsEl.append(play);
  function show(k) {
    btns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === k)));
    for (const g of $$('[data-s]', fig)) g.classList.toggle('off', k !== 0 && Number(g.dataset.s) > k);
    for (const g of $$('[data-only]', fig)) {
      const only = g.dataset.only.split(' ').map(Number);
      const vis = k === 0 ? g.hasAttribute('data-s') || only.includes(0) : only.includes(k);
      g.classList.toggle('off', !vis);
      if (g.hasAttribute('data-s') && k !== 0 && !only.includes(k)) g.classList.add('off');
    }
    capEl.innerHTML = caps[k];
  }
  play.addEventListener('click', async () => {
    const id = ++playing;
    for (let k = 1; k <= n; k++) { if (id !== playing) return; show(k); await wait(2200); }
  });
  show(0);
}

/* ------------------------------------------------------------ 用語の説明 */
// glossary の1つ = { id, term, en, match: [探す文字, ...], short, more, ref: '#s5-1', refLabel: '5.1節', mark }
// 本文・問題・サンプルの中で、用語が出てくる所に点線を付け、触れると説明を出す。
// 付けるのは「節（h2）ごと・問題ごと・解答ごと・サンプルごと」の最初の1回だけ（全部に付けるとうるさいため）。
// mark: false の用語（その章の主題で、見出しにもなっているもの）は、用語集にだけ載せる。
const SKIP = new Set(['PRE', 'KBD', 'SVG', 'BUTTON', 'A', 'H1', 'H2', 'H3', 'H4', 'SCRIPT', 'STYLE', 'INPUT', 'SELECT', 'TEXTAREA', 'SUMMARY']);
const isAscii = (s) => /^[\x20-\x7e]+$/.test(s);
const WORD = /[A-Za-z0-9_-]/;
function setupGlossary(list) {
  const byId = new Map(list.map((g) => [g.id, g]));
  const marks = list.filter((g) => g.mark !== false);
  const pairs = marks.flatMap((g) => g.match.map((m) => [m, g.id])).sort((a, b) => b[0].length - a[0].length);
  if (!pairs.length) return;
  const idOf = new Map(pairs);
  const re = new RegExp(pairs.map(([m]) => m.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')).join('|'), 'g');
  const okAt = (text, i, m) => !isAscii(m) || ((i === 0 || !WORD.test(text[i - 1])) && (i + m.length >= text.length || !WORD.test(text[i + m.length])));
  const termBtn = (id, inner) => `<button type="button" class="term" data-term="${id}" aria-expanded="false">${inner}</button>`;

  function markText(node, seen) {
    const text = node.data;
    let out = '', last = 0, hit = false, m;
    re.lastIndex = 0;
    while ((m = re.exec(text))) {
      const id = idOf.get(m[0]);
      if (seen.has(id) || !okAt(text, m.index, m[0])) continue;
      seen.add(id); hit = true;
      out += esc(text.slice(last, m.index)) + termBtn(id, esc(m[0]));
      last = m.index + m[0].length;
    }
    if (!hit) return;
    const tpl = document.createElement('template');
    tpl.innerHTML = out + esc(text.slice(last));
    node.replaceWith(tpl.content);
  }
  function walk(el, seen) {
    for (const child of [...el.childNodes]) {
      if (child.nodeType === 3) { markText(child, seen); continue; }
      if (child.nodeType !== 1) continue;
      const tag = child.tagName;
      if (tag === 'H2') { seen.clear(); continue; }
      if (child.matches('.fig')) { for (const li of $$('.caps > li', child)) walk(li, new Set()); continue; }
      if (SKIP.has(tag) || child.matches('.sim, .term, .pane-head, .codebox, [data-no-gloss]')) continue;
      if (tag === 'CODE') {
        // インラインのコードは、中身が用語とぴったり同じときだけ（例: <code>EHOSTUNREACH</code>）
        const id = idOf.get(child.textContent);
        if (id && !seen.has(id)) {
          seen.add(id);
          child.classList.add('term-code');
          child.outerHTML = termBtn(id, child.outerHTML);
        }
        continue;
      }
      const own = child.matches('.ex, .sample, details');
      walk(child, own ? new Set() : seen);
    }
  }
  for (const v of $$('.view[data-view]')) if (v.dataset.view !== 'glossary') walk($('article', v) || v, new Set());

  // 触れると出る説明
  const pop = document.createElement('div');
  pop.className = 'gloss-pop';
  pop.id = 'gloss-pop';
  pop.setAttribute('role', 'tooltip');
  pop.hidden = true;
  document.body.append(pop);
  let openBtn = null, hideTimer = 0;
  const popHtml = (g, inView) => `<div><span class="g-term">${esc(g.term)}</span>${g.en ? `<span class="g-en">${esc(g.en)}</span>` : ''}</div>`
    + `<p>${g.short}</p>${g.more ? `<p class="more">${g.more}</p>` : ''}`
    + `<div class="links">${g.ref ? `<a href="${g.ref}">くわしくは ${esc(g.refLabel || '本文')}</a>` : ''}${inView ? '' : `<a href="#g-${g.id}">用語集で見る</a>`}</div>`;
  function place(btn) {
    const r = btn.getBoundingClientRect();
    pop.style.left = '0px'; pop.style.top = '0px';
    const w = pop.offsetWidth, h = pop.offsetHeight;
    let x = r.left + scrollX;
    x = Math.max(scrollX + 16, Math.min(x, scrollX + document.documentElement.clientWidth - w - 16));
    let y = r.bottom + scrollY + 6;
    if (r.bottom + h + 12 > innerHeight && r.top - h - 6 > 0) y = r.top + scrollY - h - 6;
    pop.style.left = `${x}px`; pop.style.top = `${y}px`;
  }
  function show(btn) {
    clearTimeout(hideTimer);
    const g = byId.get(btn.dataset.term);
    if (!g) return;
    if (openBtn && openBtn !== btn) openBtn.setAttribute('aria-expanded', 'false');
    openBtn = btn;
    btn.setAttribute('aria-expanded', 'true');
    btn.setAttribute('aria-describedby', 'gloss-pop');
    pop.innerHTML = popHtml(g, false);
    pop.hidden = false;
    place(btn);
  }
  function hide() {
    clearTimeout(hideTimer);
    pop.hidden = true;
    if (openBtn) { openBtn.setAttribute('aria-expanded', 'false'); openBtn.removeAttribute('aria-describedby'); }
    openBtn = null;
  }
  const hideSoon = () => { clearTimeout(hideTimer); hideTimer = setTimeout(hide, 250); };
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.term');
    if (btn) { if (openBtn === btn && !pop.hidden) hide(); else show(btn); return; }
    if (!e.target.closest('.gloss-pop')) hide();
    else if (e.target.closest('a')) hide();
  });
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const btn = e.target.closest('.term');
    if (btn) { clearTimeout(hideTimer); hideTimer = setTimeout(() => show(btn), 120); return; }
    if (e.target.closest('.gloss-pop')) clearTimeout(hideTimer);
  });
  document.addEventListener('pointerout', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (e.target.closest('.term, .gloss-pop') && !e.relatedTarget?.closest?.('.term, .gloss-pop')) hideSoon();
  });
  document.addEventListener('focusin', (e) => {
    const btn = e.target.closest('.term');
    if (btn && btn.matches(':focus-visible')) show(btn);
    else if (!e.target.closest('.gloss-pop')) hide();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pop.hidden) { const b = openBtn; hide(); b?.focus(); } });
  addEventListener('scroll', () => { if (!pop.hidden) hide(); }, true);
  addEventListener('resize', hide);

  // 用語集のタブとページ
  const tabs = $('nav.tabs');
  if (tabs && !$('[data-tab="glossary"]', tabs)) tabs.insertAdjacentHTML('beforeend', '<a href="#glossary" data-tab="glossary">用語集</a>');
  const sec = document.createElement('section');
  sec.className = 'view';
  sec.id = 'view-glossary';
  sec.dataset.view = 'glossary';
  sec.hidden = true;
  sec.innerHTML = `<article><h2 id="glossary-top" data-toc="用語集">用語集</h2>
<p>この章に出てくる用語の短い説明です。本文や問題の中で<button type="button" class="term" tabindex="-1" data-no-gloss>点線が付いた語</button>に触れる（クリック・タップする、キーボードなら Tab で移る）と、ここと同じ説明が出ます。「くわしくは」のリンクで、本文の説明に移ります。</p>
<p><input type="search" class="gloss-filter" id="gloss-filter" placeholder="用語をさがす（例: リゾルバ）" aria-label="用語をさがす"></p>
<div id="gloss-list">${list.map((g) => `<div class="g-item" id="g-${g.id}" data-toc="${esc(g.term)}"><h3>${esc(g.term)}${g.en ? `<span class="g-en">${esc(g.en)}</span>` : ''}</h3><p>${g.short}</p>${g.more ? `<p class="more">${g.more}</p>` : ''}${g.ref ? `<p class="g-ref">くわしくは <a href="${g.ref}">${esc(g.refLabel || '本文')}</a></p>` : ''}</div>`).join('')}</div>
<p id="gloss-none" hidden>見つかりませんでした。</p></article>`;
  $('main').append(sec);
  $('.term', sec).removeAttribute('data-term');
  const filter = $('#gloss-filter', sec);
  filter.addEventListener('input', () => {
    const q = filter.value.trim().toLowerCase();
    let n = 0;
    for (const item of $$('.g-item', sec)) { const hit = !q || item.textContent.toLowerCase().includes(q); item.hidden = !hit; if (hit) n++; }
    $('#gloss-none', sec).hidden = n > 0;
  });
}

/* ------------------------------------------------------------ 練習問題の「本文 4.2, 4.3」をリンクにする */
function linkSectionRefs() {
  for (const meta of $$('.ex .meta')) {
    const t = meta.firstChild;
    if (!t || t.nodeType !== 3) continue;
    const m = t.data.match(/^本文 ([\d.]+(?:, [\d.]+)*)/);
    if (!m) continue;
    const links = m[1].split(', ').map((n) => {
      const id = `s${n.replace(/\./g, '-')}`;
      return document.getElementById(id) ? `<a href="#${id}">${n}</a>` : n;
    });
    const tpl = document.createElement('template');
    tpl.innerHTML = `本文 ${links.join(', ')}${esc(t.data.slice(m[0].length))}`;
    t.replaceWith(tpl.content);
  }
}

/* ------------------------------------------------------------ 章の初期化 */
function init({ key, sims = {}, glossary = [], labels = {} }) {
  // タブの名前を章で変えるとき（成果物など）: labels = { exercises: ['長い名前', '短い名前'] }
  for (const [k, [long, short]] of Object.entries(labels)) { VIEW_LABEL[k] = long; SHORT_LABEL[k] = short; }
  setupCode();
  setupPredict();
  linkSectionRefs();
  if (glossary.length) setupGlossary(glossary);
  for (const el of $$('.sim')) setupSim(el, sims);
  $$('.stepper').forEach(setupStepper);

  // 解答をすべて開く・閉じる
  $('#open-all')?.addEventListener('click', () => $$('#view-exercises details.ans').forEach((d) => { d.open = true; }));
  $('#close-all')?.addEventListener('click', () => $$('#view-exercises details.ans').forEach((d) => { d.open = false; }));

  /* ---- 印（やった・できた）。このブラウザにだけ保存する ---- */
  const DONE_KEY = `nodejs-course-${key}-done`;
  const done = store.get(DONE_KEY, {});
  const tocList = $('#toc-list');
  function updateProgress() {
    const boxes = $$('input[data-done]');
    const n = boxes.filter((b) => b.checked).length;
    if ($('#prog-text')) $('#prog-text').textContent = `${n} / ${boxes.length}`;
    if ($('#prog-bar')) $('#prog-bar').style.width = `${boxes.length ? (n / boxes.length) * 100 : 0}%`;
    for (const a of $$('a', tocList)) {
      const mark = a.querySelector('.done-mark');
      if (mark) mark.hidden = !done[a.getAttribute('href').slice(1)];
    }
  }
  for (const b of $$('input[data-done]')) {
    b.checked = !!done[b.dataset.done];
    b.addEventListener('change', () => { done[b.dataset.done] = b.checked; store.set(DONE_KEY, done); updateProgress(); });
  }

  /* ---- タブ・目次 ---- */
  const views = Object.fromEntries($$('.view[data-view]').map((v) => [v.dataset.view, v]));
  function tocItems(name) {
    const items = [];
    if (name === 'text') {
      // 本文は h3（小節）も入れる
      for (const el of $$('h2[data-toc], h3[id]', views.text)) {
        if (el.tagName === 'H2') items.push({ id: el.id, label: el.dataset.toc, sub: false });
        else items.push({ id: el.id, label: el.textContent.replace(/^手を動かす/, '').replace(/やった$/, '').trim(), sub: true });
      }
    } else {
      for (const h of $$('[data-toc]', views[name])) items.push({ id: (h.id ? h : h.closest('[id]')).id, label: h.dataset.toc, sub: false });
    }
    return items;
  }
  function buildToc(name) {
    tocList.innerHTML = tocItems(name).map((it) => {
      const doneable = !!$(`input[data-done="${it.id}"]`);
      return `<li><a href="#${it.id}" class="${it.sub ? 'sub' : ''}"><span>${esc(it.label)}</span>${doneable ? '<span class="done-mark" hidden>✓</span>' : ''}</a></li>`;
    }).join('');
    updateProgress();
  }

  /* ---- 並べて見る（広い画面だけ）: 左に本文、右に練習問題・サンプル・用語集のどれか ---- */
  const canSplit = !!(views.text && views.exercises);
  let split = canSplit && store.get('nodejs-course-split', false);
  let right = store.get(`nodejs-course-${key}-right`, 'exercises');
  if (!views[right] || right === 'text') right = 'exercises';
  let current = null;
  const splitOn = () => split && canSplit && wide.matches;

  const splitBtn = document.createElement('button');
  splitBtn.type = 'button';
  splitBtn.className = 'btn split-toggle';
  splitBtn.id = 'split-toggle';
  splitBtn.title = '本文と練習問題を左右に並べて、別々にスクロールします（広い画面だけ）';
  const tabs = $('nav.tabs');
  if (canSplit && tabs) {
    const row = document.createElement('div');
    row.className = 'tabs-row';
    tabs.replaceWith(row);
    row.append(tabs, splitBtn);
  }
  // それぞれの枠の上に「節へ移動」と、右の枠で見るものの切り替えを置く
  for (const [name, v] of Object.entries(views)) {
    const head = document.createElement('div');
    head.className = 'pane-head';
    const others = Object.keys(views).filter((k) => k !== 'text');
    head.innerHTML = `<strong>${esc(VIEW_LABEL[name] || name)}</strong>`
      + (name === 'text' ? '' : `<span class="seg">${others.filter((k) => k !== name).map((k) => `<a class="btn" href="#${k}" title="右の枠を「${esc(VIEW_LABEL[k] || k)}」に切り替える">${esc(SHORT_LABEL[k] || k)}へ</a>`).join('')}</span>`)
      + '<select aria-label="節へ移動"></select>';
    v.prepend(head);
    const sel = $('select', head);
    sel.addEventListener('focus', () => {
      sel.innerHTML = '<option value="">節へ移動…</option>' + tocItems(name).map((it) => `<option value="${it.id}">${it.sub ? '　' : ''}${esc(it.label)}</option>`).join('');
    });
    sel.addEventListener('change', () => {
      const el = sel.value && document.getElementById(sel.value);
      if (el) { el.closest('details')?.setAttribute('open', ''); el.scrollIntoView({ block: 'start' }); }
      sel.value = '';
    });
    sel.dispatchEvent(new Event('focus'));
  }
  const setTopH = () => document.documentElement.style.setProperty('--top-h', `${$('.top')?.offsetHeight ?? 130}px`);
  setTopH();
  addEventListener('resize', setTopH);

  function layout() {
    const on = splitOn();
    document.body.classList.toggle('split', on);
    splitBtn.setAttribute('aria-pressed', String(on));
    splitBtn.textContent = on ? '並べるのをやめる' : '本文と並べて見る';
    const shown = on ? ['text', right] : [current];
    for (const [k, v] of Object.entries(views)) v.hidden = !shown.includes(k);
    $$('.tabs a').forEach((a) => (shown.includes(a.dataset.tab) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    if (!on) buildToc(current);
    else updateProgress();
    setTopH();
  }
  function showView(name) {
    if (!views[name]) name = 'text';
    current = name;
    if (name !== 'text') right = name;
    store.set(`nodejs-course-${key}-view`, name);
    if (views[right]) store.set(`nodejs-course-${key}-right`, right);
    layout();
  }
  let lastActive = null; // 今読んでいる見出し（並べ始めたときに、同じ所を出すため）
  function reveal(el) {
    el.closest('details')?.setAttribute('open', '');
    requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
  }
  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (views[h]) {
      showView(h);
      if (splitOn()) views[h].scrollTop = 0; else window.scrollTo(0, 0);
      return;
    }
    const el = h && document.getElementById(h);
    if (el) {
      const v = el.closest('[data-view]');
      if (v) showView(v.dataset.view);
      reveal(el);
      return;
    }
    showView(store.get(`nodejs-course-${key}-view`, 'text'));
  }
  splitBtn.addEventListener('click', () => {
    split = !splitOn();
    store.set('nodejs-course-split', split);
    const keep = lastActive;
    layout();
    if (keep && !keep.closest('[hidden]')) keep.scrollIntoView({ block: 'start' });
  });
  wide.addEventListener('change', layout);
  addEventListener('hashchange', route);
  route();

  // 目次の「今読んでいる所」
  const obs = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      lastActive = e.target;
      $$('a', tocList).forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${e.target.id}`));
    }
  }, { rootMargin: '-130px 0px -65% 0px' });
  $$('h2[id], h3[id], .ex[id], .sample[id], .g-item[id]').forEach((el) => obs.observe(el));

  // 狭い画面の目次
  const tt = $('#toc-toggle'), toc = $('#toc');
  if (tt && toc) {
    const close = () => { toc.classList.remove('open'); tt.setAttribute('aria-expanded', 'false'); tt.textContent = '目次を開く'; };
    tt.addEventListener('click', () => { const o = toc.classList.toggle('open'); tt.setAttribute('aria-expanded', String(o)); tt.textContent = o ? '目次を閉じる' : '目次を開く'; });
    toc.addEventListener('click', (e) => { if (e.target.closest('a') && matchMedia('(max-width: 900px)').matches) close(); });
  }
}

window.Course = { $, $$, wait, esc, store, reduceMotion, init, hlJs };
})();
