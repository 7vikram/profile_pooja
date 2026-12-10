document.getElementById('year').textContent = new Date().getFullYear();

(() => {
  const viewer = document.querySelector('[data-slideshow]');
  if (!viewer) return;

  const slides = [...viewer.querySelectorAll('.deck-slide')];
  const progress = [...viewer.querySelectorAll('[data-slide-to]')];
  const status = viewer.querySelector('[data-slide-status]');
  const previous = viewer.querySelector('[data-prev]');
  const next = viewer.querySelector('[data-next]');
  const fullscreen = viewer.querySelector('[data-fullscreen]');
  let current = 0;

  function showSlide(index) {
    current = Math.max(0, Math.min(index, slides.length - 1));
    slides.forEach((slide, i) => {
      slide.hidden = i !== current;
      slide.classList.toggle('is-current', i === current);
    });
    progress.forEach((button, i) => {
      if (i === current) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    status.textContent = `Slide ${current + 1} of ${slides.length}`;
    previous.disabled = current === 0;
    next.disabled = current === slides.length - 1;
  }

  previous.addEventListener('click', () => showSlide(current - 1));
  next.addEventListener('click', () => showSlide(current + 1));
  progress.forEach(button => button.addEventListener('click', () => showSlide(Number(button.dataset.slideTo))));

  viewer.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); showSlide(current - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); showSlide(current + 1); }
    if (event.key === 'Home') { event.preventDefault(); showSlide(0); }
    if (event.key === 'End') { event.preventDefault(); showSlide(slides.length - 1); }
  });

  function syncFullscreen() {
    const active = document.fullscreenElement === viewer || viewer.classList.contains('is-fullscreen');
    fullscreen.setAttribute('aria-pressed', String(active));
    fullscreen.innerHTML = active ? '⛶ <span>Exit full screen</span>' : '⛶ <span>Full screen</span>';
  }
  function closeFullscreen() {
    viewer.classList.remove('is-fullscreen');
    document.body.classList.remove('deck-open');
  }
  fullscreen.addEventListener('click', async () => {
    const active = document.fullscreenElement === viewer || viewer.classList.contains('is-fullscreen');
    if (active) {
      closeFullscreen();
      if (document.fullscreenElement === viewer) await document.exitFullscreen().catch(() => {});
    } else {
      viewer.classList.add('is-fullscreen');
      document.body.classList.add('deck-open');
      if (viewer.requestFullscreen) {
        try { await viewer.requestFullscreen(); viewer.dataset.nativeFullscreen = 'true'; }
        catch { /* Keep the page-level full-screen viewer as the fallback. */ }
      }
    }
    syncFullscreen();
  });
  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement !== viewer && viewer.dataset.nativeFullscreen === 'true') {
      viewer.dataset.nativeFullscreen = 'false';
      closeFullscreen();
    }
    syncFullscreen();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && viewer.classList.contains('is-fullscreen') && !document.fullscreenElement) {
      closeFullscreen();
      syncFullscreen();
    }
  });
  showSlide(0);
})();
