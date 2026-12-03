/* 3節 レイヤーとキャッシュ: 命令ごとに材料が変わったかを調べ、変わった所から下を作り直す */
(() => {
  const root = $('#layer-lab');
  if (!root) return;
  // [命令, 材料にするファイル（src・pkg）。null は材料がファイルでない命令]
  const FILES = {
    v1: [['FROM node:24-bookworm-slim', null], ['WORKDIR /app', null], ['COPY . .', ['src', 'pkg']], ['RUN npm ci', null], ['CMD ["node", "src/server.ts"]', null]],
    v2: [['FROM node:24-bookworm-slim', null], ['WORKDIR /app', null], ['COPY package.json package-lock.json ./', ['pkg']], ['RUN npm ci', null], ['COPY src ./src', ['src']], ['CMD ["node", "src/server.ts"]', null]],
  };
  function show() {
    const df = FILES[$('#layer-df', root).value];
    const change = $('#layer-change', root).value;
    let dirty = false;
    const lines = [];
    // FROM はイメージを取ってくるだけで、手順の番号 [1/N] から数える。CMD はレイヤーを作らない
    const steps = df.filter(([cmd]) => !cmd.startsWith('CMD'));
    steps.forEach(([cmd, inputs], i) => {
      if (inputs && inputs.includes(change)) dirty = true;
      if (i === 0) return;
      lines.push(`[${i + 1}/${steps.length}] ${cmd}\n    ${dirty ? 'DONE（作り直し）' : 'CACHED'}${dirty && cmd === 'RUN npm ci' ? ' ← パッケージを入れ直す（数秒〜数十秒）' : ''}`);
    });
    lines.push(dirty ? '' : 'すべて使い回したので、build は一瞬で終わります');
    $('#layer-out', root).textContent = lines.join('\n').trim();
  }
  for (const s of $$('select', root)) s.addEventListener('change', show);
  show();
})();
