// 第22章 4.4節「手を動かす」の完成形: ヘッダを書く直前に割り込む
// 動かし方: node samples/hook-writehead.mjs → curl -i http://127.0.0.1:9226/
import http from 'node:http';

const PORT = 9226;

const server = http.createServer((req, res) => {
  const original = res.writeHead; // もとの関数を取っておく
  res.writeHead = function (...args) {
    res.writeHead = original; // 1回だけ割り込む
    console.log('ヘッダを書く直前:', args);
    this.setHeader('X-Saved', 'yes'); // ここでセッションを保存し、Set-Cookie を足す
    return original.apply(this, args);
  };

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('ok\n'); // writeHead を呼んでいないのに、中で呼ばれる
});

server.listen(PORT, '127.0.0.1', () => console.log(`http://127.0.0.1:${PORT}/ で待っています（Ctrl+C で止める）`));
