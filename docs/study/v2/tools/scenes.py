"""scenes.py dev|final OUT : passages for the brief writer"""
import sys; sys.path.insert(0,'/tmp/claude-1000/s/201438536793/scratchpad/tools')
from common import *
import json
d=json.load(open(f'{SP}/holdout/{sys.argv[1]}.json'))
open(sys.argv[2],'w').write('\n\n'.join(f"## {s['id']} ({s['n']} words)\n\n{s['text']}" for s in d['scenes'])); print(len(d['scenes']))
