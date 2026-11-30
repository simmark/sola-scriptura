"""Complete inductive study journeys with real browser input and exports."""
import argparse
import json
import struct
from pathlib import Path
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

from browser_support import OUT, launch, open_app
from test_study13 import FIXTURE, HEBREW, track, word_position

PETER = json.loads((Path(__file__).parent/'fixtures/1-petrus-5.json').read_text())
parser = argparse.ArgumentParser()
parser.add_argument('--standalone', type=Path)
args = parser.parse_args()
OUTPUT = OUT/'inductive'
OUTPUT.mkdir(exist_ok=True)

def init(pg):
    if args.standalone:
        pg.route('https://**/*',lambda r:r.abort())
        pg.goto(args.standalone.resolve().as_uri())
        pg.wait_for_function('WL7.ready')
    else:
        open_app(pg)
    pg.evaluate("""async ([ps,pet,heb])=>{
      await dbPut('Ps',ps);await dbPut('1Pet',pet);await dbPut('Heb',heb);
      primary='luth1912';Object.assign(bookPrefs,{font:18,format:'A5',columns:1,view:'page'});
    }""",[FIXTURE,PETER,HEBREW])

def project(pg,title,passage,key):
    back=pg.get_by_role('button',name='← Projekte',exact=True)
    (back if back.is_visible() else pg.get_by_role('button',name='Induktiv',exact=True)).click()
    if title=='Königtum in Psalm 2':pg.screenshot(animations='disabled',path=OUTPUT/'Induktiv-Projekte.png')
    pg.get_by_role('button',name='Neues Studienprojekt').click()
    d=pg.locator('#inductive-project-editor')
    d.get_by_label('Projektname').fill(title)
    d.get_by_label('Startstelle').fill(passage)
    d.get_by_role('button',name='Projekt speichern').click()
    pg.wait_for_selector(f'#bookPreview [data-ink-key="{key}"]')
    pg.get_by_role('group',name='Schlüsselwortsymbole').wait_for()
    assert pg.evaluate('inductiveProject().title')==title

def mark(pg,symbol,sequence,tap=None):
    dock=pg.locator('#inkToolbar6')
    dock.get_by_role('button',name=symbol,exact=True).click()
    for key,word in sequence:
        selector=f'#bookPreview [data-ink-key="{key}"]'
        pg.locator(selector).first.scroll_into_view_if_needed()
        xy=word_position(pg,selector,word)
        (tap or pg.mouse.click)(*xy)
    pg.wait_for_function('T9.pending.size>0')
    dock.get_by_role('button',name='Markieren · ',exact=False).click()

def pen_path(pg,points):
    cdp=pg.context.new_cdp_session(pg)
    for i,(x,y) in enumerate(points):
        kind='mousePressed' if i==0 else 'mouseReleased' if i==len(points)-1 else 'mouseMoved'
        buttons=0 if kind=='mouseReleased' else 1
        cdp.send('Input.dispatchMouseEvent',{'type':kind,'x':x,'y':y,'button':'none' if kind=='mouseMoved' else 'left',
            'buttons':buttons,'clickCount':1,'pointerType':'pen','force':.57 if buttons else 0})
    cdp.detach()

def entry(pg,d,category,value):
    d.get_by_role('button',name=category,exact=True).click()
    editor=pg.locator('#inductive-entry-editor')
    editor.locator('[name=text]').fill(value)
    editor.get_by_role('button',name='Eintrag speichern').click()
    editor.wait_for(state='hidden')

def close(d):
    d.get_by_role('button',name='Schließen',exact=True).click()

def export_image(pg,format,tag):
    pg.evaluate('openStudyExport()')
    d=pg.locator('#study-export')
    d.locator('[name=format]').select_option(format)
    if format=='png':d.locator('[name=dpi]').select_option('300')
    with pg.expect_download(timeout=20_000) as pending:
        d.get_by_role('button',name='Export starten').click()
    path=OUTPUT/f'{tag}-{format}.zip'
    pending.value.save_as(path)
    with ZipFile(path) as zipped:
        assert len(zipped.namelist())>=2
        if format=='png':
            width,height=struct.unpack('>II',zipped.read(zipped.namelist()[0])[16:24])
            assert (width,height)==(1748,2480),(width,height)
        if format=='svg':
            all_pages='\n'.join(zipped.read(name).decode() for name in zipped.namelist())
            assert 'data-inductive-symbol' in all_pages
            assert 'Königtum und Widerstand' in all_pages and 'Ein Kommentar zum ersten Vers.' in all_pages
        zipped.extractall(OUTPUT/f'{tag}-{format}')
    close(d)

def run_desktop(browser):
    pg=browser.new_page(viewport={'width':1440,'height':960},accept_downloads=True)
    pg.set_default_timeout(7000);errors=track(pg)
    init(pg)
    project(pg,'Königtum in Psalm 2','Ps 2,1','Ps:2:1')
    mark(pg,'Gott',[('Ps:2:1','Warum'),('Ps:2:1','toben'),('Ps:2:2','Die')])
    assert pg.evaluate("ink6[0].semantic.targets.map(t=>t.ranges[0].quote)")==['Warum toben','Die']
    mark(pg,'Glaube',[('Ps:2:1','Warum')],lambda x,y:pen_path(pg,[(x,y),(x,y)]))
    assert pg.evaluate("ink6.length") == 2
    pg.get_by_role('button',name='Symbolbibliothek öffnen').click()
    pg.get_by_role('button',name='Eigenes Symbol',exact=True).click()
    editor=pg.locator('#inductive-symbol-editor')
    editor.get_by_label('Name',exact=True).fill('Königssiegel')
    pad=editor.locator('.inductive-drawing-pad').bounding_box()
    x,y=pad['x'],pad['y']
    pen_path(pg,[(x+36,y+47),(x+70,y+81),(x+123,y+45),(x+167,y+93)])
    editor.get_by_role('button',name='Symbol speichern').click()
    editor.wait_for(state='hidden')
    library=pg.locator('#inductive-symbol-library')
    library.get_by_role('button',name='Königssiegel',exact=True).wait_for()
    library.get_by_role('button',name='Favorit Königssiegel').click()
    with pg.expect_download() as pending:
        library.get_by_role('button',name='Bibliothek exportieren').click()
    symbols=OUTPUT/'Psalm-2-Symbole.json';pending.value.save_as(symbols)
    close(library)
    mark(pg,'Königssiegel',[('Ps:2:1','Heiden,')])
    work=pg.locator('#inductive-workbench')
    pg.get_by_role('button',name='Studienwerkzeuge',exact=True).click()
    entry(pg,work,'Kapitelthema','Königtum und Widerstand')
    entry(pg,work,'Abschnitt','Die Völker erheben sich')
    entry(pg,work,'Wer?','Wer erhebt sich gegen den Gesalbten?')
    entry(pg,work,'Beobachtung','Zwei Gruppen werden genannt.')
    entry(pg,work,'Gegensatz','Völker und Gesalbter')
    entry(pg,work,'Anwendung','Auf Gottes Zusage vertrauen.')
    work.get_by_role('button',name='Kommentar',exact=True).click()
    card=pg.locator('#study-edit')
    card.get_by_label('Titel',exact=True).fill('Psalm 2 – Kommentar')
    card.get_by_label('Text',exact=True).fill('Ein Kommentar zum ersten Vers.')
    card.get_by_role('button',name='Speichern',exact=True).click()
    card.wait_for(state='hidden')
    work.get_by_role('button',name='Parallelstelle',exact=True).click()
    card.get_by_label('Thema',exact=True).fill('Der Sohn')
    card.locator('[name=targets]').fill('Hebr 1,5; Ps 2,7')
    card.get_by_role('button',name='Speichern',exact=True).click()
    card.wait_for(state='hidden')
    work.get_by_role('button',name='Schlüsselwortsuche',exact=True).click()
    keywords=pg.locator('#inductive-keywords')
    keywords.get_by_label('Suchbegriffe').fill('Gott; Könige')
    keywords.get_by_label('Fürwörter im Kontext').check()
    keywords.get_by_role('button',name='Vorkommen finden').click()
    keywords.locator('.inductive-hit').first.wait_for()
    assert keywords.get_by_text('Fürwort im Kontext · Bezug prüfen').count()
    keywords.locator('.inductive-hit input').first.check()
    keywords.get_by_role('button',name='Auswahl bestätigen').click()
    pg.wait_for_function('ink6.length===4')
    close(keywords)
    work.get_by_role('button',name='Studienlisten').click()
    lists=pg.locator('#inductive-lists')
    lists.get_by_role('button',name='Gott · 2',exact=True).click()
    auto=pg.locator('#inductive-auto')
    auto.get_by_role('button',name='Als bearbeitbare Liste speichern').click()
    saved=pg.locator('#inductive-list-view')
    saved.locator('li').first.wait_for()
    assert saved.locator('li').count()>=2
    saved.locator('li').first.get_by_role('button',name='Bearbeiten',exact=True).click()
    list_item=pg.locator('#inductive-list-item')
    list_item.get_by_label('Art',exact=True).select_option('Beobachtung')
    list_item.get_by_label('Listentext').fill('Beobachtung am Text')
    list_item.get_by_role('button',name='Listeneintrag speichern').click()
    saved.get_by_text('Beobachtung am Text',exact=False).wait_for()
    saved.locator('li').first.get_by_role('button',name='Psalmen 2,1').click()
    pg.wait_for_function("!$('inductive-workbench').open && r5.loaded && page==='book'")
    pg.get_by_role('button',name='Vorschau Hebräer 1,5 · persönlich').click()
    preview=pg.locator('#study-reference-preview')
    preview.get_by_text('Denn zu welchem Engel',exact=False).wait_for()
    pg.keyboard.press('Escape')
    pg.evaluate("P9.selectedVerse='Ps:2:1';openVerseFocus('Ps:2:1',true)")
    d=pg.locator('#verse-focus');d.wait_for()
    d.get_by_role('button',name='Stiftpalette wechseln').click()
    pg.evaluate("inkTool6('free');t9Mode('free')")
    sheet=pg.locator('.vf-sheet').bounding_box();x,y=sheet['x']+55,sheet['y']+55
    pen_path(pg,[(x,y+18),(x+14,y),(x+25,y+20),(x+42,y+10),(x+59,y+19)])
    pg.wait_for_function("ink6.length===5 && personalStore.dirty===0")
    pg.screenshot(animations='disabled',path=OUTPUT/'Psalm-2-Desktop-Fokus.png')
    close(d);pg.wait_for_function('!verseFocus')
    baseline=pg.evaluate('JSON.stringify(ink6)')
    for font,fmt,view in [(14,'A5','spread'),(17,'A4','page'),(18,'A5','flow'),(18,'A5','page')]:
        pg.evaluate("""([font,format,view])=>{
          Object.assign(bookPrefs,{font,format,view});compose5({c:2,n:1})
        }""",[font,fmt,view])
        assert pg.evaluate('JSON.stringify(ink6)')==baseline
        assert pg.locator('#bookPreview [data-inductive-symbol=god]').count()>=2
        assert pg.locator('#bookPreview .inductive-chapter-heading').first.inner_text()=='Königtum und Widerstand'
    pg.get_by_role('button',name='Symbole',exact=True).click()
    pg.screenshot(animations='disabled',path=OUTPUT/'Psalm-2-Desktop-Lesen.png')
    if not args.standalone:
        pg.evaluate("async()=>{window.print=()=>{};await printStudy('chapter',true)}")
        assert pg.locator('.study-print-ready .study-appendix').count()
        assert pg.locator('.study-print-ready [data-inductive-symbol]').count()>=5
        pg.pdf(path=OUTPUT/'Psalm-2.pdf',print_background=True,prefer_css_page_size=True)
        pg.evaluate('finishStudyPrint()')
        for fmt in ('png','jpeg','svg'):
            export_image(pg,fmt,'Psalm-2')
        with pg.expect_download() as pending:
            pg.get_by_role('button',name='Studienwerkzeuge',exact=True).click()
            work.get_by_role('button',name='Projekt exportieren').click()
        package=OUTPUT/'Psalm-2-Studienpaket.json';pending.value.save_as(package)
        close(work)
        assert pg.evaluate("studyObjects.size>=10")
        pg.wait_for_function("async()=>{await navigator.serviceWorker.ready;return !!navigator.serviceWorker.controller}")
        pg.context.set_offline(True)
        pg.reload(); pg.wait_for_function("r5.loaded&&!!inductiveProject()")
        assert pg.evaluate('JSON.stringify(ink6)')==baseline
        snapshot=pg.evaluate('c11Snapshot()')
        assert snapshot['studyObjects'] and snapshot['ink6'] and snapshot['inductiveProjectId']
        (OUTPUT/'Psalm-2-Sicherung.json').write_text(json.dumps(snapshot,ensure_ascii=False,indent=2))
        pg.context.set_offline(False)
        project(pg,'Unabhängiges Projekt','Ps 2,1','Ps:2:1')
        assert pg.evaluate("inkFor6('Ps:2:1').length===0")
        assert pg.locator('.inductive-chapter-heading').count()==0
        pg.get_by_role('button',name='Symbolbibliothek öffnen').click()
        library=pg.locator('#inductive-symbol-library')
        library.locator('input[type=file]').set_input_files(symbols)
        library.get_by_text('1 Symbole hinzugefügt').wait_for()
        assert pg.evaluate("inductiveSymbols().some(s=>s.title==='Königssiegel')")
        close(library)
        pg.once('dialog',lambda d:d.accept())
        with pg.expect_navigation():
            pg.evaluate("data=>{void restoreAll5(new File([JSON.stringify(data)],'test-sicherung.json'))}",snapshot)
        pg.wait_for_function("r5.loaded&&inductiveProject()?.title==='Königtum in Psalm 2'")
        assert pg.evaluate('JSON.stringify(ink6)')==baseline
        fresh=browser.new_page(accept_downloads=True);fresh.set_default_timeout(7000);init(fresh)
        fresh.get_by_role('button',name='Induktiv',exact=True).filter(visible=True).click()
        fresh.get_by_text('Studienpaket importieren',exact=True).first.click()
        fresh.locator('[name=inductive-import]').set_input_files(package)
        fresh.get_by_role('button',name='Importieren',exact=True).click()
        fresh.get_by_role('button',name='Studie öffnen').click()
        fresh.wait_for_selector('#bookPreview [data-inductive-symbol=god]')
        assert fresh.evaluate("ink6.length===5 && inductiveSymbols().some(s=>s.title==='Königssiegel')")
        fresh.close()
    assert not errors,errors
    pg.close()

def run_touch(browser, width,height,suffix):
    pg=browser.new_page(viewport={'width':width,'height':height},has_touch=True,is_mobile=True)
    pg.set_default_timeout(7000);errors=track(pg);init(pg)
    project(pg,'Demut in 1. Petrus','1Petr 5,5','1Pet:5:5')
    words=pg.evaluate("""()=>a8Words(document.querySelector('[data-ink-key="1Pet:5:5"]'),
       inkBox6(document.querySelector('[data-ink-key="1Pet:5:5"]').closest('.r5-sheet'))).map(w=>w.quote)""")
    target=next(w for w in words if w.startswith('Gott'))
    mark(pg,'Gott',[('1Pet:5:5',target)],pg.touchscreen.tap)
    grace=next(w for w in words if w.startswith('Gnade'))
    mark(pg,'Gnade',[('1Pet:5:5',grace)],pg.touchscreen.tap)
    pg.wait_for_function("inkFor6('1Pet:5:5').length===2")
    assert pg.locator('#bookPreview .inductive-underlay [data-inductive-symbol=grace]').count()
    bounds=pg.evaluate("""()=>({dock:$('inkToolbar6').getBoundingClientRect().height,
      rows:$('inkToolbar6').querySelectorAll('.inductive-dock-line').length,overflow:document.documentElement.scrollWidth-innerWidth})""")
    assert bounds['rows']==2 and bounds['dock']<=120 and bounds['overflow']<=1,bounds
    assert pg.locator('[data-ink-key="1Pet:5:5"]').evaluate(
        "e=>getComputedStyle(e).webkitTapHighlightColor==='rgba(0, 0, 0, 0)'")
    pg.screenshot(animations='disabled',path=OUTPUT/f'1-Petrus-5-{suffix}-Lesen.png')
    pg.get_by_role('button',name='Studienwerkzeuge',exact=True).click()
    work=pg.locator('#inductive-workbench')
    entry(pg,work,'Kapitelthema','Demut und Wachsamkeit')
    entry(pg,work,'Vergleich','Ein brüllender Löwe als Vergleich.')
    pg.screenshot(animations='disabled',path=OUTPUT/f'1-Petrus-5-{suffix}-Studio.png')
    close(work)
    assert pg.locator('.inductive-chapter-heading').first.inner_text()=='Demut und Wachsamkeit'
    if suffix=='Tablet':
        pg.evaluate("async()=>{bookPrefs.format='A4';compose5({c:5,n:5});window.print=()=>{};await printStudy('chapter',true)}")
        assert pg.locator('.study-print-ready .inductive-underlay [data-inductive-symbol=grace]').count()
        pg.pdf(path=OUTPUT/'1-Petrus-5-A4.pdf',print_background=True,prefer_css_page_size=True)
        pg.evaluate('finishStudyPrint()')
    assert not errors,errors
    pg.close()

with sync_playwright() as playwright:
    browser=launch(playwright)
    run_desktop(browser)
    if not args.standalone:
        run_touch(browser,393,852,'Smartphone')
        run_touch(browser,820,1050,'Tablet')
    print('PASS: Psalm 2 and 1 Peter 5 inductive study, semantic symbols, project files, reflow and real pointer events.')
    browser.close()
