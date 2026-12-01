# shared: いくつかの章で使う、手で書いた部品

| ファイル | 中身 |
| --- | --- |
| `crypto-lite.js` | ブラウザに無い `Buffer` と `node:crypto` の一部（`createHash`・`createHmac` の sha256、`timingSafeEqual`、`randomBytes`）の写し。「▶ 動かす」の prelude に `conf.json` の `embed` で入れる（第52・54・63章）。sha256 と HMAC は 300 通りの入力で Node.js と同じ結果になることを確かめた。中の名前は、サンプルの `sha256` とぶつからないように `__sha256`・`__K256` にしてある |
