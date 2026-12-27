# corta os tiros, recargas e explosões gravados num só mp3 e gera src/1s.js com o início e a duração de cada trecho, mais as duas músicas em repetição
import subprocess,numpy as np,base64,json,concurrent.futures as cf
B='/tmp/g/som/dl/';L=B+'lib/Prepared SFX Library/';SR=32000
def le(f,ss=0,t=None,ch=1,sr=SR):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(ss),*(['-t',str(t)] if t else []),'-i',f,'-ac',str(ch),'-ar',str(sr),'-f','s16le','-'],capture_output=True,stdin=subprocess.DEVNULL).stdout
    a=np.frombuffer(r,np.int16)/32768;return a.reshape(-1,ch) if ch>1 else a
def mp3(x,ch,k,sr=SR):
    return subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(sr),'-ac',str(ch),'-i','-','-c:a','libmp3lame','-b:a',k,'-f','mp3','-'],input=(x*32767).clip(-32767,32767).astype('<i2').tobytes(),capture_output=True,check=True).stdout
# arma: arquivo, onde está cada tiro, quanto dura, tom, volume
T={'garrucha':(L+'Walther PPQ/X_39P.wav',[1.4,6.44,10.66],.8,1,.9),
'trabuco':(L+'1911/A_42P.wav',[.94,5.0],1.0,.84,1),
'matraca':(L+'Carl Gustav M45/G_31P.wav',[.31,3.5,6.72],.42,1.04,.85),
'bacamarte':(L+'Model 12/K_22P.wav',[.84,7.44],1.1,.92,1),
'fuzil':(L+'AK-47/C_28P.wav',[.61,3.25,6.02],.55,1,.95),
'carabina':(L+'AR-15/D_32P.wav',[.7,5.64],.75,1,.95),
'enxame':(L+'SKS/U_14P.wav',[3.57,6.75,10.21],.5,.88,1),
'trovao':(L+'Tikka/W_29P.wav',[.57,5.66],1.9,.9,1)}
def tiro(f,s,d,tom):
    a=le(f,max(0,s-.12),d*tom+.35);i=int(np.argmax(np.abs(a)>np.abs(a).max()*.25));a=a[max(0,i-int(.004*SR)):]
    n=int(d*SR);x=np.interp(np.arange(n)*tom,np.arange(len(a)),a);t=np.arange(n)/SR
    x*=np.where(t<d*.45,1,np.exp(-(t-d*.45)/(d*.17)));k=int(.02*SR);x[-k:]*=np.linspace(1,0,k)
    r=np.sqrt((x[:int(.12*SR)]**2).mean());x=np.tanh(x*.34/r);return x/np.abs(x).max()*.95
def corta(a,vol=.7,fim=.03):
    n=len(a)//160;r=np.sqrt((a[:n*160].reshape(n,160)**2).mean(1));on=np.where(r>r.max()*.03)[0];a=a[max(0,on[0]*160-80):on[-1]*160+800].copy();k=int(fim*SR);a[-k:]*=np.linspace(1,0,k);return a/np.abs(a).max()*vol
C={k:[(tiro(f,s,d,tom)*v) for s in l] for k,(f,l,d,tom,v) in T.items()}
C['besta']=[corta(le(B+'best.wav',0,.62),.8)]
C['boom']=[corta(le(B+'exp/explosions/explode.wav'),.98,.3)];C['boominho']=[corta(le(B+'exp/explosions/explodemini.wav'),.95,.1)]
C['recP']=[corta(le(B+'pist2.wav'))];C['recR']=[corta(le(B+'rif.wav'))];C['pump']=[corta(le(B+'pump.wav'))]
C['cart']=[corta(le(B+'sg/ShotgunSounds/Shell in Chamber.mp3'),.6),corta(le(B+'sg/ShotgunSounds/First Shell.mp3'),.6)]
buf=[np.zeros(int(.1*SR))];t=len(buf[0]);tab={}
for k,l in C.items():
    tab[k]=[]
    for a in l: tab[k].append([round(t/SR,4),round(len(a)/SR,3)]);z=int(.12*SR);buf+=[a,np.zeros(z)];t+=len(a)+z
tudo=np.concatenate(buf);sm=mp3(tudo,1,'96k')
# música: acha o tamanho de repetição que melhor casa o fim com o começo
def volta(f,ini,lo,hi,sr2=8000):
    a=le(f,0,None,1,sr2);S=lambda s:np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(a[s:s+sr2*8],512)[::200]*np.hanning(512)))
    i=int(ini*sr2);w=np.log1p(S(i)*20);w-=w.mean(0);best=(-9,0)
    for T_ in np.arange(lo,hi,.05):
        u=np.log1p(S(i+int(T_*sr2))*20)
        if len(u)<len(w): break
        u-=u.mean(0);c=(w*u).sum()/np.sqrt((w*w).sum()*(u*u).sum());best=max(best,(c,T_))
    x=a[i:i+sr2*8];n=int((best[1]-.06)*sr2)+i;c=np.correlate(a[n:n+sr2*8+int(.12*sr2)],x,'valid');return best[0],(n-i+int(c.argmax()))/sr2
def musica(f,ini,dur,k,xf=.04,vol=.17):
    a=le(f,ini,None,2);n=int(dur*SR);m=int(xf*SR);x=a[:n].copy();y=a[n:n+m]
    if len(y)<m: y=np.vstack([y,np.zeros((m-len(y),2))])+0
    g=np.linspace(0,1,m)[:,None];x[:m]=x[:m]*g+y*(1-g) if len(a)>=n+m else x[:m]
    x*=vol/np.sqrt((x**2).mean());x=np.tanh(x);p=int(.1*SR);return mp3(np.vstack([x[-p:],x,x[:p]]),2,k),n/SR
if __name__=='__main__':
    q,d=volta(B+'m_tribal.mp3',19.3,40,80);print('tribal repete em',round(d,3),'semelhança',round(q,2))
    ma,da=musica(B+'m_tribal.mp3',19.3,d,'72k');bl=len(le(B+'m_battle.ogg'))/SR;mb,db=musica(B+'m_battle.ogg',0,bl,'72k')
    j=lambda b:"'"+base64.b64encode(b).decode()+"'"
    open('/tmp/g/src/1s.js','w').write('// tiros, recargas e explosões gravados, num só áudio com [início, duração], e as músicas (gerado por conversor/som.py)\nconst TIROS={t:'+json.dumps(tab,separators=(',',':'))+',d:'+j(sm)+'};\nconst MUSICAS={menu:{l:%.4f,d:%s},luta:{l:%.4f,d:%s}};\n'%(da,j(ma),db,j(mb)))
    print({k:len(v) for k,v in tab.items()},'efeitos',round(len(tudo)/SR,1),'s',len(sm)//1024,'KB; músicas',round(da,1),len(ma)//1024,round(db,1),len(mb)//1024)
    for k,v in tab.items(): a,b=v[0];x=tudo[int(a*SR):int((a+b)*SR)];f=np.abs(np.fft.rfft(x[:SR//2]))**2;fr=np.fft.rfftfreq(min(len(x),SR//2),1/SR);print(k,b,'centro',int((f*fr).sum()/f.sum()),'rms',round(float(np.sqrt((x[:3200]**2).mean())),2))
