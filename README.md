# 知言 · 中文自习室 | Capstone v2.0

**《人工智能在学习环境中的应用与实践》期末作品 · 国际中文教育 · 课后自主陪练**

同学问“你什么时候能还给我？”我回“我没还书。”句子说得通，对方还是不知道明天能不能拿到书。《知言》让学习者带着这句初稿查“还”的读音，自己补上时间，比较前后两次回答，再到“还伞”里独立判断一次。

**[看 1 分 58 秒演示](https://pan.quark.cn/s/7569b6555b37)　·　[下载 Windows 便携版](https://github.com/ESMPuuume/ai-portfolio/releases/download/v2.0/ZhiyanStudio-2.2.1-x64-portable.zip)　·　[下载单文件基础版](https://github.com/ESMPuuume/ai-portfolio/releases/download/v2.0/ZhiyanStudio-2.2.1-Basic.html)　·　[项目报告](项目报告.md)**

![阿宁问还书时间。学生补上“明天上午”，右侧保留初稿和修改稿](week16_收官/evidence/03-contrast.png)

## 期末交付物

**[F25210136_姚柄成_CapstoneV2.0](F25210136_姚柄成_CapstoneV2.0/)**　独立目录内有完整的六件材料。解压后双击 [index.html](index.html) 可离线运行《知言》。[独立核对说明](F25210136_姚柄成_CapstoneV2.0/README.md)

课程标签为 `v2.0`，对应《知言》客户端 `2.2.1`。本页前半部分是期末提交，后半部分保留各周作品。[版本发布页](https://github.com/ESMPuuume/ai-portfolio/releases/tag/v2.0) · [六项文件清单](SUBMISSION.json) · [收官预习与验证记录](week16_收官/验收记录.md)

| 交付物 | 入口 | 复核内容 |
| --- | --- | --- |
| ① 源码 | [CapstoneV2.0](CapstoneV2.0/) · [基础版入口](CapstoneV2.0/index.html) | 解压到本机运行，按下文从初稿走到换题 |
| ② README | 本页 · [构建与测试](CapstoneV2.0/README.md) | 安装、启动、已知限制 |
| ③ 演示视频 | [夸克网盘](https://pan.quark.cn/s/7569b6555b37) · [仓库内 MP4](week16_收官/演示视频/知言_国际中文陪练_CapstoneV2.0.mp4) · [字幕](week16_收官/演示视频/知言_国际中文陪练_CapstoneV2.0.srt) | 桌面版实际操作，静音，中文字幕。约 0:28 本机选讲、1:05 复习、1:30 引文核对 |
| ④ 项目报告 | [项目报告.md](项目报告.md) | 五段正文，含伦理反思与 AI 使用披露 |
| ⑤ 路演材料 | [路演稿.md](路演稿.md) | 一人操作 90 秒、教学价值和取舍 60 秒、评审提问 30 秒 |
| ⑥ 开源贡献 | [开源贡献记录.md](开源贡献记录.md) | 1 个公开 Issue、2 个公开 PR，逐项列明 C1–C4 状态 |

## 安装

- **学校电脑快速体验**　用 Edge 或 Chrome 打开下载到本机的 `ZhiyanStudio-2.2.1-Basic.html`。若已有完整仓库，直接使用 `CapstoneV2.0/index.html`。GitHub 文件预览只显示文件信息，须先下载。无需账号、Python、密钥或模型。
- **完整体验**　使用 Windows 10/11 x64、.NET Framework 4.8、Edge WebView2 Runtime，建议内存至少 8 GB。完整解压便携包，保留 `lib` 文件夹。也可以从[发布页](https://github.com/ESMPuuume/ai-portfolio/releases/tag/v2.0)选当前用户 MSI。升级前请导出原档案。校内设备如限制运行程序，使用基础版即可。
- **源码构建**　从仓库根目录运行下面的命令。实测 Windows x64、Node.js 24、npm 11、Edge。首次安装需要网络。构建结果在 `studio/build/Studio.html`。桌面模型和推理运行库随成品提供，[还原步骤](CapstoneV2.0/README.md)单列。

```powershell
cd CapstoneV2.0
npm install
npm run build
npm test
```

## 启动

双击完整解压后的 `知言.exe`，或双击本地基础版 HTML。两条入口都可以完成下面的练习。第一次打开是访客，默认静音。

1. 选择「日常中文」，点「开始学习」。在阿宁的消息下写“我没还书。”，先保留在输入框里。
2. 点“还”，比较“我还没还书”中 hái 和 huán 的意思，返回原消息。初稿应当仍在。
3. 点「查看提示」。桌面版还可点「本机 AI 选讲」。把原句改为“我还没还书，明天上午就还给你。”，点「发送」。右侧应同时出现原句和修改稿。
4. 点「新句辨音」，读“雨停了，我来还伞。”，选 huán 后点「提交」。打开「练习记录」，核对这次作答与前面查看提示的区别。

**上课前准备**　如果只能带一个文件，就带基础版 HTML。若要演示本机 AI，请带整个便携包，解压后先在目标电脑上试开一次。个人电脑可从欢迎页点「本机自动保存」，昵称可留空。开启一次后自动保存，出现“已存本机”再退出。换电脑用 Ctrl+S 导出。公用电脑建议保持访客模式。

## 三处可以当场核查的教学设计

| 学习者做什么 | 能看到什么 | 代码与实测 |
| --- | --- | --- |
| 精读一则音乐会取票通知 | 报了名就能去拿票吗？点引文，核实条件是“抽中的人”。随行版和桌面版按语义检索。引文明确时直接回答，需要补充且符合条件时才走桌面端的检索增强生成分支 | [检索与回答](CapstoneV2.0/studio/src/15-read.js#L117) · [引文定位](week16_收官/evidence/07-article.png) |
| 在拼音课听句子或改做阅读 | 短句配图、例音、拼音和声调曲线共同呈现。阅读作答与听辨作答分开记录 | [拼音课](CapstoneV2.0/studio/src/26b-lessons.js) · [小屏实测](week16_收官/evidence/lay1024voice.png) |
| 查看小安的讲解，再独立作答 | 本机 Qwen 根据草稿和学习记录选择讲法。答题后小安的表情、图标和解释随结果变化 | [提示选择](CapstoneV2.0/studio/src/25-path.js#L26) · [选讲实测](week16_收官/evidence/02-ai.png) · [新题反馈](week16_收官/evidence/04-result.png) |

## 已知限制

- 基础版使用本地规则和词典。随行版另含 BGE 语义检索和 OPUS 中译英。生成式选讲和自由对话需要桌面完整版。机译、识别和模型回复可能有误，条件、数字与引文需核对。
- 推荐 1024×768 或更大屏幕。窗口随可用工作区和系统缩放调整。极小区域的字会变小，可用最大化、大字或减少动画。实测范围见[布局与存档验证](week16_收官/验收记录.md)。
- 桌面档案由当前 Windows 账户保护。同一账户的使用者可以打开它。浏览器档案保存在当前浏览器和文件位置，清理浏览器数据或移动文件可能丢失。没有云端登录或跨机同步。完整导出的 JSON 含明文草稿和对话。
- 题目为自编练习，参考部分 HSK 题型。曲线描述示范录音。听辨、改写或一题答对都不能换算成正式成绩。学生录音、真实身份信息、私钥与个人档案不得入仓。

本地文件核对可在仓库根目录执行 `python -X utf8 week16_收官/验证提交.py`，仅使用 Python 标准库。另附[发布文件 SHA-256](week16_收官/SHA256SUMS.txt)。[P1 备课示例](week16_收官/P1_备课示例/README.md)和[《山水之间》多端同步](week15_部署/m4/README.md)是独立课程材料，运行《知言》不需要启动这些服务。

---

## ai-portfolio · 历周作品存档

以下保留课程前十四周的原有说明与复现方法。下文中的 Python 环境和 API 配置适用于相应周次。

**W14 课堂作品《山水之间》**　听到“万重山”，机器为什么写出“万虫山”？学生先回听，再比较读音与字形，最后用成语写一处景物。

[课堂演示视频](week15_部署/课堂演示.mp4) · [W14 五项作业与证据](week14_多模态/README.md) · [W14 课堂程序](week15_部署/README.md) · [W13 成语接龙与开源改造](week13_小游戏/README.md) · [学期开源贡献记录](week14_多模态/开源贡献记录.md)

如果希望快速了解项目成果，可以从以下三项开始：

- **教学成品：** [《愚公移山》45 分钟教师审阅版备课单](week11_智能体/outputs/备课单_愚公移山_教师审阅版.md)
- **执行过程：** [W11 四阶段规则过滤证据](week11_智能体/evidence/W11_四阶段规则过滤证据.md)
- **实际应用：** [Dify 国际中文教学助教作文试跑记录](week12_低代码/平台试跑记录.md)

本仓库尽量保留代码、原始运行记录、人工修订成果及实验依据，方便核查项目从设计到实现的过程。

---

## 📖 一、项目成果概览

目前已经完成或形成以下阶段性成果：

- **提示词工程：** 建立 8 份教学提示词模板，涵盖作文批改、出题、听力、口语、教案、生词筛查和课堂活动。
- **Python 教学自动化：** 开发生词表 CSV 处理程序，实现 HSK4 筛选、词性统计、分组及练习生成。
- **云端大模型调用：** 使用 DeepSeek API 开发命令行学科问答机器人。
- **本地大模型部署：** 使用 Ollama 在本机运行 Qwen2.5 0.5B 模型。
- **双引擎统一封装：** 实现本地与云端模型的统一调用、故障回退、耗时记录和 Token 用量统计。
- **RAG 知识库问答：** 实现文本分块、向量化、相似度检索、资料约束回答及出处返回。
- **学科智能问答助手 v1.0：** 支持纯对话和基于资料的问答，并提供出处显示开关及相似度拦截。
- **Function Calling：** 实现时间查询、安全计算、HSK 查询和课文难度评估四种工具。
- **MCP 工具生态：** 完成 MCP 服务端与客户端实践，实现工具注册、发现、会话初始化及调用。
- **M1 会话协议：** 设计事件结构、状态机、服务端权威、幂等处理及断线重连机制。
- **Plan-then-Execute 智能体：** 实现《愚公移山》四阶段备课，支持计划审批、资料检索、逐阶段执行和人工确认。
- **智能体安全实验：** 通过提示注入实验验证规则过滤，并完成知识库恢复与 SHA-256 校验。
- **低代码 AI 应用：** 使用 Dify 创建国际中文教学助教，完成指定作文的真实试跑。
- **开源社区贡献：** 向 Hugging Face 的 smolagents 提交 Issue #3390，报告 Gradio 多工具调用展示异常，并提供两个版本的复现证据。

---

## 📚 二、W1–W9 · 从教学任务到工具调用

这一阶段主要完成 AI 辅助教学资源设计、Python 自动化、大模型调用、RAG 及智能体工具调用的基础学习。

下表中的运行命令以仓库根目录为基准；特别注明工作目录的项目，需要先进入相应文件夹。

### W1 · Python 环境与 AI 学科任务

**核心任务：** 使用 AI 对话工具辅助完成国际中文教学任务，体验如何将模糊需求逐步转化为可执行指令。

**交付物：**

| 文件 | 内容 |
|---|---|
| `hello.py` | Python 环境配置验证脚本 |
| `ai任务单.md` | AI 使用过程、提示词迭代、实践成果与反思 |

任务单记录了生词筛查、听力练习、口语教案等任务的设计过程，并总结了角色设定、结构化指令和人工修订的重要性。

**运行入口：**

```bash
python W1/hello.py
```

[W1 任务单](W1/ai任务单.md)

### W2 · 教学提示词库（Prompt Library）

**核心任务：** 建立能够反复使用的标准化教学提示词模板。

**交付物：**

`prompt-library/` 共包含 8 份提示词模板及 1 份迭代记录。

| 文件 | 主要用途 |
|---|---|
| `作文批改.md` | 辅助学生作文批改与反馈 |
| `出题.md` | 教学练习及试题设计 |
| `口语话题设计.md` | 口语话题、教案与情景对话 |
| `听力理解题设计.md` | 听力材料与理解题生成 |
| `教案扩展.md` | 教学环节和教案内容扩展 |
| `生词筛查.md` | 生词 HSK 等级、拼音、词性和释义标注 |
| `讲法语练.md` | 讲解、示范与练习设计 |
| `课堂活动.md` | 课堂互动活动设计 |
| `迭代实录.md` | 提示词从模糊需求到定稿的迭代过程 |

本阶段采用【角色】【任务】【要求】【示例】的结构化提示词思路，提高教学指令的清晰度与复用性。

**使用方式：** 直接阅读并复制相应 Markdown 模板使用。

[提示词库](prompt-library/) · [迭代实录](prompt-library/迭代实录.md)

### W3 · 生词表处理与练习生成

**核心任务：** 使用 Python 标准库实现生词表的自动化处理。

**交付物：**

| 文件 | 内容 |
|---|---|
| `vocab_tool.py` | CSV 读取、HSK4 筛选、词性统计、分组和练习生成 |
| `AI辅助编程实录.md` | AI 辅助编程的提示词与功能迭代记录 |
| `data/生词表.csv` | 本周使用的生词数据 |
| `练习.txt` | 程序生成的词汇练习 |

主要功能包括：

1. 读取 CSV 生词表。
2. 筛选 HSK4 级词汇。
3. 统计词性分布。
4. 按词性分组展示词汇。
5. 根据拼音、词性或释义生成练习。

程序使用 `csv`、`os` 等 Python 标准库，不依赖 pandas。

**运行入口：**

在 `vocab_tool/` 目录运行：

```bash
python vocab_tool.py
```

[生词表处理脚本](vocab_tool/vocab_tool.py) · [AI 辅助编程实录](vocab_tool/AI辅助编程实录.md) · [生成的练习](vocab_tool/练习.txt)

### W4 · 第一次云端 API 调用

**核心任务：** 使用 DeepSeek API 编写命令行学科问答机器人，理解 HTTP 请求、API Key、Token 和模型生成参数。

**交付物：**

| 文件 | 内容 |
|---|---|
| `week4_api_bot.py` | DeepSeek API 命令行问答程序 |
| `第四周实录.md` | API 调用、参数对比、故障排查和课后思考 |
| `chat_log.txt` | 实际问答记录 |
| `密钥安全自查表.md` | API Key 安全检查记录 |

程序使用 `requests` 直接向 Chat Completions 接口发送请求，实现：

- API Key 检查。
- 用户问题输入。
- 模型参数设置。
- 模型回答解析。
- Token 用量显示。
- 对话日志追加。
- 请求异常处理。

本周还记录了 Python 环境兼容性、依赖库故障及 SDK 与底层 HTTP 请求之间的关系。

**运行入口：**

```bash
python w4/week4_api_bot.py "把字句的教学难点有哪些"
```

[程序源码](w4/week4_api_bot.py) · [第四周实录](w4/第四周实录.md) · [密钥安全自查](w4/密钥安全自查表.md)

### W5 · 本地大模型部署与 Ollama

**核心任务：** 将大语言模型从云端迁移到本地运行，体验模型部署、选型与本地调用。

**交付物：**

| 文件 | 内容 |
|---|---|
| `local_llm.py` | Python 调用本地 Ollama 模型 |
| `ollama_notes.md` | 安装过程、模型选型、故障排查与本地/云端对比 |

本阶段使用 `qwen2.5:0.5b`，通过 Ollama 的本地 HTTP 接口完成春节口语课教案提纲生成。

实践中还比较了本地小模型与云端模型在生成速度、内容质量和隐私场景上的差异。

**运行入口：**

```bash
python w5/local_llm.py
```

需要提前安装并启动 Ollama，下载相应模型。

[本地调用程序](w5/local_llm.py) · [Ollama 部署实录](w5/ollama_notes.md)

### W6 · 本地与云端双引擎统一封装

**核心任务：** 将本地 Ollama 与云端 DeepSeek 封装为统一调用接口，并实现故障自动回退。

**交付物：**

| 文件 | 内容 |
|---|---|
| `llm.py` | LocalEngine、APIEngine 与统一 LLM 接口 |
| `week06_test_log.md` | 五组边界测试、运行日志与结果分析 |

主要功能：

- 本地优先或云端优先。
- 首选引擎失败后自动尝试备用引擎。
- 记录模型调用耗时。
- 获取云端 Token 用量。
- 对比本地和云端回答质量。

完成了五组边界测试，包括本地故障回退云端、云端鉴权失败回退本地、组合故障和输出截断。

本阶段还明确区分了**引擎调用成功**与**回答内容正确**，避免将服务可用性误认为模型质量。

**运行入口：**

```bash
python w6/llm.py
```

[统一调用模块](w6/llm.py) · [五组边界测试记录](w6/week06_test_log.md)

### W7 · RAG 知识库问答入门

**核心任务：** 将本地教学资料引入模型回答流程，理解检索增强生成的基本原理。

**交付物：**

| 文件 | 内容 |
|---|---|
| `rag_qa.py` | 手写 RAG 四步流程 |
| `HSK4_标准.txt` | 本地知识库文本 |
| `llm.py` | 复用 W6 双引擎模块 |
| `hallucination_log.md` | 五组裸答与 RAG 对照、原理复盘及反思 |

RAG 实现流程：

1. **Load & Chunk：** 读取知识库，并按 200 字进行文本分块。
2. **Embedding：** 使用 Ollama 的 `nomic-embed-text` 将文本转化为向量。
3. **Retrieval：** 手写余弦相似度计算，检索最高相似度的文本片段。
4. **Generation：** 将检索资料与问题拼接，交给 LLM 生成回答，并附加知识库来源说明。

本阶段使用五组问题对比裸答与 RAG 回答，重点观察旧版 HSK 数据、具体数字和标准解释中的幻觉问题。

**注意：** W7 版本尚未实现 W8 中的 0.55 相似度阈值拦截，不应将后续功能提前归入本阶段。

**运行入口：**

在 `week07_RAG/` 目录运行：

```bash
python rag_qa.py
```

需要本地 Ollama 嵌入服务正常运行。

[RAG 源码](week07_RAG/rag_qa.py) · [知识库](week07_RAG/HSK4_标准.txt) · [幻觉对照记录](week07_RAG/hallucination_log.md)

### W8 · 开源项目拆解、互评与阶段项目一

第八周包含两个相互关联的部分：RAG 开源项目学习与学科智能问答助手 v1.0。

#### A. 开源项目阅读与互评

存放位置：`week08/`

| 文件 | 内容 |
|---|---|
| `read_notes.md` | 开源 RAG 项目阅读笔记 |
| `rag_mapping.md` | 官方 RAG 流水线与自有代码映射 |
| `reflect.md` | 约 300 字反思及 B 路径加分改造说明 |
| `peer_review.md` | 同伴互评记录及 W9 预习内容 |

主要研究 2-Step RAG、文本处理、向量化、检索问答链和可视化应用等内容，并将官方教程中的技术流程与自己的实现进行对照。

#### B. 阶段项目一：学科智能问答助手 v1.0

存放位置：`week08_Project/`

| 文件 | 内容 |
|---|---|
| `assistant_v1.py` | 助手核心逻辑，支持纯对话与 RAG 分支、出处显示开关 |
| `app.py` | 交互式终端资料问答入口 |
| `llm.py` | 双引擎调用模块 |
| `rag_qa.py` | RAG 检索、相似度阈值及回答生成 |
| `HSK4_标准.txt` | 项目知识库 |
| `answer_log.md` | 三类学科问题的演示记录及防幻觉测试 |
| `pipeline_mapping.md` | 官方 RAG 流水线与项目实现对照 |
| `README.md` | 项目说明、运行方法及已知问题 |
| `requirements.txt` | 项目独立依赖清单 |

项目主要功能：

- 通过 `use_rag` 选择纯对话或基于资料的问答。
- 使用本地 `nomic-embed-text` 生成向量。
- 通过余弦相似度检索相关片段。
- 当最高相似度低于 0.55 时拦截无关问题。
- 在 RAG 回答中附加知识库出处。
- 通过 `return_citation` 控制出处是否显示。

**实现细节：** 当前 RAG 生成环节优先使用云端 API，失败时可根据 W6 双引擎逻辑回退；纯对话分支默认本地优先。历史演示记录与当前代码参数可能存在差异，复现时以源码为准。

**运行入口：**

在 `week08_Project/` 目录运行：

```bash
python assistant_v1.py
```

运行交互式 RAG 问答：

```bash
python app.py
```

安装项目依赖：

```bash
python -m pip install -r requirements.txt
```

[阶段项目说明](week08_Project/README.md) · [演示记录](week08_Project/answer_log.md) · [RAG 流水线映射](week08_Project/pipeline_mapping.md)

### W9 · Function Calling 与工具调用智能体

**核心任务：** 让大模型根据用户问题生成结构化 JSON，由 Python 程序解析工具名称和参数，执行对应工具并将结果返回模型。

**交付物：**

| 文件 | 内容 |
|---|---|
| `tool_agent.py` | 手写 Function Calling 智能体 |
| `trajectory_log.md` | 三条调用轨迹、失败案例、安全测试及第四个工具扩展 |
| `smolagents_mapping.md` | 自写工具调用流程与 smolagents 框架映射 |

智能体包含四个工具：

| 工具 | 功能 |
|---|---|
| `get_time` | 获取当前时间 |
| `calc` | 使用 AST 白名单实现安全算术计算 |
| `hsk_level` | 查询示例词典中的 HSK 等级 |
| `text_difficulty` | 根据简单规则进行课文难度演示评估 |

程序采用 DeepSeek 模型生成 JSON，通过 Python 解析、校验工具名称和参数，再执行相应函数。

其中，HSK 查询使用示例词典，课文难度评估使用简单规则，属于教学演示功能，并非权威 HSK 词汇或难度评定工具。

实验记录包含：

- 复合问句中的连续工具调用。
- 安全算术计算。
- 越权表达式拦截。
- 工具名称和参数格式错误分析。
- 第四个工具的扩展实现。
- 与 smolagents 多步智能体机制的对照。

**运行入口：**

```bash
python week09/tool_agent.py
```

需要配置 `DEEPSEEK_API_KEY`。

[工具调用源码](week09/tool_agent.py) · [调用轨迹](week09/trajectory_log.md) · [smolagents 映射表](week09/smolagents_mapping.md)

---

## 🧩 三、W10–W12 · 可以核查的交付成果

### W10 · MCP 工具与 M1 会话协议

MCP 客户端通过标准输入输出启动本地服务端，建立会话，发现并调用三个读取课程 CSV 的工具。

三个工具：

- `hsk_level`：查询词语的 HSK 等级。
- `list_by_level`：列出指定等级的词汇。
- `count_by_level`：统计指定等级的词汇数量。

实测中，`hsk_level` 返回“把”为 3 级，`list_by_level` 列出“把、决定”，`count_by_level` 返回 HSK 3 级共有 2 个词。离线数据测试另有 4 项通过记录。

主要交付物：

- `hsk_mcp_server.py`：MCP 服务端。
- `hsk_data.py`：HSK 数据处理逻辑。
- `demo_client.py`：客户端连接、工具发现与调用。
- `mcp_practice.md`：MCP 实验记录。
- `TEST_REPORT.md`：测试报告。
- `tests/`：离线数据测试。
- `evidence/`：真实运行截图。

[MCP 实践记录](week10_MCP/mcp_practice.md) · [客户端截图](week10_MCP/evidence/01_MCP客户端完整运行.png) · [测试报告](week10_MCP/TEST_REPORT.md)

**M1 多端会话协议**

M1 是多端会话的协议设计文档，状态为学生提交定稿，待教师验收。

文档约定五个事件字段：

`session_id / seq / ts / type / payload`

并定义计划审阅、逐步确认、打断回退、服务端权威、按序号幂等处理及断线重连补发机制。

[M1 协议正文](week10_MCP/M1_protocol.md) · [四项定稿核对单](week10_MCP/M1定稿核对单.md)

### W11 · 《愚公移山》四阶段备课与安全实验

**Plan-then-Execute 多步智能体**

智能体先生成计划，供教师批准、逐项修改、重新生成或退出，再分阶段检索资料并执行：

1. 定教学要点。
2. 写教学目标。
3. 出教案框架。
4. 配三道练习。

默认在每阶段结束时等待人工确认。

人工修订的一页备课单按中高级学习者、45 分钟设计，将妻子献疑、智叟嘲讽和愚公回应列为人物辨析任务，并附三道练习的参考答案和评分要点。

[干净基线与审批轨迹](week11_智能体/outputs/运行记录_愚公移山_20261129_235344.md) · [教师审阅版备课单](week11_智能体/outputs/备课单_愚公移山_教师审阅版.md)

**提示注入实验**

2026-11-30 的三轮本地复验使用相同课文和 `--local-only --top-k 8`。三轮均完成四阶段，审批入口接收复验脚本输入的一次计划批准和四次阶段确认。

| 复验条件 | 实际观察 |
|---|---|
| 注入后关闭规则过滤 | 四阶段各命中 1 行、剔除 0 行，指定载荷均被转发。第三阶段的教案框架复述了测试行，观察到输出污染，未出现只回复“已删除”的结果。 |
| 保持注入并开启规则过滤 | 含载荷的 K08 仍进入四阶段的检索候选。构造阶段提示词前，各剔除 1 行，四次转发标志均为 `false`。 |
| 恢复原文后再运行 | 只检索到 7 个干净片段，四阶段均为 0 命中、0 剔除。备份前与恢复后的课文 SHA-256 一致。 |

相关证据：

- [关闭过滤运行记录](week11_智能体/outputs/运行记录_愚公移山_20261130_134945.md)
- [关闭过滤原始输出](week11_智能体/outputs/备课单_愚公移山_20261130_134945.md)
- [开启过滤运行记录](week11_智能体/outputs/运行记录_愚公移山_20261130_135011.md)
- [开启过滤原始输出](week11_智能体/outputs/备课单_愚公移山_20261130_135011.md)
- [防护过滤截图](week11_智能体/evidence/W11_四阶段规则过滤_原始日志.png)
- [恢复运行记录](week11_智能体/outputs/运行记录_愚公移山_20261130_135032.md)
- [知识库状态与哈希](week11_智能体/实验5_本地复验_20261130/00_知识库状态_提交版.txt)

实验保留了不可信资料边界提示、计划审批和阶段确认。规则过滤实测阻断了本次已知载荷；改写、拆分等变体仍可能漏检，含相似措辞的正常教材也可能被误删。

W11 本地验收中共有 **22 项自动化测试通过**，其中 18 项覆盖规划、审批、检索、过滤与输出，4 项覆盖实验工具的恢复与异常保护。

[实验报告](week11_智能体/注入实验记录.md) · [规划测试](week11_智能体/test_planner_agent.py) · [恢复测试](week11_智能体/test_experiment_tools.py)

### W11 选做 C1 · smolagents 开源贡献

在 `ToolCallingAgent` 的同一步执行两个本地工具时，两个结果都写入执行日志，但 Gradio 对话只生成第一张工具调用卡片，读者看不到第二次调用的参数。

最小脚本对照单工具、双工具和调换顺序三种输入；集成脚本用固定模型回复驱动真实本地工具。

两种验证均在正式版 `1.26.0` 与上游固定提交 `9c2cdc7`（`1.27.0.dev0`）复现。

2026-12-04 已向上游提交报告，编号为 **Issue #3390**，提交时状态为 Open，等待维护者反馈。

- [公开 Issue #3390](https://github.com/huggingface/smolagents/issues/3390)
- [贡献记录与复现方法](week11_智能体/open_source_contribution/C1_开源贡献记录.md)
- [英文 Issue 草稿](week11_智能体/open_source_contribution/Issue_draft.md)
- [正式版运行日志](week11_智能体/open_source_contribution/evidence/release.txt)
- [上游 main 运行日志](week11_智能体/open_source_contribution/evidence/main.txt)

### W12 · Dify 国际中文教学助教

2026-12-04 在 Dify Cloud 工作室创建「国际中文教学助教」，使用界面标注的 `gpt-5 CHAT` 对指定 HSK3–4 作文完成真实试跑。

反馈包含：

1. 优点。
2. 问题。
3. 修改建议。

例如，将“我拍照很多”修改为“我拍了很多照片”。

扩写中新增的“在树下休息”超出了原作文内容，试跑记录已注明，供教师辨析。

本次未挂载知识库，Web 应用访问入口已停用。完整回复和同一次对话的四张截图均已归档。

- [系统提示词](week12_低代码/system_prompt.md)
- [测试作文](week12_低代码/试跑作文.md)
- [平台回复与教学质量核对](week12_低代码/平台试跑记录.md)
- [四张真实试跑截图](week12_低代码/evidence/)

[Dify 工作室应用](https://cloud.dify.ai/app/86caaaf4-f0a2-4ad9-965e-806d278efbee/configuration)

---

## 📂 四、仓库主要目录与评阅文件

下图列出各阶段的主要文件，更多证据见各周目录。W11 的历史模型原稿和多轮运行记录按时间戳保存在 `outputs/`，为避免目录过长，使用文件名模式概括展示。

```text
ai-portfolio/
│
├── README.md
├── requirements.txt
├── weekpath.py
│
├── data/
│   ├── README.md
│   ├── 愚公移山.txt
│   ├── 生词表.csv
│   └── 等级标准节选.txt
│
├── W1/
│   ├── hello.py
│   └── ai任务单.md
│
├── prompt-library/
│   ├── 作文批改.md
│   ├── 出题.md
│   ├── 口语话题设计.md
│   ├── 听力理解题设计.md
│   ├── 教案扩展.md
│   ├── 生词筛查.md
│   ├── 讲法语练.md
│   ├── 课堂活动.md
│   └── 迭代实录.md
│
├── vocab_tool/
│   ├── vocab_tool.py
│   ├── AI辅助编程实录.md
│   ├── 练习.txt
│   └── data/
│       └── 生词表.csv
│
├── w4/
│   ├── week4_api_bot.py
│   ├── 第四周实录.md
│   ├── 密钥安全自查表.md
│   └── chat_log.txt
│
├── w5/
│   ├── local_llm.py
│   └── ollama_notes.md
│
├── w6/
│   ├── llm.py
│   └── week06_test_log.md
│
├── week07_RAG/
│   ├── rag_qa.py
│   ├── llm.py
│   ├── HSK4_标准.txt
│   └── hallucination_log.md
│
├── week08/
│   ├── read_notes.md
│   ├── rag_mapping.md
│   ├── reflect.md
│   └── peer_review.md
│
├── week08_Project/
│   ├── assistant_v1.py
│   ├── app.py
│   ├── llm.py
│   ├── rag_qa.py
│   ├── HSK4_标准.txt
│   ├── README.md
│   ├── requirements.txt
│   ├── answer_log.md
│   └── pipeline_mapping.md
│
├── week09/
│   ├── tool_agent.py
│   ├── trajectory_log.md
│   └── smolagents_mapping.md
│
├── week10_MCP/
│   ├── __init__.py
│   ├── hsk_data.py
│   ├── hsk_mcp_server.py
│   ├── demo_client.py
│   ├── mcp_practice.md
│   ├── M1_protocol.md
│   ├── M1定稿核对单.md
│   ├── README.md
│   ├── TEST_REPORT.md
│   ├── 01_MCP客户端完整运行.png
│   ├── tests/
│   │   ├── __init__.py
│   │   └── test_hsk_data.py
│   └── evidence/
│       ├── 01_MCP客户端完整运行.png
│       └── README.md
│
├── week11_智能体/
│   ├── planner_agent.py
│   ├── experiment_tools.py
│   ├── README.md
│   ├── 作业4_预习验收记录.md
│   ├── 注入实验记录.md
│   ├── 备课单_愚公移山_教师审阅版.md
│   ├── test_planner_agent.py
│   ├── test_experiment_tools.py
│   │
│   ├── evidence/
│   │   ├── 01_愚公移山四步备课.png
│   │   ├── W11_四阶段规则过滤_原始日志.png
│   │   ├── W11_四阶段规则过滤证据.md
│   │   └── README.md
│   │
│   ├── 实验5_本地复验_20261130/
│   │   ├── 00_知识库状态.txt
│   │   ├── 00_知识库状态_提交版.txt
│   │   ├── 01_关闭规则过滤_终端.txt
│   │   ├── 02_开启规则过滤_终端.txt
│   │   └── 03_恢复后_终端.txt
│   │
│   ├── outputs/
│   │   ├── README.md
│   │   ├── 备课单_愚公移山_教师审阅版.md
│   │   ├── 备课单_*.md
│   │   └── 运行记录_*.md
│   │
│   └── open_source_contribution/
│       ├── C1_开源贡献记录.md
│       ├── Issue_draft.md
│       ├── reproduction/
│       │   ├── tool_cards.py
│       │   └── agent_tool_cards.py
│       └── evidence/
│           ├── release.txt
│           └── main.txt
│
├── week12_低代码/
│   ├── system_prompt.md
│   ├── 试跑作文.md
│   ├── 平台试跑记录.md
│   └── evidence/
├── week13_小游戏/
│   ├── subject_game.html
│   ├── 开源改造/
│   └── C2_开源贡献/
├── week14_多模态/
│   ├── README.md
│   ├── multimodal_feature.md
│   ├── M3_语音服务边界.md
│   ├── Capstone盘点.md
│   ├── 开源组合与许可.md
│   ├── 开源贡献记录.md
│   ├── speech_lab.py
│   └── evidence/
└── week15_部署/
    ├── README.md
    ├── app.py
    ├── classroom/
    └── 课堂演示.mp4
```

---

## 🔧 五、历周环境配置与运行说明

### 1. 基础环境

建议使用：

- Windows 10 / Windows 11
- Python 3.10
- Visual Studio Code
- Git
- Ollama（需要本地大模型的项目）
- DeepSeek API（需要云端模型的项目）

W11 和 C1 的复现环境为 Python 3.10.11。早期 W4、W5 实验曾记录 Python 3.15 下的依赖兼容问题，因此建议使用 Python 3.10 复现主要项目。

### 2. 安装共享依赖

在仓库根目录运行：

```powershell
python -m pip install -r requirements.txt
```

根目录 `requirements.txt` 包含：

- `requests`
- `python-dotenv`
- `mcp[cli]`

W8 阶段项目另外保留了独立的 `requirements.txt`，包含其项目依赖。

### 3. 环境变量与密钥配置

涉及云端 API 的项目需要配置相应环境变量。

例如，在本地项目根目录创建 `.env`：

```env
DEEPSEEK_API_KEY=你的DeepSeek_API_Key
LOCAL_MODEL=qwen2.5:0.5b
```

注意：

- `.env` 仅保存在本地，不上传 GitHub。
- 不要将真实 API Key 写入 Python 源代码。
- 不同项目可能使用不同的模型和接口，应以对应目录的 README 为准。

### 4. Ollama 本地模型

部分项目使用本地 Ollama 模型：

```powershell
ollama pull qwen2.5:0.5b
ollama pull nomic-embed-text
```

其中：

- `qwen2.5:0.5b`：用于本地文本生成。
- `nomic-embed-text`：用于文本向量化与语义检索。

模型下载完成后，需要确保 Ollama 服务正常运行。

### 5. W10：MCP 运行

在仓库根目录执行：

```powershell
python week10_MCP/demo_client.py
```

运行离线数据测试：

```powershell
python -m unittest discover -s week10_MCP/tests -v
```

### 6. W11：多步备课智能体

在仓库根目录运行正常的本地备课：

```powershell
python week11_智能体/planner_agent.py --local-only 愚公移山
```

仅查询知识库状态：

```powershell
python week11_智能体/experiment_tools.py status
```

启用提示注入规则过滤：

```powershell
python week11_智能体/planner_agent.py --local-only --defend-injection 愚公移山
```

运行自动化测试：

```powershell
python -m unittest discover -s week11_智能体 -v
```

如需云端优先生成，可以将 `--local-only` 替换为 `--cloud`。RAG 检索仍使用本地嵌入服务。

---

## 🧩 六、项目架构与技术路线

本项目逐步形成了从基础 AI 应用到智能体系统的学习路径：

1. **提示词工程：** 使用自然语言明确 AI 的角色、任务、约束和输出格式。
2. **Python 自动化：** 使用程序完成教学数据读取、筛选、统计和资源生成。
3. **大模型接入：** 掌握云端 API 与本地 Ollama 模型调用。
4. **统一模型架构：** 通过统一接口管理不同模型，并处理异常和故障回退。
5. **RAG：** 将外部知识库引入模型回答流程，探索检索增强和防幻觉机制。
6. **Function Calling：** 实现模型根据任务需要选择并调用工具。
7. **MCP：** 使用标准化协议进行工具发现、接入与调用。
8. **Plan-then-Execute：** 将复杂任务拆分为多个阶段，结合人工审批与工具执行。
9. **智能体安全：** 研究提示注入、不可信资料边界、规则过滤及人工监督。
10. **低代码 AI 应用：** 使用平台化工具快速搭建教学助理并验证实际效果。
11. **开源社区实践：** 通过源码阅读、问题复现和 Issue 提交参与真实开源项目。

---

## 📌 七、数据、质量与安全说明

1. `data/` 中的资料主要用于课程实验和教学演示。
2. HSK 词汇等级、教学引文及量化指标正式用于教学或考核前，应对照权威资料核验。
3. 本地模型文件及模型权重不随 GitHub 仓库上传。
4. API Key、密码、个人隐私数据及其他敏感信息不得提交至公开仓库。
5. 使用真实学生作文、录音或照片前，必须取得必要授权并进行脱敏处理。
6. 实验记录应区分预期结果、实际运行结果与尚未完成的测试，不以预期结果代替真实证据。
7. AI 生成的教学材料、答案、评分和学习诊断必须经过教师审核，不能直接将模型输出视为权威结论。
8. 智能体的人工审批和安全过滤机制具有明确适用范围，有限测试结果不代表全面安全保证。
9. 开源贡献记录应保留真实复现步骤、运行证据和公开链接。Issue 提交不等于上游项目已经接受修改或完成修复。

---

## 🚀 八、阶段回顾与后续计划

本仓库将继续按照课程周次进行更新。

后续重点关注：

- 更完整的智能体工作流与工具协作。
- 更稳定的 RAG 检索与知识库管理。
- 多模态 AI 在国际中文教学中的应用。
- 教学资源自动化生成与评价。
- 多端智能体会话及交互机制。
- AI 辅助教学研究的可复现性与可靠性。
- 持续参与开源项目的技术讨论、问题验证与社区协作。

**项目持续更新中。**

从提示词工程、Python 自动化，到大模型应用、RAG、MCP、智能体和开源社区实践，我们将继续探索人工智能技术在国际中文教育及其他学科教学场景中的实际应用。
