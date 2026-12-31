"""scary_strings.py <seconds> <out.wav> [seed] : original dark horror strings, thick and blurred, over deep moving bass notes. Loops every ~62 s.
Recorded strings: fluidsynth + fluid-soundfont-gm (MIT licence)."""
import sys,struct,subprocess,tempfile,wave,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
D=float(sys.argv[1]);out=sys.argv[2];seed=int(sys.argv[3]) if len(sys.argv)>3 else 4;BPM=62;TPB=480;SR=44100;R=np.random.default_rng(seed)
# eight 8-beat chords, crowded on purpose: every one holds a pair of notes a semitone or tone apart
CH=[[48,51,55,60,62,63,67,72],[48,51,56,60,63,67,68,75],[48,53,56,60,62,65,68,72],[47,53,55,59,62,65,68,71],
    [51,55,60,62,63,67,70,74],[49,53,56,60,61,65,68,77],[50,53,56,60,62,65,68,74],[47,50,55,59,60,65,67,71]]
LINE=[(75,5),(74,3),(72,6),(75,2),(77,5),(75,3),(74,8),(79,4),(75,4),(77,6),(73,2),(74,5),(72,3),(71,8)]      # slow sighing tune
ROOT=[36,32,29,31,36,37,38,31]
STEP=[0,3,-2,0,7,3,2,-1]                                # deep notes: a new one each beat, wandering round the root
ev=[];DEEP=[]
def add(b,o,*x):ev.append((int(max(0,b)*TPB),o,bytes(int(v) for v in x)))
def note(c,n,b,d,v):
    while c in(6,7) and n<28:n+=12
    while c in(6,7) and n>41:n-=12
    add(b,2,0x90|c,n,v);add(b+d,1,0x80|c,n,0)
# channel: program, volume, pan, detune in cents
TR={0:(48,92,20,-9),1:(48,92,108,8),2:(49,100,44,-15),3:(49,100,84,14),4:(44,58,64,4),5:(42,118,74,-5),6:(43,112,60,0),7:(47,70,68,0),8:(40,50,36,-12),10:(40,50,92,11)}
for c,(p,v,pan,ct) in TR.items():
    add(0,-3,0xC0|c,p);add(0,-2,0xB0|c,7,v);add(0,-2,0xB0|c,10,pan);b=int(8192+ct/200*8192);add(0,-2,0xE0|c,b&127,b>>7)
beats=D*BPM/60;L=0
while L*64<beats:
    for i,ch in enumerate(CH):
        o=L*64+i*8
        for j,n in enumerate(ch):
            for c in(0,1,2,3):                          # each player group moves at its own time: hold, lean to a neighbour note, come back
                if (j+c)%4==3 and c>1:continue
                b=o+R.uniform(-.7,1.1)
                while b<o+7.6:
                    d=R.uniform(1.4,4.2);m=n+(int(R.choice([-2,-1,1,2])) if R.random()<.3 and j>1 else 0);note(c,m,b,d+R.uniform(.5,1.3),R.integers(40,78));b+=d
        for n in ch[:3]:note(5,n,o+R.uniform(-.3,.5),8.6,84)
        for n in ch[-3:]:note(4,n+12,o+R.uniform(0,2),6.5,R.integers(34,50))
        for k in range(int(8)):
            n=ROOT[i]+STEP[(k+3*i)%8];d=R.uniform(.85,1.25);b=o+k+R.uniform(-.06,.06);DEEP.append((b*60/BPM,n,d*60/BPM,R.uniform(.6,1)))
    b=L*64
    for n,d in LINE:
        for c in(8,10):note(c,n,b+R.uniform(0,.25),d+.5,58)
        note(2,n,b,d+.6,66);note(3,n,b+.1,d+.6,66);b+=d
    L+=1
for c in TR:                                            # every group breathes separately
    if c in(6,7):continue
    p,q=R.uniform(0,6.28),R.uniform(5,9)
    for k in range(int(beats*4)):add(k/4,0,0xB0|c,11,96+22*np.sin(2*np.pi*k/4/q+p))
def vl(n):
    s=[n&127];n>>=7
    while n:s.insert(0,n&127|128);n>>=7
    return bytes(s)
ev.sort(key=lambda e:(e[0],e[1]));tr=b'\0\xff\x51\x03'+struct.pack('>I',int(6e7/BPM))[1:];t=0
for a,_,x in ev:tr+=vl(a-t)+x;t=a
tr+=b'\0\xff\x2f\0';d=tempfile.mkdtemp()
def render(ids,nm):                                     # strings and bass are mixed separately
    open(d+'/a.mid','wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,TPB)+b'MTrk'+struct.pack('>I',len(ids))+ids)
    subprocess.run(['fluidsynth','-ni','-q','-g','0.35','-o','synth.polyphony=1024','-r',str(SR),'-R','0','-C','0','-F',d+f'/{nm}.wav','/usr/share/sounds/sf2/FluidR3_GM.sf2',d+'/a.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    w=wave.open(d+f'/{nm}.wav');x=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2)/32768;N=int(D*SR);return np.pad(x[:N],((0,max(0,N-len(x))),(0,0)))
def track(keep):
    tr=b'\0\xff\x51\x03'+struct.pack('>I',int(6e7/BPM))[1:];t=0
    for a,_,x in ev:
        if ((x[0]&15) in(6,7))==keep:tr+=vl(a-t)+x;t=a
    return tr+b'\0\xff\x2f\0'
S=render(track(False),'s');N=len(S);B=np.zeros((N+4*SR,2))
for b,n,d,g in DEEP:                                    # deep soft drum-like notes, one octave only, blurred by a narrow band of noise
    while n>35:n-=12
    f=440*2**((n-69)/12)
    if f<45:f*=2**(5/12)
    q=np.arange(int((d+.35)*SR))/SR;e=np.minimum(1,q/.09)*np.exp(-np.maximum(0,q-.12)*2.6)*np.minimum(1,(q[-1]-q)/.12)
    wob=np.cumsum(R.standard_normal(len(q)//400+2));wob=np.interp(np.arange(len(q)),np.arange(len(wob))*400,wob-wob.mean());i=int(max(0,b)*SR)
    x=np.sin(2*np.pi*f*q+wob*.55)*e*g
    if i<N:B[i:i+len(x),0]+=x[:len(B)-i];j=i+300;B[j:j+len(x),1]+=x[:len(B)-j]
B=B[:N];rms=lambda x:np.sqrt((x**2).mean())
def hall(x,sec,k,mix):
    q=np.arange(int(sec*SR))/SR;w=np.stack([fftconvolve(x[:,c],R.standard_normal(len(q))*np.exp(-q*k)*np.minimum(1,q/.05))[:N] for c in(0,1)],1);return x*(1-mix)+w*rms(x)/rms(w)*mix
lp=lambda x,f,n=1:sosfilt(butter(n,f,fs=SR,output='sos'),x,axis=0)
hp=lambda x,f:sosfilt(butter(2,f,'high',fs=SR,output='sos'),x,axis=0)
S=hall(hp(S,80),6,.95,.72);S=lp(lp(S,1500),3600,2);B=hall(lp(B,130,2),2,3,.3)
T=np.arange(N)/SR;noise=lp(hp(np.stack([R.standard_normal(N) for _ in(0,1)],1),150),900,2)       # faint air and bow noise
X=S/rms(S)+B/rms(B)*.66+noise/rms(noise)*.17
# old-tape pitch drift, about a quarter tone low like a slowed record
pos=T*.985+.0022*np.sin(2*np.pi*.43*T)+.0010*np.sin(2*np.pi*1.1*T)+.00012*np.sin(2*np.pi*5.1*T);X=np.stack([np.interp(pos,T,X[:,c]) for c in(0,1)],1)
X*=(np.minimum(1,T/.6)*np.clip((D-T)/2.5,0,1))[:,None];X=np.tanh(X*.32)/.32;X*=.8/abs(X).max()
o=wave.open(out,'wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((X*32767).astype('<i2').tobytes());o.close()
