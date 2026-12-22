'use strict';
const q=s=>document.querySelector(s),menu=q('#menu'),hamb=q('#hamb'),dlg=q('#contacto'),topic=q('#tema');
function setMenu(open){menu.classList.toggle('open',open);hamb.setAttribute('aria-expanded',String(open))}
hamb.onclick=()=>setMenu(!menu.classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);hamb.focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('header')||e.target.closest('header a'))setMenu(false)});
const tips=[
['Piensa en la zona, el presupuesto total y dos cosas imprescindibles para ti.','Me gustaría encontrar una vivienda terminada en la zona de … Mi presupuesto total es de … y necesito …'],
['Cuéntanos en qué zona está y qué te gustaría cambiar.','He visto una vivienda en … y me gustaría saber si podemos plantear un Living. Me interesa cambiar …'],
['Dinos si tienes terreno o necesitas ayuda para encontrarlo.','Quiero construir en … y me gustaría hablar del presupuesto y los primeros pasos.'],
['Indica qué suministro quieres revisar. Todavía no hace falta adjuntar facturas.','Quisiera comparar mi tarifa de … Me interesa revisar …'],
['Ten en cuenta la fecha de renovación. No adjuntes documentos en el primer mensaje.','Me gustaría revisar las coberturas de mi seguro de hogar. La renovación está prevista para …'],
['Puedes empezar por el precio aproximado o las ofertas que quieres comparar.','Me gustaría entender mis opciones de financiación para …'],
['La zona, el estado del piso y tu plazo para vender son suficientes.','Quiero vender un piso en … Su estado actual es … y me gustaría venderlo en …'],
['Cuéntanos brevemente qué te preocupa de tu vivienda.','Me gustaría que me orientarais sobre …']
];
function sync(){let [hint,text]=tips[topic.value];q('#pista').textContent=hint;q('#correo').href='mailto:info@liv-ing.com?subject='+encodeURIComponent('Living · '+topic.selectedOptions[0].textContent)+'&body='+encodeURIComponent('Hola, Living.\n\n'+text+'\n\nGracias.')}
topic.onchange=sync;
document.querySelectorAll('[data-topic]').forEach(el=>el.onclick=()=>{setMenu(false);topic.value=el.dataset.topic;sync();dlg.showModal()});
q('.close').onclick=()=>dlg.close();
dlg.onclick=e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}};
const rooms=[...document.querySelectorAll('.rooms button')];
if(rooms.length){
 let active=0;
 function change(i){
 active=(i+rooms.length)%rooms.length;
 rooms.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===active)));
 const btn=rooms[active],img=q('#vista');
 img.src=btn.dataset.src;img.alt=active?'Infografía · '+btn.textContent:'Plano amueblado de una vivienda de tres dormitorios';
 q('#viewtitle').textContent=btn.dataset.title;q('#viewtext').textContent=btn.dataset.copy;
 q('#count').textContent='0'+(active+1)+' / 05';
 }
 rooms.forEach((b,i)=>b.onclick=()=>change(i));
 q('#prev').onclick=()=>change(active-1);q('#next').onclick=()=>change(active+1);
 q('.gallery').onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();change(active+(e.key==='ArrowRight'?1:-1));if(e.target.closest('.rooms'))rooms[active].focus()}};
}

if(q('#extra')){
 const update=()=>{const on=q('#extra').checked;q('#total').textContent=on?'71 €':'62 €';q('#bar').style.width=on?'88.75%':'77.5%';q('#result').textContent=on?'Con el servicio pagarías 3 € más ese mes.':'Sin el servicio pagarías 6 € menos ese mes.'};
 q('#extra').onchange=update;update();
}
