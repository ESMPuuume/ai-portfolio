"""将公开字卡和已归档的合成朗读转写发给 DeepSeek。默认只做离线预检。"""
import argparse
import base64
from datetime import datetime, timezone
import hashlib
import http.client
import json
import os
from pathlib import Path
import re
import sys
import time

HERE = Path(__file__).resolve().parent
PIC_SHA = "7c8675b4623c5337775fe9673f8d4c89b7dc006f33eebc3731facd4c27b5d2ce"
MODEL = "deepseek-flash"


def prepare():
    photo = (HERE.parent / "data" / "pic1.jpg").read_bytes()
    if hashlib.sha256(photo).hexdigest() != PIC_SHA:
        raise ValueError("图片与已核对的公开字卡不同")
    receipt = (HERE / "云端转写.txt").read_text(encoding="utf-8-sig")
    text = receipt.split("识别结果（保留原文）\n")[1].split("\n范围")[0].strip()
    ref = (HERE / "朗读稿.md").read_text(encoding="utf-8").split("## 再对照文字")[1].split("**参考答案**")[0]
    chars = re.sub(r"[^\u4e00-\u9fff]", "", text)
    if len(chars) != 80 or chars != re.sub(r"[^\u4e00-\u9fff]", "", ref) or re.search("[A-Za-z0-9]", text):
        raise ValueError("转写与自编合成朗读不一致")
    prompt = (
        "你是国际中文教师。完成两项任务，中文回答合计不超过420字。"
        "一、独立观察图片，写出左右两组字和空格位置、一个画面细节。"
        "给中级学习者出一道能联系自己经历的看图写话题，学生题干不要泄露空格答案。"
        "再单列教师答案、自然例句和恰好三条可观察的评分要点，每条一分，需教师复核。"
        "二、以下是26.409秒自编合成朗读的ASR转写，全文80个汉字。"
        "给一段口语流利度练习反馈。指出文本衔接的优点，引用原话，给一个按意群朗读的具体建议，"
        "用斜线示范，再留一个回听问题。你没有收到音频，不能判定实际停顿、声调、发音或给学生定级。"
        "\n转写材料：\n" + text
    )
    return prompt, {"model": MODEL, "thinking": {"type": "disabled"}, "max_tokens": 1050,
        "messages": [{"role": "user", "content": [
            {"type": "text", "text": prompt},
            {"type": "image_url", "image_url": {
                "url": "data:image/jpeg;base64," + base64.b64encode(photo).decode("ascii")}}
        ]}]}


def complete(payload, key):
    conn = http.client.HTTPSConnection("api.deepseek.com", timeout=55)
    started = time.monotonic()
    try:
        conn.request("POST", "/chat/completions", json.dumps(payload).encode("utf-8"),
                     {"Authorization": "Bearer " + key, "Content-Type": "application/json"})
        response = conn.getresponse()
        if response.status != 200:
            raise SystemExit(f"HTTP {response.status}，已停止，不输出响应正文。")
        data = json.loads(response.read(131072))
    finally:
        conn.close()
    answer = data["choices"][0]["message"]["content"]
    if not answer.strip() or key in answer or re.search(r"(?i)sk-[a-z0-9_.-]{8,}|authorization|bearer\s+", answer):
        raise ValueError("返回为空或需要人工排除敏感信息")
    return {"at_utc": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "model_requested": MODEL, "model_returned": data.get("model"), "http": 200,
            "elapsed_s": round(time.monotonic()-started, 3), "photo_sha256": PIC_SHA,
            "usage": {k: data.get("usage", {}).get(k) for k in ("prompt_tokens", "completion_tokens", "total_tokens")},
            "finish_reason": data["choices"][0].get("finish_reason"), "response": answer}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--send", action="store_true", help="向 DeepSeek 发送一次教学素材，按量计费")
    parser.add_argument("--out", type=Path, help="新建 JSON 文件，拒绝覆盖原始回执")
    args = parser.parse_args()
    prompt, body = prepare()
    if not args.send:
        print("字卡与八十字转写核对通过。只做本地预检。")
        return
    if args.out and args.out.exists():
        raise SystemExit("输出文件已存在，未请求。")
    key = os.getenv("DEEPSEEK_API_KEY", "").strip()
    if not key:
        from getpass import getpass
        if not sys.stdin.isatty():
            raise SystemExit("请用本机环境变量提供个人配置。")
        key = getpass("个人 API Key（不显示）：").strip()
    if not re.fullmatch("sk-[a-zA-Z0-9_.-]{12,}", key):
        raise SystemExit("配置无效，未请求。")
    result = complete(body, key)
    result["prompt"] = prompt
    if args.out:
        with args.out.open("x", encoding="utf-8", newline="\n") as f:
            json.dump(result, f, ensure_ascii=False, indent=2)
            f.write("\n")
    print(result["response"])


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        sys.exit("已停止，仅显示错误类型：" + type(exc).__name__)
