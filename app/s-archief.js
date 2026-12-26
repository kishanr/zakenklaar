// Schermen: Betalen, en het archief waarin alles tien jaar terug te vinden is
(window.SCHERMEN=window.SCHERMEN||[]).push(function(q){
  var V=q.V,F=q.F,K=q.K,I=q.I,A=q.A,esc=q.esc,srd=q.srd,cent=q.cent,dt=q.dt,mn=q.mn,groot=q.groot,vol=q.vol,knop=q.knop,kies=q.kies,doe=q.doe,nu=q.nu,ga=q.ga,ic=q.ic;
  var post=function(t,b,u){return '<div class="post"><span class="vul">'+t+(u?'<small>'+u+'</small>':'')+'</span><span class="bed">'+b+'</span></div>'};

  V.betalen=function(){
    var S=q.S(),l=Z.tebetalen(S),t=q.taken(),d=nu(),kan=S.mnd,straks=Z.termijnen(S,d).filter(function(x){var m=(x.u.match(/\d{4}-\d\d/)||[''])[0];return !/loonstaat|Jaaraangifte/.test(x.n)&&!(m&&/BTW|AOV/.test(x.n)&&Z.M(S,m).fase==='klaar')}).slice(0,3);
    var mk=l.map(function(x){return q.betaalkaart(x.b,x.m,kan[x.m])}).join(''),eerst=l.length&&S.taken.every(function(x){return x.betaald||x.d>=l[0].b.d});
    return '<h1>Betalen</h1>'+(l.length||t?'':'<p class="ok">U hoeft nu niets te betalen.</p>')+q.waarheen()+(eerst?mk+t:t+mk)+
      (straks.length?'<h2>Dit komt eraan</h2><div class="lijst">'+straks.map(function(x){return post('<em class="m-'+x.k+'"></em><b>'+x.n+'</b>',dt(x.d)+'<small>'+x.d.slice(0,4)+'</small>',x.u.replace(/\d{4}-\d\d/,function(m){return mn(m)+' '+m.slice(0,4)}))}).join('')+'</div><p class="zacht">Het juiste bedrag en de omschrijving staan hier zodra de aangifte is ingediend. '+knop('Alle datums','data-ga="datums"','link')+'</p>':'')+
      '<details><summary>Hoe werkt betalen?</summary><ol class="stapjes"><li>Open de app van uw bank, of ga naar de balie.</li><li>Neem de naam, het rekeningnummer, het bedrag en de omschrijving over. Overal staat een kopieerknop bij.</li><li>Betaal elke belasting apart. Zo weet de Belastingdienst waarvoor het is.</li><li>Tik daarna op Ik heb betaald en bewaar het bewijs.</li></ol><p>Betaal liever niet op de laatste dag. Het geld moet dan al binnen zijn.</p></details>'+
      '<details><summary>Hoe betaal ik inkomstenbelasting?</summary><p>Naar dezelfde rekening, in vier keer: 15 april, 15 juli, 15 oktober en 31 december. De omschrijving krijgt u na de aangifte in het portaal. Dienen wij voor u in, dan zetten wij het bedrag en de omschrijving hier klaar. Inkomstenbelasting en AOV hebben elk een eigen omschrijving, die voor alle vier de keren hetzelfde blijft.</p></details>'+
      '<details><summary>Ik kan nu niet betalen</summary><p>Wacht niet af. Doe wel op tijd aangifte: een te late aangifte geeft een aparte boete. Over te laat betaalde belasting betaalt u rente en misschien ook een boete.</p><p>'+knop('Vraag de consulent om hulp','data-vraagt="Ik kan mijn belasting niet op tijd betalen. Wat kan ik doen?"','wit')+'</p></details>'+
      '<p>'+knop('Bekijk wat u al betaalde','data-a="alaangifte"','link')+'</p>';
  };

  // Het archief
  var SOORT={bon:['Bonnen','Bon','bon'],factuur:['Facturen','Factuur','factuur'],aangifte:['Belasting','Belasting','btw'],bewijs:['Betaalbewijzen','Betaalbewijs','goed'],loon:['Loonstroken','Loonstroken','mensen'],uitgave:['Uitgaven zonder foto','Uitgave zonder foto','kassa'],brief:['Brieven','Brief','hulp'],oud:['Oude papieren','Oud papier','archief']};
  var WAT=['Bonnen en facturen','Aangifte of aanslag','Bankafschrift','Kasboek of schrift','Contract of iets anders'];
  var geld=function(x){return x.valuta&&x.valuta!=='srd'?Z.VAL[x.valuta]+' '+x.b.toLocaleString('nl-NL'):srd(x.b)};
  var naam=function(x){return x.t||SOORT[x.s][1]};
  // De lijst wordt één keer gemaakt zolang er niets verandert. Zo blijft zoeken snel, ook na tien jaar.
  var bewaard={};
  function alles(){
    var S=q.S();if(bewaard.S===S)return bewaard.l;
    bewaard={S:S,l:Z.archief(S)};bewaard.l.forEach(function(x){x.zoek=[naam(x),SOORT[x.s][1],SOORT[x.s][0],mn(x.m),x.m.slice(0,4),+x.d.slice(8)+' '+mn(x.d.slice(0,7))+' '+x.d.slice(0,4),x.d.split('-').reverse().join('-'),x.b?Math.round(x.b)+' '+Math.round(x.b).toLocaleString('nl-NL')+' '+x.b.toFixed(2).replace('.',','):'',x.nr||'',x.k||''].join(' ').toLowerCase()});
    return bewaard.l;
  }
  var vind=function(z){var w=z.toLowerCase().split(/\s+/).filter(Boolean);return alles().filter(function(x){return w.every(function(y){return x.zoek.indexOf(y)>=0})})};
  function rij(x,kort){
    var a=x.s==='factuur'?'data-ga="facturen/factuur/'+x.id+'"':x.s==='loon'?'data-a="archloon" data-v="'+x.m+'"':'data-ga="archief/'+x.j+'/'+x.id+'"';
    return '<button class="post" '+a+'>'+ic(SOORT[x.s][2])+'<span class="vul"><b>'+esc(naam(x))+'</b><small>'+(x.t&&x.t!==SOORT[x.s][1]?SOORT[x.s][1]+(x.nr?' '+x.nr:'')+', ':'')+(x.s==='loon'||x.s==='aangifte'||x.s==='oud'?(x.s==='oud'?x.j:mn(x.m)+' '+x.j):dt(x.d)+(kort&&x.d.slice(0,4)===x.j?'':' '+x.d.slice(0,4)))+'</small></span>'+(x.b?'<span class="bed">'+geld(x)+'</span>':'')+ic('pijl')+'</button>';
  }
  function rijen(l,permaand){
    var n=A.meer||60,m='',h='';if(!l.length)return '<p>Niets gevonden. Probeer een ander woord, een bedrag of een maand.</p>';
    l.slice(0,n).forEach(function(x){if(permaand&&x.m!==m){h+=(m?'</div>':'')+'<h2>'+groot(mn(x.m))+'</h2><div class="lijst">';m=x.m}h+=rij(x,permaand)});
    return (permaand?h+'</div>':'<div class="lijst">'+h+'</div>')+(l.length>n?'<p>'+knop('Toon meer ('+(l.length-n)+')','data-a="meer"','wit blijf')+'</p>':'');
  }
  K.meer=function(){A.meer=(A.meer||60)+120};
  K.archloon=function(m){ga('personeel/strook/alle');A.m=m};
  K.alaangifte=function(){A.fa='aangifte';ga('archief/'+(alles().filter(function(x){return x.s==='aangifte'})[0]||{j:nu().slice(0,4)}).j)};
  var tel=function(n){return n===1?'1 stuk':n.toLocaleString('nl-NL')+' stukken'};
  var veldzoek=function(){return '<label class="zoek">Zoek in alle jaren<input type="search" id="az" data-live="zoeka" value="'+esc(A.zoek||'')+'" placeholder="Naam, bedrag of maand"></label>'};

  V.archief=function(){
    var j=A.tab;if(j==='oud')return oud();if(A.id)return een();if(/^\d{4}$/.test(j))return jaar(j);
    var l=alles(),per={},h=+nu().slice(0,4);l.forEach(function(x){per[x.j]=(per[x.j]||0)+1});per[h]=per[h]||0;
    return '<h1>Archief</h1><p>Alles wat u in de app doet, wordt hier vanzelf bewaard. U hoeft niets op te bergen. De wet vraagt u om uw administratie tien jaar te bewaren.</p>'+veldzoek()+'<div id="atref">'+(A.zoek?rijen(vind(A.zoek)):'')+'</div><div id="ajaren"'+(A.zoek?' hidden':'')+'><h2>Kies een jaar</h2><div class="lijst">'+
      Object.keys(per).sort().reverse().map(function(y){return '<button class="post" data-ga="archief/'+y+'">'+ic('archief')+'<span class="vul"><b>'+y+'</b><small>'+(+y+10<h?'De tien jaar zijn voorbij':'Bewaren tot en met 31 december '+(+y+10))+'</small></span><span class="bed">'+tel(per[y])+'</span>'+ic('pijl')+'</button>'}).join('')+'</div>'+
      '<section class="vak"><h2>Hebt u nog oude papieren?</h2><p>Maak er foto\'s van en zet ze bij het goede jaar. Dan staat alles bij elkaar.</p><p>'+knop('Zet oude papieren erbij','data-ga="archief/oud"','wit')+'</p></section>'+
      '<section class="vak"><h2>Vraagt de Belastingdienst om uw administratie?</h2><p>Kies het jaar en tik op Download. U krijgt alles in één bestand. Wilt u hulp, vraag het dan ons.</p><p>'+knop('Vraag om hulp','data-vraagt="De Belastingdienst wil mijn administratie zien. Kunt u mij helpen?"','wit')+'</p></section>'+
      '<p class="zacht">Gooi uw papieren bonnen nog niet weg. Wij laten eerst bevestigen dat foto\'s genoeg zijn. Stopt u met Zakenklaar? Download dan eerst elk jaar.</p></div>';
  };
  I.zoeka=function(e){A.zoek=e.value.trim();A.meer=0;document.getElementById('atref').innerHTML=A.zoek?rijen(vind(A.zoek)):'';document.getElementById('ajaren').hidden=!!A.zoek;A.vuil=false};

  function jaar(j){
    var l=alles().filter(function(x){return x.j===j}),sn=Object.keys(SOORT).filter(function(s){return l.some(function(x){return x.s===s})}),f=sn.indexOf(A.fa)>=0?A.fa:'';
    return '<p class="terug">'+knop('Alle jaren','data-ga="archief"','link')+'</p><div class="kop"><h1>'+j+'</h1>'+(l.length?knop('Download heel '+j,'data-a="jaarzip" data-v="'+j+'"','blijf'):'')+'</div>'+
      (l.length?(sn.length>1?'<label class="zoek">Wat zoekt u?<select data-i="fa"><option value="">Alles ('+l.length+')</option>'+sn.map(function(s){return '<option value="'+s+'"'+(s===f?' selected':'')+'>'+SOORT[s][0]+' ('+l.filter(function(x){return x.s===s}).length+')</option>'}).join('')+'</select></label>':'')+rijen(f?l.filter(function(x){return x.s===f}):l,true):'<p>Er staat nog niets in '+j+'.</p>')+
      '<p>'+knop('Zet oude papieren bij '+j,'data-ga="archief/oud/'+j+'"','link')+'</p>';
  }
  I.fa=function(e){A.fa=e.value;A.meer=0;q.teken()};

  // Eén stuk uit het archief
  function een(){
    var S=q.S(),x=alles().find(function(y){return y.id===A.id}),t='<p class="terug nietprint">'+knop('Terug',A.zoek?'data-ga="archief"':'data-ga="archief/'+A.tab+'"','link')+'</p>';if(!x)return t+'<p>Dit staat niet meer in uw archief.</p>';
    var r=[['Soort',SOORT[x.s][1]]];
    if(x.s==='aangifte'){
      r=[['Bedrag',srd(x.b)]];if(x.k)r.push(['Omschrijving bij de betaling',x.k]);if(x.id[0]==='a')r.push(['Ingediend op',vol(x.d)]);if(x.ref)r.push(['Nummer van de bevestiging',esc(x.ref)]);if(x.b>0)r.push(['Betaald op',x.betaald?vol(x.betaald):'Nog niet betaald']);
      var bw=alles().filter(function(y){return y.s==='bewijs'&&y.bij===x.mc&&(x.id[0]==='t'||y.m===x.m)});
      return t+'<h1>'+esc(x.t)+', '+mn(x.m)+' '+x.j+'</h1><div class="lijst smal">'+r.map(function(y){return post(y[0],y[1])}).join('')+'</div>'+(bw.length?'<h2>Betaalbewijs</h2><div class="stuk">'+bw.map(function(y){return q.beeld(y.id,'Betaalbewijs')}).join('')+'</div>':x.betaald?'<h2>Hebt u nog een betaalbewijs?</h2>'+q.bewijs(x.id[0]==='t'?x.mc:x.m+'/'+x.mc):x.b>0?'<p>'+knop('Naar betalen','data-ga="betalen"')+'</p>':'')+(x.mc==='111'?'<p>'+knop('Bekijk de hele aangifte','data-a="archbtw" data-v="'+x.m+'"','link')+'</p>':'')}
    if(x.s!=='oud')r.push(['Datum',vol(x.d)]);else r.push(['Jaar',x.j]);if(x.b)r.push(['Bedrag',cent(x.b)]);if(x.nee)r.push(['Niet gebruikt',esc(x.nee)]);
    var st=S.stukken.find(function(y){return y.id===x.id});
    return t+'<h1>'+esc(naam(x))+'</h1><div class="lijst smal">'+r.map(function(y){return post(y[0],y[1])}).join('')+'</div>'+(x.foto?'<div class="stuk">'+q.beeld(x.id,naam(x))+'</div><p class="knoppen">'+knop('Download deze foto','data-a="archfoto" data-v="'+x.id+'"','wit blijf')+(st&&Z.magweg(S,st,nu())&&(x.s==='oud'||x.s==='bewijs')?knop('Verwijder','data-a="archweg" data-v="'+x.id+'"','link blijf'):'')+'</p>':'<p class="zacht">Hier is geen foto van. Hebt u de bon nog? Bewaar hem dan goed.</p>');
  }
  K.archbtw=function(m){ga('btw');A.m=m};
  K.archfoto=function(id){var x=alles().find(function(y){return y.id===id});q.haalfoto(id).then(function(b){if(!b)throw 0;q.bewaar(bestand(x)+'.jpg',b,'image/jpeg')}).catch(function(){q.meld('De foto kon niet worden opgehaald. Hebt u internet?')});return false};
  K.archweg=function(id,b){if(!b.dataset.zeker){b.dataset.zeker=1;b.textContent='Zeker? Tik nog een keer. De foto is dan echt weg.';return false}var j=A.tab;if(doe('stukweg',{id:id},'Verwijderd.')){Opslag.wegFoto(id);ga('archief/'+j)}};

  function oud(){
    var h=+nu().slice(0,4),l=[];for(var y=h;y>=h-10;y--)l.push([y,y]);
    return '<p class="terug">'+knop('Terug','data-ga="archief"','link')+'</p><h1>Oude papieren erbij zetten</h1><form class="kaart vorm smal">'+kies('Van welk jaar?','jaar',l,A.id||h-1)+kies('Wat is het?','wat',WAT.map(function(x){return [x,x]}))+'<p class="knoppen">'+q.foto(ic('foto')+'Maak een foto','oud','gr')+q.album('oud','','Kies foto\'s','wit gr')+'</p><p class="zacht">U mag veel foto\'s tegelijk kiezen. Deze papieren tellen niet mee voor uw belasting. Loopt u achter met aangiften? '+knop('Vraag dan om hulp','type="button" data-ga="achter"','link')+'</p></form>';
  }

  // Alles van een jaar in één bestand: leesbaar zonder de app, ook over tien jaar
  var schoon=function(t){return String(t).normalize('NFC').replace(/[^\p{L}\p{N} .,&-]/gu,'').replace(/\s+/g,' ').trim().slice(0,50)};
  var bestand=function(x){return (x.s==='oud'?x.j:x.d)+' '+(schoon(naam(x)).replace(/[. ]+$/,'')||SOORT[x.s][1])+(x.b?' SRD '+Math.round(x.b):'')};
  var papier=function(t,h){return '<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><title>'+esc(t)+'</title><style>body{font:16px/1.5 Arial,sans-serif;max-width:52rem;margin:2rem auto;padding:0 1rem;color:#161a2b}table{border-collapse:collapse;width:100%;margin:1rem 0}th,td{text-align:left;padding:.4rem .6rem .4rem 0;border-bottom:1px solid #ccc;vertical-align:top}.r{text-align:right}.twee,.briefkop{display:flex;gap:2rem;justify-content:space-between}.sommen div{display:flex;justify-content:space-between;max-width:26rem}dd{margin:0}.strook{break-after:page;border-top:2px solid #161a2b;margin-top:2rem}</style></head><body>'+h+'</body></html>'};
  function jaarbestanden(j){
    var S=q.S(),l=alles().filter(function(x){return x.j===j}),dub={},uit=[],fotos=[],m0=j+'-01',m1=j+'-12',mv=l.map(function(x){return x.m}).filter(function(m,i,a){return a.indexOf(m)===i}).sort();
    var pad=function(map,x,ext){var n=map+'/'+bestand(x),k=n.toLowerCase();dub[k]=(dub[k]||0)+1;return n+(dub[k]>1?' ('+dub[k]+')':'')+ext};
    l.slice().reverse().forEach(function(x){
      if(x.foto){x.pad=pad(SOORT[x.s][0],x,'.jpg');fotos.push(x)}
      else if(x.s==='factuur'){var f=S.fact.find(function(y){return y.id===x.id});x.pad='Facturen/'+x.nr+' '+(schoon(x.t).replace(/[. ]+$/,''))+'.html';uit.push({naam:x.pad,data:papier('Factuur '+x.nr,window.ZK.factuurvel(S,f).replace(/<div class="logo-f">.*?<\/div>/,''))})}
      else if(x.s==='loon'){x.pad='Loonstroken/'+x.m+'.html';uit.push({naam:x.pad,data:papier('Loonstroken '+mn(x.m)+' '+j,window.ZK.loonvel(S,x.m))})}});
    var a=l.filter(function(x){return x.s==='aangifte'}),w=Z.jaar(S,j,m1<Z.mnd(nu())?m1:Z.mnd(nu())),bl=function(x){return x.valuta&&x.valuta!=='srd'?geld(x):cent(x.b)};
    var doc=function(mis){return papier('Administratie '+j,'<h1>Administratie '+j+'</h1><p><b>'+esc(S.p.naam)+'</b><br>'+esc(S.p.adres)+(S.p.fin?'<br>FIN '+esc(S.p.fin):'')+(S.p.kkf?'<br>KKF '+esc(S.p.kkf):'')+'</p><p>Gemaakt op '+vol(nu())+'. Bewaar deze map tot en met 31 december '+(+j+10)+'. Artikel 30 van de Wet BTW vraagt om tien jaar.</p>'+
      (mis.length?'<p><b>Let op: '+(mis.length===1?'1 foto ontbreekt':mis.length+' foto\'s ontbreken')+' in deze map.</b> Bij de lijst hieronder staat welke.</p>':'')+
      (w.per.length?'<h2>Dit jaar in het kort</h2><table><tr><td>Verkoop, zonder BTW</td><td class="r">'+cent(w.omzet)+'</td></tr><tr><td>Kosten</td><td class="r">'+cent(w.kosten)+'</td></tr><tr><td>Personeel</td><td class="r">'+cent(w.loon)+'</td></tr></table><p>Alle bedragen staan in <a href="Verkoop en kosten.csv">Verkoop en kosten.csv</a>. Dat bestand opent in Excel.</p>':'')+
      (a.length?'<h2>Belasting</h2><table><tr><th>Maand</th><th>Belasting</th><th class="r">Bedrag</th><th>Kenmerk</th><th>Betaald</th></tr>'+a.slice().reverse().map(function(x){return '<tr><td>'+mn(x.m)+'</td><td>'+esc(x.t)+'</td><td class="r">'+cent(x.b)+'</td><td>'+esc(x.k)+(x.ref?'<br>Bevestiging '+esc(x.ref):'')+'</td><td>'+(x.b<=0?'':x.betaald?vol(x.betaald):'Nog niet')+'</td></tr>'}).join('')+'</table>':'')+
      '<h2>Alle stukken</h2>'+mv.map(function(m){return '<h3>'+groot(mn(m))+'</h3><table>'+l.filter(function(x){return x.m===m&&x.s!=='aangifte'}).reverse().map(function(x){return '<tr><td>'+dt(x.d)+'</td><td>'+(x.pad&&mis.indexOf(x.id)<0?'<a href="'+x.pad.split('/').map(encodeURIComponent).join('/')+'">'+esc(naam(x))+'</a>':esc(naam(x))+(x.foto?' <b>(foto ontbreekt)</b>':''))+'</td><td>'+SOORT[x.s][1]+(x.nr?' '+x.nr:'')+'</td><td class="r">'+(x.b?bl(x):'')+'</td></tr>'}).join('')+'</table>'}).join(''))};
    uit.push({naam:'Verkoop en kosten.csv',data:q.csvtekst(m0,m1)});
    return {uit:uit,fotos:fotos,doc:doc};
  }
  K.jaarzip=function(j){
    var b=jaarbestanden(j),mis=[],n=0,wacht=function(){q.ontvangst('<p class="reuze">Even wachten</p><p>'+(b.fotos.length?'Foto '+Math.min(n+1,b.fotos.length)+' van '+b.fotos.length+'. ':'')+'Laat de app open.</p>')};wacht();
    b.fotos.reduce(function(p,x){return p.then(function(){return q.haalfoto(x.id)}).catch(function(){return null}).then(function(f){if(f)b.uit.push({naam:x.pad,data:f});else mis.push(x.id);n++;if(!(n%5))wacht()})},Promise.resolve())
      .then(function(){return zip([{naam:'Begin hier.html',data:b.doc(mis)}].concat(b.uit).map(function(x){return {naam:'Administratie '+j+'/'+x.naam,data:x.data}}))})
      .then(function(z){q.bewaar('Administratie '+j+'.zip',z,'application/zip');q.ontvangst((mis.length?'':'<p class="gelukt">'+ic('goed')+'</p>')+'<h2>'+j+' is gedownload</h2>'+(mis.length?'<p class="waarsch">'+(mis.length===1?'1 foto ontbreekt.':mis.length+' foto\'s ontbreken.')+' Controleer uw internet en download '+j+' daarna opnieuw.</p>':'')+'<p>U vindt het bestand bij uw downloads. Open de map en tik op <b>Begin hier</b>. Bewaar ook een kopie op een computer of usb-stick.</p><p class="knoppen">'+knop('Klaar','data-sluit','gr')+'</p>')})
      .catch(function(x){q.ontvangst('<h2>Dat lukte niet</h2><p>'+esc(x&&x.message||'Er ging iets mis.')+' Probeer het op een computer, of vraag het ons.</p><p class="knoppen">'+knop('Sluiten','data-sluit','gr')+'</p>')});
    return false;
  };
  window.ZK.jaarbestanden=jaarbestanden;
});
