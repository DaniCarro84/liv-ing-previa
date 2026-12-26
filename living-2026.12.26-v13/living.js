'use strict';
function all(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}
function pressed(buttons, i) {
  buttons.forEach(function (b,j) { b.setAttribute('aria-pressed',j===i); });
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const header = document.querySelector('header');
const menu = header.querySelector('.menu');
function bar() { header.classList.toggle('solid', scrollY > 24); }
bar();
addEventListener('scroll', bar, {passive:true});
function showMenu(open) {
  header.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
  const label = open ? 'Cerrar' : 'Menú';
  menu.setAttribute('aria-label',label);
  menu.querySelector('.menu-label').textContent = label;
}
header.classList.add('nav-ready');
menu.onclick=function () {
  showMenu(!header.classList.contains('open'));
  if(header.classList.contains('open')) header.querySelector('nav a').focus();
};
document.addEventListener('click',function (e) { if(!menu.contains(e.target)) showMenu(false); });
document.addEventListener('keydown',function (e) {
  if(e.key==='Escape' && header.classList.contains('open')){
    showMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout',function (e) { if(!header.contains(e.relatedTarget)) showMenu(false); });
for(const dialog of all('.contact-dialog')){
  const email=dialog.querySelector('.contact-email');
  const status=dialog.querySelector('.copy-status');
  const close=dialog.querySelector('.close');
  const mail=dialog.querySelector('a[href^="mailto:"]');
  const boxes=all('.contact-options input',dialog);
  const fields=new URLSearchParams(mail.search);
  let trigger;
  function prepareSaleMail(){
    const subject=trigger?.hasAttribute('data-valuation')?'Valoración de mi piso':'Vender mi piso';
    const concerns=boxes.filter(function (box) { return box.checked; })
      .map(function (box) { return box.value; }).join(', ');
    const body=fields.get('body').replace('Me preocupa:',concerns?'Me preocupa: '+concerns:'Me preocupa:');
    mail.href='mailto:'+email.textContent+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  }
  if(boxes.length) dialog.addEventListener('change',prepareSaleMail);
  for(const access of all('[data-contact][href="#'+dialog.id+'"]')){
    access.addEventListener('click',function (event) {
      if(event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      trigger=access;
      status.hidden=true;
      status.textContent='';
      if(boxes.length){
        for(const box of boxes) box.checked=false;
        prepareSaleMail();
      }
      dialog.showModal();
      dialog.scrollTop=0;
      close.focus({preventScroll:true});
    });
  }
  close.onclick=function (event) { event.preventDefault(); dialog.close(); };
  dialog.onclose=function () { trigger?.focus({preventScroll:true}); };
  dialog.onclick=function (event) {
    if(event.target!==dialog) return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) dialog.close();
  };
  dialog.querySelector('.copy-email').onclick=async function () {
    try {
      await navigator.clipboard.writeText(email.textContent);
      status.textContent='Dirección copiada.';
    } catch {
      const range=document.createRange(), selection=getSelection();
      range.selectNodeContents(email);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent='Dirección seleccionada. Puedes copiarla desde el menú de tu dispositivo.';
    }
    status.hidden=false;
  };
}

function saveFragment(hash, replace=false) {
  if(location.hash===hash) return;
  if(replace) history.replaceState(null,'',hash);
  else history.pushState(null,'',hash);
}

function openLinkedDetails() {
  const target=document.getElementById(location.hash.slice(1));
  if(target?.matches('details')) target.open=true;
}
openLinkedDetails();
addEventListener('hashchange',openLinkedDetails);
// Hay siempre una base opaca. Con un cambio a mitad de camino conservamos
// la mezcla visible y animamos únicamente el destino y las capas superiores.
function dissolve(layers, initial) {
  let request=0, stack=[initial];
  const running=new Map();
  function visible(layer, yes) {
    layer.style.visibility=yes?'visible':'hidden';
    layer.inert=!yes;
  }
  function settle(target) {
    for(const layer of layers){
      visible(layer,layer===target);
      layer.style.opacity=layer===target?'1':'0';
      layer.style.zIndex=layer===target?'1':'0';
    }
    stack=[target];
  }
  settle(initial);
  return async function (target, commit, decoded = false) {
    const ticket=++request;
    try {
      if(!decoded) await Promise.all(all('img',target).map(function (img) { return img.decode(); }));
    } catch {
      if(all('img',target).some(function (img) { return !img.naturalWidth; })) return;
    }
    if(ticket!==request) return;
    if(commit) commit();
    for(const [layer,animation] of running){
      layer.style.opacity=getComputedStyle(layer).opacity;
      animation.cancel();
    }
    running.clear();
    if(reduced.matches || (stack.length===1 && target===stack[0])){
      settle(target);
      return;
    }
    if(!stack.includes(target)) stack.push(target);
    visible(target,true);
    const at=stack.indexOf(target);
    stack.forEach(function (layer,i) {
      layer.inert=layer!==target;
      layer.style.zIndex=String(i+1);
      const from=Number(layer.style.opacity);
      const to=i<at ? from : Number(i===at);
      if(from===to) return;
      layer.style.opacity=String(to);
      const animation=layer.animate([{opacity:from},{opacity:to}],{
        duration:600,easing:'ease-in-out'
      });
      running.set(layer,animation);
    });
    const tail=Array.from(running.values()).pop();
    function finish() {
      if(tail && !Array.from(running.values()).includes(tail)) return;
      running.clear();
      settle(target);
    }
    if(tail) tail.onfinish=finish;
    else finish();
  };
}

function kitchen(box, chosen) {
  const input=box.querySelector('input'), buttons=all('button',box);
  const photos=box.querySelector('.photos');
  function set(value, slide=false) {
    photos.classList.toggle('sliding',slide);
    photos.style.setProperty('--pos',value+'%');
    input.value=value;
    pressed(buttons,value===50?-1:value>50?0:1);
  }
  input.oninput=function () { set(Number(input.value)); };
  input.onchange=function () { chosen?.(Number(input.value)); };
  function drag(e) {
    const r=input.getBoundingClientRect();
    set(Math.round(Math.min(1,Math.max(0,(e.clientX-r.left)/r.width))*100));
  }
  input.onpointerdown=function (e) {
    if(!e.isPrimary || e.button!==0) return;
    e.preventDefault();
    input.focus({preventScroll:true});
    input.setPointerCapture(e.pointerId);
    drag(e);
  };
  input.onpointermove=function (e) { if(input.hasPointerCapture(e.pointerId)) drag(e); };
  input.onpointerup=function (e) {
    if(!input.hasPointerCapture(e.pointerId)) return;
    input.releasePointerCapture(e.pointerId);
    chosen?.(Number(input.value));
  };
  buttons.forEach(function (b,i) {
    b.onclick=function () {
      const value=i?0:100;
      set(value,true);
      chosen?.(value);
    };
  });
  set(Number(input.value));
  box.classList.add('ready');
  return set;
}
const sale=document.querySelector('.sale .compare');
if(sale) kitchen(sale);

const pair=document.querySelector('.ad-pair');
if(pair){
  const viewers=all('.ad-photos',pair).map(function (photos) {
    const frames=all('figure',photos);
    const fade=dissolve(frames,frames[0]);
    frames.forEach(function (frame) { frame.hidden=false; });
    return { frames, fade };
  });
  const strips=all('.ad-controls',pair);
  let request=0;
  let leftRoom='salon';
  async function selectRoom(room){
    const ticket=++request;
    const plan=room==='plano';
    const targets=viewers.map(function (viewer) {
      return viewer.frames.find(function (frame) { return frame.dataset.room===room; });
    });
    try {
      await Promise.all(targets.filter(Boolean).map(function (frame) {
        return frame.querySelector('img').decode();
      }));
    } catch {
      return;
    }
    if(ticket!==request) return;
    if(!plan) leftRoom=room;
    targets.forEach(function (frame,i) {
      if(frame) viewers[i].fade(frame,null,true);
    });
    strips.forEach(function (strip) {
      const buttons=all('button',strip);
      const selected=strip.closest('.property-ad')===viewers[0].frames[0].closest('.property-ad')?leftRoom:room;
      pressed(buttons,buttons.findIndex(function (button) { return button.dataset.room===selected; }));
    });
  }
  strips.forEach(function (strip) {
    strip.addEventListener('click',function (event) {
      const button=event.target.closest('button');
      if(!button) return;
      if(strip.parentElement===pair) pair.scrollIntoView({block:'start',behavior:'instant'});
      selectRoom(button.dataset.room);
    });
    strip.hidden=false;
  });
}

const tour=document.querySelector('.tour');
if(tour){
  const anchors=all('.selector a',tour), rooms=all('article',tour);
  const container=tour.querySelector('.rooms');
  const stage=document.createElement('div');
  stage.className='viewer';
  container.prepend(stage);
  const phases=['antes','3d','terminada'];
  const layers=[];
  const views=rooms.map(function (room) {
    const buttons=all('button',room);
    const photos=room.querySelector('.photos');
    const frames=all('figure',photos);
    const slider=room.querySelector('input');
    const box=room.querySelector('.compare');
    function save(value){
      const phase=value===100?phases[0]:value===0?phases[1]:'mezcla-'+value;
      saveFragment('#'+room.id+'/'+phase);
    }
    const set=slider?kitchen(box,save):null;
    box.classList.add('ready');
    if(slider) layers.push(photos);
    else {
      layers.push(...frames);
      photos.remove();
    }
    function pick(phase, write=false) {
      const i=phases.indexOf(phase);
      const mix=/^mezcla-(\d{1,2})$/.exec(phase);
      const frame=frames[i]||frames[0];
      fade(slider?photos:frame,function () {
        for(const other of rooms) other.hidden=room!==other;
        for(const a of anchors){
          if(a.hash==='#'+room.id) a.setAttribute('aria-current','true');
          else a.removeAttribute('aria-current');
        }
        if(slider) set(mix?Number(mix[1]):i===1?0:100);
        else pressed(buttons,i);
        if(write) saveFragment('#'+room.id+'/'+phase);
      });
    }
    if(!slider) buttons.forEach(function (b,i) { b.onclick=function () { pick(phases[i],true); }; });
    return {pick, phases:phases.slice(0,frames.length), slider};
  });
  stage.append(...layers);
  const fade=dissolve(layers,layers[0]);
  function select(hash, write=false) {
    const [id, phase]=hash.slice(1).split('/');
    const index=rooms.findIndex(function (room) { return room.id===id; });
    if(index<0){
      if(!hash) views[0].pick(phases[0]);
      return;
    }
    const view=views[index];
    view.pick(view.phases.includes(phase) || (view.slider && /^mezcla-\d{1,2}$/.test(phase))?phase:phases[0],write);
    if(!write) stage.scrollIntoView({block:'start',behavior:'instant'});
  }
  anchors.forEach(function (a) { a.onclick=function (e) {
    if(e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    select(a.hash,true);
  }; });
  tour.classList.add('enhanced');
  rooms.forEach(function (r,i) { r.hidden=i!==0; });
  select(location.hash);
  addEventListener('hashchange',function () { select(location.hash); });
}

const story=document.querySelector('.story');
if(story){
  const steps=all('li',story), frames=all('.scene',story), numbers=all('nav a',story);
  const stage=story.querySelector('.stage'), screen=stage.querySelector('.screen');
  const compact=matchMedia('(max-width:920px)');
  let active=-1, center=0, fade;
  function stepState(a){
    return '#pasos/'+a.hash.slice(1);
  }
  function linkedNumber(){
    return numbers.findIndex(function (a) { return a.hash===location.hash || stepState(a)===location.hash; });
  }
  function show(n){
    if(n===active)return;
    active=n;
    frames.forEach(function (f,j) {
      for(const el of [steps[j],numbers[j]]){
        if(j===n) el.setAttribute('aria-current','step');
        else el.removeAttribute('aria-current');
      }
    });
    const fill=n===5?'100%':'calc('+n*20+'% + var(--size) * '+(5-2*n)+' / 10)';
    stage.querySelector('nav').style.setProperty('--fill',fill);
    fade(frames[n],function () {
      frames.forEach(function (f,i) { f.classList.toggle('current',i===n); });
    });
  }
  function track(write=false){
    if(!story.classList.contains('active'))return;
    const dist=steps.map(function (s) {
      const r=s.getBoundingClientRect();
      return Math.abs(r.top+(compact.matches?0:r.height/2)-center);
    });
    const n=dist.indexOf(Math.min(...dist));
    show(n);
    const bounds=story.querySelector('ol').getBoundingClientRect();
    if(write && bounds.top<=center && bounds.bottom>center &&
      (!location.hash || location.hash==='#pasos' || location.hash.startsWith('#pasos/'))){
      saveFragment(stepState(numbers[n]),true);
    }
  }
  function layout(){
    const top=header.offsetHeight;
    if(innerHeight<560 || (!compact.matches && innerHeight<stage.offsetHeight+top+12 && story.classList.contains('active'))){
      if(story.classList.contains('active')){
        story.classList.remove('active');
        frames.forEach(function (f,i) { steps[i].prepend(f); f.inert=false; });
        active=-1;
      }
      return;
    }
    if(!story.classList.contains('active')){
      screen.append(...frames);
      story.classList.add('active');
      fade=dissolve(frames,frames[0]);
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
    const r=steps[n].getBoundingClientRect();
    scrollBy({top:r.top+(compact.matches?0:r.height/2)-center,behavior:'instant'});
    track();
  }
  numbers.forEach(function (a,i) { a.onclick=function (e) {
    if(!story.classList.contains('active') || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    saveFragment(stepState(a));
    jump(i);
  }; });
  function linkedStep(){
    const n=linkedNumber();
    if(n<0) return;
    if(story.classList.contains('active')) jump(n);
    else steps[n].scrollIntoView({block:'start',behavior:'instant'});
  }
  layout();
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(function ([entry]) {
      if(entry.isIntersecting){ story.classList.add('entered'); observer.disconnect(); }
    },{threshold:.4});
    observer.observe(stage);
  }
  addEventListener('resize',layout);
  addEventListener('scroll',function () { track(true); },{passive:true});
  addEventListener('load',function () {
    layout();
    linkedStep();
  });
  addEventListener('hashchange',linkedStep);
  document.fonts.ready.then(function () {
    layout();
    linkedStep();
  });
}
for(const docs of all('.documents')){
  const buttons=all('button',docs);
  const pages=all('.papers>div',docs);
  buttons.forEach(function (b,i) {
    b.onclick=function () {
      pressed(buttons,i);
      pages.forEach(function (p,j) { p.classList.toggle('chosen',i===j); });
    };
  });
  buttons[1].click();
  docs.classList.add('ready');
}
const extra=document.querySelector('#extra');
if(extra){
  extra.disabled=false;
  extra.onchange=function () {
    document.querySelector('#total').textContent=extra.checked?'71 €':'62 €';
    document.querySelector('#result').textContent=extra.checked?'3 € más al mes':'6 € menos al mes';
  };
  extra.onchange();
}

const order = document.querySelector('.order');
if (order) {
  const rows = all('article', order).map(function (row) {
    return { buttons: all('.flow button', row), copy: all('.order-copy p', row) };
  });
  let active = -1;
  function showMoment(moment) {
    if (active === moment) return;
    for (const row of rows) {
      pressed(row.buttons, moment);
      row.copy.forEach(function (phrase, index) {
        phrase.inert = index !== moment;
        phrase.getAnimations().forEach(function (animation) { animation.cancel(); });
        if (index === moment && active !== -1 && !reduced.matches) {
          phrase.animate([{ opacity: .8 }, { opacity: 1 }], { duration: 140, easing: 'ease-out' });
        }
      });
    }
    active = moment;
  }
  showMoment(0);
  order.classList.add('ready');
  for (const row of rows) {
    row.buttons.forEach(function (button, moment) {
      button.disabled = false;
      button.addEventListener('click', function () { showMoment(moment); });
    });
  }
}
