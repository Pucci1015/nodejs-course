// 第11章 7.4節: Map と Set、オブジェクトのキーの順番
// 使い方: node samples/map-demo.mjs

const stock = new Map(); // キー → 値 の入れ物
stock.set('牛乳', 2).set('卵', 10); // set は Map 自身を返すので、つなげて書ける
console.log(stock.get('牛乳'), stock.get('パン')); // 無いキーは undefined
console.log(stock.has('卵'), stock.size);
stock.set('パン', 1);
for (const [name, n] of stock) console.log(`${name}: ${n}`); // 入れた順に [キー, 値]

// 先頭（いちばん前に入れたもの）のキー
console.log(stock.keys().next().value);

// 消して入れ直すと、いちばん後ろに移る
const milk = stock.get('牛乳');
stock.delete('牛乳');
stock.set('牛乳', milk);
console.log([...stock.keys()]);

// オブジェクトもキーにできる。同じオブジェクト（同じ参照）のときだけ、同じキー
const key = { id: 1 };
const names = new Map([[key, 'A']]); // [キー, 値] の配列から作れる
console.log(names.get(key), names.get({ id: 1 }));

// Set: 同じものを2回入れても1つ
const ips = new Set(['a', 'b', 'a']);
ips.add('c');
console.log(ips.size, ips.has('a'), [...ips]);

// オブジェクトのキーの順番: 整数に見えるキーが先（小さい順）、ほかは入れた順
console.log(Object.keys({ b: 1, 10: 2, '09': 3, 2: 4 }));
// Object.entries: オブジェクトを [キー, 値] の配列にする
console.log(Object.entries({ '/a': 2, '/b': 1 }));
