// Cijfers voor het team: de bedragen voor het portaal, en achter elk bedrag de specificatie tot op de bon
(window.SCHERMEN=window.SCHERMEN||[]).push(function(q){
  var V=q.V,F=q.F,K=q.K,A=q.A,esc=q.esc,srd=q.srd,cent=q.cent,dt=q.dt,mn=q.mn,vol=q.vol,groot=q.groot,knop=q.knop,veld=q.veld,nu=q.nu,RUB=q.RUB,SOORT=q.SOORT;
  var kort=function(d){return dt(d,{day:'numeric',month:'short'})},hele=function(n){return n.toLocaleString('nl-NL')},maandj=function(m){return groot(mn(m))+' '+m.slice(0,4)};
  var kopie=function(n){return '<button class="kopie" data-kopie="'+n+'" title="Kopieer">'+hele(n)+'</button>'};
  var tar=function(t){return t==='vrij'?'vrijgesteld':t+'%'},pct=function(n){return (n*100).toLocaleString('nl-NL',{maximumFractionDigits:1})+'%'};
  var isopen=function(k){return !!(A.spec&&A.spec[k])};
  // Knop die de regels achter een bedrag laat zien
  var vouw=function(k,t){return '<button class="vouw" data-a="spec" data-v="'+esc(k)+'" aria-expanded="'+isopen(k)+'">'+q.ic('pijl')+'<span>'+t+'</span></button>'};
  K.spec=function(v){A.spec=A.spec||{};A.spec[v]=!A.spec[v];q.teken();var b=Array.from(document.querySelectorAll('[data-a=spec]')).find(function(x){return x.dataset.v===v});if(b)b.focus({preventScroll:true});return false};
  var post=function(t,k,b,c){return '<div class="post"><span class="vul">'+t+(k?'<small>'+k+'</small>':'')+'</span><span class="bed">'+b+(c?'<small>'+c+'</small>':'')+'</span></div>'};
  var lijst=function(r){return '<div class="spec'+(r.length>8?' hoog" tabindex="0" role="region" aria-label="Regels':'')+'">'+r.join('')+'</div>'};
  var bonknop=function(x){return x.stuk?' '+knop('Bekijk bon','data-a="bon" data-v="'+esc(x.stuk)+'"','link'):''};
  K.bon=function(v){q.toonfoto(v);return false};
  K.naarcijfers=function(m){q.ga('cijfers');A.cm=m;A.spec={}};

  var klein=function(t){return t[0].toLowerCase()+t.slice(1)};
  // Wat het team over een regel moet weten
  function uitleg(S,x){
    var r=[kort(x.d)];if(x.wat)r.push(esc(x.wat));
    if(x.id){r.push(klein(SOORT[x.soort]),klein(Z.CAT[x.cat||'inkoop']));if(x.fin||x.soort==='inkoop')r.push(x.fin?'FIN '+esc(x.fin):'geen FIN ingevuld');if(x.door==='o')r.push('ingevoerd door de ondernemer');if(x.laat)r.push('uit een afgesloten maand')}
    else if(x.wie==='Verkoop'){var d=S.dagen[x.d]||{};[['usd','US$'],['eur','€']].forEach(function(v){if(d[v[0]])r.push('waarvan '+v[1]+' '+hele(d[v[0]])+' tegen '+hele(Z.koers(S,x.d,v[0])))})}
    return r.join(', ');
  }
  var regel=function(S,r,aftrek){return post(esc(r.q.wie),uitleg(S,r.q)+bonknop(r.q),aftrek?cent(r.btw):cent(r.ex),aftrek?tar(r.q.tarief)+' van '+cent(r.ex)+(r.deel<1?', '+pct(r.deel)+' aftrek':''):r.q.tarief==='vrij'?'vrijgesteld':tar(r.q.tarief)+' BTW: '+cent(r.btw))};
  var som=function(l,k){return l.reduce(function(s,r){return s+r[k]},0)};

  function btw(S,m){
    var y=Z.M(S,m),x=y.rub||Z.btw(S,m),s=Z.spec(S,m),b=x.belasting,o=x.omzet;
    return (Z.gewijzigd(S,m)?'<p class="waarsch">Na het akkoord is er iets gewijzigd. De regels hieronder tellen niet meer op tot de bedragen van het akkoord.</p>':'')+
      '<p class="zacht">Tik op een vak voor de regels erachter. Tik op een bedrag om het te kopiëren.</p><div class="scroll"><table class="cijf"><thead><tr><th>Vak</th><th class="r">Omzet</th><th class="r">Belasting</th></tr></thead><tbody>'+RUB.map(function(r){
        var k=r[0],l=s.vak[k],t=k+'. '+r[1],a=o[k],af=k[0]==='4',in1=k==='1e'&&a?[post('Eigen gebruik volgens de ondernemer','Antwoord bij het regelen van de maand',cent(a),'10% BTW: '+cent(a*.1))]:null;
        var d=l?l.map(function(z){return regel(S,z,af)}).concat(post('<b>Samen</b>',l.length===1?'1 regel':l.length+' regels','<b>'+cent(som(l,af?'btw':'ex'))+'</b>',af?'':k==='1f'||k[0]==='2'?'':'BTW: '+cent(som(l,'btw')))):in1;
        return '<tr'+(/4[afgj]/.test(k)?' class="som"':'')+'><td>'+(d?vouw(k,t):'<span class="vast">'+t+'</span>')+'</td><td class="r">'+(a===undefined?'':kopie(a))+'</td><td class="r">'+(k==='1f'||k[0]==='2'?'':kopie(b[k]||0))+'</td></tr>'+(d&&isopen(k)?'<tr class="onder"><td colspan="3">'+lijst(d)+'</td></tr>':'')}).join('')+'</tbody></table></div><p class="zacht">In de aangifte staan hele SRD, naar beneden afgerond.</p>'+
      '<p>'+knop('Download specificatie','data-a="speccsv" data-v="'+m+'"','wit')+'</p>'+
      '<section class="vak"><h2>Niet afgetrokken</h2>'+(s.buiten.length?'<p>Deze aankopen geven geen aftrek van BTW. Kijk of dat klopt.</p>'+lijst(s.buiten.map(function(z){return post(esc(z.q.wie),uitleg(S,z.q)+bonknop(z.q),cent(z.btw)+' BTW',z.reden)})):'<p>Alle BTW op de inkopen is geheel of deels afgetrokken.</p>')+'</section>'+
      '<form data-f="verhouding" class="vorm rijtje">'+veld('Vaste aftrek voor gemengde kosten, in %','v',{leeg:1,t:'number',v:S.verhouding===null?'':S.verhouding*100,u:'Nu gerekend met '+pct(x.verhouding)+'. Leeg is de verhouding van deze maand.'})+'<button class="btn wit">Bewaar</button></form>';
  }

  function strook(S,w,o){
    var v=w.af,r=[],p=function(t,b,k){r.push(post(t,k,b))},vrij=w.af.buiten?0:9000;
    p('Medewerker','<span class="niet">'+esc(w.f)+'</span>','ID '+esc(w.idnr)+', geboren '+vol(w.geb)+', in dienst sinds '+vol(w.begin)+', '+hele(v.uren)+' uur per week'+(v.soort==='uur'?', '+cent(v.uurloon)+' per uur':''));
    o.regels.forEach(function(x){p(esc(x.t),cent(x.b),x.vrij?'Onkosten, vrij van belasting':'')});p('<b>Bruto</b>','<b>'+cent(o.bruto)+'</b>');
    if(o.natura)p('Loon in natura',cent(o.natura),'Auto, woning, zorgpremie van de werkgever of kost');if(o.onbelast)p('Vrij van belasting','−'+cent(o.onbelast),'Onkosten en de vrije delen van kinderbijslag, koerscompensatie, vakantiegeld en bonus');if(o.penW)p('Pensioenpremie van de medewerker','−'+cent(o.penW));
    p('<b>Belast loon</b>','<b>'+cent(o.fiscaal)+'</b>');p('Aftrek voor kosten',(o.kosten?'−':'')+cent(o.kosten),'4%, hoogstens SRD 400, min de vergoede onkosten');p('Belastingvrij per maand',vrij?'−'+cent(vrij):cent(0),vrij?'':'Woont niet in Suriname');
    [['lbGewoon','Belasting over gewoon loon'],['lbOverwerk','Belasting over overwerk'],['lbBijzonder','Belasting over bonus, vakantiegeld en jubileum'],['lbIneens','Belasting over geld bij ontslag']].forEach(function(k){if(o[k[0]]||k[0]==='lbGewoon')p(k[1],cent(o[k[0]]))});
    o.extra.forEach(function(x){p('Belasting over '+esc(x.wat),cent(x.lb),'Door het team ingevuld')});
    p('<b>Loonbelasting</b>','<b>'+cent(o.lb)+'</b>','Naar beneden afgerond');p('<b>AOV</b>','<b>'+cent(o.aov)+'</b>',w.vrij?'Geen AOV vanaf 60 jaar':'4% van het belaste loon min de aftrek voor kosten');
    if(o.zorgW)p('Zorgpremie van de medewerker','−'+cent(o.zorgW));o.af.forEach(function(x){p(esc(x.t),'−'+cent(x.b),'Gaat van de uitbetaling af')});p('<b>Uitbetaald</b>','<b>'+cent(o.netto)+'</b>');
    return lijst(r).replace(' hoog"','"');
  }
  function loon(S,m){
    var j=Z.lonen(S,m),l=Z.team(S,m);
    return (S.mod.loon?'':'<p class="waarsch">De module Loonbelasting staat uit. Deze bedragen gaan niet mee in het akkoord.</p>')+'<p class="zacht">Tik op een naam voor de loonstrook. Tik op een bedrag om het te kopiëren.</p><div class="scroll"><table class="cijf"><thead><tr><th>Medewerker</th><th class="r">Belast loon</th><th class="r">Loonbelasting</th><th class="r">AOV</th></tr></thead><tbody>'+l.map(function(w){var o=Z.loonvan(S,w,m),k='w-'+w.id;return '<tr><td>'+vouw(k,esc(w.v+' '+w.a))+'</td><td class="r">'+kopie(Z.R.af(o.fiscaal))+'</td><td class="r">'+kopie(o.lb)+'</td><td class="r">'+kopie(o.aov)+'</td></tr>'+(isopen(k)?'<tr class="onder"><td colspan="4">'+strook(S,w,o)+'</td></tr>':'')}).join('')+'<tr class="som"><td><span class="vast">Totaal</span></td><td class="r">'+kopie(Z.R.af(j.fiscaal))+'</td><td class="r">'+kopie(j.lb)+'</td><td class="r">'+kopie(j.aov)+'</td></tr></tbody></table></div><p>'+knop('Download verzamelloonstaat '+m.slice(0,4),'data-do="vzls"','wit')+'</p>';
  }

  function ib(S,m){
    var j=m.slice(0,4),tot=Z.plusM(Z.mnd(nu()),-1),x=Z.jaar(S,j,tot),g=Z.ibgeg(S,j),nv=S.p.vorm==='nv',r=[];
    var rij=function(k,t,b,l){r.push('<div class="post">'+(l&&l.length?vouw(k,t):'<span class="vast vul">'+t+'</span>')+'<span class="bed">'+b+'</span></div>'+(l&&l.length&&isopen(k)?lijst(l):''))};
    var permaand=function(k){return x.per.filter(function(p){return p[k]}).map(function(p){return post(maandj(p.m),'',cent(p[k]))})};
    rij('ib-omzet','Verkoop',srd(x.omzet),permaand('omzet'));
    Object.keys(x.cat).sort(function(a,c){return x.cat[c]-x.cat[a]}).forEach(function(c){rij('ib-'+c,Z.CAT[c],'−'+srd(x.cat[c]),Z.kostenvan(S,j,tot,c).map(function(y){return post(esc(y.wie),uitleg(S,y)+bonknop(y),cent(Z.last(y)),Z.last(y)>y.ex?'Met de BTW, want die komt niet terug':'')}))});
    if(x.loon)rij('ib-loon','Personeel','−'+srd(x.loon),permaand('loon'));
    if(x.afschrijving)rij('ib-af','Afschrijving','−'+srd(x.afschrijving),Z.middelen(S).filter(function(y){return y.d.slice(0,4)<=j}).map(function(y){return post(esc(y.n),'Gekocht op '+vol(y.d)+' voor '+cent(y.b)+(y.rest?', restwaarde '+cent(y.rest):''),y.jaren+' jaar',cent((y.b-y.rest)/(y.jaren*12))+' per maand')}));
    if(x.voorraad)rij('ib-vr','Verschil in voorraad',srd(x.voorraad),[post('Begin van het jaar','',cent(g.voorraadB)),post('Eind van het jaar','',cent(g.voorraadE))]);
    rij('','<b>'+(x.winst<0?'Verlies':'Winst')+' tot nu toe</b>',srd(x.winst));
    var na=[['Omgerekend naar een jaar',srd(x.jaarwinst)],g.nietaftrek&&['Niet-aftrekbare kosten',srd(g.nietaftrek)],g.overig&&['Ander inkomen',srd(g.overig)],!nv&&g.aftrek&&['Persoonlijke aftrek','−'+srd(g.aftrek)],g.verlies&&['Verlies van eerdere jaren','−'+srd(g.verlies)],!nv&&['Belastingvrij','−'+srd(108000)]].filter(Boolean);
    return '<p>Geschat uit '+x.maanden+(x.maanden===1?' hele maand':' hele maanden')+' van '+j+'. De consulent maakt de echte aangifte.</p>'+(x.maanden?'<div class="kolom"><section class="vak"><h2>Winst en verlies '+j+'</h2>'+r.join('')+'</section><section class="vak"><h2>Van winst naar belasting</h2>'+na.map(function(y){return post(y[0],'',y[1])}).join('')+post('<b>Inkomstenbelasting</b>',nv?'36% van de winst':'8, 18, 28 en 38%, in stappen van SRD 42.000',kopie(x.ib))+(nv?'':post('<b>AOV</b>','4%. Niet vanaf 60 jaar',kopie(x.aov)))+post('Per termijn','Vier keer per jaar',kopie(x.termijn))+'</section></div>':'')+
      '<form data-f="ib" data-j="'+j+'" class="kaart vorm smal"><h2>Aanvullen voor '+j+'</h2><div class="twee">'+[['verlies','Verlies van eerdere jaren'],['nietaftrek','Niet-aftrekbare kosten'],['aftrek','Persoonlijke aftrek'],['overig','Ander inkomen']].map(function(y){return veld(y[1],y[0],{t:'number',leeg:1,v:g[y[0]]||''})}).join('')+'</div><button class="btn wit">Bewaar</button></form>';
  }

  function boek(S,m){
    var l=S.boek.filter(function(x){return x.m===m}).sort(function(a,b){return a.d<b.d?-1:1}),mag=['open','controle'].indexOf(Z.M(S,m).fase)>=0,G={belast:'geheel',gemengd:'deels',vrij:'nee',geen:'nee'};
    return l.length?'<div class="scroll"><table><thead><tr><th>Datum</th><th>Wat</th><th class="r">Zonder BTW</th><th class="r">BTW</th><th>Aftrek</th><th></th></tr></thead><tbody>'+l.map(function(x){return '<tr><td>'+kort(x.d)+'</td><td>'+esc(x.wie)+'<small>'+SOORT[x.soort]+', '+klein(Z.CAT[x.cat||'inkoop'])+'</small></td><td class="r">'+cent(x.ex)+'</td><td class="r">'+(x.tarief==='vrij'?'vrij':cent(Z.R.bt(x)))+'</td><td>'+(x.prive?'nee, privé':x.weetniet?'uitzoeken':x.tarief==='vrij'?'':G[x.gebruik||'belast'])+'</td><td class="r">'+bonknop(x)+(mag?' '+knop('Verwijder','data-boekweg="'+x.id+'"','link'):'')+'</td></tr>'}).join('')+'</tbody></table></div>':'<p>Er zijn nog geen inkopen in deze maand.</p>';
  }

  V.cijfers=function(){
    var S=q.S();if(!S.p)return '<h1>Cijfers</h1><p>Kies eerst een klant.</p><p>'+knop('Naar de klanten','data-ga="werk"','wit')+'</p>';
    var i=Object.keys(S.mnd).sort().filter(function(m){return S.mnd[m].fase==='indienen'&&!S.mnd[m].zelf})[0],m=A.cm||i||q.actief(),k=[],t=[];
    for(var y=Z.mnd(S.p.start);y<=Z.mnd(nu());y=Z.plusM(y,1))k.push(y);
    if(Z.metBtw(S,m))t.push(['btw','BTW',btw]);if(Z.team(S,m).length)t.push(['loon','Loonbelasting en AOV',loon]);if(S.mod.ib)t.push(['ib','Inkomstenbelasting',ib]);t.push(['boek','Inkopen en kosten',boek]);
    var nuT=t.find(function(x){return x[0]===A.tab})||t[0];
    return '<div class="kop"><h1>Cijfers en specificatie</h1><label class="maandkies">Maand<select id="cm">'+k.map(function(x){return '<option value="'+x+'"'+(x===m?' selected':'')+'>'+maandj(x)+'</option>'}).join('')+'</select></label></div><p>'+esc(S.p.naam)+' '+knop('Naar de werklijst','data-ga="werk"','link')+'</p>'+(t.length>1?q.tabs(t):'<h2>'+t[0][1]+'</h2>')+nuT[2](S,m);
  };

  // De hele BTW-specificatie van een maand, voor Excel
  K.speccsv=function(m){
    var S=q.S(),s=Z.spec(S,m),g=function(n){return n.toFixed(2).replace('.',',')},r=[['Vak','Datum','Naam','Omschrijving','FIN','Soort','Tarief','Bedrag zonder BTW','BTW','Opmerking']];
    var zet=function(k,z,b,o){r.push([k,z.q.d,z.q.wie,z.q.wat||(z.q.id?Z.CAT[z.q.cat||'inkoop']:''),z.q.fin||'',SOORT[z.q.soort],tar(z.q.tarief),g(z.q.ex),g(b),o])};
    RUB.forEach(function(k){(s.vak[k[0]]||[]).forEach(function(z){zet(k[0],z,z.btw,z.deel<1?pct(z.deel)+' aftrek van '+g(z.vol):'')})});
    var p=Z.M(S,m).prive;if(p)r.push(['1e','','Eigen gebruik','','','','10%',g(p),g(p*.1),'Volgens de ondernemer']);
    s.buiten.forEach(function(z){zet('geen aftrek',z,z.btw,z.reden)});
    q.bewaar('btw-specificatie-'+m+'.csv','\ufeff'+r.map(function(x){return x.map(q.cel).join(';')}).join('\r\n'),'text/csv;charset=utf-8');return false;
  };
});
