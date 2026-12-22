import sys; sys.path.insert(0,'/tmp/claude-1000/s/201438536793/scratchpad/tools')
from common import *
import json
d=json.load(open(f'{SP}/holdout/{sys.argv[1]}.json')); t=open(sys.argv[2]).read()
for s in d['scenes']:
    m=re.search(rf"## {s['id']}.*?\n(.*?)(?=\n## |\Z)",t,re.S)
    h=runs(m[1],3)&runs(s['text'],3); print(s['id'],len(norm(m[1])),'shared 3-word runs:',len(h),[' '.join(x) for x in h] if '-v' in sys.argv else '')
