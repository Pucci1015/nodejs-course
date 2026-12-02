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
