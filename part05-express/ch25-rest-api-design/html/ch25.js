/* 第25章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch25/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s4-1-1": {"label": "4.1節 node problem-api.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node problem-api.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -i http://127.0.0.1:9327/api/tasks/99"], [0, "w", 250], [0, "o", "HTTP/1.1 404 Not Found"], [0, "o", "Content-Type: application/problem+json; charset=utf-8"], [0, "o", "..."], [0, "o", "{\"type\":\"about:blank\",\"title\":\"Not Found\",\"status\":404,\"detail\":\"タスク 99 はありません\",\"instance\":\"/api/tasks/99\"}"], [0, "$", "curl -si -H 'Content-Type: application/json' -d '{\"title\":\"卵\"}' http://127.0.0.1:9327/api/tasks | grep -E 'HTTP|Location'"], [0, "w", 250], [0, "o", "HTTP/1.1 201 Created"], [0, "o", "Location: /api/tasks/2"], [0, "$", "curl -s -H 'Content-Type: application/json' -d '{\"title\":\" \"}' http://127.0.0.1:9327/api/tasks"], [0, "w", 250], [0, "o", "{\"type\":\"about:blank\",\"title\":\"Unprocessable Entity\",\"status\":422,\"detail\":\"title を入力してください\",\"instance\":\"/api/tasks\"}"], [0, "$", "curl -si -X DELETE http://127.0.0.1:9327/api/tasks/1 | head -1"], [0, "w", 250], [0, "o", "HTTP/1.1 204 No Content"]]},
  "te-s5-1-1": {"label": "5.1節 node zod-try.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node zod-try.mjs"], [0, "w", 250], [0, "o", "OK   {\"title\":\"  牛乳を買う \"} → {\"title\":\"牛乳を買う\",\"status\":\"todo\",\"tags\":[]}"], [0, "o", "NG   {\"title\":\"\",\"status\":\"later\"}"], [0, "o", "      title title を入力してください"], [0, "o", "      status 無効な選択: \"todo\"、\"doing\"、\"done\"のいずれかである必要があります"], [0, "o", "NG   {\"title\":\"x\",\"owner\":\"alice\"}"], [0, "o", "      (全体) 認識されていないキー: \"owner\""], [0, "o", "limit \"20\" → 20"], [0, "o", "limit \"2e1\" → 1〜100 の整数"], [0, "o", "limit \"500\" → 大きすぎる値: numberは100以下である必要があります"]]},
  "te-s7-2-1": {"label": "7.2節 node etag-lock.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node etag-lock.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -si http://127.0.0.1:9327/api/tasks/1 | grep -E 'HTTP|ETag'"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "ETag: \"1\""], [0, "$", "curl -si -X PATCH -H 'Content-Type: application/json' -H 'If-Match: \"1\"' -d '{\"title\":\"牛乳と卵\"}' http://127.0.0.1:9327/api/tasks/1 | grep -E 'HTTP|ETag'"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "ETag: \"2\""], [0, "$", "curl -si -X PATCH -H 'Content-Type: application/json' -H 'If-Match: \"1\"' -d '{\"title\":\"x\"}' http://127.0.0.1:9327/api/tasks/1 | head -1"], [0, "w", 250], [0, "o", "HTTP/1.1 412 Precondition Failed"], [0, "$", "curl -si -X PATCH -H 'Content-Type: application/json' -d '{\"title\":\"x\"}' http://127.0.0.1:9327/api/tasks/1 | head -1"], [0, "w", 250], [0, "o", "HTTP/1.1 428 Precondition Required"]]},
  "ex-ex1-1": {"label": "問題1 node --test problem-json.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test problem-json.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test task-schema.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test task-schema.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node --test limit.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test limit.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "resource", "term": "リソース", "en": "resource", "match": ["リソース"], "mark": false, "ref": "#s2-1", "refLabel": "2.1節", "short": "REST の考え方で、API が扱う「もの」。1つ1つに URL を付け、することはメソッドで表す。 |"},
  {"id": "safe", "term": "安全", "en": "safe", "match": ["安全"], "ref": "#s3-1", "refLabel": "3.1節", "short": "そのメソッドを送っても、サーバの状態が変わらないこと。GET・HEAD・OPTIONS。 |"},
  {"id": "idempotent", "term": "冪等", "en": "idempotent", "match": ["冪等"], "ref": "#s3-1", "refLabel": "3.1節", "short": "同じリクエストを何回送っても、1回送ったのと同じ結果になること。PUT・DELETE は冪等、POST はそうではない。 |"},
  {"id": "problemdetails", "term": "Problem Details", "match": ["Problem Details", "problem+json"], "ref": "#s4-1", "refLabel": "4.1節", "short": "HTTP の API のエラーの本文の標準の形（RFC 9457）。<code>application/problem+json</code> で <code>type</code>・<code>title</code>・<code>status</code>・<code>detail</code> などを返す。 |"},
  {"id": "jsonpointer", "term": "JSON Pointer", "match": ["JSON Pointer"], "ref": "#s4-1", "refLabel": "4.1節", "short": "JSON の中の場所を <code>/tags/1</code> のように表す書き方（RFC 6901）。<code>~</code> と <code>/</code> は <code>~0</code>・<code>~1</code> にする。 |"},
  {"id": "zod", "term": "zod", "match": ["zod"], "ref": "#s5-1", "refLabel": "5.1節", "short": "入力の形をスキーマとして書き、それに合うかを確かめる JavaScript のライブラリ。Python の pydantic に近い。 |"},
  {"id": "schema", "term": "スキーマ", "en": "schema", "match": ["スキーマ"], "ref": "#s5-1", "refLabel": "5.1節", "short": "データの形（項目・型・長さ・選べる値）を書いたもの。 |"},
  {"id": "safeparse", "term": "safeParse", "match": ["safeParse"], "ref": "#s5-1", "refLabel": "5.1節", "short": "zod のスキーマで確かめ、投げずに <code>{ success, data }</code> か <code>{ success, error }</code> を返す。<code>parse</code> は合わなければ <code>ZodError</code> を投げる。 |"},
  {"id": "strictobject", "term": "z.strictObject", "en": "strictObject", "match": ["strictObject"], "ref": "#s5-1", "refLabel": "5.1節", "short": "知らない項目があると間違いにする zod のオブジェクト。<code>z.object</code> は知らない項目を黙って取り除く。 |"},
  {"id": "coerce", "term": "z.coerce", "en": "coerce", "match": ["z.coerce"], "ref": "#s5-2", "refLabel": "5.2節", "short": "確かめる前に <code>Number(…)</code> などで型を変える zod の書き方。<code>Number('')</code> が 0 になるので、クエリには使わない。 |"},
  {"id": "cursor", "term": "カーソル", "en": "cursor", "match": ["カーソル"], "ref": "#s6-2", "refLabel": "6.2節", "short": "「ここまで読んだ」を表すしおり。サーバが作って渡し、次のページを頼むときに送り返してもらう。 |"},
  {"id": "offset", "term": "オフセット", "en": "offset", "match": ["オフセット"], "ref": "#s6-2", "refLabel": "6.2節", "short": "「先頭から何件飛ばすか」でページを分ける方法。途中で足したり消したりすると、ずれる。 |"},
  {"id": "optimistic", "term": "楽観的ロック", "en": "optimistic locking", "match": ["楽観的ロック"], "ref": "#s7-2", "refLabel": "7.2節", "short": "先にロックせず、書くときに「見ていた版のままか」を確かめ、違えば断る方法。 |"},
  {"id": "ifmatch", "term": "If-Match", "match": ["If-Match"], "ref": "#s7-2", "refLabel": "7.2節", "short": "「この ETag の版なら変えてよい」と頼むヘッダ。違えば 412。 |"},
  {"id": "strongetag", "term": "強い ETag", "en": "strong ETag", "match": ["強い ETag"], "ref": "#s7-3", "refLabel": "7.3節", "short": "<code>W/</code> の付かない ETag。バイトまで同じことを表す。If-Match の比べ方には強い ETag が要る。 |"},
  {"id": "idemkey", "term": "Idempotency-Key", "match": ["Idempotency-Key"], "ref": "#s8-2", "refLabel": "8.2節", "short": "POST を送り直しても二重にできないように、客が付ける一意のキー。サーバは同じキーの2回目に、1回目の結果を返す。 |"},
  {"id": "openapi", "term": "OpenAPI", "match": ["OpenAPI"], "ref": "#s9-2", "refLabel": "9.2節", "short": "API の URL・メソッド・入力・応答を、決まった形（YAML か JSON）で書く説明書の書き方。 |"}
];

Course.init({ key: 'ch25', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */
/* 7節 条件つきリクエスト: 練習問題8の解答をそのまま使う */
// 練習問題8の模範解答: If-Match・If-None-Match を、RFC 9110 13.2.2 の順番どおりに確かめる

/**
 * ETag の並び（'"a", W/"b", *'）を読む。
 * 返すもの: '*' か、[{ weak, tag }] の配列。形の正しくないものは入れない（どれにもあてはまらない）
 * opaque-tag の中には , を書けるので、split(',') では読めない
 */
function parseEntityTags(header) {
  if (header === undefined || header === null) return [];
  const s = String(header).trim();
  if (s === '*') return '*';
  const list = [];
  // 修正: 「W/ があるかもしれない "…"」を前から1つずつ取り出す。" の中には " 以外の見える文字が入る
  const re = /\s*(W\/)?"([\x21\x23-\x7e\x80-\xff]*)"\s*(?:,|$)/y;
  let m;
  while (re.lastIndex < s.length && (m = re.exec(s))) list.push({ weak: Boolean(m[1]), tag: m[2] });
  return list;
}

/** 強い比べ方: どちらも強い ETag で、中身が同じ（If-Match で使う） */
const strongMatch = (a, b) => !a.weak && !b.weak && a.tag === b.tag;
/** 弱い比べ方: W/ を気にせず、中身が同じ（If-None-Match で使う） */
const weakMatch = (a, b) => a.tag === b.tag;

/**
 * 条件つきリクエストを確かめる。
 * @param {{ method: string, ifMatch?: string, ifNoneMatch?: string, etag?: string, exists: boolean, requireIfMatch?: boolean }} o
 *   etag は今のものの ETag（'"3"' の形）。exists が false なら、まだ無い
 * @returns {'proceed' | 304 | 412 | 428}
 */
function evaluatePreconditions({ method, ifMatch, ifNoneMatch, etag, exists, requireIfMatch = false }) {
  const current = exists && etag ? parseEntityTags(etag)[0] : undefined;
  const safe = method === 'GET' || method === 'HEAD';

  // 追加: 変えるリクエストで If-Match も If-None-Match も無いなら 428（「どの版を見たか」を送ってもらう）
  if (requireIfMatch && !safe && ifMatch === undefined && ifNoneMatch === undefined) return 428;

  // 1. If-Match（RFC 9110 13.2.2 の手順1）
  if (ifMatch !== undefined) {
    const tags = parseEntityTags(ifMatch);
    // 修正: * は「何かあれば」。無いものに * は 412
    const ok = tags === '*' ? exists : current !== undefined && tags.some((t) => strongMatch(t, current));
    if (!ok) return 412;
  }

  // 3. If-None-Match（手順3）。If-Match があっても確かめる
  if (ifNoneMatch !== undefined) {
    const tags = parseEntityTags(ifNoneMatch);
    const matched = tags === '*' ? exists : current !== undefined && tags.some((t) => weakMatch(t, current));
    // 修正: あてはまったとき、GET・HEAD は 304、それ以外（PUT で上書きしない、など）は 412
    if (matched) return safe ? 304 : 412;
  }
  return 'proceed';
}
(() => {
  const root = $('#pre-lab');
  if (!root) return;
  const f = (id) => $(`#${id}`, root);
  const MEANING = {
    proceed: '<b>進める</b>（PATCH・DELETE なら変える。GET なら 200 で本文を返す）',
    304: '<b>304 Not Modified</b>（変わっていない。本文を送らない）',
    412: '<b class="bad">412 Precondition Failed</b>（見ていた版と違う。変えない）',
    428: '<b class="bad">428 Precondition Required</b>（If-Match を付けて送ってほしい）',
  };
  function draw() {
    const opt = (v) => (v.trim() === '' ? undefined : v);
    const exists = f('pre-exists').checked;
    const r = evaluatePreconditions({
      method: f('pre-method').value,
      ifMatch: opt(f('pre-im').value),
      ifNoneMatch: opt(f('pre-inm').value),
      etag: exists ? '"3"' : undefined,
      exists,
      requireIfMatch: f('pre-req').checked,
    });
    const im = parseEntityTags(opt(f('pre-im').value));
    const list = (tags) => (tags === '*' ? '*（何かあれば）' : tags.length ? tags.map((t) => `${t.weak ? '弱い' : '強い'} "${esc(t.tag)}"`).join('、') : '（なし）');
    f('pre-out').innerHTML = `<code>evaluatePreconditions</code> → ${MEANING[r]}<br>If-Match を読んだもの: ${list(im)}`;
  }
  root.addEventListener('input', draw);
  root.addEventListener('change', draw);
  $$('[data-p]', root).forEach((b) =>
    b.addEventListener('click', () => {
      const [m, im, inm] = b.dataset.p.split('|');
      f('pre-method').value = m;
      f('pre-im').value = im;
      f('pre-inm').value = inm;
      draw();
    }),
  );
  draw();
})();
})();
