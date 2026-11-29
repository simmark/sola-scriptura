from browser_support import launch,open_app,OUT,URL,ROOT
from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile,os,shutil
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread

with sync_playwright() as p, tempfile.TemporaryDirectory() as temp:
    root=Path(temp);app=root/'sola-scriptura';shutil.copytree(ROOT,app,ignore=shutil.ignore_patterns('.git','_qa'))
    class Quiet(SimpleHTTPRequestHandler):
        def log_message(self,*args):pass
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=temp))
    Thread(target=server.serve_forever,daemon=True).start()
    uri=f'http://127.0.0.1:{server.server_port}/sola-scriptura/'
    profile=root/'profile'
    def boot():
        return p.chromium.launch_persistent_context(str(profile),executable_path=os.environ.get('BROWSER_EXECUTABLE'),args=['--disable-dev-shm-usage'])
    ctx=boot();pg=ctx.pages[0]
    pg.route('https://**/*',lambda r:r.abort())
    pg.goto(uri);pg.wait_for_function('WL7.ready && !!navigator.serviceWorker.controller')
    pg.evaluate("""async()=>{await caches.open('another-app-shell');await dbPut('John',{chapters:[{chapter:1,verses:[{number:1,text:'Offline-Prüfung im lokalen Buch.'}]}]});notes['John:1:1']={note:'Lokale Notiz'};set('notes',notes);ink6.push({id:'offline-1',key:'John:1:1',version:'luth1912',kind:'margin',tool:'free',points:[[0,0],[10,8]],width:2,color:'#2559a0',created:1});inkSave6()}""")
    pg.wait_for_function('!personalStore.dirty')
    fetched=[];pg.on('request',lambda r:fetched.append(r.url))
    ctx.set_offline(True);pg.reload();pg.wait_for_function('WL7.ready')
    pg.evaluate("primary='luth1912';go('read')");pg.get_by_text('Offline-Prüfung im lokalen Buch.',exact=True).first.wait_for()
    assert pg.evaluate("notes['John:1:1'].note==='Lokale Notiz'&&ink6.some(s=>s.id==='offline-1')")
    assert not [u for u in fetched if u.startswith('https:')],fetched
    session=ctx.new_cdp_session(pg);session.send('Network.enable');session.send('Network.overrideNetworkState',{'offline':True,'latency':0,'downloadThroughput':0,'uploadThroughput':0});pg.evaluate("go('downloads')");pg.wait_for_function("document.getElementById('d11offline').textContent.includes('Service Worker aktiv')");print('Offline-Anzeige:',pg.locator('#d11offline').inner_text(),flush=True)
    assert pg.locator('#d11offline').inner_text().startswith('Offline');pg.screenshot(path=OUT/'offline-status.png')
    ctx.close();ctx=boot();ctx.set_offline(True);pg=ctx.pages[0];pg.goto(uri);pg.wait_for_function('WL7.ready')
    assert pg.evaluate("ink6.length===1 && notes['John:1:1'].note==='Lokale Notiz'")
    ctx.set_offline(False)
    sw=app/'sw.js';sw.write_text(sw.read_text().replace("'13.1.0'","'13.1.update-test'"))
    pg.evaluate("async()=>{let reg=await navigator.serviceWorker.ready;await reg.update()}")
    pg.wait_for_function("async()=>!!(await navigator.serviceWorker.ready).waiting")
    # Waiting worker must leave the running client on its current shell.
    assert pg.evaluate("navigator.serviceWorker.controller.state==='activated'")
    pg.close();pg=ctx.new_page();pg.goto(uri);pg.wait_for_function('WL7.ready')
    pg.wait_for_function("async()=>!(await caches.keys()).some(k=>k.endsWith(':13.1.0'))")
    assert pg.evaluate("async()=>await caches.has('another-app-shell')&&ink6.length===1")
    ctx.close();server.shutdown()
    print('PASS: scoped HTTP service worker, offline navigation and restart, waiting update, foreign cache, local data.')
