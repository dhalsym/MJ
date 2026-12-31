const CACHE='mahjong-v12-4players';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./index.html','./view.html','./manifest.json'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mahjong-v')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  // Never cache Supabase requests or responses. A viewer navigation must not
  // fall back to the editor, even when offline.
  if(e.request.method!=='GET'||url.origin!==self.location.origin)return;
  e.respondWith(fetch(e.request).catch(async()=>{
    const c=await caches.open(CACHE);
    const found=await c.match(e.request,{ignoreSearch:true});
    if(found)return found;
    if(e.request.mode==='navigate'){
      const fallback=url.pathname.endsWith('/view.html')?'./view.html':'./index.html';
      return (await c.match(fallback))||Response.error();
    }
    return Response.error();
  }));
});
