/* 教材の HTML 版で、どの章でも使う動き（html-assets/README.md）。
   章の html/chNN.js が、再生するターミナルの中身（sims）と用語（glossary）を渡して Course.init() を呼ぶ。
   ここにあるもの: コードの色付けとコピー / ターミナルの再生 / ステップで進む図 / 用語の説明 /
   「やった」「できた」の印 / タブ・目次・並べて見る / 教材全体を探す（search-index.js）。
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
    + `<div class="links">${g.ref ? `<a href="${g.ref}">くわしくは ${esc(g.refLabel || '本文')}</a>` : ''}${inView ? '' : `<a href="#g-${g.id}">用語集で見る</a>`}<a href="#" data-find="${esc(g.term)}">ほかの章でも探す</a></div>`;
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

/* ------------------------------------------------------------ 教材全体を探す */
// 索引は html-assets/search-index.js（gen/search.py が作る）。大きいので、初めて探すときに <script> で読む（file:// でも読める）。
// 結果を選ぶと、そのページのその節へ移り、探した語に印（<mark class="find-hl">）を付ける。
// 別のページへ移るときは、探した語を localStorage に置いて、移った先のページで印を付ける。
const ASSETS = (() => {
  const src = document.currentScript?.src || '';
  return src ? src.replace(/[^/]*$/, '') : '';
})();
const SITE_ROOT = ASSETS ? new URL('../', ASSETS).href : '';
const HL_KEY = 'nodejs-course-find-hl';
let indexPromise = null;
function loadIndex() {
  if (window.COURSE_SEARCH) return Promise.resolve(window.COURSE_SEARCH);
  if (!indexPromise) {
    indexPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `${ASSETS}search-index.js`;
      s.onload = () => (window.COURSE_SEARCH ? resolve(window.COURSE_SEARCH) : reject(new Error('索引が空です')));
      s.onerror = () => { indexPromise = null; reject(new Error('索引（html-assets/search-index.js）を読めませんでした')); };
      document.head.append(s);
    });
  }
  return indexPromise;
}
const fold = (s) => String(s).normalize('NFKC').toLowerCase();
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
let prepared = null;
function prepare(data) {
  if (prepared) return prepared;
  const secs = data.secs.map(([p, id, title, text, kind, depth]) => ({ p, id, title, text, kind, depth, ft: fold(title), fx: fold(text) }));
  const terms = data.terms.map(([p, term, en, match, short, ref, refLabel, main]) => ({ p, term, en, match, short, ref, refLabel, main, keys: [term, en, ...match].filter(Boolean).map(fold) }));
  prepared = { pages: data.pages, secs, terms };
  return prepared;
}
// 1つの語を、用語集で同じものを指す語に広げる（redirect → リダイレクト も探す）
function alternatives(tok, terms) {
  const alts = new Set([tok]);
  for (const t of terms) if (t.keys.includes(tok)) for (const k of t.keys) if (k.length >= 2) alts.add(k);
  return [...alts];
}
function search(db, q, { scope = 'all', here = -1 } = {}) {
  const toks = fold(q).split(/[\s　]+/).filter(Boolean);
  if (!toks.length) return { toks, groups: [], terms: [], secs: [] };
  const groups = toks.map((t) => alternatives(t, db.terms));
  const inScope = (p) => scope === 'all' || here < 0 || (scope === 'before' ? p <= here : p === here);
  const termHits = db.terms.filter((t) => inScope(t.p) && groups.every((g) => g.some((a) => t.keys.some((k) => k.includes(a)))));
  // 同じ名前の用語は、章の順に1つにまとめる（どの章で説明したかを並べる）
  const byName = new Map();
  for (const t of termHits) {
    const k = `${fold(t.term)}|${fold(t.en)}`;
    if (!byName.has(k)) byName.set(k, []);
    byName.get(k).push(t);
  }
  const exact = (list) => list.some((t) => groups.length === 1 && groups[0].some((a) => t.keys.includes(a)));
  const terms = [...byName.values()].sort((a, b) => Number(exact(b)) - Number(exact(a)) || a[0].p - b[0].p).slice(0, 12);
  const secs = [];
  for (const s of db.secs) {
    if (!inScope(s.p)) continue;
    let score = 0, ok = true;
    for (const g of groups) {
      let best = 0;
      for (const a of g) {
        let n = 0;
        if (s.ft.includes(a)) n += 12;
        let i = s.fx.indexOf(a), c = 0;
        while (i >= 0 && c < 6) { c++; i = s.fx.indexOf(a, i + a.length); }
        n += c;
        if (n > best) best = n;
      }
      if (!best) { ok = false; break; }
      score += best;
    }
    if (ok) secs.push({ s, score: score - (s.kind === 'e' ? 2 : 0) });
  }
  return { toks, groups, terms, secs };
}
function snippet(s, flat) {
  const re = new RegExp(flat.map(reEsc).sort((a, b) => b.length - a.length).join('|'), 'gi');
  const f = s.fx;
  let at = -1;
  for (const a of flat) { const i = f.indexOf(a); if (i >= 0 && (at < 0 || i < at)) at = i; }
  // fold は NFKC なので、元の文字列と位置がずれることがある。だいたいの所から切り出す
  const start = Math.max(0, at - 36);
  let t = s.text.slice(start, start + 140);
  if (start > 0) t = '…' + t;
  if (start + 140 < s.text.length) t += '…';
  const out = [];
  let last = 0;
  t.replace(re, (m, i) => { out.push(esc(t.slice(last, i)), `<mark>${esc(m)}</mark>`); last = i + m.length; return m; });
  out.push(esc(t.slice(last)));
  return out.join('');
}
function hrefOf(db, p, id) { return `${SITE_ROOT}${db.pages[p][0]}${id ? `#${id}` : ''}`; }
function herePage(db) {
  const here = decodeURIComponent(location.href.split('#')[0].split('?')[0]);
  return db.pages.findIndex(([rel]) => here.endsWith(`/${rel}`) || here.endsWith(`/${rel.replace(/index\.html$/, '')}`));
}
// 印を付ける: 見出しの節（次の同じか上の深さの見出しまで）か、練習問題の .ex の中の文字
function sectionNodes(el) {
  if (!el) return [];
  if (!/^H[23]$/.test(el.tagName)) return [el];
  const stop = el.tagName === 'H2' ? /^H2$/ : /^H[23]$/;
  const nodes = [el];
  for (let n = el.nextElementSibling; n && !stop.test(n.tagName); n = n.nextElementSibling) nodes.push(n);
  return nodes;
}
const HL_SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'BUTTON', 'SELECT', 'INPUT', 'SVG']);
function clearHighlights() {
  for (const m of $$('mark.find-hl')) m.replaceWith(document.createTextNode(m.textContent));
  document.body.normalize?.();
}
function highlight(el, words) {
  clearHighlights();
  const ws = [...new Set(words.filter((w) => w))].sort((a, b) => b.length - a.length);
  if (!el || !ws.length) return null;
  const re = new RegExp(ws.map(reEsc).join('|'), 'gi');
  let first = null;
  for (const root of sectionNodes(el)) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement.closest('script,style,textarea,button,select,svg,.find') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    const texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);
    for (const node of texts) {
      const t = node.data.normalize('NFKC');
      if (t.length !== node.data.length) continue; // 全角などで長さが変わる所は、印を付けない（位置がずれるため）
      re.lastIndex = 0;
      if (!re.test(t)) continue;
      re.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let last = 0;
      for (const m of t.matchAll(re)) {
        frag.append(node.data.slice(last, m.index));
        const mark = document.createElement('mark');
        mark.className = 'find-hl';
        mark.textContent = node.data.slice(m.index, m.index + m[0].length);
        frag.append(mark);
        if (!first && !mark.closest?.('details:not([open])')) first = mark;
        last = m.index + m[0].length;
      }
      frag.append(node.data.slice(last));
      node.replaceWith(frag);
      if (!first) first = $$('mark.find-hl').find((x) => !x.closest('details:not([open])')) || null;
    }
  }
  return first;
}
function applyPendingHighlight() {
  const hint = store.get(HL_KEY, null);
  if (!hint || Date.now() - hint.t > 60000) return;
  store.set(HL_KEY, null);
  const id = decodeURIComponent(location.hash.slice(1));
  if (id !== hint.id) return;
  const el = document.getElementById(id);
  const first = highlight(el, hint.words);
  if (first) setTimeout(() => first.scrollIntoView({ block: 'center' }), 60);
}

// 探す画面（章のページでは <dialog>、教材の入り口では、ページの中にそのまま置く）
function finderHtml(inline) {
  return `<div class="find${inline ? ' inline' : ''}">
<div class="find-head">
  <input type="search" class="find-q" placeholder="語を入れる（例: リダイレクト、redirect、ETag、useEffect）" aria-label="教材全体で探す語" autocomplete="off">
  ${inline ? '' : '<button type="button" class="btn find-close">閉じる</button>'}
</div>
<div class="find-opts">
  ${inline ? '' : `<label>範囲 <select class="find-scope"><option value="all">教材全体</option><option value="before">この章まで（前の章を見返す）</option><option value="here">この章だけ</option></select></label>`}
  <label>並べ方 <select class="find-sort"><option value="score">よく合う順</option><option value="order">章の順</option></select></label>
  <span class="find-status" role="status"></span>
</div>
<div class="find-terms"></div>
<ol class="find-results"></ol>
<button type="button" class="btn find-more" hidden>さらに表示</button>
<details class="find-help"><summary>探し方</summary><ul>
<li>本文の見出しと文、練習問題の問題文、各章の用語集から探します。空白で区切ると、全部を含む節だけが出ます（例: <code>Cookie SameSite</code>）。</li>
<li>用語集にある語は、日本語と英語のどちらで探しても同じものが出ます（<code>redirect</code> で「リダイレクト」も探す）。</li>
<li>上の「用語」は、その語を<b>説明している節</b>です。同じ語が何章かで説明されているときは、章の順に並びます。</li>
<li>結果を選ぶと、その節へ移り、探した語に色が付きます。キーボードなら <kbd>/</kbd> で開き、<kbd>↓</kbd> で結果に移れます。</li>
</ul></details>
</div>`;
}
function setupFinderUi(root, { inline = false, onGo = null } = {}) {
  const q = $('.find-q', root), scopeSel = $('.find-scope', root), sortSel = $('.find-sort', root);
  const status = $('.find-status', root), termsBox = $('.find-terms', root), list = $('.find-results', root), more = $('.find-more', root);
  if (scopeSel) scopeSel.value = store.get('nodejs-course-find-scope', 'all');
  sortSel.value = store.get('nodejs-course-find-sort', 'score');
  let db = null, here = -1, shown = 30, lastRes = null, timer = 0;
  const label = (p) => `${db.pages[p][3]}${db.pages[p][3] === '成果物' ? `（${db.pages[p][1].replace(/^(第\d+部).*/, '$1')}）` : ''}`;
  function go(e, a) {
    const words = (a.dataset.words || '').split('\u0001');
    const p = Number(a.dataset.p), id = a.dataset.id;
    store.set('nodejs-course-find-last', q.value);
    if (p === here) {
      e.preventDefault();
      onGo?.();
      if (location.hash !== `#${id}`) location.hash = id;
      const el = document.getElementById(id);
      setTimeout(() => { const first = highlight(el, words); (first || el)?.scrollIntoView({ block: first ? 'center' : 'start' }); }, 80);
      return;
    }
    store.set(HL_KEY, { id, words, t: Date.now() });
  }
  function render() {
    if (!db) return;
    const res = lastRes;
    const flat = res.groups.flat();
    const wordsAttr = esc(flat.join('\u0001'));
    if (!res.toks.length) { status.textContent = ''; termsBox.innerHTML = ''; list.innerHTML = ''; more.hidden = true; return; }
    termsBox.innerHTML = res.terms.length ? `<h3>用語（説明している節）</h3><ul>${res.terms.map((g) => {
      const t = g[0];
      const link = (x) => `<a href="${esc(hrefOf(db, x.p, x.ref))}" data-p="${x.p}" data-id="${esc(x.ref)}" data-words="${wordsAttr}">${esc(label(x.p))}${x.refLabel ? ` ${esc(x.refLabel)}` : ''}</a>${x.p === here ? '<span class="find-here">この章</span>' : ''}`;
      // 章によって説明が違う（同じ「リダイレクト」でも、第1章はシェル、第7章は HTTP）ときは、章ごとに説明を並べる
      const same = g.every((x) => x.short === t.short);
      const body = same
        ? `<span class="find-short">${esc(t.short)}</span><span class="find-where">${g.map(link).join('、')}</span>`
        : `<ul class="find-each">${g.map((x) => `<li>${link(x)}<span class="find-short">${esc(x.short)}</span></li>`).join('')}</ul>`;
      return `<li><span class="find-term">${esc(t.term)}${t.en && fold(t.en) !== fold(t.term) ? `<span class="g-en">${esc(t.en)}</span>` : ''}</span>${body}</li>`;
    }).join('')}</ul>` : '';
    const secs = [...res.secs].sort(sortSel.value === 'order' ? (a, b) => a.s.p - b.s.p : (a, b) => b.score - a.score || a.s.p - b.s.p);
    status.textContent = secs.length ? `節 ${secs.length} か所${res.groups.some((g) => g.length > 1) ? `（${res.groups.filter((g) => g.length > 1).map((g) => g.join(' / ')).join('、')} も探しました）` : ''}` : '見つかりませんでした。別の言い方（日本語・英語）でも探してみてください。';
    list.innerHTML = secs.slice(0, shown).map(({ s }) => {
      const page = db.pages[s.p];
      const kind = s.kind === 'e' ? '<span class="find-kind">練習問題</span>' : '';
      return `<li><a href="${esc(hrefOf(db, s.p, s.id))}" data-p="${s.p}" data-id="${esc(s.id)}" data-words="${wordsAttr}">`
        + `<span class="find-where-line">${esc(page[2])}${s.p === here ? '<span class="find-here">この章</span>' : ''}</span>`
        + `<span class="find-title">${kind}${esc(s.title || '（見出しなし）')}</span>`
        + `<span class="find-snip">${snippet(s, flat)}</span></a></li>`;
    }).join('');
    more.hidden = secs.length <= shown;
  }
  function run() {
    if (!db) return;
    shown = 30;
    lastRes = search(db, q.value, { scope: scopeSel?.value || 'all', here });
    render();
  }
  const ready = loadIndex().then((data) => { db = prepare(data); here = herePage(db); if (here < 0 && scopeSel) scopeSel.disabled = true; run(); return db; })
    .catch((err) => { status.textContent = err.message; });
  status.textContent = '索引を読んでいます…';
  q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 120); });
  q.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { const a = $('a', termsBox) || $('a', list); if (a) { e.preventDefault(); a.focus(); } } });
  root.addEventListener('keydown', (e) => {
    if (!['ArrowDown', 'ArrowUp'].includes(e.key) || !e.target.matches('.find-terms a, .find-results a')) return;
    const all = $$('.find-terms a, .find-results a', root);
    const i = all.indexOf(e.target);
    const n = all[i + (e.key === 'ArrowDown' ? 1 : -1)];
    e.preventDefault();
    (n || q).focus();
  });
  scopeSel?.addEventListener('change', () => { store.set('nodejs-course-find-scope', scopeSel.value); run(); });
  sortSel.addEventListener('change', () => { store.set('nodejs-course-find-sort', sortSel.value); render(); });
  more.addEventListener('click', () => { shown += 50; render(); });
  root.addEventListener('click', (e) => { const a = e.target.closest('a[data-p]'); if (a) go(e, a); });
  return { q, ready, set(v) { q.value = v; run(); } };
}
function setupFinder() {
  const row = $('.title-row');
  if (!row || !ASSETS) return;
  // 上の帯に「教材全体を探す」と、教材の入り口（目次）へのリンク
  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'btn find-open';
  open.innerHTML = '教材全体を探す <kbd>/</kbd>';
  open.title = '前の章で学んだことを、教材全体から探します（キーボードの / でも開けます）';
  row.append(open);
  const crumb = $('.crumb');
  if (crumb && !$('a.home-link', crumb)) crumb.insertAdjacentHTML('afterbegin', `<a class="home-link" href="${esc(SITE_ROOT)}index.html">教材の目次</a> ／ `);
  const dlg = document.createElement('dialog');
  dlg.className = 'find-dialog';
  dlg.setAttribute('aria-label', '教材全体を探す');
  dlg.innerHTML = finderHtml(false);
  document.body.append(dlg);
  let ui = null;
  function show(prefill) {
    if (!ui) ui = setupFinderUi(dlg, { onGo: () => dlg.close() });
    if (!dlg.open) dlg.showModal();
    const sel = String(getSelection?.() || '').trim();
    const v = prefill ?? (sel && sel.length <= 40 && !sel.includes('\n') ? sel : null);
    if (v) ui.set(v);
    else if (!ui.q.value) ui.set(store.get('nodejs-course-find-last', ''));
    ui.q.focus();
    ui.q.select();
  }
  open.addEventListener('click', () => show());
  $('.find-close', dlg).addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || dlg.open) return;
    if (e.target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"], .repl-lab, .runner')) return;
    e.preventDefault();
    show();
  });
  // 用語の説明の「教材全体で探す」
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-find]');
    if (!a) return;
    e.preventDefault();
    show(a.dataset.find);
  });
  applyPendingHighlight();
}


/* ------------------------------------------------------------ 前の章・次の章 */
// 読む順のページの一覧は html-assets/course-pages.js（gen/search.py が作る）。上の帯と、本文などの最後の .pager に出す。
// Markdown の「前・次」のリンクは README.md を指すことがあるので、HTML 版ではこの一覧から作り直す。
function loadPages() {
  if (window.COURSE_PAGES) return Promise.resolve(window.COURSE_PAGES);
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = `${ASSETS}course-pages.js`;
    s.onload = () => (window.COURSE_PAGES ? resolve(window.COURSE_PAGES) : reject(new Error('empty')));
    s.onerror = reject;
    document.head.append(s);
  });
}
function pageName(pg) {
  // 章は「第17章 題名」、成果物は「第4部の成果物 …」（題名に部が無ければ足す）
  const [, part, title] = pg;
  return /^第\d+章/.test(title) || /^第\d+部/.test(title) ? title : `${part.replace(/^(第\d+部).*/, '$1')}の成果物 ${title}`;
}
function shortName(pg) {
  const [, part, , short] = pg;
  return short === '成果物' ? `${part.replace(/^(第\d+部).*/, '$1')}の成果物` : short;
}
function setupChapterNav() {
  if (!ASSETS) return;
  loadPages().then((pages) => {
    const here = herePage({ pages });
    if (here < 0) return;
    const prev = pages[here - 1], next = pages[here + 1];
    const href = (pg) => `${SITE_ROOT}${pg[0]}`;
    // 上の帯: 短い名前だけ（題名は title に）
    const row = $('.title-row');
    if (row && !$('.chapnav', row)) {
      const nav = document.createElement('nav');
      nav.className = 'chapnav';
      nav.setAttribute('aria-label', '前の章・次の章');
      nav.innerHTML = (prev ? `<a class="btn" rel="prev" href="${esc(href(prev))}" title="前: ${esc(pageName(prev))}">← ${esc(shortName(prev))}</a>` : '')
        + (next ? `<a class="btn" rel="next" href="${esc(href(next))}" title="次: ${esc(pageName(next))}">${esc(shortName(next))} →</a>` : '');
      const open = $('.find-open', row);
      if (open) open.before(nav); else row.append(nav);
    }
    // 最後の「前・次」: 題名まで出す
    const pagerHtml = `${prev ? `<a rel="prev" href="${esc(href(prev))}">← 前: ${esc(pageName(prev))}</a>` : '<span></span>'}`
      + `<a href="${esc(SITE_ROOT)}index.html">教材の目次</a>`
      + `${next ? `<a rel="next" href="${esc(href(next))}">次: ${esc(pageName(next))} →</a>` : '<span></span>'}`;
    const textArticle = $('#view-text article') || $('#view-text');
    if (textArticle && !$('.pager', textArticle)) textArticle.insertAdjacentHTML('beforeend', '<div class="pager"></div>');
    for (const p of $$('.pager')) { p.innerHTML = pagerHtml; p.classList.add('chap-pager'); }
  }).catch(() => { /* 一覧が読めなければ、元の .pager のまま */ });
}

/* ------------------------------------------------------------ 教材の入り口（ルートの index.html） */
function home() {
  const box = $('#home-find');
  const listBox = $('#home-list');
  if (box) { box.innerHTML = finderHtml(true); setupFinderUi(box, {}).q.focus(); }
  loadIndex().then((data) => {
    if (!listBox) return;
    const parts = [];
    for (const [rel, part, title] of data.pages) {
      let g = parts.at(-1);
      if (!g || g.part !== part) { g = { part, rel: rel.split('/')[0], items: [] }; parts.push(g); }
      g.items.push([rel, title]);
    }
    listBox.innerHTML = parts.map((g) => `<section class="home-part"><h2>${esc(g.part)}</h2><ol>${g.items.map(([rel, title]) => `<li><a href="${esc(rel)}">${esc(title)}</a></li>`).join('')}</ol></section>`).join('');
  }).catch((err) => { if (listBox) listBox.textContent = err.message; });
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
  setupFinder();
  setupChapterNav();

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

window.Course = { $, $$, wait, esc, store, reduceMotion, init, hlJs, home, loadIndex };
})();
