/* 3節 Express 5 のルートの選び方 */
const P2R = (() => {
  const exports = {};
  /*@P2R@*/
  return exports;
})();
/*@MODEL@*/
(() => {
  const root = $('#ex-route-lab');
  if (!root) return;
  const M = ExpressModel;
  const ROUTES = [
    M.route(['get'], '/tasks', (r) => ({ json: { route: 'GET /tasks', query: r.query } })),
    M.route(['get'], '/tasks/stats', () => ({ json: { route: 'GET /tasks/stats' } })),
    M.route(['get'], '/tasks/:id', (r) => ({ json: { route: 'GET /tasks/:id', params: r.params } })),
    M.route(['post'], '/tasks', () => ({ status: 201, json: { route: 'POST /tasks' } })),
    M.route(['get'], '/files/*path', (r) => ({ json: { route: 'GET /files/*path', params: r.params } })),
    M.route(['get'], '/archive{/:year}', (r) => ({ json: { route: 'GET /archive{/:year}', params: r.params } })),
    M.route(['get', 'put'], '/settings', () => ({ json: { route: 'GET|PUT /settings' } })),
  ];
  const f = (id) => $(`#${id}`, root);
  function draw() {
    const typed = f('xr-url').value.trim() || '/';
    let url = typed.replace(/[^\x21-\x7e]/gu, (c) => encodeURIComponent(c));
    if (!url.startsWith('/')) url = '/' + url;
    const method = f('xr-method').value;
    const r = M.handle(ROUTES, method, url, { strict: f('xr-strict').checked, sensitive: f('xr-sensitive').checked });
    let html;
    if (r.json !== undefined) {
      html = `<b>${r.status}</b>ルート <code>${esc(r.route.path)}</code><br><code>${esc(JSON.stringify(r.json))}</code>`;
    } else if (r.route) {
      html = `<b>${r.status}</b>ルート <code>${esc(r.route.path)}</code>（HEAD なので本文は送らない）`;
    } else if (r.allow) {
      html = `<b>${r.status}</b>Express が自動で答える。Allow: <code>${esc(r.allow)}</code>（本文にも同じ文字）`;
    } else if (r.status === 404) {
      html = `<b class="bad">404</b>どのルートにもあてはまらない。HTML の「${esc(r.text)}」${method === 'HEAD' ? '（HEAD なので本文は送らない）' : ''}`;
    } else {
      html = `<b class="bad">${r.status}</b>${esc(r.text)}（Express の既定のエラーハンドラが返す）`;
    }
    if (url !== typed) html += `<br>送った URL: <code>${esc(url)}</code>`;
    f('xr-out').innerHTML = html;
  }
  root.addEventListener('input', draw);
  root.addEventListener('change', draw);
  $$('[data-r]', root).forEach((b) =>
    b.addEventListener('click', () => {
      const [m, u] = b.dataset.r.split(' ');
      f('xr-method').value = m;
      f('xr-url').value = u;
      draw();
    }),
  );
  draw();
})();
