/* 第4部の成果物の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/bbs/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s4-2-1": {"label": "4.2節 node check-store.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node check-store.mjs"], [0, "w", 250], [0, "o", "1: {"], [0, "o", "  id: 1,"], [0, "o", "  name: 'alice',"], [0, "o", "  salt: 's',"], [0, "o", "  hash: 'h',"], [0, "o", "  createdAt: '2026-12-01T00:00:00.000Z'"], [0, "o", "}"], [0, "o", "2: null"], [0, "o", "3: [ [ 1, '最初のスレッド', 'alice', 2 ] ]"], [0, "o", "4: [ [ 1, 'alice', '', true ], [ 2, 'alice', '返信です', false ] ]"], [0, "o", "5: null null"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "thread", "term": "スレッド", "en": "thread", "match": ["スレッド"], "mark": false, "ref": "#s2-1", "refLabel": "2.1節", "short": "掲示板の話題の1つ。題名と、最初の投稿と、それに続く返信のまとまり。"},
  {"id": "gracefulbbs", "term": "グレースフルシャットダウン", "en": "graceful shutdown", "match": ["グレースフルシャットダウン"], "ref": "#s2-6", "refLabel": "2.6節", "short": "新しい接続を断り、処理中のリクエストを返し終えてから止まること（第17章7節）。"},
  {"id": "datadir", "term": "DATA_DIR", "match": ["DATA_DIR"], "ref": "#s2-4", "refLabel": "2.4節", "short": "データの JSON のファイルを置くフォルダを決める環境変数。テストでは一時フォルダにする。"},
  {"id": "atomicbbs", "term": "壊れない書き込み", "en": "atomic write", "match": ["writeFileAtomic"], "ref": "#s3-3", "refLabel": "3.3節", "short": "一時ファイルに書いてから名前を変える書き方（第15章）。途中で止まっても、古いか新しいかのどちらかが残る。"},
  {"id": "promisechain", "term": "Promise の鎖", "en": "promise chain", "match": ["Promise の鎖"], "ref": "#s3-3", "refLabel": "3.3節", "short": "前の処理の Promise に <code>.then</code> で次をつなぎ、1つずつ順に動かすこと。"},
  {"id": "authn", "term": "認証", "en": "authentication", "match": ["認証"], "ref": "#s3-5", "refLabel": "3.5節", "short": "「あなたは誰か」を確かめること。この掲示板ではログイン。"},
  {"id": "authz", "term": "認可", "en": "authorization", "match": ["認可"], "ref": "#s3-5", "refLabel": "3.5節", "short": "「その人に、その操作をしてよいか」を決めること。自分の投稿だけを消せる、など。"},
  {"id": "lostupdate", "term": "書き込みが消える", "en": "lost update", "match": ["後から終わった"], "ref": "#s3-3", "refLabel": "3.3節", "short": "2つの書き込みが、同じデータの古い中身から作られ、後から書いた方が先の変更を上書きしてしまうこと。"}
];

Course.init({ key: 'bbs', sims: SIMS, glossary: GLOSSARY, labels: {"exercises": ["完成例の動かし方", "完成例"], "samples": ["完成例のコード", "コード"]} });


/* ------------------------------------------------------------ 図と実験室 */
/* 完成例の src/validate.mjs をそのまま使う */
// 入力の確かめ。間違いがあれば、項目ごとの説明を返す（第20章 6.3節の 422）

const NAME_RE = /^[A-Za-z0-9_]{3,20}$/;
// 文字の数は、絵文字なども1文字と数える（[...s].length。第3部 第11章）
const len = (s) => [...s].length;

function validateSignup({ name, password }) {
  const errors = {};
  if (!NAME_RE.test(name)) errors.name = '名前は英数字と _ で 3〜20 文字にしてください';
  if (len(password) < 8 || len(password) > 100) errors.password = 'パスワードは 8〜100 文字にしてください';
  return errors;
}

function validateThread({ title, body }) {
  const errors = {};
  if (len(title.trim()) === 0 || len(title) > 100) errors.title = '題名は 1〜100 文字にしてください';
  Object.assign(errors, validatePost({ body }));
  return errors;
}

function validatePost({ body }) {
  const errors = {};
  if (len(body.trim()) === 0 || len(body) > 2000) errors.body = '本文は 1〜2000 文字にしてください';
  return errors;
}

/** フォームの改行を \n にそろえる（ブラウザは \r\n で送ってくる） */
const normalizeNewlines = (s) => s.replace(/\r\n?/g, '\n');

/* 2.2節 入力の決まり */
(() => {
  const root = $('#val-lab');
  if (!root) return;
  const f = (id) => $(`#${id}`, root);
  function show(errors) {
    const keys = Object.keys(errors);
    return keys.length === 0 ? '<b>OK</b>（保存して 303 で移る）' : `<b class="bad">422</b>${keys.map((k) => `${esc(k)}: ${esc(errors[k])}`).join('<br>')}`;
  }
  function draw() {
    const name = f('v-name').value.trim();
    f('v-signup').innerHTML = `<code>validateSignup</code> → ${show(validateSignup({ name, password: f('v-pass').value }))}`;
    const body = normalizeNewlines(f('v-body').value);
    f('v-thread').innerHTML = `<code>validateThread</code> → ${show(validateThread({ title: f('v-title').value, body }))}<br>題名の文字の数: ${[...f('v-title').value].length}（.length では ${f('v-title').value.length}）`;
  }
  root.addEventListener('input', draw);
  draw();
})();
})();
