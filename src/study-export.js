/* Copyright © 2026 Simon Mark – Sola Scriptura. All rights reserved. */
const studyLayoutFields=['format','font','face','leading','margin','columns','align','lines','numbers','paper','view','scope'];
const studyLayout=()=>Object.fromEntries(studyLayoutFields.map(k=>[k,bookPrefs[k]]));
let studyExportBusy=false;

async function studyRender(scope='range',annotated=true){
  if(!r5.loaded||page!=='book')throw Error('Zuerst den Buchleser öffnen.');
  if(studyExportBusy)throw Error('Es läuft bereits ein Export.');
  studyExportBusy=true;
  const run=r5.run;
  try{
    await document.fonts?.ready;
    if(page!=='book'||r5.run!==run)throw Error('Der Lesebereich hat sich geändert. Bitte erneut exportieren.');
    const pages=bookPrefs.view==='flow'?paginate5(r5.units):r5.pages;
    const current=currentAnchor5();
    const currentIndex=bookPrefs.view==='flow'?Math.max(0,pages.findIndex(p=>p.flat().some(u=>u.c===current.c&&u.number===current.n))):r5.index;
    let selected=pages.map((units,index)=>({units,index}));
    if(scope==='page')selected=selected.slice(currentIndex,currentIndex+1);
    else if(scope==='verse'||scope==='chapter'){
      const units=r5.units.filter(u=>u.c===current.c&&(scope==='chapter'||u.kind==='verse'&&u.number===(+P9.selectedVerse?.split(':')[2]||current.n)));
      selected=paginate5(units).map((p,index)=>({units:p,index}));
    }else if(scope==='book'&&r5.chapters.length<B[pos.id].n){
      const id=pos.id, edition=primary, book=await loadVersion(edition,id).catch(()=>null);
      if(page!=='book'||r5.run!==run)throw Error('Der Lesebereich hat sich geändert. Bitte erneut exportieren.');
      if(!book||book.chapters.length!==B[id].n)throw Error('Das vollständige Buch ist in dieser Ausgabe lokal noch nicht verfügbar.');
      const chapters=r5.chapters;
      try{
        r5.chapters=book.chapters.map(ch=>({c:+ch.chapter,vs:ch.verses,complete:true}));
        selected=paginate5(buildUnits5()).map((p,index)=>({units:p,index}));
      }finally{r5.chapters=chapters;}
    }
    if(!selected.length||!selected.some(p=>p.units.flat().some(u=>u.kind==='verse')))throw Error('Für diesen Bereich steht kein Text bereit.');
    const stage=studyElement('div',undefined,'study-export-stage');
    stage.setAttribute('aria-hidden','true');document.body.append(stage);
    try{
      const keys=scopeStudyKeys(selected.flatMap(p=>p.units.flat())), sheets=[],shown=new Set(), unresolved=new Map();
      for(const {units,index} of selected){
        const exportedUnits=annotated?units:units.map(column=>column.filter(unit=>unit.kind!=='inductive-heading')
          .map(unit=>unit.inductiveHeading?{...unit,inductiveHeading:''}:unit));
        const sheet=filled5(exportedUnits,index);
        sheet.querySelectorAll('.p9-selected').forEach(verse=>{verse.classList.remove('p9-selected');verse.removeAttribute('aria-pressed');});
        sheet.classList.add('study-output-page');
        stage.append(sheet);
        if(annotated){
          inkRenderSheet6(sheet);
          for(const id of sheet.dataset.drawn.split(' '))shown.add(id);
          if(studyFilters.marks)for(const verse of inkVerses6(sheet)){
            const key=verse.dataset.inkKey;
            for(const s of inkFor6(key).filter(s=>s.semantic&&s.version===primary&&s.semantic.targets.some(t=>t.key===key)&&!a8Target(s,verse))){
              unresolved.set(s.id+'|'+key,studyAppendixText(ref(key)+' · Markierung prüfen',s.semantic.targets.find(t=>t.key===key).ranges.map(r=>r.quote).join(' · ')));
            }
          }
        }else sheet.querySelectorAll('.bv').forEach(v=>v.classList.remove('yellow','green','blue','pink'));
        sheets.push(sheet);
      }
      if(annotated)addStudyAppendix(stage,sheets,keys,shown,[...unresolved.values()]);
      return {stage,sheets,keys,format:bookPrefs.format};
    }catch(error){stage.remove();throw error;}
  }finally{studyExportBusy=false;}
}

function addStudyAppendix(stage,sheets,keys,shown,blocks){
  for(const key of keys){
    const missing=studyFilters.ink?[...groupInk(key).values()].filter(group=>group.some(s=>!shown.has(s.id))):[];
    const comments=studyFilters.comments?studyRows(key,'comment'):[], own=studyFilters.personal?studyReferenceTopics(key):[];
    const note=studyFilters.comments&&!inductiveProject()?notes[key]?.note:'';
    if(!missing.length&&!comments.length&&!own.length&&!note)continue;
    for(const group of missing){
      const p=studyElement('section',undefined,'study-appendix-item');
      p.append(studyElement('h3',ref(key)+' · Handschrift'),inkThumbnail13(group));blocks.push(p);
    }
    if(note)blocks.push(studyAppendixText(ref(key)+' · Notiz',note));
    for(const comment of comments)blocks.push(studyAppendixText(ref(key)+' · '+(comment.title||comment.category),comment.text));
    if(own.length)blocks.push(studyAppendixText(ref(key)+' · Parallelstellen',own.map(topic=>referenceTopicLabel(topic)+' · '+topic.targets.map(labelStudyTarget).join(', ')).join('\n')));
  }
  appendInductiveAppendix(blocks,keys);
  let pageNode;
  function newPage(){
    const sheet=studyElement('article',undefined,'study-output-page study-appendix');
    sheet.style.width=bookPrefs.format==='A4'?'210mm':'148mm';sheet.style.height=bookPrefs.format==='A4'?'297mm':'210mm';
    sheet.append(studyElement('h2','Studiennotizen'));stage.append(sheet);sheets.push(sheet);return sheet;
  }
  for(const block of blocks){
    if(!pageNode)pageNode=newPage();
    pageNode.append(block);
    if(pageNode.scrollHeight>pageNode.clientHeight+1&&pageNode.children.length>2){pageNode=newPage();pageNode.append(block);}
    if(pageNode.scrollHeight>pageNode.clientHeight+1&&block.querySelector('p')){
      // Split overlong typed comments on a Unicode character boundary.
      const para=block.querySelector('p'),title=block.querySelector('h3').textContent,chars=Array.from(para.textContent);
      fillContinuation(para,chars,0,pageNode,title);
    }
  }
  function fillContinuation(para,chars,start,sheet,title){
    while(start<chars.length){
      let a=start+1,b=chars.length;
      while(a<b){const mid=Math.ceil((a+b)/2);para.textContent=chars.slice(start,mid).join('');if(sheet.scrollHeight<=sheet.clientHeight+1)a=mid;else b=mid-1;}
      para.textContent=chars.slice(start,a).join('');start=a;
      if(start<chars.length){sheet=newPage();const part=studyAppendixText(title+' · Fortsetzung','');sheet.append(part);para=part.querySelector('p');}
    }
    pageNode=sheet;
  }
}
function studyAppendixText(title,body){
  const section=studyElement('section',undefined,'study-appendix-item');
  section.append(studyElement('h3',title),studyElement('p',body));return section;
}
function studySVGStyles(){
  function rules(list){
    return [...list].map(rule=>{
      if(rule.type===CSSRule.MEDIA_RULE)return matchMedia(rule.conditionText).matches?rules(rule.cssRules):'';
      if(rule.type===CSSRule.IMPORT_RULE||rule.type===CSSRule.FONT_FACE_RULE)return '';
      return rule.cssText;
    }).join('\n');
  }
  return [...document.styleSheets].map(sheet=>{
    if(sheet.media.length&&!matchMedia(sheet.media.mediaText).matches)return '';
    return rules(sheet.cssRules);
  }).join('\n');
}
function studyPageSVG(sheet,styles=studySVGStyles()){
  const ns='http://www.w3.org/1999/xhtml';
  const root=document.createElementNS(ns,'html');
  root.lang=sheet.closest('[lang]')?.lang||document.documentElement.lang;
  root.dataset.theme=document.documentElement.dataset.theme||'';
  const head=document.createElementNS(ns,'head'),style=document.createElementNS(ns,'style');
  style.textContent=styles+'\nhtml,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden}.study-output-page{margin:0!important;box-shadow:none!important}';
  head.append(style);
  const body=document.createElementNS(ns,'body'),clone=sheet.cloneNode(true);
  body.className=document.body.className;
  for(const node of [clone,...clone.querySelectorAll('*')]){
    for(const attr of [...node.attributes]){
      if(attr.name.startsWith('on')||['href','src','tabindex','autofocus'].includes(attr.name))node.removeAttribute(attr.name);
    }
  }
  const paper=sheet.getBoundingClientRect();
  clone.style.width=paper.width+'px';clone.style.height=paper.height+'px';
  body.append(clone);root.append(head,body);
  const foreign=new XMLSerializer().serializeToString(root);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${paper.width}" height="${paper.height}" viewBox="0 0 ${paper.width} ${paper.height}"><foreignObject width="100%" height="100%">${foreign}</foreignObject></svg>`;
}
async function freezeStudyPages(model){
  if(model.sheets.length>80)throw Error('Maximal 80 Originalseiten auf einmal fixieren. Bitte einen kleineren Bereich wählen.');
  const pages=[],styles=studySVGStyles();
  for(const [i,sheet] of model.sheets.entries()){
    const svg=studyPageSVG(sheet,styles), png=await studyRaster(svg,model.format,150,'image/png');
    const data=await new Promise((resolve,reject)=>{
      const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(png);
    });
    pages.push({number:i+1,format:model.format,svg,png:data});
  }
  return pages;
}
function studyImageURL(svg){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(studySVG(svg));}
async function studyRaster(svg,format,dpi,type){
  const image=new Image();image.src=studyImageURL(svg);await image.decode();
  const size=format==='A4'?[210,297]:[148,210], canvas=document.createElement('canvas');
  [canvas.width,canvas.height]=size.map(mm=>Math.round(mm/25.4*dpi));
  const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(image,0,0,canvas.width,canvas.height);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,type,.93));
  canvas.width=canvas.height=0;
  if(!blob)throw Error('Diese Seite konnte nicht als Bild exportiert werden.');
  return type==='image/png'||type==='image/jpeg'?studyImageDensity(blob,type,dpi):blob;
}
function downloadStudyBlob(name,blob){
  const url=URL.createObjectURL(blob),a=studyElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function studyCRC(bytes){
  let crc=-1;
  for(const b of bytes){crc^=b;for(let j=0;j<8;j++)crc=(crc>>>1)^(crc&1?0xedb88320:0);}
  return (crc^-1)>>>0;
}
async function studyImageDensity(blob,type,dpi){
  const bytes=new Uint8Array(await blob.arrayBuffer());
  const view=new DataView(bytes.buffer);
  if(type==='image/png'){
    // Replace the browser's default physical density while keeping every pixel.
    const chunk=new Uint8Array(21),data=new DataView(chunk.buffer);
    const meters=Math.round(dpi/0.0254);
    data.setUint32(0,9);chunk.set([112,72,89,115],4);
    data.setUint32(8,meters);data.setUint32(12,meters);chunk[16]=1;
    data.setUint32(17,studyCRC(chunk.subarray(4,17)));
    const parts=[bytes.subarray(0,8)];
    for(let i=8;i+12<=bytes.length;){
      const length=view.getUint32(i),end=i+12+length,name=view.getUint32(i+4);
      if(end>bytes.length)return blob;
      if(name!==0x70485973)parts.push(bytes.subarray(i,end));
      if(name===0x49484452)parts.push(chunk);
      i=end;
    }
    return new Blob(parts,{type});
  }
  if(bytes.length>=20&&view.getUint32(0)===0xffd8ffe0&&view.getUint32(6)===0x4a464946){
    bytes[13]=1;view.setUint16(14,dpi);view.setUint16(16,dpi);
    return new Blob([bytes],{type});
  }
  return blob;
}
function imageZIP(files){
  const parts=[],index=[];let position=0,central=0;
  for(const {name,data} of files){
    const encoding=new TextEncoder().encode(name), crc=studyCRC(data);
    const local=new Uint8Array(30+encoding.length),record=new Uint8Array(46+encoding.length);
    const a=new DataView(local.buffer),b=new DataView(record.buffer);
    a.setUint32(0,0x04034b50,true);a.setUint16(4,20,true);a.setUint32(14,crc,true);a.setUint32(18,data.length,true);a.setUint32(22,data.length,true);a.setUint16(26,encoding.length,true);local.set(encoding,30);
    b.setUint32(0,0x02014b50,true);b.setUint16(4,20,true);b.setUint16(6,20,true);b.setUint32(16,crc,true);b.setUint32(20,data.length,true);b.setUint32(24,data.length,true);b.setUint16(28,encoding.length,true);b.setUint32(42,position,true);record.set(encoding,46);
    parts.push(local,data);index.push(record);position+=local.length+data.length;central+=record.length;
  }
  const end=new Uint8Array(22),d=new DataView(end.buffer);d.setUint32(0,0x06054b50,true);d.setUint16(8,files.length,true);d.setUint16(10,files.length,true);d.setUint32(12,central,true);d.setUint32(16,position,true);
  return new Blob([...parts,...index,end],{type:'application/zip'});
}
let preparedStudyPrint=null;
function finishStudyPrint(){
  preparedStudyPrint?.remove();preparedStudyPrint=null;
}
window.addEventListener('afterprint',finishStudyPrint);
async function printStudy(scope,annotated){
  const {stage,format}=await studyRender(scope,annotated);
  finishStudyPrint();preparedStudyPrint=stage;stage.classList.add('study-print-ready');
  $('printPageStyle').textContent='@page{size:'+format+' portrait;margin:0}';
  window.print();
}
printBook=function(){openStudyExport();};
function openStudyExport(){
  const d=studyDialog('study-export','Studienseiten exportieren');
  const form=studyElement('form'), message=studyElement('output');message.setAttribute('role','status');
  form.innerHTML=`<label>Umfang <select name="scope"><option value="page">Aktuelle Seite</option><option value="verse">Ausgewählter Vers</option><option value="chapter" selected>Aktuelles Kapitel</option><option value="range">Aktuell geladener Bereich</option><option value="book">Ganzes Buch</option></select></label>
    <label>Format <select name="format"><option value="pdf">PDF / Drucken</option><option value="png">PNG</option><option value="jpeg">JPEG</option><option value="svg">SVG</option><option value="json">JSON · editierbar</option></select></label>
    <label>Bildauflösung <select name="dpi"><option>150</option><option>300</option></select></label>
    <label><span><input type="checkbox" name="annotations" checked> Sichtbare Markierungen, Notizen und Verweise</span></label>
    <label><span><input type="checkbox" name="snapshots"> Originalseiten mit Text in JSON aufnehmen</span></label>`;
  const submit=studyButton('Export starten');submit.type='submit';
  form.append(submit,message);d.append(form);d.showModal();
  form.onsubmit=async e=>{
    e.preventDefault();submit.disabled=true;const opt=new FormData(form);
    const format=opt.get('format'),scope=opt.get('scope'),annotated=opt.has('annotations');
    let render;
    try{
      if(format==='pdf'){d.close();await printStudy(scope,annotated);return;}
      render=await studyRender(scope,annotated);
      if(format==='json'){
        const data=studyExchange(render.keys,opt.has('snapshots'));
        data.layout=studyLayout();data.version=primary;
        if(!studyLayer||opt.has('snapshots')){
          const editionId='import-'+studyRevision(JSON.stringify([primary,pos.id,data.keys,data.layout,opt.has('snapshots')])).split(':')[1];
          data.objects.push({id:editionId,type:'edition',title:'Export · '+B[pos.id].name,version:primary,
            book:pos.id,chapter:pos.c,layout:data.layout,keys:[...render.keys],pages:opt.has('snapshots')?await freezeStudyPages(render):[],renderer:'14.0',created:0});
        }
        saveFile('Sola-Studienseiten.json',JSON.stringify(data,null,2));
        message.textContent='Editierbare Studienseiten erstellt';return;
      }
      if(render.sheets.length>300)throw Error('Bitte einen kleineren Seitenbereich wählen (maximal 300 Bilder pro Export).');
      const files=[],styles=studySVGStyles();let bytes=0;
      for(const [i,page] of render.sheets.entries()){
        if(!d.open)return;
        message.textContent='Seite '+(i+1)+' von '+render.sheets.length;
        await new Promise(resolve=>setTimeout(resolve,0));
        const svg=studyPageSVG(page,styles);
        const blob=format==='svg'?new Blob([svg],{type:'image/svg+xml'}):await studyRaster(svg,render.format,+opt.get('dpi'),'image/'+format);
        const data=new Uint8Array(await blob.arrayBuffer());
        bytes+=data.length;if(bytes>150_000_000)throw Error('Exportgrenze erreicht. Bitte einen kleineren Bereich wählen.');
        files.push({name:'Seite-'+String(i+1).padStart(3,'0')+'.'+format,data});
      }
      if(d.open){
        const f=files[0];
        if(files.length===1)downloadStudyBlob(f.name,new Blob([f.data]));
        else downloadStudyBlob('Sola-Studienseiten.zip',imageZIP(files));
        message.textContent=files.length+' Seite(n) erstellt';
      }
    }catch(error){if(d.open)message.textContent=error.message;else alert(error.message);}
    finally{render?.stage.remove();submit.disabled=false;}
  };
}

function studyEditionDialog(){
  const d=studyDialog('study-editions','Meine Studienbibeln');
  const active=studyObjects.get(studyLayer);
  const filters=studyElement('fieldset');filters.append(studyElement('legend','Sichtbare Ebenen'));
  for(const [key,label] of Object.entries({marks:'Wortmarkierungen',ink:'Handschrift',comments:'Kommentare',personal:'Eigene Parallelstellen',editorial:'Redaktionelle Parallelstellen'})){
    const input=studyElement('input');input.type='checkbox';input.checked=studyFilters[key];
    input.onchange=()=>{studyFilters[key]=input.checked;inkRefresh6();};
    const l=studyElement('label');l.append(input,document.createTextNode(' '+label));filters.append(l);
  }
  d.append(filters,studyElement('p',active?'Aktiv · '+active.title:'Standardausgabe','muted'));
  if(active)d.append(studyButton('Persönliche Ausgabe verlassen',()=>{studyLayer='';set('inductiveProject','');d.close();if(page==='book')bookReader();else inkRefresh6();}));
  for(const row of studyObjects.values()){
    if(row.type!=='edition')continue;
    const card=studyElement('section',undefined,'study-card');
    card.append(studyElement('h3',row.title),studyElement('p',versionLabel(row.version)+' · '+row.pages.length+' fixierte Seiten'));
    card.append(studyButton('Studienausgabe öffnen',()=>{openPersonalEdition(row);d.close();}),
      studyButton('Original-Studienseite öffnen',()=>openStudyOriginal(row)),
      studyButton('Studienausgabe duplizieren',()=>copyStudyEdition(row,d)),
      studyButton('Editierbar exportieren',()=>saveFile('Studienausgabe.json',JSON.stringify(studyExchange(new Set(row.keys),false,row.id),null,2))));
    d.append(card);
  }
  if(page==='book'){
    const form=studyElement('form'), status=studyElement('output');
    form.append(studyField('Name der Studienausgabe','title'),studyElement('p','Fixiert die aktuell geladenen Seiten einschließlich der gewählten Ebenen. Die Originalseiten speichern sichtbaren Bibeltext lokal.','muted'));
    const submit=studyButton('Layout fixieren');submit.type='submit';form.append(submit,status);d.append(form);
    form.onsubmit=async e=>{
      e.preventDefault();const title=new FormData(form).get('title').trim();if(!title){status.textContent='Bitte einen Namen eingeben.';return;}
      let model;submit.disabled=true;
      try{
        model=await studyRender('range',true);
        if(model.sheets.length>300)throw Error('Bitte einen kleineren Seitenbereich wählen.');
        const id=studyID(),row={id,type:'edition',title,version:primary,book:pos.id,chapter:pos.c,layout:studyLayout(),
          keys:[...model.keys],pages:await freezeStudyPages(model),
          revisions:r5.chapters.map(c=>[c.c,studyRevision(c.vs.map(v=>v.text).join('\n'))]),renderer:'14.0',created:Date.now()};
        checkStudyObjects([row]);await cloneStudyLayer(row);
        d.close();studyEditionDialog();
      }catch(error){status.textContent=error.message;}
      finally{model?.stage.remove();submit.disabled=false;}
    };
  }
  const input=studyField('Studienseiten importieren','exchange','','file'),status=studyElement('output');
  const file=input.querySelector('input');file.accept='.json,application/json';
  file.onchange=async()=>{
    try{
      const f=file.files[0];if(!f)return;
      if(f.size>50_000_000)throw Error('Datei zu groß.');
      const data=JSON.parse(await f.text()),report=await mergeStudyExchange(data,true);
      status.textContent=report.added+' neu · '+report.duplicates+' bereits vorhanden · '+report.conflicts+' Konflikte. Bestehende Einträge werden beibehalten.';
      const accept=studyButton('Neue Einträge importieren',async()=>{
        accept.disabled=true;
        try{const result=await mergeStudyExchange(data);status.textContent=result.added+' importiert · '+result.conflicts+' Konflikte beibehalten';}
        catch(error){status.textContent=error.message;}
      });status.append(' ',accept);
    }catch(error){status.textContent=error.message;}
  };
  d.append(input,status);d.showModal();
}
function openPersonalEdition(row){
  set('inductiveProject','');
  if(row.version==='doc7'&&wl7Doc(row.book)){
    for(const key of studyLayoutFields)if(row.layout?.[key]!==undefined)bookPrefs[key]=row.layout[key];
    studyLayer=row.id;wl7Enter(row.book,row.chapter||1,1,'book');return;
  }
  if(!ids.includes(row.book)||!Object.hasOwn(versions,row.version))return;
  if(WL7.bible)wl7Leave();
  for(const key of studyLayoutFields)if(row.layout?.[key]!==undefined)bookPrefs[key]=row.layout[key];
  studyLayer=row.id;primary=row.version;pos={id:row.book,c:row.chapter||1};go('book');
}
async function copyStudyEdition(row,d){
  const id=studyID(),copy={...row,id,title:row.title+' · Kopie',created:Date.now()};
  try{await cloneStudyLayer(copy,row.id);d.close();studyEditionDialog();}catch(error){alert(error.message);}
}
function openStudyOriginal(row){
  const d=studyDialog('study-original','Original · '+row.title);
  let index=0;
  const image=studyElement('img'), label=studyElement('output');
  image.alt='Fixierte Original-Studienseite';
  function draw(){
    const p=row.pages[index];label.textContent=(index+1)+' / '+row.pages.length;
    if(p)image.src=p.png||studyImageURL(p.svg);
  }
  if(row.pages.length){
    d.append(studyButton('Vorherige Seite',()=>{index=Math.max(0,index-1);draw();}),label,
      studyButton('Nächste Seite',()=>{index=Math.min(row.pages.length-1,index+1);draw();}),image,
      studyButton('Seite als PNG',async()=>{
        try{const p=row.pages[index];downloadStudyBlob('Original-Seite-'+p.number+'.png',await studyRaster(p.svg,p.format,300,'image/png'));}
        catch(error){alert(error.message);}
      }),
      studyButton('Original als PDF / Druck',async()=>{
        const {format,svg,png}=row.pages[index],stage=studyElement('div',undefined,'study-export-stage study-print-ready'),img=studyElement('img',undefined,'study-output-page');
        img.src=png||studyImageURL(svg);img.style.width=format==='A4'?'210mm':'148mm';img.style.height=format==='A4'?'297mm':'210mm';
        try{await img.decode();stage.append(img);finishStudyPrint();preparedStudyPrint=stage;document.body.append(stage);
          $('printPageStyle').textContent='@page{size:'+format+' portrait;margin:0}';d.close();window.print();}
        catch(error){alert(error.message);}
      }));
    draw();
  }else d.append(studyElement('p','Der Austausch enthielt nur das editierbare Layoutprofil.'));
  d.showModal();
}
const studyBookWrapper=bookReader;
bookReader=function(){
  studyBookWrapper();
  const mount=$('main').querySelector('.reader5-tools');
  if(mount){
    mount.append(studyButton('Studienbibeln & Import',studyEditionDialog));
    const active=studyObjects.get(studyLayer);
    if(active){
      mount.append(studyElement('p',active.title+' · Layout fixiert','muted'));
      mount.querySelectorAll('.r5-settings-grid :is(select,input),.r5-checks input,[data-r5mode]').forEach(el=>el.disabled=true);
      $('main').querySelectorAll('.ink-control select').forEach(el=>el.disabled=true);
    }
  }
};
const studySettingsWrapper=settings;
settings=function(){studySettingsWrapper();$('main').prepend(studyButton('Studienbibeln & Import',studyEditionDialog));};
