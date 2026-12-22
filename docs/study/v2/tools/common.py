import re,os,unicodedata
ROOT='/home/sewpy/IdeaProjects/wayfaringstars'
ST=ROOT+'/docs/study'
SP='/tmp/claude-1000/s/201438536793/scratchpad'
def norm(t):
    t=t.replace('’',"'").replace('‘',"'").replace('\u200b','').lower()
    return re.findall(r"[a-zà-ÿ0-9ōūüö]+(?:'[a-z]+)?",t)
def runs(t,n=5):
    w=norm(t); return {tuple(w[i:i+n]) for i in range(len(w)-n+1)}
def pairs(path):
    """list of dict(sec, a(line idx), b, minus, plus)"""
    L=open(path,encoding='utf8').read().split('\n'); out=[]; sec=None;i=0
    while i<len(L):
        if L[i].startswith('## '): sec=L[i][3:]; i+=1; continue
        if sec and L[i].startswith('- '):
            a=i; j=i
            while not L[j].startswith('+ '): j+=1
            k=j
            while k<len(L) and L[k].strip(): k+=1
            out.append(dict(sec=sec,a=a,b=k,minus='\n'.join([L[a][2:]]+L[a+1:j]),plus='\n'.join([L[j][2:]]+L[j+1:k])))
            i=k; continue
        i+=1
    return L,out
