// 第13章 6.1節: Worker の中で動くプログラム（use-worker.mjs から起動される）
import { parentPort, workerData } from 'node:worker_threads';

// workerData: 起動するときに渡された値（コピー）
if (typeof workerData.n !== 'number') {
  throw new TypeError(`数ではありません: ${workerData.n}`); // 呼んだ側では 'error' のイベントになる
}
// parentPort.postMessage(値): 呼んだ側に値を送る（呼んだ側では 'message' のイベントになる）
parentPort.postMessage(workerData.n * workerData.n);
