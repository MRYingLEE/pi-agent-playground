from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


SITE_DIR = Path(__file__).resolve().parents[1] / "_output"


class StaticSiteHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cross-Origin-Resource-Policy", "cross-origin")
        super().end_headers()


def main():
    handler = partial(StaticSiteHandler, directory=str(SITE_DIR))
    server = ThreadingHTTPServer(("127.0.0.1", 8888), handler)
    try:
        server.serve_forever()
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
