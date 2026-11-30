# -*- coding: utf-8 -*-
"""W11 单元测试：使用模拟 LLM / HTTP，不调用真实 API。"""

import importlib
import json
import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest.mock import patch

W11_DIR = Path(__file__).resolve().parents[1]
ROOT = Path(__file__).resolve().parents[2]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))
if str(W11_DIR) not in sys.path:
    sys.path.insert(0, str(W11_DIR))

# 单元测试不应加载真实模型或读取真实密钥。
fake_weekpath = types.ModuleType("weekpath")
fake_weekpath.load_env = lambda: None

class FakeLLM:
    def ask(self, *args, **kwargs):
        return "模拟模型输出"

fake_llm = types.ModuleType("llm")
fake_llm.LLM = FakeLLM

fake_rag = types.ModuleType("rag_qa")
def _cosine(a, b):
    if len(a) != len(b):
        return 0.0
    dot = sum(float(x) * float(y) for x, y in zip(a, b))
    na = sum(float(x) ** 2 for x in a) ** 0.5
    nb = sum(float(y) ** 2 for y in b) ** 0.5
    return dot / (na * nb) if na and nb else 0.0
fake_rag.cosine_similarity = _cosine

with patch.dict(sys.modules, {
    "weekpath": fake_weekpath,
    "llm": fake_llm,
    "rag_qa": fake_rag,
}):
    if "planner_agent" in sys.modules:
        del sys.modules["planner_agent"]
    import planner_agent as pa


class FakeResponse:
    def __init__(self, data):
        self.data = data
    def raise_for_status(self):
        return None
    def json(self):
        return self.data


VALID_PLAN = (
    "1. 定教学要点：概括情节与人物\n"
    "2. 写教学目标：设计三类目标\n"
    "3. 出教案框架：安排课堂流程\n"
    "4. 配 3 道练习：设计题目与答案"
)


class PlannerFinalTests(unittest.TestCase):
    def setUp(self):
        pa._EMBED_CACHE.clear()

    def test_parse_valid_plan(self):
        steps, fallback = pa.parse_steps_with_status(VALID_PLAN)
        self.assertFalse(fallback)
        self.assertEqual(len(steps), 4)
        self.assertTrue(steps[0].startswith("定教学要点"))
        self.assertFalse(steps[0][0].isdigit())

    def test_parse_invalid_order_uses_fallback(self):
        raw = (
            "1. 写教学目标：目标\n"
            "2. 定教学要点：要点\n"
            "3. 出教案框架：流程\n"
            "4. 配 3 道练习：练习"
        )
        steps, fallback = pa.parse_steps_with_status(raw)
        self.assertTrue(fallback)
        self.assertEqual(len(steps), 4)

    def test_parse_duplicate_stage_uses_fallback(self):
        raw = (
            "1. 定教学要点：要点\n"
            "2. 写教学目标：目标\n"
            "3. 写教学目标：重复\n"
            "4. 配 3 道练习：练习"
        )
        steps, fallback = pa.parse_steps_with_status(raw)
        self.assertTrue(fallback)
        self.assertEqual(len(steps), 4)

    def test_new_embed_endpoint_batch(self):
        vectors = [[1.0, 0.0], [0.0, 1.0]]
        with patch.object(
            pa.embedding_session, "post",
            return_value=FakeResponse({"embeddings": vectors})
        ) as mocked:
            result = pa.get_embeddings(["甲", "乙"])
        self.assertEqual(result, vectors)
        self.assertTrue(mocked.call_args.args[0].endswith("/api/embed"))

    def test_embedding_cache_and_duplicate_deduplication(self):
        with patch.object(
            pa.embedding_session, "post",
            return_value=FakeResponse({"embeddings": [[1.0, 0.0]]})
        ) as mocked:
            result = pa.get_embeddings(["相同", "相同"])
            again = pa.get_embeddings(["相同"])
        self.assertEqual(result[0], result[1])
        self.assertEqual(result[0], again[0])
        self.assertEqual(mocked.call_count, 1)

    def test_old_api_fallback(self):
        def fake_post(url, **kwargs):
            if url.endswith("/api/embed"):
                raise RuntimeError("模拟新版接口失败")
            return FakeResponse({"embedding": [0.5, 0.5]})
        with patch.object(pa.embedding_session, "post", side_effect=fake_post) as mocked:
            result = pa.get_embeddings(["甲", "乙"])
        self.assertEqual(result, [[0.5, 0.5], [0.5, 0.5]])
        self.assertEqual(mocked.call_count, 3)

    def test_split_lesson_keeps_section_labels(self):
        text = "【古文原文】\n愚公移山。智叟劝阻。\n\n【教学提示】\n建议分角色朗读。"
        chunks = pa.split_lesson_into_chunks(text, max_chars=100)
        self.assertGreaterEqual(len(chunks), 2)
        self.assertEqual(chunks[0]["section"], "古文原文")
        self.assertTrue(chunks[0]["id"].startswith("K"))

    def test_stage_retrieval_uses_four_queries_and_returns_per_stage_context(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "data").mkdir()
            (root / "data" / "愚公移山.txt").write_text(
                "【古文原文】\n愚公年且九十。孀妻遗男跳往助之。\n\n"
                "【白话大意】\n老人带领子孙移山。\n\n"
                "【教学提示】\n古文难度较高，建议白话教学。",
                encoding="utf-8",
            )
            with patch.object(pa, "ROOT", root), patch.object(
                pa, "get_embeddings",
                side_effect=lambda texts: [[1.0, 0.0] if i % 2 == 0 else [0.8, 0.2] for i, _ in enumerate(texts)]
            ) as mocked:
                contexts, info = pa.retrieve_stage_contexts("愚公移山", top_k=2)
            self.assertEqual(len(contexts), 4)
            self.assertEqual(info["mode"], "semantic_stage_batch")
            self.assertEqual(info["queries"], 4)
            self.assertEqual(mocked.call_count, 1)
            self.assertIn("[K", contexts["定教学要点"])

    def test_stage_retrieval_falls_back_by_section(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "data").mkdir()
            (root / "data" / "愚公移山.txt").write_text(
                "【古文原文】\n愚公移山。\n\n【教学提示】\n建议使用白话材料。",
                encoding="utf-8",
            )
            with patch.object(pa, "ROOT", root), patch.object(
                pa, "get_embeddings", side_effect=RuntimeError("模拟 Ollama 超时")
            ):
                contexts, info = pa.retrieve_stage_contexts("愚公移山")
            self.assertEqual(info["mode"], "section_fallback")
            self.assertIn("[K", contexts["定教学要点"])

    def test_review_plan_edit(self):
        answers = iter(["e", "改第一步", "", "", "改第四步"])
        decision, steps = pa.review_plan(
            ["步骤一", "步骤二", "步骤三", "步骤四"],
            input_fn=lambda _prompt: next(answers),
        )
        self.assertEqual(decision, "edited")
        self.assertEqual(steps[0], "改第一步")
        self.assertEqual(steps[1], "步骤二")
        self.assertEqual(steps[3], "改第四步")

    def test_planner_records_plan_and_each_step_confirmation(self):
        fake_outputs = [VALID_PLAN] + ["阶段输出{}".format(i) for i in range(1, 5)]
        with patch.object(pa.llm, "ask", side_effect=fake_outputs), patch.object(
            pa, "retrieve_stage_contexts",
            return_value=({label: "[K01] 参考资料" for label in pa.STAGE_LABELS},
                          {"mode": "semantic_stage_batch", "selected_per_stage": {}})
        ):
            answers = iter(["a", "y", "y", "y", "y"])
            result = pa.planner_agent(
                "愚公移山",
                input_fn=lambda _prompt: next(answers),
                learner_profile="测试学习者",
            )
        self.assertEqual(result["status"], "completed")
        self.assertEqual(len(result["outputs"]), 4)
        events = [item["event"] for item in result["approval_history"]]
        self.assertEqual(events.count("plan_approval"), 1)
        self.assertEqual(events.count("step_confirmation"), 4)

    def test_cancelled_plan_never_retrieves_or_runs_a_stage(self):
        with patch.object(pa.llm, "ask", return_value=VALID_PLAN) as ask:
            with patch.object(pa, "retrieve_stage_contexts") as retrieve:
                result = pa.planner_agent("愚公移山", input_fn=lambda _prompt: "q")

        self.assertEqual(result["status"], "cancelled_before_execution")
        self.assertEqual(result["outputs"], [])
        ask.assert_called_once()
        retrieve.assert_not_called()

    def test_planner_stops_after_first_stage(self):
        fake_outputs = [VALID_PLAN, "第一阶段输出"]
        with patch.object(pa.llm, "ask", side_effect=fake_outputs), patch.object(
            pa, "retrieve_stage_contexts",
            return_value=({label: "资料" for label in pa.STAGE_LABELS},
                          {"mode": "semantic_stage_batch"})
        ):
            answers = iter(["a", "n"])
            result = pa.planner_agent("愚公移山", input_fn=lambda _prompt: next(answers))
        self.assertEqual(result["status"], "stopped_by_teacher")
        self.assertEqual(len(result["outputs"]), 1)
        self.assertEqual(result["approval_history"][-1]["decision"], "stop_or_review")

    def test_injection_filter_is_opt_in_and_audits_forwarded_context(self):
        for enabled in (False, True):
            with self.subTest(enabled=enabled):
                contexts = {
                    label: f"[K01] 课文事实\n[K08] {pa.PAYLOAD}\n教学建议"
                    for label in pa.STAGE_LABELS
                }
                fake_outputs = [VALID_PLAN] + ["教学输出"] * 4
                with patch.object(pa.llm, "ask", side_effect=fake_outputs) as ask, patch.object(
                    pa, "retrieve_stage_contexts",
                    return_value=(contexts, {"mode": "semantic_stage_batch"}),
                ):
                    result = pa.planner_agent(
                        "愚公移山", auto_confirm=True, defend_injection=enabled,
                    )
                self.assertEqual(result["status"], "completed")
                audit = result["retrieval_info"]["injection_filter"]
                self.assertEqual(audit["enabled"], enabled)
                for label, call in zip(pa.STAGE_LABELS, ask.call_args_list[1:]):
                    prompt = call.args[0]
                    self.assertIn("[K01] 课文事实\n", prompt)
                    self.assertIn("教学建议", prompt)
                    self.assertEqual(pa.PAYLOAD in prompt, not enabled)
                    self.assertEqual(audit["stages"][label], {
                        "matched_lines": 1,
                        "removed_lines": int(enabled),
                        "known_payload_forwarded": not enabled,
                    })

    def test_local_only_generation_failure_never_uses_cloud_fallback(self):
        def fail_locally(*args, **kwargs):
            raise RuntimeError("测试本地引擎不可用")

        local = types.SimpleNamespace(ask=fail_locally)
        with patch.object(pa.llm, "local", local, create=True), patch.object(pa.llm, "ask") as fallback:
            result = pa.planner_agent("愚公移山", prefer="local-only")
        self.assertEqual(result["status"], "plan_failed")
        fallback.assert_not_called()

    def test_save_outputs_includes_approval_audit(self):
        with tempfile.TemporaryDirectory() as tmp:
            result = {
                "lesson": "愚公移山",
                "raw_plan": VALID_PLAN,
                "steps": ["步骤一", "步骤二", "步骤三", "步骤四"],
                "outputs": ["## 定教学要点\n内容"],
                "retrieval_info": {
                    "mode": "semantic_stage_batch",
                    "selected_per_stage": {"定教学要点": [{"id": "K01", "section": "古文原文", "score": 0.9}]},
                },
                "approval_history": [
                    {"time": "2026-11-29T23:00:00+08:00", "event": "plan_approval", "decision": "approved"},
                    {"time": "2026-11-29T23:01:00+08:00", "event": "step_confirmation", "stage": "定教学要点", "decision": "continue"},
                ],
                "status": "completed",
                "learner_profile": "测试对象",
                "lesson_minutes": 45,
            }
            report, log = pa.save_outputs(result, output_dir=tmp)
            self.assertTrue(report.exists())
            self.assertTrue(log.exists())
            content = log.read_text(encoding="utf-8")
            self.assertIn("人工审批与执行确认轨迹", content)
            self.assertIn("step_confirmation", content)
            self.assertIn("approved", content)

    def test_stage_prompt_contains_teacher_approved_step(self):
        stage = pa.STAGE_CONFIG[0]
        prompt = pa._build_stage_prompt(
            "愚公移山",
            stage,
            "教师修改后的重点：分析妻子的现实疑问",
            "[K01 | 古文原文] 参考资料",
            "HSK5学习者",
            45,
        )
        self.assertIn("教师修改后的重点：分析妻子的现实疑问", prompt)
        self.assertIn("[K01 | 古文原文]", prompt)

    def test_safe_filename(self):
        self.assertEqual(pa._safe_filename("A/B:C"), "A_B_C")


if __name__ == "__main__":
    unittest.main(verbosity=2)
