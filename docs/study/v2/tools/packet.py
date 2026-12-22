"""packet.py dev|final RUNDIR SEED : build 3 judge packets + key"""
import sys; sys.path.insert(0,'/tmp/claude-1000/s/201438536793/scratchpad/tools')
from common import *
import json,random,shutil
which,run,seed=sys.argv[1],sys.argv[2],int(sys.argv[3]); d=json.load(open(f'{SP}/holdout/{which}.json'))
clean=lambda t: '\n'.join(re.sub(r'\s*⟨[^⟩]*⟩','',l).strip() for l in t.split('\n')).strip()
def out(x):
    t=open(f'{run}/{x}/out.md',encoding='utf8').read()
    return {m[1]:clean(m[2]) for m in re.finditer(r'^## (\S+).*?\n(.*?)(?=^## |\Z)',t,re.S|re.M)}
A,B=out('A'),out('B'); key={}
same=lambda a,b: re.sub(r'\s+',' ',a.replace('’',"'"))==re.sub(r'\s+',' ',b.replace('’',"'"))
for miss in [i['id'] for i in d['edits']+d['scenes'] if i['id'] not in A or i['id'] not in B]: print('MISSING',miss)
for j in (1,2,3):
    R=random.Random(seed*10+j); e=['# Part A: edits','']; s=['# Part B: scenes','']; k={}
    for it in d['edits']:
        c=[('orig',clean(it['minus'])),('v1',A[it['id']]),('draft',B[it['id']])]; g=[]
        for n,t in c:
            for h in g:
                if same(h[1],t): h[0].append(n);break
            else: g.append([[n],t])
        R.shuffle(g); k[it['id']]={str(i+1):h[0] for i,h in enumerate(g)}
        e+=[f"## {it['id']} [{it['sec']}]",'','ORIGINAL:',clean(it['minus']),'',"THE AUTHOR'S EDIT:",clean(it['plus']),'']
        for i,h in enumerate(g): e+=[f'CANDIDATE {i+1}:',h[1],'']
    for it in d['scenes']:
        g=[['soup',it['text'].strip('…\n ')],['v1',A[it['id']]],['draft',B[it['id']]]]; R.shuffle(g)
        k[it['id']]={str(i+1):[h[0]] for i,h in enumerate(g)}
        s+=[f"## {it['id']}",'']
        for i,h in enumerate(g): s+=[f'VERSION {i+1}:','',re.sub(r'\n\s*\n+','\n',h[1]).replace('"','”') if False else re.sub(r'\n\s*\n+','\n',h[1]),'']
    os.makedirs(f'{run}/J{j}',exist_ok=True)
    open(f'{run}/J{j}/edits.md','w').write('\n'.join(e)); open(f'{run}/J{j}/scenes.md','w').write('\n'.join(s)); key[j]=k
json.dump(key,open(f'{run}/key.json','w'),indent=1)
n=len(d['edits']); print('v1 left untouched',sum(same(A[i['id']],clean(i['minus'])) for i in d['edits']),'draft untouched',sum(same(B[i['id']],clean(i['minus'])) for i in d['edits']),'of',n)
print('exact match with author: v1',sum(same(A[i['id']],clean(i['plus'])) for i in d['edits']),'draft',sum(same(B[i['id']],clean(i['plus'])) for i in d['edits']))
