// 練習問題6 の解答: matchAll・関数で置き換える replace・new RegExp

export function hashtags(text) {
  const names = [];
  for (const m of text.matchAll(/#([^\s#、。]+)/g)) {
    // m[0] は '#買い物'、m[1] はグループに合った '買い物'
    if (!names.includes(m[1])) names.push(m[1]); // 2回目からは足さない
  }
  return names;
}

export function japaneseDates(text) {
  return text.replace(/(\d{4})-(\d{2})-(\d{2})/g, (all, y, m, d) => `${y}年${Number(m)}月${Number(d)}日`);
}

export function highlight(text, word) {
  if (word === '') return text; // 空の正規表現は、すべての文字の間に合ってしまう
  const re = new RegExp(RegExp.escape(word), 'gi'); // 記号そのものとして、大文字と小文字を区別せず、全部
  return text.replace(re, (found) => `【${found}】`); // 合った部分（元の書き方）をそのまま囲む
}
