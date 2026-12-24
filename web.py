"""Chat with Qwen in the browser, on this computer only. Run: uv run web.py"""
import json
import os
import sys
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from openai import OpenAIError

import qwen

PORT = int(os.getenv("PORT", "8000"))
PAGE = Path(__file__).with_name("web.html")
SYSTEM = {"role": "system", "content": "You are a helpful assistant."}
MAX_BODY = 1_000_000


def clean(messages: object) -> list[dict]:
    """Keep only recent user and assistant messages, so long chats fit a small context window."""
    if not isinstance(messages, list) or not messages:
        raise ValueError("messages must be a non-empty list")
    recent = []
    for message in messages[-9:]:
        if (not isinstance(message, dict) or message.get("role") not in ("user", "assistant")
                or not isinstance(message.get("content"), str)):
            raise ValueError("each message needs a role and text content")
        recent.append({"role": message["role"], "content": message["content"]})
    return recent


class Server(ThreadingHTTPServer):
    # On Windows, address reuse would let two copies share one port without an error.
    allow_reuse_address = os.name != "nt"


class Handler(BaseHTTPRequestHandler):
    def send(self, status: int, body: bytes, kind: str = "application/json") -> None:
        self.send_response(status)
        self.send_header("Content-Type", f"{kind}; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def send_json(self, status: int, data: dict) -> None:
        self.send(status, json.dumps(data).encode())

    def is_local(self) -> bool:
        """Refuse requests other websites try to make through the browser."""
        hosts = {f"localhost:{PORT}", f"127.0.0.1:{PORT}"}
        origin = self.headers.get("Origin")
        return self.headers.get("Host") in hosts and (
            origin is None or origin in {f"http://{host}" for host in hosts})

    def do_GET(self) -> None:
        if not self.is_local():
            self.send_json(403, {"error": "Forbidden"})
        elif self.path == "/":
            html = PAGE.read_text(encoding="utf-8").replace("{{MODEL}}", qwen.model())
            self.send(200, html.encode(), "text/html")
        else:
            self.send_json(404, {"error": "Not found"})

    def do_POST(self) -> None:
        if not self.is_local():
            self.send_json(403, {"error": "Forbidden"})
            return
        if self.path != "/chat":
            self.send_json(404, {"error": "Not found"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= MAX_BODY:
                raise ValueError("message is empty or too large")
            data = json.loads(self.rfile.read(length))
            messages = clean(data.get("messages") if isinstance(data, dict) else None)
        except ValueError as error:
            self.send_json(400, {"error": f"Bad request: {error}"})
            return
        try:
            # Not streamed: some gateways in front of Qwen do not support stream=True.
            response = qwen.client().chat.completions.create(
                model=qwen.model(), messages=[SYSTEM, *messages], max_tokens=1000, timeout=120)
            self.send_json(200, {"reply": response.choices[0].message.content or ""})
        except OpenAIError as error:
            self.send_json(502, {"error": f"Qwen request failed: {error}"})

    def log_message(self, *args) -> None:
        pass


def main() -> None:
    # Fail now, not on the first message, if .env is incomplete.
    qwen.client(), qwen.model()
    try:
        # 127.0.0.1 means other devices on the network cannot connect.
        server = Server(("127.0.0.1", PORT), Handler)
    except OSError as error:
        sys.exit(f"Cannot use port {PORT}: {error}\nClose the other program, or set PORT to another number.")
    address = f"http://localhost:{PORT}"
    print(f"Chat page: {address}\nKeep this window open. Press Ctrl+C to stop.", flush=True)
    if "--no-browser" not in sys.argv:
        webbrowser.open(address)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("Stopped.")


if __name__ == "__main__":
    main()
