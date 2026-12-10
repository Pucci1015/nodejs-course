// 第14章 7.3節: iconv-lite で文字列と Shift_JIS（CP932）のバイトを行き来する
// 動かし方（my-app で npm install した後）: node sjis-try.mjs
import iconv from 'iconv-lite';

const bytes = iconv.encode('あA', 'cp932');
console.log(bytes);
console.log(iconv.decode(bytes, 'cp932'));
console.log(Buffer.from('あA', 'utf8'));

const bad = iconv.encode('𠮷', 'cp932');
console.log(bad);
console.log(iconv.decode(bad, 'cp932'));

function canEncode(ch) {
  const back = iconv.decode(iconv.encode(ch, 'cp932'), 'cp932');
  return back === ch;
}
console.log(canEncode('髙'), canEncode('𠮷'), canEncode('?'));
