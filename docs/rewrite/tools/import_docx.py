#!/usr/bin/env python3
"""Bring the author's edits from the Word file back into docs/rewrite/scripts/*.md.

The DOCX is generated from the scripts (finalize.sh). The author edits the DOCX. This
compares the author's DOCX with the DOCX as it was generated (BASE), scene by scene, and
for every scene the author changed, rewrites that scene in the script file from the
author's text. Scenes the author didn't touch are left exactly as they are in the scripts
(so later fixes to those scenes survive).

Rules for a changed scene:
  - tagged lines take the author's text; [=ID] vs [ID] is recomputed against the source
    text, so a "kept" line the author changed becomes a rewrite and vice versa;
  - an ID the author deleted becomes [CUT ID] with its source text;
  - untagged paragraphs become notes (⟨…⟩) if they look like notes "(creator note: …)",
    otherwise [NEW] lines;
  - indentation comes from the script line with the same ID ([NEW] lines follow the line
    before them).

usage:
  import_docx.py AUTHOR.docx BASE.docx [--only-since PREV.docx] [--dry] [--report FILE]

--only-since PREV.docx: import only scenes that changed between PREV and AUTHOR (used when
the scripts already contain the PREV import and have since been fixed further).
"""
import html, json, os, re, sys, zipfile

BASE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TAGRX = re.compile(r'^`?\[(=|CUT |NEW)?([A-Z]{3}-\d{4}[a-z]?)?\]`?\s?(.*)$')
SPLIT = re.compile(r'(?=`\[(?:=|CUT |NEW)?(?:[A-Z]{3}-\d{4}[a-z]?)?\]`)')


def docx_paras(path):
    """[(style, [lines])] for every non-empty paragraph."""
    x = zipfile.ZipFile(path).read('word/document.xml').decode('utf8')
    body = x[x.index('<w:body>'):]
    out = []
    for m in re.finditer(r'<w:p[ >].*?</w:p>', body, re.S):
        seg = re.sub(r'<w:del\b.*?</w:del>', '', m.group(0), flags=re.S)
        st = re.search(r'<w:pStyle w:val="([^"]+)"', seg)
        style = st.group(1) if st else ''
        text = ''
        for t in re.finditer(r'<w:t(?: [^>]*)?>([^<]*)</w:t>|<w:br/>|<w:tab/>', seg):
            if t.group(0) == '<w:br/>': text += '\n'
            elif t.group(0) == '<w:tab/>': text += ' '
            else: text += html.unescape(t.group(1))
        lines = []
        for raw in text.replace(' ', ' ').split('\n'):
            for piece in SPLIT.split(raw):
                p = re.sub(r'[ \t]+', ' ', piece).strip()
                if p: lines.append(p)
        if lines: out.append((style, lines))
    return out


def level(style):
    s = style.lower().replace(' ', '')
    for n in (1, 2, 3):
        if s in (f'heading{n}', f'heading{n}char') or s == f'berschrift{n}': return n
    return 0


def segments(paras):
    """Split into segments keyed by headings: [(h1, head, [lines])]. head is '' for the part
    between a file heading and its first scene (the notes box)."""
    segs, h1 = [], ''
    cur = None
    for style, lines in paras:
        lv = level(style)
        if lv == 1:
            h1 = ' '.join(lines); cur = [h1, '', []]; segs.append(cur); continue
        if lv in (2, 3):
            cur = [h1, ('#' * lv) + ' ' + ' '.join(lines), []]; segs.append(cur); continue
        if cur is None: cur = ['', '', []]; segs.append(cur)
        cur[2].extend(lines)
    return segs


def load_scripts():
    sdir = os.path.join(BASE_DIR, 'scripts')
    files = {}
    for f in sorted(os.listdir(sdir)):
        if f.endswith('.md'):
            files[f] = open(os.path.join(sdir, f), encoding='utf8').read().split('\n')
    return files


def script_segments(lines):
    """Same segmentation over a script file: [(head, start, end)] line ranges.
    head '' = everything before the first scene heading (title + notes)."""
    segs, start, head, in_notes = [], 0, '', False
    for i, l in enumerate(lines):
        if re.match(r'^##\s+Notes for the author', l, re.I): in_notes = True; continue
        if re.match(r'^###\s', l) and in_notes: continue
        if re.match(r'^##\s', l) or re.match(r'^###\s', l):
            segs.append((head, start, i)); head = l.strip(); start = i; in_notes = False
    segs.append((head, start, len(lines)))
    return segs


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    dry = '--dry' in sys.argv
    since = sys.argv[sys.argv.index('--only-since') + 1] if '--only-since' in sys.argv else None
    rep_path = sys.argv[sys.argv.index('--report') + 1] if '--report' in sys.argv else None
    if since: args = [a for a in args if a != since]
    if rep_path: args = [a for a in args if a != rep_path]
    author, base = args[0], args[1]
    table = {e['id']: e for e in json.load(open(os.path.join(BASE_DIR, 'idtable.json'), encoding='utf8'))}
    A, B = segments(docx_paras(author)), segments(docx_paras(base))
    P = segments(docx_paras(since)) if since else None
    if len(A) != len(B) or (P and len(P) != len(A)):
        sys.exit(f'segment count differs: author {len(A)} base {len(B)}' + (f' prev {len(P)}' if P else '') + ' — scenes were added or removed; merge by hand')
    files = load_scripts()
    title_to_file = {}
    for f, lines in files.items():
        for l in lines:
            if l.startswith('# '): title_to_file[l[2:].strip()] = f; break
    # index the script segments per file, in order
    file_segs = {f: script_segments(lines) for f, lines in files.items()}
    indent_of = {}
    for f, lines in files.items():
        for l in lines:
            m = re.match(r'^(\s*)\[(?:=|CUT )?([A-Z]{3}-\d{4}[a-z]?)\]', l)
            if m: indent_of[m.group(2)] = m.group(1)
    counters, changed, report = {}, [], []
    for k, (a, b) in enumerate(zip(A, B)):
        h1 = b[0]; f = title_to_file.get(h1)
        if f is None: continue  # intro / appendix / contents
        idx = counters.get(f, 0); counters[f] = idx + 1
        if a[2] == b[2] and a[1] == b[1]: continue
        if P is not None and a[2] == P[k][2] and a[1] == P[k][1]: continue
        if idx >= len(file_segs[f]):
            report.append(f'{f}: segment {idx} has no match in the script'); continue
        changed.append((f, idx, a, b))
    # apply, last segment first so line ranges stay valid
    by_file = {}
    for f, idx, a, b in changed: by_file.setdefault(f, []).append((idx, a, b))
    for f, items in by_file.items():
        lines = files[f]
        for idx, a, b in sorted(items, key=lambda t: -t[0]):
            head, s, e = file_segs[f][idx]
            if head == '':
                new = rebuild_notes(lines[s:e], a[2])
                report.append(f'{f}: notes box edited')
            else:
                new = rebuild_scene(lines[s:e], a, table, indent_of)
                report.append(f'{f}: {head[:70]}')
                if since:  # the scripts' version of this scene is replaced: keep it on record
                    report.append('  replaced this version:')
                    report.extend('    ' + l for l in lines[s:e] if l.strip())
            lines[s:e] = new
        if not dry:
            open(os.path.join(BASE_DIR, 'scripts', f), 'w', encoding='utf8').write('\n'.join(lines))
    msg = f'{len(changed)} scene(s) imported' + (' (dry run)' if dry else '')
    print(msg)
    if rep_path: open(rep_path, 'w', encoding='utf8').write(msg + '\n' + '\n'.join(report) + '\n')


def rebuild_notes(old, lines):
    """Notes box: keep the script's title line and the section heading, take the author's bullets."""
    out, i = [], 0
    while i < len(old) and not re.match(r'^##\s+Notes for the author', old[i], re.I):
        out.append(old[i]); i += 1
    if i == len(old): return old
    out.append(old[i]); out.append('')
    for l in lines:
        if l.strip() in ('Notes for the author',): continue
        if re.match(r'^\w[\w ]* notes$', l.strip()) and len(l) < 30:
            out.append(''); out.append('### ' + l.strip()[:-6].strip()); continue
        out.append('- ' + l)
    out.append('')
    return out


def rebuild_scene(old, a, table, indent_of):
    head = old[0]
    new_head = a[1].strip()
    out = [new_head if new_head.lstrip('#').strip() else head]
    seen, prev_indent = set(), ''
    # indentation of untagged notes and [NEW] lines in the old scene, by their text,
    # so an unchanged note keeps its branch depth
    pool = {}
    for l in old[1:]:
        mm = re.match(r'^(\s*)(⟨.*⟩|\[NEW\]\s?.*)$', l)
        if mm: pool.setdefault(mm.group(2).strip(), []).append(mm.group(1))
    def take(key):
        lst = pool.get(key)
        return lst.pop(0) if lst else None
    old_ids = [m.group(1) for m in (re.match(r'^\s*\[(?:=|CUT )?([A-Z]{3}-\d{4}[a-z]?)\]', l) for l in old) if m]
    for l in a[2]:
        m = TAGRX.match(l)
        if m and (m.group(1) or m.group(2)):
            mode, tid, text = m.group(1) or '', m.group(2), m.group(3)
            if mode == 'NEW' or not tid:
                ind = take(f'[NEW] {text}'.strip())
                if ind is None: ind = take(f'[NEW]{text}'.strip())
                ind = prev_indent if ind is None else ind
                prev_indent = ind
                out.append(f'{ind}[NEW] {text}'); continue
            ind = indent_of.get(tid, prev_indent); prev_indent = ind; seen.add(tid)
            if mode == 'CUT ':
                out.append(f'{ind}[CUT {tid}] {text}'); continue
            src = table.get(tid, {}).get('text')
            same = src is not None and same_as_source(text, src)
            out.append(f'{ind}[{"=" if same else ""}{tid}] {text}')
            continue
        if l.startswith('⟨'):
            ind = take(l.strip())
            out.append(f'{prev_indent if ind is None else ind}{l}'); continue
        if re.match(r'^\(?\s*(game\s+)?creator note', l, re.I) or (l.startswith('(') and 'note' in l[:40].lower()):
            out.append(f'{prev_indent}⟨{l}⟩'); continue
        out.append(f'{prev_indent}[NEW] {l}')
    for tid in old_ids:
        if tid not in seen and tid in table:
            out.append(f'{indent_of.get(tid, "")}[CUT {tid}] {table[tid]["text"]}')
    out.append('')
    return out


def same_as_source(text, src):
    """True if the line still carries the source text (labels, speaker ids and trailing
    notes aside)."""
    t = re.sub(r'(\s*⟨[^⟩]*⟩)+\s*$', '', text).replace('\\n', '\n')
    cands = {t, re.sub(r'^([A-Z][A-Z ]*):\s*', '', t), re.sub(r'^[a-z][a-zA-Z0-9_]*:\s*', '', t)}
    srcs = {src, re.sub(r'^[a-z][a-zA-Z0-9_]*:\s*', '', src)}
    return any(c.strip() == s_.strip() for c in cands for s_ in srcs)


if __name__ == '__main__':
    main()
