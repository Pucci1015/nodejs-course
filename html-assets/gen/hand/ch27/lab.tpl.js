/* 3節 SSE: 練習問題5の解答をそのまま使う */
/*@SSE@*/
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
