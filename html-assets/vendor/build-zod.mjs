// html-assets/vendor/zod.js を作る（README.md の手順）
// z.locales は ja と en だけにする（ほかの言語の文を入れると 2 倍以上の大きさになるため）
import * as esbuild from 'esbuild';
import path from 'node:path';

const LOCALES = path.resolve('node_modules/zod/v4/locales');
await esbuild.build({
  entryPoints: ['entry.js'],
  bundle: true,
  format: 'iife',
  minify: true,
  target: 'es2022',
  outfile: 'zod.js',
  legalComments: 'none',
  plugins: [
    {
      name: 'ja-en-locales',
      setup(b) {
        b.onResolve({ filter: /locales\/index\.js$/ }, () => ({ path: 'locales', namespace: 'locales' }));
        b.onLoad({ filter: /.*/, namespace: 'locales' }, () => ({
          contents: `export { default as en } from ${JSON.stringify(path.join(LOCALES, 'en.js'))};\nexport { default as ja } from ${JSON.stringify(path.join(LOCALES, 'ja.js'))};\n`,
          resolveDir: LOCALES,
        }));
      },
    },
  ],
});
