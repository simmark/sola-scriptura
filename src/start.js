/* Copyright © 2026 Simon Mark – Sola Scriptura. All rights reserved. Proprietary software; no open-source license. Third-party materials remain subject to their own terms. */
// Start on a demonstrable passage with local text and word-study examples.
async function startReader(){
  document.body.inert=true;
  try{
    if(await initPersonalStore()===false)return;

  }catch(error){
    storageWarning('Lokale Daten konnten nicht vollständig geöffnet werden. '+error.message);
  }
  try{await wl7Init();}catch(error){storageWarning('Bibliothek konnte nicht geladen werden. '+error.message);}
  document.body.inert=false;
  if(!get('v2Started',false)){pos={id:'John',c:1};set('pos',pos);set('v2Started',true);}
  go('library');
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
