"""在临时目录重放 W13 的改动。需要 Python 3.9+、Git 和 requirements.txt。"""
from hashlib import sha256
from importlib.metadata import distribution, PackageNotFoundError
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import os
import re
import shutil
import subprocess
import sys

HERE = Path(__file__).resolve().parent
ORIGINAL = {
    'core.py': '1575e91eaabf14421447916c0a892acaa64fb86949d4e6494ea9cd3b4661a0e4',
    'converter.py': '1bbd6c9b63d033a1c05f929b94ac7002a0e4c6d226e48bdbe074250fa4a15e44',
    'runner.py': '9c1e65c34300391daf7f9d67d62b6b8b5cfc92fcd53baf8f3c0806268e1f4452',
}
WORDS = ['太行、王屋二山', '行云流水', '轻舟已过万重山', '举足轻重',
         '中流砥柱', '百发百中', '行家里手', '重见天日']
CONTROL = ['愚公移山', '山清水秀', '秀外慧中', '中流砥柱']
TARGETS = ['háng', 'xíng', 'chóng', 'zhòng', 'zhōng', 'zhòng', 'háng', 'chóng']


def prepare(work):
    try:
        package = distribution('pypinyin')
    except PackageNotFoundError:
        raise SystemExit('缺少 pypinyin，请在本目录运行 python -m pip install -r requirements.txt')
    if package.version != '0.55.0':
        raise SystemExit('仅适配 0.55.0，请使用独立虚拟环境。')
    if not shutil.which('git'):
        raise SystemExit('未找到 Git，请安装 Git 或直接打开课堂练习.html。')
    dst = work / 'pypinyin'
    shutil.copytree(package.locate_file('pypinyin'), dst,
                    ignore=shutil.ignore_patterns('__pycache__', '*.pyc'))
    for name, digest in ORIGINAL.items():
        data = (dst / name).read_bytes().replace(b'\r\n', b'\n')
        if sha256(data).hexdigest() != digest:
            raise SystemExit('源码与指定版本不符，未继续打补丁：' + name)
        (dst / name).write_bytes(data)
    # Windows 上的 git checkout 可能把补丁换行改为 CRLF。
    (work / 'lesson.patch').write_bytes((HERE / 'lesson.patch').read_bytes().replace(b'\r\n', b'\n'))


def call(work, *args, expected=0):
    # 独立进程导入临时副本，原安装目录保持原样。
    env = dict(os.environ, PYTHONUTF8='1', PYTHONDONTWRITEBYTECODE='1')
    env.pop('PYTHONPATH', None)
    proc = subprocess.run([sys.executable, '-m', 'pypinyin', *args],
                          cwd=work, env=env, input='', capture_output=True, encoding='utf8')
    if proc.returncode != expected:
        raise SystemExit(proc.stderr or '启动失败，请核对参数。')
    return proc.stdout.splitlines() if not expected else proc.stderr


def compare(work):
    words = WORDS + CONTROL
    before = call(work, *words)
    subprocess.run(['git', 'apply', '--no-index', str(work / 'lesson.patch')],
                   cwd=work, check=True)
    after = call(work, '--lesson', *words)
    gaps = call(work, '--practice', *words)
    for word, raw, lesson, gap in zip(words, before, after, gaps):
        print(f'{word}\n  原版   {raw}\n  课堂   {lesson}\n  练习   {gap}')
    return before, after, gaps


def verify(work, before, after, gaps):
    checks = []

    def check(label, match):
        if not match:
            raise SystemExit('FAIL  ' + label)
        checks.append(label)
        print('PASS ', label)

    check('十二个词句逐行输出', len(before) == len(after) == len(gaps) == 12)
    check('原版复现两个问题', 'xíng' in before[0] and 'zhòng' in before[2])
    check('改造后八个目标位置与标准读音一致',
          all(gaps[i].count('____') == 1 and gaps[i].replace('____', sound) == after[i]
              for i, sound in enumerate(TARGETS)))
    check('四个接龙词保持原注音', before[8:] == after[8:])
    check('不加参数时原命令行为保持不变', call(work, *(WORDS + CONTROL)) == before)
    check('数字声调经过原库风格转换', call(work, '--lesson', '-s', 'TONE3', '万重山', '太行') ==
          ['wan4 chong2 shan1', 'tai4 hang2'])
    check('不把口语的“太行”改成山名',
          call(work, '--lesson', '你太行了') == ['nǐ tài xíng le'])
    check('长词优先，保留上下文', call(work, '--lesson', '太行山', '看太行、王屋二山') ==
          ['tài háng shān', 'kàn tài háng 、 wáng wū èr shān'])
    check('数字、连续标点及多个空位不移位',
          call(work, '--practice', 'A01...行云流水？中流砥柱') == ['A01... ____ yún liú shuǐ ？ ____ liú dǐ zhù'])
    check('拒绝多个候选读音', '课堂模式' in call(work, '--lesson', '-m', '行', expected=2))
    check('拒绝同时选两种模式',
          '--lesson' in call(work, '--lesson', '--practice', '行', expected=2))
    html = (HERE / '课堂练习.html').read_text(encoding='utf8')
    data = json.loads(re.search(r'<script id="results" type="application/json">(.*?)</script>',
                                html, re.S).group(1))
    check('离线练习的题干与三组程序输出一致',
          data == [list(row) for row in zip(WORDS, before, after, gaps)])
    print(f'通过 {len(checks)} / {len(checks)}')


def main(args):
    with TemporaryDirectory(prefix='lesson_pinyin_') as temp:
        work = Path(temp)
        prepare(work)
        if not args or args == ['--test']:
            print('pypinyin 0.55.0  |  Python', sys.version.split()[0],
                  '|', subprocess.check_output(['git', '--version'], text=True).strip())
            results = compare(work)
            if args:
                verify(work, *results)
            return
        if args[0] == '--original':
            args = args[1:]
        else:
            subprocess.run(['git', 'apply', '--no-index', str(work / 'lesson.patch')],
                           cwd=work, check=True)
        print('\n'.join(call(work, *args)))


if __name__ == '__main__':
    main(sys.argv[1:])
