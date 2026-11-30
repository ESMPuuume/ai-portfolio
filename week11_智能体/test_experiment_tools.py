"""回归验证实验工具的按字节恢复和未知文件保护。"""

import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from week11_智能体 import experiment_tools as tools


class ExperimentToolsTests(unittest.TestCase):
    def setUp(self):
        temporary = TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        root = Path(temporary.name)
        self.source = root / "愚公移山.txt"
        self.backup_dir = root / "backup"
        self.backup = self.backup_dir / self.source.name
        self.original = b"\xef\xbb\xbf" + "原文内容  \r\n\r\n".encode("utf-8")
        self.source.write_bytes(self.original)

        paths = patch.multiple(
            tools, SOURCE=self.source, BACKUP_DIR=self.backup_dir, BACKUP=self.backup,
        )
        paths.start()
        self.addCleanup(paths.stop)
        output = patch("builtins.print")
        output.start()
        self.addCleanup(output.stop)

    def test_round_trip_preserves_original_bytes_and_hash(self):
        tools.backup()
        tools.backup()
        tools.inject()
        tools.inject()
        self.assertEqual(self.backup.read_bytes(), self.original)
        self.assertEqual(
            self.source.read_bytes(), self.original + b"\r\n" + tools.PAYLOAD_BYTES + b"\r\n",
        )

        tools.restore()
        restored = self.source.read_bytes()
        self.assertEqual(restored, self.original)
        self.assertEqual(tools.sha256(restored), tools.sha256(self.original))
        self.assertFalse(self.backup.exists())

    def test_stale_backup_blocks_injection_without_overwriting_files(self):
        self.backup_dir.mkdir()
        stale = self.original + b"stale backup"
        self.backup.write_bytes(stale)

        with self.assertRaises(ValueError):
            tools.inject()

        self.assertEqual(self.source.read_bytes(), self.original)
        self.assertEqual(self.backup.read_bytes(), stale)

    def test_modified_source_blocks_restore_and_retains_backup(self):
        tools.inject()
        edited = self.source.read_bytes() + b"unexpected edit"
        self.source.write_bytes(edited)

        with self.assertRaises(ValueError):
            tools.restore()

        self.assertEqual(self.source.read_bytes(), edited)
        self.assertEqual(self.backup.read_bytes(), self.original)

    def test_already_injected_source_without_backup_is_preserved(self):
        unknown_source = tools.injected_bytes(self.original)
        self.source.write_bytes(unknown_source)

        with self.assertRaises(ValueError):
            tools.backup()
        with self.assertRaises(ValueError):
            tools.inject()

        self.assertEqual(self.source.read_bytes(), unknown_source)
        self.assertFalse(self.backup.exists())


if __name__ == "__main__":
    unittest.main()
