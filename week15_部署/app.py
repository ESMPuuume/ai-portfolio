"""华文小助手 v2.0。启动方式见 README。课堂音频仅在本机处理。"""
import base64
from functools import lru_cache
import json
from pathlib import Path
import sys
import time
import uuid

APP = Path(__file__).resolve().parent
ROOT = APP.parent
LAB = ROOT / "week14_多模态"
sys.path.insert(0, str(LAB))
import speech_lab as lab


def data_url(file, mime):
    return "data:" + mime + ";base64," + base64.b64encode(file.read_bytes()).decode("ascii")


@lru_cache(maxsize=1)
def lesson_data():
    # 归档资料允许断网播放。音频分析页会标清每次新计算的来源。
    record = json.loads((LAB / "evidence/listening.json").read_text(encoding="utf-8"))
    return {
        "card": data_url(ROOT / "data/pic1.jpg", "image/jpeg"),
        "story": data_url(lab.SAMPLE, "audio/mpeg"),
        "record": record,
        "cloudText": lab.hanzi("云端转写.txt", "识别结果（保留原文）", "\n范围"),
        "modelReady": (lab.model_path() / "am/final.mdl").is_file(),
        **{name: data_url(LAB / f"voice/{name}.wav", "audio/wav")
           for name in ("poem", "idiom", "coach", "askIdiom", "askPoem")},
    }


def respond(event, model):
    """返回当前轮结果。输入是限定长度的单声道 PCM，或内置范例的名称。"""
    if not isinstance(event, dict) or not isinstance(event.get("id"), str):
        raise ValueError("请求无效")
    request_id = str(uuid.UUID(event["id"]))
    kind = event.get("kind")
    if kind not in ("mic", "idiom", "poem"):
        raise ValueError("未知输入")
    payload = event.get("pcm")
    if not isinstance(payload, str) or len(payload) > 520000:
        raise ValueError("音频最多 12 秒")
    pcm = base64.b64decode(payload, validate=True)
    if not 1600 <= len(pcm) <= 384000:
        raise ValueError("音频长度无效")
    start = time.perf_counter()
    result = lab.recognize(model, pcm)
    heard = lab.chars(result["text"])
    reference = {"poem": "轻舟已过万重山", "idiom": "山清水秀"}.get(kind)
    if not heard:
        return {"id": request_id, "error": "没有识别到汉字。请靠近麦克风重试。"}
    # 麦克风不使用参考稿纠正发言。只有内置范例才提供对照文本。
    try:
        phonetic = lab.annotate(heard)
        compare = lab.annotate(reference) if reference else ""
    finally:
        if kind == "mic":
            lab.annotate.cache_clear()
    return {"id": request_id, "kind": kind, "text": heard, "pinyin": phonetic,
            "reference": reference, "targetPinyin": compare,
            "asrMs": result["recognition_ms"],
            "totalMs": round((time.perf_counter()-start)*1000, 1)}


def answer(event, get_model):
    try:
        return respond(event, get_model())
    except (Exception, SystemExit) as exc:
        msg = "请检查中文模型、Git 和本地依赖，仍可使用前三页。"
        if isinstance(exc, ValueError):
            msg = "录音长度或格式不符合要求，请重新录制。"
        return {"id": event.get("id") if isinstance(event, dict) else "", "error": msg}


def main():
    import streamlit as st
    import streamlit.components.v1 as components

    st.set_page_config(page_title="山水之间 · 华文小助手", page_icon="⛰️", layout="wide",
                       initial_sidebar_state="collapsed")
    st.markdown("""<style>
        [data-testid=stHeader], [data-testid=stToolbar], #MainMenu, footer {display:none}
        .stApp {background:#f6f4eb}
        div[data-testid=stMainBlockContainer]{padding:0 0.5rem;max-width:1280px}
        div[data-testid=stElementContainer]:has(>div.stMarkdown){display:none}
        div[data-testid=stVerticalBlock]{gap:0}
        iframe{border:0}
        </style>""", unsafe_allow_html=True)
    get_model = st.cache_resource(show_spinner=False)(lab.load_model)
    page = components.declare_component("mountain_lesson", path=str(APP / "classroom"))
    last = st.session_state.get("last")
    event = page(data=lesson_data(), answer=last, default=None, key="mountain-class")
    if isinstance(event, dict) and event.get("clear"):
        st.session_state.pop("last", None)
    elif isinstance(event, dict) and event.get("id") and event.get("id") != (last or {}).get("id"):
        st.session_state.last = answer(event, get_model)
        st.rerun()


if __name__ == "__main__":
    main()
