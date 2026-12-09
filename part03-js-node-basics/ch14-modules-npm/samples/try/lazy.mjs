// 第14章 2.3節: 動的 import（import()）とトップレベル await
// 使い方: node lazy.mjs  ／  node lazy.mjs greet
console.log('1. 始まり');
if (process.argv[2] === 'greet') {
  const mod = await import('./greet.mjs'); // 必要になったここで、初めて greet.mjs を読む
  console.log('2. 読み込んだものの名前:', Object.keys(mod));
  console.log('3.', mod.greet('dave'));
} else {
  console.log('2. greet.mjs は読み込まなかった');
}
