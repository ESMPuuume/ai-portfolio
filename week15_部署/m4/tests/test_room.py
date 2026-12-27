"""仅使用本地内存和软件回环，不接触正在使用的课堂。"""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from http.client import HTTPConnection
import json
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from room import Room, Refused, HISTORY, MAX_SEATS
from server import Hub, LocalHTTP


class Lesson(unittest.TestCase):
    def setUp(self):
        self.r = Room()

    def teacher(self, action="poll", **edit):
        msg = dict(action=action, index=self.r.index, phase=self.r.phase, session_id=self.r.session_id)
        msg.update(edit)
        return self.r.handle(True, msg)["view"]

    def vote(self, n, choice, version=0, **edit):
        return self.seat(n, "vote", choice=choice, version=version, **edit)["view"]

    def seat(self, n=1, action="poll", **edit):
        msg = dict(action=action, seat=f"{n:032x}", code=self.r.code,
                   session_id=self.r.session_id, index=self.r.index, last_ack_seq=0)
        msg.update(edit)
        return self.r.handle(False, msg)

    def test_teacher_directs_and_answer_stays_private(self):
        wait = self.seat()["view"]
        self.assertNotIn("question", wait)
        for action in ("publish", "end", "lock", "reveal", "restart"):
            with self.assertRaises(Refused):
                self.seat(1, action)
        self.teacher("publish")
        self.vote(1, 1)
        for state in ("open", "locked"):
            if state == "locked":
                self.teacher("lock")
            other = self.seat(2)
            self.assertIsNone(other["view"]["mine"])
            for key in ('"correct"', '"why"', '"counts"', '"seats"', '"solution"', '"seat"'):
                self.assertNotIn(key, json.dumps(other))
        self.teacher("reveal")
        self.assertEqual(self.seat(2)["view"]["counts"], [0, 1])

    def test_retry_and_revision(self):
        self.seat()
        self.teacher("publish")
        first = self.vote(1, 0)
        again = self.vote(1, 0)
        self.assertEqual(first, again)
        self.assertEqual(self.vote(1, 1, 1)["version"], 2)
        with self.assertRaises(Refused):
            self.vote(1, 0, 0)
        self.assertEqual(self.teacher()["counts"], [0, 1])

    def test_duplicate_controls_do_not_skip_steps(self):
        self.teacher("publish")
        with self.assertRaises(Refused):
            self.teacher("publish", phase="waiting")
        with self.assertRaises(Refused):
            self.teacher("reveal")
        self.assertEqual(self.r.phase, "open")
        self.teacher("lock")
        self.teacher("reveal")
        self.teacher("publish")
        with self.assertRaises(Refused):
            self.teacher("lock", index=0)
        self.assertEqual((self.r.phase, self.r.index), ("open", 1))

    def test_late_answer_and_old_question(self):
        self.seat()
        self.teacher("publish")
        self.teacher("lock")
        with self.assertRaises(Refused):
            self.vote(1, 0)
        self.teacher("reveal")
        self.teacher("publish")
        with self.assertRaises(Refused):
            self.vote(1, 0, index=0)
        self.assertEqual(self.teacher()["counts"], [0, 0])

    def test_late_arrival_does_not_change_denominator(self):
        self.seat(1)
        self.seat(2)
        self.teacher("publish")
        self.vote(1, 0)
        self.teacher("lock")
        self.seat(3)
        s = self.teacher("reveal")
        self.assertEqual((s["at_lock"], s["seats"]), (2, 3))
        s = self.teacher("end")
        self.assertEqual(s["summary"][0]["seats"], 2)
        self.assertIsNone(self.seat(3)["view"]["summary"][0]["mine"])

    def test_event_order_no_personal_payload_and_ack(self):
        start = self.seat()["view"]["seq"]
        self.teacher("publish")
        self.vote(1, 0)
        self.teacher("lock")
        events = self.seat(last_ack_seq=start)["events"]
        self.assertEqual([e["seq"] for e in events], list(range(start+1, self.r.seq+1)))
        for event in events:
            self.assertEqual(set(event), {"session_id", "seq", "ts", "type", "payload"})
            self.assertIsNotNone(datetime.fromisoformat(event["ts"]).tzinfo)
            self.assertEqual(set(event["payload"]), {"question", "phase"})
        self.assertFalse(self.seat(last_ack_seq=self.r.seq)["events"])

    def test_expired_and_future_ack_return_scoped_snapshot(self):
        self.seat()
        self.teacher("publish")
        for v in range(HISTORY+4):
            self.vote(1, v % 2, v)
        for ack in (1, self.r.seq+20, None):
            packet = self.seat(last_ack_seq=ack)
            self.assertEqual(len(packet["events"]), 1)
            event = packet["events"][0]
            self.assertEqual(event["type"], "session_snapshot")
            self.assertEqual(event["payload"], packet["view"])
            self.assertNotIn("solution", event["payload"])
            self.assertNotIn("counts", event["payload"])

    def test_session_reset_invalidates_old_code_and_identity(self):
        code, session = self.r.code, self.r.session_id
        self.seat()
        self.teacher("publish")
        self.vote(1, 1)
        self.assertEqual(self.teacher("end")["summary"], [])
        current = self.teacher("restart")
        self.assertEqual((current["phase"], current["seats"]), ("waiting", 0))
        self.assertNotEqual(code, self.r.code)
        for old in ({"code": code}, {"session_id": session}):
            with self.assertRaises(Refused):
                self.seat(**old)

    def test_concurrent_votes_are_counted_once(self):
        self.teacher("publish")

        def join_and_vote(n):
            self.seat(n)
            self.vote(n, n % 2)
            self.vote(n, n % 2)

        with ThreadPoolExecutor(max_workers=12) as pool:
            list(pool.map(join_and_vote, range(48)))
        s = self.teacher("lock")
        self.assertEqual((s["seats"], s["counts"]), (48, [24, 24]))
        self.assertEqual(s["seq"], 1+1+48*2+1)

    def test_invalid_input_and_size_limit(self):
        self.seat()
        self.teacher("publish")
        for choice in (False, 3, "0", None):
            with self.assertRaises(Refused):
                self.vote(1, choice)
        with self.assertRaises(Refused):
            self.seat(seat="姓名")
        for n in range(2, MAX_SEATS+1):
            self.seat(n)
        with self.assertRaises(Refused):
            self.seat(MAX_SEATS+1)
        self.assertEqual(self.teacher()["seats"], MAX_SEATS)

    def test_three_round_report_and_per_student_choice(self):
        self.seat(1)
        self.seat(2)
        for choice in (0, 0, 1):
            self.teacher("publish")
            self.vote(1, choice)
            self.teacher("lock")
            self.teacher("reveal")
        self.assertEqual(len(self.teacher("end")["summary"]), 3)
        other = self.seat(2)["view"]["summary"]
        self.assertTrue(all(row["mine"] is None for row in other))
        self.assertEqual([r["mine"] for r in self.seat(1)["view"]["summary"]], [0, 0, 1])
        with self.assertRaises(Refused):
            self.seat(3)


class LocalInterface(unittest.TestCase):
    def setUp(self):
        self.hub = Hub(0)
        self.hub.background(self.hub.local)

    def tearDown(self):
        self.hub.stop_lan()
        self.hub.local.shutdown()
        self.hub.local.server_close()

    def query(self, server, path="/", msg=None, **headers):
        conn = HTTPConnection(*server.server_address, timeout=3)
        base = {"Origin": server.origin, "Content-Type": "application/json"}
        base.update(headers)
        try:
            conn.request("GET" if msg is None else "POST", path,
                         None if msg is None else json.dumps(msg), base)
            res = conn.getresponse()
            return res.status, res.read()
        finally:
            conn.close()

    def test_teacher_access_and_material_allowlist(self):
        local = self.hub.local
        self.assertEqual(self.query(local, "/api/teacher", {"action": "poll"})[0], 403)
        head = {"X-Class-Host": self.hub.teacher_key}
        self.assertEqual(self.query(local, "/api/teacher", {"action": "poll"}, **head)[0], 200)
        self.assertEqual(self.query(local, "/api/seat", {}, Origin="null")[0], 403)
        self.assertEqual(self.query(local, "/room.py")[0], 404)
        self.assertEqual(self.query(local, "/poem.wav")[1][:4], b"RIFF")
        self.assertNotIn(self.hub.teacher_key.encode(), self.query(local, "/join")[1])
        self.assertIsNone(self.hub.remote)

    def test_student_only_listener_is_separate(self):
        remote = LocalHTTP(("127.0.0.1", 0), self.hub, False)
        self.hub.remote = remote
        self.hub.background(remote)
        self.assertNotIn(self.hub.teacher_key.encode(), self.query(remote)[1])
        head = {"X-Class-Host": self.hub.teacher_key}
        self.assertEqual(self.query(remote, "/api/teacher", {"action": "poll"}, **head)[0], 403)
        self.assertEqual(self.query(remote, "/invite.png")[0], 404)
        student = dict(action="poll", seat="a"*32, code=self.hub.room.code)
        self.assertEqual(self.query(remote, "/api/seat", student)[0], 200)
        self.hub.stop_lan()
        self.assertIsNone(self.hub.remote)

    def test_listener_rejects_unlisted_addresses(self):
        with patch("server.private_interfaces", return_value=[]):
            for ip in ("0.0.0.0", "127.0.0.1", "::", None):
                with self.assertRaises(Refused):
                    self.hub.start_lan(ip)
        self.assertIsNone(self.hub.remote)


if __name__ == "__main__":
    unittest.main()
