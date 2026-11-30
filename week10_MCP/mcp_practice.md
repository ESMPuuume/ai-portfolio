# 实验3：MCP 工具接入与调用

## 一、实验目的

理解 MCP（Model Context Protocol）的基本作用，掌握 MCP 服务端的创建、客户端连接、工具发现和工具调用流程。

## 二、实验环境与配置

- 操作系统：Windows
- Python：3.10（请以最终运行环境为准）
- MCP SDK：mcp（通过 `pip install "mcp[cli]"` 安装）
- 服务端：`week10_MCP/hsk_mcp_server.py`
- 客户端：`week10_MCP/demo_client.py`
- 通信方式：stdio（标准输入输出）

客户端通过 Python MCP SDK 启动服务端子进程，建立会话并初始化：

```python
params = StdioServerParameters(
    command=sys.executable,
    args=[str(SERVER)]
)

async with stdio_client(params) as (read_stream, write_stream):
    async with ClientSession(read_stream, write_stream) as session:
        await session.initialize()
```

## 三、工具发现与调用

客户端首先通过 `list_tools()` 获取服务端提供的工具，再通过 `call_tool()` 调用指定工具。

### 1. 工具列表

本项目提供三个工具：

| 工具名称 | 输入 | 功能 |
|---|---|---|
| hsk_level | word | 查询词语的 HSK 等级 |
| list_by_level | level | 列出指定等级的词汇 |
| count_by_level | level | 统计指定等级的词汇数量 |

### 2. 工具调用记录

- `hsk_level({"word": "把"})`：预期返回「把 -> 3 级」。
- `list_by_level({"level": "3"})`：列出 HSK 3 级词汇。
- `count_by_level({"level": "3"})`：返回 HSK 3 级词汇数量。

**实际运行输出：**

以下四行转录自[本机终端运行截图](evidence/01_MCP客户端完整运行.png)。

```text
工具列表： ['hsk_level', 'list_by_level', 'count_by_level']
hsk_level({'word': '把'}) -> 把 -> 3 级
list_by_level({'level': '3'}) -> 把、决定
count_by_level({'level': '3'}) -> HSK 3 级共有 2 个词
```

## 四、三种技术的区别

1. **Function Calling（模型侧机制）**：解决模型如何决定调用哪个工具的问题，由模型向应用表达工具调用意图。
2. **MCP（工具侧协议）**：解决工具如何被标准化地发现和调用的问题，使不同工具能够通过统一协议接入。
3. **普通 API 调用（程序侧直连）**：由程序按照服务提供方的 API 文档直接发送请求，不需要模型参与工具选择。

三者并不互相替代，可以组合使用。

## 五、安全性说明

本实验中的 MCP 服务端只读取课程提供的本地 HSK 词汇数据，不需要访问外部网络，也不需要使用真实 API Key。

提交时不包含 `.env`、API Key 或其他敏感信息。

## 六、实验结论

通过本实验，我了解了 MCP 服务端和客户端的基本工作方式，掌握了工具注册、工具发现及工具调用流程。

与 W9 将工具写在同一程序中的方式相比，MCP 能够将工具提供方和使用方分离，并通过标准化协议降低不同工具之间的集成成本。

## 七、实验材料

- `hsk_mcp_server.py`
- `hsk_data.py`
- `demo_client.py`
- `evidence/01_MCP客户端完整运行.png`（真实运行截图）
