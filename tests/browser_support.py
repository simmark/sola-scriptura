"""Run the modular PWA under its Pages subpath with native browser storage."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
import atexit
import os

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ.get("QA_OUTPUT", ROOT / "_qa"))
OUT.mkdir(exist_ok=True, parents=True)

class AppHandler(SimpleHTTPRequestHandler):
    def translate_path(self,path):
        return super().translate_path(path.removeprefix("/sola-scriptura"))
    def log_message(self,*args):
        pass

server = ThreadingHTTPServer(("127.0.0.1",0),partial(AppHandler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
atexit.register(server.shutdown)
URL=f"http://127.0.0.1:{server.server_port}/sola-scriptura/"

def launch(p):
    return p.chromium.launch(executable_path=os.environ.get("BROWSER_EXECUTABLE"),args=["--disable-dev-shm-usage"])

def open_app(page):
    page.route("https://**/*",lambda route:route.abort())
    page.goto(URL)
    page.wait_for_function("typeof WL7 !== 'undefined' && WL7.ready")
