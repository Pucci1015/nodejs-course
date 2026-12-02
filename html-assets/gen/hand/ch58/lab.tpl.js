/* 3節 探す関数: 本物の @testing-library/dom 10.4.2 + jsdom で 24 通りを動かした結果（hand/ch58/README.md） */
(() => {
  const root = $('#query-lab');
  if (!root) return;
  const NONE = 'Unable to find an accessible element with the role "button" and name "追加"';
  const NONE_FIND = 'Unable to find role="button" and name "追加"';
  const MULTI = 'Found multiple elements with the role "button" and name "追加"';
  // [結果, 待ち方]
  const R = {
    one: { getBy: ['要素', 'すぐ'], queryBy: ['要素', 'すぐ'], findBy: ['要素', 'すぐ'], getAllBy: ['要素が1つの配列', 'すぐ'], queryAllBy: ['要素が1つの配列', 'すぐ'], findAllBy: ['要素が1つの配列', 'すぐ'] },
    none: { getBy: ['例外: ' + NONE, 'すぐ'], queryBy: ['null', 'すぐ'], findBy: ['例外: ' + NONE_FIND, '1秒待ってから'], getAllBy: ['例外: ' + NONE, 'すぐ'], queryAllBy: ['空の配列 []', 'すぐ'], findAllBy: ['例外: ' + NONE_FIND, '1秒待ってから'] },
    later: { getBy: ['例外: ' + NONE, 'すぐ（まだ無い）'], queryBy: ['null', 'すぐ（まだ無い）'], findBy: ['要素', '出るまで待って（0.3秒）'], getAllBy: ['例外: ' + NONE, 'すぐ（まだ無い）'], queryAllBy: ['空の配列 []', 'すぐ（まだ無い）'], findAllBy: ['要素が1つの配列', '出るまで待って（0.3秒）'] },
    two: { getBy: ['例外: ' + MULTI, 'すぐ'], queryBy: ['例外: ' + MULTI, 'すぐ'], findBy: ['例外: ' + MULTI, '1秒待ってから'], getAllBy: ['要素が2つの配列', 'すぐ'], queryAllBy: ['要素が2つの配列', 'すぐ'], findAllBy: ['要素が2つの配列', 'すぐ'] },
  };
  function show() {
    const state = $('#q-state', root).value;
    const fn = $('#q-fn', root).value;
    const [res, when] = R[state][fn];
    const call = `${fn.startsWith('find') ? 'await ' : ''}screen.${fn}Role('button', { name: '追加' })`;
    $('#q-out', root).textContent = `${call}\n→ ${when}、${res}`;
  }
  for (const s of $$('select', root)) s.addEventListener('change', show);
  show();
})();
