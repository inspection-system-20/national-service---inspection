// الشبكة أولاً ثم النسخة المحفوظة: تصل التحديثات تلقائياً ويعمل التطبيق دون إنترنت
const CACHE='ns-facilities-inspection-v6';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ns-facilities-inspection-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
async function answer(req){
  const cache=await caches.open(CACHE);
  const net=fetch(req).then(r=>{if(r.ok)cache.put(req,r.clone());return r});
  net.catch(()=>{});
  const slow=new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),4000));
  try{return await Promise.race([net,slow])}
  catch(e){return await cache.match(req,{ignoreSearch:true})||(req.mode==='navigate'&&await cache.match('./index.html'))||net}
}
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(answer(e.request))});
