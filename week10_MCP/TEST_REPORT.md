# 增量上传包检查报告

## 离线 HSK 数据测试

测试方式：在临时课程项目根目录中，挂载原始课程骨架的 `weekpath.py` 与真实 `data/生词表.csv`，再运行本增量包的测试。这样模拟了文件复制到现有 ai-portfolio 根目录后的依赖关系。

命令：

```powershell
python -m unittest discover -s week10_MCP/tests -v
```

退出码：0

```text
Spreadsheet runtime warmup failed during python startup
Traceback (most recent call last):
  File "/tmp/tmp.QlpUkOUI9D/artifact_tool_v2-2.8.66/artifact_tool/patches/warm_spreadsheet_runtime_on_startup.py", line 26, in warm_spreadsheet_runtime_on_startup
  File "/tmp/tmp.QlpUkOUI9D/artifact_tool_v2-2.8.66/artifact_tool/spreadsheet_warmup.py", line 785, in warm_spreadsheet_runtime
  File "/tmp/tmp.QlpUkOUI9D/artifact_tool_v2-2.8.66/artifact_tool/spreadsheet_warmup.py", line 718, in _warm_feature_flows
  File "/tmp/tmp.QlpUkOUI9D/artifact_tool_v2-2.8.66/artifact_tool/spreadsheet_warmup.py", line 509, in _warm_drawing_and_image_flows
  File "/tmp/tmp.QlpUkOUI9D/artifact_tool_v2-2.8.66/artifact_tool/generated/interface/models.py", line 32861, in bring_to_front
  File "/tmp/tmp.QlpUkOUI9D/artifact_tool_v2-2.8.66/artifact_tool/rpc/remote.py", line 764, in __call__
  File "/tmp/tmp.QlpUkOUI9D/artifact_tool_v2-2.8.66/artifact_tool/rpc/client.py", line 175, in call
artifact_tool.rpc.client.RemoteError: Element ordering requires an owning element collection.
test_level_three_words_and_count (test_hsk_data.HSKDataTests.test_level_three_words_and_count) ... ok
test_normalize_level (test_hsk_data.HSKDataTests.test_normalize_level) ... ok
test_other_course_levels (test_hsk_data.HSKDataTests.test_other_course_levels) ... ok
test_word_level (test_hsk_data.HSKDataTests.test_word_level) ... ok

----------------------------------------------------------------------
Ran 4 tests in 0.001s

OK
```

## Python 语法检查

命令：

```powershell
python -m compileall -q week10_MCP week11_智能体
```

退出码：0

```text
Spreadsheet runtime warmup failed during python startup
Traceback (most recent call last):
  File "/tmp/tmp.QlpUkOUI9D/artifact_tool_v2-2.8.66/artifact_tool/patches/warm_spreadsheet_runtime_on_startup.py", line 26, in warm_spreadsheet_runtime_on_startup
  File "/tmp/tmp.QlpUkOUI9D/artifact_tool_v2-2.8.66/artifact_tool/spreadsheet_warmup.py", line 785, in warm_spreadsheet_runtime
  File "/tmp/tmp.QlpUkOUI9D/artifact_tool_v2-2.8.66/artifact_tool/spreadsheet_warmup.py", line 718, in _warm_feature_flows
  File "/tmp/tmp.QlpUkOUI9D/artifact_tool_v2-2.8.66/artifact_tool/spreadsheet_warmup.py", line 509, in _warm_drawing_and_image_flows
  File "/tmp/tmp.QlpUkOUI9D/artifact_tool_v2-2.8.66/artifact_tool/generated/interface/models.py", line 32861, in bring_to_front
  File "/tmp/tmp.QlpUkOUI9D/artifact_tool_v2-2.8.66/artifact_tool/rpc/remote.py", line 764, in __call__
  File "/tmp/tmp.QlpUkOUI9D/artifact_tool_v2-2.8.66/artifact_tool/rpc/client.py", line 175, in call
artifact_tool.rpc.client.RemoteError: Element ordering requires an owning element collection.
```

## W11 参数解析检查

使用模拟 LLM/RAG 模块验证命令行参数解析，不代表真实模型推理：

- 默认模式：`('愚公移山', 'local')`
- `--cloud`：`('愚公移山', 'api')`
- `--cloud 愚公移山`：`('愚公移山', 'api')`

## 未执行的真实集成测试

- 本次构建环境未安装 MCP SDK，因此未完成 MCP stdio 握手及 `list_tools()` / `call_tool()` 实测。
- 本次未连接用户的 Ollama 模型或 DeepSeek API，因此未执行 W11 真实模型推理。
- 没有生成或伪造课堂、课后验收截图。

真实运行截图应由用户在自己的 ai-portfolio 环境生成后，放入对应 `evidence/` 目录。
