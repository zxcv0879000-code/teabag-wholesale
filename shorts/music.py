# 배경음악과 효과음 만들기 (직접 짠 곡이라 저작권 걱정이 없다)
import numpy as np,wave

def make(out,starts):
    sr=44100;N=sr*20;L=np.zeros(N+sr*3);Rr=L.copy();rng=np.random.default_rng(3)
    def add(s,t,g=1,pan=0):
        i=int(t*sr);n=min(len(s),len(L)-i)
        L[i:i+n]+=s[:n]*g*(1-pan*.5);Rr[i:i+n]+=s[:n]*g*(1+pan*.5)
    f=lambda m:440*2**((m-69)/12)
    def mar(m,d=.9):
        t=np.arange(int(d*sr))/sr;w=2*np.pi*f(m)*t
        return (np.sin(w)*np.exp(-5*t)+.35*np.sin(4*w)*np.exp(-16*t)+.1*np.sin(10*w)*np.exp(-40*t))*np.minimum(1,t*400)
    def bass(m,d=.45):
        t=np.arange(int(d*sr))/sr;w=2*np.pi*f(m)*t
        return (np.sin(w)+.3*np.sin(2*w))*np.exp(-5*t)*np.minimum(1,t*200)
    def shaker(d=.06):
        t=np.arange(int(d*sr))/sr;return np.diff(rng.standard_normal(len(t)+1))*np.exp(-70*t)
    def pop():
        t=np.arange(int(.14*sr))/sr;fr=350+900*t/.14
        return np.sin(2*np.pi*np.cumsum(fr)/sr)*np.exp(-22*t)*np.minimum(1,t*500)
    def step(k):
        t=np.arange(int(.07*sr))/sr;return np.sin(2*np.pi*(420+90*(k%2))*t)*np.exp(-60*t)
    # 120bpm, 다장조, 한 마디 2초
    ch=[(48,[60,64,67]),(45,[60,64,69]),(41,[60,65,69]),(43,[59,62,67]),(48,[60,64,67]),(45,[60,64,69]),(41,[60,65,69]),(43,[59,62,67]),(41,[60,65,69]),(48,[60,64,67])]
    mel=[[76,None,79,76,None,74,72,None],[76,None,81,79,None,76,74,None],[77,None,81,79,77,None,76,None],[74,None,79,None,74,76,77,None]]
    mel=mel+mel+[[77,None,76,None,74,None,71,None],[72,None,None,None,None,None,None,None]]
    for b,(r,c) in enumerate(ch):
        T=b*2
        for q in (0,1): add(bass(r if q==0 else r+7),T+q,.34)
        if b<9:
            for q in (.5,1.5):
                for n in c: add(mar(n,.5),T+q,.10,-.4)
            for e in range(8): add(shaker(),T+e*.25,.05 if e%2 else .025,.5)
        else:
            for n in c+[72]: add(mar(n,1.6),T,.14)
        for e,n in enumerate(mel[b]):
            if n: add(mar(n),T+e*.25,.30,.2)
    for t in starts: add(pop(),t+.02,.5)
    for k in range(int((starts[3]-starts[2]-.4)*4)): add(step(k),starts[2]+.25+k*.25,.12,-.6+k*.06)
    for i,n in enumerate((84,88,91)): add(mar(n,1.2),18+i*.12,.2)
    x=np.stack([L[:N],Rr[:N]],1);fd=int(.5*sr);x[-fd:]*=np.linspace(1,0,fd)[:,None]
    x=np.tanh(x*1.1);x*=.8/abs(x).max()
    w=wave.open(out,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
