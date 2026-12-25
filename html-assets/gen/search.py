#!/usr/bin/env python3
"""教材全体を探すための索引 html-assets/search-index.js を作る（作り直す）。
使い方（このフォルダで）: python3 search.py
build.py の後に動かす（build.py --all・--part は最後に自分で呼ぶ）。
読むのは、できあがった partNN-*/*/html/index.html（手で書いた第5章も含む）と chNN.js の GLOSSARY。
索引に入れるもの:
  - 本文の見出し（h2・h3 の id があるもの）と、次の見出しまでの文（コードも含む）
  - 練習問題（.ex の id）の問題文（解答の <details class="ans"> の中は入れない。見出しだけ）
  - 用語集の1語ずつ（どの節で説明しているか）
file:// で開いても読めるように、JSON ではなく <script> で読む JS にする（window.COURSE_SEARCH）。"""
import glob
import json
import os
import re
import subprocess
from html.parser import HTMLParser

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'html-assets', 'search-index.js')

SKIP_TAGS = {'script', 'style', 'textarea', 'svg', 'template', 'select', 'button'}
VOID = {'br', 'img', 'input', 'hr', 'meta', 'link', 'wbr', 'source', 'col', 'area', 'base', 'embed', 'param', 'track'}
BLOCK = {'p', 'li', 'tr', 'pre', 'h2', 'h3', 'h4', 'div', 'table', 'details', 'summary', 'td', 'th', 'br', 'figcaption'}


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []          # [(tag, attrs)]
        self.view = None
        self.entries = []        # {kind, id, title, text:[]}
        self.cur = None
        self.head = None         # 見出しの文字を集めている途中 [tag, id, [文字], depth]
        self.skip = 0            # SKIP_TAGS の中
        self.ans = 0             # 解答の <details class="ans"> の中
        self.title = ''
        self.crumb = ''
        self._in = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in VOID:
            if tag == 'br':
                self._text(' ')
            return
        self.stack.append((tag, a))
        cls = a.get('class', '') or ''
        if tag == 'title':
            self._in = 'title'
        if tag == 'div' and 'crumb' in cls.split():
            self._in = 'crumb'
        if tag == 'section' and a.get('data-view'):
            self.view = a['data-view']
            self.cur = None
        if tag in SKIP_TAGS:
            self.skip += 1
        if tag == 'details' and 'ans' in cls.split():
            self.ans += 1
        if self.view == 'text' and tag in ('h2', 'h3') and a.get('id') and not self.skip:
            self.head = [tag, a['id'], [], len(self.stack)]
        if self.view == 'exercises' and tag == 'div' and 'ex' in cls.split() and a.get('id'):
            self.cur = {'kind': 'ex', 'id': a['id'], 'title': '', 'text': []}
            self.entries.append(self.cur)
        if self.view == 'exercises' and tag == 'h3' and self.cur and self.cur['kind'] == 'ex' and not self.cur['title']:
            self.head = ['h3', None, [], len(self.stack)]
        if tag in BLOCK:
            self._text(' ')

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        # 閉じ忘れに強くする: 同じ名前のものまで戻る
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                break
        else:
            return
        while len(self.stack) > i:
            t, a = self.stack.pop()
            cls = (a.get('class', '') or '').split()
            if t == 'span' and ({'hands', 'badge'} & set(cls)):
                if self.head is not None:
                    self.head[2].append(' ')
                else:
                    self._text(' ')
            if t in SKIP_TAGS:
                self.skip -= 1
            if t == 'details' and 'ans' in cls:
                self.ans -= 1
            if t in ('title', 'div') and self._in:
                if t == 'title' or 'crumb' in cls:
                    self._in = None
            if t == 'section' and a.get('data-view'):
                self.view = None
                self.cur = None
            if self.head and t == self.head[0] and len(self.stack) + 1 == self.head[3]:
                tag_, hid, buf, _ = self.head
                title = norm(''.join(buf))
                self.head = None
                if hid:
                    self.cur = {'kind': tag_, 'id': hid, 'title': title, 'text': []}
                    self.entries.append(self.cur)
                elif self.cur:
                    self.cur['title'] = title
        if tag in BLOCK:
            self._text(' ')

    def handle_data(self, data):
        if self._in == 'title':
            self.title += data
        elif self._in == 'crumb':
            self.crumb += data
        if self.skip:
            return
        if self.head is not None:
            self.head[2].append(data)
            return
        if self.ans:
            return
        self._text(data)

    def _text(self, s):
        if self.cur is not None and self.head is None and not self.skip:
            self.cur['text'].append(s)


def norm(s):
    return re.sub(r'\s+', ' ', s).strip()


HANDS = re.compile(r'^手を動かす\s*')


def clean_title(t):
    t = HANDS.sub('', t)
    t = re.sub(r'\s*(やった|できた)$', '', t)
    return t.strip()


def read_glossary(js_path):
    if not os.path.exists(js_path):
        return []
    src = open(js_path, encoding='utf-8').read()
    i = src.find('const GLOSSARY = [')
    if i < 0:
        return []
    code = ('const fs=require("fs");const s=fs.readFileSync(process.argv[1],"utf8");'
            'const i=s.indexOf("const GLOSSARY = [")+"const GLOSSARY = ".length;'
            'let d=0,j=i,q=null;for(;j<s.length;j++){const c=s[j];'
            'if(q){if(c==="\\\\"){j++;continue}if(c===q)q=null;continue}'
            'if(c==="\\""||c==="\'"||c==="`"){q=c;continue}'
            'if(c==="[")d++;else if(c==="]"){d--;if(d===0)break}}'
            'const g=eval(s.slice(i,j+1));process.stdout.write(JSON.stringify(g));')
    out = subprocess.run(['node', '-e', code, js_path], check=True, capture_output=True, text=True).stdout
    return json.loads(out)


def strip_tags(s):
    return norm(re.sub(r'<[^>]+>', '', s or '').replace('&lt;', '<').replace('&gt;', '>').replace('&amp;', '&').replace('&quot;', '"'))


def page_order(rel):
    part = int(re.match(r'part(\d+)', rel).group(1))
    m = re.match(r'part\d+-[^/]+/ch(\d+)', rel)
    return (part, int(m.group(1)) if m else 999, rel)


def main():
    pages = sorted((os.path.relpath(p, ROOT).replace(os.sep, '/') for p in glob.glob(os.path.join(ROOT, 'part*', '*', 'html', 'index.html'))), key=page_order)
    out_pages, secs, terms = [], [], []
    for pi, rel in enumerate(pages):
        p = Page()
        p.feed(open(os.path.join(ROOT, rel), encoding='utf-8').read())
        crumb = norm(p.crumb)
        part_title = crumb.split('／')[0].strip()
        m = re.match(r'part\d+-[^/]+/ch(\d+)', rel)
        short = f'第{int(m.group(1))}章' if m else '成果物'
        out_pages.append([rel, part_title, norm(p.title), short])
        for e in p.entries:
            title = clean_title(e['title'])
            text = norm(''.join(e['text']))
            if not title and not text:
                continue
            kind = {'h2': 's', 'h3': 's', 'ex': 'e'}[e['kind']]
            secs.append([pi, e['id'], title, text, kind, 1 if e['kind'] == 'h2' else 2])
        js = glob.glob(os.path.join(ROOT, os.path.dirname(rel), '*.js'))
        js = [j for j in js if re.search(r'/(ch\d+|[a-z0-9-]+)\.js$', j) and 'const GLOSSARY' in open(j, encoding='utf-8').read()]
        for g in (read_glossary(js[0]) if js else []):
            terms.append([pi, g.get('term', ''), g.get('en', ''), [x for x in g.get('match', []) if x], strip_tags(g.get('short', '')),
                          (g.get('ref') or '').lstrip('#'), g.get('refLabel', ''), 0 if g.get('mark', True) else 1])
    data = {'pages': out_pages, 'secs': secs, 'terms': terms}
    body = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write('/* 教材全体を探すための索引（html-assets/gen/search.py が作る。手で直さない）。\n'
                '   pages = [ページの場所, 部, 題名, 短い名前]、secs = [ページ, id, 見出し, 文, s=本文・e=練習問題, 見出しの深さ]、\n'
                '   terms = [ページ, 用語, 英語, 探す文字, 短い説明, 説明している節の id, 節の名前, 1=その章の主題] */\n')
        f.write('window.COURSE_SEARCH = ' + body + ';\n')
    # 前の章・次の章へのリンク用の、小さなページの一覧（章のページは毎回これだけを読む）
    with open(os.path.join(ROOT, 'html-assets', 'course-pages.js'), 'w', encoding='utf-8') as f:
        f.write('/* 教材の全部のページを、読む順に並べたもの（html-assets/gen/search.py が作る。手で直さない）。\n'
                '   [ページの場所, 部, 題名, 短い名前]。course.js が「← 前の章」「次の章 →」に使う */\n')
        f.write('window.COURSE_PAGES = ' + json.dumps(out_pages, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(f'search-index.js: {len(out_pages)} pages, {len(secs)} sections, {len(terms)} terms, {os.path.getsize(OUT) // 1024} KB')


if __name__ == '__main__':
    main()
