"""mix.wav = voice + quiet music bed + a sound for every sfx cue in story.js. All sounds are synthesised, so nothing needs a licence.
Add a sound: write a function below that returns samples and put it in FX."""
import json,re,wave,os,sys
import numpy as np
SR=44100;P=json.load(open('project.json'));I=json.load(open('shots.json'));W=json.load(open('words.json'));N=int((I['end']+.05)*SR);R=np.random.default_rng(5)
t_=lambda d:np.arange(int(d*SR))/SR
def noise(d,lo,hi):
    n=int(d*SR);F=np.fft.rfft(R.standard_normal(n));f=np.fft.rfftfreq(n,1/SR);F*=(f>lo*.7)*np.exp(-np.maximum(0,f-hi)/(hi*.35))*np.minimum(1,f/lo);x=np.fft.irfft(F,n);return x/abs(x).max()
def boom(d=1.6,f=46):t=t_(d);return np.sin(2*np.pi*(f*t+7*(1-np.exp(-t*12))))*np.exp(-t*3.2)+.35*noise(d,40,260)*np.exp(-t*14)
def hit():t=t_(.5);return .8*np.sin(2*np.pi*(80*t+4*(1-np.exp(-t*40))))*np.exp(-t*13)+.7*noise(.5,900,5200)*np.exp(-t*42)+.25*np.sin(2*np.pi*1870*t)*np.exp(-t*22)
def clang():t=t_(1.1);return sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in[(410,.5,6),(1130,.45,8),(1790,.3,10),(2710,.2,14)])+.5*noise(1.1,1500,7000)*np.exp(-t*50)
def whoosh(d=.38):t=t_(d);return noise(d,250,2600)*np.sin(np.pi*t/d)**2
def riser(d=1.1):t=t_(d);return(noise(d,400,3800)*.6+.35*np.sin(2*np.pi*(160*t+190*t*t)))*(t/d)**2.4
def zap():t=t_(.6);return np.sign(np.sin(2*np.pi*(1500*t-1100*t*t)))*np.exp(-t*9)*.25+noise(.6,1200,8000)*np.exp(-t*12)*.6
def bell():t=t_(2.2);return sum(a*np.sin(2*np.pi*620*r*t)*np.exp(-t*k) for r,a,k in[(1,.6,2),(2.0,.35,3),(2.76,.3,4),(5.4,.12,8)])
def creak(d=1.3):t=t_(d);p=np.cumsum(58*(1+.4*np.sin(t*5)))/SR;x=((p%1)<.1)*1.;F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);x=np.fft.irfft(F*(np.exp(-((f-640)/300)**2)+.5*np.exp(-((f-1500)/350)**2)),len(x));return x/abs(x).max()*np.minimum(1,(d-t)*6)
def step():t=t_(.12);return noise(.12,120,900)*np.exp(-t*45)
def crash():t=t_(1.8);return noise(1.8,90,2600)*np.exp(-t*3.6)*(.6+.4*R.random(len(t)))+boom(1.8)*.8
def pop():t=t_(.14);return np.sin(2*np.pi*(420*t+1500*t*t))*np.exp(-t*24)
def magic():t=t_(1.4);return sum(np.where(t>i*.07,np.sin(2*np.pi*f*t)*np.exp(-(t-i*.07)*5),0)*.25 for i,f in enumerate([784,988,1175,1568,1976]))
def roar():t=t_(1.4);return noise(1.4,60,900)*np.sin(np.pi*t/1.4)*(.6+.4*np.sign(np.sin(2*np.pi*34*t)))
def knock():t=t_(.55);return np.sin(2*np.pi*(74*t+3.2*(1-np.exp(-t*45))))*np.exp(-t*9)+.5*np.sin(2*np.pi*212*t)*np.exp(-t*24)+.35*noise(.55,150,1100)*np.exp(-t*45)
def gong():t=t_(2.6);return sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in[(196,.6,1.3),(392,.4,1.8),(523,.3,2.4),(784,.18,3.5),(1180,.1,6)])+.2*noise(2.6,800,4000)*np.exp(-t*40)
def saw():t=t_(.8);return (((t*118*(1+.06*np.sin(t*31)))%1)*2-1)*.45*np.sin(np.pi*t/.8)**.5+.4*noise(.8,1500,6500)*np.sin(np.pi*t/.8)
def wood(d,f,k,g):t=t_(d);return np.sin(2*np.pi*(f*t+1.6*(1-np.exp(-t*60))))*np.exp(-t*k)+.45*np.sin(2*np.pi*f*2.7*t)*np.exp(-t*k*1.9)+g*noise(d,300,2400)*np.exp(-t*70)
def tap():return wood(.35,168,17,.5)
def thud():return wood(.6,82,9,.45)+.4*boom(.6,60)
def clunk():
    x=wood(.5,120,16,.4);y=wood(.3,150,18,.4);i=int(.09*SR);x[i:i+len(y)]+=.5*y;return x
def hammer():return .6*wood(.4,240,20,.9)+.35*clang()[:int(.4*SR)]
def chalk():t=t_(.3);return noise(.3,1800,6500)*(np.abs(np.sin(2*np.pi*9*t))**.6)*np.minimum(1,(.3-t)*12)
def scratch(d=1.0):t=t_(d);x=noise(d,900,5200)*(.45+.55*R.random(len(t)))*(.6+.4*np.sign(np.sin(2*np.pi*41*t)));y=creak(d);return (.6*x+.55*y)*np.minimum(1,t*30)*np.minimum(1,(d-t)*7)
def wind(d=1.9):t=t_(d);return noise(d,180,800)*(.6+.4*np.sin(2*np.pi*.7*t))*np.sin(np.pi*t/d)
def heart():t=t_(.7);return np.sin(2*np.pi*(48*t+1.5*(1-np.exp(-t*30))))*np.exp(-t*13)+.75*np.where(t>.22,np.sin(2*np.pi*44*(t-.22))*np.exp(-(t-.22)*14),0)
def scream():return whoosh(.5)*.5
FX=dict(tap=(tap,.7),thud=(thud,.85),clunk=(clunk,.6),hammer=(hammer,.6),chalk=(chalk,.3),scratch=(scratch,.5),wind=(wind,.22),boom=(boom,.75),hit=(hit,.7),clang=(clang,.5),whoosh=(whoosh,.45),riser=(riser,.35),zap=(zap,.4),bell=(bell,.4),creak=(creak,.4),step=(step,.35),crash=(crash,.6),pop=(pop,.35),magic=(magic,.45),roar=(roar,.55),scream=(scream,.3),knock=(knock,.95),gong=(gong,.6),saw=(saw,.28))
fx=np.zeros(N);mu=np.zeros(N)
def put(b,x,t,g):
    i=int(max(0,t)*SR);x=x[:max(0,N-i)];b[i:i+len(x)]+=x*g
nm=lambda s:re.sub(r'[^a-z0-9]','',s.lower())
def when(cue,s):           # a cue time is seconds into the shot, or a word spoken in it
    if not isinstance(cue,str):return s['t']+cue
    p=[nm(x) for x in cue.split()];i=[k for k,w in enumerate(W) if s['t']-.05<=w['s']<s['end']+.5 and [nm(x['w']) for x in W[k:k+len(p)]]==p]
    if not i:sys.exit(f'sfx word "{cue}" is not spoken during shot "{s["phrase"]}"')
    return W[i[0]]['s']
n=0;cues=[]
for s in I['shots']:
    if s['whip']:put(fx,whoosh(.3),(s['t'] if 'out' not in s['whip'] else s['end'])-.1,.3)
    for name,c in s['sfx']:
        t=when(c,s);f,g=FX[name];x=f();put(fx,x,t-(len(x)/SR if name=='riser' and c!=0 else 0),g);cues.append((t,name));n+=1
# music bed: slow pulse + drone in a minor key (or major when music is "bright")
T=np.arange(N)/SR;mode=P.get('music','dark')
ST=None
if mode=='scary':                                  # recorded violins from scary_strings.py, stereo
    w=wave.open(P.get('musicFile','scary.wav'));ST=(np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768).reshape(-1,2)[:N].T.copy();ST/=np.sqrt((ST**2).mean())
    ST*=P.get('musicLevel',.075)*np.interp(T,[0,.5,95,130,N/SR-1.2,N/SR],[.8,.95,1,1.3,1.45,0])
    for a,b,g in P.get('heart',[]):
        for x in np.arange(a,b,60/62*(.62 if g>1 else 1)):put(fx,heart(),x,.55*g)
elif mode!='none':
    ch={'dark':[[55,82.4,130.8],[49,73.4,116.5],[43.65,65.4,103.8],[51.9,77.8,123.5]],'bright':[[65.4,98,164.8],[73.4,110,185],[55,82.4,138.6],[87.3,130.8,220]]}[mode]
    bar=2.4
    for b in range(int(I['end']/bar)+1):
        t=t_(bar+.4);e=np.minimum(1,t/.25)*np.minimum(1,np.maximum(0,(bar+.4-t)/.4));x=sum(np.sin(2*np.pi*f*t+.4*np.sin(2*np.pi*f*2*t))+.4*np.sin(2*np.pi*f*1.004*2*t) for f in ch[b%4]);put(mu,x*e,b*bar,.05)
        for k in range(8):
            q=t_(.28);f=ch[b%4][k%3]*2;put(mu,(np.sin(2*np.pi*f*q)+.35*np.sin(2*np.pi*f*3*q))*np.exp(-q*13),b*bar+k*bar/8,.09)
        for k in(0,4):put(mu,boom(.5,50),b*bar+k*bar/8,.16)
    mu*=np.minimum(1,.55+.45*T/I['end'])            # builds towards the ending
# weather: project.json "rain":[[from,to],...] in seconds adds a soft rain bed that fades at its ends
for a,b in P.get('rain',[]):
    d=min(b,N/SR)-a;x=noise(d,500,6500)*.75+noise(d,90,420)*.5;q=t_(d)[:len(x)];x=x[:len(q)]*np.minimum(1,q/.4)*np.minimum(1,np.maximum(0,d-q)/.35);put(mu,x,a,.13)
v=np.zeros(N)
if os.path.exists('voice.wav'):
    w=wave.open('voice.wav');x=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;x=x.reshape(-1,w.getnchannels()).mean(1);x=x[:N];v[:len(x)]=x
else:print('no voice.wav yet: making a silent-voice mix')
e=np.convolve(abs(v[::441]),np.ones(12)/12,'same');duck=1-.45*np.clip(np.interp(np.arange(N),np.arange(len(e))*441,e)/.06,0,1)
m=v*1.0+(mu*1.0+fx*.55)*duck;m=np.stack([m,m]);m=m+(ST*(.35+.65*duck) if ST is not None else 0);m=np.tanh(m*1.25)/1.25;m=m/max(1e-9,abs(m).max())*.89
o=wave.open('mix.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((m.T*32767).astype('<i2').tobytes());o.close()
print(n,'sounds');print('LISTEN TO:',', '.join(f'{int(t//60)}:{t%60:04.1f} {k}' for t,k in cues))
