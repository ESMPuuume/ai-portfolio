"""离线核对本次归档的朗读稿和云端识别结果，不发起请求。"""
from pathlib import Path
import re

HERE = Path(__file__).resolve().parent


def hanzi(filename, start, end):
    text = (HERE / filename).read_text(encoding="utf-8-sig")
    _, found_start, tail = text.partition(start)
    excerpt, found_end, _ = tail.partition(end)
    chars = re.sub(r"[^\u4e00-\u9fff]", "", excerpt)
    if not (found_start and found_end and chars):
        raise ValueError(f"{filename} 中未找到完整的核对段落")
    return chars


def distance(source, target):
    """逐行计算最少插入、删除、替换次数。"""
    row = list(range(len(target) + 1))
    for i, a in enumerate(source, 1):
        next_row = [i]
        for j, b in enumerate(target, 1):
            next_row.append(min(row[j] + 1, next_row[-1] + 1, row[j-1] + (a != b)))
        row = next_row
    return row[-1]


if __name__ == "__main__":
    ref = hanzi("朗读稿.md", "## 再对照文字", "**参考答案**")
    got = hanzi("云端转写.txt", "识别结果（保留原文）", "\n范围")
    errors = distance(ref, got)
    print(f"原稿 {len(ref)} 字，转写 {len(got)} 字")
    print(f"字错率 CER = {errors}/{len(ref)} = {errors/len(ref):.2%}")
    if len(ref) != 80 or errors:
        raise SystemExit("结果与本次归档的 80 字全匹配记录不一致，请检查原文。")
