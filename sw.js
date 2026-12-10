const CACHE='biblio-pdf-v20';
const FILES=['./','index.html','manifest.webmanifest','vendor/pdf.min.js','vendor/pdf.worker.min.js','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','vendor/ocr/tesseract.min.js','vendor/fflate.js','vendor/pdf-lib.min.js'];
const OCR=['vendor/ocr/tesseract.min.js','vendor/ocr/worker.min.js','vendor/ocr/tesseract-core-lstm.wasm.js','vendor/ocr/tesseract-core-simd-lstm.wasm.js','vendor/ocr/lang/fra.traineddata.gz'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(FILES);await Promise.all(OCR.map(u=>c.add(u).catch(()=>{})))}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Réponse immédiate depuis le cache (marche hors-ligne) + mise à jour en arrière-plan quand internet est là.
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(caches.open(CACHE).then(async c=>{
  const hit=await c.match(e.request,{ignoreSearch:true});
  const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>null);
  return hit||(await net)||c.match('index.html');
 }));
});
