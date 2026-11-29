from browser_support import launch, open_app, OUT
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=launch(p);page=b.new_page(viewport={'width':1366,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));open_app(page);page.evaluate("primary='luth1912';pos={id:'John',c:1};compare=false;bookPrefs.scope='chapter';bookPrefs.view='page';go('book')");page.wait_for_timeout(350)
 page.evaluate("inkToggle6(true);inkTool6('wave');t9Mode('words')");page.wait_for_timeout(150)
 def word(q):return page.evaluate('''q=>{let s=document.querySelector('#bookPreview .r5-sheet'),b=inkBox6(s),e=s.querySelector('[data-ink-key]'),w=a8Words(e,b).find(w=>w.quote===q),r=w.rects[0];return {x:b.r.left+(r.x+r.w/2)*b.sx,y:b.r.top+(r.y+r.h/2)*b.sy}}''',q)
 for q in ['Anfang','war']:
  v=word(q);page.mouse.click(v['x'],v['y']);page.wait_for_timeout(60)
 assert page.evaluate("ink6.some(s=>s.semantic?.mode==='wave'&&s.semantic.targets[0].ranges.some(r=>r.quote==='Anfang war'))")
 page.evaluate("t9Mode('select')");v=word('Wort,');page.mouse.click(v['x'],v['y']);assert page.evaluate('T9.pending.size')==1;page.get_by_role('button',name='Textmarker',exact=True).click();assert page.evaluate("ink6.some(s=>s.semantic?.mode==='highlight'&&s.semantic.targets[0].ranges.some(r=>r.quote==='Wort,'))")
 page.wait_for_timeout(100);print('mouse click and select-first passed')
 result=page.evaluate('''()=>{let a=$('bookPreview').getBoundingClientRect(),d=$('inkToolbar6').getBoundingClientRect();return {page:a.right,dock:d.left}}''');print(result);assert result['page']<=result['dock']
 page.screenshot(path=str(OUT/'Desktop.png'))
 page.evaluate("r5.chapters=[{c:1,complete:true,vs:Array.from({length:100},(_,i)=>({number:i+1,text:'Künstlicher Testtext für den Buchsatz. '.repeat(5)}))}];bookPrefs.view='spread';compose5({c:1,n:1});inkZoom6(1)");page.wait_for_timeout(100)
 assert page.evaluate("document.querySelectorAll('#bookPreview .page-shell').length===2")
 assert page.evaluate("(()=>{let [a,b]=[...document.querySelectorAll('#bookPreview .page-shell')].map(e=>e.getBoundingClientRect());return Math.abs(a.top-b.top)<1&&a.right<b.left&&b.right<=$('bookPreview').getBoundingClientRect().right+1})()")
 page.screenshot(path=str(OUT/'Doppelseite-Test.png'))
 print(page.evaluate("[...document.querySelectorAll('#bookPreview .page-shell')].map(e=>e.getBoundingClientRect().toJSON())"));page.evaluate("inkZoom6(3);d11Pan('right')");assert page.evaluate("$('bookPreview').scrollLeft>0");page.evaluate("d11Pan('center')");assert page.evaluate("Math.abs($('bookPreview').scrollLeft-($('bookPreview').scrollWidth-$('bookPreview').clientWidth)/2)<2")
 page.evaluate("inkToggle6(false);go('settings')");assert page.get_by_text('Google Drive · Sicherungen',exact=True).count()==1;assert page.evaluate('c11Snapshot().schema')==13
 print('errors',errors);assert not errors;b.close()
