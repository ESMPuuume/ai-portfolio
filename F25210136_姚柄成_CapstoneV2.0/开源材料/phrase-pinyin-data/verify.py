"""Recheck pypinyin 0.55.0 with just the new readings from our patch.

Run directly for the course example. Optionally give the path to a patched
phrase-pinyin-data checkout to check both generated tables and overwrite.txt.
"""
from pathlib import Path
import sys

from pypinyin import Style, __version__, lazy_pinyin, load_phrases_dict


def read(text):
    return " ".join(lazy_pinyin(text, style=Style.TONE))


def verify():
    if __version__ != "0.55.0":
        raise RuntimeError("请在独立环境中安装 pypinyin==0.55.0 再复现。")
    patch = Path(__file__).with_name("wan-chong-shan.patch").read_text(encoding="utf-8")
    entries = {"万重山: wàn chóng shān", "萬重山: wàn chóng shān"}
    added = [s[1:] for s in patch.splitlines() if s.startswith("+") and not s.startswith("+++")]
    assert len(added) == 6 and all(added.count(s) == 3 for s in entries)
    print("pypinyin", __version__)
    if len(sys.argv) > 1:
        for name in ("overwrite.txt", "pinyin.txt", "large_pinyin.txt"):
            lines = (Path(sys.argv[1]) / name).read_text(encoding="utf-8").splitlines()
            assert all(lines.count(s) == 1 for s in entries)
            print("PASS", name)
    target = ("万重山", "萬重山", "轻舟已过万重山", "輕舟已過萬重山")
    control = ("重量", "山重水复", "一万重量单位", "十萬重兵", "太行山", "我不太行")
    original = {s: read(s) for s in target + control}
    for s in target:
        assert original[s].endswith("wàn zhòng shān"), (s, original[s])
    pronunciation = {}
    for item in sorted(set(added)):
        key, tones = item.split(": ")
        pronunciation[key] = [[p] for p in tones.split()]
    load_phrases_dict(pronunciation)
    for s in target + control:
        expected = (original[s].replace("wàn zhòng shān", "wàn chóng shān")
                    if s in target else original[s])
        actual = read(s)
        assert actual == expected, (s, expected, actual)
        print("PASS", s, original[s], "->", actual)
    print("10/10 passed")


if __name__ == "__main__":
    verify()
