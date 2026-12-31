"""collect.py <generation_id> <generation_id> ...   (one per line of script.txt, in order)
Writes clips.json from ElevenLabs results already returned in this Claude session, so nobody has to retype word timings.
Run it after creative_get_flow_run_status has shown every clip as completed."""
import json,sys,glob,os
ids=sys.argv[1:];who=[l.split(':',1)[0].strip() for l in open('script.txt',encoding='utf8') if l.strip() and l.strip()[0]!='#' and not l.startswith('PAUSE:')]
if len(ids)!=len(who):sys.exit(f'{len(who)} script lines need {len(who)} ids, got {len(ids)}')
url={};words={}
def spoken(ws):
    # drop acting tags such as [worried, quiet]: they are not said aloud, but come back as words
    out=[];tag=False
    for w in ws:
        t=w['text']
        if t.startswith('['):tag=True
        if not tag:out.append(dict(text=t,type=w.get('type','word'),start=w['start'],end=w['end']))
        if ']' in t:tag=False
    return out
def take(o):
    if isinstance(o,dict):
        i=o.get('generation_id')
        if i in ids:
            u=o.get('fallback_download_url') or o.get('download_url')
            if u:url[i]=u
            if o.get('words'):words[i]=spoken(o['words'])
        for v in o.values():take(v)
    elif isinstance(o,list):
        for v in o:take(v)
    elif isinstance(o,str) and 'generation_id' in o and '{' in o:
        try:take(json.JSONDecoder().raw_decode(o[o.index('{'):])[0])
        except ValueError:pass
root=os.path.expanduser(os.environ.get('CLAUDE_CONFIG_DIR','~/.claude'))+'/projects'
for f in glob.glob(root+'/**/*',recursive=True):
    if not os.path.isfile(f) or not f.endswith(('.jsonl','.txt','.json')):continue
    for l in open(f,errors='ignore') if f.endswith('.jsonl') else [open(f,errors='ignore').read()]:
        if any(i in l for i in ids):
            try:take(json.loads(l))
            except ValueError:take(l)
miss=[i for i in ids if i not in url]
if miss:sys.exit(f'no finished result found for {miss}. Poll creative_get_flow_run_status again.')
now=[i for i in ids if i not in words]
if now:print('no word timings (normal for clips over about 60 words) for:',now,'\nAdd them before words.py: transcribe those clips with timestamps and match them to script.txt.')
json.dump([dict(who=w,url=url[i],words=words.get(i)) for w,i in zip(who,ids)],open('clips.json','w'),indent=1);print('clips.json:',len(ids),'clips')
