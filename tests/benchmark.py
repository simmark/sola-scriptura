"""Same-origin, matched Chromium workloads. Optional official John JSON as local input."""
from browser_support import launch,AppHandler,OUT,ROOT
from http.server import ThreadingHTTPServer
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
from pathlib import Path
import argparse,time,json,statistics

parser=argparse.ArgumentParser();parser.add_argument('--base',type=Path,required=True);parser.add_argument('--book',type=Path);args=parser.parse_args()
book=json.loads(args.book.read_text()) if args.book else {'book':'John','chapters':[{'chapter':i+1,'verses':[{'number':n+1,'text':'Synthetischer Text zum Messen der Zeit für einen Buchumbruch. '*2} for n in range(20)]} for i in range(21)]}
data={}
with sync_playwright() as p:
    b=launch(p)
    for label,folder in [('before',args.base),('after',ROOT)]:
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(AppHandler,directory=str(folder)));Thread(target=server.serve_forever,daemon=True).start()
        rows=[]
        for n in range(3):
            ctx=b.new_context(viewport={'width':1366,'height':768});pg=ctx.new_page();pg.route('https://**/*',lambda r:r.abort())
            t=time.perf_counter();pg.goto(f'http://127.0.0.1:{server.server_port}/sola-scriptura/');pg.wait_for_function('WL7.ready',polling=10)
            row={'start_ms':round((time.perf_counter()-t)*1000,1)};pg.evaluate("async b=>await dbPut('John',b)",book)
            row.update(pg.evaluate("""async()=>{primary='luth1912';pos={id:'John',c:1};let t=performance.now();go('read');while(!document.querySelector('#v1 .vtext'))await new Promise(r=>setTimeout(r,4));let navigation_ms=performance.now()-t;
            go('search');$('q').value='Wort';$('scope').value='book';t=performance.now();await advancedSearch();let search_ms=performance.now()-t;
            bookPrefs.view='page';bookPrefs.scope='book';bookPrefs.format='A5';bookPrefs.columns=2;t=performance.now();go('book');while(!r5.loaded)await new Promise(r=>setTimeout(r,4));let layout_ms=performance.now()-t;
            const pages=r5.pages.length,expected=r5.chapters.flatMap(c=>c.vs.map(v=>[c.c,v.number,v.text])),parts=new Map();for(const u of r5.pages.flat(2).filter(u=>u.kind==='verse')){const k=u.c+':'+u.number;parts.set(k,(parts.get(k)||'')+u.text);}
            const intact=parts.size===expected.length&&expected.every(([c,n,s])=>parts.get(c+':'+n)===s);if(!intact)throw Error('Fehler beim Buchsatz');
            t=performance.now();for(let z of [1,2,3.5,5,1]){inkZoom6(z);d11Pan('right');d11Pan('left');}let zoom_ms=performance.now()-t;
            return {navigation_ms,search_ms,layout_ms,zoom_ms,pages,verses:expected.length,used_heap:performance.memory?.usedJSHeapSize||null};}"""))
            rows.append(row);ctx.close()
        server.shutdown();data[label]=rows
    data['browser']=b.version;b.close()
data['fixture']='Luther 1912 · Johannes, extern bezogene Testdatei' if args.book else 'synthetic'
(OUT/'performance.json').write_text(json.dumps(data,indent=2))
print(json.dumps({k:{m:round(statistics.median(row[m] for row in data[k]),2) for m in data[k][0]} for k in ['before','after']}))
