/* 第42章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch42/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"ex-ex1-1": {"label": "問題1 npx vitest run Score.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run Score.test.tsx"], [0, "w", 250], [0, "o", "      Tests  4 passed (4)"]]},
  "ex-ex2-1": {"label": "問題2 npx vitest run useDocumentTitle.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run useDocumentTitle.test.tsx"], [0, "w", 250], [0, "o", "      Tests  4 passed (4)"]]},
  "ex-ex3-1": {"label": "問題3 npx vitest run updates.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run updates.test.ts"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]},
  "ex-ex5-1": {"label": "問題5 npx vitest run Stopwatch.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run Stopwatch.test.tsx"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]},
  "ex-ex6-1": {"label": "問題6 npx vitest run useLocalStorage.test.tsx", "panes": ["ターミナル"], "steps": [[0, "$", "npx vitest run useLocalStorage.test.tsx"], [0, "w", 250], [0, "o", "      Tests  5 passed (5)"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "render", "term": "描画", "en": "render", "match": ["描画"], "ref": "#s1-2", "refLabel": "1.2節", "short": "React がコンポーネントの関数を呼び、新しい JSX を受け取ること。", "more": "画面の DOM を変えるのは、その後の「反映」（commit）。"},
  {"id": "pure", "term": "純粋", "en": "pure", "match": ["純粋"], "ref": "#s1-2", "refLabel": "1.2節", "short": "同じ入力なら同じ結果を返し、外のものを変えない関数のこと。", "more": "描画の中は純粋にしておく。外を変えるのはイベントの関数か useEffect。"},
  {"id": "snapshot", "term": "スナップショット", "en": "snapshot", "match": ["スナップショット"], "ref": "#s2-1", "refLabel": "2.1節", "short": "その描画の時点の state の値。後で state が変わっても、その描画の中の値は変わらない。 |"},
  {"id": "batching", "term": "batching", "match": ["batching"], "ref": "#s2-2", "refLabel": "2.2節", "short": "イベントの関数が終わるまで state の更新を貯めて、1回だけ描き直すこと。", "more": "まとめて更新とも言う。"},
  {"id": "updater", "term": "更新関数", "en": "updater function", "match": ["更新関数"], "ref": "#s2-3", "refLabel": "2.3節", "short": "setCount(c =&gt; c + 1) のように、前の値から次の値を作る関数。", "more": "貯めた順に、前の結果を受け取って呼ばれる。"},
  {"id": "useeffect", "term": "useEffect", "match": ["useEffect"], "ref": "#s3-1", "refLabel": "3.1節", "short": "描画が画面に反映された後で、React の外（タイマー・document.title など）と合わせる処理を書くフック。 |"},
  {"id": "deps", "term": "依存配列", "en": "dependency array", "match": ["依存配列"], "ref": "#s3-1", "refLabel": "3.1節", "short": "useEffect の2つ目の引数。中の値が前の描画から変わったときだけ、Effect を動かし直す。", "more": "[] なら最初の1回だけ。省くと毎回。"},
  {"id": "cleanup", "term": "後片付け", "en": "cleanup", "match": ["後片付け"], "ref": "#s3-2", "refLabel": "3.2節", "short": "Effect が返す関数。次に Effect を動かす前と、画面から消えるときに呼ばれる。", "more": "setInterval を始めたら clearInterval で止める。"},
  {"id": "strictmode", "term": "StrictMode", "match": ["StrictMode"], "ref": "#s3-4", "refLabel": "3.4節", "short": "開発中だけ、描画と Effect をわざと2回動かして、純粋でない所や後片付けの漏れを見つける仕組み。 |"},
  {"id": "hooks", "term": "Hooks", "match": ["Hooks"], "ref": "#s3-5", "refLabel": "3.5節", "short": "useState・useEffect など、use で始まる React の関数。一番上の階層で、毎回同じ順に呼ぶ。", "more": "決まりは eslint-plugin-react-hooks が見張る。"},
  {"id": "useref", "term": "useRef", "match": ["useRef"], "ref": "#s5", "refLabel": "5節", "short": "描画をまたいで値を持つ箱（current）。変えても描き直さない。DOM の要素を指すのにも使う。 |"},
  {"id": "usememo", "term": "useMemo", "match": ["useMemo"], "ref": "#s6", "refLabel": "6節", "short": "重い計算の結果を覚えておき、依存配列が変わったときだけ計算し直すフック。", "more": "遅いと分かってから使う。"},
  {"id": "devperf", "term": "Performance", "en": "Performance panel", "match": ["Performance"], "ref": "#s6", "refLabel": "6節", "short": "DevTools のタブ。何にどれだけ時間がかかったかを記録して見られる。 |"},
  {"id": "profiler", "term": "Profiler", "en": "React Developer Tools Profiler", "match": ["Profiler"], "ref": "#s6", "refLabel": "6節", "short": "React Developer Tools（ブラウザの拡張機能）のタブ。どのコンポーネントが何回・何ミリ秒描画されたかを測る。 |"},
  {"id": "compiler", "term": "React Compiler", "match": ["React Compiler"], "ref": "#s6", "refLabel": "6節", "short": "useMemo などを自動で付けるコンパイラ。この教材では使わない。 |"},
  {"id": "customhook", "term": "カスタムフック", "en": "custom hook", "match": ["カスタムフック"], "ref": "#s7", "refLabel": "7節", "short": "自分で作る use で始まる関数。中でフックを使い、使う所ごとに別の state を持つ。 |"},
  {"id": "usereducer", "term": "useReducer", "match": ["useReducer"], "ref": "#s8", "refLabel": "8節", "short": "state の変え方を reducer にまとめるフック。dispatch で出来事（action）を伝える。 |"},
  {"id": "reducer", "term": "reducer", "match": ["reducer"], "ref": "#s8", "refLabel": "8節", "short": "今の state と出来事（action）を受け取り、次の state を返す純粋な関数。 |"},
  {"id": "action", "term": "action", "match": ["action"], "ref": "#s8", "refLabel": "8節", "short": "「何が起きたか」を表すオブジェクト。{ type: 'added', title } のように書く。 |"}
];

Course.init({ key: 'ch42', sims: SIMS, glossary: GLOSSARY });
JsLab.setup();

/* ------------------------------------------------------------ 図と実験室 */

})();
