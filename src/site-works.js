/* Copyright © 2026 Simon Mark – Sola Scriptura. All rights reserved. */
// Original editorial worksheets; users can edit, export and version them locally.
const studyWorkbooks = [
  ['roemer-14','Römer 14 lesen','Artikelreihe',[
    ['Einführung','Welche Fragen veranlassen Paulus, über das Zusammenleben der Gemeinde zu schreiben?', 'Rom:14:1'],
    ['Den Schwachen aufnehmen','Was gehört für Paulus zum Aufnehmen eines Menschen?', 'Rom:14:1'],
    ['Essen und Gewissen','Wie beschreibt Vers 2 die unterschiedlichen Überzeugungen?', 'Rom:14:2'],
    ['Verachten und Richten','Welche Verantwortung weist Paulus beiden Seiten zu?', 'Rom:14:3','Rom:14:4'],
    ['Tage und Rechenschaft','Wie verbindet Paulus persönliche Überzeugung und Rechenschaft vor Gott?', 'Rom:14:5','Rom:14:12','Rom:14:13'],
    ['Aus Liebe handeln','Wo schränkt der Starke seine Freiheit um des Bruders willen ein?', 'Rom:14:14','Rom:14:15','Rom:14:23']]],
  ['frei-im-gewissen','Frei im Gewissen','E-Book',[
    ['Schrift und Gewissen','Welche Aussagen im Text begründen ein Gebot, welche lassen Raum für eine persönliche Entscheidung?', 'Rom:14:5'],
    ['Autorität und Gemeinde','Wie hängen Leitung, Verantwortung und Rechenschaft in Hebräer 13 zusammen?', 'Heb:13:17'],
    ['Zwei Entscheidungen vergleichen','Lies die Berichte über Timotheus und Titus. Welche Unterschiede im Zusammenhang fallen auf?', 'Acts:16:3','Gal:2:3'],
    ['Gemeinsam handeln','Formuliere eine Gesprächsfrage zu einer Gemeinderegel, die verschiedene Gewissen berücksichtigt.', 'Rom:14:19']]],
  ['gnadenlehren','Die fünf Gnadenlehren','Studienheft',[
    ['Verdorbenheit','Wie beschreibt Paulus die Lage des Menschen?', 'Rom:3:10'],
    ['Erwählung','Welche Begründung nennt Paulus für Gottes Erwählung?', 'Eph:1:4'],
    ['Sühne','Was sagt Jesus über den Hirten, sein Leben und die Schafe?', 'John:10:11'],
    ['Berufung','Welche Verbindung besteht zwischen Kommen und Ziehen?', 'John:6:44'],
    ['Bewahrung','Was verspricht Jesus seinen Schafen?', 'John:10:28']]],
  ['fragen','Fragen zum Glauben','FAQ',[['Gewissensfragen','Formuliere eine Frage, sammle die Bibelstellen dazu und trenne Textbeobachtung, Auslegung und Anwendung.', 'Rom:14:22']]],
  ['evangelium','Das Evangelium','Studienheft',[['Die Botschaft','Welche Ereignisse zählt Paulus auf, wenn er an das Evangelium erinnert?', '1Cor:15:3','1Cor:15:4']]],
  ['gemeinde','Leben in der Gemeinde','Studienheft',[['Miteinander','Welche Tätigkeiten kennzeichnen die Gemeinde in diesem Abschnitt?', 'Acts:2:42']]]
];
function workbookData() {
  return studyWorkbooks.map(([id,title,kind,parts])=>({
    id:'studienplan-'+id+'-1', title, kind, source:'Neu verfasstes Arbeitsheft zur geplanten Themenreihe',
    license:'Redaktionelle Studienfragen · Ausgabe 1',
    chapters:parts.map(([heading,question,...refs],index)=>({
      id:String(index+1), title:heading, sections:[{id:'studienfrage',title:'Zum Text',text:question,refs}]
    }))
  }));
}
async function addWorkbooks() {
  await wl7Import(new File([JSON.stringify({works:workbookData()})],'Studienhefte.json'));
}
function wpWorks(xml) {
  const doc = new DOMParser().parseFromString(xml,'application/xml');
  if (doc.querySelector('parsererror') || !doc.querySelector('rss > channel')) throw Error('Ungültiger WordPress-Export (WXR).');
  const channel=doc.querySelector('channel');
  const sourceURL = channel.querySelector('link')?.textContent || '';
  const source = new URL(sourceURL);
  if (!['https:','http:'].includes(source.protocol)) throw Error('Webadresse im Export prüfen.');
  const keys=tag=>[...channel.children].filter(e=>e.localName===tag);
  const works=[];
  for (const item of keys('item')) {
    const field=name=>[...item.children].find(e=>e.localName===name)?.textContent.trim()||'';
    if (!['post','page'].includes(field('post_type')) || field('status')!=='publish') continue;
    const postID=field('post_id');
    if (!/^\d+$/.test(postID)) throw Error('Eine Beitrags-ID fehlt.');
    // A template is inert, including embedded media. Extract only plain text.
    const template=document.createElement('template');
    template.innerHTML=field('encoded');
    template.content.querySelectorAll('script,style,iframe,object,svg,form,video,audio,noscript').forEach(n=>n.remove());
    let sections=[],heading='',lines=[];
    function flush(){
      const text=lines.join('').replace(/\n[ \t]+/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
      if(text) sections.push({id:'abschnitt-'+(sections.length+1),title:heading,text,refs:writtenReferences(text)});
      lines=[];
    }
    function visit(node){
      if(node.nodeType===Node.TEXT_NODE){lines.push(node.data);return;}
      if(node.nodeType!==Node.ELEMENT_NODE)return;
      if(/^H[1-6]$/.test(node.tagName)){flush();heading=node.textContent.trim();return;}
      for(const child of node.childNodes)visit(child);
      if(/^(BR|P|DIV|LI|SECTION|BLOCKQUOTE|TR)$/.test(node.tagName))lines.push('\n\n');
    }
    for (const child of template.content.childNodes) visit(child);
    flush();
    if (!sections.length) continue;
    const sourceId=wl7Slug(source.hostname+source.pathname).slice(0,54);
    works.push({id:'wp-'+sourceId+'-'+postID,title:field('title')||'Beitrag '+postID,kind:field('post_type')==='post'?'Artikel':'Themenseite',
      source:field('link')||source.href,license:'Lokaler Website-Import · Rechte der Originalausgabe beachten',
      chapters:[{id:'beitrag',title:field('title')||'Beitrag',sections}]});
  }
  if(!works.length) throw Error('Keine veröffentlichten Beiträge oder Seiten mit Text gefunden.');
  return works;
}

function richParagraph(input) {
  if(!input || !Array.isArray(input.runs))throw Error('ConfConv-Absatz ohne runs.');
  const align=['left','right','center','justify'].includes(input.align)?input.align:'left';
  const kind=/^h[1-6]$/.test(input.kind)?input.kind:'p';
  const runs=input.runs.map(run=>{
    if(typeof run.text!=='string')throw Error('ConfConv-Textlauf ohne Text.');
    return {text:run.text,bold:run.bold===true,italic:run.italic===true,underline:run.underline===true};
  });
  return {align,kind,runs};
}
function confSections(content,prefix) {
  return content.map((p,i)=>{
    const rich=richParagraph(p),text=rich.runs.map(run=>run.text).join('');
    return {id:prefix+'-'+(i+1),title:rich.kind==='p'?'':text,text,rich};
  }).filter(s=>s.text.trim());
}
function importWorkFormat(data,name) {
  if(Array.isArray(data?.content)){
    const title=data.title||name.replace(/\.json$/i,'');
    return {works:[{id:wl7Slug(data.id||title),title,kind:'Theologisches Werk',source:'ConfConv · '+name,
      chapters:[{id:'text',title,sections:confSections(data.content,'p')}]}]};
  }
  if(Array.isArray(data?.works)){
    for(const w of data.works){
      const front=['foreword_markdown','info_markdown'].filter(k=>typeof w[k]==='string'&&w[k].trim());
      if(Array.isArray(w.chapters)&&front.length){
        w.chapters.unshift({id:'werk-vorspann',title:'Zum Werk',sections:front.map(k=>({id:k,title:k==='foreword_markdown'?'Vorwort':'Information',text:w[k]}))});
      }
      for(const c of w.chapters||[]) {
        if(!Array.isArray(c.sections)&&Array.isArray(c.content))c.sections=confSections(c.content,'p');
        if(!Array.isArray(c.sections))continue;
        for(const s of c.sections) if(Array.isArray(s.content)&&s.content.every(p=>Array.isArray(p.runs))){
          s.children=confSections(s.content,String(s.id||'p'));delete s.content;
        }
      }
    }
  }
  return data;
}
function exportConfConv(id) {
  const work=wl7Doc(id);if(!work)return;
  const plain=(kind,text)=>({align:'left',kind,runs:[{text,bold:false,italic:false,underline:false}]});
  const paragraphs=[];
  for(const chapter of work.chapters){
    if(work.chapters.length>1)paragraphs.push(plain('h3',chapter.title));
    for(const section of chapter.sections){
      if(section.rich)paragraphs.push(section.rich);
      else {if(section.title)paragraphs.push(plain('h3',section.title));paragraphs.push(plain('p',section.text));}
    }
  }
  saveFile(work.id+'-android.json',JSON.stringify({content:paragraphs},null,2));
}
function richMarkup(paragraph,start=0,end=Infinity){
  let pos=0,parts=[];
  for(const r of paragraph.runs){
    const next=pos+r.text.length;
    if(next>start&&pos<end){
      let html=esc(r.text.slice(Math.max(0,start-pos),Math.min(next,end)-pos));
      if(r.bold)html='<strong>'+html+'</strong>';
      if(r.italic)html='<em>'+html+'</em>';
      if(r.underline)html='<u>'+html+'</u>';
      parts.push(html);
    }
    pos=next;
  }
  const label=paragraph.kind==='p'?'':' role="heading" aria-level="'+paragraph.kind.slice(1)+'"';
  return '<span data-rich-body class="rich-'+paragraph.kind+'"'+label+'>'+parts.join('')+'</span>';
}

function checkedParagraph(value,text){
  const p=richParagraph(value);
  if(p.runs.map(r=>r.text).join('')!==text)throw Error('Formatierter Absatz und Text unterscheiden sich.');
  return p;
}

function writtenReferences(text){
  const refs=new Set();
  for(const match of text.matchAll(/(?:[1-3]\.?\s*)?[\p{L}]+\.?\s+\d{1,3}\s*[:,]\s*\d{1,3}/gu)){
    const parsed=parseRef(match[0].replace(/\s*([,:])\s*/g,'$1'));
    if(parsed?.[2])refs.add(parsed.join(':'));
  }
  return [...refs];
}
