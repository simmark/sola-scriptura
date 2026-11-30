/* Copyright © 2026 Simon Mark – Sola Scriptura. All rights reserved. */
function symbolGlyph(symbol){
  const svg=inkSvg6(100,100);
  svg.classList.add('inductive-glyph');
  symbolMarkupShape(svg,symbol,{x:5,y:5,w:90,h:90},true);
  svg.querySelectorAll('path').forEach(p=>p.setAttribute('stroke-width',Math.max(4,symbol.width*1.9)));
  return svg;
}
function symbolButton(symbol,onClick,showLabel=false){
  const b=studyButton('',onClick,'inductive-symbol-button');
  b.setAttribute('aria-label',symbol.title);b.title=symbol.title;b.dataset.symbol=symbol.id;
  b.setAttribute('aria-pressed',String(induction.symbol===symbol.id));
  b.append(symbolGlyph(symbol));
  if(showLabel)b.append(studyElement('span',symbol.title));
  return b;
}
function chooseInductiveSymbol(symbol){
  induction.palette=true;induction.symbol=symbol.id;
  if(!inkMode6){inkMode6=true;paletteView='compact';}
  if(T9.mode!=='select')t9Mode('select');else inkToolbar6();
}
const normalT9Apply=t9Apply;
t9Apply=function(words=[...T9.pending.values()]){
  if(inductiveProject()&&induction.palette){
    const selected=words.filter(w=>w.version===primary&&w.e?.isConnected);
    return commitInductiveWords(inductiveSymbol(induction.symbol),selected);
  }
  return normalT9Apply(words);
};
function decorateInductivePalette(panel,scroll=0){
  const project=inductiveProject();
  if(!project||panel.hidden)return;
  if(!induction.palette){
    const slot=panel.querySelector('.dock-line')||panel.querySelector('.p9-actions')||panel;
    const b=studyButton('◇',()=>{induction.palette=true;t9Mode('select');},'inductive-switch');
    b.setAttribute('aria-label','Symbolpalette');b.title='Symbolpalette';slot.append(b);return;
  }
  panel.replaceChildren();
  const available=inductiveSymbols(), favorites=project.favorites.map(inductiveSymbol).filter(Boolean);
  const symbols=[...new Map([...favorites,...available].map(s=>[s.id,s])).values()];
  const first=studyElement('div',undefined,'dock-line inductive-dock-line'),strip=studyElement('div',undefined,'dock-strip inductive-strip');
  strip.setAttribute('role','group');strip.setAttribute('aria-label','Schlüsselwortsymbole');
  symbols.forEach(s=>strip.append(symbolButton(s,()=>chooseInductiveSymbol(s))));
  const all=studyButton('⋯',openSymbolLibrary),pens=studyButton('✎',()=>{induction.palette=false;t9Mode('navigate');});
  all.setAttribute('aria-label','Symbolbibliothek öffnen');pens.setAttribute('aria-label','Stiftpalette wechseln');
  first.append(strip,all,pens);
  const second=studyElement('div',undefined,'dock-line inductive-dock-line');
  const apply=studyButton(T9.pending.size?'Markieren · '+T9.pending.size:'Markieren',()=>t9Apply([...T9.pending.values()]),'inductive-apply');
  apply.disabled=!T9.pending.size;
  const undo=studyButton('↶',()=>inkHistory6(), 'inductive-undo');undo.title='Rückgängig';undo.setAttribute('aria-label','Rückgängig');undo.disabled=!inkUndo6.length;
  const precision=studyButton(D11.precision==='char'?'Zeichen':'Wörter',()=>{
    if(T9.mode!=='select')t9Mode('select');
    else d11Precision(D11.precision==='char'?'word':'char');
  },'inductive-text-control');
  precision.title='Wort- oder Zeichenauswahl';
  const scrollBtn=studyButton('↔',()=>t9Mode(T9.mode==='select'?'navigate':'select'));scrollBtn.setAttribute('aria-label','Scrollen oder auswählen');
  scrollBtn.setAttribute('aria-pressed',String(T9.mode==='navigate'));
  const work=studyButton('Studio',()=>openInductiveWorkbench(verseFocus?.key));
  work.classList.add('inductive-text-control');
  second.append(apply,undo,precision,scrollBtn,work);
  panel.append(first,second);strip.scrollLeft=scroll;
}
function openSymbolLibrary(){
  const project=inductiveProject();if(!project)return;
  const dialog=studyDialog('inductive-symbol-library','Symbolbibliothek');
  const tools=studyElement('div',undefined,'inductive-actions');
  tools.append(studyButton('Eigenes Symbol',()=>openSymbolEditor()),
    studyButton('Bibliothek exportieren',()=>{
      saveFile('Sola-Symbole.json',JSON.stringify({format:'sola-symbol-library',schema:1,symbols:inductiveSymbols().map(cleanSymbol),favorites:project.favorites},null,2));
    }));
  const section=studyElement('div',undefined,'inductive-symbol-grid'), query=studyElement('input');
  query.type='search';query.placeholder='Symbole, Kategorien oder Begriffe suchen';query.setAttribute('aria-label',query.placeholder);
  const categories=[...new Set(inductiveSymbols().map(s=>s.category||'Eigene'))];
  const filter=studyElement('select');filter.setAttribute('aria-label','Symbolkategorie');
  filter.append(new Option('Alle Kategorien',''),...categories.map(x=>new Option(x,x)));
  function draw(){
    section.replaceChildren();const needle=query.value.trim().toLocaleLowerCase('de');
    for(const s of inductiveSymbols().filter(s=>(!filter.value||(s.category||'Eigene')===filter.value)&&
      [s.title,s.category,...s.keywords,...s.synonyms,...s.tags].join(' ').toLocaleLowerCase('de').includes(needle))){
      const card=studyElement('div',undefined,'symbol-tile');
      card.append(symbolButton(s,()=>{dialog.close();chooseInductiveSymbol(s);},true));
      const favorite=studyButton(project.favorites.includes(s.id)?'★':'☆',async()=>{
        const current=inductiveProject();
        const favorites=current.favorites.includes(s.id)?current.favorites.filter(x=>x!==s.id):[...current.favorites,s.id];
        if(favorites.length>80){alert('Die Palette kann bis zu 80 Favoriten enthalten.');return;}
        try{await saveStudyObject({...current,favorites});project.favorites=favorites;draw();inkToolbar6();}
        catch(e){alert(e.message);}
      });
      favorite.setAttribute('aria-label','Favorit '+s.title);
      card.append(favorite,studyButton('Bearbeiten',()=>openSymbolEditor(s)));
      section.append(card);
    }
  }
  query.oninput=draw;filter.onchange=draw;
  const upload=studyField('Symbolbibliothek importieren','symbols','','file');
  const file=upload.querySelector('input');file.accept='.json,application/json';
  const status=studyElement('p');status.setAttribute('role','status');
  file.onchange=async()=>{
    try{
      if(!file.files[0])return;
      if(file.files[0].size>6_000_000)throw Error('Symbolbibliothek ist zu groß.');
      const json=JSON.parse(await file.files[0].text());
      if(json.format!=='sola-symbol-library'||json.schema!==1||!Array.isArray(json.symbols)||json.symbols.length>500||
        (json.favorites!==undefined&&(!Array.isArray(json.favorites)||json.favorites.some(id=>typeof id!=='string'))))throw Error('Unbekannte Symbolbibliothek.');
      const proposed=json.symbols.map(validateInductiveSymbol);
      const copies=[],translated=new Map(),existing=inductiveSymbols();
      for(const s of proposed){
        const same=existing.find(x=>x.id===s.id);
        if(same&&studyCanonical(cleanSymbol(same))===studyCanonical(s)){translated.set(s.id,same.id);continue;}
        // The original IDs remain valid across projects. Conflicts are copied with fresh IDs.
        const id=same||studyObjects.has(s.id)||copies.some(r=>r.id===s.id)?studyID():s.id;
        translated.set(s.id,id);copies.push({...s,id,type:'inductive-symbol',layer:project.id});
      }
      const active=inductiveProject();
      const favorites=[...new Set([...active.favorites,...(json.favorites||[]).map(id=>translated.get(id)).filter(Boolean)])].slice(0,80);
      const report=await mergeStudyExchange({format:'sola-scriptura-study',schema:1,keys:[],notes:{},strokes:[],objects:copies});
      await saveStudyObject({...inductiveProject(),favorites});
      project.favorites=favorites;
      status.textContent=report.added+' Symbole hinzugefügt';draw();inkToolbar6();
    }catch(error){status.textContent=error.message;}finally{file.value='';}
  };
  dialog.append(tools,query,filter,upload,status,section);draw();dialog.showModal();
}
function openSymbolEditor(prior){
  const project=inductiveProject();if(!project)return;
  const current=prior||{title:'',category:'Eigene',keywords:[],synonyms:[],tags:[],color:'#695181',width:2,opacity:.9,placement:'around',paths:[],shape:'custom'};
  const dialog=studyDialog('inductive-symbol-editor',prior?'Symbol bearbeiten':'Eigenes Symbol');
  const form=studyElement('form'),grid=studyElement('div',undefined,'inductive-editor-grid'), drawing=studyElement('div');
  let paths=structuredClone(current.paths),shape=current.shape, draft=null,pointer=null;
  const preview=inkSvg6(100,100);preview.classList.add('inductive-drawing-pad');preview.setAttribute('role','img');preview.setAttribute('aria-label','Zeichenfläche für Maus, Finger und Stift');
  const fields=studyElement('div',undefined,'inductive-fields');
  fields.append(studyField('Name','title',current.title),studyField('Kategorie','category',current.category),
    studyField('Schlüsselwörter','terms',current.keywords.join('; ')),studyField('Synonyme','synonyms',current.synonyms.join('; ')),
    studyField('Tags','tags',current.tags.join('; ')));
  const placement=studyElement('select');
  for(const [key,label] of Object.entries(inductivePositions))placement.add(new Option(label,key));
  placement.name='placement';placement.value=current.placement;
  const label=studyElement('label','Position');label.append(placement);fields.append(label);
  const styling=studyElement('div',undefined,'inductive-field-row');
  styling.append(studyField('Farbe','color',current.color,'color'),studyField('Stärke','width',current.width,'number'),
    studyField('Deckkraft %','opacity',Math.round(current.opacity*100),'number'),studyField('Füllfarbe','fill',current.fill||current.color,'color'));
  const fillLabel=studyElement('label',' Geschlossene Pfade füllen'),fill=studyElement('input');fill.type='checkbox';fill.name='filled';fill.checked=!!current.fill;fillLabel.prepend(fill);
  fields.append(styling,fillLabel);
  const choice=studyElement('select');choice.setAttribute('aria-label','Vektorform wählen');
  const shapeNames={triangle:'Dreieck',circle:'Kreis',heart:'Herz',box:'Rechteck',tablets:'Gesetzestafeln',cloud:'Wolke',star:'Stern',hexstar:'Sechsstern',arrow:'Pfeil',return:'Umkehrpfeil',bracket:'Klammer',clock:'Uhr',double:'Doppellinie',cross:'Kreuz',bolt:'Blitz',flame:'Flamme',scales:'Waage',rays:'Schrägstriche',rings:'Ringe',color:'Farbfläche'};
  for(const key of Object.keys(vectorShapes))choice.add(new Option(shapeNames[key],key));
  function setting(name){return form.elements.namedItem(name).value;}
  function draftSymbol(props={}){
    return {id:prior?.id||'drawing',title:setting('title'),category:setting('category'),
      keywords:inductiveTerms(setting('terms')),synonyms:inductiveTerms(setting('synonyms')),tags:inductiveTerms(setting('tags')),
      placement:setting('placement'),shape,paths:props.paths||paths,color:setting('color'),width:Math.max(.5,Math.min(12,+setting('width')||2)),
      opacity:Math.max(.05,Math.min(1,(+setting('opacity')||100)/100)),fill:fill.checked?setting('fill'):null};
  }
  function redraw(){
    preview.replaceChildren();symbolMarkupShape(preview,draftSymbol({paths:draft?[...paths,vec(draft)]:paths}),{x:0,y:0,w:100,h:100},true);
  }
  function point(e){
    const rect=preview.getBoundingClientRect();
    return [[e.clientX-rect.left,rect.width],[e.clientY-rect.top,rect.height]].map(([x,extent])=>Math.round(1000*Math.max(0,Math.min(1,x/extent)))/10);
  }
  preview.onpointerdown=e=>{
    if(pointer!==null||e.button!==0)return;
    e.preventDefault();pointer=e.pointerId;draft=[point(e)];
    preview.setPointerCapture(pointer);redraw();
  };
  preview.onpointermove=e=>{
    if(e.pointerId!==pointer||draft.length>=500)return;
    const p=point(e),[x,y]=draft.at(-1);if(Math.hypot(x-p[0],y-p[1])<.45)return;
    draft.push(p);redraw();
  };
  function end(e,commit){
    if(e.pointerId!==pointer)return;
    if(commit&&paths.length<90){paths.push(vec(draft,fill.checked&&draft.length>2));shape='custom';}
    pointer=null;draft=null;redraw();
  }
  preview.onpointerup=e=>end(e,true);preview.onpointercancel=e=>end(e,false);preview.onlostpointercapture=e=>end(e,false);
  const controls=studyElement('div',undefined,'inductive-actions');
  controls.append(choice,studyButton('Form hinzufügen',()=>{
    const next=vectorShapes[choice.value];if(paths.length+next.length>90)return;
    shape=paths.length?'custom':choice.value;paths.push(...structuredClone(next));redraw();
  }),studyButton('Pfad zurück',()=>{paths.pop();shape='custom';redraw();}),studyButton('Leeren',()=>{paths=[];shape='custom';redraw();}));
  drawing.append(preview,controls);
  const save=studyButton('Symbol speichern');save.type='submit';
  const status=studyElement('output');status.setAttribute('role','status');
  grid.append(drawing,fields);form.append(grid,save,status);dialog.append(form);
  form.oninput=redraw;
  form.onsubmit=async e=>{
    e.preventDefault();save.disabled=true;
    try{
      const symbol=validateInductiveSymbol({...draftSymbol(),id:prior?.type==='inductive-symbol'?prior.id:studyID()});
      await saveStudyObject({...symbol,type:'inductive-symbol',layer:project.id,updated:Date.now()});
      dialog.close();
      if($('inductive-symbol-library')?.open){$('inductive-symbol-library').close();openSymbolLibrary();}
      chooseInductiveSymbol(symbol);
    }catch(error){status.textContent=error.message;}finally{save.disabled=false;}
  };
  redraw();dialog.showModal();
}
