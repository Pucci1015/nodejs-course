/* JavaScript をブラウザの中で動かす部品（第3部で使う）。course.js の後に読む。
   - JsLab.inspect(値): Node.js の util.inspect（REPL や console.log の表示）に近い形の文字列にする
   - JsLab.repl(要素): 「ブラウザの中の REPL」。.repl-lab の要素に入力欄と出力を作る
   ブラウザの JavaScript エンジンで本当に動かす。Chrome・Edge は Node.js と同じ V8 なので、エラーの文も同じ。
   Safari（JavaScriptCore）では、エラーの文の言い回しが違う。 */
(() => {
'use strict';
const { $, esc } = Course;
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ------------------------------------------------------------ util.inspect に近い表示 */
// Node.js の lib/internal/util/inspect.js の決まり（breakLength 80、compact 3、depth 2、
// 長い配列の段組み）をまねている。細かい場合（循環、Proxy、長い文字列の折り返しなど）は違うことがある。
const BREAK = 80;
const IDENT = /^[a-zA-Z_][a-zA-Z_0-9]*$/;

function quote(s) {
  let q = "'";
  if (s.includes("'")) q = !s.includes('"') ? '"' : (!s.includes('`') && !s.includes('${') ? '`' : "'");
  const meta = { '\n': '\\n', '\t': '\\t', '\r': '\\r', '\b': '\\b', '\f': '\\f', '\v': '\\v', '\\': '\\\\' };
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    const code = s.charCodeAt(i);
    if (c === q) out += '\\' + c;
    else if (meta[c]) out += meta[c];
    else if (code < 0x20 || (code >= 0x7f && code <= 0x9f)) out += '\\x' + code.toString(16).padStart(2, '0').toUpperCase();
    else if (code >= 0xd800 && code <= 0xdbff) {
      const next = s.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) { out += c + s[i + 1]; i++; } else out += '\\u' + code.toString(16);
    } else if (code >= 0xdc00 && code <= 0xdfff) out += '\\u' + code.toString(16);
    else out += c;
  }
  return q + out + q;
}

function fnBase(v) {
  const src = Function.prototype.toString.call(v);
  if (/^class\b/.test(src)) {
    const sup = Object.getPrototypeOf(v);
    return `[class ${v.name || '(anonymous)'}${sup && sup.name ? ` extends ${sup.name}` : ''}]`;
  }
  const kind = /^async\s/.test(src) ? 'AsyncFunction' : (/^(async\s+)?function\s*\*/.test(src) ? 'GeneratorFunction' : 'Function');
  return `[${kind}${v.name ? `: ${v.name}` : ' (anonymous)'}]`;
}

function ctorName(v) {
  const proto = Object.getPrototypeOf(v);
  if (proto === null) return null;
  const c = proto.constructor;
  return typeof c === 'function' && c.name ? c.name : '';
}

function inspect(value, opts = {}) {
  const ctx = { seen: [], indentationLvl: 0, currentDepth: 0, depth: opts.depth ?? 2 };
  return formatValue(ctx, value, 0, true);
}

function formatValue(ctx, v, recurseTimes, top) {
  if (v === null) return 'null';
  switch (typeof v) {
    case 'undefined': return 'undefined';
    case 'number': return Object.is(v, -0) ? '-0' : String(v);
    case 'bigint': return `${v}n`;
    case 'boolean': return String(v);
    case 'string': return quote(v);
    case 'symbol': return v.toString();
  }
  if (ctx.seen.includes(v)) return '[Circular *1]';
  return formatRaw(ctx, v, recurseTimes);
}

function formatRaw(ctx, v, recurseTimes) {
  const name = ctorName(v);
  const prefix = (fallback, size) => {
    if (name === null) return `[${fallback}${size ?? ''}: null prototype] `;
    if (name === fallback) return size !== undefined ? `${fallback}${size} ` : (fallback === 'Object' || fallback === 'Array' ? '' : `${fallback} `);
    return `${name}${size ?? ''} [${fallback}] `;
  };
  let braces, base = '', kind = 'object', entries = [];
  const keys = Object.keys(v);
  if (Array.isArray(v)) {
    kind = 'array';
    const p = name === 'Array' ? '' : prefix('Array', `(${v.length})`);
    braces = [`${p}[`, ']'];
    if (v.length === 0 && keys.length === 0) return `${braces[0]}]`;
  } else if (typeof v === 'function') {
    base = fnBase(v);
    if (keys.length === 0) return base;
    braces = ['{', '}'];
  } else if (v instanceof Map) {
    braces = [`${prefix('Map', `(${v.size})`)}{`, '}'];
    kind = 'map';
    if (v.size === 0 && keys.length === 0) return `${braces[0]}}`;
  } else if (v instanceof Set) {
    braces = [`${prefix('Set', `(${v.size})`)}{`, '}'];
    kind = 'set';
    if (v.size === 0 && keys.length === 0) return `${braces[0]}}`;
  } else if (v instanceof Date) {
    base = Number.isNaN(v.getTime()) ? 'Invalid Date' : v.toISOString();
    if (keys.length === 0) return base;
    braces = ['{', '}'];
  } else if (v instanceof Error) {
    base = v.stack && String(v.stack).startsWith(`${v.name}`) ? String(v.stack).split('\n')[0] : `${v.name}: ${v.message}`;
    if (v.cause !== undefined) base += ` { [cause]: ${formatValue(ctx, v.cause, recurseTimes + 1)} }`;
    return base;
  } else if (v instanceof RegExp) {
    return String(v);
  } else if (v instanceof Promise) {
    braces = ['Promise {', '}'];
    kind = 'promise';
  } else {
    braces = [`${name === 'Object' ? '' : name === null ? '[Object: null prototype] ' : `${name} `}{`, '}'];
    if (keys.length === 0) return `${braces[0]}}`;
  }
  if (recurseTimes > ctx.depth) {
    if (kind === 'array') return '[Array]';
    return `[${name === null ? 'Object: null prototype' : (name || 'Object')}]`;
  }
  ctx.seen.push(v);
  ctx.currentDepth = recurseTimes;
  const sub = (x) => { ctx.indentationLvl += 2; const s = formatValue(ctx, x, recurseTimes + 1); ctx.indentationLvl -= 2; return s; };
  if (kind === 'array') {
    let holes = 0;
    const flushHoles = () => { if (holes) { entries.push(`<${holes} empty item${holes > 1 ? 's' : ''}>`); holes = 0; } };
    const n = Math.min(v.length, 100);
    for (let i = 0; i < n; i++) {
      if (!Object.hasOwn(v, i)) { holes++; continue; }
      flushHoles();
      entries.push(sub(v[i]));
    }
    flushHoles();
    if (v.length > 100) entries.push(`... ${v.length - 100} more item${v.length - 100 > 1 ? 's' : ''}`);
  } else if (kind === 'map') {
    for (const [k, x] of v) entries.push(`${sub(k)} => ${sub(x)}`);
  } else if (kind === 'set') {
    for (const x of v) entries.push(sub(x));
  } else if (kind === 'promise') {
    entries.push('<pending>');
  }
  for (const k of keys) {
    if (kind === 'array' && /^(0|[1-9]\d*)$/.test(k)) continue;
    const desc = Object.getOwnPropertyDescriptor(v, k);
    const key = IDENT.test(k) ? k : quote(k);
    if (desc.get || desc.set) entries.push(`${key}: [${desc.get && desc.set ? 'Getter/Setter' : desc.get ? 'Getter' : 'Setter'}]`);
    else entries.push(`${key}: ${sub(desc.value)}`);
  }
  for (const s of Object.getOwnPropertySymbols(v)) {
    const desc = Object.getOwnPropertyDescriptor(v, s);
    if (desc.enumerable) entries.push(`[${s.toString()}]: ${sub(desc.value)}`);
  }
  ctx.seen.pop();
  return reduceToSingleString(ctx, entries, base, braces, kind, recurseTimes, v);
}

function groupArrayElements(ctx, output, value) {
  let totalLength = 0, maxLength = 0;
  const outputLength = output.length - (output.length > 0 && output[output.length - 1].startsWith('... ') ? 1 : 0);
  const sep = 2;
  const dataLen = [];
  for (let i = 0; i < outputLength; i++) {
    const len = output[i].length;
    dataLen[i] = len;
    totalLength += len + sep;
    if (maxLength < len) maxLength = len;
  }
  const actualMax = maxLength + sep;
  if (actualMax * 3 + ctx.indentationLvl < BREAK && (totalLength / actualMax > 5 || maxLength <= 6)) {
    const averageBias = Math.sqrt(actualMax - totalLength / output.length);
    const biasedMax = Math.max(actualMax - 3 - averageBias, 1);
    const columns = Math.min(
      Math.round(Math.sqrt(2.5 * biasedMax * outputLength) / biasedMax),
      Math.floor((BREAK - ctx.indentationLvl) / actualMax), 3 * 4, 15);
    if (columns <= 1) return output;
    const tmp = [], maxLineLength = [];
    for (let i = 0; i < columns; i++) {
      let lineLength = 0;
      for (let j = i; j < output.length; j += columns) if (dataLen[j] > lineLength) lineLength = dataLen[j];
      maxLineLength.push(lineLength + sep);
    }
    let padStart = true;
    if (value !== undefined) {
      for (let i = 0; i < output.length; i++) {
        if (typeof value[i] !== 'number' && typeof value[i] !== 'bigint') { padStart = false; break; }
      }
    }
    for (let i = 0; i < outputLength; i += columns) {
      const max = Math.min(i + columns, outputLength);
      let str = '', j = i;
      for (; j < max - 1; j++) {
        const cell = `${output[j]}, `;
        str += padStart ? cell.padStart(maxLineLength[j - i], ' ') : cell.padEnd(maxLineLength[j - i], ' ');
      }
      str += padStart ? output[j].padStart(maxLineLength[j - i] - sep, ' ') : output[j];
      tmp.push(str);
    }
    if (outputLength < output.length) tmp.push(output[outputLength]);
    return tmp;
  }
  return output;
}

function reduceToSingleString(ctx, output, base, braces, kind, recurseTimes, value) {
  const entries = output.length;
  if (kind === 'array' && entries > 6) output = groupArrayElements(ctx, output, value);
  if (ctx.currentDepth - recurseTimes < 3 && entries === output.length) {
    const start = output.length + ctx.indentationLvl + braces[0].length + base.length + 10;
    let total = output.length + start;
    let fits = total + output.length <= BREAK;
    for (let i = 0; fits && i < output.length; i++) { total += output[i].length; if (total > BREAK) fits = false; }
    if (fits) {
      const joined = output.join(', ');
      if (!joined.includes('\n')) return `${base ? `${base} ` : ''}${braces[0]} ${joined} ${braces[1]}`;
    }
  }
  const ind = `\n${' '.repeat(ctx.indentationLvl)}`;
  return `${base ? `${base} ` : ''}${braces[0]}${ind}  ${output.join(`,${ind}  `)}${ind}${braces[1]}`;
}

// console.log の形: 文字列はそのまま、ほかは inspect。%s などの書式は扱わない
const logFormat = (args) => args.map((a) => (typeof a === 'string' ? a : inspect(a))).join(' ');

/* ------------------------------------------------------------ console.table */
// Node.js の lib/internal/console/constructor.js の table と lib/internal/cli_table.js をまねたもの。
// 文字の幅は、全角（漢字・かな・全角の記号・絵文字）を 2、それ以外を 1 と数える。
function isFullWidth(c) {
  return c >= 0x1100 && (c <= 0x115f || c === 0x2329 || c === 0x232a || (c >= 0x2e80 && c <= 0x3247 && c !== 0x303f) ||
    (c >= 0x3250 && c <= 0x4dbf) || (c >= 0x4e00 && c <= 0xa4c6) || (c >= 0xa960 && c <= 0xa97c) ||
    (c >= 0xac00 && c <= 0xd7a3) || (c >= 0xf900 && c <= 0xfaff) || (c >= 0xfe10 && c <= 0xfe19) ||
    (c >= 0xfe30 && c <= 0xfe6b) || (c >= 0xff01 && c <= 0xff60) || (c >= 0xffe0 && c <= 0xffe6) ||
    (c >= 0x1b000 && c <= 0x1b001) || (c >= 0x1f200 && c <= 0x1f251) || (c >= 0x1f300 && c <= 0x1f64f) ||
    (c >= 0x20000 && c <= 0x3fffd));
}
function stringWidth(s) {
  let w = 0;
  for (const ch of s.normalize('NFC')) {
    const c = ch.codePointAt(0);
    if (isFullWidth(c)) w += 2;
    else if (!(c <= 0x1f || (c >= 0x7f && c <= 0x9f) || (c >= 0x300 && c <= 0x36f) || (c >= 0x200b && c <= 0x200f) ||
      (c >= 0x20d0 && c <= 0x20ff) || (c >= 0xfe00 && c <= 0xfe0f) || (c >= 0xfe20 && c <= 0xfe2f) || (c >= 0xe0100 && c <= 0xe01ef))) w += 1;
  }
  return w;
}
function renderTable(head, columns) {
  const rows = [];
  const widths = head.map((h) => stringWidth(h) + 2);
  const n = Math.max(0, ...columns.map((c) => c.length));
  for (let i = 0; i < head.length; i++) {
    for (let j = 0; j < n; j++) {
      rows[j] ??= [];
      const v = (rows[j][i] = Object.hasOwn(columns[i], j) ? columns[i][j] : '');
      widths[i] = Math.max(widths[i], stringWidth(v) + 2);
    }
  }
  const line = (l, m, r) => l + widths.map((w) => '─'.repeat(w)).join(m) + r;
  const row = (cells) => '│' + cells.map((c, i) => ` ${c}${' '.repeat(widths[i] - stringWidth(c) - 1)}`).join('│') + '│';
  return [line('┌', '┬', '┐'), row(head), line('├', '┼', '┤'), ...rows.map(row), line('└', '┴', '┘')].join('\n');
}
function tableFormat(data) {
  if (data === null || typeof data !== 'object') return logFormat([data]);
  const cell = (v) => inspect(v, { depth: v !== null && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length > 2 ? -1 : 0 });
  const keys = [];
  const map = {};
  const values = [];
  let hasPrimitive = false;
  const index = Object.keys(data);
  index.forEach((k, i) => {
    const item = data[k];
    if (item !== null && typeof item === 'object') {
      for (const key of Object.keys(item)) {
        if (!map[key]) { map[key] = []; keys.push(key); }
        map[key][i] = cell(item[key]);
      }
    } else {
      hasPrimitive = true;
      values[i] = cell(item);
    }
  });
  const head = ['(index)', ...keys];
  const columns = [index, ...keys.map((k) => map[k])];
  if (hasPrimitive) { head.push('Values'); columns.push(values); }
  return renderTable(head, columns);
}

/* ------------------------------------------------------------ ブラウザの中の REPL */
// 入力を「間接の eval」（(0, eval)(コード)）で、ページの一番外で動かす。strict モードではない（Node.js の REPL と同じ）。
// 行の先頭の const・let は var に変えて動かす（次の入力からも使えるように。Node.js の REPL も、次の入力から使える）。
function toGlobalDecl(code) {
  return code.replace(/^(\s*)(const|let)(\s+)(?=[\w$[{])/, '$1var$3');
}

function runInput(code, out) {
  const logs = [];
  const orig = { log: console.log, error: console.error, info: console.info, warn: console.warn };
  const cap = (kind) => (...args) => { logs.push([kind, logFormat(args)]); };
  console.log = cap('o'); console.info = cap('o'); console.error = cap('e'); console.warn = cap('e');
  let result, err = null, threw = false;
  try {
    let src = toGlobalDecl(code);
    // { a: 1 } のように { で始まって } で終わる入力は、まず式として試す（Node.js の REPL と同じ）
    if (/^\s*\{[\s\S]*\}\s*;?\s*$/.test(code)) {
      try { result = (0, eval)(`(${code.replace(/;\s*$/, '')})`); src = null; } catch (e) { if (!(e instanceof SyntaxError)) { threw = true; err = e; src = null; } }
    }
    if (src !== null) result = (0, eval)(src);
  } catch (e) { threw = true; err = e; }
  finally { Object.assign(console, orig); }
  for (const [kind, text] of logs) out(kind, text);
  if (threw) {
    const msg = err instanceof Error ? `${err.name}: ${err.message}` : inspect(err);
    out('e', `Uncaught ${msg}`);
  } else {
    out('r', inspect(result));
  }
}

function repl(root) {
  const presets = (root.dataset.presets || '').split('\n').map((s) => s.trim()).filter(Boolean);
  root.innerHTML = `
    <div class="repl-out" aria-live="polite"></div>
    <form class="repl-form"><span class="repl-prompt" aria-hidden="true">&gt;</span>
      <input class="repl-in" type="text" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="REPL に打つ式">
      <button class="btn primary" type="submit">Return</button></form>
    <div class="repl-bar"></div>`;
  const outEl = $('.repl-out', root);
  const input = $('.repl-in', root);
  const bar = $('.repl-bar', root);
  const history = [];
  let hpos = 0;
  const line = (kind, text) => {
    const d = document.createElement('div');
    d.className = `rl rl-${kind}`;
    d.textContent = kind === 'i' ? `> ${text}` : text;
    outEl.append(d);
    outEl.scrollTop = outEl.scrollHeight;
  };
  const run = (code) => {
    if (!code.trim()) return;
    if (code.trim() === '.exit' || code.trim() === '.clear') { outEl.textContent = ''; return; }
    line('i', code);
    history.push(code); hpos = history.length;
    runInput(code, line);
  };
  $('.repl-form', root).addEventListener('submit', (e) => { e.preventDefault(); run(input.value); input.value = ''; });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && hpos > 0) { hpos--; input.value = history[hpos]; e.preventDefault(); }
    if (e.key === 'ArrowDown') { hpos = Math.min(history.length, hpos + 1); input.value = history[hpos] ?? ''; e.preventDefault(); }
  });
  for (const p of presets) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn chip'; b.textContent = p;
    b.title = 'クリックすると入力欄に入ります';
    b.addEventListener('click', () => { input.value = p; input.focus(); });
    bar.append(b);
  }
  const clear = document.createElement('button');
  clear.type = 'button'; clear.className = 'btn'; clear.textContent = '表示を消す';
  clear.addEventListener('click', () => { outEl.textContent = ''; });
  bar.append(clear);
  return { run, input };
}


/* ------------------------------------------------------------ コードを書き換えて動かす */
// <div class="runner" data-name="delay.mjs"><textarea>コード</textarea></div>
// コードを async 関数の中で（strict モードで）動かす。トップレベルの await が使える（.mjs と同じ）。
// console.log の出力を、左に経過時間を付けて表示する。unhandled rejection も表示する（ブラウザでは止まらない）。
// <script type="text/plain" class="prelude"> を中に置くと、コードの前に足して動かす（表示はしない）。
// コードの中の import { … } from 'node:…' の行は外して動かすので、使うものは prelude で用意する。
// data-libs="zod" と書くと、import … from 'zod' の行も外す（vendor/zod.js が入れた z をそのまま使う）。
// data-libs="react=React" なら、import { useState } from 'react' を const { useState } = React; に変える。
// <textarea data-file="src/App.tsx"> をいくつも置くと、ファイルのタブで切り替え、1つずつのモジュールとしてつないで動かす。
// data-dom を付けると画面を出す場所を作り、document.getElementById('root')・querySelector('#root') はそこを返す。
// <template class="dom"> を置くと、その中身を、動かす前に画面の場所に入れる（HTML のファイルの body）。
const AsyncFunction = (async () => {}).constructor;
let activeRun = null;
window.addEventListener('unhandledrejection', (e) => {
  if (!activeRun) return;
  e.preventDefault();
  const r = e.reason;
  activeRun.out('e', `${r instanceof Error ? `${r.name}: ${r.message}` : `Uncaught ${inspect(r)}`}`);
  activeRun.out('n', '↑ unhandled rejection（だれも受け取らなかった失敗）。Node.js なら、ここでプロセスが終了します（終了コード 1）');
});

// import の左側（default・{ … }・* as x）を、グローバルの値から取り出す const の行にする。type だけのものは消す
function importToConst(what, global) {
  what = what.trim();
  if (/^type\s/.test(what)) return '';
  const out = [];
  const ns = /^\*\s+as\s+(\w+)$/.exec(what);
  if (ns) return ns[1] === global ? '' : `const ${ns[1]} = ${global};`;
  const named = /\{([^}]*)\}/.exec(what);
  const def = what.replace(/\{[^}]*\}/, '').replace(/,/g, '').trim();
  if (def && def !== global) out.push(`const ${def} = ${global}.default ?? ${global};`);
  if (named) {
    const names = named[1].split(',').map((x) => x.trim()).filter((x) => x && !/^type\s/.test(x)).map((x) => x.replace(/\s+as\s+/, ': '));
    if (names.length) out.push(`const { ${names.join(', ')} } = ${global};`);
  }
  return out.join(' ');
}

// ---- いくつものファイル（<textarea data-file="src/App.tsx"> を並べる）を、1つずつのモジュールとして動かす ----
// 型を消した後の JavaScript の import・export を書き換えて、__mods['src/x.tsx'] を通してつなぐ（ブラウザの ES Modules は使わない。file:// で動かすため）
function resolvePath(from, spec, names) {
  const parts = from.split('/').slice(0, -1);
  for (const seg of spec.split('/')) {
    if (seg === '..') parts.pop();
    else if (seg !== '.' && seg !== '') parts.push(seg);
  }
  const p = parts.join('/');
  for (const c of [p, `${p}.ts`, `${p}.tsx`, `${p}.js`, `${p}.mjs`, `${p}/index.ts`, `${p}/index.tsx`]) if (names.includes(c)) return c;
  return null;
}
function linkModule(js, file, names) {
  const deps = [];
  const exportsList = [];
  js = js.replace(/^[ \t]*import\s+(?:(.*?)\s+from\s+)?['"](\.{1,2}\/[^'"]+)['"];?[ \t]*$/gm, (_, what, spec) => {
    const target = resolvePath(file, spec, names);
    if (!target) {
      if (/\.(css|svg|png)$/.test(spec)) return ''; // CSS などは、ページでは読まない
      throw new Error(`Cannot find module '${spec}' imported from ${file}`);
    }
    deps.push(target);
    if (!what) return '';
    const ns = /^\*\s+as\s+(\w+)$/.exec(what.trim());
    if (ns) return `const ${ns[1]} = __mods[${JSON.stringify(target)}];`;
    const parts = [];
    const named = /\{([^}]*)\}/.exec(what);
    const def = what.replace(/\{[^}]*\}/, '').replace(/,/g, '').trim();
    if (def) parts.push(`default: ${def}`);
    if (named) for (const x of named[1].split(',').map((y) => y.trim()).filter(Boolean)) parts.push(x.replace(/\s+as\s+/, ': '));
    return `const { ${parts.join(', ')} } = __mods[${JSON.stringify(target)}];`;
  });
  js = js.replace(/^export\s+default\s+(async\s+)?function\s+(\w+)/gm, (_, a, n) => { exportsList.push(`default: ${n}`); return `${a || ''}function ${n}`; });
  js = js.replace(/^export\s+default\s+class\s+(\w+)/gm, (_, n) => { exportsList.push(`default: ${n}`); return `class ${n}`; });
  js = js.replace(/^export\s+default\s+/gm, () => { exportsList.push('default: __default'); return 'const __default = '; });
  js = js.replace(/^export\s+((?:async\s+)?function\*?|class|const|let|var)\s+(\w+)/gm, (_, k, n) => { exportsList.push(n); return `${k} ${n}`; });
  js = js.replace(/^export\s*\{([^}]*)\};?[ \t]*$/gm, (_, list) => {
    for (const x of list.split(',').map((y) => y.trim()).filter(Boolean)) {
      const m = /^(\w+)\s+as\s+(\w+)$/.exec(x);
      exportsList.push(m ? `${m[2]}: ${m[1]}` : x);
    }
    return '';
  });
  return { js, deps, exportsList };
}
// 入り口のファイルから、読まれるほうが先になる順に並べる
function moduleOrder(entry, mods) {
  const order = [];
  const seen = new Set();
  const visit = (f) => {
    if (seen.has(f)) return;
    seen.add(f);
    for (const d of mods[f].deps) visit(d);
    order.push(f);
  };
  visit(entry);
  return order;
}

function runner(root) {
  const tas = $$('textarea', root);
  const multi = tas.length > 1 || tas[0].dataset.file !== undefined;
  const originals = tas.map((t) => t.value);
  const preludeEl = $('script.prelude', root);
  const prelude = preludeEl ? preludeEl.textContent : '';
  for (const ta of tas) {
    ta.spellcheck = false;
    ta.setAttribute('autocapitalize', 'off');
    ta.rows = Math.min(28, ta.value.split('\n').length + 1);
  }
  const fileOf = (ta) => ta.dataset.file;
  const entryTa = multi ? (tas.find((t) => t.dataset.entry !== undefined) ?? tas[tas.length - 1]) : tas[0];
  const name = root.dataset.name || (multi ? fileOf(entryTa).split('/').pop() : 'このコード');
  const head = document.createElement('div');
  head.className = 'runner-head';
  head.innerHTML = `<span class="runner-name">${esc(name)}<small>（書き換えられます）</small></span>`;
  const play = document.createElement('button');
  play.type = 'button'; play.className = 'btn primary'; play.textContent = '▶ 動かす';
  const undo = document.createElement('button');
  undo.type = 'button'; undo.className = 'btn'; undo.textContent = '元に戻す';
  // .ts・.tsx のファイルは、ts-lab.js があれば、型を消してから動かす。「tsc で確かめる」も付ける
  const isTsName = (n) => /\.(m?ts|tsx)$/.test(n);
  const isTs = window.TsLab && (multi ? tas.some((t) => isTsName(fileOf(t))) : isTsName(name));
  const tsc = document.createElement('button');
  tsc.type = 'button'; tsc.className = 'btn'; tsc.textContent = 'tsc で確かめる';
  head.append(play);
  if (isTs) head.append(tsc);
  head.append(undo);
  root.prepend(head);
  // ファイルが いくつもあるときは、ファイルの名前のタブで切り替える
  if (multi) {
    const tabs = document.createElement('div');
    tabs.className = 'runner-files';
    tabs.setAttribute('role', 'tablist');
    tas.forEach((ta, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'runner-file';
      b.setAttribute('role', 'tab');
      b.textContent = fileOf(ta);
      b.addEventListener('click', () => {
        tas.forEach((t, j) => { t.hidden = j !== i; });
        $$('.runner-file', tabs).forEach((x, j) => x.setAttribute('aria-selected', String(j === i)));
      });
      tabs.append(b);
    });
    head.after(tabs);
    $$('.runner-file', tabs)[tas.indexOf(entryTa)].click();
  }
  // data-dom があれば、画面（React の描画先 #root）を出す場所を作る
  let domBox = null;
  if (root.dataset.dom !== undefined) {
    domBox = document.createElement('div');
    domBox.className = 'runner-dom';
    domBox.innerHTML = '<div class="runner-dom-empty">▶ 動かす を押すと、ここに画面が出ます</div>';
  }
  const outEl = document.createElement('div');
  outEl.className = 'runner-out';
  outEl.setAttribute('aria-live', 'polite');
  if (domBox) root.append(domBox);
  root.append(outEl);
  let runId = 0;
  for (const ta of tas) {
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') { e.preventDefault(); const i = ta.selectionStart; ta.setRangeText('  ', i, ta.selectionEnd, 'end'); }
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); play.click(); }
    });
  }
  undo.addEventListener('click', () => { tas.forEach((t, i) => { t.value = originals[i]; }); });

  // import の行を、ページが先に読んだもの（vendor/）から取り出す形に変える
  function useLibs(code) {
    // import { … } from 'node:…' の行は、ブラウザでは書けないので外す（中身は prelude で用意する）
    code = code.replace(/^[ \t]*import\s[^;\n]*\sfrom\s+['"]node:[^'"]+['"];?[ \t]*$/gm, '');
    // data-libs="zod hono" のパッケージも、ページが先に読んだもの（vendor/）を使うので、import の行を外す。
    // data-libs="react=React" のように「=グローバルの名前」を付けると、import の行を、その名前から取り出す行に変える
    //   import { useState, type FormEvent } from 'react' → const { useState } = React;
    for (const spec of (root.dataset.libs || '').split(/\s+/).filter(Boolean)) {
      const [lib, global] = spec.split('=');
      const q = lib.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
      const re = new RegExp(`^[ \\t]*import\\s([^;\\n]*?)\\s*from\\s+['"]${q}['"];?[ \\t]*$`, 'gm');
      code = code.replace(re, (_, what) => (global ? importToConst(what, global) : ''));
    }
    return code;
  }
  // import.meta.main（Node.js 24.2 から）は、入り口のファイルでだけ true にする（AsyncFunction の中では import.meta が書けない）
  const meta = (code, isEntry) => code.replace(/\bimport\.meta\.main\b/g, isEntry ? 'true' : 'false');
  function program() {
    if (!multi) {
      let code = meta(useLibs(tas[0].value), true);
      if (isTs) code = window.TsLab.strip(code, name);
      return code;
    }
    const names = tas.map(fileOf);
    const mods = {};
    for (const ta of tas) {
      const f = fileOf(ta);
      let code = meta(useLibs(ta.value), ta === entryTa);
      if (isTsName(f)) code = window.TsLab.strip(code, f, { keepExports: true });
      mods[f] = linkModule(code, f, names);
    }
    let out = 'const __mods = {};\n';
    for (const f of moduleOrder(fileOf(entryTa), mods)) {
      const m = mods[f];
      out += `__mods[${JSON.stringify(f)}] = await (async () => {\n${m.js}\nreturn { ${m.exportsList.join(', ')} };\n})();\n`;
    }
    return out;
  }

  root.jsProgram = program; // 確かめのスクリプト（gen/check/）が、動かすコードを読むため
  play.addEventListener('click', async () => {
    const id = ++runId;
    outEl.textContent = '';
    const t0 = performance.now();
    const out = (kind, text) => {
      if (id !== runId) return;
      const d = document.createElement('div');
      d.className = `rl rl-${kind}`;
      const ms = document.createElement('span');
      ms.className = 'rl-ms';
      ms.textContent = kind === 'n' ? '' : `${Math.round(performance.now() - t0)}ms`;
      const tx = document.createElement('span');
      tx.textContent = text;
      d.append(ms, tx);
      outEl.append(d);
    };
    out('c', root.dataset.cmd || `$ node ${name}`);
    const cons = {
      log: (...a) => out('o', logFormat(a)), info: (...a) => out('o', logFormat(a)),
      error: (...a) => out('e', logFormat(a)), warn: (...a) => out('e', logFormat(a)),
      table: (data) => out('o', tableFormat(data)),
    };
    // 画面を出す場所。document.getElementById('root') は、ここを返す（ほかは本物の document）
    let doc = document;
    // 前に動かした React の画面は、unmount してから作り直す（タイマーなどの後片付けが動くように）
    for (const r of root.reactRoots ?? []) r.unmount();
    root.reactRoots = [];
    const RDC = window.ReactDOMClient && {
      ...window.ReactDOMClient,
      createRoot: (el, o) => { const r = window.ReactDOMClient.createRoot(el, o); root.reactRoots.push(r); return r; },
    };
    if (domBox) {
      const mount = document.createElement('div');
      mount.id = `${root.id || 'runner'}-root`;
      // <template class="dom"> があれば、その中身（HTML のファイルの body）を、動かす前に置く
      const tpl = $('template.dom', root);
      if (tpl) mount.innerHTML = tpl.innerHTML;
      domBox.replaceChildren(mount);
      doc = new Proxy(document, {
        get(t, p) {
          if (p === 'getElementById') return (x) => (x === 'root' ? mount : document.getElementById(x));
          if (p === 'querySelector') return (x) => (x === '#root' ? mount : document.querySelector(x));
          const v = Reflect.get(t, p);
          return typeof v === 'function' ? v.bind(t) : v;
        },
        // document.title = … などは、本物の document に書く（Proxy を this にすると Illegal invocation になる）
        set(t, p, v) {
          t[p] = v;
          return true;
        },
      });
    }
    const me = { out };
    activeRun = me;
    try {
      const fn = new AsyncFunction('console', 'document', 'ReactDOMClient', `'use strict';\n${prelude}\n${program()}`);
      await fn(cons, doc, RDC);
    } catch (err) {
      out('e', err instanceof Error ? `${err.name}: ${err.message}` : `Uncaught ${inspect(err)}`);
      out('n', '↑ 受け取られなかった例外。Node.js なら、ここでプロセスが終了します（終了コード 1）');
    }
    // 後から動くタイマーの unhandled rejection も表示できるように、しばらく受け付ける
    setTimeout(() => { if (activeRun === me && id === runId) activeRun = null; }, 5000);
  });
  tsc.addEventListener('click', () => {
    ++runId;
    outEl.textContent = '';
    const line = (kind, text) => {
      const d = document.createElement('div');
      d.className = `rl rl-${kind}`;
      const ms = document.createElement('span');
      ms.className = 'rl-ms';
      const tx = document.createElement('span');
      tx.textContent = text;
      d.append(ms, tx);
      outEl.append(d);
    };
    line('c', '$ npx tsc');
    const r = multi ? window.TsLab.check(Object.fromEntries(tas.map((t) => [fileOf(t), t.value]))) : window.TsLab.check(name, tas[0].value);
    if (r.text) line(r.count ? 'e' : 'o', r.text.replace(/\n+$/, ''));
    line('n', r.count ? `↑ エラー ${r.count} 個（終了コード 2）。型のエラーがあっても、型を消して動かすことはできます` : '何も出ない = エラー 0 個（終了コード 0）');
  });
}

function setup() {
  for (const el of document.querySelectorAll('.repl-lab')) el.jsRepl = repl(el);
  for (const el of document.querySelectorAll('.runner')) runner(el);
}

window.JsLab = { inspect, logFormat, tableFormat, repl, runner, runInput, setup, esc };
})();
