// 練習問題6: 「本当に消しますか？ [y/N]」と聞く関数
// 仕様は README の練習問題6を見てください。6-1 から順に書きます。
// 確かめる: node --test confirm.test.mjs（段階ごと: node --test --test-name-pattern='6-1' confirm.test.mjs）
// 動かす: node confirm-demo.mjs
import { createInterface } from 'node:readline/promises';

export class NotInteractiveError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NotInteractiveError';
    this.exitCode = 2;
  }
}

export class CancelledError extends Error {
  constructor(message = '中止しました') {
    super(message);
    this.name = 'CancelledError';
    this.exitCode = 130; // Ctrl+C で止めたときと同じ
  }
}

// 6-1: 答えの文字を true（はい）・false（いいえ）・null（分からない）にする
export function parseAnswer(text, defaultAnswer = false) {
  // ここを書く
  throw new Error('まだ書いていません');
}

// 6-2〜6-5
export async function confirm(
  message,
  { input = process.stdin, output = process.stderr, assumeYes = false, defaultAnswer = false, maxTries = 3 } = {},
) {
  // ここを書く
  throw new Error('まだ書いていません');
}
