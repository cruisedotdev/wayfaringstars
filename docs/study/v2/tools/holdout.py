"""Pick held-out test items without printing them. Seed fixed."""
import sys; sys.path.insert(0,'/tmp/claude-1000/s/201438536793/scratchpad/tools')
from common import *
import random,json,difflib,glob,collections,shutil
SEED=20261221; R=random.Random(SEED)
F1='1_dec14_docx_edits.md';F6='6_dec20_konig_mail_invites.md'
MEM='/home/sewpy/.claude/projects/-home-sewpy-IdeaProjects-wayfaringstars/memory'
rd=lambda p:open(p,encoding='utf8').read()
v1=runs(rd(ST+'/WRITING_STUDY.md'))
other=set()
for p in glob.glob(MEM+'/*.md')+[ST+'/NEW_STUDY_PROMPT.md',ROOT+'/docs/rewrite/CONTINUITY.md']+[x for x in glob.glob(ST+'/corpus/later_edits/*.md') if not x.endswith((F1,F6))]:
    other|=runs(rd(p))
seen={(F1,i) for i in range(5)}|{(F6,i) for i in range(5)}
bad=('furlong is a funny','steel boots','creator note')
def kind(f,sec):
    if f==F6: return 'mail:'+sec.split()[-1].lower() if sec else 'mail'
    if sec.startswith('luft.'): return 'scene'
    if any(k in sec for k in ('.mail','.invites')): return 'mail:'+sec.split('.')[1]
    if any(k in sec for k in ('.goals','.lines','giftLines','chatter','DATES','dates','MORNINGS','EVENING')): return 'lines'
    return 'ui'
allp=[]; data={}
for f in (F1,F6):
    L,P=pairs(f'{ST}/corpus/later_edits/{f}'); data[f]=(L,P)
    for i,p in enumerate(P): allp.append((f,i,p))
prun=[runs(p['plus'],6) for _,_,p in allp]
elig=[]
why=collections.Counter()
for n,(f,i,p) in enumerate(allp):
    w=norm(p['plus']); 
    if (f,i) in seen: why['seen']+=1; continue
    if 'adult' in p['sec'].split('·')[0]: why['adult']+=1; continue
    if any(b in (p['plus']+p['minus']).lower() for b in bad): why['prompt']+=1; continue
    if len(w)<6 or len(norm(p['minus']))<4: why['short']+=1; continue
    if len(w)>130: why['long']+=1; continue
    if runs(p['plus'])&v1: why['v1']+=1; continue
    if (runs(p['plus'])-runs(p['minus']))&other: why['other']+=1; continue
    if difflib.SequenceMatcher(None,norm(p['minus']),w).ratio()>0.95: why['trivial']+=1; continue
    own=runs(p['minus'],6)
    if any(m!=n and (prun[n]-own)&prun[m] for m in range(len(allp))): why['dup']+=1; continue
    elig.append((f,i,p,kind(f,p['sec'])))
print('excluded',dict(why)); print('eligible',len(elig),collections.Counter(k for *_,k in elig))
R.shuffle(elig)
want={'scene':30,'lines':6,'ui':5}; mailwant=19
got=[];secn=collections.Counter();kn=collections.Counter()
for f,i,p,k in elig:
    g='mail' if k.startswith('mail') else k
    cap=want.get(g,mailwant)
    if kn[g]>=cap: continue
    lim=2 if g=='scene' else (4 if g in('mail',) else 2)
    if secn[(f,p['sec'])]>=lim: continue
    got.append((f,i,p,k)); secn[(f,p['sec'])]+=1; kn[g]+=1
print('picked',len(got),kn,collections.Counter(k for *_,k in got))
# split 20/40 stratified
bygrp=collections.defaultdict(list)
for x in got: bygrp['mail' if x[3].startswith('mail') else x[3]].append(x)
dev=[];fin=[]
quota={}
tot=len(got)
for g,xs in bygrp.items():
    n=round(20*len(xs)/tot); quota[g]=n; dev+=xs[:n]; fin+=xs[n:]
print('dev',len(dev),'final',len(fin),quota)
# ---- passages
def paras_exp(L):
    out=[];cur=[]
    lastz=max(i for i in range(400) if '\u200b' in L[i])
    for i,l in enumerate(L):
        t=l.replace('\u200b','').replace('\x0c','').strip()
        if '\u200b' in l and not t:
            if cur: out.append(cur);cur=[]
            continue
        if not t: continue
        cur.append(i)
        if '\u200b' in l: out.append(cur);cur=[];continue
        if i>lastz:
            nx=next((L[j].replace('\x0c','').strip() for j in range(i+1,len(L)) if L[j].replace('\u200b','').replace('\x0c','').strip()),'')
            if t[-1] in '.!?”…:' and (len(t)<100 or nx.startswith('“')): out.append(cur);cur=[]
    if cur: out.append(cur)
    return out
def paras_fan(L):
    out=[];cur=[]
    for i,l in enumerate(L):
        t=l.replace('\u200b','').replace('\x0c','').strip()
        if not t: continue
        cur.append(i)
        nx=next((L[j].replace('\x0c','').strip() for j in range(i+1,len(L)) if L[j].replace('\u200b','').replace('\x0c','').strip()),'')
        if t[-1] in '.!?”"…' and (len(t)<60 or nx[:1] in '“"'): out.append(cur);cur=[]
    if cur: out.append(cur)
    return out
cal=set()
for p in glob.glob(ST+'/v1/calibration/*.md'): cal|=runs(rd(p))
badw=re.compile(r'\b(breast|moan|thigh|naked|undress|bra|lust|nipple|crotch|groin)\w*',re.I)
cands=[]
for f,pf in (('of_expatriation.txt',paras_exp),('fanfiction.txt',paras_fan)):
    L=rd(ST+'/corpus/'+f).split('\n'); P=pf(L)
    txt=[' '.join(L[i].replace('\u200b','').replace('\x0c','').strip() for i in p) for p in P]
    for a in range(len(P)):
        for b in range(a+4,min(a+22,len(P)+1)):
            t='\n'.join(txt[a:b]); n=len(norm(t))
            if n<100: continue
            if n>210: break
            q=[x for x in txt[a:b] if x[0] in '“"']
            qw=sum(len(norm(m)) for m in re.findall(r'[“"]([^”"]*)[”"]',t))
            if len(q)<(3 if f[0]=='f' else 4) or qw/n<(.25 if f[0]=='f' else .35): continue
            r=runs(t)
            cands.append(dict(f=f,a=a,b=b,n=n,q=len(q),qr=qw/n,v1=len(r&v1),cal=len(r&(cal-v1)),bad=bool(badw.search(t)),lines=[i for p in P[a:b] for i in p],text=t))
print('passage windows',len(cands),'no v1',sum(c['v1']==0 for c in cands),'no v1/cal',sum(c['v1']==0 and c['cal']==0 for c in cands))
ok=[c for c in cands if c['v1']==0 and not c['bad']]
print(' by file',collections.Counter(c['f'] for c in ok))
R.shuffle(ok); chosen=[]
def far(c): return all(d['f']!=c['f'] or c['b']<=d['a'] or c['a']>=d['b'] for d in chosen)
for f,lim in (('fanfiction.txt',2),('of_expatriation.txt',8)):
    k=0
    for c in ok:
        if c['f']==f and k<lim and len(chosen)<8 and far(c): chosen.append(c);k+=1
print('passages chosen',len(chosen),[(c['f'][:3],c['n'],c['q'],round(c['qr'],2)) for c in chosen])
if __name__=='__main__' and '--write' in sys.argv:
    R.shuffle(chosen)
    nd=3 if len(chosen)>=6 else max(1,len(chosen)//3)
    def pj(xs,tag): return [dict(id=f'{tag}{n+1:02d}',file=f,idx=i,sec=p['sec'],kind=k,minus=p['minus'],plus=p['plus']) for n,(f,i,p,k) in enumerate(xs)]
    R.shuffle(dev);R.shuffle(fin)
    json.dump(dict(edits=pj(dev,'D'),scenes=[dict(id=f'DS{n+1}',**c) for n,c in enumerate(chosen[:nd])]),open(SP+'/holdout/dev.json','w'),ensure_ascii=False,indent=1)
    json.dump(dict(edits=pj(fin,'F'),scenes=[dict(id=f'FS{n+1}',**c) for n,c in enumerate(chosen[nd:])]),open(SP+'/holdout/final.json','w'),ensure_ascii=False,indent=1)
    # cut copies
    shutil.rmtree(SP+'/cut',ignore_errors=True); shutil.copytree(ST+'/corpus',SP+'/cut')
    shutil.copytree(ST+'/sources',SP+'/cut/sources')
    for f in (F1,F6):
        L,P=data[f]; kill=set()
        for g,i,p,k in got:
            if g==f: kill|=set(range(p['a'],p['b']+1))
        open(f'{SP}/cut/later_edits/{f}','w').write('\n'.join(l for n,l in enumerate(L) if n not in kill))
    for f in ('of_expatriation.txt','fanfiction.txt'):
        L=rd(ST+'/corpus/'+f).split('\n')
        kill={i:c for c in chosen if c['f']==f for i in c['lines']}
        first={c['lines'][0] for c in chosen if c['f']==f}
        o=[]
        for n,l in enumerate(L):
            if n in first: o.append('[[ passage held out for testing ]]')
            if n not in kill: o.append(l)
        open(f'{SP}/cut/{f}','w').write('\n'.join(o))
    # leak check: held-out runs still in cut copies?
    cutr=collections.defaultdict(set)
    for p in glob.glob(SP+'/cut/**/*',recursive=True):
        if p.endswith(('.txt','.md')): cutr[os.path.basename(p)]=runs(rd(p),7)
    for g,i,p,k in got:
        new=runs(p['plus'],7)-runs(p['minus'],7)
        hits=[b for b,r in cutr.items() if new&r]
        if hits: print('LEAK pair in',hits)
    for c in chosen:
        hits=[b for b,r in cutr.items() if runs(c['text'],7)&r]
        if hits: print('LEAK passage in',hits)
