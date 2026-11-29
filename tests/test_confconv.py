import json
from browser_support import launch,open_app
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b=launch(p);pg=b.new_page();open_app(pg)
    data={'content':[{'kind':'h3','align':'center','runs':[{'text':'Abschnitt 1'}]}, {'kind':'p','align':'left','runs':[{'text':'Ein Wort ist '},{'text':'fett','bold':True},{'text':' und '},{'text':'kursiv','italic':True},{'text':' [1]','underline':True}]}]}
    pg.locator('.wl7-upload input').set_input_files({'name':'Arbeitsblatt.json','mimeType':'application/json','buffer':json.dumps(data).encode()})
    pg.wait_for_function("WL7.docs.length===4")
    pg.evaluate("wl7Enter('doc7_arbeitsblatt',1,2)")
    assert pg.locator('.wl7-prose strong').inner_text()=='fett'
    assert pg.locator('.wl7-prose u').inner_text()==' [1]'
    result=pg.evaluate("""()=>{let e=document.querySelector('#wl7sec2 .wl7-prose'),t=a8Text(e),r=visibleRange(t,9,16);return r.toString();}""")
    assert result=='ist fet',result
    with pg.expect_download() as download:pg.get_by_text('Android-JSON exportieren').click()
    flat=json.loads(download.value.path().read_text())['content']
    assert len(flat)==2
    for actual,expected in zip(flat,data['content']):
        assert actual['kind']==expected['kind'] and actual['align']==expected['align']
        for a,e in zip(actual['runs'],expected['runs']):assert a=={'bold':False,'italic':False,'underline':False,**e}
    pg.evaluate("go('book')");pg.wait_for_selector('#bookPreview [data-rich-body] strong')
    assert pg.evaluate("""()=>{let e=document.querySelector('#bookPreview [data-ink-key$=":2"]'),b=inkBox6(e.closest('.r5-sheet')),w=a8Words(e,b).find(x=>x.quote==='fett');return w.start===13&&w.end===17&&w.rects.length>0}""")
    pg.evaluate("go('docread')")
    pg.locator('#wl7sec2 .wl10-edit').click();pg.locator('#wl10Text').fill('Geänderter Text.');pg.locator('#wl10Save').click()
    pg.wait_for_selector('#wl10Editor',state='hidden')
    assert pg.evaluate("(()=>{const s=wl7Section('doc7_arbeitsblatt:1:2');return !s.rich&&s.history[0].rich.runs[1].bold})()")
    print('PASS: ConfConv flat import, rich study/reader, UTF-16 ranges across runs, Android export and editorial history.');b.close()
