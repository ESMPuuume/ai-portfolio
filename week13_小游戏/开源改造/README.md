# 山中有声 · 《愚公移山》多音字辨读

W13 开源项目自选作业 · A 档 · [mozillazg/python-pinyin](https://github.com/mozillazg/python-pinyin) 的 [0.55.0 发布包](https://pypi.org/project/pypinyin/0.55.0/)

课文第一句里，“太行、王屋二山”的“行”怎么读？把原句交给 pypinyin 0.55.0，得到的是 **tài xíng**。多写一个“山”字，输入“太行山”，程序又能读对。这个差异让人想检查分词过程。课堂上，教师可以先让学生读山名，再拿“行云流水”做对照，请学生说说为什么同一个字会有两种读音。

## 先试一轮

双击 [课堂练习.html](课堂练习.html)，无需安装、联网或登录。每题先朗读，再选音，最后用反馈里的词义解释读音。八道题覆盖行、重、中。选“改造前后”查看程序对照，返回练习会保留进度。所有答题状态只保存在当前页面，刷新即清空。

![两处多音字修正及六项保留结果](evidence/前后对照.png)

[答题前](evidence/练习.png) · [第一题选错后的解释](evidence/答后.png) · [浏览器离线测试](evidence/browser.txt)

## 在本地运行源码

在当前目录打开 PowerShell。运行条件为 Python 3.9 或以上版本和 Git。首次安装需要联网获取指定版本的 wheel，后续运行完全离线。若已在当前环境装好对应版本，可以直接运行 `python run.py --test`。

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install --only-binary=:all: -r requirements.txt
.\.venv\Scripts\python.exe run.py
.\.venv\Scripts\python.exe run.py --test
```

单独比较一句，或把教师版切换为挖空练习版。

```powershell
.\.venv\Scripts\python.exe run.py --original "太行、王屋二山" "轻舟已过万重山"
.\.venv\Scripts\python.exe run.py --lesson "太行、王屋二山" "轻舟已过万重山"
.\.venv\Scripts\python.exe run.py --practice "行云流水" "百发百中"
.\.venv\Scripts\python.exe run.py --lesson -s TONE3 "万重山"
```

[run.py](run.py) 核对三个源文件的 SHA-256，再把补丁应用到临时副本。原始安装和全局词典均不变。程序退出时自动清理临时副本。网页内置八题的实测记录，浏览器内不运行 Python。重新改动词库后，`--test` 会检查离线题目与命令行结果是否仍一致。

## 改了哪里

原库的命令从 `runner.main` 进入，`Pinyin.seg` 先把文本切成词，`DefaultConverter._phrase_pinyin` 再查词音，没有命中就逐字查。若在最后一步把所有的“行”都换成 háng，“行云流水”就会读错。这里把修正限定在需要的语境里。

| 文件和原版位置 | 改动 | 检查方式 |
| --- | --- | --- |
| `pypinyin/core.py` 第 56、147 行附近，`Pinyin.__init__` 与 `pre_seg` | 新增课堂开关。优先保留“太行山”“万重山”和课文里与“王屋”并列的“太行”，其他片段送回原分词器。独立查询“太行”按山名处理。 | “看太行、王屋二山”读 háng，“你太行了”仍读 xíng。 |
| `pypinyin/converter.py` 第 27、252 行附近，`DefaultConverter` 和 `_phrase_pinyin` | 给课堂实例增加三条词组注音。每次新建音节列表，交给原库转换声调，避免后一次调用误用上一次的数字声调。 | “万重山”读 wàn chóng shān，切至 TONE3 得到 wan4 chong2 shan1。 |
| `pypinyin/runner.py` 第 76、103 行附近，`get_parser` 和 `main` | 新增互斥参数 `--lesson` 和 `--practice`。对齐切词和音节后才挖去行、重、中，数字与连续标点原样保留。禁用会造成多个答案或丢掉标点的组合。 | “百发百中”显示 bǎi fā bǎi ____。冲突参数会报错，不生成误导性的习题。 |

完整可重放的 [源码差异](lesson.patch) 与 [变更统计](evidence/diffstat.txt) 对应上游 3 个文件，新增 53 行、删除 3 行。补丁之外另有运行脚本及网页，用于独立复验和课堂投影。

## 验证与局限

[原版、课堂版、练习版输出及 12 项测试](evidence/run.txt) 来自 Python 3.10.11。八题中两处修正，六题保留原读音。另用“愚公移山 → 山清水秀 → 秀外慧中 → 中流砥柱”作回归检查，四个成语的完整读音没有变化。“秀外慧中”和“中流砥柱”的“中”都读 zhōng，“百发百中”的末字读 zhòng。可以在接龙结束后请学生按词义分组。

| 片段 | 0.55.0 原版 | 开启课堂模式 | 判断依据 |
| --- | --- | --- | --- |
| 太行、王屋二山 | tài xíng | tài háng | “太行”是山名，参照[教育部《重编国语辞典修订本》“太行山”](https://dict.revised.moe.edu.tw/dictView.jsp?ID=49800&la=0&powerMode=0)。 |
| 轻舟已过万重山 | wàn zhòng shān | wàn chóng shān | “重”表示层，参照[《早发白帝城》拼音对读](https://iverieli.nplg.gov.ge/bitstream/1234/73830/1/Chinuri_Poezia.pdf#page=121)。 |

适用范围限于本课词组及明确语境，不处理所有古文异读，也不评估学生的实际发音。连续语流中的变调仍由教师示范。接入期末助手时，可以让教师先核对注音，再把练习投给学生。

## 许可证核查表

| 项目 | 代码许可 | 数据或模型许可 | 我的用法是否触发限制 |
| --- | --- | --- | --- |
| [pypinyin 0.55.0](https://pypi.org/project/pypinyin/0.55.0/) | MIT，发行包中的[许可原文](LICENSE-pypinyin.txt)列明 mozillazg、闲耘 | 元数据列出下两项数据来源，无模型权重 | 补丁包含上游代码片段，随附原版权与许可声明。未打包原库和安装环境。 |
| [pinyin-data](https://github.com/mozillazg/pinyin-data) | 仓库标注 MIT | 整理仓库标注 MIT，README 列出 Unihan、汉典等来源。Unicode 数据另有[许可与声明要求](https://www.unicode.org/license.txt)。 | 使用本地安装包的默认词库，保留小量示例输出。不复制单字数据文件，也未单独取用或再发上游数据集。 |
| [phrase-pinyin-data](https://github.com/mozillazg/phrase-pinyin-data) | 仓库标注 MIT | 整理仓库标注 MIT，列有多个来源。其中 [CC-CEDICT](https://www.mdbg.net/chinese/dictionary?page=cc-cedict) 数据按 CC BY-SA 4.0 发布。 | 不额外导入或改发 CC-CEDICT，不分发整份词典。若日后再发布其改编数据，需署名、说明修改并按相同许可共享。 |
| 本课补充内容 | 补丁所涉上游段落沿用上游许可 | 取材自《列子·汤问》、李白《早发白帝城》和常用成语，三条词音与教学提示按课堂语境编写，无模型 | 引用古典原文片段，未复制现代译注或词典释义。 |

**结论**　本作业提交带原始许可的补丁、自编教学内容及少量运行证据。只在本地安装依赖，不把整理仓库的 MIT 标记推及所有外部数据来源。

## AI 使用披露

本次使用 ChatGPT Work / Codex 辅助选题、走读上游源码、编写三个文件的补丁、制作网页、执行命令行与浏览器测试并整理记录。代码和说明由 AI 起草。现有日志可以验证程序输出，尚无学生本人逐行走读及亲手改写的记录。本课的 Python 源码改造保留在课堂版。另向上游词组数据仓库提交了[“万重山”读音修正 PR #66](https://github.com/mozillazg/phrase-pinyin-data/pull/66)，见 [C2 开源贡献记录](../C2_开源贡献/README.md)。
