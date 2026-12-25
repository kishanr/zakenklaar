// Verzonnen gegevens voor het voorbeeld. Het is in dit voorbeeld maandag 4 januari 2027.
var Voorbeeld=(function(){
  var l=[],n=0,add=function(t,r,p,d){l.push({id:'v'+(++n),n:n,t:t,r:r,d:(d||'2026-12-20')+'T12:00:00Z',p:p,ok:true})};
  add('profiel','o',{naam:'Voorbeeldwinkel',werk:'winkel',vorm:'een',btw:'ja',fin:'1234567890',adres:'Voorbeeldstraat 1, Paramaribo',kkf:'00000',dicht:[0],start:'2026-11-01'},'2026-11-01');
  add('modules','o',{btw:true,loon:true,ib:true,cons:false},'2026-11-01');
  add('factuurinst','o',{bank:'Voorbeeldbank',rek:'000 000 000',tel:'000000',email:'winkel@voorbeeld.test',termijn:14,voet:'Bedankt voor uw bestelling.'},'2026-11-01');
  [['Anja','Voorbeeld','AB123456','1990-03-12','V','Kassamedewerker',12500],['Ravi','Testman','CD234567','1984-08-25','M','Magazijnmedewerker',15800]].forEach(function(w){add('werknemer','o',{v:w[0],a:w[1],idnr:w[2],geb:w[3],g:w[4],f:w[5],begin:'2026-01-01',bruto:w[6]},'2026-11-01')});
  for(var d='2026-11-02',i=0;d<'2027-01-04';d=Z.plusD(d,1),i++){
    if(new Date(d+'T00:00:00Z').getUTCDay()===0||d==='2026-12-17'||d==='2026-12-29')continue;
    if(d==='2026-11-25'||d==='2026-12-25'||d==='2026-12-26'||d==='2027-01-01')add('dag','o',{datum:d,dicht:true},d);
    else add('dag','o',{datum:d,met:6200+(i*733)%2900,zonder:1100+(i*271)%800,usd:0,eur:0},d)}
  var koop=function(d,wie,soort,tarief,ex,gebruik,vraag){add('boek','c',{datum:d,wie:wie,soort:soort,tarief:tarief,ex:ex,gebruik:gebruik,vraag:vraag},d)};
  koop('2026-11-05','Groothandel Voorbeeld','inkoop',10,61000,'belast');koop('2026-11-10','Stroom','inkoop',5,3200,'gemengd');koop('2026-11-12','Rijst en melk','inkoop','vrij',19500,'vrij');
  add('antwoord','o',{m:'2026-11',k:'alles',v:'ja'},'2026-12-02');add('antwoord','o',{m:'2026-11',k:'prive',v:'nee'},'2026-12-02');add('antwoord','o',{m:'2026-11',k:'loon',v:'ja'},'2026-12-02');
  add('klaar','o',{m:'2026-11'},'2026-12-02');add('akkoord','o',{m:'2026-11'},'2026-12-02');add('ingediend','c',{m:'2026-11'},'2026-12-03');
  ['121','131','111'].forEach(function(c){add('betaald','o',{m:'2026-11',mc:c},'2026-12-04')});
  koop('2026-12-04','Groothandel Voorbeeld','inkoop',10,58000,'belast');koop('2026-12-09','Invoer frisdrank','invoer',10,24000,'belast');koop('2026-12-10','Stroom','inkoop',5,3400,'gemengd');koop('2026-12-11','Rijst en melk','inkoop','vrij',21000,'vrij');koop('2026-12-15','Televisie, Elektronicazaak Voorbeeld','inkoop',10,9800,'belast',true);
  // Vanaf hier alleen gegevens die de oude versie nog niet kende. Nummers van gebeurtenissen: v1, v2, enzovoort.
  var id=function(){return 'v'+n},K={},P={},W=l.filter(function(e){return e.t==='werknemer'}).map(function(e){return e.id});
  [['Hotel Voorbeeld','Testweg 12, Paramaribo','2345678901',30],['Bakkerij Proef','Testweg 40, Lelydorp','',14],['Stichting Test','Proefstraat 3, Paramaribo','',14]].forEach(function(k){add('klant','o',{naam:k[0],adres:k[1],fin:k[2],termijn:k[3]},'2026-11-03');K[k[0]]=id()});
  [['Doos frisdrank','product','doos',420,310,10,24,10],['Schoonmaakpakket','product','stuk',650,480,10,6,8],['Bezorgen in Paramaribo','dienst','keer',200,0,10]].forEach(function(p){add('product','o',{naam:p[0],soort:p[1],eenheid:p[2],prijs:p[3],inkoop:p[4],tarief:p[5],volg:!!p[6],voorraad:p[6]||0,min:p[7]||0},'2026-11-03');P[p[0]]=id()});
  var r=function(naam,aantal,prijs,eenheid,korting){return {wat:naam,aantal:aantal,prijs:prijs,eenheid:eenheid,tarief:10,korting:korting||0,product:P[naam]}};
  add('factuur','o',{datum:'2026-12-03',lever:'2026-12-03',vervalt:'2026-12-17',klant:'Bakkerij Proef',adres:'Testweg 40, Lelydorp',klantId:K['Bakkerij Proef'],regels:[r('Schoonmaakpakket',3,650,'stuk')]},'2026-12-03');
  add('factuur','o',{datum:'2026-12-08',lever:'2026-12-08',vervalt:'2027-01-07',klant:'Hotel Voorbeeld',adres:'Testweg 12, Paramaribo',fin:'2345678901',klantId:K['Hotel Voorbeeld'],regels:[r('Doos frisdrank',12,420,'doos',5),r('Bezorgen in Paramaribo',1,200,'keer')]},'2026-12-08');
  var f2=id();add('factbetaling','o',{id:f2,b:3000,datum:'2026-12-18',w:'bank'},'2026-12-18');
  add('factuur','o',{datum:'2026-12-14',lever:'2026-12-14',vervalt:'2026-12-28',klant:'Stichting Test',adres:'Proefstraat 3, Paramaribo',klantId:K['Stichting Test'],regels:[r('Doos frisdrank',4,420,'doos')]},'2026-12-14');add('factbetaling','o',{id:id(),b:1848,datum:'2026-12-20',w:'bank'},'2026-12-20');
  add('offerte','o',{geldig:'2027-01-20',klant:'Hotel Voorbeeld',adres:'Testweg 12, Paramaribo',fin:'2345678901',klantId:K['Hotel Voorbeeld'],regels:[r('Schoonmaakpakket',10,650,'stuk',10),r('Bezorgen in Paramaribo',2,200,'keer')]},'2026-12-21');
  add('vastekost','o',{wie:'Huur winkel',cat:'huur',bedrag:9500,tarief:'vrij',factuur:false,van:'2026-12'},'2026-12-01');add('uitgave','o',{datum:'2026-12-02',wie:'Huur winkel',cat:'huur',bedrag:9500,tarief:'vrij',vk:id()},'2026-12-02');
  add('vast','o',{id:W[0],m:'2026-12',vast:{soort:'maand',bruto:12500,uren:40,dpw:5,kinderen:0,pensioen:'apf',zorg:{mij:'Voorbeeldverzekeraar',polis:'0000',premie:600,deelW:300},toelagen:[]}},'2026-12-01');
  add('loonmut','o',{m:'2026-12',w:W[1],s:'ov150',n:8},'2026-12-28');add('loonmut','o',{m:'2026-12',w:W[1],s:'bonus',b:4000,t:'Eindejaarsbonus'},'2026-12-28');
  add('verlof','o',{w:W[0],s:'vakantie',van:'2026-12-28',tot:'2026-12-30',n:3},'2026-12-15');
  add('koers','c',{datum:'2026-12-01',usd:38.5,eur:44.2},'2026-12-01');
  // Prijzen en deals in het voorbeeld blijven op dit toestel
  var beheer=function(){var x=null;try{x=JSON.parse(localStorage.getItem('zk-vb'))}catch(y){}return x||{tarieven:[Object.assign({},Z.TARIEF,{van:'2026-11',jaar:10})],acties:[{n:'Openingsdeal',soort:'pct',w:20,mnd:3},{n:'Drie maanden gratis',soort:'gratis',w:0,mnd:3}]}};
  return {nu:'2027-01-04',log:l,beheer:beheer};
})();
