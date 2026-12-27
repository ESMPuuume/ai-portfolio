"""离线核对《知言》独立交付包。仅使用 Python 3.10+ 标准库，不修改文件。"""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent


def require(ok, message):
    if not ok:
        raise SystemExit(f"检查未通过：{message}")


def local(value):
    """Resolve from this package, regardless of the caller's working directory."""
    path = (ROOT / value).resolve()
    require(path.is_relative_to(ROOT), f"路径超出目录 {value}")
    require(path.exists(), f"缺失 {path.relative_to(ROOT)}")
    return path


def text(value):
    return local(value).read_text(encoding="utf-8-sig")


def data(value):
    return json.loads(text(value))


def digest(value):
    h = hashlib.sha256()
    with local(value).open("rb") as f:
        for block in iter(lambda: f.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()


def file_index(value):
    result = {}
    for line in text(value).splitlines():
        sha, sep, name = line.partition("  ")
        require(sep and re.fullmatch("[0-9a-f]{64}", sha) and name not in result, value)
        result[name] = sha
    require(result, value)
    return result


def verify_links(docs):
    count = 0
    for doc in docs:
        for link in re.findall(r"!?\[[^\]\n]*\]\(([^)\n]+)\)", text(doc)):
            ref = urlsplit(link.strip("<>"))
            if ref.scheme or ref.netloc or not ref.path:
                continue
            target = local(local(doc).parent / unquote(ref.path))
            if re.fullmatch(r"L[1-9]\d*", ref.fragment):
                require(int(ref.fragment[1:]) <= len(text(target).splitlines()), link)
            count += 1
    return count


def main():
    m = data("SUBMISSION.json")
    items = m["deliverables"]
    require([x["id"] for x in items] == list(range(1, 7)), "交付物编号")
    for item in items:
        path = local(item["path"])
        if item["id"] == 1:
            require(path.is_dir() and local(path / "package.json").is_file(), "源码")
        else:
            require(path.is_file() and path.stat().st_size, item["name"])
    print("已定位六项交付物。")

    readme = text(items[1]["path"])
    for header in ("安装", "启动", "已知限制"):
        require("## " + header in readme.splitlines(), header)
    headings = re.findall("^## (.+)$", text(items[3]["path"]), re.M)
    fields = ["项目流程", "学科价值", "技术亮点", "伦理反思", "AI 使用披露"]
    require(len(headings) == 5 and all(k in h for k, h in zip(fields, headings)), "报告五段")
    require(items[4]["duration_seconds"] == [90, 60, 30], "路演分段")
    require(all("C" + str(i) in text(items[5]["path"]) for i in range(1, 5)), "贡献记录")
    for flag in ("verification", "launcher", "entrypoint", "offline_proof"):
        local(m[flag])
    local(items[0]["build"])
    require(m["entrypoint"] in text(m["launcher"]), "HTML 入口")
    for feature in m["features"]:
        local(feature["code"])
        with local(feature["evidence"]).open("rb") as f:
            require(f.read(8) == b"\x89PNG\r\n\x1a\n", feature["name"])

    video = items[2]
    info = data(video["proof"])
    assets = file_index(m["checksums"])
    require(video["url"] in readme and info["decoded"] and 0 < info["seconds"] <= 300, "视频记录")
    require(text(video["subtitles"]).count("-->") == info["captions"], "字幕")
    require(digest(video["path"]) == info["sha256"] == assets["Zhiyan-Capstone-v2.0.mp4"], "主片")
    version = m["app_version"]
    require(data(Path(items[0]["path"]) / "package.json")["version"] == version, "客户端版本")
    require(digest(m["entrypoint"]) == assets[f"ZhiyanStudio-{version}-Basic.html"], "基础版")
    print(f"基础版 {version} 和 {info['seconds']} 秒主片与发布指纹一致，字幕 {info['captions']} 条。")

    files = file_index(m["offline_checksums"])
    for path, expected in files.items():
        require(digest(path) == expected, f"文件内容变化 {path}")
    docs = [n for n in files if n.endswith(".md")]
    count = verify_links(docs)
    print(f"核对 {len(files)} 个文件指纹、{len(docs)} 份 Markdown 和 {count} 条内部链接。")
    print("本地材料核对完成。程序实操以 README 步骤为准。")


if __name__ == "__main__":
    main()
