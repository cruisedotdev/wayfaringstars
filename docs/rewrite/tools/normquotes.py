#!/usr/bin/env python3
"""Normalize typography in rewrite scripts to match the game source.

- straight ' and " become curly (’ ‘ “ ”)
- three periods become … (but "..!" and "..?" are the author's marks and stay)
- kept lines [=ID] and the author's own edits (locks.json) are left byte-for-byte
- code inside ${…} and `{placeholder}` tokens is left alone
- notes ⟨…⟩, headers and blank lines are untouched

usage: python3 docs/rewrite/tools/normquotes.py [--dry] [file ...]   (no files = every script)
"""
import os, re, sys

BASE = os.path.join(os.path.dirname(__file__), '..', 'scripts')
TAG = re.compile(r'^(\s*\[(?:CUT |NEW|[A-Z]{3}-\d{4}[a-z]?)[^\]]*\]\s?)(.*)$')
PROTECT = re.compile(r'\$\{(?:[^{}]|\{[^{}]*\})*\}|⟨[^⟩]*⟩')


def _author_locks():
    """IDs and [NEW] texts the author wrote (docs/rewrite/locks.json): never retouch them."""
    import json
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'locks.json')
    ids, news = set(), set()
    if os.path.exists(p):
        for v in json.load(open(p, encoding='utf8')).values():
            ids.update(v.get('your_edited_ids', []) + v.get('your_original_game_lines', []))
            news.update(v.get('your_new_lines', []))
    return ids, news


AUTHOR_IDS, AUTHOR_NEW = _author_locks()


def curl(text):
    # protect code/notes
    held = []
    def hold(m):
        held.append(m.group(0))
        return f'\x00{len(held) - 1}\x00'
    t = PROTECT.sub(hold, text)
    t = re.sub(r'(?<!\.)\.\.\.(?![.!?])(?![KQRBN]?[a-h]?x?[a-h][1-8])', '…', t)   # not chess: “1. ...Nd7”
    out = []
    for i, ch in enumerate(t):
        prev = t[i - 1] if i else ' '
        if ch == "'":
            nxt = t[i + 1] if i + 1 < len(t) else ' '
            if prev.isalnum() or prev in '.,!?…)’”' :
                out.append('’')          # apostrophe or closing
            elif nxt.isdigit() and prev in ' (':  # '03
                out.append('’')
            else:
                out.append('‘')
        elif ch == '"':
            out.append('“' if (prev.isspace() or prev in '(—–‘[\x00' or i == 0) else '”')
        else:
            out.append(ch)
    t = ''.join(out)
    return re.sub(r'\x00(\d+)\x00', lambda m: held[int(m.group(1))], t)


def main():
    dry = '--dry' in sys.argv
    files = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not files:
        files = sorted(os.path.join(BASE, f) for f in os.listdir(BASE) if f.endswith('.md'))
    total = 0
    for f in files:
        src = open(f, encoding='utf8').read().split('\n')
        out, n = [], 0
        for line in src:
            m = TAG.match(line)
            tid = re.search(r'([A-Z]{3}-\d{4}[a-z]?)', m.group(1)) if m else None
            mine = m and ((tid and tid.group(1) in AUTHOR_IDS) or ('[NEW]' in m.group(1) and m.group(2) in AUTHOR_NEW))
            if m and not mine and not m.group(1).lstrip().startswith('[='):
                new = m.group(1) + curl(m.group(2))
                if new != line:
                    n += 1
                out.append(new)
            else:
                out.append(line)
        total += n
        print(f'{os.path.basename(f)}: {n} line(s) changed')
        if not dry:
            open(f, 'w', encoding='utf8').write('\n'.join(out))
    print('total', total)


if __name__ == '__main__':
    main()
