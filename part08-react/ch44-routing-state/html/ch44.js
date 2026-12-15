/* 第44章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch44/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"ex-ex1-1": {"label": "問題1 npx vitest run listParams.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run listParams.test.ts"], [0, "w", 250], [0, "o", "      Tests  6 passed (6)"]]},
  "ex-ex2-1": {"label": "問題2 npx vitest run Nav.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run Nav.test.tsx"], [0, "w", 250], [0, "o", "      Tests  4 passed (4)"]]},
  "ex-ex3-1": {"label": "問題3 npx vitest run TaskIdPage.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run TaskIdPage.test.tsx"], [0, "w", 250], [0, "o", "      Tests  3 passed (3)"]]},
  "ex-ex5-1": {"label": "問題5 npx vitest run Pager.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run Pager.test.tsx"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]},
  "ex-ex6-1": {"label": "問題6 npx vitest run theme.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run theme.test.tsx"], [0, "w", 250], [0, "o", "      Tests  4 passed (4)"]]},
  "ex-ex7-1": {"label": "問題7 npx vitest run AppRoutes.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run AppRoutes.test.tsx"], [0, "w", 250], [0, "o", "      Tests  9 passed (9)"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "router", "term": "React Router", "match": ["React Router"], "ref": "#s2", "refLabel": "2節", "short": "URL と、出すページの部品を対応させるライブラリ。この章は版 8（createBrowserRouter）を使う。 |"},
  {"id": "spa", "term": "SPA", "en": "Single Page Application", "match": ["SPA"], "ref": "#s2-1", "refLabel": "2.1節", "short": "HTML は1つだけで、URL に合わせてブラウザの中で画面を切り替えるアプリ（第10章）。 |"},
  {"id": "outlet", "term": "Outlet", "match": ["Outlet"], "ref": "#s2-2", "refLabel": "2.2節", "short": "共通の枠（Layout）の中で、URL に合った子のページを出す場所。 |"},
  {"id": "errelem", "term": "errorElement", "match": ["errorElement"], "ref": "#s2-3", "refLabel": "2.3節", "short": "そのルートで例外が起きたときに、代わりに出すページ。 |"},
  {"id": "useparams", "term": "useParams", "match": ["useParams"], "ref": "#s3", "refLabel": "3節", "short": "URL のパラメータ（/tasks/:id の id）を、文字で返すフック。 |"},
  {"id": "searchparams", "term": "検索パラメータ", "en": "search params", "match": ["検索パラメータ"], "ref": "#s4", "refLabel": "4節", "short": "URL の ? の後ろ（?status=done&amp;sort=title）。絞り込みの条件を置く。 |"},
  {"id": "link", "term": "Link", "match": ["Link"], "ref": "#s5-1", "refLabel": "5.1節", "short": "サーバに聞かずに、ブラウザの中でページを移るリンク。中身は &lt;a&gt;。 |"},
  {"id": "navlink", "term": "NavLink", "match": ["NavLink"], "ref": "#s5-2", "refLabel": "5.2節", "short": "今のページを指しているときに、印（aria-current=\"page\"）が付く Link。 |"},
  {"id": "usenavigate", "term": "useNavigate", "match": ["useNavigate"], "ref": "#s5-3", "refLabel": "5.3節", "short": "処理の後で、コードからページを移るための関数を返すフック。 |"},
  {"id": "propdrill", "term": "バケツリレー", "en": "prop drilling", "match": ["バケツリレー"], "ref": "#s7-1", "refLabel": "7.1節", "short": "使わない部品が、props を受け取って下へ渡すだけになること。 |"},
  {"id": "context", "term": "Context", "match": ["Context"], "ref": "#s7-1", "refLabel": "7.1節", "short": "Provider で包んだ中のどの部品からでも、props を通さずに値を読める仕組み。", "more": "値が変わると、読む部品は全部描き直される。"}
];

Course.init({ key: 'ch44', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */

})();
