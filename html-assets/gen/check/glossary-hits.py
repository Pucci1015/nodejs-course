#!/usr/bin/env python3
"""使い方: python3 check/glossary-hits.py <key> ...
hand/<key>/glossary.txt の「探す文字」（; で区切ったどれか）が、章の 本文・問題・解答・サンプルに出てくるかを確かめる。出てこない用語を表示する。"""
import json, os, sys
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.abspath(os.path.join(HERE, '../..'))
bad = 0
for key in sys.argv[1:]:
    conf = json.load(open(os.path.join(HERE, 'hand', key, 'conf.json'), encoding='utf-8'))
    # 本文・問題・解答・サンプル（html/ と node_modules は除く）
    text = ''
    for d, dirs, fs in os.walk(os.path.join(ROOT, conf['src'])):
        dirs[:] = [x for x in dirs if x not in ('html', 'node_modules')]
        for f in fs:
            if f.endswith(('.md', '.ts', '.tsx', '.mjs', '.js', '.sql', '.sh')):
                text += open(os.path.join(d, f), encoding='utf-8', errors='replace').read()
    gp = os.path.join(HERE, 'hand', key, 'glossary.txt')
    if not os.path.exists(gp):
        continue
    text = text.replace('`', '').replace('**', '')  # 画面では見えない印を外す
    for line in open(gp, encoding='utf-8'):
        if line.startswith('#') or not line.strip():
            continue
        parts = [p.strip() for p in line.split('|')]
        find = parts[3].replace('&lt;', '<').replace('&gt;', '>').replace('&amp;', '&')
        if not any(f.strip() in text for f in find.split(';')):
            bad += 1
            print(f'{key}: 見つからない: {parts[1]}（{find}）')
sys.exit(1 if bad else 0)
