#!/usr/bin/env python3
# 章の Markdown（本文・練習問題・模範解答・サンプル）から、章の html/（index.html・chNN.js・chNN.css・README.md）を作る。
# ふつうは build.py から呼ぶ（使い方は README.md）。直接なら: python3 gen.py <章のフォルダ> <hand のフォルダ>
#   hand のフォルダ: chNN.js（/*@AUTO_SIMS@*/ を置く）、chNN.css、figs.html（図の差し込み）、conf.json
import json
import os
import re
import sys

from md import Block, esc, inline, parse, plain

CHAPTER_DIR_RE = re.compile(r'^(ch\d+|project)-[\w-]+$')
SKIP_DIRS = {'node_modules', 'dist', '.next', '.next-test', 'coverage', 'test-results', 'playwright-report', '.vite', 'html', '.mini-s3', '.git'}
IMG_EXT = ('.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.ico')
BIN_EXT = IMG_EXT + ('.gz', '.zip', '.db', '.sqlite', '.woff', '.woff2', '.pdf')

ERR_RE = re.compile(r'^(Uncaught |[A-Z][A-Za-z]*Error\b[: ]|zsh: |✖|\[NG\]|エラー:|Error \[|node:internal|\s+throw |    at )')


class Ctx:
    def __init__(self, chdir, where):
        self.chdir = chdir      # 章のフォルダ
        self.where = where      # 'text' / 'exercises' / 'solutions' / 'samples'
        self.sims = {}
        self.sim_seq = {}
        self.section = 'intro'
        self.secnum = ''
        self.sectitle = ''
        self.try_seq = {}
        self.file_ids = set()
        self.heading_shift = 0


def file_id(rel):
    return 'f-' + re.sub(r'[^A-Za-z0-9]+', '-', rel).strip('-').lower()


def make_linker(ctx):
    base = {'text': '', 'exercises': 'exercises/', 'solutions': 'solutions/', 'samples': 'samples/'}[ctx.where]
    chname = os.path.basename(ctx.chdir)

    def linker(href):
        if href.startswith(('http://', 'https://', '#', 'mailto:')):
            return href
        frag = ''
        if '#' in href:
            href, frag = href.split('#', 1)
            frag = '#' + frag
        rel = os.path.normpath(os.path.join(base, href)) if href else base.rstrip('/')
        rel = rel.replace('\\', '/')
        if rel in ('README.md', '.'):
            return '#text'
        if rel in ('exercises/README.md', 'solutions/README.md', 'exercises', 'solutions'):
            return '#exercises'
        if rel in ('samples/README.md', 'samples'):
            return '#samples'
        fid = file_id(rel)
        if fid in ctx.file_ids:
            return '#' + fid
        # フォルダ（samples/try/ など）なら、その中の最初のファイル
        for f in sorted(ctx.file_ids):
            if f.startswith(fid + '-'):
                return '#' + f
        m = re.match(r'^\.\./([\w-]+)/README\.md$', rel)
        if m and CHAPTER_DIR_RE.match(m.group(1)):
            return f'../../{m.group(1)}/html/index.html' + frag
        m = re.match(r'^\.\./\.\./(part\d\d-[\w-]+)/([\w-]+)/README\.md$', rel)
        if m and CHAPTER_DIR_RE.match(m.group(2)):
            return f'../../../{m.group(1)}/{m.group(2)}/html/index.html' + frag
        if rel == '../README.md':
            return '../../README.md'
        # それ以外は、章のフォルダから見た場所（html/ の1つ上）
        return '../' + rel + frag

    return linker


# ---------------------------------------------------------------- コードとターミナル
def classify_sh(text):
    """$ の行があり、出力の行もあれば、再生するターミナルにする"""
    lines = text.split('\n')
    has_cmd = any(l.startswith('$ ') or l == '$' for l in lines)
    has_out = any(l.strip() and not l.startswith('$ ') and not re.match(r'^#\s', l) for l in lines)
    return has_cmd and has_out


def sim_steps(text):
    lines = text.split('\n')
    panes = []
    cur = 0
    steps = []
    repl = False
    for l in lines:
        m = re.match(r'^#\s*(ターミナル\s*\d.*)$', l)
        if m:
            name = m.group(1).strip()
            key = re.match(r'ターミナル\s*\d', name).group(0)
            found = [i for i, p in enumerate(panes) if p.startswith(key)]
            if found:
                cur = found[0]
            else:
                panes.append(name)
                cur = len(panes) - 1
            repl = False
            continue
        if not panes:
            panes.append('ターミナル')
        if l.startswith('$ ') or l == '$':
            cmd = l[2:]
            cm = re.match(r'^(.*?)(\s{2,}#\s*(.*))$', cmd)
            note = None
            if cm:
                cmd, note = cm.group(1), cm.group(3)
            steps.append([cur, '$', cmd])
            steps.append([cur, 'w', 250])
            if note:
                steps.append([cur, 'n', note])
            repl = cmd.strip() == 'node'
            continue
        if repl and l.startswith('> '):
            body = l[2:]
            cm = re.match(r'^(.*?)(\s{2,}//\s*(.*))$', body)
            steps.append([cur, '>', body])
            continue
        if l.strip() == '^C':
            steps.append([cur, 'i', '^C'])
            continue
        m2 = re.match(r'^(.*?)\s+←\s*(.*)$', l)
        if m2 and l.strip():
            steps.append([cur, 'h', m2.group(1)])
            steps.append([cur, 'n', m2.group(2)])
            continue
        steps.append([cur, 'e' if ERR_RE.match(l) else 'o', l])
    # 最後の空行を落とす
    while steps and steps[-1][1] == 'o' and steps[-1][2] == '':
        steps.pop()
    return panes or ['ターミナル'], steps


def repl_steps(text):
    steps = []
    for l in text.split('\n'):
        if l.startswith('> ') or l == '>':
            steps.append([0, '>', l[2:]])
            steps.append([0, 'w', 150])
        else:
            steps.append([0, 'e' if ERR_RE.match(l) else 'o', l])
    return ['REPL（node と打って起動したもの）'], steps


def add_sim(ctx, panes, steps, first):
    sid = ctx.section
    k = ctx.sim_seq.get(sid, 0) + 1
    ctx.sim_seq[sid] = k
    key = f'{ctx.where[:2]}-{sid}-{k}'
    label = (ctx.secnum + ' ' if ctx.secnum else '') + first
    ctx.sims[key] = {'label': label.strip(), 'panes': panes, 'steps': steps}
    return f'<div class="sim" data-sim="{esc(key)}"></div>'


ARROW_RE = re.compile(r'^(.*?\S)\s+→\s+(.*)$')


def predict_html(text):
    rows = []
    for l in text.split('\n'):
        if not l.strip():
            continue
        m = ARROW_RE.match(l)
        if m:
            rows.append(f'<tr><td><code>{esc(m.group(1))}</code></td><td><button type="button" class="reveal" aria-expanded="false">予想してから押す</button><code class="answer" hidden>{esc(m.group(2))}</code></td></tr>')
        else:
            rows.append(f'<tr class="setup"><td colspan="2"><code>{esc(l)}</code></td></tr>')
    return ('<div class="predict"><div class="predict-head"><span>式と結果（REPL に打って確かめる）</span>'
            '<button type="button" class="btn reveal-all">結果をすべて見る</button></div>'
            f'<div class="tbl"><table>{"".join(rows)}</table></div></div>')


def code_html(b, ctx):
    lang = b.lang
    text = b.text.rstrip('\n')
    if lang in ('js', 'javascript', 'mjs', 'cjs'):
        return f'<pre class="code js">{esc(text)}</pre>'
    if lang in ('ts', 'typescript', 'tsx', 'jsx'):
        cap = {'tsx': 'TSX', 'jsx': 'JSX'}.get(lang, 'TypeScript')
        return f'<pre class="code js" data-cap="{cap}">{esc(text)}</pre>'
    if lang in ('sql', 'psql', 'sqlite'):
        return f'<pre class="code sql" data-cap="SQL">{esc(text)}</pre>'
    if lang == 'json':
        return f'<pre class="code js" data-cap="JSON">{esc(text)}</pre>'
    if lang in ('sh', 'bash', 'zsh', 'shell'):
        if classify_sh(text):
            panes, steps = sim_steps(text)
            first = next((s[2] for s in steps if s[1] == '$'), '')
            return add_sim(ctx, panes, steps, first)
        return f'<pre class="code sh">{esc(text)}</pre>'
    if lang == 'markdown':
        return f'<pre class="code sh-file" data-cap="Markdown">{esc(text)}</pre>'
    if lang:
        return f'<pre class="code sh-file" data-cap="{esc(lang)}">{esc(text)}</pre>'
    lines = [l for l in text.split('\n') if l.strip()]
    if lines and all(l.startswith('>') for l in lines[:1]) and sum(1 for l in lines if l.startswith('> ')) >= 1 and ctx.where in ('text', 'exercises', 'solutions'):
        panes, steps = repl_steps(text)
        first = next((s[2] for s in steps if s[1] == '>'), 'REPL')
        return add_sim(ctx, panes, steps, 'REPL: ' + first[:30])
    if lines and sum(1 for l in lines if ARROW_RE.match(l)) >= max(1, (len(lines) * 3) // 5) and ctx.where == 'text':
        return predict_html(text)
    if any(l.startswith('$ ') for l in lines):
        if classify_sh(text):
            panes, steps = sim_steps(text)
            first = next((s[2] for s in steps if s[1] == '$'), '')
            return add_sim(ctx, panes, steps, first)
        return f'<pre class="code sh">{esc(text)}</pre>'
    return f'<pre class="code sh">{esc(text)}</pre>'


# ---------------------------------------------------------------- ブロックを HTML に
def render(blocks, ctx, top=False):
    """blocks を HTML にする。top=True なら、[(html, block)] を返す（差し込みのため）"""
    out = []
    linker = make_linker(ctx)
    for b in blocks:
        h = render_block(b, ctx, linker)
        if h is not None:
            out.append((h, b))
    if top:
        return out
    return '\n'.join(h for h, _ in out)


def table_html(rows, linker):
    head, *body = rows
    th = ''.join(f'<th>{inline(c, linker)}</th>' for c in head)
    trs = ''.join('<tr>' + ''.join(f'<td>{inline(c, linker)}</td>' for c in r) + '</tr>' for r in body)
    return f'<div class="tbl"><table><tr>{th}</tr>{trs}</table></div>'


def para_html(text, ctx, linker):
    t = text
    m = re.match(r'^\*\*手を動かす\*\*[:：]\s*(.*)$', t, re.S)
    if m and ctx.where == 'text':
        sid = ctx.section
        k = ctx.try_seq.get(sid, 0) + 1
        ctx.try_seq[sid] = k
        did = sid if k == 1 else f'{sid}-t{k}'
        body = inline(m.group(1), linker).replace('\n', '<br>\n') if False else inline(m.group(1), linker)
        return (f'<div class="try" id="try-{did}"><p><span class="hands">手を動かす</span>{body}</p>'
                f'<label class="check"><input type="checkbox" data-done="{did}">やった</label></div>')
    return f'<p>{inline(t, linker)}</p>'


HANDS_H_RE = re.compile(r'^(\d+\.(?:\d+)?)\s+手を動かす[:：]\s*(.*)$', re.S)


def hands_heading(h, b, ctx, sid=None):
    """「## N. 手を動かす: …」「### N.M 手を動かす: …」の見出しに、印と「やった」のチェックボックスを付ける
    （段落の「**手を動かす**: …」と同じ見た目。ch05 の手書きの HTML とも同じ形）。
    同じ節の中の段落の「手を動かす」は、印の名前がぶつからないよう -t2 から数える。"""
    m = HANDS_H_RE.match(b.text.strip())
    if not m or ctx.where != 'text':
        return h
    sid = sid or ctx.section
    mt = re.match(r'^<(h[23]) ([^>]*)>', h)
    tag, attrs = mt.group(1), mt.group(2)
    ctx.try_seq[sid] = max(ctx.try_seq.get(sid, 0), 1)
    return (f'<{tag} {attrs}><span class="hands">手を動かす</span>{esc(m.group(1))} {inline(m.group(2), make_linker(ctx))}'
            f'<label class="check"><input type="checkbox" data-done="{sid}">やった</label></{tag}>')


def render_block(b, ctx, linker):
    if b.kind == 'para':
        return para_html(b.text, ctx, linker)
    if b.kind == 'code':
        return code_html(b, ctx)
    if b.kind == 'table':
        return table_html(b.rows, linker)
    if b.kind == 'hr':
        return None
    if b.kind == 'list':
        tag = 'ol' if b.ordered else 'ul'
        lis = []
        for num, kids in b.items:
            inner = render(kids, ctx)
            # 1つの段落だけなら <p> を外す
            if len(kids) == 1 and kids[0].kind == 'para' and inner.startswith('<p>'):
                inner = inner[3:-4]
            elif kids and kids[0].kind == 'para' and inner.startswith('<p>'):
                first_end = inner.index('</p>')
                inner = inner[3:first_end] + inner[first_end + 4:]
            lis.append(f'<li>{inner}</li>')
        start = ''
        if b.ordered:
            s = int(b.items[0][0].rstrip('.'))
            if s != 1:
                start = f' start="{s}"'
        return f'<{tag}{start}>' + ''.join(lis) + f'</{tag}>'
    if b.kind == 'quote':
        kids = b.children
        cls = 'note'
        title = ''
        if kids and kids[0].kind == 'para':
            t = kids[0].text
            m = re.match(r'^\*\*([^*]{1,12})\*\*[:：]?\s*(.*)$', t, re.S)
            if m:
                title = m.group(1)
                rest = m.group(2).strip()
                kids = ([Block('para', rest, text=rest)] if rest else []) + kids[1:]
                if title in ('注意',):
                    cls = 'note warn'
                elif title in ('読み方',):
                    cls = 'note tip'
        inner = render(kids, ctx)
        th = f'<span class="note-title">{esc(title)}</span>' if title else ''
        return f'<div class="{cls}">{th}{inner}</div>'
    if b.kind == 'heading':
        lvl = min(6, b.level + ctx.heading_shift)
        return f'<h{lvl}>{inline(b.text, linker)}</h{lvl}>'
    return None


# ---------------------------------------------------------------- 本文
SPECIAL_H2 = {
    'この章で学ぶことを、後でどこで使うか': ('later', None),
    'この成果物で身につくことを、後でどこで使うか': ('later', None),
    'まとめ': ('summary', 'まとめ'),
    '練習問題': ('practice', '練習問題へ'),
    '参考資料': ('refs', '参考資料'),
}


def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def split_title(md_text):
    lines = md_text.split('\n')
    title = lines[0].lstrip('# ').strip()
    return title, lines[1:]


def build_text(chdir, ctx, conf, figs):
    title, lines = split_title(read(os.path.join(chdir, 'README.md')))
    blocks = parse(lines)
    # 最後の「前: ... ／ 次: ...」の段落
    pager_html = ''
    if blocks and blocks[-1].kind == 'para' and re.match(r'^(前|教材)', blocks[-1].text):
        pager_html = pager_from(blocks.pop().text, make_linker(ctx))
    out = []
    ctx.section, ctx.secnum = 'intro', ''
    out.append(('<h2 id="intro" data-toc="はじめに">はじめに</h2>', None))
    first_para = True
    used_note = False
    xseq = 0
    for b in blocks:
        if b.kind == 'heading' and b.level == 2:
            t = plain(b.text)
            m = re.match(r'^(\d+)\.\s*(.*)$', t)
            if m:
                ctx.section = f's{m.group(1)}'
                ctx.secnum = f'{m.group(1)}節'
                ctx.sectitle = m.group(2)
                h = f'<h2 id="{ctx.section}" data-toc="{esc(t)}">{inline(b.text, make_linker(ctx))}</h2>'
            elif t in SPECIAL_H2:
                sid, toc = SPECIAL_H2[t]
                ctx.section, ctx.secnum = sid, ''
                if toc is None:
                    h = f'<h3 id="{sid}">{esc(t)}</h3>'
                else:
                    h = f'<h2 id="{sid}" data-toc="{esc(toc)}">{esc(t)}</h2>'
            else:
                xseq += 1
                ctx.section, ctx.secnum = f'x{xseq}', ''
                h = f'<h2 id="x{xseq}" data-toc="{esc(t)}">{inline(b.text, make_linker(ctx))}</h2>'
            h = hands_heading(h, b, ctx)
            out.append((h, b))
            continue
        if b.kind == 'heading' and b.level == 3:
            t = plain(b.text)
            m = re.match(r'^(\d+)\.(\d+)\s+(.*)$', t)
            if m:
                sid = f's{m.group(1)}-{m.group(2)}'
                ctx.section = sid
                ctx.secnum = f'{m.group(1)}.{m.group(2)}節'
            else:
                xseq += 1
                sid = f'{ctx.section.split("-")[0]}-x{xseq}'
            out.append((hands_heading(f'<h3 id="{sid}">{inline(b.text, make_linker(ctx))}</h3>', b, ctx, sid), b))
            continue
        h = render_block(b, ctx, make_linker(ctx))
        if h is None:
            continue
        if ctx.section == 'intro':
            if b.kind == 'para' and first_para:
                h = h.replace('<p>', '<p class="lead">', 1)
                first_para = False
            if b.kind == 'quote' and not used_note:
                out.append((usage_note(conf), None))
                used_note = True
        out.append((h, b))
    if not used_note:
        out.insert(1, (usage_note(conf), None))
    html = apply_figs(hint_items(whyify(out)), figs, 'text')
    return title, html + '\n' + pager_html


def usage_note(conf):
    extra = conf.get('usage_extra', '')
    return f'''<div class="note">
<span class="note-title">このページの使い方</span>
<ul>
<li>このページは、章の <code>README.md</code>・練習問題・模範解答・サンプルを1つにまとめ、<strong>動く図</strong>、<strong>試せる部品</strong>、<strong>実行結果の再生</strong>を足したものです。黒い枠の「ターミナル」は、<b>▶ 動かす</b>を押すと、コマンドを打って結果が出る様子を再生します。本物ではないので、<strong>実際の Mac のターミナルでも必ず打ってください</strong>。</li>
<li>「手を動かす」と練習問題には印（<b>やった</b> / <b>できた</b>）を付けられます。印はこのブラウザにだけ保存されます。</li>
<li>「式と結果」の表は、<b>予想してから押す</b>で結果が出ます。先に自分で予想するか、REPL に打ってから押してください。</li>
<li>点線が付いた語に触れると、短い説明が出ます。上のタブの「用語集」で一覧を見られます。</li>
<li>広い画面では、タブの右の<b>本文と並べて見る</b>で、左に本文、右に練習問題を並べられます。</li>
<li>前の章で学んだことを見返したいときは、右上の<b>教材全体を探す</b>（キーボードなら <kbd>/</kbd>）で、全部の章の本文・練習問題・用語集から探せます。</li>{extra}
</ul>
</div>'''


def pager_from(text, linker):
    links = re.findall(r'\[([^\]]+)\]\(([^)]+)\)', text)
    parts = re.split(r'\s*／\s*', text)
    prev_l = next_l = None
    for p in parts:
        m = re.search(r'\[([^\]]+)\]\(([^)]+)\)', p)
        if not m:
            continue
        label, href = m.group(1), linker(m.group(2))
        if p.startswith('前') and prev_l is None:
            prev_l = f'<a href="{esc(href)}">← 前: {esc(label)}</a>'
        elif p.startswith('次') or '次' in p[:4]:
            next_l = f'<a href="{esc(href)}">次: {esc(label)} →</a>'
        elif p.startswith('教材') or re.match(r'第\d+部', p):
            pass
    return f'<div class="pager">{prev_l or "<span></span>"}{next_l or "<span></span>"}</div>'


# ---------------------------------------------------------------- 図の差し込み
def load_figs(path):
    """figs.html を <!--@ 種類: 条件 --> で区切って読む"""
    if not os.path.exists(path):
        return []
    src = read(path)
    parts = re.split(r'<!--@\s*(.*?)\s*-->\n?', src)
    figs = []
    for k in range(1, len(parts), 2):
        figs.append((parts[k], parts[k + 1].strip()))
    return figs


def apply_figs(out, figs, view):
    items = [(h, b) for h, b in out]
    used = set()
    for idx, (directive, fhtml) in enumerate(figs):
        m = re.match(r'^(after|before|replace)(?:\s+in=(\w+))?\s+(heading|block):\s*(.*)$', directive)
        if not m:
            raise SystemExit(f'差し込みの指示が読めません: {directive}')
        how, inview, what, cond = m.groups()
        if (inview or 'text') != view:
            continue
        cond = cond.strip()
        pos = None
        for k, (h, b) in enumerate(items):
            if what == 'heading':
                if re.search(rf'<h[23] id="{re.escape(cond)}"', h):
                    pos = k
                    break
            else:
                needle = json.loads(cond) if cond.startswith('"') else cond
                if b is not None and needle in b.raw:
                    pos = k
                    break
        if pos is None:
            raise SystemExit(f'差し込む場所が見つかりません: {directive}')
        used.add(idx)
        if how == 'after':
            items.insert(pos + 1, (fhtml, None))
        elif how == 'before':
            items.insert(pos, (fhtml, None))
        else:
            items[pos] = (fhtml, None)
    return '\n'.join(h for h, _ in items)


# ---------------------------------------------------------------- 練習問題と解答
LEVEL_BADGE = {'基本': 'b-basic', '応用': 'b-app', '発展': 'b-adv'}


def split_sections(blocks, level, pat):
    """見出し（level）で区切る。pat に合うものだけを {番号: [ブロック]} にする。前置きは pre"""
    pre, secs, cur = [], {}, None
    order = []
    for b in blocks:
        if b.kind == 'heading' and b.level <= level:
            m = re.match(pat, plain(b.text))
            if b.level == level and m:
                cur = int(m.group(1))
                secs[cur] = [b]
                order.append(cur)
                continue
            if b.level < level or (b.level == level and not m):
                cur = None
                if b.level == level:
                    pre.append(b)
                continue
        if cur is None:
            pre.append(b)
        else:
            secs[cur].append(b)
    return pre, secs, order


def hintify(html_blocks):
    """「ヒント」で始まる段落と、その後の箇条書き・コード（番号付きのヒントは表も）を、隠したヒントにする。
    「ヒント1（使うもの）:」「ヒント2（手順）:」「ヒント3（骨組み）:」のように番号があれば、1つずつ別に隠す"""
    out = []
    k = 0
    while k < len(html_blocks):
        h, b = html_blocks[k]
        m = re.match(r'^ヒント(\d?)(（[^）]*）)?\s*[:：]?', b.text) if (b is not None and b.kind == 'para') else None
        if m:
            label = 'ヒント' + m.group(1) + (m.group(2) or '')
            first = re.sub(r'^<p>ヒント\d?(（[^）]*）)?\s*[:：]?\s*', '<p>', h, count=1)
            inner = [] if first in ('<p></p>', '<p>:</p>') else [first]
            k += 1
            numbered = bool(m.group(1))
            kinds = ('list', 'code', 'table') if numbered else ('list',)
            while k < len(html_blocks) and html_blocks[k][1] is not None and html_blocks[k][1].kind in kinds:
                inner.append(html_blocks[k][0])
                k += 1
            body = '\n'.join(inner)
            out.append(f'<details class="hint"><summary>{esc(label)}</summary><div class="inner">{body}</div></details>')
            continue
        out.append(h)
        k += 1
    return '\n'.join(out)


def hint_items(items):
    """本文（成果物の段階ごとのヒントなど）の「ヒント1（使うもの）:」…を、hintify と同じく隠す。
    番号の付いたヒントだけを扱い、(html, block) の並びのまま返す（図の差し込みの目印を壊さないため）"""
    out = []
    k = 0
    while k < len(items):
        h, b = items[k]
        m = re.match(r'^ヒント(\d)(（[^）]*）)?\s*[:：]', b.text) if (b is not None and b.kind == 'para') else None
        if m:
            group = items[k:k + 1]
            k += 1
            while k < len(items) and items[k][1] is not None and items[k][1].kind in ('list', 'code', 'table'):
                group.append(items[k])
                k += 1
            out.append((hintify(group), group[-1][1]))
            continue
        out.append((h, b))
        k += 1
    return out


WHY_LIST = re.compile(r'^\*\*(なぜ[^*]*)\*\*\s*[:：]\s*$')
WHY_PARA = re.compile(r'^\*\*(なぜ[^*]*)\*\*\s*[:：]\s*(.+)$', re.S)


def whyify(items):
    """本文の「**なぜこの出力になるか**:」（後ろに箇条書き）と「**なぜ**: 説明」を、開いて読む折りたたみにする。
    (html, block) の並びのまま返す（図の差し込みの目印を壊さないため）"""
    out = []
    k = 0
    while k < len(items):
        h, b = items[k]
        if b is not None and b.kind == 'para':
            m = WHY_LIST.match(b.text)
            if m and k + 1 < len(items) and items[k + 1][1] is not None and items[k + 1][1].kind == 'list':
                h2, b2 = items[k + 1]
                out.append((f'<details class="why"><summary>{esc(m.group(1))}</summary><div class="inner">{h2}</div></details>', b2))
                k += 2
                continue
            m = WHY_PARA.match(b.text)
            if m:
                label = m.group(1) if m.group(1) != 'なぜ' else 'なぜ？'
                out.append((f'<details class="why"><summary>{esc(label)}</summary><div class="inner">{re.sub(r'^<p><strong>なぜ[^<]*</strong>\s*[:：]\s*', '<p>', h, count=1)}</div></details>', b))
                k += 1
                continue
        out.append((h, b))
        k += 1
    return out


def build_exercises(chdir, ctx, sctx, conf, figs, chapter_title, sol_files):
    ex_title, ex_lines = split_title(read(os.path.join(chdir, 'exercises', 'README.md')))
    so_title, so_lines = split_title(read(os.path.join(chdir, 'solutions', 'README.md')))
    eblocks = parse(ex_lines)
    sblocks = parse(so_lines)
    pre, probs, order = split_sections(eblocks, 3, r'^問題(\d+)\s*(.*)$')
    spre, sols, _ = split_sections(sblocks, 2, r'^問題(\d+)\s*(.*)$')
    # 前置きの表（問題・種類・テーマ・使うファイル・本文の節）
    info = {}
    table = next((b for b in pre if b.kind == 'table'), None)
    if table:
        head = table.rows[0]
        for r in table.rows[1:]:
            row = dict(zip(head, r))
            num = re.sub(r'\D', '', row.get('問題', ''))
            if num:
                info[int(num)] = row
    lk = make_linker(ctx)
    out = [f'<h2 id="ex-top" data-toc="問題の一覧">{esc(ex_title)}</h2>']
    # 前置き（表は、リンク付きの表に作り直す）
    ctx.section, ctx.secnum = 'ex', ''
    pre_items = []
    for b in pre:
        if b is table:
            rows = ['<tr><th>問題</th><th>種類</th><th>テーマ</th><th>本文の節</th></tr>']
            for n in order:
                row = info.get(n, {})
                kind = row.get('種類', '')
                rows.append(f'<tr><td><a href="#ex{n}">{n}</a></td><td><span class="badge {LEVEL_BADGE.get(kind, "b-basic")}">{esc(kind)}</span></td><td>{inline(row.get("テーマ", ""), lk)}</td><td>{esc(row.get("本文の節", ""))}</td></tr>')
            pre_items.append((f'<div class="tbl"><table class="ex-table">{"".join(rows)}</table></div>', b))
            continue
        if b.kind == 'heading':
            t = plain(b.text)
            if t in ('基本', '応用', '発展'):
                continue
            hid = 'ex-' + str(len(pre_items))
            pre_items.append((f'<h3 id="{hid}" data-toc="{esc(t)}">{inline(b.text, lk)}</h3>', b))
            continue
        h = render_block(b, ctx, lk)
        if h:
            pre_items.append((h, b))
    out.append('\n'.join(h for h, _ in pre_items))
    # 模範解答の確かめ方（solutions/README の前置き。ファイルの表は外す）
    sl = make_linker(sctx)
    spre_html = []
    for b in spre:
        if b.kind == 'table' and any('問題' in ''.join(r) for r in b.rows[1:]):
            continue
        if b.kind == 'para' and re.match(r'^問題は', b.text):
            continue
        if b.kind == 'heading':
            continue
        h = render_block(b, sctx, sl)
        if h:
            spre_html.append(h)
    if spre_html:
        out.append('<h3 id="ex-check" data-toc="模範解答の確かめ方">模範解答の確かめ方</h3>')
        out.append('\n'.join(spre_html))
    out.append('<div class="toolbar"><button class="btn" id="open-all">解答をすべて開く</button><button class="btn" id="close-all">解答をすべて閉じる</button></div>')
    for n in order:
        blocks = probs[n]
        head = blocks[0]
        t = plain(head.text)
        m = re.match(r'^問題(\d+)\s*(.*)$', t)
        name = m.group(2)
        row = info.get(n, {})
        kind = row.get('種類') or ('基本' if n <= 4 else '応用')
        badge = LEVEL_BADGE.get(kind, 'b-basic')
        short = re.sub(r'（[^）]*問題）$', '', name)
        ctx.section, ctx.secnum = f'ex{n}', f'問題{n}'
        body_items = [(render_block(b, ctx, lk), b) for b in blocks[1:]]
        body_items = [(h, b) for h, b in body_items if h]
        body = hintify(body_items)
        sec = (row.get('本文の節', '') or '').replace('、', ', ')
        files = row.get('使うファイル', '')
        meta = f'本文 {esc(sec)}' if sec else ''
        if files:
            meta += (' ／ ' if meta else '') + '使うファイル: ' + inline(files, lk)
        # 解答
        sctx.section, sctx.secnum = f'ex{n}', f'問題{n}'
        sol = sols.get(n, [])
        sctx.heading_shift = 2
        sol_html = render(sol[1:], sctx) if sol else '<p>（解答はありません）</p>'
        sctx.heading_shift = 0
        files_html = ''
        for rel in sol_files.get(n, []):
            files_html += file_block(chdir, rel, in_answer=True)
        out.append(f'''<div class="ex" id="ex{n}">
<h3 data-toc="{n} {esc(short)}"><span class="badge {badge}">{esc(kind)}</span>問題{n} {inline(name, lk)}<label class="check"><input type="checkbox" data-done="ex{n}">できた</label></h3>
{f'<div class="meta">{meta}</div>' if meta else ''}
{body}
<details class="ans"><summary>解答を見る</summary><div class="inner">
{sol_html}
{files_html}
</div></details>
</div>''')
    html = '\n'.join(out)
    return html


def solution_files(chdir):
    """solutions/README の表から、問題の番号 → 解答のファイル（章のフォルダからの場所）"""
    so = read(os.path.join(chdir, 'solutions', 'README.md'))
    res = {}
    for line in so.split('\n'):
        if not line.startswith('|'):
            continue
        cells = [c.strip() for c in line.split('|')]
        if len(cells) > 3 and re.fullmatch(r'\d+(\s*[・、,]\s*\d+)*', cells[1]):
            # 「| 1 | [a.mjs](a.mjs) | … |」の形（問題の番号が最初の列。「5・7」なら最初の問題に入れる）
            nums = [int(x) for x in re.findall(r'\d+', cells[1])]
            links = re.findall(r'\]\(([^)#]+)\)', cells[2])
        elif len(cells) > 3 and re.fullmatch(r'\d+(\s*[・、,〜]\s*\d+)*\s*(（[^）]*）)?', cells[2]):
            # 「| [a.mjs](a.mjs) | 2・3 | … |」の形（ファイルが最初の列、問題の番号が2つ目の列。第2部）
            nums = [int(x) for x in re.findall(r'\d+', re.sub(r'（[^）]*）', '', cells[2]))]
            links = re.findall(r'\]\(([^)#]+)\)', cells[1])
        else:
            nums = [int(x) for x in re.findall(r'問題\s*(\d+)', line)]
            links = re.findall(r'\]\(([^)#]+)\)', cells[1] if len(cells) > 3 else '')
        if not nums or not links:
            continue
        for href in links:
            rel = os.path.normpath(os.path.join('solutions', href))
            full = os.path.join(chdir, rel)
            files = []
            if os.path.isdir(full):
                for root, dirs, fs in os.walk(full):
                    dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
                    for f in sorted(fs):
                        if f == 'README.md':
                            continue
                        files.append(os.path.relpath(os.path.join(root, f), chdir))
            elif os.path.exists(full):
                files.append(rel)
            for nn in nums[:1]:
                res.setdefault(nn, [])
                for f in files:
                    if f not in res[nn]:
                        res[nn].append(f)
    return res


# ---------------------------------------------------------------- ファイル
def lang_of(rel):
    ext = os.path.splitext(rel)[1]
    if ext in ('.mjs', '.cjs', '.js', '.json', '.ts', '.tsx', '.jsx', '.mts', '.cts'):
        return 'js'
    if ext == '.sql':
        return 'sql'
    return 'sh-file'


def file_block(chdir, rel, in_answer=False, desc=''):
    full = os.path.join(chdir, rel)
    raw = open(full, 'rb').read()
    fid = file_id(rel)
    head = f'<h4>{esc(rel)}</h4>' if not in_answer else ''
    if rel.lower().endswith(IMG_EXT):
        img = f'<p class="file-img"><img src="../{esc(rel)}" alt="{esc(rel)}" loading="lazy"></p>'
        return f'<div class="ans-file" id="{fid}">{img}</div>' if in_answer else f'<div class="sample" id="{fid}">{head}{desc}{img}</div>'
    if rel.lower().endswith(BIN_EXT[len(IMG_EXT):]):
        body = f'<p class="file-note">バイナリのファイルなので、中身は表示しません（{len(raw)} バイト）。</p>'
        return f'<div class="ans-file" id="{fid}">{body}</div>' if in_answer else f'<div class="sample" id="{fid}">{head}{desc}{body}</div>'
    try:
        text = raw.decode('utf-8')
    except UnicodeDecodeError:
        text = None
    if text is None:
        body = f'<p class="file-note">Shift_JIS などの UTF-8 でないファイルなので、中身は表示しません（{len(raw)} バイト）。</p>'
    else:
        text = text.rstrip('\n')
        lines = text.split('\n')
        cut = ''
        if rel.endswith(('.log', '.csv')) and len(lines) > 12:
            cut = f'\n…（全 {len(lines)} 行のうち、最初の 12 行）'
            text = '\n'.join(lines[:12])
        body = f'<pre class="code {lang_of(rel)}" data-cap="{esc(rel)}">{esc(text + cut)}</pre>'
        if not in_answer and len(lines) > 45:
            body = f'<details class="code-fold"><summary>コードを見る（{len(lines)} 行）</summary><div class="inner">{body}</div></details>'
    if in_answer:
        return f'<div class="ans-file" id="{fid}">{body}</div>'
    return f'<div class="sample" id="{fid}">{head}{desc}{body}</div>'


def list_files(chdir, sub):
    res = []
    top = os.path.join(chdir, sub)
    if os.path.isfile(top):  # conf の sample_dirs には、ファイルを1つだけ書いてもよい
        return [sub]
    if not os.path.isdir(top):
        return res
    for root, dirs, fs in os.walk(top):
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
        for f in sorted(fs):
            if f in ('.DS_Store', 'package-lock.json') or f.endswith('.tsbuildinfo') or f == 'next-env.d.ts':
                continue
            if f == 'README.md' and root == top:
                continue
            if f == 'README.md':
                continue
            res.append(os.path.relpath(os.path.join(root, f), chdir))
    return res


SAMPLE_LABELS = {'samples': 'samples/ のファイル', 'exercises': 'exercises/ のファイル（練習問題で使う）', 'solutions': 'solutions/ のファイル（完成例）'}


def build_samples(chdir, ctx, figs, chapter_title, sample_dirs=('samples', 'exercises')):
    out = []
    readme = os.path.join(chdir, 'samples', 'README.md')
    if os.path.exists(readme):
        t, lines = split_title(read(readme))
        out.append(f'<h2 id="samples-top" data-toc="サンプルの一覧">{esc(t)}</h2>')
        ctx.section, ctx.secnum = 'samples', ''
        ctx.heading_shift = 1
        out.append(render(parse(lines), ctx))
        ctx.heading_shift = 0
    for sub in sample_dirs:
        files = list_files(chdir, sub)
        if not files:
            continue
        label = SAMPLE_LABELS.get(sub, sub)
        out.append(f'<h3 id="grp-{sub.replace("/", "-")}" data-toc="{esc(label)}">{esc(label)}</h3>')
        for rel in files:
            out.append(file_block(chdir, rel))
    return '\n'.join(out)


# ---------------------------------------------------------------- まとめ
def page(conf, title, text_html, ex_html, sm_html, chkey, tabs):
    tab_html = '\n'.join(f'      <a href="#{k}" data-tab="{k}">{esc(v)}</a>' for k, v in tabs)
    views = [('text', text_html)]
    if ex_html:
        views.append(('exercises', ex_html))
    if sm_html:
        views.append(('samples', sm_html))
    sections = '\n'.join(
        f'<section class="view" id="view-{k}" data-view="{k}"{"" if k == "text" else " hidden"}>\n<article>\n{h}\n</article>\n</section>'
        for k, h in views)
    return f'''<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- この HTML は {conf["dir"]} の README.md・exercises・solutions・samples から作ったものです。
     中身を直すときは、まず Markdown とコードを直し、HTML にも同じ変更を入れてください（html/README.md）。
     共通の見た目と動きは ../../../html-assets/、この章だけのものは {chkey}.css・{chkey}.js にあります。 -->
<title>{esc(title)}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+JP:wght@400;500;700&family=JetBrains+Mono:wght@400;600&display=swap">

<link rel="stylesheet" href="../../../html-assets/course.css">
<link rel="stylesheet" href="{chkey}.css">
</head>
<body>
<header class="top">
  <div class="top-inner">
    <div class="crumb">{esc(conf.get("part_title", ""))} ／ {esc(conf["dir"])}</div>
    <div class="title-row">
      <h1>{esc(title)}</h1>
      <div class="progress" title="「やった」「できた」に付けた印の数（このブラウザにだけ保存されます）">
        <span class="bar"><i id="prog-bar"></i></span><span id="prog-text">0 / 0</span>
      </div>
    </div>
    <nav class="tabs" aria-label="ページの切り替え">
{tab_html}
    </nav>
  </div>
</header>

<div class="wrap">
  <div class="toc-col">
    <button class="btn toc-toggle" id="toc-toggle" aria-expanded="false" aria-controls="toc">目次を開く</button>
    <nav class="toc" id="toc" aria-label="目次"><ol id="toc-list"></ol></nav>
  </div>
  <main>
{sections}
  </main>
</div>

<script src="../../../html-assets/course.js"></script>
{"".join(f'<script src="../../../html-assets/{x}"></script>\n' for x in conf.get("scripts", []))}<script src="{chkey}.js"></script>
</body>
</html>
'''


def main():
    chdir, hand = sys.argv[1], sys.argv[2]
    conf = json.loads(read(os.path.join(hand, 'conf.json')))
    chkey = conf['key']
    conf['dir'] = os.path.basename(os.path.normpath(chdir))
    for d in conf.get('show_dirs', []):
        SKIP_DIRS.discard(d)
    part_readme = os.path.join(os.path.dirname(os.path.normpath(chdir)), 'README.md')
    if os.path.exists(part_readme) and 'part_title' not in conf:
        conf['part_title'] = read(part_readme).split('\n', 1)[0].lstrip('# ').strip()
    m = re.match(r'(第\d+部)', conf.get('part_title', ''))
    conf.setdefault('part_short', m.group(1) if m else '部')
    figs = load_figs(os.path.join(hand, 'figs.html'))
    extra = conf.get('sample_dirs', [])
    for sub, label in extra:
        SAMPLE_LABELS[sub] = label
    all_files = [f for sub in ('samples', 'exercises', 'solutions', *[d for d, _ in extra]) for f in list_files(chdir, sub)]
    ids = {file_id(f) for f in all_files}

    tctx = Ctx(chdir, 'text'); tctx.file_ids = ids
    title, text_html = build_text(chdir, tctx, conf, figs)

    ex_html = sm_html = ''
    ectx = Ctx(chdir, 'exercises'); ectx.file_ids = ids
    sctx = Ctx(chdir, 'solutions'); sctx.file_ids = ids
    mctx = Ctx(chdir, 'samples'); mctx.file_ids = ids
    if os.path.exists(os.path.join(chdir, 'exercises', 'README.md')):
        sol_files = solution_files(chdir)
        ex_html = build_exercises(chdir, ectx, sctx, conf, figs, title, sol_files)
        ex_html = apply_figs([(ex_html, Block('para', ex_html))], figs, 'exercises')
        nxt = re.search(r'<div class="pager">.*?(<a href="[^"]*">次[^<]*</a>)', text_html, re.S)
        ex_html += f'\n<div class="pager"><a href="#text">← 本文に戻る</a>{nxt.group(1) if nxt else "<span></span>"}</div>'
        # conf の sample_dirs（[[フォルダ, 見出し], …]）で、サンプルのタブに出すフォルダを足せる（第13部の solutions/app など）
        sm_html = build_samples(chdir, mctx, figs, title, sample_dirs=('samples', 'exercises', *[d for d, _ in extra]))
        tabs = [('text', '本文'), ('exercises', '練習問題と解答'), ('samples', 'サンプルのコード')]
    else:
        ex_html = conf_project_view(chdir, ectx, sctx, conf, figs)
        sm_html = build_samples(chdir, mctx, figs, title, sample_dirs=('solutions', *[d for d, _ in extra]))
        lab = lambda v: v[0] if isinstance(v, list) else v
        tabs = [('text', '本文'), ('exercises', lab(conf['labels']['exercises'])), ('samples', lab(conf['labels']['samples']))]

    html = page(conf, title, text_html, ex_html, sm_html, chkey, tabs)
    outdir = os.path.join(chdir, 'html')
    os.makedirs(outdir, exist_ok=True)
    with open(os.path.join(outdir, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(html)
    sims = {**tctx.sims, **ectx.sims, **sctx.sims, **mctx.sims}
    js = read_js(hand, chkey, conf)
    sims_js = 'const AUTO_SIMS = ' + json.dumps(sims, ensure_ascii=False, indent=None, separators=(', ', ': ')).replace('}, "', '},\n  "') + ';'
    if '/*@AUTO_SIMS@*/' not in js:
        raise SystemExit('chNN.js に /*@AUTO_SIMS@*/ がありません')
    js = js.replace('/*@AUTO_SIMS@*/', sims_js)
    with open(os.path.join(outdir, f'{chkey}.js'), 'w', encoding='utf-8') as f:
        f.write(js)
    css = os.path.join(hand, f'{chkey}.css')
    with open(os.path.join(outdir, f'{chkey}.css'), 'w', encoding='utf-8') as f:
        f.write(read(css) if os.path.exists(css) else f'/* {chkey} の図だけの見た目 */\n')
    rd = os.path.join(hand, 'README.md')
    if conf.get('readme_hand') and os.path.exists(rd):
        with open(os.path.join(outdir, 'README.md'), 'w', encoding='utf-8') as f:
            f.write(read(rd))
    print(f'{chkey}: index.html {len(html)//1024} KB, sims {len(sims)}')


def parse_glossary(text):
    """glossary.txt（1行に1語。「id | 用語 | 英語 | 探す文字;探す文字 | 節 | 短い説明 | 補足」）を JS の配列の文字列にする。
    id の前に ! を付けると、本文に点線を付けない（その章の主題の用語）。節は s2-1（→ 2.1節）、s3（→ 3節）、
    または「#exercises=完成例」のように行き先と名前を = でつなぐ。# で始まる行と空行は読まない。"""
    items = []
    for line in text.split('\n'):
        if not line.strip() or line.startswith('#'):
            continue
        f = [x.strip() for x in line.split(' | ')]
        if len(f) < 6:
            raise SystemExit(f'glossary.txt の行の項目が足りません: {line}')
        gid, term, en, match, ref, short = f[:6]
        more = f[6] if len(f) > 6 else ''
        o = {}
        mark = not gid.startswith('!')
        o['id'] = gid.lstrip('!')
        o['term'] = term
        if en and en != term:
            o['en'] = en
        o['match'] = [m for m in match.split(';') if m] or [term]
        if not mark:
            o['mark'] = False
        if '=' in ref:
            o['ref'], o['refLabel'] = ref.split('=', 1)
        else:
            m = re.match(r'^s(\d+)(?:-(\d+))?$', ref)
            if not m:
                raise SystemExit(f'glossary.txt の節が読めません: {ref}')
            o['ref'] = '#' + ref
            o['refLabel'] = f'{m.group(1)}.{m.group(2)}節' if m.group(2) else f'{m.group(1)}節'
        o['short'] = short
        if more:
            o['more'] = more
        items.append('  ' + json.dumps(o, ensure_ascii=False))
    return 'const GLOSSARY = [\n' + ',\n'.join(items) + '\n];'


def read_js(hand, chkey, conf):
    """hand/<key>/<key>.js があればそれを使う。無ければ、glossary.txt と lab.js から組み立てる。"""
    p = os.path.join(hand, f'{chkey}.js')
    if os.path.exists(p):
        return read(p)
    gl = parse_glossary(read(os.path.join(hand, 'glossary.txt')))
    lab = os.path.join(hand, 'lab.js')
    lab_js = read(lab).rstrip() if os.path.exists(lab) else ''
    extra = {k: conf[k] for k in ('labels',) if k in conf}
    init_extra = (', ' + ', '.join(f'{k}: {json.dumps(v, ensure_ascii=False)}' for k, v in extra.items())) if extra else ''
    name = conf.get('name', chkey)
    return f"""/* {name}の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/{chkey}/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {{
'use strict';
const {{ $, $$, esc, wait, reduceMotion }} = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
/*@AUTO_SIMS@*/
const SIMS = {{ ...AUTO_SIMS }};

/* ------------------------------------------------------------ 用語集（本文の順） */
{gl}

Course.init({{ key: '{chkey}', sims: SIMS, glossary: GLOSSARY{init_extra} }});
{'JsLab.setup();' if 'js-lab.js' in conf.get('scripts', []) else ''}

/* ------------------------------------------------------------ 図と実験室 */
{lab_js}
}})();
"""


def conf_project_view(chdir, ectx, sctx, conf, figs):
    """成果物: 「作る順番と確かめ」のページ（solutions/README の内容 + 進み具合の印）。
    solutions/ が無い成果物（第2部）は、conf の solution_readme（例: "example-report.md"）を使う"""
    so_title, so_lines = split_title(read(os.path.join(chdir, conf.get('solution_readme', 'solutions/README.md'))))
    sctx.section = 'sol'
    sctx.heading_shift = 0
    blocks = parse(so_lines)
    items = []
    seq = 0
    for b in blocks:
        if b.kind == 'heading' and b.level == 2:
            seq += 1
            t = plain(b.text)
            items.append((f'<h3 id="sol-{seq}" data-toc="{esc(t)}">{inline(b.text, make_linker(sctx))}</h3>', b))
            continue
        h = render_block(b, sctx, make_linker(sctx))
        if h:
            items.append((h, b))
    sol_html = '\n'.join(h for h, _ in items)
    pre = conf.get('project_pre', '')
    html = pre.replace('@@SOLUTIONS@@', f'<h2 id="sol-top" data-toc="完成例">{esc(so_title)}</h2>\n{sol_html}')
    return apply_figs([(html, Block('para', html))], figs, 'exercises') + f'\n<div class="pager"><a href="#text">← 本文に戻る</a><a href="../../README.md">{esc(conf.get("part_short", "部"))}の目次 →</a></div>'


if __name__ == '__main__':
    main()
