"""Psalm 2 study workflow with real pointer input and browser-generated PDF."""
import argparse
import json
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from browser_support import OUT, launch, open_app

HERE = Path(__file__).resolve().parent
FIXTURE = json.loads((HERE/'fixtures/psalm-2.json').read_text())
HEBREW = {'chapters':[{'chapter':1,'verses':[{'number':5,'text':'Denn zu welchem Engel hat er jemals gesagt: Du bist mein Sohn, heute habe ich dich gezeuget?'}]}]}
KEY = 'Ps:2:1'
PROFILES = [(320,568),(360,640),(393,850),(412,915),(568,320),(915,412),(768,1024),(1024,768),(1280,800),(1366,768),(1440,900),(1920,1080),(2560,1440)]

def load_psalm(pg):
    pg.evaluate("""async ({ps,heb})=>{await dbPut('Ps',ps);await dbPut('Heb',heb);
      primary='luth1912';pos={id:'Ps',c:2};bookPrefs.scope='chapter';bookPrefs.format='A5';
      bookPrefs.view='page';bookPrefs.columns=1;bookPrefs.font=18;go('book');}""",{'ps':FIXTURE,'heb':HEBREW})
    pg.wait_for_selector('#bookPreview [data-ink-key="Ps:2:1"]')

def word_position(pg,selector,quote):
    return pg.evaluate("""([selector,quote])=>{
     const e=document.querySelector(selector),sheet=e.closest('.r5-sheet'),b=inkBox6(sheet);
     const w=a8Words(e,b).find(x=>x.quote===quote),r=w.rects[0];
     return [b.r.x+(r.x+r.w/2)*b.sx,b.r.y+(r.y+r.h/2)*b.sy];
    }""",[selector,quote])

def track(pg):
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)))
    return errors

def profile(browser,w,h):
    touch=w<=1024
    pg=browser.new_page(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch)
    pg.set_default_timeout(5000)
    errors=track(pg);open_app(pg);load_psalm(pg)
    if w==412:pg.evaluate("document.documentElement.dataset.theme='dark'")
    x,y=word_position(pg,'#bookPreview [data-ink-key="Ps:2:1"]','Warum')
    tap=pg.touchscreen.tap if touch else pg.mouse.click
    tap(x,y);assert not pg.locator('#verse-focus').is_visible()
    tap(x,y);pg.locator('#verse-focus').wait_for()
    if w in (393,412,768,1366):
        pg.screenshot(animations='disabled',path=OUT/f'v13-focus-{w}.png')
    measured=pg.evaluate("""()=>({dock:$('inkToolbar6').getBoundingClientRect().height,
      viewport:$('vf-viewport').getBoundingClientRect().height,overflow:document.documentElement.scrollWidth-innerWidth,
      modal:$('verse-focus').matches(':modal')})""")
    assert measured['dock']<=150 and measured['viewport']>45 and measured['overflow']<=1 and measured['modal'],measured
    if w in (393,768):
        # Touch selection and a personal comment in the same study workflow.
        pg.evaluate("t9Mode('select')")
        x,y=word_position(pg,'.vf-verse','Warum')
        pg.touchscreen.tap(x,y)
        pg.evaluate("inkTool6('brace-down')")
        assert pg.evaluate("ink6.some(s=>s.semantic?.mode==='brace-down'&&s.key==='Ps:2:1')")
        pg.get_by_role('button',name='Notizen & Verweise').click()
        edit(pg,'comment','Mobil am Text','Auf dem Tablet oder Handy geschrieben.')
        pg.screenshot(animations='disabled',path=OUT/f'v13-workflow-{w}.png')
    pg.keyboard.press('Escape');pg.locator('#verse-focus').wait_for(state='hidden')
    pg.wait_for_function('!verseFocus&&!history.state?.verseFocus')
    if w in (393,768):
        pg.reload();pg.wait_for_function('WL7.ready')
        assert pg.evaluate("studyRows('Ps:2:1','comment').length===1")
        assert pg.evaluate("inkFor6('Ps:2:1').length===1")
    assert not errors,errors
    pg.close()
    return {'size':[w,h],'touch':touch,'status':'PASS',**measured}

def edit(pg,kind,title,text,targets=None,anchor=None):
    pg.get_by_role('button',name='Kommentar hinzufügen' if kind=='comment' else 'Parallelstelle hinzufügen',exact=True).click()
    editor=pg.locator('#study-edit')
    editor.get_by_label('Thema' if kind=='xref' else 'Titel',exact=True).fill(title)
    editor.get_by_label('Text',exact=True).fill(text)
    if targets:
        first,_,rest=targets.partition('; ')
        editor.get_by_role('button',name='Bibelstellenbrowser').click()
        pg.locator('#bookQuery').fill(first)
        pg.locator('#bookQuery').press('Enter')
        field=editor.locator('[name=targets]')
        assert field.input_value()=='Hebräer 1,5'
        field.fill(field.input_value()+('; '+rest if rest else ''))
    if anchor:editor.get_by_label('Textbezug').select_option(anchor)
    editor.get_by_role('button',name='Speichern',exact=True).click()
    editor.wait_for(state='hidden')

def workflow(browser,standalone=None):
    pg=browser.new_page(accept_downloads=True,viewport={'width':1366,'height':900})
    pg.set_default_timeout(6000);errors=track(pg)
    if standalone:
        pg.route('https://**/*',lambda r:r.abort());pg.goto(standalone.resolve().as_uri());pg.wait_for_function('WL7.ready')
    else:open_app(pg)
    load_psalm(pg)
    xy=word_position(pg,'#bookPreview [data-ink-key="Ps:2:1"]','Heiden,')
    pg.mouse.dblclick(*xy);pg.locator('#verse-focus').wait_for()
    sheet=pg.locator('.vf-sheet').bounding_box()
    cdp=pg.context.new_cdp_session(pg)
    for i in range(10):
        x,y=sheet['x']+52+i*13,sheet['y']+53
        cdp.send('Input.dispatchMouseEvent',{'type':'mousePressed','x':x,'y':y,'button':'left','buttons':1,'clickCount':1,'pointerType':'pen','force':.5})
        for j in range(1,9):
            cdp.send('Input.dispatchMouseEvent',{'type':'mouseMoved','x':x+j*2,'y':y+j*23,'buttons':1,'pointerType':'pen','force':.5+j/30})
        cdp.send('Input.dispatchMouseEvent',{'type':'mouseReleased','x':x+16,'y':y+184,'button':'left','buttons':0,'clickCount':1,'pointerType':'pen'})
    pg.wait_for_function('personalStore.dirty===0 && ink6.length===10')
    baseline=pg.evaluate('JSON.stringify(ink6)')
    pg.evaluate("t9Mode('select')")
    for quote in ['toben','die','Heiden,']:
        pg.mouse.click(*word_position(pg,'.vf-verse',quote))
    pg.evaluate("inkTool6('brace-up')")
    mark=pg.evaluate("ink6.find(s=>s.semantic?.mode==='brace-up')")
    assert mark['semantic']['targets'][0]['ranges'][0]['quote']=='toben die Heiden,',mark
    assert mark['inkGroup']==json.loads(baseline)[0]['groupId']
    for tool,word in [('marker','Warum'),('circle','Völker'),('wave','reden'),('underline','vergeblich?')]:
        pg.evaluate("t9Mode('select')")
        pg.mouse.click(*word_position(pg,'.vf-verse',word))
        pg.evaluate("tool=>inkTool6(tool)",tool)
    assert pg.evaluate("ink6.filter(s=>!!s.semantic).length") == 5
    assert pg.locator('.vf-inspector details.vf-marks .ink-preview').count() == 0
    if not pg.locator("#vf-inspector").is_visible():pg.get_by_role("button",name="Notizen & Verweise").click()
    edit(pg,'comment','Beobachtung zu den Heiden','Ein persönlicher Studienkommentar zu Psalm 2.',anchor=mark['id'])
    edit(pg,'comment','Anwendung','Eine zweite Notiz zum selben Vers.')
    edit(pg,'xref','Manueller Testverweis','Eigener Vergleich im Test.','Hebr 1,5; Ps 2,7–9',mark['id'])
    pg.screenshot(animations='disabled',path=OUT/'v13-psalm2-focus.png')
    last=pg.locator('#verse-focus').get_by_role('button',name='Schließen',exact=True)
    last.click();pg.wait_for_function('!verseFocus')
    # A small print-style reference at the verse opens a preview without navigating.
    selector=pg.get_by_role('button',name='Vorschau Hebräer 1,5 · persönlich').first
    selector.click();pg.get_by_text('Denn zu welchem Engel',exact=False).first.wait_for()
    pg.screenshot(animations='disabled',path=OUT/'v13-psalm2-reference.png')
    assert pg.evaluate("pos.id==='Ps' && pos.c===2")
    assert pg.evaluate("studyRows('Heb:1:5','xref').length===1")
    pg.get_by_role('button',name='Im Zusammenhang öffnen').click()
    pg.wait_for_function("pos.id==='Heb'")
    pg.go_back();pg.wait_for_selector('#bookPreview [data-ink-key="Ps:2:1"]')
    for font,columns,view,fmt in [(14,2,'stack','A5'),(17,1,'spread','A4'),(18,1,'flow','A5'),(18,1,'page','A5')]:
        pg.evaluate("""([font,columns,view,fmt])=>{
          Object.assign(bookPrefs,{font,columns,view,format:fmt});compose5({c:2,n:1});
        }""",[font,columns,view,fmt])
        assert pg.evaluate("JSON.stringify(ink6.filter(s=>!s.semantic))")==baseline
        assert pg.locator('#bookPreview .ink-layer path').count()>=1
        assert pg.get_by_role('button',name='Randnotizen und Parallelstellen zu Psalmen 2,1').first.is_visible()
    pg.evaluate("bookPrefs.face='Arial';bookPrefs.leading=1.55;bookPrefs.margin=15;compose5({c:2,n:1})")
    assert pg.evaluate("JSON.stringify(ink6.filter(s=>!s.semantic))")==baseline
    pg.evaluate("bookPrefs.face='Georgia';bookPrefs.leading=1.42;bookPrefs.margin=12;compose5({c:2,n:1})")
    assert pg.evaluate("""() => {
      const a=ink6.find(s=>s.semantic?.mode==='brace-up').semantic.targets[0],r=a.ranges[0];
      return resolveStudyTarget(a,'Vorwort. '+a.text).ranges[0].start===r.start+9 &&
        resolveStudyTarget(a,a.text+' '+a.text)===null &&
        resolveStudyTarget(a,a.text.replace('Heiden','Nationen'))===null;
    }""")
    pg.screenshot(animations='disabled',path=OUT/'v13-psalm2-book.png')
    pg.evaluate("openStudyMargin('Ps:2:1')")
    pg.get_by_role('button',name='Original anzeigen',exact=True).click()
    assert pg.locator('#ink-original path').count()==10
    pg.keyboard.press('Escape');pg.keyboard.press('Escape')
    for fmt in ['A5','A4']:
        pg.evaluate("""async fmt=>{bookPrefs.format=fmt;compose5({c:2,n:1});window.print=()=>{}; await printStudy('chapter',true);}""",fmt)
        count=pg.locator('.study-print-ready > .study-output-page').count()
        assert count>=2
        assert pg.locator('.study-print-ready .study-appendix path').count()==10
        assert pg.locator('.study-print-ready .book-sheet .ink-layer path').count()>=1
        pg.pdf(path=OUT/f'v13-psalm2-{fmt}.pdf',prefer_css_page_size=True,print_background=True)
    pg.evaluate("openStudyExport()")
    d=pg.locator('#study-export')
    d.locator('[name=format]').select_option('png');d.locator('[name=dpi]').select_option('300')
    with pg.expect_download() as exported:
        d.get_by_role('button',name='Export starten').click()
    filename=exported.value.suggested_filename
    file=OUT/filename;exported.value.save_as(file)
    with ZipFile(file) as z:
        assert len(z.namelist())>=2 and z.testzip() is None
        for name in z.namelist():(OUT/('v13-psalm2-'+name)).write_bytes(z.read(name))
    pg.keyboard.press('Escape')
    for fmt in ('jpeg','svg'):
        pg.evaluate("openStudyExport()")
        d=pg.locator('#study-export');d.locator('[name=format]').select_option(fmt)
        d.locator('[name=scope]').select_option('page')
        d.locator('[name=annotations]').uncheck()
        with pg.expect_download() as single:
            d.get_by_role('button',name='Export starten').click()
        path=OUT/('v13-psalm2-clean.'+fmt);single.value.save_as(path)
        if fmt=='svg':assert 'foreignObject' in path.read_text() and 'Studiennotizen' not in path.read_text()
        else:assert path.read_bytes().startswith(b'\xff\xd8')
        pg.keyboard.press('Escape')
    pg.evaluate("studyEditionDialog()")
    ed=pg.locator('#study-editions');ed.get_by_label('Name der Studienausgabe').fill('Psalmstudium')
    ed.get_by_role('button',name='Layout fixieren',exact=True).click()
    try:ed.get_by_text('Psalmstudium',exact=True).wait_for(timeout=12000)
    except Exception as e:raise AssertionError(ed.inner_text()) from e
    edition=pg.evaluate("[...studyObjects.values()].find(x=>x.type==='edition')")
    pg.evaluate("openStudyOriginal([...studyObjects.values()].find(x=>x.type==='edition'))")
    pg.wait_for_function("document.querySelector('#study-original img')?.naturalWidth>0")
    pg.screenshot(animations='disabled',path=OUT/'v13-original.png');pg.keyboard.press('Escape');pg.keyboard.press('Escape')
    package=json.loads(pg.evaluate("JSON.stringify(studyExchange(new Set(['Ps:2:1','Ps:2:7']),true,[...studyObjects.values()].find(r=>r.type==='edition').id))"))
    assert package['objects'] and edition['pages']
    duplicate=pg.evaluate("(data)=>mergeStudyExchange(data)",package)
    assert duplicate['added']==0 and duplicate['conflicts']==0,duplicate
    restored=browser.new_page(viewport={'width':393,'height':850});open_app(restored)
    report=restored.evaluate("(data)=>mergeStudyExchange(data)",package)
    assert report['added']>=14,report
    conflict=restored.evaluate("""async data=>{
      data.objects.find(r=>r.type==='comment').text='Konflikttext';
      return await mergeStudyExchange(data);
    }""",package)
    assert conflict['conflicts']==1 and conflict['added']==0
    restored.reload();restored.wait_for_function('WL7.ready')
    assert restored.evaluate('ink6.length')==15
    assert restored.evaluate("([...studyObjects.values()].find(r=>r.type==='edition') && [...studyObjects.values()].filter(r=>r.type==='comment').length)") == 2
    assert not errors,errors
    restored.close();pg.close()

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--standalone',type=Path)
    args=parser.parse_args()
    with sync_playwright() as p:
        browser=launch(p)
        workflow(browser,args.standalone)
        rows=[profile(browser,w,h) for w,h in PROFILES]
        (OUT/'v13-matrix.json').write_text(json.dumps({'browser':browser.version,'profiles':rows},indent=2))
        print('PASS: Psalm 2, 10 pen strokes, word brace, comments, references, reflow, PDF and PNG, snapshots, merge, reload.')
        browser.close()
