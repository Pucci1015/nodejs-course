/* 第8章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch08/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1-1": {"label": "2.1節 node hash.mjs hello hellp", "panes": ["ターミナル"], "steps": [[0, "$", "node hash.mjs hello hellp"], [0, "w", 250], [0, "o", "hello → 2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"], [0, "o", "hellp → fdd7585e08c4e2afd71dcabdb4636c89d557a3f42db9e2040c8bbd1708aa4ce7"], [0, "$", "printf hello | shasum -a 256"], [0, "w", 250], [0, "o", "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824  -"]]},
  "te-s2-1-2": {"label": "2.1節 REPL: String(7).padStart(4, '0')", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "String(7).padStart(4, '0')"], [0, "w", 150], [0, "o", "'0007'"], [0, ">", "const crypto = await import('node:crypto')"], [0, "w", 150], [0, ">", "const salt = crypto.randomBytes(16)              // ランダムな 16 バイト"], [0, "w", 150], [0, ">", "salt.length"], [0, "w", 150], [0, "o", "16"], [0, ">", "const start = performance.now()"], [0, "w", 150], [0, ">", "crypto.scryptSync('0007', salt, 32).length       // わざと遅いハッシュ。32 バイトの結果"], [0, "w", 150], [0, "o", "32"], [0, ">", "(performance.now() - start).toFixed(1)           // かかったミリ秒（打つ速さも入るので大きめに出る）"], [0, "w", 150], [0, "o", "'5123.4'"]]},
  "te-s2-2-1": {"label": "2.2節 node samples/crypto-demo.mjs aes", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/crypto-demo.mjs aes"], [0, "w", 250], [0, "o", "== 共通鍵暗号（AES-256-GCM）=="], [0, "o", "  暗号文: c69b219cd1e4c01a3f7103a6ec7beb18029aecb788ff2c003c"], [0, "o", "  復号: 残高は 1,000 円です"], [0, "o", "  改ざんしたものを復号: 失敗（Unsupported state or unable to authenticate data）→ 書き換えられたことが分かる"]]},
  "te-s2-3-1": {"label": "2.3節 node hmac.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node hmac.mjs"], [0, "w", 250], [0, "o", "user_id=42 の HMAC: DUgAzqw5WgB7rAnr9m3Z72S4g6cNIQT-IDSR-p5KeNM"], [0, "o", "user_id=42 と HMAC を確かめる: 本物"], [0, "o", "user_id=1  と HMAC を確かめる: 偽物"]]},
  "te-s2-3-2": {"label": "2.3節 REPL: const crypto = await import('n", "panes": ["REPL（node と打って起動したもの）"], "steps": [[0, ">", "const crypto = await import('node:crypto')"], [0, "w", 150], [0, ">", "const text = JSON.stringify({ v: 'alice', exp: null })"], [0, "w", 150], [0, ">", "text"], [0, "w", 150], [0, "o", "'{\"v\":\"alice\",\"exp\":null}'"], [0, ">", "const b = Buffer.from(text).toString('base64url')"], [0, "w", 150], [0, ">", "b"], [0, "w", 150], [0, "o", "'eyJ2IjoiYWxpY2UiLCJleHAiOm51bGx9'"], [0, ">", "JSON.parse(Buffer.from(b, 'base64url').toString())"], [0, "w", 150], [0, "o", "{ v: 'alice', exp: null }"], [0, ">", "JSON.parse('{\"v\":')"], [0, "w", 150], [0, "e", "Uncaught SyntaxError: Unexpected end of JSON input"], [0, ">", "typeof 123"], [0, "w", 150], [0, "o", "'number'"], [0, ">", "crypto.timingSafeEqual(Buffer.from('abc'), Buffer.from('abd'))"], [0, "w", 150], [0, "o", "false"]]},
  "te-s2-4-1": {"label": "2.4節 node sign.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node sign.mjs"], [0, "w", 250], [0, "o", "-----BEGIN PUBLIC KEY-----"], [0, "o", "MCowBQYDK2VwAyEA8rARSgASTHKM4eitMgEV8/5EdfrJNgF6FuEHWH4/h6Q="], [0, "o", "-----END PUBLIC KEY-----"], [0, "o", ""], [0, "o", "署名（64 バイト）: AF9c7BguAASAzbPz/Pp1mz/..."], [0, "o", "元の文を確かめる      : true"], [0, "o", "書き換えた文を確かめる: false"]]},
  "te-s2-5-1": {"label": "2.5節 node key-exchange.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node key-exchange.mjs"], [0, "w", 250], [0, "o", "クライアントが計算した値: 4a854b00d702115864c3db8f119ba1f8e21b7cb7187154c3c56fa7d4238ae340"], [0, "o", "サーバが計算した値      : 4a854b00d702115864c3db8f119ba1f8e21b7cb7187154c3c56fa7d4238ae340"], [0, "o", "一致: true"]]},
  "te-s3-5-1": {"label": "3.5節 node samples/cert-inspect.mjs example.com", "panes": ["ターミナル"], "steps": [[0, "$", "node samples/cert-inspect.mjs example.com"], [0, "w", 250], [0, "n", "出力例"], [0, "o", "== 接続 example.com:443 =="], [0, "o", "TLS のバージョン: TLSv1.3"], [0, "o", "暗号の組み合わせ: TLS_AES_256_GCM_SHA384"], [0, "o", "ALPN で決まったもの: h2"], [0, "o", "検証の結果: OK（信頼できる証明書）"], [0, "o", ""], [0, "o", "== 証明書のチェーン（サーバの証明書 → 発行者 → …）=="], [0, "o", "[0] 持ち主: *.example.com"], [0, "o", "    発行者: DigiCert Global G3 TLS ECC SHA384 2020 CA1（DigiCert Inc）"], [0, "o", "    使える名前（SAN）: DNS:*.example.com, DNS:example.com"], [0, "o", "    有効期間: 2026-01-15T00:00:00.000Z 〜 2027-01-15T23:59:59.000Z（残り 72 日）"], [0, "o", "    公開鍵: EC prime256v1"], [0, "o", "  [1] 持ち主: DigiCert Global G3 TLS ECC SHA384 2020 CA1（DigiCert Inc）"], [0, "o", "      発行者: DigiCert Global Root G3（DigiCert Inc）"], [0, "o", "    [2] 持ち主: DigiCert Global Root G3（DigiCert Inc）"], [0, "o", "        発行者: DigiCert Global Root G3（DigiCert Inc）"]]},
  "te-s5-1-1": {"label": "5.1節 bash samples/make-self-signed.sh", "panes": ["ターミナル"], "steps": [[0, "$", "bash samples/make-self-signed.sh"], [0, "w", 250], [0, "n", "~/dev/ch08/certs に cert.pem と key.pem を作る"], [0, "o", "作成しました:"], [0, "o", "  証明書: /Users/alice/dev/ch08/certs/cert.pem（有効期間 30 日）"], [0, "o", "  秘密鍵: /Users/alice/dev/ch08/certs/key.pem（他人に渡さない。Git に入れない）"], [0, "o", ""], [0, "o", "subject=CN = localhost, O = nodejs-course self-signed"], [0, "o", "issuer=CN = localhost, O = nodejs-course self-signed"], [0, "o", "..."], [0, "$", "cat ~/dev/ch08/certs/cert.pem"], [0, "w", 250], [0, "o", "-----BEGIN CERTIFICATE-----"], [0, "o", "MIIDlzCCAn+gAwIBAgIU..."]]},
  "te-s5-2-1": {"label": "5.2節 node my-https-server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node my-https-server.mjs"], [0, "w", 250], [0, "n", "ターミナル1"], [0, "o", "https://localhost:8444/ で待ち受けています"], [0, "o", ""], [0, "$", "curl https://localhost:8444/"], [0, "w", 250], [0, "n", "ターミナル2"], [0, "o", "curl: (60) SSL certificate problem: self-signed certificate"]]},
  "te-s5-2-2": {"label": "5.2節 curl --cacert ~/dev/ch08/certs/cert.pem https://localhost:8444/hello", "panes": ["ターミナル"], "steps": [[0, "$", "curl --cacert ~/dev/ch08/certs/cert.pem https://localhost:8444/hello"], [0, "w", 250], [0, "o", "HTTPS で届きました: GET /hello"]]},
  "te-s5-2-3": {"label": "5.2節 curl -v --cacert ~/dev/ch08/certs/cert.pem https://localhost:8444/ 2>&1 | grep -E 'TLS|SSL|ALPN'", "panes": ["ターミナル"], "steps": [[0, "$", "curl -v --cacert ~/dev/ch08/certs/cert.pem https://localhost:8444/ 2>&1 | grep -E 'TLS|SSL|ALPN'"], [0, "w", 250], [0, "o", "* ALPN: curl offers h2,http/1.1"], [0, "o", "* TLSv1.3 (OUT), TLS handshake, Client hello (1):"], [0, "o", "* TLSv1.3 (IN), TLS handshake, Server hello (2):"], [0, "o", "* TLSv1.3 (IN), TLS handshake, Encrypted Extensions (8):"], [0, "o", "* TLSv1.3 (IN), TLS handshake, Certificate (11):"], [0, "o", "* TLSv1.3 (IN), TLS handshake, CERT verify (15):"], [0, "o", "* TLSv1.3 (IN), TLS handshake, Finished (20):"], [0, "o", "* TLSv1.3 (OUT), TLS handshake, Finished (20):"], [0, "o", "* SSL connection using TLSv1.3 / TLS_AES_256_GCM_SHA384 / X25519 / RSASSA-PSS"]]},
  "te-s5-3-1": {"label": "5.3節 brew install mkcert", "panes": ["ターミナル"], "steps": [[0, "$", "brew install mkcert"], [0, "w", 250], [0, "$", "mkcert -install"], [0, "w", 250], [0, "n", "ローカルの認証局を作り、Mac のキーチェーンに「信頼する」として登録する（パスワードを聞かれる）"], [0, "o", "Created a new local CA 💥"], [0, "o", "The local CA is now installed in the system trust store! ⚡️"], [0, "o", ""], [0, "$", "mkdir -p ~/dev/ch08/mkcert && cd ~/dev/ch08/mkcert"], [0, "w", 250], [0, "$", "mkcert localhost 127.0.0.1 ::1"], [0, "w", 250], [0, "o", "..."], [0, "o", "The certificate is at \"./localhost+2.pem\" and the key at \"./localhost+2-key.pem\" ✅"], [0, "$", "cd ~/dev/ch08"], [0, "w", 250]]},
  "te-s5-4-1": {"label": "5.4節 node -e \"fetch('https://localhost:8444/').then((r) => r.text()).then(console.log)\"", "panes": ["ターミナル"], "steps": [[0, "$", "node -e \"fetch('https://localhost:8444/').then((r) => r.text()).then(console.log)\""], [0, "w", 250], [0, "e", "TypeError: fetch failed"], [0, "o", "  [cause]: Error: self-signed certificate ...       （エラーの文は状況によって違う）"], [0, "o", ""], [0, "$", "NODE_EXTRA_CA_CERTS=~/dev/ch08/certs/cert.pem node -e \"fetch('https://localhost:8444/').then((r) => r.text()).then(console.log)\""], [0, "w", 250], [0, "o", "HTTPS で届きました: GET /"]]},
  "te-s6-1": {"label": "6節 node my-cert-check.mjs localhost 8444", "panes": ["ターミナル"], "steps": [[0, "$", "node my-cert-check.mjs localhost 8444"], [0, "w", 250], [0, "o", "持ち主: localhost"], [0, "o", "発行者: localhost"], [0, "o", "期限  : Dec  9 10:40:41 2026 GMT"], [0, "o", "検証  : NG（DEPTH_ZERO_SELF_SIGNED_CERT）"], [0, "$", "node my-cert-check.mjs localhost 8444 ~/dev/ch08/certs/cert.pem"], [0, "w", 250], [0, "o", "..."], [0, "o", "検証  : OK"], [0, "$", "node my-cert-check.mjs localhost 8999"], [0, "w", 250], [0, "o", "接続できません（ECONNREFUSED）"], [0, "$", "node my-cert-check.mjs example.com"], [0, "w", 250], [0, "n", "インターネットに接続して（出力例）"], [0, "o", "持ち主: *.example.com"], [0, "o", "発行者: DigiCert Global G3 TLS ECC SHA384 2020 CA1"], [0, "o", "期限  : Jan 15 23:59:59 2027 GMT"], [0, "o", "検証  : OK"]]},
  "te-s7-1-1": {"label": "7.1節 curl -i http://localhost:8180/hello", "panes": ["ターミナル"], "steps": [[0, "$", "curl -i http://localhost:8180/hello"], [0, "w", 250], [0, "o", "HTTP/1.1 308 Permanent Redirect"], [0, "o", "Location: https://localhost:8444/hello"], [0, "o", "..."], [0, "$", "curl -L --cacert ~/dev/ch08/certs/cert.pem -d 'x=1' http://localhost:8180/memo"], [0, "w", 250], [0, "o", "HTTPS で届きました: POST /memo"]]},
  "te-s7-2-1": {"label": "7.2節 curl -si --cacert ~/dev/ch08/certs/cert.pem https://localhost:8444/ | grep -i strict", "panes": ["ターミナル"], "steps": [[0, "$", "curl -si --cacert ~/dev/ch08/certs/cert.pem https://localhost:8444/ | grep -i strict"], [0, "w", 250], [0, "o", "Strict-Transport-Security: max-age=300"]]},
  "ex-ex1-1": {"label": "問題1 node file-hash.mjs samples/hash.mjs samples/hmac.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node file-hash.mjs samples/hash.mjs samples/hmac.mjs"], [0, "w", 250], [0, "o", "1c5e...（64文字）  samples/hash.mjs"], [0, "o", "9a0b...（64文字）  samples/hmac.mjs"], [0, "$", "shasum -a 256 samples/hash.mjs samples/hmac.mjs"], [0, "w", 250], [0, "n", "同じ値になることを確かめる"]]},
  "ex-ex2-1": {"label": "問題2 node hmac-v2.mjs make user_id=42", "panes": ["ターミナル"], "steps": [[0, "$", "node hmac-v2.mjs make user_id=42"], [0, "w", 250], [0, "o", "DUgAzqw5WgB7rAnr9m3Z72S4g6cNIQT-IDSR-p5KeNM"], [0, "$", "node hmac-v2.mjs check user_id=42 DUgAzqw5WgB7rAnr9m3Z72S4g6cNIQT-IDSR-p5KeNM"], [0, "w", 250], [0, "o", "本物"], [0, "$", "node hmac-v2.mjs check user_id=1 DUgAzqw5WgB7rAnr9m3Z72S4g6cNIQT-IDSR-p5KeNM"], [0, "w", 250], [0, "o", "偽物"], [0, "$", "node hmac-v2.mjs hello"], [0, "w", 250], [0, "o", "使い方: node hmac-v2.mjs make 値 / node hmac-v2.mjs check 値 HMAC"]]},
  "ex-ex3-1": {"label": "問題3 node sign-v2.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node sign-v2.mjs"], [0, "w", 250], [0, "o", "a の公開鍵で確かめる: true"], [0, "o", "b の公開鍵で確かめる: false"]]},
  "ex-ex6-1": {"label": "問題6 node crack-pin.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node crack-pin.mjs"], [0, "w", 250], [0, "o", "SHA-256: 暗証番号は ????（8.3 ミリ秒）"], [0, "o", "scrypt: 1回 45.2 ミリ秒 → 10000通りを試すと約 452 秒"]]},
  "ex-ex7-1": {"label": "問題7 cd exercises", "panes": ["ターミナル"], "steps": [[0, "$", "cd exercises"], [0, "w", 250], [0, "$", "node --test signed-value.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 12"], [0, "o", "ℹ fail 0"]]},
  "ex-ex8-1": {"label": "問題8 node secure-redirect-server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node secure-redirect-server.mjs"], [0, "w", 250], [0, "$", "curl -si 'http://localhost:8080/a?b=1' | grep -i location"], [0, "w", 250], [0, "n", "Location: https://localhost:8443/a?b=1"], [0, "$", "curl -si -H 'Host: evil.example' http://localhost:8080/ | grep -i location"], [0, "w", 250], [0, "n", "localhost のまま"], [0, "$", "curl -s -L --cacert ~/dev/ch08/certs/cert.pem -d 'memo=1' http://localhost:8080/echo"], [0, "w", 250], [0, "o", "HTTPS で届きました"], [0, "o", "メソッド: POST"], [0, "o", "パス: /echo"], [0, "o", "ボディ: memo=1"], [0, "$", "curl -si --cacert ~/dev/ch08/certs/cert.pem https://localhost:8443/ | grep -iE 'strict|set-cookie'"], [0, "w", 250], [0, "o", "Strict-Transport-Security: max-age=300"], [0, "o", "Set-Cookie: sid=...; Path=/; Secure; HttpOnly; SameSite=Lax"]]},
  "ex-ex10-1": {"label": "問題10 bash make-local-ca.sh ~/dev/ch08/ca-a 30", "panes": ["ターミナル"], "steps": [[0, "$", "bash make-local-ca.sh ~/dev/ch08/ca-a 30"], [0, "w", 250], [0, "$", "bash make-local-ca.sh ~/dev/ch08/ca-b 4"], [0, "w", 250], [0, "n", "4日で切れる証明書"], [0, "$", "node ca-https-server.mjs ~/dev/ch08/ca-a 8444 &"], [0, "w", 250], [0, "$", "node ca-https-server.mjs ~/dev/ch08/ca-b 9444 &"], [0, "w", 250], [0, "$", "node samples/https-server.mjs ~/dev/ch08/certs/cert.pem ~/dev/ch08/certs/key.pem 10444 &"], [0, "w", 250], [0, "n", "自己署名"], [0, "$", "node check-cert.mjs --warn-days 10 --ca ~/dev/ch08/ca-a/ca.pem --ca ~/dev/ch08/ca-b/ca.pem \\"], [0, "w", 250], [0, "o", "    localhost:8444 localhost:9444 localhost:10444 localhost:11444 ; echo \"終了ステータス: $?\""], [0, "$", "node check-cert.mjs --ca ~/dev/ch08/ca-a/ca.pem github.com example.com"], [0, "w", 250], [0, "n", "インターネットに接続して"], [0, "$", "kill %1 %2 %3"], [0, "w", 250]]},
  "so-ex1-1": {"label": "問題1 node solutions/file-hash.mjs samples/hash.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node solutions/file-hash.mjs samples/hash.mjs"], [0, "w", 250], [0, "o", "4c7da498731f9eb7c1d4ff9dc1791e2c43a5cbf503af640803c9995822a90a28  samples/hash.mjs"], [0, "$", "shasum -a 256 samples/hash.mjs"], [0, "w", 250], [0, "o", "4c7da498731f9eb7c1d4ff9dc1791e2c43a5cbf503af640803c9995822a90a28  samples/hash.mjs"]]},
  "so-ex4-1": {"label": "問題4 openssl x509 -in ~/dev/ch08/certs/cert.pem -noout -ext subjectAltName", "panes": ["ターミナル"], "steps": [[0, "$", "openssl x509 -in ~/dev/ch08/certs/cert.pem -noout -ext subjectAltName"], [0, "w", 250], [0, "o", "X509v3 Subject Alternative Name:"], [0, "o", "    DNS:localhost, IP Address:127.0.0.1, IP Address:0:0:0:0:0:0:0:1"]]},
  "so-ex6-1": {"label": "問題6 node solutions/crack-pin.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node solutions/crack-pin.mjs"], [0, "w", 250], [0, "o", "SHA-256: 暗証番号は 7351（14.5 ミリ秒）"], [0, "o", "scrypt: 1回 35.3 ミリ秒 → 10000通りを試すと約 353 秒"]]},
  "so-ex7-1": {"label": "問題7 cd exercises", "panes": ["ターミナル"], "steps": [[0, "$", "cd exercises"], [0, "w", 250], [0, "$", "MODULE=../solutions/signed-value.mjs node --test signed-value.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 12"], [0, "o", "ℹ fail 0"]]},
  "so-ex7-2": {"label": "問題7 node -e \"", "panes": ["ターミナル"], "steps": [[0, "$", "node -e \""], [0, "w", 250], [0, "o", "import('../solutions/signed-value.mjs').then(({ sign }) => {"], [0, "o", "  const signed = sign('user:42', 'test-secret-0123456789abcdef', { maxAgeSec: 60 });"], [0, "o", "  console.log(signed);"], [0, "o", "  console.log(Buffer.from(signed.split('.')[0], 'base64url').toString());"], [0, "o", "});\""], [0, "o", "eyJ2IjoidXNlcjo0MiIsImV4cCI6MTc5MzgwMzQ0NjMyMX0.PCDRaCIIEDVCUxyXMfH_9GKOJqhciP1ja97BijuQEcA"], [0, "o", "{\"v\":\"user:42\",\"exp\":1793803446321}"]]},
  "so-ex8-1": {"label": "問題8 curl -si 'http://localhost:8080/a?b=1' | grep -i location", "panes": ["ターミナル"], "steps": [[0, "$", "curl -si 'http://localhost:8080/a?b=1' | grep -i location"], [0, "w", 250], [0, "o", "Location: https://localhost:8443/a?b=1"], [0, "$", "curl -si -H 'Host: evil.example' http://localhost:8080/ | grep -i location"], [0, "w", 250], [0, "o", "Location: https://localhost:8443/"], [0, "$", "curl -si --cacert ~/dev/ch08/certs/cert.pem https://localhost:8443/ | grep -iE 'strict|set-cookie'"], [0, "w", 250], [0, "o", "Strict-Transport-Security: max-age=300"], [0, "o", "Set-Cookie: sid=a4F9Mzqv1xEgsUQKvypJ3A; Path=/; Secure; HttpOnly; SameSite=Lax"]]},
  "so-ex9-1": {"label": "問題9 bash solutions/make-local-ca.sh", "panes": ["ターミナル"], "steps": [[0, "$", "bash solutions/make-local-ca.sh"], [0, "w", 250], [0, "o", "作成しました（/Users/alice/dev/ch08/local-ca）:"], [0, "o", "  ca.pem          CA の証明書（信頼するときに使う。配ってよい）"], [0, "o", "  ca-key.pem      CA の秘密鍵（これがあれば何の証明書でも作れる。絶対に渡さない）"], [0, "o", "  server.pem      localhost の証明書（30 日）"], [0, "o", "  server-key.pem  localhost の秘密鍵"], [0, "o", ""], [0, "o", "server.pem: OK"]]},
  "so-ex9-2": {"label": "問題9 node solutions/ca-https-server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node solutions/ca-https-server.mjs"], [0, "w", 250], [0, "n", "ターミナル1"], [0, "$", "curl --cacert ~/dev/ch08/local-ca/ca.pem https://localhost:8444/"], [0, "w", 250], [0, "o", "HTTPS で届きました: GET /"], [0, "$", "node samples/cert-inspect.mjs localhost 8444 --ca ~/dev/ch08/local-ca/ca.pem"], [0, "w", 250], [0, "o", "..."], [0, "o", "検証の結果: OK（信頼できる証明書）"], [0, "o", "[0] 持ち主: localhost（nodejs-course）"], [0, "o", "    発行者: nodejs-course local CA（nodejs-course）"], [0, "o", "..."], [0, "o", "  [1] 持ち主: nodejs-course local CA（nodejs-course）"], [0, "o", "      発行者: nodejs-course local CA（nodejs-course）"]]},
  "so-ex10-1": {"label": "問題10 node solutions/check-cert.mjs --warn-days 10 --ca ~/dev/ch08/ca-a/ca.pem --ca ~/dev/ch08/ca-b/ca.pem \\", "panes": ["ターミナル"], "steps": [[0, "$", "node solutions/check-cert.mjs --warn-days 10 --ca ~/dev/ch08/ca-a/ca.pem --ca ~/dev/ch08/ca-b/ca.pem \\"], [0, "w", 250], [0, "o", "    localhost:8444 localhost:9444 localhost:10444 localhost:11444 ; echo \"終了ステータス: $?\""], [0, "o", "ERROR localhost:11444  接続できません（ECONNREFUSED）"], [0, "o", "OK    localhost:8444   残り 29 日（期限 2026-12-09）"], [0, "o", "WARN  localhost:9444   残り 3 日（期限 2026-11-13）"], [0, "o", "NG    localhost:10444  DEPTH_ZERO_SELF_SIGNED_CERT"], [0, "o", "終了ステータス: 3"]]},
  "so-ex10-2": {"label": "問題10 node solutions/check-cert.mjs --ca ~/dev/ch08/ca-a/ca.pem github.com example.com", "panes": ["ターミナル"], "steps": [[0, "$", "node solutions/check-cert.mjs --ca ~/dev/ch08/ca-a/ca.pem github.com example.com"], [0, "w", 250], [0, "o", "OK    github.com       残り 85 日（期限 2027-01-29）"], [0, "o", "OK    example.com      残り 72 日（期限 2027-01-15）"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "https", "term": "HTTPS", "en": "HTTP over TLS", "match": ["HTTPS"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "TLS で暗号化した接続の上で HTTP を話すこと。盗み見・書き換え・なりすましを防ぐ。"},
  {"id": "tls", "term": "TLS", "en": "Transport Layer Security", "match": ["TLS"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "TCP の上で、暗号化と相手の確認をする決まり。今は TLS 1.3 が中心。"},
  {"id": "hashfn", "term": "ハッシュ関数", "en": "hash function", "match": ["ハッシュ関数"], "ref": "#s2-1", "refLabel": "2.1節", "short": "どんな長さのデータからも、決まった長さの「指紋」を作る計算。元には戻せない。"},
  {"id": "sha256", "term": "SHA-256", "match": ["SHA-256"], "ref": "#s2-1", "refLabel": "2.1節", "short": "256 ビット（16進数で64桁）のハッシュを作る、今も安全な方式。"},
  {"id": "symmetric", "term": "共通鍵暗号", "en": "symmetric-key cryptography", "match": ["共通鍵暗号"], "ref": "#s2-2", "refLabel": "2.2節", "short": "暗号化と復号に同じ鍵を使う方式。速いので、データ本体の暗号化に使う（AES など）。"},
  {"id": "aead", "term": "AEAD", "en": "Authenticated Encryption with Associated Data", "match": ["AEAD"], "ref": "#s2-2", "refLabel": "2.2節", "short": "暗号化と同時に、書き換えられていないかも確かめられる方式。TLS 1.3 はこれだけを使う。"},
  {"id": "hmac", "term": "HMAC", "en": "Hash-based Message Authentication Code", "match": ["HMAC"], "ref": "#s2-3", "refLabel": "2.3節", "short": "秘密の鍵とメッセージから作る印。同じ鍵を知っている人だけが、正しい印を作れて、確かめられる。"},
  {"id": "base64url", "term": "base64url", "match": ["base64url"], "ref": "#s2-3", "refLabel": "2.3節", "short": "バイト列を、英数字と <code>-</code> <code>_</code> だけの文字列にする書き方。URL や Cookie にそのまま入れられる。"},
  {"id": "pubkeycrypto", "term": "公開鍵暗号", "en": "public-key cryptography", "match": ["公開鍵暗号"], "ref": "#s2-4", "refLabel": "2.4節", "short": "秘密鍵と公開鍵のペアを使う方式。秘密鍵で作った署名を、公開鍵でだれでも確かめられる。"},
  {"id": "signature", "term": "電子署名", "en": "digital signature", "match": ["電子署名"], "ref": "#s2-4", "refLabel": "2.4節", "short": "秘密鍵で作る、データに対する印。公開鍵で確かめると、だれが作ったか・書き換えられていないかが分かる。"},
  {"id": "pem", "term": "PEM", "en": "Privacy-Enhanced Mail format", "match": ["PEM"], "ref": "#s2-4", "refLabel": "2.4節", "short": "鍵や証明書を、<code>-----BEGIN …-----</code> で始まる文字で保存する形。"},
  {"id": "dh", "term": "鍵交換", "en": "key exchange", "match": ["鍵交換"], "ref": "#s2-5", "refLabel": "2.5節", "short": "公開の場でやり取りしても、2人だけが同じ秘密の値を得られる仕組み（Diffie-Hellman、ECDH）。"},
  {"id": "cert", "term": "証明書", "en": "certificate", "match": ["証明書"], "mark": false, "ref": "#s3-1", "refLabel": "3.1節", "short": "「この公開鍵は、このドメインのもの」という文書に、認証局が署名したもの。"},
  {"id": "ca", "term": "認証局", "en": "certificate authority", "match": ["認証局"], "ref": "#s3-1", "refLabel": "3.1節", "short": "証明書に署名する、信頼された組織（CA）。ブラウザや OS が、ルート認証局を最初から信頼している。"},
  {"id": "tofu", "term": "TOFU", "en": "Trust On First Use", "match": ["TOFU"], "ref": "#s3-1", "refLabel": "3.1節", "short": "最初に接続したときの鍵を信じて覚え、次から同じかを確かめるやり方（SSH）。"},
  {"id": "san", "term": "SAN", "en": "Subject Alternative Name", "match": ["SAN"], "ref": "#s3-1", "refLabel": "3.1節", "short": "証明書に書かれた「使える名前」の一覧。ブラウザはこれだけを見る。"},
  {"id": "chain", "term": "証明書のチェーン", "en": "certificate chain", "match": ["チェーン"], "ref": "#s3-2", "refLabel": "3.2節", "short": "サーバの証明書 → 中間認証局 → ルート認証局、と署名でつながった並び。"},
  {"id": "letsencrypt", "term": "Let's Encrypt", "match": ["Let's Encrypt"], "ref": "#s3-4", "refLabel": "3.4節", "short": "自動で証明書を出す、無料の認証局。"},
  {"id": "handshake", "term": "ハンドシェイク", "en": "handshake", "match": ["ハンドシェイク"], "ref": "#s4", "refLabel": "4節", "short": "データを送る前の準備のやり取り。TLS 1.3 では1往復。"},
  {"id": "sni", "term": "SNI", "en": "Server Name Indication", "match": ["SNI"], "ref": "#s4", "refLabel": "4節", "short": "接続したいホスト名を、ハンドシェイクの最初に伝えるもの。暗号化されていない。"},
  {"id": "alpn", "term": "ALPN", "en": "Application-Layer Protocol Negotiation", "match": ["ALPN"], "ref": "#s4", "refLabel": "4節", "short": "ハンドシェイクの中で、使う HTTP の版（h2・http/1.1）を決める仕組み。"},
  {"id": "fs", "term": "前方秘匿性", "en": "forward secrecy", "match": ["前方秘匿性"], "ref": "#s4", "refLabel": "4節", "short": "接続ごとに使い捨ての鍵で鍵交換するので、後で秘密鍵が盗まれても、過去の通信は読めないこと。"},
  {"id": "selfsigned", "term": "自己署名証明書", "en": "self-signed certificate", "match": ["自己署名"], "ref": "#s5-1", "refLabel": "5.1節", "short": "認証局ではなく、自分の秘密鍵で署名した証明書。ブラウザは信頼しない。"},
  {"id": "mkcert", "term": "mkcert", "match": ["mkcert"], "ref": "#s5-3", "refLabel": "5.3節", "short": "自分の Mac だけで信頼される認証局を作り、開発用の証明書を出す道具。"},
  {"id": "hsts", "term": "HSTS", "en": "HTTP Strict Transport Security", "match": ["HSTS"], "ref": "#s7-2", "refLabel": "7.2節", "short": "「これから決めた期間は、このサイトに HTTPS でしか接続しないで」とブラウザに覚えさせるヘッダ。"},
  {"id": "mixed", "term": "混在コンテンツ", "en": "mixed content", "match": ["混在コンテンツ"], "ref": "#s7-3", "refLabel": "7.3節", "short": "HTTPS のページの中で、HTTP で読み込む画像やスクリプト。ブラウザが止めたり警告したりする。"}
];

Course.init({ key: 'ch08', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
// ページで動かすための、Buffer と node:crypto の一部の写し（第52章の jwt.ts・第54章の pkce.ts などが使うものだけ）。
// 「▶ 動かす」の prelude に入れる（hand/<key>/conf.json の embed で "../../shared/crypto-lite.js"）。
// SHA-256・HMAC は FIPS 180-4・RFC 2104 のとおりに書いたもの。出力は Node.js と同じことを確かめた
const __K256 = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
function __sha256(bytes) {
  const len = bytes.length, total = Math.ceil((len + 9) / 64) * 64;
  const m = new Uint8Array(total); m.set(bytes); m[len] = 0x80;
  const dv = new DataView(m.buffer); dv.setUint32(total - 4, len * 8); dv.setUint32(total - 8, Math.floor(len / 0x20000000));
  const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const W = new Uint32Array(64), r = (x, n) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < total; o += 64) {
    for (let i = 0; i < 16; i++) W[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = r(W[i - 15], 7) ^ r(W[i - 15], 18) ^ (W[i - 15] >>> 3), s1 = r(W[i - 2], 17) ^ r(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + __K256[i] + W[i]) >>> 0;
      const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    [a, b, c, d, e, f, g, h].forEach((v, i) => { H[i] = (H[i] + v) >>> 0; });
  }
  const out = new Uint8Array(32); const od = new DataView(out.buffer); H.forEach((v, i) => od.setUint32(i * 4, v)); return out;
}
class Buffer extends Uint8Array {
  static from(data, enc = 'utf8') {
    if (typeof data !== 'string') return new Buffer(data);
    if (enc === 'base64url' || enc === 'base64') {
      const bin = atob(data.replace(/-/g, '+').replace(/_/g, '/').replace(/[^A-Za-z0-9+/]/g, '').padEnd(Math.ceil(data.length / 4) * 4, '='));
      return new Buffer([...bin].map((ch) => ch.charCodeAt(0)));
    }
    return new Buffer(new TextEncoder().encode(data));
  }
  toString(enc = 'utf8') {
    if (enc === 'base64url' || enc === 'base64') {
      const b = btoa(String.fromCharCode(...this));
      return enc === 'base64' ? b : b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }
    if (enc === 'hex') return [...this].map((x) => x.toString(16).padStart(2, '0')).join('');
    return new TextDecoder().decode(this);
  }
}
function createHmac(alg, key) {
  if (alg !== 'sha256') throw new Error('このページの写しは sha256 だけです');
  let k = typeof key === 'string' ? Buffer.from(key) : key;
  if (k.length > 64) k = __sha256(k);
  const pad = (x) => { const p = new Uint8Array(64).fill(x); k.forEach((v, i) => { p[i] ^= v; }); return p; };
  const parts = [];
  return {
    update(d) { parts.push(typeof d === 'string' ? Buffer.from(d) : d); return this; },
    digest(enc) {
      const msg = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { msg.set(p, o); o += p.length; }
      const inner = __sha256(new Uint8Array([...pad(0x36), ...msg]));
      const out = new Buffer(__sha256(new Uint8Array([...pad(0x5c), ...inner])));
      return enc ? out.toString(enc) : out;
    },
  };
}
function timingSafeEqual(a, b) {
  if (a.length !== b.length) throw new RangeError('Input buffers must have the same byte length');
  let d = 0; for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i]; return d === 0;
}
function createHash(alg) {
  if (alg !== 'sha256') throw new Error('このページの写しは sha256 だけです');
  const parts = [];
  return {
    update(d) { parts.push(typeof d === 'string' ? Buffer.from(d) : d); return this; },
    digest(enc) {
      const msg = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { msg.set(p, o); o += p.length; }
      const out = new Buffer(__sha256(msg));
      return enc ? out.toString(enc) : out;
    },
  };
}
// 乱数は、ブラウザの crypto.getRandomValues（Node.js の randomBytes と同じく、暗号に使える乱数）
const randomBytes = (n) => new Buffer(crypto.getRandomValues(new Uint8Array(n)));
const randomUUID = () => crypto.randomUUID();

/* 2.1節 ハッシュ */
(() => {
  const root = $('#hash-lab');
  if (!root) return;
  const h = (s) => createHash('sha256').update(s).digest('hex');
  function draw() {
    const a = h($('#hash-a', root).value), b = h($('#hash-b', root).value);
    const mark = (x, y) => [...x].map((c, i) => (c === y[i] ? c : `<span class="df">${c}</span>`)).join('');
    let bits = 0; for (let i = 0; i < 64; i++) { let v = parseInt(a[i], 16) ^ parseInt(b[i], 16); while (v) { bits += v & 1; v >>= 1; } }
    $('#hash-out', root).innerHTML = `${esc($('#hash-a', root).value)} →\n${mark(a, b)}\n${esc($('#hash-b', root).value)} →\n${mark(b, a)}`;
    $('#hash-v', root).innerHTML = a === b ? '<b>同じ値</b>入力が同じなら、いつ・どこで計算しても同じ値です。' : `<b>256 ビットのうち ${bits} ビットが違う</b>16進数の 64 桁のうち ${[...a].filter((c, i) => c !== b[i]).length} 桁が違います。似た入力から、似たハッシュは出ません。`;
  }
  for (const i of $$('input', root)) i.addEventListener('input', draw);
  draw();
})();

/* 2.3節 HMAC 付きの Cookie */
(() => {
  const root = $('#hmac-lab');
  if (!root) return;
  const SECRET = 'dev-only-secret-change-me';
  const mac = (text, key = SECRET) => createHmac('sha256', key).update(text).digest('base64url');
  const val = $('#hmac-val', root), tag = $('#hmac-tag', root);
  function send() {
    const v = val.value, t = tag.value, right = mac(v);
    $('#hmac-v', root).innerHTML = right === t
      ? `<b>本物（${esc(v)} として受け付ける）</b>サーバが同じ鍵で計算し直した HMAC と一致しました。`
      : `<b class="bad">偽物（受け付けない）</b>サーバが計算し直した HMAC は <code>${right}</code> で、届いたものと違います。鍵を知らなければ、<code>${esc(v)}</code> に合う HMAC は作れません。`;
  }
  const P = {
    reset: () => { val.value = 'user_id=42'; tag.value = mac('user_id=42'); },
    one: () => { val.value = 'user_id=1'; },
    guess: () => { tag.value = mac(val.value, 'secret'); },
    leak: () => { val.value = 'user_id=1'; tag.value = mac('user_id=1'); },
  };
  for (const b of $$('[data-hm]', root)) b.addEventListener('click', () => { P[b.dataset.hm](); send(); if (b.dataset.hm === 'leak') $('#hmac-v', root).innerHTML += '<br>鍵（Flask の <code>SECRET_KEY</code> に当たるもの）が漏れると、だれでも正しい HMAC を作れて、好きなユーザーになりすませます。'; });
  $('#hmac-send', root).addEventListener('click', send);
  P.reset(); send();
})();

/* 2.5節 鍵交換を小さな数で */
(() => {
  const root = $('#dh-lab');
  if (!root) return;
  const p = 23, g = 5;
  const pw = (b, e) => { let r = 1; for (let i = 0; i < e; i++) r = (r * b) % p; return r; };
  function draw() {
    const a = Math.max(1, Math.min(21, +$('#dh-a', root).value || 1)), b = Math.max(1, Math.min(21, +$('#dh-b', root).value || 1));
    const A = pw(g, a), B = pw(g, b);
    $('#dh-out', root).innerHTML = `
      <div class="dh-col c"><div class="lab-h">クライアント</div>秘密 a = <b>${a}</b><br>送る A = 5<sup>${a}</sup> mod 23 = <b>${A}</b><br>受け取った B から: B<sup>a</sup> mod 23 = ${B}<sup>${a}</sup> mod 23 = <b class="key">${pw(B, a)}</b></div>
      <div class="dh-col m"><div class="lab-h">途中で見ている人</div>p = 23、g = 5<br>A = <b>${A}</b>、B = <b>${B}</b><br><span class="fig-note">a も b も送られていないので、共通の値は分からない（小さな数なら総当たりで探せるので、本物は桁を大きくする）</span></div>
      <div class="dh-col s"><div class="lab-h">サーバ</div>秘密 b = <b>${b}</b><br>送る B = 5<sup>${b}</sup> mod 23 = <b>${B}</b><br>受け取った A から: A<sup>b</sup> mod 23 = ${A}<sup>${b}</sup> mod 23 = <b class="key">${pw(A, b)}</b></div>`;
  }
  for (const i of $$('input', root)) i.addEventListener('input', draw);
  draw();
})();

/* 3.3節 ブラウザが証明書を確かめる */
(() => {
  const root = $('#cert-lab');
  if (!root) return;
  const TODAY = '2026-11-07';
  const match = (host, pat) => {
    host = host.toLowerCase(); pat = pat.toLowerCase();
    if (!pat.startsWith('*.')) return host === pat;
    const rest = pat.slice(2);
    const i = host.indexOf('.');
    return i > 0 && host.slice(i + 1) === rest;
  };
  const S = {
    ok: ['www.example.com', '*.example.com, example.com', '2026-10-01', '2026-12-30', true, false],
    apex: ['a.b.example.com', '*.example.com, example.com', '2026-10-01', '2026-12-30', true, false],
    self: ['localhost', 'localhost', '2026-11-01', '2027-11-01', false, false],
    old: ['www.example.com', '*.example.com, example.com', '2026-07-01', '2026-09-29', true, false],
    ip: ['127.0.0.1', 'localhost', '2026-11-01', '2027-11-01', true, false],
  };
  function draw() {
    const host = $('#ct-host', root).value.trim(), sans = $('#ct-san', root).value.split(',').map((s) => s.trim()).filter(Boolean);
    const from = $('#ct-from', root).value, to = $('#ct-to', root).value;
    const checks = [
      [$('#ct-chain', root).checked, '信頼しているルートまで、署名がつながる', 'NET::ERR_CERT_AUTHORITY_INVALID', '自分で署名した証明書（自己署名）や、知らない認証局の証明書です。'],
      [sans.some((p) => match(host, p)), `SAN に「${esc(host)}」がある（${sans.map(esc).join('、') || 'なし'}）`, 'NET::ERR_CERT_COMMON_NAME_INVALID', '証明書は別の名前のためのものです。'],
      [from <= TODAY && TODAY <= to, `今日（${TODAY}）が有効期間の中`, 'NET::ERR_CERT_DATE_INVALID', '期限切れか、まだ始まっていない証明書です（Mac の時計がずれていても起きます）。'],
      [!$('#ct-rev', root).checked, '失効していない', 'NET::ERR_CERT_REVOKED', '秘密鍵が漏れたなどの理由で、認証局が取り消した証明書です。'],
    ];
    let failed = null;
    $('#ct-steps', root).innerHTML = checks.map(([ok, label], i) => {
      if (failed !== null) return `<li class="warn">（${label}）… 確かめない</li>`;
      if (!ok) failed = i;
      return `<li class="${ok ? '' : 'ng'}">${ok ? '✓' : '✕'} ${label}</li>`;
    }).join('');
    $('#ct-v', root).innerHTML = failed === null ? '<b>鍵のマーク: 接続は保護されています</b>4つとも通りました。' : `<b class="bad">${checks[failed][2]}</b>「この接続ではプライバシーが保護されません」の画面になります。${checks[failed][3]}`;
  }
  for (const i of $$('input', root)) { i.addEventListener('input', draw); i.addEventListener('change', draw); }
  for (const b of $$('[data-ct]', root)) b.addEventListener('click', () => {
    const [h, s, f, t, c, r] = S[b.dataset.ct];
    $('#ct-host', root).value = h; $('#ct-san', root).value = s; $('#ct-from', root).value = f; $('#ct-to', root).value = t; $('#ct-chain', root).checked = c; $('#ct-rev', root).checked = r;
    draw();
  });
  draw();
})();
})();
