# BUG: Gradio shows only the first tool card when a step runs two tools

## Problem

When a `ToolCallingAgent` runs two lookups in one step, the Gradio transcript shows a “Used tool” card with the name and arguments of the first lookup only. Both tools can finish and both results appear in the execution log. A reader reviewing that step cannot inspect the second call’s arguments on a tool card.

This surfaced while comparing agent memory with the Gradio messages for an offline course example. The example uses fixed model replies and real local tools.

## Steps to reproduce

In a Python 3.10 environment, run `python -m pip install "smolagents[gradio]==1.26.0" "gradio==6.33.0"`. Run the following script. It exercises the same formatter used by the chat interface.

```python
from smolagents.gradio_ui import pull_messages_from_step
from smolagents.memory import ActionStep, ToolCall
from smolagents.monitoring import Timing

calls = [
    ToolCall("lookup_word", {"word": "river"}, "a"),
    ToolCall("lookup_text", {"text_id": "lesson-1"}, "b"),
]
step = ActionStep(step_number=1, timing=Timing(0.0, 1.0), tool_calls=calls)

print("Recorded:", [call.name for call in step.tool_calls])
for message in pull_messages_from_step(step):
    title = (message.metadata or {}).get("title") or ""
    if "Used tool " in title:
        print("Card:", title.split("Used tool ", 1)[1], message.content)
```

## Actual behavior

```text
Recorded: ['lookup_word', 'lookup_text']
Card: lookup_word {'word': 'river'}
```

Reversing the two entries produces only the `lookup_text` card. A single-entry step shows its card correctly. In a separate run through `stream_to_gradio`, both local tools returned distinct values on step 1. The stream contained the first lookup’s card, the combined execution log, and the next step’s `final_answer` card. The formatter returned normally.

## Expected behavior

For each entry in `ActionStep.tool_calls`, emit a tool card with that entry’s name and arguments, in the order stored on the step. The step can keep its combined execution log.

## Environment

Reproduced on Windows x64 (build 26200), Python 3.10.11, Gradio 6.33.0 and gradio-client 2.7.2, with both the PyPI release `smolagents==1.26.0` and `main` at `9c2cdc725b9c78e2d7778d5b513cb44a70b33154` (`1.27.0.dev0`).

## Relevant code

The agent saves every call on the step. The formatter selects `step_log.tool_calls[0]` and emits one card. The existing tool-card test constructs a step with a single call. A two-call case with distinct arguments would catch this. [Agent memory](https://github.com/huggingface/smolagents/blob/9c2cdc725b9c78e2d7778d5b513cb44a70b33154/src/smolagents/agents.py#L1426-L1443) · [Gradio formatter](https://github.com/huggingface/smolagents/blob/9c2cdc725b9c78e2d7778d5b513cb44a70b33154/src/smolagents/gradio_ui.py#L103-L140) · [Existing test](https://github.com/huggingface/smolagents/blob/9c2cdc725b9c78e2d7778d5b513cb44a70b33154/tests/test_gradio_ui.py#L236-L248)

I found #3389 while checking existing reports. It concerns streamed model text. The missing tool card also occurs with model-output streaming disabled, directly from a completed step. [Related issue](https://github.com/huggingface/smolagents/issues/3389)
