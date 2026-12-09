// 第11章 10.4節: 正規表現の名前付きのグループで、日付を年・月・日に分ける
// 実行: node samples/parse-date.mjs

// 年・月・日に名前を付けたグループ
const DATE = /^(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})$/;

function parseDate(text) {
  const m = text.match(DATE);
  if (m === null) return null; // 形が違う
  return {
    year: Number(m.groups.year), // 取り出したものは文字列なので、数にする
    month: Number(m.groups.month),
    day: Number(m.groups.day),
  };
}

console.log(parseDate('2026-11-04'));
console.log(parseDate('2026/11/04'));
console.log(parseDate('2026-11-04 です'));
