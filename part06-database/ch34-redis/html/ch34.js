/* 第34章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch34/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s1-1-1": {"label": "1.1節 docker compose up -d --wait", "panes": ["ターミナル"], "steps": [[0, "$", "docker compose up -d --wait"], [0, "w", 250], [0, "$", "docker compose exec redis redis-cli"], [0, "w", 250], [0, "o", "127.0.0.1:6379>"]]},
  "te-s2-2-1": {"label": "2.2節 node first-redis.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node first-redis.mjs"], [0, "w", 250], [0, "o", "GET greeting: こんにちは"], [0, "o", "無いキー: null"], [0, "o", "TTL otp:alice: 30  TTL greeting: -1  TTL 無いキー: -2"], [0, "o", "INCR: 1 2 3"], [0, "o", "GET で読むと文字列: \"3\""], [0, "o", "JSON で戻す: { id: 2, title: '本を返す', dueDate: '2026-11-12' }"], [0, "o", "HGETALL: { name: 'alice', visits: '2' }"], [0, "o", "DEL: 5"]]},
  "te-s3-1-1": {"label": "3.1節 node cache-try.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node cache-try.mjs"], [0, "w", 250], [0, "o", "1回目: データベースから 302.2 ミリ秒 [ '本を返す', '報告書を書く' ]"], [0, "o", "2回目: キャッシュから 0.6 ミリ秒 [ '本を返す', '報告書を書く' ]"], [0, "o", "3回目: キャッシュから 0.4 ミリ秒 [ '本を返す', '報告書を書く' ]"], [0, "o", "変えた後（消さない）: キャッシュから 0.3 ミリ秒 [ '本を返す', '報告書を書く' ]"], [0, "o", "変えた後（消した）: データベースから 301.7 ミリ秒 [ '本を返す', '報告書を書く', '窓を拭く' ]"], [0, "o", "残りの秒数: 60"]]},
  "te-s4-1-1": {"label": "4.1節 node counter-race.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node counter-race.mjs"], [0, "w", 250], [0, "o", "GET して SET: 1"], [0, "o", "INCR:         100"]]},
  "te-s4-2-1": {"label": "4.2節 node rate-limit-try.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node rate-limit-try.mjs"], [0, "w", 250], [0, "o", "alice の 1 回目: { count: 1, allowed: true, retryAfter: 10 }"], [0, "o", "alice の 2 回目: { count: 2, allowed: true, retryAfter: 10 }"], [0, "o", "alice の 3 回目: { count: 3, allowed: true, retryAfter: 10 }"], [0, "o", "alice の 4 回目: { count: 4, allowed: true, retryAfter: 10 }"], [0, "o", "alice の 5 回目: { count: 5, allowed: true, retryAfter: 10 }"], [0, "o", "alice の 6 回目: { count: 6, allowed: false, retryAfter: 10 }"], [0, "o", "alice の 7 回目: { count: 7, allowed: false, retryAfter: 10 }"], [0, "o", "bob の 1 回目: { count: 1, allowed: true, retryAfter: 10 }"]]},
  "te-s5-2-1": {"label": "5.2節 node server.mjs", "panes": ["ターミナル1", "ターミナル2"], "steps": [[0, "$", "node server.mjs"], [0, "w", 250], [0, "o", "http://127.0.0.1:9457/ で待っています（Ctrl+C で止める）"], [1, "$", "PORT=9458 node server.mjs"], [1, "w", 250], [1, "o", "http://127.0.0.1:9458/ で待っています（Ctrl+C で止める）"]]},
  "te-s5-2-2": {"label": "5.2節 curl -s -c cookies.txt -b cookies.txt -H 'content-type: application/json' -d '{\"name\":\"alice\"}' http://127.0.0.1:9457/login", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s -c cookies.txt -b cookies.txt -H 'content-type: application/json' -d '{\"name\":\"alice\"}' http://127.0.0.1:9457/login"], [0, "w", 250], [0, "o", "{\"name\":\"alice\",\"servedBy\":9457}"], [0, "$", "curl -s -b cookies.txt http://127.0.0.1:9458/me"], [0, "w", 250], [0, "o", "{\"name\":\"alice\",\"loginAt\":\"2026-11-11T09:09:58.548Z\",\"visits\":1,\"servedBy\":9458}"], [0, "$", "curl -s -b cookies.txt http://127.0.0.1:9457/me"], [0, "w", 250], [0, "o", "{\"name\":\"alice\",\"loginAt\":\"2026-11-11T09:09:58.548Z\",\"visits\":2,\"servedBy\":9457}"], [0, "$", "curl -s -b cookies.txt -c cookies.txt -X POST -o /dev/null -w '%{http_code}\\n' http://127.0.0.1:9458/logout"], [0, "w", 250], [0, "o", "204"], [0, "$", "curl -s -b cookies.txt http://127.0.0.1:9457/me"], [0, "w", 250], [0, "o", "{\"error\":\"ログインしていません\"}"]]},
  "te-s5-2-3": {"label": "5.2節 for i in 1 2 3 4 5; do curl -s -o /dev/null -w '%{http_code} ' -H 'content-type: application/json' -d '{\"name\":\"bob\"}' http://127.0.0.1:945$((7 + i % 2))/login; done; echo", "panes": ["ターミナル"], "steps": [[0, "$", "for i in 1 2 3 4 5; do curl -s -o /dev/null -w '%{http_code} ' -H 'content-type: application/json' -d '{\"name\":\"bob\"}' http://127.0.0.1:945$((7 + i % 2))/login; done; echo"], [0, "w", 250], [0, "o", "200 200 200 200 429"]]},
  "te-s6-1-1": {"label": "6.1節 node pubsub.mjs listen", "panes": ["ターミナル1（ターミナル2 でも同じものを動かしてみる）", "ターミナル3"], "steps": [[0, "$", "node pubsub.mjs listen"], [0, "w", 250], [0, "o", "events:tasks を待っています（Ctrl+C で止める）"], [0, "o", "受け取った: task.created 「本を返す」 (2026-11-11T09:09:58.830Z)"], [1, "$", "node pubsub.mjs send 本を返す"], [1, "w", 250], [1, "o", "配りました。受け取った数: 2"]]},
  "ex-ex1-1": {"label": "問題1 node --test kv.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test kv.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 4"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test cached.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test cached.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node --test hit.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test hit.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 4"], [0, "o", "ℹ fail 0"]]},
  "ex-ex5-1": {"label": "問題5 node --test session-store.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test session-store.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex6-1": {"label": "問題6 node --test cached-repo.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test cached-repo.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex7-1": {"label": "問題7 node --test broadcaster.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test broadcaster.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 4"], [0, "o", "ℹ fail 0"]]},
  "ex-ex8-1": {"label": "問題8 node --test redis-rate-limit.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test redis-rate-limit.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "redis", "term": "Redis", "match": ["Redis"], "mark": false, "ref": "#s0", "refLabel": "0節", "short": "キーと値の組をメモリに置く、とても速いデータベース。コマンドは1つずつ順番に動く。 |"},
  {"id": "ttl", "term": "TTL", "en": "time to live", "match": ["TTL"], "ref": "#s1-1", "refLabel": "1.1節", "short": "キーが消えるまでの残りの秒数。-1 は期限なし、-2 はキーが無い。 |"},
  {"id": "hash", "term": "ハッシュ", "en": "hash", "match": ["ハッシュ"], "ref": "#s1-2", "refLabel": "1.2節", "short": "1つのキーの中に、名前と値の組をいくつも入れる Redis の型。", "more": "パスワードのハッシュ（第8章）とは別の意味。"},
  {"id": "scan", "term": "SCAN", "match": ["SCAN"], "ref": "#s1-2", "refLabel": "1.2節", "short": "パターンに合うキーを少しずつ探す。KEYS と違い、Redis を長く止めない。 |"},
  {"id": "noderedis", "term": "node-redis", "match": ["node-redis"], "ref": "#s2", "refLabel": "2節", "short": "Node.js から Redis を使うパッケージ（npm の名前は redis）。1本の接続にコマンドを次々と送る。 |"},
  {"id": "cache", "term": "キャッシュ", "en": "cache", "match": ["キャッシュ"], "ref": "#s3", "refLabel": "3節", "short": "作るのに時間のかかる結果を、近くの速い場所に取っておき、次から使い回すこと。 |"},
  {"id": "cacheaside", "term": "cache-aside", "match": ["cache-aside"], "ref": "#s3-1", "refLabel": "3.1節", "short": "まずキャッシュを見て、無ければデータベースから読んで入れる形。変えたらキャッシュを消す。 |"},
  {"id": "stampede", "term": "スタンピード", "en": "cache stampede", "match": ["スタンピード"], "ref": "#s3-2", "refLabel": "3.2節", "short": "期限が一斉に切れて、たくさんのリクエストが同時にデータベースへ行くこと。 |"},
  {"id": "pubsub", "term": "Pub/Sub", "en": "publish / subscribe", "match": ["Pub/Sub"], "ref": "#s6-1", "refLabel": "6.1節", "short": "チャンネルに送った知らせを、その瞬間に待っている人全員に配る仕組み。残らない。 |"}
];

Course.init({ key: 'ch34', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
/* 1節 redis-cli の模型: 文字列・期限・数・ハッシュのコマンドだけを、ページの中で真似る */
(() => {
  const root = $('#cli-lab');
  if (!root) return;
  let now = 0; // 模型の時計（秒）。ボタンで進める
  let data = new Map(); // キー → { type: 'string' | 'hash', value, expireAt }
  const out = $('#cli-out', root);
  const input = $('#cli-in', root);
  const enc = new TextEncoder();

  // redis-cli は、文字列を "…" で囲み、ASCII でないバイトを \xHH で表す
  function quote(s) {
    let r = '';
    for (const b of enc.encode(s)) {
      if (b === 0x22 || b === 0x5c) r += '\\' + String.fromCharCode(b);
      else if (b >= 0x20 && b < 0x7f) r += String.fromCharCode(b);
      else r += '\\x' + b.toString(16).padStart(2, '0');
    }
    return `"${r}"`;
  }
  // 1行を、空白で区切る（"…" で囲めば、空白を含められる）
  function parse(line) {
    const args = [];
    const re = /"((?:[^"\\]|\\.)*)"|(\S+)/g;
    let m;
    while ((m = re.exec(line))) args.push(m[1] !== undefined ? m[1].replace(/\\(.)/g, '$1') : m[2]);
    return args;
  }
  function live(key) {
    const e = data.get(key);
    if (e && e.expireAt !== null && e.expireAt <= now) data.delete(key);
    return data.get(key);
  }
  const ERR_TYPE = '(error) WRONGTYPE Operation against a key holding the wrong kind of value';
  const ERR_INT = '(error) ERR value is not an integer or out of range';
  const ERR_SYNTAX = '(error) ERR syntax error';
  const int = (n) => `(integer) ${n}`;
  const isInt = (s) => /^-?\d+$/.test(s);
  const wrongArgs = (cmd) => `(error) ERR wrong number of arguments for '${cmd.toLowerCase()}' command`;
  function incr(key, by) {
    const e = live(key);
    if (e && e.type !== 'string') return ERR_TYPE;
    if (e && !isInt(e.value)) return ERR_INT;
    const n = (e ? Number(e.value) : 0) + by;
    data.set(key, { type: 'string', value: String(n), expireAt: e ? e.expireAt : null });
    return int(n);
  }
  function globToRe(p) {
    return new RegExp('^' + p.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
  }
  function run(args) {
    const [raw, ...a] = args;
    const cmd = raw.toUpperCase();
    switch (cmd) {
      case 'PING':
        return a.length ? quote(a[0]) : 'PONG';
      case 'SET': {
        if (a.length < 2) return wrongArgs(cmd);
        let expireAt = null;
        if (a.length === 4 && a[2].toUpperCase() === 'EX') {
          if (!isInt(a[3]) || Number(a[3]) <= 0) return "(error) ERR invalid expire time in 'set' command";
          expireAt = now + Number(a[3]);
        } else if (a.length !== 2) return ERR_SYNTAX;
        data.set(a[0], { type: 'string', value: a[1], expireAt });
        return 'OK';
      }
      case 'GET': {
        if (a.length !== 1) return wrongArgs(cmd);
        const e = live(a[0]);
        if (!e) return '(nil)';
        return e.type === 'string' ? quote(e.value) : ERR_TYPE;
      }
      case 'TTL': {
        if (a.length !== 1) return wrongArgs(cmd);
        const e = live(a[0]);
        if (!e) return int(-2);
        return int(e.expireAt === null ? -1 : e.expireAt - now);
      }
      case 'EXPIRE': {
        if (a.length !== 2) return wrongArgs(cmd);
        if (!isInt(a[1])) return ERR_INT;
        const e = live(a[0]);
        if (!e) return int(0);
        e.expireAt = now + Number(a[1]);
        if (e.expireAt <= now) data.delete(a[0]);
        return int(1);
      }
      case 'INCR':
        return a.length === 1 ? incr(a[0], 1) : wrongArgs(cmd);
      case 'INCRBY':
        if (a.length !== 2) return wrongArgs(cmd);
        return isInt(a[1]) ? incr(a[0], Number(a[1])) : ERR_INT;
      case 'EXISTS':
        if (!a.length) return wrongArgs(cmd);
        return int(a.filter((k) => live(k)).length);
      case 'DEL': {
        if (!a.length) return wrongArgs(cmd);
        let n = 0;
        for (const k of a) if (live(k) && data.delete(k)) n++;
        return int(n);
      }
      case 'HSET': {
        if (a.length < 3 || a.length % 2 === 0) return wrongArgs(cmd);
        const e = live(a[0]);
        if (e && e.type !== 'hash') return ERR_TYPE;
        const h = e ? e.value : new Map();
        let added = 0;
        for (let i = 1; i < a.length; i += 2) {
          if (!h.has(a[i])) added++;
          h.set(a[i], a[i + 1]);
        }
        if (!e) data.set(a[0], { type: 'hash', value: h, expireAt: null });
        return int(added);
      }
      case 'HINCRBY': {
        if (a.length !== 3) return wrongArgs(cmd);
        if (!isInt(a[2])) return ERR_INT;
        const e = live(a[0]);
        if (e && e.type !== 'hash') return ERR_TYPE;
        const h = e ? e.value : new Map();
        const cur = h.get(a[1]) ?? '0';
        if (!isInt(cur)) return '(error) ERR hash value is not an integer';
        const n = Number(cur) + Number(a[2]);
        h.set(a[1], String(n));
        if (!e) data.set(a[0], { type: 'hash', value: h, expireAt: null });
        return int(n);
      }
      case 'HGETALL': {
        if (a.length !== 1) return wrongArgs(cmd);
        const e = live(a[0]);
        if (!e) return '(empty array)';
        if (e.type !== 'hash') return ERR_TYPE;
        return [...e.value].flat().map((v, i) => `${i + 1}) ${quote(v)}`).join('\n');
      }
      case 'SCAN': {
        // 模型では、いつも1回で全部返す（カーソルはすぐ 0 に戻る）
        let pat = '*';
        if (a[1] && a[1].toUpperCase() === 'MATCH' && a[2]) pat = a[2];
        const re = globToRe(pat);
        const keys = [...data.keys()].filter((k) => live(k) && re.test(k));
        const list = keys.length ? keys.map((k, i) => `${i ? '   ' : ''}${i + 1}) ${quote(k)}`).join('\n') : '(empty array)';
        return `1) "0"\n2) ${list}`;
      }
      default:
        return `(error) この模型には無いコマンドです: ${raw}`;
    }
  }
  function print(line, cls) {
    const li = document.createElement('li');
    if (cls) li.className = cls;
    li.textContent = line;
    out.append(li);
    out.scrollTop = out.scrollHeight;
  }
  function submit(line) {
    const args = parse(line);
    if (!args.length) return;
    const r = run(args);
    print(`127.0.0.1:6379> ${line}`, 'cmd');
    print(r, r.startsWith('(error)') ? 'ng' : '');
  }
  $('#cli-form', root).addEventListener('submit', (e) => {
    e.preventDefault();
    submit(input.value.trim());
    input.value = '';
  });
  $$('[data-cmd]', root).forEach((b) => b.addEventListener('click', () => submit(b.dataset.cmd)));
  $('[data-tick]', root).addEventListener('click', () => {
    now += 10;
    $('#cli-now', root).textContent = String(now);
    print(`（時計を10秒進めました。今は ${now} 秒）`, 'note');
  });
  $('[data-reset]', root).addEventListener('click', () => {
    now = 0;
    data = new Map();
    out.innerHTML = '';
    $('#cli-now', root).textContent = '0';
  });
})();
})();
