// Meer verzonnen bedrijven voor het voorbeeld, elk met andere modules. Staat na voorbeeld.js.
// Elk bedrijf laat het team iets anders zien: controleren, indienen, een vraag, een brief, achterstand of niets.
(function(V){
  var DICHT=['2026-11-25','2026-12-25','2026-12-26','2027-01-01'],bonnen={};
  V.bedrijven=[{id:'voorbeeld',email:'winkel@voorbeeld.test',log:V.log}];
  function maak(id,email,f){
    var l=[],n=0,h={};
    var add=h.add=function(d,r,t,p){var k=id+'-'+(++n);l.push({id:k,n:n,t:t,r:r,d:d+'T12:00:00Z',p:p,ok:true});return k};
    // De verkoop van elke open dag
    h.dagen=function(van,tot,vrij,f){for(var d=van,i=0;d<=tot;d=Z.plusD(d,1),i++){if(vrij.indexOf(new Date(d+'T00:00:00Z').getUTCDay())>=0)continue;add(d,'o','dag',DICHT.indexOf(d)>=0?{datum:d,dicht:true}:Object.assign({datum:d,met:0,zonder:0,usd:0,eur:0},f(i,d)))}};
    // Een bon met foto. Met x.open moet het team hem nog verwerken.
    h.bon=function(d,wie,wat,tarief,ex,x){
      x=x||{};var s=id+'-bon'+(++n),btw=tarief==='vrij'?0:Math.round(ex*tarief)/100;
      bonnen[s]={kop:wie,l:[x.fin?'FIN '+x.fin:'','Datum '+d.split('-').reverse().join('-'),'',wat,'','Zonder BTW   '+ex.toFixed(2),tarief==='vrij'?'Vrijgesteld van BTW':'BTW '+tarief+'%   '+btw.toFixed(2),'TOTAAL SRD   '+(ex+btw).toFixed(2)]};
      add(d,'o','stuk',{id:s,soort:'bon',m:d.slice(0,7),g:{wie:wie,datum:d,totaal:ex+btw,btw:btw,fin:x.fin||''}});
      if(!x.open)add(d,'c','boek',{stuk:s,datum:d,wie:wie,fin:x.fin||'',soort:x.soort||'inkoop',tarief:tarief,ex:ex,cat:x.cat||'inkoop',jaren:x.jaren,gebruik:x.gebruik||'belast',vraag:!!x.vraag});
      return s};
    h.brief=function(d,kop,regels){var s=id+'-brief'+(++n);bonnen[s]={kop:kop,l:regels};add(d,'o','stuk',{id:s,soort:'brief',m:d.slice(0,7)})};
    h.antw=function(m,d,o){Object.keys(o).forEach(function(k){add(d,'o','antwoord',Object.assign({m:m,k:k},typeof o[k]==='string'?{v:o[k]}:o[k]))});add(d,'o','klaar',{m:m})};
    h.betaald=function(m,d,l){l.forEach(function(c){add(d,'o','betaald',{m:m,mc:c})})};
    f(h);V.bedrijven.push({id:id,email:email,log:l});
  }
  var KOERS=function(h){h.add('2026-11-01','c','koers',{datum:'2026-11-01',usd:38.2,eur:43.9});h.add('2026-12-01','c','koers',{datum:'2026-12-01',usd:38.5,eur:44.2})};

  // Alleen BTW. December staat klaar voor controle, met bonnen die nog moeten worden verwerkt.
  maak('eethuis','eethuis@voorbeeld.test',function(h){
    h.add('2026-11-01','c','proef',{maanden:3});
    h.add('2026-11-01','o','profiel',{naam:'Eethuis Proef',werk:'eten',vorm:'een',btw:'ja',fin:'9000000001',adres:'Proefweg 2, Paramaribo',kkf:'00001',dicht:[1],start:'2026-11-01'});
    h.add('2026-11-01','o','modules',{btw:true});KOERS(h);
    h.dagen('2026-11-01','2027-01-03',[1],function(i){return {met:4800+(i*617)%2600,usd:i%9===4?40:0}});
    h.bon('2026-11-04','Slagerij Voorbeeld','Kip en vlees',10,28500,{fin:'9000000101'});h.bon('2026-11-06','Markt','Groente en rijst','vrij',14200);
    h.bon('2026-11-12','Drankenhandel Test','Frisdrank',10,16800,{fin:'9000000102'});h.bon('2026-11-20','Gasbedrijf Voorbeeld','Gasflessen',10,3900,{cat:'energie',fin:'9000000103'});
    h.antw('2026-11','2026-12-02',{alles:'ja',prive:'nee'});h.add('2026-12-02','o','akkoord',{m:'2026-11'});h.add('2026-12-04','c','ingediend',{m:'2026-11',ref:'VB-11-001'});h.betaald('2026-11','2026-12-10',['111']);
    h.bon('2026-12-03','Slagerij Voorbeeld','Kip en vlees',10,31200,{fin:'9000000101'});h.bon('2026-12-05','Markt','Groente en rijst','vrij',15100);
    h.bon('2026-12-11','Drankenhandel Test','Frisdrank',10,18900,{fin:'9000000102'});h.bon('2026-12-14','Winkel zonder factuur','Borden en bekers',10,2400,{cat:'overig',gebruik:'geen'});
    h.bon('2026-12-11','Drankenhandel Test','Frisdrank',10,18900,{fin:'9000000102',open:true}); // dezelfde bon, twee keer gestuurd
    h.bon('2026-12-18','Gasbedrijf Voorbeeld','Gasflessen',10,4100,{fin:'9000000103',open:true});h.bon('2026-12-22','Slagerij Voorbeeld','Vlees voor de feestdagen',10,22600,{fin:'9000000101',open:true});
    h.antw('2026-12','2027-01-03',{alles:'ja',prive:{v:'ja',b:350}});
  });

  // BTW en loonbelasting. De ondernemer gaf akkoord; het team moet indienen.
  maak('kapsalon','kapsalon@voorbeeld.test',function(h){
    h.add('2026-11-01','o','profiel',{naam:'Kapsalon Test',werk:'dienst',vorm:'een',btw:'ja',fin:'9000000002',adres:'Teststraat 8, Lelydorp',kkf:'00002',dicht:[0,1],start:'2026-11-01'});
    h.add('2026-11-01','o','modules',{btw:true,loon:true});h.add('2026-11-01','o','doorgaan',{per:'maand'});
    var a=h.add('2026-11-01','o','werknemer',{v:'Mila',a:'Proef',idnr:'AA000001',geb:'1996-05-02',g:'V',f:'Kapster',begin:'2026-02-01',vast:{soort:'maand',bruto:14200,uren:40,dpw:5,kinderen:2,pensioen:'apf',toelagen:[{s:'kind',b:250},{s:'vervoer',b:600}]}});
    var b=h.add('2026-11-01','o','werknemer',{v:'Sam',a:'Voorbeeld',idnr:'AA000002',geb:'2001-09-14',g:'M',f:'Leerling-kapper',begin:'2026-06-01',vast:{soort:'uur',uurloon:75,uren:24,dpw:3}});
    h.dagen('2026-11-01','2027-01-02',[0,1],function(i){return {met:3900+(i*431)%2100}});
    var huur=function(d){h.add(d,'o','uitgave',{datum:d,wie:'Huur salon',cat:'huur',bedrag:7000,tarief:'vrij'})};
    huur('2026-11-02');h.bon('2026-11-10','Kappersgroothandel Voorbeeld','Verf en shampoo',10,9400,{fin:'9000000201'});h.bon('2026-11-16','Stroombedrijf Test','Stroom',5,2100,{cat:'energie',fin:'9000000202'});
    h.antw('2026-11','2026-12-02',{alles:'ja',prive:'nee',loon:'ja'});h.add('2026-12-02','o','akkoord',{m:'2026-11'});h.add('2026-12-03','c','ingediend',{m:'2026-11',ref:'VB-11-002'});h.betaald('2026-11','2026-12-05',['121','131','111']);
    huur('2026-12-01');h.bon('2026-12-08','Kappersgroothandel Voorbeeld','Verf en shampoo',10,11300,{fin:'9000000201'});h.bon('2026-12-15','Stroombedrijf Test','Stroom',5,2300,{cat:'energie',fin:'9000000202'});h.bon('2026-12-17','Meubelzaak Proef','Twee kappersstoelen',10,24000,{cat:'investering',jaren:5,fin:'9000000203'});
    h.add('2026-12-30','o','loonmut',{m:'2026-12',w:a,s:'ov150',n:12});h.add('2026-12-30','o','loonmut',{m:'2026-12',w:a,s:'bonus',b:16000,t:'Eindejaarsbonus'});h.add('2026-12-30','o','loonmut',{m:'2026-12',w:b,s:'uren',n:118});h.add('2026-12-30','o','loonmut',{m:'2026-12',w:b,s:'voorschot',b:1500});
    h.add('2026-12-31','o','loonklaar',{m:'2026-12'});h.antw('2026-12','2027-01-02',{alles:'ja',prive:'nee'});h.add('2027-01-03','c','goed',{m:'2026-12'});h.add('2027-01-03','o','akkoord',{m:'2026-12',zelf:false});
  });

  // Alleen inkomstenbelasting: personenvervoer is vrijgesteld van BTW. Er staat een vraag open.
  maak('taxi','taxi@voorbeeld.test',function(h){
    h.add('2026-11-01','o','profiel',{naam:'Taxi Voorbeeld',werk:'personen',vorm:'een',btw:'nee',fin:'9000000003',adres:'Voorbeeldweg 15, Wanica',kkf:'00003',dicht:[0],start:'2026-11-01'});
    h.add('2026-11-01','o','modules',{ib:true});h.add('2026-11-01','o','doorgaan',{per:'maand'});h.add('2026-11-01','c','actie',{n:'Openingsdeal',soort:'pct',w:20,mnd:3,van:'2026-11'});
    h.add('2026-11-01','o','middel',{n:'Auto',d:'2025-03-10',b:210000,jaren:5,rest:30000});
    h.dagen('2026-11-01','2027-01-03',[0],function(i){return {met:1700+(i*269)%900}});
    ['11','12'].forEach(function(m,i){h.bon('2026-'+m+'-07','Tankstation Voorbeeld','Brandstof',10,6200+i*300,{cat:'vervoer',gebruik:'vrij'});h.bon('2026-'+m+'-21','Tankstation Voorbeeld','Brandstof',10,5900+i*400,{cat:'vervoer',gebruik:'vrij'})});
    h.bon('2026-11-13','Verzekeraar Proef','Autoverzekering','vrij',4800,{cat:'verzekering'});h.bon('2026-12-09','Garage Test','Nieuwe remmen',10,5400,{cat:'onderhoud',gebruik:'vrij'});
    h.antw('2026-11','2026-12-01',{alles:'ja',prive:'nee'});h.add('2026-12-01','o','akkoord',{m:'2026-11'});h.antw('2026-12','2027-01-02',{alles:'ja',prive:'nee'});h.add('2027-01-02','o','akkoord',{m:'2026-12'});
    h.add('2026-12-28','c','ib',{j:'2026',verlies:15000,aftrek:0});h.add('2027-01-03','o','vraag',{t:'Ik gebruik mijn auto ook privé. Mag ik alle brandstof meetellen als kosten?',bel:''});
  });

  // Alle modules, met invoer, uitvoer in dollars en een aankoop die misschien privé is.
  maak('import','import@voorbeeld.test',function(h){
    h.add('2026-11-01','o','profiel',{naam:'Importhandel Proef N.V.',werk:'winkel',vorm:'nv',btw:'ja',fin:'9000000004',adres:'Havenweg 100, Paramaribo',kkf:'00004',dicht:[0,6],start:'2026-11-01'});
    h.add('2026-11-01','o','modules',{btw:true,loon:true,ib:true,cons:true});h.add('2026-11-01','o','doorgaan',{per:'jaar',k:10});KOERS(h);
    h.add('2026-11-01','o','werknemer',{v:'Noor',a:'Testpersoon',idnr:'AA000003',geb:'1979-11-30',g:'V',f:'Bedrijfsleider',begin:'2024-01-01',vast:{soort:'maand',bruto:38000,uren:40,dpw:5,pensioen:'apf',auto:420000,zorg:{mij:'Voorbeeldverzekeraar',polis:'0001',premie:1200,deelW:600},toelagen:[{s:'representatie',b:2500},{s:'telefoon',b:450}]}});
    var w=h.add('2026-11-01','o','werknemer',{v:'Dave',a:'Voorbeeld',idnr:'AA000004',geb:'1964-04-18',g:'M',f:'Magazijnchef',begin:'2025-05-01',vast:{soort:'maand',bruto:19500,uren:40,dpw:5,pensioen:'apf'}});
    h.add('2026-11-15','o','lening',{w:w,b:12000,per:2000,van:'2026-11',t:'Lening voor reparatie huis'});
    var k=h.add('2026-11-02','o','klant',{naam:'Hotel Proef',adres:'Testlaan 1, Paramaribo',fin:'9000000301',termijn:30});
    var x=h.add('2026-11-02','o','klant',{naam:'Buyer Example B.V.',adres:'Example Street 1, Georgetown, Guyana',termijn:30});
    var fac=function(d,wie,id,adres,regels,o){return h.add(d,'o','factuur',Object.assign({datum:d,lever:d,vervalt:Z.plusD(d,30),klant:wie,klantId:id,adres:adres,regels:regels},o))};
    h.dagen('2026-11-01','2027-01-03',[0,6],function(i){return {met:15200+(i*1373)%6400}});
    fac('2026-11-11','Hotel Proef',k,'Testlaan 1, Paramaribo',[{wat:'Schoonmaakmiddelen',aantal:40,eenheid:'doos',prijs:1850,tarief:10}],{fin:'9000000301'});
    h.bon('2026-11-05','Douane','Invoer schoonmaakmiddelen',10,142000,{soort:'invoer'});h.bon('2026-11-09','Transportbedrijf Test','Vervoer container',10,18500,{cat:'vervoer',fin:'9000000302'});
    h.antw('2026-11','2026-12-02',{alles:'ja',prive:'nee',loon:'ja'});h.add('2026-12-03','c','goed',{m:'2026-11'});h.add('2026-12-03','o','akkoord',{m:'2026-11'});h.add('2026-12-04','c','ingediend',{m:'2026-11',ref:'VB-11-004'});h.betaald('2026-11','2026-12-07',['121','131','111']);
    fac('2026-12-07','Hotel Proef',k,'Testlaan 1, Paramaribo',[{wat:'Schoonmaakmiddelen',aantal:55,eenheid:'doos',prijs:1850,tarief:10,korting:5},{wat:'Bezorgen',aantal:2,eenheid:'keer',prijs:750,tarief:10}],{fin:'9000000301'});
    fac('2026-12-10','Buyer Example B.V.',x,'Example Street 1, Georgetown, Guyana',[{wat:'Houten kratten',aantal:120,eenheid:'stuk',prijs:22,tarief:0,nul:'goed'}],{valuta:'usd',koers:38.5});
    h.bon('2026-12-04','Douane','Invoer schoonmaakmiddelen',10,168000,{soort:'invoer'});h.bon('2026-12-08','Software Example Inc.','Voorraadprogramma, 1 jaar',10,23100,{soort:'buitendienst',cat:'kantoor'});
    h.bon('2026-12-10','Houtbedrijf Voorbeeld','Houten kratten',10,61000,{fin:'9000000303'});h.bon('2026-12-14','Garage Test','Onderhoud personenauto',10,8800,{cat:'vervoer',gebruik:'geen',fin:'9000000304'});h.bon('2026-12-16','Machinehandel Proef','Heftruck',10,240000,{cat:'investering',jaren:8,fin:'9000000305'});
    var t=h.bon('2026-12-21','Elektronicazaak Voorbeeld','Televisie 65 inch',10,31500,{cat:'overig',vraag:true,fin:'9000000306'}),o={alles:'ja',prive:'nee',loon:'ja'};o['b-'+t]='weet';
    h.antw('2026-12','2027-01-04',o);
  });

  // Alleen Administratie. Weet niet of er BTW moet worden betaald, loopt achter en kreeg een brief.
  maak('timmer','timmer@voorbeeld.test',function(h){
    h.add('2026-11-01','c','proef',{maanden:3});
    h.add('2026-11-01','o','profiel',{naam:'Timmerbedrijf Test',werk:'dienst',vorm:'een',btw:'weet',fin:'9000000005',adres:'Houtweg 3, Commewijne',kkf:'00005',dicht:[0,6],start:'2026-11-01'});h.add('2026-11-01','o','modules',{});
    [['2026-11-06',38000],['2026-11-13',41500],['2026-11-27',52000],['2026-12-04',47000],['2026-12-11',63500],['2026-12-18',58000]].forEach(function(x){h.add(x[0],'o','dag',{datum:x[0],met:x[1]})});
    h.bon('2026-11-05','Houthandel Voorbeeld','Planken en balken',10,46000,{gebruik:'geen',fin:'9000000401'});h.bon('2026-12-03','Houthandel Voorbeeld','Planken',10,51000,{gebruik:'geen',fin:'9000000401'});h.bon('2026-12-16','Gereedschapwinkel Test','Zaagmachine',10,14500,{fin:'9000000402',open:true});
    h.add('2026-12-19','o','achter',{m:['2026-08','2026-09','2026-10'],t:'Ik heb nog een doos met bonnen. Ik weet niet wat ik moest inleveren.'});
    h.brief('2026-12-22','BRIEF, VERZONNEN VOORBEELD',['Datum 14-12-2026','','Aan: Timmerbedrijf Test','','Wij hebben nog geen aangifte','van u ontvangen over','het derde kwartaal van 2026.','','Reageer binnen 30 dagen.']);
  });

  // BTW en loonbelasting. Deze ondernemer dient zelf in, dus het team hoeft niets te doen.
  maak('transport','transport@voorbeeld.test',function(h){
    h.add('2026-11-01','o','profiel',{naam:'Transport Voorbeeld',werk:'goederen',vorm:'een',btw:'ja',fin:'9000000006',adres:'Laadweg 21, Paramaribo',kkf:'00006',dicht:[0],start:'2026-11-01'});
    h.add('2026-11-01','o','modules',{btw:true,loon:true});h.add('2026-11-01','o','doorgaan',{per:'maand'});h.add('2026-11-01','o','indienkeus',{zelf:true});
    h.add('2026-11-01','o','werknemer',{v:'Romy',a:'Test',idnr:'AA000005',geb:'1988-07-21',g:'V',f:'Chauffeur',begin:'2025-01-01',bruto:17500});h.add('2026-11-01','o','werknemer',{v:'Kim',a:'Proef',idnr:'AA000006',geb:'1993-02-08',g:'M',f:'Bijrijder',begin:'2026-03-01',bruto:12800});
    h.dagen('2026-11-01','2027-01-03',[0],function(i){return {met:6400+(i*523)%3100}});
    ['11','12'].forEach(function(m,i){h.bon('2026-'+m+'-06','Tankstation Voorbeeld','Diesel',10,17400+i*900,{cat:'vervoer',fin:'9000000501'});h.bon('2026-'+m+'-19','Bandenzaak Test','Banden en onderhoud',10,8200+i*600,{cat:'onderhoud',fin:'9000000502'})});
    var rond=function(m,d){h.antw(m,d,{alles:'ja',prive:'nee',loon:'ja'});h.add(d,'o','akkoord',{m:m,zelf:true});h.add(d,'o','ingediend',{m:m,deel:'loon',ref:'VB-'+m.slice(5)+'-006'})};
    rond('2026-11','2026-12-03');h.add('2026-12-09','o','ingediend',{m:'2026-11',deel:'btw',ref:'VB-11-007'});h.betaald('2026-11','2026-12-09',['121','131','111']);rond('2026-12','2027-01-04');
  });

  // Tekent een verzonnen bon of brief, zodat het team ook in het voorbeeld de foto kan controleren
  V.bonnen=bonnen;
  V.foto=function(id){
    var b=bonnen[id];if(!b)return Promise.resolve(null);var c=document.createElement('canvas'),x=c.getContext('2d'),y=80;c.width=600;c.height=160+b.l.length*44+70;
    x.fillStyle='#fffdf6';x.fillRect(0,0,c.width,c.height);x.fillStyle='#222';x.font='bold 30px monospace';x.fillText(b.kop,36,y,528);y+=56;x.font='25px monospace';b.l.forEach(function(t){x.fillText(t,36,y,528);y+=44});x.fillStyle='#777';x.font='20px monospace';x.fillText('Verzonnen voorbeeld, geen echte foto',36,c.height-32);
    return new Promise(function(ja){c.toBlob(ja,'image/png')});
  };
})(Voorbeeld);
