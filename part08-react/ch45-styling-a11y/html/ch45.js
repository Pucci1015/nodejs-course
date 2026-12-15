/* 第45章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch45/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-3-1": {"label": "2.3節 node -p \"' a  b'.split(/\\s+/)\"", "panes": ["ターミナル"], "steps": [[0, "$", "node -p \"' a  b'.split(/\\s+/)\""], [0, "w", 250], [0, "o", "[ '', 'a', 'b' ]"]]},
  "ex-ex1-1": {"label": "問題1 npx vitest run classNames.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run classNames.test.ts"], [0, "w", 250], [0, "o", "      Tests  6 passed (6)"]]},
  "ex-ex2-1": {"label": "問題2 npx vitest run IconButton.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run IconButton.test.tsx"], [0, "w", 250], [0, "o", "      Tests  3 passed (3)"]]},
  "ex-ex3-1": {"label": "問題3 npx vitest run TextField.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run TextField.test.tsx"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]},
  "ex-ex5-1": {"label": "問題5 npx vitest run announcer.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run announcer.test.tsx"], [0, "w", 250], [0, "o", "      Tests  4 passed (4)"]]},
  "ex-ex6-1": {"label": "問題6 npx vitest run ConfirmDialog.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run ConfirmDialog.test.tsx"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]},
  "ex-ex7-1": {"label": "問題7 npx vitest run useColorScheme.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run useColorScheme.test.tsx"], [0, "w", 250], [0, "o", "      Tests  4 passed (4)"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "a11y", "term": "アクセシビリティ", "en": "accessibility (a11y)", "match": ["アクセシビリティ"], "ref": "#s5", "refLabel": "5節", "short": "目・耳・手の使い方が違う人も、同じように画面を使えること。", "more": "a と y の間に11文字あるので a11y と書く。"},
  {"id": "screenreader", "term": "スクリーンリーダー", "en": "screen reader", "match": ["スクリーンリーダー"], "ref": "#s5", "refLabel": "5節", "short": "画面の文字や部品の役割を読み上げるソフト。Mac には VoiceOver（⌘ + F5）がある。 |"},
  {"id": "cssmodules", "term": "CSS Modules", "match": ["CSS Modules"], "ref": "#s2-2", "refLabel": "2.2節", "short": "x.module.css のクラス名を、ファイルごとに別の名前に変えて、ぶつからないようにする仕組み。 |"},
  {"id": "tailwind", "term": "Tailwind CSS", "match": ["Tailwind CSS"], "ref": "#s4", "refLabel": "4節", "short": "1つの働きだけを持つ小さなクラス（p-4・text-sm など）を並べて見た目を書く CSS のライブラリ。 |"},
  {"id": "cssvar", "term": "CSS 変数", "en": "custom properties", "match": ["CSS 変数"], "ref": "#s2-1", "refLabel": "2.1節", "short": "--bg のように名前を付けた値。var(--bg) で使い、テーマごとに値を変えられる。 |"},
  {"id": "utility", "term": "ユーティリティのクラス", "en": "utility class", "match": ["ユーティリティのクラス"], "ref": "#s4-1", "refLabel": "4.1節", "short": "1つの働きだけを持つ小さなクラス。Tailwind CSS はこれを並べて書く。 |"},
  {"id": "preflight", "term": "preflight", "match": ["preflight"], "ref": "#s4-1", "refLabel": "4.1節", "short": "Tailwind CSS が入れる、ブラウザの既定の見た目を消す CSS。", "more": "CORS のプリフライトとは別のもの。"},
  {"id": "role", "term": "役割", "en": "role", "match": ["役割"], "ref": "#s5", "refLabel": "5節", "short": "ボタン・見出し・チェックボックスなど、要素が何であるか。スクリーンリーダーが読み上げる。 |"},
  {"id": "landmark", "term": "ランドマーク", "en": "landmark", "match": ["ランドマーク"], "ref": "#s5-1", "refLabel": "5.1節", "short": "main・nav・header など、ページの大きな区切り。スクリーンリーダーは一気に移れる。 |"},
  {"id": "contrast", "term": "コントラスト比", "en": "contrast ratio", "match": ["コントラスト比"], "ref": "#s5-2", "refLabel": "5.2節", "short": "文字と背景の明るさの比。ふつうの文字は 4.5:1 以上にする（WCAG）。 |"},
  {"id": "focusvisible", "term": ":focus-visible", "match": [":focus-visible"], "ref": "#s5-4", "refLabel": "5.4節", "short": "キーボードで移ったときだけ、フォーカスの枠を出す CSS の選び方。 |"},
  {"id": "ariadesc", "term": "aria-describedby", "match": ["aria-describedby"], "ref": "#s6-2", "refLabel": "6.2節", "short": "入力欄と、説明や間違いの文をつなぐ属性。欄に移ると、説明も読み上げられる。 |"},
  {"id": "livereg", "term": "ライブリージョン", "en": "live region", "match": ["ライブリージョン"], "ref": "#s7", "refLabel": "7節", "short": "中の文が変わると、スクリーンリーダーが読み上げる場所。role=\"status\" など。", "more": "最初から置いておき、中の文だけを変える。"},
  {"id": "inert", "term": "inert", "match": ["inert"], "ref": "#s8", "refLabel": "8節", "short": "押せない・フォーカスできない・読み上げられない状態。showModal() のとき、外がこうなる。 |"},
  {"id": "apg", "term": "APG", "en": "WAI-ARIA Authoring Practices Guide", "match": ["APG"], "ref": "#s9", "refLabel": "9節", "short": "タブ・メニューなどの部品を、キーボードでどう動かすかを決めた W3C の手引き。", "more": "タブは Tab で1回だけ止まり、中は矢印キーで移る。"},
  {"id": "lighthouse", "term": "Lighthouse", "match": ["Lighthouse"], "ref": "#s10", "refLabel": "10節", "short": "DevTools のタブ。名前の無いボタンやコントラストの不足などを、まとめて調べる。 |"},
  {"id": "wcag", "term": "WCAG", "en": "Web Content Accessibility Guidelines", "match": ["WCAG"], "ref": "#s5-2", "refLabel": "5.2節", "short": "Web のアクセシビリティについての W3C の決まり。今は 2.2。 |"}
];

Course.init({ key: 'ch45', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */

})();
