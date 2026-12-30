/* Final Year Vault OSPE service worker — fast repeat loads, safe updates.
   HTML: network-first (new version wins, cache is offline fallback).
   Pictures + Learn data: cache-first with background refresh. */
const CACHE='fyv-ospe-v20261230-2';
self.addEventListener('install',e=>{self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('fyv-ospe-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})());});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==location.origin) return;
  const isHTML=e.request.mode==='navigate'||url.pathname.endsWith('.html')||url.pathname.endsWith('/');
  const isAsset=url.pathname.includes('/ospe-img/')||url.pathname.includes('/ospe-data/');
  if(isHTML){
    e.respondWith((async()=>{
      try{
        const fresh=await fetch(e.request);
        const c=await caches.open(CACHE); c.put(e.request,fresh.clone());
        return fresh;
      }catch(err){
        const hit=await caches.match(e.request,{ignoreSearch:true});
        return hit||Response.error();
      }
    })());
  }else if(isAsset){
    e.respondWith((async()=>{
      const c=await caches.open(CACHE);
      const hit=await c.match(e.request);
      const refresh=fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r;}).catch(()=>null);
      return hit||refresh;
    })());
  }
});
