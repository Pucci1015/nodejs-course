/* 第27章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch27/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-2-1": {"label": "2.2節 node long-wait.mjs", "panes": ["ターミナル"], "steps": [[0, "o", "# 1つ目"], [0, "$", "node long-wait.mjs"], [0, "w", 250], [0, "o", "# 2つ目: 答えが返らずに待つ"], [0, "$", "curl -s 'http://127.0.0.1:9347/api/messages/wait?since=0'"], [0, "w", 250], [0, "o", "# 3つ目: メッセージを送ると、2つ目にすぐ返る"], [0, "$", "curl -s -H 'Content-Type: application/json' -d '{\"text\":\"やあ\"}' http://127.0.0.1:9347/api/messages"], [0, "w", 250], [0, "o", "{\"id\":1,\"text\":\"やあ\"}"]]},
  "te-s3-1-1": {"label": "3.1節 node sse-clock.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node sse-clock.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで（Ctrl+C で止める）"], [0, "$", "curl -N http://127.0.0.1:9347/clock"], [0, "w", 250], [0, "o", "retry: 3000"], [0, "o", ""], [0, "o", "event: tick"], [0, "o", "data: {\"now\":\"2026-11-09T09:00:01.911Z\"}"], [0, "o", "id: 1"], [0, "o", ""], [0, "o", "event: tick"], [0, "o", "data: {\"now\":\"2026-11-09T09:00:02.916Z\"}"], [0, "o", "id: 2"], [0, "o", "..."]]},
  "te-s4-5-1": {"label": "4.5節 node ws-echo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node ws-echo.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "node ws-client.mjs こんにちは"], [0, "w", 250], [0, "o", "つながりました"], [0, "o", "届いた: {\"type\":\"chat\",\"text\":\"こんにちは\"}"], [0, "o", "届いた: {\"type\":\"error\",\"text\":\"JSON ではありません\"}"], [0, "o", "閉じました"], [0, "$", "ORIGIN=http://other.localhost node ws-client.mjs こんにちは"], [0, "w", 250], [0, "o", "つなげませんでした"], [0, "o", "閉じました"]]},
  "ex-ex1-1": {"label": "問題1 node --test sse-text.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test sse-text.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test waiters.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test waiters.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node --test chat-message.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test chat-message.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "polling", "term": "ポーリング", "en": "polling", "match": ["ポーリング"], "ref": "#s2-1", "refLabel": "2.1節", "short": "画面が決まった間隔で、ふつうの GET で聞き直す方法。 |"},
  {"id": "longpoll", "term": "ロングポーリング", "en": "long polling", "match": ["ロングポーリング"], "ref": "#s2-2", "refLabel": "2.2節", "short": "サーバが、新しいものが来るまで答えずに待つ方法。答えたら、画面はすぐに聞き直す。 |"},
  {"id": "sse", "term": "SSE", "en": "Server-Sent Events", "match": ["SSE", "Server-Sent Events"], "mark": false, "ref": "#s3", "refLabel": "3節", "short": "1つの GET の応答を終わらせずに、<code>text/event-stream</code> の形でイベントを書き足していく方法。サーバ → 客の一方向。 |"},
  {"id": "eventsource", "term": "EventSource", "match": ["EventSource"], "ref": "#s3-2", "refLabel": "3.2節", "short": "ブラウザで SSE を受け取る部品。切れると自分でつなぎ直し、最後の id を <code>Last-Event-ID</code> で送る。 |"},
  {"id": "lasteventid", "term": "Last-Event-ID", "match": ["Last-Event-ID"], "ref": "#s3-2", "refLabel": "3.2節", "short": "つなぎ直すときに、最後に受け取ったイベントの id を知らせるヘッダ。サーバは、その後のイベントを送り直せる。 |"},
  {"id": "heartbeat", "term": "心拍", "en": "heartbeat", "match": ["心拍"], "ref": "#s3-1", "refLabel": "3.1節", "short": "接続が生きていることを確かめるために、決まった間隔で送る小さなもの（SSE の <code>: ping</code>、WebSocket の ping）。", "more": "途中のプロキシが、黙っている接続を切るのも防ぐ。"},
  {"id": "websocket", "term": "WebSocket", "match": ["WebSocket"], "mark": false, "ref": "#s4", "refLabel": "4節", "short": "HTTP で始めて、同じ TCP の接続を、両方向にメッセージを送り合う決まりに切り替える方法（RFC 6455）。 |"},
  {"id": "handshake", "term": "ハンドシェイク", "en": "handshake", "match": ["ハンドシェイク"], "ref": "#s4-1", "refLabel": "4.1節", "short": "WebSocket に切り替えるための最初のやりとり。<code>Upgrade: websocket</code> のリクエストと、101 の応答。 |"},
  {"id": "http101", "term": "101 Switching Protocols", "match": ["101"], "ref": "#s4-1", "refLabel": "4.1節", "short": "「この接続を別の決まりに切り替えます」という応答。この後、同じ接続は HTTP ではなくなる。 |"},
  {"id": "frame", "term": "フレーム", "en": "frame", "match": ["フレーム"], "ref": "#s4-2", "refLabel": "4.2節", "short": "WebSocket で送る1つ1つのかたまり。最初の数バイトに種類（opcode）と長さが入る。 |"},
  {"id": "masking", "term": "マスク", "en": "masking", "match": ["マスク"], "ref": "#s4-2", "refLabel": "4.2節", "short": "客から送るフレームの中身を、4 バイトの鍵で XOR すること。古いプロキシが中身を HTTP と取り違えないようにする。 |"},
  {"id": "wslib", "term": "ws", "match": ["ws ライブラリ", "WebSocketServer"], "ref": "#s4-3", "refLabel": "4.3節", "short": "Node.js で WebSocket のサーバとクライアントを書くための、よく使われるライブラリ。 |"},
  {"id": "eventlet", "term": "eventlet・gevent", "en": "eventlet, gevent", "match": ["eventlet"], "ref": "#s1", "refLabel": "1節", "short": "Python で、1つのスレッドがたくさんの接続を切り替えて扱えるようにするライブラリ。 |"}
];

Course.init({ key: 'ch27', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
/* 3節 SSE: 練習問題5の解答をそのまま使う */
// 練習問題5の模範解答: SSE のイベントを書く・読む（HTML Living Standard の「Server-sent events」9.2）

const NEWLINE = /\r\n|\r|\n/;

/**
 * 1つのイベントを、text/event-stream の形にする
 * @param {{ data?: string, event?: string, id?: string | number, retry?: number, comment?: string }} e
 */
function formatEvent({ data, event, id, retry, comment } = {}) {
  let s = '';
  // 追加: 1行にしか書けない項目に改行が入ると、そこから先が「別の行」として読まれてしまう（偽のイベントを作られる）
  const oneLine = (name, v) => {
    if (/[\r\n]/.test(v)) throw new TypeError(`${name} に改行は入れられません`);
    return v;
  };
  if (comment !== undefined) for (const line of String(comment).split(NEWLINE)) s += `: ${line}\n`;
  if (event !== undefined) s += `event: ${oneLine('event', String(event))}\n`;
  if (data !== undefined) {
    if (typeof data !== 'string') throw new TypeError('data は文字列にしてください（オブジェクトは JSON.stringify してから）');
    for (const line of data.split(NEWLINE)) s += `data: ${line}\n`; // 修正: 改行ごとに data: の行を分ける
  }
  if (id !== undefined) {
    const v = oneLine('id', String(id));
    if (v.includes('\0')) throw new TypeError('id に NULL は入れられません'); // 読む側が捨ててしまう
    s += `id: ${v}\n`;
  }
  if (retry !== undefined) {
    if (!Number.isInteger(retry) || retry < 0) throw new TypeError('retry は 0 以上の整数（ミリ秒）です');
    s += `retry: ${retry}\n`;
  }
  return `${s}\n`;
}

/**
 * text/event-stream を少しずつ読む。届いた文字列を push し、最後に end を呼ぶ
 * @param {(e: { type: string, data: string, lastEventId: string }) => void} onEvent
 * @param {{ onRetry?: (ms: number) => void }} [options]
 */
function createEventStreamParser(onEvent, { onRetry } = {}) {
  let buffer = '';
  let first = true;
  let data = '';
  let type = '';
  let lastEventId = ''; // 修正: id は、次のイベントにも引き継がれる（イベントごとに消さない）

  function line(l) {
    if (l === '') {
      // 空の行: イベントを送る。data が無ければ、何も送らずに捨てる
      if (data !== '') onEvent({ type: type || 'message', data: data.slice(0, -1), lastEventId });
      data = '';
      type = '';
      return;
    }
    if (l.startsWith(':')) return; // コメント
    const i = l.indexOf(':');
    const field = i === -1 ? l : l.slice(0, i); // 追加: : が無い行は、行全体が名前で、値は空
    let value = i === -1 ? '' : l.slice(i + 1);
    if (value.startsWith(' ')) value = value.slice(1); // 修正: 取るのは最初の空白1つだけ
    if (field === 'event') type = value;
    else if (field === 'data') data += `${value}\n`;
    else if (field === 'id') {
      if (!value.includes('\0')) lastEventId = value;
    } else if (field === 'retry') {
      if (/^[0-9]+$/.test(value)) onRetry?.(Number(value));
    } // 知らない名前は無視
  }

  return {
    push(chunk) {
      buffer += chunk;
      if (first && buffer.length > 0) {
        if (buffer.charCodeAt(0) === 0xfeff) buffer = buffer.slice(1); // 先頭の BOM は捨てる
        first = false;
      }
      // 修正: 行の終わりは \r\n・\n・\r のどれでもよい。ただし、最後が \r なら、次に \n が来るかもしれないので待つ
      for (;;) {
        const m = /\r\n|\n|\r/.exec(buffer);
        if (!m) break;
        if (m[0] === '\r' && m.index === buffer.length - 1) break;
        line(buffer.slice(0, m.index));
        buffer = buffer.slice(m.index + m[0].length);
      }
    },
    end() {
      if (buffer.endsWith('\r')) {
        line(buffer.slice(0, -1));
        buffer = '';
      }
      // 空の行で終わっていないイベントは、送らずに捨てる（途中で切れたもの）
      buffer = '';
      data = '';
      type = '';
    },
  };
}

/** 全部そろった文字列を読む（テストや、小さなものを読むとき用） */
function parseEventStream(text) {
  const events = [];
  let retry;
  const p = createEventStreamParser((e) => events.push(e), { onRetry: (ms) => (retry = ms) });
  p.push(text);
  p.end();
  return { events, retry };
}
(() => {
  const root = $('#sse-lab');
  if (!root) return;
  const f = (id) => $(`#${id}`, root);
  function draw() {
    const e = {};
    if (f('sse-event').value !== '') e.event = f('sse-event').value;
    if (f('sse-data').value !== '') e.data = f('sse-data').value; // 空なら data の行を書かない
    if (f('sse-id').value !== '') e.id = f('sse-id').value;
    let text;
    try {
      text = formatEvent(e);
    } catch (err) {
      f('sse-wire').innerHTML = '';
      f('sse-out').innerHTML = `<b class="bad">TypeError</b>${esc(err.message)}`;
      return;
    }
    f('sse-wire').innerHTML = esc(text).replace(/\n/g, '<span class="crlf">↵</span>\n');
    const { events } = parseEventStream(text);
    f('sse-out').innerHTML = events.length
      ? events.map((ev) => `<b>読んだイベント</b>type: <code>${esc(ev.type)}</code><br>data: <code>${esc(JSON.stringify(ev.data))}</code><br>lastEventId: <code>${esc(JSON.stringify(ev.lastEventId))}</code>`).join('<br>')
      : '<b>イベントなし</b>data が空なので、読む側は何も送らない';
  }
  root.addEventListener('input', draw);
  draw();
})();
})();
