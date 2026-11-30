# M1 会话协议

> 学生提交定稿，待教师验收。

## 一、事件类型与字段

M1 用于规范客户端与服务端之间的会话事件，使不同设备能够按统一格式交换信息。

每条事件采用统一结构：

```json
{
  "session_id": "session_001",
  "seq": 1,
  "ts": "2026-11-30T10:00:00+08:00",
  "type": "user_input",
  "payload": {
    "text": "请为《愚公移山》设计四步备课计划"
  }
}
```

字段：

- `session_id`：会话唯一标识。
- `seq`：会话内单调递增的事件序号。
- `ts`：事件产生时间，建议使用带时区的 ISO 8601。
- `type`：事件类型。
- `payload`：事件具体内容。

建议事件类型：

| 事件类型 | 含义 |
|---|---|
| `user_input` | 用户输入 |
| `plan_created` | 智能体生成计划 |
| `plan_approved` | 用户批准计划 |
| `plan_rejected` | 用户拒绝计划 |
| `step_started` | 开始执行某一步 |
| `tool_call` | 请求调用工具 |
| `tool_result` | 工具返回结果 |
| `step_completed` | 某一步执行完成 |
| `confirmation_requested` | 请求人工确认 |
| `confirmation_received` | 收到人工确认 |
| `assistant_message` | 助手输出 |
| `interrupt` | 用户打断 |
| `error` | 错误事件 |
| `session_snapshot` | 会话状态快照 |

## 二、状态机设计（含计划审阅与打断回退）

推荐状态流转：

`idle → listening → thinking → planning → plan_review → (executing → waiting_confirmation) → speaking → idle`

有后续步骤时，重复括号内的执行与确认。

状态说明：

1. `idle`：空闲，等待用户输入。
2. `listening`：接收用户输入。
3. `thinking`：分析任务与所需资料。
4. `planning`：生成有序任务计划。
5. `plan_review`：等待用户审阅、修改、批准或拒绝计划。
6. `executing`：执行当前步骤或调用获准工具。
7. `waiting_confirmation`：每个步骤完成后等待人工确认。批准后，有后续步骤时回到 `executing`，最后一步获批后进入 `speaking`。
8. `speaking`：整理并输出结果。

**拒绝与停止：** 用户在 `plan_review` 拒绝时，计划不进入执行；用户在 `waiting_confirmation` 选择停止时，保留已完成结果并结束后续步骤。

**打断回退：** 用户在 `thinking`、`planning`、`plan_review`、`executing`、`waiting_confirmation` 或 `speaking` 阶段发出 `interrupt`，服务端应停止当前未完成工作，取消尚未提交的输出，并回到 `listening`。已确认的历史事件保留。

## 三、服务端权威与幂等机制

- 服务端是会话状态和事件序号的唯一权威来源。
- `seq` 在同一 `session_id` 内单调递增；客户端不得自行改写已确认的服务端状态。
- 服务端以 `(session_id, seq)` 识别重复事件。重复收到已处理事件时，应返回此前处理结果，不应重复执行工具副作用。
- 对新的有效事件按序处理；发现序号缺口时，要求客户端同步或由服务端补发缺失事件。
- 对可能产生外部副作用的工具调用，应记录调用状态与结果，避免网络重试导致重复执行。

## 四、断线与重连语义

断线后客户端保留：

- 原有 `session_id`；
- 最后已确认接收的序号 `last_ack_seq`。

重连时客户端提交 `session_id` 与 `last_ack_seq`：

1. 服务端验证会话身份与有效期。
2. 若历史事件仍可用，按序补发所有 `seq > last_ack_seq` 的事件。
3. 若历史事件已过期或无法完整补发，服务端发送 `session_snapshot`，包含当前状态与最后有效序号。
4. 客户端忽略已确认的重复序号，并从服务端给出的下一有效序号继续。

## 五、学生提交自查

- [x] 事件字段统一，事件类型能覆盖用户输入、计划、步骤、确认、工具与错误。
- [x] 状态机包含计划审阅和逐步确认，且说明打断回退。
- [x] 服务端权威明确，`seq` 去重能避免重复工具副作用。
- [x] 重连使用 `last_ack_seq`，说明事件补发与状态快照。
