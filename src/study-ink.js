/* Copyright © 2026 Simon Mark – Sola Scriptura. All rights reserved. */
let bookInkSession=null;
function inkOrigin13(e,b,sheet){
  return sheet.classList.contains('vf-sheet')?{x:0,y:0}:inkFirst6(e,b);
}
function inkObject13(d,pressureFactor=1){
  const {key,tool,color,width,version,sig,font,points,geom,pressure}=d;
  const focus=d.sheet.classList.contains('vf-sheet');
  const semantic=a8Detect(d);
  if(semantic)semantic.targets=semantic.targets.map(enrichTarget);
  const id=studyID(),created=Date.now(),layer=studyLayer;
  const original={id,key:semantic?.targets[0]?.key||key,originalKey:key,fragmentStart:d.a.fragmentStart||0,
    tool,color,width:tool==='marker'?width:width*pressureFactor,version,sig,font,points,geom,pressure,
    kind:semantic?'text':'margin',semantic,created,studyLayer:layer};
  const ownerText=a8Text(d.a)?.text;
  if(ownerText)original.ownerRevision=studyRevision(ownerText);
  if(semantic)return original;
  const box=inkBox6(d.sheet),onPage=points.map(p=>[p[0]+d.origin.x,p[1]+d.origin.y]);
  const geometry={width:box.w,height:box.h,origin:[d.origin.x,d.origin.y],page:Number(d.sheet.parentElement.dataset.page)||0,
    key,fragmentStart:d.a.fragmentStart||0,sig,geom,focus};
  if(focus)return {...original,groupId:verseFocus.group,geometry};
  const prev=bookInkSession;
  const nearby=prev&&Math.hypot(onPage[0][0]-prev.end[0],onPage[0][1]-prev.end[1])<105;
  const continueGroup=prev&&prev.sheet===d.sheet&&prev.version===version&&prev.layer===layer&&created-prev.time<6000&&nearby;
  const owner=continueGroup?prev.owner:key;
  const groupId=continueGroup?prev.id:id;
  bookInkSession={sheet:d.sheet,end:onPage.at(-1),time:created,owner,id:groupId,version,layer};
  return {...original,key:owner,groupId,geometry};
}
function stageInkPoints(s){
  const [x,y]=s.geometry?.origin||[0,0];
  return s.points.map(p=>[p[0]+x,p[1]+y]);
}
function groupInk(key){
  const groups=new Map();
  for(const stroke of inkFor6(key).filter(s=>!s.semantic)){
    const id=stroke.groupId||stroke.id;
    if(!groups.has(id))groups.set(id,[]);
    groups.get(id).push(stroke);
  }
  return groups;
}
function inkThumbnail13(strokes){
  return inkThumb6(strokes.map(s=>({...s,color:s.display?.color||s.color,points:studyInkPlacement(s,stageInkPoints(s))})));
}
const studyElement=(tag,text,cls)=>{
  const e=document.createElement(tag);
  if(text!==undefined)e.textContent=text;
  if(cls)e.className=cls;
  return e;
};
function studyButton(text,fn,cls){
  const b=studyElement('button',text,cls);b.type='button';b.onclick=fn;return b;
}
function removeInk13(ids){
  inkHist6();ink6=ink6.filter(s=>!ids.has(s.id));inkSave6();inkToolbar6();renderFocusInspector();
}
function transformInk13(strokes,change){
  const ids=new Set(strokes.map(s=>s.id));
  inkHist6();ink6=ink6.map(s=>ids.has(s.id)?change(s):s);inkSave6();inkToolbar6();renderFocusInspector();
}
function originalInk13(strokes){
  const d=studyDialog('ink-original','Originalhandschrift');
  const g=strokes[0]?.geometry;
  if(g){
    const svg=inkSvg6(g.width,g.height);svg.classList.add('original-vectors');
    for(const s of strokes)inkPath6(svg,s,stageInkPoints(s));
    d.append(svg);
  }else d.append(inkThumb6(strokes));
  d.append(studyElement('p',ref(strokes[0].key)+' · '+versionLabel(strokes[0].version),'muted'));
  d.showModal();
}
function inkNotes6(k,container){
  const groups=groupInk(k);
  for(const [group,strokes] of groups){
    const s=strokes[0],card=studyElement('section',undefined,'ink-note');
    card.dataset.group=group;
    if(verseFocus?.group===group)card.classList.add('vf-active-ink');
    const linked=inkFor6(k).find(mark=>mark.inkGroup===group);
    const title=linked?.semantic?.targets.flatMap(t=>t.ranges.map(r=>r.quote)).join(' · ');
    card.append(studyElement('div',(title?title+' · ':'')+'Handschrift · '+strokes.length+' '+(strokes.length===1?'Strich':'Striche'),'ink-caption'),inkThumbnail13(strokes));
    const actions=studyElement('div',undefined,'a8-actions');
    actions.append(studyButton('Original anzeigen',()=>originalInk13(strokes)));
    if(verseFocus){
      actions.append(studyButton('Gruppe wählen',()=>{verseFocus.group=group;studySaveStatus('Ausgewählte Handschriftgruppe');renderFocusInspector();}));
      actions.append(studyButton('Bearbeiten',()=>editInkGroup13(strokes)));
      actions.append(studyButton('Mit Wörtern verknüpfen',()=>{
        verseFocus.group=group;t9Mode('select');focusInspector(false);
        studySaveStatus('Wörter wählen, dann Form anwenden');
      }));
    }
    actions.append(studyButton('Handschrift löschen',()=>{
      if(confirm('Diese Handschriftgruppe löschen?')){removeInk13(new Set(strokes.map(x=>x.id)));if(!verseFocus){card.remove();if(page==='notes')collection();}}
    }));
    card.append(actions);container.append(card);
  }
  const marks=inkFor6(k).filter(s=>s.semantic);
  if(marks.length){
    const details=studyElement('details',undefined,'vf-marks');
    details.append(studyElement('summary','Markierungen ('+marks.length+')'));
    for(const s of marks){
      const current=[...document.querySelectorAll('[data-ink-key]')].find(e=>e.dataset.inkKey===k);
      const variant=s.version===primary&&current&&!a8Target(s,current)?' · Zuordnung prüfen':'';
      const label=s.semantic.targets.filter(t=>t.key===k).flatMap(t=>t.ranges.map(r=>r.quote)).join(' · ');
      const row=studyElement('div',undefined,'vf-mark-row');
      row.append(studyElement('span',(s.semantic?.symbol?.title||p9Names[s.tool]||s.tool)+' · '+label+variant));
      if(s.semantic.mode==='inductive')row.append(studyButton('Weitere Vorkommen',()=>openKeywordSearch(s.semantic.symbol,k,s)));
      else row.append(studyButton('Original',()=>originalInk13([s])),studyButton('Wörter zuordnen',()=>a8Correct(s,k)));
      row.append(studyButton('Entfernen',()=>{
        if(confirm('Markierung entfernen?')){removeInk13(new Set([s.id]));row.remove();}
      }));
      details.append(row);
    }
    container.append(details);
  }
}
function installStudyLasso(view){
  let path=null,id=null,overlay=null,line=null;
  function points(e){
    const b=inkBox6(verseFocus.sheet);
    return inkXY6(e.clientX,e.clientY,b);
  }
  for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture']){
    view.addEventListener(type,e=>{
      if(!verseFocus?.lasso||e.pointerType==='touch'&&id!==null&&id!==e.pointerId)return;
      if(type!=='pointerdown'&&id!==e.pointerId)return;
      e.preventDefault();e.stopImmediatePropagation();
      if(type==='pointerdown'){
        id=e.pointerId;path=[points(e)];
        const box=inkBox6(verseFocus.sheet);overlay=inkSvg6(box.w,box.h);
        overlay.classList.add('ink-layer');overlay.style.zIndex='8';
        line=document.createElementNS(inkNS6,'polyline');line.setAttribute('fill','#5692c91c');
        line.setAttribute('stroke','#477aa5');line.setAttribute('stroke-width','2');line.setAttribute('stroke-dasharray','5 3');
        overlay.append(line);verseFocus.sheet.append(overlay);
        view.setPointerCapture(id);return;
      }
      if(type==='pointermove'){path.push(points(e));line.setAttribute('points',path.map(p=>p.join(',')).join(' '));return;}
      verseFocus.lasso=false;id=null;overlay?.remove();
      if(type==='pointerup'&&path.length>=3){
        const selected=inkFor6(verseFocus.key).filter(s=>s.geometry?.focus&&!s.semantic&&stageInkPoints(s).some(([x,y])=>a8Inside(x,y,path)));
        if(selected.length){
          const group=studyID();verseFocus.group=group;
          transformInk13(selected,s=>({...s,groupId:group}));
          studySaveStatus(selected.length+' Striche gruppiert');focusInspector(true);
        }else studySaveStatus('Keine Handschrift im Lasso');
      }else studySaveStatus('Lasso beendet');
      path=null;
    },true);
  }
}
function editInkGroup13(strokes){
  const first=strokes[0],dialog=studyDialog('ink-group-edit','Handschrift bearbeiten');
  const form=studyElement('form');
  form.append(studyField('Versbezug','owner',ref(first.key)),studyField('Farbe','color',first.color,'color'),
    studyField('Verschieben X (px)','dx','0','number'),studyField('Verschieben Y (px)','dy','0','number'),
    studyField('Skalierung (%)','scale','100','number'));
  const split=studyButton('In Einzelstriche trennen',()=>{
    transformInk13(strokes,s=>({...s,groupId:s.id}));dialog.close();
  });
  const merge=studyButton('Mit aktiver Gruppe verbinden',()=>{
    if(verseFocus?.group&&first.key===verseFocus.key){transformInk13(strokes,s=>({...s,groupId:verseFocus.group}));dialog.close();}
  });
  const save=studyButton('Änderungen speichern');save.type='submit';form.append(save,split,merge);
  form.onsubmit=e=>{
    e.preventDefault();const data=new FormData(form),owner=parseRef(data.get('owner'));
    if(!owner?.[2]){form.querySelector('[name=owner]').setCustomValidity('Eine einzelne Versstelle eingeben.');form.reportValidity();return;}
    const factor=Math.min(5,Math.max(.2,(+data.get('scale')||100)/100)),dx=+data.get('dx')||0,dy=+data.get('dy')||0;
    const firstPoint=stageInkPoints(first)[0]||[0,0];
    transformInk13(strokes,s=>({...s,key:owner.join(':'),updated:Date.now(),display:{x:(s.display?.x||0)+dx,y:(s.display?.y||0)+dy,
      scale:(s.display?.scale||1)*factor,origin:firstPoint,color:data.get('color')}}));
    dialog.close();
  };
  dialog.append(form);dialog.showModal();
}
function studyInkPlacement(s,points){
  const v=s.display;if(!v)return points;
  const [ox,oy]=v.origin||[0,0],scale=v.scale||1;
  return points.map(([x,y])=>[ox+(x-ox)*scale+(v.x||0),oy+(y-oy)*scale+(v.y||0)]);
}
function drawStoredInk(svg,s,points){
  inkPath6(svg,s.display?.color?{...s,color:s.display.color}:s,studyInkPlacement(s,points));
}
function rawOnPage(s,e,b,sheet){
  if(sheet.classList.contains('vf-sheet')){
    return s.geometry?.focus&&s.key===sheet.dataset.owner?stageInkPoints(s):[];
  }
  if(s.geometry?.focus)return [];
  if(s.geometry){
    const g=s.geometry;
    if(g.key===e.dataset.inkKey&&g.fragmentStart===(e.fragmentStart||0)&&g.sig===inkSig6()&&g.geom===inkGeom6(e,b)&&
      b.w===g.width&&b.h===g.height){
      const p=inkFirst6(e,b);
      if(Math.abs(p.x-g.origin[0])<1&&Math.abs(p.y-g.origin[1])<1)return stageInkPoints(s);
    }
    return [];
  }
  return s.key===e.dataset.inkKey&&inkExact6(s,e,b)?a8OldPoints(s,e,b,true):[];
}
inkRenderSheet6=function(sheet){
  if(!sheet.isConnected||!sheet.offsetWidth)return;
  const b=inkBox6(sheet),svg=inkLayer6(sheet),drawn=new Set(),missing=new Set();
  sheet.classList.add('ink-sheet');svg.setAttribute('viewBox',`0 0 ${b.w} ${b.h}`);svg.replaceChildren();
  sheet.querySelector(':scope > .inductive-underlay')?.remove();
  let underlay;
  function inkUnderText(){
    if(!underlay){
      underlay=inkSvg6(b.w,b.h);
      underlay.classList.add('inductive-underlay');
      sheet.prepend(underlay);
    }
    return underlay;
  }
  const vers=inkVerses6(sheet);
  for(const e of vers){
    const key=e.dataset.inkKey;
    for(const s of inkFor6(key)){
      if(s.semantic){
        if(studyFilters.marks&&s.version===primary&&a8Target(s,e)){
          const behind=s.semantic.mode==='inductive'&&s.semantic.symbol.placement==='behind';
          a8Draw(behind?inkUnderText():svg,s,e,b);
        }
        else if(studyFilters.marks&&s.version===primary)missing.add(key);
        continue;
      }
      if(!studyFilters.ink||drawn.has(s.id))continue;
      const original=s.geometry?.key===key?e:vers.find(v=>v.dataset.inkKey===s.geometry?.key)||e;
      const points=s.version===primary?rawOnPage(s,original,b,sheet):[];
      if(points.length){drawStoredInk(svg,s,points);drawn.add(s.id);}else missing.add(key);
    }
  }
  sheet.dataset.drawn=[...drawn].join(' ');
  if(!sheet.classList.contains('vf-sheet'))drawReferenceRail(sheet,b,vers,missing);
};
const refreshStudyBook=inkRefresh6;
inkRefresh6=function(){
  refreshStudyBook();
  if(verseFocus?.sheet)inkRenderSheet6(verseFocus.sheet);
};

function proposeStudyShape(stroke,element,sheet){
  if(!stroke.geometry?.focus||stroke.semantic||stroke.tool!=='pen'||stroke.points.length<6)return null;
  const pts=stageInkPoints(stroke),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys),w=right-left,h=bottom-top;
  if(w<48||h<4||h>29||w/h<2.5)return null;
  const mid=left+w/2,tip=pts.filter(([x])=>Math.abs(x-mid)<w*.12),edges=pts.filter(([x])=>x<left+w*.1||x>right-w*.1);
  const avg=group=>group.reduce((n,p)=>n+p[1],0)/group.length;
  let mode;
  if(tip.length&&edges.length&&Math.abs(avg(tip)-avg(edges))>=h*.38&&Math.abs(pts.at(-1)[0]-pts[0][0])>w*.85){
    mode=avg(tip)<avg(edges)?'brace-up':'brace-down';
  }else{
    const tipIndex=xs.indexOf(right);
    if(tipIndex<=2||tipIndex>=pts.length-2||right-xs.at(-1)<5||left+7<xs[0])return null;
    mode='arrow';
  }
  const b=inkBox6(sheet),d=a8Text(element);
  const words=a8Words(element,b).filter(word=>word.rects.some(r=>
    r.x+r.w/2>=left&&r.x+r.w/2<=right&&
    (mode==='brace-up'?r.y>=bottom-5&&r.y-bottom<24:r.y+r.h<=top+5&&top-r.y-r.h<24)));
  if(!d||words.length<2||words.length>8)return null;
  if(words.some(w=>Math.abs(w.rects[0].y-words[0].rects[0].y)>3))return null;
  const ranges=t9Union(d.text,words);
  if(ranges.length!==1)return null;
  return {mode,targets:[enrichTarget({key:stroke.key,text:d.text,ranges})]};
}
function renderShapeSuggestion(stroke,el){
  if(!verseFocus?.suggest)return;
  const sheet=verseFocus.sheet,word=sheet.querySelector('.vf-verse'),candidate=proposeStudyShape(stroke,word,sheet);
  if(!candidate)return;
  const box=studyElement('div',undefined,'study-card');
  box.append(studyElement('strong','Formvorschlag · '+p9Names[candidate.mode]));
  box.append(studyElement('p',candidate.targets[0].ranges.map(r=>'„'+r.quote+'“').join(' · ')));
  const preview=studyElement('div',undefined,'shape-suggestion');
  preview.append(inkThumbnail13([stroke]));box.append(preview);
  box.append(studyButton('Vorschlag übernehmen',()=>{
    inkHist6();ink6=ink6.map(s=>s.id!==stroke.id?s:{...s,semantic:{schema:1,...candidate},kind:'text',inkGroup:s.groupId});
    inkSave6();inkToolbar6();renderFocusInspector();
  }),studyButton('Wörter selbst wählen',()=>{
    verseFocus.group=stroke.groupId||stroke.id;t9Mode('select');focusInspector(false);
    studySaveStatus('Wörter wählen. Der Originalstrich bleibt erhalten.');
  }),studyButton('Als Handschrift behalten',()=>box.remove()));
  el.append(box);
}
