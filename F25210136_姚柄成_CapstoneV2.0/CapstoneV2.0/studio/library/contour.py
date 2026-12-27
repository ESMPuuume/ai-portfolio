"""Acoustic trace of the supplied, unmodified CC-BY-SA syllable files.
The plot is an estimate of the sample's voiced frames, not a pronunciation score.
Generate with Python, numpy, praat-parselmouth 0.4.7 and FFBIN pointing to a local ffmpeg executable.
"""
from pathlib import Path
import numpy as np
import parselmouth as pm
import hashlib,subprocess,json,os,sys
root=Path(__file__).resolve().parent
rate=16000
def decode(p):
 data=subprocess.check_output([os.environ.get('FFBIN','ffmpeg'),'-v','error','-nostdin','-i',str(p),'-map','0:a:0','-f','f32le','-ac','1','-ar','16000','pipe:1'])
 return np.frombuffer(data,dtype='<f4').astype('float64')
def pitch_track(a):
 snd=pm.Sound(a,rate)
 return snd.to_pitch_ac(time_step=.005,pitch_floor=105,pitch_ceiling=440,voicing_threshold=.55)
def measure(f):
 a=decode(f)
 assert rate*.2<=len(a)<3*rate and np.max(abs(a))>.008 and np.isfinite(a).all()
 a=a/max(abs(a))
 frames=[];track=pitch_track(a)
 for i in range(400,len(a)-400,160):
  part=a[i-400:i+400];r=np.sqrt(np.mean(part*part))
  value=track.get_value_at_time(i/rate)
  frames.append([int(i*1000/rate),round(float(r)*1000),round(value) if r>.025 and np.isfinite(value) else 0])
 # Suppress isolated octave errors, leave real gaps visible.
 p=[t[-1] for t in frames]
 for i,row in enumerate(frames):
  if p[i] and not any(abs(p[i]-k)<p[i]*.14 for j,k in enumerate(p) if 0<abs(i-j)<=2):row[-1]=0
 vox=[(x[0],x[2]) for x in frames if x[2]]
 if f.stem.startswith('ma'):
  print(f.stem,vox[::5])
 assert sum(x[1]>25 for x in frames)>=6
 return dict(ms=round(len(a)*1000/rate),path=frames,sha256=hashlib.sha256(f.read_bytes()).hexdigest())
sounds={p.stem:measure(p) for p in sorted((root/'sound').glob('*.mp3')) if p.stem in json.loads((root/'track-keys.json').read_text('utf8'))}
target=root/'waves.json'
encoded=json.dumps(sounds,separators=(',',':'))
if '--check' in sys.argv: assert json.loads(target.read_text(encoding='utf8'))==sounds
else: target.write_text(encoded,encoding='utf8')
print(len(sounds),'clips decoded, frames:',sum(len(s['path']) for s in sounds.values()))
