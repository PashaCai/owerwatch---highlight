// Keys match the artwork used by the five gallery panels.
const highlights = {
  dva: ['dva/01', 'dva/02', 'dva/03', 'dva/04'],
  Orisa: ['orisa/01'],
  anran: ['anran/01'],
  SHION: ['shion/01', 'shion/02'],
  illrai: ['illari/01']
};

(() => {
  const stage = el('stage');
  const video = el('film');
  const toggle = el('toggle-film');
  const notice = el('film-notice');
  const galleryItems = stage.querySelectorAll('#core, nav, .caption, aside');
  let clips = [];
  let clipIndex = 0;
  let transitionTimer;
  let generation = 0;

  function chooseClip(index) {
    generation++;
    clipIndex = index;
    notice.hidden = true;
    video.src = 'videos/' + clips[index] + '.mp4';
    video.setAttribute('aria-label', heroes[selected][1] + ' ultimate');
  }

  function showNotice(message) {
    notice.textContent = message;
    notice.hidden = false;
    toggle.textContent = video.error ? 'Retry' : 'Play';
  }

  function playClip() {
    const current = generation;
    notice.hidden = true;
    video.play().catch(error => {
      if (current !== generation || galleryPhase !== 'watch' || error.name === 'AbortError') return;
      showNotice(error.name === 'NotAllowedError' ? 'Press Play to start.' : 'Unable to play this clip.');
    });
  }

  function openFilm() {
    if (galleryPhase !== 'browse') return;
    clips = highlights[heroes[selected][0]];
    galleryPhase = 'charge';
    stage.dataset.phase = 'charge';
    activate();
    galleryItems.forEach(item => { item.inert = true; });
    video.hidden = false;
    video.loop = clips.length === 1;
    chooseClip(0);
    // Unlock inline media on the tap and hold the start until the core has faded.
    video.play().catch(() => {});
    video.pause();
    transitionTimer = setTimeout(() => {
      stage.dataset.phase = 'fade';
      transitionTimer = setTimeout(() => {
        galleryPhase = 'watch';
        stage.dataset.phase = 'watch';
        toggle.hidden = false;
        if (document.activeElement === document.body || document.activeElement === el('core')) {
          toggle.focus({preventScroll:true});
        }
        playClip();
      }, motion ? 850 : 0);
    }, motion ? 380 : 120);
  }

  function returnToGallery() {
    if (galleryPhase === 'browse') return;
    clearTimeout(transitionTimer);
    generation++;
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.hidden = true;
    toggle.hidden = true;
    notice.hidden = true;
    galleryPhase = 'browse';
    delete stage.dataset.phase;
    galleryItems.forEach(item => { item.inert = false; });
    el('core').focus({preventScroll:true});
    document.dispatchEvent(new Event('fieldchange'));
  }

  function nextClip() {
    if (galleryPhase !== 'watch' || !video.ended) return;
    chooseClip((clipIndex + 1) % clips.length);
    playClip();
  }

  el('core').addEventListener('click', openFilm);
  document.addEventListener('beforeherochange', returnToGallery);
  toggle.addEventListener('click', () => {
    if (video.error) video.load();
    if (video.paused) playClip();
    else video.pause();
  });
  video.addEventListener('playing', () => {
    notice.hidden = true;
    toggle.textContent = 'Pause';
  });
  video.addEventListener('pause', () => { toggle.textContent = 'Play'; });
  video.addEventListener('ended', nextClip);
  video.addEventListener('error', () => {
    if (galleryPhase === 'watch' && video.error) showNotice('Unable to play this clip.');
  });
  document.addEventListener('keydown', event => {
    if (galleryPhase !== 'browse' && event.key === 'Escape') {
      event.preventDefault();
      returnToGallery();
    }
  });
})();
