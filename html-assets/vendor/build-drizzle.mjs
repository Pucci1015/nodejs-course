// html-assets/vendor/drizzle.js を作る（vendor/README.md の手順）
// pg はブラウザで動かないので、空の入れ物にする（drizzle.mock() は pg を使わない）
import * as esbuild from 'esbuild';

await esbuild.build({
  entryPoints: ['entry-drizzle.js'],
  bundle: true,
  format: 'iife',
  minify: true,
  target: 'es2022',
  outfile: 'drizzle.js',
  legalComments: 'none',
  plugins: [
    {
      name: 'no-pg',
      setup(b) {
        b.onResolve({ filter: /^pg$/ }, () => ({ path: 'pg', namespace: 'no-pg' }));
        b.onLoad({ filter: /.*/, namespace: 'no-pg' }, () => ({
          contents: 'class Pool {} class Client {} export default { Pool, Client, types: { getTypeParser: () => (v) => v } };',
        }));
      },
    },
  ],
});
