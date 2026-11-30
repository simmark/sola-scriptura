/* Copyright © 2026 Simon Mark – Sola Scriptura. All rights reserved. */
const PREFIX='sola-scriptura:'+registration.scope+':';
const CACHE=PREFIX+'14.0.0';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./src/legacy.js','./src/library.js','./src/start.js','./src/legacy.css','./src/library.css','./src/annotations.js','./src/annotations.css','./src/pen-dock.js','./src/pen-dock.css','./src/creeds.js','./src/creeds.css','./src/desktop.js','./src/desktop.css','./src/cloud.js','./src/reader-tools.js','./src/site-works.js','./src/personal-store.js','./src/collection.js','./src/study.css','./src/study-data.js','./src/study-ink.js','./src/verse-focus.js','./src/study-references.js','./src/study-export.js','./src/inductive-data.js','./src/inductive-symbols.js','./src/inductive-workspace.js','./src/inductive.css'];
const paths=new Set(SHELL.map(path=>new URL(path,registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL.map(path=>new Request(path,{cache:'reload'}))))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()) if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==location.origin)return;
  const home=event.request.mode==='navigate' && [new URL('./',registration.scope).pathname,new URL('./index.html',registration.scope).pathname].includes(url.pathname);
  if(!home&&!paths.has(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    return await cache.match(home?'./index.html':event.request)||fetch(event.request);
  })());
});
