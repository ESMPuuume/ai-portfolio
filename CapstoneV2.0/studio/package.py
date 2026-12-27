"""Create a per-user Windows installer, a portable ZIP and a SHA-256 extraction check.
Installer building does not run msiexec or install a product on the host.
"""
import xml.etree.ElementTree as ET, json, hashlib, uuid, subprocess, zipfile, sys, os
from pathlib import Path
R=Path(__file__).resolve().parent
out=R/'release-verified'
out.mkdir(exist_ok=True)
P=R/'dist'
Q=R/'qa'
Q.mkdir(exist_ok=True)
args=[a for a in sys.argv[1:] if not a.startswith('--')]
W=Path(args[0]).resolve() if args else Path(os.environ.get('WIX','tools/wix'))/'bin'
if not all((W/(tool+'.exe')).is_file() for tool in ['candle','light','dark']):raise SystemExit('Pass the WiX 3 bin folder as first argument.')
# The largest offline resource is close to 1 GiB. Read in bounded blocks on school PCs.
def stream_hash(handle):
    h=hashlib.sha256()
    for block in iter(lambda:handle.read(1048576),b''):h.update(block)
    return h.hexdigest()
def file_hash(p):
    with p.open('rb') as handle:return stream_hash(handle)
verify_only='--verify-existing' in sys.argv
files={f.relative_to(P).as_posix():file_hash(f) for f in sorted(P.rglob('*')) if f.is_file()}
for k in files:
 assert not any(n in k.lower() for n in ['.env','__pycache__','.pyc','.tmp','probe','study.dat','学习档案_','privateprofile'])
 assert k in ['知言.exe','使用说明.txt','备用/中文自习室.html'] or k.startswith('lib/')
(out/'inventory.json').write_text(json.dumps(files,indent=2,ensure_ascii=False),'utf8')
def sha(x):return hashlib.sha256(x).hexdigest()
def g(rel):return str(uuid.uuid5(uuid.UUID('763479bc-bd15-4852-b231-a892e62ac84c'),rel)).upper()
def code(k,r):return k+sha(r.encode())[:20]
def elem(parent,tag,**kv):return ET.SubElement(parent,tag,attrib=kv)
ns="http://schemas.microsoft.com/wix/2006/wi"
v='2.2.1'
base='ZhiyanStudio-'+v+'-x64'
root=ET.Element('Wix',xmlns=ns)
prod=elem(root,'Product',Id=g('product-'+v),Language='2052',Codepage='936',Name='知言 · 中文自习室 2.2.1',Manufacturer='知言中文自习室',Version=v,UpgradeCode=g('upgrade'))
elem(prod,'Package',InstallerVersion='500',Compressed='yes',InstallScope='perUser',InstallPrivileges='limited',Platform='x64',SummaryCodepage='936',Description='知言中文自习室 离线体验版')
elem(prod,'MajorUpgrade',DowngradeErrorMessage='此电脑已安装较新的知言版本。')
elem(prod,'Media',Id='1',Cabinet='studio.cab',EmbedCab='yes',CompressionLevel='mszip')
elem(prod,'Icon',Id='StudyIcon.ico',SourceFile=str(R/'native'/'Zhiyan.ico'))
elem(prod,'Property',Id='ARPPRODUCTICON',Value='StudyIcon.ico')
elem(prod,'Property',Id='ARPNOMODIFY',Value='1')
folder=elem(prod,'Directory',Id='TARGETDIR',Name='SourceDir')
d=elem(folder,'Directory',Id='LocalAppDataFolder')
basefolder=elem(d,'Directory',Id='UserProgramsFolder',Name='Programs')
dirs={'':elem(basefolder,'Directory',Id='StudyFolder',Name='ZhiyanStudy21')}
start=elem(folder,'Directory',Id='ProgramMenuFolder')
feature=elem(prod,'Feature',Id='ZhiyanFeature',Title='中文自习室',Level='1',Absent='disallow')
def component(folder,rel):
 cid=code('C',rel)
 comp=elem(folder,'Component',Id=cid,Guid=g('component/'+rel),Win64='yes')
 elem(comp,'RegistryValue',Root='HKCU',Key=r'Software\ZhiyanStudy21\Files',Name=cid,Type='integer',Value='1',KeyPath='yes')
 elem(feature,'ComponentRef',Id=cid)
 return comp
def where(rel):
 if rel in dirs:return dirs[rel]
 parent,_,name=rel.rpartition('/')
 dirs[rel]=elem(where(parent),'Directory',Name=name,Id=code('D',rel))
 return dirs[rel]
ident={}
for rel,digest in sorted(files.items()):
 path=P/rel
 assert file_hash(path)==digest,rel
 direct,_,name=rel.rpartition('/')
 comp=component(where(direct),rel)
 fileid=code('F',rel)
 ident[fileid]=rel
 elem(comp,'File',Id=fileid,Name=name,Source=str(path),Vital='yes',Checksum='yes' if name.endswith(('.exe','.dll')) else 'no')
# Remove empty installation folders on uninstall, never user exports.
for rel,d in dirs.items():
 comp=component(d,'__folder__'+rel)
 elem(comp,'RemoveFolder',Id=code('Rm',rel),On='uninstall')
comp=component(start,'__entry__')
elem(comp,'Shortcut',Id='MenuShortcut',Name='知言 · 中文自习室 2.2.1',Description='课后练习中文',Target='[StudyFolder]知言.exe',WorkingDirectory='StudyFolder',Icon='StudyIcon.ico')
src=out/'build.wxs'
ET.indent(root,space='  ');ET.ElementTree(root).write(src,encoding="utf-8",xml_declaration=True)
msi=out/(base+'.msi')
portable=out/(base+'-portable.zip')
def run(exe,*args):
 result=subprocess.run([W/(exe+'.exe'),'-nologo',*args],cwd=out,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
 lines=result.stdout.decode('utf8','replace')
 if result.returncode:
   print(exe,result.returncode,lines[:1000]);raise RuntimeError(exe)
 if 'warning' in lines.lower():print(lines[:850])
if '--from-msi' not in sys.argv and not verify_only:
 run('candle','-out','build.wixobj','build.wxs')
 run('light','-sval','-out',msi.name,'build.wixobj')
print('MSI',msi.stat().st_size,flush=True)
# Use a new, isolated target for every decompilation.
unpacked=Q/('msi-'+file_hash(msi)[:12]+'-'+uuid.uuid4().hex[:6]);unpacked.mkdir(parents=True,exist_ok=True)
run('dark','-x',str(unpacked),str(msi),'-o',str(unpacked/'manifest.wxs'))
tree=ET.parse(unpacked/'manifest.wxs')
names={n.attrib['Id']:n.attrib for n in tree.findall('.//{*}File')}
assert set(names)==set(ident),(len(names),len(ident))
assert not tree.findall('.//{*}CustomAction')
for key,rel in ident.items():
 assert names[key]['Name'].casefold()==Path(rel).name.casefold()
 target=unpacked/'File'/key
 assert target.is_file() and file_hash(target)==files[rel],rel
assert len(tree.findall('.//{*}Shortcut'))==1
assert tree.find('.//{*}Shortcut').attrib['WorkingDirectory']=='StudyFolder'
# WiX dark may infer Advertise=yes for a directory property with a Unicode name.
# Check the verbatim target inside the actual installer database in read-only mode.
import ctypes as ct
from ctypes import wintypes as wt
api=ct.WinDLL('msi')
db,view,row=wt.UINT(),wt.UINT(),wt.UINT()
try:
 assert api.MsiOpenDatabaseW(str(msi),None,ct.byref(db))==0
 assert api.MsiDatabaseOpenViewW(db,'SELECT `Target`,`WkDir` FROM `Shortcut`',ct.byref(view))==0
 assert api.MsiViewExecute(view,0)==0 and api.MsiViewFetch(view,ct.byref(row))==0
 for i,expect in [(1,'[StudyFolder]知言.exe'),(2,'StudyFolder')]:
  val=ct.create_unicode_buffer(400)
  length=wt.DWORD(400)
  assert api.MsiRecordGetStringW(row,i,val,ct.byref(length))==0 and val.value==expect,val.value
 print('Windows Installer database shortcut and working folder OK')
finally:
 for h in [row,view,db]:
  if h.value:api.MsiCloseHandle(h)

print('MSI contents verified by decompiling',len(files),'files',flush=True)
if not verify_only:
 with zipfile.ZipFile(portable,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=2) as z:
  for rel in files:z.write(P/rel,'ZhiyanStudio-2.2.1/'+rel)
with zipfile.ZipFile(portable) as z:
 assert sorted(z.namelist())==sorted('ZhiyanStudio-2.2.1/'+rel for rel in files)
 for rel,digest in files.items():
  with z.open('ZhiyanStudio-2.2.1/'+rel) as entry:assert stream_hash(entry)==digest,rel
print('ZIP',portable.stat().st_size,'bytes',len(files),'files')
checks={'application':'知言 · 中文自习室','version':v,'arch':'x64','scope':'per-user','sourceFiles':len(files),
 'sha256MatchAfterUnpackingMSI':len(ident),'shortcuts':1,'shortcutTargetInInstaller':'[StudyFolder]知言.exe','customActions':0,
 'sha256MatchInZip':len(files),'systemInstallationPerformed':False,
 'msiSHA256':file_hash(msi),'zipSHA256':file_hash(portable)}
(Q/'pack-verified.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2),encoding='utf8')
