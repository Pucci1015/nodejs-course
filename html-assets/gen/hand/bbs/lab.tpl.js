/* 完成例の src/validate.mjs をそのまま使う */
/*@VALIDATE@*/

/* 2.2節 入力の決まり */
(() => {
  const root = $('#val-lab');
  if (!root) return;
  const f = (id) => $(`#${id}`, root);
  function show(errors) {
    const keys = Object.keys(errors);
    return keys.length === 0 ? '<b>OK</b>（保存して 303 で移る）' : `<b class="bad">422</b>${keys.map((k) => `${esc(k)}: ${esc(errors[k])}`).join('<br>')}`;
  }
  function draw() {
    const name = f('v-name').value.trim();
    f('v-signup').innerHTML = `<code>validateSignup</code> → ${show(validateSignup({ name, password: f('v-pass').value }))}`;
    const body = normalizeNewlines(f('v-body').value);
    f('v-thread').innerHTML = `<code>validateThread</code> → ${show(validateThread({ title: f('v-title').value, body }))}<br>題名の文字の数: ${[...f('v-title').value].length}（.length では ${f('v-title').value.length}）`;
  }
  root.addEventListener('input', draw);
  draw();
})();
