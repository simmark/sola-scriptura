from browser_support import launch,open_app,URL
from playwright.sync_api import sync_playwright
import json

with sync_playwright() as p:
    b=launch(p);ctx=b.new_context();pg=ctx.new_page();open_app(pg)
    baseline=dict(id='v11-old',key='John:1:1',kind='margin',tool='free',color='#2559a0',width=2,points=[[0,1],[4,8]],version='luth1912',created=1)
    # Simulate a genuine prior installation by writing v11 storage into a fresh origin profile.
    ctx.close();ctx=b.new_context();pg=ctx.new_page()
    pg.add_init_script(script="if(!localStorage.wl_v2Started)localStorage.wl_ink6="+json.dumps(json.dumps([baseline]))+";")
    open_app(pg);assert pg.evaluate('ink6')==[baseline]
    pg.evaluate("""async()=>{let tx=(await dbP).transaction('books');return await transactionDone(tx)}""")
    second=ctx.new_page();open_app(second)
    for i,page in enumerate([pg,second]):
        page.evaluate("(id)=>{ink6.push({...ink6[0],id,created:2});inkSave6()}",f'new-{i}')
        page.wait_for_function('!personalStore.dirty')
    pg.reload();pg.wait_for_function('WL7.ready');assert pg.evaluate('ink6.length')==3
    second.close()
    snap=pg.evaluate('c11Snapshot()');snap['notes']={'John:1:1':{'note':'Zurückgespielt','star':True}}
    snap['ink6']=[baseline];snap['schema']=5;snap.pop('works')
    pg.once('dialog',lambda e:e.dismiss())
    pg.evaluate("async d=>await restoreAll5(new File([JSON.stringify(d)],'alt.json'))",snap)
    assert pg.evaluate('ink6.length')==3
    pg.once('dialog',lambda e:e.accept())
    with pg.expect_navigation():pg.evaluate("d=>{void restoreAll5(new File([JSON.stringify(d)],'alt.json'))}",snap)
    pg.wait_for_function('WL7.ready')
    assert pg.evaluate("notes['John:1:1'].note==='Zurückgespielt' && ink6.length===1 && WL7.docs.length===3")
    snap=pg.evaluate('c11Snapshot()');snap['schema']=7;snap['notes']={'John:1:2':{'note':'Schema sieben'}}
    pg.once('dialog',lambda e:e.accept())
    with pg.expect_navigation():pg.evaluate("d=>{void restoreAll5(new File([JSON.stringify(d)],'neu.json'))}",snap)
    pg.wait_for_function('WL7.ready');assert pg.evaluate("notes['John:1:2'].note==='Schema sieben'&&ink6[0].id==='v11-old'")
    assert pg.evaluate("async()=>!(await dbGet('wl12:restore'))")
    print('PASS: v11 migration, two concurrent independent strokes, cancelled and confirmed backup schema 5 and 7.');b.close()
