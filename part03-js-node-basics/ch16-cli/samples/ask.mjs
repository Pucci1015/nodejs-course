// 第16章 4.1節で書く、人に質問するプログラムの完成形
// 使い方（~/dev/part03/ch16-cli で）: node samples/ask.mjs   （Ctrl+D も試す。printf '' | node samples/ask.mjs も）
import { createInterface } from 'node:readline/promises';

const rl = createInterface({ input: process.stdin, output: process.stderr });
const ac = new AbortController();
rl.once('close', () => ac.abort()); // 入力が終わったら（Ctrl+D）、答えを待つのをやめる

try {
  const answer = await rl.question('名前は？ ', { signal: ac.signal });
  console.log(`こんにちは、${answer.trim()}さん`);
} catch (err) {
  if (err.name !== 'AbortError') throw err; // 待つのをやめた、以外のエラーは投げ直す
  console.error('答えがありませんでした');
  process.exitCode = 1;
} finally {
  rl.close();
}
