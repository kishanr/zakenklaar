// Klanten, producten, offertes, facturen, kosten en de gegevens voor de inkomstenbelasting. Draait op de telefoon en op de server.
var ZaakRegels=function(H){
  var R=H.R,D=H.D,fout=H.fout,tekst=H.tekst,geld=H.geld,datum=H.datum,maand=H.maand,een=H.een,zoek=H.zoek,mnd=H.mnd,moetOpen=H.moetOpen,rond=R.rond;
  var CAT={inkoop:'Spullen om te verkopen',huur:'Huur',energie:'Stroom, water en internet',vervoer:'Auto en vervoer',kantoor:'Kantoor en telefoon',reclame:'Reclame',onderhoud:'Onderhoud en reparatie',verzekering:'Verzekering',advies:'Boekhouder of advies',bank:'Bank en rente',investering:'Iets duurs dat jaren meegaat',overig:'Iets anders'};
  var EENHEID=['stuk','uur','dag','maand','kg','liter','meter','m²','doos','keer'];
  var VAL={srd:'SRD',usd:'US$',eur:'€'};
  // 0% is iets anders dan vrijgesteld: bij 0% mag de BTW op inkopen worden afgetrokken, bij vrijgesteld niet (artikel 4, 5 en 14 Wet BTW).
  // nul: waarom 0%. 'bin' is verkoop in Suriname (bijlage 1), 'goed' en 'dienst' gaan naar het buitenland.
  function nul(x,p){if(x.tarief!==0||!p.nul)return x;var n=een(p.nul,['uit','goed','dienst','bin']);x.nul=n==='bin'?n:['uur','dag','maand','keer'].indexOf(x.eenheid)>=0?'dienst':'goed';return x}
  var tarief=function(v){return v==='vrij'?'vrij':een(+v,[0,5,10,25])};
  var fin=function(v){v=tekst(v,20,true).replace(/\s/g,'');if(v&&!/^\d{10}$/.test(v))fout('Een FIN heeft 10 cijfers.');return v};

  function klant(S,p,id){
    var k={id:id,naam:tekst(p.naam,100),adres:tekst(p.adres,160),fin:fin(p.fin),email:tekst(p.email,120,true),tel:tekst(p.tel,30,true),contact:tekst(p.contact,80,true),termijn:Math.min(geld(p.termijn),365),notitie:tekst(p.notitie,300,true)};
    if(k.email&&!/^[^\s@]+@[^\s@]+$/.test(k.email))fout('Dit e-mailadres klopt niet.');
    var i=S.klanten.findIndex(function(x){return x.id===id});if(i<0)S.klanten.push(k);else S.klanten[i]=k;return k;
  }
  // Vult de ondernemer de prijs met BTW in, dan bewaren wij die en rekenen wij de prijs zonder BTW uit
  function metprijs(x,incl){if(incl&&x.tarief!=='vrij'&&x.tarief){x.incl=x.prijs;x.prijs=x.prijs/(1+x.tarief/100)}return x}
  function product(S,p,id){
    var oud=S.producten.find(function(x){return x.id===id}),x={id:id,naam:tekst(p.naam,120),soort:een(p.soort||'product',['product','dienst']),code:tekst(p.code,40,true),eenheid:een(p.eenheid||'stuk',EENHEID),prijs:geld(p.prijs),inkoop:geld(p.inkoop),tarief:tarief(p.tarief),
      volg:p.soort==='product'&&!!p.volg,voorraad:oud?oud.voorraad:geld(p.voorraad),min:geld(p.min)};
    nul(x,p);metprijs(x,p.incl);if(oud)S.producten[S.producten.indexOf(oud)]=x;else S.producten.push(x);return x;
  }
  function regels(S,l,m){
    if(!Array.isArray(l)||!l.length||l.length>40)fout('Voeg een regel toe.');
    return l.map(function(r){
      var x={wat:tekst(r.wat,120),aantal:geld(r.aantal),prijs:geld(r.prijs),tarief:!H.metBtw(S,m)?'vrij':tarief(r.tarief)},k=geld(r.korting);
      if(!x.aantal)fout('Vul bij elke regel een aantal in.');if(k){if(k>100)fout('Een korting is hoogstens 100%.');x.korting=k}
      if(r.eenheid)x.eenheid=een(r.eenheid,EENHEID);if(r.product&&S.producten.some(function(y){return y.id===r.product}))x.product=r.product;nul(x,r);return metprijs(x,r.incl)})}
  var regel=function(r){return r.aantal*r.prijs*(1-(r.korting||0)/100)};
  function totaal(f){
    var t={ex:0,btw:{},som:0,korting:0};f.regels.forEach(function(r){var n=regel(r);t.ex+=n;t.korting+=r.aantal*r.prijs-n;if(r.tarief!=='vrij')t.btw[r.tarief]=(t.btw[r.tarief]||0)+n*r.tarief/100});
    t.ex=rond(t.ex);t.som=t.ex;Object.keys(t.btw).forEach(function(k){t.btw[k]=rond(t.btw[k]);t.som=rond(t.som+t.btw[k])});
    if(f.regels.some(function(r){return r.incl})&&f.regels.every(function(r){return r.incl||!(+r.tarief)})){t.som=rond(f.regels.reduce(function(s,r){return s+regel(r)*(1+(+r.tarief||0)/100)},0));t.ex=rond(t.som-Object.keys(t.btw).reduce(function(s,k){return s+t.btw[k]},0))}
    t.betaald=f.betaald?t.som:rond((f.bet||[]).reduce(function(s,b){return s+b.b},0));t.open=f.credit||f.voor?0:Math.max(rond(t.som-t.betaald),0);return t;
  }
  var vervalt=function(f){return f.vervalt||H.plusD(f.d,14)};
  function status(f,nu){if(f.voor)return 'credit';if(f.credit)return 'ingetrokken';var t=totaal(f);if(!t.open)return 'betaald';return vervalt(f)<nu?'telaat':t.betaald?'deels':'open'}
  var nummer=function(l,j,v){return v+j+'-'+String(l.filter(function(f){return f.nr.slice(0,v.length+4)===v+j}).length+1).padStart(4,'0')};
  function kop(S,p,d){ // gedeeld door offertes en facturen
    var val=een(p.valuta||'srd',Object.keys(VAL)),k=val==='srd'?1:+p.koers||H.koers(S,d,val);if(!(k>0&&k<1e6))fout('Vul de wisselkoers in.');
    var r={klant:tekst(p.klant,100),adres:tekst(p.adres,160),fin:tekst(p.fin,20,true),regels:regels(S,p.regels,mnd(d))};
    if(val!=='srd'){r.valuta=val;r.koers=k}if(p.notitie)r.notitie=tekst(p.notitie,500,true);
    if(p.klantId&&S.klanten.some(function(x){return x.id===p.klantId}))r.klantId=p.klantId;return r;
  }
  function onthoud(S,p,r,e){ // bewaart een nieuwe klant en nieuwe producten voor de volgende keer
    if(p.bewaarKlant&&!r.klantId){var al=S.klanten.find(function(x){return x.naam.toLowerCase()===r.klant.toLowerCase()});r.klantId=al?al.id:klant(S,{naam:r.klant,adres:r.adres,fin:/^\d{10}$/.test(r.fin)?r.fin:'',email:p.email,tel:p.tel},e.id+'-k').id}
    p.regels.forEach(function(x,i){if(!x.bewaar||r.regels[i].product)return;var y=r.regels[i],al=S.producten.find(function(z){return z.naam.toLowerCase()===y.wat.toLowerCase()});y.product=al?al.id:product(S,{naam:y.wat,soort:x.soort,eenheid:y.eenheid,prijs:y.incl||y.prijs,incl:!!y.incl,tarief:y.tarief},(e.id+'-p'+i)).id});
  }
  var voorraad=function(S,l,k){l.forEach(function(r){var x=r.product&&S.producten.find(function(y){return y.id===r.product});if(x&&x.volg)x.voorraad=rond(x.voorraad-r.aantal*k)})};

  // Afschrijving in gelijke delen per maand
  function middelen(S){return S.middelen.concat(S.boek.filter(function(q){return q.cat==='investering'&&!q.prive}).map(function(q){return {id:q.id,n:q.wie,d:q.d,b:q.ex+(q.gebruik==='vrij'||q.gebruik==='geen'?R.bt(q):0),jaren:q.jaren||5,rest:0,boek:true}}))}
  function afschrijving(S,j,tot){return rond(middelen(S).reduce(function(s,x){for(var i=1;i<=12;i++){var m=j+'-'+String(i).padStart(2,'0'),k=(+j-x.d.slice(0,4))*12+i-x.d.slice(5,7);if(m<=tot&&k>=0&&k<x.jaren*12)s+=(x.b-x.rest)/(x.jaren*12)}return s},0))}
  var ibgeg=function(S,j){return Object.assign({verlies:0,voorraadB:0,voorraadE:0,overig:0,nietaftrek:0,aftrek:0},S.ib[j])};
  function vastOpen(S,m){return S.vaste.filter(function(v){return v.van<=m&&(!v.tot||v.tot>=m)&&!S.boek.some(function(q){return q.vk===v.id&&q.m===m})})}

  Object.assign(D,{
    klant:['o',function(S,p,e){if(p.id)zoek(S.klanten,p.id);klant(S,p,p.id||e.id)}],
    klantweg:['o',function(S,p){var k=zoek(S.klanten,p.id);S.klanten=S.klanten.filter(function(x){return x!==k})}],
    product:['o',function(S,p,e){if(p.id)zoek(S.producten,p.id);product(S,p,p.id||e.id)}],
    productweg:['o',function(S,p){var k=zoek(S.producten,p.id);S.producten=S.producten.filter(function(x){return x!==k})}],
    voorraad:['o',function(S,p){var x=zoek(S.producten,p.id);if(!x.volg)fout('Voor dit product houdt u geen voorraad bij.');x.voorraad=geld(p.n)}],
    factuurinst:['o',function(S,p){S.inst={bank:tekst(p.bank,80,true),rek:tekst(p.rek,60,true),email:tekst(p.email,120,true),tel:tekst(p.tel,30,true),termijn:Math.min(geld(p.termijn),365)||14,voet:tekst(p.voet,300,true),logo:S.inst.logo||''}}],
    logo:['o',function(S,p){S.inst.logo=p.id?H.sleutel(p.id):''}],
    offerte:['o',function(S,p,e){var d=e.d.slice(0,10),r=kop(S,p,d);onthoud(S,p,r,e);S.offertes.push(Object.assign(r,{id:e.id,nr:nummer(S.offertes,d.slice(0,4),'O'),d:d,geldig:p.geldig?datum(p.geldig):H.plusD(d,30),st:'open'}))}],
    offertestatus:['o',function(S,p){var o=zoek(S.offertes,p.id);if(o.factuur)fout('Van deze offerte is al een factuur gemaakt.');o.st=een(p.st,['open','ja','nee'])}],
    factuur:['o',function(S,p,e){
      var d=datum(p.datum);moetOpen(S,mnd(d));if(!S.p||!S.p.adres||!S.p.fin||!S.p.kkf)fout('Vul eerst uw adres, FIN en KKF-nummer in bij Mijn bedrijf.');
      var r=kop(S,p,d),o=p.offerte?zoek(S.offertes,p.offerte):null;if(o&&o.factuur)fout('Van deze offerte is al een factuur gemaakt.');onthoud(S,p,r,e);
      var f=Object.assign(r,{id:e.id,nr:nummer(S.fact,d.slice(0,4),''),d:d,lever:datum(p.lever||d)});if(p.vervalt){f.vervalt=datum(p.vervalt);if(f.vervalt<d)fout('De uiterste betaaldatum ligt vóór de factuurdatum.')}
      S.fact.push(f);voorraad(S,f.regels,1);if(o){o.st='ja';o.factuur=f.nr}}],
    factcredit:['o',function(S,p,e){ // een factuur mag niet verdwijnen, dus maken wij een creditfactuur
      var f=zoek(S.fact,p.id),d=datum(p.datum);moetOpen(S,mnd(d));if(f.credit||f.voor)fout('Deze factuur is al ingetrokken.');
      f.credit=nummer(S.fact,d.slice(0,4),'');var c=Object.assign({},f,{id:e.id,nr:f.credit,voor:f.nr,d:d,regels:f.regels.map(function(r){return Object.assign({},r,{aantal:-r.aantal})})});delete c.credit;delete c.bet;delete c.betaald;delete c.vervalt;S.fact.push(c);voorraad(S,c.regels,1)}],
    factbetaald:['o',function(S,p,e){var f=zoek(S.fact,p.id);if(f.credit||f.voor)fout('Deze factuur is ingetrokken.');f.betaald=e.d.slice(0,10)}],
    factbetaling:['o',function(S,p,e){var f=zoek(S.fact,p.id),b=geld(p.b),t=totaal(f);if(f.credit||f.voor)fout('Deze factuur is ingetrokken.');if(!b)fout('Vul een bedrag in.');if(b>t.open+.005)fout('Dit is meer dan er nog open staat.');(f.bet=f.bet||[]).push({id:e.id,b:b,d:datum(p.datum),w:een(p.w||'bank',['bank','kas','pin'])});if(totaal(f).open<.005)f.betaald=datum(p.datum)}],
    herinnerd:['o',function(S,p,e){var f=zoek(S.fact,p.id);(f.her=f.her||[]).push(e.d.slice(0,10))}],
    uitgave:['o',function(S,p,e){
      var d=datum(p.datum),m=mnd(d),c=een(p.cat,Object.keys(CAT)),t=tarief(p.tarief),b=geld(p.bedrag),v=p.vk?zoek(S.vaste,p.vk):null;moetOpen(S,m);if(!b)fout('Vul een bedrag in.');if(d>e.d.slice(0,10))fout('Deze datum moet nog komen.');
      // Zonder factuur, en bij personenauto's, geen aftrek van BTW (artikel 14 Wet BTW)
      var q={id:e.id,stuk:'',door:'o',d:d,m:m,laat:false,wie:tekst(p.wie,60),fin:'',soort:'inkoop',tarief:t,ex:t==='vrij'?b:b/(1+t/100),gebruik:!p.factuur||c==='vervoer'||!H.metBtw(S,m)?'geen':H.WERK[S.p.werk].gemengd?'gemengd':'belast',vraag:false,cat:c};
      if(c==='investering')q.jaren=Math.max(1,Math.min(Math.floor(geld(p.jaren))||5,50));if(v)q.vk=v.id;S.boek.push(q)}],
    uitgaveweg:['o',function(S,p){var q=zoek(S.boek,p.id);if(q.door!=='o')fout('Deze bon is door ons verwerkt. Vraag het de consulent.');moetOpen(S,q.m);S.boek=S.boek.filter(function(y){return y!==q})}],
    vastekost:['o',function(S,p,e){var b=geld(p.bedrag);if(!b)fout('Vul een bedrag in.');S.vaste.push({id:e.id,wie:tekst(p.wie,60),cat:een(p.cat,Object.keys(CAT)),tarief:tarief(p.tarief),bedrag:b,factuur:!!p.factuur,van:maand(p.van)})}],
    vastekostweg:['o',function(S,p){zoek(S.vaste,p.id).tot=H.plusM(maand(p.m),-1)}],
    ib:['oc',function(S,p){var j=String(p.j);if(!/^20\d\d$/.test(j))fout('Dit jaar klopt niet.');var r={};['verlies','voorraadB','voorraadE','overig','nietaftrek','aftrek'].forEach(function(k){r[k]=geld(p[k])});S.ib[j]=r}],
    middel:['o',function(S,p,e){var b=geld(p.b),r=geld(p.rest),j=Math.floor(geld(p.jaren));if(!b||r>=b)fout('Vul het bedrag in. De restwaarde moet lager zijn.');if(!(j>=1&&j<=50))fout('Vul 1 tot 50 jaar in.');S.middelen.push({id:e.id,n:tekst(p.n,80),d:datum(p.d),b:b,jaren:j,rest:r})}],
    middelweg:['o',function(S,p){var x=zoek(S.middelen,p.id);S.middelen=S.middelen.filter(function(y){return y!==x})}],
    ibbetaald:['o',function(S,p,e){var j=String(p.j),b=geld(p.b);if(!/^20\d\d$/.test(j))fout('Dit jaar klopt niet.');if(!b)fout('Vul een bedrag in.');(S.ibbet[j]=S.ibbet[j]||{})[een(+p.k,[1,2,3,4])]={b:b,d:e.d.slice(0,10)}}]
  });
  return {CAT:CAT,EENHEID:EENHEID,VAL:VAL,regel:regel,totaal:totaal,status:status,vervalt:vervalt,middelen:middelen,afschrijving:afschrijving,ibgeg:ibgeg,vastOpen:vastOpen};
};
if(typeof module!=='undefined')module.exports=ZaakRegels;
