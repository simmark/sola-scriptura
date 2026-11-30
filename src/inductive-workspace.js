/* Copyright © 2026 Simon Mark – Sola Scriptura. All rights reserved. */
function inductiveKey(){
  if(verseFocus)return verseFocus.key;
  if(page==='book'&&P9.selectedVerse?.startsWith(pos.id+':'+pos.c+':'))return P9.selectedVerse;
  if(page==='book'&&r5.loaded){const p=currentAnchor5();return pos.id+':'+p.c+':'+(p.n||1);}
  return pos.id+':'+pos.c+':1';
}
function inductiveRef(key){
  const [id,c,n]=key.split(':');
  return n==='0'?(B[id]?.name||id)+' '+c:ref(key);
}
function activateInductiveProject(project,navigate=true){
  studyLayer=project.id;
  induction.symbol=project.favorites[0]||'god';induction.palette=true;
  if(navigate){inkMode6=true;paletteView='compact';T9.mode='select';}
  Object.assign(studyFilters,{marks:true,ink:true,comments:true,personal:true,editorial:true},project.visibility);
  inkUndo6=[];inkRedo6=[];t9Clear();
  set('inductiveProject',project.id);
  if(navigate)inductiveAnchorRef(project.location,project.version);
}
function leaveInductiveStudy(){
  studyLayer='';set('inductiveProject','');inkUndo6=[];inkRedo6=[];t9Clear();
  Object.assign(studyFilters,{marks:true,ink:true,comments:true,personal:true,editorial:true});
  go('inductive');
}
function editInductiveProject(prior,initialKey=inductiveKey()){
  const d=studyDialog('inductive-project-editor',prior?'Projekt bearbeiten':'Neues Studienprojekt');
  const f=studyElement('form'),msg=studyElement('output');msg.setAttribute('role','status');
  f.append(studyField('Projektname','title',prior?.title),studyField('Beschreibung','text',prior?.text,'textarea'),
    studyField('Startstelle','passage',inductiveRef(prior?.location||initialKey)));
  const save=studyButton('Projekt speichern');save.type='submit';f.append(save,msg);d.append(f);
  f.onsubmit=async e=>{
    e.preventDefault();const data=new FormData(f),passage=String(data.get('passage')).trim();
    let parts=parseRef(passage);
    if(!parts&&passage===inductiveRef(prior?.location||initialKey)){
      parts=(prior?.location||initialKey).split(':');parts=[parts[0],+parts[1],+parts[2]];
    }
    if(!parts||!B[parts[0]]||parts[1]<1||parts[1]>B[parts[0]].n){msg.textContent='Gib eine Stelle wie Psalm 2,1 ein.';return;}
    const row={...prior,type:'inductive-project',id:prior?.id||studyID(),title:data.get('title').trim(),text:data.get('text').trim(),
      location:[parts[0],parts[1],parts[2]||1].join(':'),version:parts[0].startsWith('doc7_')?'doc7':(prior?.version|| (primary==='doc7'?'luth1912':primary)),
      favorites:prior?.favorites||['god','jesus','faith','grace','suffer','time','place'],updated:Date.now()};
    save.disabled=true;
    try{checkStudyObjects([row]);await saveStudyObject(row);d.close();if(prior){if(page==='inductive')inductive();}else activateInductiveProject(row);}
    catch(err){msg.textContent=err.message;}finally{save.disabled=false;}
  };
  d.showModal();
}
const projectImportPicker=(after,buttonLabel='Studienpaket importieren')=>{
  const field=studyField(buttonLabel,'inductive-import','','file'),input=field.querySelector('input'),msg=studyElement('p');
  input.accept='.json,application/json';msg.setAttribute('role','status');
  input.onchange=async()=>{
    const file=input.files[0];if(!file)return;
    try{
      if(file.size>50_000_000)throw Error('Datei ist zu groß.');
      const data=JSON.parse(await file.text()),result=await mergeStudyExchange(data,true);
      msg.textContent=result.added+' neu · '+result.duplicates+' vorhanden · '+result.conflicts+' Konflikte.';
      msg.append(studyButton('Importieren',async()=>{
        try{await mergeStudyExchange(data);after();}
        catch(e){msg.textContent=e.message;}
      }));
    }catch(e){msg.textContent=e.message;}finally{input.value='';}
  };
  field.append(msg);return field;
};
function inductive(){
  const main=$('main'),current=inductiveProject(),projects=[...studyObjects.values()].filter(x=>x.type==='inductive-project');
  const hero=studyElement('section',undefined,'inductive-hero');
  const copy=studyElement('div',undefined,'inductive-hero-copy');
  copy.append(studyElement('p','SOLA SCRIPTURA / STUDIENBIBLIOTHEK','inductive-eyebrow'),
    studyElement('h1','Induktiv studieren'),studyElement('p','Vom markierten Wort zur eigenen Studienliste.'),
    studyButton('Neues Studienprojekt',()=>editInductiveProject(),'primary'));
  const art=studyElement('div',undefined,'inductive-hero-legend');
  for(const id of ['god','love','faith','time','place','grace']){
    const s=defaultSymbols.find(s=>s.id===id),tile=studyElement('div');
    tile.append(symbolGlyph(s),studyElement('span',s.title));art.append(tile);
  }
  hero.append(copy,art);
  const list=studyElement('section',undefined,'inductive-home-projects');
  list.append(studyElement('h2','Meine Projekte'));
  for(const row of projects){
    const card=studyElement('article',undefined,'inductive-project-card');
    const summary=studyElement('div');
    summary.append(studyElement('small',inductiveRef(row.location),'inductive-eyebrow'),studyElement('h3',row.title));
    if(row.text)summary.append(studyElement('p',row.text));
    const actions=studyElement('div',undefined,'inductive-actions');
    actions.append(studyButton('Studie öffnen',()=>activateInductiveProject(row),'primary'),
      studyButton('Bearbeiten',()=>editInductiveProject(row)),
      studyButton('Studienpaket exportieren',()=>exportInductiveProject(row)));
    if(current?.id===row.id)actions.append(studyButton('Projektebene ausblenden',leaveInductiveStudy));
    card.append(summary,actions);list.append(card);
  }
  if(!projects.length)list.append(studyElement('p','Lege ein Projekt für ein Kapitel, ein Buch oder ein Thema an.','muted'));
  const importer=studyElement('details',undefined,'inductive-home-import');
  importer.append(studyElement('summary','Studienpaket importieren'),projectImportPicker(inductive));
  main.replaceChildren(hero,list,importer);
}
function refreshInductiveBook(){
  if(page==='book'&&r5.loaded){const a=currentAnchor5();compose5(a);}
  else inkRefresh6();
}
function editInductiveEntry(key,kind,prior){
  const project=inductiveProject(),d=studyDialog('inductive-entry-editor',kind);
  if(!project)return;
  const isHeading=['Kapitelthema','Abschnitt'].includes(kind);
  const ownerKey=kind==='Kapitelthema'?key.replace(/:\d+$/,':0'):key;
  const existing=prior||(isHeading?studyRows(ownerKey,'inductive-entry').find(r=>r.category===kind):null);
  const f=studyElement('form'),msg=studyElement('output');
  msg.setAttribute('role','status');
  f.append(studyElement('p',inductiveRef(ownerKey),'muted'));
  f.append(studyField(kind==='Kapitelthema'?'Kapitelthema':kind==='Abschnitt'?'Abschnittsüberschrift':'Eintrag','text',existing?.text,isHeading?'text':'textarea'));
  const save=studyButton('Eintrag speichern');save.type='submit';f.append(save,msg);d.append(f);d.showModal();
  f.onsubmit=async e=>{
    e.preventDefault();const value=String(new FormData(f).get('text')).trim();
    const row={...existing,type:'inductive-entry',id:existing?.id||studyID(),layer:project.id,ownerKey,
      category:kind,text:isHeading?value.slice(0,100):value,version:existing?.version||primary,updated:Date.now(),created:existing?.created||Date.now()};
    save.disabled=true;
    try{
      validateInductiveObject(row);await saveStudyObject(row);d.close();
      if(isHeading)refreshInductiveBook();
      if($('inductive-workbench')?.open)renderInductiveWorkbench(key);
      if(verseFocus)renderFocusInspector();
    }catch(e){msg.textContent=e.message;}finally{save.disabled=false;}
  };
}
function renderInductiveEntries(key,root,options={}){
  const chapterKey=key.replace(/:\d+$/,':0');
  const rows=[...new Map([...studyRows(chapterKey,'inductive-entry'),...studyRows(key,'inductive-entry')].map(row=>[row.id,row])).values()];
  const sorted=rows.sort((a,b)=>a.created-b.created);
  let number=0;
  for(const row of sorted){
    const el=studyElement('article',undefined,'inductive-entry');
    const label=row.category==='Beobachtung'?(++number)+'. '+row.category:row.category;
    el.append(studyElement('strong',label),studyElement('p',row.text));
    if(options.edit){
      const actions=studyElement('div',undefined,'inductive-actions');
      actions.append(studyButton('Bearbeiten',()=>editInductiveEntry(key,row.category,row)),
        studyButton('Löschen',async()=>{
          if(!confirm('Diesen Studieneintrag löschen?'))return;
          try{await saveStudyObject(row,true);refreshInductiveBook();renderInductiveWorkbench(key);}
          catch(e){alert(e.message);}
        }));
      el.append(actions);
    }
    root.append(el);
  }
}
function openInductiveWorkbench(key=inductiveKey()){
  if(!inductiveProject())return;
  const dialog=studyDialog('inductive-workbench',inductiveProject().title);
  const root=studyElement('div',undefined,'inductive-workbench-body');root.id='inductive-workbench-body';
  dialog.append(root);renderInductiveWorkbench(key);dialog.showModal();
}
function renderInductiveWorkbench(key){
  const root=$('inductive-workbench-body'),project=inductiveProject();if(!root||!project)return;
  root.replaceChildren(studyElement('p',inductiveRef(key),'inductive-eyebrow'));
  const tools=studyElement('div',undefined,'inductive-actions');
  tools.append(studyButton('Themenregister',()=>openInductiveIndex()),studyButton('Studienlisten',()=>openInductiveLists(key)),
    studyButton('Schlüsselwortsuche',()=>openKeywordSearch(inductiveSymbol(induction.symbol),key)),
    studyButton('Randnotiz',()=>{jumpInductiveFocus(key);}),studyButton('Kommentar',()=>editStudyObject('comment',key)),
    studyButton('Parallelstelle',()=>editStudyObject('xref',key)),studyButton('Projekt exportieren',()=>exportInductiveProject(project)));
  root.append(tools);
  const steps=studyElement('div',undefined,'inductive-study-steps');
  function section(title,types){
    const card=studyElement('section',undefined,'inductive-step');
    card.append(studyElement('h3',title));const buttons=studyElement('div',undefined,'inductive-actions');
    for(const kind of types)buttons.append(studyButton(kind,()=>editInductiveEntry(key,kind)));
    card.append(buttons);steps.append(card);
  }
  section('Text gliedern',['Kapitelthema','Abschnitt']);
  section('Beobachten',['Wer?','Was?','Wann?','Wo?','Warum?','Wie?','Beobachtung','Gegensatz','Vergleich']);
  section('Deuten und anwenden',['Auslegung','Schlussfolgerung','Anwendung']);
  root.append(steps);renderInductiveEntries(key,root,{edit:true});
  const layers=studyElement('fieldset',undefined,'inductive-layers');
  layers.append(studyElement('legend','Sichtbare Ebenen'));
  for(const [field,title] of Object.entries({marks:'Wortmarkierungen',ink:'Handschrift',comments:'Kommentare und Beobachtungen',personal:'Eigene Parallelstellen',editorial:'Redaktionelle Parallelstellen'})){
    const input=studyElement('input');input.type='checkbox';input.checked=studyFilters[field];
    const label=studyElement('label');label.append(input,document.createTextNode(' '+title));
    input.onchange=async()=>{
      const active=inductiveProject();
      try{const visibility={...studyFilters,[field]:input.checked};await saveStudyObject({...active,visibility});
        Object.assign(studyFilters,visibility);refreshInductiveBook();
      }catch(e){input.checked=studyFilters[field];alert(e.message);}
    };
    layers.append(label);
  }
  root.append(layers);
}
function jumpInductiveFocus(key){
  $('inductive-workbench')?.close();
  induction.palette=false;
  if(verseFocus){focusInspector(false);inkMode6=true;t9Mode('free');inkTool6('free');return;}
  if(page==='book'){openVerseFocus(key,true).then(()=>{if(verseFocus)t9Mode('free');});return;}
  inductiveAnchorRef(key);
}
function openInductiveIndex(){
  const d=studyDialog('inductive-index','Themenregister aller Projekte');
  const query=studyElement('input');query.type='search';query.placeholder='Thema, Buch oder Textstelle';query.setAttribute('aria-label',query.placeholder);
  const results=studyElement('div',undefined,'inductive-index-results');
  function draw(){
    results.replaceChildren();const needle=query.value.toLocaleLowerCase('de').trim();
    for(const project of [...studyObjects.values()].filter(o=>o.type==='inductive-project')){
      const entries=entriesFromSymbol(null,project.id).filter(r=>{
        const def=defaultSymbols.find(s=>s.id===r.symbol)||studyObjects.get(r.symbol);
        return [def?.title,project.title,inductiveRef(r.key),r.text].join(' ').toLocaleLowerCase('de').includes(needle);
      });
      const searchable=[...inductiveRows('inductive-entry',project.id),...inductiveRows('comment',project.id),...inductiveRows('xref',project.id),
        ...inductiveRows('inductive-list',project.id).flatMap(list=>list.items.length?list.items.map(item=>({...item,category:list.title})):
          [{...list,category:'Studienliste · '+list.title}])];
      const entriesExtra=searchable.filter(row=>
        [row.title,row.text,row.category,project.title,inductiveRef(row.key||row.ownerKey)].join(' ').toLocaleLowerCase('de').includes(needle));
      if(!entries.length&&!entriesExtra.length)continue;
      results.append(studyElement('h3',project.title));
      for(const row of [...entries,...entriesExtra].slice(0,250)){
        const key=row.key||row.ownerKey;
        const line=studyElement('article',undefined,'inductive-hit');
        const def=defaultSymbols.find(s=>s.id===row.symbol)||studyObjects.get(row.symbol);
        line.append(studyButton(inductiveRef(key),()=>{
          activateInductiveProject(project,false);
          followInductiveOrigin({...row,key,version:row.version||project.version});
        }),studyElement('span',(def?.title||row.title||row.category||'')+' · '+row.text));
        results.append(line);
      }
    }
    if(!results.children.length)results.append(studyElement('p','Keine passenden Einträge.','muted'));
  }
  query.oninput=draw;d.append(query,results);draw();d.showModal();
}
function closeInductiveDialogs(){
  [...document.querySelectorAll('dialog.inductive-dialog[open]')].reverse().forEach(d=>d.close());
  if(verseFocus?.d.open){verseFocus.navigating=true;history.replaceState(null,'');verseFocus.d.close();}
}

function editInductiveList(key,prior){
  const project=inductiveProject(),d=studyDialog('inductive-list-editor',prior?'Studienliste bearbeiten':'Neue Studienliste');
  const form=studyElement('form'),status=studyElement('output');status.setAttribute('role','status');
  const auto=studyElement('select');auto.name='symbol';
  auto.append(new Option('Leere Liste',''),...inductiveSymbols().map(s=>new Option(s.title,s.id)));
  auto.setAttribute('aria-label','Aus bestätigten Markierungen beginnen');
  const label=studyElement('label','Aus bestätigten Markierungen beginnen');label.append(auto);
  form.append(studyField('Überschrift','title',prior?.title),studyField('Leitfrage oder Kommentar','text',prior?.text,'textarea'));
  if(!prior)form.append(label);
  const save=studyButton('Liste speichern');save.type='submit';form.append(save,status);d.append(form);d.showModal();
  form.onsubmit=async e=>{
    e.preventDefault();const data=new FormData(form),seed=data.get('symbol'),items=prior?.items||(seed?entriesFromSymbol(seed):[]);
    const row={...prior,type:'inductive-list',id:prior?.id||studyID(),layer:project.id,ownerKey:prior?.ownerKey||key,
      title:data.get('title').trim(),text:data.get('text').trim(),items,updated:Date.now(),version:primary};
    try{validateInductiveObject(row);await saveStudyObject(row);d.close();showInductiveList(row,key);}
    catch(error){status.textContent=error.message;}
  };
}
function openInductiveLists(key){
  const d=studyDialog('inductive-lists','Thematische Studienlisten');
  d.append(studyButton('Neue Studienliste',()=>editInductiveList(key)));
  const by=inductiveRows('inductive-list');
  for(const row of by){
    const b=studyButton(row.title+' · '+row.items.length,()=>showInductiveList(row,key));d.append(b);
  }
  const section=studyElement('section',undefined,'inductive-auto-lists');
  section.append(studyElement('h3','Bestätigte Schlüsselwörter'));
  const hits=entriesFromSymbol(),ids=new Set(hits.map(x=>x.symbol));
  for(const id of ids){
    const symbol=inductiveSymbol(id)||ink6.find(s=>s.semantic?.symbol?.id===id)?.semantic.symbol;
    if(!symbol)continue;
    section.append(studyButton(symbol.title+' · '+hits.filter(x=>x.symbol===id).length,()=>showInductiveAutoList(symbol,key)));
  }
  if(!hits.length)section.append(studyElement('p','Markiere Wörter, um eine Liste zu erzeugen.','muted'));
  d.append(section);d.showModal();
}
function followInductiveOrigin(row){
  closeInductiveDialogs();
  inductiveAnchorRef(row.key,row.version||primary);
  if(!row.anchorId)return;
  const run=r5.run;
  let attempts=0;
  const highlight=()=>{
    if(page!=='book'||r5.run!==run||attempts++>180)return;
    if(!r5.loaded){requestAnimationFrame(highlight);return;}
    const source=document.querySelector('#bookPreview [data-ink-key="'+row.key+'"]');
    const sheet=source?.closest('.r5-sheet'), annotation=ink6.find(s=>s.id===row.anchorId);
    if(!annotation||!sheet||!source)return;
    const box=inkBox6(sheet), target=a8Target(annotation,source);
    const original=annotation.semantic.targets.find(t=>t.key===row.key)?.ranges;
    const index=original?.findIndex(range=>range.start===row.start&&range.end===row.end);
    const range=target?.ranges[index>=0?index:0];
    if(!range)return;
    const svg=inkSvg6(box.w,box.h);
    svg.classList.add('ink-layer','inductive-origin');sheet.append(svg);
    for(const rect of a8Lines(a8Rects(source,box,range.start,range.end))){
      const outline=document.createElementNS(inkNS6,'rect');
      for(const [name,value] of Object.entries({x:rect.x-2,y:rect.y-2,width:rect.w+4,height:rect.h+4,rx:3,
        'stroke-width':2,stroke:'#336c57',fill:'none','stroke-dasharray':'4 2'}))outline.setAttribute(name,value);
      svg.append(outline);
    }
    setTimeout(()=>svg.remove(),2800);
  };
  requestAnimationFrame(highlight);
}
function listLink(row){
  return studyButton(inductiveRef(row.key),()=>followInductiveOrigin(row));
}
function showInductiveAutoList(symbol,key){
  const d=studyDialog('inductive-auto','Schlüsselwortliste · '+symbol.title);
  const items=entriesFromSymbol(symbol.id), list=studyElement('ol');
  for(const row of items){const li=studyElement('li');li.append(listLink(row),studyElement('span',' '+row.text));list.append(li);}
  d.append(studyButton('Als bearbeitbare Liste speichern',async()=>{
    const row={type:'inductive-list',id:studyID(),layer:studyLayer,ownerKey:key,version:primary,title:symbol.title,items};
    try{validateInductiveObject(row);await saveStudyObject(row);d.close();showInductiveList(row,key);}catch(e){alert(e.message);}
  }),list);
  d.showModal();
}
function showInductiveList(row,key){
  row=studyObjects.get(row.id)||row;
  let d=$('inductive-list-view');
  const wasOpen=!!d?.open;
  d=studyDialog('inductive-list-view',row.title);
  const list=studyElement('ol',undefined,'inductive-list-items');
  const redraw=async next=>{
    try{validateInductiveObject(next);await saveStudyObject(next);showInductiveList(next,key);}
    catch(e){alert(e.message);}
  };
  const tools=studyElement('div',undefined,'inductive-actions');
  tools.append(studyButton('Eintrag hinzufügen',()=>editInductiveListItem(row,key)),
    studyButton('Liste bearbeiten',()=>editInductiveList(key,row)),
    studyButton('Liste löschen',async()=>{if(confirm('Diese Themenliste löschen?')){try{await saveStudyObject(row,true);d.close();}catch(e){alert(e.message);}}}));
  d.append(tools);if(row.text)d.append(studyElement('p',row.text,'inductive-list-comment'));
  for(const [idx,item] of row.items.entries()){
    const el=studyElement('li');
    el.append(listLink(item),studyElement('p',(item.kind?item.kind+' · ':'')+item.text));
    if(item.inkGroup){
      const group=groupInk(item.key).get(item.inkGroup);
      if(group?.length)el.append(inkThumbnail13(group));
    }
    const actions=studyElement('div',undefined,'inductive-actions');
    const move=delta=>{
      const copy=row.items.slice();[copy[idx],copy[idx+delta]]=[copy[idx+delta],copy[idx]];
      return redraw({...row,items:copy,updated:Date.now()});
    };
    const up=studyButton('↑',()=>move(-1)), down=studyButton('↓',()=>move(1));
    up.disabled=idx===0;down.disabled=idx===row.items.length-1;up.setAttribute('aria-label','Eintrag nach oben');down.setAttribute('aria-label','Eintrag nach unten');
    actions.append(up,down,studyButton('Bearbeiten',()=>editInductiveListItem(row,key,item)),
      studyButton('Entfernen',()=>redraw({...row,items:row.items.filter(x=>x.id!==item.id),updated:Date.now()})));
    el.append(actions);list.append(el);
  }
  if(!row.items.length)list.append(studyElement('li','Noch keine Einträge.'));
  d.append(list);if(!wasOpen)d.showModal();
}
function editInductiveListItem(row,key,prior){
  const d=studyDialog('inductive-list-item',prior?'Listeneintrag bearbeiten':'Listeneintrag');
  const form=studyElement('form'),status=studyElement('output');status.setAttribute('role','status');
  const source=prior?.key||key;
  const anchor=studyElement('select');anchor.name='anchor';
  anchor.add(new Option('Ganzer Vers',''));
  const active=entriesFromSymbol().filter(x=>x.key===source);
  for(const entry of active)anchor.add(new Option(entry.text,entry.id));
  anchor.value=active.find(x=>x.anchorId===prior?.anchorId&&x.start===prior?.start)?.id||'';
  const hand=studyElement('select');hand.name='ink';
  hand.add(new Option('Keine Handschrift',''));
  for(const [id,strokes] of groupInk(source))hand.add(new Option('Handschrift '+hand.length+' · '+strokes.length+' Striche',id));
  hand.value=prior?.inkGroup||'';
  const kind=studyElement('select');kind.name='kind';
  for(const name of ['Beobachtung','Kommentar','Gegensatz','Vergleich','Schlussfolgerung','Anwendung'])kind.add(new Option(name));
  kind.value=prior?.kind||'Beobachtung';
  for(const [name,node] of [['Art',kind],['Textanker',anchor],['Handschrift an dieser Stelle',hand]]){
    node.setAttribute('aria-label',name);const l=studyElement('label',name);l.append(node);form.append(l);
  }
  form.append(studyField('Bibelstelle','source',inductiveRef(source)),studyField('Listentext','text',prior?.text,'textarea'));
  const save=studyButton('Listeneintrag speichern');save.type='submit';form.append(save,status);d.append(form);d.showModal();
  form.onsubmit=async e=>{
    e.preventDefault();const values=new FormData(form),str=values.get('source').trim(),parsed=parseRef(str);
    const t=str===inductiveRef(source)?source:parsed?.[2]?parsed.join(':'):null;
    if(!t){status.textContent='Bitte eine gültige Versstelle angeben.';return;}
    const a=t===source?active.find(x=>x.id===values.get('anchor')):null;
    const item={...prior,id:prior?.id||studyID(),key:t,version:prior?.version||primary,
      text:values.get('text').trim()||a?.text||'',kind:kind.value,anchorId:a?.anchorId||'',inkGroup:t===source?hand.value:''};
    if(a){item.start=a.start;item.end=a.end;}
    else{delete item.start;delete item.end;}
    if(!item.text&&!item.inkGroup){status.textContent='Text oder Handschrift auswählen.';return;}
    const next={...row,items:prior?row.items.map(x=>x.id===prior.id?item:x):[...row.items,item],updated:Date.now()};
    try{validateInductiveObject(next);await saveStudyObject(next);d.close();showInductiveList(next,key);}
    catch(err){status.textContent=err.message;}
  };
}

function inductionTokens(text){
  return [...String(text).matchAll(/[\p{L}\p{N}\p{M}]+/gu)].map(m=>({
    value:m[0].normalize('NFC').toLocaleLowerCase('de'),start:m.index,end:m.index+m[0].length
  }));
}
const inductionStem=s=>s.length>=5?s.replace(/(ungen|ern|en|es|er|em|e|s|n)$/u,''):s;
const inductionPronouns=new Set(['er','ihm','ihn','sein','seine','seiner','sie','ihr','ihre','ihnen','wir','uns','euch','deren','denen','derselbe']);
function matchInductiveKeyword(text,query,options={},extra=[]){
  const words=inductionTokens(text), targets=[], occupied=new Set();
  const patterns=[
    ...query.map(q=>({w:inductionTokens(q).map(t=>t.value),why:'Genauer Wortlaut'})),
    ...extra.map(({word,why})=>({w:inductionTokens(word).map(t=>t.value),why}))
  ].filter(p=>p.w.length).sort((a,b)=>b.w.length-a.w.length);
  function add(start,end,why){
    const key=start+':'+end;if(occupied.has(key))return;
    occupied.add(key);targets.push({start,end,quote:text.slice(start,end),why});
  }
  for(let i=0;i<words.length;i++){
    for(const {w,why} of patterns){
      const slice=words.slice(i,i+w.length);if(slice.length!==w.length)continue;
      if(slice.every((o,j)=>o.value===w[j]))add(slice[0].start,slice.at(-1).end,why);
      else if(options.forms&&why==='Genauer Wortlaut'&&slice.every((o,j)=>inductionStem(o.value)===inductionStem(w[j])))add(slice[0].start,slice.at(-1).end,'Wortform · prüfen');
    }
  }
  if(options.pronouns&&(targets.length||options.nearby)){
    for(const token of words)if(inductionPronouns.has(token.value))add(token.start,token.end,'Fürwort im Kontext · Bezug prüfen');
  }
  return targets.sort((a,b)=>a.start-b.start||a.end-b.end);
}
function inlineKeywordContext(hit){
  const context=studyElement('span',undefined,'inductive-hit-context');
  context.append(document.createTextNode(hit.text.slice(Math.max(0,hit.start-90),hit.start)));
  context.append(studyElement('mark',hit.text.slice(hit.start,hit.end)));
  context.append(document.createTextNode(hit.text.slice(hit.end,hit.end+100)));
  return context;
}
function openKeywordSearch(symbol,key,annotation=null){
  if(!symbol||!inductiveProject())return;
  const layer=studyLayer,version=annotation?.version||primary, [id,chapter,verse]=key.split(':');
  const d=studyDialog('inductive-keywords','Schlüsselwortsuche · '+symbol.title);
  const form=studyElement('form'),status=studyElement('output');status.setAttribute('role','status');
  const preferred=annotation?.semantic?.targets.find(x=>x.key===key)?.ranges?.map(r=>r.quote).join('; ');
  form.append(studyField('Suchbegriffe','query',preferred||symbol.keywords.join('; ')));
  const scope=studyElement('select');scope.name='scope';scope.setAttribute('aria-label','Suchbereich');
  for(const [value,label] of [['verse','Vers'],['chapter','Kapitel'],['book','Buch'],['bible','Ganze Bibel']]){
    if(value!=='bible'||ids.includes(id))scope.add(new Option(label,value));
  }
  scope.value='chapter';const scopeLabel=studyElement('label','Suchbereich');scopeLabel.append(scope);form.append(scopeLabel);
  const choices=studyElement('div',undefined,'inductive-search-options');
  for(const [name,label] of [['forms','Ähnliche Wortformen'],['synonyms','Hinterlegte Synonyme'],['pronouns','Fürwörter im Kontext']]){
    const field=studyElement('label'),box=studyElement('input');box.type='checkbox';box.name=name;
    field.append(box,document.createTextNode(' '+label));choices.append(field);
  }
  form.append(choices,studyField('Strong-Nummer (optional, Wortdaten)','strong'));
  const submit=studyButton('Vorkommen finden');submit.type='submit';
  const clear=studyButton('Auswahl leeren');const all=studyButton('Alle Treffer auswählen');const apply=studyButton('Auswahl bestätigen',()=>{});
  const actions=studyElement('div',undefined,'inductive-actions'),hits=studyElement('div',undefined,'inductive-search-results');
  actions.append(all,clear,apply);form.append(submit,status);d.append(form,actions,hits);d.showModal();
  let searchId=0,current=[];
  const selectAll=value=>hits.querySelectorAll('input[type=checkbox]').forEach(c=>{if(!c.disabled)c.checked=value;});
  all.onclick=()=>selectAll(true);clear.onclick=()=>selectAll(false);
  apply.onclick=()=>{
    const picked=[...hits.querySelectorAll('input:checked')].map(c=>current[Number(c.value)]).filter(Boolean);
    if(studyLayer!==layer){status.textContent='Das Studienprojekt hat gewechselt.';return;}
    if(!picked.length){status.textContent='Bitte zuerst Treffer prüfen und auswählen.';return;}
    if(commitInductiveWords(symbol,picked,version,layer)){status.textContent=picked.length+' bestätigt · Rückgängig in der Symbolpalette';selectAll(false);}
    else status.textContent='Die Auswahl ist bereits markiert.';
  };
  form.onsubmit=async e=>{
    e.preventDefault();const run=++searchId,data=new FormData(form),query=inductiveTerms(data.get('query')), strong=strongKey(data.get('strong').trim());
    if(!query.length&&!strong){status.textContent='Suchbegriff oder Strong-Nummer eingeben.';return;}
    if(strong&&!/^[GH]\d{1,5}$/.test(strong)){status.textContent='Bitte eine Nummer wie G4102 eingeben.';return;}
    current=[];hits.replaceChildren();status.textContent='Texte werden gesucht …';submit.disabled=true;apply.disabled=true;
    const bookIds=data.get('scope')==='bible'?ids:[id];let done=0,partial=0,capped=false;
    const options={forms:data.has('forms'),pronouns:data.has('pronouns')};
    const common=data.has('synonyms')?symbol.synonyms.map(word=>({word,why:'Hinterlegtes Synonym · prüfen'})):[];
    function process(bookId,chapters){
      for(const ch of chapters){
        let previous=false;
        for(const line of ch.verses||[]){
          const ref=bookId+':'+ch.chapter+':'+line.number;
          if(data.get('scope')==='verse'&&+line.number!==+verse)continue;
          const tags=strong?(modules.tags[ref]||miniTags[ref]||[]):[];
          const extras=[...common,...(Array.isArray(tags)?tags:[]).filter(t=>Array.isArray(t?.[1])&&t[1].some(n=>strongKey(n)===strong))
            .map(t=>({word:t[0],why:'Strong '+strong+' · vorhandene Wortdaten, Übereinstimmung prüfen'}))];
          const matches=matchInductiveKeyword(line.text,query,{...options,nearby:previous},extras);
          previous=matches.some(m=>!m.why.startsWith('Fürwort'));
          for(const m of matches){
            if(current.length>=500){capped=true;return;}
            current.push({...m,key:ref,text:line.text,version});
          }
        }
      }
    }
    try{
      for(let start=0;start<bookIds.length&&!capped;start+=8){
        const books=bookIds.slice(start,start+8);
        const values=await Promise.all(books.map(async bookId=>{
          if(['chapter','verse'].includes(data.get('scope'))){
            const c=await chapterData(version,bookId,+chapter);
            return {chapters:[{chapter:+chapter,verses:c.vs}],complete:c.complete};
          }
          try{const b=await loadVersion(version,bookId);return {chapters:b.chapters,complete:b.chapters.length===B[bookId]?.n};}
          catch{return {chapters:[],complete:false};}
        }));
        if(run!==searchId||!d.open)return;
        for(const [i,book] of values.entries()){if(!book.complete)partial++;process(books[i],book.chapters);done++;}
        status.textContent=current.length+' Treffer · '+done+' / '+bookIds.length+' Bücher';
      }
      const fragment=document.createDocumentFragment();
      for(const [i,row] of current.entries()){
        const card=studyElement('article',undefined,'inductive-hit');
        const label=studyElement('label'),input=studyElement('input');input.type='checkbox';input.value=i;
        label.append(input,studyElement('strong',inductiveRef(row.key)),studyElement('small',row.why),inlineKeywordContext(row));
        const [b,c,n]=row.key.split(':');
        const preview=ids.includes(b)?studyButton('Vorschau',()=>previewStudyVerse({start:[b,+c,+n]},version)):null;
        card.append(label);if(preview)card.append(preview);fragment.append(card);
      }
      hits.replaceChildren(fragment);
      status.textContent=current.length+' Treffer'+(partial?' · '+partial+' Bücher ohne vollständige Daten':'')+
        (capped?' · Ansicht auf 500 Treffer begrenzt':'')+'. Vorgeschlagene Bezüge vor dem Bestätigen prüfen.';
    }catch(error){status.textContent=error.message;}
    finally{if(run===searchId){submit.disabled=false;apply.disabled=false;}}
  };
}

nav.splice(nav.findIndex(([key])=>key==='book')+1,0,['inductive','◇','Induktiv']);

const buildInductiveUnits=buildUnits5;
buildUnits5=function(){
  const units=buildInductiveUnits();
  if(!studyLayer||!studyFilters.comments)return units;
  return units.flatMap(unit=>{
    if(!['verse','chapter'].includes(unit.kind))return [unit];
    const chapter=unit.kind==='chapter',key=[pos.id,unit.c,chapter?0:unit.number].join(':');
    const heading=studyRows(key,'inductive-entry').find(row=>row.category===(chapter?'Kapitelthema':'Abschnitt')&&row.version===primary);
    if(!heading)return [unit];
    if(chapter)return [{...unit,inductiveHeading:heading.text}];
    return [{kind:'inductive-heading',c:unit.c,title:heading.text},unit];
  });
};
const makeInductiveUnit=unit5;
unit5=function(unit){
  if(unit.kind==='inductive-heading')return studyElement('h3',unit.title,'inductive-section-heading');
  const el=makeInductiveUnit(unit);
  if(unit.kind==='verse'&&inductiveProject())el.classList.remove('yellow','green','blue','pink');
  if(unit.inductiveHeading)el.append(studyElement('span',unit.inductiveHeading,'inductive-chapter-heading'));
  return el;
};

const inductiveBookBase=bookReader;
bookReader=function(){
  const project=inductiveProject();
  const entering=!!project&&!document.body.classList.contains('inductive-reading');
  if(entering){inkMode6=true;paletteView='compact';if(induction.palette)T9.mode='select';}
  inductiveBookBase();
  document.body.classList.toggle('inductive-reading',!!project);
  if(!project)return;
  const strip=studyElement('div',undefined,'inductive-book-bar');
  strip.append(studyButton('← Projekte',()=>go('inductive')),studyElement('strong',project.title),
    studyButton('Studienwerkzeuge',()=>openInductiveWorkbench()),
    studyButton('Symbole',()=>{induction.palette=true;inkMode6=true;paletteView='compact';t9Mode('select');}),
    studyButton('Buchansicht',()=>{
      strip.remove();
      set('inductiveProject','');studyLayer='';t9Clear();inkUndo6=[];inkRedo6=[];inkMode6=false;
      Object.assign(studyFilters,{marks:true,ink:true,comments:true,personal:true,editorial:true});
      bookReader();
    }));
  const main=$('main'),stage=main.querySelector('.r5-stage')||main.querySelector('#bookPreview');
  if(stage)stage.before(strip);else main.prepend(strip);
  inkToolbar6();
};
const goInductiveBase=go;
go=function(destination){
  if(destination!=='book')document.body.classList.remove('inductive-reading');
  goInductiveBase(destination);
  if(destination==='docread'){
    const here=WL7.lastDoc;
    if(here){
      const b=studyButton('Dieses Werk induktiv studieren',
        ()=>editInductiveProject(null,[here.id,here.c,here.n].join(':')),'inductive-shortcut');
      $('main').querySelector('h1')?.after(b);
    }
  }
  if(destination==='search'||destination==='notes'||destination==='library'){
    const main=$('main');
    const b=studyButton(destination==='library'?'Induktive Studienprojekte':'Themenregister',
      ()=>destination==='library'?go('inductive'):openInductiveIndex(),'inductive-shortcut');
    main.querySelector('h1')?.after(b);
  }
};

function appendInductiveAppendix(blocks,keys){
  if(!studyLayer||!studyFilters.comments)return;
  const chapters=new Set([...keys].map(k=>k.replace(/:\d+$/,':0')));
  for(const row of inductiveRows('inductive-entry')){
    if(row.version===primary&&(keys.has(row.ownerKey)||chapters.has(row.ownerKey)))
      blocks.push(studyAppendixText(inductiveRef(row.ownerKey)+' · '+row.category,row.text));
  }
  for(const row of inductiveRows('inductive-list')){
    const relevant=row.items.filter(item=>keys.has(item.key));
    if(!relevant.length&&!keys.has(row.ownerKey))continue;
    if(row.text)blocks.push(studyAppendixText('Studienliste · '+row.title,row.text));
    for(const [i,item] of row.items.entries()){
      if(!keys.has(item.key))continue;
      const block=studyAppendixText(row.title+' · '+(i+1)+'. '+inductiveRef(item.key),
        [item.kind?item.kind+' · '+item.text:item.text,item.comment,item.contrast&&'Gegensatz · '+item.contrast,item.conclusion&&'Schlussfolgerung · '+item.conclusion].filter(Boolean).join('\n'));
      const group=groupInk(item.key).get(item.inkGroup);
      if(group&&studyFilters.ink)block.append(inkThumbnail13(group));
      blocks.push(block);
    }
  }
}
