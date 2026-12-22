import sys; sys.path.insert(0,'/tmp/claude-1000/s/201438536793/scratchpad/tools')
from common import *
base=SP+'/cut'; minus=' '
for f in('1_dec14_docx_edits.md','6_dec20_konig_mail_invites.md'):
    for p in pairs(f'{base}/later_edits/{f}')[1]: minus+=' | '+' '.join(norm(p['minus']))
L=open(sys.argv[1]).read().split('\n'); n=0
for i,l in enumerate(L):
    if l.startswith('> After:'):
        n+=1; bef=' '.join(norm(re.sub(r'\s*\[[A-Z][^\]]*\]\s*$','',L[i-1][9:]))); 
        body=re.sub(r'\s*\[[A-Z][A-Z0-9]*[^\]]*\]\s*$','',l[8:])
        for k,seg in enumerate(re.split(r'\*\*',body)):
            w=' '.join(norm(re.sub(r'^(player|khan|flight|konig): ','',seg.strip())))
            if not w: continue
            if k%2==0 and w not in bef and w not in minus: print('UNBOLD NOT CLAUDE:',w,'| line',i+1)
            elif k%2==0 and w not in bef: print('unbold not in Before shown:',w,'| line',i+1)
            if k%2==1 and len(w.split())>=2 and w in bef: print('BOLD BUT IN BEFORE:',w,'| line',i+1)
print('pairs',n)
