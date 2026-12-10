// 第15章: README の「手を動かす」の完成形（char-counter.mjs）
// 使い方: node samples/char-counter.mjs
import { Transform } from 'node:stream';

function createCharCounter() {
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let count = 0;
  return new Transform({
    readableObjectMode: true,
    transform(chunk, encoding, callback) {
      let text;
      try {
        text = decoder.decode(chunk, { stream: true });
      } catch (err) {
        callback(err);
        return;
      }
      count += Array.from(text).length;
      this.push({ bytes: chunk.length, text });
      callback();
    },
    flush(callback) {
      this.push({ total: count });
      callback();
    },
  });
}

const bytes = Buffer.from('こんにちは');
const counter = createCharCounter();
counter.write(bytes.subarray(0, 4));
counter.write(bytes.subarray(4, 9));
counter.write(bytes.subarray(9));
counter.end();
for await (const value of counter) {
  console.log(value);
}

const bad = createCharCounter();
bad.end(Buffer.from([0x41, 0xff]));
try {
  for await (const value of bad) console.log(value);
} catch (err) {
  console.log('エラー:', err.name, err.code);
}
