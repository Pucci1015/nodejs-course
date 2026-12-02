/* 第14章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、この章の図と実験室。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
/*@AUTO_SIMS@*/
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  { id: 'module', term: 'モジュール', en: 'module', match: ['モジュール'], mark: false, ref: '#s1', refLabel: '1節',
    short: '「1つのファイル = 1つのまとまり」。中の名前はそのファイルの中だけで見え、export したものだけを外に見せる。' },
  { id: 'evaluate', term: '評価', en: 'evaluate', match: ['評価'], ref: '#s1', refLabel: '1節',
    short: 'モジュールの中のコードを実行して、export する値を作ること。何度 import しても1回だけ。' },
  { id: 'esm', term: 'ES Modules（ESM）', en: 'ECMAScript Modules', match: ['ES Modules', 'ESM'], mark: false, ref: '#s2', refLabel: '2節',
    short: '<code>import</code>・<code>export</code> を使う、JavaScript の言語の仕様で決められたモジュールの仕組み。' },
  { id: 'default', term: 'default export', en: 'default export', match: ['default export'], ref: '#s2-1', refLabel: '2.1節',
    short: '1つのモジュールに1つだけ決められる「代表の」export。<code>import 好きな名前 from …</code> と、<code>{ }</code> なしで受け取る。' },
  { id: 'live', term: 'ライブバインディング', en: 'live binding', match: ['ライブバインディング'], ref: '#s2-1', refLabel: '2.1節',
    short: 'import した名前が、値のコピーではなく、元のモジュールの変数を覗く「窓」になっていること。' },
  { id: 'import-meta', term: 'import.meta', en: 'import.meta', match: ['import.meta'], ref: '#s2-2', refLabel: '2.2節',
    short: 'そのモジュール自身についての情報。<code>url</code>・<code>filename</code>・<code>dirname</code>・<code>resolve()</code> など。' },
  { id: 'dynamic', term: '動的 import', en: 'dynamic import', match: ['動的 import'], ref: '#s2-3', refLabel: '2.3節',
    short: '<code>import(名前)</code> と関数のように呼んで、実行中にモジュールを読み込む書き方。Promise を返す。' },
  { id: 'tla', term: 'トップレベル await', en: 'top-level await', match: ['トップレベル await'], ref: '#s2-3', refLabel: '2.3節',
    short: 'ES Modules で、関数の外で <code>await</code> を使えること（第12章 4.3節）。' },
  { id: 'cjs', term: 'CommonJS（CJS）', en: 'CommonJS', match: ['CommonJS'], mark: false, ref: '#s3', refLabel: '3節',
    short: '<code>require()</code> と <code>module.exports</code> を使う、Node.js の古いモジュールの仕組み。' },
  { id: 'bundler', term: 'バンドラ', en: 'bundler', match: ['バンドラ'], ref: '#s3', refLabel: '3節',
    short: 'たくさんのファイルを、ブラウザ用の少ないファイルにまとめる道具（第8部の Vite など）。' },
  { id: 'strict', term: '厳格モード（strict モード）', en: 'strict mode', match: ['厳格モード', 'strict モード'], ref: '#s3', refLabel: '3節',
    short: '間違いやすい書き方をエラーにする、JavaScript の厳しいモード（第11章 1.1節）。' },
  { id: 'require-esm', term: 'require(esm)', en: 'require(esm)', match: ['require(esm)'], ref: '#s4-3', refLabel: '4.3節',
    short: 'CommonJS から、トップレベル await を使っていない ES Modules を <code>require</code> で読めること（Node.js 20.19・22.12 以降）。' },
  { id: 'specifier', term: '指定子', en: 'specifier', match: ['指定子'], ref: '#s5', refLabel: '5節',
    short: '<code>import x from \'名前\'</code> の「名前」の部分。相対パス・組み込み（<code>node:</code>）・パッケージ名の3種類。' },
  { id: 'node-modules', term: 'node_modules', en: 'node_modules', match: ['node_modules'], mark: false, ref: '#s5-2', refLabel: '5.2節',
    short: 'npm がパッケージを入れるフォルダ。プロジェクトのフォルダの中にできる。Git には入れない。' },
  { id: 'exports', term: 'exports と imports（package.json）', en: 'package exports / imports', match: [], mark: false, ref: '#s5-3', refLabel: '5.3節',
    short: '<code>exports</code> はパッケージを外から読むときの入り口、<code>imports</code> は自分の中だけで使う <code>#</code> で始まる別名。' },
  { id: 'linter', term: 'リンター', en: 'linter', match: ['リンター'], ref: '#s6', refLabel: '6節',
    short: 'ESLint のような、コードを読んで間違いやすい書き方を見つける道具。' },
  { id: 'registry', term: 'レジストリ', en: 'registry', match: ['レジストリ'], ref: '#s7-1', refLabel: '7.1節',
    short: 'パッケージを公開しておく場所。npm の既定は <code>https://registry.npmjs.org/</code>。' },
  { id: 'tarball', term: 'tarball', en: 'tarball', match: ['tarball'], ref: '#s7-1', refLabel: '7.1節',
    short: 'パッケージのファイルをまとめて圧縮した1つのファイル（<code>.tgz</code>）。' },
  { id: 'hash', term: 'ハッシュ（integrity）', en: 'integrity hash', match: ['ハッシュ'], ref: '#s7-1', refLabel: '7.1節',
    short: '中身から計算した値。1バイトでも違うと変わるので、ダウンロードしたものが記録と同じかを確かめられる。' },
  { id: 'hoist', term: '巻き上げ（hoisting）', en: 'hoisting', match: ['巻き上げ'], ref: '#s7-2', refLabel: '7.2節',
    short: '依存の依存も、できるだけ <code>node_modules</code> の一番上に平らに並べること。' },
  { id: 'semver', term: 'semver', en: 'Semantic Versioning', match: ['semver'], mark: false, ref: '#s8', refLabel: '8節',
    short: '<code>major.minor.patch</code> の3つの数で、変更の大きさを伝えるバージョンの付け方の決まり。' },
  { id: 'prerelease', term: 'プレリリース', en: 'pre-release', match: ['プレリリース'], ref: '#s8', refLabel: '8節',
    short: '正式版の前の版。<code>1.4.2-beta.1</code> のように <code>-</code> の後ろに書く。範囲で明示しないと入らない。' },
  { id: 'lockfile', term: 'ロックファイル', en: 'lockfile', match: ['ロックファイル', 'package-lock.json'], mark: false, ref: '#s9', refLabel: '9節',
    short: '実際に入れたバージョンを、依存の依存まで記録したファイル（<code>package-lock.json</code>）。Git に入れる。' },
  { id: 'ci', term: 'CI', en: 'Continuous Integration', match: ['CI'], ref: '#s9', refLabel: '9節',
    short: 'push するたびに、自動でテストなどを動かす仕組み（第11部の GitHub Actions など）。' },
  { id: 'npx', term: 'npx', en: 'npx', match: ['npx'], ref: '#s10-2', refLabel: '10.2節',
    short: '<code>node_modules/.bin</code> のコマンドを実行する。無ければレジストリからダウンロードして実行する（名前の打ち間違いに注意）。' },
  { id: 'root', term: 'root', en: 'root user', match: ['root'], ref: '#s11', refLabel: '11節',
    short: 'Mac（や Linux）の管理者のユーザー。何でも書き換えられる。<code>sudo</code> はこの権限でコマンドを実行する。' },
  { id: 'typosquat', term: 'typosquatting', en: 'typosquatting', match: ['typosquatting'], ref: '#s12-1', refLabel: '12.1節',
    short: '有名なパッケージに似た名前で、悪意のあるパッケージを公開すること。打ち間違いをねらう。' },
  { id: 'install-scripts', term: 'install スクリプト', en: 'install scripts', match: ['install スクリプト'], ref: '#s12-2', refLabel: '12.2節',
    short: '<code>npm install</code> の途中で実行される、パッケージの <code>preinstall</code>・<code>postinstall</code> などのコマンド。' },
  { id: 'audit', term: 'npm audit', en: 'npm audit', match: ['npm audit'], ref: '#s12-3', refLabel: '12.3節',
    short: '入れたパッケージに、知られている脆弱性が無いかを調べる npm のコマンド。' },
  { id: 'dependabot', term: 'Dependabot', en: 'Dependabot', match: ['Dependabot'], ref: '#later', refLabel: 'はじめに',
    short: '使っているパッケージの新しい版を知らせ、更新の PR を作ってくれる GitHub の機能（第11部）。' },
];

Course.init({ key: 'ch14', sims: SIMS, glossary: GLOSSARY });

/* ------------------------------------------------------------ 2〜3節 ライブバインディングとコピー */
(() => {
  if (!$('#bind-lab')) return;
  // 模型: モジュールの中の変数と、2通りの受け取り方
  let count = 0;
  const esmView = { get count() { return count; } };        // 窓（読むたびに元の変数を見る）
  let cjsExports = { count, getCount: () => count };        // その時点の値をコピーしたオブジェクト
  const draw = () => {
    $('#bind-real').textContent = count;
    $('#bind-esm').textContent = esmView.count;
    $('#bind-cjs').textContent = cjsExports.count;
    $('#bind-get').textContent = cjsExports.getCount();
    for (const id of ['#bind-real', '#bind-esm', '#bind-get']) { const el = $(id); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  };
  $('#bind-inc').addEventListener('click', () => { count++; draw(); });
  $('#bind-reset').addEventListener('click', () => { count = 0; cjsExports = { count, getCount: () => count }; draw(); });
  draw();
})();

/* ------------------------------------------------------------ 5.2 node_modules を探す */
(() => {
  if (!$('#nm-lab')) return;
  const DIRS = ['~/dev/part03/ch14-modules-npm/my-app/src', '~/dev/part03/ch14-modules-npm/my-app', '~/dev/part03/ch14-modules-npm', '~/dev/part03', '~/dev', '~', '/Users', '/'];
  let where = 1, run = 0;
  for (const b of $$('[data-nm]')) {
    b.addEventListener('click', () => { where = Number(b.dataset.nm); $$('[data-nm]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); go(); });
  }
  $('#nm-go').addEventListener('click', go);
  async function go() {
    const id = ++run;
    const list = $('#nm-list');
    list.innerHTML = '';
    $('#nm-out').textContent = '';
    for (let i = 0; i < DIRS.length; i++) {
      if (id !== run) return;
      const path = `${DIRS[i] === '/' ? '' : DIRS[i]}/node_modules/ms`;
      const found = i === where;
      const li = document.createElement('li');
      li.className = found ? 'hit' : 'miss';
      li.innerHTML = `<code>${esc(path)}</code><span>${found ? 'あった！' : '無い'}</span>`;
      list.append(li);
      await wait(reduceMotion ? 0 : 280);
      if (found) {
        $('#nm-out').innerHTML = `<b>${esc(DIRS[i])}/node_modules/ms を読む</b>この後、ms の <code>package.json</code> の <code>exports</code>（無ければ <code>main</code>）を見て、読むファイルを決めます（5.3節）。`;
        return;
      }
    }
    $('#nm-out').innerHTML = '<b class="bad">Error [ERR_MODULE_NOT_FOUND]: Cannot find package \'ms\'</b><code>/</code> まで探しても無かったので、エラーになります。<code>npm install ms</code> を、使うプロジェクトのフォルダで実行します。';
  }
})();

/* ------------------------------------------------------------ 5.3〜5.4 exports と imports */
(() => {
  if (!$('#ex-lab')) return;
  // samples/resolve の package.json と tiny-lib の package.json（本物と同じ中身）
  const APP_IMPORTS = { '#config': './src/config.mjs' };
  const TINY_EXPORTS = { '.': { import: './index.mjs', require: './index.cjs' }, './utils': './lib/utils.mjs', './package.json': './package.json' };
  const SPECS = ['tiny-lib', 'tiny-lib/utils', 'tiny-lib/package.json', '#config', 'node:fs', 'tiny-lib/lib/internal.mjs', 'tiny-lib/index.mjs', 'no-such-lib'];
  let how = 'import', spec = 'tiny-lib';
  const box = $('#ex-specs');
  for (const s of SPECS) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = s;
    b.addEventListener('click', () => { spec = s; draw(); });
    box.append(b);
  }
  for (const b of $$('[data-how]')) b.addEventListener('click', () => { how = b.dataset.how; $$('[data-how]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw(); });
  function resolve(s) {
    const steps = [];
    if (s.startsWith('node:')) { steps.push(['組み込みのモジュール（<code>node:</code> で始まる）', true]); return { steps, file: s }; }
    if (s.startsWith('#')) {
      steps.push(['<code>#</code> で始まるので、自分の <code>package.json</code>（samples/resolve）の <code>imports</code> を見る', true]);
      const t = APP_IMPORTS[s];
      if (!t) return { steps, err: 'ERR_PACKAGE_IMPORT_NOT_DEFINED' };
      steps.push([`<code>"${esc(s)}": "${esc(t)}"</code> がある`, true]);
      return { steps, file: `…/samples/resolve/${t.slice(2)}` };
    }
    const [name, ...rest] = s.split('/');
    steps.push([`パッケージ名は <code>${esc(name)}</code>。<code>node_modules/${esc(name)}</code> を上に向かって探す`, name === 'tiny-lib']);
    if (name !== 'tiny-lib') return { steps, err: 'ERR_MODULE_NOT_FOUND' };
    const sub = rest.length ? `./${rest.join('/')}` : '.';
    steps.push([`<code>…/samples/resolve/node_modules/tiny-lib</code> で見つかった。<code>package.json</code> の <code>exports</code> で <code>"${esc(sub)}"</code> を探す`, true]);
    const t = TINY_EXPORTS[sub];
    if (t === undefined) { steps.push([`<code>exports</code> に <code>"${esc(sub)}"</code> が無い（ファイルはあっても読めない）`, false]); return { steps, err: 'ERR_PACKAGE_PATH_NOT_EXPORTED' }; }
    let target = t;
    if (typeof t === 'object') {
      target = t[how];
      steps.push([`条件付き。今は <code>${how}</code> で読んでいるので <code>"${how}": "${esc(target)}"</code> を選ぶ`, true]);
    } else steps.push([`<code>"${esc(sub)}": "${esc(t)}"</code>`, true]);
    return { steps, file: `…/samples/resolve/node_modules/tiny-lib/${target.slice(2)}` };
  }
  function draw() {
    $$('.chip', box).forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === spec)));
    const r = resolve(spec);
    $('#ex-steps').innerHTML = r.steps.map(([t, ok]) => `<li class="${ok ? 'hit' : 'miss'}"><span>${t}</span></li>`).join('');
    $('#ex-out').innerHTML = r.err
      ? `<b class="bad">${esc(spec)} → ${r.err}</b>`
      : `<b>${esc(spec)} → ${esc(r.file)}</b>`;
  }
  draw();
})();

/* ------------------------------------------------------------ 8節 semver の範囲 */
// 練習問題8の模範解答（solutions/semver.mjs）を、そのまま埋め込んだもの（export を外しただけ）
const SemverLab = (() => {
/*@SEMVER@*/
return { parse, compare, parseRange, satisfies, maxSatisfying };
})();

(() => {
  const input = $('#sv-in');
  if (!input) return;
  const VERSIONS = ['0.0.3', '0.0.4', '0.7.3', '0.7.9', '0.8.0', '1.0.0', '1.2.3-beta.1', '1.2.3-beta.2', '1.2.3', '1.2.4-beta', '1.4.1', '1.4.2', '1.4.9', '1.5.0', '1.6.0', '1.9.9', '2.0.0-beta', '2.0.0'];
  function draw() {
    const range = input.value;
    let sets;
    try { sets = SemverLab.parseRange(range); } catch (err) {
      $('#sv-explain').innerHTML = `<span class="bad">${esc(err.message)}</span>`;
      $('#sv-versions').innerHTML = '';
      return;
    }
    const text = sets.map((set) => (set.length ? set.map(([op, t]) => `${op}${t}`).join(' ') : '（何でもよい）')).join('  ||  ');
    $('#sv-explain').innerHTML = `比較の組に直すと: <code>${esc(text)}</code>　→ 選ばれるのは <b>${esc(SemverLab.maxSatisfying(VERSIONS, range) ?? '（無し）')}</b>`;
    $('#sv-versions').innerHTML = VERSIONS.map((v) => {
      const ok = SemverLab.satisfies(v, range);
      return `<span class="sv-v ${ok ? 'ok' : 'no'}${v.includes('-') ? ' pre' : ''}">${ok ? '✓ ' : ''}${esc(v)}</span>`;
    }).join('');
  }
  input.addEventListener('input', draw);
  for (const b of $$('[data-sv]')) b.addEventListener('click', () => { input.value = b.dataset.sv; draw(); });
  draw();
})();
})();
