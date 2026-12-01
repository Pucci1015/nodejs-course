/* 第21章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch21/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s3-1-1": {"label": "3.1節 node escape.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node escape.mjs"], [0, "w", 250], [0, "o", "HTML の &lt;p&gt; と &lt;div&gt; の違い"], [0, "o", "Tom &amp; Jerry の作り方"], [0, "o", "&quot;段落&quot; と &#39;まとまり&#39;"], [0, "o", "1回 : a &amp; b"], [0, "o", "2回 : a &amp;amp; b"]]},
  "te-s4-1": {"label": "4節 node tag-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node tag-demo.mjs"], [0, "w", 250], [0, "o", "[ '<p>', '</p><p>', '</p>' ] [ 'Tom & Jerry', 42 ]"], [0, "o", "<p>Tom &amp; &lt;Jerry&gt;</p>"], [0, "o", "<ul>&lt;li&gt;a &amp;amp; b&lt;/li&gt;&lt;li&gt;c&lt;/li&gt;</ul>"]]},
  "te-s5-1": {"label": "5節 node book-page.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node book-page.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl http://127.0.0.1:9216/"], [0, "w", 250], [0, "o", "<!doctype html>"], [0, "o", "..."], [0, "o", "  <ul><li title=\"&quot;段落&quot; と &quot;まとまり&quot;\">HTML の &lt;p&gt; と &lt;div&gt; の違い <strong>読了</strong></li><li title=\"R&amp;D の話\">Tom &amp; Jerry の作り方</li><li title=\"a &gt; b のとき\">1 &lt; 2 は正しい</li></ul>"], [0, "o", "..."]]},
  "ex-ex1-1": {"label": "問題1 node --test escape-html.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test escape-html.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test comment-list.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test comment-list.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node --test select-box.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test select-box.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "escape", "term": "エスケープ", "en": "escape", "match": ["エスケープ"], "mark": false, "ref": "#s3-1", "refLabel": "3.1節", "short": "特別な意味を持つ文字を、ただの文字として表示される形に置き換えること。HTML では <code>&lt;</code> を <code>&amp;lt;</code> にする、など。"},
  {"id": "jinja", "term": "Jinja2", "match": ["Jinja2"], "ref": "#s1", "refLabel": "1節", "short": "Flask が使うテンプレートエンジン。<code>{{ }}</code> の値を自動でエスケープする。"},
  {"id": "tplengine", "term": "テンプレートエンジン", "en": "template engine", "match": ["テンプレートエンジン"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "HTML の中に <code>{{ 値 }}</code> や <code>{% for %}</code> を書いたファイルと、データから、HTML を作る道具。"},
  {"id": "dom", "term": "DOM", "en": "Document Object Model", "match": ["DOM"], "ref": "#s2", "refLabel": "2節", "short": "ブラウザが HTML を読んで作る、要素の木。DevTools の Elements に見えるのは、これ。"},
  {"id": "xss", "term": "XSS", "en": "Cross-Site Scripting", "match": ["XSS"], "ref": "#s2-1", "refLabel": "2.1節", "short": "利用者が書いた文字が HTML として読まれ、ほかの人のブラウザで、作った人の意図しない動きをしてしまう問題（クロスサイトスクリプティング）。第10部で詳しく扱う。"},
  {"id": "entity", "term": "文字参照", "en": "character reference", "match": ["&amp", "lt"], "ref": "#s3-1", "refLabel": "3.1節", "short": "<code>&amp;lt;</code>・<code>&amp;amp;</code> のように、<code>&amp;</code> で始まり <code>;</code> で終わる書き方。ブラウザは1文字に戻して表示する。"},
  {"id": "quoteattr", "term": "属性の引用符", "en": "attribute quotes", "match": ["引用符で囲む"], "ref": "#s3-2", "refLabel": "3.2節", "short": "属性の値を <code>\"</code> で囲むこと。囲まないと、空白などで値が途中で終わり、別の属性として読まれる。"},
  {"id": "taggedtpl", "term": "タグ付きテンプレート", "en": "tagged template", "match": ["タグ付きテンプレート"], "ref": "#s4", "refLabel": "4節", "short": "<code>html`…${値}…`</code> のように、テンプレートリテラルの前に関数名を書く書き方。関数が、文字の部分と値を別々に受け取る。"},
  {"id": "safehtml", "term": "SafeHtml", "match": ["SafeHtml"], "ref": "#s4-1", "refLabel": "4.1節", "short": "「もうエスケープ済みの HTML」の印を付けた入れ物。<code>html</code> タグは、これをもう一度エスケープしない。"},
  {"id": "doubleesc", "term": "二重のエスケープ", "en": "double escaping", "match": ["二重のエスケープ"], "ref": "#s4-1", "refLabel": "4.1節", "short": "エスケープ済みの文字を、もう一度エスケープしてしまうこと。<code>&amp;lt;</code> がそのまま画面に見えてしまう。"},
  {"id": "rawhtml", "term": "raw", "match": ["raw"], "ref": "#s4-2", "refLabel": "4.2節", "short": "中身をエスケープせずに入れる印を付ける関数。自分で確かめた HTML にだけ使う。"},
  {"id": "token", "term": "トークン", "en": "token", "match": ["トークン"], "ref": "#s6", "refLabel": "6節", "short": "テンプレートを分けた1つ1つのかたまり（ふつうの文字、<code>{{ … }}</code>、<code>{% … %}</code>）。"},
  {"id": "ast", "term": "木（構文木）", "en": "syntax tree", "match": ["木にする"], "ref": "#s6", "refLabel": "6節", "short": "<code>{% for %}</code> と <code>{% endfor %}</code> の間を1つの枝にまとめた、入れ子の構造。これをたどって HTML を作る。"},
  {"id": "u2028", "term": "U+2028・U+2029", "en": "LINE SEPARATOR / PARAGRAPH SEPARATOR", "match": ["U+2028"], "ref": "#s7", "refLabel": "7節", "short": "行の区切りを表す特別な文字。古い JavaScript では文字列の中にそのまま書けなかったので、<code> </code> の形にする。"},
  {"id": "csp", "term": "CSP", "en": "Content-Security-Policy", "match": ["CSP"], "ref": "#s8", "refLabel": "8節", "short": "「このページで動かしてよいスクリプトや、読んでよい画像の場所」をブラウザに伝えるヘッダ。エスケープの漏れがあっても被害を小さくする、もう一枚の守り。"},
  {"id": "nonce", "term": "nonce", "match": ["nonce"], "ref": "#s8", "refLabel": "8節", "short": "リクエストごとに作る使い捨ての乱数。CSP と <code>&lt;script nonce=\"…\"&gt;</code> に同じ値を書き、その script だけを動かす。"}
];

Course.init({ key: 'ch21', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */
/* 本文の mini-html.mjs と、練習問題の解答（html-helpers.mjs・template.mjs）をそのまま使う */
// 値を自動でエスケープする html タグ（第21章 4節。練習問題と模範解答でも使う）
//
//   html`<p>${name}</p>`          name は自動でエスケープされる
//   html`<ul>${items.map((i) => html`<li>${i}</li>`)}</ul>`   配列はつなぐ。html`` の結果は、もうエスケープしない
//   raw('<b>自分で書いた HTML</b>')   中身を自分で確かめたものだけ

/** エスケープ済みの HTML であることの印 */
class SafeHtml {
  constructor(value) {
    this.value = value;
  }
  toString() {
    return this.value;
  }
}

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** HTML の文字と、引用符で囲んだ属性の値に入れてよい形にする */
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ESC[c]);
}

/** 自分で確かめた HTML を、エスケープせずに入れる印を付ける */
const raw = (value) => new SafeHtml(String(value));

function render(value) {
  if (value === null || value === undefined || value === false) return ''; // 「何も出さない」ための値
  if (value instanceof SafeHtml) return value.value;
  if (Array.isArray(value)) return value.map(render).join('');
  return escapeHtml(value);
}

/** タグ付きテンプレート。${} の中の値だけをエスケープし、テンプレートの文字はそのまま */
function html(strings, ...values) {
  let out = strings[0];
  for (let i = 0; i < values.length; i++) out += render(values[i]) + strings[i + 1];
  return new SafeHtml(out);
}
// 練習問題5の模範解答

// 修正: 属性名に使ってよい文字を決める（空白・引用符・> ・= ・/ などは不可）
const ATTR_NAME = /^[A-Za-z_:][-A-Za-z0-9_:.]*$/;

// 追加: class の値を、配列・オブジェクトから文字列にする
function classValue(v) {
  if (Array.isArray(v)) return v.filter(Boolean).join(' ');
  if (v && typeof v === 'object') return Object.keys(v).filter((k) => v[k]).join(' ');
  return v;
}

function attrs(obj) {
  let out = '';
  for (const [name, value] of Object.entries(obj)) {
    if (!ATTR_NAME.test(name)) throw new TypeError(`属性名に使えない文字があります: ${JSON.stringify(name)}`);
    const v = name === 'class' ? classValue(value) : value;
    if (v === false || v === null || v === undefined) continue;
    if (name === 'class' && v === '') continue; // 追加: 空の class は書かない
    if (v === true) out += ` ${name}`; // 追加: 真偽の属性は名前だけ
    else out += ` ${name}="${escapeHtml(v)}"`; // 修正: 引用符で囲んで、エスケープする
  }
  return new SafeHtml(out);
}

const ALLOWED = new Set(['http:', 'https:', 'mailto:']);

function safeUrl(url) {
  const s = String(url);
  // 追加: ブラウザは URL の前後の空白と、途中のタブ・改行を取り除いてから読む。同じようにしてから scheme を見る
  const cleaned = s.replace(/^[\u0000-\u0020]+/, '').replace(/[\t\n\r]/g, '');
  // scheme は「英字で始まり、英数字と + - . が続き、: で終わる」もの。/ ? # より前にあるときだけ
  const m = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(cleaned);
  if (!m) return s; // scheme が無い = 相対 URL
  return ALLOWED.has(`${m[1].toLowerCase()}:`) ? s : '#';
}

function jsonForScript(value) {
  const json = JSON.stringify(value) ?? 'null'; // 追加: undefined は JSON にならない
  // 修正: </script> や <!-- で script が終わらないように、< > & を \uXXXX にする
  //       U+2028・U+2029 は、古い JavaScript では文字列の中に書けなかった文字
  const safe = json.replace(/[<>&\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
  return new SafeHtml(safe);
}

function queryString(params) {
  // 修正: URLSearchParams にエンコードを任せる（空白は +、& や = は %26・%3D）
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === null || v === undefined) continue;
    sp.append(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}

{ escapeHtml };
// 練習問題7の模範解答
// 方針: 「トークンに分ける → 木にする（parse） → 木をたどって文字を作る（render）」の3段
//       テンプレートの文字を JavaScript として実行する（eval・new Function）ことはしない

// TemplateError と tokenize は、問題のファイルと同じ
class TemplateError extends Error {
  constructor(message, line) {
    super(`${line} 行目: ${message}`);
    this.name = 'TemplateError';
    this.line = line;
  }
}

/**
 * テンプレートの文字を、トークンの配列に分ける（ここは、できている）
 *   { type: 'text', value, line }     ふつうの文字
 *   { type: 'output', expr, line }    {{ … }} の中身（前後の空白は取る）
 *   { type: 'tag', expr, line }       {% … %} の中身
 */
function tokenize(source) {
  const tokens = [];
  const re = /\{\{|\{%|\{#/g;
  let pos = 0;
  let line = 1;
  const countLines = (s) => (s.match(/\n/g) ?? []).length;
  for (let m = re.exec(source); m; m = re.exec(source)) {
    const text = source.slice(pos, m.index);
    if (text) tokens.push({ type: 'text', value: text, line });
    line += countLines(text);
    const close = { '{{': '}}', '{%': '%}', '{#': '#}' }[m[0]];
    const end = source.indexOf(close, m.index + 2);
    if (end === -1) throw new TemplateError(`${m[0]} が閉じていません`, line);
    const inner = source.slice(m.index + 2, end);
    if (m[0] === '{{') tokens.push({ type: 'output', expr: inner.trim(), line });
    if (m[0] === '{%') tokens.push({ type: 'tag', expr: inner.trim(), line });
    line += countLines(inner);
    pos = end + 2;
    re.lastIndex = pos;
  }
  if (pos < source.length) tokens.push({ type: 'text', value: source.slice(pos), line });
  return tokens;
}


const PATH = /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$/;

// 追加: フィルタ。名前 → 関数。raw だけは「エスケープしない」という印
const FILTERS = {
  upper: (v) => (v === null || v === undefined ? v : String(v).toUpperCase()),
  length: (v) => (v === null || v === undefined ? 0 : (v.length ?? Object.keys(v).length)),
};

function parsePath(expr, line) {
  if (!PATH.test(expr)) throw new TemplateError(`名前として読めません: ${JSON.stringify(expr)}`, line);
  return expr.split('.');
}

function parseOutput({ expr, line }) {
  const [first, ...rest] = expr.split('|').map((s) => s.trim());
  const filters = rest.map((f) => {
    if (f !== 'raw' && !Object.hasOwn(FILTERS, f)) throw new TemplateError(`知らないフィルタです: ${f}`, line);
    return f;
  });
  return { type: 'output', path: parsePath(first, line), filters, line };
}

// 追加: トークンの並びを木にする。開いたブロック（if・for）をスタックに積んで、閉じたら外す
function parse(tokens) {
  const root = { type: 'root', children: [] };
  const stack = [root];
  const top = () => stack[stack.length - 1];
  const add = (node) => (top().inElse ? top().elseChildren : top().children).push(node);

  for (const tok of tokens) {
    if (tok.type === 'text') add({ type: 'text', value: tok.value });
    else if (tok.type === 'output') add(parseOutput(tok));
    else {
      const words = tok.expr.split(/\s+/);
      const [kw] = words;
      if (kw === 'if' && words.length === 2) {
        const node = { type: 'if', path: parsePath(words[1], tok.line), children: [], elseChildren: [], line: tok.line };
        add(node);
        stack.push(node);
      } else if (kw === 'for' && words.length === 4 && words[2] === 'in') {
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(words[1]) || words[1] === 'loop') throw new TemplateError(`for の変数名に使えません: ${words[1]}`, tok.line);
        const node = { type: 'for', name: words[1], path: parsePath(words[3], tok.line), children: [], elseChildren: [], line: tok.line };
        add(node);
        stack.push(node);
      } else if (kw === 'else' && words.length === 1) {
        if (stack.length === 1 || top().inElse) throw new TemplateError('else の場所がおかしいです', tok.line);
        top().inElse = true;
      } else if ((kw === 'endif' || kw === 'endfor') && words.length === 1) {
        const want = kw === 'endif' ? 'if' : 'for';
        if (top().type !== want) throw new TemplateError(`${kw} に対応する ${want} がありません`, tok.line);
        stack.pop();
      } else {
        throw new TemplateError(`知らないタグです: {% ${tok.expr} %}`, tok.line);
      }
    }
  }
  if (stack.length > 1) throw new TemplateError(`${top().type} が閉じていません（end${top().type} が無い）`, top().line);
  return root;
}

// 追加: 名前を探す。内側の for の変数から順に。自分のキー（Object.hasOwn）だけをたどる
//       （constructor や __proto__ のような、プロトタイプの先にあるものは見せない）
function lookup(scopes, path) {
  let found = false;
  let value;
  for (let i = scopes.length - 1; i >= 0; i--) {
    if (Object.hasOwn(scopes[i], path[0])) {
      value = scopes[i][path[0]];
      found = true;
      break;
    }
  }
  if (!found) return undefined;
  for (const key of path.slice(1)) {
    if (value === null || value === undefined || !Object.hasOwn(Object(value), key)) return undefined;
    value = value[key];
  }
  return value;
}

const truthy = (v) => (Array.isArray(v) ? v.length > 0 : Boolean(v)); // 追加: 空の配列は偽（Jinja2 と同じ）

function renderNodes(nodes, scopes) {
  let out = '';
  for (const node of nodes) {
    if (node.type === 'text') out += node.value;
    else if (node.type === 'output') {
      let v = lookup(scopes, node.path);
      for (const f of node.filters) if (f !== 'raw') v = FILTERS[f](v);
      if (v === null || v === undefined || v === false) continue;
      out += node.filters.includes('raw') ? String(v) : escapeHtml(v); // 修正: ふだんはエスケープする
    } else if (node.type === 'if') {
      out += renderNodes(truthy(lookup(scopes, node.path)) ? node.children : node.elseChildren, scopes);
    } else if (node.type === 'for') {
      const list = lookup(scopes, node.path);
      const items = Array.isArray(list) ? list : [];
      if (items.length === 0) out += renderNodes(node.elseChildren, scopes);
      items.forEach((item, i) => {
        const loop = { index: i + 1, first: i === 0, last: i === items.length - 1 };
        out += renderNodes(node.children, [...scopes, { [node.name]: item, loop }]);
      });
    }
  }
  return out;
}

function compile(source) {
  const tree = parse(tokenize(source)); // 書き方の誤りは、compile の時点で見つける
  return (data = {}) => renderNodes(tree.children, [data]);
}

{ escapeHtml };

/* 2・3節 つなぐだけと、エスケープしてから入れる（表示は、スクリプトを動かさない枠の中） */
(() => {
  const root = $('#esc-lab');
  if (!root) return;
  const input = $('#esc-in', root);
  const page = (title) => `<!doctype html><meta charset="utf-8"><style>body{font:15px system-ui;margin:8px;color:#1a2230}li{margin:4px 0}</style><ul><li>${title}</li><li>2つ目のタスク</li></ul>`;
  function draw() {
    const t = input.value;
    const naive = `<li>${t}</li>`;
    const safe = `<li>${escapeHtml(t)}</li>`;
    $('#esc-naive-src', root).textContent = naive;
    $('#esc-safe-src', root).textContent = safe;
    // sandbox="" の iframe は、スクリプトもフォームも動かさない。見た目だけを確かめる
    $('#esc-naive', root).srcdoc = page(t);
    $('#esc-safe', root).srcdoc = page(escapeHtml(t));
    $$('[data-t]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.t === t)));
  }
  input.addEventListener('input', draw);
  for (const x of $$('[data-t]', root)) x.addEventListener('click', () => { input.value = x.dataset.t; draw(); });
  draw();
})();

/* 6節 小さなテンプレートエンジン（練習問題7の解答の tokenize・compile） */
(() => {
  const root = $('#tpl-lab');
  if (!root) return;
  const src = $('#tpl-src', root);
  const data = $('#tpl-data', root);
  function draw() {
    let tokens = '';
    try {
      tokens = tokenize(src.value).map((t) => `${t.line}行 ${t.type.padEnd(6)} ${JSON.stringify(t.value ?? t.expr)}`).join('\n');
    } catch (err) {
      tokens = `${err.name}: ${err.message}`;
    }
    $('#tpl-tokens', root).textContent = tokens;
    let out;
    try {
      const d = JSON.parse(data.value);
      out = compile(src.value)(d);
      $('#tpl-out', root).classList.remove('err');
    } catch (err) {
      out = `${err.name}: ${err.message}`;
    }
    $('#tpl-out', root).textContent = out;
  }
  src.addEventListener('input', draw);
  data.addEventListener('input', draw);
  draw();
})();

/* 7節 <script> に JSON を入れる（JSON.stringify と、練習問題8の解答の jsonForScript） */
(() => {
  const root = $('#json-lab');
  if (!root) return;
  const input = $('#jfs-in', root);
  function draw() {
    const v = { title: input.value };
    $('#jfs-plain', root).textContent = `<script>const data = ${JSON.stringify(v)};</script>`;
    $('#jfs-safe', root).textContent = `<script>const data = ${jsonForScript(v)};</script>`;
    const ends = JSON.stringify(v).toLowerCase().includes('</script');
    $('#jfs-note', root).innerHTML = ends
      ? '<b class="bad">上の形では、値の中の &lt;/script&gt; で script が終わってしまう</b>下の形では <code>\\u003c</code> になるので、終わらない。'
      : '<b>どちらも script は値の途中で終わらない</b>値に <code>&lt;/script&gt;</code> を入れて試してください。';
    $$('[data-v]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.v === input.value)));
  }
  input.addEventListener('input', draw);
  for (const x of $$('[data-v]', root)) x.addEventListener('click', () => { input.value = x.dataset.v; draw(); });
  draw();
})();
})();
