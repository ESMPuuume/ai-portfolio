"""同一课堂的轻量离线入口，仅监听本机。不使用云端，不将录音写盘。"""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import argparse
from functools import lru_cache
from urllib.parse import urlsplit
from app import APP, lab, lesson_data, answer

model = lru_cache(maxsize=1)(lab.load_model)
FILES = {"index.html":"text/html", "style.css":"text/css", "lesson.js":"text/javascript",
         "sound.js":"text/javascript", "capture.js":"text/javascript"}


class Classroom(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def send_bytes(self, data, mime):
        self.send_response(200)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(data)

    def output(self, obj):
        self.send_bytes(json.dumps(obj, ensure_ascii=False).encode("utf-8"), "application/json")

    def valid_host(self):
        return self.headers.get("Host") == f"127.0.0.1:{self.server.server_port}"

    def do_GET(self):
        if not self.valid_host():
            return self.send_error(403)
        path = urlsplit(self.path).path
        if path == "/lesson":
            return self.output(lesson_data())
        name = path[1:] or "index.html"
        if name in FILES:
            return self.send_bytes((APP / "classroom" / name).read_bytes(), FILES[name])
        return self.send_error(404)

    def do_POST(self):
        if (not self.valid_host() or self.path != "/listen" or
                self.headers.get("Origin") != f"http://127.0.0.1:{self.server.server_port}" or
                self.headers.get_content_type() != "application/json"):
            return self.send_error(403)
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 525000:
                return self.send_error(413)
            event = json.loads(self.rfile.read(size))
        except (UnicodeError, ValueError):
            return self.send_error(400)
        self.output(answer(event, model))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--open", action="store_true", help="服务启动后在默认浏览器打开课堂")
    args = parser.parse_args()
    port = args.port
    with ThreadingHTTPServer(("127.0.0.1", port), Classroom) as server:
        print(f"华文小助手 http://127.0.0.1:{server.server_port}/", flush=True)
        if args.open:
            import webbrowser
            webbrowser.open(f"http://127.0.0.1:{server.server_port}/")
        server.serve_forever()
