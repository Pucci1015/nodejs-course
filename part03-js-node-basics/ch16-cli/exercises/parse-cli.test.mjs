// 練習問題5のテスト。テストの名前の頭の 5-1〜5-4 は、問題文の段階の番号
// 使い方: node --test parse-cli.test.mjs
//         node --test --test-name-pattern='5-1' parse-cli.test.mjs   （5-1 だけ）
//         MODULE=../solutions/parse-cli.mjs node --test parse-cli.test.mjs   （解答例で確かめる）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const { parseCli, isValidDate, positiveInt, UsageError } = await import(
  pathToFileURL(path.resolve(import.meta.dirname, process.env.MODULE ?? './parse-cli.mjs')).href
);

// fn() が UsageError を投げ、exitCode が 2 で、メッセージが message（文字列なら一字一句、正規表現なら合う）こと
function usageError(fn, message) {
  assert.throws(fn, (err) => {
    assert.ok(err instanceof UsageError, `UsageError ではありません: ${err}`);
    assert.equal(err.exitCode, 2);
    if (typeof message === 'string') assert.equal(err.message, message);
    else assert.match(err.message, message);
    return true;
  });
}
const usage = (argv, message) => usageError(() => parseCli(argv), message);

test('5-1 isValidDate: 実在する日付だけ true', () => {
  for (const ok of ['2026-11-05', '2028-02-29', '2026-12-31']) assert.equal(isValidDate(ok), true, ok);
  for (const bad of ['2026-02-30', '2026-13-01', '2026-00-10', '2027-02-29', '2026/11/05', '2026-1-5', '26-11-05', '', 'abcd-ef-gh']) {
    assert.equal(isValidDate(bad), false, JSON.stringify(bad));
  }
});

test('5-2 positiveInt: 1以上の整数の文字列だけ、数にして返す', () => {
  assert.equal(positiveInt('1', 'x'), 1);
  assert.equal(positiveInt('20', 'x'), 20);
  usageError(() => positiveInt('0', 'list: --limit'), 'list: --limit は1以上の整数にしてください: 0');
  for (const bad of ['-1', '1.5', 'abc', '', '1e2', ' 3', '03']) {
    usageError(() => positiveInt(bad, 'done: 番号'), `done: 番号 は1以上の整数にしてください: ${bad}`);
  }
});

test('5-3 add: 残りの引数をつないでタイトルにする。--tag は何回でも', () => {
  assert.deepEqual(parseCli(['add', '牛乳を', '買う', '-t', '買い物', '--tag', '急ぎ', '--due', '2026-11-05']), {
    command: 'add', title: '牛乳を 買う', tags: ['買い物', '急ぎ'], due: '2026-11-05',
  });
  assert.deepEqual(parseCli(['add', '散歩']), { command: 'add', title: '散歩', tags: [], due: null });
});

test('5-3 add: -- の後ろは、- で始まっていてもタイトル', () => {
  assert.deepEqual(parseCli(['add', '--', '-5度の朝']), { command: 'add', title: '-5度の朝', tags: [], due: null });
});

test('5-3 add: タイトルが無い・日付が正しくない', () => {
  usage(['add'], 'add: タイトルを指定してください');
  usage(['add', '--tag', 'x'], 'add: タイトルを指定してください');
  usage(['add', 'a', '--due', '2026/11/05'], 'add: --due は YYYY-MM-DD の実在する日付にしてください: 2026/11/05');
  usage(['add', 'a', '--due', '2026-02-30'], 'add: --due は YYYY-MM-DD の実在する日付にしてください: 2026-02-30');
  usage(['add', 'a', '--due'], /^add: Option '--due <value>' argument missing/); // parseArgs のメッセージ（英語）
});

test('5-3 list: 既定の値と、オプション', () => {
  assert.deepEqual(parseCli(['list']), { command: 'list', tag: null, all: false, limit: 20 });
  assert.deepEqual(parseCli(['list', '-a', '-n', '5', '--tag', '仕事']), { command: 'list', tag: '仕事', all: true, limit: 5 });
});

test('5-3 list: --limit は1以上の整数だけ。余分な引数はエラー', () => {
  for (const bad of ['0', '1.5', 'abc', '', '1e2', ' 3']) {
    usage(['list', '--limit', bad], `list: --limit は1以上の整数にしてください: ${bad}`);
  }
  // '-1' は、parseArgs がオプションに見えるので断る（メッセージは parseArgs の英語）
  usage(['list', '--limit', '-1'], /^list: Option '--limit' argument is ambiguous/);
  usage(['list', 'foo'], 'list: 余分な引数があります: foo');
  usage(['list', 'foo', 'bar'], 'list: 余分な引数があります: foo bar');
});

test('5-3 done: 番号を1つ', () => {
  assert.deepEqual(parseCli(['done', '3']), { command: 'done', id: 3 });
  usage(['done'], 'done: 番号を1つ指定してください');
  usage(['done', '1', '2'], 'done: 番号を1つ指定してください');
  usage(['done', 'x'], 'done: 番号 は1以上の整数にしてください: x');
});

test('5-3 オプションはサブコマンドごと。done に --tag は使えない', () => {
  usage(['done', '3', '--tag', 'x'], /^done: Unknown option '--tag'/);
  usage(['list', '--due', '2026-11-05'], /^list: Unknown option '--due'/);
  usage(['add', 'x', '--nope'], /^add: Unknown option '--nope'/);
});

test('5-4 --help はどこにあってもヘルプ。サブコマンドが分かれば topic に入れる', () => {
  assert.deepEqual(parseCli(['--help']), { command: 'help', topic: null });
  assert.deepEqual(parseCli(['-h']), { command: 'help', topic: null });
  assert.deepEqual(parseCli(['add', '--help']), { command: 'help', topic: 'add' });
  assert.deepEqual(parseCli(['list', '-a', '-h']), { command: 'help', topic: 'list' });
  assert.deepEqual(parseCli(['done', 'x', '--nope', '--help']), { command: 'help', topic: 'done' }); // ヘルプが先
  assert.deepEqual(parseCli(['oops', '--help']), { command: 'help', topic: null });
  // -- より後ろの --help は、ヘルプではなくタイトル
  assert.deepEqual(parseCli(['add', '--', '-5度の朝', '--help']), { command: 'add', title: '-5度の朝 --help', tags: [], due: null });
});

test('5-4 --version / -V', () => {
  assert.deepEqual(parseCli(['--version']), { command: 'version' });
  assert.deepEqual(parseCli(['-V']), { command: 'version' });
});

test('5-4 コマンドが無い・知らないコマンド・知らないオプション', () => {
  usage([], 'コマンドを指定してください（add, list, done）');
  usage(['--'], 'コマンドを指定してください（add, list, done）');
  usage(['remove', '1'], '知らないコマンドです: remove（add, list, done）');
  usage(['--nope'], '知らないオプションです: --nope');
});

test('5-4 Object.prototype にある名前はコマンドではない', () => {
  usage(['constructor'], '知らないコマンドです: constructor（add, list, done）');
  usage(['toString'], '知らないコマンドです: toString（add, list, done）');
});
