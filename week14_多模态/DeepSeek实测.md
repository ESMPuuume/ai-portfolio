# W14 个人密钥验证 · 《愚公移山》听写

2026 年 12 月 14 日 13:30:13（北京时间），本机 Python 程序使用个人 API Key 调用 DeepSeek ASR 一次，收到 HTTP 200 和完整转写，服务返回的音频时长为 26.409 秒。这次请求由 ChatGPT Work 在获得授权后执行，使用课程项目中已有的个人凭证。 [查看脱敏回执和原始转写](云端转写.txt)

## 调用了什么

将[自编合成朗读](../data/student_speech.mp3)在本机转为单声道 16 kHz、PCM16 的 WAV，按 [DeepSeek 语音转写文档](https://api-docs.deepseek.com/zh-cn/guides/asr/)通过 `multipart/form-data` 的 `file` 字段上传至 `POST https://api.deepseek.com/v1/tools/asr`。音频不含真人录音或学生个人信息。

本次使用独立的 DeepSeek 验证程序。原有 `multimodal.py --speech` 仍调用 OpenAI 的 `whisper-1`，需要该服务自己的密钥。本次未验证这条旧路径，也未调用图像、语音合成或点评接口。

## 听写核对

对照[朗读稿](朗读稿.md)，仅比较汉字，忽略标点、空格和换行。原稿和转写均为 80 个汉字，插入、删除、替换共 0 次，**字错率为 0/80 = 0.00%**。两份文本的断句有差异。此前[离线识别](离线转写.md)写成“把上花瓶”的位置，本次写成了“把山挖平”。

这一段合成朗读的汉字全部匹配，无法据此推断真人课堂的识别率，也无法仅凭文字判断学生的声调、停顿和流利度。

在本目录运行 `python verify_transcript.py` 即可[离线重算](verify_transcript.py)，只读两份文本，无须密钥，不会再次发送音频。

## 可选的云端复现

本次实际请求使用本机验证程序。仓库中的[独立复现脚本](deepseek_asr.py)沿用同一接口、音频与处理规则，改由运行者自己的终端临时输入密钥。只核对本次结果，运行上面的离线检查即可。

从作品集根目录在 PowerShell 运行，前两行准备依赖、检查音频，最后一行会请求输入个人 DeepSeek 密钥。输入时不显示字符，按回车后实际发送一次音频，会产生用量费用。脚本不保存密钥，不修改本次归档。

```powershell
python -m pip install miniaudio==1.71
python week14_多模态/deepseek_asr.py
python week14_多模态/deepseek_asr.py --send
```

**AI 使用说明**　ChatGPT / Codex 辅助编写验证程序、核对文本并整理记录。转写取自服务返回内容，保留了原始措辞和标点。
