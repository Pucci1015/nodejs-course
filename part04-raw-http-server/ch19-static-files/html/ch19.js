/* 第19章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch19/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1": {"label": "2節 node samples/naive-static.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/naive-static.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl --path-as-is 'http://127.0.0.1:9190/..%2Foutside.txt'"], [0, "w", 250], [0, "o", "これは public の外にあるファイルです（練習用。中身に秘密はありません）。"], [0, "o", "これが見えたら、公開するフォルダの外を読めてしまっています。"]]},
  "te-s3-1-1": {"label": "3.1節 node my-mime.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node my-mime.mjs"], [0, "w", 250], [0, "o", "index.html   .html  text/html; charset=utf-8"], [0, "o", "style.css    .css   text/css; charset=utf-8"], [0, "o", "LOGO.PNG     .PNG   image/png"], [0, "o", "notes.md     .md    application/octet-stream"], [0, "o", "Makefile            application/octet-stream"]]},
  "te-s4-1-1": {"label": "4.1節 node samples/traversal-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/traversal-demo.mjs"], [0, "w", 250], [0, "o", "公開するフォルダ: /Users/alice/site/public"], [0, "o", ""], [0, "o", "\"/..%2Foutside.txt\""], [0, "o", "  URL の pathname : /..%2Foutside.txt"], [0, "o", "  %xx を戻すと    : \"/../outside.txt\""], [0, "o", "  path.join       : /Users/alice/site/outside.txt"], [0, "h", "  path.relative   : \"../outside.txt\""], [0, "n", "外を指している"], [0, "o", "\"/docs/..%2F..%2F..%2F.ssh%2Fid_ed25519\""], [0, "o", "  URL の pathname : /docs/..%2F..%2F..%2F.ssh%2Fid_ed25519"], [0, "o", "  %xx を戻すと    : \"/docs/../../../.ssh/id_ed25519\""], [0, "o", "  path.join       : /Users/alice/.ssh/id_ed25519"], [0, "h", "  path.relative   : \"../../.ssh/id_ed25519\""], [0, "n", "外を指している"], [0, "o", "..."]]},
  "te-s4-2-1": {"label": "4.2節 node inside.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node inside.mjs"], [0, "w", 250], [0, "o", "公開するフォルダ: /Users/alice/dev/part04/ch19-static-files/samples/public"], [0, "o", "/hello.txt"], [0, "o", "  path.join    : /Users/alice/dev/part04/ch19-static-files/samples/public/hello.txt"], [0, "o", "  path.relative: \"hello.txt\""], [0, "o", "/docs/guide.html"], [0, "o", "  path.join    : /Users/alice/dev/part04/ch19-static-files/samples/public/docs/guide.html"], [0, "o", "  path.relative: \"docs/guide.html\""], [0, "o", "/..%2Foutside.txt"], [0, "o", "  path.join    : /Users/alice/dev/part04/ch19-static-files/samples/outside.txt"], [0, "h", "  path.relative: \"../outside.txt\""], [0, "n", "外を指している"], [0, "o", "/img/..%2F..%2F..%2Foutside.txt"], [0, "o", "  path.join    : /Users/alice/dev/part04/ch19-static-files/outside.txt"], [0, "h", "  path.relative: \"../../outside.txt\""], [0, "n", "外を指している"]]},
  "te-s4-4-1": {"label": "4.4節 node samples/static-server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/static-server.mjs"], [0, "w", 250], [0, "$", "curl -i http://127.0.0.1:9191/docs"], [0, "w", 250], [0, "o", "HTTP/1.1 308 Permanent Redirect"], [0, "o", "Location: /docs/"]]},
  "te-s5-1": {"label": "5節 node file-server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node file-server.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -i http://127.0.0.1:9196/hello.txt"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Content-Type: text/plain; charset=utf-8"], [0, "o", "Content-Length: 86"], [0, "o", "X-Content-Type-Options: nosniff"], [0, "o", "..."], [0, "o", ""], [0, "o", "こんにちは。これは public の中の文字のファイルです。"], [0, "o", "..."], [0, "$", "curl -i --path-as-is 'http://127.0.0.1:9196/..%2Foutside.txt'"], [0, "w", 250], [0, "o", "HTTP/1.1 403 Forbidden"], [0, "o", "..."]]},
  "te-s6-2-1": {"label": "6.2節 node etag-server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node etag-server.mjs"], [0, "w", 250], [0, "o", "http://127.0.0.1:9196/ で待っています（ETag \"308778484992db97\"）"], [0, "o", "# 別のターミナルで"], [0, "$", "curl -i http://127.0.0.1:9196/"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "ETag: \"308778484992db97\""], [0, "o", "Cache-Control: no-cache"], [0, "o", "..."], [0, "$", "curl -i -H 'If-None-Match: \"308778484992db97\"' http://127.0.0.1:9196/"], [0, "w", 250], [0, "o", "HTTP/1.1 304 Not Modified"], [0, "o", "ETag: \"308778484992db97\""], [0, "o", "..."]]},
  "te-s6-2-2": {"label": "6.2節 node samples/cache-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/cache-demo.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -i http://127.0.0.1:9192/no-cache"], [0, "w", 250], [0, "o", "HTTP/1.1 200 OK"], [0, "o", "Cache-Control: no-cache"], [0, "o", "ETag: \"kVBgR_EJgx3wp227\""], [0, "o", "Last-Modified: Wed, 04 Nov 2026 18:39:57 GMT"], [0, "o", "..."], [0, "$", "curl -i -H 'If-None-Match: \"kVBgR_EJgx3wp227\"' http://127.0.0.1:9192/no-cache"], [0, "w", 250], [0, "o", "HTTP/1.1 304 Not Modified"]]},
  "te-s7-1": {"label": "7節 node samples/range-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/range-demo.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -i -r 0-8 http://127.0.0.1:9193/hello.txt"], [0, "w", 250], [0, "o", "HTTP/1.1 206 Partial Content"], [0, "o", "Content-Type: text/plain; charset=utf-8"], [0, "o", "Content-Range: bytes 0-8/86"], [0, "o", "Content-Length: 9"], [0, "o", "Accept-Ranges: bytes"], [0, "o", ""], [0, "o", "こんに"], [0, "$", "curl -i -r 1000-2000 http://127.0.0.1:9193/hello.txt"], [0, "w", 250], [0, "o", "HTTP/1.1 416 Range Not Satisfiable"], [0, "o", "Content-Range: bytes */86"]]},
  "te-s8-1": {"label": "8節 node samples/gzip-demo.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/gzip-demo.mjs"], [0, "w", 250], [0, "o", "# 別のターミナルで"], [0, "$", "curl -s -o /dev/null -w '%{size_download} バイト\\n' http://127.0.0.1:9194/big.txt"], [0, "w", 250], [0, "o", "146000 バイト"], [0, "$", "curl -s -o /dev/null -w '%{size_download} バイト\\n' -H 'Accept-Encoding: gzip' http://127.0.0.1:9194/big.txt"], [0, "w", 250], [0, "o", "5537 バイト"], [0, "$", "curl -s -o /dev/null -w '%{size_download} バイト\\n' -H 'Accept-Encoding: br' http://127.0.0.1:9194/big.txt"], [0, "w", 250], [0, "o", "2820 バイト"]]},
  "ex-ex1-1": {"label": "問題1 node --test content-type.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test content-type.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 6"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test inside-check.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test inside-check.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 8"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node --test etag.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test etag.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 8"], [0, "o", "ℹ fail 0"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "static", "term": "静的ファイル", "en": "static files", "match": ["静的ファイル"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "置いたファイルを、そのまま返すもの（HTML・CSS・JavaScript・画像など）。リクエストごとに作り変えない。"},
  {"id": "mime", "term": "MIME タイプ", "en": "MIME type", "match": ["MIME タイプ"], "ref": "#s3-1", "refLabel": "3.1節", "short": "<code>text/html</code>・<code>image/png</code> のような、中身の種類の名前。<code>Content-Type</code> で知らせる。"},
  {"id": "nosniff", "term": "nosniff", "en": "X-Content-Type-Options: nosniff", "match": ["nosniff"], "ref": "#s3-2", "refLabel": "3.2節", "short": "「Content-Type のとおりに扱い、中身から種類を推測しないで」とブラウザに伝えるヘッダの値。"},
  {"id": "sniffing", "term": "MIME スニッフィング", "en": "MIME sniffing", "match": ["スニッフィング"], "ref": "#s3-2", "refLabel": "3.2節", "short": "ブラウザが、中身を見て種類を推測すること。思わぬ種類として扱われることがあるので、nosniff で止める。"},
  {"id": "traversal", "term": "パストラバーサル", "en": "path traversal", "match": ["パストラバーサル"], "mark": false, "ref": "#s2", "refLabel": "2節", "short": "<code>..</code> などを使って、公開するフォルダの外のファイルを読ませること。ディレクトリトラバーサルとも呼ぶ。"},
  {"id": "eisdir", "term": "EISDIR", "match": ["EISDIR"], "ref": "#s2", "refLabel": "2節", "short": "「それはフォルダです」というエラーの code。フォルダを <code>readFile</code> で読もうとすると出る。"},
  {"id": "pathrel", "term": "path.relative", "match": ["path.relative"], "ref": "#s4-2", "refLabel": "4.2節", "short": "1つ目のパスから2つ目のパスへの道順。<code>..</code> で始まれば、1つ目のフォルダの外を指している。"},
  {"id": "doubledecode", "term": "二重デコード", "en": "double decoding", "match": ["二重デコード"], "ref": "#s4-2", "refLabel": "4.2節", "short": "<code>%xx</code> を2回戻してしまうこと。<code>%252F</code> が1回目で <code>%2F</code>、2回目で <code>/</code> になり、確かめた後で意味が変わる。"},
  {"id": "nul", "term": "NUL 文字", "en": "NUL", "match": ["NUL"], "ref": "#s4-3", "refLabel": "4.3節", "short": "文字コード 0 の文字（<code>%00</code>）。ファイル名には使えず、<code>fs</code> に渡すと失敗する。"},
  {"id": "symlink", "term": "シンボリックリンク", "en": "symbolic link", "match": ["シンボリックリンク"], "ref": "#s4-3", "refLabel": "4.3節", "short": "別の場所のファイルやフォルダを指す、ファイルの形をした印。公開するフォルダの中に置いても、外を指していることがある。"},
  {"id": "pipeline", "term": "pipeline", "en": "stream.pipeline", "match": ["pipeline"], "ref": "#s5", "refLabel": "5節", "short": "読むストリームと書くストリームをつなぎ、背圧（第15章）と後片付けをまとめてしてくれる関数。"},
  {"id": "cachecontrol", "term": "Cache-Control", "match": ["Cache-Control"], "ref": "#s6-1", "refLabel": "6.1節", "short": "「どのくらい覚えてよいか」「使う前に確かめるか」をブラウザに伝えるヘッダ（<code>max-age</code>・<code>no-cache</code> など）。"},
  {"id": "etag", "term": "ETag", "en": "entity tag", "match": ["ETag"], "mark": false, "ref": "#s6-2", "refLabel": "6.2節", "short": "中身の目印。中身が変われば変わる。ブラウザは <code>If-None-Match</code> で送り返して「変わった？」と聞く。"},
  {"id": "weaketag", "term": "弱い ETag", "en": "weak ETag", "match": ["W/"], "ref": "#s6-2", "refLabel": "6.2節", "short": "<code>W/</code> の付いた ETag。「バイトまで同じとは限らないが、意味は同じ」という目印で、304 の判断に使える。"},
  {"id": "s304", "term": "304 Not Modified", "match": ["304"], "ref": "#s6-2", "refLabel": "6.2節", "short": "「変わっていないので、覚えている中身を使って」というステータス。本文を送らない。"},
  {"id": "condreq", "term": "条件付きリクエスト", "en": "conditional request", "match": ["条件付きリクエスト"], "ref": "#s6-2", "refLabel": "6.2節", "short": "<code>If-None-Match</code> などを付けて「変わっていたら返して」と頼むリクエスト。"},
  {"id": "range", "term": "Range", "match": ["Range"], "ref": "#s7", "refLabel": "7節", "short": "ファイルの一部だけを頼むヘッダ（<code>bytes=0-99</code>）。動画の早送りや、続きからのダウンロードで使う。"},
  {"id": "s206", "term": "206 Partial Content", "match": ["206"], "ref": "#s7", "refLabel": "7節", "short": "「頼まれた一部だけを返す」というステータス。<code>Content-Range</code> で、どこからどこまでかを知らせる。"},
  {"id": "s416", "term": "416 Range Not Satisfiable", "match": ["416"], "ref": "#s7", "refLabel": "7節", "short": "頼まれた範囲がファイルの中に無いときのステータス。"},
  {"id": "brotli", "term": "Brotli", "match": ["Brotli"], "ref": "#s8", "refLabel": "8節", "short": "gzip より小さくなりやすい圧縮の方式。HTTP では <code>br</code> と書く。"},
  {"id": "vary", "term": "Vary", "match": ["Vary"], "ref": "#s8", "refLabel": "8節", "short": "「この返事は、このヘッダによって変わる」と伝えるヘッダ。圧縮するなら <code>Vary: Accept-Encoding</code>。"}
];

Course.init({ key: 'ch19', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
/* Node.js の path（第15章の HTML 版で、Node.js と 200 万通り比べて同じになることを確かめた書き写し） */
/* Node.js の path.posix を、ブラウザで動くように書き写したもの（Node.js の lib/path.js と同じ手順）。
   cwd は、本文の例に合わせて /Users/alice/dev/part03/ch15-node-api とする */
globalThis.path = (() => {
  const CWD = '/Users/alice/dev/part03/ch15-node-api';
  function normalizeString(p, allowAboveRoot) {
    let res = '';
    let lastSegmentLength = 0;
    let lastSlash = -1;
    let dots = 0;
    let code = 0;
    for (let i = 0; i <= p.length; ++i) {
      if (i < p.length) code = p.charCodeAt(i);
      else if (code === 47) break;
      else code = 47;
      if (code === 47) {
        if (lastSlash === i - 1 || dots === 1) {
          // 何もしない
        } else if (dots === 2) {
          if (res.length < 2 || lastSegmentLength !== 2 || res.charCodeAt(res.length - 1) !== 46 || res.charCodeAt(res.length - 2) !== 46) {
            if (res.length > 2) {
              const lastSlashIndex = res.lastIndexOf('/');
              if (lastSlashIndex === -1) { res = ''; lastSegmentLength = 0; }
              else { res = res.slice(0, lastSlashIndex); lastSegmentLength = res.length - 1 - res.lastIndexOf('/'); }
              lastSlash = i; dots = 0; continue;
            } else if (res.length !== 0) {
              res = ''; lastSegmentLength = 0; lastSlash = i; dots = 0; continue;
            }
          }
          if (allowAboveRoot) { res += res.length > 0 ? '/..' : '..'; lastSegmentLength = 2; }
        } else {
          if (res.length > 0) res += '/' + p.slice(lastSlash + 1, i);
          else res = p.slice(lastSlash + 1, i);
          lastSegmentLength = i - lastSlash - 1;
        }
        lastSlash = i; dots = 0;
      } else if (code === 46 && dots !== -1) {
        ++dots;
      } else {
        dots = -1;
      }
    }
    return res;
  }
  const str = (name, v) => { if (typeof v !== 'string') throw new TypeError(`The "${name}" argument must be of type string. Received ${v === null ? 'null' : typeof v}`); };
  const posix = {
    sep: '/',
    resolve(...args) {
      let resolvedPath = '';
      let resolvedAbsolute = false;
      for (let i = args.length - 1; i >= -1 && !resolvedAbsolute; i--) {
        const p = i >= 0 ? args[i] : CWD;
        str(`paths[${i}]`, p);
        if (p.length === 0) continue;
        resolvedPath = `${p}/${resolvedPath}`;
        resolvedAbsolute = p.charCodeAt(0) === 47;
      }
      resolvedPath = normalizeString(resolvedPath, !resolvedAbsolute);
      if (resolvedAbsolute) return `/${resolvedPath}`;
      return resolvedPath.length > 0 ? resolvedPath : '.';
    },
    normalize(p) {
      str('path', p);
      if (p.length === 0) return '.';
      const isAbsolute = p.charCodeAt(0) === 47;
      const trailingSeparator = p.charCodeAt(p.length - 1) === 47;
      p = normalizeString(p, !isAbsolute);
      if (p.length === 0) { if (isAbsolute) return '/'; return trailingSeparator ? './' : '.'; }
      if (trailingSeparator) p += '/';
      return isAbsolute ? `/${p}` : p;
    },
    isAbsolute(p) { str('path', p); return p.length > 0 && p.charCodeAt(0) === 47; },
    join(...args) {
      if (args.length === 0) return '.';
      const parts = [];
      for (const a of args) { str('path', a); if (a.length > 0) parts.push(a); }
      if (parts.length === 0) return '.';
      return posix.normalize(parts.join('/'));
    },
    relative(from, to) {
      str('from', from); str('to', to);
      if (from === to) return '';
      from = posix.resolve(from); to = posix.resolve(to);
      if (from === to) return '';
      const fromStart = 1, fromEnd = from.length, fromLen = fromEnd - fromStart;
      const toStart = 1, toLen = to.length - toStart;
      const length = fromLen < toLen ? fromLen : toLen;
      let lastCommonSep = -1;
      let i = 0;
      for (; i < length; i++) {
        const fromCode = from.charCodeAt(fromStart + i);
        if (fromCode !== to.charCodeAt(toStart + i)) break;
        else if (fromCode === 47) lastCommonSep = i;
      }
      if (i === length) {
        if (toLen > length) {
          if (to.charCodeAt(toStart + i) === 47) return to.slice(toStart + i + 1);
          if (i === 0) return to.slice(toStart + i);
        } else if (fromLen > length) {
          if (from.charCodeAt(fromStart + i) === 47) lastCommonSep = i;
          else if (i === 0) lastCommonSep = 0;
        }
      }
      let out = '';
      for (i = fromStart + lastCommonSep + 1; i <= fromEnd; ++i) {
        if (i === fromEnd || from.charCodeAt(i) === 47) out += out.length === 0 ? '..' : '/..';
      }
      return `${out}${to.slice(toStart + lastCommonSep)}`;
    },
    dirname(p) {
      str('path', p);
      if (p.length === 0) return '.';
      const hasRoot = p.charCodeAt(0) === 47;
      let end = -1, matchedSlash = true;
      for (let i = p.length - 1; i >= 1; --i) {
        if (p.charCodeAt(i) === 47) { if (!matchedSlash) { end = i; break; } }
        else matchedSlash = false;
      }
      if (end === -1) return hasRoot ? '/' : '.';
      if (hasRoot && end === 1) return '//';
      return p.slice(0, end);
    },
    basename(p, suffix) {
      if (suffix !== undefined) str('suffix', suffix);
      str('path', p);
      let start = 0, end = -1, matchedSlash = true;
      if (suffix !== undefined && suffix.length > 0 && suffix.length <= p.length) {
        if (suffix === p) return '';
        let extIdx = suffix.length - 1, firstNonSlashEnd = -1;
        for (let i = p.length - 1; i >= 0; --i) {
          const code = p.charCodeAt(i);
          if (code === 47) { if (!matchedSlash) { start = i + 1; break; } }
          else {
            if (firstNonSlashEnd === -1) { matchedSlash = false; firstNonSlashEnd = i + 1; }
            if (extIdx >= 0) {
              if (code === suffix.charCodeAt(extIdx)) { if (--extIdx === -1) end = i; }
              else { extIdx = -1; end = firstNonSlashEnd; }
            }
          }
        }
        if (start === end) end = firstNonSlashEnd;
        else if (end === -1) end = p.length;
        return p.slice(start, end);
      }
      for (let i = p.length - 1; i >= 0; --i) {
        if (p.charCodeAt(i) === 47) { if (!matchedSlash) { start = i + 1; break; } }
        else if (end === -1) { matchedSlash = false; end = i + 1; }
      }
      if (end === -1) return '';
      return p.slice(start, end);
    },
    extname(p) {
      str('path', p);
      let startDot = -1, startPart = 0, end = -1, matchedSlash = true, preDotState = 0;
      for (let i = p.length - 1; i >= 0; --i) {
        const code = p.charCodeAt(i);
        if (code === 47) { if (!matchedSlash) { startPart = i + 1; break; } continue; }
        if (end === -1) { matchedSlash = false; end = i + 1; }
        if (code === 46) { if (startDot === -1) startDot = i; else if (preDotState !== 1) preDotState = 1; }
        else if (startDot !== -1) preDotState = -1;
      }
      if (startDot === -1 || end === -1 || preDotState === 0 || (preDotState === 1 && startDot === end - 1 && startDot === startPart + 1)) return '';
      return p.slice(startDot, end);
    },
    parse(p) {
      str('path', p);
      const ret = { root: '', dir: '', base: '', ext: '', name: '' };
      if (p.length === 0) return ret;
      const isAbsolute = p.charCodeAt(0) === 47;
      const first = isAbsolute ? 1 : 0;
      if (isAbsolute) ret.root = '/';
      let startDot = -1, startPart = 0, end = -1, matchedSlash = true, preDotState = 0;
      for (let i = p.length - 1; i >= first; --i) {
        const code = p.charCodeAt(i);
        if (code === 47) { if (!matchedSlash) { startPart = i + 1; break; } continue; }
        if (end === -1) { matchedSlash = false; end = i + 1; }
        if (code === 46) { if (startDot === -1) startDot = i; else if (preDotState !== 1) preDotState = 1; }
        else if (startDot !== -1) preDotState = -1;
      }
      if (end !== -1) {
        const start = startPart === 0 && isAbsolute ? 1 : startPart;
        if (startDot === -1 || preDotState === 0 || (preDotState === 1 && startDot === end - 1 && startDot === startPart + 1)) {
          ret.base = ret.name = p.slice(start, end);
        } else {
          ret.name = p.slice(start, startDot);
          ret.base = p.slice(start, end);
          ret.ext = p.slice(startDot, end);
        }
      }
      if (startPart > 0) ret.dir = p.slice(0, startPart - 1);
      else if (isAbsolute) ret.dir = '/';
      return ret;
    },
  };
  return posix;
})();
const path = globalThis.path;

/* 練習問題の解答（app.mjs の HttpError、safe-path.mjs、etag.mjs、range.mjs、encoding.mjs）をそのまま使う */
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
// 問題5 解答例: URL のパスから、公開するフォルダの中のファイルのパスを、安全に作る

/**
 * @param {string} root 公開するフォルダ（絶対パス）
 * @param {string} urlPath URL の pathname の形（/ で始まり、%xx のまま）
 * @returns {string} root の中のファイルの絶対パス
 */
function safePath(root, urlPath) {
  if (!urlPath.startsWith('/')) throw new HttpError(400, 'パスは / で始めてください');
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath); // %xx を戻すのは、ここで1回だけ
  } catch {
    throw new HttpError(400, 'URL の %xx の形が正しくありません');
  }
  // NUL 文字はファイル名に使えない。fs に渡すと ERR_INVALID_ARG_VALUE で失敗する
  if (decoded.includes('\0')) throw new HttpError(400, 'パスに使えない文字があります');
  // \ は Windows の区切り。Mac ではふつうの文字だが、紛らわしいので受け付けない
  if (decoded.includes('\\')) throw new HttpError(400, 'パスに使えない文字があります');

  const absRoot = path.resolve(root);
  const full = path.join(absRoot, decoded);
  // 外を指していないか。relative が .. で始まるか、絶対パスになったら外
  const rel = path.relative(absRoot, full);
  if (rel === '..' || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel)) {
    throw new HttpError(403, 'このフォルダの外は開けません');
  }

  const segments = decoded.split('/').slice(1);
  // 途中の空のセグメント（//）は受け付けない（最後の / はフォルダの印なのでよい）
  if (segments.slice(0, -1).some((s) => s === '')) throw new HttpError(404, 'ありません');
  // . で始まる名前（.env、.git など）は、あることも知らせない
  if (segments.some((s) => s.startsWith('.'))) throw new HttpError(404, 'ありません');
  return full;
}

/**
 * safePath に加えて、ファイルがあるか、シンボリックリンクで外に出ていないかを確かめる。
 * フォルダなら、最後が / のときは index のファイルを、/ が無ければ { redirect } を返す
 * @returns {Promise<{ path: string } | { redirect: string }>}
 */
async function resolveFile(root, urlPath, { index = 'index.html' } = {}) {
  let file = safePath(root, urlPath);
  let stat;
  try {
    stat = await fs.stat(file);
    if (stat.isDirectory()) {
      if (!urlPath.endsWith('/')) return { redirect: `${urlPath}/` };
      file = path.join(file, index);
      stat = await fs.stat(file); // フォルダの中身の一覧は見せない。index が無ければ 404
    }
  } catch (err) {
    if (err instanceof HttpError) throw err;
    if (['ENOENT', 'ENOTDIR', 'ENAMETOOLONG'].includes(err.code)) throw new HttpError(404, 'ありません');
    if (err.code === 'EACCES') throw new HttpError(403, '開けません');
    throw err;
  }
  if (!stat.isFile()) throw new HttpError(404, 'ありません'); // ソケットなど、ふつうのファイルでないもの

  // シンボリックリンクをたどった先が、外にないか
  const [realRoot, realFile] = await Promise.all([fs.realpath(root), fs.realpath(file)]);
  const rel = path.relative(realRoot, realFile);
  if (rel.startsWith('..') || path.isAbsolute(rel)) throw new HttpError(403, 'このフォルダの外は開けません');
  return { path: realFile };
}
// 練習問題3 の模範解答
function weakEtag(stat) {
  const size = stat.size.toString(16);
  const time = Math.floor(stat.mtimeMs).toString(16);
  return `W/"${size}-${time}"`;
}

// W/ を取った形で比べる（弱い比較）
const strip = (tag) => (tag.startsWith('W/') ? tag.slice(2) : tag);

function isNotModified(ifNoneMatch, etag) {
  if (ifNoneMatch === undefined || ifNoneMatch === null) return false;
  if (ifNoneMatch.trim() === '*') return true;
  return ifNoneMatch
    .split(',')
    .map((t) => t.trim())
    .some((t) => strip(t) === strip(etag));
}
// 問題7 解答例: Range ヘッダ（bytes=0-99 など）を読む
//
// 返すもの:
//   null            Range が無い、または読めない・対応しない形 → ふつうに全部（200）を返す
//   'unsatisfiable' 形は正しいが、ファイルの中に1バイトも無い範囲 → 416
//   { start, end }  返す範囲（end を含む）→ 206

const RANGE_RE = /^bytes=(\d*)-(\d*)$/;

function parseRange(header, size) {
  if (typeof header !== 'string') return null;
  const value = header.trim();
  if (value.includes(',')) return null; // 複数の範囲（multipart/byteranges）には対応しない。全部を返してよい
  const m = RANGE_RE.exec(value);
  if (!m) return null;
  const [, a, b] = m;
  if (a === '' && b === '') return null; // "bytes=-"

  let start;
  let end;
  if (a === '') {
    // bytes=-500: 最後の 500 バイト
    const suffix = Number(b);
    if (suffix === 0) return 'unsatisfiable';
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(a);
    end = b === '' ? size - 1 : Math.min(Number(b), size - 1); // ファイルより後ろを頼まれたら、最後までにする
    if (b !== '' && Number(b) < start) return null; // bytes=5-2 は形が正しくない → 無視する
  }
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end)) return null;
  if (start >= size) return 'unsatisfiable';
  return { start, end };
}
// 問題8 解答例: Accept-Encoding を読んで、どの圧縮で返すかを決める
//
// negotiateEncoding('gzip, br;q=0.9', ['br', 'gzip']) → 'gzip'
// 返すもの: available のどれか / 'identity'（圧縮しない）/ null（どれも受け付けてもらえない → 406 にしてよい）

function parse(header) {
  const prefs = new Map();
  for (const part of header.split(',')) {
    const [rawName, ...params] = part.trim().split(';');
    const name = rawName.trim().toLowerCase();
    if (name === '') continue;
    let q = 1;
    for (const p of params) {
      const [k, v] = p.trim().split('=');
      if (k.trim().toLowerCase() === 'q') {
        // q は 0〜1、小数点以下3桁まで（RFC 9110 12.4.2）。形が違えば、その項目は無視する
        if (!/^(0(\.\d{0,3})?|1(\.0{0,3})?)$/.test((v ?? '').trim())) q = NaN;
        else q = Number(v);
      }
    }
    if (Number.isNaN(q)) continue;
    prefs.set(name, q);
  }
  return prefs;
}

function negotiateEncoding(header, available = ['br', 'gzip']) {
  if (header === undefined || header.trim() === '') return 'identity';
  const prefs = parse(header);
  const star = prefs.get('*');
  const qOf = (enc) => prefs.get(enc) ?? star ?? 0;

  let best = null;
  let bestQ = 0;
  for (const enc of available) {
    const q = qOf(enc);
    if (q > bestQ) { // 同じ q なら、available で前にあるもの（サーバが好きな方）
      best = enc;
      bestQ = q;
    }
  }
  if (best) return best;
  // identity は、はっきり断られない限り受け付けてもらえる
  const identityQ = prefs.get('identity') ?? (star !== undefined ? star : 1);
  return identityQ > 0 ? 'identity' : null;
}

/* 4.1・4.2節 URL のパスが、どのファイルを指すか */
(() => {
  const root = $('#trav-lab');
  if (!root) return;
  const ROOT = '/Users/alice/dev/part04/ch19-static-files/samples/public';
  const input = $('#trav-in', root);
  const kv = (k, v, cls = '') => `<span>${k}</span><code class="${cls}">${esc(v)}</code>`;
  function draw() {
    const raw = input.value;
    let html = '';
    let pathname;
    try {
      pathname = new URL(`http://localhost${raw}`).pathname;
    } catch {
      pathname = raw;
    }
    html += `<div class="kv">${kv('URL の pathname', pathname)}`;
    let decoded = null;
    try { decoded = decodeURIComponent(pathname); } catch { /* 下で safePath が 400 にする */ }
    if (decoded !== null) {
      const full = path.join(ROOT, decoded);
      const rel = path.relative(ROOT, full);
      const out = rel === '..' || rel.startsWith('../') || path.isAbsolute(rel);
      html += kv('%xx を戻すと', JSON.stringify(decoded)) + kv('path.join', full) + kv('path.relative', JSON.stringify(rel) + (out ? '  ← 外を指している' : ''));
    }
    html += '</div>';
    let verdict;
    try {
      const file = safePath(ROOT, pathname);
      verdict = `<b>safePath を通った</b>この後、ファイルがあれば返す: <code>${esc(file)}</code>`;
    } catch (err) {
      verdict = err instanceof HttpError ? `<b class="bad">${err.status}</b>${esc(err.message)}` : `<b class="bad">例外</b>${esc(String(err))}`;
    }
    $('#trav-out', root).innerHTML = html;
    $('#trav-verdict', root).innerHTML = verdict;
    $$('[data-p]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.p === raw)));
  }
  input.addEventListener('input', draw);
  for (const x of $$('[data-p]', root)) x.addEventListener('click', () => { input.value = x.dataset.p; draw(); });
  draw();
})();

/* 6.2節 ETag と 304（weakEtag・isNotModified をそのまま使う） */
(() => {
  const root = $('#etag-lab');
  if (!root) return;
  let mtimeMs = Date.UTC(2026, 10, 9, 9, 0, 0, 123);
  let content = 'body { color: navy; }\n';
  let cached = null; // ブラウザが覚えている { etag, body }
  const log = [];
  const stat = () => ({ size: new TextEncoder().encode(content).length, mtimeMs });
  function draw() {
    $('#etag-file', root).textContent = `中身: ${JSON.stringify(content)}（${stat().size} バイト）\nETag: ${weakEtag(stat())}`;
    $('#etag-cache', root).textContent = cached ? `ETag ${cached.etag} の中身を覚えている` : '何も覚えていない';
    $('#etag-log', root).innerHTML = log.map(([cls, t]) => `<li class="${cls}">${t}</li>`).join('');
  }
  $('#etag-open', root).addEventListener('click', () => {
    const etag = weakEtag(stat());
    const inm = cached ? cached.etag : undefined;
    const req = `GET /style.css${inm ? `、If-None-Match: ${esc(inm)}` : ''}`;
    if (isNotModified(inm, etag)) {
      log.push(['', `${req} → <b>304</b>（本文なし）。覚えていた中身を使う`]);
    } else {
      log.push(['warn', `${req} → <b>200</b>、ETag: ${esc(etag)}（本文 ${stat().size} バイト）。中身を覚える`]);
      cached = { etag, body: content };
    }
    draw();
  });
  $('#etag-edit', root).addEventListener('click', () => {
    content = content.includes('navy') ? 'body { color: teal; }\n' : 'body { color: navy; }\n';
    mtimeMs += 61_000;
    log.push(['', 'ファイルを書き換えた（大きさは同じ、時刻が変わった）']);
    draw();
  });
  $('#etag-reset', root).addEventListener('click', () => { cached = null; log.length = 0; draw(); });
  draw();
})();

/* 7節 Range、8節 Accept-Encoding（parseRange・negotiateEncoding をそのまま使う） */
(() => {
  const root = $('#range-lab');
  if (!root) return;
  const h = $('#range-in', root);
  const size = $('#range-size', root);
  function draw() {
    const n = Number(size.value);
    const r = parseRange(h.value, n);
    let out;
    if (r === null) out = `<b>200</b>Range を使わず、全部（${n} バイト）を返す`;
    else if (r === 'unsatisfiable') out = `<b class="bad">416</b>Content-Range: bytes */${n}`;
    else out = `<b>206</b>Content-Range: bytes ${r.start}-${r.end}/${n}、Content-Length: ${r.end - r.start + 1}`;
    $('#range-out', root).innerHTML = `<code>parseRange(${esc(JSON.stringify(h.value))}, ${n})</code> → <code>${esc(JSON.stringify(r))}</code><br>${out}`;
    $$('[data-rg]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.rg === h.value)));
  }
  h.addEventListener('input', draw);
  size.addEventListener('input', draw);
  for (const x of $$('[data-rg]', root)) x.addEventListener('click', () => { h.value = x.dataset.rg; draw(); });
  draw();
})();

(() => {
  const root = $('#enc-lab');
  if (!root) return;
  const h = $('#enc-in', root);
  function draw() {
    const r = negotiateEncoding(h.value);
    const what = r === null ? '<b class="bad">406 にしてよい</b>（どれも受け付けてもらえない）' : r === 'identity' ? '<b>圧縮しない</b>' : `<b>${esc(r)} で圧縮する</b>Content-Encoding: ${esc(r)}、Vary: Accept-Encoding`;
    $('#enc-out', root).innerHTML = `<code>negotiateEncoding(${esc(JSON.stringify(h.value))})</code> → <code>${esc(JSON.stringify(r))}</code><br>${what}`;
    $$('[data-ae]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.ae === h.value)));
  }
  h.addEventListener('input', draw);
  for (const x of $$('[data-ae]', root)) x.addEventListener('click', () => { h.value = x.dataset.ae; draw(); });
  draw();
})();
})();
