"""rescene.py : clean scene-only packets for the final test (page numbers out, one quote style, one layout)"""
import sys; sys.path.insert(0,'/tmp/claude-1000/s/201438536793/scratchpad/tools')
from common import *
import json,random
run=SP+'/runs/final'; d=json.load(open(SP+'/holdout/final.json'))
def out(x): return {m[1]:m[2].strip() for m in re.finditer(r'^## (\S+).*?\n(.*?)(?=^## |\Z)',open(f'{run}/{x}/out.md').read(),re.S|re.M)}
def tidy(t):
    t=t.strip('…\n ')
    t=re.sub(r'(?m)^\d{1,2} (?=[“"A-Z])','',t); t=re.sub(r'(?<=[.!?”"]) \d{1,2}$','',t,flags=re.M)
    o=[]
    for l in re.sub(r'\n\s*\n+','\n',t).split('\n'):
        l=l.strip(); q=False; s=''
        for i,ch in enumerate(l):
            if ch=='"': s+='”' if q else '“'; q=not q
            elif ch=="'": s+='‘' if (i==0 or l[i-1] in ' (“"') and re.match(r"'[^']+'",l[i:]) else '’'
            else: s+=ch
        o.append(s)
    return '\n'.join(o)
A,B=out('A'),out('B'); key={}
for j in (4,5,6):
    R=random.Random(9000+j); s=[]; k={}
    for it in d['scenes']:
        g=[['soup',tidy(it['text'])],['v1',tidy(A[it['id']])],['draft',tidy(B[it['id']])]]; R.shuffle(g)
        k[it['id']]={str(i+1):[h[0]] for i,h in enumerate(g)}; s+=[f"## {it['id']}",'']
        for i,h in enumerate(g): s+=[f'VERSION {i+1}:','',h[1],'']
    os.makedirs(f'{run}/J{j}',exist_ok=True); open(f'{run}/J{j}/scenes.md','w').write('\n'.join(s)); key[j]=k
json.dump(key,open(run+'/key_scenes2.json','w'),indent=1)
