import sys,re,json,subprocess,urllib.parse,concurrent.futures as c
qs=["roblox scary story animation shorts","roblox animation story in this town shorts","skinwalker roblox animation short","roblox story shorts in this world everyone","blocky animation fight short roblox","roblox horror story animation monster rule"]
def walk(o):
    if isinstance(o,dict):
        yield o
        for v in o.values(): yield from walk(v)
    elif isinstance(o,list):
        for v in o: yield from walk(v)
def go(q):
    h=subprocess.run(['curl','-sSL','-m','25','-A','Mozilla/5.0','-H','Accept-Language: en-US','-H','Cookie: SOCS=CAI','https://www.youtube.com/results?hl=en&gl=US&search_query='+urllib.parse.quote(q)],capture_output=True,text=True)
    m=re.search(r'var ytInitialData = (\{.*?\});</script>',h.stdout,re.S)
    if not m:return q,['no data',len(h.stdout),h.stderr[-200:]]
    r=[]
    for o in walk(json.loads(m[1])):
        if 'shortsLockupViewModel' in o:
            v=o['shortsLockupViewModel'];r.append(('S',v.get('accessibilityText'),v.get('entityId')))
        if 'videoRenderer' in o:
            v=o['videoRenderer'];r.append(('V',v['title']['runs'][0]['text'],v.get('viewCountText',{}).get('simpleText'),v.get('publishedTimeText',{}).get('simpleText'),v.get('lengthText',{}).get('simpleText'),v.get('ownerText',{}).get('runs',[{}])[0].get('text')))
    return q,r
with c.ThreadPoolExecutor(6) as p:
    for q,r in p.map(go,qs):
        print('\n##',q)
        for x in r[:28]:print(x)
