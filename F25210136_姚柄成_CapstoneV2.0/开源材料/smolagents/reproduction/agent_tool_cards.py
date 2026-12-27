"""Compare two locally executed calls with their cards from stream_to_gradio."""

import json
import os
from importlib.metadata import version

os.environ["GRADIO_ANALYTICS_ENABLED"] = "False"
os.environ["HF_HUB_OFFLINE"] = "1"

from smolagents import ToolCallingAgent, tool
from smolagents.gradio_ui import pull_messages_from_step, stream_to_gradio
from smolagents.memory import ActionStep
from smolagents.models import (
    ChatMessage,
    ChatMessageToolCall,
    ChatMessageToolCallFunction,
    MessageRole,
    Model,
)
from smolagents.monitoring import LogLevel


@tool
def lookup_alpha(key: str) -> str:
    """Return a deterministic result for the first lookup.

    Args:
        key: The independent lookup key.
    """
    return f"alpha result for {key}"


@tool
def lookup_beta(key: str) -> str:
    """Return a deterministic result for the second lookup.

    Args:
        key: The independent lookup key.
    """
    return f"beta result for {key}"


def model_tool_call(name, arguments, call_id):
    return ChatMessageToolCall(
        function=ChatMessageToolCallFunction(name=name, arguments=arguments),
        id=call_id,
        type="function",
    )


class FixedReplyModel(Model):
    def __init__(self):
        super().__init__(model_id="offline-fixture")
        self.calls = 0
        self.replies = iter([
            ChatMessage(
                role=MessageRole.ASSISTANT,
                content="I will run two lookups.",
                tool_calls=[
                    model_tool_call("lookup_alpha", {"key": "A"}, "lookup_1"),
                    model_tool_call("lookup_beta", {"key": "B"}, "lookup_2"),
                ],
            ),
            ChatMessage(
                role=MessageRole.ASSISTANT,
                content="Both lookups have returned.",
                tool_calls=[model_tool_call(
                    "final_answer", {"answer": "Two lookups complete."}, "final_1",
                )],
            ),
        ])

    def generate(self, messages, **kwargs):
        self.calls += 1
        return next(self.replies)


def tool_cards(messages):
    cards = []
    for message in messages:
        title = (getattr(message, "metadata", None) or {}).get("title") or ""
        if "Used tool " in title:
            cards.append({
                "name": title.split("Used tool ", 1)[1],
                "content": message.content,
            })
    return cards


def main():
    model = FixedReplyModel()
    agent = ToolCallingAgent(
        tools=[lookup_alpha, lookup_beta], model=model,
        max_tool_threads=2, max_steps=2, stream_outputs=False,
        verbosity_level=LogLevel.OFF,
    )
    streamed = list(stream_to_gradio(agent, "Run both lookups and finish.", reset_agent_memory=True))
    action_steps = [step for step in agent.memory.steps if isinstance(step, ActionStep)]
    assert len(action_steps) == 2 and model.calls == 2, "Expected exactly two action steps"
    assert all(step.error is None for step in action_steps), "An agent step failed"
    assert action_steps[1].is_final_answer, "The run did not finish with the final-answer tool"

    first_step = action_steps[0]
    executed = [
        {"name": call.name, "arguments": call.arguments, "id": call.id}
        for call in first_step.tool_calls
    ]
    expected_names = ["lookup_alpha", "lookup_beta"]
    assert [call["name"] for call in executed] == expected_names
    assert first_step.observations.splitlines() == ["alpha result for A", "beta result for B"]

    execution_logs = [
        message.content
        for message in streamed
        if "Execution Logs" in ((getattr(message, "metadata", None) or {}).get("title") or "")
    ]
    combined_log = next(log for log in execution_logs if "alpha result for A" in log)
    assert "beta result for B" in combined_log, "Second tool output missing from the execution log"

    first_step_cards = tool_cards(pull_messages_from_step(first_step))
    all_stream_cards = tool_cards(streamed)
    stream_lookup_cards = [card for card in all_stream_cards if card["name"] != "final_answer"]
    assert first_step_cards == stream_lookup_cards, "Direct formatter and full Gradio stream differ"

    rendered_names = [card["name"] for card in first_step_cards]
    if rendered_names == ["lookup_alpha"]:
        result = "BUG_REPRODUCED"
    elif rendered_names == expected_names:
        result = "BOTH_LOOKUP_CARDS_PRESENT"
    else:
        raise AssertionError(f"Unexpected lookup cards: {rendered_names}")

    print(json.dumps({
        "smolagents_version": version("smolagents"),
        "gradio_version": version("gradio"),
        "fixed_model_reply_count": model.calls,
        "step_1_executed_calls": executed,
        "step_1_observations": first_step.observations.splitlines(),
        "gradio_combined_execution_log": combined_log,
        "step_1_direct_tool_cards": first_step_cards,
        "full_gradio_stream_tool_cards": all_stream_cards,
        "result": result,
    }, indent=2))


if __name__ == "__main__":
    main()
