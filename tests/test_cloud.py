from browser_support import launch,open_app
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=launch(p);pg=b.new_page();sent=[];pg.on('request',lambda r:sent.append(r.url));open_app(pg)
    pg.evaluate("go('settings')");assert not [u for u in sent if 'googleapis.com' in u or 'accounts.google.com' in u]
    pg.evaluate("C11.token='qa';C11.expires=Date.now()-1")
    assert pg.evaluate("async()=>{try{await c11Request('https://www.googleapis.com/drive/v3/files')}catch(e){return e.message.includes('erneut')}}")
    pg.route('https://www.googleapis.com/**',lambda r:r.fulfill(status=401,body='{}'))
    pg.evaluate("C11.expires=Date.now()+60000")
    assert pg.evaluate("async()=>{try{await c11Request('https://www.googleapis.com/drive/v3/files')}catch(e){return C11.token===null}}")
    pg.evaluate("C11.token='local-synthetic';C11.files=[{id:'previous'}];C11.client={requestAccessToken(){}};c11Connect()")
    assert pg.evaluate("C11.files.length===0&&C11.token===null")
    print('PASS: no automatic transfer, synthetic expiry/401 and account-switch cleanup.');b.close()
