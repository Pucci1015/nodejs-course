/* 第41章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch41/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"ex-ex1-1": {"label": "問題1 npx vitest run TaskCard.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run TaskCard.test.tsx"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]},
  "ex-ex2-1": {"label": "問題2 npx vitest run TaskTable.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run TaskTable.test.tsx"], [0, "w", 250], [0, "o", "      Tests  4 passed (4)"]]},
  "ex-ex3-1": {"label": "問題3 npx vitest run StatusTabs.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run StatusTabs.test.tsx"], [0, "w", 250], [0, "o", "      Tests  4 passed (4)"]]},
  "ex-ex5-1": {"label": "問題5 npx vitest run Stepper.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run Stepper.test.tsx"], [0, "w", 250], [0, "o", "      Tests  4 passed (4)"]]},
  "ex-ex6-1": {"label": "問題6 npx vitest run NewTaskForm.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run NewTaskForm.test.tsx"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]},
  "ex-ex7-1": {"label": "問題7 npx vitest run TaskBoard.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run TaskBoard.test.tsx"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "react", "term": "React", "match": ["React"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "状態（データ）を渡すと、画面がどうなるべきかを関数で書き、DOM を合わせてくれるライブラリ。 |"},
  {"id": "jsx", "term": "JSX", "match": ["JSX"], "ref": "#s2-1", "refLabel": "2.1節", "short": "JavaScript の中に HTML のように書く書き方。<code>jsx(…)</code> の関数の呼び出しに変換される。 |"},
  {"id": "component", "term": "コンポーネント", "en": "component", "match": ["コンポーネント"], "ref": "#s1-1", "refLabel": "1.1節", "short": "JSX を返す関数。画面の部品。名前は大文字で始める。 |"},
  {"id": "props", "term": "props", "match": ["props"], "ref": "#s3-1", "refLabel": "3.1節", "short": "親から部品に渡す値。1つのオブジェクトで受け取り、読むだけにする。 |"},
  {"id": "key", "term": "key", "match": ["key"], "ref": "#s4", "refLabel": "4節", "short": "<code>map</code> で並べた要素に付ける、変わらない印。React は、これで前と同じ要素を見分ける。 |"},
  {"id": "state", "term": "state", "match": ["state"], "ref": "#s6-1", "refLabel": "6.1節", "short": "コンポーネントが覚えている値。<code>setX</code> で変えると、React が関数をもう1回呼んで描き直す。 |"},
  {"id": "hook", "term": "フック", "en": "Hook", "match": ["フック"], "ref": "#s6-1", "refLabel": "6.1節", "short": "<code>useState</code> のように <code>use</code> で始まる関数。コンポーネントの関数の一番外側で呼ぶ。 |"},
  {"id": "controlled", "term": "制御されたコンポーネント", "en": "controlled component", "match": ["制御されたコンポーネント"], "ref": "#s6-2", "refLabel": "6.2節", "short": "入力欄の値を state に持ち、<code>value</code> と <code>onChange</code> でいつも同じにする形。 |"},
  {"id": "lift", "term": "state を持ち上げる", "en": "lifting state up", "match": ["持ち上げる"], "ref": "#s7", "refLabel": "7節", "short": "2つの部品が同じデータを使うとき、共通の親に state を置き、props で配ること。 |"},
  {"id": "strictmode", "term": "StrictMode", "match": ["StrictMode"], "ref": "#s1-1", "refLabel": "1.1節", "short": "開発中だけ、部品をわざと2回呼ぶなどして、間違いに早く気づかせる React の部品。 |"},
  {"id": "testinglib", "term": "Testing Library", "match": ["Testing Library"], "ref": "#s8", "refLabel": "8節", "short": "役割と名前で要素を探し、利用者と同じ操作で画面を確かめるテストの道具。 |"}
];

Course.init({ key: 'ch41', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */

})();
