"""Optional: serve the built app on http://127.0.0.1:8765 (loopback only). The app also works by
opening dist/index.html directly; a server is only useful for sharing a stable URL on your machine."""
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from build import build

PORT = int(os.environ.get('HARNESS_PORT', '8765'))
PAGE = build().read_bytes()

class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.headers.get('Host') != f'127.0.0.1:{PORT}' or self.path.split('?')[0] not in ('/', '/index.html'):
            self.send_response(404); self.end_headers(); return
        self.send_response(200)
        for k, v in {'Content-Type': 'text/html; charset=utf-8', 'Content-Length': str(len(PAGE)), 'Cache-Control': 'no-store',
                     'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY',
                     'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"}.items():
            self.send_header(k, v)
        self.end_headers(); self.wfile.write(PAGE)

if __name__ == '__main__':
    print(f'Agent Harness Studio: http://127.0.0.1:{PORT}  (local only, Ctrl+C to stop)', flush=True)
    ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
