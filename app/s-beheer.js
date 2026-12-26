// Schermen voor de beheerder: bedrijven uitnodigen, prijzen en deals
(window.SCHERMEN=window.SCHERMEN||[]).push(function(q){
  var V=q.V,F=q.F,K=q.K,A=q.A,esc=q.esc,srd=q.srd,dt=q.dt,mn=q.mn,vol=q.vol,knop=q.knop,veld=q.veld,kies=q.kies,keus=q.keus,als=q.als,meld=q.meld,ga=q.ga,nu=q.nu,T=q.T,deal=q.deal;
  var maand=function(){return Z.mnd(nu())},mj=function(m){return mn(m)+' '+m.slice(0,4)};
  // Met een echt account praat dit met de server. In het voorbeeld blijft alles op dit toestel.
  var vbzet=function(){localStorage.setItem('zk-vb',JSON.stringify({tarieven:A.tarieven,acties:A.acties}))};
  function stuur(pad,b,klaar,tekst){
    var af=function(r){if(r&&r.lijst)A.tarieven=r.lijst;if(r&&r.acties)A.acties=r.acties;A.vuil=false;klaar&&klaar(r);q.teken(true);if(tekst)meld(tekst)};
    if(A.echt){q.sync().post(pad,b).then(af).catch(function(x){meld(x.message)});return false}
    try{
      if(pad==='prijzen'){var t=Z.tariefInvoer(b);if(t.van<maand())throw new Error('Kies deze maand of een latere maand.');af({lijst:A.tarieven.filter(function(x){return x.van!==t.van}).concat(t).sort(function(x,y){return x.van<y.van?-1:1})})}
      else if(pad==='prijzen/weg')af({lijst:A.tarieven.filter(function(x){return x.van!==b.van})});
      else if(pad==='acties')af({acties:b.lijst.map(Z.actieInvoer)});
      else if(pad==='uitnodigen')af({code:'VOOR-BEEL-DCOD-E000'});
      vbzet()}catch(x){meld(x.message)}
    return false;
  }
  // Een afspraak bij één bedrijf
  function geef(b,t,p,tekst){
    if(!A.echt){if(q.vb().bij(b,function(){return q.doe(t,p,tekst)}))laad();return}
    q.sync().post('doe?bedrijf='+encodeURIComponent(b),{id:q.nid(),t:t,p:p,d:new Date(Date.now()-108e5).toISOString()}).then(function(){meld(tekst);laad()}).catch(function(x){meld(x.message)});
  }
  var bezig=false;
  function laad(){
    if(A.echt){if(bezig)return;bezig=true;q.sync().api('klanten').then(function(l){bezig=false;A.klanten=l;if(A.scherm==='bedrijven'&&!A.vuil)q.teken()}).catch(function(x){bezig=false;meld(x.message)});return}
    A.klanten=q.vb().lijst().map(function(b){var S=b.S,p=Z.prijs(S,maand(),null,A.tarieven);return {id:b.id,naam:S.p.naam,email:b.email,abo:S.abo,mod:S.mod,netto:p.netto,perJaar:p.perJaar.som,slot:Z.slot(S,nu()),open:Z.archiefopen(S,nu())}}).sort(function(x,y){return x.naam.localeCompare(y.naam,'nl')});
  }
  var kop=function(t,k){return '<div class="kop"><h1>'+t+'</h1>'+(k||'')+'</div>'};
  var stand=function(k){var a=k.abo,d=nu(),s=a.stop;
    if(s)return d<=s.uit?['deels',(d<=s.tot?'Stopt op ':'Gestopt op ')+dt(s.tot,{day:'numeric',month:'short'})]:k.open?['open','Alleen archief']:['telaat','Gestopt'];
    if(a.ja)return ['betaald',a.per==='jaar'?'Betaalt per jaar':'Betaalt per maand'];
    if(a.tot)return k.slot?['telaat','Gratis tijd voorbij']:['open','Gratis tot '+dt(a.tot,{day:'numeric',month:'short'})];
    return ['deels','Nog niet gekozen']};
  var perjaar=function(k){var s=k.abo.stop;return k.abo.per==='jaar'||!!s&&nu()>s.tot};
  var merk=function(s){return '<span class="merk s-'+s[0]+'">'+s[1]+'</span>'};
  var geen=function(){return '<h1>Beheer</h1><p>Alleen een beheerder kan dit zien.</p>'};
  var dealkeuze=function(n){return kies('Deal','deal',[['','Geen deal']].concat((A.acties||[]).map(function(a,i){return [i,esc(a.n)+': '+deal(a)]})),n)};

  V.bedrijven=function(){
    if(!A.beheer)return geen();if(!A.klanten||!A.echt)laad();
    if(A.tab==='nieuw')return uitnodiging();
    var l=A.klanten||[],k=l.find(function(x){return x.id===A.id});if(k)return een(k);
    var bet=l.filter(function(x){return x.abo.ja&&(!x.abo.stop||x.netto)}),som=bet.reduce(function(s,x){return s+(perjaar(x)?x.perJaar/12:x.netto)},0);
    return kop('Bedrijven',knop(q.ic('plus')+'Bedrijf uitnodigen','data-ga="bedrijven/nieuw"'))+(A.klanten?'<p>'+(l.length===1?'1 bedrijf':l.length+' bedrijven')+', '+bet.length+' betalend. Samen ongeveer <b>'+srd(som)+'</b> per maand.</p>':'<p>Laden</p>')+
      (l.length?'<div class="lijst">'+l.map(function(x){return '<button class="post" data-ga="bedrijven/een/'+x.id+'"><span class="vul"><b>'+esc(x.naam)+'</b><small>'+esc(x.email)+(x.abo.actie?', '+esc(x.abo.actie.n):'')+'</small></span><span class="bed">'+(perjaar(x)?srd(x.perJaar)+' per jaar':srd(x.netto)+' per maand')+'<small>'+merk(stand(x))+'</small></span>'+q.ic('pijl')+'</button>'}).join('')+'</div>':A.klanten?q.leegte('Nog geen bedrijven','Nodig een bedrijf uit. U kunt meteen een gratis proefmaand of een deal meegeven.'):'')+'<p class="zacht">De app int geen geld. Gebruik deze bedragen voor uw eigen facturen.</p>';
  };
  function uitnodiging(){
    if(A.code)return '<h1>Uitnodiging klaar</h1><div class="kaart smal"><p>Stuur dit naar <b>'+esc(A.code.email)+'</b>. De code werkt 7 dagen en maar één keer.</p><p class="kenm"><code>'+A.code.code+'</code>'+knop('Kopieer code','data-kopie="'+A.code.code+'"','wit')+'</p><p>'+knop('Kopieer het hele bericht','data-a="codebericht"','blijf')+'</p></div><p>'+knop('Terug naar bedrijven','data-a="codeklaar"','link')+'</p>';
    var n=T().proef;
    return '<p class="terug">'+knop('Terug','data-ga="bedrijven"','link')+'</p><h1>Bedrijf uitnodigen</h1><form data-f="uitnodigen" class="kaart vorm smal">'+veld('E-mailadres van het bedrijf','email',{t:'email',max:120})+keus('Mag dit bedrijf eerst gratis proberen?','gratis',[['ja','Ja'],['nee','Nee, meteen betalen']],n?'ja':'nee')+als('gratis','ja',veld('Hoeveel maanden gratis?','proef',{t:'number',stap:1,v:n||1}))+dealkeuze('')+'<p class="zacht">Na de gratis tijd kiest het bedrijf zelf of het doorgaat. Zonder keuze komt er geen rekening.</p><button class="btn gr">Maak uitnodiging</button></form>';
  }
  F.uitnodigen=function(g){var i=g('deal'),mail=g('email');return stuur('uitnodigen',{email:mail,proef:g('gratis')==='ja'?+g('proef'):0,actie:i===''?null:A.acties[+i]},function(r){A.code={email:mail,code:r.code,proef:g('gratis')==='ja'?+g('proef'):0};A.klanten=null})};
  K.codeklaar=function(){A.code=null;ga('bedrijven')};
  K.codebericht=function(){navigator.clipboard.writeText('Goedendag,\n\nUw uitnodiging voor Zakenklaar staat klaar.'+(A.code.proef?' U probeert het '+(A.code.proef===1?'een maand':A.code.proef+' maanden')+' gratis.':'')+'\n\n1. Open '+location.origin+location.pathname+'\n2. Kies: Ik heb een code gekregen\n3. Vul uw e-mailadres en deze code in: '+A.code.code+'\n\nDe code werkt 7 dagen.').then(function(){meld('Gekopieerd.')},function(){meld('Kopiëren lukte niet.')});return false};
  function een(k){
    var a=k.abo,c=a.actie,van=a.tot&&!a.ja&&a.tot>=nu()?Z.mnd(Z.plusD(a.tot,1)):maand(),ms=[0,1,2,3,4,5].map(function(i){var m=Z.plusM(maand(),i);return [m,mj(m)]});
    return '<p class="terug">'+knop('Terug','data-ga="bedrijven"','link')+'</p><div class="kop"><h1>'+esc(k.naam)+'</h1>'+merk(stand(k))+'</div><div class="kolom"><div><section class="vak"><h2>Prijs nu</h2><p class="reuze">'+(perjaar(k)?srd(k.perJaar)+' per jaar':srd(k.netto)+' per maand')+'</p><p>Modules: '+['basis'].concat(Object.keys(k.mod).filter(function(x){return k.mod[x]})).map(function(x){return Z.MOD[x].n}).join(', ')+'.</p>'+(a.van?'<p>Klant sinds '+mj(a.van)+(a.per==='jaar'?', met '+a.k+'% jaarkorting':'')+'.</p>':'')+(a.stop?'<p>Gestopt per '+vol(a.stop.tot)+'. '+(a.stop.arch?'Het archief blijft open'+(a.stop.eind?' tot en met '+mj(a.stop.eind):', eerste rekening vanaf '+mj(a.stop.av))+', '+(a.stop.b?srd(a.stop.b)+' voor het eerste jaar':'eerste jaar gratis')+'.':'Geen archief gekozen.')+'</p>':'')+'</section>'+
      '<section class="vak"><h2>Deal</h2>'+(c?'<p><b>'+esc(c.n)+'</b><br>'+deal(c)+', vanaf '+mj(c.van)+'.</p><p>'+knop('Stop deze deal','data-a="dealstop" data-v="'+k.id+'"','wit')+'</p>':'<p>Dit bedrijf heeft geen deal.</p>')+'</section></div>'+
      '<div>'+(a.ja?'':'<form data-f="geefproef" data-id="'+k.id+'" class="kaart vorm"><h2>'+(a.tot?'Gratis tijd verlengen':'Gratis laten proberen')+'</h2>'+veld('Hoeveel maanden?','n',{t:'number',stap:1,v:T().proef||1})+'<button class="btn">'+(a.tot?'Verleng':'Geef gratis tijd')+'</button></form>')+
      '<form data-f="geefdeal" data-id="'+k.id+'" class="kaart vorm"><h2>'+(c?'Andere deal geven':'Deal geven')+'</h2>'+((A.acties||[]).length?dealkeuze('')+kies('Vanaf','van',ms,van)+'<button class="btn">Geef deal</button>':'<p>Maak eerst een deal.</p>'+knop('Naar deals','type="button" data-ga="deals"','wit'))+'</form></div></div>';
  }
  F.geefproef=function(g,x,f){geef(f.dataset.id,'proef',{maanden:g('n')},'De gratis tijd is ingesteld.');return false};
  F.geefdeal=function(g,x,f){if(g('deal')===''){meld('Kies een deal.');return false}geef(f.dataset.id,'actie',Object.assign({},A.acties[+g('deal')],{van:g('van')}),'Deal gegeven.');A.vuil=false;return A.echt?false:undefined};
  K.dealstop=function(v){geef(v,'actieweg',{},'Deal gestopt.')};

  V.prijzen=function(){
    if(!A.beheer)return geen();
    var t=T(),h=maand(),later=A.tarieven.filter(function(x){return x.van>h}),ms=[0,1,2,3,4,5,6,7,8,9,10,11,12].map(function(i){var m=Z.plusM(h,i);return [m,(i?'':'Deze maand, ')+mj(m)]}),v=function(l,k,u){return veld(l,k,{t:'number',v:t[k],u:u})};
    return kop('Prijzen')+'<p>Alle prijzen zijn in SRD, zonder BTW. De website en de app gebruiken ze meteen.</p>'+(later.length?'<section class="vak smal"><h2>Staat al klaar</h2><div class="lijst">'+later.map(function(x){return '<div class="post"><span class="vul"><b>Vanaf '+mj(x.van)+'</b><small>Administratie '+srd(x.basis)+', BTW '+srd(x.btw)+', Loonbelasting '+srd(x.loon)+', Inkomstenbelasting '+srd(x.ib)+', Vaste consulent '+srd(x.cons)+'</small></span><span class="bed">'+knop('Verwijder','data-a="tariefweg" data-v="'+x.van+'"','link')+'</span></div>'}).join('')+'</div></section>':'')+
      '<form data-f="tarief" class="vorm smal"><section class="blok"><h2>Per maand</h2><div class="twee">'+v('Administratie','basis','Heeft elk bedrijf.')+v('BTW','btw')+v('Loonbelasting','loon')+v('Inkomstenbelasting','ib')+v('Vaste consulent','cons')+veld('Zakenklaar dient de aangifte in','indien',{t:'number',v:t.indien||0,u:'Komt erbij als een bedrijf ons laat indienen. 0 is niets extra.'})+'</div><div class="twee">'+veld('Aantal medewerkers dat erbij zit','tot',{t:'number',stap:1,v:t.tot})+v('Elke medewerker daarboven','extra')+'</div></section>'+
      '<section class="blok"><h2>Losse prijzen</h2><div class="twee">'+v('Extra vraag aan de consulent','vraag')+v('Hulp bij registreren, eenmalig','registratie')+'</div></section>'+
      '<section class="blok"><h2>Archief na stoppen</h2>'+veld('Prijs per jaar','archief',{t:'number',leeg:1,v:t.archief===null||t.archief===undefined?'':t.archief,u:'Voor wie stopt en zijn administratie bij ons laat staan. Leeg of 0: het eerste jaar is gratis.'})+'</section>'+
      '<section class="blok"><h2>Betalen per jaar</h2>'+veld('Korting in %','jaar',{t:'number',v:t.jaar,u:'Voor wie een heel jaar vooruit betaalt. 0 is geen korting.'})+'<p id="jaarvb" data-na="jaarvb" class="zacht"></p></section>'+
      '<section class="blok"><h2>Gratis proberen</h2>'+veld('Aantal maanden bij een nieuwe uitnodiging','proef',{t:'number',stap:1,v:t.proef,u:'U kunt dit per bedrijf nog wijzigen. 0 is niet gratis.'})+'<label class="vink"><input type="checkbox" name="toonProef"'+(t.toonProef?' checked':'')+'> Laat dit ook op de website zien</label></section>'+
      '<section class="blok"><h2>Vanaf wanneer?</h2>'+kies('Deze prijzen gelden vanaf','van',ms,h)+'<p class="zacht">Wie per jaar heeft betaald, houdt de oude prijs tot het jaar voorbij is.</p></section><button class="btn gr">Bewaar prijzen</button></form>';
  };
  q.NA.jaarvb=function(e){var f=e.closest('form'),g=function(n){return +f.elements[n].value||0},p=(g('basis')+g('btw'))*12;e.textContent='Voorbeeld: Administratie met BTW kost dan '+srd(p*(1-g('jaar')/100))+' per jaar in plaats van '+srd(p)+'.'};
  document.addEventListener('input',function(e){var x=document.getElementById('jaarvb');if(x&&x.closest('form').contains(e.target))q.NA.jaarvb(x)});
  F.tarief=function(g,x){var p={toonProef:x.has('toonProef')};['van','basis','btw','loon','tot','extra','ib','cons','indien','vraag','registratie','archief','jaar','proef'].forEach(function(k){p[k]=g(k)});return stuur('prijzen',p,null,p.van>maand()?'Bewaard. Deze prijzen gelden vanaf '+mj(p.van)+'.':'Bewaard. De nieuwe prijzen gelden nu.')};
  K.tariefweg=function(v){return stuur('prijzen/weg',{van:v},null,'Verwijderd.')};

  V.deals=function(){
    if(!A.beheer)return geen();var l=A.acties||[];
    return kop('Deals')+'<p>Maak hier een deal. Daarna geeft u hem aan een bedrijf, of u stuurt hem mee met een uitnodiging.</p><div class="kolom"><section class="vak"><h2>Uw deals</h2>'+(l.length?'<div class="lijst">'+l.map(function(a,i){return '<div class="post"><span class="vul"><b>'+esc(a.n)+'</b><small>'+deal(a)+'</small></span><span class="bed">'+knop('Verwijder','data-a="dealweg" data-v="'+i+'"','link')+'</span></div>'}).join('')+'</div><p class="zacht">Verwijdert u een deal, dan houden bedrijven die hem al hebben hun afspraak.</p>':'<p>Nog geen deals.</p>')+'</section>'+
      '<form data-f="deal" class="kaart vorm"><h2>Nieuwe deal</h2>'+veld('Naam','n',{max:60,u:'Het bedrijf ziet deze naam.'})+keus('Wat krijgt het bedrijf?','soort',[['pct','Korting in procenten'],['bedrag','Een bedrag korting per maand'],['vast','Een vaste prijs per maand','Voor alle modules samen'],['gratis','Gratis maanden']],'pct')+als('soort','pct',veld('Hoeveel procent?','w',{t:'number'}))+als('soort','bedrag',veld('Hoeveel SRD korting?','w',{t:'number'}))+als('soort','vast',veld('Welke prijs in SRD?','w',{t:'number'}))+
      keus('Hoelang?','duur',[['n','Een aantal maanden'],['altijd','Zolang het bedrijf klant is']],'n')+als('duur','n',veld('Hoeveel maanden?','mnd',{t:'number',stap:1,v:3}))+'<button class="btn gr">Bewaar deal</button></form></div>';
  };
  F.deal=function(g){return stuur('acties',{lijst:(A.acties||[]).concat({n:g('n'),soort:g('soort'),w:g('w'),mnd:g('duur')==='n'?g('mnd'):0})},null,'Deal bewaard.')};
  K.dealweg=function(v){return stuur('acties',{lijst:A.acties.filter(function(x,i){return i!==+v})},null,'Deal verwijderd.')};
});
