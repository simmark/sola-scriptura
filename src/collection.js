/* Copyright © 2026 Simon Mark – Sola Scriptura. All rights reserved. */
function recordVerseNote() {
  const {k,text,color}=selected;
  const note=$('note').value.trim(),star=$('star').checked;
  const notebook=$('noteBook').value.trim(),tags=[...new Set($('noteTags').value.split(',').map(s=>s.trim()).filter(Boolean))];
  if(!note&&!star&&!color&&!notebook&&!tags.length){
    if(notes[k]&&!confirm('Diesen leeren Sammlungs-Eintrag löschen?'))return false;
    delete notes[k];
  }else{
    notes[k]={...notes[k],text,color:color||'',note,star,notebook,tags,updated:Date.now()};
  }
  set('notes',notes);return true;
}
const collectionFilters={source:'',type:'',color:'',notebook:'',tag:'',since:''};
collection=function(){
  $('main').innerHTML='<div class="eyebrow">Studienbibliothek</div><h1>Meine Sammlung</h1><div id="noteFilters" class="wl7-docbar"></div><p id="noteCount" role="status"></p><div id="noteResults"></div>';
  const filters=$('noteFilters');
  function select(key,label,choices){
    const node=document.createElement('select');node.setAttribute('aria-label',label);node.add(new Option(label,''));
    for(const [value,title] of choices)node.add(new Option(title,value));
    node.value=collectionFilters[key];node.onchange=()=>{collectionFilters[key]=node.value;drawNotes();};filters.append(node);
  }
  const currentRows=[...studyObjects.values()].filter(r=>r.ownerKey&&(r.layer||'')===studyLayer);
  const fields=[...Object.values(notes),...currentRows];
  select('type','Alle Arten',[['text','Textnotizen'],['star','Lesezeichen'],['color','Farbmarkierungen'],['ink','Handschrift'],['comment','Kommentare'],['xref','Parallelstellen']]);
  const keys=new Set([...Object.keys(notes),...ink6.map(s=>s.key),...currentRows.map(r=>r.ownerKey)]);
  select('source','Alle Bücher und Werke',[...new Set([...keys].map(k=>k.split(':')[0]))].map(id=>[id,B[id]?.name||id]));
  select('notebook','Alle Notizbücher',[...new Set(fields.map(n=>n.notebook).filter(Boolean))].sort().map(k=>[k,k]));
  select('tag','Alle Tags',[...new Set(fields.flatMap(n=>Array.isArray(n.tags)?n.tags:[]))].sort().map(k=>[k,k]));
  const colors={yellow:'Gelb',green:'Grün',blue:'Blau',pink:'Rosa'};
  select('color','Alle Farben',[...new Set([...fields.map(n=>n.color),...ink6.map(s=>s.color)].filter(Boolean))].map(k=>[k,colors[k]||k]));
  select('since','Jeder Zeitraum',[['7','Letzte 7 Tage'],['30','Letzte 30 Tage']]);
  drawNotes();
};
function drawNotes(){
  const f=collectionFilters,byKey=new Map();
  for(const stroke of ink6.filter(s=>(s.studyLayer||'')===studyLayer)){
    if(!byKey.has(stroke.key))byKey.set(stroke.key,[]);
    byKey.get(stroke.key).push(stroke);
  }
  const keys=new Set([...Object.keys(notes),...byKey.keys(),...[...studyObjects.values()].map(r=>r.ownerKey).filter(Boolean)]);
  const out=$('noteResults');out.replaceChildren();let count=0;
  for(const k of keys){
    const baseNote=!inductiveProject()&&notes[k],n=baseNote||{},strokes=byKey.get(k)||[];
    const comments=studyRows(k,'comment'),links=studyRows(k,'xref').filter(r=>r.ownerKey===k),entries=studyRows(k,'inductive-entry'),objects=[...comments,...links,...entries];
    const types={text:!!n.note,star:n.star,color:n.color,ink:strokes.length,comment:comments.length+entries.length,xref:links.length};
    if(!baseNote&&!strokes.length&&!objects.length)continue;
    if(f.source&&k.split(':')[0]!==f.source||f.type&&!types[f.type]||f.notebook&&n.notebook!==f.notebook&&!objects.some(r=>r.notebook===f.notebook)||f.tag&&!n.tags?.includes(f.tag)&&!objects.some(r=>r.tags?.includes(f.tag)))continue;
    if(f.color&&n.color!==f.color&&!strokes.some(s=>s.color===f.color))continue;
    if(f.since&&Math.max(n.updated||0,...strokes.map(s=>s.created||0),...objects.map(r=>r.updated||0))<Date.now()-Number(f.since)*86400000)continue;
    count++;
    const entry=document.createElement('article');entry.className='panel';
    const title=document.createElement('h3');title.textContent=inductiveRef(k)+(n.star?' ★':'');entry.append(title);
    if(n.notebook||n.tags?.length){const meta=document.createElement('small');meta.textContent=[n.notebook,...(n.tags||[]).map(t=>'#'+t)].filter(Boolean).join(' · ');entry.append(meta);}
    if(n.note||n.text){const para=document.createElement('p');para.textContent=n.note||n.text;entry.append(para);}
    const bar=document.createElement('div');bar.className='tools';entry.append(bar);
    function action(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;bar.append(b);}
    action('Zur Quelle',()=>{const [id,c,v]=k.split(':');openAt(id,+c,+v||1);});
    if(baseNote){
      action('Bearbeiten',()=>verseDialog(k,n.text||''));
      action('Eintrag löschen',()=>{if(confirm('Textnotiz, Lesezeichen und Versfarbe für '+ref(k)+' löschen?')){delete notes[k];set('notes',notes);collection();}});
    }
    if(strokes.length){
      const details=document.createElement('details'),sum=document.createElement('summary');sum.textContent='Handschrift · '+strokes.length;
      details.append(sum);details.ontoggle=()=>{if(details.open&&details.children.length===1)inkNotes6(k,details);};entry.append(details);
    }
    if(objects.length)renderStudyCards(k,entry,false);
    if(entries.length)renderInductiveEntries(k,entry);
    out.append(entry);
  }
  $('noteCount').textContent=count+(count===1?' Stelle':' Stellen');
}
