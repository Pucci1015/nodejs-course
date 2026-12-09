// 練習問題5 用: regex-basics.mjs のテスト
// 使い方: node --test regex-basics.test.mjs
//   模範解答を試す: MODULE=../solutions/regex-basics.mjs node --test regex-basics.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const modulePath = path.resolve(import.meta.dirname, process.env.MODULE ?? './regex-basics.mjs');
const { isPositiveInt, isPostalCode, parseTime, words } = await import(pathToFileURL(modulePath).href);

test('5-1 isPositiveInt: 1以上の整数だけ true', () => {
  for (const ok of ['1', '9', '10', '2026', '100000']) assert.equal(isPositiveInt(ok), true, `'${ok}' は true`);
});

test('5-1 isPositiveInt: 0・先頭の 0・数字以外・前後の余計な文字は false', () => {
  for (const ng of ['', '0', '007', '-1', '1.5', '1e2', ' 3', '3 ', '12a', 'a12']) {
    assert.equal(isPositiveInt(ng), false, `'${ng}' は false`);
  }
});

test('5-2 isPostalCode: ハイフンがあってもなくてもよい', () => {
  assert.equal(isPostalCode('123-4567'), true);
  assert.equal(isPostalCode('1234567'), true);
});

test('5-2 isPostalCode: 桁が違う・ハイフンの位置が違う・余計な文字は false', () => {
  for (const ng of ['', '12-34567', '1234-567', '123-456', '123--4567', '12345678', '〒123-4567', '123-4567 ', 'abc-defg']) {
    assert.equal(isPostalCode(ng), false, `'${ng}' は false`);
  }
});

test('5-3 parseTime: 数にした hour と minute を返す', () => {
  assert.deepEqual(parseTime('09:05'), { hour: 9, minute: 5 });
  assert.deepEqual(parseTime('00:00'), { hour: 0, minute: 0 });
  assert.deepEqual(parseTime('23:59'), { hour: 23, minute: 59 });
});

test('5-3 parseTime: 形が違えば null', () => {
  for (const ng of ['', '9:05', '09:5', '0905', '09-05', '09:05:00', ' 09:05', '09:05 ', 'ab:cd']) {
    assert.equal(parseTime(ng), null, `'${ng}' は null`);
  }
});

test('5-3 parseTime: 範囲の外（24時・60分）も null', () => {
  assert.equal(parseTime('24:00'), null);
  assert.equal(parseTime('12:60'), null);
  assert.equal(parseTime('99:99'), null);
});

test('5-4 words: いくつ続いても1つの区切りにする', () => {
  assert.deepEqual(words('牛乳  パン\t卵\nバター'), ['牛乳', 'パン', '卵', 'バター']);
});

test('5-4 words: 前後の空白は無視し、空なら空の配列', () => {
  assert.deepEqual(words('  a b  '), ['a', 'b']);
  assert.deepEqual(words(''), []);
  assert.deepEqual(words('   '), []);
});
