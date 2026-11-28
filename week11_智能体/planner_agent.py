
# W11 多步备课智能体（Plan-then-Execute）
# 仅修复 W11 与 W7_RAG 的路径和接口兼容。

import argparse
import re
import sys
from pathlib import Path
import requests

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import weekpath
weekpath.load_env()

# 强制优先使用 W7，避免导入 W8 的同名模块
W7_DIR = ROOT / "week07_RAG"
if not W7_DIR.is_dir():
    raise SystemExit("找不到 week07_RAG 文件夹，请检查项目目录。")

sys.path.insert(0, str(W7_DIR))

from llm import LLM
from rag_qa import load_and_chunk, cosine_similarity

llm = LLM()

embedding_session = requests.Session()
embedding_session.trust_env = False

PLAN_PROMPT = """请为《%s》制定严格包含四个阶段的备课计划。
逐行输出，必须保留以下四个阶段名称：

1. 定教学要点：概括课文核心内容、关键情节、主题与教学重点。
2. 写教学目标：分别考虑知识、能力和情感/文化目标。
3. 出教案框架：安排导入、讲解、活动、总结及时间分配。
4. 配 3 道练习：设计由易到难的三道题，并给出参考答案。

只输出四行计划，不要增加或省略阶段。"""


def find_lesson_file(lesson):
    """在项目 data 文件夹中寻找对应课文。"""
    data_dir = ROOT / "data"

    if not data_dir.is_dir():
        return None

    safe_name = Path(lesson).name.strip()

    for suffix in (".txt", ".md"):
        path = data_dir / (safe_name + suffix)
        if path.is_file():
            return path

    for path in sorted(data_dir.iterdir()):
        if path.is_file() and path.suffix.lower() in {".txt", ".md"}:
            if safe_name and safe_name in path.stem:
                return path

    return None


def get_embedding(text):
    """调用 W7 使用的 Ollama 向量接口。"""
    response = embedding_session.post(
        "http://localhost:11434/api/embeddings",
        json={
            "model": "nomic-embed-text",
            "prompt": text
        },
        timeout=15
    )
    response.raise_for_status()
    return response.json()["embedding"]


def retrieve(lesson, top_k=4):
    """使用 W7 的分块和相似度算法检索课文。"""

    source = find_lesson_file(lesson)

    if source is None:
        print("[提示] 未找到课文原文，将使用初步备课模式。")
        return (
            "本地知识库没有找到课文原文。"
            "请将备课结果视为初稿，具体情节和原文内容需要教师核验。"
        )

    chunks = load_and_chunk(str(source), chunk_size=500)

    if not chunks:
        return "课文文件为空，请检查：" + str(source)

    query = "《%s》的故事内容、人物、情节、主题和教学重点" % lesson

    try:
        query_vector = get_embedding(query)

        scored = []

        for chunk in chunks:
            vector = get_embedding(chunk)
            score = cosine_similarity(query_vector, vector)
            scored.append((score, chunk))

        scored.sort(key=lambda item: item[0], reverse=True)

        selected = [
            chunk for _, chunk in scored[:top_k]
        ]

        print(
            "[RAG] 已从 %s 检索到 %s 个相关片段。"
            % (source.name, len(selected))
        )

        return "\n\n".join(selected)

    except Exception as exc:
        print("[提示] 向量检索暂不可用：", exc)
        print("[提示] 自动退回读取课文原文片段。")

        return "\n\n".join(chunks[:top_k])


def parse_steps(plan):
    """提取四个备课步骤，格式异常时使用固定四步。"""

    labels = [
        "定教学要点",
        "写教学目标",
        "出教案框架",
        "配 3 道练习"
    ]

    lines = [
        line.strip()
        for line in (plan or "").replace("\r", "").splitlines()
        if line.strip()
    ]

    steps = []

    for line in lines:
        if any(label in line for label in labels):
            line = re.sub(
                r"^\s*(?:\d+\s*[.、)]|[-*•])\s*",
                "",
                line
            )
            steps.append(line)

    if len(steps) == 4:
        return steps

    print("[提示] 计划格式不完整，采用标准四步流程。")

    return [
        "定教学要点：分析核心内容、关键情节和教学重点。",
        "写教学目标：设计知识、能力和情感文化目标。",
        "出教案框架：安排导入、讲解、活动和总结。",
        "配 3 道练习：设计三道由易到难的练习并提供答案。"
    ]


def planner_agent(
    lesson,
    retriever=None,
    auto_confirm=False,
    prefer="local"
):
    """Plan-then-Execute：先规划，再逐步执行。"""

    print("\n[阶段一] 正在制定备课计划……")

    plan = llm.ask(
        PLAN_PROMPT % lesson,
        prefer=prefer
    )

    steps = parse_steps(plan)

    print("\n===== Plan：备课计划 =====")

    for i, step in enumerate(steps, 1):
        print("%s. %s" % (i, step))

    print("\n[阶段二] 正在检索课文资料……")

    if retriever is None:
        ctx = retrieve(lesson)
    else:
        docs = retriever.invoke(lesson)
        ctx = "\n\n".join(
            getattr(doc, "page_content", str(doc))
            for doc in docs
        )

    outputs = []

    for i, step in enumerate(steps, 1):

        print("\n[Execute %s/4] %s" % (i, step))

        prompt = (
            "你是一名严谨的教学设计助理。\n"
            "课文：《%s》\n"
            "参考资料：\n%s\n\n"
            "当前阶段任务：%s\n\n"
            "请只完成当前阶段，不要提前代替后续阶段。"
            "如果资料不足，请明确标注需要教师核实的内容，"
            "不要编造原文细节。"
        ) % (lesson, ctx, step)

        out = llm.ask(prompt, prefer=prefer)

        outputs.append(
            "【%s】\n%s" % (step, out)
        )

        if not auto_confirm:
            print(
                "[待教师检查] %s\n%s\n---"
                % (step, out)
            )

    return "\n\n".join(outputs)


def parse_args(argv=None):

    parser = argparse.ArgumentParser(
        description="《愚公移山》Plan-then-Execute 多步备课智能体"
    )

    parser.add_argument(
        "--cloud",
        action="store_true",
        help="云端优先，需要配置 DEEPSEEK_API_KEY"
    )

    parser.add_argument(
        "lesson",
        nargs="*",
        help="课文名称，默认：愚公移山"
    )

    args = parser.parse_args(argv)

    lesson = " ".join(args.lesson).strip() or "愚公移山"

    prefer = "api" if args.cloud else "local"

    return lesson, prefer


if __name__ == "__main__":

    lesson, prefer = parse_args()

    print("备课课文：%s" % lesson)

    print(
        "引擎策略：%s"
        % ("云端优先" if prefer == "api" else "本地优先")
    )

    result = planner_agent(
        lesson,
        prefer=prefer
    )

    print("\n===== 四步备课最终结果 =====\n")
    print(result)
