"""离线测试：直接读取 ai-portfolio 根目录下的真实 data/生词表.csv。"""
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "week10_MCP"))

from hsk_data import (  # noqa: E402
    count_by_level,
    count_by_level_result,
    get_level,
    hsk_level_result,
    list_by_level_result,
    normalize_level,
    words_by_level,
)


class HSKDataTests(unittest.TestCase):
    def test_word_level(self):
        self.assertEqual(get_level("把"), "3")
        self.assertEqual(hsk_level_result("把"), "把 -> 3 级")
        self.assertIsNone(get_level("不存在"))
        self.assertEqual(hsk_level_result("不存在"), "未找到 不存在")

    def test_level_three_words_and_count(self):
        self.assertEqual(words_by_level("3"), ["把", "决定"])
        self.assertEqual(words_by_level("3级"), ["把", "决定"])
        self.assertEqual(list_by_level_result("3"), "把、决定")
        self.assertEqual(count_by_level("3"), 2)
        self.assertEqual(count_by_level_result("3"), "HSK 3 级共有 2 个词")

    def test_other_course_levels(self):
        self.assertEqual(count_by_level("4"), 4)
        self.assertEqual(count_by_level("5"), 3)
        self.assertEqual(count_by_level("6"), 4)
        self.assertEqual(list_by_level_result("1"), "该等级暂无词汇")

    def test_normalize_level(self):
        self.assertEqual(normalize_level(" 3级 "), "3")
        self.assertEqual(normalize_level("3"), "3")


if __name__ == "__main__":
    unittest.main()
