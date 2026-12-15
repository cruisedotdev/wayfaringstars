#!/usr/bin/env python3
"""List similes in the rewrite scripts, line by line, so a pass can cut them.

Catches "like a…", "looks/sounds/feels/smells like", "as if", "as though", "the way
a/people/somebody…", "as X as a…". It can't see bare metaphors or objects that "want"
or "know" things: read for those too (study 17.2).

usage:
  similes.py                 per-file counts (per 1000 words of new text)
  similes.py FILE.md ...     every simile line in those scripts, with its ID
"""
import os, re, sys

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SIM = re.compile(
    r"(?<!\w)(?:(?:look|looks|looked|looking|sound|sounds|sounded|feel|feels|felt|smell|smells|smelled|seem|seems|act|acts|acting)\s+like\b"
    r"|\blike (?:a|an|the|some|someone|somebody|every|nothing|you're|it's|she's|he's|they're|this|that|one|two|three|four|five|six|ten|twenty|forty|fifty|a hundred|her|his|their|your|my|cats?|dogs?|kids?|people|ships|weather|wind|water|glass|paper|stone|steel|iron|snow|ice|fire|thunder|ghosts?|sugar)\b"
    r"|\bas if\b|\bas though\b|\bthe way (?:a|an|people|someone|somebody|you'd|kids|cats|dogs|girls|old)\b|\bas \w+ as (?:a|an|the)\b)", re.I)
VERB = re.compile(r"\b(?:I|you|we|they|she|he|i|u|don't|didn't|doesn't|would|'d|really|still|always|never|just|might|will|won't|to)\s+like\s+(?:a|an|the|some|her|his|your|my|this|that)\b", re.I)
TAG = re.compile(r'^\s*\[(=|NEW)?([A-Z]{3}-\d{4}[a-z]?)?\]\s?(.*)$')


def hits(text):
    t = re.sub(r'⟨[^⟩]*⟩', '', text).replace('’', "'")
    n = len(SIM.findall(t)) - len(VERB.findall(t))
    return max(n, 0)


def lines_of(path):
    for n, l in enumerate(open(path, encoding='utf8'), 1):
        m = TAG.match(l.rstrip('\n'))
        if m and (m.group(1) == 'NEW' or m.group(2)):
            yield n, (m.group(2) or 'NEW'), m.group(1) == '=', m.group(3)


def main():
    files = sys.argv[1:]
    sdir = os.path.join(BASE, 'scripts')
    if files:
        for p in files:
            for n, tid, kept, text in lines_of(p):
                if hits(text):
                    print(f'{os.path.basename(p)}:{n} [{"=" if kept else ""}{tid}] {text[:200]}')
        return
    tot_w = tot_s = 0
    for f in sorted(os.listdir(sdir)):
        if not f.endswith('.md'): continue
        w = s = 0
        for n, tid, kept, text in lines_of(os.path.join(sdir, f)):
            w += len(re.findall(r"\b\w[\w'’-]*\b", re.sub(r'⟨[^⟩]*⟩', '', text))); s += hits(text)
        tot_w += w; tot_s += s
        print(f'{f:12s} similes {s:4d}  per 1000 words {1000 * s / max(w, 1):5.2f}')
    print(f'{"total":12s} similes {tot_s:4d}  per 1000 words {1000 * tot_s / max(tot_w, 1):5.2f}')


if __name__ == '__main__':
    main()
