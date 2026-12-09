// 練習問題5: 4つの関数を、正規表現を使って完成させてください。要件は README と regex-basics.test.mjs にあります。
// 確かめ方: node --test regex-basics.test.mjs

/** 1以上の整数の文字列か（先頭に 0 を付けない）。例: '10' → true、'007' → false */
export function isPositiveInt(text) {
  // ここを書く
}

/** 郵便番号の形か。'123-4567' と '1234567' の両方を受け付ける */
export function isPostalCode(text) {
  // ここを書く
}

/** 'HH:MM'（24時間）を { hour, minute } にする。形が違う・範囲の外なら null */
export function parseTime(text) {
  // ここを書く
}

/** 空白（スペース・タブ・改行。いくつ続いても1つの区切り）で分けた単語の配列。前後の空白は無視する */
export function words(text) {
  // ここを書く
}
