from browser_support import launch,open_app,OUT
from playwright.sync_api import sync_playwright
import json

with sync_playwright() as p:
    browser=launch(p);ctx=browser.new_context(viewport={'width':1366,'height':768},has_touch=True)
    pg=ctx.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));open_app(pg)
    pg.evaluate("""async()=>{primary='luth1912';pos={id:'John',c:1};await dbPut('John',{chapters:[{chapter:1,verses:[{number:17,text:'Gesetz und Gesetz. Jesus Christus.'},{number:18,text:'Eine zweite Zeile zum Markieren.'}]}]});bookPrefs.scope='chapter';bookPrefs.view='page';go('book')}""")
    pg.wait_for_selector('#bookPreview [data-ink-key]')
    pg.get_by_role('button',name='Stiftpalette öffnen').click()
    def point(word,index=0):
        return pg.evaluate("""([q,index])=>{const sh=document.querySelector('.r5-sheet'),box=inkBox6(sh),v=sh.querySelector('[data-ink-key]'),w=a8Words(v,box).filter(w=>w.quote===q)[index],r=w.rects[0];return {x:box.r.left+(r.x+r.w/2)*box.sx,y:box.r.top+(r.y+r.h/2)*box.sy}}""",[word,index])
    def click(word):
        xy=point(word);pg.mouse.click(xy['x'],xy['y'])
    pg.get_by_role('button',name='Wellenlinie',exact=True).click();click('Gesetz');click('Gesetz.')
    assert pg.evaluate("ink6.filter(s=>s.semantic?.mode==='wave').length===2")
    pg.get_by_role('button',name='Auswahl',exact=False).filter(has_text='Auswahl').first.click()
    click('Jesus');click('Christus.')
    pg.get_by_role('button',name='Textmarker',exact=True).click()
    assert pg.evaluate("ink6.at(-1).semantic.targets[0].ranges[0].quote==='Jesus Christus.'")
    pg.evaluate("t9Mode('words');d11Precision('char');inkTool6('underline')")
    click('Jesus');assert pg.evaluate("ink6.at(-1).semantic.targets[0].ranges[0].quote.length===1")
    pg.get_by_role('button',name='Rückgängig',exact=True).click();assert pg.evaluate("ink6.length===3")
    pg.get_by_role('button',name='Wiederholen',exact=True).click();assert pg.evaluate("ink6.length===4")
    pg.get_by_role('button',name='Freihand',exact=True).click()
    xy=point('Gesetz');x,y=xy['x'],xy['y'];cdp=ctx.new_cdp_session(pg)
    def pen(event,x,y,buttons=1):
        cdp.send('Input.dispatchMouseEvent',dict(type=event,x=x,y=y,button='left' if event!='mouseMoved' else 'none',buttons=buttons,pointerType='pen',force=.64))
    pen('mousePressed',x,y-20);pen('mouseMoved',x+12,y-28);pen('mouseMoved',x+25,y-18);pen('mouseReleased',x+28,y-17,0)
    assert pg.evaluate("ink6.at(-1).kind==='margin' && ink6.at(-1).points.length>=3 && ink6.at(-1).pressure.length>=1")
    stored=pg.evaluate("JSON.stringify(ink6)")
    pg.evaluate("pref5('format','A4');pref5('columns',1);pref5('font',24);pref5('margin',17);inkZoom6(3.5);inkZoom6(1)")
    assert pg.evaluate("JSON.stringify(ink6)")==stored
    pg.evaluate("bookVersion('elb1905')");pg.wait_for_timeout(100)
    assert pg.locator('#bookPreview .ink-layer path').count()==0
    pg.wait_for_function('!personalStore.dirty');pg.reload();pg.wait_for_function('WL7.ready')
    assert pg.evaluate("JSON.stringify(ink6)")==stored
    pg.evaluate("go('library')")
    # A long editorial paragraph crossing pages must retain every UTF-16 offset.
    geometry=pg.evaluate("""async()=>{const text=('Ähre, Öl und Wort: '+String.fromCodePoint(0x1f331)+' lange Wörter in einer Studienausgabe. ').repeat(130);
    await wl7Import(new File([JSON.stringify({works:[{id:'lang',title:'Buchsatzprobe',chapters:[{id:'1',sections:[{id:'1',text}]}]}]})],'probe.json'));
    wl7Enter('doc7_lang',1,1,'book');while(!r5.loaded)await new Promise(r=>setTimeout(r,10));
    bookPrefs.format='A5';bookPrefs.columns=2;bookPrefs.view='stack';compose5({c:1,n:1});
    let fragments=r5.pages.flat(2).filter(u=>u.kind==='verse'), cursor=0;
    for(const f of fragments){if(f.start!==cursor)throw Error('Offsetlücke');cursor+=f.text.length}
    const s=[...document.querySelectorAll('#bookPreview [data-ink-key]')].find(e=>e.fragmentStart>0), sh=s.closest('.r5-sheet'),box=inkBox6(sh),word=a8Words(s,box)[1];
    inkTool6('wave');t9Apply([{...word,text:a8Text(s).text,key:s.dataset.inkKey,s:sh,e:s,version:primary}]);
    return {pages:r5.pages.length,lossless:fragments.map(f=>f.text).join('')===text.trim(),clipped:[...document.querySelectorAll('#bookPreview .sheet-column')].some(c=>c.scrollHeight>c.clientHeight+2),exact:ink6.at(-1).semantic.targets[0].ranges[0].start===word.start&&word.start>s.fragmentStart};}""")
    assert geometry['pages']>1 and geometry['lossless'] and geometry['exact'] and not geometry['clipped'],geometry
    pg.screenshot(path=OUT/'seitenfolge-langer-abschnitt.png')
    for mode in ['page','spread','flow']:
        pg.evaluate("(mode)=>pref5('view',mode)",mode);pg.wait_for_timeout(100)
        pg.screenshot(path=OUT/('buch-'+mode+'.png'))
    pg.evaluate("pref5('view','spread');inkToggle6(true)")
    for z in [1,2,3.5,5]:
        pg.evaluate('(z)=>inkZoom6(z)',z);pg.evaluate("d11Pan('right')")
        assert pg.evaluate("Math.abs($('bookPreview').scrollWidth-$('bookPreview').clientWidth-$('bookPreview').scrollLeft)<2")
        pg.evaluate("d11Pan('left')");assert pg.evaluate("$('bookPreview').scrollLeft===0")
    pg.evaluate("inkZoom6(1);window.print=()=>{};printStudy('range',true)");pg.emulate_media(media='print')
    assert pg.locator('.study-print-ready .r5-sheet').count()>1 and not pg.locator('#inkToolbar6').is_visible()
    assert not errors,errors
    print(json.dumps(geometry,ensure_ascii=False));browser.close()
