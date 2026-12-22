const stage = document.querySelector('.stage');
const slides = document.querySelector('#slides');
const dots = document.querySelector('#dots');
let current = 0;
const n = recursos.length;

recursos.forEach((r, i) => {
  const card = document.createElement('article');
  card.className = 'slide';
  card.tabIndex = 0;
  card.setAttribute('aria-label', r.title);
  card.innerHTML = `<img src="assets/${r.id}.webp" alt="${r.title}"><div class="overlay"><h3>${r.title}</h3><p>${r.description}</p>${r.download ? `<a href="${r.download}" target="_blank" rel="noopener noreferrer">Descargar Recursos</a>` : `<button class="pending-download" disabled>Descarga próximamente</button>`}</div>`;
  card.onclick = e => {
    if (!e.target.closest('a')) show(i);
  };
  card.onkeydown = e => {
    if (e.target === card && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      show(i);
    }
  };
  slides.append(card);

  let d = document.createElement('button');
  d.className = 'dot';
  d.setAttribute('aria-label', r.title);
  d.onclick = () => show(i);
  dots.append(d);
});

function jump(i) {
  show(i);
  document.querySelector('#recursos').scrollIntoView({ behavior: 'smooth' });
}


const recientes = [
  ...premium.slice(0, 2).map(r => ({ ...r, tipo: 'premium' })),
  ...recursos.slice(0, 1).map(r => ({ ...r, tipo: 'gratis' }))
];

recientes.forEach(r => {
  const b = document.createElement('button');
  b.className = 'new';

  b.innerHTML = `
    <img src="assets/${r.id}.webp" alt="${r.title}">
    <span>
      <span class="newtag">RECIENTE</span>
      <b>${r.title}</b>
      <small>${r.tipo === 'premium'
        ? 'Recurso Premium'
        : 'Recurso gratuito'}</small>
    </span>`;

  b.onclick = () => {
    if (r.tipo === 'premium') {
      document.querySelector('#premium')
        .scrollIntoView({ behavior: 'smooth' });
    } else {
      jump(recursos.findIndex(item => item.id === r.id));
    }
  };

  document.querySelector('#latest').append(b);
});


function show(i) {
  const next = (i + n) % n;
  const step = innerWidth < 480 ? 92 : innerWidth < 850 ? 130 : Math.min(235, innerWidth * .17);
  const cards = [...slides.children];
  const layout = cards.map((card, j) => {
    let offset = (j - next + n) % n;
    if (offset > n / 2) offset -= n;
    const old = card.dataset.offset === undefined ? null : Number(card.dataset.offset);
    const opposite = n % 2 === 0 && Math.abs(offset) === n / 2;
    if (opposite && old !== null && old < 0) offset = -n / 2;
    return { card, offset, old, opposite, wasHidden: card.dataset.hidden === 'true' };
  });
  const transform = (offset) => `translate(-50%,-50%) translateX(${offset * step}px) scale(${1 - Math.abs(offset) * .17})`;

  // Place previously hidden cards on their entering side before animating.
  layout.forEach(({ card, offset, wasHidden, opposite, old }) => {
    if (wasHidden && !opposite && old !== null) {
      card.style.transition = 'none';
      card.style.transform = transform(Math.sign(offset || 1) * n / 2);
      card.style.opacity = '0';
    }
    if (old === null) {
      card.style.transition = 'none';
    }
  });

  void stage.offsetWidth;
  current = next;

  layout.forEach(({ card, offset, opposite, old }) => {
    const a = Math.abs(offset);
    card.style.transition = old === null ? 'none' : '';
    card.style.opacity = opposite ? '0' : '1';
    card.style.pointerEvents = opposite ? 'none' : 'auto';
    card.style.visibility = 'visible';
    card.tabIndex = opposite ? -1 : 0;
    card.inert = opposite;
    card.setAttribute('aria-hidden', String(opposite));
    card.style.transform = transform(offset);
    card.style.zIndex = 5 - a;
    card.style.filter = a ? `grayscale(${a === 2 ? .9 : .65}) brightness(${a === 2 ? .74 : .85})` : 'none';
    card.classList.toggle('active', !a);
    card.setAttribute('aria-current', !a ? 'true' : 'false');
    card.dataset.offset = offset;
    card.dataset.hidden = String(opposite);
  });

  [...dots.children].forEach((d, j) => {
    d.classList.toggle('on', j === current);
    d.setAttribute('aria-pressed', j === current);
  });

  if (layout.some(x => x.old === null)) requestAnimationFrame(() => cards.forEach(c => c.style.transition = ''));
}

document.querySelector('.prev').onclick = () => show(current - 1);
document.querySelector('.next').onclick = () => show(current + 1);

stage.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    show(current + (e.key === 'ArrowLeft' ? -1 : 1));
  }
});

let start;
stage.addEventListener('touchstart', e => start = e.touches[0].clientX, { passive: true });
stage.addEventListener('touchend', e => {
  let dx = e.changedTouches[0].clientX - start;
  if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
}, { passive: true });

window.addEventListener('resize', () => show(current));
show(0);

// Rotación automática: dos segundos, con pausa durante la interacción.
const resourceSection = document.querySelector('#recursos');
const autoButton = document.querySelector('#resource-autoplay');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let autoPaused = motion.matches, resourceTimer, hovering = false, inView = true;

function scheduleResource() {
  clearTimeout(resourceTimer);
  if (!autoPaused && !hovering && inView && !document.hidden && !resourceSection.contains(document.activeElement) && !document.querySelector('dialog[open]')) {
    resourceTimer = setTimeout(() => {
      show(current + 1);
      scheduleResource();
    }, 2000);
  }
}

function syncAutoButton() {
  autoButton.textContent = autoPaused ? '▶ Reproducir' : 'Ⅱ Pausar';
  autoButton.setAttribute('aria-label', autoPaused ? 'Reproducir carrusel' : 'Pausar carrusel');
}

autoButton.addEventListener('click', () => {
  autoPaused = !autoPaused;
  syncAutoButton();
  autoButton.blur();
  scheduleResource();
});

stage.addEventListener('pointerenter', e => {
  if (e.pointerType === 'mouse') {
    hovering = true;
    scheduleResource();
  }
});
stage.addEventListener('pointerleave', () => {
  hovering = false;
  scheduleResource();
});

resourceSection.addEventListener('focusin', scheduleResource);
resourceSection.addEventListener('focusout', () => setTimeout(scheduleResource, 0));
resourceSection.addEventListener('click', scheduleResource);
stage.addEventListener('touchend', scheduleResource, { passive: true });

document.querySelector('#latest').addEventListener('click', scheduleResource);

document.addEventListener('visibilitychange', scheduleResource);

if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        scheduleResource();
    }, { threshold: .25 }).observe(stage);
}

new MutationObserver(scheduleResource).observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ['open']
});

syncAutoButton();
scheduleResource();

