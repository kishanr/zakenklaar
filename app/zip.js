// Maakt een zip-bestand zonder los pakket. Foto's zijn al klein, dus er wordt niets samengeperst.
// zip([{naam:'map/bestand.txt', data:Blob of tekst}]) geeft een Blob. Elk bestand blijft los op schijf, zodat een heel jaar op een telefoon past.
var zip=(function(){
  var T=new Uint32Array(256);for(var i=0;i<256;i++){var c=i;for(var k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;T[i]=c>>>0}
  var crc=function(b){var c=0xffffffff;for(var i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return (c^0xffffffff)>>>0};
  // Velden achter elkaar: [aantal bytes, waarde]
  var velden=function(l){var n=l.reduce(function(s,x){return s+x[0]},0),d=new DataView(new ArrayBuffer(n)),p=0;l.forEach(function(x){if(x[0]===2)d.setUint16(p,x[1],true);else d.setUint32(p,x[1],true);p+=x[0]});return d.buffer};
  return function(lijst){
    var delen=[],index=[],plek=0,nu=new Date(),tijd=nu.getHours()<<11|nu.getMinutes()<<5|nu.getSeconds()>>1,dag=(nu.getFullYear()-1980)<<9|(nu.getMonth()+1)<<5|nu.getDate(),lang=0;
    return lijst.reduce(function(p,x){return p.then(function(){
      var b=x.data instanceof Blob?x.data:new Blob([x.data]),naam=new TextEncoder().encode(x.naam);
      return b.arrayBuffer().then(function(a){
        var som=crc(new Uint8Array(a)),kop=[[2,20],[2,0x800],[2,0],[2,tijd],[2,dag],[4,som],[4,b.size],[4,b.size],[2,naam.length],[2,0]]; // 0x800: namen in utf-8
        delen.push(velden([[4,0x04034b50]].concat(kop)),naam,b);
        var r=velden([[4,0x02014b50],[2,20]].concat(kop,[[2,0],[2,0],[2,0],[4,0],[4,plek]]));index.push(r,naam);lang+=r.byteLength+naam.length;
        plek+=30+naam.length+b.size;if(plek>4e9)throw new Error('Dit is te groot voor één bestand.')})})},Promise.resolve())
    .then(function(){return new Blob(delen.concat(index,[velden([[4,0x06054b50],[2,0],[2,0],[2,lijst.length],[2,lijst.length],[4,lang],[4,plek],[2,0]])]),{type:'application/zip'})});
  };
})();
if(typeof module!=='undefined')module.exports=zip;
