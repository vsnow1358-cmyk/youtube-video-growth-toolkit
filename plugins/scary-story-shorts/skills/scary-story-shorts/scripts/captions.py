"""Captions: 2 or 3 words at a time, bold white, black edge, 70% down the frame. Speakers other than the narrator get their own colour.
A caption never crosses a speaker change, the end of a sentence or a silence, so a short line like "Eleven." still stands alone.
project.json "captionWords": 3 is the default; 1 brings back one word at a time."""
import json,re
P=json.load(open('project.json'));W=json.load(open('words.json'));col=P.get('captionColors',{});w,h=P['width'],P['height'];k=w/1080
MAXW=int(P.get('captionWords',3));SIZE=104;ROOM=940;GAP=.4;SHORT=.3
try:
    from PIL import ImageFont
    F=ImageFont.truetype('LiberationSans-Bold.ttf',SIZE);wide=lambda s:F.getlength(s)
except Exception:wide=lambda s:len(s)*SIZE*.58
bgr=lambda c:c[4:6]+c[2:4]+c[0:2]
T=lambda t:f'{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}'
ends=lambda s:re.search(r'[.?!]["\'\u2019\u201d]*$',s)
def clean(i):
    t=re.sub(r'^[^\w$]+|[^\w%]+$','',W[i]['w']).replace('\u2019',"'")
    return t if not t or t in P.get('names',[]) or t=='I' or t.startswith("I'") or (i and not ends(W[i-1]['w'])) else t[0].lower()+t[1:]
def text(a,b):                      # commas stay inside a caption; only ? and ! stay at its end
    o=[clean(i)+(',' if i<b-1 and re.search(r',["\']*$',W[i]['w']) else '') for i in range(a,b)]
    m=re.search(r'([?!])["\'\u2019\u201d]*$',W[b-1]['w']) if MAXW>1 else None
    return ' '.join(x for x in o if x)+(m[1] if m else '')
def stop(b):                        # when the caption that ends before word b leaves the screen
    e=W[b-1]['e'];n=W[b]['s'] if b<len(W) else e+9
    return n if n-e<GAP else e+(.15 if MAXW==1 else .35)
def cost(a,b):                      # lower is better; None = does not fit
    if b-a>1 and wide(text(a,b))>ROOM:return None
    d=stop(b)-W[a]['s'];c=1+(6 if b-a==1 else 0)+max(0,SHORT-d)*60
    return c+sum(3 for i in range(a,b-1) if W[i]['w'].rstrip('"\'').endswith((',',';',':')))
runs=[];a=0
for i in range(1,len(W)+1):
    if i==len(W) or W[i]['who']!=W[i-1]['who'] or ends(W[i-1]['w']) or W[i]['s']-W[i-1]['e']>=GAP:runs.append((a,i));a=i
caps=[]
for a,b in runs:
    best={a:(0,None)}
    for j in range(a+1,b+1):
        o=[(best[i][0]+c,i) for i in range(max(a,j-MAXW),j) if (c:=cost(i,j)) is not None]
        best[j]=min(o)
    j=b;R=[]
    while j>a:R.append((best[j][1],j));j=best[j][1]
    caps+=R[::-1]
o=f'''[Script Info]
ScriptType: v4.00+
PlayResX: {w}
PlayResY: {h}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: C,Liberation Sans,{SIZE*k:.0f},&H00FFFFFF,&H00FFFFFF,&H00080608,&H60000000,-1,0,0,0,100,100,0,0,1,{6*k:.1f},{4*k:.1f},5,40,40,0,1

[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
'''
quick=[]
for a,b in caps:
    s,e,t=W[a]['s'],stop(b),text(a,b)
    if not t:continue
    if e-s<.25:quick.append(f'{s:.1f}s "{t}"')
    z=f"\\fs{int(SIZE*k*ROOM/wide(t))}" if wide(t)>ROOM else ''
    o+=f"Dialogue: 0,{T(s)},{T(e)},C,,0,0,0,,{{\\pos({w//2},{int(h*.705)})\\1c&H{bgr(col.get(W[a]['who'],'FFFFFF'))}&{z}}}{t}\n"
open('captions.ass','w',encoding='utf8').write(o);print(len(W),'words in',len(caps),'captions;',len(quick),'on screen under 0.25 s',', '.join(quick[:12]))
