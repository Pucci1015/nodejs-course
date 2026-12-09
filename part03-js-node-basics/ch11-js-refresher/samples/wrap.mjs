// 第11章 3.5節: 関数を受け取って、関数を返す（...args・apply・関数のプロパティ・setTimeout）
// 使い方: node samples/wrap.mjs

// 関数 fn を受け取り、「呼ばれた回数を数える関数」を返す
function countCalls(fn) {
  let calls = 0; // クロージャ（3.2節）で覚える
  function wrapped(...args) {
    // ...args: 渡された引数を、すべて配列で受け取る
    calls = calls + 1;
    return fn.apply(this, args); // 呼ばれたときの this と、引数の配列を、そのまま fn に渡す
  }
  wrapped.calls = () => calls; // 関数もオブジェクトなので、プロパティ（ここでは関数）を付けられる
  return wrapped;
}

const add = countCalls((a, b) => a + b);
console.log(add(1, 2), add(3, 4));
console.log(`呼ばれた回数: ${add.calls()}`);

// メソッドとして呼ぶと、wrapped の this は timer になり、それが fn にも渡る
const timer = {
  seconds: 5,
  tick: countCalls(function () {
    return `${this.seconds}秒`;
  }),
};
console.log(timer.tick());

// setTimeout(関数, ms): ms ミリ秒後に関数を1回呼ぶ予約をして、予約の番号（タイマー）を返す
const id = setTimeout(() => console.log('これは表示されない'), 100);
clearTimeout(id); // 予約を取り消す
setTimeout(() => console.log('50ms 後に表示'), 50);
console.log('setTimeout は待たずに、すぐ次の行へ進む');
