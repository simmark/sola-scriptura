from browser_support import launch,open_app,OUT
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=launch(p);pg=b.new_page(viewport={'width':393,'height':850},has_touch=True)
    errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));open_app(pg)
    pg.evaluate("primary='luth1912';bookPrefs.scope='chapter';go('book')")
    verse=pg.locator('#bookPreview [data-ink-key]').first;verse.focus();pg.keyboard.press('Enter')
    pg.get_by_role('button',name='Notiz',exact=True).click()
    pg.locator('#note').fill('Eine Beobachtung <zum> Text.');pg.get_by_label('Notizbuch').fill('Sonntag')
    pg.get_by_label('Tags',exact=True).fill('Wort, Anfang');pg.locator('#star').check()
    pg.get_by_role('button',name='Speichern',exact=True).click()
    pg.evaluate("go('notes')");pg.get_by_label('Alle Notizbücher').select_option('Sonntag')
    pg.get_by_label('Alle Tags').select_option('Anfang');pg.get_by_label('Jeder Zeitraum').select_option('7')
    assert pg.locator('#noteResults article').count()==1
    pg.screenshot(path=OUT/'sammlung-notizbuch.png')
    pg.get_by_role('button',name='Zur Quelle').click();pg.wait_for_selector('#v1');assert pg.evaluate("page==='read' && pos.id==='John'")
    pg.go_back();pg.wait_for_selector('#noteResults');assert pg.evaluate("page==='notes'")
    pg.get_by_role('button',name='Eintrag löschen').click();assert pg.locator('#noteResults article').count()==1
    pg.once('dialog',lambda e:e.accept());pg.get_by_role('button',name='Eintrag löschen').click();assert pg.locator('#noteResults article').count()==0
    assert not errors,errors;print('PASS: selected verse, note, notebook, tags, time filter, source navigation, browser back, confirmed removal.');b.close()
