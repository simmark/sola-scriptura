from browser_support import launch, open_app, OUT
from playwright.sync_api import sync_playwright
import json
import os
import subprocess
from pathlib import Path

profiles=[(320,568),(360,640),(393,850),(412,915),(568,320),(640,360),(850,393),(915,412),(768,1024),(800,1280),(1024,768),(1280,800),(1366,768),(1440,900),(1920,1080),(2560,1440)]+[(w,850) for w in [759,760,761,898,899,900,901]]
results=[]
def photo(page,name):
    page.screenshot(path=OUT/(name+'.png'),animations='disabled')

with sync_playwright() as p:
    browser=launch(p)
    for w,h in profiles:
        mobile=w<900 or (w,h) in [(1024,768),(1280,800),(915,412)]
        ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=mobile,is_mobile=mobile)
        pg=ctx.new_page();pg.set_default_timeout(3500)
        errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
        result={'width':w,'height':h,'browser':browser.version,'input':'touch' if mobile else 'mouse'}
        try:
            open_app(pg)
            overflow=pg.evaluate("document.documentElement.scrollWidth-innerWidth")
            if w in (393,1366):photo(pg,f'library-{w}')
            pg.evaluate("primary='luth1912';pos={id:'John',c:1};bookPrefs.scope='chapter';bookPrefs.view='page';go('book')")
            pg.wait_for_selector('#bookPreview [data-ink-key]')
            if w==393:photo(pg,'john-closed-393')
            key=pg.locator('[data-ink-key]').first
            before=key.bounding_box()
            pg.get_by_role('button',name='Stiftpalette öffnen',exact=True).click()
            pg.wait_for_timeout(60)
            after=key.bounding_box()
            geom=pg.evaluate("""()=>{const dock=$('inkToolbar6').getBoundingClientRect(), view=document.querySelector('.layout').getBoundingClientRect(), preview=$('bookPreview').getBoundingClientRect();return {panelHeight:dock.height,readerHeight:view.height,state:$('inkToolbar6').dataset.view,overflow:document.documentElement.scrollWidth-innerWidth,clearance:innerWidth<900?dock.top-view.bottom:dock.left-preview.right}}""")
            result.update(geom,libraryOverflow=overflow,anchorMovement=round(after['y']-before['y'],2))
            assert geom['clearance']>=-1 and geom['overflow']<=1 and overflow<=1, result
            if w<900:
                assert geom['state']=='compact' and 100<=geom['panelHeight']<=160
                assert abs(result['anchorMovement'])<=2
                if w==393:assert geom['readerHeight']/h>=.6
                if w in (320,393,768):photo(pg,f'john-compact-{w}')
                pg.get_by_role('button',name='Alle Werkzeuge').click()
                assert pg.locator('#inkToolbar6').get_attribute('data-view')=='expanded'
                pg.get_by_label('Auswahlgenauigkeit').scroll_into_view_if_needed()
                if w==393:photo(pg,'john-expanded-bottom-393')
                pg.get_by_role('button',name='Wellenlinie',exact=True).click()
                assert pg.locator('#inkToolbar6').get_attribute('data-view')=='compact'
            else:
                if w in (1366,1920):photo(pg,f'john-dock-{w}')
                assert geom['state']=='expanded'
            pg.get_by_role('button',name='Palette schließen',exact=True).click()
            assert pg.get_by_role('button',name='Stiftpalette öffnen').is_visible()
            assert not errors,errors
            result['status']='PASS'
        except Exception as ex:
            result['status']='FAIL';result['error']=str(ex)[:500]
        finally:results.append(result);ctx.close()
    browser.close()
(OUT/'matrix.json').write_text(json.dumps(results,indent=2,ensure_ascii=False))
for entry in results:
    print(entry['width'],entry['height'],entry['status'],entry.get('error','')[:120])
assert all(r['status']=='PASS' for r in results)
