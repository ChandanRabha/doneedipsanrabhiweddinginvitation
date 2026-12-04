const stage = document.querySelector('#stage');
const card = document.querySelector('#invitation');
const trigger = document.querySelector('#open-card');
const fold = document.querySelector('#card-details');
const heading = document.querySelector('#full-names');
const music = document.querySelector('#invitation-music');
const audioToggle = document.querySelector('#audio-toggle');
const audioIcon = audioToggle.firstElementChild;
let resumeMusicOnReturn = false;

function updateAudioToggle() {
  const audible = !music.paused && !music.muted;
  const label = audible ? 'Mute music' : 'Unmute music';
  audioToggle.setAttribute('aria-label', label);
  audioToggle.title = label;
  audioIcon.textContent = audible ? '\u{1F50A}' : '\u{1F507}';
}

function startMusic() {
  if (document.hidden || !document.hasFocus()) return;
  music.play().catch(updateAudioToggle);
}

function pauseBackgroundMusic() {
  if (music.paused) return;
  resumeMusicOnReturn = true;
  music.pause();
}

function syncMusicWithPage() {
  if (document.hidden || !document.hasFocus()) {
    pauseBackgroundMusic();
  } else if (resumeMusicOnReturn) {
    resumeMusicOnReturn = false;
    startMusic();
  }
}

window.addEventListener('blur', pauseBackgroundMusic);
window.addEventListener('focus', syncMusicWithPage);
window.addEventListener('pagehide', pauseBackgroundMusic);
window.addEventListener('pageshow', syncMusicWithPage);
document.addEventListener('visibilitychange', syncMusicWithPage);

for (const event of ['play', 'pause', 'volumechange', 'error']) {
  music.addEventListener(event, updateAudioToggle);
}

audioToggle.addEventListener('click', () => {
  if (music.paused) {
    music.muted = false;
    startMusic();
  } else {
    music.muted = !music.muted;
  }
});
audioToggle.hidden = false;

if (stage.classList.contains('sealed')) {
  card.inert = true;
  trigger.hidden = false;
}

observeDetails();

function observeDetails() {
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.intersectionRatio < 0.08) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.08 });

  for (const section of fold.querySelectorAll('.portrait-pair, .welcome, .event, .family, .closing')) {
    section.classList.add('scroll-reveal');
    observer.observe(section);
  }
}

function finishOpening() {
  stage.classList.remove('unfolding');
  trigger.hidden = true;
  heading.focus({ preventScroll: true });
}

trigger.addEventListener('click', () => {
  if (!stage.classList.contains('sealed')) return;
  startMusic();
  stage.classList.add('unfolding');
  stage.classList.remove('sealed');
  card.inert = false;
  trigger.setAttribute('aria-expanded', 'true');
  trigger.setAttribute('aria-disabled', 'true');

  const timer = setTimeout(finishOpening, 3000);
  fold.addEventListener('transitionend', function onFoldEnd(event) {
    if (event.target !== fold || event.propertyName !== 'grid-template-rows') return;
    fold.removeEventListener('transitionend', onFoldEnd);
    clearTimeout(timer);
    finishOpening();
  });
});
