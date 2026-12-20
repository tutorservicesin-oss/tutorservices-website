"""Local preview server that behaves like Vercel for this site.

Serves /about from about.html (cleanUrls), applies the redirects in
vercel.json, and returns 404 for missing pages.
Run: python scripts/dev-server.py [port]
"""
import json
import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlsplit

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
with open("vercel.json", encoding="utf-8") as f:
    REDIRECTS = {r["source"]: r["destination"] for r in json.load(f).get("redirects", [])}


class Handler(SimpleHTTPRequestHandler):
    def send_head(self):
        parts = urlsplit(self.path)
        path = parts.path
        query = ("?" + parts.query) if parts.query else ""
        if path in REDIRECTS:
            dest = REDIRECTS[path]
            return self._redirect(dest + (query.replace("?", "&", 1) if "?" in dest else query))
        if path == "/index.html":
            return self._redirect("/" + query)  # cleanUrls: /index.html -> /
        if path.endswith(".html"):
            return self._redirect(path[:-5] + query)  # Vercel strips .html, also in nested folders
        if path != "/" and path.endswith("/"):
            return self._redirect(path.rstrip("/") + query)  # trailingSlash: false
        if path == "/":
            return super().send_head()
        local = unquote(path).lstrip("/")
        if os.path.isfile(local + ".html") and not os.path.isfile(local):
            self.path = path + ".html" + query  # /cities/noida/x -> cities/noida/x.html
        elif not os.path.isfile(local):
            return self._not_found()  # missing file, or a bare folder (Vercel lists no folders)
        return super().send_head()

    def _not_found(self):
        if not os.path.isfile("404.html"):
            self.send_error(404, "Page not found")
            return None
        f = open("404.html", "rb")
        self.send_response(404)  # Vercel serves 404.html with a real 404 status
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(os.fstat(f.fileno()).st_size))
        self.end_headers()
        return f

    def _redirect(self, to):
        self.send_response(308)
        self.send_header("Location", to)
        self.end_headers()
        return None

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    print(f"Serving {ROOT} on http://localhost:{port}")
    ThreadingHTTPServer(("", port), Handler).serve_forever()
