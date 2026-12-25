#!/usr/bin/env python3
"""HTML 版を作る（作り直す）。
使い方（このフォルダで）:
  python3 build.py ch17 ch18     # hand/ch17・hand/ch18 の章を作る
  python3 build.py --part 4      # 第4部の章と成果物を全部
  python3 build.py --all         # hand/ にあるものを全部
  （最後に search.py で、教材全体を探す索引 html-assets/search-index.js も作り直す。--no-index で飛ばす）
hand/<key>/conf.json の "src" が章のフォルダ（教材のルートからの場所）。
"embed" があれば、hand/<key>/*.tpl.js・figs.tpl.html の /*@名前@*/ に、そのファイルの中身を入れてから作る
（"file" は1つか配列。"@/..." は章のフォルダから、それ以外は hand/<key>/ から数える。
"strip_export": true なら行頭の export を、"strip_import": true なら import の行を取る。
"escape_html": true なら < と & を文字参照にする。▶ 動かす の <textarea> に入れるときに使う）。
"""
import html, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))


def rd(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def wr(p, s):
    with open(p, 'w', encoding='utf-8') as f:
        f.write(s)


def build(key):
    hand = os.path.join(HERE, 'hand', key)
    conf = json.loads(rd(os.path.join(hand, 'conf.json')))
    chdir = os.path.join(ROOT, conf['src'])
    for name in sorted(os.listdir(hand)):
        if '.tpl.' not in name:
            continue
        s = rd(os.path.join(hand, name))
        for ph, spec in conf.get('embed', {}).items():
            if isinstance(spec, str):
                spec = {'file': spec}
            fs = spec['file'] if isinstance(spec['file'], list) else [spec['file']]
            paths = [os.path.join(chdir, f[2:]) if f.startswith('@/') else os.path.join(hand, f) for f in fs]
            if spec.get('flatten'):
                src = flatten(paths)
            else:
                src = '\n'.join(rd(p).rstrip() for p in paths)
            if spec.get('strip_export'):
                src = re.sub(r'^export (default )?', '', src, flags=re.M)
            if spec.get('strip_import'):
                src = re.sub(r'^import [^\n]*\n', '', src, flags=re.M)
            if spec.get('escape_html'):
                src = html.escape(src, quote=False)  # <textarea> の中に入れるとき
            if spec.get('json'):
                # JS の中に文字列として入れるとき（.ts のコードを、ページで TsLab.strip してから動かすなど）。</script> で切れないよう < も \u003c に
                src = json.dumps(src.rstrip(), ensure_ascii=False).replace('<', '\\u003c')
            s = s.replace(f'/*@{ph}@*/', src.rstrip())
        wr(os.path.join(hand, name.replace('.tpl.', '.')), s)
    subprocess.run([sys.executable, os.path.join(HERE, 'gen.py'), chdir, hand], check=True)
    out = os.path.join(chdir, 'html')
    if not conf.get('readme_hand'):
        # html/README.md は readme_tpl.md と items.md から作る。hand/<key>/README.md には、このフォルダの説明を置く
        wr(os.path.join(out, 'README.md'), make_readme(key, conf, chdir, hand))
        wr(os.path.join(hand, 'README.md'), HAND_README.format(name=conf.get('name', key), src=conf['src']))


IMPORT_RE = re.compile(r"^import\s+(type\s+)?(.*?)\s*from\s+'([^']+)';?[ \t]*$", re.M | re.S)


def flatten(paths):
    """'./' の import をたどって、読まれるファイルから順に1つにつなぐ（'flatten': true）。
    export を外し、'./' 以外の import（react など）は、モジュールごとに1行にまとめて先頭に置く。"""
    seen, parts, ext = set(), [], {}
    def visit(p):
        p = os.path.normpath(p)
        if p in seen:
            return
        seen.add(p)
        src = rd(p)
        for m in IMPORT_RE.finditer(src):
            is_type, what, mod = m.group(1), m.group(2), m.group(3)
            if mod.startswith('.'):
                visit(os.path.join(os.path.dirname(p), mod))
                continue
            e = ext.setdefault(mod, {'default': None, 'names': []})
            named = re.search(r'\{([^}]*)\}', what, re.S)
            default = re.sub(r'\{[^}]*\}', '', what, flags=re.S).replace(',', '').strip()
            if default and not is_type:
                e['default'] = default
            if named:
                for n in [x.strip() for x in named.group(1).split(',') if x.strip()]:
                    n = f'type {n}' if is_type and not n.startswith('type ') else n
                    if n not in e['names']:
                        e['names'].append(n)
        body = IMPORT_RE.sub('', src)
        body = re.sub(r'^export\s+default\s+(?=(async\s+)?function|class)', '', body, flags=re.M)
        body = re.sub(r'^export\s+(?=(async\s+)?function|class|const|let|type|interface)', '', body, flags=re.M)
        body = re.sub(r'^export\s*\{[^}]*\};?[ \t]*$', '', body, flags=re.M)
        parts.append(re.sub(r'\n{3,}', '\n\n', body).strip())
    for p in paths:
        visit(p)
    head = []
    for mod, e in ext.items():
        left = ', '.join(x for x in [e['default'], f"{{ {', '.join(e['names'])} }}" if e['names'] else None] if x)
        head.append(f"import {left} from '{mod}';")
    return '\n'.join(head) + ('\n\n' if head else '') + '\n\n'.join(parts)


HAND_README = '''# {name}の HTML 版の元

`{src}/html/` を作るときに使う、手で書いたものです。作り直すときは `html-assets/gen/` で `python3 build.py <このフォルダの名前>` を打ちます（このファイルも作り直されます）。

| ファイル | 中身 |
| --- | --- |
| `conf.json` | 章のフォルダの場所（`src`）、使う共通の部品（`scripts`）、埋め込むファイル（`embed`） |
| `glossary.txt` | 用語集（1行に1語） |
| `figs.html`（`figs.tpl.html`） | 本文に差し込む図と実験室。`<!--@ after block: "…" -->` などで場所を決める |
| `lab.tpl.js`（`lab.js`） | 図と実験室の動き。`/*@名前@*/` に、`embed` で決めたファイルの中身が入る |
| `items.md` | `html/README.md` の「足したもの」の箇条書き |
| `*.css` | その章の図だけの見た目（あれば） |
'''


def make_readme(key, conf, chdir, hand):
    html = rd(os.path.join(chdir, 'html', 'index.html'))
    m = re.match(r'ch(\d+)', key)
    title = f'第{int(m.group(1))}章' if m else '成果物'
    items = rd(os.path.join(hand, 'items.md')).strip() if os.path.exists(os.path.join(hand, 'items.md')) else ''
    part = re.match(r'part(\d\d)', conf['src']).group(1)
    predict = '- 式と結果の表: 結果を隠してあります。先に結果を予想してから **予想してから押す** を押して確かめます\n' if 'class="predict' in html else ''
    jslab = '、ブラウザの中で JavaScript を動かす `js-lab.js`' if 'js-lab.js' in conf.get('scripts', []) else ''
    t = rd(os.path.join(HERE, 'readme_tpl.md' if m else 'readme_project_tpl.md'))
    if 'class="sim' not in html:  # 再生するターミナルが1つも無いページ（第13部の成果物など）
        t = '\n'.join(l for l in t.split('\n') if not l.startswith('- 実行結果の再生'))
    return (t.replace('@TITLE@', title).replace('@PART@', f'第{int(part)}部').replace('@WHAT@', conf.get('what', '')).replace('@ITEMS@', items).replace('@PREDICT@', predict)
             .replace('@KEY@', key).replace('@JSLAB@', jslab).replace('@WORK@', conf.get('work', f'~/dev/part{part}/'))
             .replace('@NOTES@', ''.join(f'- {n}\n' for n in conf.get('notes', []))))


def main(argv):
    hand_root = os.path.join(HERE, 'hand')
    keys = sorted(k for k in os.listdir(hand_root) if os.path.isdir(os.path.join(hand_root, k)))
    if argv[:1] == ['--all']:
        todo = keys
    elif argv[:1] == ['--part']:
        n = int(argv[1])
        todo = [k for k in keys if json.loads(rd(os.path.join(hand_root, k, 'conf.json')))['src'].startswith(f'part{n:02d}-')]
    else:
        todo = [a for a in argv if not a.startswith('--')]
    for k in todo:
        build(k)
    # 教材全体を探す索引（html-assets/search-index.js）も作り直す。--no-index で飛ばせる
    if todo and '--no-index' not in argv:
        subprocess.run([sys.executable, os.path.join(HERE, 'search.py')], check=True)


if __name__ == '__main__':
    main(sys.argv[1:])
