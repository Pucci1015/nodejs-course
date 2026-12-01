/* 9節 ミュータント: samples/duration.ts と samples/mutants/duration-1〜5.ts を、samples/duration.test.ts と同じテストで確かめる */
(() => {
  const root = $('#mutant-lab');
  if (!root || !window.TsLab) return;
  const SOURCES = [/*@IMPL0@*/, /*@IMPL1@*/, /*@IMPL2@*/, /*@IMPL3@*/, /*@IMPL4@*/, /*@IMPL5@*/];
  // 1行目の「// ミュータント: …」が、そのミュータントの説明
  const label = (src, i) => (i === 0 ? '正しい実装（duration.ts）' : `ミュータント${i}（${/^\/\/ ミュータント: (.*)$/m.exec(src)?.[1] ?? ''}）`);
  // 型を消して、parseDuration を取り出す
  const load = (src) => new Function(`${window.TsLab.strip(src)}\nreturn parseDuration;`)();

  // samples/duration.test.ts と同じテスト（scope: 1 = 1.1節、2 = 2節まで、3 = 3節の表まで）
  function testsFor(scope) {
    const tests = [
      { name: '数字だけなら分', checks: [['90', 90]] },
      // 1.1節では 1h30m だけ。2節で 2h・45m を足す
      { name: 'h と m を組み合わせられる', checks: scope === 1 ? [['1h30m', 90]] : [['2h', 120], ['45m', 45], ['1h30m', 90]] },
    ];
    if (scope >= 2) tests.push({ name: '前後の空白は無視する', checks: [[' 1h ', 60]] });
    if (scope >= 3) {
      for (const [input, expected] of [['0', null], ['1', 1], ['1440', 1440], ['1441', null], ['24h', 1440], ['24h1m', null], ['', null], ['h', null], ['1.5h', null], ['30m1h', null]]) {
        tests.push({ name: `${JSON.stringify(input)} → ${expected}`, checks: [[input, expected]] });
      }
    }
    return tests;
  }

  function run() {
    const scope = Number($('input[name="mut-scope"]:checked', root).value);
    const tests = testsFor(scope);
    const lines = [`テスト ${tests.length} 個で確かめる`];
    let ng = 0;
    SOURCES.forEach((src, i) => {
      const parse = load(src);
      // 失敗したテスト（assert.equal は === で比べ、違えば例外。最初の失敗で、そのテストは終わる）
      const failed = tests.filter((t) => t.checks.some(([input, expected]) => parse(input) !== expected));
      const fail = failed[0];
      let ok;
      let msg;
      if (i === 0) {
        ok = failed.length === 0;
        msg = ok ? `${label(src, i)}で、すべてのテストが通る` : `${label(src, i)}で、失敗するテストがある`;
      } else {
        ok = failed.length > 0;
        msg = ok ? `${label(src, i)}を見つけた（${failed.length} 個が失敗。「${fail.name}」など）` : `${label(src, i)}を見逃した（すべてのテストが通ってしまう）`;
      }
      if (!ok) ng++;
      lines.push(`[${ok ? 'OK' : 'NG'}] ${msg}`);
    });
    lines.push(ng === 0 ? 'すべて成功しました' : `${ng} 個の確認が失敗しました`);
    $('#mut-out', root).textContent = lines.join('\n');
  }
  $('#mut-run', root).addEventListener('click', run);
})();
