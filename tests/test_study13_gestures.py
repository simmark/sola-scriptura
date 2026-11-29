from playwright.sync_api import sync_playwright
from test_study13 import load_psalm
from browser_support import launch,open_app

with sync_playwright() as p:
 b=launch(p);pg=b.new_page(viewport={'width':1366,'height':920});pg.set_default_timeout(5500)
 open_app(pg);load_psalm(pg);pg.evaluate("openVerseFocus('Ps:2:1',true)");pg.locator('#verse-focus').wait_for()
 pg.get_by_text('Formvorschläge bei Fineliner',exact=True).click()
 pg.evaluate("inkTool6('pen');t9Mode('free')")
 path=pg.evaluate("""()=>{
   const e=document.querySelector('.vf-verse'),s=e.closest('.vf-sheet'),b=inkBox6(s);
   const words=a8Words(e,b).slice(0,3),left=words[0].rects[0].x,right=words[2].rects[0].x+words[2].rects[0].w,y=words[0].rects[0].y-4;
   return studyShape('brace-up',left,y,right-left,0).map(([x,y])=>[b.r.left+x*b.sx,b.r.top+y*b.sy]);
 }""")
 pg.mouse.move(*path[0]);pg.mouse.down()
 for xy in path[1:]:pg.mouse.move(*xy,steps=4)
 pg.mouse.up()
 pg.get_by_role('button',name='Vorschlag übernehmen',exact=True).click()
 pg.wait_for_function("ink6.length===1&&ink6[0].semantic?.mode==='brace-up'&&ink6[0].points.length>6")
 pg.evaluate("inkTool6('free');t9Mode('free')")
 sheet=pg.locator('.vf-sheet').bounding_box();x,y=sheet['x']+48,sheet['y']+40
 pg.mouse.move(x,y);pg.mouse.down();pg.mouse.move(x+80,y+28,steps=14);pg.mouse.up()
 pg.wait_for_function("ink6.length===2")
 old=pg.evaluate("ink6[1].groupId")
 pg.get_by_role('button',name='Lasso gruppieren',exact=True).click()
 pg.mouse.move(x-15,y-10);pg.mouse.down()
 for xy in [(x+96,y-10),(x+96,y+45),(x-15,y+45),(x-15,y-10)]:pg.mouse.move(*xy,steps=4)
 pg.mouse.up()
 pg.wait_for_function("([old])=>ink6[1].groupId!==old",arg=[old])
 print('PASS: opt-in brace suggestion with original vector data and lasso regrouping.')
 b.close()
