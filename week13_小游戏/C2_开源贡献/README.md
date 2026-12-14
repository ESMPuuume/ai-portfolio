# C2 开源贡献记录 · “万重山”的读音

**2026 年 12 月 14 日 13:00（北京时间）**，ESMPuuume 已向 [mozillazg/phrase-pinyin-data](https://github.com/mozillazg/phrase-pinyin-data) 提交 [PR #66](https://github.com/mozillazg/phrase-pinyin-data/pull/66)。归档时为 Open，等待上游审核。本次只有一次提交，涉及一个文件，新增两行，没有删除。[分支提交](https://github.com/ESMPuuume/phrase-pinyin-data/commit/5439cb59957287e344037ca7e509e137f803ae2f) · [上游差异](https://github.com/mozillazg/phrase-pinyin-data/pull/66/files)

## 为什么改这一处

在[多音字辨读练习](../开源改造/README.md)里，把“轻舟已过万重山”交给 pypinyin 0.55.0，“重”被标成了 zhòng。这里的“重”表示层，读 chóng。[《重編國語辭典修訂本》「萬重」条](https://dict.revised.moe.edu.tw/dictView.jsp?ID=161946&la=1&powerMode=0)举的正是这句诗。

[python-pinyin 贡献指引](https://github.com/mozillazg/python-pinyin/blob/aab5e696eac5c3a92575a18521db28547c1476bb/.github/CONTRIBUTING.md)将词组读音问题指向数据仓库。修正限定在“万重山”和“萬重山”这两个完整词组。如果只写“万重”，在“一万重量单位”中容易把“重量”拆开。另一个课堂案例“太行、王屋二山”只在教学项目里处理，以免改变“我不太行”一类口语的读音。

## 远端范围和本地测试

按[上游修改说明](https://github.com/mozillazg/phrase-pinyin-data#修改数据)，本次 PR 仅在手工词表 `overwrite.txt` 中增加简繁两行。两份派生词表的生成结果在本地复验。

以 [99b9fa8](https://github.com/mozillazg/phrase-pinyin-data/commit/99b9fa87503f6598c94dd7c083c170b71675410b) 为基线，按 Makefile 的合并顺序生成两份词表，检查了每份表里两条读音各出现一次。[本地合并差异](wan-chong-shan.patch)保留三份词表的差异供复核。

使用 `load_phrases_dict` 在进程内加载新增读音。两种写法及其在诗句中的读音共 4 例得到预期结果，6 例对照没有变化。此处记录的是补丁效果，pypinyin 已发布版本不会因提交 PR 自动更新。

在本目录的独立 Python 环境中运行以下命令，可复现 10 项读音检查。要一并检查三份词表，可在上游基线副本中应用本地合并补丁，再用 `python verify.py 上游副本路径` 指定该目录。

```powershell
python -m pip install pypinyin==0.55.0
python verify.py
```

[复验脚本](verify.py) · [实测输出](验证记录.txt)

**AI 使用披露**　ChatGPT Work / Codex 参与了定位词组、整理修改、生成测试、编写说明及在授权下提交 PR。PR 正文也说明了 AI 协助。
