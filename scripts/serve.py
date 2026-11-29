# Local dev server for Oddball. Same as `python3 -m http.server`, but it tells the
# browser not to cache anything, so edits always show up on a normal reload.
# Usage (from the project root): python3 scripts/serve.py [port]

import http.server
import sys


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


port = int(sys.argv[1]) if len(sys.argv) > 1 else 5173
print(f'Serving Oddball at http://localhost:{port}')
http.server.ThreadingHTTPServer(('', port), NoCacheHandler).serve_forever()
