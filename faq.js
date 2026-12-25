(function(){
  var el=document.getElementById('faq'),z=document.getElementById('z'),alles='alles' in el.dataset;
  function esc(t){return t.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
  function item(q){return '<details><summary>'+esc(q.v)+'</summary><p>'+q.a+'</p>'+(q.w?'<p class="src">'+q.w.map(function(w){return '<a href="'+BRON[w[1]]+'">'+esc(w[0])+'</a>'}).join('<br>')+'</p>':'')+'</details>'}
  function teken(){
    if(!alles){el.innerHTML=VRAGEN.filter(function(q){return q.top}).slice(0,6).map(item).join('');return}
    var w=z.value.toLowerCase().split(/\s+/).filter(function(x){return x.length>1}),l=VRAGEN.filter(function(q){var t=(q.v+' '+q.a+' '+(q.z||'')+' '+GROEP[q.g]).toLowerCase();return w.every(function(x){return t.indexOf(x)>=0})});
    el.innerHTML=Object.keys(GROEP).map(function(g){var i=l.filter(function(q){return q.g===g});return i.length?'<h2>'+GROEP[g]+'</h2>'+i.map(item).join(''):''}).join('');
    document.getElementById('geen').hidden=l.length>0;document.getElementById('aantal').textContent=w.length?l.length+(l.length===1?' antwoord':' antwoorden'):'';
  }
  if(z)z.addEventListener('input',teken);teken();
})();
