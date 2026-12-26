// Bewaart foto's en handelingen op het toestel, per account. Zo werkt alles ook zonder internet.
var Opslag=(function(){
  var naam='zakenklaar-voorbeeld';
  function db(){return new Promise(function(ja,nee){var r=indexedDB.open(naam,1);r.onupgradeneeded=function(){r.result.createObjectStore('fotos',{keyPath:'id'});r.result.createObjectStore('log',{keyPath:'id'})};r.onsuccess=function(){ja(r.result)};r.onerror=function(){nee(r.error)}})}
  function doe(s,mode,f){return db().then(function(d){return new Promise(function(ja,nee){var t=d.transaction(s,mode),q=f(t.objectStore(s));t.oncomplete=function(){d.close();ja(q&&q.result)};t.onerror=t.onabort=function(){d.close();nee(t.error)}})})}
  // Verkleint de foto. Het nieuwe bestand bevat geen locatiegegevens meer.
  function klein(b){return createImageBitmap(b,{imageOrientation:'from-image'}).then(function(i){
    var s=Math.min(1,2000/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);
    var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);i.close();
    return new Promise(function(ja,nee){c.toBlob(function(x){x?ja(x):nee(new Error('leeg'))},'image/jpeg',.85)})})}
  return {kies:function(n){naam='zakenklaar-'+n},klein:klein,
    foto:function(id,blob){return doe('fotos','readwrite',function(s){return s.put({id:id,blob:blob})})},
    haalFoto:function(id){return doe('fotos','readonly',function(s){return s.get(id)}).then(function(r){return r&&r.blob})},
    wegFoto:function(id){return doe('fotos','readwrite',function(s){return s.delete(id)})},
    wegFotos:function(l){return l.length?doe('fotos','readwrite',function(s){l.forEach(function(id){s.delete(id)})}):Promise.resolve()},
    log:function(){return doe('log','readonly',function(s){return s.getAll()}).then(function(l){return l.sort(function(a,b){return a.n-b.n})})},
    zet:function(l){return doe('log','readwrite',function(s){l.forEach(function(e){s.put(e)})})},
    wegLog:function(id){return doe('log','readwrite',function(s){return s.delete(id)})},
    leeg:function(){return doe('log','readwrite',function(s){return s.clear()}).then(function(){return doe('fotos','readwrite',function(s){return s.clear()})})}};
})();
