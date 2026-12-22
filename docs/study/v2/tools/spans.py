import sys; sys.path.insert(0,'/tmp/claude-1000/s/201438536793/scratchpad/tools')
from common import *
import difflib,collections,json
def kind(f,sec):
    if f.startswith('6'): return 'mail'
    if sec.startswith('luft.'): return 'scene'
    if any(k in sec for k in ('.mail','.invites')): return 'mail'
    if any(k in sec for k in ('.goals','.lines','giftLines','chatter','MORNINGS','EVENING')): return 'lines'
    return 'ui'
def load():
    out=[]
    for f in ('1_dec14_docx_edits.md','6_dec20_konig_mail_invites.md'):
        L,P=pairs(f'{SP}/cut/later_edits/{f}')
        for p in P:
            if 'creator note' in p['plus'] or 'adult' in p['sec'].split('·')[0]: continue
            p['f']=f[0]; p['k']=kind(f,p['sec'])
            if p['minus'].startswith('(nothing'): p['minus']=''
            if p['plus'].strip()=='(cut)': p['plus']=''
            out.append(p)
    return out
tok=lambda t: re.findall(r"⟨[^⟩]*⟩|[A-Za-zÀ-ÿ0-9’'\-–]+|[^\sA-Za-zÀ-ÿ0-9]+",t)
def ops(p):
    a,b=tok(p['minus']),tok(p['plus'])
    return a,b,difflib.SequenceMatcher(None,[x.lower() for x in a],[x.lower() for x in b],autojunk=False).get_opcodes()
if __name__=='__main__':
    P=load(); print(len(P),collections.Counter(p['k'] for p in P))
    W=lambda t:len(norm(re.sub(r'⟨[^⟩]*⟩','',t)))
    for k in ('scene','mail','lines','ui',None):
        Q=[p for p in P if k is None or p['k']==k]
        s=sum(W(p['plus'])<W(p['minus']) for p in Q);l=sum(W(p['plus'])>W(p['minus']) for p in Q)
        print(k,'n',len(Q),'shorter',s,'longer',l,'same',len(Q)-s-l,'words',sum(W(p['minus']) for p in Q),'->',sum(W(p['plus']) for p in Q),
          '! ',sum(p['minus'].count('!') for p in Q),'->',sum(p['plus'].count('!') for p in Q),
          '? ',sum(p['minus'].count('?') for p in Q),'->',sum(p['plus'].count('?') for p in Q),
          '… ',sum(p['minus'].count('…')+p['minus'].count('...') for p in Q),'->',sum(p['plus'].count('…')+p['plus'].count('...') for p in Q),
          '.. ',sum(len(re.findall(r'(?<!\.)\.\.(?!\.)',p['minus'])) for p in Q),'->',sum(len(re.findall(r'(?<!\.)\.\.(?!\.)',p['plus'])) for p in Q))
    sw=r"\b(fuck\w*|shit\w*|damn\w*|hell|ass|asf|dick|jackass|dipshit|bullshit|sucks?|butt\w*|crap|piss\w*)\b"
    print('swears', len(re.findall(sw,' '.join(p['minus'] for p in P),re.I)),'->',len(re.findall(sw,' '.join(p['plus'] for p in P),re.I)))
    print(collections.Counter(x.lower() for x in re.findall(sw,' '.join(p['minus'] for p in P),re.I)));print(collections.Counter(x.lower() for x in re.findall(sw,' '.join(p['plus'] for p in P),re.I)))
