// 第12章 6.2節: Promise.all・allSettled・race・any の結果の形
// 使い方: node samples/combine.mjs
function delay(ms, value) {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}
function delayFail(ms, message) {
  return new Promise((resolve, reject) => setTimeout(() => reject(new Error(message)), ms));
}

// 呼ぶたびに、3つの処理（A は 300ms で成功、B は 100ms で失敗、C は 200ms で成功）を新しく始める
const jobs = () => [delay(300, 'A'), delayFail(100, 'B が失敗'), delay(200, 'C')];

const settled = await Promise.allSettled(jobs());
console.log('allSettled の status:', settled.map((r) => r.status));
console.log('allSettled[0]:', settled[0]);
console.log('allSettled[1].reason.message:', settled[1].reason.message);

try {
  await Promise.all(jobs());
} catch (err) {
  console.log('all:', err.message);
}

console.log('race:', await Promise.race([delay(300, 'A'), delay(200, 'C')]));
console.log('any:', await Promise.any(jobs()));
