// 練習問題8 用: semver.mjs のテスト
// 使い方: node --test semver.test.mjs
//   1つの段階だけ: node --test --test-name-pattern='8-1' semver.test.mjs
//   模範解答を試す: MODULE=../solutions/semver.mjs node --test semver.test.mjs
// 期待する値は、npm が使っている semver パッケージ（7.x）の結果と同じにしてあります
// （この問題の決まり「プレリリースのバージョンは、いつも範囲を満たさない」も、ここに出てくる範囲では semver パッケージと同じです）。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const modulePath = path.resolve(import.meta.dirname, process.env.MODULE ?? './semver.mjs');
const { parse, compare, toComparators, satisfies, maxSatisfying } = await import(pathToFileURL(modulePath).href);

test('8-1 parse: 正しいバージョンを分解する', () => {
  assert.deepEqual(parse('1.2.3'), { major: 1, minor: 2, patch: 3, prerelease: [] });
  assert.deepEqual(parse('10.20.30'), { major: 10, minor: 20, patch: 30, prerelease: [] });
  assert.deepEqual(parse('1.0.0-beta'), { major: 1, minor: 0, patch: 0, prerelease: ['beta'] });
  assert.deepEqual(parse('1.0.0-beta.11'), { major: 1, minor: 0, patch: 0, prerelease: ['beta', 11] });
  assert.deepEqual(parse('2.0.0-rc.1.x'), { major: 2, minor: 0, patch: 0, prerelease: ['rc', 1, 'x'] });
});

test('8-1 parse: 正しくないものは null', () => {
  for (const s of ['1.2', '1.2.3.4', 'a.b.c', 'v1.2.3', '1.2.3-', '1.2.3-a..b', '1.2.3-ベータ', '', null, 123]) {
    assert.equal(parse(s), null, `parse(${JSON.stringify(s)})`);
  }
});

test('8-2 compare: major → minor → patch の順に、数として比べる', () => {
  assert.equal(compare('2.0.0', '1.9.9'), 1);
  assert.equal(compare('1.2.3', '1.3.0'), -1);
  assert.equal(compare('1.2.10', '1.2.9'), 1, '10 と 9 は数として比べる（文字なら "10" < "9"）');
  assert.equal(compare('2.0.0', '10.0.0'), -1);
  assert.equal(compare('1.2.3', '1.2.3'), 0);
});

test('8-2 compare: プレリリースの順番（semver.org の例のとおり）', () => {
  const pairs = [
    ['1.0.0-rc.1', '1.0.0', -1, 'プレリリースの無いほうが大きい'],
    ['1.0.0', '1.0.0-rc.1', 1, 'プレリリースの無いほうが大きい'],
    ['1.0.0-alpha', '1.0.0-beta', -1, '文字どうしは文字の順'],
    ['1.0.0-beta.2', '1.0.0-beta.11', -1, '数どうしは数として'],
    ['1.0.0-1', '1.0.0-alpha', -1, '数は文字より小さい'],
    ['1.0.0-alpha', '1.0.0-alpha.1', -1, '全部同じなら、識別子の少ないほうが小さい'],
    ['1.0.0-beta.2', '1.0.0-beta.2', 0, '同じ'],
  ];
  for (const [a, b, want, why] of pairs) {
    assert.equal(compare(a, b), want, `compare('${a}', '${b}')（${why}）`);
  }
  const ordered = ['1.0.0-alpha', '1.0.0-alpha.1', '1.0.0-alpha.beta', '1.0.0-beta', '1.0.0-beta.2', '1.0.0-beta.11', '1.0.0-rc.1', '1.0.0'];
  const shuffled = [...ordered].reverse();
  [shuffled[1], shuffled[5]] = [shuffled[5], shuffled[1]];
  assert.deepEqual(shuffled.sort(compare), ordered, 'sort(compare) で、上の順に並ぶ');
});

test('8-2 compare: 正しくないバージョンには TypeError', () => {
  assert.throws(() => compare('1.2', '1.2.3'), { name: 'TypeError', message: '正しくないバージョンです: 1.2' });
  assert.throws(() => compare('1.2.3', 'abc'), { name: 'TypeError', message: '正しくないバージョンです: abc' });
});

test('8-3 toComparators: 演算子だけの部品', () => {
  assert.deepEqual(toComparators('>=1.2.3'), [['>=', '1.2.3']]);
  assert.deepEqual(toComparators('>1.2.3'), [['>', '1.2.3']]);
  assert.deepEqual(toComparators('<2.0.0'), [['<', '2.0.0']]);
  assert.deepEqual(toComparators('<=2.0.0'), [['<=', '2.0.0']]);
  assert.deepEqual(toComparators('=1.2.3'), [['=', '1.2.3']]);
  assert.deepEqual(toComparators('1.2.3'), [['=', '1.2.3']], '演算子が無ければ =');
});

test('8-3 toComparators: ^ と ~', () => {
  assert.deepEqual(toComparators('^1.2.3'), [['>=', '1.2.3'], ['<', '2.0.0']]);
  assert.deepEqual(toComparators('^0.2.3'), [['>=', '0.2.3'], ['<', '0.3.0']], '0.x は minor を変えない');
  assert.deepEqual(toComparators('^0.0.3'), [['>=', '0.0.3'], ['<', '0.0.4']], '0.0.x は patch も変えない');
  assert.deepEqual(toComparators('~1.2.3'), [['>=', '1.2.3'], ['<', '1.3.0']]);
  assert.deepEqual(toComparators('~0.2.3'), [['>=', '0.2.3'], ['<', '0.3.0']]);
});

test('8-3 toComparators: 知らない形は TypeError', () => {
  for (const part of ['1.x', '^1.2', '>=abc', '!1.2.3', '^1.2.3-beta']) {
    assert.throws(() => toComparators(part), { name: 'TypeError', message: `正しくない範囲です: ${part}` }, part);
  }
});

const cases = [
  ['>=1.2.3', { '1.2.2': false, '1.2.3': true, '9.9.9': true }],
  ['<1.2.3', { '1.2.2': true, '1.2.3': false, '0.0.1': true }],
  ['1.2.3', { '1.2.3': true, '1.2.4': false }],
  ['^1.2.3', { '1.2.2': false, '1.2.3': true, '1.9.9': true, '2.0.0': false }],
  ['^0.7.3', { '0.7.3': true, '0.7.9': true, '0.8.0': false }],
  ['~1.4.2', { '1.4.1': false, '1.4.9': true, '1.5.0': false }],
  ['>=1.2.3 <1.3.0', { '1.2.3': true, '1.2.9': true, '1.3.0': false }],
  ['  >=1.0.0   <2.0.0  ', { '1.5.0': true }],
  ['>2.0.0 <1.0.0', { '1.5.0': false, '3.0.0': false }],
];

test('8-4 satisfies: 範囲の部品をすべて満たすか', () => {
  for (const [range, expected] of cases) {
    for (const [version, want] of Object.entries(expected)) {
      assert.equal(satisfies(version, range), want, `satisfies('${version}', '${range}')`);
    }
  }
});

test('8-4 satisfies: プレリリースと正しくないバージョンは false', () => {
  assert.equal(satisfies('1.3.0-beta', '^1.2.3'), false);
  assert.equal(satisfies('2.0.0-rc.1', '<2.0.0'), false);
  assert.equal(satisfies('1.2', '>=1.0.0'), false);
  assert.equal(satisfies('abc', '^1.0.0'), false);
});

test('8-4 satisfies: 正しくない範囲は TypeError', () => {
  assert.throws(() => satisfies('1.0.0', '1.x'), { name: 'TypeError', message: '正しくない範囲です: 1.x' });
});

test('8-5 maxSatisfying: 範囲を満たす一番新しいもの（npm install が選ぶもの）', () => {
  const versions = ['1.0.0', '1.2.3', '1.2.10', '1.10.0', '2.0.0-beta', '2.0.0', '0.9.0', '1.2.4-rc.1'];
  assert.equal(maxSatisfying(versions, '^1.2.3'), '1.10.0', '1.10.0 > 1.2.10（数として比べる）');
  assert.equal(maxSatisfying(versions, '~1.2.3'), '1.2.10');
  assert.equal(maxSatisfying(versions, '<2.0.0'), '1.10.0');
  assert.equal(maxSatisfying(versions, '>=0.0.0'), '2.0.0');
  assert.equal(maxSatisfying(versions, '^3.0.0'), null);
});
