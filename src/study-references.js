/* Copyright © 2026 Simon Mark – Sola Scriptura. All rights reserved. */
function shortStudyRef(target){
  const [id,c,n]=target.start,short=abbreviations[ids.indexOf(id)]||id;
  return short+' '+c+','+n+(target.end?'–'+(target.end[1]===c?target.end[2]:target.end[1]+','+target.end[2]):'');
}
function studyReferenceRows(key){
  const own=studyFilters.personal?studyRows(key,'xref').filter(x=>x.ownerKey===key):[];
  const editorial=studyFilters.editorial?[...(builtRefs[key]||[]),...(Array.isArray(modules.refs[key])?modules.refs[key]:[])]:[];
  return [
    ...own.flatMap(row=>row.targets.map(target=>({target,version:row.version,own:true,title:row.title,color:row.color}))),
    ...[...new Set(editorial)].filter(k=>studyKey(k)&&ids.includes(k.split(':')[0])).map(k=>{
      const [id,c,n]=k.split(':');return {target:{start:[id,+c,+n]},version:primary==='doc7'?'luth1912':primary,own:false};
    })
  ];
}
function drawReferenceRail(sheet,box,verses,missing){
  sheet.querySelector(':scope > .reference-rail')?.remove();
  if(sheet.classList.contains('measure-sheet'))return;
  const rail=studyElement('div',undefined,'reference-rail');
  rail.setAttribute('aria-label','Parallelstellen und Randnotizen');
  const print=sheet.closest('#bookPrint,.study-export-stage');
  const margin=Number.parseFloat(getComputedStyle(sheet).paddingRight),wide=margin>=38;
  rail.style.width=Math.max(14,margin-5)+'px';
  let top=0;const seen=new Set(),overflow=[];
  for(const e of verses){
    const key=e.dataset.inkKey;if(seen.has(key)||e.fragmentStart)continue;seen.add(key);
    const refs=studyReferenceRows(key),comments=studyFilters.comments&&studyRows(key,'comment').length;
    if(!refs.length&&!comments&&!missing.has(key))continue;
    const row=studyElement('div',undefined,'reference-row'),y=Math.max(top,inkFirst6(e,box).y);
    row.style.top=y+'px';row.append(studyElement('b',key.split(':')[2]));
    for(const entry of refs.slice(0,wide?2:0)){
      const b=studyButton(shortStudyRef(entry.target),()=>previewStudyVerse(entry.target,entry.version),entry.own?'ref-personal':'ref-editorial');
      b.setAttribute('aria-label','Vorschau '+labelStudyTarget(entry.target)+(entry.own?' · persönlich':' · redaktionell'));
      if(entry.own&&/^#[0-9a-f]{6}$/i.test(entry.color||''))b.style.borderColor=entry.color;
      row.append(b);
    }
    if(comments||missing.has(key)||refs.length>(wide?2:0)){
      const b=studyButton(missing.has(key)?'✎':comments?'· Notiz':'…',()=>openStudyMargin(key),'ref-overview');
      b.setAttribute('aria-label','Randnotizen und Parallelstellen zu '+ref(key));row.append(b);
    }
    rail.append(row);sheet.append(rail);
    const h=row.offsetHeight;
    if(!print&&y+h>box.h-12){overflow.push(key);row.remove();continue;}
    top=y+h+3;
  }
  if(overflow.length){
    const all=studyButton('…',()=>openStudyMargin(overflow[0],overflow),'ref-more');
    all.setAttribute('aria-label','Weitere Randnotizen auf dieser Seite');rail.append(all);
  }
}
function openStudyMargin(key,keys=[key]){
  const d=studyDialog('study-margin','Am Seitenrand · '+ref(key));
  for(const k of keys){
    if(keys.length>1)d.append(studyElement('h3',ref(k)));
    for(const entry of studyReferenceRows(k))d.append(studyButton(labelStudyTarget(entry.target)+(entry.own?' · persönlich':''),()=>previewStudyVerse(entry.target,entry.version)));
    inkNotes6(k,d);renderStudyCards(k,d,false);
    d.append(studyButton('Vers bearbeiten',()=>{d.close();openVerseFocus(k,true);}));
  }
  d.showModal();
}
async function previewStudyVerse(target,edition=primary){
  const returnToBook=page==='book'?{scope:bookPrefs.scope,anchor:currentAnchor5(),zoom:inkPrefs6.zoom,
    top:(verseFocus?verseFocus.prior.scroll:(readerScrollSurface().scrollY??readerScrollSurface().scrollTop)),left:$('bookPreview')?.scrollLeft||0}:null;
  const version=Object.hasOwn(versions,edition)&&edition!=='doc7'?edition:'luth1912';
  const d=studyDialog('study-reference-preview',labelStudyTarget(target));
  d.classList.add('reference-preview');
  const run=studyID();d.dataset.run=run;
  const copy=studyElement('div',undefined,'reference-text');
  d.append(studyElement('p',versionLabel(version),'muted'),copy);
  copy.textContent='Text wird geladen …';if(!d.open)d.showModal();
  const [id,c,n]=target.start,end=target.end||target.start;
  const rows=[];let incomplete=false;
  for(let ch=c;ch<=Math.min(end[1],c+2)&&rows.length<20;ch++){
    const data=await chapterData(version,id,ch);
    const from=ch===c?Math.max(1,n):1,to=ch===end[1]?(end[2]||Infinity):Infinity;
    const vs=data.vs.filter(v=>+v.number>=from&&+v.number<=to);
    if(!vs.length||!data.complete)incomplete=true;
    for(const v of vs.slice(0,20-rows.length))rows.push([ch,v]);
  }
  if(!d.open||d.dataset.run!==run)return;copy.replaceChildren();
  for(const [ch,v] of rows){const para=studyElement('p');para.append(studyElement('sup',ch+':'+v.number),document.createTextNode(' '+v.text));copy.append(para);}
  if(!rows.length)copy.append(studyElement('p','Diese Stelle ist in der gewählten Ausgabe derzeit lokal nicht verfügbar.'));
  else if(incomplete)copy.append(studyElement('small','Vorschau enthält verfügbare Textauszüge.'));
  if(target.end)copy.append(studyElement('small','Vorschau bis zu drei Kapitel und 20 Verse.'));
  d.append(studyButton('Im Zusammenhang öffnen',()=>{
    d.close();
    if(verseFocus){verseFocus.navigating=true;const dialog=verseFocus.d;dialog.addEventListener('close',()=>setTimeout(()=>navigate(),0),{once:true});dialog.close();}
    else navigate();
    function navigate(){
      if(returnToBook)history.replaceState({studyReturn:returnToBook},'');
      primary=version;set('primary',primary);openAt(id,c,n);
    }
  }));
}
