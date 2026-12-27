"""Read-only offline check for the six Capstone artefacts. Python 3.10+."""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
PROOF = ROOT / 'week16_收官/evidence'


def check(ok, reason):
    if not ok:
        raise SystemExit('检查未通过：' + str(reason))


def item(path):
    p = (ROOT / path).resolve()
    check(p.is_relative_to(ROOT) and p.exists(), path)
    if p.is_file():
        check(p.stat().st_size > 0, path)
    return p


def read(path):
    return item(path).read_text(encoding='utf-8-sig')


def data(path):
    return json.loads(read(path))


def digest(path):
    h = hashlib.sha256()
    with item(path).open('rb') as f:
        for block in iter(lambda: f.read(1024 * 1024), b''):
            h.update(block)
    return h.hexdigest()


def links(path):
    text = read(path)
    count = 0
    for target in re.findall(r'!?\[[^\]\n]*\]\(([^)\n]+)\)', text):
        ref = urlsplit(target.strip('<>'))
        if not ref.path or ref.scheme or ref.netloc:
            continue
        target_path = item(path.parent / unquote(ref.path))
        if re.fullmatch(r'L\d+', ref.fragment):
            check(int(ref.fragment[1:]) <= len(read(target_path).splitlines()), target)
        count += 1
    return count


def main():
    m = data('SUBMISSION.json')
    items = m['deliverables']
    check([x['id'] for x in items] == list(range(1, 7)), '六项清单')
    for entry in items:
        item(entry['path'])
    print('已定位六件交付物')
    readme, report = read(items[1]['path']), read(items[3]['path'])
    for header in ('安装', '启动', '已知限制'):
        check('## ' + header in readme.splitlines(), header)
    heads = re.findall(r'^## (.+)$', report, re.MULTILINE)
    expected = ['项目流程', '学科价值', '技术亮点', '伦理反思', 'AI 使用披露']
    check(len(heads) == 5 and all(k in h for k, h in zip(expected, heads)), '五段报告')
    docs = [item(x['path']) for x in items if x['path'].endswith('.md')]
    docs += [item(items[0]['build']), *sorted((ROOT / 'week16_收官').rglob('*.md')),
             item('week15_部署/m4/README.md')]
    print('必备标题齐全，共核查', sum(links(path) for path in docs), '个内部链接')
    checks = {s.split('  ', 1)[1]: s[:64] for s in read(m['checksums']).splitlines()}
    movie = items[2]
    verified = data(movie['proof'])
    check(movie['url'] in readme, '网盘入口')
    check(digest(movie['path']) == verified['sha256'] == checks['Zhiyan-Capstone-v2.0.mp4'], '视频校验')
    check(verified['decoded'] and 0 < verified['seconds'] < 300, '视频解码记录')
    check(read(movie['subtitles']).count('-->') == verified['captions'], '字幕条数')
    print('主片指纹匹配，已记录', verified['seconds'], '秒，', verified['captions'], '条字幕')
    source = item(items[0]['path'])
    version = m['app_version']
    check(data(source / 'package.json')['version'] == version, '软件版本')
    html_hash = digest(m['entrypoint'])
    check(html_hash == checks[f'ZhiyanStudio-{version}-Basic.html'], '基础版入口')
    check(html_hash == data(source / 'studio/desktop-files.json')['lib/school/index.html'], '桌面页面')
    for feature in m['features']:
        item(feature['code'])
        with item(feature['evidence']).open('rb') as f:
            check(f.read(8) == b'\x89PNG\r\n\x1a\n', feature['name'])
    pack = data(PROOF / 'pack-verified.json')
    check(pack['sourceFiles'] == pack['sha256MatchInZip'] == pack['sha256MatchAfterUnpackingMSI'], '安装包日志')
    check(pack['msiSHA256'] == checks[f'ZhiyanStudio-{version}-x64.msi'], 'MSI 清单')
    check(pack['zipSHA256'] == checks[f'ZhiyanStudio-{version}-x64-portable.zip'], '便携包清单')
    for dataset in ('boxes-school', 'boxes', 'game-boxes'):
        rows = data(PROOF / (dataset + '.json'))
        check(rows and all(not r['problems'] and not r['rail'] and r['spill'] <= 2 and r['nav'] <= 2
                           for r in rows), dataset)
        print(dataset, len(rows), '条布局记录')
    for test in ('final-host', 'final-restart', 'final-suite', 'final-units'):
        check('PASS' in read(PROOF / (test + '.txt')), test)
    print('文件和现存证据核对完成。没有联网、重跑模型或代替现场验收。')


if __name__ == '__main__':
    main()
