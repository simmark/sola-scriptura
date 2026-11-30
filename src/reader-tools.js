/* Copyright © 2026 Simon Mark – Sola Scriptura. All rights reserved. */
const handheldDock = matchMedia('(max-width: 899px)');
let paletteView = 'closed';

function readerScrollSurface() {
  if(verseFocus)return $('vf-viewport');
  return handheldDock.matches && page === 'book' ? document.querySelector('.layout') : window;
}

function togglePaletteSize() {
  if (inkDraft6) return;
  paletteView = paletteView === 'compact' ? 'expanded' : 'compact';
  inkToolbar6();
  document.querySelector('#inkToolbar6 [data-size]')?.focus({preventScroll:true});
}

function compactPalette() {
  const current = p9Current();
  const pens = ['marker','underline','wave','circle'];
  const nib = ['pen','ball','pencil','felt','free'].includes(current.tool) ? current.tool : 'pen';
  const tools = [...pens, nib, 'eraser'].map(tool => {
    const active = tool === current.tool;
    const preset = active ? current : inkPrefs6.presets9[tool];
    return `<button title="${p9Names[tool]}" aria-label="${p9Names[tool]}" aria-pressed="${active}" onclick="inkTool6('${tool}')">${p9Icon(tool,preset.color,preset.width)}</button>`;
  }).join('');
  const colors = [...new Set([current.color, ...p9Colors])].map(color =>
    `<button class="quick-color" style="--sw:${color}" title="Farbe ${color}" aria-label="Farbe ${color}" aria-pressed="${current.color===color}" onclick="inkColor6('${color}')" ${current.tool==='eraser'?'disabled':''}></button>`).join('');
  const isSelecting = T9.mode === 'select' && T9.pending.size;
  return `<div class="dock-line">
    <div class="dock-strip" role="group" aria-label="Stiftwerkzeuge">${tools}
    <button title="Rückgängig" aria-label="Rückgängig" onclick="inkHistory6()" ${inkUndo6.length?'':'disabled'}>${p9UiIcon('undo')}</button>
    <button title="Wiederholen" aria-label="Wiederholen" onclick="inkHistory6(true)" ${inkRedo6.length?'':'disabled'}>${p9UiIcon('redo')}</button></div>
    <button data-size title="Alle Werkzeuge" aria-label="Alle Werkzeuge" aria-expanded="false" onclick="togglePaletteSize()">${p9UiIcon('settings')}</button>
    <button title="Palette schließen" aria-label="Palette schließen" onclick="inkToggle6(false)">${p9UiIcon('close')}</button></div>
    <div class="dock-line"><div class="dock-strip" role="group" aria-label="Stiftfarben">${colors}</div>
    ${isSelecting ? `<button class="mode-label" onclick="t9Apply()" ${t9MarkMode()?'':'disabled'}>Anwenden · ${T9.pending.size}</button><button title="Auswahl löschen" aria-label="Auswahl löschen" onclick="t9Clear();inkToolbar6()">×</button>` :
    `<label class="mode-label"><select aria-label="Eingabemodus" onchange="t9Mode(this.value)">${[['navigate','Scrollen'],['words','Markieren'],['select','Auswahl'],['free','Zeichnen']].map(([k,n])=>`<option value="${k}" ${T9.mode===k?'selected':''}>${n}</option>`).join('')}</select></label>`}</div>`;
}

inkToolbar6 = function() {
  const dock = $('inkToolbar6');
  const focused = dock?.contains(document.activeElement) ? document.activeElement.getAttribute('aria-label') : '';
  const scroll = dock?.scrollTop || 0;
  const stripOffsets = [...dock?.querySelectorAll('.dock-strip') || []].map(el=>el.scrollLeft);
  if (paletteView==='closed' && page==='book' && inkMode6) paletteView=handheldDock.matches?'compact':'expanded';
  if(paletteView==='expanded')renderFullPalette();else preparePalette();
  const panel = $('inkToolbar6');
  if(page==='book' && panel.hidden && P9.selectedVerse){
    const note=inductiveProject()?()=>editStudyObject('comment',P9.selectedVerse):openSelectedNote;
    const actions= [['Notiz',note],['Vers bearbeiten',()=>openVerseFocus(P9.selectedVerse)],['Studium',studySelectedVerse]];
    if(studyReferenceRows(P9.selectedVerse).length)actions[2]=['Verweise',()=>openStudyMargin(P9.selectedVerse)];
    for(const [label,action] of actions){
      const button=document.createElement('button');button.className='verse-action';button.textContent=label;button.onclick=action;$('p9Launcher').append(button);
    }
  }
  document.body.classList.toggle('inductive-selecting',!panel.hidden&&!!inductiveProject()&&induction.palette&&T9.mode==='select');
  if (panel.hidden) {
    paletteView = 'closed';
    if (focused && page === 'book') document.querySelector('.p9-launch-pen')?.focus({preventScroll:true});
    return;
  }
  if (paletteView === 'closed') paletteView = handheldDock.matches ? 'compact' : 'expanded';
  panel.dataset.view = paletteView;
  if (paletteView === 'compact') {
    panel.innerHTML = compactPalette();
    panel.querySelectorAll('.dock-strip').forEach((el,i)=>el.scrollLeft=stripOffsets[i]||0);
  } else {
    panel.querySelector('.p9-actions').insertAdjacentHTML('afterbegin',
      '<button data-size title="Palette verkleinern" aria-expanded="true" aria-label="Palette verkleinern" onclick="togglePaletteSize()">−</button>');
    panel.querySelector('.d11-pan').insertAdjacentHTML('afterend',
      '<div class="dock-zoom"><button aria-label="Zoom verkleinern" onclick="inkZoom6(inkPrefs6.zoom/1.25);inkToolbar6()">−</button><output>'+Math.round(inkPrefs6.zoom*100)+' %</output><button aria-label="Zoom vergrößern" onclick="inkZoom6(inkPrefs6.zoom*1.25);inkToolbar6()">+</button></div>');
    panel.scrollTop = scroll;
  }
  panel.classList.toggle('inductive-dock',!!inductiveProject()&&induction.palette);
  if(inductiveProject())decorateInductivePalette(panel,stripOffsets[0]);
  if (focused) [...panel.querySelectorAll('[aria-label]')].find(e=>e.getAttribute('aria-label')===focused)?.focus({preventScroll:true});
};

handheldDock.addEventListener('change', () => {
  paletteView='closed';
  if (page==='book') inkToolbar6();
});
document.querySelector('.layout').addEventListener('scroll',scheduleScroll5,{passive:true});
document.addEventListener('click', e => {
  const tool = e.target.closest('.p9-tool,.p9-fav-select,.t9-modes button');
  if (tool && handheldDock.matches && paletteView==='expanded' && !inkDraft6) {
    // The control may have been replaced by its own click handler.
    paletteView = 'compact';
    inkToolbar6();
    document.querySelector('#inkToolbar6 [aria-pressed="true"]')?.focus({preventScroll:true});
  }
});
document.addEventListener('keydown', e => {
  if (e.key==='Escape' && inkMode6 && !inkDraft6 && !document.querySelector('dialog[open]')) {
    if (T9.pending.size) { t9Clear(); inkToolbar6(); }
    else if (paletteView==='expanded' && handheldDock.matches) togglePaletteSize();
    else inkToggle6(false);
  }
});

// Leave the topmost visible passage at the same reading height when a side dock changes the page scale.
function visibleReaderPoint(){
  const view=$('bookPreview');if(!view||!r5.loaded)return null;
  const vr=view.getBoundingClientRect(),top=Math.max(vr.top,0)+12;
  const sheet=[...view.querySelectorAll('.r5-sheet')].find(el=>el.getBoundingClientRect().bottom>top);
  if(!sheet)return null;
  const b=inkBox6(sheet), y=Math.max(b.r.top,top);
  return {sheet,y,v:(y-b.r.top)/b.sy};
}

function openSelectedNote(){
  const key=P9.selectedVerse,el=[...document.querySelectorAll('#bookPreview [data-ink-key]')].find(e=>e.dataset.inkKey===key);
  if(el)verseDialog(key,a8Text(el)?.text||'');
}
function studySelectedVerse(){
  if(!P9.selectedVerse)return;
  const [id,c,n]=P9.selectedVerse.split(':');
  if(wl7Doc(id))wl7Enter(id,+c,+n);
  else {go('read');openAt(id,+c,+n);}
}
