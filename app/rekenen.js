// Rekenregels. Controleer tarieven met de consulent voordat dit voor echte aangiften wordt gebruikt.
var R=(function(){
  var af=function(n){return n<0?Math.ceil(n-1e-9):Math.floor(n+1e-9)};
  function schijven(b,stap){ // 8, 18, 28 en 38 procent
    var t=0,p=[.08,.18,.28,.38];
    for(var i=0;i<4;i++){var o=i*stap,h=i<3?(i+1)*stap:Infinity;if(b>o)t+=(Math.min(b,h)-o)*p[i]}
    return t;
  }
  function loon(bruto,zonderAov){ // per maand, gewoon loon. AOV over het zuiver loon, tot 60 jaar (artikel 19 en 20 Wet AOV)
    var kosten=Math.min(bruto*.04,400),belastbaar=Math.max(bruto-kosten-9000,0);
    var lb=af(schijven(belastbaar,3500)),aov=zonderAov?0:af((bruto-kosten)*.04);
    return {kosten:kosten,belastbaar:belastbaar,lb:lb,aov:aov,netto:bruto-lb-aov};
  }
  // Vrij van belasting per jaar: vakantiegeld en bonus, elk tot een maandloon en hoogstens dit bedrag (artikel 10 lid 1 onder i en j, S.B. 2025 no. 129)
  var VRIJ=19500;
  function staffel(b,l){var t=0,o=0;l.forEach(function(x){if(b>o)t+=(Math.min(b,x[0])-o)*x[1];o=x[0]});return t}
  var overwerk=function(b){return staffel(b,[[2500,.05],[7500,.15],[Infinity,.25]])}; // artikel 17c, S.B. 2025 no. 129
  var ineens=function(b){return staffel(b,[[42000,.05],[84000,.15],[126000,.25],[Infinity,.35]])}; // artikel 17a
  // Pensioenpremie: 3% in 2015, daarna elk jaar een half procent erbij tot 28% (artikel 8 Wet Algemeen Pensioen)
  var pensioen=function(jaar){return Math.min(3+Math.max(+jaar-2015,0)*.5,28)/100};
  var PMIN=2250,PMAX=22500; // S.B. 2023 no. 118
  var rond=function(n){return Math.round((n+Number.EPSILON)*100)/100};
  /* Volledige loonstrook van een maand. Alle bedragen in SRD.
     x: basis, belast (toelagen en commissie), kinderen+kind, koers, kosten (onkosten met bewijs), natura, auto (cataloguswaarde), woning (ja/nee),
        overwerk, vakantie+vakantieVrij, bonus+bonusVrij, jubileum+jubileumVrij, ineens, apf (ja/nee), zorg (hele premie), zorgW (deel werknemer),
        ongeval (premie werkgever), inhouding (voorschot en dergelijke), buiten (woont niet in Suriname), vrij (60 jaar of ouder), jaar */
  function strook(x){
    var g=function(k){return +x[k]||0},pos=function(n){return Math.max(n,0)},kindVrij=Math.min(g('kind'),g('kinderen')*125,500),koersVrij=Math.min(g('koers'),800);
    var geld=g('basis')+g('belast')+g('kind')-kindVrij+g('koers')-koersVrij;
    var zorgG=pos(g('zorg')-g('zorgW')),zorgNatura=zorgG?Math.min(geld*.03,200/12):0;               // artikel 4 lid 3 uitvoeringsregels
    var natura=g('natura')+g('auto')*.02/12+(x.woning?geld*.075:0)+zorgNatura;                          // artikel 4 lid 1 en 4 uitvoeringsregels
    var grond=x.apf&&!x.vrij&&geld>0?Math.min(Math.max(geld,PMIN),PMAX):0,premie=rond(grond*pensioen(x.jaar)),penW=x.apf?rond(premie/2):g('penW'),penG=x.apf?rond(premie-penW):g('penG');
    var gewoon=pos(geld+natura-penW),vakB=pos(g('vakantie')-g('vakantieVrij')),bonB=pos(g('bonus')-g('bonusVrij')),jubB=pos(g('jubileum')-g('jubileumVrij')),bijz=vakB+bonB+jubB;
    var kosten=function(l){return pos(Math.min(l*.04,400)-g('kosten'))},tabel=function(l){return schijven(pos(l-kosten(l)-(x.buiten?0:9000)),3500)};
    var lbG=tabel(gewoon),lbB=bijz?12*(tabel(gewoon+bijz/12)-lbG):0,lbO=overwerk(g('overwerk')),lbI=ineens(g('ineens'));
    var fiscaal=gewoon+bijz+g('overwerk')+g('ineens'),lb=af(lbG+lbB+lbO+lbI),aov=x.vrij?0:af((fiscaal-kosten(fiscaal))*.04);
    var bruto=rond(g('basis')+g('belast')+g('kind')+g('koers')+g('kosten')+g('overwerk')+g('vakantie')+g('bonus')+g('jubileum')+g('ineens'));
    return {bruto:bruto,fiscaal:rond(fiscaal),natura:rond(natura),onbelast:rond(kindVrij+koersVrij+g('kosten')+g('vakantie')-vakB+g('bonus')-bonB+g('jubileum')-jubB),
      lb:lb,aov:aov,lbGewoon:lbG,lbOverwerk:lbO,lbBijzonder:lbB,lbIneens:lbI,kosten:rond(kosten(gewoon)),penW:penW,penG:penG,zorgW:g('zorgW'),zorgG:zorgG,ongeval:g('ongeval'),inhouding:g('inhouding'),
      netto:rond(bruto-lb-aov-penW-g('zorgW')-g('inhouding')),werkgever:rond(bruto+penG+zorgG+g('ongeval'))};
  }
  var bt=function(q){return q.tarief==='vrij'?0:q.ex*q.tarief/100};
  // Aftrek volgt het gebruik (artikel 14 en 15 Wet BTW): belast geheel, vrij en geen niets, gemengd naar verhouding van de omzet.
  function btw(bonnen,x){
    var tel=function(f){return bonnen.filter(function(q){return !q.prive&&(q.soort==='verkoop'||q.soort.indexOf('export')===0)&&f(q)}).reduce(function(s,q){return s+q.ex},0)};
    var bel=tel(function(q){return q.tarief!=='vrij'}),alle=tel(function(){return true}),deel=typeof x.verhouding==='number'?x.verhouding:alle?bel/alle:1;
    var aftrek=function(q){var g=q.gebruik||'belast';return bt(q)*(g==='belast'?1:g==='gemengd'?deel:0)};
    var o={},b={},som=function(f,v){return af(bonnen.filter(function(q){return !q.prive&&f(q)}).reduce(function(s,q){return s+v(q)},0))};
    var ex=function(q){return q.ex};
    [['1a','verkoop',10],['1b','verkoop',0],['1c','verkoop',5],['1d','verkoop',25],['1f','verkoop','vrij'],['2a','exportgoed',0],['2b','exportdienst',0],['3a','buitengoed',10],['3b','buitengoed',5],['3c','buitengoed',25],['3d','buitendienst',10]].forEach(function(r){
      var f=function(q){return q.soort===r[1]&&(q.tarief===r[2]||r[1].indexOf('export')===0)};
      o[r[0]]=som(f,ex);b[r[0]]=r[1].indexOf('export')===0?0:som(f,bt);
    });
    o['1e']=af(x.prive||0);b['1e']=af((x.prive||0)*.1);
    b['4a']=['1a','1b','1c','1d','1e','3a','3b','3c','3d'].reduce(function(s,k){return s+b[k]},0);
    b['4b']=som(function(q){return q.soort==='inkoop'},aftrek);
    b['4c']=som(function(q){return q.soort==='buitengoed'||q.soort==='buitendienst'},aftrek);
    b['4d']=som(function(q){return q.soort==='invoer'},aftrek);
    b['4f']=b['4b']+b['4c']+b['4d'];b['4g']=b['4a']-b['4f'];b['4h']=af(x.h||0);b['4i']=af(x.i||0);b['4j']=b['4g']+b['4h']+b['4i'];
    return {omzet:o,belasting:b,verhouding:deel};
  }
  // Welke regels achter elk vak van de BTW-aangifte zitten. 'buiten' zijn regels die niet of niet als aftrek meetellen, met de reden.
  function spec(bonnen,x){
    var deel=btw(bonnen,x).verhouding,v={},buiten=[],zet=function(k,r){(v[k]=v[k]||[]).push(r)};
    var UIT={'verkoop10':'1a','verkoop0':'1b','verkoop5':'1c','verkoop25':'1d','verkoopvrij':'1f','buitengoed10':'3a','buitengoed5':'3b','buitengoed25':'3c','buitendienst10':'3d'},IN={inkoop:'4b',buitengoed:'4c',buitendienst:'4c',invoer:'4d'};
    bonnen.forEach(function(q){
      var t=bt(q),k=q.soort==='exportgoed'?'2a':q.soort==='exportdienst'?'2b':UIT[q.soort+q.tarief],g=q.gebruik||'belast',f=g==='belast'?1:g==='gemengd'?deel:0;
      if(q.prive){buiten.push({q:q,btw:t,reden:'Privé'});return}
      if(k)zet(k,{q:q,ex:q.ex,btw:k[0]==='2'?0:t});
      if(!IN[q.soort]){if(!k)buiten.push({q:q,btw:t,reden:'Dit tarief past in geen vak'});return}
      if(t*f)zet(IN[q.soort],{q:q,ex:q.ex,btw:t*f,vol:t,deel:f});
      else buiten.push({q:q,btw:t,reden:!t?'Geen BTW op de bon':g==='vrij'?'Voor vrijgestelde verkoop':g==='geen'?'Uitgesloten, of geen goede factuur':'Alleen vrijgestelde verkoop deze maand'})});
    return {vak:v,buiten:buiten,verhouding:deel};
  }
  function ib(winst,verlies,vorm){
    var b=Math.max(winst-(verlies||0),0);
    if(vorm==='nv')return {belastbaar:b,belasting:af(b*.36)};
    b=Math.max(b-108000,0);return {belastbaar:b,belasting:af(schijven(b,42000))};
  }
  function kenmerk(fin,mc,jaar,mnd){return fin+mc+String(jaar).slice(-2).padStart(3,'0')+String(mnd).padStart(2,'0')}
  return {af:af,bt:bt,loon:loon,btw:btw,spec:spec,ib:ib,kenmerk:kenmerk,schijven:schijven,strook:strook,pensioen:pensioen,overwerk:overwerk,VRIJ:VRIJ,rond:rond};
})();
if(typeof module!=='undefined')module.exports=R;
