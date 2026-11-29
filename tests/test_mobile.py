from browser_support import launch, open_app, OUT
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
with sync_playwright() as p:
 b=launch(p)
 page=b.new_page(viewport={'width':393,'height':850})
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 
 open_app(page)
 page.wait_for_timeout(250)
 page.evaluate("primary='luth1912'; pos={id:'John',c:1}; compare=false; bookPrefs.scope='chapter';bookPrefs.view='page';go('book')")
 page.wait_for_timeout(500)
 print('sheets',page.locator('.r5-sheet').count(),'words',page.locator('#bookPreview [data-ink-key]').count(), 'errors',errors)
 print(page.evaluate("""()=>{let sheet=document.querySelector('#bookPreview .r5-sheet'),b=inkBox6(sheet),e=sheet.querySelector('[data-ink-key]');return {text:a8Text(e)?.text,words:a8Words(e,b),mode:bookPrefs.view}}"""))
 print(page.evaluate("""()=>{let sheet=document.querySelector('#bookPreview .r5-sheet'),b=inkBox6(sheet),e=sheet.querySelector('[data-ink-key]'),w=a8Words(e,b).find(x=>x.quote==='Anfang'),r=w.rects[0],origin=inkFirst6(e,b);let d={sheet,a:e,origin,points:[[r.x+1-origin.x,r.y+r.h*.52-origin.y],[r.x+r.w-1-origin.x,r.y+r.h*.52-origin.y]],tool:'marker',font:bookPrefs.font};let semantic=a8Detect(d);if(!semantic)throw Error('no semantic');ink6.push({id:'test',key:e.dataset.inkKey,version:primary,kind:'text',semantic,points:d.points,tool:'marker',width:13,color:'#f3ce35',font:bookPrefs.font});inkSave6();return semantic}"""))
 page.evaluate("go('read')");page.wait_for_timeout(400)
 print('study',page.evaluate("""()=>{let row=$('v1'),e=row.querySelector('.vtext'),d=row.querySelector('details');let before=e.getBoundingClientRect().width;d.open=true;return {width:before,after:e.getBoundingClientRect().width,notes:d.getBoundingClientRect().top>=e.getBoundingClientRect().bottom-1,paths:e.querySelectorAll('.ink-layer path').length,quote:ink6[0].semantic.targets[0].ranges[0].quote}}"""))
 page.screenshot(path=str(OUT/'studium-mobil.png'))
 assert not errors, errors
 assert page.evaluate("document.querySelector('#v1 details').getBoundingClientRect().top>=document.querySelector('#v1 .vtext').getBoundingClientRect().bottom-1")
 b.close()
