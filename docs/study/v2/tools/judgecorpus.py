"""corpus for scene judges: no markers, and 9 lines either side of each held-out passage removed"""
import sys; sys.path.insert(0,'/tmp/claude-1000/s/201438536793/scratchpad/tools')
from common import *
import json
os.makedirs(SP+'/judge_corpus',exist_ok=True)
S=[s for w in('dev','final') for s in json.load(open(f'{SP}/holdout/{w}.json'))['scenes']]
for f in('of_expatriation.txt','fanfiction.txt','agnes_flora_entry.txt'):
    L=open(f'{ST}/corpus/{f}',encoding='utf8').read().replace('\x0c','').split('\n'); kill=set()
    for s in S:
        if s['f']!=f: continue
        a,b=min(s['lines']),max(s['lines'])
        def ext(i,step):
            c=0
            while 0<=i<len(L) and c<9:
                kill.add(i); c+= bool(L[i].replace('\u200b','').strip()); i+=step
        kill|=set(range(a,b+1)); ext(a-1,-1); ext(b+1,1)
    o=[];
    for i,l in enumerate(L):
        if i in kill:
            if o and o[-1]!='[...]': o.append('[...]')
        else: o.append(l.replace('\u200b',''))
    t=re.sub(r'\n\s*\n+','\n\n' if f!='of_expatriation.txt' else '\n','\n'.join(o))
    import random
    open(f'{SP}/judge_corpus/{f}','w').write(t); print(f,len(norm(t)))
