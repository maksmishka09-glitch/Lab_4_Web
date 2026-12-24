// Mobilekit service worker – expanded to fully precache the application.
const CACHE_NAME = 'vetclinic-v1';
const REQUIRED_FILES = [
  "./",
  "./assets/css/inc/bootstrap/bootstrap.min.css",
  "./assets/css/inc/splide/splide.min.css",
  "./assets/css/style.css",
  "./assets/css/vet.css",
  "./assets/img/clinic-photographs.png",
  "./assets/img/icon-192.png",
  "./assets/img/icon-512.png",
  "./assets/js/base.js",
  "./assets/js/clinic.js",
  "./assets/js/lib/bootstrap.min.js",
  "./assets/js/plugins/progressbar-js/progressbar.min.js",
  "./assets/js/plugins/splide/splide.min.js",
  "./assets/js/products.js",
  "./cart.html",
  "./catalog.html",
  "./checkout.html",
  "./contacts.html",
  "./index.html",
  "./manifest.webmanifest",
  "./product.html",
  "./soon.html",
  "./team.html"
];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(REQUIRED_FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('vetclinic-')&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
 const request=event.request;
 event.respondWith(caches.match(request,{ignoreSearch:true}).then(cached=>cached||fetch(request).catch(error=>{
  if(request.mode==='navigate')return caches.match('./index.html');
  throw error;
 })));
});
