# 知言 · 中文自习室 2.2.1 源码 · Capstone v2.0

这是 Windows 桌面版、浏览器备用版和晴川街三款游戏的同一份源代码。要直接练习，请先完整解压 [桌面便携包](https://github.com/ESMPuuume/ai-portfolio/releases/tag/v2.0)，打开 `知言.exe`。仅试用教学主线时，打开本目录 `index.html` 即可。源码压缩包若没有该文件，可用下方命令构建。

## 启动

选择「日常中文」，点「开始学习」。在阿宁的消息下写“我没还书。”，点“还”查看两种读音。返回消息后查看提示，写清什么时候还书，发送后比较原句和改句。点「新句辨音」，判断“还伞”的“还”怎么读。

## 已知限制

基础版保留改写、查词、拼音、换题与复习。本机语义检索和机译需要随行版或桌面版。小安的生成式辅导仅在桌面完整版可用，模型不参与正式评分。初次为访客。个人电脑上从「本机自动保存」开启一次即可，学校公用账户请保留访客模式。桌面档案受当前 Windows 账户保护，同一账户下的人能访问。拼音入门的自我介绍和电话号码两课不存自由回答，其他拼音课只留未完成的草稿。浏览器版仅存本机浏览器，清空数据、移动文件可能丢失记录。没有跨设备同步。

## 目录

| 文件 | 作用 |
| --- | --- |
| [消息练习](studio/src/23-notes.js) · [教学判断](studio/core/notes.js) | 先保留原句，找到遗漏的交际信息，再由学生改写 |
| [字词释义](studio/src/28-entries.js) · [语境读音](studio/core/reading.js) | 区分字、词、读音、用法。个别精编条目与通用词典的覆盖程度不同 |
| [拼音课](studio/src/26b-lessons.js) · [拼音表](studio/src/26-chart.js) · [例音匹配](studio/core/phonetics.js) | 先用情境听懂问题，再写一句自己的回答。声母和韵母借完整音节示范，例音可按四声查找 |
| [录音索引](studio/library/reading-list.txt) · [基频复算](studio/library/additional.py) · [示范文本](studio/library/chunks.json) | 单字音与合成词句分别标明来源。曲线表示录音的基频估计与强度 |
| [选关](game/src/selection.js) · [人物对话](game/src/story.js) | 关卡缩略图给出路线、订单和线索的差异。立绘在固定画框内换表情 |
| [语音](studio/src/26-listening.js) · [录音分析](studio/library/contour.py) | 声母、韵母、声调对照及听辨，不对学习者录音评分 |
| [练习材料](studio/library/lessons.cjs) · [错字反馈](studio/core/diagnose.js) · [小卷](studio/src/27-papers.js) | 三级书写、四级选词，提交后给出针对实际答案的反馈 |
| [新题](studio/core/cases.js) · [复习](studio/src/25-path.js) · [记录规则](studio/core/coach.js) | 区分查阅、游戏尝试、看过提示、原题订正与换题独立答对 |
| [游戏消息](game/src/pocket.js) · [主程序接收](studio/src/21-arcade.js) | 在受限的内嵌页面运行游戏，只传递进度、练习事实和指定合照等消息 |
| [回声小径](game/src/echo.js) · [街角花店](game/src/flower.js) · [五枝花](game/src/counter.js) · [第七张合照](game/src/story.js) | 可编辑玩法与故事。[题目和寻路](game/src/rules.js) |
| [本机推理](studio/native/Coach.cs) · [阅读与翻译](studio/extras/infer.mjs) | 本机 Qwen 选讲、开放对话、BGE 检索与 OPUS 机译 |
| [档案校验](studio/core/archive.js) · [Windows 档案](studio/native/Profile.cs) | 版本兼容、限制输入、按用户保护本地档案与导出合照 |

## 安装

在本目录或解压后的 `Zhiyan-2.2.1-src` 目录运行下列命令。建议 Windows x64、Node.js 24、npm、Python 3.11 或以上、安装有 Microsoft Edge。此处的 Python 用于构建，使用成品时不需要安装它。开发依赖见 [package.json](package.json)，首次安装依赖时需要网络或已有缓存。

```powershell
npm install
npm run build
npm test
```

用新版 Edge 或 Chrome 打开 `studio\build\Studio.html`。游戏单独运行的入口为 `game\build\index.html`。课程中使用的桌面程序统一管理游戏进度，禁用页面麦克风权限。单独打开游戏页面时使用该页面自己的档案。

## 恢复可选模型，构建随行版和桌面版

大模型和推理运行环境保留在配套的桌面成品中。可用同版本便携包完整解压后的内层目录，也可使用本次交付的 `01_桌面版`。在下例中，把 `$app` 改为能直接看见 `lib` 和 `知言.exe` 的目录。

```powershell
$app = 'D:\ZhiyanStudio-2.2.1'
python studio\restore_assets.py "$app"
npm run travel
python studio\compile.py
```

还原脚本依据 [桌面文件清单](studio/desktop-files.json) 验证 `lib\school` 和 `lib\coach` 中的相应资源，不联网，不读取学习档案，遇到本地改动即停止。优先执行还原，再改动 `infer.mjs`。随行版为 `studio\build\Travel.html`，携带语义检索与中译英。桌面版为 `studio\dist\知言.exe`，还支持本机生成式辅导与 Windows 账户保护的可选存档。运行环境见 [使用说明](studio/native/使用说明.txt)。

编译 C# 时使用 Windows 自带的 .NET Framework 4.x 编译器。可选安装包构建需要 WiX 3 的 `candle.exe`、`light.exe`、`dark.exe`。把参数指向实际 bin 目录。

```powershell
python studio\package.py "C:\tools\wix\bin"
```

该脚本生成当前用户的 MSI 和便携 ZIP，随后拆开逐文件核对。脚本不会安装程序。开发时请使用新的输出目录，避免在同一路径中混放不同版本的库。MSI 和 C# 编译产物含构建信息，重新编译后的字节可能不同。

## 验证

在基础版构建后可单独执行 `npm run test:school` 检查小屏布局、工具切换和浏览器档案。桌面版测试程序编译后用 `python qa\restart.py` 检查刚输入就退出、重启续写与删除本机档案。在创建 `checks` 目录后，可用 `node qa/untrusted.cjs` 核对同一问题在正常和夹带指令的文章中的反馈。随行版用 `node qa/untrusted.cjs --travel`。相关实现见 [导航和过渡](studio/src/01-motion.js)、[窗口适配](studio/styles/zzz-11window.css) 与 [自动保存](studio/src/02-local-profile.js)。

```powershell
npm run test:ui
python studio\compile.py --lab --run
```

第一条使用静音的无头 Edge 和临时浏览器档案。测试输入均为虚构示例。先生成基础版。若已生成随行版，测试也会覆盖随行版。第二条需要预先恢复桌面模型，使用单独的测试程序和测试目录。先执行 UI 检查可为桌面版照片导出测试准备一张真实游戏合照。正式程序不编译 `Probe.cs` 与 `Film.cs`。

可选的跨版本验证使用 `node qa\upgrade.cjs "旧版基础页面完整路径"`，仅在临时访客会话中创建测试数据。声音分析结果已随源码提供。重新核算时，使用 NumPy、praat-parselmouth 0.4.7、可用的 FFmpeg 和 `python studio\library\contour.py --check`，也可通过环境变量 `FFBIN` 指定 FFmpeg 路径。

录屏脚本单独保留在 [桌面录制](studio/native/Film.cs)、[备考与游戏录制](qa/overview22.cjs) 和 [字幕编码](qa/encode.py)。常规构建和测试无需录屏。录屏使用真实界面和虚构输入，显示操作指针，字幕在内容区下方。

校验 2.1 档案可以运行 `node qa\upgrade21.cjs "旧版基础页面完整路径"`。新增测试也可单独运行。

```powershell
node qa\phonetics22.cjs
node qa\chart22.cjs
node qa\classroom22.cjs
node qa\typography.cjs
node qa\navigation22.cjs
node qa\portrait.cjs
python studio\library\additional.py --check
```

若改动题干或学习点正文，先还原配套离线资源，在 `studio` 目录运行 `node lab\index.cjs`，然后回到源码根目录重新构建。脚本用本机向量模型重建 160 条索引。`studio/library/chunks.ps1` 仅供有 Microsoft Huihui 的开发环境重新制作示范文件，常规构建直接使用现成录音。

## 实操录制

`qa/overview22.cjs` 用鼠标和键盘操作真正的基础版页面，记录浏览器帧、光标和操作时间。桌面测试模式下的 `Film.cs` 录制已载入本机模型的 WebView2 客户区。两者均使用独立的测试档案，全程静音。需要支持 libass 与 libx264 的 FFmpeg 以及 Python Pillow。

```powershell
node qa\overview22.cjs checks\overview
python qa\encode.py checks\overview run
python studio\compile.py --lab --film --run
```

最后一条命令会写出本次 `tour-` 开头的目录名。在项目根目录用 `python qa\encode.py "studio\qa\native\本次录制目录名" capstone` 生成带字幕的复盘视频。演示的任务结果由应用实际产生，模型措辞和计时可能有差别。交付时应检查录制结果和字幕时间。

## 资料与适用范围

[素材与许可](studio/vendor/notices/第三方来源.txt) 及同目录许可文件包含第三方工具、数据和录音的来源。语音数据及其分析衍生数据与 CC-CEDICT 各按原许可使用。游戏配乐为项目此前制作的原有音轨。项目中的人物、短篇、订单与学习者均为虚构。备考练习为自编。本次测试验证操作和数据一致性，未评定学习成效或正式 HSK 成绩。

不要把模型、已导出的个人档案或含有真实学习者内容的记录放入公开仓库。
