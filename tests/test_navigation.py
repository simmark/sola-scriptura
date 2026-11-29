from browser_support import launch,open_app,OUT
from playwright.sync_api import sync_playwright
import json

with sync_playwright() as p:
    b=launch(p);pg=b.new_page(viewport={'width':393,'height':850},has_touch=True)
    errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));open_app(pg)
    pg.keyboard.press('Control+k');pg.get_by_role('button',name='Alle Bücher',exact=True).click()
    assert pg.locator('.book-tile').count()==66
    pg.screenshot(path=OUT/'buchauswahl.png')
    pg.evaluate("chooseBook('John')");assert pg.locator('.num-tile').count()==21
    pg.screenshot(path=OUT/'kapitelauswahl.png');pg.keyboard.press('Escape')
    pg.evaluate("primary='luth1912';compare=true;go('read')");pg.wait_for_selector('#v1 .vtext')
    pg.screenshot(path=OUT/'parallelansicht.png')
    pg.evaluate("go('search')")
    pg.get_by_label('Suchbegriff oder Bibelstelle').fill('"das Wort"')
    pg.locator('#scope').select_option('book');pg.get_by_role('button',name='Suche speichern').click()
    pg.get_by_role('button',name='Suchen',exact=True).click()
    pg.wait_for_function("document.getElementById('sstatus').textContent.includes('abgeschlossen')")
    assert pg.locator('#results mark').count()>0
    pg.locator('#results .result').first.scroll_into_view_if_needed();pg.screenshot(path=OUT/'wortsuche.png')
    pg.locator('#results .result').first.click();assert pg.evaluate("page==='read'")
    pg.evaluate("go('search')");assert pg.locator('#searchRecords summary').count()==2
    pg.get_by_label('Suchbegriff oder Bibelstelle').fill('Röm 14,1–4; Joh 1,1')
    pg.get_by_role('button',name='Suchen',exact=True).click()
    assert pg.locator('#results .result').count()==2
    pg.locator('#results .result').last.click();assert pg.evaluate("pos.id==='John'&&pos.c===1")
    pg.evaluate("go('settings')");pg.screenshot(path=OUT/'einstellungen.png')
    pg.evaluate("go('library');document.getElementById('theme').click()")
    pg.screenshot(path=OUT/'nacht-bibliothek.png')
    pg.evaluate("bookPrefs.scope='chapter';go('book');inkToggle6(true)")
    pg.wait_for_selector('#bookPreview .r5-sheet');pg.screenshot(path=OUT/'nacht-palette.png')
    pg.get_by_role('button',name='Alle Werkzeuge').focus();pg.keyboard.press('Enter')
    assert pg.locator('#inkToolbar6').get_attribute('data-view')=='expanded'
    pg.keyboard.press('Escape');pg.keyboard.press('Escape')
    assert pg.locator('#inkToolbar6').is_hidden()
    pg.set_viewport_size({'width':683,'height':384});pg.evaluate("document.documentElement.style.zoom='2';go('library')")
    overflow=pg.evaluate("document.documentElement.scrollWidth-innerWidth")
    assert not errors,errors
    print(json.dumps({'status':'PASS','scriptErrors':errors,'zoom200Overflow':overflow}));b.close()
