/* Copyright © 2026 Simon Mark – Sola Scriptura. All rights reserved. */
function shortStudyRef(target){
  const [id,c,n]=target.start,short=abbreviations[ids.indexOf(id)]||id;
  return short+' '+c+','+n+(target.end?'–'+(target.end[1]===c?target.end[2]:target.end[1]+','+target.end[2]):'');
}
function studyReferenceTopics(key){
  const rows=studyRows(key,'xref').filter(row=>row.ownerKey===key).sort((a,b)=>(a.created||0)-(b.created||0)||a.id.localeCompare(b.id));
  return rows.map((row,index)=>({...row,number:rows.length>1?index+1:null}));
}
function studyReferenceRows(key){
  const own=studyFilters.personal?studyReferenceTopics(key):[];
  const editorial=studyFilters.editorial?[...(builtRefs[key]||[]),...(Array.isArray(modules.refs[key])?modules.refs[key]:[])]:[];
  return [
    ...own.flatMap(topic=>topic.targets.map(target=>({target,version:topic.version,own:true,title:topic.title,color:topic.color,topic}))),
    ...[...new Set(editorial)].filter(k=>studyKey(k)&&ids.includes(k.split(':')[0])).map(k=>{
      const [id,c,n]=k.split(':');return {target:{start:[id,+c,+n]},version:primary==='doc7'?'luth1912':primary,own:false};
    })
  ];
}
function referenceTopicLabel(topic){
  return (topic.number?topic.number+'. ':'')+(topic.title?.trim()||'Parallelstellen');
}
function referencePreviewButton(entry,label=shortStudyRef(entry.target)){
  const b=studyButton(label,()=>previewStudyVerse(entry.target,entry.version,entry.topic),entry.own?'ref-personal':'ref-editorial');
  b.setAttribute('aria-label','Vorschau '+labelStudyTarget(entry.target)+(entry.own?' · persönlich':' · redaktionell'));
  return b;
}
function drawReferenceRail(sheet,box,verses,missing){
  sheet.querySelectorAll(':scope > .reference-rail').forEach(rail=>rail.remove());
  if(sheet.classList.contains('measure-sheet'))return;
  const columns=[...sheet.querySelectorAll('.sheet-column')],css=getComputedStyle(sheet);
  const footer=sheet.querySelector('.sheet-foot');
  const bottom=footer?inkRect6(footer.getBoundingClientRect(),box).y-5:box.h-5;
  for(const [i,column] of columns.entries()){
    const side=columns.length===2&&i===0?'left':'right';
    const width=Math.max(0,parseFloat(side==='left'?css.paddingLeft:css.paddingRight)-8);
    const candidates=[],seen=new Set();
    for(const e of verses){
      const key=e.dataset.inkKey;
      if(!column.contains(e)||seen.has(key))continue;
      seen.add(key);
      const refs=studyReferenceRows(key),comments=studyFilters.comments&&studyRows(key,'comment').length;
      if(!refs.length&&!comments&&!missing.has(key))continue;
      candidates.push({e,key,refs,comments});
    }
    if(!candidates.length)continue;
    const rail=studyElement('div',undefined,'reference-rail reference-rail-'+side);
    rail.setAttribute('aria-label',side==='left'?'Parallelstellen links':'Parallelstellen rechts');
    rail.style.width=width+'px';
    const overflow=[], exportPage=!!sheet.closest('.study-export-stage');
    sheet.append(rail);
    let nextY=0;
    for(const {e,key,refs,comments} of candidates){
      const y=Math.max(nextY,inkFirst6(e,box).y);
      const row=studyElement('div',undefined,'reference-row');
      row.dataset.refOwner=key;row.style.top=y+'px';
      row.append(studyElement('b',key.split(':')[2]));
      const topics=[...new Map(refs.filter(r=>r.own).map(r=>[r.topic.id,r.topic])).values()];
      const shown=width>=30?topics.slice(0,2):[];
      for(const topic of shown){
        const group=studyElement('div',undefined,'reference-topic');
        if(/^#[0-9a-f]{6}$/i.test(topic.color||''))group.style.setProperty('--reference-color',topic.color);
        const heading=studyButton('',()=>openReferenceTopic(topic),'ref-topic-title');
        heading.append(studyElement('span',referenceTopicLabel(topic)));
        group.append(heading);
        const entry=refs.find(r=>r.topic?.id===topic.id);
        if(entry){
          const label=shortStudyRef(entry.target)+(topic.targets.length>1?' +'+(topic.targets.length-1):'');
          group.append(referencePreviewButton(entry,label));
        }
        row.append(group);
      }
      const editorial=refs.filter(r=>!r.own);
      if(!topics.length&&width>=28)for(const entry of editorial.slice(0,2))row.append(referencePreviewButton(entry));
      if(comments||missing.has(key)||topics.length>shown.length||editorial.length>(topics.length?0:2)||width<28){
        const button=studyButton(missing.has(key)?'✎':comments?'Notiz':'…',()=>openStudyMargin(key),'ref-overview');
        button.setAttribute('aria-label','Randnotizen und Parallelstellen zu '+ref(key));row.append(button);
      }
      rail.append(row);
      if(y+row.offsetHeight>bottom){
        row.remove();overflow.push(key);continue;
      }
      nextY=y+row.offsetHeight+5;
    }
    if(overflow.length){
      const more=studyButton('…',()=>openStudyMargin(overflow[0],overflow),'ref-more');
      more.setAttribute('aria-label','Weitere Randnotizen '+(side==='left'?'links':'rechts'));
      more.style.top=Math.max(0,bottom-12)+'px';
      if(!exportPage)rail.append(more);
    }
  }
}
function renderReferenceTopic(topic,el){
  const group=studyElement('section',undefined,'study-reference-topic');
  group.append(studyElement('h3',referenceTopicLabel(topic)));
  if(topic.text)group.append(studyElement('p',topic.text));
  const list=studyElement(topic.targets.length>1?'ol':'ul');
  for(const target of topic.targets){
    const li=studyElement('li');
    li.append(referencePreviewButton({target,version:topic.version,own:true,topic},labelStudyTarget(target)));
    list.append(li);
  }
  group.append(list);el.append(group);
}
function openReferenceTopic(topic){
  const d=studyDialog('study-reference-topic','Parallelstellen · '+ref(topic.ownerKey));
  renderReferenceTopic(topic,d);d.showModal();
}
function openStudyMargin(key,keys=[key]){
  const d=studyDialog('study-margin','Am Seitenrand · '+ref(key));
  for(const k of keys){
    if(keys.length>1)d.append(studyElement('h3',ref(k)));
    const entries=studyReferenceRows(k);
    for(const topic of new Map(entries.filter(entry=>entry.own).map(entry=>[entry.topic.id,entry.topic])).values())renderReferenceTopic(topic,d);
    for(const entry of entries.filter(entry=>!entry.own))d.append(referencePreviewButton(entry,labelStudyTarget(entry.target)));
    inkNotes6(k,d);renderStudyCards(k,d,false);
    d.append(studyButton('Vers bearbeiten',()=>{d.close();openVerseFocus(k,true);}));
  }
  d.showModal();
}
async function previewStudyVerse(target,edition=primary,topic=null){
  const returnToBook=page==='book'?{scope:bookPrefs.scope,anchor:currentAnchor5(),zoom:inkPrefs6.zoom,
    top:(verseFocus?verseFocus.prior.scroll:(readerScrollSurface().scrollY??readerScrollSurface().scrollTop)),left:$('bookPreview')?.scrollLeft||0}:null;
  const version=Object.hasOwn(versions,edition)&&edition!=='doc7'?edition:'luth1912';
  const d=studyDialog('study-reference-preview',labelStudyTarget(target));
  d.classList.add('reference-preview');
  const run=studyID();d.dataset.run=run;
  const copy=studyElement('div',undefined,'reference-text');
  if(topic)d.append(studyElement('p',referenceTopicLabel(topic),'ref-preview-topic'));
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
