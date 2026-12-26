// Wat moet de ondernemer vandaag doen, wat stellen wij voor en hoeveel geld is echt van de zaak. Draait op de telefoon en op de server.
var DagRegels=function(H){
  var R=H.R,D=H.D,ZR=H.ZR,fout=H.fout,datum=H.datum,mnd=H.mnd,plusM=H.plusM,plusD=H.plusD,laatste=H.laatste,M=H.M,open=H.open,rond=R.rond;
  var naam=function(t){return String(t||'').trim().toLowerCase()},dagvan=function(d){return +d.slice(8)};
  // Wat er echt is betaald. Bij verlegde BTW betaalt u de verkoper geen BTW.
  var bruto=function(q){return rond(q.ex+(q.soort.indexOf('buiten')===0?0:R.bt(q)))};
  var isverkoop=function(q){return q.soort==='verkoop'||q.soort.indexOf('export')===0};

  // De maand die nu aandacht vraagt: de oudste die voorbij is en nog niet klaar
  function actief(S,nu){
    var h=mnd(nu),m=S.p?mnd(S.p.start):h;
    for(;m<h;m=plusM(m,1)){var x=M(S,m);if(x.fase!=='klaar'||x.bedragen.some(function(b){return b.b>0&&!x.betaald[b.mc]}))return m}
    return h;
  }
  var later=function(S,k,nu){return !!S.later[k]&&S.later[k]>=nu};

  // Voorstellen: de app kent het antwoord al bijna en de ondernemer hoeft alleen Ja te zeggen
  function voorstellen(S,nu){
    var l=[],m=mnd(nu),v=plusM(m,-1),w=plusM(m,-2),af=function(k){return later(S,k,nu)};
    var boek=function(x){return S.boek.filter(function(q){return q.m===x&&!q.prive&&!isverkoop(q)})};
    var had=function(x,wie){return boek(x).some(function(q){return naam(q.wie)===naam(wie)})||S.stukken.some(function(s){return s.soort==='bon'&&!s.af&&s.m===x&&naam(s.g.wie)===naam(wie)})};
    // 1. Vaste kosten van vorige maand (zolang die open is) en van deze maand
    [v,m].forEach(function(x){
      if(!S.p||x<mnd(S.p.start)||!open(S,x))return;
      ZR.vastOpen(S,x).forEach(function(c){
        var o=S.boek.filter(function(q){return q.vk===c.id&&q.m<x}).sort(function(a,b){return a.d<b.d?1:-1})[0],k='vast-'+c.id+'-'+x;
        if(af(k)||had(x,c.wie)||(x===m&&o&&dagvan(nu)<Math.min(dagvan(o.d),dagvan(laatste(m)))))return;
        l.push({k:k,s:'vast',m:x,d:x===m?nu:laatste(x),vk:c.id,wie:c.wie,cat:c.cat,b:o?bruto(o):c.bedrag,tarief:c.tarief,factuur:c.factuur,eerder:!!o})})});
    // 2. Iets wat de laatste twee maanden elke maand één keer kwam. Inkoop wisselt te veel om te raden.
    if(!S.stukken.some(function(s){return s.soort==='bon'&&!s.af&&s.m===m}))boek(v).forEach(function(q){
      var zelfde=function(y){return naam(y.wie)===naam(q.wie)},k='weer-'+q.id;
      if(q.vk||['inkoop','investering',undefined].indexOf(q.cat)>=0||q.soort!=='inkoop'||S.vaste.some(function(c){return naam(c.wie)===naam(q.wie)&&(!c.tot||c.tot>=v)})||af(k)||had(m,q.wie)||boek(v).filter(zelfde).length!==1||boek(w).filter(zelfde).length!==1||dagvan(nu)<dagvan(q.d))return;
      // Zelf ingevuld: wij kunnen het bedrag overnemen. Kwam er een bon, dan is die weer nodig.
      l.push({k:k,s:q.door==='o'?'weer':'bon',m:m,d:nu,wie:q.wie,cat:q.cat,b:bruto(q),tarief:q.tarief,factuur:q.gebruik!=='geen'})});
    // 3. Een klant die elke maand dezelfde factuur krijgt
    var fact=function(x){return S.fact.filter(function(f){return mnd(f.d)===x&&!f.voor&&!f.credit&&f.klantId})};
    fact(v).forEach(function(f){
      var hier=function(y){return y.klantId===f.klantId},k='fact-'+f.id;
      if(af(k)||dagvan(nu)<dagvan(f.d)||fact(m).some(hier)||fact(v).filter(hier).length!==1)return;
      var o=fact(w).filter(hier);if(o.length===1&&Math.abs(ZR.totaal(o[0]).som-ZR.totaal(f).som)<.01)l.push({k:k,s:'factuur',m:m,id:f.id,wie:f.klant,b:ZR.totaal(f).som,valuta:f.valuta||'srd'})});
    // 4. Drie keer achter elkaar dicht op dezelfde weekdag
    if(S.p)for(var i=1;i<=7;i++){var a=plusD(nu,-i),n=new Date(a+'T00:00:00Z').getUTCDay();if((S.p.dicht||[]).indexOf(n)<0&&!af('dicht-'+n)&&[0,7,14].every(function(z){var y=S.dagen[plusD(a,-z)];return y&&y.dicht}))l.push({k:'dicht-'+n,s:'dicht',dag:n,d:a})}
    return l;
  }

  // Alle taken, de belangrijkste eerst. Het scherm toont er hoogstens drie.
  function vandaag(S,nu){
    if(!S.p)return [];
    var l=[],h=mnd(nu),m=actief(S,nu),x=M(S,m),dicht=H.slot(S,nu);
    S.taken.filter(function(t){return !t.betaald&&t.d<=plusD(nu,31)}).sort(function(a,b){return a.d<b.d?-1:1}).slice(0,1).forEach(function(t){l.push({s:'betaal',n:t.n,b:t.b,d:t.d,laat:t.d<nu})});
    if(m<h&&(['open','akkoord','klaar'].indexOf(x.fase)>=0||x.fase==='indienen'&&x.zelf)){
      var p=(x.fase==='klaar'||x.fase==='indienen'?H.teDoen(x):H.posten(S,m)).map(function(b){return b.d}).sort()[0];
      l.push({s:'maand',m:m,fase:x.fase,d:p||'',laat:!!p&&p<nu})}
    l.sort(function(a,b){return (b.laat?1:0)-(a.laat?1:0)});
    if(dicht)return l.filter(function(t){return t.s==='betaal'||t.fase!=='open'}); // na de proeftijd kan invullen niet
    var weekdag=new Date(nu+'T00:00:00Z').getUTCDay();
    if(!S.dagen[nu]&&nu>=S.p.start&&(S.p.dicht||[]).indexOf(weekdag)<0)l.push({s:'dag',d:nu});
    var j=H.jaar(S,nu.slice(0,4),h).belast;
    if(!H.metBtw(S)&&S.p.btw!=='weet'&&j>=H.GRENS*.7&&!later(S,'grens',nu))l.push({s:'grens',b:j,laat:j>H.GRENS});
    var vs=voorstellen(S,nu),vast=vs.filter(function(t){return t.s==='vast'});l=l.concat(vast);
    var g=H.gemist(S,h,plusD(nu,-1));if(g.length)l.push({s:'gemist',n:g.length,d:g[0]});
    S.fact.filter(function(f){return ZR.status(f,nu)==='telaat'&&!(f.her||[]).some(function(d){return d>plusD(nu,-7)})&&!later(S,'telaat-'+f.id,nu)}).sort(function(a,b){return ZR.vervalt(a)<ZR.vervalt(b)?-1:1}).slice(0,1).forEach(function(f){l.push({s:'telaat',k:'telaat-'+f.id,id:f.id,wie:f.klant,b:ZR.totaal(f).open,valuta:f.valuta||'srd',d:ZR.vervalt(f)})});
    return l.concat(vs.filter(function(t){return t.s!=='vast'}));
  }

  // Groen: niets te regelen voor de belasting. Oranje: u moet iets doen. Rood: een uiterste datum is voorbij.
  function stoplicht(S,nu){
    var l=vandaag(S,nu),v=function(s){return l.find(function(t){return t.s===s})},laat=l.find(function(t){return t.laat}),m=actief(S,nu),f=M(S,m).fase,g=v('gemist');
    if(laat)return {kleur:'rood',w:laat};
    if(m<mnd(nu)&&(f==='controle'||f==='indienen'&&!M(S,m).zelf)){var p=H.posten(S,m).map(function(b){return b.d}).sort()[0];return {kleur:p&&p<nu||v('betaal')?'oranje':'groen',w:v('betaal')||{s:'wij',m:m,laat:!!p&&p<nu}}}
    var w=v('betaal')||v('maand')||v('grens')||(g&&g.n>=3?g:null);
    return w?{kleur:'oranje',w:w}:{kleur:'groen',w:null};
  }

  // Hoeveel van het geld is echt van de zaak? Een schatting over de afgelopen 30 dagen: zo telt elke maandlast precies één keer.
  function echt(S,nu){
    if(!S.p)return {genoeg:false};
    var van=plusD(nu,-29);if(S.p.start>van)van=S.p.start;
    var dagen=Math.round((new Date(nu)-new Date(van))/864e5)+1,deel=Math.min(dagen/30,1),binnen=function(d){return d>=van&&d<=nu},r={van:van,dagen:dagen,ontvangen:0,kosten:0,vast:0,loon:0,btw:0,loonbel:0,winstbel:0,verkoopdagen:0};
    // Wie nog niet weet of er BTW betaald moet worden, legt die voor de zekerheid apart
    var B=S.p.btw==='weet'?Object.assign({},S,{p:Object.assign({},S.p,{btw:'ja',btwVan:''})}):S;
    Object.keys(S.dagen).forEach(function(d){var x=S.dagen[d];if(!binnen(d)||x.dicht)return;r.verkoopdagen++;r.ontvangen+=x.met+x.zonder+x.usd*H.koers(S,d,'usd')+x.eur*H.koers(S,d,'eur')});
    S.fact.forEach(function(f){
      if(f.voor||f.credit)return;var k=f.koers||1,b=(f.bet||[]),som=b.reduce(function(s,y){return s+y.b},0);
      b.forEach(function(y){if(binnen(y.d))r.ontvangen+=y.b*k});if(f.betaald&&binnen(f.betaald))r.ontvangen+=Math.max(ZR.totaal(f).som-som,0)*k});
    var l=[];for(var m=mnd(van);m<=mnd(nu);m=plusM(m,1))l=l.concat(H.boekingen(B,m));l=l.filter(function(q){return binnen(q.d)&&!q.prive});
    // Vaste kosten tellen één keer, met het laatste bedrag
    S.vaste.forEach(function(c){if(c.tot&&c.tot<mnd(nu)||c.van>mnd(nu))return;var o=S.boek.filter(function(q){return q.vk===c.id}).sort(function(a,b){return a.d<b.d?1:-1});r.vast+=(o[0]?bruto(o[0]):c.bedrag)*deel;l=l.filter(function(q){return q.vk!==c.id||q===o[0]})});
    l.forEach(function(q){if(isverkoop(q)){if(q.soort!=='verkoop')r.ontvangen+=q.ex}else if(!q.vk||!S.vaste.some(function(c){return c.id===q.vk&&!(c.tot&&c.tot<mnd(nu))}))r.kosten+=bruto(q)});
    r.btw=Math.max(R.btw(l,{verhouding:S.verhouding}).belasting['4j'],0);
    // Lonen van de laatste hele maand, of van deze maand als er nog geen hele maand is
    var vm=plusM(mnd(nu),-1),lm=vm>=mnd(S.p.start)&&H.team(S,vm).length?vm:mnd(nu),t=H.lonen(S,lm);
    if(H.team(S,mnd(nu)).length||lm===vm){r.loonbel=(t.lb+t.aov)*deel;r.loon=(t.werkgever-t.lb-t.aov)*deel}
    // Belasting op de winst: van dit jaar, en in januari nog die van vorig jaar
    var j=H.jaar(S,nu.slice(0,4),vm);if(!j.maanden)j=H.jaar(S,String(nu.slice(0,4)-1),vm);
    r.winst=!!j.maanden;r.winstbel=j.maanden?(j.ib+j.aov)/12*deel:0;
    ['ontvangen','kosten','vast','loon','btw','loonbel','winstbel'].forEach(function(k){r[k]=Math.round(r[k])});
    r.belasting=r.btw+r.loonbel+r.winstbel;r.over=r.ontvangen-r.kosten-r.vast-r.loon-r.belasting;r.uit=r.kosten+r.vast+r.loon;
    r.bonnen=H.wacht(S).length;r.genoeg=r.verkoopdagen>=5||r.ontvangen>0&&dagen>=7;return r;
  }

  // Later vragen, of deze keer niet
  D.later=['o',function(S,p,e){
    var k=String(p.k),t=datum(p.tot),nu=e.d.slice(0,10);if(!/^(vast|weer|fact|telaat|dicht|grens)(-[A-Za-z0-9-]{1,90})?$/.test(k))fout('Dit voorstel bestaat niet.');
    if(t<nu||t>plusD(nu,370))fout('Deze datum klopt niet.');Object.keys(S.later).forEach(function(x){if(S.later[x]<nu)delete S.later[x]});S.later[k]=t}];
  return {actief:actief,voorstellen:voorstellen,vandaag:vandaag,stoplicht:stoplicht,echtvanu:echt,bruto:bruto};
};
if(typeof module!=='undefined')module.exports=DagRegels;
