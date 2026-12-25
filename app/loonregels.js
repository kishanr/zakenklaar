// Personeel: medewerkers, loonronde, verlof, leningen en jaaropgaven. Draait op de telefoon en op de server.
// Bronnen: Wet Loonbelasting (S.B. 2024 no. 2 en S.B. 2025 no. 129), Wet AOV, Wet Algemeen Pensioen, Vakantiewet, Wet Werktijdenregeling 2019.
var LoonRegels=function(H){
  var R=H.R,D=H.D,fout=H.fout,tekst=H.tekst,geld=H.geld,datum=H.datum,maand=H.maand,een=H.een,zoek=H.zoek,mnd=H.mnd,plusM=H.plusM,plusD=H.plusD,laatste=H.laatste,moetOpen=H.moetOpen,rond=R.rond;
  var getal=function(v,max){v=geld(v);if(v>max)fout('Dit getal is te hoog.');return v};

  // Vaste toelagen. b: hoe de belasting ermee omgaat
  var TOELAGE={
    vervoer:{n:'Vervoerskosten',b:'kosten'},telefoon:{n:'Telefoonkosten',b:'kosten'},onkosten:{n:'Andere onkosten',b:'kosten'},
    kind:{n:'Kinderbijslag',b:'kind'},koers:{n:'Koerscompensatie',b:'koers'},
    functie:{n:'Functietoelage',b:'belast'},representatie:{n:'Representatietoelage',b:'belast'},gevaar:{n:'Gevarentoelage',b:'belast'},
    dienst:{n:'Toelage voor avond of nacht',b:'belast'},kas:{n:'Kasgeldtoelage',b:'belast'},belast:{n:'Andere toelage',b:'belast'},
    natura:{n:'Kost, inwoning of ander loon in natura',b:'natura'}};

  // Wat er in één maand bij kan komen of af kan gaan. e: wat de ondernemer invult
  var MUT={
    ov150:{n:'Overwerk op een gewone dag',k:'Uren maal 1,5',e:'uren',f:1.5},
    ov200:{n:'Overwerk op zondag of feestdag',k:'Uren maal 2',e:'uren',f:2},
    ov300:{n:'Feestdag gewerkt, geen andere vrije dag',k:'Uren maal 3',e:'uren',f:3},
    bonus:{n:'Bonus',k:'Een deel is vrij van belasting. Dat rekenen wij uit',e:'bedrag'},
    vakantie:{n:'Vakantiegeld',k:'De helft van het loon over de vakantiedagen',e:'dagen'},
    commissie:{n:'Deel van de verkoop (commissie)',k:'Hierover betaalt uw medewerker gewoon belasting',e:'bedrag'},
    toelage:{n:'Ander extra geld',k:'Hierover betaalt uw medewerker gewoon belasting',e:'bedrag'},
    onkosten:{n:'Geld terug voor gemaakte kosten',k:'Uw medewerker betaalde iets voor de zaak. Bewaar de bon',e:'bedrag'},
    jubileum:{n:'Extra geld voor een jubileum',k:'Een deel is vrij van belasting. Dat rekenen wij uit',e:'bedrag'},
    ineens:{n:'Geld bij ontslag',k:'Onze consulent kijkt dit na',e:'bedrag'},
    uren:{n:'Gewerkte uren',k:'Alleen bij uurloon',e:'uren'},
    onbetaald:{n:'Niet gewerkt en niet betaald',k:'Gaat van het loon af',e:'dagen',af:true},
    voorschot:{n:'Voorschot',k:'Geld dat uw medewerker deze maand al kreeg. Wij halen het eraf',e:'bedrag',af:true},
    inhouding:{n:'Iets anders dat eraf gaat',k:'Gaat van de uitbetaling af',e:'bedrag',af:true}};
  var VERLOF={vakantie:'Vakantie',ziek:'Ziek',bijzonder:'Bijzonder verlof'};
  var CONTROLE=['ov150','ov200','ov300','bonus','vakantie','jubileum','ineens']; // hierbij kijkt de consulent mee

  function persoon(p){
    var id=tekst(p.idnr,8).toUpperCase();if(!/^[A-Z]{2}\d{6}$/.test(id))fout('Een ID-nummer heeft 2 letters en 6 cijfers.');
    var r={v:tekst(p.v,60),a:tekst(p.a,60),idnr:id,geb:datum(p.geb),g:een(p.g,['M','V']),f:tekst(p.f,60),begin:datum(p.begin)};
    if(r.geb>=r.begin)fout('De geboortedatum moet vóór de eerste werkdag liggen.');
    ['tel','email','adres','bank','rek'].forEach(function(k){if(p[k])r[k]=tekst(p[k],160,true)});
    if(p.tot)r.tot=datum(p.tot);
    if(p.saldo)r.saldo=getal(p.saldo,365);
    return r;
  }
  function vast(p){
    var z=p.zorg||{},r={soort:een(p.soort||'maand',['maand','uur']),uurloon:geld(p.uurloon),uren:getal(p.uren||40,84),dpw:getal(p.dpw||5,7),kinderen:Math.floor(getal(p.kinderen,30)),
      pensioen:een(p.pensioen||'geen',['apf','eigen','geen']),penW:geld(p.penW),penG:geld(p.penG),
      zorg:{mij:tekst(z.mij,60,true),polis:tekst(z.polis,40,true),premie:geld(z.premie),deelW:geld(z.deelW)},ongeval:geld(p.ongeval),auto:geld(p.auto),woning:!!p.woning,buiten:!!p.buiten,weet:(Array.isArray(p.weet)?p.weet:[]).filter(function(k){return k==='zorg'||k==='pensioen'}),
      toelagen:(Array.isArray(p.toelagen)?p.toelagen:[]).slice(0,15).map(function(t){return {s:een(t.s,Object.keys(TOELAGE)),n:tekst(t.n,60,true),b:geld(t.b)}}).filter(function(t){return t.b>0})};
    if(!r.uren||!r.dpw)fout('Vul in hoeveel uren en dagen iemand per week werkt.');
    if(r.zorg.deelW>r.zorg.premie/2+.005)fout('De medewerker mag hoogstens de helft van de zorgpremie betalen.');
    if(r.penW>r.penG+.005)fout('De medewerker mag niet meer pensioenpremie betalen dan u.');
    if(r.soort==='uur'&&!r.uurloon)fout('Vul het uurloon in.');
    return r;
  }
  var LEEG=vast({});
  // Weet de ondernemer alleen wat iemand in de hand krijgt, dan zoeken wij het brutoloon dat daarbij hoort
  function proefloon(p,geb,m,bruto){
    var v=vast(p),w={id:'x',v:'',a:'',begin:'2000-01-01',bruto:rond(bruto),loon:{},af:v,vrij:(+m.slice(0,4)-geb.slice(0,4))*12+ +m.slice(5)-geb.slice(5,7)>=720};
    return loonvan({mut:[],lening:[],extra:[]},w,m);
  }
  function brutoVoor(netto,p,geb,m){
    p=Object.assign({},p,{soort:'maand'});var lo=0,hi=netto*3+50000;
    for(var i=0;i<50;i++){var x=(lo+hi)/2;if(proefloon(p,geb,m,x).netto<netto)lo=x;else hi=x}return rond(hi);
  }
  function zetVast(w,m,p){var v=vast(p),b=v.soort==='uur'?rond(v.uurloon*v.uren*52/12):geld(p.bruto);if(!b)fout('Vul het loon in.');w.vast=w.vast||{};w.vast[m]=v;w.loon[m]=b}

  // De medewerkers van een maand, met het loon en de afspraken die toen golden
  function team(S,m){return S.team.filter(function(w){return mnd(w.begin)<=m&&(!w.eind||mnd(w.eind)>=m)}).map(function(w){
    var b=w.bruto,v=LEEG,n=+m.slice(0,4)*12+ +m.slice(5),g=+w.geb.slice(0,4)*12+ +w.geb.slice(5,7);
    Object.keys(w.loon||{}).sort().forEach(function(k){if(k<=m)b=w.loon[k]});Object.keys(w.vast||{}).sort().forEach(function(k){if(k<=m)v=w.vast[k]});
    return Object.assign({},w,{bruto:b,vrij:n-g>=720,af:v})})}
  var uurloon=function(w){return w.af.soort==='uur'?w.af.uurloon:w.bruto*12/52/w.af.uren};
  var dagloon=function(w){return w.bruto*12/52/w.af.dpw};
  var werkdagen=function(a,b){var n=0;for(;a<=b;a=plusD(a,1)){var d=new Date(a+'T00:00:00Z').getUTCDay();if(d&&d<6)n++}return n};
  function deel(w,m){var a=m+'-01',e=laatste(m),x=w.begin>a?w.begin:a,y=w.eind&&w.eind<e?w.eind:e;return x===a&&y===e?1:y<x?0:werkdagen(x,y)/werkdagen(a,e)}
  var muts=function(S,w,m){return S.mut.filter(function(x){return x.w===w.id&&x.m===m})};
  function mutbedrag(w,x){var t=MUT[x.s];return rond(t.f?x.n*uurloon(w)*t.f:x.s==='uren'?x.n*w.af.uurloon:x.s==='onbetaald'?x.n*dagloon(w):x.s==='vakantie'?x.b||x.n*dagloon(w)/2:x.b)}
  function jaarvrij(S,w,m,s,b){ // wat er dit jaar nog vrij is van vakantiegeld of bonus
    var eerder=0;S.mut.forEach(function(x){if(x.w===w.id&&x.s===s&&x.m<m&&x.m.slice(0,4)===m.slice(0,4)){var y=team(S,x.m).find(function(z){return z.id===w.id});if(y)eerder+=mutbedrag(y,x)}});
    return Math.max(0,Math.min(b,Math.min(w.bruto,R.VRIJ)-eerder));
  }
  var JUB=[[40,3],[35,2],[30,1.5],[25,1],[20,.75],[15,.5],[10,.25]]; // artikel 2 uitvoeringsregels
  function termijn(S,w,m){return S.lening.filter(function(l){return l.w===w.id&&l.van<=m}).reduce(function(s,l){var k=(+m.slice(0,4)-l.van.slice(0,4))*12+ +m.slice(5)-l.van.slice(5);return s+Math.max(0,Math.min(l.per,l.b-k*l.per))},0)}
  function restlening(l,m){if(m<l.van)return l.b;var k=(+m.slice(0,4)-l.van.slice(0,4))*12+ +m.slice(5)-l.van.slice(5)+1;return Math.max(0,l.b-k*l.per)}

  // Loon van een medewerker in een maand. 'extra' zijn posten die de consulent zelf heeft uitgerekend.
  function loonvan(S,w,m){
    var v=w.af,l=[],af=[],som={},tel=function(k,b){som[k]=(som[k]||0)+b},dl=deel(w,m),gewerkt=0,heeft=false;
    var mt=muts(S,w,m);mt.forEach(function(x){if(x.s==='uren'){gewerkt+=mutbedrag(w,x);heeft=true}});
    var basis=v.soort==='uur'&&heeft?gewerkt:rond(w.bruto*dl);l.push({t:v.soort==='uur'?'Loon naar uren':dl<1?'Loon over een deel van de maand':'Gewoon loon',b:basis});
    v.toelagen.forEach(function(t){var a=TOELAGE[t.s],b=a.b==='natura'?t.b:rond(t.b*dl);tel(a.b,b);if(a.b!=='natura')l.push({t:t.n||a.n,b:b,vrij:a.b==='kosten'})});
    mt.forEach(function(x){
      var a=MUT[x.s],b=mutbedrag(w,x),naam=(x.t||a.n)+(a.e!=='bedrag'&&x.n?' ('+String(x.n).replace('.',',')+' '+a.e+')':'');
      if(x.s==='uren')return;if(x.s==='onbetaald'){b=Math.min(b,basis);tel('min',b);l.push({t:naam,b:-b});return}
      if(a.af){tel('inhouding',b);af.push({t:naam,b:b});return}
      if(a.f)tel('overwerk',b);else if(x.s==='commissie'||x.s==='toelage')tel('belast',b);else if(x.s==='onkosten')tel('kosten',b);else tel(x.s,b);
      if(x.s==='jubileum'){var j=JUB.find(function(q){return x.n>=q[0]});tel('jubileumVrij',j?Math.min(b,w.bruto*j[1]):0)}
      l.push({t:naam,b:b,vrij:x.s==='onkosten'})});
    var ln=termijn(S,w,m);if(ln){tel('inhouding',ln);af.push({t:'Aflossing lening',b:ln})}
    var g=function(k){return som[k]||0};
    var r=R.strook({jaar:m.slice(0,4),basis:Math.max(basis-g('min'),0),belast:g('belast'),kind:g('kind'),kinderen:v.kinderen,koers:g('koers'),kosten:g('kosten'),natura:g('natura'),auto:v.auto,woning:v.woning,
      overwerk:g('overwerk'),vakantie:g('vakantie'),vakantieVrij:jaarvrij(S,w,m,'vakantie',g('vakantie')),bonus:g('bonus'),bonusVrij:jaarvrij(S,w,m,'bonus',g('bonus')),jubileum:g('jubileum'),jubileumVrij:g('jubileumVrij'),ineens:g('ineens'),
      apf:v.pensioen==='apf',penW:v.pensioen==='eigen'?v.penW:0,penG:v.pensioen==='eigen'?v.penG:0,zorg:v.zorg.premie,zorgW:v.zorg.deelW,ongeval:v.ongeval,inhouding:g('inhouding'),buiten:v.buiten,vrij:w.vrij});
    r.gewoon=basis;r.regels=l;r.af=af;r.extra=S.extra.filter(function(x){return x.m===m&&x.w===w.id});
    r.extra.forEach(function(x){r.bruto+=x.bruto;r.fiscaal+=x.bruto;r.werkgever+=x.bruto;r.lb+=x.lb;r.aov+=x.aov;r.netto+=x.bruto-x.lb-x.aov;l.push({t:x.wat,b:x.bruto})});
    ['bruto','fiscaal','werkgever','netto'].forEach(function(k){r[k]=rond(r[k])});
    return r;
  }
  var SOM=['lb','aov','bruto','fiscaal','netto','werkgever','penW','penG','zorgW','zorgG','ongeval','inhouding'];
  function lonen(S,m){var t={};SOM.forEach(function(k){t[k]=0});team(S,m).forEach(function(w){var l=loonvan(S,w,m);SOM.forEach(function(k){t[k]=rond(t[k]+l[k])})});return t}

  // Wat de werkgever naast de belasting nog moet overmaken
  function afdracht(S,m){
    var r={};team(S,m).forEach(function(w){var l=loonvan(S,w,m),v=w.af,add=function(k,n,b){if(b)(r[k]=r[k]||{k:k,n:n,b:0,d:H.werkdag(plusM(m,1)+'-15')}).b+=b};
      if(v.pensioen==='apf')add('apf','Algemeen Pensioenfonds',l.penW+l.penG);if(v.pensioen==='eigen')add('pensioen','Eigen pensioenfonds',l.penW+l.penG);
      add('zorg-'+(v.zorg.mij||'onbekend').toLowerCase().replace(/[^a-z0-9]/g,''),'Zorgverzekering'+(v.zorg.mij?', '+v.zorg.mij:''),l.zorgW+l.zorgG);add('ongeval','Ongevallenverzekering',l.ongeval)});
    return Object.keys(r).map(function(k){r[k].b=rond(r[k].b);r[k].betaald=(S.afd[m]||{})[k]||'';return r[k]});
  }

  // Vakantiedagen: 1 per maand in het eerste jaar, daarna 12, 14, 16 en 18 per kalenderjaar (artikel 7 Vakantiewet)
  function verlof(S,w,m){
    var van=mnd(w.begin),st=S.p?mnd(S.p.start):van,rec=0,j0=+w.begin.slice(0,4)+(w.begin.slice(5)==='01-01'?0:1),x=van>st?van:st;
    for(;x<=m;x=plusM(x,1)){if(w.eind&&x>mnd(w.eind))break;if(x===van&&w.begin.slice(8)!=='01')continue;var j=+x.slice(0,4)-j0;rec+=(j<0?12:Math.min(12+2*j,18))/12}
    var op={vakantie:0,ziek:0,bijzonder:0};S.verlof.forEach(function(v){if(v.w===w.id&&(v.s==='vakantie'||v.van.slice(0,4)===m.slice(0,4)))op[v.s]+=v.n});
    return {recht:rond(rec+(w.saldo||0)),op:op.vakantie,over:rond(rec+(w.saldo||0)-op.vakantie),ziek:op.ziek,bijzonder:op.bijzonder};
  }
  function jaaropgave(S,w,j,tot){
    var t={maanden:0};SOM.forEach(function(k){t[k]=0});
    for(var i=1;i<=12;i++){var m=j+'-'+String(i).padStart(2,'0');if(tot&&m>tot)break;var x=team(S,m).find(function(y){return y.id===w.id});if(!x)continue;t.maanden++;var l=loonvan(S,x,m);SOM.forEach(function(k){t[k]=rond(t[k]+l[k])})}
    return t;
  }
  function twijfel(S,m){
    var t=[];team(S,m).forEach(function(w){var n=w.v+' '+w.a,l=muts(S,w,m),v=w.af;
      var c=l.filter(function(x){return CONTROLE.indexOf(x.s)>=0}).map(function(x){return MUT[x.s].n.toLowerCase()});if(c.length)t.push('Loon van '+n+' nakijken: '+c.join(', '));
      if(uurloon(w)<H.MINUUR-.005)t.push('Loon van '+n+' ligt onder het minimumuurloon');
      if(deel(w,m)<1)t.push(n+' werkte een deel van de maand');
      if(v.weet&&v.weet.length)t.push('Uitzoeken voor '+n+': '+v.weet.map(function(k){return k==='zorg'?'ziektekostenverzekering':'pensioen'}).join(' en '));
      if(v.buiten||v.auto||v.woning)t.push('Loon van '+n+' nakijken: '+[v.buiten&&'woont in het buitenland',v.auto&&'auto van de zaak',v.woning&&'vrije woning'].filter(Boolean).join(', '))});
    return t;
  }

  var wieIn=function(S,id,m){var w=team(S,m).find(function(x){return x.id===id});if(!w)fout('Deze medewerker werkte toen niet bij u.');return w};
  Object.assign(D,{
    werknemer:['o',function(S,p,e){var w=persoon(p);if(S.team.some(function(x){return x.idnr===w.idnr&&(!x.eind||x.eind>=w.begin)}))fout('Deze medewerker staat al in uw lijst.');w.id=e.id;w.loon={};if(p.vast){zetVast(w,mnd(w.begin),p.vast);w.bruto=w.loon[mnd(w.begin)]}else w.bruto=geld(p.bruto);S.team.push(w)}],
    persoon:['o',function(S,p){var w=zoek(S.team,p.id),n=persoon(p);['tel','email','adres','bank','rek','tot','saldo'].forEach(function(k){delete w[k]});Object.assign(w,n)}],
    vast:['o',function(S,p){var w=zoek(S.team,p.id),m=maand(p.m);moetOpen(S,m);if(m<mnd(w.begin))m=mnd(w.begin);zetVast(w,m,p.vast||{});delete S.loonklaar[m]}],
    loon:['o',function(S,p){var w=zoek(S.team,p.id),m=maand(p.m);moetOpen(S,m);w.loon[m]=geld(p.bruto);delete S.loonklaar[m]}],
    uitdienst:['o',function(S,p){var w=zoek(S.team,p.id),d=datum(p.datum);if(d<w.begin)fout('Deze datum ligt vóór de eerste werkdag.');w.eind=d}],
    loonmut:['o',function(S,p,e){
      var m=maand(p.m),s=een(p.s,Object.keys(MUT)),w=wieIn(S,p.w,m),a=MUT[s],n=getal(p.n,744),b=geld(p.b);moetOpen(S,m);
      if(s==='uren'&&w.af.soort!=='uur')fout('Deze medewerker heeft een vast maandloon.');
      if(a.e==='bedrag'?!b:!n&&!b)fout(a.e==='bedrag'?'Vul een bedrag in.':'Vul het aantal '+a.e+' in.');
      if(s==='jubileum'&&!n)fout('Vul in hoeveel jaar iemand in dienst is.');
      S.mut.push({id:e.id,m:m,w:p.w,s:s,n:n,b:a.e==='bedrag'||s==='vakantie'?b:0,t:tekst(p.t,60,true)});delete S.loonklaar[m]}],
    loonmutweg:['o',function(S,p){var x=zoek(S.mut,p.id);moetOpen(S,x.m);S.mut=S.mut.filter(function(y){return y!==x});delete S.loonklaar[x.m]}],
    loonklaar:['o',function(S,p,e){var m=maand(p.m);moetOpen(S,m);if(!team(S,m).length)fout('U hebt in deze maand geen medewerkers.');if(p.uit)delete S.loonklaar[m];else S.loonklaar[m]=e.d.slice(0,10)}],
    lening:['o',function(S,p,e){var m=maand(p.van),b=geld(p.b),per=geld(p.per);wieIn(S,p.w,m);moetOpen(S,m);if(!b||!per||per>b)fout('Vul het bedrag en de aflossing per maand in.');S.lening.push({id:e.id,w:p.w,b:b,per:per,van:m,t:tekst(p.t,60,true)});delete S.loonklaar[m]}],
    verlof:['o',function(S,p,e){var v=datum(p.van),t=datum(p.tot||p.van),n=getal(p.n,366);if(t<v)fout('De laatste dag ligt vóór de eerste dag.');if(!n)fout('Vul het aantal werkdagen in.');wieIn(S,p.w,mnd(v));S.verlof.push({id:e.id,w:p.w,s:een(p.s,Object.keys(VERLOF)),van:v,tot:t,n:n})}],
    verlofweg:['o',function(S,p){var x=zoek(S.verlof,p.id);S.verlof=S.verlof.filter(function(y){return y!==x})}],
    afdracht:['o',function(S,p,e){var m=maand(p.m),k=String(p.k);if(!/^[a-z0-9-]{1,80}$/.test(k))fout('Deze keuze bestaat niet.');(S.afd[m]=S.afd[m]||{})[k]=e.d.slice(0,10)}]
  });
  return {brutoVoor:brutoVoor,proefloon:proefloon,TOELAGE:TOELAGE,MUT:MUT,VERLOF:VERLOF,team:team,loonvan:loonvan,lonen:lonen,uurloon:uurloon,dagloon:dagloon,muts:muts,mutbedrag:mutbedrag,afdracht:afdracht,verlof:verlof,jaaropgave:jaaropgave,restlening:restlening,werkdagen:werkdagen,loontwijfel:twijfel};
};
if(typeof module!=='undefined')module.exports=LoonRegels;
