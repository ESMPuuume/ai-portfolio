# W10 自定义 MCP 服务器：查询 HSK 词汇等级、列出词汇、统计词数
# 依赖：在仓库根目录执行 python -m pip install "mcp[cli]"
# 运行：python week10_MCP/hsk_mcp_server.py
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import weekpath  # noqa: E402

weekpath.load_env()

# 按课程原始骨架保留版本自适应导入方式。
try:
    from mcp.server.fastmcp import FastMCP  # mcp 1.x
except ImportError:
    try:
        from mcp.server import MCPServer as FastMCP  # 课程骨架所述 mcp 2.x 路径
    except ImportError as exc:
        raise SystemExit(
            '未找到 MCP 服务端库。请先执行：python -m pip install "mcp[cli]"\\n'
            "本文件已尝试 FastMCP 与 MCPServer 两种导入路径。"
        ) from exc

from hsk_data import (  # noqa: E402
    count_by_level_result,
    hsk_level_result,
    list_by_level_result,
)

mcp = FastMCP("hsk-tools")


@mcp.tool()
def hsk_level(word: str) -> str:
    """查询某个词属于 HSK 几级。输入一个中文词语，返回等级或未找到提示。"""
    return hsk_level_result(word)


@mcp.tool()
def list_by_level(level: str) -> str:
    """列出某一 HSK 等级的全部词汇。输入等级数字，例如 3 或 3级。"""
    return list_by_level_result(level)


@mcp.tool()
def count_by_level(level: str) -> str:
    """统计某一 HSK 等级的词汇数量。输入等级数字，例如 3 或 3级。"""
    return count_by_level_result(level)


if __name__ == "__main__":
    # stdio MCP 服务端由客户端启动并连接；独立运行时等待连接是正常现象。
    mcp.run()

# MCP = Model Context Protocol（模型上下文协议），不是 Quantization（量化）。
