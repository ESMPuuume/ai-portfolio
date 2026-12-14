"""用本地替身检查分路、字段和错误处理，禁止实际请求。"""
import io
import os
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest.mock import patch
import multimodal as m


class Check(unittest.TestCase):
    def setUp(self):
        env = patch.dict(os.environ, {}, clear=True)
        env.start()
        self.addCleanup(env.stop)
        self.buffer = io.StringIO()
        log = redirect_stdout(self.buffer)
        log.__enter__()
        self.addCleanup(log.__exit__, None, None, None)

    def test_no_keys(self):
        self.assertEqual(m.main([]), 0)
        self.assertEqual(self.buffer.getvalue().count("未配置对应密钥"), 2)

    def test_missing(self):
        with patch.object(m, "PIC", Path("missing-file.jpg")), patch.object(m, "AUDIO", Path("missing-file.mp3")):
            self.assertEqual(m.main([]), 0)
            self.assertEqual(self.buffer.getvalue().count("未找到可用"), 2)

    def test_dry(self):
        os.environ.update(QWEN_API_KEY="local-sentinel", OPENAI_API_KEY="local-sentinel")
        with patch.object(m, "asr_client") as a, patch.object(m, "vl_client") as v:
            self.assertEqual(m.main([]), 0)
            a.assert_not_called()
            v.assert_not_called()
            self.assertNotIn("local-sentinel", self.buffer.getvalue())

    def test_image_parts(self):
        with patch.object(m, "vl_client") as client:
            m.image_to_exercise(m.PIC)
            args = client.return_value.chat.completions.create.call_args.kwargs
            parts = args["messages"][0]["content"]
            self.assertEqual([p["type"] for p in parts], ["text", "image_url"])
            self.assertEqual(m.base64.b64decode(parts[1]["image_url"]["url"].split(",")[1]), m.PIC.read_bytes())

    def test_audio(self):
        with patch.object(m, "asr_client") as client:
            m.speech_to_text(m.AUDIO)
            args = client.return_value.audio.transcriptions.create.call_args.kwargs
            self.assertEqual(args["language"], "zh")
            self.assertTrue(args["file"].closed)
            self.assertEqual(Path(args["file"].name), m.AUDIO)

    def test_isolation(self):
        os.environ.update(DASHSCOPE_API_KEY="local-sentinel", OPENAI_API_KEY="local-sentinel")
        with patch.object(m, "image_to_exercise", side_effect=ValueError("local-sentinel")), \
                patch.object(m, "speech_to_text", return_value="文本替身") as audio:
            self.assertEqual(m.main(["--image", "--speech"]), 1)
            audio.assert_called_once()
            self.assertNotIn("local-sentinel", self.buffer.getvalue())
            self.assertIn("回听", self.buffer.getvalue())


if __name__ == "__main__":
    unittest.main(verbosity=2)
