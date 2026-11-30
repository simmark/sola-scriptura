/* Copyright © 2026 Simon Mark – Sola Scriptura. All rights reserved. Proprietary software; no open-source license. Third-party materials remain subject to their own terms. */
// Start on a demonstrable passage with local text and word-study examples.
let routeReady=false,followingRoute=false;
const goWithView=go;
go=function(destination){
  const verse=target||1;
  goWithView(destination);
  if(!routeReady||followingRoute)return;
  const reading=['read','book','docread'].includes(page);
  const fragment=reading?[page,primary,pos.id,pos.c,verse].join('/') : page;
  if(location.hash!=='#/'+fragment)history.pushState(null,'','#/'+fragment);
};
function followRoute(){
  const fields=location.hash.slice(2).split('/'),[view,edition,id,chapter,verse]=fields;
  followingRoute=true;
  try{
    if(['read','book','docread'].includes(view)){
      if(!B[id]||!Number.isInteger(+chapter)||+chapter<1||+chapter>B[id].n||!Number.isInteger(+verse)||+verse<1)return go('library');
      if(wl7Doc(id)&&edition==='doc7')return wl7Enter(id,+chapter,+verse,view==='book'?'book':'docread');
      if(!ids.includes(id)||!Object.hasOwn(versions,edition)||edition==='doc7')return go('library');
      const saved=view==='book'?history.state?.studyReturn:null;
      if(saved){bookPrefs.scope=saved.scope;inkPrefs6.zoom=saved.zoom;}
      wl7Leave();primary=edition;set('primary',edition);pos={id,c:+chapter};set('pos',pos);target=saved?.anchor.n||+verse;go(view==='book'?'book':'read');
      if(saved)restoreStudyLocation(saved);
    }else go(nav.some(([key])=>key===view)?view:'library');
  }finally{followingRoute=false;}
}
window.addEventListener('hashchange',()=>{if(routeReady)followRoute();});
async function startReader(){
  document.body.inert=true;
  try{
    if(await initPersonalStore()===false)return;

  }catch(error){
    storageWarning('Lokale Daten konnten nicht vollständig geöffnet werden. '+error.message);
  }
  try{await wl7Init();}catch(error){storageWarning('Bibliothek konnte nicht geladen werden. '+error.message);}
  const project=studyObjects.get(get('inductiveProject',''));
  if(project?.type==='inductive-project')activateInductiveProject(project,false);
  document.body.inert=false;
  if(!get('v2Started',false)){pos={id:'John',c:1};set('pos',pos);set('v2Started',true);}
  routeReady=true;
  if(location.hash.startsWith('#/'))followRoute();
  else {history.replaceState(null,'','#/library');go('library');}
}
startReader();
if (!document.documentElement.hasAttribute('data-standalone') && navigator.serviceWorker?.controller) {
  navigator.serviceWorker.ready.then(reg=>{
    function announce() {
      if (!reg.waiting || document.getElementById('updateNotice')) return;
      const notice=document.createElement('div');
      notice.id='updateNotice';notice.setAttribute('role','status');
      notice.textContent='Ein Update ist bereit. Schließe alle Fenster dieser App und öffne sie erneut.';
      const dismiss=document.createElement('button');
      dismiss.textContent='Verstanden';dismiss.onclick=()=>notice.remove();notice.append(' ',dismiss);
      document.body.append(notice);
    }
    announce();
    reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',announce));
  });
}

function restoreStudyLocation(saved){
  const run=r5.run;let attempts=0;
  function wait(){
    if(page!=='book'||r5.run!==run||attempts++>240)return;
    if(r5.loaded){const p=$('bookPreview');p.scrollLeft=saved.left;readerScrollSurface().scrollTo({top:saved.top,behavior:'instant'});}
    else requestAnimationFrame(wait);
  }
  requestAnimationFrame(wait);
}
