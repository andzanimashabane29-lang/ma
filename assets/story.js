const story = document.querySelector('.table-story');
const chapters = [...story.querySelectorAll('[data-scene]')];
const slides = [...story.querySelectorAll('.story-slide')];
const indicators = [...story.querySelectorAll('.story-progress span')];
const front = document.querySelector('.front');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let frame;
let scene = -1;

function updateMotion() {
  frame = undefined;
  if (reducedMotion.matches) return;
  const heroBounds = front.getBoundingClientRect();
  if (heroBounds.bottom > 0) {
    const offset = Math.min(64, Math.max(0, -heroBounds.top) * .18);
    front.style.setProperty('--photo-offset', offset + 'px');
  }
  const middle = window.innerHeight * .52;
  const active = chapters.findLastIndex(chapter => chapter.getBoundingClientRect().top <= middle);
  const next = Math.max(0, active);
  if (next === scene) return;
  scene = next;
  slides.forEach((slide, index) => slide.classList.toggle('is-current', index === scene));
  indicators.forEach((indicator, index) => indicator.classList.toggle('is-current', index === scene));
}

function queueMotion() {
  if (!reducedMotion.matches && frame === undefined) frame = requestAnimationFrame(updateMotion);
}

function setMotion() {
  story.classList.toggle('has-motion', !reducedMotion.matches);
  if (reducedMotion.matches) front.style.removeProperty('--photo-offset');
  else queueMotion();
}

window.addEventListener('scroll', queueMotion, { passive: true });
window.addEventListener('resize', queueMotion);
reducedMotion.addEventListener('change', setMotion);
setMotion();

const viewer = document.querySelector('#photo-viewer');
const fullPhoto = viewer.querySelector('img');
document.addEventListener('click', event => {
  const link = event.target.closest('[data-photo]');
  if (!link || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      typeof viewer.showModal !== 'function') return;
  event.preventDefault();
  fullPhoto.alt = link.querySelector('img').alt;
  fullPhoto.src = link.href;
  viewer.showModal();
});
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
