/* 第5章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、この章の図と部品。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, wait, esc, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
// 1行 = [ペイン番号, 種類, 文字]。種類は course.js の setupSim の説明を参照
const T1 = 'ターミナル1', T2 = 'ターミナル2';
const SIMS = {
  myaddr: { label: '2.1 自分のアドレスを2つ調べる', panes: ['ターミナル'], steps: [
    [0, '$', 'ipconfig getifaddr en0'], [0, 'o', '192.168.1.23'], [0, 'n', '家の中のアドレス（プライベート）'],
    [0, '$', 'curl -s https://api.ipify.org'], [0, 'w', 700], [0, 'o', '203.0.113.77'], [0, 'n', 'インターネット側から見たアドレス。2つは違う'] ] },
  'first-server': { label: '3.2 first-server.mjs を動かす', panes: [T1 + '（サーバ）', T2], steps: [
    [0, '$', 'node first-server.mjs'], [0, 'o', '7001番で待ち受けています'],
    [1, '$', 'nc 127.0.0.1 7001'], [0, 'o', '接続されました'], [0, 'n', 'ターミナル2で nc を実行したときに出る'],
    [1, 'o', 'こんにちは'], [1, 'p'], [1, 'n', 'サーバが socket.end() したので、nc も終わる'] ] },
  lsof: { label: '3.4 待ち受けているポートを調べる', panes: [T1 + '（サーバは起動したまま）', T2], steps: [
    [0, '$', 'node first-server.mjs'], [0, 'o', '7001番で待ち受けています'],
    [1, '$', 'lsof -nP -iTCP -sTCP:LISTEN'], [1, 'w', 400],
    [1, 'o', 'COMMAND   PID  USER   FD   TYPE  DEVICE SIZE/OFF NODE NAME'],
    [1, 'h', 'node    12345 alice   21u  IPv4  0x...      0t0  TCP 127.0.0.1:7001 (LISTEN)'],
    [1, 'n', 'PID は 12345、NAME は 127.0.0.1:7001'] ] },
  eaddrinuse: { label: '3.4 同じポートで2つ目を起動する', panes: [T1 + '（1つ目）', T2 + '（2つ目）'], steps: [
    [0, '$', 'node first-server.mjs'], [0, 'o', '7001番で待ち受けています'],
    [1, '$', 'node first-server.mjs'], [1, 'w', 300], [1, 'e', 'Error: listen EADDRINUSE: address already in use 127.0.0.1:7001'],
    [1, 'n', '7001番は1つ目が使っている'] ] },
  kill: { label: '3.4 止め忘れたサーバを PID で終了する', panes: ['ターミナル'], steps: [
    [0, '$', 'lsof -nP -iTCP:7001 -sTCP:LISTEN'], [0, 'n', 'PID を調べる'],
    [0, 'o', 'COMMAND   PID  USER   FD   TYPE  DEVICE SIZE/OFF NODE NAME'],
    [0, 'h', 'node    12345 alice   21u  IPv4  0x...      0t0  TCP 127.0.0.1:7001 (LISTEN)'],
    [0, '$', 'ps -p 12345'], [0, 'n', 'その PID のプログラムが何か確かめる（-p は PID を指定）'],
    [0, 'o', '  PID TTY           TIME CMD'], [0, 'h', '12345 ttys003    0:00.08 node first-server.mjs'],
    [0, '$', 'kill 12345'], [0, 'n', '自分が起動した node だと確かめてから、終了してもらう'] ] },
  'client-basic': { label: '4.2 first-client.mjs を動かす', panes: [T1 + '（first-server.mjs）', T2 + '（first-client.mjs）'], steps: [
    [0, '$', 'node first-server.mjs'], [0, 'o', '7001番で待ち受けています'],
    [1, '$', 'node first-client.mjs 7001'], [1, 'o', '接続できました'], [0, 'o', '接続されました: 127.0.0.1:52360'],
    [1, 'o', '受信: こんにちは'], [1, 'o', ''], [1, 'o', '相手が接続を終えました'],
    [1, '$', 'node first-client.mjs 7002'], [1, 'w', 200], [1, 'e', 'エラー: ECONNREFUSED'], [1, 'n', '7002番ではだれも待ち受けていない'] ] },
  echo7000: { label: '4.3 届いたバイト数を見る', panes: [T1 + '（~/dev/ch05 で）', T2], steps: [
    [0, '$', 'node samples/tcp-echo-server.mjs'], [0, 'o', '127.0.0.1:7000 で待ち受けています（Ctrl + C で終了）'],
    [1, '$', 'nc 127.0.0.1 7000'], [0, 'o', '[接続] 127.0.0.1:52370'], [1, 'o', 'こんにちは。文字を送ると大文字にして返します'],
    [1, 'i', 'hello tcp'], [1, 'n', '入力して Return'],
    [0, 'h', '[受信] 127.0.0.1:52370 10 バイト: "hello tcp\\n"'], [1, 'o', 'HELLO TCP'] ] },
  'stream-demo': { label: '4.3 write の回数と data の回数', panes: ['ターミナル'], steps: [
    [0, '$', 'node samples/tcp-stream-demo.mjs'],
    [0, 'o', '(1) "hello\\n" "world\\n" "bye\\n" を3回に分けて write'], [0, 'w', 400],
    [0, 'h', '  受信 1 回目: "hello\\nworld\\nbye\\n"'], [0, 'o', "  → 'data' は合計 1 回、16 バイト"],
    [0, 'n', '3回に分けて送ったのに、1回にまとまって届いた'],
    [0, 'o', '(2) 1MB のデータを1回で write'], [0, 'w', 600],
    [0, 'h', "  → 'data' は合計 17 回、1048576 バイト"], [0, 'n', '1回で送ったのに、何回にも分かれて届いた（回数は環境で変わる）'] ] },
  repl: { label: '4.3 REPL で split と pop を試す', panes: ['ターミナル'], steps: [
    [0, '$', 'node'],
    [0, '>', "let buffer = 'apple\\nban'          // 1回目の 'data' で届いた文字"],
    [0, '>', "let lines = buffer.split('\\n')     // 改行で分ける"],
    [0, '>', 'lines'], [0, 'o', "[ 'apple', 'ban' ]"],
    [0, '>', 'buffer = lines.pop()               // 最後の1つを取り出して、buffer に残す'], [0, 'h', "'ban'"],
    [0, '>', 'lines                              // 残ったものが「改行まで届いた行」'], [0, 'o', "[ 'apple' ]"],
    [0, '>', "buffer += 'ana\\n'                  // 2回目の 'data' で届いた文字を足す"], [0, 'o', "'banana\\n'"],
    [0, '>', "lines = buffer.split('\\n')"], [0, 'o', "[ 'banana', '' ]"],
    [0, '>', 'buffer = lines.pop()'], [0, 'h', "''"],
    [0, '>', 'lines'], [0, 'o', "[ 'banana' ]"], [0, '>', '.exit'] ] },
  'decoder-demo': { label: '4.4 decoder-demo.mjs', panes: ['ターミナル'], steps: [
    [0, '$', 'node samples/decoder-demo.mjs'], [0, 'o', '「こんにちは」は 15 バイト'],
    [0, 'o', '(1) 1つずつ toString() すると:'], [0, 'e', '  こ\uFFFD / \uFFFD\uFFFDにちは'],
    [0, 'o', '(2) StringDecoder を通すと:'], [0, 'h', '  こ / んにちは'] ] },
  'udp-demo': { label: '4.5 udp-demo.mjs', panes: ['ターミナル'], steps: [
    [0, '$', 'node samples/udp-demo.mjs'], [0, 'o', '受信: "hello"（127.0.0.1:61234 から）'],
    [0, 'o', '受信: "world"（127.0.0.1:61234 から）'], [0, 'o', '受信: "bye"（127.0.0.1:61234 から）'],
    [0, 'n', '3回の send が、3つのメッセージのまま届く'] ] },
  'dig-short': { label: '5.2 dig +short', panes: ['ターミナル'], steps: [
    [0, '$', 'dig +short example.com'], [0, 'o', '93.184.215.14'],
    [0, '$', 'dig +short www.github.com'], [0, 'o', 'github.com.'], [0, 'n', 'CNAME（別名）'],
    [0, 'o', '20.27.177.113'], [0, 'n', 'その A レコード'] ] },
  lookup1: { label: '5.4 lookup.mjs', panes: ['ターミナル'], steps: [
    [0, '$', 'node lookup.mjs example.com'], [0, 'o', "{ address: '93.184.215.14', family: 4 }"],
    [0, '$', 'node lookup.mjs localhost'], [0, 'o', "{ address: '127.0.0.1', family: 4 }"] ] },
  ping: { label: '6 ping と traceroute（出力例）', panes: ['ターミナル'], steps: [
    [0, '$', 'ping -c 3 example.com'], [0, 'o', 'PING example.com (93.184.215.14): 56 data bytes'],
    [0, 'w', 400], [0, 'o', '64 bytes from 93.184.215.14: icmp_seq=0 ttl=52 time=110.3 ms'],
    [0, 'w', 700], [0, 'o', '64 bytes from 93.184.215.14: icmp_seq=1 ttl=52 time=109.8 ms'],
    [0, 'w', 700], [0, 'o', '64 bytes from 93.184.215.14: icmp_seq=2 ttl=52 time=111.0 ms'],
    [0, 'n', 'time= が往復時間（RTT）'],
    [0, '$', 'traceroute example.com'], [0, 'o', 'traceroute to example.com (93.184.215.14), 64 hops max, 40 byte packets'],
    [0, 'w', 300], [0, 'o', ' 1  192.168.1.1  2.104 ms  1.872 ms  1.903 ms'], [0, 'n', '家のルーター'],
    [0, 'w', 400], [0, 'o', ' 2  * * *'], [0, 'n', '返事をしないルーター。珍しくない'],
    [0, 'w', 400], [0, 'o', ' 3  198.51.100.1  9.411 ms  8.902 ms  9.118 ms'],
    [0, 'w', 400], [0, 'o', ' 4  93.184.215.14  110.215 ms  109.733 ms  110.901 ms'] ] },
  'ex1-lsof': { label: '問題1 の出力例', panes: ['ターミナル'], steps: [
    [0, '$', 'lsof -nP -iTCP -sTCP:LISTEN'],
    [0, 'o', 'COMMAND     PID  USER   FD   TYPE  DEVICE SIZE/OFF NODE NAME'],
    [0, 'h', 'ControlCe   612 alice   10u  IPv4  ...         0t0  TCP *:7000 (LISTEN)'],
    [0, 'o', 'ControlCe   612 alice   11u  IPv4  ...         0t0  TCP *:5000 (LISTEN)'],
    [0, '$', 'ps -p 612'], [0, 'o', '  PID TTY           TIME CMD'],
    [0, 'h', '  612 ??         0:12.34 /System/Library/CoreServices/ControlCenter.app/Contents/MacOS/ControlCenter'] ] },
  ex2: { label: '問題2 完成したときの様子', panes: [T1 + '（hello-server.mjs）', T2], steps: [
    [0, '$', 'node hello-server.mjs'], [0, 'o', '7010番で待ち受けています'],
    [1, '$', 'nc 127.0.0.1 7010'], [0, 'o', '1 人目: 127.0.0.1:33942'], [1, 'o', 'あなたは 127.0.0.1:33942 です（1 人目）'],
    [1, '$', 'nc 127.0.0.1 7010'], [0, 'o', '2 人目: 127.0.0.1:33948'], [1, 'o', 'あなたは 127.0.0.1:33948 です（2 人目）'],
    [1, '$', 'nc 127.0.0.1 7010'], [0, 'o', '3 人目: 127.0.0.1:33957'], [1, 'o', 'あなたは 127.0.0.1:33957 です（3 人目）'],
    [1, 'n', 'ポート番号は毎回違う'] ] },
  ex3: { label: '問題3 の 4', panes: ['ターミナル'], steps: [
    [0, '$', 'lsof -nP -iTCP:7010 -sTCP:LISTEN'],
    [0, 'o', 'COMMAND   PID  USER   FD   TYPE  DEVICE SIZE/OFF NODE NAME'],
    [0, 'h', 'node    12345 alice   21u  IPv4  0x...      0t0  TCP 127.0.0.1:7010 (LISTEN)'],
    [0, '$', 'ps -p 12345'], [0, 'o', '  PID TTY           TIME CMD'], [0, 'h', '12345 ttys003    0:00.08 node hello-server.mjs'],
    [0, '$', 'kill 12345'] ] },
  'ex4-cache': { label: '問題4 の 1（出力例。ANSWER SECTION と Query time だけを抜き出した）', panes: ['ターミナル'], steps: [
    [0, '$', 'dig example.com'], [0, 'w', 900], [0, 'o', 'example.com.   3600  IN  A  93.184.215.14'], [0, 'h', ';; Query time: 48 msec'],
    [0, 'n', '1回目: 権威サーバまで調べに行った'],
    [0, '$', 'dig example.com'], [0, 'w', 100], [0, 'o', 'example.com.   3597  IN  A  93.184.215.14'], [0, 'h', ';; Query time: 3 msec'],
    [0, 'n', '2回目: キャッシュから。TTL も 3 秒減った'] ] },
  ex5: { label: '問題5 の確かめ方', panes: [T1 + '（echo-server.mjs）', T2], steps: [
    [0, '$', 'node echo-server.mjs'], [0, 'o', '7020番で待ち受けています'],
    [1, '$', 'nc 127.0.0.1 7020'], [0, 'o', '[接続]'],
    [1, 'i', 'hello'], [1, 'n', '入力'], [0, 'o', '[受信] 6 バイト'], [1, 'o', 'hello'], [1, 'n', '返ってくる'],
    [1, 'i', 'bye'], [1, 'n', '入力'], [0, 'o', '[受信] 4 バイト'], [1, 'o', 'さようなら'], [1, 'p'], [0, 'o', '[切断]'] ] },
  'ex5-printf': { label: '2行を一度に送ると', panes: [T1 + '（echo-server.mjs）', T2], steps: [
    [0, '$', 'node echo-server.mjs'], [0, 'o', '7020番で待ち受けています'],
    [1, '$', "printf 'hello\\nbye\\n' | nc 127.0.0.1 7020"], [0, 'o', '[接続]'], [0, 'h', '[受信] 10 バイト'],
    [1, 'o', 'hello'], [1, 'o', 'bye'], [1, 'n', "'hello\\nbye\\n' は 'bye' と一致しないので、切断されない"] ] },
  ex6: { label: '問題6 の確かめ方（echo-server.mjs を起動しておく）', panes: ['ターミナル'], steps: [
    [0, '$', 'node ask.mjs 7020 hello'], [0, 'o', '返事: hello'],
    [0, '$', 'node ask.mjs 7021 hello'], [0, 'e', '7021番でサーバが起動していません'] ] },
  ex7: { label: '問題7（echo-server.mjs を起動したまま）', panes: ['ターミナル'], steps: [
    [0, '$', 'node check-port.mjs 7020'], [0, 'o', '127.0.0.1:7020 open（待ち受けている）'],
    [0, '$', 'node check-port.mjs 7021'], [0, 'w', 100], [0, 'e', '127.0.0.1:7021 closed（拒否された）'], [0, 'n', 'すぐに出る'],
    [0, '$', 'node check-port.mjs 80 192.0.2.1'], [0, 'w', 2000], [0, 'e', '192.0.2.1:80 timeout（2秒待っても返事が無い）'], [0, 'n', '2秒後に出る'] ] },
  'ex8-naive': { label: '問題8 の 1: naive-line-server.mjs（表示例）', panes: [T1 + '（~/dev/ch05 で）', T2], steps: [
    [0, '$', 'node exercises/naive-line-server.mjs'], [0, 'o', '127.0.0.1:7100 で待ち受けています'],
    [1, '$', 'node exercises/ex-sender.mjs'],
    [0, 'o', '1: apple'], [0, 'e', 'ban'], [0, 'n', "1回の 'data' に2行入っていた"],
    [0, 'w', 200], [0, 'e', '2: ana'], [0, 'n', "1行が2回の 'data' に分かれた"],
    [0, 'w', 200], [0, 'e', '3: こ\uFFFD'], [0, 'w', 200], [0, 'e', '4: \uFFFD\uFFFDにちは'], [0, 'e', '最後のメッセージ'] ] },
  'ex8-line': { label: '問題8 の 3: line-server.mjs', panes: [T1 + '（line-server.mjs）', T2 + '（ex-sender.mjs）'], steps: [
    [0, '$', 'node line-server.mjs'], [0, 'o', '7100番で待ち受けています'],
    [1, '$', 'node exercises/ex-sender.mjs'],
    [0, 'o', '1: apple'], [1, 'o', 'サーバから: 受け取りました: apple'], [0, 'w', 200],
    [0, 'o', '2: banana'], [1, 'o', 'サーバから: 受け取りました: banana'], [0, 'w', 400],
    [0, 'e', '3: こ\uFFFD\uFFFD\uFFFDにちは'], [0, 'n', 'この段階では正しい（問題10で直す）'], [1, 'o', 'サーバから: 受け取りました: こ\uFFFD\uFFFD\uFFFDにちは'],
    [0, 'o', '4: 最後のメッセージ'], [1, 'o', 'サーバから: 受け取りました: 最後のメッセージ'] ] },
  ex9: { label: '問題9 の確かめ方', panes: ['ターミナル'], steps: [
    [0, '$', 'node dns-check.mjs localhost'], [0, 'o', 'lookup:   127.0.0.1'], [0, 'e', 'resolve4: 失敗 ENOTFOUND'], [0, 'e', 'resolve6: 失敗 ENOTFOUND'],
    [0, 'h', '→ OS は知っているが DNS には無い名前（/etc/hosts に書かれているかもしれない）'],
    [0, '$', 'node dns-check.mjs example.com'], [0, 'o', 'lookup:   93.184.215.14'], [0, 'o', 'resolve4: 93.184.215.14'],
    [0, 'o', 'resolve6: 2606:2800:21f:cb07:6820:80da:af6b:8b2c'], [0, 'h', '→ DNS に登録されている名前'],
    [0, '$', 'node dns-check.mjs no-such-name.invalid'], [0, 'e', 'lookup:   失敗 ENOTFOUND'], [0, 'e', 'resolve4: 失敗 ENOTFOUND'],
    [0, 'e', 'resolve6: 失敗 ENOTFOUND'], [0, 'h', '→ どこにも見つからない名前'] ] },
  ex10: { label: '問題10（表示例）', panes: [T1 + '（line-server-v2.mjs）', T2], steps: [
    [0, '$', 'node line-server-v2.mjs'], [0, 'o', '7100番で待ち受けています'],
    [1, '$', 'node exercises/ex-sender.mjs & node exercises/ex-sender.mjs'],
    [0, 'o', '[接続1] 1: apple'], [0, 'o', '[接続2] 1: apple'], [0, 'w', 200],
    [0, 'o', '[接続1] 2: banana'], [0, 'o', '[接続2] 2: banana'], [0, 'w', 400],
    [0, 'h', '[接続1] 3: こんにちは'], [0, 'o', '[接続1] 4: 最後のメッセージ'],
    [0, 'h', '[接続2] 3: こんにちは'], [0, 'o', '[接続2] 4: 最後のメッセージ'],
    [1, '$', "printf 'no newline' | nc 127.0.0.1 7100"], [1, 'o', '受け取りました: no newline'],
    [0, 'h', '[接続3] 1: no newline'], [0, 'n', "改行が無くても 'end' で取り出せた"] ] },
  ex12: { label: '問題12', panes: ['ターミナル'], steps: [
    [0, '$', 'lsof -nP -iTCP:7999'], [0, 'n', '何も出ない = だれも待ち受けていない'],
    [0, '$', 'node udp-vs-tcp.mjs'],
    [0, 'o', 'UDP: エラーなしで送り終わった → 届いたかどうかは分からない'],
    [0, 'e', 'TCP: エラー ECONNREFUSED → 相手の OS が「だれもいない」と拒否した'] ] },
  'show-network': { label: 'show-network.sh（出力例）', panes: ['ターミナル'], steps: [
    [0, '$', 'bash show-network.sh'], [0, 'o', ''], [0, 'o', '== Wi-Fi（en0）の IP アドレス =='], [0, 'o', '192.168.1.23'],
    [0, 'o', ''], [0, 'o', '== デフォルトゲートウェイ（ルーター） =='], [0, 'o', '192.168.1.1'],
    [0, 'o', ''], [0, 'o', '== 使っている DNS サーバ =='], [0, 'o', '192.168.1.1'],
    [0, 'o', ''], [0, 'o', '== インターネット側から見た自分の IP アドレス（外部のサービスに問い合わせる） =='], [0, 'w', 500], [0, 'o', '203.0.113.77'],
    [0, 'o', ''], [0, 'o', '== この Mac で待ち受けているポート（TCP） =='],
    [0, 'o', 'COMMAND     PID  USER   FD   TYPE  DEVICE SIZE/OFF NODE NAME'],
    [0, 'o', 'ControlCe   612 alice   10u  IPv4  ...         0t0  TCP *:7000 (LISTEN)'] ] },
  'dns-demo': { label: 'dns-demo.mjs localhost', panes: ['ターミナル'], steps: [
    [0, '$', 'node dns-demo.mjs localhost'], [0, 'o', 'ホスト名: localhost'], [0, 'o', ''],
    [0, 'o', 'dns.lookup（OS に問い合わせる）:'], [0, 'o', '  IPv6 ::1'], [0, 'o', '  IPv4 127.0.0.1'],
    [0, 'e', 'dns.resolve4（A レコード）: 失敗 ENOTFOUND'], [0, 'e', 'dns.resolve6（AAAA レコード）: 失敗 ENOTFOUND'] ] },
};

/* ------------------------------------------------------------ 用語集 */
// 用語集。並びは本文に出てくる順。short は1文、more は補足。ref は説明している本文の節。
// mark: false は、この章の主題で見出しにもなっている用語（点線を付けず、用語集にだけ載せる）。
const GLOSSARY = [
  { id: 'layer', term: '層（レイヤー）', en: 'layer', match: ['レイヤー'], mark: false, ref: '#s1', refLabel: '1節',
    short: '通信の仕事を、役割ごとに分けたもの。下の層は、上の層の荷物を運ぶことだけをする。',
    more: 'HTTP（中身）→ TCP（どのプログラム宛てか）→ IP（どのコンピュータ宛てか）の順に、宛名を重ねて送ります。' },
  { id: 'tls', term: 'TLS', en: 'Transport Layer Security', match: ['TLS'], ref: '#s1', refLabel: '1節',
    short: '通信を暗号化して、途中で読まれたり書き換えられたりしないようにする仕組み。',
    more: '<code>https</code> の「s」はこれです。第8章でくわしく学びます。' },
  { id: 'ip', term: 'IP アドレス', en: 'IP address', match: ['IP アドレス'], mark: false, ref: '#s2', refLabel: '2節',
    short: 'ネットワークにつながった機器の住所。<code>192.168.1.23</code> のような形。' },
  { id: 'ipv4', term: 'IPv4', en: 'Internet Protocol version 4', match: ['IPv4'], ref: '#s2', refLabel: '2節',
    short: '0〜255 の数を4つ、点で区切って書く形の IP アドレス（例: <code>192.168.1.23</code>）。いちばん広く使われている。' },
  { id: 'ipv6', term: 'IPv6', en: 'Internet Protocol version 6', match: ['IPv6'], ref: '#s2', refLabel: '2節',
    short: 'IPv4 の数が足りなくなったので作られた、もっと長い形の IP アドレス（例: <code>2001:db8::1</code>）。',
    more: '<code>::</code> は「0 が続く所を省いた」という意味です。' },
  { id: 'router', term: 'ルーター', en: 'router', match: ['ルーター'], ref: '#s2-3', refLabel: '2.3節',
    short: 'ネットワークとネットワークの間で、届いた通信を次の行き先へ運ぶ機器。',
    more: '家の Wi-Fi ルーターは、家の中のネットワークとインターネットの間を中継しています。インターネットの中にも、たくさんのルーターがあります。' },
  { id: 'loopback', term: 'ループバック', en: 'loopback', match: ['ループバック'], ref: '#s2-2', refLabel: '2.2節',
    short: '自分自身を指すアドレス（<code>127.0.0.1</code>、IPv6 は <code>::1</code>）。送ったものは外へ出ず、同じ Mac の中で受け取られる。' },
  { id: 'private', term: 'プライベートアドレス', en: 'private address', match: ['プライベートアドレス'], ref: '#s2-2', refLabel: '2.2節',
    short: '家や会社の中だけで使う IP アドレス（<code>192.168.</code>・<code>10.</code> などで始まる）。インターネットから直接は届かない。' },
  { id: 'global', term: 'グローバルアドレス', en: 'global address', match: ['グローバルアドレス'], ref: '#s2-3', refLabel: '2.3節',
    short: 'インターネットで使われる、世界で1つだけの IP アドレス。家ではルーターが1つ持っていて、中の機器で共有する。' },
  { id: 'nat', term: 'NAT', en: 'Network Address Translation', match: ['NAT'], ref: '#s2-3', refLabel: '2.3節',
    short: 'ルーターが、外へ出る通信の送り主を自分のアドレスに書き換え、返ってきた通信を元の機器に戻す仕組み。',
    more: 'これで、1つのグローバルアドレスを家の中の機器で共有できます。そのかわり、外から家の中の Mac へ直接つなぐことは、ふつうはできません。' },
  { id: 'port', term: 'ポート番号', en: 'port number', match: ['ポート番号'], mark: false, ref: '#s3-1', refLabel: '3.1節',
    short: '1台のコンピュータの中で、どのプログラム宛てかを区別する番号（0〜65535）。IP アドレスが建物の住所なら、ポート番号は部屋番号。' },
  { id: 'pid', term: 'PID', en: 'process ID', match: ['PID'], ref: '#s3-4', refLabel: '3.4節',
    short: '動いているプログラム（プロセス）1つ1つに、OS が付ける番号。<code>kill</code> で終了させるときに使う。' },
  { id: 'eaddrinuse', term: 'EADDRINUSE', en: 'address in use', match: ['EADDRINUSE'], ref: '#s3-4', refLabel: '3.4節',
    short: '「そのアドレスとポートは、もう別のプログラムが使っている」というエラー。止め忘れたサーバがあるときによく出る。' },
  { id: 'tcp', term: 'TCP', en: 'Transmission Control Protocol', match: ['TCP'], mark: false, ref: '#s4', refLabel: '4節',
    short: '送る前に接続を作り、届いたか確かめて、なくなったら送り直す通信の決まり。データは区切りのないバイトの流れとして届く。' },
  { id: 'udp', term: 'UDP', en: 'User Datagram Protocol', match: ['UDP'], mark: false, ref: '#s4-5', refLabel: '4.5節',
    short: '接続を作らず、いきなり送る通信の決まり。届いたかの確認はしない。1回の送信が1つのメッセージのまま届く。' },
  { id: 'handshake', term: '3ウェイハンドシェイク', en: '3-way handshake', match: ['3ウェイハンドシェイク'], ref: '#s4-1', refLabel: '4.1節',
    short: 'TCP がデータを送る前に、3回のやり取り（SYN → SYN + ACK → ACK）で接続を作ること。' },
  { id: 'syn', term: 'SYN', en: 'synchronize', match: ['SYN'], ref: '#s4-1', refLabel: '4.1節',
    short: '「接続したい」を表す TCP の合図。3ウェイハンドシェイクの1回目に、クライアントが送る。' },
  { id: 'ack', term: 'ACK', en: 'acknowledge', match: ['ACK'], ref: '#s4-1', refLabel: '4.1節',
    short: '「受け取った」を表す TCP の合図。' },
  { id: 'keepalive', term: 'keep-alive', match: ['keep-alive'], ref: '#s4-1', refLabel: '4.1節',
    short: '1本の TCP の接続を閉じずに、続けて何回もの HTTP のやり取りに使い回すこと。接続を作る往復を減らせる。',
    more: '第7章で学びます。今は名前だけで大丈夫です。' },
  { id: 'http2', term: 'HTTP/2', match: ['HTTP/2'], ref: '#s4-1', refLabel: '4.1節',
    short: 'HTTP の新しい版の1つ。1本の接続で、たくさんのやり取りを同時に流せる。',
    more: '第7章で学びます。今は名前だけで大丈夫です。' },
  { id: 'event', term: 'イベント', en: 'event', match: ['イベント'], ref: '#s4-2', refLabel: '4.2節',
    short: '「接続できた」「データが届いた」のような、プログラムに起きる出来事。',
    more: '<code>socket.on(\'data\', 関数)</code> のように、起きたときに呼んでほしい関数を先に登録しておきます。' },
  { id: 'econnrefused', term: 'ECONNREFUSED', en: 'connection refused', match: ['ECONNREFUSED'], ref: '#s4-2', refLabel: '4.2節',
    short: '「接続を拒否された」というエラー。相手の機器には届いたが、そのポートでだれも待ち受けていない。' },
  { id: 'ehostunreach', term: 'EHOSTUNREACH', en: 'host unreachable', match: ['EHOSTUNREACH'], ref: '#s4-2', refLabel: '4.2節',
    short: '「相手の機器への道が無い」というエラー。ネットワークによっては、時間切れの代わりにすぐ出る。' },
  { id: 'firewall', term: 'ファイアウォール', en: 'firewall', match: ['ファイアウォール'], ref: '#s4-2', refLabel: '4.2節',
    short: '決めた通信だけを通し、それ以外を止める仕組み。Mac、サーバ、ルーターに入っている。',
    more: '黙って捨てる設定だと、送った側には「拒否」も返ってこないので、時間切れになります。' },
  { id: 'bytes', term: 'バイト列', en: 'bytes', match: ['バイト列'], ref: '#s4-4', refLabel: '4.4節',
    short: 'バイト（0〜255 の数）を並べたもの。通信で実際に運ばれるのは、文字ではなくバイト列。' },
  { id: 'buffer', term: 'Buffer', match: ['Buffer'], ref: '#s4-4', refLabel: '4.4節',
    short: 'Node.js で、バイト列を入れておく入れ物。<code>toString()</code> で文字に直せる。' },
  { id: 'utf8', term: 'UTF-8', match: ['UTF-8'], ref: '#s4-4', refLabel: '4.4節',
    short: '文字をバイトに直す決まり（文字コード）の1つ。今いちばん使われている。',
    more: '英数字は1バイト、ひらがなや漢字の多くは3バイトになります。' },
  { id: 'stringdecoder', term: 'StringDecoder', match: ['StringDecoder'], ref: '#s4-4', refLabel: '4.4節',
    short: 'バイト列を文字に直す道具。文字の途中で切れたバイトは、残りが届くまで持っておくので、文字化けしない。' },
  { id: 'domain', term: 'ドメイン名', en: 'domain name', match: ['ドメイン名'], ref: '#s5', refLabel: '5節',
    short: '<code>example.com</code> のような、人が覚えやすいコンピュータの名前。' },
  { id: 'dns', term: 'DNS', en: 'Domain Name System', match: ['DNS'], mark: false, ref: '#s5', refLabel: '5節',
    short: 'ドメイン名から IP アドレスを調べる仕組み。世界中の DNS サーバが分担して情報を持っている。' },
  { id: 'resolution', term: '名前解決', match: ['名前解決'], ref: '#s5', refLabel: '5節',
    short: 'ドメイン名から IP アドレスを調べること。' },
  { id: 'resolver', term: 'リゾルバ', en: 'resolver', match: ['リゾルバ'], ref: '#s5-1', refLabel: '5.1節',
    short: 'Mac の代わりに名前解決をして、答えを返してくれる DNS サーバ。',
    more: '家のルーター、プロバイダのもの、Google の <code>8.8.8.8</code> のような公開のものがあります。リゾルバは自分では答えを持っていないので、ルートから順に権威 DNS サーバに聞いて回り、答えをキャッシュします。' },
  { id: 'provider', term: 'プロバイダ', en: 'ISP', match: ['プロバイダ'], ref: '#s5-1', refLabel: '5.1節',
    short: 'インターネットにつなぐサービスを提供している会社（ISP、Internet Service Provider）。家の回線の契約先。' },
  { id: 'root', term: 'ルート（DNS）', en: 'root', match: ['ルート'], ref: '#s5-1', refLabel: '5.1節',
    short: '名前の木のいちばん上。<code>www.example.com.</code> の右端の <code>.</code> にあたる。',
    more: 'ルートの DNS サーバは、<code>com</code> などの答えは持っていませんが、「<code>com</code> のことはあちらに聞いて」と教えてくれます。' },
  { id: 'authoritative', term: '権威 DNS サーバ', en: 'authoritative DNS server', match: ['権威 DNS サーバ', '権威サーバ'], ref: '#s5-1', refLabel: '5.1節',
    short: 'その区分（例: <code>example.com</code>）の正しい答えを持っている DNS サーバ。ドメインの持ち主が登録した情報を返す。' },
  { id: 'cache', term: 'キャッシュ', en: 'cache', match: ['キャッシュ'], ref: '#s5-1', refLabel: '5.1節',
    short: '一度調べた答えを覚えておいて、次に聞かれたらすぐに返すこと。また、その覚えておいたもの。' },
  { id: 'ttl', term: 'TTL', en: 'Time To Live', match: ['TTL'], ref: '#s5-1', refLabel: '5.1節',
    short: 'DNS の答えに付いている「この答えを覚えておいてよい秒数」。キャッシュから答えるたびに減っていく。' },
  { id: 'record', term: 'レコード', en: 'record', match: ['レコード'], ref: '#s5-1', refLabel: '5.1節',
    short: 'DNS に登録された1つ1つの情報。種類があり、A は IPv4 のアドレス、AAAA は IPv6 のアドレス。' },
  { id: 'cname', term: 'CNAME', en: 'canonical name', match: ['CNAME'], ref: '#s5-1', refLabel: '5.1節',
    short: '「この名前は、あの名前の別名」という DNS のレコード。' },
  { id: 'dig', term: 'dig', match: ['dig'], ref: '#s5-2', refLabel: '5.2節',
    short: 'DNS サーバに問い合わせて、返ってきた答えをそのまま表示するコマンド。' },
  { id: 'hosts', term: '/etc/hosts', match: ['/etc/hosts'], ref: '#s5-3', refLabel: '5.3節',
    short: '「名前 → IP アドレス」の組を手で書いておくファイル。Mac は DNS より先にここを見る。' },
  { id: 'mdns', term: 'mDNSResponder', match: ['mDNSResponder'], ref: '#s5-3', refLabel: '5.3節',
    short: 'macOS の中で、名前解決とそのキャッシュを受け持っているプログラム。',
    more: '<code>killall -HUP mDNSResponder</code> は、このプログラムに「読み直して」という合図（HUP）を送ります。' },
  { id: 'dscacheutil', term: 'dscacheutil', match: ['dscacheutil'], ref: '#s5-3', refLabel: '5.3節',
    short: 'macOS の名前解決のキャッシュを扱うコマンド。<code>-flushcache</code> でキャッシュを消す。' },
  { id: 'await', term: 'await', match: ['await'], ref: '#s5-4', refLabel: '5.4節',
    short: '「結果が届くまで待ってから、次の行に進む」という意味の書き方。くわしくは第3部。' },
  { id: 'getaddrinfo', term: 'getaddrinfo', match: ['getaddrinfo'], ref: '#s5-4', refLabel: '5.4節',
    short: 'OS が用意している、名前解決の関数の名前。<code>dns.lookup</code> は中でこれを使うので、エラーにこの名前が出る。' },
  { id: 'enotfound', term: 'ENOTFOUND', en: 'not found', match: ['ENOTFOUND'], ref: '#s5-4', refLabel: '5.4節',
    short: '「その名前は見つからない」というエラー。' },
  { id: 'ping', term: 'ping', match: ['ping'], ref: '#s6', refLabel: '6節',
    short: '相手に「聞こえますか」と小さなデータを送り、返事までの時間を測るコマンド。' },
  { id: 'rtt', term: 'RTT（往復時間）', en: 'Round Trip Time', match: ['RTT', '往復時間'], ref: '#s6', refLabel: '6節',
    short: '送ってから返事が届くまでの時間。<code>ping</code> の <code>time=</code> の値。' },
  { id: 'traceroute', term: 'traceroute', match: ['traceroute'], ref: '#s6', refLabel: '6節',
    short: '相手に届くまでに通るルーターを、近い順に表示するコマンド。' },
];

Course.init({ key: 'ch05', sims: SIMS, glossary: GLOSSARY });

/* ------------------------------------------------------------ 1. 層 */
{
  const info = {
    app: ['h-app', 'アプリケーション層は「中身」を作ります。HTTP なら <code>GET / HTTP/1.1</code> のような文字です（第6章）。宛名はまだ付いていません。'],
    tls: ['h-app', 'TLS は、中身を暗号化して、途中で読まれたり書き換えられたりしないようにします（第8章）。宛名は暗号化されません。'],
    tcp: ['h-tcp', 'TCP は「どのプログラム宛てか」を表す<strong>ポート番号</strong>を付けます。届いたか確かめ、なくなったら送り直すのも TCP の仕事です（3〜4節）。'],
    ip: ['h-ip', 'IP は「どのコンピュータ宛てか」を表す <strong>IP アドレス</strong>を付けて、途中のルーターが順に運びます（2節）。全部そろったのが、実際に流れる荷物（パケット）です。'],
  };
  const order = ['app', 'tls', 'tcp', 'ip'];
  const pkt = $('#pkt'), cap = $('#layer-cap');
  const show = (key) => {
    $$('.layer').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.layer === key)));
    const lv = order.indexOf(key);
    $('.h-tcp', pkt).style.opacity = lv >= 2 ? 1 : 0.15;
    $('.h-ip', pkt).style.opacity = lv >= 3 ? 1 : 0.15;
    cap.innerHTML = info[key][1];
  };
  $$('.layer').forEach((b) => b.addEventListener('click', () => show(b.dataset.layer)));
  show('ip');
}

/* ------------------------------------------------------------ 2.2 アドレスの判定 */
{
  const inp = $('#ip-in'), out = $('#ip-out');
  const v4 = (s) => { const m = s.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/); if (!m) return null; const a = m.slice(1).map(Number); return a.every((x) => x <= 255) ? a : null; };
  function judge(raw) {
    const s = raw.trim().toLowerCase();
    if (!s) return ['', 'アドレスを入れてください。'];
    if (s === 'localhost') return ['名前（ドメイン名）', 'IP アドレスではなく名前です。Mac の <code>/etc/hosts</code> に書かれていて、<code>127.0.0.1</code>（ループバック）になります（5.3節）。'];
    if (s === '::1') return ['ループバック（IPv6）', '自分自身。<code>127.0.0.1</code> の IPv6 版です。外には出ていきません。'];
    if (s.startsWith('2001:db8:')) return ['説明用（IPv6）', 'どこにも割り当てられない、説明のためのアドレスです。'];
    if (s.includes(':')) return ['IPv6 のアドレス', 'この章の表には無い種類の IPv6 アドレスです。'];
    const a = v4(s);
    if (!a) return ['IP アドレスの形ではありません', '<code>192.168.1.23</code> のように、0〜255 の数を4つ、点で区切って書きます。'];
    if (a.join('.') === '0.0.0.0') return ['すべてのアドレス', 'サーバが <code>listen</code> で使うと「この機器のすべてのアドレスで待ち受ける」という意味になります（3.5節）。接続先としては使いません。'];
    if (a[0] === 127) return ['ループバック', '自分自身。<code>127.</code> で始まるアドレスは、どれも外に出ていきません。'];
    if (a[0] === 10 || (a[0] === 192 && a[1] === 168) || (a[0] === 172 && a[1] >= 16 && a[1] <= 31)) return ['プライベートアドレス', '家や会社の中だけで使うアドレスです。インターネットから直接は届きません。'];
    if (a[0] === 172) return ['グローバルアドレス', '<code>172.</code> で始まっても、プライベートなのは <code>172.16</code>〜<code>172.31</code> だけです。これはインターネットで使われるアドレスです。'];
    if ((a[0] === 192 && a[1] === 0 && a[2] === 2) || (a[0] === 198 && a[1] === 51 && a[2] === 100) || (a[0] === 203 && a[1] === 0 && a[2] === 113)) return ['説明用', 'どこにも割り当てられない、説明のためのアドレスです。この教材では、インターネット側のアドレスの例に使います（例: ルーターの外のアドレス <code>203.0.113.77</code>）。'];
    return ['グローバルアドレス', 'インターネットで使われるアドレスです（2.3節）。例えば <code>8.8.8.8</code> は Google の公開 DNS サーバです（5.2節）。'];
  }
  const run = () => { const [t, d] = judge(inp.value); out.innerHTML = t ? `<b>${esc(t)}</b>${d}` : d; };
  inp.addEventListener('input', run);
  $$('#ipclass .chip').forEach((c) => c.addEventListener('click', () => { inp.value = c.dataset.ip; run(); }));
  run();
}

/* ------------------------------------------------------------ 3.3 4つの組 */
{
  const log = $('#tuple-log'), body = $('#tuple-table tbody');
  const used = new Set();
  const lines = ['$ node first-server.mjs', '7001番で待ち受けています'];
  const render = () => { log.textContent = lines.join('\n'); };
  const add = () => {
    let p; do { p = 49152 + Math.floor(Math.random() * 16000); } while (used.has(p));
    used.add(p);
    lines.push(`接続されました: 127.0.0.1:${p}`);
    render();
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>127.0.0.1</td><td><b class="mono" style="color:var(--packet);font-family:var(--font-mono)">${p}</b></td><td>127.0.0.1</td><td>7001</td>`;
    body.append(tr);
  };
  $('#tuple-add').addEventListener('click', add);
  $('#tuple-reset').addEventListener('click', () => { used.clear(); lines.length = 2; body.innerHTML = ''; render(); });
  add(); add();
}

/* ------------------------------------------------------------ 3.5 listen のアドレス */
{
  const pill = (ok, t) => `<span class="${ok ? 'ok-pill' : 'ng-pill'}">${ok ? '接続できる' : '接続できない'}</span> <span style="font-size:13px;color:var(--muted)">${t}</span>`;
  const show = (addr) => {
    $$('#listen-fig [data-listen]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.listen === addr)));
    const lan = addr !== '127.0.0.1';
    $('#listen-code').textContent = lan ? "server.listen(7001, '0.0.0.0', ...)   // または listen(7001)" : "server.listen(7001, '127.0.0.1', ...)";
    $('[data-who="self"]').innerHTML = pill(true, '同じ Mac の中');
    $('[data-who="lan"]').innerHTML = lan ? pill(true, 'Wi-Fi のアドレスでも待ち受けている') : pill(false, '127.0.0.1 は Mac の中だけ');
    $('[data-who="net"]').innerHTML = pill(false, 'ルーターの NAT で止まる（2.3節）');
    $('#listen-cap').innerHTML = lan
      ? '同じ Wi-Fi の人も接続できます。カフェなどの共有の Wi-Fi では、知らない人からも見えてしまいます。'
      : 'この教材では、必ず <code>\'127.0.0.1\'</code> を書きます。開発中のサーバを、自分の Mac の中だけで動かすためです。';
  };
  $$('#listen-fig [data-listen]').forEach((b) => b.addEventListener('click', () => show(b.dataset.listen)));
  show('127.0.0.1');
}

/* ------------------------------------------------------------ 4.2 失敗の種類 */
{
  const fig = $('#fail-fig'), dot = $('.dot', fig), out = $('#fail-out'), cap = $('#fail-cap');
  const host = $('[data-t="host"]', fig), port = $('[data-t="port"]', fig);
  let run = 0;
  const reset = () => { dot.style.transition = 'none'; dot.style.left = '8%'; dot.style.opacity = 1; dot.style.background = 'var(--packet)'; host.className = ''; port.className = ''; void dot.offsetWidth; dot.style.transition = ''; };
  const S = {
    ok: async (id) => {
      out.textContent = '$ node first-client.mjs 7001';
      dot.style.left = '87%'; await wait(800); if (id !== run) return;
      port.className = 'lit-ok'; dot.style.background = 'var(--good)';
      out.textContent += '\n接続できました\n受信: こんにちは\n\n相手が接続を終えました';
      cap.innerHTML = '相手の機器にも、そのポートのプログラムにも届きました。3ウェイハンドシェイクが終わって <code>\'connect\'</code>、データが届いて <code>\'data\'</code>、サーバが <code>end()</code> したので <code>\'end\'</code> が起きます。';
    },
    refused: async (id) => {
      out.textContent = '$ node first-client.mjs 7002';
      dot.style.left = '62%'; await wait(800); if (id !== run) return;
      host.className = 'lit-bad'; port.className = 'lit-bad'; dot.style.background = 'var(--bad)';
      await wait(200); dot.style.left = '8%'; await wait(750); if (id !== run) return;
      out.textContent += '\nエラー: ECONNREFUSED';
      cap.innerHTML = '<strong>すぐに拒否</strong>されました。相手の機器（OS）までは届いたが、そのポートでだれも待っていないので、OS が「拒否」を返したということです。';
    },
    timeout: async (id) => {
      out.textContent = '$ node first-client.mjs 80 192.0.2.1';
      dot.style.left = '36%'; await wait(800); if (id !== run) return;
      dot.style.opacity = 0;
      for (let s = 3; s >= 1; s--) {
        cap.innerHTML = `返事を待っています… <span class="countdown">${s}</span> 秒`;
        await wait(1000); if (id !== run) return;
      }
      out.textContent += '\n時間切れ: 3秒待っても返事がありません';
      cap.innerHTML = '<strong>時間切れ</strong>です。相手の機器まで届いていない（またはファイアウォールが黙って捨てている）ので、「拒否」も返ってきません。<code>setTimeout(3000)</code> が無いと、ずっと待ち続けます。';
    },
  };
  $$('[data-fail]', fig).forEach((b) => b.addEventListener('click', () => {
    const id = ++run;
    $$('[data-fail]', fig).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    reset(); cap.innerHTML = '…';
    requestAnimationFrame(() => S[b.dataset.fail](id));
  }));
  out.textContent = '$ node first-client.mjs 7001\n接続できました\n…';
}

/* ------------------------------------------------------------ 4.3 実験室 */
{
  const enc = new TextEncoder();
  const B = (s) => enc.encode(s);
  const cat = (...a) => { const r = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let o = 0; for (const x of a) { r.set(x, o); o += x.length; } return r; };
  const kon = B('こんにちは\n');
  const PRESETS = {
    three: { writes: [B('hello\n'), B('world\n'), B('bye\n')], deliver: 'merge' },
    sender: { writes: [B('apple\nban'), B('ana\n'), kon.subarray(0, 4), cat(kon.subarray(4), B('最後のメッセージ\n'))], deliver: 'same' },
  };
  const st = { preset: 'sender', deliver: 'same', recv: 'naive' };
  const show = (bytes) => esc(new TextDecoder().decode(bytes)).replace(/\uFFFD/g, '<span class="rep">\uFFFD</span>').replace(/\n/g, '<span class="nl">\\n</span>');
  const showStr = (s) => esc(JSON.stringify(s)).replace(/\uFFFD/g, '<span class="rep">\uFFFD</span>');
  function chunksOf(writes, mode) {
    if (mode === 'same') return writes;
    const all = cat(...writes);
    if (mode === 'merge') return [all];
    const cuts = new Set();
    const k = 1 + Math.floor(Math.random() * Math.min(5, all.length - 1));
    while (cuts.size < k) cuts.add(1 + Math.floor(Math.random() * (all.length - 1)));
    const pos = [0, ...[...cuts].sort((a, b) => a - b), all.length];
    return pos.slice(1).map((e, i) => all.subarray(pos[i], e));
  }
  let chunks = [];
  function simulate() {
    const out = [], trace = [];
    let count = 0, buffer = '';
    const td = new TextDecoder('utf-8');
    chunks.forEach((c, i) => {
      if (st.recv === 'naive') {
        count += 1;
        const line = new TextDecoder().decode(c).replace(/\n$/, '');
        out.push(`${count}: ${line}`);
        trace.push([i + 1, null, [line], null]);
        return;
      }
      buffer += st.recv === 'decoder' ? td.decode(c, { stream: true }) : new TextDecoder().decode(c);
      const after = buffer;
      const lines = buffer.split('\n');
      buffer = lines.pop();
      for (const l of lines) { count += 1; out.push(`${count}: ${l}`); }
      trace.push([i + 1, after, lines, buffer]);
    });
    if (st.recv === 'decoder') {
      buffer += td.decode();
      if (buffer !== '') { count += 1; out.push(`${count}: ${buffer}`); trace.push(["'end'", buffer, [buffer], '']); }
    }
    return { out, trace };
  }
  const CAPS = {
    naive: '「1回の <code>\'data\'</code> が1行」と思い込むと、まとまって届いた2行が1行に見えたり、1行が2つに割れたりします（練習問題8の 1）。',
    split: '<code>split</code> で分け、最後の「まだ改行が来ていない部分」を <code>pop()</code> で残すので、どう区切られて届いても行は正しく取り出せます。ただし日本語がバイトの途中で切れると、<code>toString()</code> で化けます（練習問題8）。',
    decoder: 'StringDecoder が文字の途中のバイトを次まで持っておくので、文字化けもしません。<code>\'end\'</code> で残りも取り出します（練習問題10）。',
  };
  const wEl = $('#lab-writes'), dEl = $('#lab-data'), oEl = $('#lab-out'), tEl = $('#lab-trace'), cEl = $('#lab-cap');
  let runId = 0;
  async function render(animate) {
    const id = ++runId;
    const writes = PRESETS[st.preset].writes;
    $$('#lab [data-preset]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.preset === st.preset)));
    $$('#lab [data-deliver]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.deliver === st.deliver)));
    $$('#lab [data-recv]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.recv === st.recv)));
    wEl.innerHTML = writes.map((w) => `<span class="chunk w">${show(w)}<small>${w.length} バイト</small></span>`).join('');
    const { out, trace } = simulate();
    const dataHtml = chunks.map((c, i) => `<span class="chunk d">${show(c)}<small>${i + 1} 回目・${c.length} バイト</small></span>`);
    const traceHtml = trace.map(([n, after, lines, rest]) => `<tr><td>${esc(n)}</td><td>${after === null ? '—（ためない）' : showStr(after)}</td><td>${lines.map(showStr).join(', ')}</td><td>${rest === null ? '—' : showStr(rest)}</td></tr>`);
    cEl.innerHTML = CAPS[st.recv];
    if (!animate || reduceMotion) {
      dEl.innerHTML = dataHtml.join(''); oEl.textContent = out.join('\n'); tEl.innerHTML = traceHtml.join('');
      return;
    }
    dEl.innerHTML = ''; oEl.textContent = ''; tEl.innerHTML = '';
    const sim = simulate(); // 同じ結果を少しずつ出す
    let shown = 0;
    for (let i = 0; i < chunks.length; i++) {
      await wait(450); if (id !== runId) return;
      dEl.insertAdjacentHTML('beforeend', dataHtml[i]);
      tEl.insertAdjacentHTML('beforeend', traceHtml[i] || '');
      const outCount = countLinesUpTo(i);
      oEl.textContent = sim.out.slice(0, outCount).join('\n'); shown = outCount;
    }
    if (traceHtml.length > chunks.length) { await wait(450); if (id !== runId) return; tEl.insertAdjacentHTML('beforeend', traceHtml[chunks.length]); }
    oEl.textContent = sim.out.join('\n');
    void shown;
  }
  function countLinesUpTo(i) {
    const saved = chunks; chunks = saved.slice(0, i + 1);
    const recv = st.recv; const r = simulate();
    chunks = saved; void recv;
    return r.out.length - (st.recv === 'decoder' && r.trace.length > i + 1 ? 1 : 0);
  }
  const regen = () => { chunks = chunksOf(PRESETS[st.preset].writes, st.deliver); };
  $$('#lab [data-preset]').forEach((b) => b.addEventListener('click', () => { st.preset = b.dataset.preset; st.deliver = PRESETS[st.preset].deliver; regen(); render(true); }));
  $$('#lab [data-deliver]').forEach((b) => b.addEventListener('click', () => { st.deliver = b.dataset.deliver; regen(); render(true); }));
  $$('#lab [data-recv]').forEach((b) => b.addEventListener('click', () => { st.recv = b.dataset.recv; render(false); }));
  $('#lab-run').addEventListener('click', () => { regen(); render(true); });
  regen(); render(false);
}

/* ------------------------------------------------------------ 4.4 UTF-8 */
{
  const text = 'こんにちは';
  const bytes = new TextEncoder().encode(text);
  const box = $('#utf8-bytes'), range = $('#utf8-cut');
  const rep = (s) => esc(s).replace(/\uFFFD/g, '<span class="rep">\uFFFD</span>');
  function draw() {
    const cut = Number(range.value);
    $('#utf8-pos').textContent = cut;
    box.innerHTML = [...bytes].map((b, i) => {
      const ch = Math.floor(i / 3);
      return `<span class="byte c${ch % 2}${i === cut - 1 ? ' cut' : ''}"><small>${i % 3 === 0 ? text[ch] : ''}</small>${b.toString(16).toUpperCase()}</span>`;
    }).join('');
    const p1 = bytes.subarray(0, cut), p2 = bytes.subarray(cut);
    $('#utf8-naive').innerHTML = `${rep(new TextDecoder().decode(p1))} / ${rep(new TextDecoder().decode(p2))}`;
    const d = new TextDecoder('utf-8');
    $('#utf8-dec').innerHTML = `${rep(d.decode(p1, { stream: true }))} / ${rep(d.decode(p2))}`;
    $('#utf8-cap').innerHTML = cut % 3 === 0
      ? `ちょうど文字の切れ目（${cut / 3} 文字目の後ろ）なので、どちらでも化けません。`
      : `「${text[Math.floor(cut / 3)]}」の3バイトの途中で切れています。<code>toString()</code> は切れたバイトを <span class="rep">\uFFFD</span> にしてしまいます。StringDecoder は、そろうまで次に持ち越します。`;
  }
  range.addEventListener('input', draw);
  draw();
}

/* ------------------------------------------------------------ 5.2 dig */
{
  const info = {
    name: '調べた名前です。最後の <code>.</code> はルートを表します（5.1節）。',
    ttl: '<strong>TTL</strong>（残り秒数）。リゾルバは、あと 1234 秒この答えを覚えておいてよい、という意味です。キャッシュから答えるたびに減ります（練習問題4）。',
    in: '<code>IN</code> はインターネットの情報であることを表します。いつも <code>IN</code> なので、読み飛ばしてかまいません。',
    type: 'レコードの種類です。<code>A</code> は IPv4 のアドレス（5.1節の表）。',
    val: '答えの値。この名前の IPv4 アドレスです。ブラウザはここに接続します。',
    time: '<code>Query time</code> は答えが返るまでの時間です。キャッシュから答えると短くなります。',
    server: '問い合わせた DNS サーバ（ここでは家のルーター）。<code>#53</code> はポート 53番、<code>(UDP)</code> は UDP で問い合わせたという意味です。',
  };
  const cap = $('#dig-cap');
  $$('#dig-out .dk').forEach((b) => b.addEventListener('click', () => {
    $$('#dig-out .dk').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    cap.innerHTML = info[b.dataset.k];
  }));
}

/* ------------------------------------------------------------ 5.4 lookup と resolve4 */
{
  const D = {
    localhost: {
      rows: [['dns.lookup', ['見つかる 127.0.0.1', 'ok'], ['（見ない）', 'na'], ['（見ない）', 'na'], ['127.0.0.1', 'ok']],
             ['dns.resolve4', ['見ない', 'na'], ['見ない', 'na'], ['登録なし', 'ng'], ['失敗 ENOTFOUND', 'ng']]],
      cap: '<code>localhost</code> は <code>/etc/hosts</code> にだけ書かれているので、<code>lookup</code> は最初の場所で見つけます。DNS サーバに直接聞く <code>resolve4</code> には見つかりません。',
    },
    'example.com': {
      rows: [['dns.lookup', ['書かれていない', 'na'], ['あれば使う', 'na'], ['93.184.215.14', 'ok'], ['93.184.215.14', 'ok']],
             ['dns.resolve4', ['見ない', 'na'], ['見ない', 'na'], ['93.184.215.14', 'ok'], ['[ 93.184.215.14 ]', 'ok']]],
      cap: 'DNS に登録されている名前は、どちらでも見つかります。<code>resolve4</code> の答えは配列です。',
    },
    'no-such-name.invalid': {
      rows: [['dns.lookup', ['無い', 'ng'], ['無い', 'ng'], ['無い', 'ng'], ['失敗 ENOTFOUND', 'ng']],
             ['dns.resolve4', ['見ない', 'na'], ['見ない', 'na'], ['無い', 'ng'], ['失敗 ENOTFOUND', 'ng']]],
      cap: '<code>.invalid</code> は、どこにも登録されないと決められている名前です。<code>try</code> / <code>catch</code> が無いと、プログラムはここで止まります。',
    },
  };
  const cls = { ok: 'ok-pill', ng: 'ng-pill', na: 'na-pill' };
  const show = (h) => {
    $$('#resolve-fig [data-host]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.host === h)));
    $('#resolve-body').innerHTML = D[h].rows.map(([fn, ...cells]) => `<tr><th><code>${fn}('${h}')</code></th>${cells.map(([t, c]) => `<td><span class="${cls[c]}">${esc(t)}</span></td>`).join('')}</tr>`).join('');
    $('#resolve-cap').innerHTML = D[h].cap;
  };
  $$('#resolve-fig [data-host]').forEach((b) => b.addEventListener('click', () => show(b.dataset.host)));
  show('localhost');
}

/* ------------------------------------------------------------ 問題11 ポートを調べる */
{
  const grid = $('#scan-grid');
  if (grid) {
    const servers = new Set([7000, 7020]);
    const cells = new Map();
    for (let p = 7000; p <= 7100; p++) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = p;
      b.title = 'クリックで、このポートのサーバを起動・停止';
      b.addEventListener('click', () => { servers.has(p) ? servers.delete(p) : servers.add(p); paint(); });
      grid.append(b); cells.set(p, b);
    }
    const paint = () => { for (const [p, b] of cells) { b.className = servers.has(p) ? 'srv' : ''; } };
    paint();
    let run = 0;
    $('#scan-run').addEventListener('click', async () => {
      const id = ++run;
      paint();
      const out = $('#scan-out'), fin = $('#scan-fin'), ord = $('#scan-order');
      out.textContent = '$ node port-scan.mjs 7000 7100'; fin.textContent = '0'; ord.textContent = '';
      const ports = [...cells.keys()];
      const times = ports.map((p) => [p, 2 + Math.random() * (servers.has(p) ? 8 : 18)]).sort((a, b) => a[1] - b[1]);
      const open = []; let closed = 0, finished = 0, order = [];
      const t0 = performance.now();
      for (const [p] of times) {
        if (id !== run) return;
        if (servers.has(p)) { open.push(p); cells.get(p).className = 'r-open'; } else { closed += 1; cells.get(p).className = 'r-closed'; }
        finished += 1; fin.textContent = finished;
        if (order.length < 12) { order.push(p); ord.textContent = order.join(', ') + ' …'; }
        await wait(18);
      }
      open.sort((a, b) => a - b);
      const ms = 15 + Math.round(Math.random() * 12);
      void t0;
      out.textContent += `\n7000〜7100 の 101 個を ${ms}ms で調べました\nopen ${open.length} 個: ${open.join(', ')}\nclosed ${closed} 個、その他 0 個`;
    });
    $('#scan-out').textContent = '$ node port-scan.mjs 7000 7100\n7000〜7100 の 101 個を 21ms で調べました\nopen 2 個: 7000, 7020\nclosed 99 個、その他 0 個';
  }
}
})();
