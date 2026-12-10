// 第13章 6.1節: Worker を起動して、結果やエラーを受け取る
// 使い方: node samples/use-worker.mjs
import { Worker } from 'node:worker_threads';

// このファイルと同じフォルダの square-worker.mjs
const file = new URL('./square-worker.mjs', import.meta.url);

const worker = new Worker(file, { workerData: { n: 7 } });
worker.once('message', (value) => {
  console.log('2. Worker から届いた:', value);

  // わざと、数でないものを渡して、Worker の中で例外を起こす
  const bad = new Worker(file, { workerData: { n: 'abc' } });
  bad.once('message', (v) => console.log('ここには来ない', v));
  bad.once('error', (err) => console.log(`3. Worker の中の例外: ${err.name}: ${err.message}`));
});
console.log('1. Worker を起動した（結果はまだ）');
