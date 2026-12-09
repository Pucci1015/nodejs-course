// 第16章 5.2節で書く、styleText で色を付けるプログラムの完成形
// 使い方（~/dev/part03/ch16-cli で）: node samples/paint.mjs   （| cat、NO_COLOR=1、FORCE_COLOR=1 も試す）
import { styleText } from 'node:util';

console.log(styleText('red', '赤い文字'));
console.log(styleText(['bold', 'green'], '太い緑の文字'));
console.error(styleText('yellow', '注意: これは標準エラー出力', { stream: process.stderr }));

const always = styleText('red', 'abc', { validateStream: false }); // 確かめずに、いつも色を付ける
console.log('色の制御文字を付けた "abc":', JSON.stringify(always), '長さ', always.length);
