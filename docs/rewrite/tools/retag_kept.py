#!/usr/bin/env python3
"""Turn "rewrites" that only changed typography back into kept lines.

A line tagged [ID] whose text equals the source except for dots (… vs ...) and quote
style (curly vs straight) isn't a real rewrite: it would show as changed in the PDF
for no reason. This rewrites it as [=ID] with the exact source text (keeping any
display label such as CHOICE:/DIARY: that the script adds and the source lacks).

Run it after every writer and reviewer has finished, before normquotes.py.

usage: python3 docs/rewrite/tools/retag_kept.py [--dry] [file ...]   (no files = every script)
"""
import json, os, re, sys

BASE = os.path.join(os.path.dirname(__file__), '..')
TAG = re.compile(r'^(\s*)\[([A-Z]{3}-\d{4}[a-z]?)\]\s?(.*)$')
LABEL = re.compile(r'^([A-Z][A-Z ]*:\s*)')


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


def norm(x):
    x = x.replace('…', '...').replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"')
    return re.sub(r'\s+', ' ', x).strip()


def main():
    dry = '--dry' in sys.argv
    files = [a for a in sys.argv[1:] if not a.startswith('--')]
    sdir = os.path.join(BASE, 'scripts')
    if not files:
        files = sorted(os.path.join(sdir, f) for f in os.listdir(sdir) if f.endswith('.md'))
    table = {e['id']: e for e in json.load(open(os.path.join(BASE, 'idtable.json'), encoding='utf8'))}
    total = 0
    for f in files:
        lines = open(f, encoding='utf8').read().split('\n')
        n = 0
        for k, line in enumerate(lines):
            m = TAG.match(line)
            if not m or m.group(2) not in table:
                continue
            indent, tid, text = m.groups()
            if tid in AUTHOR_IDS:
                continue   # the author's own edit: leave it exactly as typed
            src = table[tid]['text']
            lab = LABEL.match(text)
            label = lab.group(1) if lab and not LABEL.match(src) else ''
            body = text[len(label):]
            if norm(body) == norm(src) and body != src:
                lines[k] = f'{indent}[={tid}] {label}{src}'
                n += 1
        total += n
        if n:
            print(f'{os.path.basename(f)}: {n} line(s) retagged as kept')
            if not dry:
                open(f, 'w', encoding='utf8').write('\n'.join(lines))
    print('total', total)


if __name__ == '__main__':
    main()
