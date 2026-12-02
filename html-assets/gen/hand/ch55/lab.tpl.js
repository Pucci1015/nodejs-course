/* 5節 Fetch Metadata: samples/fetch-metadata.ts の rejectCrossSite と同じ決まり（hand/ch55/decide.js） */
(() => {
  const root = $('#fm-lab');
  if (!root) return;
  /*@DECIDE@*/
  const val = (id) => $(id, root).value || undefined;
  function show() {
    const method = val('#fm-method');
    const why = decide(method, val('#fm-site'), val('#fm-mode'), val('#fm-dest'));
    const out = $('#fm-out', root);
    out.textContent = why === null ? `通す → ${method === 'GET' ? '200' : '201'}（次のミドルウェアへ）` : `403 {"detail":"${why}"}`;
  }
  for (const s of $$('select', root)) s.addEventListener('change', show);
  show();
})();
