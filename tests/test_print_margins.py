"""Johannes 4: separate gutters, topic grouping, arrows and exact raster layout."""
from argparse import ArgumentParser
from pathlib import Path
import json
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from browser_support import OUT,launch,open_app

chapter=json.loads((Path(__file__).parent/'fixtures/johannes-4.json').read_text())

parser=ArgumentParser()
parser.add_argument('--standalone',type=Path)
args=parser.parse_args()
with sync_playwright() as p:
    b=launch(p)
    page=b.new_page(viewport={'width':1440,'height':1100},accept_downloads=True)
    page.set_default_timeout(6000)
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    if args.standalone:
        page.route('https://**/*',lambda route:route.abort())
        page.goto(args.standalone.resolve().as_uri())
        page.wait_for_function('WL7.ready')
    else:
        open_app(page)
    page.evaluate("""async book=>{
      await dbPut('v:elb1905:John',book);
      pos={id:'John',c:4};primary='elb1905';
      Object.assign(bookPrefs,{format:'A5',columns:2,font:18,view:'page',scope:'chapter',margin:12});
      go('book');
    }""",chapter)
    page.wait_for_selector('#bookPreview [data-ink-key="John:4:1"]')
    page.evaluate("""async()=>{
      const firstPage=document.querySelector('#bookPreview .r5-sheet');
      const cols=firstPage.querySelectorAll('.sheet-column');
      const left=cols[0].querySelector('[data-ink-key="John:4:1"]');
      const right=cols[1].querySelector('[data-ink-key]');
      window.testRight=right.dataset.inkKey;
      const common={type:'xref',version:'elb1905',color:'#a16a20',updated:1};
      for(const row of [
        {...common,id:'topic-first',created:1,ownerKey:left.dataset.inkKey,title:'Jesus und die Jünger',targets:[{start:['Heb',2,2]},{start:['John',4,2]}]},
        {...common,id:'topic-second',created:2,ownerKey:left.dataset.inkKey,title:'Die Taufe',targets:[{start:['John',4,3]}]},
        {...common,id:'topic-right',ownerKey:right.dataset.inkKey,title:'Am Brunnen',targets:[{start:['John',4,8]}]}
      ])await saveStudyObject(row);
      const t=a8Text(left).text;
      const marks=[['highlight','der Herr erkannte,','#f3ce35',18],['circle','Jünger','#9b53ad',3],['wave','taufe als','#258064',3],
        ['arrow',t.slice(t.indexOf('daß'),t.indexOf('Johannes')+8),'#2559a0',3]];
      for(const [mode,quote,color,width] of marks){
        const start=t.indexOf(quote);if(start<0)throw Error('Wort in Fixture fehlt: '+quote);
        ink6.push({id:'mark-'+mode,key:left.dataset.inkKey,version:'elb1905',kind:'text',tool:mode,color,width,font:18,points:[],
          semantic:{schema:1,mode,targets:[enrichTarget({key:left.dataset.inkKey,text:t,ranges:[{start,end:start+quote.length,quote}]})]}});
      }
      await inkSave6();
    }""")
    def rails():
        return page.evaluate("""()=>{
          const s=document.querySelector('#bookPreview .r5-sheet'),[a,b]=s.querySelectorAll('.sheet-column');
          const l=s.querySelector('.reference-rail-left'),r=s.querySelector('.reference-rail-right');
          return {left:l.getBoundingClientRect().right<a.getBoundingClientRect().left,
            right:r.getBoundingClientRect().left>b.getBoundingClientRect().right,
            a:l.querySelector('[data-ref-owner="John:4:1"]')!==null,
            b:r.querySelector('[data-ref-owner="'+window.testRight+'"]')!==null}
        }""")
    assert all(rails().values())
    rail=page.locator('#bookPreview .reference-rail-left')
    assert rail.get_by_role('button',name='1. Jesus und die Jünger',exact=True).count()==1
    assert rail.get_by_role('button',name='2. Die Taufe',exact=True).count()==1
    rail.get_by_role('button',name='1. Jesus und die Jünger',exact=True).click()
    topic=page.locator('#study-reference-topic')
    assert topic.locator('ol > li').count()==2
    topic.get_by_role('button',name='Vorschau Hebräer 2,2 · persönlich').click()
    assert page.locator('#study-reference-preview .ref-preview-topic').inner_text()=='1. Jesus und die Jünger'
    page.keyboard.press('Escape');page.keyboard.press('Escape')
    page.screenshot(path=OUT/'johannes-4-buch.png')
    assert page.evaluate("""()=>{
      const s=ink6.find(s=>s.id==='mark-arrow'),e=document.querySelector('#bookPreview [data-ink-key="John:4:1"]'),b=inkBox6(e.closest('.r5-sheet'));
      const shapes=a8Shapes(s,e,b),ranges=s.semantic.targets[0].ranges;
      const rects=a8Lines(a8Rects(e,b,ranges[0].start,ranges[0].end));
      return shapes.length>1&&shapes.filter(s=>s.pts.length===5).length===1&&shapes.at(-1).pts.length===5&&
        shapes.every((s,i)=>Math.min(...s.pts.map(p=>p[1]))>rects[i].y+rects[i].h);
    }""")
    page.evaluate("""async()=>{
      const model=await studyRender('page',true);
      const sheet=model.sheets[0],size=sheet.getBoundingClientRect();
      const localGeometry=(s)=>{
        const pos=s.getBoundingClientRect();
        const rects=selector=>[...s.querySelectorAll(selector)].flatMap(e=>[...e.getClientRects()]).map(r=>[r.x-pos.x,r.y-pos.y,r.width,r.height]);
        return {footer:rects('.sheet-foot'),columns:rects('.sheet-column'),verse:rects('[data-ink-key="John:4:1"]'),paths:[...s.querySelectorAll('.ink-layer path')].map(p=>p.getAttribute('d'))};
      };
      window.qaSVG=studyPageSVG(sheet);
      const parsed=new DOMParser().parseFromString(qaSVG,'image/svg+xml');
      if(parsed.querySelector('parsererror'))throw Error('Invalid SVG');
      const svg=document.importNode(parsed.documentElement,true);
      const frame=document.createElement('iframe');
      frame.style='position:fixed;top:0;left:0;z-index:10000;border:none;width:'+Math.ceil(size.width)+'px;height:'+Math.ceil(size.height)+'px';
      frame.srcdoc='<!doctype html><html lang="de"><body style="margin:0">'+new XMLSerializer().serializeToString(svg)+'</body></html>';
      const loaded=new Promise(resolve=>frame.onload=resolve);document.body.append(frame);await loaded;
      window.geometry={source:localGeometry(sheet),copy:localGeometry(frame.contentDocument.querySelector('.study-output-page'))};
      frame.remove();model.stage.remove();
    }""")
    geometry=page.evaluate('geometry')
    for name in ('footer','columns','verse'):
        original,copy=geometry['source'][name],geometry['copy'][name]
        assert len(original)==len(copy),(name,original,copy)
        assert all(abs(a-b)<.1 for ar,br in zip(original,copy) for a,b in zip(ar,br)),(name,original,copy)
    assert geometry['source']['paths']==geometry['copy']['paths']
    page.evaluate("openStudyExport()")
    dialog=page.locator('#study-export')
    dialog.locator('[name=format]').select_option('png')
    dialog.locator('[name=scope]').select_option('page')
    dialog.locator('[name=dpi]').select_option('300')
    with page.expect_download() as download:
        dialog.get_by_role('button',name='Export starten').click()
    with ZipFile(download.value.path()) as archive:
        assert archive.namelist()==['Seite-001.png','Seite-002.png']
        (OUT/'Johannes-4-A5-300.png').write_bytes(archive.read('Seite-001.png'))
        (OUT/'Johannes-4-Anhang.png').write_bytes(archive.read('Seite-002.png'))
    assert (OUT/'Johannes-4-A5-300.png').read_bytes()[16:24].hex()=='000006d4000009b0'
    page.keyboard.press('Escape')
    page.evaluate("window.print=()=>{};printStudy('page',true)")
    page.wait_for_selector('.study-print-ready',state='attached')
    page.pdf(path=OUT/'Johannes-4-A5.pdf',prefer_css_page_size=True,print_background=True)
    assert not errors,errors
    print('PASS: opposite gutters, numbered themes and targets, one arrow head, matching SVG geometry, downloaded A5 PNG and PDF.')
    b.close()
