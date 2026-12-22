"""Check every quote in the study against the source files. usage: quotes.py STUDY [full|cut]"""
import sys; sys.path.insert(0,'/tmp/claude-1000/s/201438536793/scratchpad/tools')
from common import *
import glob
study=open(sys.argv[1],encoding='utf8').read(); base=SP+'/cut' if (len(sys.argv)<3 or sys.argv[2]=='cut') else ST+'/corpus'
src={}
for p in glob.glob(base+'/**/*',recursive=True)+[ST+'/sources/plan.txt',ST+'/NEW_STUDY_PROMPT.md',ROOT+'/docs/study/v1/WRITING_STUDY.md',ROOT+'/docs/study/WRITING_STUDY.md']+glob.glob('/home/sewpy/.claude/projects/-home-sewpy-IdeaProjects-wayfaringstars/memory/*.md'):
    if p.endswith(('.txt','.md')) and 'calibration' not in p and os.path.exists(p): src[p.replace(base,'').replace(ST,'').strip('/')]=' '.join(norm(open(p,encoding='utf8').read()))
E1=''.join
minus=' ';plus=' '
for f in('1_dec14_docx_edits.md','6_dec20_konig_mail_invites.md'):
    for p in pairs(f'{base}/later_edits/{f}')[1]: minus+=' | '+' '.join(norm(p['minus'])); plus+=' | '+' '.join(norm(p['plus']))
clean=re.sub(r'\*\*','',study)
bad=0;n=0
def find(q): return [k for k,t in src.items() if q in t]
def chk(q,ctx,side=None):
    global bad,n
    for part in re.split(r'…\s(?=I’ll \*?)|\s/\s',q):
        w=' '.join(norm(re.sub(r'^(Before|After|player|khan|flight|konig|manowar): ?','',part.strip())))
        if len(w.split())<2: continue
        n+=1
        if side=='b' and w not in minus: print('BEFORE NOT IN - :',part[:110]);bad+=1
        elif side=='a' and w not in plus: print('AFTER NOT IN + :',part[:110]);bad+=1
        elif side is None:
            h=[k for k in find(w)]
            corp=[k for k in h if 'WRITING_STUDY' not in k]
            if not corp: print('NOT FOUND:',part[:110],'(only v1)' if h else '');bad+=1
            elif w in minus and w not in plus and not any('later_edits/1' not in k and 'later_edits/6' not in k for k in corp): print('only on - side:',part[:110])
for l in clean.split('\n'):
    if l.startswith('> '):
        t=re.sub(r'\s*\[[A-Z][A-Z0-9]*[^\]]*\]\s*$','',l[2:]).strip()
        if t.startswith('Before:'): chk(t[7:].strip().strip('“”'),l,'b')
        elif t.startswith('After:'): chk(t[6:].strip().strip('“”'),l,'a')
        else:
            t=re.sub(r'^(khan|player|flight|konig): (… )?','',t); chk(t,l)
    else:
        for q in re.findall(r'“([^”]+)”|"([^"]+)"',l):
            q=q[0] or q[1]
            chk(q,l)
print('checked',n,'problems',bad)
