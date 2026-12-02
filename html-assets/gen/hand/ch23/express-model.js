/* Express 5（router 2.x）が「どのルートを選ぶか」を写したもの。
   ルートの一致は、本物の path-to-regexp（P2R）をそのまま使う。
   router の lib/layer.js（decodeParam・loosen・matcher）と index.js（ルートを探すループ・OPTIONS の Allow）、
   finalhandler の「Cannot GET /x」、Express 5 の既定のクエリの読み方（node:querystring の parse）を写した。 */
globalThis.ExpressModel = (() => {
  function decodeParam(val) {
    if (typeof val !== 'string' || val.length === 0) return val;
    try {
      return decodeURIComponent(val);
    } catch (err) {
      if (err instanceof URIError) {
        err.message = "Failed to decode param '" + val + "'";
        err.status = 400;
      }
      throw err;
    }
  }
  const TRAILING_SLASH_REGEXP = /\/+$/;
  const loosen = (path) => (path === '/' ? path : String(path).replace(TRAILING_SLASH_REGEXP, ''));

  function route(methods, path, body) {
    return { path, methods, body };
  }
  function matcher(path, opts) {
    return P2R.match(opts.strict ? path : loosen(path), {
      sensitive: opts.sensitive,
      end: true,
      trailing: !opts.strict,
      decode: decodeParam,
    });
  }
  function handlesMethod(r, method) {
    let name = method.toLowerCase();
    if (name === 'head' && !r.methods.includes('head')) name = 'get';
    return r.methods.includes(name);
  }
  function methodsOf(r) {
    const m = r.methods.map((x) => x.toUpperCase());
    if (r.methods.includes('get') && !r.methods.includes('head')) m.push('HEAD');
    return m;
  }

  /* node:querystring の parse と同じ結果になるように、URLSearchParams で読む（同じ名前が2回以上なら配列） */
  function parseQuery(qs) {
    const out = Object.create(null);
    for (const [k, v] of new URLSearchParams(qs)) {
      if (!(k in out)) out[k] = v;
      else if (Array.isArray(out[k])) out[k].push(v);
      else out[k] = [out[k], v];
    }
    return out;
  }

  /* encodeurl（finalhandler が「Cannot GET …」に使う） */
  const ENCODE_CHARS_REGEXP =
    /(?:[^\x21\x23-\x3B\x3D\x3F-\x5F\x61-\x7A\x7C\x7E]|%(?:[^0-9A-Fa-f]|[0-9A-Fa-f][^0-9A-Fa-f]|$))+/g;
  const encodeUrl = (s) => String(s).replace(ENCODE_CHARS_REGEXP, encodeURI);

  /* routes: [{ methods: ['get'], path: '/tasks/:id', body(req) → { status, json } }]
     返すもの: { status, allow?, text?, json?, route? } */
  function handle(routes, method, url, opts = {}) {
    const q = url.indexOf('?');
    const pathname = q === -1 ? url : url.slice(0, q);
    const query = parseQuery(q === -1 ? '' : url.slice(q + 1));
    const options = method === 'OPTIONS' ? [] : null;
    let layerError = null;
    for (const r of routes) {
      let m;
      try {
        m = (r.m ??= {})[`${!!opts.strict}${!!opts.sensitive}`] ??= matcher(r.path, opts);
        m = m(pathname);
      } catch (err) {
        layerError = layerError || err;
        continue;
      }
      if (!m) continue;
      if (layerError) continue;
      const has = handlesMethod(r, method);
      if (!has && method === 'OPTIONS') options.push(...methodsOf(r));
      if (!has && method !== 'HEAD') continue;
      if (!has) continue; // HEAD で GET も無いルート（この表には無い）
      const res = r.body({ params: m.params, query });
      return { status: res.status ?? 200, json: method === 'HEAD' ? undefined : res.json, route: r, params: m.params };
    }
    if (layerError) return { status: layerError.status ?? 500, text: `${layerError.name}: ${layerError.message}` };
    if (options && options.length) {
      const allow = Object.keys(Object.fromEntries(options.map((x) => [x, true]))).sort().join(', ');
      return { status: 200, allow, text: allow };
    }
    return { status: 404, text: `Cannot ${method} ${encodeUrl(pathname)}` };
  }
  return { handle, route, parseQuery };
})();
