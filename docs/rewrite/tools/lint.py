#!/usr/bin/env python3
"""Mechanical lint for rewrite scripts (docs/rewrite/scripts/*.md).

Flags the slips the study bans that a machine can find. It doesn't judge voice.

usage: python3 docs/rewrite/tools/lint.py [CODE-or-file ...]   (no args = every script)
       add --ratio to print each script's word count against its source.
"""
import json, os, re, sys
_LOCKS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'locks.json')
AUTHOR_LOCKED, AUTHOR_NEW = set(), set()
if os.path.exists(_LOCKS):
    for _v in json.load(open(_LOCKS, encoding='utf8')).values():
        AUTHOR_LOCKED.update(_v.get('your_edited_ids', []) + _v.get('your_original_game_lines', []))
        AUTHOR_NEW.update(_v.get('your_new_lines', []))

BASE = os.path.join(os.path.dirname(__file__), '..')
SCRIPTS = os.path.join(BASE, 'scripts')

# (label, regex, flags) — each is a study rule (section in brackets)
RULES = [
    ('em dash (11)', r'—', 0),
    ('three dots, use … (11)', r'(?<!\.)\.\.\.(?!\.)', 0),
    ('"URA" (11.1; "Umamusume" is allowed since the author\'s Dec 14 ruling)', r'\bURA\b', 0),
    ('horse / jockey / pony / rider (CONTINUITY 0)', r'\bhorses?\b|\bjockeys?\b|\bponies\b|\bpony\b|\briders?\b|horse-eared|horseback|horsehair|saddl\w*|\bstables?\b|\bgrooms?\b|furlongs?|\bbridles?\b|\breins\b|\bhoo(f|ves)\b|\bmanes?\b|\bfoal\w*|\bthoroughbreds?\b|\bgelding\b|\bfilly\b|\bfillies\b|\bmares?\b|\bcolts?\b|\bstud\b|\bsires?\b|\bdam\b|weighing room|\bher lad\b', re.I),
    ('"Oh my god" / "Jesus" (11.1)', r'\boh my god\b|\bjesus\b', re.I),
    ('British spelling (11)', r'\b(colour\w*|favour\w*|honour\w*|metres?|centre[sd]?|grey\w*|realis\w*|recognis\w*|apologis\w*|organis\w*|practis\w*|travell\w*|neighbour\w*|kilometres?|aluminium|whilst|towards? the lorry|lorry|programme|theatre|moustache\w*|labour\w*|behaviour\w*|arse)\b', re.I),
    ('Fuchu without macron (CONTINUITY 0)', r'\bFuchu\b', 0),
    ('ban list: "whole room smells" (14.4)', r'whole room smells', re.I),
    ('ban list: "a long second/minute" (14.4)', r'\ba long (second|minute)\b', re.I),
    ('ban list: "It doesn\'t help." button (14.4)', r"It doesn[’']t help\.\s*$", re.I),
    ('stock idiom (6.0 #8)', r'scruff of the neck|like a freight train|sinking feeling|heart (skipped|sank)|let out a breath (she|you) didn[’\']t know|time stood still|in the blink of an eye|butterflies in', re.I),
    ('gate N in commentary, use "position N" (CONTINUITY 0)', r'^\s*\[[^\]]+\]\s*(itsuki|yuki):.*\bgate (\d|one|two|three|four|five|six|seven|eight|nine)', re.I),
    ('therapy-speak (7.3)', r'\b(boundaries|valid(ate|ated)?|I hear you|process(ing)? (this|that|it)|trauma response|safe space)\b', re.I),
    ('stock AI words (12)', r'\b(tapestry|testament to|delve|palpable|a beat passes|beat\.$|in that moment|something shifts|the weight of (it|everything)|unspoken|electric(ity)? between)\b', re.I),
]

TAGLINE = re.compile(r'^\s*\[(=|CUT |NEW)?([A-Z]{3}-\d{4}[a-z]?)?\]\s?(.*)$')


def scripts(args):
    files = sorted(f for f in os.listdir(SCRIPTS) if f.endswith('.md'))
    if not args:
        return files
    out = []
    for a in args:
        out += [f for f in files if f == a or f.startswith(a + '.') or f.startswith(a + '-')]
    return out


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    ratio = '--ratio' in sys.argv
    table = json.load(open(os.path.join(BASE, 'idtable.json')))
    total = 0
    for f in scripts(args):
        lines = open(os.path.join(SCRIPTS, f), encoding='utf8').read().split('\n')
        hits = []
        words = 0
        ids = set()
        for n, raw in enumerate(lines, 1):
            m = TAGLINE.match(raw)
            if not m:
                continue
            mode, tid, text = m.group(1), m.group(2), m.group(3)
            if tid:
                ids.add(tid)
            if mode == 'CUT ':
                continue   # cut lines don't ship
            words += len(re.sub(r'⟨[^⟩]*⟩', '', re.sub(r'^[A-Z]+:\s*', '', text)).split())
            if mode == '=':
                continue   # kept lines are the source text: count them, but never flag them
            if tid in AUTHOR_LOCKED or (mode == 'NEW' and text in AUTHOR_NEW):
                continue   # the author's own edits (locks.json): never flag them
            for label, rx, fl in RULES:
                target = raw if label.startswith('gate N') else re.sub(r'⟨[^⟩]*⟩', '', text)   # notes don't ship
                if label.startswith('horse'):
                    target = re.sub(r'Royal Stables of Versailles|King[’\']s Stables|[Bb]orn in a stable|the one with the stable', '', target)
                if re.search(rx, target, fl):
                    hits.append((n, label, text[:110]))
        print(f'== {f}: {len(hits)} flag(s)')
        for n, label, t in hits:
            print(f'  {f}:{n}  {label}  ·  {t}')
        total += len(hits)
        if ratio and ids:
            src = sum(len(e['text'].split()) for e in table if e['id'] in ids)
            print(f'  words: script {words} / source {src} = {words / max(src, 1):.2f}x')
    print(f'total flags: {total}')


if __name__ == '__main__':
    main()
