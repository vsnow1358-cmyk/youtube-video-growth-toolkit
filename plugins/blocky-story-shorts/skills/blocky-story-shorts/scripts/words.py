"""Word timings and the voice track. Run from the project folder.
  words.py estimate            timings guessed from script.txt (no voice yet; lets you animate first)
  words.py voice clips.json    join recorded clips into voice.wav and write words.json
clips.json = [{"who":"NARRATOR","file":"a.mp3" or "url":"https://...","words":[{"text":"In","start":0.1,"end":0.2},...]}, ...] in script order."""
import json,re,subprocess,sys,os
import numpy as np
P=json.load(open('project.json'));WPM=P.get('wpm',255)
def loud(f):                 # loudness every 10 ms, to find where speech really stops
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True,check=True).stdout,'<i2')/32768
    a=a[:len(a)//160*160].reshape(-1,160);return np.sqrt((a**2).mean(1))
def sentences(f,ws):
    """Split a clip at its real silences. Voice services give word times that can be half a second off, so a sentence
    is cut at the silence nearest to where it should end, and its words are fitted to the sound actually found there."""
    L=loud(f);on=L>np.percentile(L,95)*.05;n=len(on);runs=[];k=0
    while k<n:                              # silent runs of 80 ms or more, in 10 ms steps
        j=k
        while j<n and not on[j]:j+=1
        if j-k>=8:runs.append((k/100,j/100))
        k=max(j,k)+1
    out=[];cur=[];t0=runs[0][1] if runs and runs[0][0]==0 else 0
    ends=np.nonzero(on)[0];last=(ends[-1]+1)/100
    for k,w in enumerate(ws):
        cur.append(w);end=k==len(ws)-1
        if not end and gap(w['text'])<.2 and ws[k+1]['start']-w['end']<=.35:continue
        if end:b,nxt=last,None
        else:
            m=(w['end']+ws[k+1]['start'])/2;c=[r for r in runs if r[0]>t0+.12 and r[1]<last and abs((r[0]+r[1])/2-m)<.75]
            if not c:continue               # spoken without a break: keep the two sentences together
            b,nxt=max(c,key=lambda r:min(r[1]-r[0],.5)-abs((r[0]+r[1])/2-m)*.6)
        x0,x1=cur[0]['start'],cur[-1]['end'];q=(b-t0)/max(.05,x1-x0)
        out.append([dict(text=y['text'],start=t0+(y['start']-x0)*q,end=t0+(y['end']-x0)*q) for y in cur]);cur=[];t0=nxt
    return out
PAUSE={}
def script():
    out=[]
    for l in open('script.txt',encoding='utf8'):
        l=l.strip()
        if l and l[0]!='#':
            who,t=l.split(':',1)
            if who.strip()=='PAUSE':PAUSE[len(out)-1]=float(t);continue      # silence after the line above, for a fight
            out.append((who.strip(),t.split()))
    return out
def gap(w):return .20 if re.search(r'[.?!]["\')]*$',w) else .07 if re.search(r'[,;:]$',w) else 0
def save(W):
    json.dump(W,open('words.json','w'),ensure_ascii=False)
    n=len(W);d=W[-1]['e'];print(f'{n} words, {d:.1f}s, {n/d*60:.0f} words a minute')
    if d>179:print('TOO LONG: a Short must stay under 3 minutes')
if sys.argv[1]=='estimate':
    S=script();W=[];t=.05;ws=[(i,who,w) for i,(who,x) in enumerate(S) for w in x]
    syl=lambda w:max(1,len(re.findall(r'[aeiouy]+',w.lower())))+.6
    k=(len(ws)*60/WPM-sum(gap(w) for _,_,w in ws))/sum(syl(w) for _,_,w in ws)
    last=0
    for i,who,w in ws:
        if i!=last:t+=PAUSE.get(last,0);last=i
        d=syl(w)*k;W.append(dict(w=w,s=round(t,3),e=round(t+d,3),who=who,c=i));t+=d+gap(w)
    save(W)
else:
    C=json.load(open(sys.argv[2]));S=script();assert len(C)==len(S),f'{len(C)} clips but {len(S)} script lines'
    os.makedirs('voice',exist_ok=True);segs=[]
    for i,c in enumerate(C):
        f=c.get('file') or f'voice/{i:02d}.mp3'
        if 'url' in c and not os.path.exists(f):subprocess.run(['curl','-sSfL','-o',f,c['url']],check=True)
        ws=[w for w in c['words'] if w.get('type','word')=='word' and re.search(r'\w',w['text'])]
        if len(ws)!=len(S[i][1]):print(f'note: clip {i} has {len(ws)} spoken words, script has {len(S[i][1])}; using the spoken ones')
        Z=sentences(f,ws);segs+=[(i,f,z) for z in Z]
        L=loud(f);on=L>np.percentile(L,95)*.12;keep=np.zeros(len(on),bool)      # warn if a spoken word would be cut out
        for z in Z:keep[int(max(0,z[0]['start']-.03)*100):int((z[-1]['end']+.07)*100)+1]=True
        lost=np.nonzero(on&~keep)[0];runs=np.split(lost,np.nonzero(np.diff(lost)>6)[0]+1) if len(lost) else []
        for r in runs:
            if len(r)>=12:print(f'WARNING: clip {i} has speech at {r[0]/100:.2f}-{r[-1]/100:.2f}s that no word covers. Fix the word times near there in {sys.argv[2]} and run again.')
    speech=sum(x[2][-1]['end']-x[2][0]['start'] for x in segs);n=sum(len(x[2]) for x in segs);want=n*60/WPM
    # Speed up only within what still sounds human; the pause between sentences absorbs the rest.
    tempo=min(1.28,max(1.0,speech/(want-.17*len(segs))));pause=min(.3,max(.10,(want-speech/tempo)/len(segs)))
    print(f'speed x{tempo:.2f}, {pause:.2f}s between sentences');t=.05;W=[];flt=[];inp=[]
    for k,(i,f,ws) in enumerate(segs):
        a=max(0,ws[0]['start']-.03);b=ws[-1]['end']+.07;inp+=['-i',f]
        for w in ws:W.append(dict(w=w['text'],s=round(t+(w['start']-a)/tempo,3),e=round(t+(w['end']-a)/tempo,3),who=C[i]['who'],c=i))
        d=(b-a)/tempo;flt.append(f'[{k}:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=mono,atempo={tempo:.4f},afade=t=in:d=0.01,afade=t=out:st={max(0,d-.03):.3f}:d=0.03,adelay={int(t*1000)}:all=1[s{k}]')
        t+=d+pause-.05+(PAUSE.get(i,0) if k==len(segs)-1 or segs[k+1][0]!=i else 0)
    flt.append(''.join(f'[s{k}]' for k in range(len(segs)))+f'amix=inputs={len(segs)}:normalize=0:duration=longest,loudnorm=I=-16:TP=-2:LRA=7,aresample=44100[o]')
    subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(flt),'-map','[o]','-ac','1','voice.wav'],check=True);save(W)
