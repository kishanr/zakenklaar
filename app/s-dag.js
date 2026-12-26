// Startscherm: stoplicht, hoogstens drie taken en hoeveel geld echt van de ondernemer is
(window.SCHERMEN=window.SCHERMEN||[]).push(function(q){
  var V=q.V,F=q.F,K=q.K,A=q.A,esc=q.esc,srd=q.srd,dt=q.dt,mn=q.mn,groot=q.groot,vol=q.vol,knop=q.knop,veld=q.veld,doe=q.doe,nu=q.nu,ga=q.ga,ic=q.ic;
  var WEEK=['zondag','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag'];
  var geld=function(b,v){return v&&v!=='srd'?Z.VAL[v]+' '+Math.round(b).toLocaleString('nl-NL'):srd(b)};
  var dagen=function(n){return n===1?'1 dag':n+' dagen'};

  // Het stoplicht. De kleur staat er altijd ook in woorden bij.
  function licht(S){
    var l=Z.stoplicht(S,nu()),w=l.w,k,u;
    if(!w){k='Alles is op orde';u='U hoeft nu niets te regelen voor de belasting.'}
    else if(w.s==='wij'){k=w.laat?'Wij zijn nog bezig met '+mn(w.m):'Alles is op orde';u=w.laat?'De uiterste datum is voorbij. U hoeft zelf niets te doen. Bel ons gerust als u vragen hebt.':'Wij werken aan '+mn(w.m)+'. U hoeft niets te doen.'}
    else if(w.s==='betaal'){k=w.laat?'U bent te laat met betalen':'U moet nog iets betalen';u=(w.laat?'Dit moest op ':'Doe dit uiterlijk op ')+dt(w.d)+'.'}
    else if(w.s==='maand'){k=w.laat?groot(mn(w.m))+' is te laat':groot(mn(w.m))+' is nog niet klaar';u=w.laat?'Doe dit vandaag nog. Te laat kan een boete kosten.':w.d?'U hebt nog tot '+dt(w.d)+'.':'Het kost u maar een paar minuten.'}
    else if(w.s==='grens'){k=w.laat?'U moet zich aanmelden voor de BTW':'U moet zich misschien aanmelden voor de BTW';u='Wij regelen dit voor u.'}
    else{k='Er ontbreekt verkoop';u='Van '+dagen(w.n)+' weten wij niet wat u verkocht.'}
    return '<section class="licht l-'+l.kleur+'"><span class="lamp" aria-hidden="true"><i></i><i></i><i></i></span><div><h2>'+k+'</h2><p>'+u+'</p></div></section>';
  }

  // Eén taak: wat, waarom en wat de ondernemer kan doen. e: dit is de eerste taak en krijgt de blauwe knop
  function taak(S,t,e){
    var g=e?'gr':'gr wit',kn=function(l){return '<p class="knoppen">'+l.join('')+'</p>'},v=function(k,u,b){return '<h2>'+k+'</h2>'+(u?'<p>'+u+'</p>':'')+b};
    var link=function(tekst,a){return knop(tekst,'data-a="'+a+'" data-v="'+esc(t.k)+'"','link blijf')};
    if(t.s==='betaal')return v('Betaal '+srd(t.b),esc(t.n)+'. Uiterlijk '+vol(t.d)+'.',kn([knop('Betalen','data-ga="betalen"',g)]));
    if(t.s==='maand')return t.fase==='open'?v(groot(mn(t.m))+' afmaken','Beantwoord een paar korte vragen. Wij doen de rest.',kn([knop('Beginnen','data-ga="maand"',g)])):t.fase==='akkoord'?v('Bekijk uw belasting van '+mn(t.m),'Klopt het bedrag? Dan geeft u akkoord.',kn([knop('Bekijken','data-ga="maand"',g)])):t.fase==='indienen'?v('Dien de aangifte van '+mn(t.m)+' in',(t.d?'Uiterlijk '+vol(t.d)+'. ':'')+'De bedragen staan voor u klaar.',kn([knop('Bekijk de bedragen','data-ga="maand"',g)])):v('Betaal de belasting van '+mn(t.m),t.d?'Uiterlijk '+vol(t.d)+'. Alles wat u nodig hebt, staat klaar.':'Alles wat u nodig hebt, staat klaar.',kn([knop('Betalen','data-ga="maand"',g)]));
    if(t.s==='dag')return e||A.sub==='dag'?q.dagform(t.d,'Hoeveel hebt u vandaag verkocht?'):v('Vul de verkoop van vandaag in','Eén bedrag is genoeg. Doe dit als u klaar bent met verkopen.',kn([knop('Invullen','data-sub="dag"',g),knop('Wij waren dicht','data-dicht="'+t.d+'"','wit gr')]));
    if(t.s==='grens')return v('Laat ons uw BTW regelen','U verkocht dit jaar '+srd(t.b)+' aan spullen of diensten met BTW. Boven '+srd(Z.GRENS)+' moet u zich meteen aanmelden.',kn([knop('Regel dit voor mij','data-a="grens"',g)]));
    if(t.s==='gemist')return v(t.n===1?'Vul de verkoop van '+dt(t.d,{weekday:'long',day:'numeric',month:'long'})+' in':'Vul nog '+dagen(t.n)+' verkoop in','Weet u het niet precies? Een goede schatting is beter dan niets.',kn([knop('Invullen','data-ga="verkoop"',g)]));
    if(t.s==='telaat')return v(esc(t.wie)+' moet u nog '+geld(t.b,t.valuta)+' betalen','Dit had op '+dt(t.d)+' binnen moeten zijn.',kn([knop('Stuur een herinnering','data-ga="facturen/factuur/'+t.id+'"',g),knop('Is al betaald','data-a="welbetaald" data-v="'+t.id+'"','wit gr')])+'<p>'+link('Vraag het volgende week weer','later')+'</p>');
    // Voorstellen
    var nee=A.sub==='nee:'+t.k,ja=function(x){return knop(x||'Ja','data-a="ja" data-v="'+esc(t.k)+'"',g)},n=knop('Nee','data-a="nee" data-v="'+esc(t.k)+'"','wit gr blijf');
    if(t.s==='vast'||t.s==='weer'){
      var oud=t.m<Z.mnd(nu()),k=oud?'Betaalde u in '+mn(t.m)+' ook '+srd(t.b)+' aan '+esc(t.wie)+'?':'Hebt u '+(t.s==='weer'||t.eerder?'weer ':'')+srd(t.b)+' betaald aan '+esc(t.wie)+'?';
      if(nee)return '<h2>Wat klopt er niet?</h2><form data-f="anders" data-v="'+esc(t.k)+'" class="vorm">'+veld('Ik betaalde '+esc(t.wie)+' een ander bedrag, in SRD','b',{t:'number'})+'<button class="btn">Bewaar dit bedrag</button></form><p class="knoppen">'+knop(oud?'Ik heb in '+mn(t.m)+' niet betaald':'Ik heb nog niet betaald','data-a="'+(oud||t.s==='weer'?'nooit':'later')+'" data-v="'+esc(t.k)+'"','wit blijf')+(t.s==='vast'?knop('Ik betaal dit niet meer','data-a="stopvast" data-v="'+esc(t.k)+'"','wit blijf'):'')+'</p>';
      return v(k,t.s==='weer'?'Dit was vorige maand ook zo. Zegt u Ja, dan vragen wij het voortaan elke maand.':oud||!t.eerder?'Eén tik en het staat erin.':'Net als vorige keer. Eén tik en het staat erin.',kn([ja(),n]))}
    if(t.s==='bon')return v('Hebt u de bon van '+esc(t.wie)+' al?','Die kreeg u de laatste twee maanden ook. Met de bon betaalt u niet te veel belasting.',kn([q.foto(ic('foto')+'Maak een foto','bon',g)])+'<p>'+link('Nog niet','later')+' &nbsp; '+link('Deze maand niet','nooit')+'</p>');
    if(t.s==='factuur')return v('Weer dezelfde factuur voor '+esc(t.wie)+'?','Vorige maand was dit '+geld(t.b,t.valuta)+'. U kunt alles nog bekijken voordat u hem maakt.',kn([knop('Ja, zet hem klaar','data-ga="facturen/nieuw/kopie:'+t.id+'"',g),knop('Nee','data-a="nooit" data-v="'+esc(t.k)+'"','wit gr blijf')]));
    return v('Bent u op '+WEEK[t.dag]+' altijd dicht?','De laatste drie keer was u dicht. Dan vragen wij die dag niet meer om uw verkoop.',kn([ja('Ja, altijd'),knop('Nee','data-a="nooit" data-v="'+esc(t.k)+'"','wit gr blijf')]));
  }

  // Zoveel is echt van u
  function vanu(S){
    var x=Z.echtvanu(S,nu()),kop='<h2>Hoeveel geld is echt van u?</h2>',rij=function(c,t,b,u){return '<div class="post"><span class="vul">'+(c?'<em class="g-'+c+'"></em>':'')+t+(u?'<small>'+u+'</small>':'')+'</span><span class="bed">'+b+'</span></div>'};
    if(!x.genoeg)return '<section class="vak vanu">'+kop+'<p>Vul een week lang uw verkoop in. Dan ziet u hier hoeveel geld echt van u is en hoeveel u opzij moet leggen voor belasting.</p></section>';
    var tijd=x.dagen>=30?'in de afgelopen 30 dagen':'sinds '+dt(x.van),min=x.over<0,d=function(n){return Math.max(n,0)};
    var los=[['Kosten',x.kosten],['Vaste kosten',x.vast],['Personeel',x.loon],['BTW',x.btw],['Belasting op de lonen',x.loonbel],['Belasting op uw winst',x.winstbel]].filter(function(r){return r[1]});
    return '<section class="vak vanu">'+kop+(min?'<p class="reuze">Nu even niets</p><p>Er moet '+srd(-x.over)+' meer uit dan er '+tijd+' binnenkwam. Dat kan komen door een grote inkoop.</p>':'<p class="reuze">'+srd(x.over)+'</p>')+
      '<p>U ontving '+srd(x.ontvangen)+' '+tijd+'. <b>Leg '+srd(x.belasting)+' opzij voor belasting.</b></p>'+
      (min?'':'<div class="deel" aria-hidden="true"><i class="g-uit" style="flex:'+d(x.uit)+'"></i><i class="g-bel" style="flex:'+d(x.belasting)+'"></i><i class="g-ik" style="flex:'+d(x.over)+'"></i></div>')+
      '<div class="lijst">'+rij('uit','Kosten en lonen',srd(x.uit))+rij('bel','Belasting',srd(x.belasting))+(min?'':rij('ik','<b>Echt van u</b>',srd(x.over)))+'</div>'+
      '<details><summary>Hoe komen wij hieraan?</summary><div class="lijst">'+rij('','U ontving',srd(x.ontvangen))+los.map(function(r){return rij('',r[0],'−'+srd(r[1]))}).join('')+'</div><p>Vaste kosten en lonen tellen wij voor één maand.'+(x.winst?'':' Belasting op uw winst rekenen wij erbij na uw eerste hele maand.')+'</p></details>'+
      '<p class="zacht klein">Dit is een schatting en niet uw banksaldo.'+(x.bonnen?' Er '+(x.bonnen===1?'is nog 1 bon':'zijn nog '+x.bonnen+' bonnen')+' niet verwerkt.':'')+'</p></section>';
  }

  V.dag=function(){
    var S=q.S(),d=nu(),l=Z.vandaag(S,d),x=S.dagen[d],toon=l.slice(0,3),rest=l.length-toon.length,wijzig=x&&A.sub==='dag',w=Z.wacht(S).length;
    if(Z.gestopt(S,d))return '<h1>Uw archief</h1><p>U bent gestopt met Zakenklaar. Alles wat u hebt bewaard, vindt u hier terug.</p>'+(l.length?'<h2>Dit staat nog open</h2><ol class="taken">'+toon.map(function(t,i){return '<li>'+taak(S,t,!i)+'</li>'}).join('')+'</ol>':'')+'<p class="knoppen">'+knop(ic('archief')+'Open mijn archief','data-ga="archief"','gr')+knop('Opnieuw beginnen','data-ga="instel/modules"','wit gr')+'</p>';
    return '<h1>'+(l.length?'Dit moet u vandaag doen':'U bent klaar voor vandaag')+'</h1><p class="datum">'+groot(dt(d,{weekday:'long',day:'numeric',month:'long'}))+'</p>'+licht(S)+'<div class="kolom"><div>'+
      (l.length?'<ol class="taken">'+toon.map(function(t,i){return '<li>'+taak(S,t,!i)+'</li>'}).join('')+'</ol>'+(rest?'<p class="zacht">Daarna nog '+rest+(rest===1?' ding.':' dingen.')+' Die ziet u vanzelf.</p>':''):'<section class="vak klaar">'+ic('maand')+'<div><h2>Er is niets meer te doen</h2><p>Tot morgen.</p></div></section>')+
      (wijzig?q.dagform(d,'Hoeveel hebt u vandaag verkocht?'):x?'<p>'+(x.dicht?'Vandaag gesloten.':'Vandaag verkocht: <b>'+srd(x.met+x.zonder)+'</b>'+(x.usd?' en US$ '+x.usd:'')+(x.eur?' en € '+x.eur:'')+'.')+' '+knop('Wijzig','data-sub="dag"','link')+'</p>':'')+
      (w?'<p>'+(w===1?'1 bon is':w+' bonnen zijn')+' bewaard. Wij verwerken '+(w===1?'hem':'ze')+'. '+knop('Bekijk','data-ga="kosten"','link')+'</p>':'')+
      '<section class="snel"><h2>Iets anders doen</h2><div class="knoppen">'+q.foto(ic('foto')+'Foto van een bon','bon','wit')+knop(ic('factuur')+'Factuur maken','data-ga="facturen/nieuw"','wit')+'</div></section></div>'+vanu(S)+'</div>'+
      (q.losseApp()?'':'<div class="stil"><b>Zet Zakenklaar op uw telefoon.</b> '+(A.prompt?'<button class="link" data-do="installeer">Installeer de app</button>':'iPhone: tik op Deel en kies Zet op beginscherm. Android: open het menu en kies App installeren.')+'</div>');
  };

  var zoek=function(k){return Z.voorstellen(q.S(),nu()).find(function(x){return x.k===k})};
  function boek(x,b){
    var vk=x.vk;if(!vk){if(!doe('vastekost',{wie:x.wie,cat:x.cat,bedrag:b,tarief:x.tarief,factuur:x.factuur,van:x.m}))return false;vk=q.S().vaste.slice(-1)[0].id}
    return doe('uitgave',{datum:x.d,wie:x.wie,cat:x.cat,bedrag:b,tarief:x.tarief,factuur:x.factuur,vk:vk},'Bewaard: '+srd(b)+' aan '+x.wie+'.');
  }
  K.ja=function(v){var x=zoek(v);A.sub=null;if(!x)return;
    if(x.s==='dicht')doe('profiel',Object.assign({},q.S().p,{dicht:q.S().p.dicht.concat(x.dag)}),'Bewaard. Op '+WEEK[x.dag]+' vragen wij niets meer.');else boek(x,x.b)};
  K.nee=function(v){A.sub='nee:'+v};
  F.anders=function(g,x,f){var y=zoek(f.dataset.v);if(!y)return;if(!(+g('b')>0)){q.meld('Vul een bedrag in.');return false}if(!boek(y,+g('b')))return false;A.sub=null};
  K.later=function(v){A.sub=null;doe('later',{k:v,tot:Z.plusD(nu(),v.indexOf('telaat')===0?6:2)},v.indexOf('telaat')===0?'Goed. Volgende week vragen wij het weer.':'Goed. Over een paar dagen vragen wij het weer.')};
  K.nooit=function(v){A.sub=null;doe('later',{k:v,tot:Z.plusD(nu(),v.indexOf('dicht')===0?90:60)},'Goed. Wij vragen dit niet meer.')};
  K.stopvast=function(v){var x=zoek(v);A.sub=null;if(x)doe('vastekostweg',{id:x.vk,m:x.m},'Goed. Wij vragen dit niet meer.')};
  K.welbetaald=function(v){doe('factbetaald',{id:v},'Fijn. De factuur staat op betaald.')};
  K.grens=function(){if(doe('vraag',{t:'Ik kom bij de BTW-grens. Kunt u de registratie regelen?',bel:''},'Wij gaan dit voor u regelen.'))doe('later',{k:'grens',tot:Z.plusD(nu(),30)})};
});
