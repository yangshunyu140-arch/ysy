const root=self.registration.scope,prefix="sf-sky:"+root,cacheName=prefix+"3.2.0";
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const pack=await (await fetch("pack.json",{cache:"no-store"})).json();
 const cache=await caches.open(cacheName);
 await cache.addAll(["./","sky.css","landscape.js","../vendor/three-160.min.js","coast.js","musicbox.js","party.js","garden.js","realm.js","islands.js","voyager.js","echo.js","mist-trials.js","adventure.js","crest.png","crest-192.png","manifest.webmanifest",...pack].map(s=>new Request(new URL(s,root),{cache:"reload"})));
 await self.skipWaiting();
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 for(const n of await caches.keys())if(n.startsWith(prefix)&&n!==cacheName)await caches.delete(n);
 await self.clients.claim();
})()));
self.addEventListener("fetch",e=>{
 const r=e.request;
 if(r.method!=="GET"||new URL(r.url).origin!==location.origin||r.url.includes("/downloads/"))return;
 if(r.mode==="navigate"&&!r.url.startsWith(root))return;
 e.respondWith(fetch(r).catch(async()=>{
   const hit=await caches.match(r.mode==="navigate"?root:r,{cacheName,ignoreSearch:true});
   return hit||Response.error();
 }));
});
