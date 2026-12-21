"""W14 离线听辨。先运行不带答案的 ASR，再与课文比较并调用 W13 拼音课。"""
import argparse
from difflib import SequenceMatcher
from functools import lru_cache
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import time
import wave

from verify_transcript import distance, hanzi

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
PINYIN = ROOT / "week13_小游戏" / "开源改造" / "run.py"
SAMPLE = ROOT / "data" / "student_speech.mp3"
RATE = 16000


def chars(s):
    return re.sub(r"[^\u4e00-\u9fff]", "", s)


def model_path():
    return Path(os.environ.get("VOSK_MODEL_PATH", str(ROOT / "data/private/vosk-model-small-cn-0.22")))


def load_model():
    import vosk
    path = model_path()
    if not (path / "am/final.mdl").is_file():
        raise FileNotFoundError("未找到中文模型。可先使用实测回放。")
    vosk.SetLogLevel(-1)
    return vosk.Model(str(path))


def read_pcm(path):
    if path.suffix == ".wav":
        with wave.open(str(path), "rb") as audio:
            if (audio.getnchannels(), audio.getsampwidth(), audio.getframerate()) != (1, 2, RATE):
                raise ValueError("需要单声道 PCM16、16 kHz 音频")
            return audio.readframes(audio.getnframes())
    import miniaudio
    return miniaudio.decode(path.read_bytes(), nchannels=1, sample_rate=RATE).samples.tobytes()


def recognize(model, pcm):
    import vosk
    if not pcm or len(pcm) % 2 or len(pcm) > RATE * 2 * 35:
        raise ValueError("只接收 35 秒以内的 PCM16 音频")
    start = time.perf_counter()
    rec = vosk.KaldiRecognizer(model, RATE)
    rec.SetWords(True)
    words = []
    # 每 250 ms 一块。课文和待选答案均不参与解码。
    for pos in range(0, len(pcm), 8000):
        if rec.AcceptWaveform(pcm[pos:pos + 8000]):
            words.extend(json.loads(rec.Result()).get("result", []))
    words.extend(json.loads(rec.FinalResult()).get("result", []))
    return {"duration_s": round(len(pcm)/(2*RATE), 3),
            "recognition_ms": round(1000*(time.perf_counter()-start), 1),
            "text": "".join(item["word"] for item in words), "words": words}


@lru_cache(maxsize=32)
def annotate(text, mode="--lesson"):
    """使用 W13 的校验和临时补丁机制。只将课程汉字作为参数传给子进程。"""
    if mode not in ("--lesson", "--original") or not re.fullmatch(r"[\u4e00-\u9fff]{1,140}", text):
        raise ValueError("仅可标注一至一百四十个汉字")
    proc = subprocess.run([sys.executable, "-B", "-X", "utf8", str(PINYIN), mode, text],
                          timeout=20, capture_output=True, text=True, encoding="utf-8")
    if proc.returncode:
        raise RuntimeError("W13 注音未成功，请检查 Git 和 pypinyin 版本。")
    return proc.stdout.strip()


def compare(result, reference):
    heard = chars(result["text"])
    target = chars(reference)
    if not target:
        raise ValueError("对照稿为空")
    spans = [(w["start"], w["end"]) for w in result["words"] for _ in chars(w["word"])]
    differences = []
    for kind, i, j, a, b in SequenceMatcher(None, target, heard, autojunk=False).get_opcodes():
        if kind == "equal":
            continue
        left = spans[a][0] if a < len(spans) else result["duration_s"]
        right = spans[b-1][1] if b else 0.0
        if a == b:
            left, right = right, left
        differences.append({"transcript": heard[a:b], "reference": target[i:j],
                            "from_s": round(max(0, left-.48), 2),
                            "to_s": round(min(result["duration_s"], right+.48), 2)})
    return {"edits": distance(target, heard), "length": len(target), "differences": differences}


def study(model, path, reference):
    pcm = read_pcm(path)
    output = recognize(model, pcm)
    output["source_sha256"] = sha256(path.read_bytes()).hexdigest()
    output["comparison"] = compare(output, reference)
    observed = chars(output["text"])
    output["transcript_pinyin"] = annotate(observed) if observed else ""
    output["reference"] = reference
    output["reference_default"] = annotate(chars(reference), "--original")
    output["reference_lesson"] = annotate(chars(reference))
    return output


def build():
    model = load_model()
    story = hanzi("朗读稿.md", "## 再对照文字", "**参考答案**")
    lines = json.loads((HERE / "voice_lines.json").read_text(encoding="utf-8"))
    inputs = {"story": (SAMPLE, story), "poem": (HERE / "voice/poem.wav", lines["poem"]),
              "idiom": (HERE / "voice/idiom.wav", lines["idiom"])}
    results = {}
    for name, (path, ref) in inputs.items():
        item = study(model, path, ref)
        results[name] = item
        print(name, item["text"], item["duration_s"], "s")
        print("字差", item["comparison"])
        print("转写注音", item["transcript_pinyin"])
        print("原库参考", item["reference_default"])
        print("课堂参考", item["reference_lesson"])
    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, help="将实测结果另存为新的 JSON 文件")
    args = parser.parse_args()
    if args.out and args.out.exists():
        sys.exit("输出文件已存在，请另选文件名。")
    report = build()
    if args.out:
        with args.out.open("x", encoding="utf-8", newline="\n") as out:
            json.dump(report, out, ensure_ascii=False, indent=2)
            out.write("\n")
