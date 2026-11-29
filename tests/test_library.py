"""Exercise local library import, editing, references and copy protection for annotations."""
from browser_support import launch,open_app,OUT
from playwright.sync_api import sync_playwright
from pathlib import Path
import argparse,json

def fixture():
    return {'works':[{'id':'test-werk','title':'Werkstatt','chapters':[{'id':'a','title':'Ursprünge','sections':[{'id':'eins','title':'Abschnitt','text':'Ein eigener Studientext über Gewissen und Rechtfertigung.','refs':['Rom:14:1']}]}]}]}
def run(private):
    with sync_playwright() as p:
        browser=launch(p);pg=browser.new_page(viewport={'width':1100,'height':850})
        errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));open_app(pg)
        data=json.loads(private.read_text()) if private else fixture()
        expected=len(data['works'])
        pg.locator('.wl7-upload input').set_input_files({'name':'Sammlung.json','mimeType':'application/json','buffer':json.dumps(data).encode()})
        pg.wait_for_function('n=>WL7.docs.length===n',arg=expected+3)
        total=pg.evaluate("WL7.docs.slice(3).reduce((n,d)=>n+d.chapters.reduce((m,c)=>m+c.sections.length,0),0)")
        if private:assert (expected,total)==(25,1441)
        pg.locator('#wl7Query').fill('Rechtfertigung')
        assert pg.locator('.wl7-hit mark').count()>0
        ((pg.locator('.wl7-hit') if private else pg.locator('.wl7-hit').filter(has_text='Werkstatt')).first).click();pg.locator('.wl10-edit').first.click()
        pg.locator('#wl10Title').fill('Redaktioneller Test')
        pg.locator('#wl10Save').click();pg.wait_for_selector('#wl10Editor',state='hidden')
        assert pg.evaluate("WL7.docs.some(d=>d.chapters.some(c=>c.sections.some(s=>s.title==='Redaktioneller Test'&&s.history.length&&s.originalText)))")
        pg.reload();pg.wait_for_function('WL7.ready')
        assert pg.evaluate("WL7.docs.some(d=>d.chapters.some(c=>c.sections.some(s=>s.title==='Redaktioneller Test')))")
        if not private:
            pg.evaluate("go('library')")
            pg.locator('.wl7-upload input').set_input_files({'name':'Duplikat.json','mimeType':'application/json','buffer':json.dumps(data).encode()})
            pg.wait_for_function("document.getElementById('wl7Message').textContent.includes('bereits vorhanden')")
            pg.evaluate("wl7Enter('doc7_test_werk',1,1)")
            pg.locator('.wl7-ref').first.click();assert pg.locator('#wl7RefDialog').is_visible()
            pg.keyboard.press('Escape')
            pg.get_by_label('Vergleichswerk').select_option(index=1)
            pg.screenshot(path=OUT/'werke-vergleichen.png')
            pg.evaluate("go('library')")
            pg.get_by_text('Eigene Artikel, E-Books und Studienhefte',exact=True).click()
            pg.get_by_text('Sechs Studienhefte hinzufügen',exact=True).click()
            pg.wait_for_function("WL7.docs.length===10")
            assert pg.evaluate("workbookData().every(w=>w.chapters.every(c=>c.sections.every(s=>s.refs.every(k=>!!wl7Ref(k)))))")
            wxr=b"""<rss xmlns:wp="urn:wp" xmlns:content="urn:content"><channel><link>https://example.org</link><item><wp:post_id>42</wp:post_id><wp:post_type>post</wp:post_type><wp:status>publish</wp:status><title>Artikeltest</title><link>https://example.org/test</link><content:encoded><![CDATA[<h2>Einleitung</h2><p>Eigener Artikeltext.</p><h2>Fragen</h2><p>Welche Frage bleibt?</p>]]></content:encoded></item></channel></rss>"""
            pg.locator('.wl7-upload input').set_input_files({'name':'website.xml','mimeType':'application/xml','buffer':wxr})
            pg.wait_for_function("WL7.docs.length===11")
            assert pg.evaluate("WL7.docs.at(-1).chapters[0].sections.length===2")
        assert not errors,errors
        print(json.dumps({'works':expected,'sections':total,'source':'private local file' if private else 'synthetic','status':'PASS'}))
        browser.close()

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--private',type=Path);run(parser.parse_args().private)
