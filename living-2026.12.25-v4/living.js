const q=s=>document.querySelector(s),all=s=>document.querySelectorAll(s),menu=q('.menu')
function toggle(on){q('#nav').classList.toggle('open',on);menu.setAttribute('aria-expanded',on)}
menu.onclick=()=>toggle(!q('#nav').classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggle(false)})
all('[data-key]').forEach(x=>x.onclick=()=>{toggle(false);document.getElementById(x.dataset.key).showModal()})
all('.close').forEach(x=>x.onclick=()=>x.closest('dialog').close())
all('dialog').forEach(x=>x.addEventListener('click',e=>{if(e.target===x&&!x.getBoundingClientRect().contains){const r=x.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)x.close()}}))
function photo(el,id,alt){const p=document.body.dataset.root+'media/'+id;el.srcset=p+'800.webp 800w, '+p+'1600.webp 1600w';el.src=p+'800.webp';el.alt=alt;el.classList.toggle('plan',id==='plano')}
const views={salon:'Infografía de proyecto. El mobiliario ilustra la distribución propuesta.',original:'Fotografía previa a la intervención. Dos estancias comunicadas por una puerta.',plano:'Plano amueblado de la propuesta. El salón y el comedor comparten un solo espacio.'}
all('[data-view]').forEach(b=>b.onclick=()=>{all('[data-view]').forEach(a=>a.setAttribute('aria-pressed',a===b));const k=b.dataset.view;photo(q('.case img'),k,views[k]);q('figcaption').textContent=views[k]})
let n=0
all('.circle').forEach(b=>b.onclick=()=>{n=(n+(b.classList.contains('next')?1:2))%3;photo(q('.home .scene img'),['salon','cocina','dormitorio'][n],'');q('.index').textContent='0'+(n+1)+' / 03';q('.caption').textContent=['Salón','Cocina','Dormitorio'][n]+' · Propuesta 3D';q('.scene img').alt=q('.caption').textContent})
if(q('#extra'))q('#extra').onchange=e=>{q('#total').textContent=e.target.checked?'71 €':'62 €';q('#result').textContent=e.target.checked?'Pagarías 3 € más':'Pagarías 6 € menos'}

all('[data-scene]').forEach(button=>button.onclick=()=>{
 const id=button.dataset.scene
 all('[data-scene]').forEach(a=>a.setAttribute('aria-pressed',String(a===button)))
 photo(q('.scene img'),id,id==='original'?'Fotografía del salón antes de la intervención':'Propuesta 3D del salón tras unir las dos estancias')
})
all('#nav a').forEach(a=>a.addEventListener('click',()=>toggle(false)))
