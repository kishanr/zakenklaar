(function(){
  var C=window.ZAKENKLAAR||{},$=function(i){return document.getElementById(i)};
  var srd=function(n){return 'SRD '+Math.round(n).toLocaleString('nl-NL')};
  function vul(){document.querySelectorAll('[data-prijs]').forEach(function(e){e.textContent=srd(C[e.dataset.prijs])});document.querySelectorAll('[data-tot]').forEach(function(e){e.textContent=C.tot||5})}
  vul();

  // Prijs van de gekozen modules
  function som(){var aan=function(k){return document.querySelector('[data-mod="'+k+'"]').checked},rij=$('indienrij');rij.hidden=!C.prijsIndien||!(aan('prijsBtw')||aan('prijsLoon'));
    $('modsom').textContent=srd(Array.from(document.querySelectorAll('[data-mod]:checked')).reduce(function(s,e){return s+(e.dataset.mod==='prijsIndien'&&rij.hidden?0:C[e.dataset.mod])},0));
    $('jaarprijs').hidden=!C.jaar;$('proef').hidden=!C.proef;
    if(C.jaar)$('jaarprijs').textContent='Betaalt u een heel jaar vooruit? Dan krijgt u '+String(C.jaar).replace('.',',')+'% korting.';
    if(C.proef)$('proef').textContent='Probeer het eerst '+(C.proef===1?'een maand':C.proef+' maanden')+' gratis. Daarna kiest u zelf of u doorgaat.'}
  $('mods').addEventListener('change',som);som();

  // De prijzen die het team bij Beheer heeft ingesteld. Lukt dit niet, dan blijven die uit config.js staan.
  fetch('/api/prijzen').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(r){
    var p=r.lijst[r.lijst.length-1];if(!p)return;
    Object.assign(C,{prijsBasis:p.basis,prijsBtw:p.btw,prijsLoon:p.loon,prijsLoonExtra:p.extra,prijsIb:p.ib,prijsConsulent:p.cons,prijsIndien:p.indien||0,prijsVraag:p.vraag,prijsRegistratie:p.registratie,tot:p.tot,jaar:p.jaar,proef:p.toonProef?p.proef:0});vul();som();
  }).catch(function(){});

  // Eerstvolgende deadline: de 15e, in Surinaamse tijd (UTC-3)
  var nu=new Date(Date.now()-3*36e5),j=nu.getUTCFullYear(),m=nu.getUTCMonth(),d=nu.getUTCDate();
  if(d>15){m++;if(m>11){m=0;j++}}
  var naam=function(jj,mm,o){return new Intl.DateTimeFormat('nl-NL',Object.assign({timeZone:'UTC'},o)).format(new Date(Date.UTC(jj,mm,15)))};
  $('calcap').textContent=naam(j,m,{month:'long',year:'numeric'});
  var eerste=(new Date(Date.UTC(j,m,1)).getUTCDay()+6)%7,n=new Date(Date.UTC(j,m+1,0)).getUTCDate(),h='<tr>';
  for(var i=0;i<Math.ceil((eerste+n)/7)*7;i++){
    if(i&&i%7===0)h+='</tr><tr>';var k=i-eerste+1;
    h+=k<1||k>n?'<td class="leeg"></td>':'<td'+(k===15?' class="dl"':k>15?' class="na"':'')+'>'+k+'</td>';
  }
  $('cal').innerHTML=h+'</tr>';
  $('deadline').textContent='De BTW-aangifte over '+naam(j,m-1,{month:'long'})+' moet uiterlijk '+naam(j,m,{day:'numeric',month:'long',year:'numeric'})+' binnen zijn.';

  function reken(){
    var a=Math.min(+$('mnd').value*2500,10000),b=Math.min(Math.max(+$('bedrag').value||0,0)*.5,10000);
    $('b1').textContent=srd(a);$('b2').textContent=srd(b);$('b3').textContent=srd(a+b);
  }
  $('calc').addEventListener('input',reken);$('calc').addEventListener('submit',function(e){e.preventDefault()});reken();

  document.querySelectorAll('[data-dienst]').forEach(function(a){a.addEventListener('click',function(){$('dienst').value=a.dataset.dienst})});
  $('aanvraag').addEventListener('submit',function(e){
    e.preventDefault();
    var t='Goedendag, ik ben '+$('naam').value.trim()+($('bedrijf').value.trim()?' van '+$('bedrijf').value.trim():'')+'. Ik wil graag een gesprek over: '+$('dienst').value+'.'+($('bericht').value.trim()?'\n\n'+$('bericht').value.trim():'');
    var nr=(C.whatsapp||'').replace(/\D/g,'');
    if(!nr){$('status').textContent='Aanvragen is nog niet mogelijk: het WhatsApp-nummer ontbreekt nog.';return}
    window.open('https://wa.me/'+nr+'?text='+encodeURIComponent(t),'_blank','noopener');
    $('status').textContent='Uw bericht staat klaar in WhatsApp. Druk daar op verzenden.';
  });
  if(C.kkf)$('kkf').textContent=' · KKF '+C.kkf;
  if(C.email){$('mail').href='mailto:'+C.email;$('mail').textContent=C.email;$('mail').hidden=false}
})();
