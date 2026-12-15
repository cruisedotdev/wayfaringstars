#!/usr/bin/env python3
"""Check that no line in docs/rewrite/locks.json changed since a reference copy of the scripts.

usage: verify_locks.py REF_SCRIPTS_DIR [FILE.md ...]
"""
import json, os, re, sys
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TAG = re.compile(r'^\s*\[(=|CUT |NEW)?([A-Z]{3}-\d{4}[a-z]?)?\]\s?(.*)$')

def ids(path):
    out, news = {}, []
    for l in open(path, encoding='utf8'):
        m = TAG.match(l.rstrip('\n'))
        if not m: continue
        if m.group(2): out[m.group(2)] = m.group(3)
        elif m.group(1) == 'NEW': news.append(m.group(3))
    return out, news

ref = sys.argv[1]
locks = json.load(open(os.path.join(BASE, 'locks.json'), encoding='utf8'))
files = [os.path.basename(f) for f in sys.argv[2:]] or sorted(locks)
bad = 0
for f in files:
    if f not in locks: continue
    lk = locks[f]
    a, _ = ids(os.path.join(ref, f)); b, bnews = ids(os.path.join(BASE, 'scripts', f))
    for tid in lk['your_edited_ids'] + lk['your_original_game_lines']:
        if a.get(tid) != b.get(tid):
            bad += 1; print(f'{f} {tid}\n   was: {a.get(tid)}\n   now: {b.get(tid)}')
    for t in lk['your_new_lines']:
        if t not in bnews:
            bad += 1; print(f'{f} [NEW] missing: {t[:120]}')
print(f'locked lines changed: {bad}')
