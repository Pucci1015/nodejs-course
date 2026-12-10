// 第12章 3.5節: コールバックの関数を、Promise を返す関数にする（promisify を手で書く）
// 使い方: node samples/my-promisify.mjs   （章のフォルダで。README.md を読む）
import fs from 'node:fs';

// コールバックの関数 fn を受け取り、「Promise を返す関数」を返す
function toPromise(fn) {
  return (...args) =>
    new Promise((resolve, reject) => {
      // 最後の引数に、自分で作ったコールバックを足して、元の関数を呼ぶ
      fn(...args, (err, value) => {
        if (err) reject(err); // 失敗 → rejected
        else resolve(value); // 成功 → fulfilled
      });
    });
}

const readFile = toPromise(fs.readFile);
const text = await readFile('README.md', 'utf8');
console.log('読めた:', text.split('\n')[0]);
try {
  await readFile('no-such-file.txt', 'utf8');
} catch (err) {
  console.log('失敗:', err.code);
}

// queueMicrotask(関数): 今動いているコードが終わった直後に、関数を呼ぶ（3.4節の then と同じ時期）
console.log('1. queueMicrotask で予約する');
queueMicrotask(() => console.log('3. queueMicrotask の中'));
console.log('2. queueMicrotask の次の行');
