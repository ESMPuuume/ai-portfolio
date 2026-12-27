from pathlib import Path
import hashlib,sys,json,statistics,subprocess,tempfile
root=Path(__file__).resolve().parent
entries=json.loads((root/'selected.json').read_text('utf8'))
sample,issues,tracks={},[],{}
files=sorted((root/'sound').glob('*.mp3'))
step=80
if '--segment' in sys.argv:
 import numpy as np,parselmouth as pm
 offset=int(sys.argv[-2])
 for f in files[offset:offset+step]:
  k=f.stem
  try:
   s=pm.Sound(str(f));y=s.values.mean(axis=0)
   assert .16<s.duration<12 and np.isfinite(y).all() and np.max(abs(y))>.005
   fs=int(s.sampling_frequency)
   s=s.convert_to_mono().resample(16000,30)
   y=s.values[0];y=y/max(abs(y))
   vals=s.to_pitch_ac(time_step=.005,pitch_floor=105,pitch_ceiling=440,voicing_threshold=.55)
   frames=[]
   for i in range(400,len(y)-400,160):
    t=i/16000
    r=np.sqrt(np.mean(y[i-400:i+400]**2));v=vals.get_value_at_time(t)
    frames.append([round(t*1000),round(float(r)*1000),round(v) if r>.025 and np.isfinite(v) else 0])
   p=[u[-1] for u in frames]
   for i,row in enumerate(frames):
    if p[i] and not any(abs(p[i]-v)<p[i]*.14 for j,v in enumerate(p) if 0<abs(i-j)<=2):row[2]=0
   active=[v for t,l,v in frames if v]
   nums=[l for t,l,v in frames if l>25]
   assert len(nums)>6
   if len(active)<6:issues.append((k,'insufficient voiced frames'));continue
   seg=[round(np.median(u)) for u in np.array_split(active,4)]
   sample[k]=[round(s.duration*1000),*seg,round(max(abs(s.values[0]))*1000),len(active)]
   if k in entries:
    tracks[k]=dict(ms=round(s.duration*1000),path=frames,sha256=hashlib.sha256(f.read_bytes()).hexdigest())
  except Exception as ex:issues.append((k,str(ex)))
 Path(sys.argv[-1]).write_text(json.dumps([sample,issues,tracks]),'utf8')
 sys.exit(0)
# Isolate successive Praat batches so memory stays bounded during a complete rebuild.
with tempfile.TemporaryDirectory() as td:
 scratch=Path(td)/'batch.json'
 for i in range(0,len(files),step):
  subprocess.run([sys.executable,__file__,'--segment',str(i),str(scratch)],check=True)
  sm,err,t=json.loads(scratch.read_text('utf8'));sample.update(sm);issues.extend(err);tracks.update(t)
assert len(sample)==len(files),issues
assert not issues,issues
legacy=json.loads((root/'waves.json').read_text('utf8'))
assert set(tracks)==set(entries) and set(legacy)<=set(tracks)
out={k:v for k,v in tracks.items() if k not in legacy}
file=root/'traces.json'
if '--check' in sys.argv:
 assert json.loads(file.read_text('utf8'))==out
else:file.write_text(json.dumps(out,separators=(',',':'))+'\n',encoding='utf8')
if '--report' in sys.argv:Path(sys.argv[sys.argv.index('--report')+1]).write_text(json.dumps(sample,separators=(',',':')),'utf8')
print(f'{len(sample)} clips decoded, {len(out)} additional pitch tracks, {len(legacy)} tracks covered by contour.py')
