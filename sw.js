// 有網路時取最新版，沒網路時用上次存下的版本
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||!e.request.url.startsWith(self.location.origin))return;
  e.respondWith(caches.open("xuanfo").then(c=>fetch(e.request)
    .then(r=>{if(r.ok)c.put(e.request,r.clone());return r})
    .catch(()=>c.match(e.request))));
});
