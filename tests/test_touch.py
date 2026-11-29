from browser_support import launch, open_app, OUT
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=launch(p);page=b.new_page(viewport={'width':393,'height':850},has_touch=True,is_mobile=True,device_scale_factor=1);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));open_app(page);page.evaluate("primary='luth1912';pos={id:'John',c:1};compare=false;bookPrefs.scope='chapter';bookPrefs.view='page';go('book')");page.wait_for_timeout(400)
 page.evaluate("inkToggle6(true);inkTool6('marker');inkColor6('#b23b42');inkTool6('wave');inkColor6('#258064');p9SaveSlot(1);inkTool6('marker')")
 assert page.evaluate("inkPrefs6.color")=='#b23b42';assert page.evaluate("inkPrefs6.favorites9[1].color")=='#258064'
 page.evaluate("inkTool6('wave');t9Mode('words')")
 def word(q):return page.evaluate('''q=>{let s=document.querySelector('#bookPreview .r5-sheet'),b=inkBox6(s),e=s.querySelector('[data-ink-key]'),w=a8Words(e,b).find(w=>w.quote===q),r=w.rects[0];return {x:b.r.left+(r.x+r.w/2)*b.sx,y:b.r.top+(r.y+r.h/2)*b.sy}}''',q)
 for q in ['Anfang','war']:
  v=word(q);print('tap',q,v);page.touchscreen.tap(v['x'],v['y']);page.wait_for_timeout(50)
 print(page.evaluate('ink6.map(s=>s.semantic)'));assert page.evaluate("ink6.some(s=>s.semantic?.mode==='wave'&&s.semantic.targets[0].ranges.some(r=>r.quote==='Anfang war'))")
 page.evaluate("t9Mode('select');inkTool6('marker')")
 v=word('Wort,');page.touchscreen.tap(v['x'],v['y']);assert page.evaluate('T9.pending.size')==1;page.evaluate('t9Apply()');assert page.evaluate("ink6.some(s=>s.semantic?.mode==='highlight'&&s.semantic.targets[0].ranges.some(r=>r.quote==='Wort,'))")
 page.evaluate("inkToggle6(false);inkZoom6(2);readerScrollSurface().scrollTo(0,150)");page.wait_for_timeout(100)
 # use actual CDP touch events, two fingers spread and shift midpoint
 c=page.context.new_cdp_session(page);p0=page.evaluate("()=>{let p=$('bookPreview'),r=p.getBoundingClientRect();return {x:r.left+160,y:Math.max(140,r.top+160)}}");x=p0['x'];y=p0['y'];a=page.evaluate('''({x,y})=>{let a=t9Anchor($('bookPreview'),x,y);window.testAnchor=a;return {u:a.u,v:a.v}}''',p0)
 def touch(typ,pts):c.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':[{'x':xx,'y':yy,'id':i} for i,(xx,yy) in enumerate(pts)]})
 touch('touchStart',[(x-40,y),(x+40,y)]);touch('touchMove',[(x-60,y+20),(x+80,y+20)]);page.wait_for_timeout(80)
 result=page.evaluate('''({x,y})=>{let a=window.testAnchor,b=inkBox6(a.s);return {dx:b.r.left+a.u*b.sx-(x+10),dy:b.r.top+a.v*b.sy-(y+20),zoom:inkPrefs6.zoom}}''',p0);print('pinch',result);assert result['zoom']>2.5 and abs(result['dx'])<3 and abs(result['dy'])<3
 touch('touchEnd',[]);page.evaluate("inkToggle6(true);inkZoom6(1);readerScrollSurface().scrollTo(0,0)");page.wait_for_timeout(100);page.screenshot(path=str(OUT/'Stiftpalette.png'))
 # draw actual finger path, then close palette and tap a verse without dialog
 page.evaluate("inkTool6('free');t9Mode('free')");v=word('Anfang');before=page.evaluate('ink6.length');touch('touchStart',[(v['x'],v['y']-10)]);touch('touchMove',[(v['x']+15,v['y']-18)]);touch('touchMove',[(v['x']+30,v['y']-10)]);touch('touchEnd',[]);assert page.evaluate('ink6.length')==before+1;assert page.evaluate('ink6.at(-1).tool')=='free'
 page.evaluate('inkToggle6(false)');v=word('Anfang');page.touchscreen.tap(v['x'],v['y']);assert page.evaluate("P9.selectedVerse==='John:1:1'&&!document.querySelector('dialog[open]')");print('freehand and quiet verse selection passed');print('errors',errors);assert not errors;b.close()
