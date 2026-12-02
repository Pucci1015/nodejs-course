#!/usr/bin/env python3
"""「▶ 動かす」（.runner）だけの figs.tpl.html と conf.json を作る。
使い方: python3 mkrunners.py <key>   （hand/<key>/runners.txt を読む）

runners.txt の形（# で始まる行は読まない）:
  src: part07-typescript/ch35-ts-basics      ← 章のフォルダ（教材のルートから）
  name: 第35章
  scripts: vendor/typescript.js vendor/ts-libs.js ts-lab.js js-lab.js
  prelude: const { DatabaseSync } = await NodeSqlite.load();     ← どの runner にも前に入れる行（あれば。何行でも）
  libs: zod                                  ← import の行を外すパッケージ（vendor/ で先に読むもの。あれば）
  sample.ts | 前に置く見出しの id | 題 | 説明（HTML）| 前に入れるファイル（空白で区切る。無くてよい）
  @samples/app/src | 見出しの id | 題 | 説明 | types.ts App.tsx main.tsx   ← いくつものファイル（タブで切り替え。最後が入り口。.tsx があれば画面も出す）
サンプルは samples/ から探す（exercises/x.ts や solutions/x.ts のように書けば、そこから）。
できた figs.tpl.html は、手で直してよい（もう一度動かすと上書きする）。"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
key = sys.argv[1]
hand = os.path.join(HERE, 'hand', key)
conf = {'key': key, 'scripts': [], 'embed': {}}
prelude = []
libs = ''
figs = []
for line in open(os.path.join(hand, 'runners.txt'), encoding='utf-8'):
    line = line.rstrip('\n')
    if not line.strip() or line.startswith('#'):
        continue
    m = re.match(r'^(src|name|scripts|prelude|libs):\s*(.*)$', line)
    if m:
        k, v = m.groups()
        if k == 'scripts': conf['scripts'] = v.split()
        elif k == 'prelude': prelude.append(v)
        elif k == 'libs': libs = v
        else: conf[k] = v
        continue
    parts = [p.strip() for p in line.split('|')]
    if parts[0].startswith('@'):
        # @フォルダ | 見出し | 題 | 説明 | ファイル1 ファイル2 …（最後が入り口）: いくつものファイルの runner（タブで切り替え）
        folder, before, title, note, flist = parts[0][1:], parts[1], parts[2], parts[3], parts[4].split()
        tas = []
        for f in flist:
            tag = 'F_' + re.sub(r'[^A-Z0-9]', '_', (folder + '/' + f).upper())
            conf['embed'][tag] = {'file': f'@/{folder}/{f}', 'escape_html': True}
            short = '/'.join((folder + '/' + f).split('/')[-2:]) if '/src/' in f'/{folder}/{f}' else f
            tas.append(f'<textarea data-file="{short}" aria-label="{short}">/*@{tag}@*/</textarea>')
        rid = re.sub(r'[^a-z0-9]+', '-', folder.lower()).strip('-').split('-')[-1] + '-' + re.sub(r'\.[a-z]+$', '', flist[-1]).lower() + '-run'
        dom = ' data-dom' if any(f.endswith('.tsx') for f in flist) else ''
        cmd = ' data-cmd="$ npm run dev（ページの中で動かす）"' if dom else ''
        body = '\n'.join(prelude)
        figs.append(f'''<!--@ before heading: {before} -->
<div class="fig" id="{rid}">
  <div class="fig-title">動かす: {title}</div>
  <p class="fig-note">{note}</p>
  <div class="runner"{dom}{cmd}{f' data-libs="{libs}"' if libs else ''}>{''.join(tas)}<script type="text/plain" class="prelude">{body}
</script></div>
</div>
''')
        continue
    sample, before, title, note = parts[:4]
    pre = parts[4].split() if len(parts) > 4 and parts[4] else []
    rel = sample if '/' in sample else f'samples/{sample}'
    name = os.path.basename(sample)
    tag = re.sub(r'[^A-Z0-9]', '_', name.upper())
    conf['embed'][tag] = {'file': f'@/{rel}', 'escape_html': True}
    pre_tags = []
    for p in pre:
        prel = p if '/' in p else f'samples/{p}'
        ptag = 'PRE_' + re.sub(r'[^A-Z0-9]', '_', os.path.basename(p).upper())
        conf['embed'][ptag] = {'file': f'@/{prel}', 'strip_import': True, 'strip_export': True}
        pre_tags.append(ptag)
    rid = re.sub(r'\.[a-z]+$', '', name) + '-run'
    body = '\n'.join(prelude + [f'/*@{t}@*/' for t in pre_tags])
    figs.append(f'''<!--@ before heading: {before} -->
<div class="fig" id="{rid}">
  <div class="fig-title">動かす: {title}</div>
  <p class="fig-note">{note}</p>
  <div class="runner" data-name="{name}"{f' data-libs="{libs}"' if libs else ''}><textarea aria-label="{title}のコード">/*@{tag}@*/</textarea><script type="text/plain" class="prelude">{body}
</script></div>
</div>
''')
old = {}
cp = os.path.join(hand, 'conf.json')
if os.path.exists(cp):
    old = json.load(open(cp, encoding='utf-8'))
old.update(conf)
json.dump(old, open(cp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(hand, 'figs.tpl.html'), 'w', encoding='utf-8').write('\n'.join(figs))
print(f'{key}: runner {len(figs)} 個')
