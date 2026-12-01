/* 7節 条件つきリクエスト: 練習問題8の解答をそのまま使う */
/*@PRE@*/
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
