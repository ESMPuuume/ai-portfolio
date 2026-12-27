"""P1 only. Recreate the teaching example in an empty temporary directory."""
from pathlib import Path
import argparse
import hashlib
import os
import shutil
import subprocess
import sys
import tempfile
import zipfile


ROOT = Path(__file__).resolve().parent / '输入'
OFFICIAL = {
    'week15_部署/app.py': '4a85488e9efcc8df986c6b59cf4da97865452e611155d6ef8c7cd2104b7ce8bd',
    'weekpath.py': 'a981406d7300d1a0d55a650d0d62e28011a9711922e1e096ba7782f52fe6e632',
}
COURSE = [
    'data/愚公移山.txt', 'week07_RAG/llm.py', 'week07_RAG/rag_qa.py',
    'week08_Project/llm.py', 'week11_智能体/experiment_tools.py',
    'week11_智能体/planner_agent.py',
]


def prepare(archive, work):
    with zipfile.ZipFile(archive) as zf:
        for name, expected in OFFICIAL.items():
            members = [m for m in zf.infolist() if m.filename == name or m.filename.endswith('/' + name)]
            if len(members) != 1 or members[0].file_size > 65536:
                raise SystemExit('请使用老师发放的原始配套 ZIP。')
            raw = zf.read(members[0])
            if hashlib.sha256(raw).hexdigest() != expected:
                raise SystemExit('附件版本与本次实测不符，已停止。')
            dest = work / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(raw)
    for name in COURSE:
        dest = work / name
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / name, dest)
    print('已核验两份示例文件，复制六份课程输入。原有课堂程序保留在原处。')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('attachment', type=Path)
    parser.add_argument('--check', action='store_true', help='只核对附件和输入，不启动服务')
    parser.add_argument('--port', default=8501, type=int)
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix='chinese-lesson-') as tmp:
        root = Path(tmp)
        prepare(args.attachment, root)
        if args.check:
            return
        env = {k: v for k, v in os.environ.items() if 'KEY' not in k and 'TOKEN' not in k}
        env.update(PYTHONUTF8='1', PYTHONDONTWRITEBYTECODE='1',
                   DEEPSEEK_API_KEY='', PYTHON_DOTENV_DISABLED='1', LOCAL_MODEL='qwen2.5:0.5b',
                   NO_PROXY='127.0.0.1,localhost', STREAMLIT_BROWSER_GATHER_USAGE_STATS='false')
        print('请选择本地优先，勾选自动执行。按 Ctrl+C 停止本机服务。', flush=True)
        cmd = [sys.executable, '-B', '-m', 'streamlit', 'run', 'app.py',
               '--server.address', '127.0.0.1', '--server.port', str(args.port)]
        try:
            subprocess.run(cmd, cwd=root / 'week15_部署', env=env, check=True)
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    main()
