"""最小 MCP 客户端：发现三个工具并分别调用一次。"""
from __future__ import annotations

import asyncio
import sys
from pathlib import Path

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

SERVER = Path(__file__).resolve().with_name("hsk_mcp_server.py")


def extract_text(result) -> str:
    for item in getattr(result, "content", []):
        value = getattr(item, "text", None)
        if value is not None:
            return str(value)
    return str(result)


async def main() -> None:
    params = StdioServerParameters(
        command=sys.executable,
        args=[str(SERVER)],
    )

    async with stdio_client(params) as (read_stream, write_stream):
        async with ClientSession(read_stream, write_stream) as session:
            await session.initialize()

            # 先发现工具，再按名称与参数调用。
            listed = await session.list_tools()
            names = [tool.name for tool in listed.tools]
            print("工具列表：", names)

            expected = {"hsk_level", "list_by_level", "count_by_level"}
            missing = expected - set(names)
            if missing:
                raise RuntimeError(f"服务端缺少预期工具：{sorted(missing)}")

            calls = [
                ("hsk_level", {"word": "把"}),
                ("list_by_level", {"level": "3"}),
                ("count_by_level", {"level": "3"}),
            ]
            for name, arguments in calls:
                result = await session.call_tool(name, arguments)
                print(f"{name}({arguments}) -> {extract_text(result)}")


if __name__ == "__main__":
    asyncio.run(main())
