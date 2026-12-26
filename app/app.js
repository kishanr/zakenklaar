(function(){
var $=function(s){return document.querySelector(s)},esc=function(t){return String(t===undefined||t===null?'':t).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})};
var srd=function(n){return (n<0?'−':'')+'SRD '+Math.abs(Math.round(n)).toLocaleString('nl-NL')},cent=function(n){return (n<0?'−':'')+'SRD '+Math.abs(n).toLocaleString('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2})};
var dt=function(d,o){return new Intl.DateTimeFormat('nl-NL',Object.assign({timeZone:'UTC'},o||{day:'numeric',month:'long'})).format(new Date(d+'T00:00:00Z'))};
var mn=function(m){return dt(m+'-01',{month:'long'})},groot=function(t){return t[0].toUpperCase()+t.slice(1)},vol=function(d){return dt(d,{day:'numeric',month:'long',year:'numeric'})};
var nid=function(){return crypto.randomUUID()};
var L=[],S=Z.nieuw(),A={echt:false,rol:'o',scherm:'dag',tab:'',id:'',sub:null,urls:{},prompt:null,bedrijf:'',bedrijven:[],sync:'',nummer:0,tarieven:[]};
var nu=function(){return A.echt?new Date(Date.now()-108e5).toISOString().slice(0,10):Voorbeeld.nu};
var tijd=function(){return A.echt?new Date(Date.now()-108e5).toISOString():Voorbeeld.nu+'T12:00:00Z'};
var SOORT={verkoop:'Verkoop',inkoop:'Inkoop in Suriname',invoer:'Invoer via douane',buitengoed:'Goederen uit buitenland, verlegd',buitendienst:'Dienst uit buitenland',exportgoed:'Goederen naar buitenland',exportdienst:'Dienst naar buitenland'};
var RUB=[['1a','Goederen en diensten 10%'],['1b','Goederen en diensten 0%, in Suriname'],['1c','Goederen en diensten 5%'],['1d','Goederen en diensten 25%'],['1e','Privégebruik'],['1f','Vrijgesteld van BTW'],['2a','Goederen naar het buitenland 0%'],['2b','Diensten naar het buitenland 0%'],['3a','Goederen uit het buitenland 10%'],['3b','Goederen uit het buitenland 5%'],['3c','Goederen uit het buitenland 25%'],['3d','Diensten uit het buitenland 10%'],['4a','Totaal verschuldigd'],['4b','Aftrek inkopen in Suriname'],['4c','Aftrek verlegde belasting'],['4d','Aftrek BTW bij invoer'],['4f','Totale aftrek'],['4g','Subtotaal'],['4h','Correctie aftrek vorige maanden'],['4i','Correctie betaling vorige maanden'],['4j','Te betalen']];

// Een handeling uitvoeren, bewaren en later versturen
function doe(t,p,bericht){
  var e={id:nid(),n:Date.now()*100+(A.nummer++%100),t:t,r:A.rol,d:tijd(),p:p};
  try{S=Z.toepas(S,e)}catch(x){meld(x.message);return false}
  L.push(e);Opslag.zet([e]).catch(function(){meld('Bewaren op dit toestel lukte niet.')});
  if(bericht)meld(bericht);if(A.echt)Sync.straks();return true;
}
var tm;function meld(t){$('#melding').textContent=t;$('#melding').className='aan';clearTimeout(tm);tm=setTimeout(function(){$('#melding').className=''},4000)}
var knop=function(t,d,x){return '<button class="btn'+(x?' '+x:'')+'" '+d+'>'+t+'</button>'};
var veld=function(l,n,o){o=o||{};return '<label>'+l+(o.u?'<small>'+o.u+'</small>':'')+'<input name="'+n+'" type="'+(o.t||'text')+'"'+(o.t==='number'?' inputmode="decimal" min="0" step="'+(o.stap||'0.01')+'"':'')+(o.max?' maxlength="'+o.max+'"':'')+(o.v!==undefined&&o.v!==''?' value="'+esc(o.v)+'"':'')+(o.leeg?'':' required')+(o.x||'')+'></label>'};
var kies=function(l,n,o,v){return '<label>'+l+'<select name="'+n+'">'+o.map(function(x){return '<option value="'+x[0]+'"'+(String(x[0])===String(v)?' selected':'')+'>'+x[1]+'</option>'}).join('')+'</select></label>'};
// Grote keuzes in plaats van een keuzelijst: [waarde, tekst, uitleg]
var keus=function(l,n,o,v,u){return '<fieldset class="keus"><legend>'+l+(u?'<small>'+u+'</small>':'')+'</legend>'+o.map(function(x){return '<label><input type="radio" name="'+n+'" value="'+x[0]+'" required'+(String(x[0])===String(v)?' checked':'')+'><span>'+x[1]+(x[2]?'<small>'+x[2]+'</small>':'')+'</span></label>'}).join('')+'</fieldset>'};
// Een blok dat alleen meedoet bij een bepaald antwoord. Verborgen velden worden niet verstuurd.
var als=function(n,w,h){return '<div data-als="'+n+'='+w+'">'+h+'</div>'};
function toon(f){f.querySelectorAll('[data-als]').forEach(function(b){var p=b.dataset.als.split('='),e=f.querySelector('[name="'+p[0]+'"]:checked')||f.querySelector('select[name="'+p[0]+'"]'),ja=!!e&&!e.disabled&&p[1].split('|').indexOf(e.value)>=0;b.hidden=!ja;b.querySelectorAll('input,select,textarea').forEach(function(x){x.disabled=!ja})})}
// Een formulier in stappen: elke stap is een <section data-stap="kop">
var stappen=function(naam,l,klaar,x){return '<form data-f="'+naam+'" class="vorm stappen" data-stapnu="0" novalidate'+(x||'')+'><p class="stapnr" aria-live="polite"></p>'+l.map(function(s){return '<section class="blok" data-stap><h2>'+s[0]+'</h2>'+s[1]+'</section>'}).join('')+'<p class="knoppen">'+knop('Terug','type="button" data-a="stapterug"','wit gr blijf')+'<button class="btn gr" data-klaartekst="'+klaar+'"></button></p></form>'};
function stap(f,n){var l=f.querySelectorAll('[data-stap]');f.dataset.stapnu=n;l.forEach(function(s,i){s.hidden=i!==n});f.querySelector('.stapnr').textContent='Stap '+(n+1)+' van '+l.length;f.querySelector('[data-a=stapterug]').hidden=!n;var b=f.querySelector('[data-klaartekst]');b.textContent=n<l.length-1?'Verder':b.dataset.klaartekst;f.querySelectorAll('[data-na]').forEach(function(e){NA[e.dataset.na]&&NA[e.dataset.na](e)})}
var goed=function(b){return Array.from(b.querySelectorAll('input,select,textarea')).every(function(x){return x.disabled||x.reportValidity()})};
var T=function(){return Z.tarief(A.tarieven,Z.mnd(nu()))}; // de prijzen van nu
var bijv=function(b){return b?' data-bij="'+esc(b)+'"':''}; // bij welke betaling of welk jaar een foto hoort
var foto=function(tekst,soort,x,bij){return '<label class="btn '+(x||'')+'">'+tekst+'<input class="verborgen" type="file" accept="image/*" capture="environment" data-foto="'+soort+'"'+bijv(bij)+'></label>'};
var album=function(soort,bij,tekst,x){return '<label class="'+(x?'btn '+x:'link')+'">'+(tekst||'Kies foto\'s van uw toestel')+'<input class="verborgen" type="file" accept="image/*" multiple data-foto="'+soort+'"'+bijv(bij)+'></label>'};
var beeld=function(id,alt){if(A.urls[id])return '<img src="'+A.urls[id]+'" alt="'+esc(alt)+'">';haal(id);return '<span class="geenfoto" data-beeld="'+esc(id)+'">Foto laden</span>'};
var haalfoto=function(id){return Opslag.haalFoto(id).then(function(b){return b||(A.echt?Sync.foto(id):Voorbeeld.foto(id))})};
var bezig={};function haal(id){if(bezig[id])return;bezig[id]=true;haalfoto(id).then(function(b){if(!b)throw 0;A.urls[id]=URL.createObjectURL(b);document.querySelectorAll('[data-beeld="'+id+'"]').forEach(function(x){var i=new Image();i.src=A.urls[id];i.alt='Foto';x.replaceWith(i)})}).catch(function(){document.querySelectorAll('[data-beeld="'+id+'"]').forEach(function(x){x.textContent='Geen foto op dit toestel'});bezig[id]=false})}
// Opent een foto groot, ook als hij nog niet is geladen
function toonfoto(id){var open=function(){$('#grootfoto img').src=A.urls[id];$('#grootfoto').showModal()};if(A.urls[id])return open();Opslag.haalFoto(id).then(function(b){return b||(A.echt?Sync.foto(id):Voorbeeld.foto(id))}).then(function(b){if(!b)throw 0;A.urls[id]=URL.createObjectURL(b);open()}).catch(function(){meld('Deze foto kan nu niet worden geladen.')})}

var actief=function(){return Z.actief(S,nu())};
var MINMND=Math.ceil(Z.MINUUR*40*52/12);
var V={};
V.profiel=function(){
  var p=S.p||{btw:'',dicht:[0],werk:'',vorm:'een'},D=['Zondag','Maandag','Dinsdag','Woensdag','Donderdag','Vrijdag','Zaterdag'],team=A.rol==='c';
  var naam=veld('Naam van uw bedrijf','naam',{v:p.naam,max:100}),werk=keus('Wat past het best?','werk',Object.keys(Z.WERK).map(function(k){return [k,Z.WERK[k].n]}),p.werk),
    dagen='<fieldset><legend>Op welke dagen bent u altijd dicht?</legend>'+D.map(function(d,i){return '<label class="vink"><input type="checkbox" name="dicht" value="'+i+'"'+((p.dicht||[]).includes(i)?' checked':'')+'> '+d+'</label>'}).join('')+'</fieldset>',
    btw=keus('Betaalt u nu al elke maand BTW?','btw',[['ja','Ja'],['nee','Nee'],['weet','Weet ik niet','Wij zoeken het gratis voor u uit']],p.btw,'BTW is belasting die in uw verkoopprijs zit.'),
    nv=keus('Staat er N.V. bij de naam van uw bedrijf?','vorm',[['een','Nee, of weet ik niet'],['nv','Ja, of het is een stichting']],p.vorm);
  if(!S.p&&!team)return '<h1>Welkom bij Zakenklaar</h1><p>Vier korte vragen. Dit doet u één keer. U kunt alles later nog wijzigen.</p>'+stappen('profiel',[['Hoe heet uw bedrijf?',naam],['Wat doet u?',werk],['Wanneer bent u open?',dagen],['Nog twee vragen',btw+nv]],'Beginnen');
  return (team?'':'<h1>Mijn bedrijf</h1>')+'<form data-f="profiel" class="vorm">'+naam+'<h2>Voor op uw facturen</h2>'+eigenvelden(p,true)+'<h2>Over uw bedrijf</h2>'+werk+dagen+btw+(team?veld('BTW vanaf maand','btwVan',{t:'month',leeg:1,v:p.btwVan,u:'Leeg is vanaf het begin.'}):'')+nv+'<button class="btn gr">Bewaar</button></form>';
};
function eigenvelden(p,leeg){return veld('Adres van uw bedrijf','adres',{v:p.adres,leeg:leeg,max:160})+veld('Uw belastingnummer (FIN)','fin',{v:p.fin,leeg:leeg,max:10,u:'10 cijfers. Het staat bovenaan elke brief van de Belastingdienst.',x:' inputmode="numeric" pattern="[0-9]{10}" title="10 cijfers"'})+veld('Uw KKF-nummer','kkf',{v:p.kkf,leeg:leeg,max:20,u:'Het staat op uw uittreksel van de Kamer van Koophandel.'})}
function dagform(d,kop){
  var x=S.dagen[d]||{},w=Z.WERK[S.p.werk],b=Z.metBtw(S)&&w.tarief!=='vrij';
  var som=(x.met||0)+(x.zonder||0);
  return '<form data-f="dag" data-datum="'+d+'" class="kaart vorm"><h2>'+kop+'</h2>'+veld('Alles bij elkaar, in SRD','met',{t:'number',v:som||'',leeg:1,u:'Contant, pin en overboekingen samen.'})+(w.gemengd&&b?'<details'+(x.zonder?' open':'')+'><summary>Zat daar ook rijst, brood, melk of eieren bij?</summary>'+veld('Voor hoeveel ongeveer?','zonder',{t:'number',v:x.zonder||'',leeg:1,u:'Dit is vrijgesteld van BTW. Vult u niets in, dan rekenen wij over alles BTW en betaalt u misschien te veel.'})+'</details>':'')+'<details'+(x.usd||x.eur?' open':'')+'><summary>Kreeg u ook dollars of euro\'s?</summary>'+veld('Dollars','usd',{t:'number',v:x.usd||'',leeg:1})+veld('Euro\'s','eur',{t:'number',v:x.eur||'',leeg:1})+'<p class="zacht">Tel dit niet mee bij het bedrag in SRD. Wij rekenen het om.</p></details><p class="knoppen"><button class="btn gr">Bewaar</button><button type="button" class="btn wit gr" data-dicht="'+d+'">Wij waren dicht</button></p></form>';
}
function taken(tot){return S.taken.filter(function(x){return !x.betaald&&(!tot||x.d<=tot)}).map(function(x){return betaalblok(x.n,x.b,x.d,x.k,x.t,'data-taak="'+x.id+'"')}).join('')}
// Eén betaling: precies de velden die de bank vraagt, elk met een kopieerknop
function betaalblok(n,b,d,k,t,af){
  var rij=function(l,w,c,u){return '<div class="post"><span class="vul"><small>'+l+'</small><b class="nr">'+w+'</b>'+(u?'<small>'+u+'</small>':'')+'</span>'+(c?knop('Kopieer','data-kopie="'+c+'" aria-label="Kopieer '+l.toLowerCase()+'"','wit sm'):'')+'</div>'};
  return '<div class="kaart bet"><h2>'+esc(n)+'</h2><p>Uiterlijk '+vol(d)+(d<nu()?'. <b class="rood">Deze datum is voorbij.</b>':'')+'</p>'+(t?'<p>'+esc(t)+'</p>':'')+'<div class="lijst">'+rij('Bedrag',Number.isInteger(b)?srd(b):cent(b),b)+(k?rij('Omschrijving',k,k,'Dit is het betalingskenmerk. Neem het precies over.'):'<div class="post"><span class="vul"><small>Omschrijving</small>'+(af.indexOf('data-taak')===0?'Hebt u een aanslag? Neem dan het nummer van de aanslag over. Zet er anders uw FIN bij en waarvoor u betaalt.':'Uw FIN ontbreekt. Vul die in bij Mijn bedrijf.')+'</span></div>')+'</div><p class="knoppen">'+knop('Ik heb betaald',af,'gr')+knop('Laat iemand anders betalen','data-a="stuurdoor" data-v="'+esc([n.replace(/\|/g,' '),b,d,k||''].join('|'))+'"','wit gr blijf')+'</p></div>'}
// Waar het geld heen moet. De ondernemer kiest één keer zijn bank en ziet daarna alleen nog dat nummer.
function waarheen(){
  var b=Z.BANK[S.bank],O=Z.ONTVANGER,bron='<p class="zacht klein">Dit zijn de nummers van de <a href="'+O.bron+'" target="_blank" rel="noopener">Belastingdienst</a>, nagekeken op '+vol(O.nagekeken)+'. Belt of mailt iemand u een ander nummer? Betaal dan niet en vraag het ons.</p>',c=function(t,l){return knop('Kopieer','data-kopie="'+t+'" aria-label="Kopieer '+l+'"','wit sm')};
  if(!S.bank||A.sub==='bank')return '<form data-f="bank" class="kaart vorm"><h2>Hoe wilt u betalen?</h2>'+kies('Bij welke bank betaalt u?','bank',[['','Kies uw bank']].concat(Object.keys(Z.BANK).map(function(k){return [k,Z.BANK[k].n]}).concat([['kas','Ik betaal contant bij het belastingkantoor']])),S.bank)+'<p class="zacht">U kiest dit één keer. Daarna ziet u meteen het goede rekeningnummer.</p><button class="btn gr">Verder</button></form>';
  var anders=knop('Ik betaal anders','data-sub="bank"','link');
  if(S.bank==='kas')return '<section class="kaart"><h2>Hier betaalt u</h2><p><b>Ontvangkantoor der Directe Belastingen</b><br>Van Sommelsdijckstraat 27, Paramaribo</p><p>Maandag tot en met donderdag 07.30 tot 14.00 uur, vrijdag tot 13.00 uur. Rond feestdagen sluit de kassa eerder. Bel bij twijfel 1960, toestel 305.</p><p>Laat bij de kassa het bedrag en de omschrijving hieronder zien. Vraag altijd om een bewijs.</p><p>Woont u in Nickerie of Commewijne? Bel dan eerst of u op het kantoor daar kunt betalen.</p><p>'+anders+'</p></section>';
  return '<section class="kaart"><h2>Maak het geld over naar</h2><div class="lijst"><div class="post"><span class="vul"><small>Naam</small><b class="nr">'+O.naam+'</b></span>'+c(O.naam,'naam')+'</div><div class="post"><span class="vul"><small>Rekening bij '+b.n+'</small><b class="nr">'+b.r+'</b></span>'+c(b.r.replace(/\D/g,''),'rekeningnummer')+'</div>'+(b.contant?'<div class="post"><span class="vul"><small>Stort u contant bij deze bank? Gebruik dan</small><b class="nr">'+b.contant+'</b></span>'+c(b.contant.replace(/\D/g,''),'rekeningnummer voor contant geld')+'</div>':'')+'</div><p>Dit nummer is voor alle belastingen hetzelfde. Betaal elke belasting apart, met de eigen omschrijving. '+anders+'</p>'+bron+'</section>'}
var losseApp=function(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone};
function grens(j){if(Z.metBtw(S)||j.belast<Z.GRENS*.7)return '';return '<div class="waarsch"><p><b>'+(j.belast>Z.GRENS?'U bent over de BTW-grens':'U komt dicht bij de BTW-grens')+'</b></p><p>U verkocht dit jaar '+srd(j.belast)+' aan belaste goederen of diensten. Boven '+srd(Z.GRENS)+' moet u zich meteen registreren voor de BTW.</p>'+knop('Regel dit voor mij','data-vraagt="Ik kom bij de BTW-grens. Kunt u de registratie regelen?"','wit')+'</div>'}
function balk(n,z){return '<ol class="stap" aria-label="Voortgang">'+(z?['Vragen','Akkoord','Indienen','Betalen']:['Vragen','Akkoord','Betalen']).map(function(x,i){return '<li class="'+(i<n?'af':i===n?'nu':'')+'"'+(i===n?' aria-current="step"':'')+'>'+x+'</li>'}).join('')+'</ol>'}
function bedragen(p,m){
  var som=p.reduce(function(s,x){return s+x.b},0),a=mnd1(Z.plusM(m,-1)),v=a.reduce(function(s,x){return s+x.b},0);
  return '<p class="reuze">'+(som<0?'U krijgt ':'U betaalt ')+srd(Math.abs(som))+(som<0?' terug':'')+'</p>'+(a.length&&p.length?'<p>Vorige maand was dit '+srd(v)+'.</p>':'')+'<div class="lijst">'+p.map(function(x){return '<div class="post"><span><b>'+x.n+'</b><small>'+x.u+'</small></span><span class="bed">'+srd(x.b)+'<small>uiterlijk '+dt(x.d)+'</small></span></div>'}).join('')+'</div>';
}
var mnd1=function(m){return Z.M(S,m).bedragen||[]};
function betaalkaart(b,m,x){var k=Z.kenmerk(S,b,m),o=x.betaald[b.mc];if(!o)return betaalblok(b.n+' over '+mn(m)+' '+m.slice(0,4),b.b,b.d,k,'','data-betaald="'+b.mc+'" data-m="'+m+'"');return '<div class="kaart bet"><div class="rij"><h2>'+b.n+'</h2><b class="groot">'+srd(b.b)+'</b></div>'+(o?'<p class="ok">Betaald op '+dt(o)+'</p>'+bewijs(m+'/'+b.mc):'')+'</div>'}
// Foto of schermafdruk van het betaalbewijs, bij de goede betaling
function bewijs(bij){var p=bij.split('/'),er=S.stukken.some(function(y){return y.bij===p[p.length-1]&&(p.length<2||y.m===p[0])});return er?'<p>Het betaalbewijs staat in uw archief.</p>':'<p class="knoppen">'+foto('Foto van het bewijs','bewijs','wit',bij)+album('bewijs',bij,'Kies een schermafdruk','wit')+'</p>'}
// Wat indienen door Zakenklaar per maand extra kost. 0: er is nog geen prijs ingesteld
var indienprijs=function(){return Z.prijs(S,Z.mnd(nu()),null,A.tarieven).tarief.indien||0};
var wiedient=function(v){var b=indienprijs();return keus('Wie dient de aangifte in?','zelf',[['0','Zakenklaar dient in','U hoeft alleen nog te betalen.'+(b?' Dit kost '+srd(b)+' per maand extra, zonder BTW.':'')],['1','Ik doe het zelf','U neemt de bedragen over in het portaal van de Belastingdienst.'+(b?' Dit kost niets extra.':'')]],v?'1':'0')};
// De ondernemer dient zelf in: elk vak in de volgorde van het portaal, met een kopieerknop
function zelfindienen(m,x){
  var kp=function(n,w){return n?'<button type="button" class="kopie" data-kopie="'+n+'" aria-label="Kopieer '+w+', '+n+'">'+n.toLocaleString('nl-NL')+ic('kopie')+'</button>':'0'},c=function(n){return knop('Kopieer','data-kopie="'+n+'"','wit sm')};
  var u=x.bedragen.filter(function(b){return b.mc!=='111'}),b=x.bedragen.find(function(y){return y.mc==='111'}),portaal='<a href="https://portaal.belastingdienst.sr/OPO/" target="_blank" rel="noopener">portaal van de Belastingdienst</a>',eerste=Z.delen(x).filter(function(k){return !x.deel[k]})[0];
  var klaar=function(k,n){return '<form data-f="ingediend" data-m="'+m+'" data-deel="'+k+'" class="vorm">'+veld('Nummer van de bevestiging','ref',{leeg:1,max:60,u:'Dit mag u leeg laten.'})+'<button class="btn gr'+(k===eerste?'':' wit')+'">Ik heb de '+n+' ingediend</button></form>'};
  var wh=0;return '<p>Neem de bedragen hieronder over in het '+portaal+'. Tik op een bedrag om het te kopiëren.</p>'+Z.delen(x).map(function(k){
    var btw=k==='btw',l=btw?[b]:u,n=btw?'BTW-aangifte':'aangifte loonbelasting',h='<h2>'+(btw?'BTW':'Loonbelasting en AOV')+'</h2>';
    if(x.deel[k])return '<section class="kaart">'+h+'<p class="ok">Ingediend op '+dt(x.deel[k].d)+'</p></section>'+(l.some(function(y){return y.b>0&&!x.betaald[y.mc]})&&!wh++?waarheen():'')+l.filter(function(y){return y.b>0}).map(function(y){return betaalkaart(y,m,x)}).join('');
    h+='<p><b>Uiterlijk '+vol(l[0].d)+'</b>, indienen en betalen.</p>';
    if(btw){var R=x.rub;return '<section class="kaart zelf">'+h+'<ol class="stapjes"><li>Log in en kies een nieuwe BTW-aangifte.</li><li>Kies de maand '+mn(m)+' '+m.slice(0,4)+'.</li><li>Neem de bedragen over. Vul ook de nullen in.</li></ol><div class="scroll"><table><thead><tr><th>Vak</th><th class="r">Omzet</th><th class="r">BTW</th></tr></thead><tbody>'+RUB.map(function(q){var o=R.omzet[q[0]],s=/4[afgj]/.test(q[0]);return '<tr'+(s?' class="som"':'')+'><td><b>'+q[0]+'</b> '+q[1]+'</td><td class="r">'+(q[0][0]==='4'?'':kp(o||0,'omzet '+q[0]))+'</td><td class="r">'+(q[0]==='1f'||q[0][0]==='2'?'':kp(R.belasting[q[0]]||0,'BTW '+q[0]))+'</td></tr>'}).join('')+'</tbody></table></div><p>Staat bij 4j hetzelfde bedrag als in het portaal? Klik daar dan op <b>Voltooien</b>. Pas dan is uw aangifte ingediend.</p>'+klaar(k,n)+'</section>'}
    var j=Z.lonen(S,m);return '<section class="kaart zelf">'+h+'<ol class="stapjes"><li>Log in en kies een nieuwe aangifte voor de loonbelasting.</li><li>Kies de maand '+mn(m)+' '+m.slice(0,4)+'.</li><li>Neem de bedragen over.</li></ol><div class="lijst">'+[['Aantal medewerkers',Z.team(S,m).length],['Belast loon, samen',Z.R.af(j.fiscaal)]].concat(u.map(function(y){return [y.n,y.b]})).map(function(y){return '<div class="post"><span class="vul">'+y[0]+'</span><span class="bed">'+y[1].toLocaleString('nl-NL')+(y[1]&&y[0]!=='Aantal medewerkers'?' '+c(y[1]):'')+'</span></div>'}).join('')+'</div>'+klaar(k,n)+'</section>'}).join('')+
  '<details class="erbij"><summary>Lukt het niet?</summary><p>Stel ons een vraag bij Hulp, of kies hieronder.</p><p class="knoppen">'+(Object.keys(x.deel).length?'':knop('Laat Zakenklaar het doen','data-tochwij="'+m+'"','wit')+knop('Er klopt iets niet','data-sub="fout"','wit'))+knop('Naar Hulp','data-ga="hulp"','wit')+'</p>'+(indienprijs()&&!Object.keys(x.deel).length?'<p class="zacht">Laat u het ons doen, dan kost dat '+srd(indienprijs())+' per maand extra, zonder BTW.</p>':'')+'</details>';
}
V.maand=function(){
  var m=actief(),x=Z.M(S,m),h='<h1>'+groot(mn(m))+' regelen</h1>',q;
  if(m===Z.mnd(nu())){var t=Z.termijnen(S,nu())[0];return h+'<p class="ok">U bent helemaal bij.</p><p>'+groot(mn(m))+' loopt nog. Vul elke dag uw verkoop in en maak foto\'s van uw bonnen. Vanaf '+dt(Z.plusM(m,1)+'-01')+' vraagt de app u om akkoord.</p>'+(S.taken.some(function(x){return !x.betaald})?'<h2>Nog te betalen</h2>'+waarheen()+taken():'')+'<h2>Tot nu toe</h2>'+bedragen(Z.posten(S,m),m)+eerder()}
  if(x.fase==='open'){
    var n=Z.nog(S,m,nu()),tot=Z.vragen(S,m,nu()).length;h+=balk(0)+(x.bericht?'<p class="waarsch">Bericht van Zakenklaar: '+esc(x.bericht)+'</p>':'');
    if(!n.length)return h+'<div class="kaart"><h2>Dat was alles</h2><p>Wij maken nu uw overzicht.</p>'+knop('Maak mijn overzicht','data-klaar="'+m+'"','gr')+'</div>';
    q=n[0];var kop='<small>Vraag '+(tot-n.length+1)+' van '+tot+'</small>';
    if(A.sub==='prive')return h+'<form data-f="prive" data-m="'+m+'" class="kaart vorm"><h2>Voor welk bedrag ongeveer?</h2>'+veld('Bedrag in SRD','b',{t:'number',u:'Wat u er zelf voor betaalde, zonder BTW.'})+'<button class="btn gr">Verder</button></form>';
    if(A.sub==='alles')return h+'<div class="kaart"><h2>Maak een foto van de rest</h2><p class="knoppen">'+foto('Maak een foto','bon','gr')+knop('Dit was alles','data-antw="ja" data-k="alles"','wit gr')+'</p>'+album('bon')+'</div>'+strip(m);
    if(q.k==='dagen')return h+'<div class="kaart">'+kop+'<h2>'+q.t+'</h2><p>'+q.u.slice(0,6).map(function(d){return dt(d,{weekday:'long',day:'numeric',month:'long'})}).join(', ')+(q.u.length>6?' en '+(q.u.length-6)+' andere dagen':'')+'</p><p class="knoppen">'+knop('Vul de verkoop in','data-dagm="'+m+'"','gr')+knop('Wij waren dicht','data-antw="dicht" data-k="dagen"','wit gr')+'</p></div>';
    return h+'<div class="kaart">'+kop+'<h2>'+esc(q.t)+'</h2><p>'+esc(q.u)+'</p><p class="knoppen">'+q.o.map(function(o,i){return knop(o[1],'data-antw="'+o[0]+'" data-k="'+esc(q.k)+'"','gr'+(i?' wit':''))}).join('')+'</p></div>';
  }
  if(x.fase==='controle')return h+balk(1)+'<div class="kaart"><h2>'+(Z.wacht(S,m).length?'Wij verwerken uw bonnen':'Onze consulent kijkt even mee')+'</h2><p>U hoeft niets te doen. Uw overzicht verschijnt hier zodra het klaar is.</p><p><b>Dit kost u niets extra.</b></p></div>'+(A.echt?'':'<p class="stil">In dit voorbeeld: kies bovenaan Zakenklaar-team om de controle te doen.</p>')+eerder();
  if(x.fase==='akkoord'||x.fase==='indienen'&&x.zelf){
    if(A.sub==='fout'&&!Object.keys(x.deel||{}).length)return h+'<form data-f="fout" data-m="'+m+'" class="kaart vorm"><h2>Wat klopt er niet?</h2><label>Schrijf het kort op<textarea name="t" rows="3" maxlength="300" required></textarea></label><button class="btn gr">Verstuur</button></form>';
    if(x.fase==='indienen')return h+balk(2,true)+zelfindienen(m,x)+eerder();
    var p=Z.posten(S,m);return h+balk(1)+(p.length?bedragen(p,m):'<p class="reuze">U hoeft over '+mn(m)+' niets aan te geven.</p>')+'<details><summary>Hoe komt u aan dit bedrag?</summary>'+uitleg(m)+'</details>'+(x.gezien?'<p class="ok">Gecontroleerd door onze consulent.</p>':'')+(p.length?'<form data-f="akkoord" data-m="'+m+'" class="vorm">'+wiedient(S.zelf)+'<p class="knoppen"><button class="btn gr">Akkoord, dit klopt</button>'+knop('Er klopt iets niet','type="button" data-sub="fout"','wit gr')+'</p></form>':'<p class="knoppen">'+knop('Akkoord','data-akkoord="'+m+'"','gr')+knop('Er klopt iets niet','data-sub="fout"','wit gr')+'</p>');
  }
  if(x.fase==='indienen')return h+balk(2)+'<div class="kaart"><h2>Wij dienen uw aangiften in</h2><p>Daarna staan hier uw betaalgegevens.</p></div>'+(A.echt?'':'<p class="stil">In dit voorbeeld: kies Zakenklaar-team en meld de aangifte als ingediend.</p>')+eerder();
  return h+balk(x.zelf?3:2,x.zelf)+'<p class="reuze">Alleen nog betalen</p>'+waarheen()+x.bedragen.filter(function(b){return b.b>0}).map(function(b){return betaalkaart(b,m,x)}).join('')+eerder();
};
function uitleg(m){var b=Z.btw(S,m),o=b.omzet,x=b.belasting,r=[['U verkocht',srd(Z.omzet(S,m))]];if(Z.metBtw(S,m))r.push(['BTW die klanten aan u betaalden',srd(x['4a'])],['BTW die u zelf betaalde en terugkrijgt','−'+srd(x['4f'])],['BTW voor de Belastingdienst',srd(x['4j'])]);if(o['1f']&&Z.metBtw(S,m))r.push(['Verkoop die is vrijgesteld',srd(o['1f'])]);return '<div class="lijst">'+r.map(function(y){return '<div class="post"><span>'+y[0]+'</span><span class="bed">'+y[1]+'</span></div>'}).join('')+'</div>'}
function eerder(){var l=Object.keys(S.mnd).filter(function(m){return S.mnd[m].fase==='klaar'}).sort().reverse();return l.length?'<h2>Eerdere maanden</h2><div class="lijst">'+l.map(function(m){var x=S.mnd[m];return '<div class="post"><span><b>'+groot(mn(m))+' '+m.slice(0,4)+'</b><small>'+(x.bedragen.length?'Ingediend':'Afgerond')+' op '+dt(x.ingediendOp.slice(0,10))+'</small></span><span class="bed">'+srd(x.bedragen.reduce(function(s,b){return s+b.b},0))+'<small>'+(!x.bedragen.length?'Geen aangifte nodig':x.bedragen.every(function(b){return b.b<=0||x.betaald[b.mc]})?'Betaald':'Nog te betalen')+'</small></span></div>'}).join('')+'</div>':''}
function strip(m){var l=S.stukken.filter(function(x){return x.soort!=='oud'&&(!m||x.m===m)}).slice().reverse().slice(0,40);return l.length?'<ul class="fotos">'+l.map(function(x){return '<li>'+beeld(x.id,x.g.wie||'Foto')+'<b>'+esc(x.soort==='brief'?'Brief':x.soort==='bewijs'?'Betaalbewijs':x.g.wie||'Bon')+'</b>'+(x.g.totaal?'<span>'+srd(x.g.totaal)+'</span>':'')+'<small>'+(x.nee?'Niet bruikbaar: '+esc(x.nee):x.af?'Verwerkt':x.soort==='bewijs'?'Bewaard':'In behandeling')+'</small>'+(Z.magweg(S,x,nu())?knop('Verwijder','data-weg="'+x.id+'" aria-label="Verwijder foto van '+vol(x.d)+'"','link'):'')+'</li>'}).join('')+'</ul>':'<p class="zacht">Nog geen foto\'s.</p>'}
var Q=function(zoek){var w=(zoek||'').toLowerCase().split(/\s+/).filter(function(x){return x.length>2});return VRAGEN.filter(function(q){var t=(q.v+' '+q.a+' '+(q.z||'')+' '+GROEP[q.g]).toLowerCase();return w.every(function(x){return t.includes(x)})})};
var antwoord=function(q){return '<details><summary>'+esc(q.v)+'</summary><p>'+q.a.replace('href="aangifte.html','href="../aangifte.html')+'</p>'+(q.w?'<p class="bron">'+q.w.map(function(w){return '<a href="'+BRON[w[1]]+'" target="_blank" rel="noopener">'+esc(w[0])+'</a>'}).join('<br>')+'</p>':'')+'</details>'};
function hulplijst(z){var l=Q(z);return z?(l.length?l.slice(0,12).map(antwoord).join(''):'<p>Geen antwoord gevonden. Stel uw vraag hieronder.</p>'):VRAGEN.filter(function(q){return q.top}).map(antwoord).join('')}
V.hulp=function(){
  var g=Z.gratis(S,nu()),p=Z.vragenrecht(S);
  return '<h1>Hulp</h1><div class="lijst menu">'+[['achter','Ik loop achter','Oude maanden alsnog regelen'],['bezwaar','Bezwaar maken','Tegen een boete of aanslag'],['machtiging','Machtiging','Zodat wij voor u mogen indienen']].map(function(x){return '<button class="post" data-ga="'+x[0]+'"><span><b>'+x[1]+'</b><small>'+x[2]+'</small></span>'+ic('pijl')+'</button>'}).join('')+'</div><h2>Vragen en antwoorden</h2><label class="zoek">Zoek een antwoord<input type="search" id="zoek" placeholder="Bijvoorbeeld: boete"></label><div id="treffers">'+hulplijst('')+'</div><p><a href="../vragen.html">Alle vragen en wetten</a></p>'+
  '<h2>Vraag het onze consulent</h2><p>'+(S.mod.cons?'Uw vragen zitten bij de module Vaste consulent.':g?'U hebt dit'+(p.per==='maand'?'e ':' ')+p.per+' nog <b>1 gratis vraag</b>.':'Uw gratis vraag is gebruikt. Een extra vraag kost <b>'+srd(T().vraag)+'</b>.')+'</p><form data-f="vraag" class="vorm"><label>Uw vraag<textarea name="t" rows="3" maxlength="500" required>'+esc(A.vraagt||'')+'</textarea></label>'+veld('Liever gebeld worden?','bel',{t:'tel',leeg:1,max:30,u:'Vul dan uw telefoonnummer in.'})+'<button class="btn gr">'+(g?'Stuur gratis':'Stuur voor '+srd(T().vraag))+'</button></form>'+
  S.vragen.slice().reverse().map(function(q){return '<div class="kaart"><p><b>'+esc(q.t)+'</b></p><p>'+(q.a?esc(q.a):'<span class="zacht">'+(q.bel?'Wij bellen u.':'U krijgt hier antwoord.')+'</span>')+'</p></div>'}).join('');
};
V.achter=function(){
  var h=Z.mnd(nu()),l=[],m=Z.plusM(h,-1);for(var i=0;i<12;i++,m=Z.plusM(m,-1))l.push(m);
  if(S.achter)return '<h1>Uw oude maanden</h1>'+(S.achter.plan?'<div class="kaart"><h2>Het plan van onze consulent</h2><p>'+esc(S.achter.plan)+'</p></div>':'<div class="kaart"><h2>Wij gaan ermee aan de slag</h2><p>U gaf '+S.achter.m.length+(S.achter.m.length===1?' maand':' maanden')+' door. De consulent maakt eerst een plan. U hoeft nu niets te doen.</p></div>')+'<p>Hebt u nog oude bonnen of schriften? '+foto('Maak een foto','bon','wit')+'</p>';
  return '<h1>U loopt achter? Dat lossen we op</h1><p>Hoe eerder u aangifte doet, hoe lager de boete meestal is. Welke maanden zijn niet ingediend?</p><form data-f="achter" class="vorm"><fieldset class="mnden"><legend>Kies de maanden</legend>'+l.map(function(m){return '<label class="vink"><input type="checkbox" name="m" value="'+m+'"> '+mn(m)+' '+m.slice(0,4)+'</label>'}).join('')+'</fieldset><div id="boete" aria-live="polite"></div><label>Wilt u iets uitleggen?<textarea name="t" rows="3" maxlength="500"></textarea></label><button class="btn gr">Vraag om hulp</button></form>';
};
V.bezwaar=function(){
  var b=A.brief;if(b)return '<p class="nietprint knoppen">'+knop('Print of bewaar als pdf','data-do="print"')+knop('Kopieer tekst','data-do="brieftekst"','wit')+knop('Wijzig','data-do="briefweg"','wit')+'</p><article class="factuur" id="brieftekst"><p>'+esc(S.p.naam)+'<br>'+esc(S.p.adres)+'<br>FIN '+esc(S.p.fin)+'</p><p>Aan de Belastingdienst, afdeling Bezwaren<br>Van Sommelsdijckstraat 27, Paramaribo</p><p>'+vol(nu())+'</p><p><b>Onderwerp: bezwaarschrift</b></p><p>Geachte heer, mevrouw,</p><p>Ik maak bezwaar tegen de '+esc(b.wat)+' met nummer '+esc(b.nr)+', gedagtekend '+vol(b.datum)+', over '+esc(b.tijdvak)+'. Het gaat om een bedrag van '+cent(+b.bedrag)+'.</p><p>De reden van mijn bezwaar is:</p><p class="reden">'+esc(b.reden)+'</p><p>Ik verzoek u de '+esc(b.wat)+' te herzien. Ik verzoek u ook mij te horen voordat u beslist, als u mijn bezwaar niet volledig toewijst.</p><p>Hoogachtend,</p><p class="hand">Naam en handtekening</p></article><p class="nietprint">Stuur de brief met een kopie van de aanslag of boete naar <a href="mailto:bezwaren@belastingdienst.sr">bezwaren@belastingdienst.sr</a>. Of breng hem langs en vraag een bewijs van ontvangst. <b>Bezwaar maken betekent niet altijd dat u mag wachten met betalen.</b></p>';
  return '<h1>Bezwaar maken</h1><p>U hebt hiervoor 60 dagen vanaf de datum op de brief. Bij loonbelasting is dat twee maanden. Wij maken de brief, u leest hem na en stuurt hem op.</p>'+(!S.p.fin||!S.p.adres?'<div class="waarsch"><p>Vul eerst uw adres en FIN in.</p>'+knop('Vul aan','data-ga="instel/bedrijf"')+'</div>':'<form data-f="bezwaar" class="vorm">'+kies('Waartegen?','wat',[['boete','Een boete'],['aanslag','Een aanslag']])+veld('Nummer op de brief','nr',{max:40})+veld('Datum op de brief','datum',{t:'date'})+veld('Over welke maand of welk jaar?','tijdvak',{max:60})+veld('Bedrag in SRD','bedrag',{t:'number'})+'<label>Waarom klopt het niet?<textarea name="reden" rows="5" maxlength="2000" required placeholder="Bijvoorbeeld: ik heb op 14 november betaald. Het betaalbewijs zit erbij."></textarea></label><button class="btn gr">Maak de brief</button></form>')+'<p>'+knop('Laat de consulent dit doen','data-vraagt="Kunt u mij helpen met een bezwaar?"','link')+'</p>';
};
V.machtiging=function(){return '<p class="nietprint knoppen">'+knop('Print of bewaar als pdf','data-do="print"')+'</p><p class="nietprint waarsch">Dit is een concept. Een jurist moet de tekst nog goedkeuren. In het portaal van de Belastingdienst kunt u een machtiging ook online registreren.</p><article class="factuur"><h1>Machtiging</h1><p>Ondergetekende:</p><p>Naam: ______________________________<br>Bedrijf: '+esc(S.p.naam)+'<br>Adres: '+esc(S.p.adres||'______________________________')+'<br>FIN: '+esc(S.p.fin||'______________________________')+'</p><p>machtigt Zakenklaar om namens dit bedrijf:</p><ul><li>aangiften in te dienen bij de Belastingdienst, steeds na akkoord van de ondernemer op het bedrag</li><li>informatie op te vragen en brieven te ontvangen over deze aangiften</li></ul><p>Deze machtiging geeft geen recht om te betalen of geld op te nemen. De ondernemer kan haar op elk moment schriftelijk intrekken.</p><p>Plaats en datum: ______________________________</p><p class="hand">Handtekening</p></article><p class="nietprint">Print en onderteken dit. Maak daarna een foto: '+foto('Foto van de machtiging','bewijs','wit')+'</p>'};
V.gegevens=function(){return '<h1>Mijn gegevens</h1><p>Uw administratie is van u. U moet haar tien jaar bewaren. In het archief vindt u alles terug, per jaar en met foto\'s.</p><p class="knoppen">'+knop('Naar mijn archief','data-ga="archief"','gr')+knop('Download mijn administratie','data-do="csv"','wit gr')+knop('Technische kopie','data-do="json"','wit gr')+'</p><p class="zacht">De administratie opent in Excel. De technische kopie heeft geen foto\'s.</p>'+(A.echt?'<p>'+knop('Uitloggen','data-do="uit"','wit')+'</p>':'<h2>Voorbeeld opnieuw beginnen</h2><p>Hiermee verdwijnen uw proefgegevens en foto\'s van dit toestel.</p><p>'+knop('Begin opnieuw','data-do="opnieuw"','wit')+'</p>')};

// Schermen voor het team
var alles=function(){return Object.keys(S.mnd).sort()};
function verwerk(x){
  var g=x.g,t=g.btw&&g.totaal?Math.round(g.btw/(g.totaal-g.btw)*100):10;if([5,10,25].indexOf(t)<0)t=10;var ex=g.totaal?g.btw?g.totaal-g.btw:g.totaal/(1+t/100):'';
  return '<div class="verwerk"><button class="kaal" data-groot="'+x.id+'" aria-label="Bekijk foto groot">'+beeld(x.id,'Bon')+'</button><div><form data-f="boek" data-id="'+x.id+'" class="vorm">'+(g.totaal?'<p class="zacht">Gelezen totaal: '+cent(g.totaal)+(g.btw?', BTW '+cent(g.btw):', geen BTW gevonden')+'. Controleer met de foto.</p>':'')+veld('Leverancier','wie',{v:g.wie,max:60})+'<div class="twee">'+veld('Datum op de bon','datum',{t:'date',v:g.datum||x.d})+veld('FIN leverancier','fin',{v:g.fin,leeg:1,max:20})+veld('Bedrag zonder BTW','ex',{t:'number',v:ex?ex.toFixed(2):''})+kies('Munt','valuta',[['srd','SRD'],['usd','US$'],['eur','Euro']])+kies('Tarief','tarief',[[10,'10%'],[5,'5%'],[25,'25%'],[0,'0%'],['vrij','Vrijgesteld, of geen BTW op de bon']],t)+kies('Soort','soort',Object.keys(SOORT).slice(1).map(function(k){return [k,SOORT[k]]}))+'</div>'+kies('Waarvoor?','cat',Object.keys(Z.CAT).map(function(k){return [k,Z.CAT[k]]}))+kies('Mag de BTW worden afgetrokken?','gebruik',[['belast','Ja, voor verkoop met BTW, ook 0%'],['gemengd','Deels, voor de hele zaak'],['vrij','Nee, voor vrijgestelde verkoop'],['geen','Nee, uitgesloten of geen goede factuur']],Z.WERK[S.p.werk].gemengd?'gemengd':'belast')+'<label class="vink"><input type="checkbox" name="vraag"> Vraag of dit zakelijk is</label><button class="btn">Verwerk bon</button></form><form data-f="nee" data-id="'+x.id+'" class="vorm klein">'+veld('Niet bruikbaar? Schrijf waarom','t',{max:200})+'<button class="btn wit">Wijs af</button></form></div></div>';
}
function loonx(m){var l=Z.team(S,m);return '<h3>Extra loon verwerken</h3>'+S.extra.filter(function(x){return x.m===m}).map(function(x){var w=l.find(function(y){return y.id===x.w});return '<p>'+esc((w?w.v+': ':'')+x.wat)+', '+srd(x.bruto)+' '+knop('Verwijder','data-xweg="'+x.id+'"','link')+'</p>'}).join('')+'<form data-f="loonextra" data-m="'+m+'" class="vorm">'+kies('Medewerker','w',l.map(function(w){return [w.id,esc(w.v+' '+w.a)]}))+veld('Wat','wat',{max:60,u:'Bijvoorbeeld bonus of overwerk.'})+'<div class="twee">'+veld('Extra bruto','bruto',{t:'number'})+veld('Loonbelasting hierover','lb',{t:'number'})+veld('AOV hierover','aov',{t:'number'})+'</div><button class="btn wit">Voeg toe</button></form>'}
V.werk=function(){
  if(!A.bedrijf){var kl=A.echt?A.bedrijven:VB.lijst().map(function(b){return {id:b.id,naam:b.S.p.naam,mod:b.S.mod,taken:Z.teamtaken(b.S)}}).sort(function(a,b){return b.taken.length-a.taken.length||a.naam.localeCompare(b.naam,'nl')});return '<h1>Klanten</h1>'+(A.echt?'':'<p>Verzonnen bedrijven, elk met andere modules. Open er een en kies daarna bovenaan Ondernemer. Dan ziet u hetzelfde bedrijf zoals de ondernemer.</p>')+'<div class="lijst menu">'+(kl.length?kl.map(function(b){return '<button class="post" data-bedrijf="'+esc(b.id)+'"><span><b>'+esc(b.naam)+'</b><small>'+(b.taken.length?esc(b.taken.join(', ')):'Niets te doen')+'</small><small class="mods-k">'+modnamen(b.mod)+'</small></span>'+ic('pijl')+'</button>'}).join(''):'<p>Er zijn nog geen klanten.</p>')+'</div>'}
  if(!S.p)return '<h1>Werklijst</h1><p>Deze klant heeft het bedrijf nog niet ingevuld.</p>'+terugk();
  var bon=S.stukken.filter(function(x){return x.soort==='bon'&&!x.af}),br=S.stukken.filter(function(x){return x.soort==='brief'&&!x.af}),v=S.vragen.filter(function(q){return !q.a}),c=alles().filter(function(m){return S.mnd[m].fase==='controle'}),i=alles().filter(function(m){return S.mnd[m].fase==='indienen'&&!S.mnd[m].zelf}),h='';
  if(S.p.btw==='weet'){var js=Z.jaar(S,nu().slice(0,4),Z.mnd(nu()));h+='<div class="kaart"><h2>Zoek uit of deze klant BTW moet betalen</h2><p>Verkoop met BTW-tarief dit jaar in de app: '+srd(js.belast)+' in '+js.maanden+(js.maanden===1?' maand':' maanden')+'. De grens is '+srd(Z.GRENS)+' per jaar. Zet het antwoord hieronder bij Bedrijfsprofiel aanpassen.</p></div>'}
  c.forEach(function(m){var w=S.boek.filter(function(q){return q.m===m&&q.weetniet});h+='<div class="kaart"><h2>Controleer '+mn(m)+'</h2><ul>'+Z.twijfels(S,m).map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul>'+'<h3>Bedragen die de ondernemer krijgt te zien</h3><div class="lijst">'+Z.posten(S,m).map(function(b){return '<div class="post"><span class="vul">'+b.n+'</span><span class="bed">'+srd(b.b)+'</span></div>'}).join('')+'</div><p>'+knop('Bekijk de specificatie','data-a="naarcijfers" data-v="'+m+'"','wit')+'</p>'+w.map(function(q){return '<p><b>'+esc(q.wie)+'</b></p><p class="knoppen">'+knop('Zakelijk','data-besl="" data-id="'+q.id+'"','wit')+knop('Privé','data-besl="1" data-id="'+q.id+'"','wit')+'</p>'}).join('')+(w.length||Z.wacht(S,m).length?'<p class="zacht">Verwerk eerst de open punten.</p>':'<form data-f="goed" data-m="'+m+'" class="vorm"><details><summary>Correctie vorige maanden</summary>'+veld('4h, aftrek','h',{leeg:1,max:12})+veld('4i, betaling','i',{leeg:1,max:12})+'</details><button class="btn">Gecontroleerd, vraag akkoord</button></form>')+(S.mnd[m].antw.loon==='nee'?loonx(m):'')+'<form data-f="terug" data-m="'+m+'" class="vorm klein">'+veld('Bericht aan de ondernemer','t',{max:300})+'<button class="btn wit">Stuur terug</button></form></div>'});
  i.forEach(function(m){h+='<div class="kaart"><h2>Dien '+mn(m)+' in</h2><p>De ondernemer gaf akkoord op '+dt(S.mnd[m].akkoordOp.slice(0,10))+'. Uiterlijk '+dt(S.mnd[m].bedragen.length?S.mnd[m].bedragen[0].d:Z.plusM(m,1)+'-15')+'.</p><p>'+knop('Bedragen en specificatie','data-a="naarcijfers" data-v="'+m+'"','wit')+'</p><form data-f="ingediend" data-m="'+m+'" class="vorm">'+veld('Nummer van de bevestiging','ref',{leeg:1,max:60})+'<button class="btn">Meld als ingediend</button></form></div>'});
  v.forEach(function(q){h+='<form data-f="antw" data-id="'+q.id+'" class="kaart vorm"><h2>Vraag van de ondernemer</h2><p>'+esc(q.t)+'</p>'+(q.bel?'<p><b>Bel terug: '+esc(q.bel)+'</b></p>':'')+'<small>'+(q.betaald?'Betaalde vraag':'Gratis binnen pakket')+'</small><label>Antwoord<textarea name="a" rows="3" maxlength="2000" required></textarea></label><button class="btn">Verstuur antwoord</button></form>'});
  br.forEach(function(x){h+='<div class="kaart"><h2>Brief, ontvangen '+dt(x.d)+'</h2><button class="kaal klein" data-groot="'+x.id+'" aria-label="Bekijk brief groot">'+beeld(x.id,'Brief')+'</button><form data-f="brief" data-id="'+x.id+'" class="vorm">'+veld('Datum van de brief','bd',{t:'date',leeg:1,u:'Bezwaar kan binnen 60 dagen. Wij rekenen de datum uit.'})+'<label>Leg in gewone taal uit wat de ondernemer moet doen<textarea name="wat" rows="3" maxlength="600" required></textarea></label><button class="btn">Stuur uitleg</button></form></div>'});
  if(S.achter&&!S.achter.plan)h+='<form data-f="achterklaar" class="kaart vorm"><h2>Achterstand</h2><p>'+S.achter.m.map(function(m){return mn(m)+' '+m.slice(0,4)}).join(', ')+'</p><p>'+esc(S.achter.t)+'</p><label>Plan voor de ondernemer<textarea name="t" rows="4" maxlength="1000" required></textarea></label><button class="btn">Stuur plan</button></form>';
  return '<h1>Werklijst</h1><p>'+esc(S.p.naam)+'</p>'+terugk()+(h||(bon.length?'':'<p class="ok">Niets te doen.</p>'))+(bon.length?'<h2>Bonnen verwerken</h2>'+bon.map(verwerk).join(''):'')+
  '<details class="erbij"><summary>Betaling klaarzetten voor de ondernemer</summary><p>Voor inkomstenbelasting, een aanslag of een oude maand.</p><form data-f="betaaltaak" class="vorm">'+veld('Wat','n',{max:80})+'<div class="twee">'+veld('Bedrag in SRD','b',{t:'number'})+veld('Uiterlijk','datum',{t:'date'})+'</div>'+veld('Betalingskenmerk of aanslagnummer','kenmerk',{leeg:1,max:30})+veld('Uitleg','t',{leeg:1,max:300})+'<button class="btn">Zet klaar</button></form></details>'+S.taken.map(function(x){return '<div class="post"><span>'+esc(x.n)+'<small>'+(x.betaald?'Betaald op '+dt(x.betaald):'Uiterlijk '+vol(x.d))+'</small></span><span class="bed">'+srd(x.b)+(x.betaald?'':knop('Verwijder','data-taakweg="'+x.id+'"','link'))+'</span></div>'}).join('')+
  '<details><summary>Bedrijfsprofiel aanpassen</summary>'+V.profiel()+'</details>'+
  '<h2>Wisselkoers</h2><p>Gebruik de laatste verkoopkoers van de Centrale Bank.'+(S.koers.length?' Laatst ingevuld: US$ '+S.koers[S.koers.length-1].usd+', euro '+S.koers[S.koers.length-1].eur+' op '+dt(S.koers[S.koers.length-1].d)+'.':'')+'</p><form data-f="koers" class="vorm rijtje">'+veld('Datum','datum',{t:'date',v:nu()})+veld('US$','usd',{t:'number',stap:'0.001'})+veld('Euro','eur',{t:'number',stap:'0.001'})+'<button class="btn wit">Bewaar</button></form>';
};
var terugk=function(){return '<p>'+knop('Alle klanten','data-bedrijf=""','link')+'</p>'};
var modnamen=function(m){return ['basis'].concat(Object.keys(m).filter(function(k){return m[k]})).map(function(k){return '<span><em class="m-'+k+'"></em>'+Z.MOD[k].n+'</span>'}).join('')};
V.login=function(){var n=A.nieuw;return '<h1>'+(n?'Kies uw wachtwoord':'Inloggen')+'</h1>'+(n?'<p>Gebruik de code die u van ons kreeg.</p>':'')+'<form data-f="'+(n?'nieuw':'login')+'" class="vorm">'+veld('E-mailadres','email',{t:'email',max:120,x:' autocomplete="username"'})+veld('Wachtwoord','wachtwoord',{t:'password',max:200,u:n?'Minstens 12 tekens. Een korte zin werkt goed.':'',x:n?' minlength="12" autocomplete="new-password"':' autocomplete="current-password"'})+(n?'':'<div id="totp" hidden>'+veld('Code uit uw codeapp','totp',{leeg:1,max:7,x:' inputmode="numeric" autocomplete="one-time-code"'})+'</div>')+(n?veld('Code','code',{max:60})+'<label class="vink"><input type="checkbox" name="ok" required> Ik ga akkoord met de <a href="../privacy.html" target="_blank">privacyverklaring</a></label>':'')+'<button class="btn gr">'+(n?'Bewaar':'Inloggen')+'</button></form><p>'+knop(n?'Terug naar inloggen':'Ik heb een code gekregen','data-do="wissel"','link')+'</p>'+(n?'':'<p class="zacht">Wachtwoord vergeten? Vraag ons om een herstelcode.</p>')+'<p><a href="?voorbeeld">Bekijk eerst het voorbeeld</a></p>'};

var ICOON={bank:'M4 10l8-5 8 5zM6 10v8M10 10v8M14 10v8M18 10v8M4 19h16',archief:'M4 5h16v4H4zM6 9v10h12V9M10 13h4',kopie:'M9 9h11v11H9zM5 15H4V4h11v1',goed:'M4 12.5l5 5L20 6.5',huis:'M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10',kassa:'M4 20h16v-6H4zM6 14l1-6h10l1 6M9 8V4h6v4M9 17h6',bon:'M6 3v18l2-1.5L10 21l2-1.5L14 21l2-1.5L18 21V3zM9 8h6M9 12h6',factuur:'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',mensen:'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.5 3.5 0 010 6.3M18 14.6c2.200.8 3.500 2.700 3.500 5.400',maand:'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M9 15l2 2 4-4',btw:'M6 18L18 6M8 9.500a2 2 0 100-4 2 2 0 000 4zM16 18.500a2 2 0 100-4 2 2 0 000 4z',loon:'M3 7h18v11H3zM12 15a2.500 2.500 0 100-5 2.500 2.500 0 000 5zM6 10v5M18 10v5',ib:'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6',rapport:'M5 4h14v16H5zM8 9h8M8 13h8M8 17h4',hulp:'M12 21a9 9 0 100-18 9 9 0 000 18zM9.500 9.500a2.500 2.500 0 114 2c-.9.700-1.500 1.200-1.500 2.300M12 17v.1',instel:'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5zM9 19.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5z',menu:'M4 7h16M4 12h16M4 17h16',plus:'M12 5v14M5 12h14',pijl:'M9 5l7 7-7 7',weg:'M6 6l12 12M18 6L6 18',foto:'M4 8h4l1.500-2.500h5L16 8h4v11H4zM12 16.500a3.200 3.200 0 100-6.400 3.200 3.200 0 000 6.400z',goed:'M5 12.500l4.500 4.500L19 7.500',let:'M12 4l9 16H3zM12 10v4M12 17v.1'};
function ic(n){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+ICOON[n]+'"/></svg>'}
// Het menu: [scherm, naam, icoon, korte uitleg]
var MENU=[['',[['dag','Vandaag','huis','Wat u nu moet doen']]],
  ['Elke dag',[['verkoop','Verkoop','kassa','Dagverkoop invullen'],['kosten','Kosten en bonnen','bon','Foto\'s, uitgaven en vaste kosten'],['facturen','Facturen','factuur','Klanten, producten en offertes'],['personeel','Personeel','mensen','Lonen, verlof en loonstroken']]],
  ['Belasting',[['maand','Maand regelen','maand','Vragen, akkoord en betalen'],['betalen','Betalen','bank','Hoeveel, waar en met welk nummer'],['btw','BTW','btw','Belasting in uw verkoopprijs'],['loonb','Loonbelasting','loon','Belasting op de lonen'],['ib','Inkomstenbelasting','ib','Belasting op uw winst']]],
  ['Meer',[['archief','Archief','archief','Alles terugvinden, 10 jaar lang'],['rapport','Rapporten','rapport','Winst, klanten en downloads'],['hulp','Hulp','hulp','Vraag het de consulent'],['instel','Instellingen','instel','Bedrijf, modules en gegevens']]]];
var ONDER=[['dag','Vandaag','huis'],['menu','Meer','menu']]; // op het startscherm is dit ook het hele menu
var MODVAN={btw:'btw',loonb:'loon',ib:'ib',personeel:'loon'},HOORT={achter:'hulp',bezwaar:'hulp',machtiging:'hulp',datums:'maand',profiel:'dag'};
V.menu=function(){return '<h1>Meer</h1>'+MENU.slice(1).map(function(g){return (g[0]?'<h2>'+g[0]+'</h2>':'')+'<div class="lijst menu">'+g[1].map(function(x){return '<button class="post" data-ga="'+x[0]+'">'+ic(x[2])+'<span class="vul"><b>'+x[1]+'</b><small>'+x[3]+'</small></span>'+(MODVAN[x[0]]&&!S.mod[MODVAN[x[0]]]?'<small>Staat uit</small>':'')+ic('pijl')+'</button>'}).join('')+'</div>'}).join('')};
// Laat zien dat de gratis tijd loopt of voorbij is
function proefmelding(){var a=S.abo,d=nu(),s=a.stop;
  if(s)return A.scherm!=='dag'||Z.gestopt(S,d)?'':'<div class="waarsch rij nietprint"><p><b>U stopt per '+vol(s.tot)+'.</b> Tot en met '+vol(s.uit)+' kunt u uw laatste maand afmaken en alles downloaden.</p>'+knop('Bekijk','data-ga="instel/modules"','wit')+'</div>';
  if(!a.tot||a.ja||A.scherm==='instel'&&A.tab==='modules')return '';var over=Z.slot(S,d);if(!over&&A.scherm!=='dag')return '';
  return '<div class="waarsch rij nietprint"><p><b>'+(over?'Uw gratis tijd is voorbij.':'U gebruikt Zakenklaar gratis tot en met '+dt(a.tot)+'.')+'</b> '+(over?'U kunt alles nog bekijken. Wilt u weer invullen, kies dan hoe u verder gaat.':'Daarna kiest u zelf of u doorgaat.')+'</p>'+knop(over?'Ga verder':'Bekijk de prijs','data-ga="instel/modules"',over?'':'wit')+'</div>'}
function teken(focus){
  var inn=!A.echt||A.gebruiker,o=A.rol==='o';A.vuil=false;
  if(inn&&o&&!S.p)A.scherm='profiel';if(!inn)A.scherm='login';if(!V[A.scherm])A.scherm=o?'dag':'werk';
  var b=HOORT[A.scherm]||A.scherm,leeg=!inn||(o&&!S.p),kn=function(x){var uit=MODVAN[x[0]]&&!S.mod[MODVAN[x[0]]];return '<button data-ga="'+x[0]+'"'+(x[0]===b?' aria-current="page"':'')+(uit?' class="uit"':'')+'>'+ic(x[2])+'<span>'+x[1]+'</span>'+(uit?'<small>uit</small>':'')+'</button>'};
  document.body.className=(o?'on':'tm')+(leeg?' geen':'');
  $('#menu').innerHTML=leeg?'':!o?[['werk','Werklijst','maand'],['cijfers','Cijfers','rapport']].map(kn).join('')+(A.beheer?'<p>Beheer</p>'+[['bedrijven','Bedrijven','mensen'],['prijzen','Prijzen','loon'],['deals','Deals','btw']].map(kn).join(''):''):b==='dag'?ONDER.map(kn).join(''):MENU.map(function(g){return (g[0]?'<p>'+g[0]+'</p>':'')+g[1].map(kn).join('')}).join('');
  var mb=ONDER.some(function(x){return x[0]===b})?b:'menu';$('#onder').innerHTML=leeg||!o?'':ONDER.map(function(x){return '<button data-ga="'+x[0]+'"'+(x[0]===mb?' aria-current="page"':'')+'>'+ic(x[2])+'<span>'+x[1]+'</span></button>'}).join('');
  document.querySelectorAll('[data-rol]').forEach(function(k){k.setAttribute('aria-pressed',k.dataset.rol===A.rol)});$('.demo').hidden=A.echt;if(!A.echt)$('#vbkies').innerHTML=(o?'':'<option value="">Alle bedrijven</option>')+VB.lijst().map(function(b){return '<option value="'+b.id+'"'+(b.id===A.bedrijf?' selected':'')+'>'+esc(b.S.p.naam)+'</option>'}).join('');$('#staat').textContent=A.sync;$('#zaak').textContent=!leeg&&S.p?S.p.naam:'';
  if(!A.echt)A.beheer=true;
  // Zonder archief ziet wie gestopt is alleen nog betalen, hulp en de keuze om het weer te openen
  if(inn&&o&&S.p&&!Z.archiefopen(S,nu())&&['betalen','hulp'].indexOf(A.scherm)<0){A.scherm='instel';A.tab='modules';b='instel'}
  $('#main').innerHTML=(o&&S.p&&inn?proefmelding():'')+(HOORT[A.scherm]&&S.p&&o?'<p class="terug nietprint">'+knop('Terug','data-ga="'+HOORT[A.scherm]+'"','link')+'</p>':'')+V[A.scherm]();
  document.querySelectorAll('#main form').forEach(function(f){toon(f);if(f.matches('.stappen'))stap(f,0)});
  document.querySelectorAll('[data-na]').forEach(function(e){NA[e.dataset.na]&&NA[e.dataset.na](e)});
  if(focus){$('#main').focus({preventScroll:true});scrollTo(0,0)}
}
// Een adres is scherm/tabblad/nummer. Zo werkt ook de terugknop van de telefoon.
function ga(s,stil){var p=s.split('/'),ander=p[0]!==A.scherm;A.scherm=p[0];A.tab=p[1]||'';A.id=p.slice(2).join('/');A.brief=null;A.sub=null;A.dag=null;if(ander){A.m=null;A.zoek=''}if(p[0]!=='hulp')A.vraagt='';if(!stil)try{history.pushState({s:s},'')}catch(x){}}
window.addEventListener('popstate',function(e){if(!S.p&&A.rol==='o'||A.scherm==='login')return;ga(e.state&&e.state.s||(A.rol==='o'?'dag':'werk'),true);teken(true)});
var F={},K={},I={},NA={}; // formulieren, knoppen, invoer en wat na het tekenen moet gebeuren
var tabs=function(l){return '<div class="tabs nietprint" role="group" aria-label="Onderdelen">'+l.map(function(x,i){var c=A.tab===x[0]||(!i&&!l.some(function(y){return y[0]===A.tab}));return '<button data-ga="'+A.scherm+'/'+x[0]+'"'+(c?' aria-current="true"':'')+'>'+x[1]+'</button>'}).join('')+'</div>'};
var maandkies=function(m,vooruit){var l=[],a=Z.mnd(S.p.start),b=Z.plusM(Z.mnd(nu()),vooruit||0);S.team.forEach(function(w){if(Z.mnd(w.begin)<a&&Z.mnd(w.begin)>Z.plusM(b,-12))a=Z.mnd(w.begin)});for(var x=b;x>=a&&l.length<132;x=Z.plusM(x,-1))l.push(x);if(l.indexOf(m)<0)l.unshift(m);return '<label class="maandkies nietprint">Maand<select data-i="maand">'+l.map(function(x){return '<option value="'+x+'"'+(x===m?' selected':'')+'>'+groot(mn(x))+' '+x.slice(0,4)+'</option>'}).join('')+'</select></label>'};
I.maand=function(e){A.m=e.value;teken()};
var leegte=function(kop,t,k){return '<div class="leegte"><h2>'+kop+'</h2><p>'+t+'</p>'+(k||'')+'</div>'};
var MODT={btw:['BTW','Wij maken elke maand uw BTW-aangifte klaar. U geeft akkoord en krijgt het betalingskenmerk.'],loon:['Loonbelasting','U vult in wat uw personeel krijgt. Wij rekenen de belasting uit en maken de loonstroken en de aangifte klaar.'],ib:['Inkomstenbelasting','De belasting op uw winst. Wij rekenen uit wat u vier keer per jaar betaalt en doen de aangifte.'],cons:['Vaste consulent','De consulent controleert elke aangifte en u stelt zoveel vragen als u wilt.']};
var dicht=function(k){return leegte('De module '+MODT[k][0]+' staat uit',MODT[k][1],'<p><b>'+srd(T()[k])+' per maand</b>'+(k==='loon'?', tot '+T().tot+' medewerkers. Daarna '+srd(T().extra)+' per medewerker.':'.')+' Prijs zonder BTW.</p>'+knop('Zet deze module aan','data-a="module" data-v="'+k+'"','gr'))};
K.stapterug=function(v,b){var f=b.form;stap(f,+f.dataset.stapnu-1);scrollTo(0,0);return false};
K.module=function(v){var p=Object.assign({},S.mod);p[v]=!p[v];doe('modules',p,MODT[v][0]+(p[v]?' staat aan.':' staat uit.'))};
function bewaar(naam,tekst,type){var u=URL.createObjectURL(new Blob([tekst],{type:type})),a=document.createElement('a');a.href=u;a.download=naam;a.click();setTimeout(function(){URL.revokeObjectURL(u)},60000)}
// Voorkomt dat Excel een tekst als formule uitvoert
var cel=function(v){v=String(v===undefined||v===null?'':v).replace(/[\r\n]+/g,' ');if(/^[=+\-@\t]/.test(v)&&isNaN(v.replace(',','.')))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
function vzls(j){
  var k=['Voornaam','Middelnaam','Achternaam','Geboortenaam','ID-nummer','Paspoortnummer','Geboortedatum','Geslacht','Functie','Dienstbetrekking begin','Dienstbetrekking eind','Totaal jaarloon exclusief pensioen','Totaal uitbetaald pensioen','Totaal uitbetaald loon en pensioen','Ingehouden Loonbelasting','Ingehouden Premie A.O.V.'],nl=function(d){return d.slice(8)+'/'+d.slice(5,7)+'/'+d.slice(0,4)};
  return [k.join(';')].concat(S.team.filter(function(w){return w.begin.slice(0,4)<=j&&(!w.eind||w.eind.slice(0,4)>=j)}).map(function(w){var t={b:0,l:0,a:0};for(var i=1;i<=12;i++){var x=Z.team(S,j+'-'+String(i).padStart(2,'0')).find(function(y){return y.id===w.id});if(x){var o=Z.loonvan(S,x,j+'-'+String(i).padStart(2,'0'));t.b+=o.fiscaal;t.l+=o.lb;t.a+=o.aov}}var b=Z.R.af(t.b);
    return [w.v,'',w.a,'',w.idnr,'',nl(w.geb),w.g,w.f,nl(w.begin<j+'-01-01'?j+'-01-01':w.begin),nl(w.eind&&w.eind<j+'-12-31'?w.eind:j+'-12-31'),b,0,b,t.l,t.a].map(function(v){return String(v).replace(/[;&<>\r\n]/g,' ')}).join(';')})).join('\r\n')+'\r\n';
}
// Alle boekingen als tabel voor Excel, van maand tot en met maand
function csvtekst(van,tot){var r=[['Maand','Datum','Omschrijving','Soort','Tarief','Bedrag zonder BTW','BTW','Privé']];for(var m=van;m<=tot;m=Z.plusM(m,1))Z.boekingen(S,m).forEach(function(q){r.push([m,q.d,q.wie,SOORT[q.soort],q.tarief==='vrij'?'vrijgesteld':q.tarief+'%',q.ex.toFixed(2).replace('.',','),Z.R.bt(q).toFixed(2).replace('.',','),q.prive?'ja':'nee'])});return '\ufeff'+r.map(function(x){return x.map(cel).join(';')}).join('\r\n')}
var DO={
  print:function(){window.print();return 1},
  installeer:function(){if(A.prompt){A.prompt.prompt();A.prompt=null}},
  agenda:function(){var z=function(d){return d.replace(/-/g,'')},r=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Zakenklaar//NL'];Z.termijnen(S,nu()).forEach(function(t){r.push('BEGIN:VEVENT','UID:'+z(t.d)+'-'+t.n.replace(/\W/g,'')+t.u.replace(/\W/g,'')+'@zakenklaar','DTSTAMP:'+z(nu())+'T120000Z','DTSTART;VALUE=DATE:'+z(t.d),'DTEND;VALUE=DATE:'+z(Z.plusD(t.d,1)),'SUMMARY:'+t.n+' uiterlijk vandaag','DESCRIPTION:'+t.u,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+t.n,'TRIGGER:-P5D','END:VALARM','END:VEVENT')});r.push('END:VCALENDAR');bewaar('zakenklaar-datums.ics',r.join('\r\n')+'\r\n','text/calendar');return 1},
  csv:function(){bewaar('administratie.csv',csvtekst(Z.mnd(S.p.start),Z.mnd(nu())),'text/csv;charset=utf-8');return 1},
  json:function(){bewaar('zakenklaar-kopie.json',JSON.stringify(L,null,1),'application/json');return 1},
  vzls:function(){var j=(A.m||A.cm||actief()).slice(0,4);bewaar('verzamelloonstaat-'+j+'.csv',vzls(j),'text/csv;charset=utf-8');return 1},
  opnieuw:function(){localStorage.removeItem('zk-vb');VB.leeg().then(function(){location.reload()});return 1},
  brieftekst:function(){navigator.clipboard.writeText($('#brieftekst').innerText).then(function(){meld('Gekopieerd.')},function(){meld('Kopiëren lukte niet.')});return 1},briefweg:function(){A.concept=A.brief;A.brief=null;teken(true);var f=$('[data-f=bezwaar]');Object.keys(A.concept).forEach(function(k){f.elements[k].value=A.concept[k]});return 1},
  wissel:function(){A.nieuw=!A.nieuw},uit:function(){Sync.uit();return 1}};
// Een deal in gewone woorden
var deal=function(a){return (a.soort==='pct'?a.w+'% korting':a.soort==='bedrag'?srd(a.w)+' korting per maand':a.soort==='vast'?'Vaste prijs van '+srd(a.w)+' per maand':'Gratis')+(a.mnd?', '+a.mnd+(a.mnd===1?' maand':' maanden'):', zolang het bedrijf klant is')};
F.bank=function(g){if(!g('bank')){meld('Kies eerst uw bank.');return false}if(!doe('bank',{bank:g('bank')}))return false;A.sub=null};
K.stuurdoor=function(v){
  var p=v.split('|'),b=Z.BANK[S.bank],t='Wilt u dit betalen?\n\n'+p[0]+' van '+S.p.naam+'\nBedrag: '+cent(+p[1])+'\n'+(b?'Naam: '+Z.ONTVANGER.naam+'\nBank: '+b.n+'\nRekening: '+b.r:'Contant bij het Ontvangkantoor der Directe Belastingen, Van Sommelsdijckstraat 27, Paramaribo')+'\nOmschrijving: '+(p[3]||'FIN '+S.p.fin)+'\nUiterlijk: '+vol(p[2])+'\n\nStuur mij daarna een foto van het bewijs.';
  if(!S.bank){meld('Kies eerst hoe u betaalt.');return false}
  if(navigator.share)navigator.share({text:t}).catch(function(){});else navigator.clipboard.writeText(t).then(function(){meld('Gekopieerd. Plak de tekst in een bericht.')},function(){meld('Kopiëren lukte niet.')});return false};
F.eigen=function(g){return doe('profiel',Object.assign({},S.p,{adres:g('adres'),fin:g('fin'),kkf:g('kkf')}),'Bewaard.')};
window.ZK={ga:ga,staat:function(){return S},A:A,vzls:vzls,doe:doe,teken:teken};
(window.SCHERMEN||[]).forEach(function(f){f({V:V,F:F,K:K,I:I,NA:NA,A:A,S:function(){return S},$:$,esc:esc,srd:srd,cent:cent,dt:dt,mn:mn,groot:groot,vol:vol,meld:meld,knop:knop,veld:veld,kies:kies,keus:keus,wiedient:wiedient,als:als,stappen:stappen,sync:function(){return Sync},foto:foto,album:album,bewijs:bewijs,waarheen:waarheen,betaalkaart:betaalkaart,ontvangst:ontvangst,csvtekst:csvtekst,haalfoto:haalfoto,beeld:beeld,strip:strip,doe:doe,nu:nu,ga:ga,teken:teken,bewaar:bewaar,T:T,deal:deal,cel:cel,actief:actief,ic:ic,tabs:tabs,maandkies:maandkies,leegte:leegte,dicht:dicht,MODT:MODT,taken:taken,grens:grens,dagform:dagform,eigenvelden:eigenvelden,losseApp:losseApp,vzls:vzls,RUB:RUB,SOORT:SOORT,toonfoto:toonfoto,vb:function(){return VB},nid:nid,DO:DO})});
document.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b||b.type==='submit'&&b.form)return;var d=b.dataset;
  if('sluit' in d){$('#ontvangst').close();if(!d.ga)return}
  if(d.a){if(K[d.a](d.v,b)!==false)teken(b.classList.contains('blijf')?false:true);return}
  if('rol' in d){if(!A.echt)VB.open(d.rol==='c'?'':A.bedrijf||VB.laatst());A.rol=d.rol;ga(d.rol==='o'?'dag':'werk')}
  else if('ga' in d)ga(d.ga);
  else if(d.do){if(DO[d.do]())return}
  else if('sub' in d)A.sub=d.sub;
  else if(d.dicht){if(doe('dag',{datum:d.dicht,dicht:true},'Bewaard.')){A.sub=A.dag=null}}
  else if(d.dag){if(A.scherm!=='verkoop')ga('verkoop');A.m=Z.mnd(d.dag);A.dag=d.dag}
  else if(d.dagm){ga('verkoop');A.m=d.dagm}
  else if(d.antw){var m=actief();if(d.k==='alles'&&d.antw==='nee'){A.sub='alles'}else if(d.k==='prive'&&d.antw==='ja')A.sub='prive';else if(d.k==='loon'&&d.antw==='nee'){A.m=m;ga('personeel/ronde');teken(true);return}else{A.sub=null;doe('antwoord',{m:m,k:d.k,v:d.antw})}if(!A.sub&&!Z.nog(S,m,nu()).length)doe('klaar',{m:m})}
  else if(d.klaar)doe('klaar',{m:d.klaar});
  else if(d.akkoord)doe('akkoord',{m:d.akkoord},'Bedankt.');
  else if(d.tochwij)doe('tochwij',{m:d.tochwij},'Goed. Wij dienen het voor u in.');
  else if(d.betaald){if(doe('betaald',{m:d.m,mc:d.betaald}))isbetaald(d.m+'/'+d.betaald)}
  else if(d.kopie){navigator.clipboard.writeText(d.kopie).then(function(){meld('Gekopieerd: '+d.kopie)},function(){meld('Kopiëren lukte niet.')});return}
  else if(d.weg){doe('stukweg',{id:d.weg})&&Opslag.wegFoto(d.weg)}
  else if(d.taak){if(doe('taakbetaald',{id:d.taak}))isbetaald(d.taak)}
  else if(d.taakweg)doe('taakweg',{id:d.taakweg});
  else if(d.xweg)doe('loonextraweg',{id:d.xweg});
  else if(d.vraagt){ga('hulp');A.vraagt=d.vraagt}
  else if('besl' in d)doe('besluit',{id:d.id,prive:!!d.besl});
  else if(d.boekweg)doe('boekweg',{id:d.boekweg});
  else if('bedrijf' in d){if(A.echt){Sync.open(d.bedrijf);return}VB.open(d.bedrijf);ga('werk')}
  else if(d.groot){if(A.urls[d.groot]){$('#grootfoto img').src=A.urls[d.groot];$('#grootfoto').showModal()}return}
  else return;
  teken(!d.boekweg&&!d.weg);
});
document.addEventListener('submit',function(e){
  var f=e.target,k=f.dataset.f;if(!k)return;e.preventDefault();
  if(f.matches('.stappen')){var sn=+f.dataset.stapnu,sl=f.querySelectorAll('[data-stap]');if(!goed(sl[sn]))return;if(sn<sl.length-1){stap(f,sn+1);scrollTo(0,0);$('#main').focus({preventScroll:true});return}}
  if(F[k]){var y=new FormData(f);if(F[k](function(n){return (y.get(n)||'').toString().trim()},y,f)!==false)teken(true);return}
  var x=new FormData(f),g=function(n){return (x.get(n)||'').toString()},ok,id=f.dataset.id,m=f.dataset.m;
  if(k==='login'||k==='nieuw'){Sync.login(k,{email:g('email'),wachtwoord:g('wachtwoord'),code:g('code'),totp:g('totp')});return}
  if(k==='profiel'){var eerst=!S.p;ok=doe('profiel',{naam:g('naam'),werk:g('werk'),vorm:g('vorm'),btw:g('btw'),fin:g('fin').replace(/\s/g,''),adres:g('adres'),kkf:g('kkf'),dicht:x.getAll('dicht').map(Number),start:nu(),btwVan:A.rol==='c'?g('btwVan'):undefined},'Bewaard.');if(ok&&A.rol==='o')ga(eerst?'dag':'instel/bedrijf')}
  else if(k==='dag'){if(!g('met')&&!g('zonder')&&!g('usd')&&!g('eur')){meld('Vul een bedrag in, of kies Wij waren dicht.');return}var som=+g('met'),deel=+g('zonder');if(deel>som){meld('Het deel voor rijst, brood, melk en eieren kan niet hoger zijn dan het totaal.');return}if(Z.vreemd(S,f.dataset.datum,som)&&f.dataset.zeker!==String(som)){f.dataset.zeker=String(som);var wr=f.querySelector('.waarsch')||document.createElement('p');wr.className='waarsch';wr.setAttribute('role','alert');wr.textContent=srd(som)+' is veel meer dan normaal. Klopt dit? Druk dan nog een keer op Bewaar.';f.querySelector('.knoppen').before(wr);return}ok=doe('dag',{datum:f.dataset.datum,met:Z.R.rond(som-deel),zonder:deel,usd:g('usd'),eur:g('eur')},'Bewaard.');if(ok){A.sub=null;A.dag=null}}
  else if(k==='prive'||k==='loont'){ok=doe('antwoord',{m:m,k:k==='prive'?'prive':'loon',v:k==='prive'?'ja':'nee',b:g('b')});if(ok){A.sub=null;if(!Z.nog(S,m,nu()).length)doe('klaar',{m:m})}}
  else if(k==='fout'){ok=doe('fout',{m:m,t:g('t')},'Onze consulent kijkt ernaar.');A.sub=null}
  else if(k==='vraag'){ok=doe('vraag',{t:g('t'),bel:g('bel')},'Uw vraag is verstuurd.');A.vraagt=''}
  else if(k==='bezwaar'){if(Z.plusD(g('datum'),60)<nu())meld('De termijn van 60 dagen lijkt voorbij. Vraag eerst de consulent.');A.brief=Object.fromEntries(x);ok=true}
  else if(k==='loonextra')ok=doe('loonextra',Object.assign(Object.fromEntries(x),{m:m}),'Extra loon verwerkt.');
  else if(k==='betaaltaak')ok=doe('betaaltaak',Object.fromEntries(x),'De ondernemer ziet de betaling nu.');
  else if(k==='achter'){if(!x.getAll('m').length){meld('Kies minstens één maand.');return}ok=doe('achter',{m:x.getAll('m'),t:g('t')},'Wij gaan ermee aan de slag.')}
  else if(k==='boek')ok=doe('boek',{stuk:id,datum:g('datum'),wie:g('wie'),fin:g('fin'),soort:g('soort'),tarief:g('tarief'),valuta:g('valuta'),ex:g('ex'),cat:g('cat'),gebruik:g('gebruik'),vraag:x.has('vraag')},'Bon verwerkt.');
  else if(k==='nee')ok=doe('afwijzen',{id:id,t:g('t')},'Bon afgewezen.');
  else if(k==='goed')ok=doe('goed',{m:m,h:g('h')||undefined,i:g('i')||undefined},'De ondernemer kan nu akkoord geven.');
  else if(k==='terug')ok=doe('terug',{m:m,t:g('t')},'Teruggestuurd.');
  else if(k==='ingediend')ok=doe('ingediend',{m:m,ref:g('ref'),deel:f.dataset.deel},f.dataset.deel?'Goed gedaan. Hieronder ziet u wat u nog moet doen.':'De ondernemer ziet nu de betaalgegevens.');
  else if(k==='akkoord')ok=doe('akkoord',{m:m,zelf:g('zelf')==='1'},g('zelf')==='1'?'Bedankt. Hier staan uw bedragen.':'Bedankt. Wij dienen het in.');
  else if(k==='antw')ok=doe('antw',{id:id,a:g('a')},'Antwoord verstuurd.');
  else if(k==='brief')ok=doe('brief',{id:id,wat:g('wat'),uiterlijk:g('bd')?Z.plusD(g('bd'),60):''},'Uitleg verstuurd.');
  else if(k==='achterklaar')ok=doe('achterklaar',{t:g('t')},'Plan verstuurd.');
  else if(k==='koers')ok=doe('koers',{datum:g('datum'),usd:g('usd'),eur:g('eur')},'Koers bewaard.');
  else if(k==='verhouding')ok=doe('verhouding',{v:g('v')},'Bewaard.');
  if(ok)teken(true);
});
document.addEventListener('input',function(e){
  if(e.target.closest('#main form'))A.vuil=true;var i=e.target.dataset.live;if(i)I[i](e.target);
  if(e.target.id==='zoek')$('#treffers').innerHTML=hulplijst(e.target.value.trim());
  if(e.target.name==='m'&&$('#boete')){var l=Array.from(document.querySelectorAll('[name=m]:checked')),t=l.reduce(function(s,x){return s+Z.boete(x.value,0,nu()).aangifte},0);$('#boete').innerHTML=l.length?'<p class="waarsch">Mogelijke boete voor late BTW-aangifte: <b>'+srd(t)+'</b>. Daar kan een boete voor late betaling bij komen. U kunt binnen 60 dagen bezwaar maken.</p>':''}
});
// Na een betaling: meteen het bewijs bewaren. Overslaan mag, het kan later in het archief.
function isbetaald(bij){ontvangst('<p class="gelukt">'+ic('goed')+'</p><h2>Goed gedaan</h2><p>Wij hebben genoteerd dat u hebt betaald. Hebt u een bewijs? Bewaar het er dan meteen bij.</p><p class="knoppen">'+foto('Foto van het bewijs','bewijs','gr',bij)+album('bewijs',bij,'Kies een schermafdruk','wit gr')+knop('Nu niet','data-sluit','wit gr')+'</p>')}
// Bevestiging na een foto. Blijft staan tot de ondernemer hem sluit, want na de camera mist u een korte melding snel.
function ontvangst(h){var d=$('#ontvangst');d.querySelector('div').innerHTML=h;if(!d.open)d.showModal()}
function bevestig(soort,ids,mis,uitleg,bij){
  var vast=bij&&soort!=='oud',arch=bij;
  var n=ids.length,w={bon:['bon','bonnen'],brief:['brief','brieven']}[soort]||['foto','foto\'s'],dicht=function(t,x){return knop(t,'data-sluit '+(x||''),x?'wit gr':'gr')};
  var fout=mis?'<p class="waarsch">'+(uitleg?esc(uitleg):(mis===1?(n?'1 foto is':'De foto is'):mis+' foto\'s zijn')+' niet bewaard. Maak de foto opnieuw, of kies een andere.')+'</p>':'';
  if(!n)return ontvangst('<h2>Dat lukte niet</h2>'+fout+'<p class="knoppen">'+(uitleg||soort==='oud'?'':foto('Probeer opnieuw',soort,'gr',bij))+dicht('Sluiten',uitleg?'':' ')+'</p>');
  ontvangst('<p class="gelukt">'+ic('goed')+'</p><h2>'+(n===1?'Uw '+w[0]+' is bewaard':n+' '+w[1]+' zijn bewaard')+'</h2><p class="mini">'+ids.slice(0,4).map(function(id){return '<img src="'+A.urls[id]+'" alt="Uw foto">'}).join('')+'</p>'+
    '<p>'+(soort==='bon'?'Wij verwerken '+(n===1?'hem':'ze')+' voor u.':soort==='brief'?'Wij lezen '+(n===1?'hem':'ze')+' en laten u weten wat u moet doen.':arch?'U vindt '+(n===1?'hem':'ze')+' terug in uw archief, bij '+(vast&&bij.indexOf('/')<0?'uw betalingen':bij.slice(0,4))+'.':'Wij kijken ernaar.')+(arch?'':' U hoeft nu niets te doen.')+'</p>'+
    (A.echt?navigator.onLine?'':'<p class="waarsch">U hebt nu geen internet. Wij versturen de foto vanzelf als u weer internet hebt.</p>':'<p class="zacht klein">Dit is het voorbeeld. De foto blijft op uw toestel en wordt niet verstuurd.</p>')+fout+
    '<p class="knoppen">'+dicht('Klaar')+(soort==='oud'?'':foto(soort==='bon'?'Nog een bon':'Nog een foto',soort,'wit gr',bij))+'</p>'+(arch?'':A.scherm==='kosten'&&(A.tab||'bonnen')==='bonnen'?'':'<p>'+knop('Bekijk uw foto\'s','data-sluit data-ga="kosten"','link')+'</p>'));
}
document.addEventListener('change',function(e){
  if(e.target.form&&e.target.closest('#main'))toon(e.target.form);
  if(e.target.dataset.i){I[e.target.dataset.i](e.target);return}
  if(e.target.id==='vbkies'){VB.open(e.target.value);ga(A.rol==='o'?'dag':'werk');teken(true);return}
  if(e.target.id==='cm'){A.cm=e.target.value;teken();$('#cm').focus();return}
  if(!('foto' in e.target.dataset))return;
  var l=Array.from(e.target.files),soort=e.target.dataset.foto,bij=e.target.dataset.bij||'',fm=e.target.form,extra={},ids=[],mis=0,uitleg='',m=actief();
  if(soort==='oud'){m=fm.elements.jaar.value+'-01';extra.g={wie:fm.elements.wat.value};bij=m+'/'+extra.g.wie}else if(bij){var bp=bij.split('/');extra.bij=bp[bp.length-1];if(bp[1])m=bp[0]}
  e.target.value='';if(!l.length)return;if(!bij&&!Z.open(S,m))m=Z.mnd(nu());
  ontvangst('<p class="reuze">Even wachten</p><p>Wij bewaren uw '+(l.length>1?'foto\'s':'foto')+'.</p>');
  l.reduce(function(p,b){return p.then(function(){return Opslag.klein(b)}).then(function(x){var id=nid();return Opslag.foto(id,x).then(function(){
    if(!doe('stuk',Object.assign({id:id,soort:soort,m:m},extra))){uitleg=$('#melding').textContent;$('#melding').className='';Opslag.wegFoto(id);throw 0}
    A.urls[id]=URL.createObjectURL(x);ids.push(id);if(soort==='bon')Lezer.lees(id,x)})}).catch(function(){mis++})},Promise.resolve()).then(function(){teken();bevestig(soort,ids,mis,uitleg,bij)});
});
// Leest bonnen op het toestel zelf. De foto gaat hiervoor niet naar een ander bedrijf.
var Lezer=(function(){
  var w,rij=Promise.resolve();
  // Het leesprogramma is enkele MB. Met databesparing aan verwerkt het team de bon.
  function start(){if(navigator.connection&&navigator.connection.saveData)return Promise.reject(new Error('databesparing'));return w||(w=new Promise(function(ja,nee){var s=document.createElement('script');s.src='lezer/tesseract.min.js';s.onload=ja;s.onerror=nee;document.head.appendChild(s)}).then(function(){var b=new URL('lezer/',location.href).href;return Tesseract.createWorker('nld',1,{workerPath:b+'worker.min.js',corePath:b,langPath:b,workerBlobURL:false,cacheMethod:'none'})}).catch(function(x){w=null;throw x}))}
  return {lees:function(id,blob){rij=rij.then(start).then(function(k){return k.recognize(blob)}).then(function(r){var g=Z.leesbon(r.data.text);A.laatste=r.data.text;if(g.totaal||g.datum){doe('gelezen',{id:id,g:g});if(A.scherm==='kosten'&&!A.vuil)teken()}}).catch(function(x){console.warn('Bon niet gelezen',x)});return rij}};
})();
window.ZK.lezer=Lezer;
$('#grootfoto').addEventListener('click',function(){this.close()});
addEventListener('beforeinstallprompt',function(e){e.preventDefault();A.prompt=e;if(A.scherm==='dag'&&!A.vuil&&!document.activeElement.matches('input'))teken()});

// De verzonnen bedrijven van het voorbeeld. Elk bedrijf heeft een eigen opslag op dit toestel.
var VB=(function(){
  var l={},s={},c='',vorig='',naam=function(id){return id==='voorbeeld'?id:'voorbeeld-'+id};
  function wissel(id){if(c){l[c]=L;s[c]=S}c=A.bedrijf=id;if(id){L=l[id];S=s[id];Opslag.kies(naam(id))}else{L=[];S=Z.nieuw()}}
  return {laatst:function(){return vorig},
    open:function(id){wissel(id);if(id)vorig=id;A.cm=null;A.spec={}},
    lijst:function(){return Voorbeeld.bedrijven.map(function(b){return {id:b.id,email:b.email,S:b.id===c?S:s[b.id]}})},
    // Doet iets bij één bedrijf zonder het te openen
    bij:function(id,f){var o=c;wissel(id);try{return f()}finally{wissel(o)}},
    start:function(){return Promise.all(Voorbeeld.bedrijven.map(function(b){Opslag.kies(naam(b.id));return Opslag.log().catch(function(){return []}).then(function(x){var y=Z.vouw(b.log);l[b.id]=b.log.concat(x);x.forEach(function(e){try{y=Z.toepas(y,e)}catch(z){}});s[b.id]=y})}))},
    leeg:function(){return Promise.all(Voorbeeld.bedrijven.map(function(b){Opslag.kies(naam(b.id));return Opslag.leeg()}))}};
})();
// Verbinding met de server. Zonder server draait het voorbeeld.
var Sync=(function(){
  var loopt=false,wacht;
  var api=function(p,o){return fetch('/api/'+p,Object.assign({credentials:'same-origin'},o)).then(function(r){return r.status===204?null:r.json().then(function(j){if(!r.ok){var x=new Error(j.fout||'Er ging iets mis.');x.code=r.status;x.totp=j.totp;throw x}return j})})};
  var post=function(p,b){return api(p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)})};
  function laad(){return Opslag.log().then(function(l){L=l;herbouw()})}
  function herbouw(){var ok=L.filter(function(e){return e.ok}),r=L.filter(function(e){return !e.ok});S=Z.vouw(ok);r.forEach(function(e){try{S=Z.toepas(S,e)}catch(x){}})}
  function ronde(){
    if(loopt||!A.gebruiker||!A.bedrijf)return Promise.resolve();loopt=true;var bedrijf=A.bedrijf,q='?bedrijf='+encodeURIComponent(bedrijf),uit=L.filter(function(e){return !e.ok}).slice(0,50),na=L.reduce(function(m,e){return e.ok?Math.max(m,e.n):m},0),weiger='';
    return uit.reduce(function(p,e){return p.then(function(){
      return (e.t==='stuk'||e.t==='logo'&&e.p.id?Opslag.haalFoto(e.p.id).then(function(b){if(b)return api('foto/'+e.p.id+q,{method:'PUT',headers:{'Content-Type':'image/jpeg'},body:b})}):Promise.resolve()).then(function(){return post('doe'+q,{id:e.id,t:e.t,p:e.p,d:e.d})}).catch(function(x){if(x.code===400||x.code===403||x.code===413){weiger=x.message;L=L.filter(function(y){return y!==e});return Opslag.wegLog(e.id)}throw x})})},Promise.resolve())
    .then(function(){return api('log'+q+'&na='+na)}).then(function(r){
      if(bedrijf!==A.bedrijf)return;var id={};r.forEach(function(e){id[e.id]=1;e.ok=true});var nieuw=r.length;L=L.filter(function(e){return !id[e.id]}).concat(r).sort(function(a,b){return (a.ok?0:1)-(b.ok?0:1)||a.n-b.n});
      return Opslag.zet(r).then(function(){A.sync='';if(nieuw||weiger){herbouw();if(!A.vuil&&(!document.activeElement||!document.activeElement.matches('input,textarea,select')))teken()}if(weiger)meld(weiger)})})
    .catch(function(x){if(x.code===401){A.gebruiker=null;teken();return}A.sync=L.some(function(e){return !e.ok})?'Bewaard op dit toestel. Wordt verstuurd zodra er internet is.':'Geen internet'}).then(function(){loopt=false;$('#staat').textContent=A.sync;if(!A.sync&&L.some(function(e){return !e.ok}))Sync.straks()});
  }
  // Oude foto's staan op de server. Zo loopt de telefoon in tien jaar niet vol.
  function ruim(){var g=Z.plusD(nu(),-180);return Opslag.wegFotos(L.filter(function(e){return e.ok&&e.t==='stuk'&&e.d.slice(0,10)<g}).map(function(e){return e.p.id})).catch(function(){})}
  function prijzen(){return api('prijzen').then(function(r){A.tarieven=r.lijst;A.acties=r.acties||[];try{localStorage.setItem('zk-prijs',JSON.stringify(r.lijst))}catch(x){}if(!A.vuil)teken()}).catch(function(){})}
  function binnen(u){
    A.gebruiker=u;A.rol=u.rol;A.beheer=!!u.beheer;try{A.tarieven=JSON.parse(localStorage.getItem('zk-prijs'))||[]}catch(x){}prijzen();try{localStorage.setItem('zk-ik',JSON.stringify(u))}catch(x){}
    if(u.rol==='o'){A.bedrijf=u.bedrijf;Opslag.kies(u.bedrijf);return laad().then(function(){return L.length?null:ronde()}).then(function(){ga('dag');teken();return ronde()}).then(ruim)}
    ga('werk');return Sync.open('');
  }
  return {api:api,post:post,straks:function(){clearTimeout(wacht);wacht=setTimeout(ronde,400)},ronde:ronde,
    foto:function(id){return fetch('/api/foto/'+id+'?bedrijf='+encodeURIComponent(A.bedrijf)).then(function(r){return r.ok?r.blob():null})},
    login:function(k,b){post(k,b).then(function(u){if(u.klaar){A.nieuw=false;teken();meld('Uw account is klaar. U kunt nu inloggen.');return}return binnen(u)}).catch(function(x){if(x.totp&&$('#totp')){$('#totp').hidden=false;$('#totp input').focus()}meld(x.message)})},
    uit:function(){if(L.some(function(e){return !e.ok})){meld('Niet alles is verstuurd. Maak eerst verbinding met internet.');ronde();return}post('uit',{}).then(function(){return A.rol==='o'?Opslag.leeg():null}).then(function(){localStorage.removeItem('zk-ik');location.reload()}).catch(function(x){meld(x.message)})},
    open:function(id){A.bedrijf=id;L=[];S=Z.nieuw();A.cm=null;A.spec={};A.sync='';if(!id)return api('bedrijven').then(function(l){A.bedrijven=l;ga('werk');teken(true)}).catch(function(x){meld(x.message)});Opslag.kies('team-'+id);return Opslag.leeg().then(ronde).then(function(){ga('werk');teken(true)})},
    start:function(){
      if(location.search.indexOf('voorbeeld')>=0||location.protocol==='file:')return Promise.resolve(false);
      var oud=null;try{oud=JSON.parse(localStorage.getItem('zk-ik'))}catch(x){}
      return fetch('/api/ik',{credentials:'same-origin'}).then(function(r){if(!/json/.test(r.headers.get('content-type')||''))return false;return r.json().then(function(j){A.echt=true;Opslag.kies('leeg');return j.id?binnen(j).then(function(){return true}):(teken(),true)})}).catch(function(){if(!oud||oud.rol!=='o')return false;A.echt=true;A.sync='Geen internet';return binnen(oud).then(function(){return true})});
    }};
})();
addEventListener('online',function(){Sync.ronde()});document.addEventListener('visibilitychange',function(){if(!document.hidden&&A.echt)Sync.ronde()});setInterval(function(){if(A.echt&&!document.hidden)Sync.ronde()},60000);
Sync.start().then(function(echt){if(echt)return;A.echt=false;A.beheer=true;var vb=Voorbeeld.beheer();A.tarieven=vb.tarieven;A.acties=vb.acties;return VB.start().then(function(){VB.open('voorbeeld');teken()})});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
})();
