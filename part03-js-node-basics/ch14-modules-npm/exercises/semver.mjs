// 練習問題8: semver（バージョンの番号の決まり）の判定を、小さく自分で作ります。
// 要件は README の問題8 にあります。8-1 から順に1つずつ書き、そのつどテストで確かめます。
// 確かめ方: node --test semver.test.mjs
//   1つの段階だけ: node --test --test-name-pattern='8-1' semver.test.mjs

/** 8-1: '1.2.3-beta.1' → { major: 1, minor: 2, patch: 3, prerelease: ['beta', 1] }。正しくなければ null */
export function parse(version) {
  // ここを書く
}

/** 8-2: a が b より小さければ -1、同じなら 0、大きければ 1。正しくないバージョンには TypeError */
export function compare(a, b) {
  // ここを書く
}

/** 8-3: 範囲の1つの部品（'>=1.2.3'、'^1.2.3' など）を、[演算子, バージョン] の配列にする */
export function toComparators(part) {
  // ここを書く
}

/** 8-4: version が range（'>=1.2.3 <2.0.0'、'^1.2.3' など）を満たすか */
export function satisfies(version, range) {
  // ここを書く
}

/** 8-5: versions のうち、range を満たす一番新しいもの（無ければ null）。npm install が選ぶバージョン */
export function maxSatisfying(versions, range) {
  // ここを書く
}
