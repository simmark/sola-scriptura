/* Copyright © 2026 Simon Mark – Sola Scriptura. All rights reserved. */
const studyObjects = new Map();
const studyPrefix = 'wl13:object:';
const studyRange = IDBKeyRange.bound(studyPrefix,studyPrefix+'\uffff');
const studyFilters = {marks:true,ink:true,comments:true,personal:true,editorial:true};
let studyLayer = '';
let studyIndex = {ink:null, byVerse:new Map(), objects:new Map()};
function studyID(){return globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);}
function studyRevision(text){
  let h=2166136261;
  for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);
  return 'fnv1a:'+((h>>>0).toString(16));
}
function enrichTarget(target){
  return {...target,revision:studyRevision(target.text),unit:'utf16',ranges:target.ranges.map(r=>({...r,
    prefix:target.text.slice(Math.max(0,r.start-24),r.start),suffix:target.text.slice(r.end,r.end+24)
  }))};
}
function resolveStudyTarget(target,text){
  if(target.text===text)return target.ranges.every(r=>text.slice(r.start,r.end)===r.quote)?target:null;
  const ranges=[];
  for(const r of target.ranges){
    if(!r.quote || r.prefix===undefined)return null;
    const context=r.prefix+r.quote+r.suffix, offset=text.indexOf(context);
    if(offset<0||text.indexOf(context,offset+1)>=0)return null;
    const start=offset+r.prefix.length;
    ranges.push({...r,start,end:start+r.quote.length});
  }
  return {...target,ranges};
}
function studyStrokes(key){
  if(studyIndex.ink!==ink6||studyIndex.n!==ink6.length){
    const byVerse=new Map();
    for(const s of ink6){
      for(const k of new Set([s.key,...(s.semantic?.targets||[]).map(t=>t.key)])){
        if(!byVerse.has(k))byVerse.set(k,[]);
        byVerse.get(k).push(s);
      }
    }
    studyIndex={...studyIndex,ink:ink6,n:ink6.length,byVerse};
  }
  return (studyIndex.byVerse.get(key)||[]).filter(s=>(s.studyLayer||'')===studyLayer);
}
inkFor6=studyStrokes;
async function readStudyObjects(){
  const db=await dbP;if(!db)return;
  const rows=await new Promise((resolve,reject)=>{
    const req=db.transaction('books').objectStore('books').getAll(studyRange);
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
  studyObjects.clear();
  for(const row of rows)studyObjects.set(row.id,row);
}
function indexStudyObjects(){
  studyIndex.objects=new Map();
  for(const row of studyObjects.values()){
    for(const k of new Set([row.ownerKey,...(row.targets||[]).map(t=>t.start.join(':'))])){
      if(!k)continue;
      if(!studyIndex.objects.has(k))studyIndex.objects.set(k,[]);
      studyIndex.objects.get(k).push(row);
    }
  }
}
function studyRows(key,type){
  return (studyIndex.objects.get(key)||[]).filter(row=>row.type===type&&(row.layer||'')===studyLayer);
}
async function saveStudyObject(row,remove=false){
  const db=await dbP;
  if(!db)throw Error('Lokaler Datenspeicher ist nicht verfügbar.');
  const tx=db.transaction('books','readwrite'),done=transactionDone(tx),store=tx.objectStore('books');
  const req=store.get(studyPrefix+row.id),expected=studyObjects.get(row.id);
  let conflicted=false;
  req.onsuccess=()=>{
    if(studyCanonical(req.result)!==studyCanonical(expected)){conflicted=true;tx.abort();return;}
    if(remove)store.delete(studyPrefix+row.id);else store.put(row,studyPrefix+row.id);
  };
  try{await done;}catch(error){
    if(conflicted)throw Error('In einem anderen Tab geändert. Diesen Text vor dem Neuladen kopieren.');
    throw error;
  }
  if(remove)studyObjects.delete(row.id);else studyObjects.set(row.id,row);
  indexStudyObjects();inkRefresh6();
}
const initStudyBase=initPersonalStore;
initPersonalStore=async function(){
  const ready=await initStudyBase();
  if(ready!==false){await readStudyObjects();indexStudyObjects();}
  return ready;
};
const snapshotStudyBase=c11Snapshot;
c11Snapshot=function(){return {...snapshotStudyBase(),schema:13,inductiveProjectId:inductiveProject()?.id||'',studyObjects:[...studyObjects.values()]};};

function studyKey(key){return typeof key==='string'&&/^\w+:\d+:\d+$/.test(key);}
function studySVG(value){
  if(typeof value!=='string'||value.length>5_000_000||!value.startsWith('<svg'))throw Error('Ungültige Originalseite.');
  return value;
}
function checkStudyObjects(rows){
  if(!Array.isArray(rows)||rows.length>10000)throw Error('Unbekanntes Studienformat.');
  const seen=new Set();
  for(const row of rows){
    if(!row||!['comment','xref','edition',...inductiveTypes].includes(row.type)||typeof row.id!=='string'||!/^[\w-]{1,140}$/.test(row.id)||seen.has(row.id))throw Error('Studien-ID ungültig oder doppelt.');
    seen.add(row.id);
    for(const k of ['title','text','notebook','layer','version','category','inkGroup','anchorId','color']){
      if(row[k]!==undefined&&(typeof row[k]!=='string'||row[k].length>100000))throw Error('Textfeld ungültig.');
    }
    if(row.tags!==undefined&&(!Array.isArray(row.tags)||row.tags.some(t=>typeof t!=='string'||t.length>500)))throw Error('Schlagwörter ungültig.');
    if(row.type!=='xref'&&row.targets!==undefined)throw Error('Unerwartete Verweisziele.');
    if(inductiveTypes.includes(row.type)){validateInductiveObject(row);continue;}
    if(row.type==='edition'){
      if(!Array.isArray(row.pages)||row.pages.length>300||!Array.isArray(row.keys)||!row.keys.every(studyKey))throw Error('Layoutprofil ungültig.');
      for(const p of row.pages){studySVG(p.svg);if(!['A4','A5'].includes(p.format)||!Number.isInteger(p.number)||(p.png!==undefined&&(typeof p.png!=='string'||p.png.length>8_000_000||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(p.png))))throw Error('Seitenformat ungültig.');}
    }else{
      if(!studyKey(row.ownerKey))throw Error('Versbezug fehlt.');
      if(row.type==='xref'){
        const isPoint=t=>Array.isArray(t)&&t.length===3&&ids.includes(t[0])&&Number.isInteger(t[1])&&t[1]>0&&t[1]<=B[t[0]].n&&Number.isInteger(t[2])&&t[2]>=0&&t[2]<=300;
        if(!Array.isArray(row.targets)||!row.targets.length||row.targets.length>40||row.targets.some(t=>!isPoint(t.start)||(t.end&&(!isPoint(t.end)||t.end[0]!==t.start[0]||t.end[1]<t.start[1]||(t.end[1]===t.start[1]&&t.end[2]<t.start[2])))))throw Error('Parallelstelle ungültig.');
      }
    }
  }
  return rows;
}
function scopeStudyKeys(units){return new Set(units.filter(u=>u.kind==='verse').map(u=>pos.id+':'+u.c+':'+u.number));}
function studyExchange(keys,includePages=false,layer=studyLayer){
  const strokes=ink6.filter(s=>(s.studyLayer||'')===layer&&(keys.has(s.key)||s.semantic?.targets.some(t=>keys.has(t.key))));
  const chapters=new Set([...keys].map(key=>key.replace(/:\d+$/,':0')));
  const rows=[...studyObjects.values()].filter(row=>['edition','inductive-project'].includes(row.type)?row.id===layer:(row.layer||'')===layer&&
    (['inductive-symbol','inductive-list'].includes(row.type)||keys.has(row.ownerKey)||row.type==='inductive-entry'&&chapters.has(row.ownerKey)));
  return {
    format:'sola-scriptura-study',schema:1,renderer:'14.0',created:new Date().toISOString(),units:'CSS-px; UTF-16',
    keys:[...keys],strokes,objects:rows.map(row=>row.type==='edition'&&!includePages?{...row,pages:[]}:row),
    notes:studyObjects.get(layer)?.type==='inductive-project'?{}:Object.fromEntries(Object.entries(notes).filter(([key])=>keys.has(key)))
  };
}
function studyCanonical(row){
  return JSON.stringify(row,(_,value)=>{
    if(!value||Array.isArray(value)||typeof value!=='object')return value;
    return Object.fromEntries(Object.keys(value).sort().map(k=>[k,value[k]]));
  });
}
async function mergeStudyExchange(data,previewOnly=false){
  if(data?.format!=='sola-scriptura-study'||data.schema!==1||!Array.isArray(data.strokes)||data.strokes.length>50000||!Array.isArray(data.keys)||!data.keys.every(studyKey))throw Error('Unbekanntes Seitenformat.');
  if(!data.strokes.every(s=>s&&studyKey(s.key)&&Number.isFinite(s.width)&&s.width>0&&s.points?.length<=50000&&(!s.geometry||[s.geometry.width,s.geometry.height,...(s.geometry.origin||[])].every(Number.isFinite))))throw Error('Stiftdaten ungültig.');
  const imported=strokeIndex(data.strokes);
  await personalStore.tail;
  const objects=checkStudyObjects(data.objects);
  checkBackupShape({notes:data.notes,read:{},ink6:data.strokes});
  const db=await dbP;if(!db)throw Error('Lokaler Datenspeicher ist nicht verfügbar.');
  const tx=db.transaction('books',previewOnly?'readonly':'readwrite'),done=transactionDone(tx),store=tx.objectStore('books');
  const entries=[...objects.map(row=>[studyPrefix+row.id,row]),...Array.from(imported,([id,row])=>[inkPrefix+id,row])];
  let added=0,duplicates=0,conflicts=0,mergedNotes={...notes};
  function compare(old,row){
    if(old===undefined){added++;return true;}
    if(studyCanonical(old)===studyCanonical(row))duplicates++;else conflicts++;
    return false;
  }
  for(const [key,note] of Object.entries(data.notes)){
    if(compare(notes[key],note))mergedNotes[key]=note;
  }
  for(const [key,row] of entries){
    const req=store.get(key);
    req.onsuccess=()=>{if(compare(req.result,row)&&!previewOnly)store.put(row,key);};
  }
  if(!previewOnly && JSON.stringify(mergedNotes)!==JSON.stringify(notes))store.put({notes:mergedNotes},'wl12:restore');
  await done;
  if(!previewOnly){
    if(JSON.stringify(mergedNotes)!==JSON.stringify(notes)){await finishRestore(db,{notes:mergedNotes});notes=mergedNotes;}
    await initPersonalStore();inkRefresh6();if(page==='notes')collection();
  }
  return {added,duplicates,conflicts};
}

function studySaveStatus(message){const status=$('vf-save');if(status)status.textContent=message;}
function studyShape(mode,x,y,w,h,{head=true,rtl=false}={}){
  if(mode==='arrow'){
    const leg=Math.min(w*.46,Math.max(5,h*.33));
    const rise=Math.min(leg*.65,Math.max(3,h*.2));
    const baseline=y+h+rise+1, sign=rtl?-1:1;
    const start=rtl?x+w:x, end=rtl?x:x+w;
    const pts=[[start,baseline],[end,baseline]];
    if(head)pts.push([end-sign*leg,baseline-rise],[end,baseline],[end-sign*leg,baseline+rise]);
    return pts;
  }
  const down=mode==='brace-down',base=down?y+h:y,sign=down?1:-1;
  const height=h?Math.min(12,Math.max(5,h*.4)):8;
  // Smooth shoulders and a central cusp follow the footprint of each text line.
  const profile=[[0,0],[.03,.32],[.07,.5],[.16,.55],[.38,.55],[.45,.65],[.48,.83],[.5,1],
    [.52,.83],[.55,.65],[.62,.55],[.84,.55],[.93,.5],[.97,.32],[1,0]];
  return profile.map(([u,v])=>[x+w*u,base+sign*(1+height*v)]);
}

async function cloneStudyLayer(edition,sourceLayer=null){
  const keys=new Set(edition.keys), strokes=ink6.filter(s=>
    (sourceLayer===null ? (s.studyLayer||'')===studyLayer : s.studyLayer===sourceLayer) &&
    (keys.has(s.key)||s.semantic?.targets.some(t=>keys.has(t.key))));
  const chapters=new Set(edition.keys.map(key=>key.replace(/:\d+$/,':0')));
  const objects=[...studyObjects.values()].filter(r=>(r.layer||'')===(sourceLayer??studyLayer)&&
    (keys.has(r.ownerKey)||r.type==='inductive-entry'&&chapters.has(r.ownerKey)||
      r.type==='inductive-list'&&r.items.some(i=>keys.has(i.key))));
  const idsMap=new Map();
  function idFor(id){
    if(!id)return id;
    if(!idsMap.has(id))idsMap.set(id,studyID());
    return idsMap.get(id);
  }
  const db=await dbP;if(!db)throw Error('Lokaler Datenspeicher ist nicht verfügbar.');
  const tx=db.transaction('books','readwrite'),done=transactionDone(tx),store=tx.objectStore('books');
  const duplicates=strokes.map(s=>({...s,id:idFor(s.id),groupId:idFor(s.groupId),inkGroup:idFor(s.inkGroup),studyLayer:edition.id}));
  const related=objects.map(row=>({
    ...row,id:idFor(row.id),inkGroup:idFor(row.inkGroup),anchorId:idFor(row.anchorId),layer:edition.id,
    ...(row.items?{items:row.items.filter(i=>keys.has(i.key)).map(i=>({...i,anchorId:idFor(i.anchorId),inkGroup:idFor(i.inkGroup)}))}:{})
  }));
  for(const s of duplicates)store.put(s,inkPrefix+s.id);
  for(const row of [...related,edition])store.put(row,studyPrefix+row.id);
  await done;
  ink6=[...ink6,...duplicates];
  for(const s of duplicates)personalStore.written.set(s.id,s);
  for(const row of [...related,edition])studyObjects.set(row.id,row);
  indexStudyObjects();
}
