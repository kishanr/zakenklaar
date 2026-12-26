// Eerst het netwerk, zonder internet de bewaarde versie. Gegevens van de server worden hier nooit bewaard.
var C='zakenklaar-app-12',F=['./','index.html','app.css','rekenen.js','loonregels.js','zaakregels.js','dagregels.js','regels.js','opslag.js','voorbeeld.js','voorbeelden.js','s-dag.js','s-zaak.js','s-personeel.js','s-belasting.js','s-team.js','s-beheer.js','zip.js','s-archief.js','app.js','../vragen.js','manifest.webmanifest','icoon-192.png','icoon-512.png','../archivo.woff2'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F.map(function(f){return new Request(f,{cache:'reload'})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf('zakenklaar-')===0&&x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  var r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||u.pathname.indexOf('/api/')===0)return;
  e.respondWith(fetch(r,{cache:'no-cache'}).then(function(a){if(a.ok){var k=a.clone();e.waitUntil(caches.open(C).then(function(c){return c.put(u.pathname,k)}))}return a}).catch(function(){return caches.match(u.pathname).then(function(a){return a||(r.mode==='navigate'?caches.match('index.html'):Response.error())})}));
});
