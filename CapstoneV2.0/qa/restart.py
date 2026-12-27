"""Two separate Windows WebView2 processes, isolated from the real student store."""
from pathlib import Path
import os,subprocess,sys
root=Path(__file__).resolve().parents[1]
p=root/'studio/qa/native'
exe=p/'StudyProbe.exe'
assert exe.exists() and os.name=='nt'
sample=p/'temporary-learner.bin'
if sample.exists():raise SystemExit('Use an empty lab profile folder.')
opt=subprocess.STARTUPINFO()
opt.dwFlags|=subprocess.STARTF_USESHOWWINDOW
opt.wShowWindow=subprocess.SW_HIDE
log=p/'probe.log'
log.write_text('',encoding='utf8')
for phase in ('start','resume'):
 proc=subprocess.run([str(exe)],cwd=p,env=dict(os.environ,ZHIYAN_LAB_FILE=phase),startupinfo=opt,timeout=55)
 print(log.read_text(encoding='utf8')[-540:])
 assert proc.returncode==0 and 'FAIL' not in log.read_text(encoding='utf8')
 if phase=='start':
  assert sample.exists() and '九点'.encode() not in sample.read_bytes()
  print('OK Profile written with Windows user data protection.')
assert not sample.exists() and 'PASS Profile restart' in log.read_text(encoding='utf8')
