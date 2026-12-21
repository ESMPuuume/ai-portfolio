# 山水之间 · 华文小助手 v2.0

**中级中文班 · 一次听辨与表达练习 · 本机 Streamlit**

朗读的是“轻舟已过万重山”，机器却写下“万虫山”。两个词听起来一样，学生能用眼前的景象解释为什么选“重”吗？

[观看课堂演示，约 1 分 50 秒](课堂演示.mp4) · [五分钟路演](五分钟路演.md) · [项目报告草稿](项目报告.md) · [W14 评阅页](../week14_多模态/README.md)

![选字之后，比对真实转写和原诗的读音](../week14_多模态/evidence/02_同音辨字.png)

## 先试一遍

| 顺序 | 学生操作 | 教师看什么 |
| --- | --- | --- |
| 1　听故事 | 先选“把上花瓶”，再点“只听这一句” | 学生能否找到挡路的东西，说清“把山挖平”这个动作 |
| 2　辨诗音 | 先选“虫”，回听目标字，再选“重” | 能否用“层层叠叠”解释写法，再读“书包很重” |
| 3　看图写话 | 补“山”，把“山青水秀”改成“山清水秀”，写一个看得见的景物 | 同桌能复述哪个细节？“保存练习单”导出三项最后的作答 |
| 4　语音实验室 | “识别诗句”现场重算。再点“朗读点评”，播放中点“示范音插话” | 观察旧点评停下、新转写和拼音出现。也可以戴耳机主动打开麦克风，说自己的句子 |

### 两个开源项目补上了哪一环

W13 练习给定文字后才能辨音。现在 Vosk 提取真实转写与时间，W13 改造过的 pypinyin 把转写与原句分别注音。学生既能回听疑点，又能发现“音相同、字不同”。单用识别器会留下错字，单用拼音库找不到音频中需要复听的位置。两者配合，评价可以落在学生的理由上。

[原版与改造版的输出、许可证和 AI 披露](../week14_多模态/开源组合与许可.md) · [打断与迟到结果测试](../week14_多模态/M3_语音服务边界.md)

## 安装

保留完整作品集目录，包括 `data`、`week13_小游戏`、`week14_多模态`。以下命令在作品集根目录的 PowerShell 执行。实测 Windows、Python 3.10.11、Git、Chrome。无需配置 API Key。

**快速体验**　只有 Python 时，双击本目录的 [快速体验.cmd](快速体验.cmd)，或用下方备用入口。前三页可回听、辨字、写话和保存练习单，也可播放点评。现场识别需完成以下安装。

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r week15_部署/requirements.txt
git --version
```

**中文识别模型**　从 [Vosk 模型清单](https://alphacephei.com/vosk/models) 选 `vosk-model-small-cn-0.22`。已有解压目录时只需将 `VOSK_MODEL_PATH` 指向含 `am/final.mdl` 的目录。否则可在首次安装时执行下列命令。权重留在 Git 忽略的本机目录。

```powershell
$zip = Join-Path $env:TEMP ("vosk-" + [guid]::NewGuid() + ".zip")
Invoke-WebRequest -Uri "https://alphacephei.com/vosk/models/vosk-model-small-cn-0.22.zip" -OutFile $zip
if ((Get-FileHash $zip -Algorithm SHA256).Hash -ne "3af8b0e7e0f835ae9d414ce5df580237a3cfb08d586c9fbbb0f7ff29ad5b14ba") { throw "请确认模型版本" }
Expand-Archive -LiteralPath $zip -DestinationPath data/private
```

## 启动

```powershell
.\.venv\Scripts\python.exe -m streamlit run week15_部署/app.py --server.address=127.0.0.1 --server.port=8514 --browser.gatherUsageStats=false
```

进入 [本机课堂](http://127.0.0.1:8514/)。首次识别会加载模型。保持启动窗口开启，按 Ctrl+C 结束服务。

**备用入口**　运行 `python -X utf8 week15_部署/serve_local.py`，打开 [本机轻量版](http://127.0.0.1:8765/)。它复用课堂页面与识别程序。如果依赖安装在虚拟环境，改用该环境的 Python 启动。无需在两个端口同时运行。

**重算证据**　运行 `.\.venv\Scripts\python.exe -X utf8 week14_多模态/speech_lab.py --out my_listening.json`，从三份原音重新识别和注音。新文件不可与已有结果重名。重新合成仅在需要更换文案时使用，要求本机安装 Microsoft Huihui Desktop，可运行 `powershell -NoProfile -File week14_多模态/synthesize.ps1 -Destination new_voice`，输出到空目录。

## 已知限制

- 仅在本机开放。浏览器收音需要权限，建议用耳机。考场不方便录音时可以直接用示范音，按音频实际时长输入。不要求教师提供密钥。
- 前三页使用归档识别结果。语音实验室实时运行 Vosk 和注音。点评与追问由 Windows 在课前合成，实时反馈按规则选择。课堂过程不会自动调用云端模型。
- 只处理短句，普通话识别可能误听。课内多音字覆盖范围有限。文字检查可发现漏词和“山青水秀”等写法，不能判断整句语义或真人发音。评分和教学诊断需教师复核。
- 课堂界面不会自动保存录音文件。页面保留当轮状态，练习单由使用者主动下载。共用设备时点“重新开始”，关闭页面并妥善处理下载文件。
- 本次实测覆盖 Chrome 桌面与手机宽度模拟、合成音和虚拟麦克风。实体手机与真人课堂尚待试用。网络不稳定时可出示随附的实际操作录像。
