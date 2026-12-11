'use strict';
const CACHE_NAME='V2.0.3';
const ASSETS=['./','./index.html','./manifest.json','./icon-v2-192.png','./icon-v2-512.png'];
const urls=new Set(ASSETS.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'})))));
});
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key!==CACHE_NAME && key.startsWith('minesweeper-')) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
  if(req.mode==='navigate'){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE_NAME);
      // Keep the HTML and assets on the same installed release until the worker updates.
      const entry=await cache.match(new URL('./index.html',self.registration.scope).href);
      return entry||fetch(req);
    })());
  }else if(urls.has(url.href)){
    event.respondWith((async()=>{const cache=await caches.open(CACHE_NAME);return (await cache.match(req))||fetch(req)})());
  }
});
