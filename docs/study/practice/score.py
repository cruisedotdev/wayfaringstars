#!/usr/bin/env python3
"""How much Soup changed in a practice batch.
Usage: python3 docs/study/practice/score.py batch5
An "x" at the top means Soup threw the scene out. A trailing or leading "+" (a line Soup likes) and "//" notes don't count as changes."""
import sys, os, re, difflib
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), sys.argv[1])
def lines(p):
    out = []
    for l in open(p, encoding='utf-8'):
        l = l.strip()
        if not l or l.startswith('//'): continue
        out.append(re.sub(r'^\+\s*|\s*\+(\s*\([^)]*\))?$', '', l))
    return out
tl = tc = tw = td = ta = likes = out = 0
for f in sorted(os.listdir(B)):
    o = os.path.join(B, 'originals', f)
    if not f.endswith('.txt') or not os.path.exists(o): continue
    raw = open(os.path.join(B, f), encoding='utf-8').read()
    if raw == open(o, encoding='utf-8').read(): continue
    if re.match(r'\s*x\b', raw, re.I):
        print(f'{f:28} thrown out'); out += 1; continue
    a, b = lines(o)[3:], lines(os.path.join(B, f))[3:]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    ch = sum(max(i2-i1, j2-j1) for t, i1, i2, j1, j2 in sm.get_opcodes() if t != 'equal')
    wa, wb = ' '.join(a).split(), ' '.join(b).split()
    wm = difflib.SequenceMatcher(None, wa, wb, autojunk=False)
    d = sum(i2-i1 for t, i1, i2, _, _ in wm.get_opcodes() if t != 'equal')
    n = sum(j2-j1 for t, _, _, j1, j2 in wm.get_opcodes() if t != 'equal')
    k = len(re.findall(r'^\+\s*\S|\S\s*\+(?:\s*\([^)]*\))?$', raw, re.M))
    print(f'{f:28} lines changed {ch:2}/{len(a):2}   words cut {d:3}, added {n:3} of {len(wa)}   liked {k}')
    tl += len(a); tc += ch; tw += len(wa); td += d; ta += n; likes += k
print(f'\nBATCH: lines changed {tc}/{tl} = {100*tc/tl:.0f}%   words cut {td} ({100*td/tw:.1f}%), added {ta} ({100*ta/tw:.1f}%)   liked {likes}   thrown out {out}')
