/* Copyright © 2026 Simon Mark – Sola Scriptura. All rights reserved. */
let verseFocus=null;
let focusOpening=false;
let lastVerseTap=null;

function studyDialog(id,title){
  let d=$(id);
  if(!d){d=studyElement('dialog');d.id=id;d.className=id.startsWith('inductive-')?'study-dialog inductive-dialog':'study-dialog';document.body.append(d);}
  d.replaceChildren();
  const header=studyElement('div',undefined,'study-dialog-head');
  const heading=studyElement('h2',title);heading.id=id+'-heading';
  const close=studyButton('×',()=>d.close());close.setAttribute('aria-label','Schließen');
  header.append(heading,close);d.append(header);d.setAttribute('aria-labelledby',heading.id);
  return d;
}
function studyField(label,name,value='',type='text'){
  const field=studyElement('label',label),input=studyElement(type==='textarea'?'textarea':'input');
  if(type!=='textarea')input.type=type;
  input.name=name;input.value=value;input.maxLength=type==='textarea'?16000:500;
  field.append(input);return field;
}
function studyVerseTap(e,event){
  if(verseFocus||inkDraft6)return;
  const key=e.dataset.inkKey,t=performance.now();
  if(lastVerseTap?.key===key&&t-lastVerseTap.time<420&&Math.hypot(event.clientX-lastVerseTap.x,event.clientY-lastVerseTap.y)<28){
    lastVerseTap=null;openVerseFocus(key);return;
  }
  lastVerseTap={key,time:t,x:event.clientX,y:event.clientY};
  p9SelectVerse(e);
}
function zoomVerseFocus(z){
  const work=$('vf-viewport');if(!work||!verseFocus?.sheet)return;
  const sheet=verseFocus.sheet, base=Math.min(1.2,(work.clientWidth-24)/sheet.offsetWidth);
  verseFocus.zoom=Math.min(5,Math.max(1,z));
  const scale=base*verseFocus.zoom,wrap=sheet.parentElement;
  sheet.style.transform='scale('+scale+')';wrap.style.width=sheet.offsetWidth*scale+'px';wrap.style.height=sheet.offsetHeight*scale+'px';
}
async function openVerseFocus(key,panel=false){
  if(verseFocus||focusOpening||inkDraft6||!studyKey(key))return;
  const [id,c,n]=key.split(':'),edition=primary;
  focusOpening=true;
  try{
    const loaded=r5.chapters?.find(ch=>pos.id===id&&ch.c===+c)?.vs.find(v=>v.number===+n);
    const item=loaded||(await chapterData(edition,id,+c)).vs.find(v=>+v.number===+n);
    if(!item){alert('Dieser Vers ist lokal nicht verfügbar.');return;}
    if(page!=='book'||primary!==edition||inkDraft6)return;
    const d=studyDialog('verse-focus','Vers bearbeiten · '+ref(key));
    const prior={x:$('bookPreview').scrollLeft,ink:inkMode6,palette:paletteView,tool:inkPrefs6.tool,slot:inkPrefs6.slot9,
      mode:T9.mode,focus:document.activeElement,scroll:readerScrollSurface().scrollY??readerScrollSurface().scrollTop};
    verseFocus={key,group:studyID(),zoom:1,sheet:null,prior,d,panel:false};
    const controls=studyElement('div',undefined,'vf-controls');controls.setAttribute('role','toolbar');controls.setAttribute('aria-label','Fokuswerkzeuge');
    controls.append(studyButton('Notizen & Verweise',()=>focusInspector(!verseFocus.panel)),
      studyButton('Neue Handschrift',()=>{verseFocus.group=studyID();inkMode6=true;inkTool6('free');studySaveStatus('Neue Handschriftgruppe');}),
      studyButton('Stifte',()=>{inkMode6=!inkMode6;inkToolbar6();}),
      studyButton('−',()=>zoomVerseFocus(verseFocus.zoom/1.25)),studyButton('+',()=>zoomVerseFocus(verseFocus.zoom*1.25)));
    const status=studyElement('output','Bereit');status.id='vf-save';status.setAttribute('aria-live','polite');controls.append(status);
    const grid=studyElement('div',undefined,'vf-grid'),work=studyElement('div',undefined,'vf-work');work.id='vf-viewport';
    const wrap=studyElement('div',undefined,'vf-wrap'),paper=studyElement('article',undefined,'r5-sheet vf-sheet');
    paper.dataset.owner=key;paper.append(studyElement('p',ref(key),'vf-sheet-ref'));
    const v=studyElement('div',undefined,'vf-verse');v.dataset.inkKey=key;
    if(item.rich){v.innerHTML=richMarkup(item.rich);}else v.textContent=item.text;
    paper.append(v);wrap.append(paper);work.append(wrap);
    const inspector=studyElement('div',undefined,'vf-inspector');inspector.id='vf-inspector';
    grid.append(work,inspector);d.append(controls,grid);
    verseFocus.sheet=paper;
    d.showModal();
    inkMode6=true;t9Mode(inductiveProject()&&induction.palette?'select':'navigate');inkTool6('free');paletteView='compact';inkToolbar6();
    d.append($('inkToolbar6'));
    installStudyLasso(work);inkWire6(work);zoomVerseFocus(1);inkRenderSheet6(paper);renderFocusInspector();
    focusInspector(panel||innerWidth>=1000);
    const ro=new ResizeObserver(()=>{if(verseFocus?.d===d)zoomVerseFocus(verseFocus.zoom);});ro.observe(work);
    history.pushState({...history.state,verseFocus:true},'');
    d.addEventListener('close',()=>{
      ro.disconnect();
      if(verseFocus?.d!==d)return;
      if(history.state?.verseFocus&&!verseFocus.navigating)history.back();
      verseFocus=null;inkDraft6=null;T9.points.clear();T9.gesture=null;T9.pinch=null;t9Clear();
      document.body.append($('inkToolbar6'));
      inkMode6=prior.ink;paletteView=prior.palette;
      inkPrefs6.slot9=prior.slot;p9Apply(prior.slot===null?inkPrefs6.presets9[prior.tool]:inkPrefs6.favorites9[prior.slot]);
      t9Mode(prior.mode);inkRefresh6();
      readerScrollSurface().scrollTo({top:prior.scroll,behavior:'instant'});
      if($('bookPreview'))$('bookPreview').scrollLeft=prior.x;
      if(prior.focus?.isConnected)prior.focus.focus({preventScroll:true});
    },{once:true});
  }finally{focusOpening=false;}
}
window.addEventListener('popstate',()=>{if(verseFocus&&!history.state?.verseFocus)verseFocus.d.close();});
function focusInspector(open){
  if(!verseFocus)return;
  verseFocus.panel=open;
  if(open)renderFocusInspector();
  verseFocus.d.classList.toggle('inspector-open',open);
  $('vf-inspector').hidden=!open;
  zoomVerseFocus(verseFocus.zoom);
}
function renderFocusInspector(){
  if(!verseFocus)return;
  const key=verseFocus.key,el=$('vf-inspector');
  el.replaceChildren(studyElement('h3','Meine Notizen'));
  const tools=studyElement('div',undefined,'vf-tools');
  tools.append(studyButton('Lasso gruppieren',()=>{verseFocus.lasso=true;if(innerWidth<1000)focusInspector(false);studySaveStatus('Striche mit dem Lasso umranden');}),studyButton('Kommentar hinzufügen',()=>editStudyObject('comment',key)),
    studyButton('Parallelstelle hinzufügen',()=>editStudyObject('xref',key)),
    studyButton('Wortgruppe wählen',()=>{t9Mode('select');if(innerWidth<1000)focusInspector(false);studySaveStatus('Wörter antippen oder überstreichen');}));
  const suggest=studyElement('label',' Formvorschläge bei Fineliner');
  const check=studyElement('input');check.type='checkbox';check.checked=!!verseFocus.suggest;
  check.onchange=()=>{verseFocus.suggest=check.checked;renderFocusInspector();};suggest.prepend(check);
  if(inductiveProject())tools.append(studyButton('Studienwerkzeuge',()=>openInductiveWorkbench(key)));
  el.append(tools,suggest);
  if(!inductiveProject()&&notes[key]?.note)el.append(studyElement('p',notes[key].note,'vf-legacy-note'));
  if(verseFocus.suggest){const last=inkFor6(key).filter(s=>!s.semantic).at(-1);if(last)renderShapeSuggestion(last,el);}
  inkNotes6(key,el);renderStudyCards(key,el,false);
  if(inductiveProject()&&studyFilters.comments)renderInductiveEntries(key,el);
}
function renderStudyCards(key,el,allowFocus=true){
  const rows=[...studyRows(key,'comment'),...studyRows(key,'xref')].sort((a,b)=>(b.updated||0)-(a.updated||0));
  if(rows.length){
    const search=studyElement('input');search.placeholder='Kommentare und Verweise filtern';search.setAttribute('aria-label',search.placeholder);
    const cards=studyElement('div');
    function draw(){
      cards.replaceChildren();
      const needle=search.value.toLocaleLowerCase('de');
      for(const row of rows){
        const incoming=row.ownerKey!==key;
        const refs=(row.targets||[]).map(labelStudyTarget).join(' ');
        if(![row.title,row.text,row.notebook,row.tags?.join(' '),refs].join(' ').toLocaleLowerCase('de').includes(needle))continue;
        const card=studyElement('section',undefined,'study-card');
        const topic=row.type==='xref'&&!incoming?studyReferenceTopics(key).find(t=>t.id===row.id):null;
        card.append(studyElement('strong',topic?referenceTopicLabel(topic):row.title||((incoming?'Rückverweis':row.category)||'Persönlicher Kommentar')));
        if(row.text)card.append(studyElement('p',row.text));
        if(row.notebook||row.tags?.length)card.append(studyElement('small',[row.notebook,...(row.tags||[])].filter(Boolean).join(' · ')));
        if(row.anchorId){
          const anchor=ink6.find(s=>s.id===row.anchorId);
          if(anchor?.semantic)card.append(studyElement('small',anchor.semantic.targets.flatMap(t=>t.ranges.map(r=>'„'+r.quote+'“')).join(' · '),'study-anchor-label'));
        }
        const actions=studyElement('div',undefined,'vf-tools');
        if(row.type==='xref'){
          const targets=incoming?[{start:row.ownerKey.split(':').map((x,i)=>i?+x:x)}]:row.targets;
          for(const [i,t] of targets.entries())actions.append(studyButton((targets.length>1?(i+1)+'. ':'')+labelStudyTarget(t),()=>previewStudyVerse(t,row.version,topic)));
        }
        actions.append(studyButton('Bearbeiten',()=>editStudyObject(row.type,row.ownerKey,row)));
        actions.append(studyButton('Löschen',async()=>{if(confirm('Diesen Eintrag löschen?')){try{await saveStudyObject(row,true);refreshStudyCards();}catch(e){alert(e.message);}}}));
        card.append(actions);cards.append(card);
      }
    }
    search.oninput=draw;el.append(search,cards);draw();
  }
  if(allowFocus)el.append(studyButton('Kommentar hinzufügen',()=>editStudyObject('comment',key)),studyButton('Parallelstelle hinzufügen',()=>editStudyObject('xref',key)));
}
function refreshStudyCards(){
  if(verseFocus)renderFocusInspector();
  if(page==='notes')collection();
  const box=$('study-dialog-cards');
  if(box){const key=box.dataset.key;box.replaceChildren();renderStudyCards(key,box);}
}
function labelStudyTarget(t){return ref(t.start.join(':'))+(t.end?'–'+(t.end[1]===t.start[1]?t.end[2]:t.end[1]+','+t.end[2]):'');}
function editStudyObject(type,key,prior){
  const dialog=studyDialog('study-edit',type==='comment'?'Persönlicher Kommentar':'Persönliche Parallelstelle');
  const form=studyElement('form');
  form.append(studyElement('p',ref(key),'muted'),studyField(type==='xref'?'Thema':'Titel','title',prior?.title),
    studyField('Text','text',prior?.text,'textarea'),studyField('Notizbuch','notebook',prior?.notebook),studyField('Tags','tags',prior?.tags?.join(', ')));
  const category=studyElement('select');category.name='category';
  for(const name of type==='comment'?['Beobachtung','Auslegung','Anwendung','Erinnerung']:['Vergleich','Zitat','Thema','Kontext'])category.add(new Option(name));
  if(prior?.category)category.value=prior.category;
  const label=studyElement('label','Kategorie');label.append(category);form.append(label);
  if(type==='xref'){
    const field=studyField('Ziele (z. B. Hebr 1,5; Ps 2,7–9)','targets',prior?.targets?.map(labelStudyTarget).join('; '));
    form.append(field,studyButton('Bibelstellenbrowser',()=>{
      browseStudyTarget=([id,c,n])=>{
        const input=field.querySelector('input');
        input.value=[input.value.trim(),B[id].name+' '+c+(n?','+n:'')].filter(Boolean).join('; ');
        setTimeout(()=>{if(dialog.open)input.focus();},0);
      };
      openBrowser();
    }));
  }
  const anchor=studyElement('select');anchor.name='anchor';
  anchor.add(new Option('Ganzer Vers',''));
  for(const mark of inkFor6(key).filter(s=>s.semantic)){
    anchor.add(new Option(mark.semantic.targets.filter(t=>t.key===key).flatMap(t=>t.ranges.map(r=>r.quote)).join(' · '),mark.id));
  }
  anchor.value=prior?.anchorId||'';
  const anchorField=studyElement('label','Textbezug');anchorField.append(anchor);form.append(anchorField);
  if(type==='xref')form.append(studyField('Farbe','color',prior?.color||'#856224','color'));
  const msg=studyElement('output');msg.setAttribute('role','status');
  const save=studyButton('Speichern');save.type='submit';form.append(save,msg);
  form.onsubmit=async e=>{
    e.preventDefault();save.disabled=true;
    try{
      const input=new FormData(form),targets=type==='xref'?parsePassages(input.get('targets')):undefined;
      if(type==='xref'&&(!targets?.length||!targets.every(t=>t.start[2])))throw Error('Bitte gültige Versstellen oder Bereiche eingeben.');
      const text=input.get('text').trim(),title=input.get('title').trim();
      if(!title&&!text&&type==='comment')throw Error('Bitte einen Titel oder Kommentar eingeben.');
      const row={...prior,id:prior?.id||studyID(),type,ownerKey:key,version:prior?.version||(primary==='doc7'?(WL7.bible?.primary||'luth1912'):primary),
        layer:prior?.layer??studyLayer,created:prior?.created||Date.now(),updated:Date.now(),title,text,category:input.get('category'),
        notebook:input.get('notebook').trim(),tags:input.get('tags').split(',').map(x=>x.trim()).filter(Boolean),
        anchorId:input.get('anchor'),inkGroup:prior?.inkGroup||(verseFocus?.key===key?verseFocus.group:''),...(targets?{targets,color:input.get('color')}:{})};
      checkStudyObjects([row]);await saveStudyObject(row);dialog.close();refreshStudyCards();
    }catch(error){msg.textContent=error.message;}finally{save.disabled=false;}
  };
  dialog.append(form);dialog.showModal();
}
const personalVerseDialog=verseDialog;
verseDialog=function(k,text){
  personalVerseDialog(k,text);
  const box=studyElement('section');box.id='study-dialog-cards';box.dataset.key=k;
  renderStudyCards(k,box);$('dialogbody').append(box);
};
const refreshFocusToolbar=inkToolbar6;
inkToolbar6=function(){refreshFocusToolbar();if(verseFocus&&$('inkToolbar6').parentElement!==verseFocus.d)verseFocus.d.append($('inkToolbar6'));};

let browseStudyTarget=null;
function browseSelect(id,c,n){
  if(browseStudyTarget){const select=browseStudyTarget;browseStudyTarget=null;select([id,c,n]);}
  else openAt(id,c,n);
}
$('bookBrowser').addEventListener('close',()=>{browseStudyTarget=null;});
