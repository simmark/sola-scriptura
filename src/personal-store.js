/* Copyright © 2026 Simon Mark – Sola Scriptura. All rights reserved. */
const inkPrefix='wl12:stroke:';
const inkRange=IDBKeyRange.bound(inkPrefix,inkPrefix+'\uffff');
const personalStore={db:null, written:new Map(), dirty:0};
const restoreFields={recentQueries:'recentQueries',savedQueries:'savedQueries',notes:'notes',read:'read',pos:'pos',primary:'primary',secondary:'secondary',
  compare:'compare',bookPrefs:'bookPrefs5',places:'places5',ranges:'range5',tabs:'tabs5',
  modules:'studyModules',studyNotes:'studyNotes',theme:'theme',fs:'fs',inkPrefs6:'inkPrefs6',inductiveProjectId:'inductiveProject'};

function transactionDone(tx) {
  return new Promise((resolve,reject)=>{
    tx.oncomplete=resolve;
    tx.onabort=()=>reject(tx.error||Error('Speichervorgang abgebrochen.'));
    tx.onerror=()=>{}; // The abort event reports the final transaction state.
  });
}
function storageWarning(reason) {
  let el=$('localSaveWarning');
  if(!el){el=document.createElement('aside');el.id='localSaveWarning';el.setAttribute('role','alert');document.body.append(el);}
  el.replaceChildren(document.createTextNode(reason+' '));
  const button=document.createElement('button');button.textContent='Lokale Sicherung exportieren';button.onclick=c11Local;el.append(button);
}
function strokeIndex(rows) {
  const map=new Map();
  for(const stroke of rows){
    if(!stroke||typeof stroke.id!=='string'||!stroke.id||map.has(stroke.id))throw Error('Stift-IDs in der Sicherung prüfen.');
    map.set(stroke.id,stroke);
  }
  return map;
}
async function initPersonalStore() {
  const db=await dbP;
  if(!db){storageWarning('IndexedDB ist gesperrt. Stiftzüge nutzen den begrenzten Browserspeicher.');return;}
  const journal=await dbGet('wl12:restore');
  if(journal){await finishRestore(db,journal);location.reload();return false;}
  const tx=db.transaction('books','readwrite'),store=tx.objectStore('books'),done=transactionDone(tx);
  const ready=store.get('wl12:ink-ready');
  ready.onsuccess=()=>{
    if(ready.result){
      const req=store.getAll(inkRange);
      req.onsuccess=()=>{ink6=req.result.sort((a,b)=>(a.created||0)-(b.created||0));};
    }else{
      let legacy;
      try{legacy=strokeIndex(ink6);}catch{tx.abort();return;}
      for(const [id,stroke] of legacy)store.put(stroke,inkPrefix+id);
      store.put(true,'wl12:ink-ready');
    }
  };
  await done;
  personalStore.db=db;
  personalStore.written=strokeIndex(ink6);
}
inkSave6=function() {
  inkRefresh6();
  const state=personalStore;
  if(!state.db){try{localStorage.setItem('wl_ink6',JSON.stringify(ink6));studySaveStatus('Lokal gespeichert');}catch{storageWarning('Stiftzüge konnten nicht gespeichert werden.');}return;}
  const next=strokeIndex(ink6);
  state.dirty++;studySaveStatus('Speichern …');
  state.tail=(state.tail||Promise.resolve()).then(async()=>{
    const previous=state.written, changes=[];
    for(const id of previous.keys())if(!next.has(id))changes.push([id,undefined]);
    for(const [id,stroke] of next)if(previous.get(id)!==stroke)changes.push([id,stroke]);
    if(!changes.length)return;
    const tx=state.db.transaction('books','readwrite'),done=transactionDone(tx),store=tx.objectStore('books');
    let conflicted=false;
    for(const [id,stroke] of changes){
      const req=store.get(inkPrefix+id);
      req.onsuccess=()=>{
        if(studyCanonical(req.result)!==studyCanonical(previous.get(id))){conflicted=true;tx.abort();return;}
        if(stroke)store.put(stroke,inkPrefix+id);else store.delete(inkPrefix+id);
      };
    }
    try{await done;}catch(error){
      if(conflicted)throw Error('Dieser Stiftzug wurde in einem anderen Tab geändert.');
      throw error;
    }
    state.written=next;
    if(state.dirty===1){
      studySaveStatus('Lokal gespeichert');
      const warning=$('localSaveWarning');if(warning?.dataset.inkSave==='true')warning.remove();
      if(verseFocus?.panel&&!$('study-edit')?.open)renderFocusInspector();
    }
  }).catch(error=>{
    studySaveStatus('Speichern fehlgeschlagen · bitte sichern');
    storageWarning('Stiftzüge konnten nicht gespeichert werden. '+(error?.message||'')+' Bitte jetzt sichern.');
    $('localSaveWarning').dataset.inkSave='true';
  }).finally(()=>state.dirty--);
  return state.tail;
};
async function finishRestore(db,settings) {
  for(const [key,value] of Object.entries(settings)){
    if(!Object.values(restoreFields).includes(key))throw Error('Unbekanntes Sicherungsfeld.');
    localStorage.setItem('wl_'+key,JSON.stringify(value));
  }
  const tx=db.transaction('books','readwrite');tx.objectStore('books').delete('wl12:restore');await transactionDone(tx);
}
restoreAll5=async function(file) {
  if(!file)return;
  try{
    if(file.size>150_000_000)throw Error('Sicherung ist zu groß.');
    const o=JSON.parse(await file.text());
    if(![5,7,13].includes(o.schema)||!o.notes||!o.read||!ids.includes(o.pos?.id)||!Number.isInteger(o.pos.c)||o.pos.c<1||o.pos.c>B[o.pos.id].n)
      throw Error('Ungültige persönliche Sicherung.');
    checkBackupShape(o);
    const works=o.schema>=7?wl7Normalize(o.works):null;
    if(o.schema>=7&&!Array.isArray(o.ink6))throw Error('Stiftzüge fehlen.');
    const newObjects=o.schema===13?checkStudyObjects(o.studyObjects):[];
    const strokes=o.ink6===undefined?null:strokeIndex(o.ink6);
    const settings=Object.fromEntries(Object.entries(restoreFields).filter(([key])=>o[key]!==undefined).map(([key,localKey])=>[localKey,o[key]]));
    if(!newObjects.some(row=>row.type==='inductive-project'&&row.id===settings.inductiveProject))settings.inductiveProject='';
    if(!confirm('Persönliche Daten durch diese Sicherung ersetzen? Vorher bei Bedarf den aktuellen Stand exportieren.'))return;
    await personalStore.tail;
    const db=await dbP;
    if(!db)throw Error('Wiederherstellung benötigt lokalen Datenbankzugriff.');
    const tx=db.transaction('books','readwrite'),store=tx.objectStore('books');
    if(works)store.put(works,'wl7:library');
    if(o.schema===13){store.delete(studyRange);for(const row of newObjects)store.put(row,studyPrefix+row.id);}
    if(strokes){
      store.delete(inkRange);
      for(const [id,stroke] of strokes)store.put(stroke,inkPrefix+id);
      store.put(true,'wl12:ink-ready');
    }
    store.put(settings,'wl12:restore');
    await transactionDone(tx);
    await finishRestore(db,settings);
    location.reload();
  }catch(error){alert('Wiederherstellung: '+error.message);}
};

function checkBackupShape(o) {
  const record=v=>v && typeof v==='object' && !Array.isArray(v);
  const fail=()=>{throw Error('Ein Datenfeld der Sicherung hat ein ungültiges Format.');};
  if(!record(o.notes)||!record(o.read))fail();
  if([o.primary,o.secondary].some(v=>v!==undefined&&!Object.hasOwn(versions,v)))fail();
  if(o.tabs && (!Array.isArray(o.tabs)||o.tabs.some(t=>!ids.includes(t.id)||!Number.isInteger(t.c)||t.c<1||t.c>B[t.id].n)))fail();
  if(o.bookPrefs){
    const bp=o.bookPrefs;
    if(!record(bp)||bp.format&&!['A4','A5'].includes(bp.format)||bp.font!==undefined&&!Number.isFinite(bp.font))fail();
  }
  for(const [key,note] of Object.entries(o.notes)){
    if(!/^\w+:\d+:\d+$/.test(key)||!record(note)||note.note!==undefined&&typeof note.note!=='string')fail();
    if(note.tags!==undefined&&(!Array.isArray(note.tags)||note.tags.some(t=>typeof t!=='string')))fail();
    if(note.color&&!['yellow','green','blue','pink'].includes(note.color))fail();
  }
  for(const stroke of o.ink6||[]){
    if(!Array.isArray(stroke.points)||!stroke.points.every(p=>Array.isArray(p)&&p.length>=2&&p.every(Number.isFinite)))fail();
    if(typeof stroke.color!=='string'||!/^#[0-9a-f]{3,8}$/i.test(stroke.color))fail();
    if(stroke.semantic?.mode==='inductive')validateInductiveSymbol(stroke.semantic.symbol);
    if(stroke.semantic && (!Array.isArray(stroke.semantic.targets)||stroke.semantic.targets.some(t=>
      typeof t.text!=='string'||typeof t.key!=='string'||!Array.isArray(t.ranges)||t.ranges.some(r=>
      !Number.isInteger(r.start)||!Number.isInteger(r.end)||r.start<0||r.end<=r.start||r.end>t.text.length||typeof r.quote!=='string'))))fail();
  }
}
