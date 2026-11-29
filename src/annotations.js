/* Copyright © 2026 Simon Mark – Sola Scriptura. All rights reserved. Proprietary software; no open-source license. Third-party materials remain subject to their own terms. */
/* Edition 08 – semantic annotations. Geometry remains intact; word anchors are edition-specific. */
const A8={schema:1};
function a8Text(e){
  const rich=e.querySelector(':scope > [data-rich-body]');
  if(rich){
    const visible=rich.textContent;
    return {rich,text:e.sourceText??visible,visible,start:e.fragmentStart||0};
  }
  const node=inkTextNode6(e);if(!node)return null;
  let text=node.data;
  if(e.dataset.a8Length!==undefined)text=text.slice(0,+e.dataset.a8Length);
  else if(e.matches('.vtext,.bv'))text=text.replace(/\s+★\s*$/u,'').trimEnd();
  return {node,text:e.sourceText??text,visible:text,start:e.fragmentStart||0};
}
function visibleRange(t,left,right){
  if(right<=left)return null;
  const range=document.createRange();
  if(t.node){range.setStart(t.node,left);range.setEnd(t.node,right);return range;}
  const walker=document.createTreeWalker(t.rich,NodeFilter.SHOW_TEXT);
  let offset=0,startSet=false,node;
  while((node=walker.nextNode())){
    const end=offset+node.length;
    if(!startSet&&left<end){range.setStart(node,left-offset);startSet=true;}
    if(startSet&&right<=end){range.setEnd(node,right-offset);return range;}
    offset=end;
  }
  return null;
}
function a8Rects(e,b,start,end){
  const t=a8Text(e);if(!t||start<0||end>t.text.length)return [];
  const r=visibleRange(t,Math.max(0,start-t.start),Math.min(t.visible.length,end-t.start));
  return r?[...r.getClientRects()].filter(x=>x.width>.2&&x.height>.2).map(x=>inkRect6(x,b)):[];
}
function a8Words(e,b){let t=a8Text(e);if(!t)return [];return [...t.visible.matchAll(/[^\s]+/gu)].map(m=>({start:t.start+m.index,end:t.start+m.index+m[0].length,quote:m[0],rects:a8Rects(e,b,t.start+m.index,t.start+m.index+m[0].length)}))}
function a8Samples(points){let out=[];for(let i=0;i<points.length;i++){let a=points[Math.max(0,i-1)],b=points[i],n=Math.min(160,Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2)));for(let j=1;j<=n;j++)out.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}return out}
function a8Inside(x,y,p){let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside}return inside}
function a8Detect(d){let points=d.points.map(p=>[p[0]+d.origin.x,p[1]+d.origin.y]);if(points.length<2)return null;let xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),w=x1-x0,h=y1-y0,em=d.font||18,closed=Math.hypot(points[0][0]-points.at(-1)[0],points[0][1]-points.at(-1)[1])<Math.max(em*.65,Math.min(w,h)*.35),mode=d.tool;
 if(mode==='marker')mode='highlight';else if(['underline','wave','circle'].includes(mode)){}else if(mode==='free')return null;else if(closed&&w>=em*1.1&&h>=em*.55&&h<=em*4)mode='circle';else if(w>=em*1.4&&h<=em*.65)mode='underline';else return null;
 let b=inkBox6(d.sheet),words=[];for(let e of inkVerses6(d.sheet)){let t=a8Text(e);if(!t)continue;let near=[...e.getClientRects()].map(r=>inkRect6(r,b)).some(r=>r.x<=x1+em&&r.x+r.w>=x0-em&&r.y<=y1+em&&r.y+r.h>=y0-em);if(!near)continue;for(let word of a8Words(e,b))words.push({...word,key:e.dataset.inkKey,text:t.text,score:0})}
 if(mode==='circle'){for(let word of words){for(let r of word.rects){let cx=r.x+r.w/2,cy=r.y+r.h/2;let overlap=Math.max(0,Math.min(x1,r.x+r.w)-Math.max(x0,r.x))/r.w;if(a8Inside(cx,cy,points)&&overlap>=.60&&h>=r.h*.55)word.score=1}}}else{for(let [x,y] of a8Samples(points)){let best=null,dist=Infinity;for(let word of words)for(let r of word.rects){if(x<r.x||x>r.x+r.w)continue;let delta=mode==='highlight'?Math.abs(y-(r.y+r.h*.52)):Math.abs(y-(r.y+r.h*.94));let limit=mode==='highlight'?r.h*.48:Math.max(3,r.h*.29);if(delta<=limit&&delta<dist){best=word;dist=delta}}if(best)best.score++}}
 let selected=words.filter(w=>w.score>=(mode==='circle'?1:2));if(!selected.length)return null;let groups=new Map();for(let w of selected){let g=groups.get(w.key)||{key:w.key,text:w.text,ranges:[]};let last=g.ranges.at(-1);if(last&&/^\s*$/u.test(w.text.slice(last.end,w.start))){last.end=w.end;last.quote=w.text.slice(last.start,last.end)}else g.ranges.push({start:w.start,end:w.end,quote:w.quote});groups.set(w.key,g)}return {schema:1,mode,targets:[...groups.values()]}}
function a8Target(s,e){let key=e.dataset.inkKey,t=a8Text(e);if(!t)return null;return s.semantic?.targets?.find(a=>a.key===key&&a.text===t.text&&a.ranges.every(r=>t.text.slice(r.start,r.end)===r.quote))||null}
function a8Lines(rects){let out=[];for(let r of rects){let l=out.find(l=>Math.abs(l.y-r.y)<Math.max(l.h,r.h)*.45&&r.x<=l.x+l.w+4&&r.x+r.w>=l.x-4);if(l){let end=Math.max(l.x+l.w,r.x+r.w);l.x=Math.min(l.x,r.x);l.w=end-l.x;l.h=Math.max(l.h,r.h)}else out.push({...r})}return out}
function a8Shapes(s,e,b){let t=a8Target(s,e);if(!t)return [];let out=[];for(let a of t.ranges)for(let r of a8Lines(a8Rects(e,b,a.start,a.end))){let x=r.x,y=r.y,w=r.w,h=r.h,mode=s.semantic.mode,pts=[];if(mode==='highlight')pts=[[x,y+h*.53],[x+w,y+h*.53]];else if(mode==='circle'){let pad=Math.max(1,h*.07),rx=w/2+pad,ry=h*.53+pad;for(let i=0;i<=48;i++){let z=i*Math.PI*2/48;pts.push([x+w/2+rx*Math.cos(z),y+h*.5+ry*Math.sin(z)])}}else if(mode==='wave'){let step=Math.max(1,h*.1);for(let i=0;i<=Math.ceil(w/step);i++){let dx=Math.min(w,i*step);pts.push([x+dx,y+h*.94+Math.sin(dx/(h*.14))*h*.07])}}else pts=[[x,y+h*.94],[x+w,y+h*.94]];out.push({pts,width:mode==='highlight'?Math.min(h*.78,Math.max(h*.35,s.width*h/(s.font||h))):Math.max(.7,Math.min(h*.19,s.width*h/(s.font||h)))})}return out}
function a8Draw(svg,s,e,b){for(let a of a8Shapes(s,e,b))inkPath6(svg,{...s,tool:s.semantic.mode==='highlight'?'marker':'pen'},a.pts,a.width)}
const a8OldFor=inkFor6;inkFor6=function(k){return ink6.filter(s=>s.key===k||s.semantic?.targets?.some(t=>t.key===k))};
const a8OldPoints=inkPoints6;inkPoints6=function(s,e,b,exact){if(s.semantic)return a8Shapes(s,e,b).flatMap(a=>a8Samples(a.pts));return exact?a8OldPoints(s,e,b,true):[]};
const a8Unit=unit5;unit5=function(u){let e=a8Unit(u);if(u.kind==='verse'){
  e.dataset.a8Length=u.text.length;
  if(u.sourceText!==undefined){e.sourceText=u.sourceText;e.fragmentStart=u.start;if(u.start)e.classList.add('continued-verse');}
}return e};
Object.assign(inkTools6,{underline:['Unterstrich',2],wave:['Welle',2],circle:['Kreis',2],free:['Freihand',2]});
inkRenderSheet6=function(sheet){if(!sheet.isConnected||!sheet.offsetWidth)return;sheet.classList.add('ink-sheet');let b=inkBox6(sheet),svg=inkLayer6(sheet);svg.setAttribute('viewBox',`0 0 ${b.w} ${b.h}`);svg.replaceChildren();for(let e of inkVerses6(sheet)){for(let s of inkFor6(e.dataset.inkKey)){if(s.version!==primary)continue;if(s.semantic){a8Draw(svg,s,e,b);continue}if(s.key===e.dataset.inkKey&&inkExact6(s,e,b))inkPath6(svg,s,a8OldPoints(s,e,b,true));else{let c=inkFirst6(e,b),tag=document.createElementNS(inkNS6,'text');tag.setAttribute('x',String(Math.max(4,c.x-15)));tag.setAttribute('y',String(c.y+10));tag.setAttribute('fill','#a78245');tag.setAttribute('font-size','12');tag.textContent='✎';svg.append(tag)}}}};
function a8Correct(s,k){let [id,c,n]=k.split(':'),row=page==='read'&&pos.id===id&&pos.c===+c?$('v'+n):null,e=row?.querySelector('.vtext')||[...document.querySelectorAll('[data-ink-key]')].find(x=>x.dataset.inkKey===k);let t=e&&a8Text(e);if(!t||s.version!==primary){alert('Öffne den gewünschten Vers in der Originalübersetzung und korrigiere dort die Markierung.');return}let q=prompt('Welche Wörter sollen markiert werden? Bitte exakt aus diesem Text übernehmen:\n'+t.text,s.semantic?.targets?.find(a=>a.key===k)?.ranges?.[0]?.quote||'');if(!q)return;let start=t.text.indexOf(q);if(start<0||t.text.indexOf(q,start+1)>=0){alert('Text nicht eindeutig gefunden. Bitte einen längeren, eindeutigen Ausschnitt eingeben.');return}let mode=prompt('Art: highlight = Marker, underline = Unterstrich, wave = Welle, circle = Kreis',s.semantic?.mode|| (s.tool==='marker'?'highlight':'underline'));if(!['highlight','underline','wave','circle'].includes(mode))return;inkHist6();ink6=ink6.map(x=>x.id===s.id?{...x,kind:'text',semantic:{schema:1,mode,targets:[...(s.semantic?.targets||[]).filter(a=>a.key!==k),{key:k,text:t.text,ranges:[{start,end:start+q.length,quote:q}]}]}}:x);inkSave6();if(page==='docread')wl7Read();if($('dialog')?.open)$('dialog').close()}
inkNotes6=function(k,container){let groups=new Map();for(let s of inkFor6(k)){let key=s.semantic||s.kind==='text'?s.id:'free|'+s.version+'|'+s.sig+'|'+s.geom;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(s)}for(let strokes of groups.values()){let s=strokes[0],d=document.createElement('div');d.className='ink-note';let cap=document.createElement('div');cap.className='ink-caption';let t=s.semantic?.targets?.find(x=>x.key===k);cap.textContent=(t?'Textmarkierung · '+t.ranges.map(x=>'„'+x.quote+'“').join(', '):s.kind==='text'?'Ältere Markierung · Zuordnung prüfen':'Handschrift / Randnotiz · '+strokes.length+' Stiftzüge')+' · '+versionLabel(s.version);d.append(cap,inkThumb6(strokes));let buttons=document.createElement('div');buttons.className='a8-actions';if(strokes.length===1){let edit=document.createElement('button');edit.textContent='Wörter zuordnen';edit.onclick=e=>{e.stopPropagation();a8Correct(s,k)};buttons.append(edit)}let del=document.createElement('button');del.textContent=strokes.length===1?'Stiftzug löschen':'Notiz löschen';del.onclick=e=>{e.stopPropagation();if(!confirm('Ausgewählte Stiftzüge vollständig löschen?'))return;inkHist6();let ids=new Set(strokes.map(x=>x.id));ink6=ink6.filter(x=>!ids.has(x.id));inkSave6();d.remove();if(page==='notes')collection();if(page==='docread')wl7Read()};buttons.append(del);d.append(buttons);container.append(d)}};
function a8StudyText(e,k,version){e.dataset.inkKey=k;e.classList.add('ink-readtext');e.querySelector(':scope > .ink-layer')?.remove();let st=inkFor6(k).filter(s=>s.version===version&&s.semantic);if(!st.length)return;let b=inkBox6(e),svg=inkLayer6(e);svg.setAttribute('viewBox',`0 0 ${b.w} ${b.h}`);for(let s of st)a8Draw(svg,s,e,b)}
inkRefreshStudy6=function(){if(page!=='read')return;for(let row of document.querySelectorAll('#verses > [id^="v"]')){let n=+row.id.slice(1);if(!n)continue;let k=pos.id+':'+pos.c+':'+n,st=inkFor6(k),es=[...row.querySelectorAll('.vtext')],old=row.querySelector('.ink-study-list'),was=old?.open;old?.remove();es.forEach((e,i)=>{let src=(i?window.currentChapter?.b:window.currentChapter?.a)?.vs?.find(x=>+x.number===n)?.text;if(typeof src==='string')e.dataset.a8Length=src.length;a8StudyText(e,k,i?secondary:primary)});if(!st.length)continue;let d=document.createElement('details');d.className='ink-pinned ink-study-list';d.open=!!was;d.addEventListener('click',e=>e.stopPropagation());let sum=document.createElement('summary');sum.textContent='✎ '+st.length+' Annotation'+(st.length===1?'':'en');d.append(sum);inkNotes6(k,d);row.append(d)}};
const a8DocRead=wl7Read;wl7Read=function(n){a8DocRead(n);for(let e of document.querySelectorAll('.wl7-prose[data-ink-key]'))a8StudyText(e,e.dataset.inkKey,'doc7')};
let a8Raf=0;function a8RefreshLater(){cancelAnimationFrame(a8Raf);a8Raf=requestAnimationFrame(()=>{if(page==='read')inkRefreshStudy6();else if(page==='docread')for(let e of document.querySelectorAll('.wl7-prose[data-ink-key]'))a8StudyText(e,e.dataset.inkKey,'doc7')})}window.addEventListener('resize',a8RefreshLater);$('font').addEventListener('click',a8RefreshLater);document.fonts?.ready.then(a8RefreshLater);

inkDrawDraft6=function(){let d=inkDraft6;if(!d)return;let svg=inkLayer6(d.sheet);if(d.tool==='eraser'){if(!d.hit.size)return;svg.replaceChildren();let b=inkBox6(d.sheet);for(let e of inkVerses6(d.sheet))for(let s of inkFor6(e.dataset.inkKey)){if(d.hit.has(s.id)||s.version!==primary)continue;if(s.semantic)a8Draw(svg,s,e,b);else if(s.key===e.dataset.inkKey&&inkExact6(s,e,b))inkPath6(svg,s,a8OldPoints(s,e,b,true))}return}d.draftPath?.remove();inkPath6(svg,d,d.points.map(p=>[p[0]+d.origin.x,p[1]+d.origin.y]));d.draftPath=svg.lastElementChild};
