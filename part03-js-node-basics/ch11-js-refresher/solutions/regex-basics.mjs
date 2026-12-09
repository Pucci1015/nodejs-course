// 練習問題5 の解答: 正規表現で確かめる・取り出す・分ける

export function isPositiveInt(text) {
  return /^[1-9]\d*$/.test(text); // 1文字目は 1〜9、後は数字が0個以上
}

export function isPostalCode(text) {
  return /^\d{3}-?\d{4}$/.test(text); // -? で「ハイフンは0個か1個」
}

const TIME = /^(?<hour>\d{2}):(?<minute>\d{2})$/;

export function parseTime(text) {
  const m = text.match(TIME);
  if (m === null) return null; // 形が違う
  const hour = Number(m.groups.hour);
  const minute = Number(m.groups.minute);
  if (hour > 23 || minute > 59) return null; // 範囲は、数にしてから比べる方が読みやすい
  return { hour, minute };
}

export function words(text) {
  const trimmed = text.trim();
  if (trimmed === '') return []; // ''.split(/\s+/) は [''] になってしまう
  return trimmed.split(/\s+/);
}
