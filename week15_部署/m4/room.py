"""《山水之间》同步课堂。服务端保管唯一课堂状态，匿名答题席不等于自然人。"""
from collections import deque
from datetime import datetime, timezone
import re
import secrets
from threading import RLock


QUESTIONS = (
    dict(label="听诗辨字", line="轻舟已过万□山", prompt="听一遍诗句，选出空格里的字。",
         options=["虫", "重"], audio=True, correct=1,
         why="两个字都读 chóng。诗人乘船穿过一层又一层的山，“重”在这里表示层叠。",
         ask="如果只听声音，两种写法能分出来吗？请用船上看到的景象解释。"),
    dict(label="换境辨音", line="这箱书真重！", prompt="帮朋友搬书时，句末的“重”怎么读？",
         options=["zhòng", "chóng"], audio=False, correct=0,
         why="这次说的是分量大，读 zhòng。“万重山”写的是层层相叠，读 chóng。",
         ask="换成“重读一遍这首诗”，你会怎么读？这次的“重”是什么意思？"),
    dict(label="看景选字", line="这里山□水秀。", prompt="小溪清得能看见水底的石子。选出成语里缺的字。",
         options=["青", "清"], audio=False, correct=1,
         why="“山清水秀”形容风景优美。这里用带三点水的“清”。“青山绿水”里才用“青”。",
         ask="用“山清水秀”介绍一处景物。让同桌说出你描写的一个细节。"),
)

MAX_SEATS = 120
HISTORY = 96
SEAT = re.compile(r"[0-9a-f]{32}")


class Refused(Exception):
    def __init__(self, status, text):
        super().__init__(text)
        self.status = status


class Room:
    def __init__(self):
        self.lock = RLock()
        self._new()

    def _new(self):
        previous = getattr(self, "code", None)
        self.code = previous
        while self.code == previous:
            self.code = f"{secrets.randbelow(900000)+100000}"
        self.session_id = secrets.token_hex(12)
        self.phase = "waiting"
        self.index = 0
        self.seq = 0
        self.events = deque(maxlen=HISTORY)
        self.members = set()
        self.votes = [{} for _ in QUESTIONS]
        self.totals = [0 for _ in QUESTIONS]
        self._record("room_ready")

    def _record(self, kind):
        # 回放只记动作和题号，不含个人标识、选项、票数或尚未公布的答案。
        self.seq += 1
        self.events.append(dict(session_id=self.session_id, seq=self.seq,
                                ts=datetime.now(timezone.utc).isoformat(timespec="milliseconds"),
                                type=kind, payload={"question": self.index, "phase": self.phase}))

    def _teach(self, action, msg):
        if action == "poll":
            return
        if (msg.get("session_id") != self.session_id or msg.get("phase") != self.phase
                or type(msg.get("index")) is not int or msg["index"] != self.index):
            raise Refused(409, "课堂已变化，请按最新进度操作。")
        if action == "restart" and self.phase == "ended":
            self._new()
            return
        if action == "publish" and self.phase in ("waiting", "revealed"):
            if self.phase == "revealed":
                if self.index+1 == len(QUESTIONS):
                    raise Refused(409, "已经是最后一题。")
                self.index += 1
            self.phase = "open"
            self._record("question_opened")
        elif action == "lock" and self.phase == "open":
            self.totals[self.index] = len(self.members)
            self.phase = "locked"
            self._record("question_locked")
        elif action == "reveal" and self.phase == "locked":
            self.phase = "revealed"
            self._record("answer_revealed")
        elif action == "end" and self.phase != "ended":
            if self.phase == "open":
                self.totals[self.index] = len(self.members)
            self.closed_at = self.phase
            self.phase = "ended"
            self._record("lesson_ended")
        else:
            raise Refused(409, "请按发题、收题、公布答案的顺序操作。")

    def _student(self, action, msg):
        seat = msg.get("seat")
        if not isinstance(seat, str) or not SEAT.fullmatch(seat):
            raise Refused(400, "请重新打开学生入口。")
        if msg.get("code") != self.code or msg.get("session_id") not in (None, self.session_id):
            raise Refused(410, "课堂码无效或已更换，请重新加入。")
        if action not in ("poll", "vote"):
            raise Refused(403, "学生端只能加入和作答。")
        if seat not in self.members:
            if self.phase == "ended":
                raise Refused(410, "本课已结束，请向老师获取新课堂码。")
            if action != "poll":
                raise Refused(409, "请先加入课堂。")
            if len(self.members) >= MAX_SEATS:
                raise Refused(409, "本次演示的答题席已满。")
            self.members.add(seat)
            self._record("seat_joined")
        if action == "vote":
            if (msg.get("session_id") != self.session_id or self.phase != "open"
                    or type(msg.get("index")) is not int or msg["index"] != self.index):
                raise Refused(409, "这道题已收题或切换，未计入本次提交。")
            choice = msg.get("choice")
            if type(choice) is not int or choice not in (0, 1):
                raise Refused(400, "请从这道题的选项中选择。")
            votes = self.votes[self.index]
            old, version = votes.get(seat, (None, 0))
            if choice == old:  # 同一份提交重试，直接回传先前确认的选择和版本。
                return seat
            if type(msg.get("version")) is not int or msg["version"] != version:
                raise Refused(409, "已收到更新的选择，请核对后再试。")
            votes[seat] = (choice, version+1)
            self._record("answer_saved")
        return seat

    def _counts(self, index):
        votes = self.votes[index]
        count = len(votes)
        second = sum(choice for choice, _ in votes.values())
        return [count-second, second]

    def _summary(self, teacher, seat):
        rows = []
        # 提前结束时，不披露未公布的题目答案。
        through = self.index + int(self.closed_at == "revealed")
        for i, q in enumerate(QUESTIONS[:through]):
            row = {"label": q["label"], "line": q["line"], "options": q["options"],
                   "correct": q["correct"], "why": q["why"], "counts": self._counts(i)}
            if teacher:
                row["seats"] = self.totals[i]
            else:
                row["mine"] = self.votes[i].get(seat, (None, 0))[0]
            rows.append(row)
        return rows

    def _view(self, teacher, seat, msg):
        view = dict(session_id=self.session_id, seq=self.seq, code=self.code,
                    phase=self.phase, index=self.index, size=len(QUESTIONS))
        if teacher:
            view["seats"] = len(self.members)
        if self.phase == "ended":
            view["summary"] = self._summary(teacher, seat)
        elif self.phase != "waiting" or teacher:
            q = QUESTIONS[self.index]
            view["question"] = {k: q[k] for k in ("label", "line", "prompt", "options", "audio")}
            if teacher or self.phase == "revealed":
                view["counts"] = self._counts(self.index)
            if self.phase == "revealed":
                view["solution"] = {k: q[k] for k in ("correct", "why", "ask")}
            if teacher and self.phase in ("locked", "revealed"):
                view["at_lock"] = self.totals[self.index]
            if not teacher:
                view["mine"], view["version"] = self.votes[self.index].get(seat, (None, 0))
        # 允许客户端丢失本地状态后重建。每次都返回按角色裁剪过的当前视图。
        ack = msg.get("last_ack_seq")
        if (msg.get("session_id") != self.session_id or type(ack) is not int
                or ack < self.events[0]["seq"]-1 or ack > self.seq):
            return {"events": [dict(session_id=self.session_id, seq=self.seq, ts=self.events[-1]["ts"],
                                    type="session_snapshot", payload=view)], "view": view}
        return {"events": [ev for ev in self.events if ev["seq"] > ack], "view": view}

    def handle(self, teacher, msg):
        if not isinstance(msg, dict) or not isinstance(msg.get("action"), str):
            raise Refused(400, "无法识别本次操作。")
        with self.lock:
            if teacher:
                self._teach(msg["action"], msg)
                seat = None
            else:
                seat = self._student(msg["action"], msg)
            return self._view(teacher, seat, msg)
