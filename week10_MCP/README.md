# W10：MCP 工具发现与调用

本目录对应课堂 MCP 实践与课后作业 1—3。它依赖现有仓库根目录中的 `weekpath.py` 和 `data/生词表.csv`，**不重复携带数据文件或跨周公共模块**。

## 文件说明

- `hsk_mcp_server.py`：在课程原始两个工具基础上增加 `count_by_level`。
- `hsk_data.py`：读取真实课程 CSV，封装查询、列举和计数逻辑。
- `demo_client.py`：初始化 MCP 会话、发现工具、调用三个工具。
- `mcp_practice.md`：课堂实验记录与课后补全内容。
- `M1_protocol.md`：M1 会话协议草案。
- `tests/`：不依赖 MCP SDK 的离线数据逻辑测试。
- `evidence/`：存放本机真实 MCP 调用截图。

## 依赖

课程根目录已有 `requirements.txt`，其中应包含 `mcp[cli]`。在 ai-portfolio 根目录激活课程 `.venv` 后：

```powershell
python -m pip install "mcp[cli]"
```

## 运行离线测试

在仓库根目录运行：

```powershell
python -m unittest discover -s week10_MCP/tests -v
```

## 运行真实 MCP 客户端

在仓库根目录运行：

```powershell
python week10_MCP/demo_client.py
```

预期基于当前课程 CSV 的结果：

```text
工具列表：['hsk_level', 'list_by_level', 'count_by_level']
hsk_level({'word': '把'}) -> 把 -> 3 级
list_by_level({'level': '3'}) -> 把、决定
count_by_level({'level': '3'}) -> HSK 3 级共有 2 个词
```

以上是按课程 CSV 得出的预期结果，不是预先伪造的实测记录。成功运行后，请将真实终端截图放入 `evidence/`。

## 与课程原始实现的关系

课堂原始服务端提供 `hsk_level` 和 `list_by_level`。课后作业 2 在此基础上增加 `count_by_level`。本版本将 CSV 访问逻辑放入 `hsk_data.py`，使数据逻辑可以独立测试；MCP 工具接口仍保留讲义要求的工具名称与参数。
