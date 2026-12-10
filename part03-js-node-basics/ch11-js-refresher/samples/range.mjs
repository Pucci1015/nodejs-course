// 第11章 5.4節: for...of で回せるものを作る（ジェネレータと Symbol.iterator）
// 使い方: node samples/range.mjs

// function* はジェネレータ関数。yield のたびに値を1つ出して、そこで一時停止する
function* countUp(n) {
  for (let i = 1; i <= n; i++) yield i;
}
console.log([...countUp(3)]);

// next() を呼ぶたびに、次の yield まで進む
const it = countUp(2);
console.log(it.next(), it.next(), it.next());

class Shelf {
  #books = [];

  add(title) {
    this.#books.push(title);
    return this;
  }

  // for...of やスプレッド [...x] は、このメソッドを呼んで値を1つずつもらう
  *[Symbol.iterator]() {
    yield* this.#books.toReversed(); // yield*: 配列の中身を1つずつ yield する（新しく入れた順）
  }
}

const shelf = new Shelf().add('A').add('B').add('C');
for (const title of shelf) console.log(title);
console.log([...shelf], Object.keys(shelf));
