// 練習問題6 用: regex-tools.mjs のテスト
// 使い方: node --test regex-tools.test.mjs
//   模範解答を試す: MODULE=../solutions/regex-tools.mjs node --test regex-tools.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const modulePath = path.resolve(import.meta.dirname, process.env.MODULE ?? './regex-tools.mjs');
const { hashtags, japaneseDates, highlight } = await import(pathToFileURL(modulePath).href);

test('6-1 hashtags: # の後の名前を、出てきた順に返す', () => {
  assert.deepEqual(hashtags('#買い物 と #勉強'), ['買い物', '勉強']);
  assert.deepEqual(hashtags('今日は #Node.js を読んだ'), ['Node.js']);
});

test('6-1 hashtags: 名前は 空白・#・、・。 の手前で終わる', () => {
  assert.deepEqual(hashtags('#仕事、#家。#趣味#旅行\n#本'), ['仕事', '家', '趣味', '旅行', '本']);
});

test('6-1 hashtags: 同じタグは1回だけ。# だけのものは数えない。無ければ空の配列', () => {
  assert.deepEqual(hashtags('#a #b #a #'), ['a', 'b']);
  assert.deepEqual(hashtags('タグなし'), []);
});

test('6-2 japaneseDates: すべての日付を置き換え、先頭の 0 を取る', () => {
  assert.equal(japaneseDates('締め切りは 2026-11-04、発表は 2026-12-01 です'), '締め切りは 2026年11月4日、発表は 2026年12月1日 です');
  assert.equal(japaneseDates('2027-01-09'), '2027年1月9日');
});

test('6-2 japaneseDates: 形の違うものはそのまま', () => {
  assert.equal(japaneseDates('2026/11/04 と 26-11-04 と 2026-1-4'), '2026/11/04 と 26-11-04 と 2026-1-4');
});

test('6-3 highlight: 大文字と小文字を区別せずに、すべて囲む（元の書き方のまま）', () => {
  assert.equal(highlight('Node.js と node と NODE', 'node'), '【Node】.js と 【node】 と 【NODE】');
});

test('6-3 highlight: word の記号は、記号そのものとして探す', () => {
  assert.equal(highlight('1+1=2、11=2 ではない', '1+1'), '【1+1】=2、11=2 ではない');
  assert.equal(highlight('v1.0 と v1x0', 'v1.0'), '【v1.0】 と v1x0');
  assert.equal(highlight('(a) と a', '(a)'), '【(a)】 と a');
});

test('6-3 highlight: word が空なら、そのまま返す', () => {
  assert.equal(highlight('abc', ''), 'abc');
});

test('6-3 highlight: 1文字の word でも、すべて囲む', () => {
  assert.equal(highlight('aaa', 'a'), '【a】【a】【a】');
  assert.equal(highlight('aaa', 'a'), '【a】【a】【a】');
});
