/* 第3部の成果物の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、この成果物の図と実験室。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js、
   値の表示（inspect）は ../../../html-assets/js-lab.js */
(() => {
'use strict';
const { $, $$, esc } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s1-1": {"label": "1節 mkdir -p ~/dev/memo-cli && cd ~/dev/memo-cli", "panes": ["ターミナル"], "steps": [[0, "$", "mkdir -p ~/dev/memo-cli && cd ~/dev/memo-cli"], [0, "w", 250], [0, "$", "git init"], [0, "w", 250], [0, "$", "npm init -y"], [0, "w", 250], [0, "n", "package.json を作る。\"type\": \"commonjs\" になるので、\"module\" に直す"], [0, "$", "mise use node@24"], [0, "w", 250], [0, "n", "このフォルダの Node.js を 24 系に固定する（mise.toml ができる。第1部 第2章6.3節）"], [0, "$", "node --version"], [0, "w", 250], [0, "o", "v24.x.x"], [0, "$", "mkdir bin src test"], [0, "w", 250]]},
  "te-s4-4-1": {"label": "4.4節 memo list", "panes": ["ターミナル"], "steps": [[0, "$", "memo list"], [0, "w", 250], [0, "o", "20261104-153012  2026-11-04 15:30  牛乳を買う  #買い物 #急ぎ"], [0, "o", "20261104-090000  2026-11-04 09:00  会議のメモ"]]},
  "te-s5-1": {"label": "5節 cd ~/dev/part03/project-memo-cli/solutions", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/part03/project-memo-cli/solutions"], [0, "w", 250], [0, "$", "MEMO_BIN=~/dev/memo-cli/bin/memo.mjs node --test test/cli.test.mjs"], [0, "w", 250], [0, "o", "✔ --help は stdout と 0。コマンドが無ければ stderr と 2。--version (175ms)"], [0, "o", "✔ new: stdout には id だけ。~/memos に front matter 付きの Markdown ができる (60ms)"], [0, "o", "..."], [0, "o", "ℹ tests 16"], [0, "o", "ℹ pass 16"], [0, "o", "ℹ fail 0"]]},
  "so-sol-1": {"label": "export MEMO_DIR=/tmp/memo-test", "panes": ["ターミナル"], "steps": [[0, "$", "export MEMO_DIR=/tmp/memo-test"], [0, "w", 250], [0, "$", "node bin/memo.mjs new 牛乳を買う -t 買い物 -m 低脂肪のもの"], [0, "w", 250], [0, "o", "作成しました: /tmp/memo-test/20261104-174043.md"], [0, "o", "20261104-174043"], [0, "$", "echo \"parseArgs を使う\" | node bin/memo.mjs new CLI の設計 -t 仕事"], [0, "w", 250], [0, "$", "node bin/memo.mjs list"], [0, "w", 250], [0, "o", "20261104-174052  2026-11-04 17:40  CLI の設計  #仕事"], [0, "o", "20261104-174043  2026-11-04 17:40  牛乳を買う  #買い物"], [0, "$", "node bin/memo.mjs search parseargs"], [0, "w", 250], [0, "o", "20261104-174052  2026-11-04 17:40  CLI の設計  #仕事"], [0, "o", "    1: parseArgs を使う"], [0, "$", "node bin/memo.mjs show 20261104-17404"], [0, "w", 250], [0, "n", "区別できれば、最初の何文字かでよい"], [0, "$", "node bin/memo.mjs rm 20261104-174043"], [0, "w", 250], [0, "n", "端末なら [y/N] と聞かれる"], [0, "$", "node bin/memo.mjs config"], [0, "w", 250], [0, "$", "unset MEMO_DIR; rm -r /tmp/memo-test"], [0, "w", 250]]},
  "so-sol-2": {"label": "npm test", "panes": ["ターミナル"], "steps": [[0, "$", "npm test"], [0, "w", 250], [0, "o", "ℹ tests 34"], [0, "o", "ℹ pass 34"], [0, "o", "ℹ fail 0"], [0, "$", "MEMO_BIN=~/dev/memo-cli/bin/memo.mjs node --test test/cli.test.mjs"], [0, "w", 250], [0, "n", "自分で作った memo を確かめる"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  { id: 'frontmatter', term: 'front matter', en: 'front matter', match: ['front matter'], mark: false, ref: '#s2-1', refLabel: '2.1節',
    short: 'Markdown のファイルの先頭の <code>---</code> から <code>---</code> までに書く、タイトルやタグなどの情報。' },
  { id: 'metadata', term: 'メタデータ', en: 'metadata', match: ['メタデータ'], ref: '#s2-1', refLabel: '2.1節',
    short: 'データについての情報。メモなら、本文ではなく、タイトル・タグ・作った時刻など。' },
  { id: 'yaml', term: 'YAML', en: 'YAML', match: ['YAML'], ref: '#s2-1', refLabel: '2.1節',
    short: '字下げと <code>名前: 値</code> で書く、設定ファイルなどに使う書き方。<code>yes</code> が真偽値になるなど、決まりが多い。' },
  { id: 'iso8601', term: 'ISO 8601', en: 'ISO 8601', match: ['ISO 8601'], ref: '#s2-1', refLabel: '2.1節',
    short: '時刻の書き方の国際規格。<code>2026-11-04T06:30:12.000Z</code> の <code>Z</code> は UTC のこと。' },
  { id: 'utc', term: 'UTC', en: 'Coordinated Universal Time', match: ['UTC'], ref: '#s2-1', refLabel: '2.1節',
    short: '世界の基準の時刻。日本の時刻（JST）は UTC より9時間進んでいる。' },
  { id: 'pathtrav', term: 'パスの組み立ての危険', en: 'path traversal', match: ['パスとして使いません'], ref: '#s2-2', refLabel: '2.2節',
    short: '利用者が書いた文字をそのままパスにすると、<code>../</code> でフォルダの外を指せてしまう。完成例は一覧と照らし合わせるだけにする。' },
  { id: 'jq', term: 'jq', en: 'jq', match: ['jq'], ref: '#s2-3', refLabel: '2.3節',
    short: 'JSON から値を取り出したり、形を変えたりするコマンド。<code>memo list --json | jq ...</code> のように使う。' },
  { id: 'stacktrace', term: 'スタックトレース', en: 'stack trace', match: ['スタックトレース'], ref: '#s2-4', refLabel: '2.4節',
    short: 'エラーが起きたときの、関数の呼び出しの並び。作った人には役に立つが、使う人には読みにくい。' },
  { id: 'toctou', term: 'TOCTOU', en: 'Time Of Check to Time Of Use', match: ['TOCTOU'], ref: '#s3-3', refLabel: '3.3節',
    short: '確かめてから使うまでの間に、状態が変わってしまう問題（第15章3.3節）。' },
  { id: 'hardlink', term: 'ハードリンク', en: 'hard link', match: ['ハードリンク'], ref: '#s3-3', refLabel: '3.3節',
    short: '1つのファイルに付ける、2つ目の名前。<code>fs.link</code> は、その名前がまだ無いときだけ付ける。' },
  { id: 'eexist', term: 'EEXIST', en: 'EEXIST', match: ['EEXIST'], ref: '#s3-3', refLabel: '3.3節',
    short: '「その名前は、もうある」というエラーの code（第15章3.3節）。' },
  { id: 'pgroup', term: 'プロセスグループ', en: 'process group', match: ['プロセスグループ'], ref: '#s3-4', refLabel: '3.4節',
    short: '端末から一緒に起動されたプロセスのまとまり。<code>Ctrl+C</code> は、まとまりの全員に送られる。' },
  { id: 'inject', term: 'コマンドインジェクション', en: 'command injection', match: ['コマンドインジェクション'], ref: '#s3-4', refLabel: '3.4節',
    short: 'シェルに渡す文字列に混ざった値が、別のコマンドとして実行されてしまうこと（第15章8.2節）。' },
  { id: 'nfc', term: 'NFC と NFD', en: 'Unicode normalization', match: ['NFC', 'NFD'], ref: '#s2-2', refLabel: '2.2節',
    short: '同じ見た目の文字の、2つの表し方。<code>が</code> を1文字で書くのが NFC、<code>か</code> + 濁点で書くのが NFD。Mac のファイル名は NFD のことがある。' },
  { id: 'optimistic', term: '楽観的ロック', en: 'optimistic locking', match: ['楽観的ロック'], ref: '#exercises', refLabel: '完成例の設計',
    short: '書く直前に、読んだときから変わっていないかを確かめ、変わっていたら書かない方法（第6部）。' },
];

Course.init({ key: 'memo', sims: SIMS, glossary: GLOSSARY, labels: { exercises: ['完成例の動かし方', '完成例'], samples: ['完成例のコード', 'コード'] } });

/* ------------------------------------------------------------ 2.1節 front matter（完成例の src/front-matter.mjs をそのまま） */
// メモのファイル（先頭に front matter の付いた Markdown）を読む・書く
//
// ---
// title: "牛乳を買う"
// tags: ["買い物", "急ぎ"]
// created: 2026-11-04T06:30:12.000Z
// updated: 2026-11-04T06:30:12.000Z
// ---
//
// 本文
//
// front matter は YAML の書き方の一部だけを扱う。書くときは、値を JSON の形（"..." と [...]）で書く。
// JSON の文字列と配列は YAML としても正しいので、ほかのツール（Obsidian など）でも読める。

class FrontMatterError extends Error {
  constructor(message) {
    super(message);
    this.name = 'FrontMatterError';
  }
}

// タグに使えない文字: 空白、, [ ] " ' #
const TAG_RE = /^[^\s,[\]"'#]+$/u;
function isValidTag(tag) {
  return typeof tag === 'string' && TAG_RE.test(tag);
}

const KNOWN = new Set(['title', 'tags', 'created', 'updated']);

function unquote(value) {
  if (value.startsWith('"')) {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }
  if (value.length >= 2 && value.startsWith("'") && value.endsWith("'")) return value.slice(1, -1).replaceAll("''", "'");
  return value;
}

function parseTagList(value) {
  if (value === '') return [];
  if (value.startsWith('[') && value.endsWith(']')) {
    try {
      const arr = JSON.parse(value);
      if (Array.isArray(arr)) return arr.map(String);
    } catch {
      // [a, b] のように引用符の無い書き方。下で分ける
    }
    return value
      .slice(1, -1)
      .split(',')
      .map((s) => unquote(s.trim()))
      .filter(Boolean);
  }
  return value.split(',').map((s) => unquote(s.trim())).filter(Boolean);
}

/**
 * ファイルの中身を { meta, body, extra, hasFrontMatter } にする。
 * extra は、知らない行（自分で書き足した項目など）。書き戻すときにそのまま残す。
 */
function parseMemo(text) {
  const src = text.replace(/^﻿/, '').replaceAll('\r\n', '\n');
  const meta = { title: '', tags: [], created: null, updated: null };
  if (!src.startsWith('---\n')) return { meta, body: src, extra: [], hasFrontMatter: false };

  const end = src.indexOf('\n---\n', 3);
  const endAtEof = src.endsWith('\n---') ? src.length - 4 : -1;
  const close = end !== -1 ? end : endAtEof;
  if (close === -1) throw new FrontMatterError('front matter の終わり（---）が見つかりません');

  const lines = close === 3 ? [] : src.slice(4, close).split('\n');
  let body = src.slice(close + 5);
  if (body.startsWith('\n')) body = body.slice(1); // front matter の後の空行を1つだけ取る

  const extra = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const m = /^([A-Za-z_][\w-]*):(?:\s+(.*)|\s*)$/.exec(line);
    if (!m || !KNOWN.has(m[1])) {
      extra.push(line);
      continue;
    }
    const [, key, raw = ''] = m;
    const value = raw.trim();
    if (key === 'tags') {
      if (value === '') {
        // ブロックの書き方
        // tags:
        //   - 買い物
        const items = [];
        while (i + 1 < lines.length && /^\s+-\s+/.test(lines[i + 1])) items.push(unquote(lines[++i].replace(/^\s+-\s+/, '').trim()));
        meta.tags = items;
      } else {
        meta.tags = parseTagList(value);
      }
    } else {
      meta[key] = unquote(value);
    }
  }
  return { meta, body, extra, hasFrontMatter: true };
}

function serializeMemo({ meta, body = '', extra = [] }) {
  if (/[\r\n]/.test(meta.title)) throw new FrontMatterError('タイトルに改行は使えません');
  for (const t of meta.tags) if (!isValidTag(t)) throw new FrontMatterError(`タグに使えない文字があります: ${JSON.stringify(t)}`);
  const head = [
    '---',
    `title: ${JSON.stringify(meta.title)}`,
    `tags: ${JSON.stringify(meta.tags)}`,
    `created: ${meta.created}`,
    `updated: ${meta.updated}`,
    ...extra,
    '---',
  ].join('\n');
  const text = body === '' ? '' : body.endsWith('\n') ? body : `${body}\n`;
  return `${head}\n\n${text}`;
}

(() => {
  const root = $('#fm-lab');
  if (!root) return;
  const PRESETS = [
    ['完成例が書く形', '---\ntitle: "牛乳を買う"\ntags: ["買い物","急ぎ"]\ncreated: 2026-11-04T06:30:12.000Z\nupdated: 2026-11-04T06:30:12.000Z\n---\n\n低脂肪のもの\n'],
    ['手で書いた形', '---\ntitle: 会議のメモ\ntags: [仕事, 会議]\ncreated: 2026-11-05T01:00:00.000Z\nupdated: 2026-11-05T01:00:00.000Z\n---\n\n- 次回は金曜日\n'],
    ['tags を並べる形', '---\ntitle: 読みたい本\ntags:\n  - 本\n  - あとで\n---\n本文\n'],
    ['知らない項目', '---\ntitle: "旅行"\naliases: [trip]\ntags: ["旅"]\ncreated: 2026-11-06T00:00:00.000Z\nupdated: 2026-11-06T00:00:00.000Z\n---\n\n持ち物\n'],
    ['タイトルが yes', '---\ntitle: "yes"\ntags: []\ncreated: 2026-11-07T00:00:00.000Z\nupdated: 2026-11-07T00:00:00.000Z\n---\n\n'],
    ['front matter なし', '# 自分で置いたファイル\n\nふつうの Markdown\n'],
    ['閉じていない', '---\ntitle: "途中まで"\n\n本文\n'],
  ];
  const ta = $('#fm-in', root);
  const pr = $('#fm-presets', root);
  PRESETS.forEach(([label, text], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = label;
    b.addEventListener('click', () => { ta.value = text; draw(); });
    b.dataset.fm = String(i);
    pr.append(b);
  });
  function draw() {
    $$('[data-fm]', pr).forEach((b) => b.setAttribute('aria-pressed', String(PRESETS[Number(b.dataset.fm)][1] === ta.value)));
    try {
      const parsed = parseMemo(ta.value);
      $('#fm-parsed', root).textContent = JsLab.inspect(parsed);
      try {
        // 書き直すときは、完成例と同じく、front matter が無ければタイトルなどを補う（ここでは空のまま）
        $('#fm-written', root).textContent = serializeMemo(parsed);
        $('#fm-written', root).classList.remove('err');
      } catch (err) {
        $('#fm-written', root).textContent = `${err.name}: ${err.message}`;
        $('#fm-written', root).classList.add('err');
      }
      $('#fm-parsed', root).classList.remove('err');
    } catch (err) {
      $('#fm-parsed', root).textContent = `${err.name}: ${err.message}`;
      $('#fm-parsed', root).classList.add('err');
      $('#fm-written', root).textContent = '（読めないので、書き直せません）';
    }
  }
  ta.addEventListener('input', draw);
  ta.value = PRESETS[0][1];
  draw();
})();

/* ------------------------------------------------------------ 2.2節 id の最初の何文字か（完成例の store.mjs の resolve と同じ手順） */
(() => {
  const root = $('#id-lab');
  if (!root) return;
  const MEMOS = [
    ['20261106-120000', '旅行の持ち物'],
    ['20261105-090000', '会議のメモ'],
    ['20261104-174052', 'CLI の設計'],
    ['20261104-174043-2', 'CLI の設計（同じ秒）'],
    ['20261104-174043', '牛乳を買う'],
  ];
  const ids = MEMOS.map(([id]) => id).sort(); // store.mjs の ids() と同じく、名前の順
  function resolve(input) {
    const want = String(input).normalize('NFC');
    const exact = ids.find((id) => id.normalize('NFC') === want);
    if (exact !== undefined) return { id: exact, hits: [exact] };
    const hits = ids.filter((id) => id.normalize('NFC').startsWith(want));
    if (want !== '' && hits.length === 1) return { id: hits[0], hits };
    if (hits.length > 1 && want !== '') {
      const shown = hits.slice(0, 5).join(', ') + (hits.length > 5 ? ` ほか ${hits.length - 5} 件` : '');
      return { error: `"${input}" に当てはまるメモが ${hits.length} 件あります: ${shown}`, hits };
    }
    return { error: `メモが見つかりません: ${input}`, hits };
  }
  const input = $('#id-in', root);
  function draw() {
    const r = resolve(input.value);
    $('#id-list', root).innerHTML = MEMOS.map(([id, title]) =>
      `<li class="${r.id === id ? 'hit' : r.hits.includes(id) ? 'cand' : ''}"><code>${id}.md</code><span>${esc(title)}</span></li>`).join('');
    $('#id-out', root).innerHTML = r.error
      ? `<b class="bad">終了コード 1</b>memo: ${esc(r.error)}`
      : `<b>${esc(r.id)}.md を表示する</b>${r.id === input.value ? '同じ id がありました。' : `「${esc(input.value)}」で始まる id は、これだけでした。`}`;
    $$('[data-id]', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === input.value)));
  }
  input.addEventListener('input', draw);
  for (const b of $$('[data-id]', root)) b.addEventListener('click', () => { input.value = b.dataset.id; draw(); });
  draw();
})();
})();
