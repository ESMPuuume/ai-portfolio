"""HSK CSV 数据访问层。依赖仓库根目录现有 weekpath.py 与 data/生词表.csv。"""
from __future__ import annotations

import csv
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import weekpath  # noqa: E402

weekpath.load_env()


def normalize_level(level: object) -> str:
    """将 '3'、'3级' 等输入统一为 '3'。"""
    return str(level or "").strip().replace("级", "").strip()


def load_rows() -> list[dict[str, str]]:
    """读取仓库根目录 data/生词表.csv，兼容 HSK等级 / HSK 等级表头。"""
    path = Path(weekpath.data_path("生词表.csv"))
    if not path.is_file():
        raise FileNotFoundError(
            f"找不到课程词表：{path}。请确认仓库根目录存在 data/生词表.csv。"
        )

    with path.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        if not reader.fieldnames:
            raise ValueError("生词表 CSV 缺少表头。")

        columns = {str(col).replace(" ", "").strip(): col for col in reader.fieldnames}
        word_col = columns.get("词汇")
        level_col = columns.get("HSK等级")
        if not word_col or not level_col:
            raise ValueError(
                "生词表必须包含“词汇”和“HSK等级”列；"
                f"当前表头：{reader.fieldnames}"
            )

        rows: list[dict[str, str]] = []
        for raw in reader:
            word = str(raw.get(word_col, "") or "").strip()
            level = normalize_level(raw.get(level_col, ""))
            if word:
                rows.append({"词汇": word, "HSK等级": level})
        return rows


def get_level(word: str) -> str | None:
    target = str(word).strip()
    for row in load_rows():
        if row["词汇"] == target:
            return row["HSK等级"]
    return None


def words_by_level(level: str) -> list[str]:
    target = normalize_level(level)
    return [row["词汇"] for row in load_rows() if row["HSK等级"] == target]


def count_by_level(level: str) -> int:
    return len(words_by_level(level))


def hsk_level_result(word: str) -> str:
    level = get_level(word)
    cleaned = str(word).strip()
    return f"{cleaned} -> {level} 级" if level is not None else f"未找到 {cleaned}"


def list_by_level_result(level: str) -> str:
    words = words_by_level(level)
    return "、".join(words) if words else "该等级暂无词汇"


def count_by_level_result(level: str) -> str:
    normalized = normalize_level(level)
    return f"HSK {normalized} 级共有 {count_by_level(normalized)} 个词"
