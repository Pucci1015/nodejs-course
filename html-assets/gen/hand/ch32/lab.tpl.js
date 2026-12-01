/* 5.2節 プールの模型: max 本の接続で、0.2 秒の SQL を順に片付ける */
(() => {
  const root = $('#pool-lab');
  if (!root) return;
  const SQL_MS = 200;
  function run() {
    const n = Math.max(1, Math.min(30, Number($('#pool-n', root).value) || 1));
    const max = Math.max(1, Math.min(10, Number($('#pool-max', root).value) || 1));
    // 空いた接続に、送った順に割り当てる
    const free = Array.from({ length: max }, () => 0);
    const jobs = [];
    for (let i = 0; i < n; i++) {
      let c = 0;
      for (let k = 1; k < max; k++) if (free[k] < free[c]) c = k;
      const start = free[c];
      free[c] = start + SQL_MS;
      jobs.push({ i, c, start });
    }
    const total = Math.max(...jobs.map((j) => j.start + SQL_MS));
    const used = Math.min(n, max);
    const waiting = Math.max(0, n - max);
    $('#pool-out', root).innerHTML =
      `送った直後: 接続 ${used} 本（空き 0）、待ち ${waiting}<br>` +
      `${n} つ終わるまで約 ${total} ms（${used} 本で ${Math.ceil(n / max)} 回に分けて動いた）<br>` +
      `終わった後: 接続 ${used} 本（空き ${used}）、待ち 0`;
    const bars = $('#pool-bars', root);
    bars.innerHTML = '';
    for (let c = 0; c < used; c++) {
      const row = document.createElement('div');
      row.className = 'pool-row';
      row.innerHTML = `<span class="pool-name">接続 ${c + 1}</span><span class="pool-track"></span>`;
      const track = row.lastElementChild;
      for (const j of jobs.filter((x) => x.c === c)) {
        const b = document.createElement('span');
        b.className = 'pool-job';
        b.style.left = `${(j.start / total) * 100}%`;
        b.style.width = `${(SQL_MS / total) * 100}%`;
        b.textContent = String(j.i);
        b.title = `SQL ${j.i}: ${j.start}〜${j.start + SQL_MS} ms`;
        track.append(b);
      }
      bars.append(row);
    }
  }
  $('#pool-run', root).addEventListener('click', run);
  run();
})();
