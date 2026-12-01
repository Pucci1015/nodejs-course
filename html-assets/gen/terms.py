#!/usr/bin/env python3
"""章の用語の下調べ: 見出しの一覧と、用語らしい語（太字・カタカナ・英字の略語）が最初に出る所を表示する。
使い方: python3 terms.py <章のフォルダ> [--all]   （--all でカタカナ・略語も。既定は見出しと太字だけ）"""
import os, re, sys

chdir = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
KNOWN = set()  # これまでの章の用語集にある語（もう説明した語）は出さない
for k in os.listdir(os.path.join(HERE, 'hand')):
    d = os.path.join(HERE, 'hand', k)
    if not os.path.isdir(d): continue
    for f in os.listdir(d):
        t = open(os.path.join(d, f), encoding='utf-8').read() if f.endswith(('.js', '.txt')) else ''
        for m in re.findall(r"match: \[([^\]]*)\]", t):
            KNOWN.update(re.findall(r"'([^']+)'", m))
        if f == 'glossary.txt':
            for line in t.split('\n'):
                p = line.split(' | ')
                if len(p) > 4 and not line.startswith('#'):
                    KNOWN.update(p[3].split(';'))
show_all = '--all' in sys.argv
seen = {}
files = [('本文', 'README.md'), ('問題', 'exercises/README.md'), ('解答', 'solutions/README.md'), ('サンプル', 'samples/README.md')]
STOP = set('ファイル フォルダ コマンド サーバ サーバー ブラウザ ターミナル テスト コード データ エラー ページ リンク ボタン メモ タスク リクエスト レスポンス ヘッダ ボディ オプション パス ポート サンプル エディタ プログラム スクリプト メッセージ ユーザー タブ ステータス クライアント アプリ キー リスト モジュール パッケージ バージョン オブジェクト プロパティ メソッド クラス イベント ストリーム バイト ログ'.split())
for label, rel in files:
    p = os.path.join(chdir, rel)
    if not os.path.exists(p):
        continue
    sec = ''
    infence = False
    for line in open(p, encoding='utf-8'):
        if line.startswith('```'):
            infence = not infence
            continue
        if infence:
            continue
        if line.startswith('## 参考資料'):
            break
        m = re.match(r'^(#{2,3}) (.*)', line)
        if m:
            sec = m.group(2).strip()
            if label == '本文':
                print(('  ' if len(m.group(1)) == 3 else '') + sec)
            continue
        cands = re.findall(r'\*\*([^*]{2,30})\*\*', line)
        if show_all:
            cands = re.findall(r'[ァ-ヴー]{3,}', line) + re.findall(r'\b[A-Z][A-Z0-9_]{1,}\b|\b[A-Z][a-z]+[A-Z][A-Za-z]*\b', line)
        for c in cands:
            if c in STOP or c in seen or c in KNOWN:
                continue
            i = line.find(c)
            seen[c] = f'{label}/{sec[:14]}: …{line[max(0, i - 25):i + len(c) + 35].strip()}…'
print('---- 用語の候補（最初に出る所）')
for k, v in seen.items():
    print(f'{k} :: {v}')
