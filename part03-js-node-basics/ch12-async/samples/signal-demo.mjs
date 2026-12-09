// 第12章 8.4節: AbortSignal を手で調べる
// 使い方: node samples/signal-demo.mjs
const c = new AbortController();
console.log('最初:', c.signal.aborted);

// 中止されたときに呼ぶ関数を登録する（once: true は「1回呼んだら登録を外す」）
c.signal.addEventListener('abort', () => console.log('abort のイベント:', c.signal.reason.message), { once: true });

// c.signal か、1秒の時間切れの、どちらかが中止されたら中止される signal
const both = AbortSignal.any([c.signal, AbortSignal.timeout(1000)]);

c.abort(new Error('もういらない'));
console.log('abort の後:', c.signal.aborted, both.aborted, both.reason.message);

try {
  c.signal.throwIfAborted(); // 中止されていたら、reason を投げる
} catch (err) {
  console.log('throwIfAborted:', err.message);
}

const t = AbortSignal.timeout(50);
await new Promise((resolve) => setTimeout(resolve, 100));
console.log('timeout:', t.aborted, t.reason.name);

// 手順のたびに確かめて、中止されていたら先へ進まない
async function steps(signal) {
  for (let i = 1; i <= 3; i++) {
    signal.throwIfAborted();
    console.log(`手順 ${i}`);
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}
const c2 = new AbortController();
setTimeout(() => c2.abort(new Error('途中でやめた')), 150);
try {
  await steps(c2.signal);
} catch (err) {
  console.log('steps:', err.message);
}
