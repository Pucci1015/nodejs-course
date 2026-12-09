// 練習問題6: 3つの関数を、正規表現を使って完成させてください。要件は README と regex-tools.test.mjs にあります。
// 確かめ方: node --test regex-tools.test.mjs

/** 文章の中のハッシュタグ（# の後の名前）を、出てきた順に、重なりなく返す。例: '#買い物 と #勉強' → ['買い物', '勉強'] */
export function hashtags(text) {
  // ここを書く
}

/** 文章の中の 'YYYY-MM-DD' を、すべて 'YYYY年M月D日'（月と日の先頭の 0 は取る）にする */
export function japaneseDates(text) {
  // ここを書く
}

/** 文章の中の word を、大文字と小文字を区別せずに探し、すべて【】で囲む。word が空なら text をそのまま返す */
export function highlight(text, word) {
  // ここを書く
}
