"""Final check: size, length, black or frozen stretches, loudness."""
import subprocess,sys,re,json
f=sys.argv[1];q=lambda *a:subprocess.run(a,capture_output=True,text=True)
i=json.loads(q('ffprobe','-v','error','-show_streams','-show_format','-of','json',f).stdout);v=[s for s in i['streams'] if s['codec_type']=='video'][0];d=float(i['format']['duration'])
r=q('ffmpeg','-hide_banner','-i',f,'-vf','scale=270:-2,blackdetect=d=0.1:pix_th=0.04,freezedetect=n=0.0004:d=0.3','-af','ebur128','-f','null','-');e=r.stderr
if r.returncode:sys.exit('check could not run: '+e[-400:])
bl=re.findall(r'black_start:([\d.]+)',e);fr=re.findall(r'freeze_start: ([\d.]+)',e);I=re.findall(r'I:\s+(-?[\d.]+) LUFS',e)
w,h=v['width'],v['height'];ok=lambda b:'ok ' if b else 'FIX'
print(ok(abs(w/h-9/16)<.002),f'{w}x{h}');print(ok(d<179.5),f'{d:.1f}s');print(ok(not bl),'black at',bl or 'none');print(ok(not fr),'frozen at',fr or 'none');print(ok(I and -16<=float(I[-1])<=-12.5),'loudness',I[-1] if I else '?','LUFS')
