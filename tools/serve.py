"""The page server: python tools/serve.py [port]  (8766 by default, on every address, so phones on the LAN reach it).

`python -m http.server` lets only 5 connections wait, and the game asks for about 280 files at once: now and then one was refused
and the page said "Couldn't load. Refresh the page." (Dec 17).
"""
import functools
import http.server
import pathlib
import sys


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 512
    # Windows would let two servers share the port, each answering some of the requests.
    allow_reuse_address = False


class Handler(http.server.SimpleHTTPRequestHandler):
    # The browser asks each time whether a file changed (a 304 if not): an old script kept next to a new one stops the game loading.
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def log_message(self, *args):
        pass


if __name__ == '__main__':
    site = pathlib.Path(__file__).resolve().parent.parent / 'site'
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8766
    Server(('', port), functools.partial(Handler, directory=str(site))).serve_forever()
