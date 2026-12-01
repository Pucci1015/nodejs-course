# Markdown → 教材の HTML（course.css の部品）に変える、小さな変換器。
# 教材の Markdown で使っている書き方だけを扱う。
import html
import re

def esc(s):
    return html.escape(s, quote=True)

# ---------------------------------------------------------------- インライン
CODE_RE = re.compile(r'(`+)(.+?)\1', re.S)
LINK_RE = re.compile(r'\[([^\]]+)\]\(([^)\s]+)\)')
URL_RE = re.compile(r'(?<![="\w/])(https?://[^\s<>）、。」]+[^\s<>）、。」.,:;!?)])')

def inline(text, linker=None):
    """インラインの Markdown を HTML にする。linker(href) は書き換えた href を返す"""
    slots = []
    def keep(h):
        slots.append(h)
        return f'\x00{len(slots) - 1}\x00'
    def code(m):
        body = m.group(2)
        if body.startswith(' ') and body.endswith(' ') and body.strip():
            body = body[1:-1]
        return keep(f'<code>{esc(body)}</code>')
    t = CODE_RE.sub(code, text)
    t = t.replace('\\|', '|').replace('\\*', '*').replace('\\_', '_').replace('\\`', '`').replace('\\[', '[').replace('\\]', ']')
    def link(m):
        label, href = m.group(1), m.group(2)
        h = linker(href) if linker else href
        inner = inline_rest(label)
        ext = h.startswith('http')
        return keep(f'<a href="{esc(h)}"{" target=\"_blank\" rel=\"noopener\"" if ext else ""}>{inner}</a>')
    def inline_rest(s):
        s = esc(s)
        s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
        return s
    t = LINK_RE.sub(link, t)
    t = URL_RE.sub(lambda m: keep(f'<a href="{esc(m.group(1))}" target="_blank" rel="noopener">{esc(m.group(1))}</a>'), t)
    t = inline_rest(t)
    # kbd の形（Ctrl + C）はそのまま文字にする
    while '\x00' in t:
        t = re.sub(r'\x00(\d+)\x00', lambda m: slots[int(m.group(1))], t)
    return t

def plain(text):
    """見出しなどの、装飾を外した文字"""
    t = re.sub(r'`+([^`]+)`+', r'\1', text)
    t = re.sub(r'\*\*(.+?)\*\*', r'\1', t)
    t = LINK_RE.sub(r'\1', t)
    return t.strip()

# ---------------------------------------------------------------- ブロック
class Block:
    def __init__(self, kind, raw, **kw):
        self.kind = kind   # heading / para / list / table / code / quote / hr
        self.raw = raw
        self.__dict__.update(kw)

FENCE = re.compile(r'^(\s*)(```+)\s*([\w-]*)\s*$')
LIST_ITEM = re.compile(r'^(\s*)([-*]|\d+\.)\s+(.*)$')

def parse(lines):
    """行の配列をブロックの配列にする"""
    blocks = []
    i = 0
    n = len(lines)
    while i < n:
        line = lines[i]
        if not line.strip():
            i += 1
            continue
        m = FENCE.match(line)
        if m:
            indent, ticks, lang = m.group(1), m.group(2), m.group(3)
            body = []
            i += 1
            while i < n and not re.match(r'^\s*' + ticks + r'\s*$', lines[i]):
                l = lines[i]
                body.append(l[len(indent):] if l.startswith(indent) else l.lstrip())
                i += 1
            i += 1
            blocks.append(Block('code', '\n'.join([line] + body), lang=lang, text='\n'.join(body)))
            continue
        hm = re.match(r'^(#{1,6})\s+(.*?)\s*#*\s*$', line)
        if hm:
            blocks.append(Block('heading', line, level=len(hm.group(1)), text=hm.group(2)))
            i += 1
            continue
        if re.match(r'^\s*(---+|\*\*\*+)\s*$', line):
            blocks.append(Block('hr', line))
            i += 1
            continue
        if line.lstrip().startswith('>'):
            body = []
            while i < n and lines[i].lstrip().startswith('>'):
                body.append(re.sub(r'^\s*> ?', '', lines[i]))
                i += 1
            blocks.append(Block('quote', '\n'.join(body), children=parse(body)))
            continue
        if line.lstrip().startswith('|') and i + 1 < n and re.match(r'^\s*\|[\s:|-]+\|\s*$', lines[i + 1]):
            rows = []
            raw = [line, lines[i + 1]]
            rows.append(split_row(line))
            i += 2
            while i < n and lines[i].lstrip().startswith('|'):
                rows.append(split_row(lines[i]))
                raw.append(lines[i])
                i += 1
            blocks.append(Block('table', '\n'.join(raw), rows=rows))
            continue
        lm = LIST_ITEM.match(line)
        if lm:
            base = len(lm.group(1))
            ordered = lm.group(2)[0].isdigit()
            items = []
            raw = []
            def indent_of(l):
                return len(l) - len(l.lstrip())
            while i < n:
                lm = LIST_ITEM.match(lines[i])
                if not (lm and len(lm.group(1)) == base and lm.group(2)[0].isdigit() == ordered):
                    break
                content_indent = base + len(lm.group(2)) + 1
                item = [lm.group(3)]
                raw.append(lines[i])
                start_num = lm.group(2)
                i += 1
                in_fence = False
                while i < n:
                    l = lines[i]
                    if FENCE.match(l):
                        if indent_of(l) <= base and not in_fence:
                            break
                        in_fence = not in_fence
                    if not l.strip() and not in_fence:
                        j = i
                        while j < n and not lines[j].strip():
                            j += 1
                        if j < n and indent_of(lines[j]) > base:
                            item.extend([''] * (j - i)); raw.extend([''] * (j - i)); i = j
                            continue
                        break
                    ind = indent_of(l)
                    if not in_fence:
                        lm2 = LIST_ITEM.match(l)
                        if lm2 and len(lm2.group(1)) <= base:
                            break
                        if ind <= base and (l.lstrip().startswith(('#', '|', '>'))):
                            break
                    item.append(l[min(ind, content_indent):] if l.strip() else '')
                    raw.append(l)
                    i += 1
                items.append((start_num, item))
                # 項目の間の空行
                j = i
                while j < n and not lines[j].strip():
                    j += 1
                if j < n and j > i:
                    lm3 = LIST_ITEM.match(lines[j])
                    if lm3 and len(lm3.group(1)) == base and lm3.group(2)[0].isdigit() == ordered:
                        i = j
            blocks.append(Block('list', '\n'.join(raw), ordered=ordered, items=[(s, parse(it)) for s, it in items]))
            continue
        # 段落
        body = [line]
        i += 1
        while i < n and lines[i].strip() and not FENCE.match(lines[i]) and not re.match(r'^#{1,6}\s', lines[i]) \
                and not lines[i].lstrip().startswith('>') and not LIST_ITEM.match(lines[i]) and not lines[i].lstrip().startswith('|'):
            body.append(lines[i])
            i += 1
        blocks.append(Block('para', '\n'.join(body), text='\n'.join(l.strip() for l in body)))
    return blocks

def split_row(line):
    s = line.strip()
    if s.startswith('|'):
        s = s[1:]
    if s.endswith('|') and not s.endswith('\\|'):
        s = s[:-1]
    cells, cur, in_code = [], '', False
    k = 0
    while k < len(s):
        c = s[k]
        if c == '\\' and k + 1 < len(s) and s[k + 1] == '|':
            cur += '\\|'
            k += 2
            continue
        if c == '`':
            in_code = not in_code
        if c == '|' and not in_code:
            cells.append(cur.strip())
            cur = ''
        else:
            cur += c
        k += 1
    cells.append(cur.strip())
    return cells
