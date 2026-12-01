/* TypeScript をページの中で確かめて動かす部品（第7部から）。
   使い方: ページで vendor/typescript.js・vendor/ts-libs.js の後、js-lab.js の前に読む。
   js-lab.js の「▶ 動かす」（.runner）は、data-name が .ts で終わるときに、この部品を使う:
     - 「▶ 動かす」: 型を消して（ts.transpileModule）から動かす。Node.js の型の除去（node x.ts）と同じく、型は確かめない
     - 「tsc で確かめる」: 第7部の tsconfig.base.json と同じ設定で型を確かめ、npx tsc と同じ形でエラーを出す
   違うこと: @types/node は入れていない（大きいため）。console・setTimeout・Buffer・node:crypto の一部などは、下の NODE_LITE で短く宣言した。
   lib は es2024 だけ（tsconfig.base.json と同じ）。確かめるファイルは1つだけ（./ の import は「見つからない」になる）。
   パッケージの型は、vendor/ts-types-<名前>.js を読んだものだけ使える（例: ts-types-zod.js で import * as z from 'zod'）。 */
(() => {
  'use strict';
  if (!window.ts || !window.TS_LIBS) return;
  const ts = window.ts;

  // @types/node の代わりの、短い宣言（このページで使うものだけ）
  const NODE_LITE = `declare var console: {
  log(message?: any, ...optionalParams: any[]): void;
  error(message?: any, ...optionalParams: any[]): void;
  warn(message?: any, ...optionalParams: any[]): void;
  info(message?: any, ...optionalParams: any[]): void;
  table(tabularData?: any, properties?: readonly string[]): void;
};
declare function setTimeout<TArgs extends any[]>(callback: (...args: TArgs) => void, ms?: number, ...args: TArgs): number;
declare function clearTimeout(timeoutId: number | undefined): void;
declare function structuredClone<T = any>(value: T): T;
declare function queueMicrotask(callback: () => void): void;
declare var process: { argv: string[]; env: Record<string, string | undefined>; exitCode?: number };
interface ImportMeta {
  main: boolean;
  dirname: string;
  filename: string;
}
type BufferEncoding = 'utf8' | 'hex' | 'base64' | 'base64url';
declare class Buffer extends Uint8Array {
  static from(data: string, encoding?: BufferEncoding): Buffer;
  static from(data: ArrayLike<number>): Buffer;
  toString(encoding?: BufferEncoding): string;
}
declare module 'node:crypto' {
  interface Hash {
    update(data: string | Uint8Array): Hash;
    digest(): Buffer;
    digest(encoding: BufferEncoding): string;
  }
  export function createHash(algorithm: string): Hash;
  export function createHmac(algorithm: string, key: string | Uint8Array): Hash;
  export function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean;
  export function randomBytes(size: number): Buffer;
  export function randomUUID(): string;
}
`;

  // 第7部の tsconfig.base.json と同じ設定（types だけ、@types/node の代わりに NODE_LITE）
  const OPTIONS = {
    target: ts.ScriptTarget.ES2024,
    lib: ['lib.es2024.d.ts'],
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    moduleDetection: ts.ModuleDetectionKind.Force,
    types: [],
    strict: true,
    noUncheckedIndexedAccess: true,
    noFallthroughCasesInSwitch: true,
    erasableSyntaxOnly: true,
    verbatimModuleSyntax: true,
    allowImportingTsExtensions: true,
    noEmit: true,
    skipLibCheck: true,
  };
  // .tsx は、第8部の tsconfig.base.json と同じ設定（DOM の型・react-jsx・bundler。types は vite/client・node の代わりに何も無し）
  const OPTIONS_REACT = {
    ...OPTIONS,
    lib: ['lib.es2024.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
  };
  const isTsx = (fileName) => /\.tsx$/.test(fileName);

  const libCache = new Map();
  // langOpts: コンパイラが渡す設定（moduleDetection: force で「どのファイルもモジュール」にするのに要る）
  function sourceFile(name, text, langOpts) {
    return ts.createSourceFile(name, text, langOpts ?? ts.ScriptTarget.ES2024, true);
  }

  // 1つのファイルを確かめる。返すのは { count, text }（text は npx tsc が端末に出すものと同じ形。色は付けない）
  // check('x.ts', コード) か、いくつものファイルなら check({ 'src/App.tsx': コード, 'src/types.ts': コード })
  function check(fileName, code) {
    const own = typeof fileName === 'object' ? fileName : { [fileName]: code };
    const names = Object.keys(own).map((n) => `/${n.replace(/^\/+/, '')}`);
    // パッケージの型（vendor/ts-types-*.js が TS_FILES に入れたもの）も、/node_modules/… にあるように見せる
    const react = names.some(isTsx);
    const files = new Map([
      ...Object.entries(window.TS_FILES ?? {}),
      ...Object.entries(own).map(([n, c]) => [`/${n.replace(/^\/+/, '')}`, c]),
      ['/package.json', '{ "type": "module" }'],
    ]);
    // DOM の型には console などがあるので、.tsx では NODE_LITE を入れない
    if (!react) files.set('/node-lite.d.ts', NODE_LITE);
    const dirs = new Set(['/']);
    for (const f of files.keys()) for (let i = f.indexOf('/', 1); i > 0; i = f.indexOf('/', i + 1)) dirs.add(f.slice(0, i));
    const host = {
      getSourceFile(name, langOpts) {
        const base = name.replace(/^\//, '');
        if (window.TS_LIBS[base] !== undefined) {
          if (!libCache.has(base)) libCache.set(base, sourceFile(name, window.TS_LIBS[base]));
          return libCache.get(base);
        }
        if (!files.has(name)) return undefined;
        // パッケージの型は、何度も作り直さないように覚えておく
        if (name.startsWith('/node_modules/')) {
          if (!libCache.has(name)) libCache.set(name, sourceFile(name, files.get(name), langOpts));
          return libCache.get(name);
        }
        return sourceFile(name, files.get(name), langOpts);
      },
      getDefaultLibFileName: () => '/lib.es2024.d.ts',
      getDefaultLibLocation: () => '/',
      writeFile() {},
      getCurrentDirectory: () => '/',
      getDirectories: () => [],
      getCanonicalFileName: (f) => f,
      useCaseSensitiveFileNames: () => true,
      getNewLine: () => '\n',
      fileExists: (f) => files.has(f) || window.TS_LIBS[f.replace(/^\//, '')] !== undefined,
      readFile: (f) => files.get(f) ?? window.TS_LIBS[f.replace(/^\//, '')],
      directoryExists: (d) => dirs.has(d.replace(/\/$/, '') || '/'),
      realpath: (f) => f,
    };
    const program = ts.createProgram(react ? names : [...names, '/node-lite.d.ts'], react ? OPTIONS_REACT : OPTIONS, host);
    const diags = ts.sortAndDeduplicateDiagnostics([
      ...program.getConfigFileParsingDiagnostics(),
      ...program.getOptionsDiagnostics(),
      ...program.getSyntacticDiagnostics(),
      ...program.getGlobalDiagnostics(),
      ...program.getSemanticDiagnostics(),
    ]);
    // npx tsc（端末なので pretty）と同じ: 1つずつ書いて改行、最後に「Found N errors …」
    let text = '';
    for (const d of diags) text += ts.formatDiagnosticsWithColorAndContext([d], host) + '\n';
    const errors = diags.filter((d) => d.category === ts.DiagnosticCategory.Error);
    text += ts.getErrorSummaryText(errors.length, ts.getFilesInErrorForSummary(diags), '\n', host);
    // 色（ANSI のエスケープ）を外す
    text = text.replace(/\x1b\[[0-9;]*m/g, '');
    return { count: errors.length, text };
  }

  // Node.js の型の除去（strip-only）が断る書き方を見つけたら、Node.js と同じ文の SyntaxError を投げる
  function unsupported(code, fileName) {
    const sf = ts.createSourceFile(isTsx(fileName) ? 'x.tsx' : 'x.ts', code, ts.ScriptTarget.ES2024, true);
    const isDeclare = (n) => (ts.getCombinedModifierFlags(n) & ts.ModifierFlags.Ambient) !== 0;
    let found = null;
    const visit = (n) => {
      if (found) return;
      if (ts.isEnumDeclaration(n) && !isDeclare(n)) found = 'enum';
      else if (ts.isParameter(n) && ts.isParameterPropertyDeclaration(n, n.parent)) found = 'parameter property';
      else if (ts.isModuleDeclaration(n) && !isDeclare(n) && ts.getModuleInstanceState(n) !== 0) found = 'namespace declaration';
      else if (ts.isImportEqualsDeclaration(n) && !n.isTypeOnly) found = 'import equals declaration';
      else if (ts.isExportAssignment(n) && n.isExportEquals) found = 'export assignment';
      else ts.forEachChild(n, visit);
    };
    visit(sf);
    if (!found) return;
    const err = new SyntaxError(`TypeScript ${found} is not supported in strip-only mode`);
    err.name = 'SyntaxError [ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX]';
    err.code = 'ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX';
    throw err;
  }

  // 型を消す（Node.js の型の除去と同じく、型は確かめない）。トップレベルの await も、そのまま残る
  // .tsx の JSX は React.createElement(…) に変える（ページでは vendor/react.js の React を使う。Vite の変換と出す要素は同じ）
  // keepExports: true なら export を残す（いくつものファイルをつなぐとき。js-lab.js が export を読み替える）
  function strip(code, fileName = 'x.ts', { keepExports = false } = {}) {
    unsupported(code, fileName);
    const out = ts.transpileModule(code, {
      fileName: isTsx(fileName) ? 'x.tsx' : 'x.ts',
      compilerOptions: { target: ts.ScriptTarget.ES2024, module: ts.ModuleKind.ESNext, verbatimModuleSyntax: false, jsx: ts.JsxEmit.React },
    });
    const js = out.outputText.replace(/^export \{\};?\s*$/gm, '').replace(/^\/\/# sourceMappingURL=.*$/gm, '');
    return keepExports ? js : js.replace(/^export (default )?(?=(async\s+)?function|class|const|let|var)/gm, '');
  }

  window.TsLab = { check, strip, OPTIONS, OPTIONS_REACT, version: ts.version };
})();
