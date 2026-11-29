"""Collect timings without fixed pass/fail thresholds."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_support import OUT, launch, open_app
from test_study13 import load_psalm

with sync_playwright() as p:
    browser=launch(p)
    page=browser.new_page(viewport={'width':1366,'height':900})
    open_app(page);load_psalm(page)
    result=page.evaluate("""async()=>{
        const total=800, points=Array.from({length:64},(_,i)=>[i*2,Math.sin(i/4)*14]);
        const start=performance.now();
        ink6=Array.from({length:total},(_,i)=>({id:'perf-'+i,key:'Ps:'+String(2+Math.floor(i/20))+':'+String(1+i%12),
            color:'#2559a0',width:2,points,version:'luth1912',kind:'margin',tool:'free',created:i}));
        const beforeTransaction=performance.now();
        await inkSave6();
        const persisted=performance.now();
        const rounds=[];
        for(let j=0;j<10;j++){
          const begin=performance.now();
          bookPrefs.font=j%2===0?17:18;compose5({c:2,n:1});
          rounds.push(performance.now()-begin);
        }
        let renderStart=performance.now();
        const model=await studyRender('chapter',true);
        const exportPrepare=performance.now()-renderStart;model.stage.remove();
        return {strokes:total,pointsEach:64,setupMs:beforeTransaction-start,persistMs:persisted-beforeTransaction,
          tenReflowsMs:rounds,exportPrepareMs:exportPrepare,serializedBytes:new Blob([JSON.stringify(ink6)]).size};
    }""")
    result['browser']=browser.version
    (OUT/'v13-performance.json').write_text(json.dumps(result,indent=2))
    print(result)
