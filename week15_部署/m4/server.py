"""同步课堂 HTTP 入口。默认只接受本机访问，教师主动开通后另开学生专用监听。"""
import argparse
import base64
from functools import lru_cache
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import ipaddress
import json
from pathlib import Path
import secrets
import socket
import sys
from threading import RLock, Thread, Timer
from urllib.parse import urlsplit
from urllib.request import urlopen
import webbrowser

if __package__:
    from .room import Refused, Room
else:
    from room import Refused, Room

try:
    import segno
except ImportError:
    segno = None

HERE = Path(__file__).resolve().parent
FILES = {
    "/sync.js": (HERE / "sync.js", "text/javascript; charset=utf-8"),
    "/style.css": (HERE / "style.css", "text/css; charset=utf-8"),
    "/ridge.svg": (HERE / "ridge.svg", "image/svg+xml"),
    "/poem.wav": (HERE.parents[1] / "week14_多模态/voice/poem.wav", "audio/wav"),
}
PRIVATE = tuple(map(ipaddress.ip_network, ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16")))
BIND_SECONDS = 90 * 60


def private_interfaces():
    """只列出本机私有 IPv4。无需探测同网段设备，也不申请更改防火墙。"""
    try:
        hosts = {item[4][0] for item in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET)}
    except OSError:
        return []
    return sorted(host for host in hosts if any(ipaddress.ip_address(host) in net for net in PRIVATE))


@lru_cache(maxsize=4)
def qr(url):
    if not segno:
        return None
    return segno.make(url, micro=False, error="m").png_data_uri(scale=7, border=4)


class LocalHTTP(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 64
    allow_reuse_address = False

    def __init__(self, address, hub, local):
        self.hub = hub
        self.local = local
        super().__init__(address, Page)
        self.authority = f"{self.server_address[0]}:{self.server_port}"
        self.origin = "http://" + self.authority

    def handle_error(self, request, client_address):
        if not isinstance(sys.exc_info()[1], (BrokenPipeError, ConnectionResetError, ConnectionAbortedError)):
            print("本次连接已结束，可以重新加入。", file=sys.stderr)


class Hub:
    def __init__(self, port=8766):
        self.room = Room()
        self.teacher_key = secrets.token_urlsafe(24)
        self.lock = RLock()
        self.local = LocalHTTP(("127.0.0.1", port), self, True)
        self.remote = None
        self.timer = None
        self.available = private_interfaces()

    @staticmethod
    def background(server):
        Thread(target=server.serve_forever, kwargs={"poll_interval": .1}, daemon=True).start()

    def stop_lan(self, listener=None):
        with self.lock:
            if not self.remote or (listener is not None and listener is not self.remote):
                return
            if self.timer:
                self.timer.cancel()
            old, self.remote = self.remote, None
            old.shutdown()
            old.server_close()

    def start_lan(self, address):
        if not isinstance(address, str) or address not in private_interfaces():
            raise Refused(400, "请连接可信的局域网，再刷新可选地址。")
        if self.remote:
            if self.remote.server_address[0] == address:
                return
            raise Refused(409, "请先关闭原有的同网入口。")
        try:
            self.remote = LocalHTTP((address, self.local.server_port), self, False)
        except OSError:
            raise Refused(409, "该地址当前不可用，请选择另一块网卡或使用本机演示。")
        self.background(self.remote)
        self.timer = Timer(BIND_SECONDS, self.stop_lan, args=(self.remote,))
        self.timer.daemon = True
        self.timer.start()

    def dispatch(self, server, teacher, msg):
        if not isinstance(msg, dict):
            raise Refused(400, "请求内容不完整。")
        with self.lock:
            if server is not self.local and server is not self.remote:
                raise Refused(403, "此学生入口已经关闭。")
            if not teacher:
                return self.room.handle(False, msg)
            if server is not self.local:
                raise Refused(403, "请在教师机进行此操作。")
            action = msg.get("action")
            if action in ("enable_lan", "disable_lan", "interfaces"):
                if msg.get("session_id") != self.room.session_id:
                    raise Refused(409, "本课已切换，请刷新后再试。")
                if action == "enable_lan":
                    if self.room.phase == "ended":
                        raise Refused(409, "请先开始新一课。")
                    self.start_lan(msg.get("address"))
                elif action == "disable_lan":
                    self.stop_lan()
                else:
                    self.available = private_interfaces()
                msg = dict(msg, action="poll")
            reply = self.room.handle(True, msg)
            if action == "restart":
                self.stop_lan()
            # 邀请链接只有匿名课堂码。教师权限从不进入邀请链接或二维码。
            path = "/join#" + self.room.code
            invitation = {"local": self.local.origin+path, "interfaces": self.available, "qr": segno is not None,
                          "lan": self.remote.origin+path if self.remote else None}
            reply["invite"] = invitation
            return reply


class Page(BaseHTTPRequestHandler):
    server_version = "MountainClass"
    sys_version = ""

    def setup(self):
        super().setup()
        self.connection.settimeout(5)

    def log_message(self, *args):
        pass

    def output(self, data, mime="application/json; charset=utf-8", status=200):
        if not isinstance(data, bytes):
            data = json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
        self.send_header("Content-Security-Policy",
                         "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; "
                         "frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.headers.get("Host") != self.server.authority:
            return self.output({"error": "请使用课堂提供的完整地址。"}, status=403)
        path = urlsplit(self.path).path
        if path == "/health":
            return self.output({"app": "mountain-m4", "host": self.server.local})
        if path in ("/", "/join"):
            teacher = path == "/" and self.server.local
            body = (HERE / "index.html").read_text(encoding="utf-8")
            key = self.server.hub.teacher_key if teacher else ""
            return self.output(body.replace("__LOCAL_ONLY__", key).encode("utf-8"), "text/html; charset=utf-8")
        if path in FILES:
            file, mime = FILES[path]
            return self.output(file.read_bytes(), mime)
        if path == "/invite.png" and self.server.local:
            hub = self.server.hub
            with hub.lock:
                if segno and hub.remote:
                    url = hub.remote.origin+"/join#"+hub.room.code
                    return self.output(base64.b64decode(qr(url).split(",")[1]), "image/png")
        return self.output({"error": "未找到课堂资源。"}, status=404)

    def do_POST(self):
        server = self.server
        if (self.headers.get("Host") != server.authority or self.headers.get("Origin") != server.origin
                or self.headers.get_content_type() != "application/json"
                or self.path not in ("/api/teacher", "/api/seat")):
            return self.output({"error": "仅允许从本课堂页面提交。"}, status=403)
        teacher = self.path == "/api/teacher"
        if teacher and (not server.local or self.headers.get("X-Class-Host") != server.hub.teacher_key):
            return self.output({"error": "教师入口已更换，请回到教师机刷新。"}, status=403)
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 2048:
                raise Refused(413, "提交内容过长或为空。")
            msg = json.loads(self.rfile.read(size).decode("utf-8"))
            self.output(server.hub.dispatch(server, teacher, msg))
        except Refused as exc:
            self.output({"error": str(exc)}, status=exc.status)
        except (ValueError, UnicodeError, RecursionError):
            self.output({"error": "提交内容无法读取。"}, status=400)


def available(port=8766):
    try:
        with urlopen(f"http://127.0.0.1:{port}/health", timeout=.7) as reply:
            return json.loads(reply.read(256)) == {"app": "mountain-m4", "host": True}
    except (OSError, ValueError):
        return False


def start_for_lesson():
    """可从本机 Streamlit 启动。已启动的独立课堂保留原有进度。"""
    try:
        hub = Hub()
    except OSError:
        return available()
    hub.background(hub.local)
    return True


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8766)
    parser.add_argument("--open", action="store_true", help="打开教师机页面")
    args = parser.parse_args()
    if not 1024 <= args.port <= 65535:
        parser.error("端口应在 1024–65535 之间。")
    url = f"http://127.0.0.1:{args.port}/"
    try:
        hub = Hub(args.port)
    except OSError:
        if not available(args.port):
            sys.exit("端口已被其他程序使用，请更换 --port。")
        print("已有同步课堂，沿用原来的课堂。", url)
        if args.open:
            webbrowser.open(url)
        return
    print("山水之间 · 同步课堂", url, "默认仅限本机。Ctrl+C 结束。", flush=True)
    if args.open:
        webbrowser.open(url)
    try:
        hub.local.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        hub.stop_lan()
        hub.local.server_close()


if __name__ == "__main__":
    main()
