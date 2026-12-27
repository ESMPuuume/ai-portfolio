"""Rehydrate the large offline components from the student's own distribution.
No download, no overwriting source edits, no reading of learner files."""
import sys,hashlib,json,shutil
from pathlib import Path
here=Path(__file__).resolve().parent
if len(sys.argv)!=2:raise SystemExit('python restore_assets.py "<folder containing Zhiyan.exe and lib>"')
src=Path(sys.argv[1]).resolve(strict=True)
table=json.loads((here/'desktop-files.json').read_text('utf8'))
def sha(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
verify=[]
for name,digest in table.items():
    if name.startswith('lib/coach/'):
        dest=here/'resources'/('' if name.endswith('/zh.gguf') else 'runtime')/Path(name).name
    elif name.startswith('lib/school/') and name!='lib/school/index.html':
        dest=here/'extras'/name[len('lib/school/'):]
    else:continue
    origin=(src/name).resolve(strict=True)
    if not origin.is_relative_to(src) or not dest.resolve().is_relative_to(here):raise SystemExit('Invalid folder')
    if sha(origin)!=digest:raise SystemExit('Mismatch in source bundle: '+name)
    if dest.exists() and sha(dest)!=digest:raise SystemExit('Will not overwrite changes: '+str(dest.relative_to(here)))
    verify.append((origin,dest,digest))
for origin,dest,digest in verify:
    dest.parent.mkdir(exist_ok=True,parents=True)
    if not dest.exists():
        print(dest.relative_to(here))
        with dest.open('xb') as out,origin.open('rb') as inp:shutil.copyfileobj(inp,out,1024*1024)
    if sha(dest)!=digest:raise SystemExit('Copy failed')
print('Verified',len(verify),'offline resources.')
