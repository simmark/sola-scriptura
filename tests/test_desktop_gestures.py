from browser_support import launch,open_app
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=launch(p);pg=b.new_page(viewport={'width':1366,'height':768});open_app(pg)
    pg.evaluate("primary='luth1912';bookPrefs.scope='chapter';go('book')");pg.wait_for_selector('#bookPreview .r5-sheet')
    pg.evaluate("inkToggle6(true);inkZoom6(2);window.scrollTo(0,250);d11Pan('center')")
    pg.mouse.move(450,330)
    pg.evaluate("window.probe=t9Anchor($('bookPreview'),450,330)")
    pg.keyboard.down('Control');pg.mouse.wheel(0,-85);pg.keyboard.up('Control');pg.wait_for_timeout(180)
    delta=pg.evaluate("""()=>{const b=inkBox6(probe.s);return {x:b.r.left+probe.u*b.sx-450,y:b.r.top+probe.v*b.sy-330}}""")
    assert max(abs(v) for v in delta.values())<2,delta
    pg.evaluate("inkZoom6(1);window.scrollTo(0,0);inkTool6('free');t9Mode('free')")
    xy=pg.evaluate("""()=>{const s=document.querySelector('.r5-sheet'),r=s.getBoundingClientRect();return [r.x+18,r.y+140]}""");x,y=xy
    pg.mouse.move(x,y);pg.mouse.down();pg.mouse.move(x+30,y+12,steps=8);pg.mouse.up()
    assert pg.evaluate("ink6.length===1&&ink6[0].kind==='margin'")
    pg.get_by_role('button',name='Radierer',exact=True).click()
    pg.mouse.move(x,y);pg.mouse.down();pg.mouse.move(x+25,y+10,steps=6);pg.mouse.up()
    assert pg.evaluate("!ink6.length")
    pg.get_by_role('button',name='Rückgängig').click();assert pg.evaluate("ink6.length===1")
    for scale in (1.25,1.5):
        pg.evaluate('(z)=>document.documentElement.style.zoom=z',scale);pg.wait_for_timeout(60)
        assert pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    print(json.dumps({'ctrlWheelDelta':delta,'freeEraseUndo':True,'documentZoom':[1.25,1.5]}));b.close()
