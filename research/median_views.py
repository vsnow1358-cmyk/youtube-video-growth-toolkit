import subprocess,re,statistics as s,sys
t=open(sys.argv[1]).read();sec=re.split(r'\n## ',t)
def n(x):
    m=re.search(r', ([\d.]+) ?(thousand|million)? views?, (\d+) (minute|hour|day|week|month|year)s? ago',x)
    if m:return float(m[1])*{'thousand':1e3,'million':1e6,None:1}[m[2]],m[4],int(m[3])
for q in sec:
    v=[n(l) for l in q.splitlines() if l.startswith("('S'")];v=[x for x in v if x]
    r=[a for a,u,k in v if u=='day' and k<=7]; 
    if v:print(q.splitlines()[0],'| n',len(v),'median',s.median(a for a,_,_ in v),'| 1-7 days old n',len(r),'median',s.median(r) if r else None)
