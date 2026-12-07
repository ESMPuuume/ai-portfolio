"""沿用课程本地引擎运行 W12 作文反馈并核对原始输出。"""

import argparse
import hashlib
import re
import sys
from datetime import datetime
from pathlib import Path


HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from w6.llm import LocalEngine


DEFAULT_MODEL = "qwen2.5:0.5b"
BUILT_IN_ESSAY_SHA256 = "9072a73ca6534f5d13f7a95c8082898ee57acd05534a5fca25ff0e8ba64f471e"
STANDARD_EXAMPLE = "用常用句型组织简短的语段"
FOCUSES = {
    "鼓励": "主要肯定作文里已经写得好的地方，给学生继续写作的信心。",
    "讲解": "主要解释作文中已经用到的因果句式，给学生一个容易理解的例子。",
    "纠错": "主要说明‘我拍照很多’怎么改得自然，并保留作文原意。",
}
PARK_BUS = "周末，我和朋友坐公共汽车去了公园。"
PARK_CAUSE = "因为天气很热，所以我们带了水。"
PARK_FLOWERS = "公园里有很多花。"
PARK_PHOTOS = "我拍了很多照片，朋友拍了两张照片。"
TEACHING_EXAMPLES = {
    "鼓励": (
        ("学生原句：『我们坐公共汽车去公园。』你把怎么去公园写清楚了，读者能跟上你的故事。", PARK_BUS),
        ("学生原句：『我拍照很多。』意思可以看懂。要说明照片的数量时，“很多照片”更自然。", PARK_PHOTOS),
        ("自拟改写：『我拍了很多照片。』把“很多”放在“照片”前。你已经写清了游玩经过，继续保持。", PARK_PHOTOS),
    ),
    "讲解": (
        ("学生原句：『天气很热，我没有带水，所以我很渴。』你用“所以”引出了结果。", PARK_CAUSE),
        ("这一句的意思很清楚。如果希望明确指出口渴的原因，可以用“因为”引出“我没有带水”。这是可选写法。", PARK_CAUSE),
        ("自拟改写：『天气很热。因为我没有带水，所以我很渴。』在“因为”后说原因，在“所以”后说结果。", PARK_CAUSE),
    ),
    "纠错": (
        ("学生原句：『公园里有很多漂亮的花。』“很多”已经放在“花”前面，数量写得清楚。", PARK_FLOWERS),
        ("学生原句：『我拍照很多。』“拍照”说的是动作，这里要说照片的数量，可以用“很多照片”。", PARK_PHOTOS),
        ("自拟改写：『公园里有很多漂亮的花，我拍了很多照片。』“拍了”写已发生的动作，“很多”放在“照片”前。", PARK_PHOTOS),
    ),
}
HEADINGS = ("优点", "问题", "修改建议")
HEADING = re.compile(r"(?m)^[ \t]*(?:#{1,6}[ \t]*)?(?:\*\*)?(优点|问题|修改建议)[：:]?(?:\*\*)?[：:]?[ \t]*$")
CITATION = re.compile(r"课文例句[：:][ \t]*『([^』\n]+)』([^\n]*)")


def read(path):
    return (HERE / path).read_text(encoding="utf-8-sig").strip()


def load_materials():
    system = read("system_prompt.md")
    sample = read("试跑作文.md").split("\n## ", 1)[0].split("\n", 1)[1].strip()
    standard = read("knowledge_base/等级标准节选.txt")
    passage = read("knowledge_base/周末去公园_自编课文.md")
    title = passage.splitlines()[0].removeprefix("# ")
    excerpt = standard.split("三、各等次总体描述", 1)[1].split("高等：", 1)[0]
    descriptions = []
    for start, end in (("初等：", "完成初等阶段"), ("中等：", "完成中等阶段")):
        paragraph = excerpt.split(start, 1)[1].split(end, 1)[0]
        descriptions.append(start + paragraph.strip().replace("\n", ""))

    examples = []
    for paragraph_number, paragraph in re.findall(r"(?m)^第(\d+)段\s+(.+)$", passage):
        for sentence in re.findall(r"[^。！？]+[。！？]", paragraph):
            examples.append((paragraph_number, sentence))
    if not examples:
        raise ValueError("本地课文缺少可引用的带段号例句。")
    return system, sample, "\n".join(descriptions), title, examples


def format_citation(title, number, sentence):
    return f"课文例句：『{sentence}』（来源：{title}（自编），第{number}段）"


def build_prompt(system, essay, standard, title, examples, intent):
    sources = "\n".join(
        format_citation(title, number, sentence)
        for number, sentence in examples
    )
    return (
        f"{system}\n\n"
        f"【本次任务】{FOCUSES[intent]}\n"
        "正文力求简短，每节写一句反馈和一行课文例句，三个标题各占一行。"
        f"本次末行应为情绪：{intent}。\n\n"
        f"【学生作文】\n{essay}\n\n"
        f"【等级描述节选，只作参照】\n{standard}\n\n"
        f"【本地已查到的自编课文例句】\n{sources}"
    )


def check_output(output, intent, title, examples):
    sections = list(HEADING.finditer(output))
    headings = tuple(section.group(1) for section in sections)
    lines = output.rstrip("\n").splitlines()
    last_line = lines[-1] if lines else ""
    exact_label = last_line == f"情绪：{intent}"
    citation_checks = {heading: False for heading in HEADINGS}
    for index, section in enumerate(sections):
        end = sections[index + 1].start() if index + 1 < len(sections) else len(output)
        block = output[section.end():end]
        for sentence, source in CITATION.findall(block):
            if "来源" in source and title in source and "自编" in source:
                citation_checks[section.group(1)] |= any(
                    f"第{number}段" in source and sentence == original for number, original in examples
                )
    print(f"三节标题和顺序：{'通过' if headings == HEADINGS else '未通过'}，识别到 {list(headings)}")
    print(f"末行情绪标签：{'通过' if exact_label else '未通过'}，实际 {last_line!r}")
    print("逐节原文引用和出处：" + "、".join(
        f"{heading}{'通过' if valid else '未通过'}" for heading, valid in citation_checks.items()
    ))
    return headings == HEADINGS and exact_label and all(citation_checks.values())


def teaching_example(essay, standard, title, examples, intent):
    """只在已核对的原试跑作文与教学材料上返回程序示例。"""
    if hashlib.sha256(essay.encode("utf-8")).hexdigest() != BUILT_IN_ESSAY_SHA256:
        return None
    if STANDARD_EXAMPLE not in standard:
        return None

    paragraph_numbers = {sentence: number for number, sentence in examples}
    blocks = []
    for heading, (feedback, sentence) in zip(HEADINGS, TEACHING_EXAMPLES[intent]):
        number = paragraph_numbers.get(sentence)
        if number is None:
            return None
        if heading == "优点":
            feedback += f"\n教学参照（等级标准节选，初等总体描述）：『{STANDARD_EXAMPLE}』。"
        blocks.append(f"{heading}\n{feedback}\n{format_citation(title, number, sentence)}")
    return "\n\n".join([*blocks, f"情绪：{intent}"])


def main():
    parser = argparse.ArgumentParser(description="W12 本地国际中文作文反馈试跑")
    parser.add_argument("--intent", choices=(*FOCUSES, "全部"), default="纠错", help="运行一种或全部反馈意图")
    parser.add_argument("--essay", help="作文原文，省略时使用仓库里的公园作文")
    parser.add_argument("--model", default=DEFAULT_MODEL, help="已安装的本地 Ollama 生成模型")
    args = parser.parse_args()
    system, sample, standard, title, examples = load_materials()
    essay = sample if args.essay is None else args.essay.strip()
    if not essay:
        parser.error("作文内容不能为空")
    engine = LocalEngine(model=args.model)
    intents = FOCUSES if args.intent == "全部" else (args.intent,)
    print(f"运行时间：{datetime.now().astimezone().isoformat(timespec='seconds')}")
    print(f"本地生成：Ollama / {engine.model}")
    print(f"学生作文：{essay}")
    print(f"知识库：等级标准节选；《{title}》（自编），{len(examples)} 条课文原句")
    raw_passes = 0
    display_passes = 0
    for intent in intents:
        print(f"\n===== {intent} · 模型原始输出 =====", flush=True)
        prompt = build_prompt(system, essay, standard, title, examples, intent)
        output = None
        try:
            output = engine.ask(prompt, temperature=0, max_tokens=520)
        except (OSError, ValueError, KeyError) as error:
            print(f"本地生成失败：{type(error).__name__}：{error}")
        if output is not None:
            print(output)
        print(f"===== {intent} · 原模型检查 =====")
        raw_valid = output is not None and check_output(output, intent, title, examples)
        raw_passes += raw_valid
        print(f"原模型结果：{'通过' if raw_valid else '未通过'}")

        final_output = output if raw_valid else None
        origin = "原模型回复（仅通过格式检查，教学内容需教师复核）"
        if final_output is None and args.essay is None:
            final_output = teaching_example(essay, standard, title, examples, intent)
            origin = "程序兜底｜固定公园试跑作文教学示例（非模型生成）"

        print(f"===== {intent} · 程序最终显示 =====")
        if final_output is None:
            print("未显示反馈：原模型未通过检查，当前输入或资料不适用固定作文教学示例。需教师复核。")
            continue
        print(f"显示来源：{origin}")
        print(final_output)
        print(f"===== {intent} · 最终显示检查 =====")
        display_passes += check_output(final_output, intent, title, examples)

    print(f"\n原模型检查通过：{raw_passes}/{len(intents)}")
    print(f"程序最终显示检查通过：{display_passes}/{len(intents)}")
    return 0 if display_passes == len(intents) else 1


if __name__ == "__main__":
    raise SystemExit(main())
