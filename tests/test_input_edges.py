import json
from browser_support import launch,open_app
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b=launch(p);ctx=b.new_context(viewport={'width':393,'height':850},has_touch=True,is_mobile=True);pg=ctx.new_page();open_app(pg)
    pg.evaluate("primary='luth1912';bookPrefs.scope='chapter';bookPrefs.view='page';go('book')")
    pg.wait_for_selector('.r5-sheet')
    pg.get_by_role('button',name='Stiftpalette öffnen',exact=True).click()
    for i,(tool,color,width) in enumerate([('marker','#b23b42',12),('wave','#258064',3),('pen','#123456',1.5)]):
        pg.evaluate("([i,k,c,w])=>{inkTool6(k);inkColor6(c);p9Width(w);p9SaveSlot(i);}",[i,tool,color,width])
    pg.evaluate("inkTool6('marker');inkColor6('#f3ce35')")
    favorites=pg.evaluate('inkPrefs6.favorites9');assert favorites[0]['color']=='#b23b42' and favorites[1]['color']=='#258064'
    pg.reload();pg.wait_for_function('WL7.ready');assert pg.evaluate('inkPrefs6.favorites9')==favorites
    pg.evaluate("go('book')");pg.wait_for_selector('.r5-sheet');pg.evaluate("inkToggle6(true);t9Mode('select');inkTool6('wave');inkZoom6(2)")
    point=pg.evaluate("""()=>{let e=document.querySelector('[data-ink-key]'),s=e.closest('.r5-sheet'),b=inkBox6(s),r=a8Words(e,b)[0].rects[0];return {x:b.r.left+(r.x+r.w/2)*b.sx,y:b.r.top+(r.y+r.h/2)*b.sy}}""")
    x,y=point.values();cdp=ctx.new_cdp_session(pg)
    def touch(evt,coords):
        cdp.send('Input.dispatchTouchEvent',{'type':evt,'touchPoints':[{'x':a,'y':b,'id':i} for i,(a,b) in enumerate(coords)]})
    touch('touchStart',[(x,y)]);assert pg.evaluate('T9.pending.size')==1
    touch('touchCancel',[]);assert pg.evaluate('T9.pending.size===0&&ink6.length===0')
    touch('touchStart',[(x,y)]);touch('touchStart',[(x,y),(x+70,y)]);touch('touchMove',[(x-10,y),(x+90,y)]);touch('touchEnd',[])
    assert pg.evaluate('!T9.pending.size && !ink6.length && !inkDraft6')
    pg.evaluate("inkTool6('free');t9Mode('free');inkZoom6(1)")
    touch('touchStart',[(x,y)]);touch('touchMove',[(x+12,y-6)]);touch('touchCancel',[])
    assert pg.evaluate('!ink6.length && !inkDraft6')
    print('PASS: three independent persistent favorites; real CDP touch cancellation and pinch rollback.');b.close()
