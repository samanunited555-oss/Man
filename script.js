const TRACK_COUNT = 20;
const tracks = Array.from({ length: TRACK_COUNT }, (_, i) => {
  const n = String(i).padStart(2, '0');
  return { file: `part_${n}.mp3`, label: `Part ${String(i + 1).padStart(2, '0')}` };
});

const audio = document.getElementById('audio');
const playBtn = document.getElementById('playBtn');
const playIcon = document.getElementById('playIcon');
const pauseIcon = document.getElementById('pauseIcon');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const loopBtn = document.getElementById('loopBtn');
const seek = document.getElementById('seek');
const curTime = document.getElementById('curTime');
const durTime = document.getElementById('durTime');
const volume = document.getElementById('volume');
const trackName = document.getElementById('trackName');
const trackCount = document.getElementById('trackCount');
const playlistEl = document.getElementById('playlist');
const eq = document.getElementById('eq');

let currentIndex = 0;
let isShuffle = false;
let isLoopAll = true;
let isSeeking = false;

function formatTime(sec) {
  if (!isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function renderPlaylist() {
  playlistEl.innerHTML = '';
  tracks.forEach((t, i) => {
    const li = document.createElement('li');
    li.className = i === currentIndex ? 'active' : '';
    li.innerHTML = `<span class="num">${String(i + 1).padStart(2, '0')}</span><span>${t.label}</span>`;
    li.addEventListener('click', () => loadTrack(i, true));
    playlistEl.appendChild(li);
  });
}

function loadTrack(index, autoplay) {
  currentIndex = (index + tracks.length) % tracks.length;
  const t = tracks[currentIndex];
  audio.src = t.file;
  trackName.textContent = t.label;
  trackCount.textContent = `${currentIndex + 1} / ${tracks.length}`;
  [...playlistEl.children].forEach((li, i) => li.classList.toggle('active', i === currentIndex));
  const activeLi = playlistEl.children[currentIndex];
  if (activeLi) activeLi.scrollIntoView({ block: 'nearest' });
  if (autoplay) {
    audio.play().catch(() => {});
  }
}

function setPlayingUI(playing) {
  playIcon.style.display = playing ? 'none' : '';
  pauseIcon.style.display = playing ? '' : 'none';
  eq.classList.toggle('playing', playing);
}

playBtn.addEventListener('click', () => {
  if (audio.paused) {
    audio.play().catch(() => {});
  } else {
    audio.pause();
  }
});

audio.addEventListener('play', () => setPlayingUI(true));
audio.addEventListener('pause', () => setPlayingUI(false));

prevBtn.addEventListener('click', () => {
  const next = isShuffle ? randomIndex() : currentIndex - 1;
  loadTrack(next, true);
});

nextBtn.addEventListener('click', () => advance());

function randomIndex() {
  if (tracks.length <= 1) return 0;
  let i;
  do { i = Math.floor(Math.random() * tracks.length); } while (i === currentIndex);
  return i;
}

function advance() {
  if (isShuffle) {
    loadTrack(randomIndex(), true);
    return;
  }
  if (currentIndex === tracks.length - 1) {
    if (isLoopAll) loadTrack(0, true);
    else setPlayingUI(false);
  } else {
    loadTrack(currentIndex + 1, true);
  }
}

audio.addEventListener('ended', advance);

shuffleBtn.addEventListener('click', () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle('active', isShuffle);
});

loopBtn.addEventListener('click', () => {
  isLoopAll = !isLoopAll;
  loopBtn.classList.toggle('active', isLoopAll);
});

audio.addEventListener('loadedmetadata', () => {
  durTime.textContent = formatTime(audio.duration);
  seek.max = audio.duration || 0;
});

audio.addEventListener('timeupdate', () => {
  if (isSeeking) return;
  curTime.textContent = formatTime(audio.currentTime);
  seek.value = audio.currentTime;
  const pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
  seek.style.background = `linear-gradient(to right, var(--accent-light) ${pct}%, rgba(255,255,255,0.25) ${pct}%)`;
});

seek.addEventListener('input', () => {
  isSeeking = true;
  curTime.textContent = formatTime(Number(seek.value));
});

seek.addEventListener('change', () => {
  audio.currentTime = Number(seek.value);
  isSeeking = false;
});

volume.addEventListener('input', () => {
  audio.volume = Number(volume.value);
});

audio.volume = Number(volume.value);
loopBtn.classList.add('active');

renderPlaylist();
loadTrack(0, false);
