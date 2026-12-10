// 練習問題8 の解答: semver の parse・compare・toComparators・satisfies・maxSatisfying を小さく作る
// 確かめ方: cd ../exercises && MODULE=../solutions/semver.mjs node --test semver.test.mjs
// npm と同じ書き方をすべて扱う版は semver-full.mjs（参考。読まなくてよい）

// 8-1 ---------------------------------------------------------------
// 数字.数字.数字 と、あってもなくてもよい「-英数字や点」の部分
const VERSION = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.]+))?$/;

export function parse(version) {
  if (typeof version !== 'string') return null;
  const m = version.match(VERSION);
  if (m === null) return null;
  const prerelease = m[4] === undefined ? [] : m[4].split('.');
  if (prerelease.includes('')) return null; // '1.2.3-a..b' のような空の識別子はだめ
  return {
    major: Number(m[1]),
    minor: Number(m[2]),
    patch: Number(m[3]),
    // 数字だけの識別子は数にする（'11' → 11）。そうでなければ文字列のまま
    prerelease: prerelease.map((id) => (/^\d+$/.test(id) ? Number(id) : id)),
  };
}

// 8-2 ---------------------------------------------------------------
// 2つの値を比べて -1・0・1 を返す小さな関数（数どうし・文字列どうしのどちらにも使える）
function cmp(x, y) {
  if (x < y) return -1;
  if (x > y) return 1;
  return 0;
}

export function compare(a, b) {
  const va = parse(a);
  const vb = parse(b);
  if (va === null) throw new TypeError(`正しくないバージョンです: ${a}`);
  if (vb === null) throw new TypeError(`正しくないバージョンです: ${b}`);

  // 手順1〜3: major → minor → patch の順に、違う所が見つかったらそこで決まる
  for (const key of ['major', 'minor', 'patch']) {
    const r = cmp(va[key], vb[key]);
    if (r !== 0) return r;
  }
  const pa = va.prerelease;
  const pb = vb.prerelease;
  // 手順4・5: プレリリースが無いほうが大きい（1.0.0-rc.1 < 1.0.0）
  if (pa.length === 0 && pb.length === 0) return 0;
  if (pa.length === 0) return 1;
  if (pb.length === 0) return -1;
  // 手順6: 識別子を左から1つずつ比べる
  for (let i = 0; i < Math.min(pa.length, pb.length); i++) {
    const x = pa[i];
    const y = pb[i];
    if (typeof x === 'number' && typeof y === 'string') return -1; // 数は文字より小さい
    if (typeof x === 'string' && typeof y === 'number') return 1;
    const r = cmp(x, y);
    if (r !== 0) return r;
  }
  // 手順7: ここまで同じなら、識別子の少ないほうが小さい（alpha < alpha.1）
  return cmp(pa.length, pb.length);
}

// 8-3 ---------------------------------------------------------------
const PART = /^(>=|<=|>|<|=|\^|~)?(.+)$/;

export function toComparators(part) {
  const m = part.match(PART);
  const v = m === null ? null : parse(m[2]);
  if (v === null || v.prerelease.length > 0) throw new TypeError(`正しくない範囲です: ${part}`);
  const op = m[1] ?? '='; // 演算子が無ければ「ちょうどその版」
  const { major, minor, patch } = v;
  const low = `${major}.${minor}.${patch}`;
  if (op === '^') {
    // 一番左の 0 でない数字を変えない
    if (major > 0) return [['>=', low], ['<', `${major + 1}.0.0`]];
    if (minor > 0) return [['>=', low], ['<', `0.${minor + 1}.0`]];
    return [['>=', low], ['<', `0.0.${patch + 1}`]];
  }
  if (op === '~') return [['>=', low], ['<', `${major}.${minor + 1}.0`]];
  return [[op, low]];
}

// 8-4 ---------------------------------------------------------------
// 演算子ごとに、compare の結果（-1・0・1）がどれなら満たすか
const OK = {
  '=': [0],
  '>': [1],
  '>=': [0, 1],
  '<': [-1],
  '<=': [-1, 0],
};

export function satisfies(version, range) {
  const v = parse(version);
  if (v === null || v.prerelease.length > 0) return false; // この問題の決まり: プレリリースはいつも満たさない
  const parts = range.trim().split(/\s+/); // 空白で区切る（空白がいくつ続いても1つの区切り）
  for (const part of parts) {
    // 部品を [演算子, バージョン] の組に直し（正しくない部品なら、ここで TypeError）、1つずつ確かめる
    for (const [op, target] of toComparators(part)) {
      if (!OK[op].includes(compare(version, target))) return false; // 1つでも満たさなければ false（AND）
    }
  }
  return true;
}

// 8-5 ---------------------------------------------------------------
export function maxSatisfying(versions, range) {
  let best = null;
  for (const v of versions) {
    if (!satisfies(v, range)) continue;
    if (best === null || compare(v, best) === 1) best = v;
  }
  return best;
}
