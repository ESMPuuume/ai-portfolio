"""Build on x64 Windows with .NET Framework 4.8. No installation steps."""
from pathlib import Path
import hashlib,os,shutil,subprocess,sys
here=Path(__file__).resolve().parent
os.chdir(here)
lab='--lab' in sys.argv
target=Path('qa/native' if lab else 'dist')
(target/'lib').mkdir(exist_ok=True,parents=True)
cfg=Path('build/Assets.g.cs')
dlls=['Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll','WebView2Loader.dll']
items=[]
for f in dlls:
    p=Path('vendor')/f
    shutil.copyfile(p,target/'lib'/f)
    items.append('{@"lib\\'+f+'","'+hashlib.sha256(p.read_bytes()).hexdigest()+'"}')
assets={k:[] for k in ('Shell','Page','Runtime','Reader','Translator','Coach')}
assets['Shell']=items
game=target/'lib'/'school'
inputs=[(p,p.relative_to('extras')) for p in Path('extras').rglob('*') if p.is_file()]
inputs.append((Path('build/Studio.html'),Path('index.html')))
for p,relative in sorted(inputs):
    dest=game/relative
    dest.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(p,dest)
    group=('Page' if relative.name=='index.html' else 'Translator' if 'opus-mt-zh-en' in relative.parts else 'Reader' if 'bge-small-zh-v1.5' in relative.parts or relative.name=='cards.json' else 'Runtime')
    assets[group].append('{@"'+str(dest.relative_to(target))+'","'+hashlib.sha256(dest.read_bytes()).hexdigest()+'"}')
if set(x.relative_to(game) for x in game.rglob('*') if x.is_file())!={x[1] for x in inputs}:raise SystemExit('unexpected file in school folder')
# Local inference is distributed separately from the WebView content directory.
coachdir=target/'lib'/'coach'
coachdir.mkdir(parents=True,exist_ok=True)
coachfiles=[*sorted(Path('resources/runtime').glob('*')),Path('resources/zh.gguf')]
def digest(p):
    with p.open('rb') as fs:
        h=hashlib.sha256()
        for chunk in iter(lambda:fs.read(2**20),b''):h.update(chunk)
        return h.hexdigest()
for p in coachfiles:
    out=coachdir/p.name
    ref=digest(p)
    if out.name=='zh.gguf':assert ref=='6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e'
    if not out.is_file() or out.stat().st_size!=p.stat().st_size or digest(out)!=ref:
        shutil.copyfile(p,out)
    assets['Coach'].append('{@"'+str(out.relative_to(target))+'","'+ref+'"}')
assert set(x.name for x in coachdir.iterdir())==set(p.name for p in coachfiles)
if not lab:
    (target/'备用').mkdir(exist_ok=True)
    shutil.copyfile('build/Studio.html',target/'备用'/'中文自习室.html')
    shutil.copyfile('native/使用说明.txt',target/'使用说明.txt')
    shutil.copytree('vendor/notices',target/'lib'/'许可',dirs_exist_ok=True)
    for f in Path('font').glob('*.txt'):shutil.copyfile(f,target/'lib'/'许可'/f.name)
assert all(assets.values())
cfg.write_text('internal static class Assets {\n'+''.join('public static readonly string[,] '+key+'={\n'+',\n'.join(rows)+'};\n' for key,rows in assets.items())+'}\n',encoding="utf-8")
name='StudyProbe.exe' if lab else '知言.exe'
opts=['/nologo','/target:winexe','/utf8output','/codepage:65001','/platform:x64','/optimize+','/warnaserror+',r'/win32icon:native\Zhiyan.ico',r'/win32manifest:native\zhiyan.manifest',r'/resource:native\Arrival.png,studio.emblem','/out:'+str(target/name)]
opts+=['/r:'+f for f in ['System.dll','System.Drawing.dll','System.Windows.Forms.dll','System.Core.dll','System.Security.dll','System.Web.Extensions.dll']+['vendor\\'+d for d in dlls[:2]]]
if lab:opts+=['/define:LAB',r'native\Probe.cs']
if lab and '--film' in sys.argv:opts+=['/define:FILM',r'native\Film.cs']
opts+=[r'native\Program.cs',r'native\Profile.cs',r'native\Coach.cs',r'native\Splash.cs',str(cfg)]
subprocess.run([str(Path(os.environ['WINDIR'])/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'),*opts],check=True)
print('Built',target/name,(target/name).stat().st_size,'bytes')
if lab and '--run' in sys.argv:
    opt=subprocess.STARTUPINFO()
    opt.dwFlags|=subprocess.STARTF_USESHOWWINDOW
    opt.wShowWindow=subprocess.SW_HIDE
    (target/'probe.log').write_text('',encoding='utf-8')
    r=subprocess.run([str((target/name).resolve())],cwd=target,timeout=260,startupinfo=opt)
    log=target/'probe.log'
    print(log.read_text(encoding='utf-8') if log.exists() else 'no tester log')
    if r.returncode or not log.exists() or 'PASS' not in log.read_text(encoding='utf-8'):
        sys.exit(1)
