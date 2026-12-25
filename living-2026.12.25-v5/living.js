'use strict';
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const pressed = (buttons, i) => buttons.forEach((b,j) => b.setAttribute('aria-pressed',j===i));
const header = document.querySelector('header');
const menu = header.querySelector('.menu');
const route=document.querySelector('.route');
if(route){
  const steps=all('.path li',route);
  const number=route.querySelector('.current b');
  const title=route.querySelector('.current span');
  let active;
  function track(){
    const line=header.offsetHeight+Math.max(120,innerHeight*.23);
    const step=steps.filter(s=>s.getBoundingClientRect().top<=line).pop() || steps[0];
    if(step===active)return;
    active?.removeAttribute('aria-current');
    active=step;
    step.setAttribute('aria-current','step');
    number.textContent=step.firstElementChild.textContent;
    title.textContent=step.querySelector('h3').textContent;
  }
  route.classList.add('tracking');
  track();
  addEventListener('scroll',track,{passive:true});
  addEventListener('resize',track);
  addEventListener('load',track);
}
function showMenu(open) {
  header.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
}
header.classList.add('nav-ready');
menu.onclick=()=>{showMenu(!header.classList.contains('open'));if(header.classList.contains('open'))header.querySelector('nav a').focus()};
document.addEventListener('click',e=>{if(!menu.contains(e.target))showMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && header.classList.contains('open')){
    showMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget)) showMenu(false)});
for(const a of all('[data-contact]')){
  const dialog=document.querySelector(a.hash);
  if(!dialog?.showModal) continue;
  a.onclick=e=>{
    e.preventDefault();
    dialog.showModal();
    dialog.onclose=()=>a.focus({preventScroll:true});
  };
  dialog.querySelector('.close').onclick=e=>{e.preventDefault();dialog.close()};
  dialog.onclick=e=>{if(e.target===dialog && !dialog.matches(':hover')) dialog.close()};
}

function setupCompare(box){
  const buttons=all('button',box);
  const input=box.querySelector('input');
  const figures=all('figure',box);
  const set=value=>{
    box.style.setProperty('--pos',value+'%');
    if(input) input.value=value;
    pressed(buttons,value>50?0:1);
    figures[0].setAttribute('aria-hidden',value===0);
    figures[1].setAttribute('aria-hidden',value===100);
  };
  if(input){
    input.oninput=()=>set(Number(input.value));
    const drag=e=>{
      const r=input.getBoundingClientRect();
      set(Math.round(Math.min(1,Math.max(0,(e.clientX-r.left)/r.width))*100));
    };
    input.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0) return;
      e.preventDefault();
      input.focus({preventScroll:true});
      input.setPointerCapture(e.pointerId);
      drag(e);
    };
    input.onpointermove=e=>{if(input.hasPointerCapture(e.pointerId)) drag(e)};
    input.onpointerup=e=>{if(input.hasPointerCapture(e.pointerId)) input.releasePointerCapture(e.pointerId)};
  }
  buttons.forEach((b,i)=>b.onclick=()=>set(i?0:100));
  set(input?Number(input.value):100);
  box.classList.add('ready');
  return ()=>set(100);
}
const resets=new Map(all('.compare').map(el=>[el,setupCompare(el)]));
for(const tour of all('.tour')){
  const anchors=all('.selector a',tour);
  const rooms=all('article',tour);
  function select(hash){
    anchors.forEach(a=>a.hash===hash?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
    rooms.forEach(r=>{
      r.hidden='#'+r.id!==hash;
      if(!r.hidden)resets.get(r.querySelector('.compare'))();
    });
  }
  anchors.forEach(a=>a.onclick=e=>{e.preventDefault();select(a.hash)});
  select(anchors.some(a=>a.hash===location.hash)?location.hash:anchors[0].hash);
  tour.classList.add('enhanced');
}
for(const sheet of all('.bill.interactive')){
  const items=all('button',sheet);
  items.forEach(b=>b.disabled=false);
  const notes=all('p',sheet);
  function highlight(i){
    pressed(items,i);
    notes.forEach((p,j)=>p.hidden=j!==i);
  }
  items.forEach((b,i)=>b.onclick=()=>highlight(i));
  notes.forEach(n=>n.setAttribute('aria-live','polite'));
  highlight(0);
  sheet.classList.add('ready');
}
for(const docs of all('.documents')){
  const buttons=all('button',docs);
  const pages=all('.papers>div',docs);
  buttons.forEach((b,i)=>b.onclick=()=>{
    pressed(buttons,i);
    pages.forEach((p,j)=>p.classList.toggle('chosen',i===j));
  });
  buttons[1].click();
  docs.classList.add('ready');
}
const extra=document.querySelector('#extra');
if(extra){
  extra.disabled=false;
  extra.onchange=()=>{
    document.querySelector('#total').textContent=extra.checked?'71 €':'62 €';
    document.querySelector('#result').textContent=extra.checked?'3 € más al mes':'6 € menos al mes';
  };
  extra.onchange();
}
