"""Compare the calls stored on an ActionStep with Gradio's tool cards."""

from smolagents.gradio_ui import pull_messages_from_step
from smolagents.memory import ActionStep, ToolCall
from smolagents.monitoring import Timing


def main():
    vocab = ToolCall("lookup_word", {"word": "river"}, "a")
    text = ToolCall("lookup_text", {"text_id": "lesson-1"}, "b")
    mismatches = 0
    for calls in ([vocab], [vocab, text], [text, vocab]):
        step = ActionStep(step_number=1, timing=Timing(0.0, 1.0), tool_calls=calls)
        expected = [(call.name, str(call.arguments)) for call in calls]
        actual = []
        for message in pull_messages_from_step(step):
            title = (message.metadata or {}).get("title") or ""
            if "Used tool " in title:
                actual.append((title.split("Used tool ", 1)[1], message.content))
        print("ActionStep:", expected)
        print("Tool cards:", actual)
        print("Match:", actual == expected)
        mismatches += actual != expected
    return int(mismatches > 0)


if __name__ == "__main__":
    raise SystemExit(main())
