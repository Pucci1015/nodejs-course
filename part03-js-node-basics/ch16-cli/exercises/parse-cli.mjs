// 練習問題5: サブコマンドのある todo CLI の引数を解析する
// 仕様は README の練習問題5を見てください。5-1 から順に書きます。
// 確かめる: node --test parse-cli.test.mjs
//   段階ごと: node --test --test-name-pattern='5-1' parse-cli.test.mjs
import { parseArgs } from 'node:util';

export class UsageError extends Error {
  constructor(message) {
    super(message);
    this.name = 'UsageError';
    this.exitCode = 2; // 使い方の間違い
  }
}

// 5-1: s が YYYY-MM-DD の形で、実在する日付なら true
export function isValidDate(s) {
  // ここを書く
  throw new Error('まだ書いていません');
}

// 5-2: s が1以上の整数の文字列なら、数にして返す。そうでなければ UsageError を投げる
export function positiveInt(s, name) {
  // ここを書く
  throw new Error('まだ書いていません');
}

// 5-3・5-4: argv は process.argv.slice(2) と同じ形（例: ['add', '牛乳', '--tag', '買い物']）
export function parseCli(argv) {
  // ここを書く
  throw new Error('まだ書いていません');
}
