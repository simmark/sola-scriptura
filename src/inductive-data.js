/* Copyright © 2026 Simon Mark – Sola Scriptura. All rights reserved. */
const inductiveTypes=['inductive-project','inductive-symbol','inductive-list','inductive-entry'];
const inductiveKinds=['Kapitelthema','Abschnitt','Wer?','Was?','Wann?','Wo?','Warum?','Wie?','Beobachtung','Auslegung','Anwendung','Gegensatz','Vergleich','Schlussfolgerung'];
const inductivePositions={above:'Oberhalb',below:'Unterhalb',behind:'Hinter dem Text',around:'Um den Text'};
const inductivePalette=['#695181','#984835','#23715b','#3c6499','#856224','#414b62'];
const induction={symbol:'god',palette:true};
const inductionColors=/^#[0-9a-f]{6}$/i;
const vec=(p,closed=false)=>({p,closed});
const vecCircle=(x=50,y=50,rx=38,ry=38)=>vec(Array.from({length:32},(_,i)=>[
  x+rx*Math.cos(i*Math.PI/16),y+ry*Math.sin(i*Math.PI/16)]),true);
const vecStar=(n=5)=>vec(Array.from({length:n*2},(_,i)=>[
  50+(i%2?20:42)*Math.sin(i*Math.PI/n),50-(i%2?20:42)*Math.cos(i*Math.PI/n)]),true);
const vectorShapes={
  triangle:[vec([[7,88],[50,10],[93,88]],true)],
  circle:[vecCircle()],
  heart:[vec([[50,88],[18,61],[10,42],[13,26],[25,17],[39,17],[50,29],[61,17],[75,17],[87,26],[90,42],[82,61]],true)],
  box:[vec([[5,12],[95,12],[95,88],[5,88]],true)],
  tablets:[vec([[7,89],[7,29],[14,16],[26,12],[41,16],[50,29],[59,16],[74,12],[86,16],[93,29],[93,89]],true),vec([[50,30],[50,89]]),vec([[18,44],[37,44]]),vec([[63,44],[82,44]]),vec([[18,61],[37,61]]),vec([[63,61],[82,61]])],
  cloud:[vec([[12,77],[6,62],[12,48],[27,45],[28,27],[41,18],[55,26],[66,19],[78,28],[79,42],[92,47],[96,62],[87,77]],true)],
  star:[vecStar()],
  hexstar:[vec([[50,7],[92,77],[8,77]],true),vec([[50,93],[8,23],[92,23]],true)],
  arrow:[vec([[6,58],[86,58],[64,35]]),vec([[86,58],[64,80]])],
  return:[vec([[8,77],[65,77],[84,67],[90,49],[82,31],[63,23],[24,23],[44,8]]),vec([[24,23],[44,39]])],
  bracket:[vec([[5,75],[12,47],[40,47],[50,18],[60,47],[88,47],[95,75]])],
  clock:[vecCircle(),vec([[50,22],[50,50],[69,61]])],
  double:[vec([[5,60],[95,60]]),vec([[5,84],[95,84]])],
  cross:[vec([[50,9],[50,91]]),vec([[19,35],[81,35]])],
  bolt:[vec([[55,5],[22,53],[49,53],[39,95],[81,42],[56,42]],true)],
  flame:[vec([[48,6],[71,28],[83,56],[76,75],[64,88],[33,88],[18,72],[16,50],[29,59],[32,36]],true)],
  scales:[vec([[50,12],[50,85]]),vec([[21,85],[79,85]]),vec([[12,30],[88,30]]),vec([[25,30],[9,63],[41,63],[25,30]]),vec([[75,30],[59,63],[91,63],[75,30]])],
  rays:[vec([[10,76],[33,21]]),vec([[36,76],[59,21]]),vec([[62,76],[85,21]])],
  rings:[vecCircle(35,50,27,29),vecCircle(65,50,27,29)],
  color:[vec([[3,13],[97,13],[97,87],[3,87]],true)]
};
const symbolDefinitions=[
  ['god','Gott','triangle',0,'above','Gott;HERR','Gottes'],['jesus','Jesus Christus','cross',1,'above','Jesus;Christus;Jesus Christus','Jesu;Christi'],
  ['spirit','Heiliger Geist','cloud',2,'around','Heiliger Geist','Heiligen Geist;Heiligen Geistes'],
  ['love','Liebe','heart',1,'above','Liebe','lieben;geliebt'],
  ['law','Gesetz','tablets',3,'above','Gesetz','Gesetze;Gebot;Gebote'],
  ['repent','Buße','return',1,'below','Buße','umkehren;Umkehr'],
  ['faith','Glaube','star',0,'above','Glaube','Glauben;glaubt;glauben'],
  ['prayer','Gebet','bracket',2,'below','Gebet','beten;betet'],
  ['sin','Sünde','bolt',1,'above','Sünde','Sünden;sündigen'],
  ['grace','Gnade','color',3,'behind','Gnade','gnädig'],
  ['covenant','Bund','rings',4,'above','Bund','Bundes;Bünde'],
  ['eternal','Ewiges Leben','box',2,'around','ewiges Leben','ewigen Lebens'],
  ['israel','Israel','hexstar',3,'above','Israel','Israels'],
  ['gospel','Evangelium','arrow',1,'below','Evangelium','frohe Botschaft'],
  ['redemption','Erlösung','rings',1,'around','Erlösung','erlöst;Erlöser'],
  ['holy','Heiligkeit','cloud',4,'around','Heiligkeit','heilig'],
  ['suffer','Leiden','rays',1,'above','Leiden','gelitten;leidet'],
  ['satan','Satan','bolt',5,'above','Satan','Teufel;Widersacher'],
  ['wrath','Zorn','flame',1,'above','Zorn','Zorne;Grimm'],
  ['judgment','Gericht','scales',0,'above','Gericht','richten;Gerichte'],
  ['reconcile','Versöhnung','rings',2,'around','Versöhnung','versöhnt'],
  ['return','Wiederkunft','arrow',3,'above','Wiederkunft','Ankunft;Kommen des Herrn'],
  ['time','Zeit','clock',4,'above','Zeit','heute;damals;Stunde'],
  ['place','Ort','double',2,'below','Ort','Land;Stadt']
];
const inductiveTerms=s=>String(s||'').split(/[;\n,]/).map(x=>x.trim()).filter(Boolean);
const defaultSymbols=symbolDefinitions.map(([id,title,shape,color,position,words,synonyms])=>({
  id,title,category:['time','place'].includes(id)?'Textsignale':'Biblische Begriffe',
  keywords:inductiveTerms(words),synonyms:inductiveTerms(synonyms),tags:[],
  placement:position,shape,paths:vectorShapes[shape],color:inductivePalette[color],width:2,opacity:.9,
  fill:shape==='color'?'#e4bc55':null
}));
const inductiveProject=()=>{const row=studyObjects.get(studyLayer);return row?.type==='inductive-project'?row:null;};
const inductiveRows=(type,layer=studyLayer)=>[...studyObjects.values()].filter(o=>o.type===type&&o.layer===layer);
const inductiveSymbols=()=>[...defaultSymbols,...inductiveRows('inductive-symbol')];
const inductiveSymbol=id=>inductiveSymbols().find(x=>x.id===id);
function cleanSymbol(s){
  return Object.fromEntries(['id','title','category','keywords','synonyms','tags','placement','shape','paths','color','width','opacity','fill'].map(k=>[k,s[k]]));
}
function validateInductiveSymbol(s){
  if(!s||typeof s.id!=='string'||!/^[\w-]{1,140}$/.test(s.id)||typeof s.title!=='string'||!s.title.trim()||s.title.length>140||
    typeof s.category!=='string'||s.category.length>100||!Object.hasOwn(inductivePositions,s.placement)||
    !(s.shape==='custom'||Object.hasOwn(vectorShapes,s.shape))||!inductionColors.test(s.color)||(s.fill!=null&&!inductionColors.test(s.fill))||
    !Number.isFinite(s.width)||s.width<.5||s.width>12||!Number.isFinite(s.opacity)||s.opacity<.05||s.opacity>1||
    !Array.isArray(s.paths)||!s.paths.length||s.paths.length>90)throw Error('Ungültiges Vektorsymbol.');
  for(const field of ['keywords','synonyms','tags']){
    if(!Array.isArray(s[field])||s[field].length>100||s[field].some(term=>typeof term!=='string'||term.length>140))throw Error('Ungültige Begriffe oder Tags.');
  }
  for(const path of s.paths){
    const {p,closed}=path||{};
    if(typeof closed!=='boolean'||!Array.isArray(p)||!p.length||p.length>500||p.some(pt=>!Array.isArray(pt)||pt.length!==2||
      pt.some(n=>!Number.isFinite(n)||n<0||n>100)))throw Error('Ungültiger Vektorpfad.');
  }
  return cleanSymbol(s);
}
function validateInductiveObject(row){
  if(row.type==='inductive-symbol'){validateInductiveSymbol(row);return;}
  if(row.type==='inductive-project'){
    if(!row.title?.trim()||row.title.length>140||!studyKey(row.location)||typeof row.version!=='string'||
      !Array.isArray(row.favorites)||row.favorites.length>80||row.favorites.some(x=>typeof x!=='string'))throw Error('Ungültiges Studienprojekt.');
    if(row.visibility!==undefined&&(!row.visibility||typeof row.visibility!=='object'||Array.isArray(row.visibility)||
      Object.entries(row.visibility).some(([key,value])=>!Object.hasOwn(studyFilters,key)||typeof value!=='boolean')))throw Error('Ungültige Sichtbarkeit.');
    return;
  }
  if(!row.layer||!studyKey(row.ownerKey))throw Error('Projekt oder Stelle fehlt.');
  if(row.type==='inductive-entry'){
    if(!inductiveKinds.includes(row.category)||!row.text?.trim())throw Error('Ungültiger Studieneintrag.');
    return;
  }
  if(!row.title?.trim()||!Array.isArray(row.items)||row.items.length>1000)throw Error('Ungültige Studienliste.');
  const seen=new Set();
  for(const i of row.items){
    if(!i||typeof i.id!=='string'||seen.has(i.id)||typeof i.text!=='string'||i.text.length>18000||!studyKey(i.key)||
      (i.anchorId!==undefined&&typeof i.anchorId!=='string')||(i.version!==undefined&&typeof i.version!=='string')||
      (i.inkGroup!==undefined&&typeof i.inkGroup!=='string')||
      ((i.start!==undefined||i.end!==undefined)&&(!Number.isInteger(i.start)||!Number.isInteger(i.end)||i.start<0||i.end<=i.start))||
      ['kind','comment','contrast','conclusion'].some(k=>i[k]!==undefined&&(typeof i[k]!=='string'||i[k].length>18000)))throw Error('Ungültiger Listeneintrag.');
    seen.add(i.id);
  }
}
function symbolMarkupShape(svg,s,rect,preview=false,lane=0,terminal=true){
  const {x,y,w,h}=rect,mode=s.placement;
  let width=w,height=h,left=x,top=y;
  if(preview){left=x;top=y;}
  else if(mode==='around'){left-=1.5+lane;top-=1+lane;width+=3+2*lane;height+=2+2*lane;}
  else if(mode==='above'||mode==='below'){
    const lineShape=['double','arrow','return','bracket'].includes(s.shape);
    width=lineShape?w:Math.min(w+4,h*.62);
    height=lineShape?Math.min(7,h*.34):Math.min(12,h*.54);
    left=x+(w-width)/2+(lineShape?0:lane*(width+2));
    top=mode==='above'?y-height*.82-1:y+h-1;
  }else{
    height=h*(.94-.11*Math.min(lane,4));top=y+(h-height)/2;
  }
  const g=document.createElementNS(inkNS6,'g');
  g.setAttribute('data-inductive-symbol',s.id);
  g.setAttribute('opacity',preview?Math.max(.45,s.opacity):s.opacity);
  const strokeWidth=preview?Math.max(1,s.width):Math.min(s.width,h*.14);
  const paths=!terminal&&s.shape==='arrow'?[vec([[6,58],[94,58]])]:s.paths;
  for(const {p,closed} of paths){
    const points=p.map(([u,v])=>[left+width*u/100,top+height*v/100]);
    const path=document.createElementNS(inkNS6,'path');
    const d=points.map(([a,b],i)=>(i?'L':'M')+a.toFixed(2)+' '+b.toFixed(2)).join(' ');
    path.setAttribute('d',d+(p.length===1?' l .03 .03':'')+(closed?' Z':''));
    path.setAttribute('stroke',mode==='behind'&&!preview&&s.shape==='color'?'none':s.color);
    path.setAttribute('stroke-width',strokeWidth);
    path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');
    path.setAttribute('fill',closed&&s.fill?s.fill:'none');
    if(closed&&s.fill)path.setAttribute('fill-opacity',mode==='behind'?'.37':'.18');
    g.append(path);
  }
  svg.append(g);
  return g;
}
function inductiveFragments(s,e,b){
  const target=a8Target(s,e);
  return target?target.ranges.flatMap(range=>a8Lines(a8Rects(e,b,range.start,range.end))):[];
}
function drawInductiveAnnotation(svg,s,e,b){
  const symbol=s.semantic.symbol;
  if(!symbol)return;
  const earlier=inkFor6(e.dataset.inkKey).filter(a=>a.semantic?.mode==='inductive'&&a.version===s.version);
  const lane=earlier.findIndex(a=>a.id===s.id);
  const text=a8Text(e),lastRange=a8Target(s,e)?.ranges.at(-1);
  const lines=inductiveFragments(s,e,b);
  const lastFragment=lastRange?.end<=text.start+text.visible.length;
  for(const [i,r] of lines.entries()){
    const local=earlier.slice(0,Math.max(0,lane)).filter(a=>a.semantic.symbol.placement===symbol.placement&&
      inductiveFragments(a,e,b).some(q=>Math.abs(q.y-r.y)<r.h*.42&&q.x<r.x+r.w&&r.x<q.x+q.w)).length;
    const group=symbolMarkupShape(svg,symbol,r,false,local,lastFragment&&i===lines.length-1);
    group.setAttribute('data-inductive-anchor',s.id);
  }
}
function commitInductiveWords(symbol,words,version=primary,layer=studyLayer){
  if(!inductiveProject()||layer!==studyLayer||!symbol||!words.length)return false;
  const targets=new Map();
  for(const w of words){
    const previous=targets.get(w.key)||{key:w.key,text:w.text,ranges:[]};
    if(previous.text!==w.text||w.start<0||w.end>w.text.length||w.start>=w.end)continue;
    previous.ranges.push(w);targets.set(w.key,previous);
  }
  const wanted=[...targets.values()].map(x=>enrichTarget({...x,ranges:t9Union(x.text,x.ranges)}));
  const matches=ink6.filter(s=>s.semantic?.mode==='inductive'&&s.semantic.symbol.id===symbol.id&&(s.studyLayer||'')===layer&&s.version===version);
  const unique=wanted.map(target=>({...target,ranges:target.ranges.filter(range=>!matches.some(m=>
    m.semantic.targets.some(t=>t.key===target.key&&t.text===target.text&&t.ranges.some(r=>r.start===range.start&&r.end===range.end))))})).filter(x=>x.ranges.length);
  if(!unique.length)return false;
  inkHist6();
  ink6.push({id:studyID(),key:unique[0].key,studyLayer:layer,version,tool:'inductive',color:symbol.color,width:symbol.width,
    kind:'text',points:[],created:Date.now(),semantic:{schema:1,mode:'inductive',symbol:cleanSymbol(symbol),targets:unique}});
  const selection=window.getSelection();
  if(selection?.anchorNode?.parentElement?.closest('#bookPreview,.vf-verse'))selection.removeAllRanges();
  inkSave6();t9Clear();inkToolbar6();if(verseFocus)renderFocusInspector();
  return true;
}
function entriesFromSymbol(id,layer=studyLayer){
  const rows=[];
  for(const s of ink6.filter(s=>s.studyLayer===layer&&s.semantic?.mode==='inductive'&&(!id||s.semantic.symbol.id===id))){
    for(const t of s.semantic.targets)for(const r of t.ranges)rows.push({
      id:s.id+'-'+t.key+'-'+r.start,key:t.key,version:s.version,anchorId:s.id,start:r.start,end:r.end,text:r.quote,symbol:s.semantic.symbol.id
    });
  }
  const order=k=>{const [id,c,n]=k.split(':');return (ids.indexOf(id)+1)*1000000+(+c)*1000+(+n);};
  return rows.sort((a,b)=>order(a.key)-order(b.key)||a.start-b.start);
}
function inductiveAnchorRef(key,version=primary){
  const [id,c,n]=key.split(':');
  if(!B[id]||+c<1||+c>B[id].n)return;
  if(wl7Doc(id)){wl7Enter(id,+c,+n||1,'book');return;}
  if(!ids.includes(id)||!Object.hasOwn(versions,version))return;
  if(WL7.bible)wl7Leave();
  pos={id,c:+c};primary=version;set('pos',pos);set('primary',version);bookPrefs.scope='chapter';target=+n||1;
  go('book');
}
function exportInductiveProject(project){
  const keys=new Set(ink6.filter(s=>s.studyLayer===project.id).flatMap(s=>[s.key,...(s.semantic?.targets||[]).map(t=>t.key)]));
  for(const row of studyObjects.values())if(row.layer===project.id){
    if(row.ownerKey)keys.add(row.ownerKey);
    for(const i of row.items||[])keys.add(i.key);
  }
  const out=studyExchange(keys,false,project.id);
  saveFile('Sola-Studienprojekt.json',JSON.stringify(out,null,2));
}
