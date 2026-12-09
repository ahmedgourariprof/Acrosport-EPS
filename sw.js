const CACHE='acrolab-v3-20261209';
const SCOPE=self.registration.scope;
const INDEX=new URL('index.html',SCOPE).href;
const FILES=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'].map(x=>new URL(x,SCOPE).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(FILES.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys()) if(key.startsWith('acrolab-')&&key!==CACHE) await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(SCOPE))return;
 if(req.mode==='navigate'){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   const controller=new AbortController();
   const timeout=setTimeout(()=>controller.abort(),4500);
   try{
    const response=await fetch(INDEX,{cache:'no-store',signal:controller.signal});
    if(!response.ok)throw Error('HTTP '+response.status);
    try{await cache.put(INDEX,response.clone());}catch(e){}
    return response;
   }catch(e){return (await cache.match(INDEX))||Response.error();}
   finally{clearTimeout(timeout)}
  })());return;
 }
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const hit=await cache.match(req);
  return hit||fetch(req);
 })());
});
