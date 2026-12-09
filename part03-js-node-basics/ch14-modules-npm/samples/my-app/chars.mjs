// 第14章 7.3節: 文字列を1文字ずつに分ける、文字の番号（コードポイント）を調べる
// 動かし方: node chars.mjs
const line = '𠮷の湯呑み';
console.log(line.length);
console.log(Array.from(line));
console.log(Array.from(line).length);
console.log(Array.from('a〜b', (ch) => (ch === '〜' ? '～' : ch)));

const ch = '𠮷';
console.log(ch.codePointAt(0));
console.log(ch.codePointAt(0).toString(16));
console.log('a'.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'));
