/* 第58章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch58/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s1-1-1": {"label": "1.1節 cp -R samples/app web", "panes": ["ターミナル"], "steps": [[0, "$", "cp -R samples/app web"], [0, "w", 250], [0, "$", "cd web"], [0, "w", 250], [0, "$", "node api-server.ts"], [0, "w", 250], [0, "o", "http://127.0.0.1:9727/api/tasks で待っています"]]},
  "te-s1-1-2": {"label": "1.1節 cd ~/dev/part11/ch58-frontend-testing/web", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/part11/ch58-frontend-testing/web"], [0, "w", 250], [0, "$", "npx vite"], [0, "w", 250], [0, "o", ""], [0, "o", "  VITE v8.3.5  ready in 147 ms"], [0, "o", ""], [0, "o", "  ➜  Local:   http://127.0.0.1:9728/"]]},
  "te-s2-1-1": {"label": "2.1節 npx vitest run src/TaskItem.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run src/TaskItem.test.tsx"], [0, "w", 250], [0, "o", ""], [0, "o", " RUN  v4.1.12 /Users/alice/dev/part11/ch58-frontend-testing/web"], [0, "o", ""], [0, "o", " Test Files  1 passed (1)"], [0, "o", "      Tests  1 passed (1)"]]},
  "te-s2-2-1": {"label": "2.2節 npx vitest run src/TaskItem.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run src/TaskItem.test.tsx"], [0, "w", 250], [0, "o", " FAIL  src/TaskItem.test.tsx > TaskItem > 題名が、チェックボックスの名前になる"], [0, "e", "TestingLibraryElementError: Unable to find an accessible element with the role \"checkbox\" and name \"牛乳\""], [0, "o", ""], [0, "o", "Here are the accessible roles:"], [0, "o", ""], [0, "o", "  listitem:"], [0, "o", ""], [0, "o", "  Name \"\":"], [0, "o", "  <li"], [0, "o", "    class=\"task\""], [0, "o", "  />"], [0, "o", ""], [0, "o", "  --------------------------------------------------"], [0, "o", "  checkbox:"], [0, "o", ""], [0, "o", "  Name \"牛乳を買う\":"], [0, "o", "  <input"], [0, "o", "    type=\"checkbox\""], [0, "o", "  />"], [0, "o", ""], [0, "o", "  --------------------------------------------------"], [0, "o", "  button:"], [0, "o", ""], [0, "o", "  Name \"「牛乳を買う」を消す\":"], [0, "o", "  <button"], [0, "o", "    aria-label=\"「牛乳を買う」を消す\""], [0, "o", "    type=\"button\""], [0, "o", "  />"], [0, "o", "…"]]},
  "te-s5-3-1": {"label": "5.3節 npx vitest run src/TaskListPanel.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run src/TaskListPanel.test.tsx"], [0, "w", 250], [0, "o", " Test Files  1 passed (1)"], [0, "o", "      Tests  3 passed (3)"]]},
  "te-s8-3-1": {"label": "8.3節 curl -s -X POST http://127.0.0.1:9728/api/test/reset -o /dev/null -w '%{http_code}\\n'", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s -X POST http://127.0.0.1:9728/api/test/reset -o /dev/null -w '%{http_code}\\n'"], [0, "w", 250], [0, "o", "404"]]},
  "te-s8-4-1": {"label": "8.4節 npx playwright test", "panes": ["ターミナル"], "steps": [[0, "$", "npx playwright test"], [0, "w", 250], [0, "o", ""], [0, "o", "Running 2 tests using 1 worker"], [0, "o", ""], [0, "o", "  ✓  1 [chromium] › e2e/tasks.spec.ts:8:1 › 一覧が出る (629ms)"], [0, "o", "  ✓  2 [chromium] › e2e/tasks.spec.ts:17:1 › 足したタスクは最後に出て、読み込み直しても残る (1.1s)"], [0, "o", ""], [0, "o", "  2 passed (3.7s)"]]},
  "te-s8-5-1": {"label": "8.5節 npx playwright test", "panes": ["ターミナル"], "steps": [[0, "$", "npx playwright test"], [0, "w", 250], [0, "o", "  ✘  1 [chromium] › e2e/tasks.spec.ts:8:1 › 一覧が出る (5.7s)"], [0, "o", "…"], [0, "o", "    Error: expect(locator).toHaveCount(expected) failed"], [0, "o", ""], [0, "o", "    Locator:  getByRole('listitem')"], [0, "o", "    Expected: 3"], [0, "o", "    Received: 2"], [0, "o", "    Timeout:  5000ms"], [0, "o", ""], [0, "o", "    Call log:"], [0, "o", "      - Expect \"toHaveCount\" getByRole('listitem') with timeout 5000ms"], [0, "o", "      - waiting for getByRole('listitem')"], [0, "o", "        14 × locator resolved to 2 elements"], [0, "o", "           - unexpected value \"2\""], [0, "o", "…"], [0, "o", "    Error Context: test-results/tasks-一覧が出る-chromium/error-context.md"], [0, "o", ""], [0, "o", "    attachment #2: trace (application/zip) ───────────────────"], [0, "o", "    test-results/tasks-一覧が出る-chromium/trace.zip"], [0, "o", "    Usage:"], [0, "o", ""], [0, "o", "        npx playwright show-trace test-results/tasks-一覧が出る-chromium/trace.zip"]]},
  "te-s9-1": {"label": "9節 npx vitest run --coverage", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run --coverage"], [0, "w", 250], [0, "o", "…"], [0, "o", " % Coverage report from v8"], [0, "o", "-------------------|---------|----------|---------|---------|-------------------"], [0, "o", "File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s "], [0, "o", "-------------------|---------|----------|---------|---------|-------------------"], [0, "o", "All files          |   82.43 |    81.08 |   73.33 |   85.07 |                   "], [0, "o", " AddTaskForm.tsx   |     100 |       90 |     100 |     100 | 29                "], [0, "o", " App.tsx           |       0 |      100 |       0 |       0 | 8-9               "], [0, "o", " TaskListPanel.tsx |   83.33 |       80 |      70 |   81.25 | 16,51-52          "], [0, "o", " api.ts            |   83.33 |    81.81 |   57.14 |   88.23 | 44-48             "], [0, "o", " main.tsx          |       0 |        0 |     100 |       0 | 6-8               "], [0, "o", "-------------------|---------|----------|---------|---------|-------------------"]]},
  "ex-ex6-1": {"label": "問題6 node check-flaky.ts flaky.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "node check-flaky.ts flaky.test.tsx"], [0, "w", 250], [0, "o", "[OK] 遅れ 0ms・順番 1: すべて通った"], [0, "o", "[OK] 遅れ 0ms・順番 2: すべて通った"], [0, "e", "[NG] 遅れ 0ms・順番 3: 失敗 → 最初は「読み込み中…」、読めたら「タスクはまだありません」 / Enter で1回だけ送る"], [0, "o", "[OK] 遅れ 0ms・順番 4: すべて通った"], [0, "e", "[NG] 遅れ 150ms・順番 1: 失敗 → 一覧に題名が出る"], [0, "e", "[NG] 遅れ 150ms・順番 2: 失敗 → 一覧に題名が出る"], [0, "e", "[NG] 遅れ 150ms・順番 3: 失敗 → 一覧に題名が出る / Enter で1回だけ送る"], [0, "e", "[NG] 遅れ 150ms・順番 4: 失敗 → 一覧に題名が出る"], [0, "o", "5 個の確認が失敗しました"]]},
  "so-ex1-1": {"label": "問題1 node ../../tools/check-tests.ts ../solutions/TaskCard.test.tsx --vitest", "panes": ["ターミナル"], "steps": [[0, "$", "node ../../tools/check-tests.ts ../solutions/TaskCard.test.tsx --vitest"], [0, "w", 250], [0, "o", "[OK] 正しい実装（TaskCard.tsx）で、すべてのテストが通る"], [0, "o", "[OK] ミュータント1（完了のタスクにも、チェックが付かない）を見つけた"], [0, "o", "[OK] ミュータント2（チェックを押すと、今の done をそのまま渡す（反対にしない））を見つけた"], [0, "o", "[OK] ミュータント3（「消す」ボタンの名前に題名が入っていない）を見つけた"], [0, "o", "[OK] ミュータント4（完了のタスクでも「期限切れ」と出す）を見つけた"], [0, "o", "[OK] ミュータント5（期限が今日のときも「期限切れ」と出す）を見つけた"], [0, "o", "[OK] ミュータント6（期限が無いとき「期限なし」と出さない（何も出さない））を見つけた"], [0, "o", "[OK] ミュータント7（「消す」を押すと、onDelete に id ではなく 0 を渡す）を見つけた"], [0, "o", "すべて成功しました"]]},
  "so-ex2-1": {"label": "問題2 node ../../tools/check-tests.ts ../solutions/EditTitleForm.test.tsx --vitest", "panes": ["ターミナル"], "steps": [[0, "$", "node ../../tools/check-tests.ts ../solutions/EditTitleForm.test.tsx --vitest"], [0, "w", 250], [0, "o", "[OK] 正しい実装（EditTitleForm.tsx）で、すべてのテストが通る"], [0, "o", "[OK] ミュータント1（前後の空白を除かずに onSave に渡す）を見つけた"], [0, "o", "…"], [0, "o", "[OK] ミュータント7（エラーの理由を role=\"alert\" ではなく、ただの文で出す（出たことが読み上げられない））を見つけた"], [0, "o", "すべて成功しました"]]},
  "so-ex3-1": {"label": "問題3 MODULE=../solutions/TaskFilter.tsx npx vitest run TaskFilter.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "MODULE=../solutions/TaskFilter.tsx npx vitest run TaskFilter.test.tsx"], [0, "w", 250], [0, "o", " Test Files  1 passed (1)"], [0, "o", "      Tests  9 passed (9)"]]},
  "so-ex5-1": {"label": "問題5 node ../../tools/check-tests.ts ../solutions/TaskListPanel.test.tsx --vitest", "panes": ["ターミナル"], "steps": [[0, "$", "node ../../tools/check-tests.ts ../solutions/TaskListPanel.test.tsx --vitest"], [0, "w", 250], [0, "o", "[OK] 正しい実装（TaskListPanel.tsx）で、すべてのテストが通る"], [0, "o", "[OK] ミュータント1（完了を切り替えた後、一覧を読み直さない）を見つけた"], [0, "o", "…"], [0, "o", "[OK] ミュータント6（足すのに失敗しても（422 など）、フォームに理由が届かない（例外を握りつぶす））を見つけた"], [0, "o", "すべて成功しました"]]},
  "so-ex6-1": {"label": "問題6 node check-flaky.ts ../solutions/flaky.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "node check-flaky.ts ../solutions/flaky.test.tsx"], [0, "w", 250], [0, "o", "[OK] 遅れ 0ms・順番 1: すべて通った"], [0, "o", "…"], [0, "o", "[OK] 遅れ 150ms・順番 4: すべて通った"], [0, "o", "すべて成功しました"]]},
  "so-ex7-1": {"label": "問題7 node check-e2e.ts ../solutions/e2e/tasks.spec.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node check-e2e.ts ../solutions/e2e/tasks.spec.ts"], [0, "w", 250], [0, "o", "[OK] 正しい API で、すべてのテストが通る"], [0, "o", "[OK] ミュータント1（PATCH（完了の切り替え）に、それらしい応答を返すが、保存しない）を見つけた"], [0, "o", "[OK] ミュータント2（DELETE に 204 を返すが、消さない）を見つけた"], [0, "o", "[OK] ミュータント3（PATCH で、いつも done を true にする（完了を外せない））を見つけた"], [0, "o", "すべて成功しました"]]},
  "so-ex8-1": {"label": "問題8 node ../../tools/check-tests.ts ../solutions/useAutoSave.test.ts --vitest", "panes": ["ターミナル"], "steps": [[0, "$", "node ../../tools/check-tests.ts ../solutions/useAutoSave.test.ts --vitest"], [0, "w", 250], [0, "o", "[OK] 正しい実装（useAutoSave.ts）で、すべてのテストが通る"], [0, "o", "[OK] ミュータント1（最初の値も、delayMs たったら保存する）を見つけた"], [0, "o", "…"], [0, "o", "[OK] ミュータント7（待っている間も pending ではなく、前の状態を返す）を見つけた"], [0, "o", "すべて成功しました"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "vitest", "term": "Vitest", "match": ["Vitest"], "ref": "#s1", "refLabel": "1節", "short": "Vite と同じ仕組みで動くテストの道具。書き方は node:test に近い。 |"},
  {"id": "jsdom", "term": "jsdom", "match": ["jsdom"], "ref": "#s1", "refLabel": "1節", "short": "DOM を JavaScript で作り直した、画面の無い「まねのブラウザ」。文字の大きさや位置は計算しない。 |"},
  {"id": "rtl", "term": "Testing Library", "match": ["Testing Library"], "ref": "#s1", "refLabel": "1節", "short": "部品を描き、人と同じように役割と名前で探して確かめる道具。 |"},
  {"id": "playwright", "term": "Playwright", "match": ["Playwright"], "ref": "#s1", "refLabel": "1節", "short": "本物のブラウザ（Chromium など）を動かして、画面の全部を確かめる道具。 |"},
  {"id": "getbyrole", "term": "getByRole", "match": ["getByRole"], "ref": "#s2", "refLabel": "2節", "short": "役割（button など）と名前で要素を探す。見つからなければすぐ例外。 |"},
  {"id": "cleanup", "term": "cleanup", "match": ["cleanup"], "ref": "#s2-1", "refLabel": "2.1節", "short": "描いた部品を片付ける関数。afterEach で呼ぶ。 |"},
  {"id": "within", "term": "within", "match": ["within"], "ref": "#s3", "refLabel": "3節", "short": "探す範囲を、ある要素の中に絞る。 |"},
  {"id": "findby", "term": "findBy", "match": ["findBy"], "ref": "#s3", "refLabel": "3節", "short": "これから出る要素を、出るまで（1秒まで）待って探す。await を付ける。 |"},
  {"id": "queryby", "term": "queryBy", "match": ["queryBy"], "ref": "#s3", "refLabel": "3節", "short": "見つからなければ null を返す。無いことを確かめるときに使う。 |"},
  {"id": "fireevent", "term": "fireEvent", "match": ["fireEvent"], "ref": "#s4", "refLabel": "4節", "short": "イベントを1つだけ出す関数。人がしない操作もできてしまうので、ふだんは user-event を使う。 |"},
  {"id": "userevent", "term": "user-event", "match": ["user-event"], "ref": "#s4", "refLabel": "4節", "short": "打つ・押すときにブラウザで起きることを、順にまねする道具。 |"},
  {"id": "msw", "term": "MSW", "en": "Mock Service Worker", "match": ["MSW"], "ref": "#s5-3", "refLabel": "5.3節", "short": "fetch などの通信を横取りして答える、偽物の API を作るパッケージ。 |"},
  {"id": "faketimers", "term": "フェイクタイマー", "en": "fake timers", "match": ["フェイクタイマー"], "ref": "#s6", "refLabel": "6節", "short": "setTimeout などを偽物にして、時計を手で進める道具。 |"},
  {"id": "renderhook", "term": "renderHook", "match": ["renderHook"], "ref": "#s6", "refLabel": "6節", "short": "フックだけを確かめる道具。戻り値を result.current で読める。 |"},
  {"id": "act", "term": "act", "match": ["act("], "ref": "#s6-1", "refLabel": "6.1節", "short": "状態を変える操作を包み、React の描き直しが終わってから次へ進ませる関数。 |"},
  {"id": "webserver", "term": "webServer", "match": ["webServer"], "ref": "#s8-2", "refLabel": "8.2節", "short": "Playwright の設定。テストの前にサーバを起動し、終わったら止める。 |"},
  {"id": "trace", "term": "トレース", "en": "trace", "match": ["トレース"], "ref": "#s8-2", "refLabel": "8.2節", "short": "Playwright が記録する、操作ごとの画面・通信・ログ。show-trace で開く。 |"},
  {"id": "locator", "term": "ロケーター", "en": "locator", "match": ["ロケーター"], "ref": "#s8-4", "refLabel": "8.4節", "short": "Playwright の「探し方」。作った時点では探さず、使うときに探す。待つ形の expect で確かめる。 |"},
  {"id": "headless", "term": "headless", "match": ["headless"], "ref": "#s8-5", "refLabel": "8.5節", "short": "画面を出さずにブラウザを動かすこと。CI はふつうこれ。 |"}
];

Course.init({ key: 'ch58', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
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
})();
