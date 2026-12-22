/* Iglesia en Redes V20: extensión multimedia, cargar después de site.js y app.js */
(() => {
  'use strict';
  if (typeof premium === 'undefined') return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const videos = new Map();
  const path = name => 'assets/' + encodeURIComponent(name);
  const poster = r => path(r.poster || `${r.id}.webp`);
  const source = r => r.media || `${r.id}.webp`;
  const isVideo = r => /\.(mp4|webm)$/i.test(source(r));
  const isGif = r => /\.gif$/i.test(source(r));
  function image(r, still = false) {
    const img = document.createElement('img');
    img.alt = r.title;
    img.loading = 'lazy';
    img.src = still ? poster(r) : path(source(r));
    img.addEventListener('error', () => { if (img.getAttribute('src') !== poster(r)) img.src = poster(r); }, { once: true });
    return img;
  }
  function sync(v) {
    const dialog = v.closest('dialog');
    const activeDialog = document.querySelector('dialog[open]');
    const visible = videos.get(v) && !document.hidden && (dialog ? dialog.open : !activeDialog);
    if (!visible || (reduced.matches && !dialog)) { v.pause(); return; }
    if (!v.src && v.dataset.src) v.src = v.dataset.src;
    if (!reduced.matches && !dialog) v.play().catch(() => {});
  }
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(e => { if (videos.has(e.target)) { videos.set(e.target, e.isIntersecting && e.intersectionRatio >= .25); sync(e.target); } });
  }, {threshold: .25}) : null;
  function media(r, expanded = false) {
    if (!isVideo(r)) return image(r, !expanded && reduced.matches && isGif(r));
    const v = document.createElement('video');
    v.className = 'premium-video';
    v.poster = poster(r);
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
    v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
    v.preload = 'none'; v.controls = expanded;
    v.setAttribute('aria-label', r.title);
    v.dataset.src = path(source(r));
    v.addEventListener('error', () => { observer?.unobserve(v); videos.delete(v); const fallback = image(r, true); if (expanded) fallback.classList.add('v20-preview-media'); v.replaceWith(fallback); }, {once:true});
    if (expanded) v.src = v.dataset.src;
    else { videos.set(v, !observer); observer?.observe(v); }
    return v;
  }
  const dialog = document.querySelector('dialog.preview');
  let original = null;
  function clearPreview() {
    if (!dialog) return;
    const node = dialog.querySelector('.v20-preview-media');
    if (node) { if (node.tagName === 'VIDEO') { node.pause(); node.removeAttribute('src'); node.load(); } node.replaceWith(original); }
    if (original) original.hidden = false;
  }
  function enhancePreview(r) {
    if (!dialog || !r.media) return;
    clearPreview();
    original = dialog.querySelector('img');
    if (!original) return;
    const node = media(r, true);
    node.classList.add('v20-preview-media');
    original.replaceWith(node);
    if (node.tagName === 'VIDEO' && !reduced.matches) node.play().catch(() => {});
  }
  dialog?.addEventListener('close', () => { clearPreview(); videos.forEach((_,v) => sync(v)); });
  const list = document.querySelector('#premium-list');
  if (list) {
    const items = document.body.classList.contains('portfolio') ? premium : premium.slice(0,3);
    list.querySelectorAll('.premium-card').forEach((card,i) => {
      const r = items[i], thumb = card.querySelector('.thumb');
      if (!r?.media || !thumb) return;
      thumb.querySelector('img')?.replaceWith(media(r));
      const old = thumb.onclick;
      thumb.onclick = e => { clearPreview(); old?.call(thumb,e); enhancePreview(r); };
    });
  }
  const latest = document.querySelector('#latest');
  if (latest && typeof recursos !== 'undefined') {
    const items = [...premium.slice(0,2).map(r=>({r, paid:true})), ...recursos.slice(0,1).map(r=>({r,paid:false}))];
    latest.replaceChildren();
    items.forEach(({r,paid}) => {
      const b = document.createElement('button'); b.type='button'; b.className='new';
      const info = document.createElement('span');
      const tag=document.createElement('span'); tag.className='newtag'; tag.textContent='RECIENTE';
      const title=document.createElement('b'); title.textContent=r.title;
      const kind=document.createElement('small'); kind.textContent=paid?'Recurso Premium':'Recurso gratuito';
      info.append(tag,title,kind); b.append(media(r),info);
      b.onclick=()=>{ if(paid) document.querySelector('#premium')?.scrollIntoView({behavior:'smooth'}); else if(typeof jump==='function') jump(recursos.indexOf(r)); };
      latest.append(b);
    });
  }
  const syncAll=()=>videos.forEach((_,v)=>sync(v));
  document.addEventListener('visibilitychange',syncAll);
  new MutationObserver(syncAll).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  reduced.addEventListener?.('change',syncAll);
  syncAll();
})();
