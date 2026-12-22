#!/usr/bin/env python3
"""Write docs/rewrite/locks.json: the lines the author wrote, so no pass touches them.

Run right after import_docx.py, giving it a copy of the scripts from BEFORE the import.
Every line that the import changed or added is the author's. Their original in-game lines
(docs/study/corpus/in_game_edits.txt) are added too. Existing locks are kept (merged), so earlier
rounds stay locked.

usage: make_locks.py SCRIPTS_BEFORE_IMPORT_DIR
"""
import json, os, re, sys

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TAG = re.compile(r'^\s*\[(=|CUT |NEW)?([A-Z]{3}-\d{4}[a-z]?)?\]\s?(.*)$')


def main():
    before = sys.argv[1]
    sdir = os.path.join(BASE, 'scripts')
    table = {e['id']: e for e in json.load(open(os.path.join(BASE, 'idtable.json'), encoding='utf8'))}
    edits = open(os.path.join(BASE, '..', 'study', 'corpus', 'in_game_edits.txt'), encoding='utf8').read()
    path = os.path.join(BASE, 'locks.json')
    locks = json.load(open(path, encoding='utf8')) if os.path.exists(path) else {}
    for f in sorted(os.listdir(sdir)):
        if not f.endswith('.md'): continue
        cur = open(os.path.join(sdir, f), encoding='utf8').read().split('\n')
        bp = os.path.join(before, f)
        base = set(l.strip() for l in open(bp, encoding='utf8').read().split('\n')) if os.path.exists(bp) else set()
        e = locks.get(f, {'your_edited_ids': [], 'your_new_lines': [], 'your_original_game_lines': [], 'scenes_you_edited': []})
        ids, news, heads, mine = set(e['your_edited_ids']), list(e['your_new_lines']), set(e['scenes_you_edited']), set(e['your_original_game_lines'])
        head = ''
        for l in cur:
            if re.match(r'^#{2,3}\s', l): head = l.strip()
            m = TAG.match(l)
            if m and m.group(2) in table:
                src = table[m.group(2)]['text']
                if len(src) >= 12 and re.sub(r'^[a-z]+: ', '', src)[:40] in edits: mine.add(m.group(2))
            if not l.strip() or l.strip() in base: continue
            if m and m.group(2): ids.add(m.group(2)); heads.add(head)
            elif m and m.group(1) == 'NEW':
                if m.group(3) not in news: news.append(m.group(3))
                heads.add(head)
            elif l.strip().startswith('⟨') or l.startswith('#'): heads.add(head)
        heads.discard('')
        if ids or news or mine or heads:
            locks[f] = {'your_edited_ids': sorted(ids), 'your_new_lines': news,
                        'your_original_game_lines': sorted(mine), 'scenes_you_edited': sorted(heads)}
    json.dump(locks, open(path, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print(f'locks: {len(locks)} files, {sum(len(v["your_edited_ids"]) for v in locks.values())} ids, '
          f'{sum(len(v["your_new_lines"]) for v in locks.values())} new lines')


if __name__ == '__main__':
    main()
