// Alle spelregels van Zakenklaar. Dit bestand draait op de telefoon en op de server.
// Elke handeling is een gebeurtenis {id, t, r, d, p}. De stand is de optelsom van alle gebeurtenissen.
// Laat de consulent tarieven en regels bevestigen voordat dit voor echte aangiften wordt gebruikt.
var Z=(function(){
  var R=typeof module!=='undefined'?require('./rekenen.js'):window.R;
  var HOOG=100000,GRENS=1000000,MINUUR=61.25; // minimumuurloon: S.B. 2026 no. 63
  // Namen van de modules, en de prijzen zolang het team niets heeft ingevuld bij Beheer. Houd ze gelijk aan site/config.js.
  var MOD={basis:{n:'Administratie'},btw:{n:'BTW'},loon:{n:'Loonbelasting'},ib:{n:'Inkomstenbelasting'},cons:{n:'Vaste consulent'},indien:{n:'Zakenklaar dient in'},archief:{n:'Archief na stoppen'}};
  var TARIEF={van:'2026-01',basis:750,btw:650,loon:950,tot:5,extra:100,ib:650,cons:3250,indien:350,vraag:350,registratie:3400,jaar:0,proef:1,toonProef:false,archief:null}; // archief: per jaar, na stoppen; null is nog niet ingesteld en kost niets
  var OUD={basis:['btw'],plus:['btw','loon','ib'],compleet:['btw','loon','ib','cons']}; // de vroegere pakketten
  var WERK={ // soort bedrijf: tarief op de dagverkoop en of er ook vrijgestelde goederen bij zitten
    winkel:{n:'Winkel of supermarkt',tarief:10,gemengd:true},
    eten:{n:'Eten en drinken',tarief:10},
    dienst:{n:'Dienst of ambacht',tarief:10},
    goederen:{n:'Goederenvervoer',tarief:5},
    personen:{n:'Taxi of bus',tarief:'vrij'},
    anders:{n:'Iets anders',tarief:10,gemengd:true,vraag:true}};
  // Rekeningen van de Ontvanger der Directe Belastingen, in SRD. Bron: belastingdienst.sr/rekeningnummers, bericht van juli 2026.
  // Alleen wijzigen na controle op die pagina. Een test vergelijkt deze lijst met site/aangifte.html.
  var ONTVANGER={naam:'Ontvanger der Directe Belastingen',bron:'https://belastingdienst.sr/rekeningnummers/',nagekeken:'2026-12-26'};
  var BANK={dsb:{n:'DSB',r:'00.81.523'},hakrin:{n:'Hakrinbank',r:'20.533.40.71'},republic:{n:'Republic Bank',r:'0127.90.8127'},fina:{n:'Finabank',r:'1000.13.55.22'},spsb:{n:'SPSB (Postspaarbank)',r:'263.263.910'},godo:{n:'GODO',r:'200.196.3998'},vcb:{n:'VCB (Volkscredietbank)',r:'1225.1.7129'},scb:{n:'Southern Commercial Bank',r:'500.014.914'},trust:{n:'Trustbank Amanah',r:'0.30000.3998.00',contant:'3.968.210.402.3998.0'},suri:{n:'Surichange',r:'300.10.62'},cbvs:{n:'Centrale Bank van Suriname',r:'031.3100.001.003.968'}};
  var nieuw=function(){return {p:null,dagen:{},stukken:[],boek:[],mnd:{},vragen:[],fact:[],team:[],koers:[],achter:null,extra:[],taken:[],mod:{btw:true,loon:false,ib:false,cons:false},verhouding:null,klanten:[],producten:[],offertes:[],vaste:[],middelen:[],mut:[],verlof:[],lening:[],loonklaar:{},afd:{},ib:{},ibbet:{},inst:{termijn:14},abo:{start:'',tot:'',ja:false,per:'maand',k:0,van:'',actie:null},later:{},zelf:false,bank:''}};

  // Datums zijn altijd tekst: jjjj-mm-dd. Zo ontstaan er geen fouten door tijdzones.
  var pad=function(n){return String(n).padStart(2,'0')};
  var mnd=function(d){return d.slice(0,7)};
  var plusM=function(m,n){var j=+m.slice(0,4),k=+m.slice(5,7)-1+n;j+=Math.floor(k/12);k=((k%12)+12)%12;return j+'-'+pad(k+1)};
  var laatste=function(m){return m+'-'+pad(new Date(Date.UTC(+m.slice(0,4),+m.slice(5,7),0)).getUTCDate())};
  var plusD=function(d,n){var x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
  // Valt een uiterste datum in het weekend, dan tonen wij de laatste werkdag ervoor. Feestdagen zitten hier niet in.
  var werkdag=function(d){var w=new Date(d+'T00:00:00Z').getUTCDay();return w===6?plusD(d,-1):w===0?plusD(d,-2):d};
  // Loonbelasting: de 10e volgens de Belastingdienst of de zevende werkdag volgens artikel 20. Wij nemen de vroegste.
  var loondag=function(m){var d=m+'-01',n=0;for(;;d=plusD(d,1)){var w=new Date(d+'T00:00:00Z').getUTCDay();if(w&&w<6&&++n===7)break}var t=werkdag(m+'-10');return d<t?d:t};
  var echt=function(d){return typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&!isNaN(new Date(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d};

  // Controle van invoer
  var fout=function(t){throw new Error(t)};
  var tekst=function(v,max,leeg){v=String(v===undefined||v===null?'':v).trim();if(!v&&!leeg)fout('Er ontbreekt tekst.');if(v.length>max)fout('De tekst is te lang.');return v};
  var geld=function(v){v=v===''||v===undefined||v===null?0:+v;if(!isFinite(v)||v<0||v>1e10)fout('Dit bedrag klopt niet.');return Math.round(v*100)/100};
  var datum=function(v){if(!echt(v))fout('Deze datum klopt niet.');return v};
  var maand=function(v){if(!echt(v+'-01'))fout('Deze maand klopt niet.');return v};
  var een=function(v,l){if(l.indexOf(v)<0)fout('Deze keuze bestaat niet.');return v};
  var sleutel=function(v){v=String(v);if(!/^[A-Za-z0-9-]{1,60}$/.test(v))fout('Ongeldig nummer.');return v};
  var zoek=function(l,id){return l.find(function(x){return x.id===id})||fout('Dit onderdeel bestaat niet meer.')};

  var M=function(S,m){return S.mnd[m]||{fase:'open',antw:{},prive:0,melding:'',laat:0,betaald:{}}};
  // Een maand heeft hoogstens twee aangiften: BTW, en loonbelasting met AOV
  var deelvan=function(mc){return mc==='111'?'btw':'loon'};
  var delen=function(x){return ['loon','btw'].filter(function(k){return (x.bedragen||[]).some(function(b){return deelvan(b.mc)===k})})};
  // Bedragen waar de ondernemer in deze maand nog iets voor moet doen
  var teDoen=function(x){return (x.bedragen||[]).filter(function(b){return x.zelf&&x.fase==='indienen'&&!x.deel[deelvan(b.mc)]||b.b>0&&!x.betaald[b.mc]})};
  var MM=function(S,m){maand(m);return S.mnd[m]||(S.mnd[m]=M(S,m))};
  var open=function(S,m){return M(S,m).fase==='open'};
  var moetOpen=function(S,m){if(!open(S,m))fout('Deze maand is al doorgestuurd. Meld een wijziging via Hulp.')};
  var metBtw=function(S,m){return !!S.p&&S.p.btw==='ja'&&(!m||!S.p.btwVan||m>=S.p.btwVan)};
  var metLoon=function(S,m){return team(S,m).length>0};
  var team=function(S,m){return LR.team(S,m)};
  var koers=function(S,d,v){var k=S.koers.filter(function(x){return x.d<=d&&x[v]>0}).sort(function(a,b){return a.d<b.d?1:-1})[0];return k?k[v]:0};

  // Boekingen van een maand: dagverkoop, eigen facturen en verwerkte bonnen
  function boekingen(S,m){
    var l=[],w=S.p?WERK[S.p.werk]:WERK.dienst,b=metBtw(S,m);
    Object.keys(S.dagen).sort().forEach(function(d){
      if(mnd(d)!==m)return;var x=S.dagen[d];if(x.dicht)return;
      var met=x.met+x.usd*koers(S,d,'usd')+x.eur*koers(S,d,'eur'),t=w.tarief;
      if(met)l.push({d:d,wie:'Verkoop',soort:'verkoop',tarief:t,ex:b&&t!=='vrij'?met/(1+t/100):met});
      if(x.zonder)l.push({d:d,wie:'Verkoop basisgoederen',soort:'verkoop',tarief:'vrij',ex:x.zonder});
    });
    S.fact.forEach(function(f){if(mnd(f.d)===m)f.regels.forEach(function(r){l.push({d:f.d,wie:'Factuur '+f.nr+', '+f.klant,wat:r.wat,soort:r.nul==='goed'||r.nul==='dienst'?'export'+r.nul:'verkoop',tarief:r.tarief,ex:ZR.regel(r)*(f.koers||1)})})});
    S.boek.forEach(function(q){if(q.m===m)l.push(q)});
    return l;
  }
  var btw=function(S,m){return R.btw(boekingen(S,m),{prive:M(S,m).prive,h:M(S,m).h,i:M(S,m).i,verhouding:S.verhouding})};
  // De regels achter de aangifte. Na het akkoord rekenen wij met de verhouding van toen.
  var spec=function(S,m){var x=M(S,m);return R.spec(boekingen(S,m),{prive:x.prive,verhouding:x.rub?x.rub.verhouding:S.verhouding})};
  // Is er na het akkoord iets gewijzigd waardoor de bedragen niet meer kloppen met de regels?
  var gewijzigd=function(S,m){var x=M(S,m).rub,n;if(!x)return false;n=btw(S,m);return ['belasting','omzet'].some(function(d){return Object.keys(n[d]).some(function(k){return n[d][k]!==x[d][k]})})};
  // Wat een inkoop kost voor de winst: met de BTW die niet terugkomt
  var last=function(q){return q.ex+(q.gebruik==='vrij'||q.gebruik==='geen'?R.bt(q):0)};
  // De boekingen achter één soort kosten in een jaar
  function kostenvan(S,j,tot,cat){var l=[];for(var i=1;i<=12;i++){var m=j+'-'+pad(i);if(m<=tot)boekingen(S,m).forEach(function(q){if(!q.prive&&q.soort!=='verkoop'&&q.soort.indexOf('export')!==0&&(q.cat||'inkoop')===cat)l.push(q)})}return l}
  // Wat het team bij een bedrijf moet doen
  function teamtaken(S){
    var t=[],f=function(v){return Object.keys(S.mnd).some(function(k){var m=S.mnd[k];return m.fase===v&&!(v==='indienen'&&m.zelf)})},n=function(s){return S.stukken.filter(function(x){return x.soort===s&&!x.af}).length},bn=n('bon'),br=n('brief'),v=S.vragen.filter(function(x){return !x.a}).length;
    if(f('indienen'))t.push('Indienen');if(f('controle'))t.push('Controleren');if(br)t.push(br===1?'1 brief':br+' brieven');if(v)t.push(v===1?'1 vraag':v+' vragen');if(S.achter&&!S.achter.plan)t.push('Achterstand');if(S.p&&S.p.btw==='weet')t.push('BTW-plicht uitzoeken');if(bn)t.push(bn===1?'1 bon':bn+' bonnen');return t;
  }
  var loonvan=function(S,w,m){return LR.loonvan(S,w,m)},lonen=function(S,m){return LR.lonen(S,m)};
  function posten(S,m){
    var r=[],v=plusM(m,1),l;
    if(metLoon(S,m)&&S.mod.loon){l=lonen(S,m);r.push({n:'Loonbelasting',u:'Belasting die u inhoudt op de lonen.',b:l.lb,d:loondag(v),mc:'121'},{n:'AOV',u:'Premie voor de ouderdomsuitkering van uw medewerkers.',b:l.aov,d:loondag(v),mc:'131'})}
    if(metBtw(S,m)&&S.mod.btw)r.push({n:'BTW',u:'BTW van uw klanten, min de BTW op uw inkopen.',b:btw(S,m).belasting['4j'],d:werkdag(v+'-15'),mc:'111'});
    return r;
  }
  var omzet=function(S,m){return boekingen(S,m).filter(function(q){return q.soort==='verkoop'||q.soort.indexOf('export')===0}).reduce(function(s,q){return s+q.ex},0)};
  function jaar(S,j,tot){ // tot en met maand
    var r={omzet:0,belast:0,kosten:0,loon:0,maanden:0,cat:{},per:[]},g=ZR.ibgeg(S,j);
    for(var i=1;i<=12;i++){var m=j+'-'+pad(i);if(m>tot)break;var l=boekingen(S,m),p={m:m,omzet:0,kosten:0,loon:S.p&&m>=mnd(S.p.start)?lonen(S,m).werkgever:0};if(!l.length&&!p.loon)continue;if(l.length)r.maanden++;
      l.forEach(function(q){if(q.prive)return;if(q.soort==='verkoop'||q.soort.indexOf('export')===0){p.omzet+=q.ex;if(q.tarief!=='vrij')r.belast+=q.ex}
        else if(q.cat!=='investering'){var b=last(q),c=q.cat||'inkoop';p.kosten+=b;r.cat[c]=(r.cat[c]||0)+b}});
      r.omzet+=p.omzet;r.kosten+=p.kosten;r.loon+=p.loon;p.winst=p.omzet-p.kosten-p.loon;r.per.push(p)}
    r.afschrijving=ZR.afschrijving(S,j,tot);r.voorraad=g.voorraadE?g.voorraadE-g.voorraadB:0; // zonder eindvoorraad rekenen wij niets
    r.gewoon=r.omzet-r.kosten-r.loon-r.afschrijving;r.winst=r.gewoon+r.voorraad;
    r.jaarwinst=r.maanden?(r.omzet-r.kosten-r.loon)/r.maanden*12-ZR.afschrijving(S,j,j+'-12')+r.voorraad:0; // afschrijving is al over het hele jaar
    var nv=!!S.p&&S.p.vorm==='nv',f=r.fiscaal=r.jaarwinst+g.nietaftrek+g.overig-(nv?0:g.aftrek);
    r.ib=R.ib(f,g.verlies,nv?'nv':'een').belasting;
    r.aov=nv?0:R.af(Math.max(f,0)*.04); // artikel 19 en 20 Wet AOV, tot 60 jaar
    r.termijn=Math.ceil((r.ib+r.aov)/4);
    return r;
  }
  function gemist(S,m,nu){ // dagen zonder verkoop en zonder 'gesloten'
    if(!S.p)return [];var r=[],e=laatste(m),d=m+'-01';if(mnd(S.p.start)>m)return [];if(S.p.start>d)d=S.p.start;if(e>nu)e=nu;
    for(;d<=e;d=plusD(d,1))if(!S.dagen[d]&&!(S.p.dicht||[]).includes(new Date(d+'T00:00:00Z').getUTCDay()))r.push(d);
    return r;
  }
  var wacht=function(S,m){return S.stukken.filter(function(x){return x.soort==='bon'&&!x.af&&(!m||x.m===m)})};
  function vragen(S,m,nu){
    var a=M(S,m).antw,l=[],g=gemist(S,m,nu);
    if(g.length&&a.dagen!=='dicht')l.push({k:'dagen',soort:'dagen',t:g.length===1?'Op 1 dag is geen verkoop ingevuld':'Op '+g.length+' dagen is geen verkoop ingevuld',u:g});
    l.push({k:'alles',t:'Hebt u alle bonnen gestuurd?',u:'Ook van uw inkopen. Zo betaalt u niet te veel.',o:[['ja','Ja, alles'],['nee','Nog niet']]});
    S.boek.filter(function(q){return q.m===m&&q.vraag}).forEach(function(q){l.push({k:'b-'+q.id,t:'Is deze aankoop voor de zaak?',u:q.wie+', SRD '+Math.round(q.ex+R.bt(q)).toLocaleString('nl-NL'),o:[['ja','Ja, voor de zaak'],['nee','Nee, voor thuis'],['weet','Weet ik niet']]})});
    l.push({k:'prive',t:'Hebt u zelf iets uit de zaak meegenomen?',u:'Bijvoorbeeld boodschappen voor thuis.',o:[['nee','Nee'],['ja','Ja']]});
    if(metLoon(S,m)&&S.mod.loon&&!S.loonklaar[m])l.push({k:'loon',t:'Kregen uw medewerkers alleen hun gewone loon?',u:team(S,m).length+(team(S,m).length===1?' medewerker':' medewerkers')+', samen SRD '+lonen(S,m).bruto.toLocaleString('nl-NL')+'. Denk aan overwerk, bonus en vakantiegeld.',o:[['ja','Ja'],['nee','Nee, ik vul het aan']]});
    return l;
  }
  var nog=function(S,m,nu){var a=M(S,m).antw;return vragen(S,m,nu).filter(function(q){return !a[q.k]})};
  function twijfels(S,m){
    var t=[],x=M(S,m),b=boekingen(S,m),n=wacht(S,m).length,o=omzet(S,m),v=omzet(S,plusM(m,-1));
    if(n)t.push(n+(n===1?' bon':' bonnen')+' te verwerken');
    b.forEach(function(q){if(q.weetniet)t.push('Zakelijk of privé: '+q.wie);if(q.ex>=HOOG&&!q.prive)t.push('Hoog bedrag: '+q.wie);if(q.laat)t.push('Bon uit een afgesloten maand: '+q.wie)});
    S.boek.filter(function(q){return q.m===m}).forEach(function(q){if(S.boek.some(function(y){return y!==q&&y.d===q.d&&y.ex===q.ex&&y.wie.toLowerCase()===q.wie.toLowerCase()&&y.id<q.id}))t.push('Mogelijk dubbele bon: '+q.wie+' van '+q.d.split('-').reverse().join('-'))});
    if(metBtw(S,m)&&btw(S,m).belasting['4j']<0)t.push('Er is BTW terug te vragen');
    if(Object.keys(S.dagen).some(function(d){var q=S.dagen[d];return mnd(d)===m&&((q.usd&&!koers(S,d,'usd'))||(q.eur&&!koers(S,d,'eur')))}))t.push('Wisselkoers ontbreekt');
    if(v>0&&(o<v*.5||o>v*2))t.push('De verkoop wijkt sterk af van vorige maand');
    if(x.antw.dagen==='dicht')t.push('Dagen zonder verkoop: volgens de ondernemer gesloten');
    if(x.antw.loon==='nee')t.push('Extra loon deze maand: '+(x.loontekst||'navragen'));
    if(metLoon(S,m)&&!S.mod.loon)t.push('Er is personeel, maar de module Loonbelasting staat uit');
    if(metBtw(S,m)&&!S.mod.btw)t.push('Deze klant betaalt BTW, maar de module BTW staat uit');
    if(S.mod.loon)t=t.concat(LR.loontwijfel(S,m));
    if(S.p&&(WERK[S.p.werk].vraag||S.p.btw==='weet'))t.push('Bedrijfsprofiel nog bevestigen');
    if(S.mod.cons)t.push('Vaste controle door de consulent');
    var eigen=S.boek.filter(function(q){return q.m===m&&q.door==='o'&&(R.bt(q)*(q.gebruik==='geen'?0:1)>=1000||q.cat==='investering')}).length;if(eigen)t.push(eigen===1?'1 grote uitgave zelf ingevoerd, vraag de factuur':eigen+' grote uitgaven zelf ingevoerd, vraag de facturen');
    if(x.melding)t.push('Melding van de ondernemer: '+x.melding);
    return t;
  }
  // Een bedrag dat veel hoger is dan normaal, is vaak een typefout
  function vreemd(S,d,som){var l=Object.keys(S.dagen).filter(function(x){return x<d&&!S.dagen[x].dicht}).sort().slice(-14).map(function(x){return S.dagen[x].met+S.dagen[x].zonder});return l.length>=5&&som>5*l.reduce(function(s,x){return s+x},0)/l.length}
  var vragenrecht=function(S){return S.mod.cons?{gratis:Infinity,per:'maand'}:{gratis:1,per:S.mod.loon||S.mod.ib?'maand':'kwartaal'}};
  // Prijzen en afspraken. Het team stelt de prijzen in; elke prijslijst geldt vanaf een maand.
  function tarief(lijst,m){var t=TARIEF;(lijst||[]).slice().sort(function(a,b){return a.van<b.van?-1:1}).forEach(function(x){if(x.van<=m)t=x});return t}
  function tariefInvoer(p){
    var r={van:maand(p.van),toonProef:!!p.toonProef};['basis','btw','loon','extra','ib','cons','vraag','registratie'].forEach(function(k){if(p[k]===''||p[k]===undefined||p[k]===null)fout('Vul alle prijzen in.');r[k]=geld(p[k])});
    r.indien=p.indien===undefined?0:geld(p.indien);r.tot=Math.floor(geld(p.tot));r.archief=p.archief===''||p.archief===undefined||p.archief===null?null:geld(p.archief);r.jaar=geld(p.jaar);r.proef=Math.floor(geld(p.proef));
    if(r.jaar>100)fout('Een korting is hoogstens 100%.');if(r.proef>12)fout('Gratis proberen kan hoogstens 12 maanden.');return r;
  }
  function actieInvoer(p){
    var r={n:tekst(p.n,60),soort:een(p.soort,['pct','bedrag','vast','gratis']),w:p.soort==='gratis'?0:geld(p.w),mnd:Math.min(Math.floor(geld(p.mnd)),120)};
    if(r.soort==='pct'&&!(r.w>0&&r.w<=100))fout('Vul een korting van 1 tot 100% in.');if(r.soort!=='gratis'&&!r.w)fout('Vul een bedrag in.');if(r.soort==='gratis'&&!r.mnd)fout('Vul in hoeveel maanden gratis zijn.');return r;
  }
  function plusMd(d,n){var m=plusM(mnd(d),n),e=laatste(m),x=m+d.slice(7);return x>e?e:x}
  // Na een gratis proefmaand moet de ondernemer eerst kiezen. Alles blijft te zien.
  // Wie stopt, valt daar ook onder zodra de afrondmaand voorbij is.
  var slot=function(S,d){return !!S.abo.tot&&!S.abo.ja&&d>S.abo.tot||gestopt(S,d)};
  // Stoppen. tot: de laatste betaalde dag. uit: een maand langer, om de laatste maand af te maken en alles te downloaden. van: vanaf dan telt het archief.
  function gestopt(S,d){return !!S.abo.stop&&d>S.abo.stop.uit}
  function stopt(S,d){
    var a=S.abo,m=mnd(d),n=m;
    if(a.van>m)n=plusM(a.van,-1);
    else if(a.per==='jaar'){var e=plusM(a.van,12);while(e<m)e=plusM(e,12);n=plusM(e,-1)}
    return {tot:laatste(n),uit:laatste(plusM(n,1)),van:plusM(n,2)};
  }
  // Mag de ondernemer zijn administratie nu bekijken?
  function archiefopen(S,d){var s=S.abo.stop;return !s||d<=s.uit||s.arch&&(!s.eind||mnd(d)<=s.eind)}
  // Wat het archief per jaar kost. Het eerste jaar geldt de prijs van de keuze, daarna elk jaar de prijs van dat moment.
  function archiefprijs(S,m,lijst){var s=S.abo.stop;if(!s||!s.arch||s.eind&&m>s.eind)return 0;var n=m<s.av?0:Math.floor(((+m.slice(0,4)-s.av.slice(0,4))*12+ +m.slice(5)-s.av.slice(5))/12);return (n?tarief(lijst,plusM(s.av,12*n)).archief:s.b)||0}
  var wissel=function(S,d){var v=S.abo.van,n=v?(+d.slice(0,4)-v.slice(0,4))*12+ +d.slice(5,7)-v.slice(5):0;return S.abo.ja&&(S.abo.per==='maand'||n>0&&n%12===0)};
  function prijs(S,m,mod,lijst){
    if(!mod&&S.abo.stop&&m>mnd(S.abo.stop.tot)){var ap=m<S.abo.stop.van?0:archiefprijs(S,m,lijst);return {regels:ap?[{k:'archief',b:ap}]:[],som:ap,actie:0,netto:ap/12,tarief:tarief(lijst,m),perJaar:{vol:ap,korting:0,som:ap}}}
    mod=mod||S.mod;var a=S.abo,ver=function(x,y){return (+y.slice(0,4)-x.slice(0,4))*12+ +y.slice(5)-x.slice(5)};
    // Wie per jaar betaalt, houdt dat jaar dezelfde prijs
    var j=a.per==='jaar'&&a.van&&a.van<=m?plusM(a.van,Math.floor(ver(a.van,m)/12)*12):m,T=tarief(lijst,j),n=Math.max(team(S,m).length-T.tot,0)*T.extra,r=[{k:'basis',b:T.basis}];
    ['btw','loon','ib','cons'].forEach(function(k){if(mod[k])r.push({k:k,b:T[k]+(k==='loon'?n:0)})});
    // Doet Zakenklaar de aangifte, dan komt daar een bedrag bij. Wie zelf indient, betaalt dat niet.
    if((mod.btw||mod.loon)&&!S.zelf&&T.indien)r.push({k:'indien',b:T.indien});
    var som=r.reduce(function(s,x){return s+x.b},0);
    var netto=function(x){var c=a.actie,b=0;if(c&&x>=c.van&&(!c.mnd||ver(c.van,x)<c.mnd))b=c.soort==='pct'?som*c.w/100:c.soort==='bedrag'?Math.min(c.w,som):c.soort==='vast'?Math.max(som-c.w,0):som;return {actie:Math.round(b),na:som-Math.round(b)}};
    var jaar=function(k){var s=0;for(var i=0;i<12;i++)s+=netto(plusM(j,i)).na;return {vol:s,korting:Math.round(s*k/100),som:s-Math.round(s*k/100)}},x=netto(m);
    return {regels:r,som:som,actie:x.actie,netto:x.na,tarief:T,perJaar:jaar(a.per==='jaar'&&a.van?a.k:T.jaar)};
  }
  function gratis(S,nu){ // aantal gratis vragen over
    var p=vragenrecht(S),kw=function(d){return p.per==='kwartaal'?d.slice(0,4)+Math.floor((+d.slice(5,7)-1)/3):mnd(d)};
    return Math.max(p.gratis-S.vragen.filter(function(q){return !q.betaald&&kw(q.d)===kw(nu)}).length,0);
  }
  function termijnen(S,nu){ // komende vaste datums
    var r=[],j=+nu.slice(0,4),nv=S.p&&S.p.vorm==='nv',personeel=metLoon(S,mnd(nu))||metLoon(S,plusM(mnd(nu),-1)),add=function(d,n,u){d=werkdag(d);if(d>=nu)r.push({d:d,n:n,u:u,k:/BTW/.test(n)?'btw':/inkomsten/i.test(n)?'ib':'loon'})};
    for(var i=-1;i<12;i++){var m=plusM(mnd(nu),i),v=plusM(m,1);
      if(metBtw(S))add(v+'-15','BTW','Aangifte en betaling over '+m,m);
      if(personeel)add(loondag(v),'Loonbelasting en AOV','Aangifte en betaling over '+m,m);
      if(team(S,m).some(function(w){return w.af.pensioen==='apf'}))add(v+'-15','Pensioenpremie','Betaling aan het pensioenfonds over '+m,m)}
    [j,j+1].forEach(function(y){
      if(personeel)add(y+'-01-31','Verzamelloonstaat','Jaaroverzicht van alle lonen over '+(y-1));
      add(y+'-04-15','Voorlopige inkomstenbelasting','Aangifte en eerste betaling over '+y);
      add(y+'-07-15','Voorlopige inkomstenbelasting','Tweede betaling over '+y);
      add(y+'-10-15','Voorlopige inkomstenbelasting','Derde betaling over '+y);
      add(y+'-12-31','Voorlopige inkomstenbelasting','Vierde betaling over '+y);
      add(y+(nv?'-06-30':'-04-30'),'Jaaraangifte inkomstenbelasting','Over '+(y-1))});
    return r.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0});
  }
  function boete(m,bedrag,nu){ // S.B. 2025 no. 140 en rente volgens S.B. 2023 no. 32
    var g=plusM(m,1)+'-15',n=0;if(nu<=g)return {maanden:0,aangifte:0,betaling:0,rente:0,som:0};
    while(nu>plusM(g.slice(0,7),n)+'-15')n++;
    var a=Math.min(n*2500,10000),b=Math.min(bedrag*.5,10000),dagen=(new Date(nu)-new Date(g))/864e5,r=Math.round(bedrag*.06*dagen/365);
    return {maanden:n,aangifte:a,betaling:b,rente:r,som:a+b+r};
  }
  var kenmerk=function(S,x,m){return S.p&&/^\d{10}$/.test(S.p.fin)?R.kenmerk(S.p.fin,x.mc,m.slice(0,4),+m.slice(5)):''};
  // Weet de ondernemer niet of er BTW moet worden betaald, dan rekenen wij die voor de zekerheid mee
  var pot=function(S,m){if(S.p&&S.p.btw==='weet')S=Object.assign({},S,{p:Object.assign({},S.p,{btw:'ja',btwVan:''})});return posten(S,m).reduce(function(s,x){return s+Math.max(x.b,0)},0)};

  // Een foto mag weg zolang er niets mee is gedaan. Een betaalbewijs alleen op de dag zelf: daarna hoort het in het archief.
  var magweg=function(S,x,nu){return !x.af&&(x.soort==='oud'||(x.bij?x.d===nu:open(S,x.m)))};
  // Belasting die is ingediend maar nog niet betaald: [{m, b}], de oudste datum eerst
  var tebetalen=function(S){var l=[];Object.keys(S.mnd).forEach(function(m){var x=S.mnd[m];(x.bedragen||[]).forEach(function(b){if(b.b>0&&!x.betaald[b.mc]&&(x.fase==='klaar'||x.zelf&&x.deel&&x.deel[deelvan(b.mc)]))l.push({m:m,b:b})})});return l.sort(function(a,c){return a.b.d<c.b.d?-1:a.b.d>c.b.d?1:0})};
  // Alles wat tien jaar bewaard moet blijven (artikel 26 en 30 Wet BTW), nieuwste eerst. j is het jaar waar het bij hoort.
  function archief(S){
    var l=[],bk={},erbij=function(s,id,d,m,t,b,x){l.push(Object.assign({s:s,id:id,d:d,m:m,j:m.slice(0,4),t:t,b:b||0},x))};
    S.boek.forEach(function(q){if(q.stuk)bk[q.stuk]=q});
    S.stukken.forEach(function(x){
      var q=bk[x.id],d=q?q.d:x.soort==='bon'&&x.g.datum&&x.g.datum<=x.d?x.g.datum:x.d,vast=x.bij||x.soort==='oud';
      erbij(x.soort,x.id,d,vast?x.m:mnd(d),q?q.wie:x.g.wie,q?DR.bruto(q):x.g.totaal,{foto:true,bij:x.bij||'',nee:x.nee||'',weg:x.soort==='oud'})});
    S.boek.forEach(function(q){if(!q.stuk)erbij('uitgave',q.id,q.d,mnd(q.d),q.wie,DR.bruto(q))});
    S.fact.forEach(function(f){erbij('factuur',f.id,f.d,mnd(f.d),f.klant,ZR.totaal(f).som,{nr:f.nr,valuta:f.valuta||'srd'})});
    Object.keys(S.mnd).forEach(function(m){var x=S.mnd[m];(x.bedragen||[]).forEach(function(b){var y=x.deel&&x.deel[deelvan(b.mc)],op=y?y.d:x.fase==='klaar'&&x.ingediendOp?x.ingediendOp.slice(0,10):'';if(op)erbij('aangifte','a-'+m+'-'+b.mc,op,m,b.n,b.b,{k:kenmerk(S,b,m),mc:b.mc,ref:y?y.ref:x.ref||'',betaald:x.betaald[b.mc]||''})})});
    S.taken.forEach(function(x){if(x.betaald)erbij('aangifte','t-'+x.id,x.betaald,mnd(x.d),x.n,x.b,{k:x.k,mc:x.id,ref:'',betaald:x.betaald})});
    Object.keys(Object.assign({},S.mnd,S.loonklaar)).forEach(function(m){if((S.loonklaar[m]||(M(S,m).bedragen||[]).some(function(b){return b.mc==='121'}))&&team(S,m).length)erbij('loon','l-'+m,laatste(m),m,'Loonstroken',0)});
    return l.sort(function(a,b){return a.m!==b.m?(a.m<b.m?1:-1):a.d<b.d?1:a.d>b.d?-1:0});
  }

  // Handelingen. De letter geeft aan wie iets mag: o = ondernemer, c = Zakenklaar-team.
  var D={
    profiel:['oc',function(S,p,e){
      var nieuwP={naam:tekst(p.naam,100),werk:een(p.werk,Object.keys(WERK)),vorm:een(p.vorm,['een','nv']),btw:een(p.btw,['ja','nee','weet']),fin:tekst(p.fin,10,true),adres:tekst(p.adres,160,true),kkf:tekst(p.kkf,20,true),dicht:(p.dicht||[]).map(Number).filter(function(n){return n>=0&&n<7}),start:S.p?S.p.start:datum(p.start)};
      if(nieuwP.fin&&!/^\d{10}$/.test(nieuwP.fin))fout('Een FIN heeft 10 cijfers.');
      // Wie van nee naar ja gaat, rekent BTW vanaf die maand. Het team kan een andere maand kiezen.
      nieuwP.btwVan=nieuwP.btw!=='ja'?'':e.r==='c'&&p.btwVan!==undefined?(p.btwVan?maand(p.btwVan):''):S.p&&S.p.btw==='nee'?mnd(e.d):S.p?S.p.btwVan||'':'';S.p=nieuwP}],
    dag:['o',function(S,p){var d=datum(p.datum);moetOpen(S,mnd(d));S.dagen[d]=p.dicht?{dicht:true,met:0,zonder:0,usd:0,eur:0}:{met:geld(p.met),zonder:geld(p.zonder),usd:geld(p.usd),eur:geld(p.eur)}}],
    dagweg:['o',function(S,p){var d=datum(p.datum);moetOpen(S,mnd(d));delete S.dagen[d]}],
    stuk:['oc',function(S,p,e){
      if(S.stukken.some(function(x){return x.id===p.id}))fout('Deze foto is al ontvangen.');
      var g=p.g||{},m=maand(p.m),bij='';
      if(p.soort==='bewijs'&&p.bij){bij=sleutel(p.bij);if(['111','121','131'].indexOf(bij)>=0){if(!M(S,m).bedragen)fout('Over deze maand is geen aangifte gedaan.')}else m=mnd(zoek(S.taken,bij).d)} // hoort bij een betaling
      else if(p.soort==='oud'){if(m<'2000-01'||m>mnd(e.d))fout('Dit jaar klopt niet.')} // papieren van vóór Zakenklaar
      else if(!open(S,m))m=mnd(e.d.slice(0,10));
      S.stukken.push({id:sleutel(p.id),soort:een(p.soort,['bon','brief','bewijs','oud']),d:e.d.slice(0,10),m:m,bij:bij,g:{wie:tekst(g.wie,60,true),datum:echt(g.datum)?g.datum:'',totaal:geld(g.totaal),btw:geld(g.btw),fin:/^\d{10}$/.test(g.fin)?g.fin:''}})}],
    gelezen:['o',function(S,p){var x=zoek(S.stukken,p.id),g=p.g||{};if(x.af)return;x.g={wie:tekst(g.wie,60,true),datum:echt(g.datum)?g.datum:'',totaal:geld(g.totaal),btw:geld(g.btw),fin:/^\d{10}$/.test(g.fin)?g.fin:''};if(x.g.datum&&open(S,mnd(x.g.datum)))x.m=mnd(x.g.datum)}],
    stukweg:['o',function(S,p,e){var x=zoek(S.stukken,p.id);if(!magweg(S,x,e.d.slice(0,10)))fout('Deze foto is al verwerkt.');S.stukken=S.stukken.filter(function(y){return y!==x})}],
    boek:['c',function(S,p,e){
      var x=p.stuk?zoek(S.stukken,p.stuk):null,d=datum(p.datum),m=mnd(d),laat=false;if(x&&x.af)fout('Deze bon is al verwerkt.');
      if(['akkoord','indienen','klaar'].indexOf(M(S,m).fase)>=0){laat=true;m=x&&['open','controle'].indexOf(M(S,x.m).fase)>=0?x.m:mnd(e.d.slice(0,10))}
      var t=p.tarief==='vrij'?'vrij':een(+p.tarief,[0,5,10,25]),val=een(p.valuta||'srd',['srd','usd','eur']),k=val==='srd'?1:koers(S,d,val);if(!k)fout('Vul eerst de wisselkoers in.');
      S.boek.push({id:sleutel(p.stuk||e.id),stuk:p.stuk||'',d:d,m:m,laat:laat,wie:tekst(p.wie,60),fin:tekst(p.fin,20,true),soort:een(p.soort,['inkoop','invoer','buitengoed','buitendienst','exportgoed','exportdienst']),tarief:t,ex:geld(p.ex*k),gebruik:een(p.gebruik||'belast',['belast','vrij','gemengd','geen']),vraag:!!p.vraag,cat:een(p.cat||'inkoop',Object.keys(ZR.CAT)),jaren:p.cat==='investering'?Math.max(1,Math.min(Math.floor(geld(p.jaren))||5,50)):0});
      if(x){x.af=true;x.m=m}}],
    boekweg:['c',function(S,p){var q=zoek(S.boek,p.id);if(['open','controle'].indexOf(M(S,q.m).fase)<0)fout('Deze maand is al akkoord.');S.boek=S.boek.filter(function(y){return y!==q});var x=S.stukken.find(function(y){return y.id===q.stuk});if(x)x.af=false}],
    afwijzen:['c',function(S,p){var x=zoek(S.stukken,p.id);x.af=true;x.nee=tekst(p.t,200)}],
    besluit:['c',function(S,p){var q=zoek(S.boek,p.id);q.weetniet=false;q.prive=!!p.prive}],
    antwoord:['o',function(S,p){
      var m=maand(p.m);moetOpen(S,m);var x=MM(S,m),k=String(p.k),v=String(p.v),q;
      if(!/^(dagen|alles|prive|loon|b-[A-Za-z0-9-]{1,60})$/.test(k))fout('Deze vraag bestaat niet.');
      if(k.slice(0,2)==='b-'){q=zoek(S.boek,k.slice(2));een(v,['ja','nee','weet']);q.prive=v==='nee';q.weetniet=v==='weet'}
      if(k==='prive')x.prive=v==='ja'?geld(p.b):0;if(k==='loon')x.loontekst=v==='nee'?tekst(p.b,300):'';
      x.antw[k]=tekst(v,10)}],
    klaar:['o',function(S,p,e){var m=maand(p.m),nu=e.d.slice(0,10);moetOpen(S,m);if(m>=mnd(nu))fout('Deze maand is nog niet voorbij.');if(nog(S,m,nu).length)fout('Er is nog een vraag open.');var x=MM(S,m);x.fase=twijfels(S,m).length?'controle':'akkoord'}],
    goed:['c',function(S,p){var x=MM(S,p.m);if(x.fase!=='controle')fout('Deze maand wacht niet op controle.');if(wacht(S,p.m).length||S.boek.some(function(q){return q.m===p.m&&q.weetniet}))fout('Verwerk eerst alle bonnen en vragen.');if(p.h!==undefined)x.h=+p.h||0;if(p.i!==undefined)x.i=+p.i||0;x.gezien=true;x.melding='';x.fase='akkoord'}],
    terug:['c',function(S,p){var x=MM(S,p.m);if(['controle','akkoord'].indexOf(x.fase)<0)fout('Terugzetten kan nu niet.');x.fase='open';x.antw={};x.prive=0;x.gezien=false;x.melding='';x.bericht=tekst(p.t,300,true)}],
    fout:['o',function(S,p){var x=MM(S,p.m),z=x.fase==='indienen'&&x.zelf&&!Object.keys(x.deel||{}).length;if(x.fase!=='akkoord'&&!z)fout('Dit kan nu niet.');if(z){delete x.bedragen;x.rub=null;x.zelf=false}x.fase='controle';x.gezien=false;x.melding=tekst(p.t,300)}],
    akkoord:['o',function(S,p,e){var x=MM(S,p.m);if(x.fase!=='akkoord')fout('Er is nog geen overzicht.');x.bedragen=posten(S,p.m);x.rub=metBtw(S,p.m)?btw(S,p.m):null;x.akkoordOp=e.d;if(p.zelf!==undefined)S.zelf=!!p.zelf;x.zelf=!!p.zelf&&x.bedragen.length>0;x.deel={};x.fase=x.bedragen.length?'indienen':'klaar';if(!x.bedragen.length)x.ingediendOp=e.d}],
    // Wie zelf indient, meldt BTW en loonbelasting apart: ze hebben elk een eigen aangifte en datum
    ingediend:['oc',function(S,p,e){var x=MM(S,p.m);if(x.fase!=='indienen')fout('Er is nog geen akkoord.');
      if(e.r==='o'&&!x.zelf)fout('Zakenklaar dient deze maand voor u in.');if(e.r==='c'&&x.zelf)fout('De ondernemer dient deze maand zelf in.');
      if(x.zelf){var k=een(p.deel,delen(x));if(x.deel[k])fout('Deze aangifte is al ingediend.');x.deel[k]={d:e.d.slice(0,10),ref:tekst(p.ref,60,true)};if(delen(x).some(function(y){return !x.deel[y]}))return;x.fase='klaar';x.ref=delen(x).map(function(y){return x.deel[y].ref}).filter(Boolean).join(', ');x.ingediendOp=e.d;return}
      x.fase='klaar';x.ref=tekst(p.ref,60,true);x.ingediendOp=e.d}],
    tochwij:['o',function(S,p){var x=MM(S,p.m);if(x.fase!=='indienen'||!x.zelf)fout('Dit kan nu niet.');if(Object.keys(x.deel).length)fout('U hebt al een deel ingediend. Stel ons een vraag, dan helpen wij u.');x.zelf=false;S.zelf=false}],
    indienkeus:['o',function(S,p){S.zelf=!!p.zelf}],
    betaald:['o',function(S,p,e){var x=MM(S,p.m);if(x.fase!=='klaar'&&!(x.zelf&&x.deel&&x.deel[deelvan(p.mc)]))fout('De aangifte is nog niet ingediend.');x.betaald[een(p.mc,['111','121','131'])]=e.d.slice(0,10)}],
    bank:['o',function(S,p){S.bank=een(p.bank,Object.keys(BANK).concat('kas'))}],
    vraag:['o',function(S,p,e){S.vragen.push({id:e.id,t:tekst(p.t,500),d:e.d.slice(0,10),bel:tekst(p.bel,30,true),betaald:gratis(S,e.d.slice(0,10))<1})}],
    antw:['c',function(S,p){zoek(S.vragen,p.id).a=tekst(p.a,2000)}],
    brief:['c',function(S,p){var x=zoek(S.stukken,p.id);x.af=true;x.wat=tekst(p.wat,600);x.uiterlijk=p.uiterlijk?datum(p.uiterlijk):''}],
    loonextra:['c',function(S,p,e){var m=maand(p.m);zoek(team(S,m),p.w);if(['open','controle'].indexOf(M(S,m).fase)<0)fout('Deze maand is al akkoord.');S.extra.push({id:e.id,m:m,w:p.w,wat:tekst(p.wat,60),bruto:geld(p.bruto),lb:geld(p.lb),aov:geld(p.aov)})}],
    loonextraweg:['c',function(S,p){var x=zoek(S.extra,p.id);if(['open','controle'].indexOf(M(S,x.m).fase)<0)fout('Deze maand is al akkoord.');S.extra=S.extra.filter(function(y){return y!==x})}],
    betaaltaak:['c',function(S,p,e){var k=tekst(p.kenmerk,30,true);if(k&&!/^\d+$/.test(k))fout('Een kenmerk heeft alleen cijfers.');var b=geld(p.b);if(!b)fout('Vul een bedrag in.');S.taken.push({id:e.id,n:tekst(p.n,80),b:b,d:datum(p.datum),k:k,t:tekst(p.t,300,true)})}],
    taakbetaald:['o',function(S,p,e){zoek(S.taken,p.id).betaald=e.d.slice(0,10)}],
    taakweg:['c',function(S,p){var x=zoek(S.taken,p.id);if(x.betaald)fout('Dit is al betaald.');S.taken=S.taken.filter(function(y){return y!==x})}],
    achter:['o',function(S,p,e){S.achter={m:(p.m||[]).slice(0,60).map(maand),t:tekst(p.t,500,true),d:e.d.slice(0,10)}}],
    achterklaar:['c',function(S,p){if(!S.achter)fout('Er is geen achterstand gemeld.');S.achter.plan=tekst(p.t,1000)}],
    koers:['c',function(S,p){S.koers.push({d:datum(p.datum),usd:geld(p.usd),eur:geld(p.eur)})}],
    verhouding:['c',function(S,p){if(p.v===''){S.verhouding=null;return}var v=+p.v;if(!(v>=0&&v<=100))fout('Vul een percentage van 0 tot 100 in.');S.verhouding=v/100}],
    // Afspraken over de prijs. Alleen een beheerder mag proef en deals geven; de server controleert dat.
    proef:['c',function(S,p,e){var n=Math.floor(geld(p.maanden)),d=e.d.slice(0,10);if(!(n>=1&&n<=12))fout('Vul 1 tot 12 maanden in.');if(S.abo.ja)fout('Dit bedrijf betaalt al. Geef een deal met gratis maanden.');S.abo.start=S.abo.start||d;S.abo.tot=plusMd(S.abo.tot>d?S.abo.tot:plusD(d,-1),n)}],
    actie:['c',function(S,p){S.abo.actie=Object.assign(actieInvoer(p),{van:maand(p.van)})}],
    actieweg:['c',function(S){S.abo.actie=null}],
    doorgaan:['oc',function(S,p,e){
      var a=S.abo,d=e.d.slice(0,10),per=een(p.per,['maand','jaar']);
      if(a.stop){if(!gestopt(S,d))fout('U bent aan het stoppen. Kies bij Instellingen eerst: Ik blijf toch.');a.stop=null;a.per='maand';a.van=''}
      var m=mnd(a.tot&&a.tot>=d&&!a.ja?plusD(a.tot,1):d);
      // Wie per jaar betaalt, kan wisselen in de maand waarin een nieuw jaar begint
      if(a.per==='jaar'&&a.van&&!wissel(S,d)){var eind=a.van;while(eind<=mnd(d))eind=plusM(eind,12);fout(per==='jaar'?'U betaalt al per jaar.':'U betaalt per jaar. In '+eind.slice(5)+'-'+eind.slice(0,4)+' kunt u wisselen.')}
      a.ja=true;a.per=per;a.van=m;a.k=per==='jaar'?Math.min(geld(p.k),100):0}],
    // b is de prijs van het archief voor het eerste jaar; de server vult die zelf in
    stoppen:['o',function(S,p,e){var a=S.abo,d=e.d.slice(0,10);if(a.stop)fout('U bent al gestopt.');if(!a.ja)fout('U betaalt nog niets. U hoeft niets op te zeggen.');
      a.stop=Object.assign(stopt(S,d),{d:d,arch:!!p.arch,b:geld(p.b||0),eind:''});a.stop.av=a.stop.van}],
    blijven:['o',function(S,p,e){if(!S.abo.stop)fout('U bent niet gestopt.');if(gestopt(S,e.d.slice(0,10)))fout('U bent al gestopt. Kies hoe u opnieuw wilt beginnen.');S.abo.stop=null}],
    archiefaan:['o',function(S,p,e){var s=S.abo.stop,m=mnd(e.d);if(!s)fout('Uw archief is al open.');if(s.arch&&(!s.eind||m<=s.eind)){s.eind='';return}s.arch=true;s.eind='';s.b=geld(p.b||0);s.av=m>s.van?m:s.van}],
    // Het archief blijft open tot het betaalde jaar voorbij is
    archiefuit:['o',function(S,p,e){var s=S.abo.stop,m=mnd(e.d);if(!s||!s.arch||s.eind)fout('Uw archief is al opgezegd.');if(m<s.av){s.arch=false;return}var x=plusM(s.av,12);while(x<=m)x=plusM(x,12);s.eind=plusM(x,-1)}],
    pakket:['o',function(S,p){var l=OUD[een(p.pak,Object.keys(OUD))];Object.keys(S.mod).forEach(function(k){S.mod[k]=l.indexOf(k)>=0})}],
    modules:['o',function(S,p){Object.keys(S.mod).forEach(function(k){S.mod[k]=!!p[k]})}]
  };
  var H={R:R,D:D,fout:fout,tekst:tekst,geld:geld,datum:datum,maand:maand,een:een,sleutel:sleutel,zoek:zoek,mnd:mnd,plusM:plusM,plusD:plusD,laatste:laatste,werkdag:werkdag,moetOpen:moetOpen,metBtw:metBtw,koers:koers,WERK:WERK,MINUUR:MINUUR};
  var node=typeof module!=='undefined',LR=(node?require('./loonregels.js'):window.LoonRegels)(H),ZR=(node?require('./zaakregels.js'):window.ZaakRegels)(H);
  var DR=(node?require('./dagregels.js'):window.DagRegels)(Object.assign(H,{ZR:ZR,M:M,open:open,posten:posten,jaar:jaar,gemist:gemist,slot:slot,boekingen:boekingen,team:team,lonen:lonen,wacht:wacht,teDoen:teDoen,GRENS:GRENS}));
  function toepas(S,e){var h=Object.prototype.hasOwnProperty.call(D,e.t)&&D[e.t];if(!h)fout('Onbekende handeling.');if(h[0].indexOf(e.r)<0)fout('Dit mag u niet doen.');
    if(e.r==='o'&&slot(S,e.d.slice(0,10))&&['doorgaan','modules','vraag','akkoord','fout','ingediend','tochwij','indienkeus','betaald','taakbetaald','bank','blijven','archiefaan','archiefuit'].indexOf(e.t)<0&&!(e.t==='stuk'&&e.p&&e.p.soort==='bewijs'))fout(gestopt(S,e.d.slice(0,10))?'U bent gestopt met Zakenklaar. U kunt niets meer invullen. Kies bij Instellingen: Opnieuw beginnen.':'Uw gratis proeftijd is voorbij. Kies eerst bij Instellingen hoe u verder wilt.');
    var K=JSON.parse(JSON.stringify(S));h[1](K,e.p||{},e);return K}

  // Snelle opbouw uit al goedgekeurde gebeurtenissen
  function vouw(l){var S=nieuw();l.forEach(function(e){D[e.t][1](S,e.p||{},e)});return S}

  // Haalt de belangrijkste gegevens uit de tekst van een bon
  function leesbon(t){
    var r={wie:'',datum:'',totaal:0,btw:0,fin:''},regels=t.split(/\n/).map(function(x){return x.trim()}).filter(Boolean);
    var bedrag=function(s){var m=s.match(/\d{1,3}(?:[.,\s]\d{3})+(?:[.,]\d{2})?(?!\d)|\d+[.,]\d{2}(?!\d)|\d+/g);if(!m)return 0;var x=m[m.length-1].replace(/\s/g,''),c=x.match(/[.,](\d{2})$/);return c?+x.slice(0,-3).replace(/[.,]/g,'')+ +c[1]/100:+x.replace(/[.,]/g,'')};
    r.wie=(regels.find(function(x){return /[A-Za-z]{3}/.test(x)&&!/^(factuur|kassabon|bon|invoice|datum|tel)/i.test(x)})||'').replace(/[^\wÀ-ÿ&.,'\- ]/g,'').trim().slice(0,60);
    var d=t.match(/\b(\d{1,2})[-\/.](\d{1,2})[-\/.](20\d{2}|\d{2})\b/);if(d){var x=(d[3].length===2?'20'+d[3]:d[3])+'-'+pad(d[2])+'-'+pad(d[1]);if(echt(x))r.datum=x}
    var f=t.match(/\b(?:FIN|BTW[- ]?(?:nr|nummer)|fiscaal[^\d\n]{0,30})\D{0,12}(\d{10})\b/i);if(f)r.fin=f[1];
    regels.forEach(function(x){
      if(/sub\s?-?totaal|excl/i.test(x))return;
      if(/totaal|total|te betalen/i.test(x)&&!/btw/i.test(x.replace(/incl[^ ]*\.? ?btw/i,''))){var b=bedrag(x);if(b>r.totaal)r.totaal=b}
      else if(/\bbtw\b/i.test(x)&&!/\d{10}/.test(x)&&!/incl/i.test(x)){var y=x.replace(/\d+([.,]\d+)?\s?%/g,'');var c=bedrag(y);if(c)r.btw+=c}
    });
    if(r.btw>=r.totaal)r.btw=0;return r;
  }
  return Object.assign({},LR,ZR,DR,{BANK:BANK,ONTVANGER:ONTVANGER,magweg:magweg,tebetalen:tebetalen,archief:archief,R:R,delen:delen,deelvan:deelvan,MOD:MOD,TARIEF:TARIEF,tarief:tarief,tariefInvoer:tariefInvoer,actieInvoer:actieInvoer,slot:slot,gestopt:gestopt,stopt:stopt,archiefopen:archiefopen,archiefprijs:archiefprijs,wissel:wissel,prijs:prijs,vragenrecht:vragenrecht,loondag:loondag,werkdag:werkdag,WERK:WERK,GRENS:GRENS,MINUUR:MINUUR,nieuw:nieuw,toepas:toepas,vouw:vouw,recht:function(t){return D[t]?D[t][0]:''},M:M,boekingen:boekingen,spec:spec,gewijzigd:gewijzigd,last:last,kostenvan:kostenvan,teamtaken:teamtaken,btw:btw,lonen:lonen,loonvan:loonvan,team:team,posten:posten,omzet:omzet,jaar:jaar,gemist:gemist,vreemd:vreemd,wacht:wacht,vragen:vragen,nog:nog,twijfels:twijfels,gratis:gratis,termijnen:termijnen,boete:boete,kenmerk:kenmerk,pot:pot,koers:koers,leesbon:leesbon,metBtw:metBtw,metLoon:metLoon,mnd:mnd,plusM:plusM,plusD:plusD,laatste:laatste,open:open,echt:echt});
})();
if(typeof module!=='undefined')module.exports=Z;
