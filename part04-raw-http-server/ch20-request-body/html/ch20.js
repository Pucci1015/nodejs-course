/* 第20章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch20/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1": {"label": "2節 node samples/body-chunks.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/body-chunks.mjs"], [0, "w", 250], [0, "o", "http://127.0.0.1:9200/ で待っています"], [0, "o", "「あいう」（9 バイト）を、4 バイトと 5 バイトに分けて送ります"], [0, "o", "  チャンク 1: 4 バイト"], [0, "o", "  チャンク 2: 5 バイト"], [0, "o", "  チャンクごとに戻す: \"あ���う\""], [0, "o", "  つないでから戻す  : \"あいう\""]]},
  "te-s4-2-1": {"label": "4.2節 node read-body.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node read-body.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -d 'こんにちは' http://127.0.0.1:9206/"], [0, "w", 250], [0, "o", "15 バイト受け取りました: こんにちは"], [0, "$", "curl -i -d \"$(seq 1 500)\" http://127.0.0.1:9206/"], [0, "w", 250], [0, "o", "HTTP/1.1 413 Payload Too Large"], [0, "o", "..."], [0, "o", "ボディは 1000 バイトまでです"]]},
  "te-s5-1-1": {"label": "5.1節 node form-server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node form-server.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -d 'name=ねこ&tags=js&tags=node' http://127.0.0.1:9206/submit"], [0, "w", 250], [0, "o", "名前: ねこ"], [0, "o", "タグ: js, node"], [0, "$", "curl -d 'name=a+b%2Bc' http://127.0.0.1:9206/submit"], [0, "w", 250], [0, "o", "名前: a b+c"], [0, "o", "タグ: （なし）"], [0, "$", "curl -i -H 'Content-Type: text/plain' -d 'x' http://127.0.0.1:9206/submit"], [0, "w", 250], [0, "o", "HTTP/1.1 415 Unsupported Media Type"], [0, "o", "..."]]},
  "te-s6-1-1": {"label": "6.1節 node samples/json-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/json-demo.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -s -H 'Content-Type: application/json' -d '{\"name\":' http://127.0.0.1:9202/api/echo"], [0, "w", 250], [0, "o", "{\"error\":\"JSON として読めません\",\"requestId\":\"...\"}"]]},
  "te-s6-2-1": {"label": "6.2節 curl -s -H 'Content-Type: application/json' -d '{\"id\":9007199254740993,\"a\":1,\"a\":2}' http://127.0.0.1:9202/api/echo", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s -H 'Content-Type: application/json' -d '{\"id\":9007199254740993,\"a\":1,\"a\":2}' http://127.0.0.1:9202/api/echo"], [0, "w", 250], [0, "o", "{\"received\":\"{\\\"id\\\":9007199254740993,\\\"a\\\":1,\\\"a\\\":2}\",\"top\":\"object\",\"fields\":{\"id\":{\"value\":9007199254740992,\"type\":\"number\"},\"a\":{\"value\":2,\"type\":\"number\"}}}"]]},
  "te-s6-3-1": {"label": "6.3節 node json-server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node json-server.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -i -H 'Content-Type: application/json' -d '{\"name\":\" alice \",\"isAdmin\":true}' http://127.0.0.1:9206/api/users"], [0, "w", 250], [0, "o", "HTTP/1.1 201 Created"], [0, "o", "..."], [0, "o", "{\"name\":\"alice\"}"], [0, "$", "curl -H 'Content-Type: application/json' -d '{\"name\":' http://127.0.0.1:9206/api/users"], [0, "w", 250], [0, "o", "{\"error\":\"JSON として読めません\"}"], [0, "$", "curl -H 'Content-Type: application/json' -d '[1]' http://127.0.0.1:9206/api/users"], [0, "w", 250], [0, "o", "{\"error\":\"オブジェクトで送ってください\"}"], [0, "$", "curl -d 'name=x' http://127.0.0.1:9206/api/users"], [0, "w", 250], [0, "o", "{\"error\":\"JSON で送ってください\"}"]]},
  "te-s7-1-1": {"label": "7.1節 node pick-keys.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node pick-keys.mjs"], [0, "w", 250], [0, "o", "そのまま広げる : { id: 999, isAdmin: true, name: 'alice', text: 'こんにちは' }"], [0, "o", "決めたキーだけ : { id: 1, isAdmin: false, name: 'alice', text: 'こんにちは' }"]]},
  "te-s7-2-1": {"label": "7.2節 node samples/proto-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/proto-demo.mjs"], [0, "w", 250], [0, "o", "--- JSON.parse そのもの"], [0, "o", "Object.keys(data)      → [ 'theme', '__proto__' ]"], [0, "o", "data.isAdmin           → undefined"], [0, "o", ""], [0, "o", "--- Object.assign で、自分の設定に混ぜる"], [0, "o", "settings.theme         → dark"], [0, "o", "settings.isAdmin       → true （settings のプロトタイプが差し替わった）"], [0, "o", ""], [0, "o", "--- よくある「深い」マージの関数"], [0, "o", "関係ない user.isAdmin  → true （すべてのオブジェクトの元 Object.prototype が書き換わった）"], [0, "o", "({}).isAdmin           → true"]]},
  "ex-ex1-1": {"label": "問題1 node --test media-type.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test media-type.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test form-fields.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test form-fields.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node --test validate-message.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test validate-message.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "body", "term": "ボディ", "en": "body", "match": ["ボディ"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "リクエストのヘッダの後ろに続く中身。フォームの値、JSON、ファイルなどが入る。"},
  {"id": "chunk", "term": "チャンク", "en": "chunk", "match": ["チャンク"], "ref": "#s2", "refLabel": "2節", "short": "ボディが届くときの、ひとかたまり。大きなボディは、いくつものチャンクに分かれて届く。"},
  {"id": "s413", "term": "413 Content Too Large", "match": ["413"], "ref": "#s4", "refLabel": "4節", "short": "「ボディが大きすぎる」というステータス。上限を超えたら、読むのをやめてこれを返す。"},
  {"id": "s415", "term": "415 Unsupported Media Type", "match": ["415"], "ref": "#s3", "refLabel": "3節", "short": "「その Content-Type（や種類）は受け付けない」というステータス。"},
  {"id": "urlencoded", "term": "application/x-www-form-urlencoded", "match": ["x-www-form-urlencoded"], "ref": "#s3", "refLabel": "3節", "short": "HTML のフォームの既定の送り方。<code>name=値&amp;name=値</code> の形で、記号と日本語は <code>%xx</code> にする。"},
  {"id": "crlf", "term": "CR LF", "match": ["CR LF"], "ref": "#s5-1", "refLabel": "5.1節", "short": "改行の2文字（<code>\\r\\n</code>）。フォームでは、テキストエリアの改行は <code>%0D%0A</code> として送られる。"},
  {"id": "s303", "term": "303 See Other", "match": ["303"], "ref": "#s5-2", "refLabel": "5.2節", "short": "「別の URL を GET で開き直して」というリダイレクト。フォームを受け取った後に返すと、再読み込みで二重に送られない（PRG）。"},
  {"id": "prg", "term": "PRG", "en": "Post/Redirect/Get", "match": ["PRG"], "ref": "#s5-2", "refLabel": "5.2節", "short": "POST を受け取ったら 303 で別の URL へ送り、GET で結果を見せる書き方（第2部 第10章）。"},
  {"id": "syntaxerror", "term": "SyntaxError", "match": ["SyntaxError"], "ref": "#s6-1", "refLabel": "6.1節", "short": "書き方が正しくないときの例外。<code>JSON.parse</code> は、JSON として読めないと投げる。"},
  {"id": "s422", "term": "422 Unprocessable Content", "match": ["422"], "ref": "#s6-3", "refLabel": "6.3節", "short": "「読めたが、中身が決まりに合わない」というステータス。読めないなら 400 にする。"},
  {"id": "massassign", "term": "マスアサインメント", "en": "mass assignment", "match": ["マスアサインメント"], "ref": "#s7-1", "refLabel": "7.1節", "short": "受け取ったオブジェクトをそのまま保存して、客が <code>isAdmin</code> のような、決めていないキーまで書き換えられてしまう問題。"},
  {"id": "protopollution", "term": "プロトタイプ汚染", "en": "prototype pollution", "match": ["プロトタイプ汚染"], "ref": "#s7-2", "refLabel": "7.2節", "short": "<code>__proto__</code> などのキーで、すべてのオブジェクトが共有するプロトタイプを書き換えてしまう問題。"},
  {"id": "proto", "term": "__proto__", "match": ["__proto__"], "ref": "#s7-2", "refLabel": "7.2節", "short": "オブジェクトのプロトタイプを指す特別な名前。受け取った JSON にあれば断る。"},
  {"id": "multipart", "term": "multipart/form-data", "match": ["multipart/form-data"], "ref": "#s8-1", "refLabel": "8.1節", "short": "ファイルを送るときの形。境界の文字列（boundary）で区切って、項目ごとにヘッダと中身を並べる。"},
  {"id": "formdata", "term": "FormData", "match": ["FormData"], "ref": "#s8-1", "refLabel": "8.1節", "short": "フォームの項目を表すオブジェクト。Node.js にもブラウザと同じものがあり、<code>Request</code> の <code>formData()</code> で multipart を読める。"},
  {"id": "magic", "term": "マジックナンバー", "en": "magic number", "match": ["マジックナンバー"], "ref": "#s8-2", "refLabel": "8.2節", "short": "ファイルの先頭の、種類ごとに決まったバイト（PNG なら <code>89 50 4E 47</code>）。名前や Content-Type より信じられる。"},
  {"id": "randomuuid", "term": "randomUUID", "en": "crypto.randomUUID", "match": ["randomUUID"], "ref": "#s8-2", "refLabel": "8.2節", "short": "推測できない ID を作る関数。保存するファイルの名前に使い、客が送ってきた名前は使わない。"}
];

Course.init({ key: 'ch20', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
/* 練習問題の解答（HttpError、readContactForm、validateMessage、safeMerge・pick、detectImageType）をそのまま使う */
// 練習問題5 解答例: ハンドラを包んで、エラー・リクエスト ID・アクセスログをまとめて扱う

// 客に見せてよいエラー（400 番台）。メッセージをそのまま返す
class HttpError extends Error {
  constructor(status, message, { headers = {} } = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.headers = headers;
  }
}

const ID_RE = /^[A-Za-z0-9-]{1,64}$/;

function sendError(res, status, message, requestId, headers = {}) {
  const body = JSON.stringify({ error: message, requestId });
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...headers,
  });
  res.end(body);
}

/**
 * @param {(req, res) => unknown} handler
 * @param {{ logger?: { info: Function, error: Function }, now?: () => number }} [options]
 * @returns {(req, res) => Promise<void>} http.createServer に渡す関数
 */
function createApp(handler, { logger = console, now = () => performance.now() } = {}) {
  return async (req, res) => {
    const start = now();
    // 客が付けてきた ID は、形が正しいときだけ使う（ログに変な文字を書かせない）
    const incoming = req.headers['x-request-id'];
    const id = typeof incoming === 'string' && ID_RE.test(incoming) ? incoming : crypto.randomUUID();
    req.id = id;
    res.setHeader('X-Request-Id', id);

    // close は、終わりまで返せたときも、客が先に切ったときも、必ず1回来る
    res.once('close', () => {
      const ms = Math.round(now() - start);
      const status = res.writableFinished ? res.statusCode : 'aborted';
      logger.info(`${req.method} ${req.url} ${status} ${ms}ms ${id}`);
    });

    try {
      await handler(req, res);
    } catch (err) {
      const isClient = err instanceof HttpError && err.status >= 400 && err.status < 500;
      if (!isClient) logger.error(`[${id}] ${req.method} ${req.url}`, err);
      if (res.headersSent) {
        res.destroy(); // 途中まで返してしまった。切って、失敗したことを客に伝える
        return;
      }
      if (isClient) sendError(res, err.status, err.message, id, err.headers);
      else sendError(res, 500, 'Internal Server Error', id); // 中身（スタックなど）は見せない
    }
  };
}
// 練習問題2 の模範解答
function readContactForm(bodyText) {
  const form = new URLSearchParams(bodyText);
  return {
    name: (form.get('name') ?? '').trim(),
    message: (form.get('message') ?? '').trim(),
    tags: form.getAll('tags'),
    agree: form.has('agree'), // チェックしなかったチェックボックスは、名前ごと送られない
  };
}
// 練習問題3 の模範解答
function validateMessage(data) {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return { ok: false, errors: ['オブジェクトで送ってください'] };
  }

  const errors = [];
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const text = typeof data.text === 'string' ? data.text.trim() : '';
  if (name.length < 1 || name.length > 20) errors.push('name は 1〜20 文字で書いてください');
  if (text.length < 1 || text.length > 200) errors.push('text は 1〜200 文字で書いてください');

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: { name, text } }; // 決めたキーだけで、新しいオブジェクトを作る
}
// 問題6 解答例: 受け取った JSON を、安全に混ぜる・選ぶ

// オブジェクトの仕組みに関わる名前。受け取ったデータに入っていたら断る
const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * JSON Merge Patch（RFC 7396）の決まりで、target に patch を混ぜた「新しい」オブジェクトを返す。
 * - patch の値がオブジェクトなら、中まで混ぜる
 * - null なら、そのキーを消す
 * - それ以外（配列も）は、置き換える
 */
function safeMerge(target, patch, { maxDepth = 10 } = {}) {
  function merge(t, p, depth) {
    if (!isPlainObject(p)) return structuredClone(p); // 配列や値は、そのまま置き換える（コピーして）
    if (depth > maxDepth) throw new HttpError(400, `入れ子が深すぎます（${maxDepth} 段まで）`);
    const result = {};
    // 元の値をコピーする（target は書き換えない）
    if (isPlainObject(t)) {
      for (const key of Object.keys(t)) result[key] = t[key];
    }
    for (const key of Object.keys(p)) {
      if (FORBIDDEN.has(key)) throw new HttpError(400, `使えないキーです: ${key}`);
      const value = p[key];
      if (value === null) {
        delete result[key];
      } else {
        // Object.hasOwn で、自分のキーだけを見る（プロトタイプの先のものを拾わない）
        const current = Object.hasOwn(result, key) ? result[key] : undefined;
        // defineProperty で入れると、どんな名前でも「ふつうのキー」として入る
        Object.defineProperty(result, key, { value: merge(current, value, depth + 1), enumerable: true, writable: true, configurable: true });
      }
    }
    return result;
  }
  return merge(target, patch, 1);
}

/** 決めたキーだけを取り出す。自分のキー（hasOwn）だけ。受け取ったデータに余計なものが入っていても無視する */
function pick(obj, keys) {
  const result = {};
  if (!isPlainObject(obj)) return result;
  for (const key of keys) {
    if (Object.hasOwn(obj, key)) result[key] = obj[key];
  }
  return result;
}
// 問題7 解答例: アップロードされた画像を、安全に保存する

// ファイルの先頭のバイト（マジックナンバー）で、本当の種類を調べる
const SIGNATURES = [
  { type: 'image/png', ext: '.png', test: (b) => [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((x, i) => b[i] === x) },
  { type: 'image/jpeg', ext: '.jpg', test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { type: 'image/gif', ext: '.gif', test: (b) => ['GIF87a', 'GIF89a'].includes(ascii(b, 0, 6)) },
  { type: 'image/webp', ext: '.webp', test: (b) => ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP' },
];
function ascii(bytes, start, end) {
  return String.fromCharCode(...bytes.subarray(start, end));
}

/** 先頭のバイトから、画像の種類（{ type, ext }）を調べる。知らない種類なら null */
function detectImageType(bytes) {
  const sig = SIGNATURES.find((s) => s.test(bytes));
  return sig ? { type: sig.type, ext: sig.ext } : null;
}

/**
 * formData() で受け取った File を、dir の中に新しい名前で保存する
 * @param {File} file
 * @param {string} dir
 * @returns {Promise<{ id: string, path: string, type: string, size: number, originalName: string }>}
 */
async function saveImage(file, dir, { maxBytes = 1024 * 1024 } = {}) {
  if (!(file instanceof File)) throw new HttpError(400, 'ファイルを選んでください');
  if (file.size === 0) throw new HttpError(400, '空のファイルです');
  if (file.size > maxBytes) throw new HttpError(413, `ファイルが大きすぎます（上限 ${maxBytes} バイト）`);

  const bytes = new Uint8Array(await file.arrayBuffer());
  // file.type（客が言っている種類）や、名前の拡張子は信じない。中身で決める
  const kind = detectImageType(bytes);
  if (!kind) throw new HttpError(415, 'PNG・JPEG・GIF・WebP の画像を選んでください');

  // 保存する名前は、こちらで作る。客の付けた名前（../../x や .htaccess）はパスに使わない
  const id = crypto.randomUUID();
  const file2 = path.join(dir, id + kind.ext);
  await fs.writeFile(file2, bytes, { flag: 'wx' }); // 同じ名前があれば失敗させる（上書きしない）
  return {
    id,
    path: file2,
    type: kind.type,
    size: bytes.length,
    // 表示のためだけに残す。制御文字を除き、長さも切る（HTML に出すときは、さらにエスケープする）
    originalName: [...file.name.replace(/[\u0000-\u001f\u007f]/g, '')].slice(0, 100).join(''),
  };
}

/* 5.1節 ブラウザが送るフォームのボディ */
(() => {
  const root = $('#form-lab');
  if (!root) return;
  const form = $('form', root);
  function draw() {
    // ブラウザが application/x-www-form-urlencoded で送るときと同じ形。送るときは改行を CR LF にそろえる（HTML の決まり）
    const p = new URLSearchParams();
    for (const [k, v] of new FormData(form)) p.append(k, v.replace(/\r\n|\r|\n/g, '\r\n'));
    const body = p.toString();
    $('#form-body', root).textContent = body || '（空）';
    $('#form-parsed', root).textContent = JsLabLite(readContactForm(body));
  }
  form.addEventListener('input', draw);
  form.addEventListener('change', draw);
  form.addEventListener('submit', (e) => { e.preventDefault(); draw(); });
  draw();
})();

function JsLabLite(v) { return JSON.stringify(v, null, 2); }

/* 6・7節 JSON のボディを確かめる */
(() => {
  const root = $('#json-lab');
  if (!root) return;
  const ta = $('#json-in', root);
  const SAVED = { name: 'alice', text: '最初の投稿', settings: { theme: 'light' } };
  function draw() {
    const steps = [];
    let data;
    try {
      data = JSON.parse(ta.value);
      steps.push(['', `JSON.parse: 読めた → <code>${esc(JSON.stringify(data))}</code>`]);
    } catch (err) {
      steps.push(['ng', `JSON.parse: ${esc(err.name)} → <b>400</b>（読めない）`]);
      return render(steps);
    }
    const v = validateMessage(data);
    if (!v.ok) steps.push(['ng', `validateMessage: <b>422</b> ${esc(v.errors.join(' / '))}`]);
    else steps.push(['', `validateMessage: OK → 保存するのは <code>${esc(JSON.stringify(v.value))}</code>（決めたキーだけ）`]);
    try {
      const merged = safeMerge(SAVED, data);
      steps.push(['', `safeMerge(保存済み, ボディ): <code>${esc(JSON.stringify(merged))}</code>`]);
    } catch (err) {
      steps.push(['ng', `safeMerge(保存済み, ボディ): <b>${err.status}</b> ${esc(err.message)}`]);
    }
    steps.push(['', `pick(ボディ, ['name', 'text']): <code>${esc(JSON.stringify(pick(data, ['name', 'text'])))}</code>`]);
    render(steps);
  }
  function render(steps) {
    $('#json-log', root).innerHTML = steps.map(([c, t]) => `<li class="${c}">${t}</li>`).join('');
    $$('[data-j]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.j === ta.value)));
  }
  ta.addEventListener('input', draw);
  for (const x of $$('[data-j]', root)) x.addEventListener('click', () => { ta.value = x.dataset.j; draw(); });
  draw();
})();

/* 8.2節 先頭のバイトで種類を調べる */
(() => {
  const root = $('#magic-lab');
  if (!root) return;
  const enc = (s) => new TextEncoder().encode(s);
  const SAMPLES = {
    png: Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0x0d, 0x49, 0x48, 0x44, 0x52]),
    jpeg: Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0, 1]),
    gif: enc('GIF89a\x01\x00\x01\x00'),
    svg: enc('<svg xmlns="http://www.w3.org/2000/svg"><circle r="4"/></svg>'),
    text: enc('PNG のふりをしたテキスト'),
  };
  function show(bytes, name) {
    const head = [...bytes.subarray(0, 12)].map((b) => b.toString(16).padStart(2, '0')).join(' ');
    const r = detectImageType(bytes);
    $('#magic-out', root).innerHTML = `${esc(name)}: 先頭のバイト <code>${head}</code><br>${r ? `<b>${esc(r.type)}</b>保存するときの拡張子は <code>${esc(r.ext)}</code>（名前は randomUUID で作る）` : '<b class="bad">415</b>画像として受け付けない（知らない種類）'}`;
  }
  for (const x of $$('[data-m]', root)) x.addEventListener('click', () => {
    $$('[data-m]', root).forEach((y) => y.setAttribute('aria-pressed', String(y === x)));
    show(SAMPLES[x.dataset.m], x.dataset.name);
  });
  $('#magic-file', root).addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    $$('[data-m]', root).forEach((y) => y.setAttribute('aria-pressed', 'false'));
    show(new Uint8Array(await f.slice(0, 64).arrayBuffer()), `${f.name}（ブラウザが言う種類: ${f.type || '不明'}）`);
  });
  $$('[data-m]', root)[0].click();
})();
})();
