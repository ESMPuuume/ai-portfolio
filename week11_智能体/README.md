# W11：多步备课智能体预习验收

本目录只放 W11 新增代码和作业记录。为避免重复文件，它复用 ai-portfolio 中已经存在的 W6/W7/公共数据文件。

## 复用的既有文件

| 用途 | 现有路径 |
|---|---|
| 项目根路径、跨周导入、数据路径、`.env` 加载 | `weekpath.py` |
| 双引擎 LLM 副本 | `week07_RAG/llm.py` |
| RAG 检索 | `week07_RAG/rag_qa.py` |
| 课文及教学资料 | `data/愚公移山.txt`、`data/等级标准节选.txt` |

你的仓库中 `w6/llm.py` 是第六周主版本；当前 `weekpath.py` 会自动加入 `week*` 目录，因此本脚本按现有目录约定复用 `week07_RAG/llm.py`，不另行复制 `llm.py`。

## 运行前检查

1. 确认 `week07_RAG/llm.py` 和 `week07_RAG/rag_qa.py` 均存在。
2. 确认根目录 `data/愚公移山.txt` 和 `data/等级标准节选.txt` 存在。
3. 安装仓库原有 `requirements.txt` 中的依赖。
4. Ollama 运行正常，并准备 `nomic-embed-text` 嵌入模型。
5. 本地优先模式还需要 `.env` 中 `LOCAL_MODEL` 对应的 Ollama 生成模型；云端优先模式需要安全配置 `DEEPSEEK_API_KEY`。

准备本地模型：

```powershell
ollama pull qwen2.5:0.5b
ollama pull nomic-embed-text
```

## 运行命令

在 ai-portfolio 根目录运行：

```powershell
python week11_智能体/planner_agent.py
```

云端优先：

```powershell
python week11_智能体/planner_agent.py --cloud
```

也可以指定课文：

```powershell
python week11_智能体/planner_agent.py --cloud 愚公移山
```

## 一个重要的环境细节

`--cloud` 只让 LLM 生成环节优先使用云端。当前课程 `week07_RAG/rag_qa.py` 使用本地 Ollama `nomic-embed-text` 做向量嵌入，所以即使云端生成，RAG 检索阶段仍需要本地 Ollama 嵌入模型。

## 运行证据

成功运行后，把完整终端截图放入 `evidence/`。当前包没有伪造模型推理结果或截图。
