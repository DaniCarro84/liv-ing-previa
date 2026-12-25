'use strict';
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const pressed = (buttons, i) => buttons.forEach((b,j) => b.setAttribute('aria-pressed',j===i));
const header = document.querySelector('header');
const menu = header.querySelector('.menu');
function bar(){
  header.classList.toggle('solid',scrollY>24);
}
bar();
addEventListener('scroll',bar,{passive:true});
const order=document.querySelector('.order');
if(order && 'IntersectionObserver' in window){
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    const target=order.querySelector('.flow span');
    const start=order.querySelector('.flow b').getBoundingClientRect();
    const end=target.getBoundingClientRect();
    target.style.setProperty('--x',start.left+start.width/2-end.left-end.width/2+'px');
    target.style.setProperty('--y',start.top+start.height/2-end.top-end.height/2+'px');
    order.classList.add('arrived');
    observer.disconnect();
  },{threshold:.12});
  observer.observe(order.querySelector('article+article'));
}
const story=document.querySelector('.story');
if(story){
  const steps=all('li',story), frames=all('.scene',story), numbers=all('nav a',story);
  const stage=story.querySelector('.stage'), screen=stage.querySelector('.screen');
  const compact=matchMedia('(max-width:920px)');
  let active=-1, center=0;
  function show(n){
    if(n===active)return;
    active=n;
    frames.forEach((f,j)=>{
      f.hidden=j!==n;
      for(const el of [steps[j],numbers[j]]){
        if(j===n) el.setAttribute('aria-current','step');
        else el.removeAttribute('aria-current');
      }
    });
  }
  function track(){
    if(!story.classList.contains("active"))return;
    const dist=steps.map(s=>{
      const r=s.getBoundingClientRect();
      return Math.abs(r.top+(compact.matches?0:r.height/2)-center);
    });
    show(dist.indexOf(Math.min(...dist)));
  }
  function layout(){
    const top=header.offsetHeight;
    // Cuando no caben escena y texto, recuperar la lectura continua.
    if(innerHeight<560 || (!compact.matches && innerHeight<stage.offsetHeight+top+12 && story.classList.contains('active'))){
      if(story.classList.contains('active')){
        story.classList.remove('active');
        frames.forEach((f,i)=>{f.hidden=false;steps[i].prepend(f)});
        active=-1;
      }
      return;
    }
    if(!story.classList.contains('active')){
      frames.forEach(f=>screen.append(f));
      story.classList.add('active');
      show(0);
      if(!compact.matches && innerHeight<stage.offsetHeight+top+12)return layout();
    }
    const height=stage.offsetHeight;
    const y=compact.matches?top:Math.max(top+8,(innerHeight+top-height)/2);
    story.style.setProperty('--top',y+'px');
    center=compact.matches?top+height:y+height/2;
    const pad=compact.matches?0:Math.max(0,(height-steps[0].offsetHeight)/2);
    story.querySelector('ol').style.paddingBlock=pad+'px';
    track();
  }
  function jump(n){
    if(!story.classList.contains('active'))return;
    if(n===0){
      const offset=story.previousElementSibling.offsetHeight+parseFloat(getComputedStyle(story.previousElementSibling).marginBottom)+16;
      const room=innerHeight-header.offsetHeight-stage.offsetHeight-(compact.matches?steps[0].offsetHeight:0);
      const target=header.offsetHeight+(room>offset?offset:0);
      scrollBy({top:story.getBoundingClientRect().top-target,behavior:'instant'});
      track();
      return;
    }
    const r=steps[n].getBoundingClientRect();
    scrollBy({top:r.top+(compact.matches?0:r.height/2)-center,behavior:'instant'});
    track();
  }
  numbers.forEach((a,i)=>a.onclick=e=>{e.preventDefault();jump(i)});
  frames.forEach(f=>screen.append(f));
  story.classList.add('active');
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      story.classList.add('entered');
      observer.disconnect();
    },{threshold:.4});
    observer.observe(stage);
  }
  show(0);
  layout();
  addEventListener('resize',layout);
  addEventListener('scroll',track,{passive:true});
  addEventListener('load',()=>{
    layout();
    const n=numbers.findIndex(a=>a.hash===location.hash);
    if(n>=0)jump(n);
  });
  document.fonts.ready.then(layout);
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
  const captions=all('figcaption span',box);
  const foot=document.createElement('p');
  if(captions.length)box.append(foot);
  function selectView(i){
    pressed(buttons,i);
    if(captions.length && foot.textContent!==captions[i].textContent)
      foot.textContent=captions[i].textContent;
  }
  if(!input){
    function pick(i){
      selectView(i);
      figures.forEach((el,j)=>el.hidden=j!==i);
    }
    buttons.forEach((b,i)=>b.onclick=()=>pick(i));
    box.classList.add('ready');
    pick(0);
    return ()=>pick(0);
  }
  const set=value=>{
    box.style.setProperty('--pos',value+'%');
    if(input) input.value=value;
    selectView(value>50?0:1);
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
