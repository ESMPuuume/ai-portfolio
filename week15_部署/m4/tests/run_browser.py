"""启动隔离验证。仅将测试网卡清单设置为另一回环地址，不开放真实网卡。"""
from pathlib import Path
import argparse
import json
import subprocess
import sys
from unittest.mock import patch

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import server


def run(out):
    out.mkdir(parents=True, exist_ok=False)
    if not server.segno:
        raise SystemExit("此测试需要 segno 生成二维码。")
    with patch("server.private_interfaces", return_value=["127.0.0.2"]):
        hub = server.Hub(0)
        hub.background(hub.local)
        try:
            subprocess.run(["node", str(HERE / "browser.cjs"), hub.local.origin, str(out)], check=True)
        finally:
            hub.stop_lan()
            hub.local.shutdown()
            hub.local.server_close()
    # 可选独立校验器只用于测试，不是应用依赖。验证图像能解码为本轮实际链接。
    try:
        import zxingcpp
        from PIL import Image
    except ImportError:
        print("未安装可选的 zxing-cpp 或 Pillow，已跳过图码解码核验。")
        return
    proof = out / "browser.json"
    result = json.loads(proof.read_text(encoding="utf8"))
    with Image.open(out / "qr-test.png") as image:
        decoded = zxingcpp.read_barcode(image.convert("RGB"))
    if not decoded or decoded.text != result["testLink"]:
        raise RuntimeError("二维码与本轮测试入口不匹配。")
    result["qrVerified"] = True
    proof.write_text(json.dumps(result, ensure_ascii=False, indent=2)+"\n", encoding="utf8")
    print("QR decoded and matched the active test invitation.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path, help="指定一个不存在的输出目录")
    run(parser.parse_args().destination.resolve())
