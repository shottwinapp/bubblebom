"""Yerel deneme sunucusu.
  python tools/serve.py         -> sadece bu bilgisayar
  python tools/serve.py --lan   -> ayni Wi-Fi'daki telefonlar da acabilir
"""
import http.server, os, socket, sys

PORT = int(os.environ.get("PORT", 8140))
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
lan = "--lan" in sys.argv


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".webmanifest": "application/manifest+json",
    }

    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if lan:
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        s.connect(("192.0.2.1", 1))  # paket gondermez, sadece yerel adresi bulur
        print(f"Telefonda ac: http://{s.getsockname()[0]}:{PORT}", flush=True)
print(f"Bu bilgisayarda: http://localhost:{PORT}", flush=True)
http.server.ThreadingHTTPServer(("0.0.0.0" if lan else "127.0.0.1", PORT), Handler).serve_forever()
