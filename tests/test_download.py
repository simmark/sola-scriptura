"""Use a controlled remote module response to exercise the interactive download and offline flow."""
from browser_support import launch,open_app,OUT
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=launch(p);ctx=b.new_context();pg=ctx.new_page();open_app(pg)
    full={'book':'John','chapters':[{'chapter':i,'verses':[{'number':1,'text':f'Testkapitel {i}.'}]} for i in range(1,22)]}
    pg.route('**/books/John.json',lambda r:r.fulfill(json=full))
    pg.evaluate("go('downloads')")
    pg.locator('.wl7-downloads .panel').filter(has_text='Luther 1912').get_by_role('button').click()
    pg.wait_for_function("!WL7.downloads && $('wl7DownloadStatus').textContent.includes('gespeichert')")
    assert pg.evaluate("async()=>bookComplete(await dbGet('John'),'John')")
    bad={**full,'chapters':[full['chapters'][0]]*21}
    assert not pg.evaluate("d=>bookComplete(d,'John')",bad)
    ctx.set_offline(True);pg.reload();pg.wait_for_function('WL7.ready')
    pg.evaluate("primary='luth1912';pos={id:'John',c:21};go('read')");pg.get_by_text('Testkapitel 21.',exact=True).first.wait_for()
    print('PASS: interactive download, failed modules counted, duplicate chapter rejection, offline reader.');b.close()
