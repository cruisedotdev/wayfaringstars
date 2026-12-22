import sys,json,collections,re
run=sys.argv[1]; key=json.load(open(run+'/key.json')); J={}
for j in '123':
    try: J[j]=json.load(open(f'{run}/J{j}/judgment.json'))
    except Exception as x: print('judge',j,x)
T=collections.Counter();H=collections.Counter();tab={}
for j,d in J.items():
    for i,v in d['edits'].items():
        r=[key[j][i][str(x)] for x in v['rank']]
        for n in r[0]: T[n]+=1/len(r[0])
        T['raw '+'+'.join(r[0])]+=1
        pos={n:k for k,g in enumerate(r) for n in g}
        H['draft>v1' if pos['draft']<pos['v1'] else 'v1>draft' if pos['v1']<pos['draft'] else 'same']+=1
        H['draft>orig' if pos['draft']<pos['orig'] else 'orig>draft' if pos['orig']<pos['draft'] else 'd=o']+=1
        H['v1>orig' if pos['v1']<pos['orig'] else 'orig>v1' if pos['orig']<pos['v1'] else 'v=o']+=1
        tab.setdefault(i,{})[j]='+'.join(r[0])
print('EDITS first place (shared split):',{k:round(v,1) for k,v in T.items() if not k.startswith('raw')}); print({k:v for k,v in T.items() if k.startswith('raw')}); print(dict(H))
maj=collections.Counter()
for i,t in tab.items():
    c=collections.Counter(t.values()).most_common(1)[0]; maj[c[0] if c[1]>=2 else 'split']+=1
print('per-item majority',dict(maj),'all three agree',sum(len(set(t.values()))==1 for t in tab.values()),'of',len(tab))
S=collections.Counter();P=collections.defaultdict(list);H2=collections.Counter()
for j,d in J.items():
    for i,v in d['scenes'].items():
        r=[key[j][i][str(x)][0] for x in v['rank']]; S[r[0]]+=1; H2['draft>v1' if r.index('draft')<r.index('v1') else 'v1>draft']+=1
        p={key[j][i][k][0]:x for k,x in v['p'].items()}
        for n,x in p.items(): P[n].append(x)
        print(' ',i,'J'+j,r,p)
print('SCENES first:',dict(S),dict(H2),{n:round(sum(x)/len(x),2) for n,x in P.items()})
if len(sys.argv)>2:
    for i in tab:
        print('\n##',i,tab[i])
        for j in J:
            w=J[j]['edits'][i]['why']; m={str(k):'+'.join(v) for k,v in key[j][i].items()}
            print('  J'+j,m,'|',w)
    for j,d in J.items():
        for i,v in d['scenes'].items(): print('\n',i,'J'+j,{k:v2[0] for k,v2 in key[j][i].items()},v['why'])
        print('\nGENERAL J'+j,d['general'])
