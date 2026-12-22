import json,collections,os
run='/tmp/claude-1000/s/201438536793/scratchpad/runs/final'; key=json.load(open(run+'/key_scenes2.json')); S=collections.Counter(); H=collections.Counter(); P=collections.defaultdict(list)
for j in '456':
    f=f'{run}/J{j}/judgment.json'
    if not os.path.exists(f): print('J'+j,'not in yet'); continue
    d=json.load(open(f))
    for i,v in d['scenes'].items():
        r=[key[j][i][str(x)][0] for x in v['rank']]; p={key[j][i][k][0]:x for k,x in v['p'].items()}
        S[r[0]]+=1; H['draft>v1' if r.index('draft')<r.index('v1') else 'v1>draft']+=1
        for n,x in p.items(): P[n].append(x)
        print(i,'J'+j,r,p,'|',{k:x[0] for k,x in key[j][i].items()},v['why'][:520])
    print('GENERAL J'+j,d['general'],'\n')
print(dict(S),dict(H),{n:round(sum(x)/len(x),2) for n,x in P.items()})
