"""leakstudy.py STUDY dev|final|both : does the study share wording with held-out items? prints counts; -v shows (dev only)"""
import sys; sys.path.insert(0,'/tmp/claude-1000/s/201438536793/scratchpad/tools')
from common import *
import json,glob
st=open(sys.argv[1]).read(); cut=set()
for p in glob.glob(SP+'/cut/**/*',recursive=True):
    if p.endswith(('.txt','.md')): cut|=runs(open(p).read(),4)
R=runs(re.sub(r'\*\*','',st),4)
for w in (['dev','final'] if sys.argv[2]=='both' else [sys.argv[2]]):
    d=json.load(open(f'{SP}/holdout/{w}.json')); c=0
    for it in d['edits']+d['scenes']:
        h=(runs(it.get('plus',it.get('text','')),4)|runs(it.get('minus',''),4))&R-cut
        if h: c+=1; 
        if h and '-v' in sys.argv and w=='dev': print(it['id'],[' '.join(x) for x in h])
    print(w,'items sharing a 4-word run found nowhere else in the corpus:',c)
