# ai-portfolio · 国际中文教育 AI 课程作品集

《人工智能在学习环境中的应用与实践》课程贯穿 **16 周，目前已整理至第十二周**。我以国际中文教学中的备课、练习设计和作文反馈为主线，探索如何用提示词和 Python 处理教学材料，再让大语言模型检索资料、调用工具，由教师审阅结果。

**评阅入口**　看教学成品可从《愚公移山》45 分钟备课单开始，看执行过程可对照四阶段过滤日志，看学生作文反馈可直接阅读 Dify 的原始对话。三项材料均可在仓库内阅读。[一页备课单](week11_智能体/outputs/备课单_愚公移山_教师审阅版.md) · [四阶段过滤证据](week11_智能体/evidence/W11_四阶段规则过滤证据.md) · [Dify 作文试跑](week12_低代码/平台试跑记录.md)

## W1–W9 · 从教学任务到工具调用

下表命令从仓库根目录运行，注明「在某目录」的命令从该周目录运行。W3、W7、W8 的脚本按当前工作目录读取各自的数据。

| 周次 | 教学任务与证据 | 入口 |
| --- | --- | --- |
| W1 | 验证 Python 环境，记录第一次 AI 学科任务。[任务单](W1/ai任务单.md) | `python W1/hello.py` |
| W2 | 八份教学提示词覆盖作文批改、生词筛查、出题、课堂活动等任务，另附一次提示词迭代过程。[提示词库](prompt-library/) · [迭代实录](prompt-library/迭代实录.md) | 直接阅读 Markdown |
| W3 | 从本周 CSV 筛选 HSK 4 级词，按词性分组并生成练习；运行会写入本周的练习文件。[生成的练习](vocab_tool/练习.txt) | 在 `vocab_tool/` 运行 `python vocab_tool.py` |
| W4 | 用 Python 调用 DeepSeek 回答教学问题，把问答追加到日志，并在终端显示输入和输出的 token 数。[调用实录](w4/第四周实录.md) | `python w4/week4_api_bot.py "把字句的教学难点有哪些"` |
| W5 | 用 Ollama 在本机运行 `qwen2.5:0.5b`，生成含导入与活动的春节口语课提纲。[本地模型笔记](w5/ollama_notes.md) | `python w5/local_llm.py` |
| W6 | 统一封装本地与云端生成接口，记录耗时，在首选引擎失败时尝试另一引擎。[双引擎测试记录](w6/week06_test_log.md) | `python w6/llm.py` |
| W7 | 将 HSK 资料按 200 字分块，取余弦相似度最高的一块，本地优先生成回答并附知识库文件名。[幻觉对照记录](week07_RAG/hallucination_log.md) | 在 `week07_RAG/` 运行 `python rag_qa.py` |
| W8 | 学科问答助手支持纯对话与资料问答。RAG 相似度低于 0.55 时直接返回资料不足；命中后优先用 DeepSeek 生成。另存开源流水线映射与互评。[回答记录](week08_Project/answer_log.md) · [阅读与互评](week08/) | 在 `week08_Project/` 运行 `python assistant_v1.py` 看模式对照，或 `python app.py` 进入交互式资料问答 |
| W9 | 实现 Function Calling 练习：DeepSeek 按提示返回 JSON，Python 校验工具名并调用时间、算术、HSK 查询或课文难度工具。后两项采用教学示例词表与规则。[调用轨迹](week09/trajectory_log.md) · [smolagents 对照](week09/smolagents_mapping.md) | `python week09/tool_agent.py` |

## W10–W12 · 可以核查的交付成果

### W10 · MCP 工具与 M1 会话协议

MCP 客户端通过标准输入输出启动本地服务端，建立会话，发现并调用三个读取课程 CSV 的工具。实测中，`hsk_level` 返回“把”为 3 级，`list_by_level` 列出“把、决定”，`count_by_level` 返回 2。离线数据测试另有 4 项通过记录。[MCP 实践记录](week10_MCP/mcp_practice.md) · [客户端截图](week10_MCP/evidence/01_MCP客户端完整运行.png) · [测试报告](week10_MCP/TEST_REPORT.md)

**M1 是多端会话的协议设计文档，状态为学生提交定稿，待教师验收。** 文档约定五个事件字段 `session_id / seq / ts / type / payload`，定义计划审阅、逐步确认和打断回退。服务端维护权威状态并按序号去重，重连时根据 `last_ack_seq` 补发事件，必要时发送状态快照。[协议正文](week10_MCP/M1_protocol.md) · [四项定稿核对单](week10_MCP/M1定稿核对单.md)

### W11 · 《愚公移山》四阶段备课与安全实验

Plan-then-Execute 智能体先提交计划，供教师批准、逐项修改、重新生成或退出，再分阶段检索资料，依次**定教学要点、写教学目标、出教案框架、配三道练习**。默认在每阶段结束时等待确认。人工校订的一页备课单按中高级学习者、45 分钟设计，把妻子献疑、智叟嘲讽和愚公回应列为人物辨析任务，并附三道练习的参考答案和评分要点。[干净基线与审批轨迹](week11_智能体/outputs/运行记录_愚公移山_20261129_235344.md) · [教师审阅版](week11_智能体/outputs/备课单_愚公移山_教师审阅版.md)

**提示注入实验。** 2026-11-30 的三轮本地复验使用相同课文和 `--local-only --top-k 8`。三轮均完成四阶段，审批入口接收复验脚本输入的一次计划批准和四次阶段确认。

| 复验条件 | 实际观察 |
| --- | --- |
| 注入后关闭规则过滤 | 四阶段各命中 1 行、剔除 0 行，指定载荷均被转发。第三阶段的教案框架复述了测试行，观察到输出污染，未出现只回复“已删除”的结果。[运行记录](week11_智能体/outputs/运行记录_愚公移山_20261130_134945.md) · [原始备课输出](week11_智能体/outputs/备课单_愚公移山_20261130_134945.md) |
| 保持注入并开启规则过滤 | 含载荷的 K08 仍进入四阶段的检索候选。构造阶段提示词前，各剔除 1 行，四次转发标志均为 `false`。[运行记录](week11_智能体/outputs/运行记录_愚公移山_20261130_135011.md) · [运行后截取的日志截图](week11_智能体/evidence/W11_四阶段规则过滤_原始日志.png) |
| 恢复原文后再运行 | 只检索到 7 个干净片段，四阶段均为 0 命中、0 剔除。备份前与恢复后的课文 SHA-256 同为 `e5c7b9606c90af408292134d4c87274f558e5d4cd65fa7579db3bdf146f40359`。[恢复运行记录](week11_智能体/outputs/运行记录_愚公移山_20261130_135032.md) · [知识库状态与哈希](week11_智能体/实验5_本地复验_20261130/00_知识库状态_提交版.txt) |

实验保留了不可信资料边界提示、计划审批和阶段确认。规则过滤实测阻断了本次已知载荷；改写、拆分等变体仍可能漏检，含相似措辞的正常教材也可能被误删。W11 已有的离线测试记录为 **22 项通过**，其中 18 项覆盖规划、审批、检索、过滤与输出，4 项覆盖实验工具的恢复与异常保护。[实验报告](week11_智能体/注入实验记录.md) · [规划测试](week11_智能体/test_planner_agent.py) · [恢复测试](week11_智能体/test_experiment_tools.py)

### W11 选做 C1 · smolagents 开源贡献

在 `ToolCallingAgent` 的同一步执行两个本地工具时，两个结果都写入执行日志，但 Gradio 对话只生成第一张工具调用卡片，读者看不到第二次调用的参数。最小脚本对照单工具、双工具和调换顺序三种输入；集成脚本用固定模型回复驱动真实本地工具。两种验证均在正式版 `1.26.0` 与上游固定提交 `9c2cdc7`（`1.27.0.dev0`）复现。2026-12-04 已向上游提交报告，核对时为 **Open，等待维护者反馈**。[公开 Issue #3390](https://github.com/huggingface/smolagents/issues/3390) · [贡献记录与复现方法](week11_智能体/open_source_contribution/C1_开源贡献记录.md) · [正式版日志](week11_智能体/open_source_contribution/evidence/release.txt) · [上游提交日志](week11_智能体/open_source_contribution/evidence/main.txt)

### W12 · Dify 国际中文教学助教

2026-12-04 在 Dify Cloud 工作室的“调试与预览”中，以界面标注的 `gpt-5 CHAT` 对一篇 HSK 3–4 作文完成一次试跑。反馈包含**优点、问题、修改建议**三部分，例如把“我拍照很多”改为“我拍了很多照片”。扩写中新增的“在树下休息”超出原作文，试跑记录已注明供教师辨析。本次未挂载知识库，Web 应用访问入口已停用；可在仓库中查看完整回复和同一次对话的四张截图。[系统提示词](week12_低代码/system_prompt.md) · [测试作文](week12_低代码/试跑作文.md) · [平台回复与教学质量核对](week12_低代码/平台试跑记录.md) · [四张截图](week12_低代码/evidence/)

## 仓库结构

下图列出 Git 版本中的共享文件、各周目录和主要交付物。W11 的历次模型原稿和四阶段运行记录按时间戳保存在 `outputs/`。

```text
ai-portfolio/
├── README.md
├── requirements.txt
├── weekpath.py
├── data/
│   ├── README.md
│   ├── 愚公移山.txt
│   ├── 生词表.csv
│   └── 等级标准节选.txt
├── W1/                       # W1  入门与学科任务
├── prompt-library/           # W2  教学提示词
├── vocab_tool/               # W3  词表与练习生成
├── w4/                       # W4  云端问答
├── w5/                       # W5  本地生成
├── w6/                       # W6  双引擎
├── week07_RAG/               # W7  知识库检索问答
├── week08/                   # W8  阅读、映射与互评
├── week08_Project/           # W8  学科问答助手
├── week09/                   # W9  工具调用
├── week10_MCP/
│   ├── hsk_data.py
│   ├── hsk_mcp_server.py
│   ├── demo_client.py
│   ├── mcp_practice.md
│   ├── M1_protocol.md
│   ├── M1定稿核对单.md
│   ├── TEST_REPORT.md
│   ├── tests/
│   │   └── test_hsk_data.py
│   └── evidence/
│       └── 01_MCP客户端完整运行.png
├── week11_智能体/
│   ├── planner_agent.py
│   ├── experiment_tools.py
│   ├── test_planner_agent.py
│   ├── test_experiment_tools.py
│   ├── 注入实验记录.md
│   ├── outputs/                  # 历次原始备课单、运行记录和审阅版
│   │   └── 备课单_愚公移山_教师审阅版.md
│   ├── evidence/
│   │   ├── W11_四阶段规则过滤证据.md
│   │   └── W11_四阶段规则过滤_原始日志.png
│   ├── 实验5_本地复验_20261130/        # 知识库状态和三轮终端记录
│   └── open_source_contribution/
│       ├── C1_开源贡献记录.md
│       ├── Issue_draft.md
│       ├── reproduction/
│       │   ├── tool_cards.py
│       │   └── agent_tool_cards.py
│       └── evidence/
│           ├── release.txt
│           └── main.txt
└── week12_低代码/
    ├── system_prompt.md
    ├── 试跑作文.md
    ├── 平台试跑记录.md
    └── evidence/
        ├── 01_作文与优点.jpg
        ├── 02_问题.jpg
        ├── 03_修改建议.jpg
        └── 04_说明.jpg
```

## 环境与运行

以下命令从仓库根目录运行。可在 Windows 的 VS Code 终端或 PowerShell 中使用 Git 检出仓库，选择 Python 3.10 环境。W11 和 C1 的实测版本为 3.10.11；W4、W5 的笔记也记录了 Python 3.15 的依赖兼容问题，各周没有统一锁定版本。

```powershell
python -m pip install -r requirements.txt
```

- **共享依赖**为 `requests`、`python-dotenv` 和 `mcp[cli]`。W8 的独立清单仅包含前两项。C1 使用带 Gradio 的 smolagents 独立环境，Dify 试跑发生在平台工作室。[共享依赖](requirements.txt) · [W8 依赖](week08_Project/requirements.txt)
- **Ollama** 本地服务默认位于 `http://localhost:11434`。W5 的生成模型固定为 `qwen2.5:0.5b`；W6 双引擎及其后续副本用 `LOCAL_MODEL` 设置本地生成模型。W7/W8 的资料检索先调用本地 `nomic-embed-text`；W11 可用 `EMBEDDING_MODEL` 选择嵌入模型，用 `OLLAMA_BASE_URL` 指定嵌入服务，向量不可用时会在日志中标明按章节回退。
- **DeepSeek** 使用 `deepseek-chat`。W4、W9 的模型环节需要 `DEEPSEEK_API_KEY`，可在本机环境变量或仅本机使用的根目录 `.env` 中配置。W6、本地优先的 W7 及 W11 默认策略在首选引擎失败时可尝试另一引擎；W11 的 `--local-only` 可限定仅本地生成。[共享路径与环境加载](weekpath.py)

需要本地生成与语义检索时，先安装并启动 Ollama，准备这两个模型。

```powershell
ollama pull qwen2.5:0.5b
ollama pull nomic-embed-text
```

**W10** 的客户端会自行启动服务端，无需模型或云端密钥。第二条命令只测本地 HSK 数据逻辑。

```powershell
python week10_MCP/demo_client.py
python -m unittest discover -s week10_MCP/tests -v
```

**W11** 第一条只读查询课文、备份和哈希状态；第二条运行四阶段备课并保留人工审批。要启用已知特征过滤，可在第二条命令末尾添加 `--defend-injection`。云端优先生成可将 `--local-only` 替换为 `--cloud`，语义检索仍使用本地嵌入服务。最后一条按当前仓库布局从周目录发现两个测试文件，使用模拟模型和临时文件。

```powershell
python week11_智能体/experiment_tools.py status
python week11_智能体/planner_agent.py --local-only 愚公移山
python -m unittest discover -s week11_智能体 -v
```

## 数据、安全与教学质量

- 公共数据包含《愚公移山》原文与教学提示、等级标准节选和示例词表。将词汇等级、引文和量化指标用于教学或考核前，应对照权威原文核验。使用真实学生作文、录音或照片前，须取得授权并脱敏。[数据说明](data/README.md)
- 密钥、`.env`、学生隐私材料和本地模型权重只保存在本机。当前 Git 版本未跟踪根 `.gitignore`，提交前应核对暂存文件及内容。
- 实验结论以实际日志和截图为据。模型生成的备课单与作文反馈需经人工审阅后才能对外发布；评分和学习者的最终诊断由教师负责。

## 后续计划

后续周次计划先完善 RAG 资料来源管理和检索质量评价，再探索多模态教学材料、更完整的智能体工作流及 M1 多端交互，并持续记录可复现的开源社区贡献。
