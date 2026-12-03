const grid = document.getElementById('work-grid');
const samples = [...(window.portfolioConfig?.samples || []), ...(window.portfolioConfig?.additionalSamples || [])];
const galleryOrder = window.portfolioConfig?.galleryOrder || [];
const galleryRank = sample => {
  const index = galleryOrder.indexOf(sample.title);
  return index < 0 ? galleryOrder.length : index;
};
samples.sort((a, b) => galleryRank(a) - galleryRank(b));
const dialog = document.getElementById('video-dialog');
const videoContainer = document.getElementById('video-container');
let activeTrigger = null;

function safeUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value, location.origin);
    const allowed = url.protocol === 'https:' || (url.protocol === 'http:' && url.origin === location.origin);
    return allowed ? url : null;
  } catch { return null; }
}

function openVideo(sample, trigger) {
  const url = safeUrl(sample.url);
  if (!url) return;
  activeTrigger = trigger;
  dialog.classList.toggle('is-vertical', sample.type === 'short');
  document.getElementById('video-title').textContent = sample.title;
  let embed = '';
  if (url.hostname === 'youtu.be') embed = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(url.pathname.slice(1));
  if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)) {
    const id = url.searchParams.get('v') || url.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/)?.[1];
    if (id) embed = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id);
  }
  if (['vimeo.com', 'www.vimeo.com'].includes(url.hostname)) {
    const id = url.pathname.match(/^\/(\d+)/)?.[1];
    if (id) embed = 'https://player.vimeo.com/video/' + id;
  }
  videoContainer.replaceChildren();
  if (embed) {
    const frame = document.createElement('iframe');
    frame.src = embed; frame.title = sample.title; frame.allow = 'fullscreen; picture-in-picture'; frame.allowFullscreen = true;
    videoContainer.append(frame);
  } else if (/\.(mp4|webm)$/i.test(url.pathname)) {
    const video = document.createElement('video');
    video.src = url.href; video.controls = true; video.playsInline = true; video.preload = 'metadata'; video.autoplay = true;
    video.setAttribute('aria-label', sample.title);
    const poster = safeUrl(sample.poster); if (poster) video.poster = poster.href;
    videoContainer.append(video);
  } else {
    const link = document.createElement('a'); link.href = url.href; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.className = 'button primary'; link.textContent = 'Watch video'; videoContainer.append(link);
  }
  dialog.showModal();
  const nativeVideo = videoContainer.querySelector('video');
  if (nativeVideo) nativeVideo.play().catch(() => {});
}

samples.forEach(sample => {
  const card = document.createElement('article');
  card.className = 'work-card' + (sample.type === 'long' ? ' landscape' : ''); card.dataset.type = sample.type;
  const playable = !!safeUrl(sample.url);
  const frame = document.createElement(playable ? 'button' : 'div'); frame.className = 'sample-frame' + (playable ? ' video-trigger' : '');
  if (playable) {
    frame.type = 'button'; frame.setAttribute('aria-label', 'Play ' + sample.title);
    const poster = safeUrl(sample.poster); if (poster) { const img = document.createElement('img'); img.src = poster.href; img.alt = ''; img.loading = 'lazy'; frame.append(img); }
    const play = document.createElement('span'); play.className = 'play-icon'; play.textContent = '▶'; play.setAttribute('aria-hidden','true'); frame.append(play);
    frame.addEventListener('click', () => openVideo(sample, frame));
  } else {
    frame.setAttribute('role','img'); frame.setAttribute('aria-label', sample.title + ' — blank video placeholder');
    const cross = document.createElement('span'); cross.className = 'placeholder-cross'; cross.textContent = '+'; cross.setAttribute('aria-hidden','true'); frame.append(cross);
  }
  const label = document.createElement('span'); label.className = 'sample-label'; label.textContent = playable ? 'WATCH THE EDIT' : 'COMING SOON'; frame.append(label);
  const ratio = document.createElement('span'); ratio.className = 'frame-format mono'; ratio.textContent = sample.type === 'long' ? '16:9' : '9:16'; frame.append(ratio);
  const copy = document.createElement('div'); const title = document.createElement('h3'); title.textContent = sample.title; const meta = document.createElement('p'); meta.className = 'card-meta'; meta.textContent = sample.format + (playable ? '' : ' · Sample to be added'); copy.append(title,meta); card.append(frame,copy); grid.append(card);
});

document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach(item => { const selected = item === button; item.classList.toggle('active', selected); item.setAttribute('aria-pressed', String(selected)); });
  let count = 0;
  grid.querySelectorAll('.work-card').forEach(card => { const visible = button.dataset.filter === 'all' || card.dataset.type === button.dataset.filter; card.hidden = !visible; if (visible) count++; });
  document.getElementById('filter-status').textContent = count + ' portfolio slots shown';
}));

const menuToggle = document.querySelector('.menu-toggle');
const clientStrip = document.getElementById('clients');
const clientList = document.getElementById('client-list');
if (clientStrip && clientList) {
  (window.portfolioConfig?.clients || []).forEach(client => {
    const imageUrl = safeUrl(client.image);
    if (!client.name || !imageUrl) return;
    const item = document.createElement('li');
    item.className = 'client-card';
    const avatar = document.createElement('span');
    avatar.className = 'client-avatar' + (client.logo ? ' client-avatar--logo' : '');
    avatar.dataset.client = client.id || '';
    const image = document.createElement('img');
    image.src = imageUrl.href; image.alt = ''; image.width = 56; image.height = 56; image.loading = 'lazy';
    avatar.append(image);
    const copy = document.createElement('span'); copy.className = 'client-details';
    const name = document.createElement('strong'); name.className = 'client-name'; name.textContent = client.name;
    if (client.role) {
      const role = document.createElement('span'); role.className = 'client-role'; role.textContent = client.role;
      name.append(role);
    }
    copy.append(name);
    if (client.detail) {
      const detail = document.createElement('span'); detail.className = 'client-meta'; detail.textContent = client.detail;
      copy.append(detail);
    }
    item.append(avatar, copy); clientList.append(item);
  });
  clientStrip.hidden = !clientList.children.length;
  if (clientList.children.length) {
    const viewport = clientStrip.querySelector('.clients-window');
    const track = clientStrip.querySelector('.clients-track');
    const pauseButton = clientStrip.querySelector('.clients-toggle');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const fillClientTrack = () => {
      track.querySelectorAll('[data-client-copy]').forEach(copy => copy.remove());
      const distance = clientList.getBoundingClientRect().width;
      if (!distance) return;
      // Include enough complete copies to fill even an ultrawide viewport at the loop boundary.
      const copies = Math.ceil(viewport.clientWidth / distance);
      for (let index = 0; index < copies; index++) {
        const copy = clientList.cloneNode(true);
        copy.removeAttribute('id');
        copy.dataset.clientCopy = '';
        copy.setAttribute('aria-hidden', 'true');
        copy.inert = true;
        copy.querySelectorAll('img').forEach(image => { image.loading = 'eager'; });
        track.append(copy);
      }
      track.style.setProperty('--client-distance', `${distance}px`);
      track.style.setProperty('--client-duration', `${distance / (innerWidth <= 700 ? 26 : 38)}s`);
      pauseButton.hidden = reducedMotion.matches;
    };
    pauseButton.addEventListener('click', () => {
      const paused = clientStrip.classList.toggle('is-paused');
      pauseButton.textContent = paused ? 'Play' : 'Pause';
      pauseButton.setAttribute('aria-pressed', String(paused));
      pauseButton.setAttribute('aria-label', paused ? 'Resume client scrolling' : 'Pause client scrolling');
    });
    new ResizeObserver(fillClientTrack).observe(viewport);
    reducedMotion.addEventListener('change', fillClientTrack);
    document.fonts.ready.then(fillClientTrack);
  }
}
const nav = document.getElementById('navigation');
function closeMenu() { nav.classList.remove('open'); menuToggle.setAttribute('aria-expanded','false'); }
menuToggle.addEventListener('click', () => { const expanded = menuToggle.getAttribute('aria-expanded') !== 'true'; menuToggle.setAttribute('aria-expanded',String(expanded)); nav.classList.toggle('open',expanded); });
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if(event.key === 'Escape') closeMenu(); });
document.getElementById('close-video').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => { videoContainer.querySelector('video')?.pause(); videoContainer.replaceChildren(); activeTrigger?.focus({preventScroll:true}); });
dialog.addEventListener('click', event => { if(event.target === dialog) { const rect = dialog.getBoundingClientRect(); if(event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
document.getElementById('year').textContent = new Date().getFullYear();
