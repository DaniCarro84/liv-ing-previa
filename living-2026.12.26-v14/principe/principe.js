'use strict';
(function () {
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const phases = all('.prince-phase');
  const tabs = all('.prince-phase-tabs button');
  const filter = document.querySelector('.prince-room-filter');
  const descriptions = all('.prince-phase-note');
  const dialog = document.querySelector('.prince-lightbox');
  const large = dialog.querySelector('.prince-lightbox-image');
  const status = dialog.querySelector('.prince-lightbox-status');
  const close = dialog.querySelector('[data-close]');
  const previous = dialog.querySelector('[data-previous]');
  const next = dialog.querySelector('[data-next]');
  const roomNames = {
    salon: 'Salón', cocina: 'Cocina', dormitorio: 'Dormitorio',
    habitacion: 'Habitación', bano: 'Baño', pasillo: 'Pasillo',
    patio: 'Patio', plano: 'Plano'
  };
  let phase = 'antes';
  let room = 'todas';
  let returnFocus = null;
  let touchStart = null;
  const posterObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.poster = entry.target.dataset.poster;
      entry.target.dataset.posterReady = 'true';
      posterObserver.unobserve(entry.target);
    }
  }, { rootMargin: '500px 0px' }) : null;

  function phaseNode(key) {
    return phases.find(node => node.dataset.phase === key);
  }

  function writeHash() {
    const hash = '#' + phase + '/' + room;
    if (location.hash !== hash) history.pushState(null, '', hash);
  }

  function updateFilter() {
    const current = phaseNode(phase);
    const groups = all('.prince-group', current);
    const available = groups.map(group => group.dataset.room);
    if (room !== 'todas' && !available.includes(room)) room = 'todas';
    filter.replaceChildren();
    const choices = [['todas', 'Todas'], ...available.map(key => [key, roomNames[key]])];
    for (const [key, label] of choices) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.room = key;
      button.textContent = label;
      button.setAttribute('aria-pressed', String(room === key));
      button.addEventListener('click', () => {
        room = key;
        updateFilter();
        writeHash();
      });
      filter.append(button);
    }
    for (const group of groups) group.hidden = room !== 'todas' && group.dataset.room !== room;
  }

  function activateVideos() {
    for (const video of all('video[data-poster]', phaseNode(phase))) {
      const source = video.querySelector('source[data-src]');
      if (source && !source.src) source.src = source.dataset.src;
      if (source && !video.dataset.ready) {
        video.dataset.ready = 'true';
        video.load();
      }
      if (video.dataset.posterReady) continue;
      if (posterObserver) posterObserver.observe(video);
      else video.poster = video.dataset.poster;
    }
  }

  function render(nextPhase, nextRoom, write = false) {
    if (!phaseNode(nextPhase)) nextPhase = 'antes';
    phase = nextPhase;
    room = nextRoom || 'todas';
    for (const node of phases) node.hidden = node.dataset.phase !== phase;
    for (const button of tabs) {
      const active = button.dataset.phase === phase;
      button.setAttribute('aria-pressed', String(active));
    }
    for (const item of descriptions) item.hidden = item.dataset.phase !== phase;
    updateFilter();
    activateVideos();
    if (write) writeHash();
  }

  function fromHash() {
    const parts = location.hash.slice(1).split('/');
    render(parts[0] || 'antes', parts[1] || 'todas');
    if (!location.hash) history.replaceState(null, '', '#' + phase + '/' + room);
  }

  tabs.forEach(button => button.addEventListener('click', () => {
    const target = button.dataset.phase;
    const existing = all('.prince-group', phaseNode(target)).some(group => group.dataset.room === room);
    render(target, room === 'todas' || existing ? room : 'todas', true);
  }));

  function activeThumbs() {
    return all('.prince-phase:not([hidden]) .prince-thumb:not([hidden])');
  }

  function showLarge() {
    const button = activeThumbs()[large.dataset.index];
    if (!button) return;
    const image = button.querySelector('img');
    large.src = button.dataset.full;
    large.alt = image.alt;
    status.textContent = image.alt;
  }

  function open(button) {
    const list = activeThumbs();
    large.dataset.index = String(list.indexOf(button));
    returnFocus = button;
    showLarge();
    dialog.showModal();
    close.focus({ preventScroll: true });
  }

  function move(amount) {
    const list = activeThumbs();
    if (!list.length) return;
    const index = Number(large.dataset.index);
    large.dataset.index = String((index + amount + list.length) % list.length);
    showLarge();
  }

  all('.prince-thumb').forEach(button => button.addEventListener('click', () => open(button)));
  close.addEventListener('click', () => dialog.close());
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  dialog.addEventListener('cancel', event => { event.preventDefault(); dialog.close(); });
  dialog.addEventListener('close', () => returnFocus?.focus({ preventScroll: true }));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); move(1); }
    if (event.key !== 'Tab') return;
    const controls = all('button:not([disabled])', dialog);
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  });
  large.addEventListener('touchstart', event => {
    const touch = event.changedTouches[0];
    touchStart = [touch.clientX, touch.clientY];
  }, { passive: true });
  large.addEventListener('touchend', event => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart[0], dy = touch.clientY - touchStart[1];
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) move(dx < 0 ? 1 : -1);
    touchStart = null;
  }, { passive: true });

  addEventListener('hashchange', fromHash);
  addEventListener('popstate', fromHash);
  fromHash();
})();
