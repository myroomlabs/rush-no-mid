# junta as vozes escolhidas num só mp3 e gera src/1v.js com o início e a duração de cada trecho
import subprocess,numpy as np,base64,json,glob
V='/tmp/g/voz/';SR=24000
Y=lambda n:glob.glob(V+'x/yell/*/'+n+'.wav')[0]
F=lambda t,n:V+f'x/fem/RPG Voice Starter Pack/Type {t}/{n}.wav'
O=lambda n:V+f'x/robo/Voices/{n}.wav'
G=V+'z/grunts.wav';L=V+'z/riso.ogg'
C={ # grupo: dor, morte, força (habilidade), abate
'h1':dict(dor=[Y('3grunt3'),Y('3grunt5'),Y('3grunt4')],forca=[Y('3yell12'),Y('3yell8')]),
'h2':dict(dor=[Y('1yell9'),Y('1yell15'),Y('1yell16')],forca=[Y('1yell8'),Y('1yell12')]),
'h3':dict(dor=[Y('2yell1'),Y('2yell7')],forca=[Y('2yell11'),Y('2yell3')]),
'h4':dict(dor=[Y('yell12'),Y('yell13'),Y('yell7')],forca=[Y('yell8'),Y('yell4')]),
'hm':dict(morte=[(G,.52,1.26),(G,8.38,.7),(G,17.46,.8),(G,20.42,1.1),(G,31.54,.95),(G,33.7,1.0)]),
'f':dict(dor=[F(2,'damaged1'),F(2,'damaged2'),F(2,'damaged3')],forca=[F(2,'attack1'),F(2,'attack2'),F(2,'attack3')],morte=[V+'x/fs/1.ogg',V+'x/fs/2.ogg',V+'x/fs/4.ogg']),
'n':dict(abate=[(L,10.98,1.1),(L,12.94,1.35)]),
'r':dict(dor=[O('Ouch'),O('ThatHurt')],morte=[O('ProjectedLifeSpanLow')],forca=[O('TargetAcquired'),O('GetOverHere')],abate=[O('TargetDown'),O('TargetNeutralized'),O('OneMoreDown')],nasce=[O('Initializing')]),
'x':dict(mike=[V+'z/rv1_0.mp3'],george=[V+'z/rv4.mp3']),
}
def le(c):
    f,s,d=c if isinstance(c,tuple) else (c,0,None)
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(max(0,s-.03)),*(['-t',str(d+.08)] if d else []),'-i',f,'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True,stdin=subprocess.DEVNULL,check=True).stdout,np.int16)/32768
    n=len(a)//240;r=np.sqrt((a[:n*240].reshape(n,240)**2).mean(1));on=np.where(r>r.max()*.04)[0];a=a[max(0,on[0]*240-240):min(len(a),on[-1]*240+720)].copy()
    n=len(a)//240;r=np.sqrt((a[:n*240].reshape(n,240)**2).mean(1));a*=.2/np.sqrt((r[r>r.max()*.25]**2).mean());a=np.tanh(a*1.05)*.95
    k=int(.006*SR);a[:k]*=np.linspace(0,1,k);k=int(.04*SR);a[-k:]*=np.linspace(1,0,k);return a
buf=[np.zeros(int(.1*SR))];t=.1;T={}
for g,d in C.items():
    T[g]={}
    for e,l in d.items():
        T[g][e]=[]
        for c in l:
            a=le(c);T[g][e].append([round(t,3),round(len(a)/SR,3)]);z=int(.15*SR);buf+=[a,np.zeros(z)];t+=(len(a)+z)/SR
x=(np.concatenate(buf)*32767).clip(-32767,32767).astype('<i2').tobytes()
m=subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','56k','-f','mp3','-'],input=x,capture_output=True,check=True).stdout
open('/tmp/g/src/1v.js','w').write('// vozes: um só áudio, com [início, duração] de cada trecho (gerado por conversor/voz.py)\nconst VOZES={t:'+json.dumps(T,separators=(',',':'))+",d:'"+base64.b64encode(m).decode()+"'};\n")
print('total',round(t,1),'s',len(m)//1024,'KB',sum(len(l) for d in C.values() for l in d.values()),'trechos')
open('/tmp/g/voz/tudo.mp3','wb').write(m)
